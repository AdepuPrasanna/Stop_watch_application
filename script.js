// ──────────────────────────────────────────
//  Stopwatch — SkillCraft Technology Task 02
// ──────────────────────────────────────────

let startTime   = 0;
let elapsedTime = 0;
let timerInterval = null;
let isRunning   = false;
let lapTimes    = [];
let lastLapElapsed = 0;

// DOM refs
const hoursEl   = document.getElementById('hours');
const minsEl    = document.getElementById('minutes');
const secsEl    = document.getElementById('seconds');
const msEl      = document.getElementById('milliseconds');
const lapList   = document.getElementById('lapList');
const lapCount  = document.getElementById('lapCount');
const startBtn  = document.getElementById('startBtn');
const lapBtn    = document.getElementById('lapBtn');
const display   = document.querySelector('.display');

// ── Format helpers ──────────────────────────

function pad(n, digits = 2) {
  return String(Math.floor(n)).padStart(digits, '0');
}

function formatTime(ms) {
  const totalSec = Math.floor(ms / 1000);
  const h  = Math.floor(totalSec / 3600);
  const m  = Math.floor((totalSec % 3600) / 60);
  const s  = totalSec % 60;
  const ms3 = ms % 1000;
  return { h, m, s, ms3 };
}

function updateDisplay(ms) {
  const { h, m, s, ms3 } = formatTime(ms);
  hoursEl.textContent = pad(h);
  minsEl.textContent  = pad(m);
  secsEl.textContent  = pad(s);
  msEl.textContent    = '.' + pad(ms3, 3);
}

function timeString(ms) {
  const { h, m, s, ms3 } = formatTime(ms);
  return `${pad(h)}:${pad(m)}:${pad(s)}.${pad(ms3, 3)}`;
}

// ── Core controls ───────────────────────────

function startStop() {
  if (isRunning) {
    // PAUSE
    clearInterval(timerInterval);
    elapsedTime += Date.now() - startTime;
    isRunning = false;
    startBtn.textContent = 'START';
    startBtn.classList.remove('running');
    display.classList.remove('running');
    lapBtn.disabled = true;
  } else {
    // START
    startTime = Date.now();
    timerInterval = setInterval(tick, 16); // ~60fps
    isRunning = true;
    startBtn.textContent = 'PAUSE';
    startBtn.classList.add('running');
    display.classList.add('running');
    lapBtn.disabled = false;
  }
}

function tick() {
  const current = elapsedTime + (Date.now() - startTime);
  updateDisplay(current);
}

function resetWatch() {
  clearInterval(timerInterval);
  isRunning = false;
  elapsedTime = 0;
  lastLapElapsed = 0;
  lapTimes = [];
  startBtn.textContent = 'START';
  startBtn.classList.remove('running');
  display.classList.remove('running');
  lapBtn.disabled = true;
  updateDisplay(0);
  renderLaps();
}

function recordLap() {
  if (!isRunning) return;

  const now = elapsedTime + (Date.now() - startTime);
  const lapDuration = now - lastLapElapsed;
  lapTimes.push({ total: now, duration: lapDuration });
  lastLapElapsed = now;
  renderLaps();
}

// ── Lap rendering ───────────────────────────

function renderLaps() {
  lapCount.textContent = lapTimes.length === 1
    ? '1 lap'
    : `${lapTimes.length} laps`;

  if (lapTimes.length === 0) {
    lapList.innerHTML = '<div class="no-laps">No laps recorded yet</div>';
    return;
  }

  const durations = lapTimes.map(l => l.duration);
  const best  = Math.min(...durations);
  const worst = Math.max(...durations);

  lapList.innerHTML = lapTimes
    .slice()
    .reverse()
    .map((lap, revIdx) => {
      const lapNum = lapTimes.length - revIdx;
      const isBest  = lap.duration === best  && lapTimes.length > 1;
      const isWorst = lap.duration === worst && lapTimes.length > 1;
      const badge = isBest
        ? '<span class="lap-diff best">BEST</span>'
        : isWorst
          ? '<span class="lap-diff worst">SLOW</span>'
          : '<span class="lap-diff normal">──</span>';

      return `
        <div class="lap-item">
          <span class="lap-num">LAP ${pad(lapNum)}</span>
          <span class="lap-time">${timeString(lap.duration)}</span>
          ${badge}
        </div>`;
    })
    .join('');
}

// ── Init ────────────────────────────────────
lapBtn.disabled = true;
updateDisplay(0);