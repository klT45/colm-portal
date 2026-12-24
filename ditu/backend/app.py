#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
NC data visualization backend.

Provides dataset-aware APIs for scanning dataset folders and rendering NC files
stored under: data/dataset/<dataset_id>/<year>/<file>.nc
"""

import contextlib
import functools
import hashlib
import io
import os
import re
import threading
from collections import OrderedDict
from urllib.parse import unquote, urlsplit

import netCDF4 as nc4
import numpy as np
from flask import Flask, jsonify, make_response, request, send_file, send_from_directory
from flask_cors import CORS
from PIL import Image

BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
FRONTEND_DIR = os.path.join(os.path.dirname(BACKEND_DIR), "frontend")

# DATA_ROOT: colm/data/dataset/
COLM_DIR = os.path.dirname(os.path.dirname(BACKEND_DIR))
DATA_ROOT = os.path.join(COLM_DIR, "data", "dataset")

app = Flask(__name__, static_folder=FRONTEND_DIR, static_url_path="")
app.config["SEND_FILE_MAX_AGE_DEFAULT"] = 0
CORS(app)

# ---------------------------------------------------------------------------
# Caching infrastructure (multi-user scalability)
#
# - `_nc_lock` serializes netCDF4/HDF5 I/O only; it is hit exclusively on
#   cache misses because parsed grids live in `_grid_cache`.
# - `_grid_cache` is a memory-budgeted LRU of fully prepared "grid bundles"
#   (coordinates + values + color mapping), so tile rendering never touches
#   the NC file after the first request for a file.
# - Rendered tiles are additionally cached on disk (`tile_cache/`) and served
#   with Cache-Control/ETag headers, so repeat requests (same or different
#   users) are answered with near-zero cost.
# ---------------------------------------------------------------------------
RENDER_VERSION = "v2-smooth-1"

_nc_lock = threading.Lock()

_grid_cache = OrderedDict()  # (dataset, filename, time_index) -> bundle dict
_grid_cache_lock = threading.Lock()
_grid_cache_bytes = 0
GRID_CACHE_MAX_BYTES = max(32, int(os.environ.get("GRID_CACHE_MAX_MB", "512"))) * 1024 * 1024

_tile_cache_dir = os.path.join(BACKEND_DIR, "tile_cache")
TILE_CACHE_MAX_BYTES = max(32, int(os.environ.get("TILE_CACHE_MAX_MB", "1024"))) * 1024 * 1024
_tile_cache_lock = threading.Lock()
_tile_cache_writes = 0

_file_locks = {}
_file_locks_guard = threading.Lock()
_metadata_cache = {}


def _get_file_lock(filepath):
    """One lock per file so concurrent users of different files don't serialize."""
    key = os.path.abspath(filepath)
    with _file_locks_guard:
        lock = _file_locks.get(key)
        if lock is None:
            lock = threading.Lock()
            _file_locks[key] = lock
        return lock


@contextlib.contextmanager
def _locked_nc(filepath, mode="r"):
    """Context manager that opens an NC file under the global HDF5 lock."""
    with _nc_lock:
        ds = nc4.Dataset(filepath, mode)
        try:
            yield ds
        finally:
            ds.close()


@app.after_request
def disable_frontend_cache(response):
    """Avoid stale frontend assets during local iteration."""
    if request.path == "/" or request.path.startswith("/lib/"):
        response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
        response.headers["Pragma"] = "no-cache"
        response.headers["Expires"] = "0"
    return response


VARIABLE_CATEGORY_MAP = {
    # Atmospheric
    "temperature": ("temperature", "climate"),
    "precipitation": ("precipitation", "climate"),
    "wind": ("wind", "climate"),
    "pressure": ("pressure", "climate"),
    "humidity": ("humidity", "climate"),
    "radiation": ("radiation", "climate"),
    "heat_flux": ("heat_flux", "climate"),
    "latent_heat": ("latent_heat", "climate"),
    "sensible_heat": ("sensible_heat", "climate"),
    "evaporation": ("evaporation", "climate"),
    "snow": ("snow", "climate"),
    "albedo": ("albedo", "climate"),
    "skin_temperature": ("temperature", "climate"),
    "k-g": ("climate_class", "climate"),
    "total_": ("flux", "climate"),
    # Hydrology
    "runoff": ("runoff", "hydrology"),
    # Soil composition
    "clay_": ("clay", "soil"),
    "sand_": ("sand", "soil"),
    "silt_": ("silt", "soil"),
    "soil_water_capacity": ("water_capacity", "soil"),
    "soil_temperature": ("soil_temperature", "soil"),
    "soil_water": ("soil_water", "soil"),
    "volumetric_soil": ("soil_water", "soil"),
    # Terrain
    "dem": ("elevation", "terrain"),
    "elevation": ("elevation", "terrain"),
    # Land
    "landtype": ("landtype", "land"),
    "vegetation": ("vegetation", "land"),
    "leaf_area": ("vegetation", "land"),
    "lai": ("lai", "land"),
}


CATEGORY_UNITS = {
    "temperature": "K",
    "precipitation": "m",
    "wind": "m/s",
    "pressure": "Pa",
    "humidity": "kg/kg",
    "radiation": "W/m2",
    "heat_flux": "W/m2",
    "latent_heat": "W/m2",
    "sensible_heat": "W/m2",
    "evaporation": "m of water",
    "runoff": "m",
    "snow": "m",
    "albedo": "(0-1)",
    "climate_class": "class",
    "flux": "W/m2",
    "clay": "mg/kg",
    "sand": "mg/kg",
    "silt": "mg/kg",
    "water_capacity": "mm",
    "soil_temperature": "K",
    "soil_water": "m3/m3",
    "elevation": "m",
    "landtype": "class",
    "vegetation": "m2/m2",
    "lai": "m2/m2",
}


DEFAULT_COLORS = [
    "#440154",
    "#482878",
    "#3e4a89",
    "#31688e",
    "#26828e",
    "#1f9e89",
    "#35b779",
    "#6dcd59",
    "#b4de2c",
    "#fde725",
]

# Diverging blue-white-red colormap for signed data (e.g. wind components, temperature)
DIVERGING_COLORS = [
    "#053061",
    "#2166ac",
    "#4393c3",
    "#92c5de",
    "#d1e5f0",
    "#f7f7f7",
    "#fddbc7",
    "#f4a582",
    "#d6604d",
    "#b2182b",
    "#67001f",
]


def classify_filename(filename):
    """Infer a fallback category/type/unit from a filename."""
    name_lower = filename.lower().replace(".nc", "")
    category = "unknown"
    data_type = "unknown"

    for key, (cat, dtype) in VARIABLE_CATEGORY_MAP.items():
        if key in name_lower:
            category = cat
            data_type = dtype
            break

    units = CATEGORY_UNITS.get(category, "unknown")
    variable_name = name_lower.replace("_", " ").title()
    return variable_name, category, data_type, units


def normalize_variable_key(filename):
    """Build a stable variable key across years."""
    base = os.path.splitext(os.path.basename(filename))[0].lower()
    return re.sub(r"([_-])(?:19|20)\d{2}$", "", base)


def format_variable_label(variable_key):
    return variable_key.replace("_", " ").title()


def get_dataset_dir(dataset_id):
    """Resolve dataset directory with exact, cleaned, and partial matching."""
    dataset_id = sanitize_dataset_id(dataset_id)
    direct = os.path.join(DATA_ROOT, dataset_id)
    if os.path.isdir(direct):
        return direct

    cleaned = re.sub(r"^(ds|dataset)[\-_]", "", dataset_id, flags=re.IGNORECASE)
    cleaned = re.sub(r"[\-_]\d+$", "", cleaned)
    cleaned = cleaned.lower().strip("-_")

    cleaned_path = os.path.join(DATA_ROOT, cleaned)
    if os.path.isdir(cleaned_path):
        return cleaned_path

    if os.path.exists(DATA_ROOT):
        dataset_lower = dataset_id.lower()
        # Collect potential matches with quality scores
        candidates = []
        for entry in os.listdir(DATA_ROOT):
            entry_path = os.path.join(DATA_ROOT, entry)
            if not os.path.isdir(entry_path):
                continue
            entry_lower = entry.lower()

            # Score match quality (higher = better)
            score = 0
            if entry_lower == cleaned:
                score = 100
            elif entry_lower == dataset_lower:
                score = 99
            elif entry_lower.startswith(cleaned) or cleaned.startswith(entry_lower):
                # Prefix match: require at least 60% length ratio
                ratio = min(len(entry_lower), len(cleaned)) / max(len(entry_lower), len(cleaned))
                if ratio >= 0.6:
                    score = 80 + int(ratio * 20)
            elif entry_lower.endswith(cleaned) or cleaned.endswith(entry_lower):
                ratio = min(len(entry_lower), len(cleaned)) / max(len(entry_lower), len(cleaned))
                if ratio >= 0.6:
                    score = 70 + int(ratio * 20)
            elif (entry_lower in cleaned or cleaned in entry_lower):
                # Last resort: substring match, require strict length ratio
                ratio = min(len(entry_lower), len(cleaned)) / max(len(entry_lower), len(cleaned))
                if ratio >= 0.8:
                    score = 50 + int(ratio * 20)

            if score > 0:
                candidates.append((score, entry_path))

        # Return the best match if any
        if candidates:
            candidates.sort(key=lambda x: -x[0])
            return candidates[0][1]

    return cleaned_path


