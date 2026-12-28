#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Colormap styling, spatial sampling, diff frames and raster tile PNG rendering."""

import io
import threading
from collections import OrderedDict

import numpy as np
from PIL import Image

from netcdf_service import load_full_resolution_data, range_data_for_style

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

_tile_cache = OrderedDict()
_tile_cache_lock = threading.Lock()
_tile_cache_bytes = 0
MAX_TILE_CACHE_SIZE = 1024
MAX_TILE_CACHE_BYTES = 48 * 1024 * 1024


def _cache_tile_png(cache_key, png_bytes):
    global _tile_cache_bytes
    with _tile_cache_lock:
        if cache_key in _tile_cache:
            return
        _tile_cache[cache_key] = png_bytes
        _tile_cache_bytes += len(png_bytes)
        while len(_tile_cache) > MAX_TILE_CACHE_SIZE or _tile_cache_bytes > MAX_TILE_CACHE_BYTES:
            _, evicted = _tile_cache.popitem(last=False)
            _tile_cache_bytes -= len(evicted)

def get_tile_png(z, x, y, dataset_id, filename, time_index=0, smooth_arg="1",
                 palette="auto", vmin_arg=None, vmax_arg=None, grid_arg="0", diff_file=""):
    """Render (or fetch from cache) a 256x256 RGBA PNG tile for the given dataset file."""
    global _tile_cache_bytes
    tile_size = 256
    cache_key = (z, x, y, dataset_id, filename, time_index, smooth_arg, palette, vmin_arg, vmax_arg, grid_arg, diff_file)
    with _tile_cache_lock:
        cached_png = _tile_cache.get(cache_key)
        if cached_png is not None:
            _tile_cache.move_to_end(cache_key)
    if cached_png is not None:
        return cached_png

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
        return png_bytes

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
    return png_bytes
