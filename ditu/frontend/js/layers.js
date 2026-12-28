// Raster layer rendering, frame metadata loading and legend/context sync.
import { APP_BASE, CONFIG, SLOTS, state, escapeHtml, formatVal, isCategoricalVar, shortTimeLabel } from './config.js';
import { fetchJson } from './api.js';
import { getMap, getDataBounds, fitToDataBounds, setBusy } from './map-core.js';

export function tileTemplateForFile(path, opts) {
    const params = new URLSearchParams();
    if (CONFIG.dataset) params.set('dataset', CONFIG.dataset);
    params.set('filename', path);
    params.set('time_index', opts.timeIndex);
    params.set('smooth', opts.smooth ? '1' : '0');
    params.set('palette', opts.palette || 'auto');
    if (opts.gridLines) params.set('grid', '1');
    if (opts.diffFile) params.set('diff_file', opts.diffFile);
    else if (opts.vmin != null && opts.vmax != null) {
        params.set('vmin', opts.vmin);
        params.set('vmax', opts.vmax);
    }
    return `${APP_BASE}/api/tiles/{z}/{x}/{y}.png?${params.toString()}`;
}

export function getEffectiveVminVmax() {
    if (state.diffBaseYear) return { vmin: null, vmax: null };
    if (state.unifiedScale && state.unifiedRange) {
        return { vmin: state.unifiedRange.displayMin, vmax: state.unifiedRange.displayMax };
    }
    return { vmin: null, vmax: null };
}

export function getDiffFilePath() {
    if (!state.diffBaseYear) return '';
    const f = state.allVariableFiles.find(f => String(f.year) === String(state.diffBaseYear));
    return f ? f.path : '';
}

export function currentSeriesFile() {
    return state.seriesFiles[state.seriesIndex] || state.selectedFile || null;
}

function ensureRasterLayer(slot, url, opacity) {
    const map = getMap();
    if (!map) return;
    const { source, layer } = SLOTS[slot];
    if (map.getLayer(layer)) map.removeLayer(layer);
    if (map.getSource(source)) map.removeSource(source);
    map.addSource(source, {
        type: 'raster',
        tiles: [url],
        tileSize: 256
    });
    map.addLayer({
        id: layer,
        type: 'raster',
        source: source,
        paint: {
            'raster-opacity': opacity,
            'raster-resampling': state.smooth ? 'linear' : 'nearest',
            'raster-fade-duration': 0,
            'raster-opacity-transition': { duration: 360, delay: 0 }
        }
    });
}

function removeSlot(slot) {
    const map = getMap();
    if (!map) return;
    const { source, layer } = SLOTS[slot];
    if (map.getLayer(layer)) map.removeLayer(layer);
    if (map.getSource(source)) map.removeSource(source);
}

export function renderRasterFrame() {
    const map = getMap();
    if (!map || !state.mapReady || !state.selectedFile) return;
    const seq = ++state.renderSeq;
    const prevSlot = state.activeSlot;
    const otherSlot = prevSlot === 'a' ? 'b' : 'a';
    // Remove any stale leftover on the non-active slot from an interrupted transition.
    removeSlot(otherSlot);

    const nextSlot = otherSlot;
    const { vmin, vmax } = getEffectiveVminVmax();
    const diffFile = getDiffFilePath();
    const url = tileTemplateForFile(state.selectedFile.path, {
        timeIndex: state.timeIndex,
        smooth: state.smooth,
        palette: state.diffBaseYear ? 'diverging' : state.palette,
        gridLines: state.gridLines,
        diffFile,
        vmin, vmax
    });

    document.getElementById('hoverTip').style.display = 'none';
    setBusy(true);
    ensureRasterLayer(nextSlot, url, 0);
    // Keep ocean cover and coastline reference lines above raster layers
    ['ocean-cover', 'coastline-line', 'borders-line'].forEach(id => { if (map.getLayer(id)) map.moveLayer(id); });
    setTimeout(() => {
        if (seq !== state.renderSeq) return;
        if (map.getLayer(SLOTS[nextSlot].layer)) {
            map.setPaintProperty(SLOTS[nextSlot].layer, 'raster-opacity', state.opacity);
        }
    }, 20);

    setTimeout(() => {
        if (seq !== state.renderSeq) return;
        removeSlot(prevSlot);
        state.activeSlot = nextSlot;
        setBusy(false);
    }, 390);

    updateContextChip();
}

