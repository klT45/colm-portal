// Application entry point: dataset browser, UI events and startup wiring.
import { CONFIG, CATEGORY_LABELS, state, escapeHtml } from './config.js';
import { fetchJson, downloadFile } from './api.js';
import { initMap, fitToDataBounds, showError, getMap, onMapReady, clearRasterPopup } from './map-core.js';
import {
    renderRasterFrame, loadFrameMeta, syncSmoothButtons, updateRasterStyleOnly, updateContextChip, currentSeriesFile,
} from './layers.js';
import {
    onMapClick, loadTimeseriesStats, loadPointSeries, syncChartTabs,
} from './chart.js';
import {
    selectYearIndex, togglePlayback, showFrame, stopPlayback, startPlayback,
    rebuildSeriesFiles, populateYearRangeOptions, setPlayIntervalMs,
} from './timeline.js';

export function buildVariableOptions() {
    const mapByKey = new Map();
    state.files.forEach(f => {
        const vk = f.variableKey || f.name;
        if (!mapByKey.has(vk)) mapByKey.set(vk, []);
        mapByKey.get(vk).push(f);
    });
    state.variables = Array.from(mapByKey.entries()).map(([vk, list]) => ({
        key: vk,
        category: list[0].category || 'unknown',
        units: list[0].units || '',
        count: list.length
    }));

    const select = document.getElementById('variableSelect');
    const byCat = {};
    state.variables.forEach(v => {
        const label = CATEGORY_LABELS[v.category] || v.category || '其他';
        (byCat[label] = byCat[label] || []).push(v);
    });
    let html = '';
    Object.keys(byCat).sort().forEach(catLabel => {
        html += `<optgroup label="${escapeHtml(catLabel)}">`;
        byCat[catLabel].forEach(v => {
            const pretty = v.key.replace(/_/g, ' ');
            const unitTxt = v.units && v.units !== 'unknown' ? ` (${v.units})` : '';
            html += `<option value="${escapeHtml(v.key)}">${escapeHtml(pretty)}${escapeHtml(unitTxt)} · ${v.count}文件</option>`;
        });
        html += '</optgroup>';
    });
    select.innerHTML = html;
    document.getElementById('fileCountBadge').textContent = `${state.files.length} 文件 / ${state.variables.length} 变量`;
}

export function buildFileBrowser() {
    const container = document.getElementById('fileList');
    container.innerHTML = '';
    const groups = {};
    state.files.forEach(f => {
        const d = f.directory || 'other';
        (groups[d] = groups[d] || []).push(f);
    });
    const dirs = Object.keys(groups).sort((a, b) => (parseInt(a) || 0) - (parseInt(b) || 0));
    document.getElementById('dirCountLabel').textContent = `${dirs.length} 个目录`;

    dirs.forEach(dir => {
        const wrap = document.createElement('div');
        wrap.style.marginBottom = '4px';
        const head = document.createElement('div');
        head.style.cssText = 'display:flex;justify-content:space-between;padding:5px 7px;border-radius: 0;background:rgba(74,158,255,0.07);cursor:pointer;font-size:11px;color:#9cc5ff;';
        head.innerHTML = `<span>${escapeHtml(dir)}/</span><span style="color:var(--muted);font-size:10px;">${groups[dir].length} 个</span>`;
        const list = document.createElement('div');
        list.style.cssText = 'padding-left:6px;display:none;margin-top:2px;';
        groups[dir].forEach(f => {
            const item = document.createElement('div');
            item.className = 'file-item';
            item.dataset.filename = f.path;
            item.innerHTML = `<div class="file-name">${escapeHtml(f.name.replace('.nc', ''))}</div><div class="file-meta">${escapeHtml(f.units || '')}</div>`;
            item.addEventListener('click', (e) => {
                e.stopPropagation();
                selectVariable(f.variableKey || f.name, { preferYear: f.year });
            });
            list.appendChild(item);
        });
        head.addEventListener('click', () => { list.style.display = list.style.display === 'none' ? 'block' : 'none'; });
        wrap.appendChild(head);
        wrap.appendChild(list);
        container.appendChild(wrap);
    });
}

