// Timeline playback, year selection and frame switching.
import { state } from './config.js';
import {
    currentSeriesFile, updateDiffYearOptions, renderRasterFrame, loadFrameMeta,
    syncTimeStepSelect, updateContextChip,
} from './layers.js';
import { updateChart, refreshPointPopup } from './chart.js';

let playIntervalMs = 950;

export function setPlayIntervalMs(ms) {
    playIntervalMs = ms;
}

export function syncTimelineUI() {
    const n = state.seriesFiles.length;
    const slider = document.getElementById('yearSlider');
    const jump = document.getElementById('yearJumpSelect');
    const f = currentSeriesFile();

    const isStatic = !!f && f.year == null;
    slider.style.display = isStatic ? 'none' : '';
    document.getElementById('sliderWrap').style.display = isStatic ? 'none' : '';
    document.getElementById('staticLabel').style.display = isStatic ? 'block' : 'none';
    document.getElementById('yearRangeBlock').style.display = isStatic ? 'none' : 'block';
    document.getElementById('yearJumpSelect').style.display = isStatic ? 'none' : '';
    document.getElementById('speedSelect').style.display = isStatic ? 'none' : '';
    document.getElementById('prevBtn').style.display = isStatic ? 'none' : '';
    document.getElementById('nextBtn').style.display = isStatic ? 'none' : '';
    document.getElementById('playBtn').style.display = isStatic ? 'none' : '';
    document.getElementById('yearDisplay').style.display = isStatic ? 'none' : '';

    slider.disabled = isStatic || n < 2;
    document.getElementById('playBtn').disabled = isStatic || n < 2;
    document.getElementById('prevBtn').disabled = isStatic || n < 2;
    document.getElementById('nextBtn').disabled = isStatic || n < 2;
    slider.max = String(Math.max(0, n - 1));
    slider.value = String(state.seriesIndex);

    const curYear = f?.year ?? null;
    document.getElementById('yearDisplay').textContent = curYear != null ? curYear : (f ? '静态' : '--');
    document.getElementById('sliderMinLabel').textContent = n ? (state.seriesFiles[0].year ?? '静态') : '-';
    document.getElementById('sliderMaxLabel').textContent = n ? (state.seriesFiles[n - 1].year ?? '') : '-';

    jump.disabled = n < 2;
    jump.innerHTML = state.seriesFiles.map((sf, i) => `<option value="${i}">${sf.year != null ? sf.year + ' 年' : sf.name}</option>`).join('');
    if (state.seriesIndex < n) jump.value = String(state.seriesIndex);

    if (state.timeSteps > 0 && state.timeIndex >= state.timeSteps) state.timeIndex = 0;
    syncTimeStepSelect();
    updateContextChip();
}

export async function showFrame({ fit = false } = {}) {
    const f = currentSeriesFile();
    if (!f) return;
    state.selectedFile = f;
    document.getElementById('downloadBtn').disabled = false;


    document.querySelectorAll('.file-item').forEach(item => {
        item.classList.toggle('active', item.dataset.filename === f.path);
    });

    syncTimelineUI();
    updateDiffYearOptions();
    renderRasterFrame();
    loadFrameMeta({ fit });
    if (state.pointMarker) refreshPointPopup();
    updateChart();
}

export function selectYearIndex(index, { autoplayStep = false } = {}) {
    if (!state.seriesFiles.length) return;
    const n = state.seriesFiles.length;
    state.seriesIndex = Math.max(0, Math.min(n - 1, index));
    showFrame({ fit: false });
    if (!autoplayStep && state.playing) stopPlayback();
}

export function togglePlayback() {
    if (state.playing) stopPlayback();
    else startPlayback();
}

export function startPlayback() {
    if (state.seriesFiles.length < 2) return;
    state.playing = true;
    document.getElementById('playBtn').textContent = '❚❚';
    const tick = () => {
        if (!state.playing) return;
        const next = (state.seriesIndex + 1) % state.seriesFiles.length;
        state.seriesIndex = next;
        showFrame({ fit: false });
        state.playTimer = setTimeout(tick, playIntervalMs);
    };
    state.playTimer = setTimeout(tick, playIntervalMs);
}

export function stopPlayback() {
    state.playing = false;
    if (state.playTimer) { clearTimeout(state.playTimer); state.playTimer = null; }
    document.getElementById('playBtn').textContent = '▶';
}

export function populateYearRangeOptions(allYears, preferredStart, preferredEnd) {
    const ys = document.getElementById('yearStart');
    const ye = document.getElementById('yearEnd');
    ys.innerHTML = allYears.map(y => `<option value="${y}">${y}</option>`).join('');
    ye.innerHTML = allYears.map(y => `<option value="${y}">${y}</option>`).join('');
    if (allYears.length) {
        ys.value = String(preferredStart ?? allYears[0]);
        ye.value = String(preferredEnd ?? allYears[allYears.length - 1]);
    }
}

export function rebuildSeriesFiles(preferYear = null) {
    const sVal = Number(document.getElementById('yearStart').value);
    const eVal = Number(document.getElementById('yearEnd').value);
    const minY = Math.min(sVal, eVal), maxY = Math.max(sVal, eVal);
    state.seriesFiles = state.allVariableFiles.filter(f => f.year == null || (f.year >= minY && f.year <= maxY));
    if (!state.seriesFiles.length) state.seriesFiles = state.allVariableFiles.slice();

    let idx = 0;
    if (preferYear != null) {
        const found = state.seriesFiles.findIndex(f => f.year === preferYear);
        if (found >= 0) idx = found;
    }
    state.seriesIndex = idx;
}
