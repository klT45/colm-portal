#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Path resolution and traversal protection for NC dataset files."""

import os
import re
from urllib.parse import unquote, urlsplit

BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
FRONTEND_DIR = os.path.join(os.path.dirname(BACKEND_DIR), "frontend")
COLM_DIR = os.path.dirname(os.path.dirname(BACKEND_DIR))

# Default DATA_ROOT: <repo>/data/dataset (overridable with COLM_DATA_ROOT).
DATA_ROOT = os.path.abspath(
    os.environ.get("COLM_DATA_ROOT") or os.path.join(COLM_DIR, "data", "dataset")
)


class PathSecurityError(ValueError):
    """Raised when a dataset or file path fails security validation."""

    def __init__(self, message="Invalid file path", status_code=400):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


def is_path_within(child_path, root_path, allow_equal=False):
    """Return True if realpath(child) is inside (or equal to) realpath(root)."""
    try:
        child_real = os.path.normcase(os.path.realpath(child_path))
        root_real = os.path.normcase(os.path.realpath(root_path))
        common = os.path.commonpath([child_real, root_real])
    except (ValueError, OSError):
        return False
    if common != root_real:
        return False
    return allow_equal or child_real != root_real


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


def _validate_dataset_id(value):
    if not value or "\x00" in value or ":" in value:
        raise PathSecurityError("Invalid dataset parameter", 400)
    segments = [seg for seg in value.split("/") if seg != ""]
    if not segments or any(seg in (".", "..") for seg in segments):
        raise PathSecurityError("Invalid dataset path", 403)
    return segments


def _assert_dataset_dir_allowed(path):
    if not is_path_within(path, DATA_ROOT, allow_equal=False):
        raise PathSecurityError("Dataset path is outside the allowed data root", 403)


def get_dataset_dir(dataset_id):
    """Resolve dataset directory with exact, cleaned, and partial matching (confined to DATA_ROOT)."""
    dataset_id = sanitize_dataset_id(dataset_id)
    segments = _validate_dataset_id(dataset_id)
    direct = os.path.join(DATA_ROOT, *segments)
    if os.path.isdir(direct):
        _assert_dataset_dir_allowed(direct)
        return direct

    cleaned = re.sub(r"^(ds|dataset)[\-_]", "", dataset_id, flags=re.IGNORECASE)
    cleaned = re.sub(r"[\-_]\d+$", "", cleaned)
    cleaned = cleaned.lower().strip("-_")

    cleaned_path = os.path.join(DATA_ROOT, cleaned)
    if os.path.isdir(cleaned_path):
        _assert_dataset_dir_allowed(cleaned_path)
        return cleaned_path

    if os.path.exists(DATA_ROOT):
        dataset_lower = dataset_id.lower()
        # Collect potential matches with quality scores
        candidates = []
        for entry in os.listdir(DATA_ROOT):
            entry_path = os.path.join(DATA_ROOT, entry)
            if not os.path.isdir(entry_path):
                continue
            if not is_path_within(entry_path, DATA_ROOT, allow_equal=False):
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

    _assert_dataset_dir_allowed(cleaned_path)
    return cleaned_path


def sanitize_relative_dataset_path(file_path):
    """Normalize a dataset-relative path, rejecting traversal and drive/absolute injections."""
    if not file_path:
        raise PathSecurityError("Missing file path", 400)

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

    value = value.replace("\\", "/")
    if "\x00" in value or ":" in value or re.match(r"^[A-Za-z]:", value):
        raise PathSecurityError("Invalid file path", 400)

    # Reject explicit '..' segments (also catches encoded %2e%2e after unquote).
    raw_parts = value.split("/")
    if any(part == ".." for part in raw_parts):
        raise PathSecurityError("Path traversal is not allowed", 403)

    parts = [part for part in raw_parts if part not in ("", ".")]
    cleaned = "/".join(parts)
    if not cleaned or ":" in cleaned:
        raise PathSecurityError("Invalid file path", 400)
    return cleaned


def resolve_filepath(dataset_id, file_path):
    """Resolve a path confined strictly to the matched dataset directory (via realpath/commonpath)."""
    dataset_dir = get_dataset_dir(dataset_id)
    cleaned_path = sanitize_relative_dataset_path(file_path)
    candidate = os.path.join(dataset_dir, *cleaned_path.split("/"))
    if not is_path_within(candidate, dataset_dir, allow_equal=False):
        raise PathSecurityError("File path is outside the dataset directory", 403)
    if not is_path_within(candidate, DATA_ROOT, allow_equal=False):
        raise PathSecurityError("File path is outside the data root", 403)
    return os.path.normpath(candidate)


def list_datasets():
    """List all available datasets under the dataset root."""
    datasets = []
    if os.path.exists(DATA_ROOT):
        for entry in sorted(os.listdir(DATA_ROOT)):
            entry_path = os.path.join(DATA_ROOT, entry)
            if not os.path.isdir(entry_path):
                continue
            if not is_path_within(entry_path, DATA_ROOT, allow_equal=False):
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
    return datasets