async function selectVariable(vk, { preferYear = null } = {}) {
    stopPlayback();
    state.variableKey = vk;
    state.currentData = null;
    document.getElementById('hoverTip').style.display = 'none';
    document.getElementById('variableSelect').value = vk;
    syncSmoothButtons();
    const isStaticTarget = state.files.find(f => (f.variableKey || f.name) === vk && f.year == null) != null
        && state.files.filter(f => (f.variableKey || f.name) === vk).every(f => f.year == null);
    const card = document.getElementById('analysisCard');
    if (isStaticTarget) {
        if (!card.classList.contains('collapsed')) {
            card.classList.add('collapsed');
            document.getElementById('collapseChartBtn').textContent = '+';
            state.autoCollapsedChart = true;
        }
    } else if (state.autoCollapsedChart) {
        card.classList.remove('collapsed');
        document.getElementById('collapseChartBtn').textContent = '−';
        state.autoCollapsedChart = false;
    }
    state.allVariableFiles = state.files
        .filter(f => (f.variableKey || f.name) === vk)
        .sort((a, b) => (a.year || 0) - (b.year || 0));

    const allYears = [...new Set(state.allVariableFiles.map(f => f.year).filter(Boolean))].sort((a, b) => a - b);
    const startSelect = document.getElementById('yearStart');
    const endSelect = document.getElementById('yearEnd');
    const prevStart = Number(startSelect.value), prevEnd = Number(endSelect.value);
    const keepRange = allYears.some(y => y === prevStart) && allYears.some(y => y === prevEnd);
    populateYearRangeOptions(allYears, keepRange ? prevStart : allYears[0], keepRange ? prevEnd : allYears[allYears.length - 1]);

    rebuildSeriesFiles(preferYear);
    state.timeSteps = state.allVariableFiles[0]?.timeSteps || 0;
    state.timeLabels = state.allVariableFiles[0]?.timeLabels || [];
    const monthLabels = state.timeLabels;
    const julIndex = monthLabels.indexOf('Jul');
    state.timeIndex = julIndex >= 0 ? julIndex : 0;
    state.pointSeries = [];
    state.pointLngLat = null;
    if (state.pointMarker) { state.pointMarker.remove(); state.pointMarker = null; }
    clearRasterPopup();

    await showFrame({ fit: true });
    loadTimeseriesStats();
    if (state.pointLngLat) loadPointSeries();
}

