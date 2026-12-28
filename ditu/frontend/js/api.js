// Unified backend API URL builder and fetch helpers.
import { CONFIG, sanitizeDatasetId } from './config.js';

export function apiUrl(path, params) {
    const url = new URL(`${CONFIG.apiBase}${path}`, window.location.origin);
    const qs = new URLSearchParams();
    Object.entries(params || {}).forEach(([k, v]) => {
        if (v == null || v === '') return;
        qs.set(k, String(v));
    });
    if (CONFIG.dataset) qs.set('dataset', sanitizeDatasetId(CONFIG.dataset));
    url.search = qs.toString();
    return url.toString();
}

export async function fetchJson(path, params) {
    const res = await fetch(apiUrl(path, params));
    if (!res.ok) {
        const txt = await res.text();
        throw new Error(`HTTP ${res.status}: ${txt.slice(0, 120)}`);
    }
    return res.json();
}

export function downloadFile(path) {
    window.location.href = apiUrl(`/download/${encodeURIComponent(path)}`);
}
