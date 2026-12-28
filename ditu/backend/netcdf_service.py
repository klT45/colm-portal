#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""NetCDF file access, metadata parsing, caching and grid computation services."""

import contextlib
import json
import os
import re
import threading
import time
from collections import OrderedDict

import netCDF4 as nc4
import numpy as np

from file_paths import FRONTEND_DIR, get_dataset_dir, resolve_filepath

_nc_lock = threading.Lock()
_data_cache = OrderedDict()
_metadata_cache = {}
_file_list_cache = {}
_land_rings_cache = None
_land_mask_cache = {}
MAX_CACHE_SIZE = 24

def _open_nc_dataset(filepath, mode="r"):
    """Open an NC file; on Windows pass ANSI ('mbcs') encoding so Chinese paths work with netCDF-C.

    netCDF-C converts filename bytes via CP_ACP while Python's filesystem encoding here is UTF-8.
    ASCII paths encode identically under both encodings, preserving existing behavior.
    """
    if os.name == "nt":
        try:
            return nc4.Dataset(filepath, mode, encoding="mbcs")
        except UnicodeEncodeError:
            return nc4.Dataset(filepath, mode)
    return nc4.Dataset(filepath, mode)


@contextlib.contextmanager
def locked_nc(filepath, mode="r"):
    """Context manager that opens an NC file under the global HDF5 lock."""
    with _nc_lock:
        ds = _open_nc_dataset(filepath, mode)
        try:
            yield ds
        finally:
            ds.close()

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
        ds = _open_nc_dataset(filepath, "r")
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
    with locked_nc(filepath) as ds:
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

def get_file_metadata_info(filepath):
    """Return raw NetCDF structure/attribute info for an already-validated path."""
    with locked_nc(filepath) as ds:
        return {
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