export function syncSmoothButtons() {
    const cat = isCategoricalVar(state.variableKey);
    const smoothEffective = state.smooth && !cat;
    document.getElementById('smoothBtn').classList.toggle('active', smoothEffective);
    document.getElementById('nearestBtn').classList.toggle('active', !smoothEffective);
    document.getElementById('smoothBtn').disabled = cat;
    document.getElementById('smoothBtn').title = cat ? '分类数据保持离散格点，不做插值' : '连续场平滑插值';
}

export function updateRasterStyleOnly() {
    const map = getMap();
    if (!map) return;
    const { source, layer } = SLOTS[state.activeSlot];
    if (map.getLayer(layer)) {
        map.setPaintProperty(layer, 'raster-opacity', state.opacity);
        map.setPaintProperty(layer, 'raster-resampling', state.smooth ? 'linear' : 'nearest');
    }
}

export function updateContextChip() {
    const f = currentSeriesFile();
    if (!f) return;
    const rawLabel = state.timeLabels[state.timeIndex] || (state.timeSteps > 1 ? `Step ${state.timeIndex + 1}` : '');
    const label = shortTimeLabel(rawLabel, f.year);
    document.getElementById('contextMain').textContent = state.diffBaseYear
        ? `${f.year || '静态'} − ${state.diffBaseYear} 差值`
        : `${f.year || '静态'}${label ? ' · ' + label : ''}`;
    document.getElementById('contextSub').textContent = f.variable || state.variableKey || '';
    const badges = [];
    if (state.diffBaseYear) badges.push('差值模式');
    else if (state.unifiedScale && state.unifiedRange) badges.push('统一色标');
    badges.push(isCategoricalVar(state.variableKey) ? '离散分类' : (state.smooth ? '平滑' : '格点'));
    const badgeEl = document.getElementById('contextBadge');
    badgeEl.textContent = badges.join(' · ');
    badgeEl.style.display = 'inline-block';
}

export function syncTimeStepSelect() {
    const sel = document.getElementById('timeStepSelect');
    if (state.timeSteps > 1) {
        sel.style.display = '';
        const labels = state.timeLabels.length === state.timeSteps
            ? state.timeLabels
            : Array.from({ length: state.timeSteps }, (_, i) => `Step ${i + 1}`);
        sel.innerHTML = labels.map((l, i) => `<option value="${i}">${escapeHtml(l)}</option>`).join('');
        sel.value = String(Math.min(state.timeIndex, state.timeSteps - 1));
    } else {
        sel.style.display = 'none';
        sel.innerHTML = '';
    }
}

export function updateDiffYearOptions() {
    const sel = document.getElementById('diffYearSelect');
    const curYear = currentSeriesFile()?.year;
    const years = state.allVariableFiles.filter(f => f.year != null && String(f.year) !== String(curYear)).map(f => f.year);
    const prev = state.diffBaseYear;
    sel.innerHTML = '<option value="">无对比（显示原始值）</option>' +
        years.map(y => `<option value="${y}">基准 ${y} 年</option>`).join('');
    if (prev && years.some(y => String(y) === String(prev))) {
        sel.value = String(prev);
    } else {
        state.diffBaseYear = '';
        sel.value = '';
    }
    sel.disabled = state.allVariableFiles.length < 2 || state.allVariableFiles[0].year == null;
}