def sanitize_dataset_id(dataset_id):
    """Strip accidental URL/query fragments from dataset ids."""
    if not dataset_id:
        return ""

    value = unquote(str(dataset_id)).strip()
    embedded_match = re.search(r"dataset=([^&]+)", value, flags=re.IGNORECASE)
    if embedded_match:
        value = unquote(embedded_match.group(1))

    http_index = value.find("http://")
    https_index = value.find("https://")
    cut_candidates = [idx for idx in (http_index, https_index) if idx > 0]
    if cut_candidates:
        value = value[: min(cut_candidates)]

    if "?" in value:
        value = value.split("?", 1)[0]

    return value.replace("\\", "/").strip().strip("/")


def resolve_filepath(dataset_id, file_path):
    """Resolve year/file path under the matched dataset directory."""
    dataset_dir = get_dataset_dir(dataset_id)
    cleaned_path = sanitize_relative_dataset_path(file_path)
    return os.path.join(dataset_dir, cleaned_path)


def sanitize_relative_dataset_path(file_path):
    """Normalize a dataset-relative path and strip accidental URL/query fragments."""
    if not file_path:
        return ""

    value = unquote(str(file_path)).strip()
    embedded_match = re.search(r"filename=([^&]+\.nc)", value, flags=re.IGNORECASE)
    if embedded_match:
        value = unquote(embedded_match.group(1))

    http_index = value.find("http://")
    https_index = value.find("https://")
    cut_candidates = [idx for idx in (http_index, https_index) if idx > 0]
    if cut_candidates:
        value = value[: min(cut_candidates)]

    if "://" in value:
        split = urlsplit(value)
        value = split.path or value

    if "?" in value:
        value = value.split("?", 1)[0]

    value = value.replace("\\", "/").lstrip("/")
    parts = [part for part in value.split("/") if part not in ("", ".", "..")]
    return "/".join(parts)


# Variable name patterns that are NOT primary data — they are masks, bounds, area weights, etc.
_AUX_VAR_PATTERNS = [
    "land_mask", "sftlf", "mask", "basin_mask",
    "bounds", "bnds", "bnd",
    "area", "cell_area", "grid_area",
    "valid_range", "actual_range",
    "vertices", "vertex",
    "crs", "projection", "rotated_pole",
    "time_bnds", "time_bounds",
]


def _is_aux_variable(var_name):
    """Return True if the variable name looks like an auxiliary/mask/bounds var, not real data."""
    name_lower = var_name.lower()
    for pat in _AUX_VAR_PATTERNS:
        if pat in name_lower:
            return True
    return False


def _var_has_coord_dims(var, lat_var, lon_var):
    """Return True if the variable's dimensions include the lat and lon dimension names."""
    var_dims = set(var.dimensions)
    has_lat = lat_var in var_dims if lat_var else False
    has_lon = lon_var in var_dims if lon_var else False
    return has_lat, has_lon


def get_lat_lon_vars(ds):
    """Infer coordinate variables and the main data variable."""
    lat_var = None
    lon_var = None
    data_var = None

    # --- Phase 1: identify lat/lon coordinate variables ---
    for var_name, var in ds.variables.items():
        var_name_lower = var_name.lower()
        ndim = len(var.dimensions)

        if ndim == 1:
            if var_name_lower in ("lat", "latitude", "y") and lat_var is None:
                lat_var = var_name
            elif var_name_lower in ("lon", "longitude", "x") and lon_var is None:
                lon_var = var_name

    if lat_var is None:
        for name in ("latitude", "lat", "y"):
            if name in ds.variables:
                lat_var = name
                break
    if lon_var is None:
        for name in ("longitude", "lon", "x"):
            if name in ds.variables:
                lon_var = name
                break

    # --- Phase 2: pick the best data variable (not auxiliary) ---
    candidates = []
    for var_name, var in ds.variables.items():
        if var_name in (lat_var, lon_var):
            continue
        if len(var.dimensions) < 2:
            continue
        if _is_aux_variable(var_name):
            continue

        has_lat, has_lon = _var_has_coord_dims(var, lat_var, lon_var)
        score = 0
        if has_lat and has_lon:
            score += 10
        dim_count = len(var.dimensions)
        # Prefer exactly 2 or 3 dims (lat, lon) or (time, lat, lon)
        if dim_count == 2 or dim_count == 3:
            score += 5
        # Slightly prefer float/integer types over byte/char
        dtype_str = str(var.dtype)
        if "float" in dtype_str or "int" in dtype_str or "double" in dtype_str:
            score += 2
        # Prefer "standard" variable names
        name_lower = var_name.lower()
        common_names = (
            "temperature", "temp", "precipitation", "precip", "pr", "tas",
            "wind", "u10", "v10", "uas", "vas",
            "humidity", "huss", "hurs",
            "radiation", "rsds", "rlds",
            "pressure", "ps", "psl",
            "evaporation", "evspsbl",
            "runoff", "mrro",
            "soil", "sm", "mrsos",
            "lai", "leaf_area",
            "dem", "elevation", "orog",
            "landtype", "land_type",
            "albedo", "bsa",
            "clay", "sand", "silt",
            "vegetation", "ndvi",
            "snow", "snd", "snw",
            "heat_flux", "hfss", "hfls",
            "band1",  # common generic name
        )
        for cn in common_names:
            if cn in name_lower:
                score += 8
                break
        candidates.append((var_name, score))

    # Sort by score descending, pick the best
    candidates.sort(key=lambda x: -x[1])
    if candidates:
        data_var = candidates[0][0]
    else:
        # Fallback: first 2D+ non-coord variable
        for var_name, var in ds.variables.items():
            if var_name not in (lat_var, lon_var) and len(var.dimensions) >= 2:
                data_var = var_name
                break

    return lat_var, lon_var, data_var


def extract_2d_slice(var_data, time_index=0):
    """Reduce ND data to a 2D slice for map rendering."""
    data = var_data
    while data.ndim > 2:
        index = min(max(time_index, 0), data.shape[0] - 1)
        data = data[index]
    return data


def to_float_array_with_nan(data):
    """Convert ndarray or masked array to float ndarray preserving masked values as NaN."""
    if np.ma.isMaskedArray(data):
        return np.ma.filled(data.astype(np.float64), np.nan)
    return np.asarray(data, dtype=np.float64)


def array_to_jsonable(data):
    """Convert ndarray to nested lists with JSON-safe nulls for NaN/Inf."""
    arr = np.asarray(data, dtype=np.float64)
    jsonable = arr.astype(object)
    invalid = ~np.isfinite(arr)
    jsonable[invalid] = None
    return jsonable.tolist()


def _cached_metadata(filepath, fallback_filename=None):
    """Return cached metadata for an NC file (per-file lock) to avoid repeated HDF5 opens."""
    import copy
    abs_path = os.path.abspath(filepath)
    with _get_file_lock(abs_path):
        with _nc_lock:
            cached = _metadata_cache.get(abs_path)
            if cached is not None:
                return copy.deepcopy(cached)
            ds = nc4.Dataset(filepath, "r")
            try:
                result = _read_metadata_from_ds(ds, fallback_filename)
            finally:
                ds.close()
            _metadata_cache[abs_path] = copy.deepcopy(result)
            return result


def _read_metadata_from_ds(ds, fallback_filename=None):
    """Extract metadata from an already-open NetCDF Dataset (caller must hold lock)."""
    fallback_filename = fallback_filename or "unknown.nc"
    variable_key = normalize_variable_key(fallback_filename)
    fallback_name, fallback_category, fallback_type, fallback_units = classify_filename(
        fallback_filename
    )

    lat_var_name, lon_var_name, data_var_name = get_lat_lon_vars(ds)
    display_name = format_variable_label(variable_key) or fallback_name
    description = display_name
    units = fallback_units
    time_steps = 0

    if data_var_name in ds.variables:
        long_name = getattr(ds.variables[data_var_name], "long_name", None) or getattr(
            ds.variables[data_var_name], "standard_name", None
        )
        if long_name:
            display_name = str(long_name)
            description = str(long_name)
        units = getattr(ds.variables[data_var_name], "units", units) or units
        if len(ds.variables[data_var_name].shape) >= 3:
            time_steps = int(ds.variables[data_var_name].shape[0])

    category = "lai" if "lai" in variable_key else fallback_category

    return {
        "latVar": lat_var_name,
        "lonVar": lon_var_name,
        "dataVar": data_var_name,
        "variableKey": variable_key,
        "displayName": display_name,
        "category": category,
        "type": fallback_type,
        "units": units,
        "description": description,
        "timeSteps": time_steps,
    }


