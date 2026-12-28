#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
NC data visualization backend (Flask routes).

Provides dataset-aware APIs for scanning dataset folders and rendering NC files
stored under: data/dataset/<dataset_id>/<year>/<file>.nc

Pure NetCDF/path/render logic lives in sibling service modules:
- file_paths.py: DATA_ROOT configuration and secure path resolution
- netcdf_service.py: NetCDF reading, metadata, scanning and slice/grid computations
- render_service.py: colormap styles, diff frames, sampling and tile PNG rendering
"""

import io
import os
import sys

# Ensure sibling service modules are importable whether run as a script or imported.
BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

import numpy as np
from flask import Flask, jsonify, redirect, request, send_file, send_from_directory
from flask_cors import CORS

from file_paths import (
    DATA_ROOT,
    FRONTEND_DIR,
    PathSecurityError,
    get_dataset_dir,
    list_datasets,
    resolve_filepath,
    sanitize_dataset_id,
    sanitize_relative_dataset_path,
)
from netcdf_service import (
    array_to_jsonable,
    downsample_grid,
    extract_2d_slice,
    finite_stat_values,
    inspect_nc_metadata,
    load_full_resolution_data,
    normalize_longitude,
    range_data_for_style,
    locked_nc,
    scan_dataset_files,
    to_float_array_with_nan,
    get_file_metadata_info,
)
from render_service import (
    get_frame_render_data,
    get_tile_png,
    resolve_color_style,
    style_public_dict,
)

app = Flask(__name__, static_folder=FRONTEND_DIR, static_url_path="")
app.config["SEND_FILE_MAX_AGE_DEFAULT"] = 0
CORS(app)


@app.errorhandler(PathSecurityError)
def handle_path_security_error(exc):
    return jsonify({"error": exc.message}), exc.status_code


@app.after_request
def disable_frontend_cache(response):
    """Avoid stale frontend assets during local iteration."""
    path = request.path
    if path == "/" or path.startswith(("/lib/", "/js/")) or path == "/styles.css":
        response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
        response.headers["Pragma"] = "no-cache"
        response.headers["Expires"] = "0"
    return response


def _resolve_existing_file(dataset_id, filename):
    """Resolve a dataset-relative file safely; returns (filepath, error_response)."""
    filepath = resolve_filepath(dataset_id, filename)
    if not os.path.exists(filepath):
        return None, (jsonify({"error": "File not found"}), 404)
    return filepath, None


@app.route("/")
def index():
    return send_from_directory(FRONTEND_DIR, "index.html")


@app.route("/visualization", methods=["GET"])
def visualization_no_slash():
    """Redirect direct non-trailing-slash hits so relative assets resolve under /visualization/."""
    target = request.base_url.rstrip("/") + "/"
    if request.query_string:
        target += "?" + request.query_string.decode("utf-8", errors="replace")
    return redirect(target, code=302)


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

    filepath, err = _resolve_existing_file(dataset_id, filename)
    if err is not None:
        return err
    if diff_file:
        # Reject path traversal in the diff baseline before entering data loading.
        resolve_filepath(dataset_id, diff_file)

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
    except PathSecurityError:
        raise
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@app.route("/api/stats/<path:filename>", methods=["GET"])
def get_stats(filename):
    """Return lightweight statistics (bounds, min, max, mean) without the grid data."""
    dataset_id = request.args.get("dataset", "")
    time_index = request.args.get("time_index", type=int, default=0)
    if not dataset_id:
        return jsonify({"error": "Missing dataset parameter"}), 400

    filepath, err = _resolve_existing_file(dataset_id, filename)
    if err is not None:
        return err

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
    except PathSecurityError:
        raise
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

    filepath, err = _resolve_existing_file(dataset_id, filename)
    if err is not None:
        return err

    try:
        metadata = inspect_nc_metadata(filepath, os.path.basename(filename))
        with locked_nc(filepath) as ds:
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
    except PathSecurityError:
        raise
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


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

    if not dataset_id or not filename:
        return jsonify({"error": "Missing dataset or filename parameter"}), 400

    filepath, err = _resolve_existing_file(dataset_id, filename)
    if err is not None:
        return err
    if diff_file:
        resolve_filepath(dataset_id, diff_file)

    try:
        png_bytes = get_tile_png(
            z, x, y, dataset_id, filename, time_index=time_index, smooth_arg=smooth_arg,
            palette=palette, vmin_arg=vmin_arg, vmax_arg=vmax_arg, grid_arg=grid_arg, diff_file=diff_file,
        )
        resp = send_file(io.BytesIO(png_bytes), mimetype="image/png")
        resp.headers["Cache-Control"] = "public, max-age=3600"
        return resp
    except PathSecurityError:
        raise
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

    filepath, err = _resolve_existing_file(dataset_id, filename)
    if err is not None:
        return err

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
    except PathSecurityError:
        raise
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
            except PathSecurityError:
                raise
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
    except PathSecurityError:
        raise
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
            except PathSecurityError:
                raise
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
    except PathSecurityError:
        raise
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@app.route("/api/download/<path:filename>", methods=["GET"])
def download_file(filename):
    dataset_id = request.args.get("dataset", "")
    if not dataset_id:
        return jsonify({"error": "Missing dataset parameter"}), 400

    filepath, err = _resolve_existing_file(dataset_id, filename)
    if err is not None:
        return err

    return send_file(filepath, as_attachment=True, download_name=os.path.basename(filename))


@app.route("/api/metadata/<path:filename>", methods=["GET"])
def get_metadata(filename):
    dataset_id = request.args.get("dataset", "")
    if not dataset_id:
        return jsonify({"error": "Missing dataset parameter"}), 400

    filepath, err = _resolve_existing_file(dataset_id, filename)
    if err is not None:
        return err

    try:
        info = get_file_metadata_info(filepath)
        info["filename"] = filename
        return jsonify(info)
    except PathSecurityError:
        raise
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@app.route("/api/datasets", methods=["GET"])
def list_datasets_route():
    """List all available datasets under the dataset root."""
    return jsonify({"datasets": list_datasets()})


if __name__ == "__main__":
    host = os.environ.get("VIS_HOST", "127.0.0.1")
    port = int(os.environ.get("PORT", "5000"))
    print("=" * 60)
    print("NC Data Visualization Backend (Dataset-aware)")
    print("=" * 60)
    print(f"Data root: {DATA_ROOT}")
    print(f"Serving frontend from: {FRONTEND_DIR}")
    print("")
    print(f"Starting server on http://{host}:{port}")
    print("=" * 60)

    app.run(host=host, port=port, debug=False)
