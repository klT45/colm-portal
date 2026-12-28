// MapLibre initialization, base layers, bounds and hover sampling.
import { APP_BASE, state, formatVal } from './config.js';

let map = null;
let rasterPopup = null;
let mapReadyCallback = null;

export function getMap() {
    return map;
}

export function getRasterPopup() {
    return rasterPopup;
}

export function setRasterPopup(popup) {
    rasterPopup = popup;
}

export function clearRasterPopup() {
    if (rasterPopup) {
        rasterPopup.remove();
        rasterPopup = null;
    }
}

export function onMapReady(callback) {
    if (state.mapReady) callback();
    else mapReadyCallback = callback;
}


export function showError(msg) {
    const el = document.getElementById('errorBanner');
    el.textContent = msg;
    el.style.display = 'block';
}

export function hideError() {
    document.getElementById('errorBanner').style.display = 'none';
}

export function setBusy(busy) {
    document.getElementById('statusDot').classList.toggle('busy', busy);
}

function buildGraticuleGeoJSON() {
    const features = [];
    for (let lon = -180; lon <= 180; lon += 30) {
        features.push({ type: 'Feature', geometry: { type: 'LineString', coordinates: [[lon, -85], [lon, 85]] } });
    }
    for (let lat = -60; lat <= 60; lat += 30) {
        features.push({ type: 'Feature', geometry: { type: 'LineString', coordinates: [[-180, lat], [180, lat]] } });
    }
    return { type: 'FeatureCollection', features };
}

function ringSignedArea(ring) {
    let a = 0;
    for (let i = 0; i < ring.length - 1; i++) {
        a += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
    }
    return a / 2;
}

function orientRing(ring, wantCCW) {
    const r = ring.map(p => [p[0], p[1]]);
    const first = r[0], last = r[r.length - 1];
    if (first[0] === last[0] && first[1] === last[1]) r.pop();
    if (!r.length) return ring;
    const isCCW = ringSignedArea(r.concat([r[0]])) > 0;
    if (isCCW !== wantCCW) r.reverse();
    r.push([r[0][0], r[0][1]]);
    return r;
}

function buildOceanCoverGeoJSON(landGj) {
    const outer = orientRing([[-180, -85.05], [180, -85.05], [180, 85.05], [-180, 85.05], [-180, -85.05]], true);
    const holes = [];
    (landGj.features || []).forEach(f => {
        const geom = f.geometry || {};
        const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.type === 'MultiPolygon' ? geom.coordinates : [];
        polys.forEach(p => {
            if (p && p[0] && p[0].length >= 3) holes.push(orientRing(p[0], false));
        });
    });
    return { type: 'Feature', geometry: { type: 'Polygon', coordinates: [outer, ...holes] } };
}

export function initMap({ onMapClick } = {}) {
    map = new maplibregl.Map({
        container: 'map',
        style: {
            version: 8,
            sources: {},
            layers: [{ id: 'background', type: 'background', paint: { 'background-color': '#0c1d33' } }]
        },
        center: [0, 20],
        zoom: 2.1,
        minZoom: 0.5,
        maxZoom: 14,
        projection: 'mercator',
        renderWorldCopies: true,
        attributionControl: { compact: true }
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: true }), 'top-right');
    map.addControl(new maplibregl.FullscreenControl(), 'top-right');
    map.addControl(new maplibregl.ScaleControl({ maxWidth: 110, unit: 'metric' }), 'bottom-left');

    map.on('load', () => {
        map.addSource('land', { type: 'geojson', data: `${APP_BASE}/lib/ne_110m_land.geojson` });
        map.addSource('coastline', { type: 'geojson', data: `${APP_BASE}/lib/ne_110m_coastline.geojson` });
        map.addSource('borders', { type: 'geojson', data: `${APP_BASE}/lib/ne_110m_admin_0_boundary_lines_land.geojson` });
        map.addSource('graticule', { type: 'geojson', data: buildGraticuleGeoJSON() });

        map.addLayer({
            id: 'land-fill', type: 'fill', source: 'land',
            paint: { 'fill-color': '#1b2e45', 'fill-opacity': 0.85 }
        });
        map.addLayer({
            id: 'graticule-line', type: 'line', source: 'graticule',
            layout: { visibility: state.graticule ? 'visible' : 'none' },
            paint: { 'line-color': 'rgba(148, 184, 228, 0.12)', 'line-width': 0.7 }
        });

        // Raster data sources/layers are created lazily per slot between graticule and coastline
        map.addSource('ocean-cover', { type: 'geojson', data: { type: 'Feature', geometry: { type: 'Polygon', coordinates: [] } } });
        map.addLayer({
            id: 'ocean-cover', type: 'fill', source: 'ocean-cover',
            paint: { 'fill-color': '#0c1d33', 'fill-opacity': 1 }
        });
        fetch(`${APP_BASE}/lib/ne_110m_land.geojson`)
            .then(r => r.json())
            .then(landGj => { if (map.getSource('ocean-cover')) map.getSource('ocean-cover').setData(buildOceanCoverGeoJSON(landGj)); })
            .catch(() => {});

        map.addLayer({
            id: 'coastline-line', type: 'line', source: 'coastline',
            paint: { 'line-color': 'rgba(20, 34, 52, 0.55)', 'line-width': 0.9 }
        });
        map.addLayer({
            id: 'borders-line', type: 'line', source: 'borders',
            paint: { 'line-color': 'rgba(20, 34, 52, 0.26)', 'line-width': 0.65 }
        });

        if (onMapClick) map.on('click', onMapClick);
        map.on('mousemove', onMapHover);
        map.on('mouseleave', () => { document.getElementById('hoverTip').style.display = 'none'; map.getCanvas().style.cursor = ''; });
        map.on('movestart', () => { document.getElementById('hoverTip').style.display = 'none'; });

        state.mapReady = true;
        if (typeof mapReadyCallback === 'function') {
                    const cb = mapReadyCallback;
                    mapReadyCallback = null;
                    cb();
                }
    });
}

