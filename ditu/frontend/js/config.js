// Shared configuration, global state and pure formatting helpers.
export function sanitizeDatasetId(datasetId) {
    if (!datasetId) return '';
    let value = String(datasetId).trim();
    const embeddedDataset = value.match(/dataset=([^&]+)/i);
    if (embeddedDataset?.[1]) value = decodeURIComponent(embeddedDataset[1]);
    const httpIndex = value.indexOf('http://');
    const httpsIndex = value.indexOf('https://');
    const cutIndex = httpIndex >= 0 && httpsIndex >= 0 ? Math.min(httpIndex, httpsIndex) : Math.max(httpIndex, httpsIndex);
    if (cutIndex > 0) value = value.slice(0, cutIndex);
    const queryIndex = value.indexOf('?');
    if (queryIndex >= 0) value = value.slice(0, queryIndex);
    return value.replace(/^\/+/, '');
}

const urlParams = new URLSearchParams(location.search);
const RAW_DATASET_ID = urlParams.get('dataset') || '';
const DATASET_ID = sanitizeDatasetId(RAW_DATASET_ID);
if (RAW_DATASET_ID && DATASET_ID && RAW_DATASET_ID !== DATASET_ID) {
    const cleanUrl = new URL(window.location.href);
    cleanUrl.searchParams.set('dataset', DATASET_ID);
    window.history.replaceState({}, '', cleanUrl.toString());
}

// Base prefix for API and static assets when served under the portal's /visualization proxy.
export const APP_BASE = (location.pathname === '/visualization' || location.pathname.startsWith('/visualization/')) ? '/visualization' : '';

export const CONFIG = {
    apiBase: `${APP_BASE}/api`,
    dataset: DATASET_ID
};

export const CATEGORY_LABELS = {
    temperature: '温度', soil_temperature: '土壤温度', wind: '风场', precipitation: '降水',
    humidity: '湿度', pressure: '气压', radiation: '辐射', heat_flux: '热通量', flux: '通量',
    lai: '叶面积指数', vegetation: '植被', snow: '雪', albedo: '反照率', evaporation: '蒸发',
    runoff: '径流', soil_water: '土壤水', water_capacity: '土壤持水量', clay: '土壤黏粒',
    sand: '土壤砂粒', silt: '土壤粉粒', elevation: '地形高程', landtype: '土地覆盖',
    climate_class: '气候分类', unknown: '其他'
};

export const state = {
    files: [],
    variables: [],
    variableKey: null,
    allVariableFiles: [],     // all files of current variable sorted by year (or [staticFile])
    seriesFiles: [],          // filtered by yearStart/yearEnd
    seriesIndex: 0,
    timeIndex: 0,
    timeSteps: 0,
    timeLabels: [],
    smooth: true,
    palette: 'auto',
    opacity: 1,
    gridLines: false,
    land: true,
    borders: true,
    graticule: false,
    unifiedScale: true,
    diffBaseYear: '',
    unifiedRange: null,
    yearAverages: {},         // year -> mean
    yearRanges: {},           // year -> {displayMin, displayMax}
    pointSeries: [],          // [{year, value, path}]
    chartMode: 'global',      // 'point' | 'global'
    autoCollapsedChart: false,
    playing: false,
    playTimer: null,
    selectedFile: null,
    currentData: null,
    dataBounds: null,
    pointMarker: null,
    pointLngLat: null,
    activeSlot: 'b',          // currently visible raster slot
    renderSeq: 0,
    timeseriesSeq: 0,
    pointSeriesSeq: 0,
    mapReady: false,
    pendingInitialFit: true,
    lastRenderBounds: null
};

export const SLOTS = {
    a: { source: 'data-grid-source-a', layer: 'data-grid-layer-a' },
    b: { source: 'data-grid-source-b', layer: 'data-grid-layer-b' }
};

export function escapeHtml(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function shortTimeLabel(label, year) {
    if (!label) return '';
    if (year != null && String(label).startsWith(String(year) + '-')) return String(label).slice(5);
    return String(label);
}

export function formatVal(v, digits) {
    if (v == null || !Number.isFinite(Number(v))) return 'NaN';
    const n = Number(v);
    if (digits != null) return n.toFixed(digits);
    const abs = Math.abs(n);
    if (abs !== 0 && (abs < 0.01 || abs >= 10000)) return n.toExponential(2);
    if (abs >= 100) return n.toFixed(1);
    if (abs >= 10) return n.toFixed(2);
    return n.toFixed(2);
}

export function isCategoricalVar(vk) {
    const k = String(vk || '').toLowerCase();
    return k.includes('landtype') || k.includes('k-g') || k.includes('climate_class') || k.includes('land_cover') || k.includes('soil_type');
}