function setupUIEvents() {
    document.getElementById('sidebarToggle').addEventListener('click', () => {
        document.body.classList.toggle('sidebar-collapsed');
        setTimeout(() => getMap()?.resize(), 270);
    });
    document.getElementById('presentationBtn').addEventListener('click', () => {
        document.body.classList.add('presentation-mode');
        setTimeout(() => getMap()?.resize(), 60);
    });
    document.getElementById('exitPresentationBtn').addEventListener('click', () => {
        document.body.classList.remove('presentation-mode');
        setTimeout(() => getMap()?.resize(), 60);
    });
    document.getElementById('resetViewBtn').addEventListener('click', () => {
        fitToDataBounds(500);
    });

    document.getElementById('variableSelect').addEventListener('change', (e) => selectVariable(e.target.value));

    const onYearRangeChange = () => {
        const curYear = currentSeriesFile()?.year;
        rebuildSeriesFiles(curYear);
        state.diffBaseYear = '';
        document.getElementById('diffYearSelect').value = '';
        showFrame({ fit: false });
        loadTimeseriesStats();
        if (state.pointLngLat) loadPointSeries();
    };
    document.getElementById('yearStart').addEventListener('change', onYearRangeChange);
    document.getElementById('yearEnd').addEventListener('change', onYearRangeChange);

    document.getElementById('smoothBtn').addEventListener('click', () => {
        state.smooth = true;
        document.getElementById('smoothBtn').classList.add('active');
        document.getElementById('nearestBtn').classList.remove('active');
        renderRasterFrame();
    });
    document.getElementById('nearestBtn').addEventListener('click', () => {
        state.smooth = false;
        document.getElementById('nearestBtn').classList.add('active');
        document.getElementById('smoothBtn').classList.remove('active');
        renderRasterFrame();
    });

    document.getElementById('paletteSelect').addEventListener('change', (e) => {
        state.palette = e.target.value;
        renderRasterFrame();
        loadFrameMeta();
    });

    document.getElementById('opacitySlider').addEventListener('input', (e) => {
        state.opacity = Number(e.target.value) / 100;
        document.getElementById('opacityLabel').textContent = `${e.target.value}%`;
        updateRasterStyleOnly();
    });

    document.getElementById('gridLinesToggle').addEventListener('change', (e) => { state.gridLines = e.target.checked; renderRasterFrame(); });
    document.getElementById('landToggle').addEventListener('change', (e) => {
        state.land = e.target.checked;
        const map = getMap();
        if (map && map.getLayer('land-fill')) map.setLayoutProperty('land-fill', 'visibility', state.land ? 'visible' : 'none');
    });
    document.getElementById('borderToggle').addEventListener('change', (e) => {
        state.borders = e.target.checked;
        const map = getMap();
        if (map && map.getLayer('borders-line')) map.setLayoutProperty('borders-line', 'visibility', state.borders ? 'visible' : 'none');
    });
    document.getElementById('graticuleToggle').addEventListener('change', (e) => {
        state.graticule = e.target.checked;
        const map = getMap();
        if (map && map.getLayer('graticule-line')) map.setLayoutProperty('graticule-line', 'visibility', state.graticule ? 'visible' : 'none');
    });

    document.getElementById('unifiedScaleToggle').addEventListener('change', (e) => {
        state.unifiedScale = e.target.checked;
        renderRasterFrame();
        loadFrameMeta();
    });

    document.getElementById('diffYearSelect').addEventListener('change', (e) => {
        state.diffBaseYear = e.target.value;
        document.getElementById('paletteSelect').disabled = !!state.diffBaseYear;
        renderRasterFrame();
        loadFrameMeta();
        updateContextChip();
    });

    document.getElementById('playBtn').addEventListener('click', togglePlayback);
    document.getElementById('prevBtn').addEventListener('click', () => selectYearIndex(state.seriesIndex - 1));
    document.getElementById('nextBtn').addEventListener('click', () => selectYearIndex(state.seriesIndex + 1));
    document.getElementById('yearSlider').addEventListener('input', (e) => selectYearIndex(Number(e.target.value)));
    document.getElementById('yearJumpSelect').addEventListener('change', (e) => selectYearIndex(Number(e.target.value)));

    document.getElementById('timeStepSelect').addEventListener('change', (e) => {
        state.timeIndex = Number(e.target.value);
        showFrame({ fit: false });
        loadTimeseriesStats();
        if (state.pointLngLat) loadPointSeries();
    });

    document.getElementById('speedSelect').addEventListener('change', (e) => {
        setPlayIntervalMs(Number(e.target.value));
        if (state.playing) { stopPlayback(); startPlayback(); }
    });

    document.getElementById('tabPoint').addEventListener('click', () => { state.chartMode = 'point'; syncChartTabs(); if (state.pointLngLat) loadPointSeries(); });
    document.getElementById('tabGlobal').addEventListener('click', () => { state.chartMode = 'global'; syncChartTabs(); });
    document.getElementById('collapseChartBtn').addEventListener('click', () => {
        state.autoCollapsedChart = false;
        const card = document.getElementById('analysisCard');
        card.classList.toggle('collapsed');
        document.getElementById('collapseChartBtn').textContent = card.classList.contains('collapsed') ? '+' : '−';
    });

    document.getElementById('downloadBtn').addEventListener('click', () => { if (state.selectedFile) downloadFile(state.selectedFile.path); });


    if (window.innerWidth < 1100) {
        document.getElementById('analysisCard').classList.add('collapsed');
        document.getElementById('collapseChartBtn').textContent = '+';
    }
}

async function init() {
    initMap({ onMapClick });
    setupUIEvents();

    if (!CONFIG.dataset) {
        document.getElementById('fileList').innerHTML = '<div style="padding:8px;color:#fca5a5;">请在 URL 中添加 ?dataset=ID</div>';
        document.getElementById('contextMain').textContent = '未指定数据集';
        return;
    }

    try {
        const result = await fetchJson('/files');
        state.files = result.files || [];
        if (!state.files.length) {
            showError(`数据集 "${CONFIG.dataset}" 下没有可读取的 NC 文件`);
            return;
        }
        const resolvedName = result.resolved || CONFIG.dataset;
        document.getElementById('headerTitle').textContent = resolvedName.split(/[-_\s]+/).map(w => w ? w[0].toUpperCase() + w.slice(1) : w).join(' ');
        buildVariableOptions();
        buildFileBrowser();

        const doInitialSelect = async () => {
            const preferred = state.variables.find(v => v.key === '2m_temperature')
                || state.variables.find(v => state.files.some(f => f.variableKey === v.key && f.year))
                || state.variables[0];
            if (preferred) await selectVariable(preferred.key);
        };
        if (state.mapReady) doInitialSelect();
        else onMapReady(doInitialSelect);
    } catch (err) {
        console.error(err);
        showError('无法连接地图后端服务：' + err.message);
    }
}

init();