export function getDataBounds(data) {
    const b = data?.bounds;
    if (b?.lat && b?.lon) {
        const lonSpan = b.lon.max - b.lon.min;
        const latMin = lonSpan > 300 ? Math.max(b.lat.min, -56) : Math.max(b.lat.min, -80);
        const latMax = lonSpan > 300 ? Math.min(b.lat.max, 76) : Math.min(b.lat.max, 84);
        return [
            [Math.max(b.lon.min, -179.9), latMin],
            [Math.min(b.lon.max, 179.9), latMax]
        ];
    }
    return [[-170, -52], [175, 72]];
}

export function fitToDataBounds(duration = 600) {
    if (!map || !state.dataBounds) return;
    map.fitBounds(state.dataBounds, {
        padding: { top: 54, bottom: 84, left: 20, right: 20 },
        duration,
        maxZoom: 4.5
    });
}

function sampleHoverBilinear(data, lat, lon) {
    const lats = data?.lat?.values, lons = data?.lon?.values, vals = data?.data?.values;
    if (!lats?.length || !lons?.length || !vals?.length) return null;
    if (data.data?.isCategorical) {
        let bestLat = 0, bestLon = 0;
        for (let i = 0; i < lats.length; i++) if (Math.abs(lats[i] - lat) < Math.abs(lats[bestLat] - lat)) bestLat = i;
        for (let j = 0; j < lons.length; j++) if (Math.abs(lons[j] - lon) < Math.abs(lons[bestLon] - lon)) bestLon = j;
        return vals[bestLat]?.[bestLon] ?? null;
    }
    let j0 = 0;
    while (j0 < lons.length - 1 && lons[j0 + 1] < lon) j0++;
    if (lon < lons[0] || lon > lons[lons.length - 1]) return null;
    const j1 = Math.min(j0 + 1, lons.length - 1);
    const tx = lons[j1] === lons[j0] ? 0 : (lon - lons[j0]) / (lons[j1] - lons[j0]);

    const latAsc = lats[0] <= lats[lats.length - 1];
    if ((latAsc && (lat < lats[0] || lat > lats[lats.length - 1])) || (!latAsc && (lat > lats[0] || lat < lats[lats.length - 1]))) return null;
    let i0 = 0;
    while (i0 < lats.length - 1 && (latAsc ? lats[i0 + 1] < lat : lats[i0 + 1] > lat)) i0++;
    const i1 = Math.min(i0 + 1, lats.length - 1);
    const ty = lats[i1] === lats[i0] ? 0 : (lat - lats[i0]) / (lats[i1] - lats[i0]);

    const v00 = vals[i0]?.[j0], v01 = vals[i0]?.[j1], v10 = vals[i1]?.[j0], v11 = vals[i1]?.[j1];
    const pts = [[v00, (1 - tx) * (1 - ty)], [v01, tx * (1 - ty)], [v10, (1 - tx) * ty], [v11, tx * ty]].filter(p => p[0] != null && Number.isFinite(p[0]));
    if (!pts.length) return null;
    const wsum = pts.reduce((s, p) => s + p[1], 0);
    return wsum > 1e-9 ? pts.reduce((s, p) => s + p[0] * p[1], 0) / wsum : null;
}

export function isInDataBounds(lngLat) {
    const b = state.currentData?.bounds;
    if (b?.lat && b?.lon) return lngLat.lng >= b.lon.min && lngLat.lng <= b.lon.max && lngLat.lat >= b.lat.min && lngLat.lat <= b.lat.max;
    if (!state.dataBounds) return false;
    const [[minLon, minLat], [maxLon, maxLat]] = state.dataBounds;
    return lngLat.lng >= minLon && lngLat.lng <= maxLon && lngLat.lat >= minLat && lngLat.lat <= maxLat;
}

function onMapHover(e) {
    map.getCanvas().style.cursor = state.selectedFile ? 'crosshair' : '';
    const tip = document.getElementById('hoverTip');
    if (!state.currentData || !isInDataBounds(e.lngLat)) {
        tip.style.display = 'none';
        return;
    }
    const v = sampleHoverBilinear(state.currentData, e.lngLat.lat, e.lngLat.lng);
    if (v == null) {
        tip.style.display = 'none';
        return;
    }
    const units = state.currentData.metadata?.units || '';
    tip.textContent = `${formatVal(v)}${units && units !== 'unknown' ? ' ' + units : ''}`;
    const wrap = document.getElementById('mapWrap').getBoundingClientRect();
    let x = e.point.x + 14, y = e.point.y + 14;
    if (x + 130 > wrap.width) x = e.point.x - 135;
    if (y + 34 > wrap.height) y = e.point.y - 34;
    tip.style.left = `${x}px`;
    tip.style.top = `${y}px`;
    tip.style.display = 'block';
}