def inspect_nc_metadata(filepath, fallback_filename=None):
    """Read primary NC metadata (backward-compatible wrapper with cache + lock)."""
    return _cached_metadata(filepath, fallback_filename)


def scan_dataset_files(dataset_id):
    """Scan a dataset directory and return NC file metadata."""
    dataset_dir = get_dataset_dir(dataset_id)
    files = []
    errors = []

    if not os.path.exists(dataset_dir):
        return files

    for entry in sorted(os.listdir(dataset_dir)):
        entry_path = os.path.join(dataset_dir, entry)
        if not os.path.isdir(entry_path):
            continue

        year = int(entry) if entry.isdigit() and entry != "0" else None

        for nc_file in sorted(os.listdir(entry_path)):
            if not nc_file.endswith(".nc"):
                continue

            filepath = os.path.join(entry_path, nc_file)
            relative_path = f"{entry}/{nc_file}"
            try:
                metadata = inspect_nc_metadata(filepath, nc_file)
            except Exception as exc:
                errors.append(
                    {
                        "path": relative_path,
                        "error": str(exc),
                    }
                )
                continue

            file_info = {
                "name": nc_file,
                "path": relative_path,
                "directory": entry,
                "size": os.path.getsize(filepath),
                "variable": metadata["displayName"],
                "variableKey": metadata["variableKey"],
                "dataVariable": metadata["dataVar"],
                "category": metadata["category"],
                "type": metadata["type"],
                "units": metadata["units"],
                "description": f"{metadata['description']} ({entry})",
                "timeSteps": metadata["timeSteps"],
                "hasTime": metadata["timeSteps"] > 0,
            }
            if year is not None:
                file_info["year"] = year

            files.append(file_info)

    sorted_files = sorted(
        files,
        key=lambda item: (
            1 if item.get("year") is None else 0,
            item.get("year", 0),
            item.get("variableKey", ""),
            item.get("name", ""),
        ),
    )
    return sorted_files, errors


def normalize_longitude(data, lon_data):
    """Convert 0-360 longitude to -180 to 180 and reorder the grid."""
    lon_array = np.asarray(lon_data, dtype=np.float64)
    if float(lon_array.min()) >= 0 and float(lon_array.max()) > 180:
        lon_shifted = np.where(lon_array > 180, lon_array - 360, lon_array)
        sort_idx = np.argsort(lon_shifted)
        normalized_lon = lon_shifted[sort_idx]
        normalized_data = data[:, sort_idx] if data.ndim == 2 else data
        return normalized_data, normalized_lon
    return data, lon_array


def downsample_grid(lat_data, lon_data, data, max_points=40000):
    """Reduce grid density for browser rendering while preserving coverage."""
    lat_len = len(lat_data)
    lon_len = len(lon_data)
    total = lat_len * lon_len

    if total <= max_points:
        return lat_data, lon_data, data, 1, 1

    stride = int(np.ceil(np.sqrt(total / max_points)))
    stride = max(1, stride)

    lat_sampled = lat_data[::stride]
    lon_sampled = lon_data[::stride]
    data_sampled = data[::stride, ::stride]
    return lat_sampled, lon_sampled, data_sampled, stride, stride


def hex_to_rgb(hex_color):
    return tuple(int(hex_color[i : i + 2], 16) for i in (1, 3, 5))


COLOR_STOPS = np.array([hex_to_rgb(color) for color in DEFAULT_COLORS], dtype=np.float32)
DIVERGING_STOPS = np.array([hex_to_rgb(color) for color in DIVERGING_COLORS], dtype=np.float32)


def robust_range(data, low_pct=2, high_pct=98):
    """Compute a robust value range using percentiles to avoid outlier dominance."""
    finite = data[np.isfinite(data)]
    if finite.size == 0:
        return 0.0, 1.0
    lo = float(np.percentile(finite, low_pct))
    hi = float(np.percentile(finite, high_pct))
    if hi <= lo:
        lo = float(np.nanmin(data))
        hi = float(np.nanmax(data))
    if hi <= lo:
        hi = lo + 1.0
    return lo, hi


# Distinct qualitative colors for categorical data (up to 30 categories)
CATEGORICAL_COLORS = [
    "#1f77b4", "#ff7f0e", "#2ca02c", "#d62728", "#9467bd",
    "#8c564b", "#e377c2", "#7f7f7f", "#bcbd22", "#17becf",
    "#aec7e8", "#ffbb78", "#98df8a", "#ff9896", "#c5b0d5",
    "#c49c94", "#f7b6d2", "#c7c7c7", "#dbdb8d", "#9edae5",
    "#393b79", "#637939", "#8c6d31", "#843c39", "#7b4173",
    "#5254a3", "#8ca252", "#bd9e39", "#ad494a", "#a55194",
]


def is_categorical_data(data, metadata=None):
    """Detect if data is categorical (integer class labels, not continuous)."""
    # Check by variable name first (cheap)
    var_key = (metadata or {}).get("variableKey", "").lower()
    var_name = (metadata or {}).get("displayName", "").lower()
    data_var = (metadata or {}).get("dataVar", "").lower()
    combined = f"{var_key} {var_name} {data_var}"
    categorical_names = (
        "landtype", "land_type", "climate_class", "k-g", "k_g", "koppen",
        "soil_class", "soil_type", "biome", "pft", "landcover", "igbp",
        "landuse", "land_use", "croptype", "crop_type",
    )
    for cn in categorical_names:
        if cn in combined:
            return True

    # Check by data characteristics: small number of unique integer values
    finite = data[np.isfinite(data)]
    if finite.size == 0:
        return False

    # Quick range check: continuous data with wide range → not categorical
    fmin, fmax = float(np.nanmin(data)), float(np.nanmax(data))
    if fmax - fmin > 50:
        return False

    # Sample to estimate unique count (avoid expensive np.unique on huge arrays)
    if finite.size > 50000:
        rng = np.random.default_rng(42)
        sample = rng.choice(finite, size=50000, replace=False)
    else:
        sample = finite
    rounded = np.round(sample)
    unique_vals = len(np.unique(rounded))

    if unique_vals <= 30:
        close_to_int = np.abs(sample - rounded) < 1e-6
        if np.mean(close_to_int) > 0.95:
            return True
    return False


def build_categorical_stops(data):
    """Build a discrete color stop array with one color per unique category value."""
    finite = data[np.isfinite(data)]
    unique_vals = np.unique(finite)
    n_cats = min(len(unique_vals), len(CATEGORICAL_COLORS))
    # Take evenly spaced colors from the categorical palette
    indices = np.linspace(0, len(CATEGORICAL_COLORS) - 1, n_cats, dtype=int)
    stops = np.array([hex_to_rgb(CATEGORICAL_COLORS[i]) for i in indices], dtype=np.float32)
    return stops, unique_vals


def colorize_values(values, vmin, vmax, transparent_below=None, color_stops=None,
                    discrete=False, discrete_levels=None):
    """Map scalar values to RGBA pixels.

    When discrete=True, values are assigned to the nearest discrete level
    without interpolation, producing flat categorical colors.
    """
    if color_stops is None:
        color_stops = COLOR_STOPS

    h, w = values.shape
    rgba = np.zeros((h, w, 4), dtype=np.uint8)

    finite_mask = np.isfinite(values)
    if not finite_mask.any():
        return rgba
    # Keep NaN/Inf out of the index arithmetic below (they are masked to
    # transparent at the end via finite_mask).
    values = np.where(finite_mask, values, 0.0)

    if discrete and discrete_levels is not None:
        # Categorical mode: assign each pixel to the nearest discrete level
        levels = np.asarray(discrete_levels, dtype=np.float64)
        indices = np.zeros_like(values, dtype=np.int32)
        for i in range(h):
            row = values[i]
            # Find nearest level for each pixel
            diffs = np.abs(row[finite_mask[i]][:, None] - levels[None, :])
            indices[i, finite_mask[i]] = np.argmin(diffs, axis=1)
        indices = np.clip(indices, 0, len(color_stops) - 1)
        rgba[finite_mask, :3] = color_stops[indices[finite_mask]].astype(np.uint8)
        rgba[finite_mask, 3] = 235
        if transparent_below is not None:
            rgba[..., 3] = np.where(
                finite_mask & (values > transparent_below),
                rgba[..., 3],
                0,
            ).astype(np.uint8)
        return rgba

    if vmax <= vmin:
        normalized = np.zeros_like(values, dtype=np.float32)
    else:
        normalized = np.clip((values - vmin) / (vmax - vmin), 0.0, 1.0).astype(np.float32)

    scaled = normalized * (len(color_stops) - 1)
    low_idx = np.floor(scaled).astype(np.int32)
    high_idx = np.clip(low_idx + 1, 0, len(color_stops) - 1)
    frac = (scaled - low_idx)[..., None]

    low_colors = color_stops[np.clip(low_idx, 0, len(color_stops) - 1)]
    high_colors = color_stops[high_idx]
    rgb = low_colors + (high_colors - low_colors) * frac
    rgba[..., :3] = rgb.astype(np.uint8)
    rgba[..., 3] = np.where(finite_mask, 235, 0).astype(np.uint8)
    if transparent_below is not None:
        rgba[..., 3] = np.where(
            finite_mask & (values > transparent_below),
            rgba[..., 3],
            0,
        ).astype(np.uint8)
    return rgba


