// Time-series chart, point marker, point popup and series stats.
import { state, formatVal, isCategoricalVar, shortTimeLabel, escapeHtml } from './config.js';
import { fetchJson } from './api.js';
import { getMap, getRasterPopup, setRasterPopup, isInDataBounds } from './map-core.js';
import { renderRasterFrame, loadFrameMeta, currentSeriesFile } from './layers.js';

let chart = null;
let yearSelectHandler = null;

export function setYearSelectHandler(fn) {
    yearSelectHandler = fn;
}

export async function onMapClick(e) {
    document.getElementById('hoverTip').style.display = 'none';
    if (!state.selectedFile || !isInDataBounds(e.lngLat)) return;
    placeMarkerAt(e.lngLat.lng, e.lngLat.lat);
    if (!state.diffBaseYear) {
        state.chartMode = 'point';
        syncChartTabs();
    }
}

export async function placeMarkerAt(lng, lat, reuseExisting = false) {
    const map = getMap();
    const f = currentSeriesFile();
    if (!f) return;
    if (!state.pointMarker || !reuseExisting) {
        if (state.pointMarker) state.pointMarker.remove();
        state.pointMarker = new maplibregl.Marker({ color: '#38bdf8', draggable: true })
            .setLngLat([lng, lat])
            .addTo(map);
        state.pointMarker.on('dragend', () => {
            const pos = state.pointMarker.getLngLat();
            state.pointLngLat = { lng: pos.lng, lat: pos.lat };
            onMarkerMovedOrClicked();
        });
    } else {
        state.pointMarker.setLngLat([lng, lat]);
    }
    state.pointLngLat = { lng, lat };
    await onMarkerMovedOrClicked();
}

export async function refreshPointPopup() {
    if (!state.pointLngLat) return;
    const f = currentSeriesFile();
    if (!f) return;
    const { lng, lat } = state.pointLngLat;
    const timeLabel = state.timeLabels[state.timeIndex] || '';
    try {
        const pt = await fetchJson('/point', { filename: f.path, lat, lon: lng, time_index: state.timeIndex });
        const units = pt.metadata?.units || '';
        const html = `<div class="popup-head">${escapeHtml(pt.metadata?.variable || state.variableKey)}${timeLabel ? ' · ' + escapeHtml(timeLabel) : ''}</div>
            <div class="popup-val">${pt.value != null ? formatVal(pt.value, Math.abs(pt.value) >= 100 ? 1 : 2) : '无数据'}<small>${escapeHtml(units)}</small></div>
            <div class="popup-meta">网格 ${pt.nearest.lat.toFixed(2)}°, ${pt.nearest.lon.toFixed(2)}°</div>`;
        let rasterPopup = getRasterPopup();
        if (!rasterPopup) {
            rasterPopup = new maplibregl.Popup({ closeButton: true, closeOnClick: false, offset: 28 });
            setRasterPopup(rasterPopup);
        }
        rasterPopup.setLngLat([lng, lat]).setHTML(html).addTo(getMap());
    } catch (err) {
        console.warn('point query failed', err);
    }
}

export async function onMarkerMovedOrClicked() {
    await refreshPointPopup();
    loadPointSeries();
}

export async function loadTimeseriesStats() {
    const seq = ++state.timeseriesSeq;
    const vk = state.variableKey;
    state.yearAverages = {};
    state.unifiedRange = null;
    if (!vk) return;

    const startVal = document.getElementById('yearStart').value;
    const endVal = document.getElementById('yearEnd').value;
    const isStatic = state.allVariableFiles[0]?.year == null;
    if (isStatic) {
        updateChart();
        return;
    }

    try {
        const ts = await fetchJson('/timeseries', {
            variable_key: vk,
            time_index: state.timeIndex,
            start_year: startVal || undefined,
            end_year: endVal || undefined
        });
        if (seq !== state.timeseriesSeq) return;
        state.unifiedRange = ts.unified;
        ts.points.forEach(p => {
            state.yearAverages[p.year] = p.mean;
            state.yearRanges[p.year] = { displayMin: p.displayMin, displayMax: p.displayMax };
        });
        if (state.unifiedScale && !state.diffBaseYear) {
            renderRasterFrame();
            loadFrameMeta();
        }
        updateChart();
    } catch (err) {
        console.warn('timeseries failed', err);
    }
}

export async function loadPointSeries() {
    const seq = ++state.pointSeriesSeq;
    if (!state.pointLngLat || !state.variableKey) return;
    try {
        const res = await fetchJson('/point_series', {
            variable_key: state.variableKey,
            lat: state.pointLngLat.lat,
            lon: state.pointLngLat.lng,
            time_index: state.timeIndex
        });
        if (seq !== state.pointSeriesSeq) return;
        state.pointSeries = res.points || [];
        updateChart();
    } catch (err) {
        console.warn('point_series failed', err);
    }
}