export function updateLegendFromData(data) {
    if (!data?.data) return;
    document.getElementById('legendCard').style.display = 'block';
    const meta = data.metadata || {};
    const d = data.data;
    const units = meta.units && meta.units !== 'unknown' ? meta.units : '';
    document.getElementById('legendTitle').textContent = `${meta.variable || state.variableKey || 'Value'}${units ? ' (' + units + ')' : ''}`;

    const f = currentSeriesFile();
    const timeLabel = shortTimeLabel(state.timeLabels[state.timeIndex] || '', f?.year);
    document.getElementById('legendYear').textContent = state.diffBaseYear
        ? `${f?.year} 减 ${state.diffBaseYear}`
        : `${f?.year ?? '静态'}${timeLabel ? ' · ' + timeLabel : ''}`;
    document.getElementById('legendMode').textContent = d.isCategorical ? '离散分类' : (state.unifiedScale && state.unifiedRange && !state.diffBaseYear ? '统一色标' : '自适应色标');

    const contBox = document.getElementById('legendContinuous');
    const catsBox = document.getElementById('legendCats');
    if (d.isCategorical && Array.isArray(d.categories) && d.categories.length) {
        contBox.style.display = 'none';
        catsBox.style.display = 'grid';
        catsBox.innerHTML = d.categories.slice(0, 24).map(c =>
            `<div class="legend-cat"><span class="swatch" style="background:${c.color}"></span><span>${formatVal(c.value, Number.isInteger(c.value) ? 0 : 1)}</span></div>`
        ).join('');
    } else {
        catsBox.style.display = 'none';
        contBox.style.display = 'block';
        const stops = d.colorStops || ['#440154', '#fde725'];
        document.getElementById('legendBar').style.background = `linear-gradient(90deg, ${stops.join(', ')})`;
        const lo = Number(d.displayMin);
        const hi = Number(d.displayMax);
        const ticks = [];
        for (let i = 0; i <= 4; i++) ticks.push(lo + (hi - lo) * i / 4);
        const digits = Math.abs(hi - lo) < 2 ? 2 : (Math.abs(hi - lo) < 20 ? 1 : 0);
        document.getElementById('legendTicks').innerHTML = ticks.map((v, i) =>
            i === 2 && state.diffBaseYear ? '<span style="font-weight:700;color:#fff;">0</span>' : `<span>${formatVal(v, digits)}</span>`
        ).join('');
    }

    const latStep = data.lat?.count > 1 ? Math.abs(data.lat.max - data.lat.min) / (data.lat.count - 1) : 0;
    document.getElementById('legendFootLeft').textContent = `${data.lat?.count || '?'} × ${data.lon?.count || '?'}${latStep ? ' (' + latStep.toFixed(2) + '°)' : ''}`;
    document.getElementById('legendFootRight').textContent = `均值 ${formatVal(d.mean)}`;

    document.getElementById('metaGrid').textContent = `${data.lat?.count || '?'} × ${data.lon?.count || '?'}`;
    document.getElementById('metaUnits').textContent = units || '-';
    document.getElementById('metaTimeDim').textContent = state.timeSteps > 1 ? `${state.timeSteps} 步` : '静态';
    document.getElementById('metaMean').textContent = formatVal(d.mean);
}

export async function loadFrameMeta({ fit = false } = {}) {
    const f = currentSeriesFile();
    if (!f) return;
    state.frameMetaSeq = (state.frameMetaSeq || 0) + 1;
    const mySeq = state.frameMetaSeq;
    const { vmin, vmax } = getEffectiveVminVmax();
    const params = {
        time_index: state.timeIndex,
        palette: state.diffBaseYear ? 'diverging' : state.palette,
        max_points: 60000,
        diff_file: getDiffFilePath() || undefined
    };
    if (vmin != null && vmax != null && !state.diffBaseYear) { params.vmin = vmin; params.vmax = vmax; }
    try {
        const data = await fetchJson(`/data/${encodeURIComponent(f.path)}`, params);
        if (mySeq !== state.frameMetaSeq) return;
        state.currentData = data;
        state.timeSteps = data.metadata?.timeSteps || f.timeSteps || 0;
        state.timeLabels = data.metadata?.timeLabels || f.timeLabels || [];
        if (state.timeSteps > 0 && state.timeIndex >= state.timeSteps) state.timeIndex = 0;
        state.dataBounds = getDataBounds(data);
        if (fit) fitToDataBounds(650);
        updateLegendFromData(data);
        updateContextChip();
        syncTimeStepSelect();
        syncSmoothButtons();
    } catch (err) {
        console.error('loadFrameMeta failed', err);
    }
}