def get_transparent_threshold(metadata, data):
    """Return a value threshold that should render as transparent for known sparse layers."""
    variable_key = (metadata or {}).get("variableKey", "").lower()
    category = (metadata or {}).get("category", "").lower()

    if "lai" in variable_key or category == "lai":
        return 0.0

    return None


def latlon_to_tile_bounds(z, x, y):
    tile_count = 2**z

    def tile_x_to_lon(tile_x):
        return tile_x / tile_count * 360.0 - 180.0

    def tile_y_to_lat(tile_y):
        n = np.pi - 2.0 * np.pi * tile_y / tile_count
        return np.degrees(np.arctan(np.sinh(n)))

    west = tile_x_to_lon(x)
    east = tile_x_to_lon(x + 1)
    north = tile_y_to_lat(y)
    south = tile_y_to_lat(y + 1)
    return west, south, east, north


def sample_tile_latlon(z, x, y, tile_size=256):
    world_size = tile_size * (2**z)
    px = x * tile_size + np.arange(tile_size, dtype=np.float64) + 0.5
    py = y * tile_size + np.arange(tile_size, dtype=np.float64) + 0.5
    lon = px / world_size * 360.0 - 180.0
    n = np.pi - 2.0 * np.pi * py / world_size
    lat = np.degrees(np.arctan(np.sinh(n)))
    lon_grid, lat_grid = np.meshgrid(lon, lat)
    return lat_grid, lon_grid


def bilinear_sample_regular_grid(data, lat_values, lon_values, sample_lat, sample_lon):
    """Sample a regular lat/lon grid onto arbitrary lat/lon coordinates."""
    lat_values = np.asarray(lat_values, dtype=np.float64)
    lon_values = np.asarray(lon_values, dtype=np.float64)
    data = np.asarray(data, dtype=np.float64)

    lon_step = abs(lon_values[1] - lon_values[0]) if len(lon_values) > 1 else 1.0
    lat_desc = lat_values[0] > lat_values[-1]
    lat_step = abs(lat_values[1] - lat_values[0]) if len(lat_values) > 1 else 1.0

    lon_pos = (sample_lon - lon_values[0]) / lon_step
    if lat_desc:
        lat_pos = (lat_values[0] - sample_lat) / lat_step
    else:
        lat_pos = (sample_lat - lat_values[0]) / lat_step

    lon0 = np.floor(lon_pos).astype(np.int32)
    lat0 = np.floor(lat_pos).astype(np.int32)
    lon1 = lon0 + 1
    lat1 = lat0 + 1

    valid = (
        (lon0 >= 0)
        & (lon1 < len(lon_values))
        & (lat0 >= 0)
        & (lat1 < len(lat_values))
    )

    lon_frac = lon_pos - lon0
    lat_frac = lat_pos - lat0

    sampled = np.full(sample_lat.shape, np.nan, dtype=np.float64)
    if not valid.any():
        return sampled

    v00 = data[lat0[valid], lon0[valid]]
    v01 = data[lat0[valid], lon1[valid]]
    v10 = data[lat1[valid], lon0[valid]]
    v11 = data[lat1[valid], lon1[valid]]

    local_lon_frac = lon_frac[valid]
    local_lat_frac = lat_frac[valid]

    top = v00 * (1.0 - local_lon_frac) + v01 * local_lon_frac
    bottom = v10 * (1.0 - local_lon_frac) + v11 * local_lon_frac
    sampled_valid = top * (1.0 - local_lat_frac) + bottom * local_lat_frac

    nan_mask = np.isnan(v00) | np.isnan(v01) | np.isnan(v10) | np.isnan(v11)
    sampled_valid[nan_mask] = np.nan
    sampled[valid] = sampled_valid
    return sampled


def nearest_sample_regular_grid(data, lat_values, lon_values, sample_lat, sample_lon):
    """Sample a regular lat/lon grid using nearest-neighbor (no interpolation).

    Used for coarse-resolution data where bilinear interpolation would
    create misleading smearing between distant grid cells.
    """
    lat_values = np.asarray(lat_values, dtype=np.float64)
    lon_values = np.asarray(lon_values, dtype=np.float64)
    data = np.asarray(data, dtype=np.float64)

    lon_step = abs(lon_values[1] - lon_values[0]) if len(lon_values) > 1 else 1.0
    lat_desc = lat_values[0] > lat_values[-1]
    lat_step = abs(lat_values[1] - lat_values[0]) if len(lat_values) > 1 else 1.0

    # Compute continuous positions in grid index space
    lon_pos = (sample_lon - lon_values[0]) / lon_step
    if lat_desc:
        lat_pos = (lat_values[0] - sample_lat) / lat_step
    else:
        lat_pos = (sample_lat - lat_values[0]) / lat_step

    # Round to nearest integer index
    lon_idx = np.round(lon_pos).astype(np.int32)
    lat_idx = np.round(lat_pos).astype(np.int32)

    valid = (
        (lon_idx >= 0)
        & (lon_idx < len(lon_values))
        & (lat_idx >= 0)
        & (lat_idx < len(lat_values))
    )

    sampled = np.full(sample_lat.shape, np.nan, dtype=np.float64)
    if not valid.any():
        return sampled

    sampled[valid] = data[lat_idx[valid], lon_idx[valid]]
    return sampled


def is_regular_grid(lat_data, lon_data):
    """Return True if the lat/lon arrays describe a regular 1D rectilinear grid.

    Returns False for 2D curvilinear grids, which need a different sampling strategy.
    """
    lat = np.asarray(lat_data)
    lon = np.asarray(lon_data)
    # 2D coordinate arrays indicate a curvilinear / projected grid
    if lat.ndim != 1 or lon.ndim != 1:
        return False
    # Must be monotonic (ascending or descending)
    lat_diffs = np.diff(lat)
    lon_diffs = np.diff(lon)
    if not (np.all(lat_diffs >= 0) or np.all(lat_diffs <= 0)):
        return False
    if not (np.all(lon_diffs >= 0) or np.all(lon_diffs <= 0)):
        return False
    return True


def nearest_sample_generic(data, lat_grid, lon_grid, sample_lat, sample_lon):
    """Nearest-neighbor sampling that works for any grid (1D rectilinear or 2D curvilinear).

    For 2D grids, uses a chunked brute-force search to keep memory bounded.
    """
    lat_grid = np.asarray(lat_grid, dtype=np.float64)
    lon_grid = np.asarray(lon_grid, dtype=np.float64)
    data = np.asarray(data, dtype=np.float64)

    is_1d = lat_grid.ndim == 1 and lon_grid.ndim == 1

    if is_1d:
        # 1D rectilinear — delegate to efficient implementation
        return nearest_sample_regular_grid(data, lat_grid, lon_grid, sample_lat, sample_lon)

    # 2D curvilinear — flatten and use brute-force per sample point
    flat_lat = lat_grid.ravel()
    flat_lon = lon_grid.ravel()
    flat_data = data.ravel()

    # Pre-filter to valid (finite) grid points
    valid_mask = np.isfinite(flat_data)
    if not valid_mask.any():
        return np.full(sample_lat.shape, np.nan, dtype=np.float64)

    valid_lat = flat_lat[valid_mask]
    valid_lon = flat_lon[valid_mask]
    valid_vals = flat_data[valid_mask]

    # Safety cap: subsample if too many valid points (keep memory bounded)
    max_valid = 50000
    if len(valid_lat) > max_valid:
        rng = np.random.default_rng(42)
        idx = rng.choice(len(valid_lat), size=max_valid, replace=False)
        valid_lat = valid_lat[idx]
        valid_lon = valid_lon[idx]
        valid_vals = valid_vals[idx]

    sampled = np.full(sample_lat.shape, np.nan, dtype=np.float64)
    sample_flat = sample_lat.ravel()
    sample_lon_flat = sample_lon.ravel()

    # Process in small chunks to avoid huge intermediate arrays
    chunk = 256
    for start in range(0, len(sample_flat), chunk):
        end = min(start + chunk, len(sample_flat))
        slat_chunk = sample_flat[start:end]
        slon_chunk = sample_lon_flat[start:end]

        # Broadcasting: (n_sample, 1) - (1, n_valid) for each of lat and lon
        dlat = slat_chunk[:, None] - valid_lat[None, :]
        dlon = slon_chunk[:, None] - valid_lon[None, :]
        # Simple squared distance (good enough for nearest-neighbor on the sphere
        # when the tile region is small relative to Earth's curvature)
        dist_sq = dlat ** 2 + dlon ** 2
        nearest_idx = np.argmin(dist_sq, axis=1)
        sampled.ravel()[start:end] = valid_vals[nearest_idx]

    return sampled