export function syncChartTabs() {
    document.getElementById('tabPoint').classList.toggle('active', state.chartMode === 'point');
    document.getElementById('tabGlobal').classList.toggle('active', state.chartMode === 'global');
    updateChart();
}

export function updateChart() {
    if (typeof Chart === 'undefined') return;
    const canvas = document.getElementById('timeSeriesChart');
    const subtitle = document.getElementById('chartSubtitle');
    const curUnits = state.currentData?.metadata?.variableKey === state.variableKey ? state.currentData?.metadata?.units : null;
    const units = curUnits || state.selectedFile?.units || '';
    const timeLabel = state.timeLabels[state.timeIndex] || '';

    let labels = [], values = [], colors = [], radii = [], yearKeys = [];
    let emptyMsg = '';
    const isStaticVar = state.selectedFile != null && state.selectedFile.year == null;
    document.getElementById('chartHint').style.display = isStaticVar ? 'none' : '';
    if (isStaticVar) {
        emptyMsg = '静态变量（无年份维）<br>点击地图弹窗可直接查看精确格点值';
        subtitle.textContent = `静态图层${units ? ' · ' + units : ''}`;
    } else if (state.chartMode === 'point') {
        const pts = state.pointSeries;
        if (!pts.length) {
            emptyMsg = state.pointLngLat ? '正在加载点位序列…' : '点击地图放置图钉<br>查看该位置的逐年变化曲线';
            subtitle.textContent = `点位时间序列${units ? ' · ' + units : ''}`;
        } else {
            const stLabel = shortTimeLabel(timeLabel, state.pointSeries[0]?.year);
            subtitle.textContent = `点位 (${state.pointLngLat.lat.toFixed(2)}°, ${state.pointLngLat.lng.toFixed(2)}°)${stLabel ? ' · ' + stLabel : ''}${units ? ' · ' + units : ''}`;
        }
        pts.forEach(p => {
            labels.push(String(p.year));
            values.push(p.value);
            yearKeys.push(p.year);
        });
    } else {
        const years = Object.keys(state.yearAverages).map(Number).sort((a, b) => a - b);
        const meanLabel = isCategoricalVar(state.variableKey) ? '全球平均' : (/lai/i.test(state.variableKey || '') ? '陆面平均' : '全球平均');
        if (!years.length) emptyMsg = '正在计算平均序列…';
        subtitle.textContent = years.length
            ? `${meanLabel}${shortTimeLabel(timeLabel, years[0]) ? ' · ' + shortTimeLabel(timeLabel, years[0]) : ''}${units ? ' · ' + units : ''}`
            : '平均序列';
        years.forEach(y => {
            labels.push(String(y));
            values.push(state.yearAverages[y]);
            yearKeys.push(y);
        });
    }
    const overlay = document.getElementById('chartEmptyOverlay');
    overlay.style.display = emptyMsg ? 'flex' : 'none';
    canvas.style.visibility = emptyMsg ? 'hidden' : 'visible';
    overlay.innerHTML = emptyMsg;

    const activeYear = currentSeriesFile()?.year;
    colors = yearKeys.map(y => y === activeYear ? '#fbbf24' : '#4a9eff');
    radii = yearKeys.map(y => y === activeYear ? 5 : 2.2);

    if (chart) chart.destroy();
    chart = new Chart(canvas, {
        type: 'line',
        data: {
            labels,
            datasets: [{
                label: state.variableKey || '',
                data: values,
                borderColor: '#4a9eff',
                backgroundColor: 'rgba(74, 158, 255, 0.12)',
                fill: true,
                tension: 0.28,
                borderWidth: 1.8,
                pointRadius: radii,
                pointBackgroundColor: colors,
                pointBorderColor: colors,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
            layout: { padding: { top: 6, right: 4 } },
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(11,20,34,0.95)',
                    borderColor: 'rgba(148,184,228,0.3)',
                    borderWidth: 1,
                    titleFont: { size: 11 },
                    bodyFont: { size: 11 },
                    callbacks: {
                        label: (ctx) => `${formatVal(ctx.parsed.y)} ${units}（点击跳转）`
                    }
                }
            },
            scales: {
                x: { grid: { color: 'rgba(148,184,228,0.06)' }, ticks: { color: '#8ea3bd', font: { size: 9 }, maxTicksLimit: 8, maxRotation: 0 } },
                y: { grid: { color: 'rgba(148,184,228,0.08)' }, ticks: { color: '#8ea3bd', font: { size: 9 }, maxTicksLimit: 5 } }
            },
            onClick: (evt, elements) => {
                if (!elements.length || !yearKeys.length) return;
                const idx = elements[0].index;
                const targetYear = yearKeys[idx];
                const sIdx = state.seriesFiles.findIndex(sf => sf.year === targetYear);
                if (sIdx >= 0 && yearSelectHandler) setTimeout(() => yearSelectHandler(sIdx), 0);
            }
        }
    });
}
