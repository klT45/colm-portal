#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
NC data visualization backend.

Provides dataset-aware APIs for scanning dataset folders and rendering NC files
stored under: data/dataset/<dataset_id>/<year>/<file>.nc
"""

import contextlib
import functools
import io
import os
import re
import threading
import time
from collections import OrderedDict
from urllib.parse import unquote, urlsplit

import netCDF4 as nc4
import numpy as np
from flask import Flask, jsonify, request, send_file, send_from_directory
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

_nc_lock = threading.Lock()
_data_cache = OrderedDict()
_metadata_cache = {}
_tile_cache = OrderedDict()
_file_list_cache = {}
_land_rings_cache = None
_land_mask_cache = {}
MAX_CACHE_SIZE = 24
MAX_TILE_CACHE_SIZE = 1024
MAX_TILE_CACHE_BYTES = 48 * 1024 * 1024
_tile_cache_bytes = 0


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
    """Return cached metadata for an NC file (with lock) to avoid repeated HDF5 opens."""
    import copy
    abs_path = os.path.abspath(filepath)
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
    time_labels = []
    if time_steps > 0 and "time" in ds.variables:
        t_var = ds.variables["time"]
        try:
            t_vals = t_var[:]
            units_str = str(getattr(t_var, "units", ""))
            if units_str.lower() in ("month", "months"):
                month_names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
                               "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
                for v in t_vals[:time_steps]:
                    idx = int(v) - 1
                    time_labels.append(month_names[idx % 12] if 0 <= idx < 12 else f"M{int(v)}")
            else:
                dates = nc4.num2date(t_vals[:time_steps], units_str)
                time_labels = [str(d)[:10] for d in dates]
        except Exception:
            time_labels = [f"Step {i + 1}" for i in range(time_steps)]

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
        "timeLabels": time_labels,
    }


def inspect_nc_metadata(filepath, fallback_filename=None):
    """Read primary NC metadata (backward-compatible wrapper with cache + lock)."""
    return _cached_metadata(filepath, fallback_filename)


def scan_dataset_files(dataset_id):
    """Scan a dataset directory and return NC file metadata (cached for 30s)."""
    cache_key = str(dataset_id)
    now = time.time()
    cached_entry = _file_list_cache.get(cache_key)
    if cached_entry and now - cached_entry[0] < 30:
        return cached_entry[1], cached_entry[2]
    result = _scan_dataset_files_uncached(dataset_id)
    _file_list_cache[cache_key] = (now, result[0], result[1])
    return result


def _scan_dataset_files_uncached(dataset_id):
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
                "timeLabels": metadata.get("timeLabels", []),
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


PALETTES = {
    "viridis": DEFAULT_COLORS,
    "diverging": DIVERGING_COLORS,
    "thermal": [
        "#313695", "#4575b4", "#74add1", "#abd9e9", "#e0f3f8", "#ffffbf",
        "#fee090", "#fdae61", "#f46d43", "#d73027", "#a50026",
    ],
    "vegetation": [
        "#dccba7", "#ccc790", "#b2c475", "#97b85e", "#7eab4f", "#639c44",
        "#4b8b3a", "#387a31", "#286728", "#1c5422", "#13421b",
    ],
    "blues": [
        "#f7fbff", "#deebf7", "#c6dbef", "#9ecae1", "#6baed6",
        "#4292c6", "#2171b5", "#08519c", "#08306b",
    ],
    "terrain": [
        "#2b83ba", "#abdda4", "#e6f598", "#ffffbf", "#fee08b",
        "#dfc27d", "#c58545", "#a6611a", "#543005",
    ],
}

PALETTE_STOPS = {
    name: np.array([hex_to_rgb(c) for c in colors], dtype=np.float32)
    for name, colors in PALETTES.items()
}

COLOR_STOPS = PALETTE_STOPS["viridis"]
DIVERGING_STOPS = PALETTE_STOPS["diverging"]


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


def guess_color_stops(data, metadata=None, palette=None):
    """Choose colormap stops; categorical data returns None."""
    style = resolve_color_style(data, metadata, palette=palette or "auto")
    return None if style["isCategorical"] else style["stops"]


def auto_palette_key(data, metadata, diff_mode=False):
    if diff_mode:
        return "diverging"
    metadata = metadata or {}
    cat = str(metadata.get("category", "")).lower()
    vk = str(metadata.get("variableKey", "")).lower()
    if "temperature" in cat or "temperature" in vk:
        return "thermal"
    if "lai" in vk or cat in ("lai", "vegetation"):
        return "vegetation"
    if cat in ("precipitation", "humidity", "soil_water", "water_capacity", "snow", "runoff"):
        return "blues"
    if cat == "elevation" or vk == "dem":
        return "terrain"
    vmin = float(np.nanmin(data))
    vmax = float(np.nanmax(data))
    if vmin < 0 < vmax:
        return "diverging"
    return "viridis"


def resolve_color_style(data, metadata, palette="auto", vmin=None, vmax=None, diff_mode=False, range_data=None):
    """Return unified color style for both tiles and /api/data legend."""
    metadata = metadata or {}
    is_cat = (not diff_mode) and is_categorical_data(data, metadata)

    if is_cat:
        finite = data[np.isfinite(data)]
        unique_vals = np.unique(finite)
        n_cats = min(len(unique_vals), len(CATEGORICAL_COLORS))
        level_idx = np.linspace(0, len(unique_vals) - 1, n_cats, dtype=int)
        levels = unique_vals[level_idx]
        stops = np.array(
            [hex_to_rgb(CATEGORICAL_COLORS[i]) for i in range(n_cats)], dtype=np.float32
        )
        lo, hi = robust_range(data)
        categories = [
            {"value": float(levels[i]), "color": CATEGORICAL_COLORS[i]}
            for i in range(n_cats)
        ]
        return {
            "vmin": float(levels.min()) if len(levels) else lo,
            "vmax": float(levels.max()) if len(levels) else hi,
            "rangeMin": lo,
            "rangeMax": hi,
            "stops": stops,
            "discrete": True,
            "levels": levels,
            "isCategorical": True,
            "palette": "categorical",
            "colorStopsHex": [CATEGORICAL_COLORS[i] for i in range(n_cats)],
            "categories": categories,
        }

    palette_key = palette if palette and palette in PALETTE_STOPS else auto_palette_key(data, metadata, diff_mode)
    stops = PALETTE_STOPS[palette_key]
    lo, hi = robust_range(range_data if range_data is not None else data)
    if vmin is not None and np.isfinite(vmin):
        lo = float(vmin)
    if vmax is not None and np.isfinite(vmax):
        hi = float(vmax)
    if palette_key == "diverging" and lo < 0 < hi and vmin is None and vmax is None:
        m = max(abs(lo), abs(hi))
        lo, hi = -m, m
    if hi <= lo:
        hi = lo + 1.0
    return {
        "vmin": lo,
        "vmax": hi,
        "rangeMin": float(np.nanmin(data)),
        "rangeMax": float(np.nanmax(data)),
        "stops": stops,
        "discrete": False,
        "levels": None,
        "isCategorical": False,
        "palette": palette_key,
        "colorStopsHex": list(PALETTES[palette_key]),
        "categories": None,
    }


def style_public_dict(style):
    return {
        "displayMin": style["vmin"],
        "displayMax": style["vmax"],
        "colorStops": style["colorStopsHex"],
        "palette": style["palette"],
        "isCategorical": style["isCategorical"],
        "discreteLevels": style["levels"].tolist() if style["levels"] is not None else None,
        "categories": style["categories"],
    }


_frame_style_cache = OrderedDict()
_FRAME_STYLE_CACHE_MAX = 32


def get_frame_render_data(dataset_id, filename, time_index=0, palette="auto",
                          vmin=None, vmax=None, diff_file=""):
    """Load slice (+ optional diff baseline) and resolve color style, cached per frame."""
    cache_key = (dataset_id, filename, int(time_index), palette, vmin, vmax, diff_file or "")
    if cache_key in _frame_style_cache:
        _frame_style_cache.move_to_end(cache_key)
        return _frame_style_cache[cache_key]

    lat_data, lon_data, data, metadata = load_full_resolution_data(dataset_id, filename, time_index)
    if diff_file:
        b_lat, b_lon, base_data, base_meta = load_full_resolution_data(dataset_id, diff_file, time_index)
        diff_metadata = dict(metadata)
        diff_metadata["displayName"] = f"{metadata['displayName']} - {base_meta['displayName']}"
        if data.shape == base_data.shape and np.allclose(lat_data, b_lat) and np.allclose(lon_data, b_lon):
            data_for_range = np.where(np.isfinite(data) & np.isfinite(base_data), data - base_data, np.nan)
        else:
            lon_mesh, lat_mesh = np.meshgrid(lon_data, lat_data)
            base_resampled = bilinear_sample_regular_grid(
                base_data, b_lat, b_lon, lat_mesh, lon_mesh, nan_tolerant=True
            )
            data_for_range = np.where(np.isfinite(data) & np.isfinite(base_resampled), data - base_resampled, np.nan)
        style = resolve_color_style(data_for_range, diff_metadata, palette="diverging", vmin=vmin, vmax=vmax, diff_mode=True)
        entry = (lat_data, lon_data, data, (b_lat, b_lon, base_data), metadata, style)
    else:
        style = resolve_color_style(
            data, metadata, palette=palette, vmin=vmin, vmax=vmax,
            range_data=range_data_for_style(data, lat_data, lon_data, metadata),
        )
        entry = (lat_data, lon_data, data, None, metadata, style)

    _frame_style_cache[cache_key] = entry
    _frame_style_cache.move_to_end(cache_key)
    while len(_frame_style_cache) > _FRAME_STYLE_CACHE_MAX:
        _frame_style_cache.popitem(last=False)
    return entry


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
        rgba[finite_mask, 3] = 255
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
    rgba[..., 3] = np.where(finite_mask, 255, 0).astype(np.uint8)
    if transparent_below is not None:
        rgba[..., 3] = np.where(
            finite_mask & (values > transparent_below),
            rgba[..., 3],
            0,
        ).astype(np.uint8)
    return rgba


def get_transparent_threshold(metadata, data):
    """Only NaN/masked pixels are transparent; zero-valued physical cells stay visible."""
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


def bilinear_sample_regular_grid(data, lat_values, lon_values, sample_lat, sample_lon,
                                 nan_tolerant=False):
    """Sample a regular lat/lon grid with bilinear weights.

    With nan_tolerant=True, weights are renormalized over finite neighbors so
    coastlines keep crisp extent instead of eroding by one full grid cell.
    """
    lat_values = np.asarray(lat_values, dtype=np.float64)
    lon_values = np.asarray(lon_values, dtype=np.float64)
    data = np.asarray(data, dtype=np.float64)

    lon_step = (lon_values[1] - lon_values[0]) if len(lon_values) > 1 else 1.0
    lat_step_signed = (lat_values[1] - lat_values[0]) if len(lat_values) > 1 else 1.0
    lon_step = abs(lon_step) if lon_step != 0 else 1.0
    lat_step = abs(lat_step_signed)

    raw_lon_pos = (sample_lon - lon_values[0]) / lon_step
    if lat_values[0] > lat_values[-1]:
        raw_lat_pos = (lat_values[0] - sample_lat) / lat_step
    else:
        raw_lat_pos = (sample_lat - lat_values[0]) / lat_step

    max_lon_idx = len(lon_values) - 1
    max_lat_idx = len(lat_values) - 1
    lon_pos = np.clip(raw_lon_pos, 0.0, max_lon_idx)
    lat_pos = np.clip(raw_lat_pos, 0.0, max_lat_idx)

    lon0 = np.clip(np.floor(lon_pos).astype(np.int32), 0, max(0, max_lon_idx - 1)) if max_lon_idx > 0 else np.zeros_like(lon_pos, dtype=np.int32)
    lat0 = np.clip(np.floor(lat_pos).astype(np.int32), 0, max(0, max_lat_idx - 1)) if max_lat_idx > 0 else np.zeros_like(lat_pos, dtype=np.int32)
    lon1 = np.minimum(lon0 + 1, max_lon_idx)
    lat1 = np.minimum(lat0 + 1, max_lat_idx)

    half_lon = 0.5 if len(lon_values) > 1 else 0.0
    half_lat = 0.5 if len(lat_values) > 1 else 0.0
    valid = (
        (raw_lon_pos >= -half_lon)
        & (raw_lon_pos <= max_lon_idx + half_lon)
        & (raw_lat_pos >= -half_lat)
        & (raw_lat_pos <= max_lat_idx + half_lat)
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

    fx = lon_frac[valid]
    fy = lat_frac[valid]

    if not nan_tolerant:
        top = v00 * (1.0 - fx) + v01 * fx
        bottom = v10 * (1.0 - fx) + v11 * fx
        sampled_valid = top * (1.0 - fy) + bottom * fy
        nan_mask = np.isnan(v00) | np.isnan(v01) | np.isnan(v10) | np.isnan(v11)
        sampled_valid[nan_mask] = np.nan
    else:
        w00 = (1.0 - fx) * (1.0 - fy)
        w01 = fx * (1.0 - fy)
        w10 = (1.0 - fx) * fy
        w11 = fx * fy
        m00 = np.isfinite(v00)
        m01 = np.isfinite(v01)
        m10 = np.isfinite(v10)
        m11 = np.isfinite(v11)
        wsum = w00 * m00 + w01 * m01 + w10 * m10 + w11 * m11
        vsum = (
            w00 * np.where(m00, v00, 0.0)
            + w01 * np.where(m01, v01, 0.0)
            + w10 * np.where(m10, v10, 0.0)
            + w11 * np.where(m11, v11, 0.0)
        )
        sampled_valid = np.where(wsum > 1e-6, vsum / np.maximum(wsum, 1e-12), np.nan)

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


def should_use_nearest(lat_data, lon_data, threshold=200):
    """Use nearest-neighbor sampling when data grid is coarse (< threshold cells per axis)."""
    return len(lat_data) < threshold or len(lon_data) < threshold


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


def _cache_key(dataset_id, filename, time_index):
    return (str(dataset_id), str(filename), int(time_index))


def _read_2d_data_slice(ds, metadata, time_index=0):
    """Read only the needed 2D slice from an ND variable (avoids full 365-step reads)."""
    var = ds.variables[metadata["dataVar"]]
    if len(var.dimensions) <= 2:
        return to_float_array_with_nan(var[:])

    spatial_dims = set()
    for coord_name in (metadata["latVar"], metadata["lonVar"]):
        if coord_name in ds.variables:
            spatial_dims.update(ds.variables[coord_name].dimensions)
    if not spatial_dims:
        spatial_dims.update(var.dimensions[-2:])

    indexers = []
    non_spatial_used = False
    for dim_name in var.dimensions:
        if dim_name in spatial_dims:
            indexers.append(slice(None))
        elif not non_spatial_used:
            dim_size = var.shape[len(indexers)]
            indexers.append(min(max(int(time_index), 0), dim_size - 1))
            non_spatial_used = True
        else:
            indexers.append(0)
    data = to_float_array_with_nan(var[tuple(indexers)]).squeeze()
    if data.ndim != 2:
        data = extract_2d_slice(to_float_array_with_nan(var[:]), time_index=time_index)
    return data


def _get_land_rings():
    global _land_rings_cache
    if _land_rings_cache is not None:
        return _land_rings_cache
    import json
    geo_path = os.path.join(FRONTEND_DIR, "lib", "ne_110m_land.geojson")
    rings = []
    try:
        with open(geo_path, encoding="utf-8") as f:
            gj = json.load(f)
        for feat in gj.get("features", []):
            geom = feat.get("geometry") or {}
            coords = geom.get("coordinates") or []
            polys = [coords] if geom.get("type") == "Polygon" else coords
            for poly in polys:
                if poly and len(poly[0]) >= 3:
                    ring = np.asarray(poly[0], dtype=np.float64)
                    if ring[:, 0].max() - ring[:, 0].min() > 300:
                        ring = np.column_stack([np.where(ring[:, 0] < 0, ring[:, 0] + 360.0, ring[:, 0]), ring[:, 1]])
                        rings.append((ring, True, float(ring[:, 0].min()), float(ring[:, 0].max()),
                                      float(ring[:, 1].min()), float(ring[:, 1].max())))
                    else:
                        rings.append((ring, False, float(ring[:, 0].min()), float(ring[:, 0].max()),
                                      float(ring[:, 1].min()), float(ring[:, 1].max())))
    except Exception as exc:
        print(f"[LAND MASK WARN] {exc}")
    _land_rings_cache = rings
    return rings


def _get_land_mask(lat_data, lon_data):
    lat = np.asarray(lat_data, dtype=np.float64)
    lon = np.asarray(lon_data, dtype=np.float64)
    cache_key = (len(lat), float(lat[0]), float(lat[-1]), len(lon), float(lon[0]), float(lon[-1]))
    cached = _land_mask_cache.get(cache_key)
    if cached is not None:
        return cached

    lon_grid, lat_grid = np.meshgrid(lon, lat)
    pts_lon = lon_grid.ravel()
    pts_lat = lat_grid.ravel()
    inside = np.zeros(pts_lon.shape, dtype=bool)
    for ring, shifted, minx, maxx, miny, maxy in _get_land_rings():
        query_lon = np.mod(pts_lon, 360.0) if shifted else pts_lon
        cand = np.where((query_lon >= minx) & (query_lon <= maxx) & (pts_lat >= miny) & (pts_lat <= maxy))[0]
        if not len(cand):
            continue
        x = query_lon[cand]
        y = pts_lat[cand]
        odd = np.zeros(len(cand), dtype=bool)
        n = len(ring)
        for i in range(n):
            x1, y1 = ring[i]
            x2, y2 = ring[(i + 1) % n]
            denom = (y2 - y1) if (y2 - y1) != 0 else 1e-30
            odd ^= ((y1 > y) != (y2 > y)) & (x < (x2 - x1) * (y - y1) / denom + x1)
        inside[cand] ^= odd
    mask = inside.reshape(len(lat), len(lon))
    if len(_land_mask_cache) >= 8:
        _land_mask_cache.clear()
    _land_mask_cache[cache_key] = mask
    return mask


def is_ocean_zero_lai(metadata, data):
    """LAI products encode ocean cells as 0 without NaN; mask those cells for stats only (tiles stay smooth)."""
    vk = str((metadata or {}).get("variableKey", "")).lower()
    cat = str((metadata or {}).get("category", "")).lower()
    return (cat == "lai" or "lai" in vk) and np.ndim(data) == 2 and float(np.isnan(data).mean()) <= 0.2


def range_data_for_style(data, lat_data, lon_data, metadata):
    if not is_ocean_zero_lai(metadata, data) or data.shape != (len(lat_data), len(lon_data)):
        return None
    return np.where(_get_land_mask(lat_data, lon_data), data, np.nan)


def finite_stat_values(data, lat_data, lon_data, metadata):
    masked = range_data_for_style(data, lat_data, lon_data, metadata)
    target = masked if masked is not None else data
    return target[np.isfinite(target)]


def load_full_resolution_data(dataset_id, filename, time_index=0):
    key = _cache_key(dataset_id, filename, time_index)
    with _nc_lock:
        cached = _data_cache.get(key)
        if cached is not None:
            _data_cache.move_to_end(key)
            return cached

    filepath = resolve_filepath(dataset_id, filename)
    with _locked_nc(filepath) as ds:
        metadata = _read_metadata_from_ds(ds, os.path.basename(filename))
        lat_data = np.asarray(ds.variables[metadata["latVar"]][:], dtype=np.float64)
        lon_data = np.asarray(ds.variables[metadata["lonVar"]][:], dtype=np.float64)
        data = _read_2d_data_slice(ds, metadata, time_index=time_index)
    data, lon_data = normalize_longitude(data, lon_data)

    result = (lat_data, lon_data, np.asarray(data, dtype=np.float64), metadata)
    with _nc_lock:
        _data_cache[key] = result
        _data_cache.move_to_end(key)
        while len(_data_cache) > MAX_CACHE_SIZE:
            _data_cache.popitem(last=False)
    return result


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
    palette = request.args.get("palette", "auto")
    vmin_arg = request.args.get("vmin", type=float)
    vmax_arg = request.args.get("vmax", type=float)
    diff_file = request.args.get("diff_file", "")
    if not dataset_id:
        return jsonify({"error": "Missing dataset parameter"}), 400

    filepath = resolve_filepath(dataset_id, filename)
    if not os.path.exists(filepath):
        return jsonify({"error": "File not found"}), 404

    try:
        lat_data, lon_data, data, diff_info, metadata, style = get_frame_render_data(
            dataset_id, filename, time_index, palette=palette,
            vmin=vmin_arg, vmax=vmax_arg, diff_file=diff_file,
        )
        display_data = data
        if diff_info is not None:
            b_lat, b_lon, base_data = diff_info
            if data.shape == base_data.shape and np.allclose(lat_data, b_lat) and np.allclose(lon_data, b_lon):
                display_data = np.where(np.isfinite(data) & np.isfinite(base_data), data - base_data, np.nan)

        if diff_info is None:
            finite = finite_stat_values(data, lat_data, lon_data, metadata)
        else:
            finite = display_data[np.isfinite(display_data)]
        data_min = float(np.min(finite)) if finite.size else 0.0
        data_max = float(np.max(finite)) if finite.size else 1.0
        data_mean = float(np.mean(finite)) if finite.size > 0 else None

        orig_lat_min = float(lat_data.min())
        orig_lat_max = float(lat_data.max())
        orig_lon_min = float(lon_data.min())
        orig_lon_max = float(lon_data.max())
        orig_lat_count = len(lat_data)
        orig_lon_count = len(lon_data)
        orig_shape = list(data.shape)

        lat_vals, lon_vals, data_ds, lat_stride, lon_stride = downsample_grid(
            np.asarray(lat_data), np.asarray(lon_data), np.asarray(display_data), max_points=max_points,
        )

        lat_step = abs(orig_lat_max - orig_lat_min) / max(orig_lat_count - 1, 1) if orig_lat_count > 1 else 0
        lon_step = abs(lon_data[1] - lon_data[0]) if len(lon_data) > 1 else abs(orig_lon_max - orig_lon_min) / max(orig_lon_count - 1, 1)
        time_labels = metadata.get("timeLabels") or []
        time_label = time_labels[time_index] if 0 <= time_index < len(time_labels) else (f"Step {time_index + 1}" if metadata["timeSteps"] > 0 else None)

        payload_data = {
            "variable": metadata["dataVar"],
            "values": array_to_jsonable(data_ds),
            "min": data_min,
            "max": data_max,
            "mean": data_mean,
            "shape": orig_shape,
        }
        payload_data.update(style_public_dict(style))

        return jsonify({
            "filename": filename,
            "diffFile": diff_file or None,
            "bounds": {
                "lat": {"min": orig_lat_min - lat_step / 2, "max": orig_lat_max + lat_step / 2},
                "lon": {"min": orig_lon_min - lon_step / 2, "max": orig_lon_max + lon_step / 2},
            },
            "lat": {"values": lat_vals.tolist(), "min": orig_lat_min, "max": orig_lat_max, "count": orig_lat_count},
            "lon": {"values": lon_vals.tolist(), "min": orig_lon_min, "max": orig_lon_max, "count": orig_lon_count},
            "data": payload_data,
            "sampling": {"applied": lat_stride > 1 or lon_stride > 1, "latStride": lat_stride, "lonStride": lon_stride, "maxPoints": max_points},
            "metadata": {
                "units": metadata["units"],
                "description": metadata["description"],
                "variable": metadata["displayName"],
                "variableKey": metadata["variableKey"],
                "dataVariable": metadata["dataVar"],
                "category": metadata["category"],
                "timeIndex": time_index,
                "timeSteps": metadata["timeSteps"],
                "timeLabel": time_label,
                "timeLabels": time_labels,
            },
        })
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
        lat_data, lon_data, data, _, metadata, style = get_frame_render_data(
            dataset_id, filename, time_index
        )
        finite = data[np.isfinite(data)]
        data_mean = float(np.mean(finite)) if finite.size > 0 else None

        return jsonify({
            "filename": filename,
            "bounds": {
                "lat": {"min": float(lat_data.min()), "max": float(lat_data.max())},
                "lon": {"min": float(lon_data.min()), "max": float(lon_data.max())},
            },
            "stats": {
                "min": float(np.min(finite)) if finite.size else 0.0,
                "max": float(np.max(finite)) if finite.size else 1.0,
                "mean": data_mean,
                "count": int(finite.size),
                "displayMin": style["vmin"],
                "displayMax": style["vmax"],
            },
            "shape": list(data.shape),
            "metadata": {
                "units": metadata["units"],
                "description": metadata["description"],
                "variable": metadata["displayName"],
                "variableKey": metadata["variableKey"],
                "dataVariable": metadata["dataVar"],
                "category": metadata["category"],
                "timeIndex": time_index,
                "timeSteps": metadata["timeSteps"],
            },
        })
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


def _cache_tile_png(cache_key, png_bytes):
    global _tile_cache_bytes
    with _nc_lock:
        if cache_key in _tile_cache:
            return
        _tile_cache[cache_key] = png_bytes
        _tile_cache_bytes += len(png_bytes)
        while len(_tile_cache) > MAX_TILE_CACHE_SIZE or _tile_cache_bytes > MAX_TILE_CACHE_BYTES:
            _, evicted = _tile_cache.popitem(last=False)
            _tile_cache_bytes -= len(evicted)


def _png_response(png_bytes):
    resp = send_file(io.BytesIO(png_bytes), mimetype="image/png")
    resp.headers["Cache-Control"] = "public, max-age=3600"
    return resp


@app.route("/api/tiles/<int:z>/<int:x>/<int:y>.png", methods=["GET"])
def get_raster_tile(z, x, y):
    dataset_id = request.args.get("dataset", "")
    filename = request.args.get("filename", "")
    time_index = request.args.get("time_index", type=int, default=0)
    smooth_arg = request.args.get("smooth", "1")
    palette = request.args.get("palette", "auto")
    vmin_arg = request.args.get("vmin", type=float)
    vmax_arg = request.args.get("vmax", type=float)
    grid_arg = request.args.get("grid", "0")
    diff_file = request.args.get("diff_file", "")
    tile_size = 256

    if not dataset_id or not filename:
        return jsonify({"error": "Missing dataset or filename parameter"}), 400

    filepath = resolve_filepath(dataset_id, filename)
    if not os.path.exists(filepath):
        return jsonify({"error": "File not found"}), 404

    cache_key = (z, x, y, dataset_id, filename, time_index, smooth_arg, palette, vmin_arg, vmax_arg, grid_arg, diff_file)
    with _nc_lock:
        cached_png = _tile_cache.get(cache_key)
        if cached_png is not None:
            _tile_cache.move_to_end(cache_key)
    if cached_png is not None:
        return _png_response(cached_png)

    try:
        lat_data, lon_data, data, diff_info, metadata, style = get_frame_render_data(
            dataset_id, filename, time_index, palette=palette,
            vmin=vmin_arg, vmax=vmax_arg, diff_file=diff_file,
        )
        west, south, east, north = latlon_to_tile_bounds(z, x, y)
        if east < float(np.min(lon_data)) or west > float(np.max(lon_data)) or north < float(np.min(lat_data)) or south > float(np.max(lat_data)):
            empty = Image.new("RGBA", (tile_size, tile_size), (0, 0, 0, 0))
            buffer = io.BytesIO()
            empty.save(buffer, format="PNG")
            png_bytes = buffer.getvalue()
            _cache_tile_png(cache_key, png_bytes)
            return _png_response(png_bytes)

        sample_lat, sample_lon = sample_tile_latlon(z, x, y, tile_size=tile_size)
        grid_regular = is_regular_grid(lat_data, lon_data)
        smooth_enabled = smooth_arg not in ("0", "false", "no")
        use_nearest = style["isCategorical"] or not smooth_enabled

        def sample_one(arr, lats, lons):
            if not is_regular_grid(lats, lons):
                return nearest_sample_generic(arr, lats, lons, sample_lat, sample_lon)
            if use_nearest:
                return nearest_sample_regular_grid(arr, lats, lons, sample_lat, sample_lon)
            return bilinear_sample_regular_grid(arr, lats, lons, sample_lat, sample_lon, nan_tolerant=True)

        sampled = sample_one(data, lat_data, lon_data)
        if diff_info is not None:
            b_lat, b_lon, base_data = diff_info
            base_sampled = sample_one(base_data, b_lat, b_lon)
            sampled = np.where(np.isfinite(sampled) & np.isfinite(base_sampled), sampled - base_sampled, np.nan)

        rgba = colorize_values(
            sampled,
            style["vmin"],
            style["vmax"],
            transparent_below=None,
            color_stops=style["stops"],
            discrete=style["discrete"],
            discrete_levels=style["levels"],
        )

        if grid_arg in ("1", "true") and grid_regular:
            world_size = tile_size * (2 ** z)
            lat_bounds = (lat_data[:-1] + lat_data[1:]) / 2.0
            lon_bounds = (lon_data[:-1] + lon_data[1:]) / 2.0
            for lat_val in lat_bounds:
                lat_rad = np.radians(np.clip(float(lat_val), -85.05, 85.05))
                world_y = (1.0 - np.log(np.tan(lat_rad) + 1.0 / np.cos(lat_rad)) / np.pi) / 2.0 * world_size
                tile_y = int(round(world_y - y * tile_size))
                if 0 <= tile_y < tile_size:
                    mask = rgba[tile_y, :, 3] > 0
                    rgba[tile_y, mask, :3] = 15
                    rgba[tile_y, mask, 3] = 255
            for lon_val in lon_bounds:
                world_x = (float(lon_val) + 180.0) / 360.0 * world_size
                tile_x = int(round(world_x - x * tile_size))
                if 0 <= tile_x < tile_size:
                    mask = rgba[:, tile_x, 3] > 0
                    rgba[mask, tile_x, :3] = 15
                    rgba[mask, tile_x, 3] = 255

        image = Image.fromarray(rgba, mode="RGBA")
        buffer = io.BytesIO()
        image.save(buffer, format="PNG")
        png_bytes = buffer.getvalue()
        _cache_tile_png(cache_key, png_bytes)
        return _png_response(png_bytes)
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

    if not dataset_id or not filename or lat is None or lon is None:
        return jsonify({"error": "Missing parameters"}), 400

    filepath = resolve_filepath(dataset_id, filename)
    if not os.path.exists(filepath):
        return jsonify({"error": "File not found"}), 404

    try:
        lat_data, lon_data, data, metadata = load_full_resolution_data(dataset_id, filename, time_index)
        lat_idx = int(np.abs(lat_data - lat).argmin())
        lon_idx = int(np.abs(lon_data - lon).argmin())
        raw_val = float(data[lat_idx, lon_idx])
        value = raw_val if np.isfinite(raw_val) else None

        return jsonify({
            "filename": filename,
            "query": {"lat": lat, "lon": lon},
            "nearest": {"lat": float(lat_data[lat_idx]), "lon": float(lon_data[lon_idx]), "latIndex": lat_idx, "lonIndex": lon_idx},
            "value": value,
            "timeLabel": (metadata.get("timeLabels") or [None])[time_index] if metadata.get("timeLabels") and 0 <= time_index < len(metadata["timeLabels"]) else None,
            "metadata": {
                "units": metadata["units"],
                "description": metadata["description"],
                "variable": metadata["displayName"],
                "variableKey": metadata["variableKey"],
                "dataVariable": metadata["dataVar"],
                "timeIndex": time_index,
                "timeSteps": metadata["timeSteps"],
            },
        })
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@app.route("/api/timeseries", methods=["GET"])
def get_variable_timeseries():
    """Aggregate per-year stats for a variable in one request (cached 2D slices)."""
    dataset_id = request.args.get("dataset", "")
    variable_key = request.args.get("variable_key", "")
    time_index = request.args.get("time_index", type=int, default=0)
    start_year = request.args.get("start_year", type=int)
    end_year = request.args.get("end_year", type=int)
    if not dataset_id or not variable_key:
        return jsonify({"error": "Missing dataset or variable_key"}), 400

    try:
        files, _ = scan_dataset_files(dataset_id)
        matching = [
            f for f in files
            if f.get("variableKey") == variable_key and f.get("year") is not None
            and (start_year is None or f["year"] >= start_year)
            and (end_year is None or f["year"] <= end_year)
        ]
        matching.sort(key=lambda f: (f["year"], f["path"]))

        points = []
        units = None
        category = None
        display_mins = []
        display_maxs = []
        for f in matching:
            try:
                lat_s, lon_s, data, meta = load_full_resolution_data(dataset_id, f["path"], time_index)
                finite = finite_stat_values(data, lat_s, lon_s, meta)
                if finite.size == 0:
                    continue
                style = resolve_color_style(data, meta, range_data=range_data_for_style(data, lat_s, lon_s, meta))
                units = meta["units"]
                category = meta["category"]
                display_mins.append(style["vmin"])
                display_maxs.append(style["vmax"])
                labels = meta.get("timeLabels") or []
                points.append({
                    "year": f["year"],
                    "path": f["path"],
                    "filename": f["name"],
                    "mean": float(np.mean(finite)),
                    "min": float(np.min(finite)),
                    "max": float(np.max(finite)),
                    "displayMin": style["vmin"],
                    "displayMax": style["vmax"],
                    "timeLabel": labels[time_index] if 0 <= time_index < len(labels) else None,
                })
            except Exception as exc:
                print(f"[TIMESERIES WARN] {f['path']}: {exc}")

        return jsonify({
            "variableKey": variable_key,
            "units": units,
            "category": category,
            "points": points,
            "unified": {
                "displayMin": float(np.median(display_mins)) if display_mins else 0.0,
                "displayMax": float(np.median(display_maxs)) if display_maxs else 1.0,
            },
        })
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@app.route("/api/point_series", methods=["GET"])
def get_point_series():
    """Time series of the nearest grid cell for one variable across years."""
    dataset_id = request.args.get("dataset", "")
    variable_key = request.args.get("variable_key", "")
    lat = request.args.get("lat", type=float)
    lon = request.args.get("lon", type=float)
    time_index = request.args.get("time_index", type=int, default=0)
    if not dataset_id or not variable_key or lat is None or lon is None:
        return jsonify({"error": "Missing parameters"}), 400

    try:
        files, _ = scan_dataset_files(dataset_id)
        matching = [f for f in files if f.get("variableKey") == variable_key and f.get("year") is not None]
        matching.sort(key=lambda f: (f["year"], f["path"]))

        points = []
        nearest_lat = nearest_lon = None
        units = None
        labels = []
        for f in matching:
            try:
                lat_data, lon_data, data, meta = load_full_resolution_data(dataset_id, f["path"], time_index)
                lat_idx = int(np.abs(lat_data - lat).argmin())
                lon_idx = int(np.abs(lon_data - lon).argmin())
                nearest_lat = float(lat_data[lat_idx])
                nearest_lon = float(lon_data[lon_idx])
                raw_val = float(data[lat_idx, lon_idx])
                units = meta["units"]
                labels = meta.get("timeLabels") or []
                points.append({
                    "year": f["year"],
                    "value": raw_val if np.isfinite(raw_val) else None,
                    "path": f["path"],
                    "timeLabel": labels[time_index] if 0 <= time_index < len(labels) else None,
                })
            except Exception as exc:
                print(f"[POINT SERIES WARN] {f['path']}: {exc}")

        return jsonify({
            "variableKey": variable_key,
            "units": units,
            "query": {"lat": lat, "lon": lon},
            "nearest": {"lat": nearest_lat, "lon": nearest_lon},
            "timeLabel": labels[time_index] if 0 <= time_index < len(labels) else None,
            "points": points,
        })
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
    print("")
    print("API Endpoints:")
    print("  GET /api/datasets                     - List all datasets")
    print("  GET /api/files?dataset=X              - List NC files for dataset")
    print("  GET /api/data/<path>?dataset=X        - Get data (downsampled)")
    print("  GET /api/stats/<path>?dataset=X       - Get statistics only (no grid)")
    print("  GET /api/grid/<path>?dataset=X        - Get grid data for map")
    print("  GET /api/point?filename=...&dataset=...&lat=...&lon=... - Get point value")
    print("  GET /api/download/<path>?dataset=X    - Download NC file")
    print("  GET /api/metadata/<path>?dataset=X    - Get file metadata")
    print("")
    print("Starting server on http://127.0.0.1:5000")
    print("=" * 60)

    app.run(host="127.0.0.1", port=5000, debug=False)