# ---------------------------------------------------------------------------
# Grid bundle: parse an NC file once into a fully prepared render-ready bundle
# (coordinates + values + color mapping). Tile requests afterwards are pure
# numpy work with no file I/O, so many users can be served concurrently.
# ---------------------------------------------------------------------------


def _fill_nearest(values, valid):
    """Fill NaN cells with the mean of their nearest valid neighbors (dilation).

    Produces a NaN-free support grid so smooth (bicubic) interpolation works
    across coastlines without smearing NaN into the interior.
    """
    filled = np.array(values, dtype=np.float64, copy=True)
    known = np.array(valid, dtype=bool, copy=True)
    h, w = filled.shape
    for _ in range(max(h, w)):
        unknown = ~known
        if not unknown.any():
            break
        acc = np.zeros((h, w), dtype=np.float64)
        cnt = np.zeros((h, w), dtype=np.int32)
        for sl_dst, sl_src in (
            ((slice(0, h - 1), slice(0, w)), (slice(1, h), slice(0, w))),  # from below
            ((slice(1, h), slice(0, w)), (slice(0, h - 1), slice(0, w))),  # from above
            ((slice(0, h), slice(0, w - 1)), (slice(0, h), slice(1, w))),  # from right
            ((slice(0, h), slice(1, w)), (slice(0, h), slice(0, w - 1))),  # from left
        ):
            src_known = known[sl_src]
            dst_unknown = unknown[sl_dst] & src_known
            acc[sl_dst][dst_unknown] += filled[sl_src][dst_unknown]
            cnt[sl_dst][dst_unknown] += 1
        has = cnt > 0
        apply_mask = unknown & has
        filled[apply_mask] = acc[apply_mask] / cnt[apply_mask]
        known |= has
    return filled


def _box_mean(arr, ky, kx):
    """NaN-aware centered box mean (anti-aliasing prefilter for zoomed-out views).

    Returns a grid coarsened by integer factors ky/kx where each output cell is
    the mean of all valid input cells inside the kernel window.
    """
    arr = np.asarray(arr, dtype=np.float64)
    if ky <= 1 and kx <= 1:
        return arr
    h, w = arr.shape
    valid = np.isfinite(arr)
    v = np.where(valid, arr, 0.0)

    pady, padx = ky, kx
    vp = np.pad(v, ((pady, pady), (padx, padx)), mode="edge")
    kp = np.pad(valid.astype(np.float64), ((pady, pady), (padx, padx)), mode="edge")

    def _cumsum2d(a):
        c = np.zeros((a.shape[0] + 1, a.shape[1] + 1), dtype=np.float64)
        c[1:, 1:] = a.cumsum(axis=0).cumsum(axis=1)
        return c

    cy = _cumsum2d(vp)
    ck = _cumsum2d(kp)

    y0 = np.arange(h)[:, None] + pady - (ky - 1) // 2
    x0 = np.arange(w)[None, :] + padx - (kx - 1) // 2
    y1 = y0 + ky
    x1 = x0 + kx

    def _window_sum(c):
        return c[y1, x1] - c[y0, x1] - c[y1, x0] + c[y0, x0]

    s = _window_sum(cy)
    n = _window_sum(ck)
    out = np.full((h, w), np.nan)
    nz = n > 0
    out[nz] = s[nz] / n[nz]
    return out


def _catmull_rom_weights(t):
    """Bicubic (Catmull-Rom) kernel weights for fractional offsets t in [0,1)."""
    t = np.asarray(t, dtype=np.float64)
    t2 = t * t
    t3 = t2 * t
    w0 = -0.5 * t3 + t2 - 0.5 * t
    w1 = 1.5 * t3 - 2.5 * t2 + 1.0
    w2 = -1.5 * t3 + 2.0 * t2 + 0.5 * t
    w3 = 0.5 * t3 - 0.5 * t2
    return np.stack([w0, w1, w2, w3], axis=-1)


def _bicubic_sample_regular_grid(data, lat_values, lon_values, sample_lat, sample_lon):
    """Sample a regular lat/lon grid with bicubic (Catmull-Rom) interpolation.

    Gives smooth, publication-quality gradients for coarse grids. Grid indices
    are edge-clamped; NaN handling is delegated to a pre-filled support grid.
    """
    lat_values = np.asarray(lat_values, dtype=np.float64)
    lon_values = np.asarray(lon_values, dtype=np.float64)
    data = np.asarray(data, dtype=np.float64)
    nlat, nlon = data.shape

    lon_step = abs(lon_values[1] - lon_values[0]) if len(lon_values) > 1 else 1.0
    lat_desc = lat_values[0] > lat_values[-1]
    lat_step = abs(lat_values[1] - lat_values[0]) if len(lat_values) > 1 else 1.0

    lon_pos = (sample_lon - lon_values[0]) / lon_step
    if lat_desc:
        lat_pos = (lat_values[0] - sample_lat) / lat_step
    else:
        lat_pos = (sample_lat - lat_values[0]) / lat_step

    lon_i0 = np.floor(lon_pos)
    lat_i0 = np.floor(lat_pos)
    wx = _catmull_rom_weights(lon_pos - lon_i0)
    wy = _catmull_rom_weights(lat_pos - lat_i0)

    offsets = np.array([-1, 0, 1, 2], dtype=np.int64)
    lon_idx = np.clip(lon_i0.astype(np.int64)[..., None] + offsets, 0, nlon - 1)
    lat_idx = np.clip(lat_i0.astype(np.int64)[..., None] + offsets, 0, nlat - 1)

    flat = data.reshape(-1)
    n_samples = lon_idx.size // 4
    lon_flat = lon_idx.reshape(n_samples, 4)
    lat_flat = lat_idx.reshape(n_samples, 4)
    wx_flat = wx.reshape(n_samples, 4)
    wy_flat = wy.reshape(n_samples, 4)

    acc = np.empty((n_samples, 4), dtype=np.float64)
    for k in range(4):
        gather_idx = lat_flat[:, k, None] * nlon + lon_flat
        acc[:, k] = np.sum(flat[gather_idx] * wx_flat, axis=1)
    sampled = np.sum(acc * wy_flat, axis=1)
    return sampled.reshape(sample_lon.shape)


def _smooth_sample(bundle, z, x, y, sample_lat, sample_lon, tile_size=256):
    """Smooth rendering path for continuous data.

    - Zoomed in (>=1 cell per pixel): bicubic interpolation of the coarse grid.
    - Zoomed out (cells finer than pixels): NaN-aware box mean first (proper
      area averaging / anti-aliasing), then bicubic.
    Pixels whose neighborhood is fully invalid stay transparent.
    """
    west, south, east, north = latlon_to_tile_bounds(z, x, y)
    lat_center = min(max(0.5 * (south + north), -89.0), 89.0)
    pix_lon = 360.0 / (tile_size * (2 ** max(z, 0)))
    pix_lat = max(pix_lon * np.cos(np.radians(lat_center)), 1e-9)

    ratio_lon = bundle["lonStep"] / pix_lon
    ratio_lat = bundle["latStep"] / pix_lat
    kx = min(int(np.ceil(1.0 / max(ratio_lon, 1e-6))), 64) if ratio_lon < 1.0 else 1
    ky = min(int(np.ceil(1.0 / max(ratio_lat, 1e-6))), 64) if ratio_lat < 1.0 else 1

    box_cache = bundle.setdefault("_boxCache", {})
    cache_key = (ky, kx)
    if cache_key in box_cache:
        grid, vmask = box_cache[cache_key]
    else:
        if kx > 1 or ky > 1:
            grid = _box_mean(bundle["filled"], ky, kx)
            vmask = _box_mean(bundle["valid"].astype(np.float64), ky, kx)
        else:
            grid = bundle["filled"]
            vmask = bundle["valid"].astype(np.float64)
        if len(box_cache) >= 8:
            box_cache.pop(next(iter(box_cache)))
        box_cache[cache_key] = (grid, vmask)

    sampled = _bicubic_sample_regular_grid(
        grid, bundle["lat"], bundle["lon"], sample_lat, sample_lon
    )
    cover = bilinear_sample_regular_grid(
        vmask, bundle["lat"], bundle["lon"], sample_lat, sample_lon
    )
    sampled[~np.isfinite(cover) | (cover < 0.5)] = np.nan
    return sampled


def _grid_bundle_nbytes(bundle):
    n = bundle["values"].nbytes + bundle["filled"].nbytes + bundle["valid"].nbytes
    n += bundle["lat"].nbytes + bundle["lon"].nbytes
    return int(n)


def _build_grid_bundle(filepath, fallback_filename, time_index=0):
    """Open and fully prepare a grid bundle (caller must hold the file lock)."""
    stat = os.stat(filepath)
    with _nc_lock:
        ds = nc4.Dataset(filepath, "r")
        try:
            metadata = _read_metadata_from_ds(ds, fallback_filename)
            lat_data = np.asarray(ds.variables[metadata["latVar"]][:], dtype=np.float64)
            lon_data = np.asarray(ds.variables[metadata["lonVar"]][:], dtype=np.float64)
            raw = ds.variables[metadata["dataVar"]][:]
        finally:
            ds.close()

    data = extract_2d_slice(raw, time_index=time_index)
    data = to_float_array_with_nan(data)
    data, lon_data = normalize_longitude(data, lon_data)

    regular = is_regular_grid(lat_data, lon_data)
    categorical = is_categorical_data(data, metadata)
    if categorical:
        stops, discrete_levels = build_categorical_stops(data)
        discrete_levels = [float(v) for v in discrete_levels]
    else:
        vmin_raw = float(np.nanmin(data))
        vmax_raw = float(np.nanmax(data))
        stops = DIVERGING_STOPS if (vmin_raw < 0 < vmax_raw) else COLOR_STOPS
        discrete_levels = None

    valid = np.isfinite(data)
    if regular and not categorical:
        filled = _fill_nearest(data, valid).astype(np.float32)
    else:
        filled = np.asarray(data, dtype=np.float32)

    lat_step = abs(float(lat_data[1] - lat_data[0])) if len(lat_data) > 1 else 0.0
    lon_step = abs(float(lon_data[1] - lon_data[0])) if len(lon_data) > 1 else 0.0
    vmin, vmax = robust_range(data)

    return {
        "lat": np.asarray(lat_data, dtype=np.float64),
        "lon": np.asarray(lon_data, dtype=np.float64),
        "values": np.asarray(data, dtype=np.float32),
        "filled": filled,
        "valid": valid,
        "regular": bool(regular),
        "categorical": bool(categorical),
        "vmin": vmin,
        "vmax": vmax,
        "stops": stops,
        "discrete_levels": discrete_levels,
        "transparent_below": get_transparent_threshold(metadata, data),
        "latStep": lat_step,
        "lonStep": lon_step,
        "west": float(np.min(lon_data)),
        "east": float(np.max(lon_data)),
        "south": float(np.min(lat_data)),
        "north": float(np.max(lat_data)),
        "metadata": metadata,
        "fileMtimeNs": int(stat.st_mtime_ns),
        "fileSize": int(stat.st_size),
    }


def _evict_grid_cache_locked():
    global _grid_cache_bytes
    while _grid_cache_bytes > GRID_CACHE_MAX_BYTES and len(_grid_cache) > 1:
        _, evicted = _grid_cache.popitem(last=False)
        _grid_cache_bytes -= _grid_bundle_nbytes(evicted)
        del evicted


def _get_grid_bundle(dataset_id, filename, time_index, filepath):
    """Return the cached grid bundle for (dataset, file, time), loading once."""
    key = (str(dataset_id), str(filename), int(time_index))
    with _grid_cache_lock:
        cached = _grid_cache.get(key)
        if cached is not None:
            _grid_cache.move_to_end(key)
            return cached

    with _get_file_lock(filepath):
        with _grid_cache_lock:
            cached = _grid_cache.get(key)
            if cached is not None:
                _grid_cache.move_to_end(key)
                return cached

        print(f"[GRID LOAD] {filepath} (time_index={time_index})")
        bundle = _build_grid_bundle(filepath, os.path.basename(filename), time_index)

        with _grid_cache_lock:
            global _grid_cache_bytes
            _grid_cache[key] = bundle
            _grid_cache.move_to_end(key)
            _grid_cache_bytes += _grid_bundle_nbytes(bundle)
            _evict_grid_cache_locked()

    return bundle


# ---------------------------------------------------------------------------
# Disk tile cache: rendered PNGs are content-addressed (etag) and reused
# across users, sessions and server restarts.
# ---------------------------------------------------------------------------


def _tile_etag(dataset_id, filename, time_index, z, x, y, mtime_ns, size):
    raw = f"{RENDER_VERSION}|{dataset_id}|{filename}|{time_index}|{z}|{x}|{y}|{mtime_ns}|{size}"
    return hashlib.md5(raw.encode("utf-8")).hexdigest()


def _tile_cache_path(etag):
    return os.path.join(_tile_cache_dir, etag[:2], etag + ".png")


def _tile_cache_read(etag):
    path = _tile_cache_path(etag)
    try:
        with open(path, "rb") as fh:
            data = fh.read()
        os.utime(path, None)  # refresh LRU timestamp
        return data
    except OSError:
        return None


def _tile_cache_write(etag, png_bytes):
    global _tile_cache_writes
    path = _tile_cache_path(etag)
    try:
        os.makedirs(os.path.dirname(path), exist_ok=True)
        tmp_path = path + f".tmp{os.getpid()}.{threading.get_ident()}"
        with open(tmp_path, "wb") as fh:
            fh.write(png_bytes)
        os.replace(tmp_path, path)
        with _tile_cache_lock:
            _tile_cache_writes += 1
            should_prune = _tile_cache_writes % 256 == 0
    except OSError:
        return
    if should_prune:
        _tile_cache_prune()


def _tile_cache_prune():
    """Delete least-recently-used tiles until the cache fits its budget."""
    try:
        entries = []
        total = 0
        for root, _dirs, files in os.walk(_tile_cache_dir):
            for name in files:
                path = os.path.join(root, name)
                try:
                    stat = os.stat(path)
                except OSError:
                    continue
                entries.append((stat.st_mtime, stat.st_size, path))
                total += stat.st_size
        if total <= TILE_CACHE_MAX_BYTES:
            return
        entries.sort()
        for mtime, size, path in entries:
            if total <= TILE_CACHE_MAX_BYTES:
                break
            try:
                os.remove(path)
                total -= size
            except OSError:
                continue
    except Exception as exc:
        print(f"[TILE CACHE] prune failed: {exc}")


@app.route("/")
def index():
    return send_from_directory(FRONTEND_DIR, "index.html")


@app.route("/api/files", methods=["GET"])
def get_files():
    dataset_id = request.args.get("dataset", "")
    if not dataset_id:
        return jsonify({"error": "Missing dataset parameter"}), 400

    files, errors = scan_dataset_files(dataset_id)
    dataset_dir = get_dataset_dir(dataset_id)
    resolved_name = os.path.basename(dataset_dir) if os.path.isdir(dataset_dir) else dataset_id
    return jsonify(
        {
            "dataset": dataset_id,
            "resolved": resolved_name,
            "files": files,
            "scanErrors": errors,
        }
    )


@app.route("/api/data/<path:filename>", methods=["GET"])
def get_data(filename):
    dataset_id = request.args.get("dataset", "")
    time_index = request.args.get("time_index", type=int, default=0)
    max_points = max(1000, min(request.args.get("max_points", type=int, default=40000), 200000))
    if not dataset_id:
        return jsonify({"error": "Missing dataset parameter"}), 400

    filepath = resolve_filepath(dataset_id, filename)
    if not os.path.exists(filepath):
        return jsonify({"error": "File not found"}), 404

    try:
        # Reuse the cached grid bundle so this endpoint does not re-parse the file.
        bundle = _get_grid_bundle(dataset_id, filename, time_index, filepath)
        metadata = bundle["metadata"]
        lat_data = bundle["lat"]
        lon_data = bundle["lon"]
        data = bundle["values"]

        finite = data[np.isfinite(data)]
        data_min = float(np.min(data))
        data_max = float(np.max(data))
        data_mean = float(np.mean(finite.astype(np.float64))) if finite.size > 0 else None
        display_min, display_max = bundle["vmin"], bundle["vmax"]
        stops = bundle["stops"]
        color_stops_hex = [f"#{int(r):02x}{int(g):02x}{int(b):02x}"
                           for r, g, b in stops.astype(int)]

        # Capture original bounds before downsampling
        orig_lat_min = float(lat_data.min())
        orig_lat_max = float(lat_data.max())
        orig_lon_min = float(lon_data.min())
        orig_lon_max = float(lon_data.max())
        orig_lat_count = len(lat_data)
        orig_lon_count = len(lon_data)
        orig_shape = list(data.shape)

        lat_vals, lon_vals, data_ds, lat_stride, lon_stride = downsample_grid(
            np.asarray(lat_data),
            np.asarray(lon_data),
            np.asarray(data),
            max_points=max_points,
        )

        # Extend bounds by half a grid cell so raster edges align with data extent
        lat_step = abs(orig_lat_max - orig_lat_min) / max(orig_lat_count - 1, 1) if orig_lat_count > 1 else 0
        lon_step = abs(lon_data[1] - lon_data[0]) if len(lon_data) > 1 else abs(orig_lon_max - orig_lon_min) / max(orig_lon_count - 1, 1)

        return jsonify(
            {
                "filename": filename,
                "bounds": {
                    "lat": {
                        "min": orig_lat_min - lat_step / 2,
                        "max": orig_lat_max + lat_step / 2,
                    },
                    "lon": {
                        "min": orig_lon_min - lon_step / 2,
                        "max": orig_lon_max + lon_step / 2,
                    },
                },
                "lat": {
                    "values": lat_vals.tolist(),
                    "min": orig_lat_min,
                    "max": orig_lat_max,
                    "count": orig_lat_count,
                },
                "lon": {
                    "values": lon_vals.tolist(),
                    "min": orig_lon_min,
                    "max": orig_lon_max,
                    "count": orig_lon_count,
                },
                "data": {
                    "variable": metadata["dataVar"],
                    "values": array_to_jsonable(data_ds),
                    "min": data_min,
                    "max": data_max,
                    "displayMin": display_min,
                    "displayMax": display_max,
                    "mean": data_mean,
                    "shape": orig_shape,
                    "colorStops": color_stops_hex,
                },
                "rendering": {
                    "categorical": bundle["categorical"],
                    "smooth": not bundle["categorical"] and bundle["regular"],
                    "gridShape": [int(dim) for dim in data.shape],
                    "latStepDeg": bundle["latStep"],
                    "lonStepDeg": bundle["lonStep"],
                },
                "sampling": {
                    "applied": lat_stride > 1 or lon_stride > 1,
                    "latStride": lat_stride,
                    "lonStride": lon_stride,
                    "maxPoints": max_points,
                },
                "metadata": {
                    "units": metadata["units"],
                    "description": metadata["description"],
                    "variable": metadata["displayName"],
                    "variableKey": metadata["variableKey"],
                    "dataVariable": metadata["dataVar"],
                    "timeIndex": time_index,
                    "timeSteps": metadata["timeSteps"],
                },
            }
        )
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@app.route("/api/stats/<path:filename>", methods=["GET"])
def get_stats(filename):
    """Return lightweight statistics (bounds, min, max, mean) without the grid data."""
    dataset_id = request.args.get("dataset", "")
    time_index = request.args.get("time_index", type=int, default=0)
    if not dataset_id:
        return jsonify({"error": "Missing dataset parameter"}), 400

    filepath = resolve_filepath(dataset_id, filename)
    if not os.path.exists(filepath):
        return jsonify({"error": "File not found"}), 404

    try:
        metadata = inspect_nc_metadata(filepath, os.path.basename(filename))
        with _locked_nc(filepath) as ds:
            lat_data = np.asarray(ds.variables[metadata["latVar"]][:], dtype=np.float64)
            lon_data = np.asarray(ds.variables[metadata["lonVar"]][:], dtype=np.float64)
            data = extract_2d_slice(ds.variables[metadata["dataVar"]][:], time_index=time_index)
            data = to_float_array_with_nan(data)
            data, lon_data = normalize_longitude(data, lon_data)

        data_min = float(np.nanmin(data))
        data_max = float(np.nanmax(data))
        finite = data[np.isfinite(data)]
        data_mean = float(np.mean(finite)) if finite.size > 0 else None

        return jsonify(
            {
                "filename": filename,
                "bounds": {
                    "lat": {"min": float(lat_data.min()), "max": float(lat_data.max())},
                    "lon": {"min": float(lon_data.min()), "max": float(lon_data.max())},
                },
                "stats": {
                    "min": data_min,
                    "max": data_max,
                    "mean": data_mean,
                    "count": int(finite.size),
                },
                "shape": list(data.shape),
                "metadata": {
                    "units": metadata["units"],
                    "description": metadata["description"],
                    "variable": metadata["displayName"],
                    "variableKey": metadata["variableKey"],
                    "dataVariable": metadata["dataVar"],
                    "timeIndex": time_index,
                    "timeSteps": metadata["timeSteps"],
                },
            }
        )
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@app.route("/api/grid/<path:filename>", methods=["GET"])
def get_grid_data(filename):
    dataset_id = request.args.get("dataset", "")
    interp_factor = max(1, min(request.args.get("interp", type=int, default=1), 10))
    time_index = request.args.get("time_index", type=int, default=0)
    max_points = max(1000, min(request.args.get("max_points", type=int, default=40000), 200000))

    if not dataset_id:
        return jsonify({"error": "Missing dataset parameter"}), 400

    filepath = resolve_filepath(dataset_id, filename)
    if not os.path.exists(filepath):
        return jsonify({"error": "File not found"}), 404

    try:
        metadata = inspect_nc_metadata(filepath, os.path.basename(filename))
        with _locked_nc(filepath) as ds:
            lat_data = np.asarray(ds.variables[metadata["latVar"]][:], dtype=np.float64)
            lon_data = np.asarray(ds.variables[metadata["lonVar"]][:], dtype=np.float64)
            raw_data = ds.variables[metadata["dataVar"]][:]
            data = extract_2d_slice(raw_data, time_index=time_index)
            data = to_float_array_with_nan(data)

        data, lon_data = normalize_longitude(data, lon_data)

        if interp_factor > 1:
            lon_orig = np.array(lon_data)
            lat_orig = np.array(lat_data)

            lon_step = lon_orig[1] - lon_orig[0] if len(lon_orig) > 1 else 1
            lat_step = lat_orig[1] - lat_orig[0] if len(lat_orig) > 1 else 1

            lon_new = []
            lat_new = []
            for i in range(len(lat_orig)):
                for m in range(interp_factor):
                    lat_new.append(lat_orig[i] + (lat_step / interp_factor) * m)

            for j in range(len(lon_orig)):
                for n in range(interp_factor):
                    lon_new.append(lon_orig[j] + (lon_step / interp_factor) * n)

            lon_new = np.array(lon_new)
            lat_new = np.array(lat_new)
            data_interp = np.full((len(lat_new), len(lon_new)), np.nan)

            for i_new in range(len(lat_new)):
                lat_idx = min(i_new // interp_factor, len(lat_orig) - 1)
                for j_new in range(len(lon_new)):
                    lon_idx = min(j_new // interp_factor, len(lon_orig) - 1)
                    if not np.isnan(data[lat_idx, lon_idx]):
                        data_interp[i_new, j_new] = data[lat_idx, lon_idx]

            lat_data = lat_new
            lon_data = lon_new
            data = data_interp

        lat_data, lon_data, data, lat_stride, lon_stride = downsample_grid(
            np.asarray(lat_data),
            np.asarray(lon_data),
            np.asarray(data),
            max_points=max_points,
        )

        grid_points = []
        for i, lat in enumerate(lat_data):
            for j, lon in enumerate(lon_data):
                value = float(data[i, j])
                if not np.isnan(value):
                    grid_points.append({"lon": float(lon), "lat": float(lat), "value": value})

        return jsonify(
            {
                "filename": filename,
                "grid": grid_points,
                "bounds": {
                    "lat": {"min": float(lat_data.min()), "max": float(lat_data.max())},
                    "lon": {"min": float(lon_data.min()), "max": float(lon_data.max())},
                },
                "dataRange": {"min": float(np.nanmin(data)), "max": float(np.nanmax(data))},
                "gridSize": {
                    "lat": len(lat_data),
                    "lon": len(lon_data),
                    "total": len(grid_points),
                },
                "sampling": {
                    "applied": lat_stride > 1 or lon_stride > 1,
                    "latStride": lat_stride,
                    "lonStride": lon_stride,
                    "maxPoints": max_points,
                },
                "metadata": {
                    "units": metadata["units"],
                    "description": metadata["description"],
                    "variable": metadata["displayName"],
                    "variableKey": metadata["variableKey"],
                    "dataVariable": metadata["dataVar"],
                    "timeIndex": time_index,
                    "timeSteps": metadata["timeSteps"],
                },
            }
        )
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


def _render_tile_png(bundle, z, x, y, tile_size=256):
    """Render a single map tile PNG from a cached grid bundle."""
    lat_data, lon_data = bundle["lat"], bundle["lon"]
    west, south, east, north = latlon_to_tile_bounds(z, x, y)

    if east < bundle["west"] or west > bundle["east"] or north < bundle["south"] or south > bundle["north"]:
        empty = Image.new("RGBA", (tile_size, tile_size), (0, 0, 0, 0))
        buffer = io.BytesIO()
        empty.save(buffer, format="PNG")
        return buffer.getvalue()

    sample_lat, sample_lon = sample_tile_latlon(z, x, y, tile_size=tile_size)

    if not bundle["regular"]:
        # Curvilinear grid: conservative nearest lookup
        sampled = nearest_sample_generic(
            bundle["values"].astype(np.float64), lat_data, lon_data, sample_lat, sample_lon
        )
    elif bundle["categorical"]:
        # Categorical data: nearest cell (no fake interpolated classes)
        sampled = nearest_sample_regular_grid(
            bundle["values"].astype(np.float64), lat_data, lon_data, sample_lat, sample_lon
        )
    else:
        # Continuous data: bicubic smoothing + anti-aliased area averaging
        sampled = _smooth_sample(bundle, z, x, y, sample_lat, sample_lon, tile_size=tile_size)

    vmin, vmax = bundle["vmin"], bundle["vmax"]
    stops = bundle["stops"]
    transparent_below = bundle["transparent_below"]

    if bundle["categorical"]:
        rgba = colorize_values(
            sampled,
            vmin, vmax,
            transparent_below=transparent_below,
            color_stops=stops,
            discrete=True,
            discrete_levels=bundle["discrete_levels"],
        )
    else:
        rgba = colorize_values(
            sampled,
            vmin, vmax,
            transparent_below=transparent_below,
            color_stops=stops,
        )

    image = Image.fromarray(rgba)
    buffer = io.BytesIO()
    image.save(buffer, format="PNG")
    return buffer.getvalue()


def _png_response(png_bytes, etag=None, status=200):
    resp = make_response(png_bytes, status)
    resp.headers["Content-Type"] = "image/png"
    resp.headers["Cache-Control"] = "public, max-age=86400"
    if etag:
        resp.headers["ETag"] = f'"{etag}"'
    return resp


@app.route("/api/tiles/<int:z>/<int:x>/<int:y>.png", methods=["GET"])
def get_raster_tile(z, x, y):
    dataset_id = request.args.get("dataset", "")
    filename = request.args.get("filename", "")
    time_index = request.args.get("time_index", type=int, default=0)
    tile_size = 256

    if not dataset_id:
        return jsonify({"error": "Missing dataset parameter"}), 400
    if not filename:
        return jsonify({"error": "Missing filename parameter"}), 400

    filepath = resolve_filepath(dataset_id, filename)
    if not os.path.exists(filepath):
        return jsonify({"error": "File not found"}), 404

    try:
        stat = os.stat(filepath)
        etag = _tile_etag(
            dataset_id, filename, time_index, z, x, y, stat.st_mtime_ns, stat.st_size
        )

        if_none_match = request.headers.get("If-None-Match", "")
        if if_none_match and etag in {tag.strip().strip('"') for tag in if_none_match.split(",")}:
            return _png_response(b"", etag=etag, status=304)

        png_bytes = _tile_cache_read(etag)
        if png_bytes is None:
            bundle = _get_grid_bundle(dataset_id, filename, time_index, filepath)
            png_bytes = _render_tile_png(bundle, z, x, y, tile_size=tile_size)
            _tile_cache_write(etag, png_bytes)
        return _png_response(png_bytes, etag=etag)
    except Exception as exc:
        print(f"[TILE ERROR] z={z} x={x} y={y} dataset={dataset_id} file={filename}: {exc}")
        return jsonify({"error": str(exc)}), 500


@app.route("/api/point", methods=["GET"])
def get_point_data():
    filename = request.args.get("filename")
    dataset_id = request.args.get("dataset", "")
    lat = request.args.get("lat", type=float)
    lon = request.args.get("lon", type=float)
    time_index = request.args.get("time_index", type=int, default=0)

    if not dataset_id:
        return jsonify({"error": "Missing dataset parameter"}), 400
    if not filename or lat is None or lon is None:
        return jsonify({"error": "Missing parameters"}), 400

    filepath = resolve_filepath(dataset_id, filename)
    if not os.path.exists(filepath):
        return jsonify({"error": "File not found"}), 404

    try:
        metadata = inspect_nc_metadata(filepath, os.path.basename(filename))
        with _locked_nc(filepath) as ds:
            lat_data = np.asarray(ds.variables[metadata["latVar"]][:], dtype=np.float64)
            lon_data = np.asarray(ds.variables[metadata["lonVar"]][:], dtype=np.float64)
            data = extract_2d_slice(ds.variables[metadata["dataVar"]][:], time_index=time_index)
            data = to_float_array_with_nan(data)
            data, lon_data = normalize_longitude(data, lon_data)

        lat_idx = np.abs(lat_data - lat).argmin()
        lon_idx = np.abs(lon_data - lon).argmin()

        value = float(data[lat_idx, lon_idx])
        nearest_lat = float(lat_data[lat_idx])
        nearest_lon = float(lon_data[lon_idx])

        return jsonify(
            {
                "filename": filename,
                "query": {"lat": lat, "lon": lon},
                "nearest": {
                    "lat": nearest_lat,
                    "lon": nearest_lon,
                    "latIndex": int(lat_idx),
                    "lonIndex": int(lon_idx),
                },
                "value": value if not np.isnan(value) else None,
                "metadata": {
                    "units": metadata["units"],
                    "description": metadata["description"],
                    "variable": metadata["displayName"],
                    "variableKey": metadata["variableKey"],
                    "dataVariable": metadata["dataVar"],
                    "timeIndex": time_index,
                    "timeSteps": metadata["timeSteps"],
                },
            }
        )
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@app.route("/api/download/<path:filename>", methods=["GET"])
def download_file(filename):
    dataset_id = request.args.get("dataset", "")
    if not dataset_id:
        return jsonify({"error": "Missing dataset parameter"}), 400

    filepath = resolve_filepath(dataset_id, filename)
    if not os.path.exists(filepath):
        return jsonify({"error": "File not found"}), 404

    return send_file(filepath, as_attachment=True, download_name=os.path.basename(filename))


@app.route("/api/metadata/<path:filename>", methods=["GET"])
def get_metadata(filename):
    dataset_id = request.args.get("dataset", "")
    if not dataset_id:
        return jsonify({"error": "Missing dataset parameter"}), 400

    filepath = resolve_filepath(dataset_id, filename)
    if not os.path.exists(filepath):
        return jsonify({"error": "File not found"}), 404

    try:
        with _locked_nc(filepath) as ds:
            info = {
                "filename": filename,
                "dimensions": {name: len(dim) for name, dim in ds.dimensions.items()},
                "variables": [
                    {
                        "name": var.name,
                        "shape": var.shape,
                        "dimensions": var.dimensions,
                        "dtype": str(var.dtype),
                        "attributes": {attr: var.getncattr(attr) for attr in var.ncattrs()},
                    }
                    for var in ds.variables.values()
                ],
                "global_attributes": {attr: ds.getncattr(attr) for attr in ds.ncattrs()},
            }
        return jsonify(info)
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@app.route("/api/datasets", methods=["GET"])
def list_datasets():
    """List all available datasets under the dataset root."""
    datasets = []
    if os.path.exists(DATA_ROOT):
        for entry in sorted(os.listdir(DATA_ROOT)):
            entry_path = os.path.join(DATA_ROOT, entry)
            if not os.path.isdir(entry_path):
                continue

            years = []
            file_count = 0
            for sub in sorted(os.listdir(entry_path)):
                sub_path = os.path.join(entry_path, sub)
                if os.path.isdir(sub_path) and sub.isdigit():
                    years.append(int(sub))
                    file_count += len(
                        [file_name for file_name in os.listdir(sub_path) if file_name.endswith(".nc")]
                    )

            datasets.append(
                {
                    "id": entry,
                    "name": entry.replace("-", " ").replace("_", " ").title(),
                    "years": sorted(years),
                    "fileCount": file_count,
                }
            )

    return jsonify({"datasets": datasets})


if __name__ == "__main__":
    print("=" * 60)
    print("NC Data Visualization Backend (Dataset-aware)")
    print("=" * 60)
    print(f"Data root: {DATA_ROOT}")
    print(f"Serving frontend from: {FRONTEND_DIR}")
    print(f"Grid cache budget: {GRID_CACHE_MAX_BYTES // (1024 * 1024)} MB, "
          f"tile cache budget: {TILE_CACHE_MAX_BYTES // (1024 * 1024)} MB at {_tile_cache_dir}")
    print("")
    print("API Endpoints:")
    print("  GET /api/datasets                     - List all datasets")
    print("  GET /api/files?dataset=X              - List NC files for dataset")
    print("  GET /api/data/<path>?dataset=X        - Get data (downsampled)")
    print("  GET /api/stats/<path>?dataset=X       - Get statistics only (no grid)")
    print("  GET /api/grid/<path>?dataset=X        - Get grid data for map")
    print("  GET /api/point?filename=...&dataset=...&lat=...&lon=... - Get point value")
    print("  GET /api/tiles/<z>/<x>/<y>.png?dataset=X&filename=Y - Rendered map tile")
    print("  GET /api/download/<path>?dataset=X    - Download NC file")
    print("  GET /api/metadata/<path>?dataset=X    - Get file metadata")
    print("")

    # Production mode (multi-user): VIS_WSGI=waitress python app.py
    # Dev mode stays on the Flask built-in server (threaded).
    _port = int(os.environ.get("PORT", "5000"))
    _host = os.environ.get("VIS_HOST", "127.0.0.1")
    if os.environ.get("VIS_WSGI", "").lower() in ("waitress", "1", "true", "yes"):
        from waitress import serve

        _threads = int(os.environ.get("VIS_THREADS", "16"))
        print(f"Starting waitress (production WSGI) on http://{_host}:{_port} "
              f"with {_threads} threads")
        print("=" * 60)
        serve(app, host=_host, port=_port, threads=_threads)
    else:
        print(f"Starting development server on http://{_host}:{_port}")
        print("=" * 60)
        app.run(host=_host, port=_port, debug=False, threaded=True)
