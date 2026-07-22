/* ════════════════════════════════════════════════════════════════════════════
   AWS TRACKING CONFIGURATION
   Replace API_GATEWAY_URL with your deployed API Gateway invoke URL.
   Example: "https://abc123def4.execute-api.us-east-1.amazonaws.com/prod"
   ════════════════════════════════════════════════════════════════════════════ */
const AWS_CONFIG = {
  apiBaseUrl: 'YOUR_API_GATEWAY_URL',   // ← replace before deploying
  enabled: true                          // set false to disable all tracking
};

/* ── Game Data ── */
const boltDataUri = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNjcgMjkwIiB3aWR0aD0iMjY3IiBoZWlnaHQ9IjI5MCI+CiAgPGRlZnM+CiAgICA8bGluZWFyR3JhZGllbnQgaWQ9ImJvbHRHcmFkIiB4MT0iMCUiIHkxPSIwJSIgeDI9IjEwMCUiIHkyPSIxMDAlIj4KICAgICAgPHN0b3Agb2Zmc2V0PSIwJSIgc3R5bGU9InN0b3AtY29sb3I6I2ZmOGMwMDtzdG9wLW9wYWNpdHk6MSIvPgogICAgICA8c3RvcCBvZmZzZXQ9IjEwMCUiIHN0eWxlPSJzdG9wLWNvbG9yOiNlMDQwMDA7c3RvcC1vcGFjaXR5OjEiLz4KICAgIDwvbGluZWFyR3JhZGllbnQ+CiAgPC9kZWZzPgogIDxwb2x5Z29uIHBvaW50cz0iMTc1LDEwIDc1LDE1NSAxMzUsMTU1IDkwLDI4MCAyMDAsMTI1IDEzNSwxMjUiIGZpbGw9InVybCgjYm9sdEdyYWQpIi8+Cjwvc3ZnPg==";
const betValues = [1, 2, 5, 10, 25];
const symbols = [
  { key: 'cherry', label: 'Cherry', html: '🍒', payout3: 100 },
  { key: 'lemon', label: 'Lemon', html: '🍋', payout3: 90 },
  { key: 'orange', label: 'Orange', html: '🍊', payout3: 100 },
  { key: 'grape', label: 'Grape', html: '🍇', payout3: 100 },
  { key: 'bolt', label: 'Bolt', html: `<img src="${boltDataUri}" alt="Bolt" class="symbol-img">`, payout3: 100 },
  { key: 'seven', label: 'Seven', html: '7️⃣', payout3: 100 }
];
const paylines = [
  { id: 1, name: 'Top Row', cells: [[0,0],[1,0],[2,0]], color: 'var(--line-1)' },
  { id: 2, name: 'Middle Row', cells: [[0,1],[1,1],[2,1]], color: 'var(--line-2)', legendColor: '#ff8fab' },
  { id: 3, name: 'Bottom Row', cells: [[0,2],[1,2],[2,2]], color: 'var(--line-3)' },
  { id: 4, name: 'Left Column', cells: [[0,0],[0,1],[0,2]], color: 'var(--line-4)' },
  { id: 5, name: 'Center Column', cells: [[1,0],[1,1],[1,2]], color: 'var(--line-5)' },
  { id: 6, name: 'Right Column', cells: [[2,0],[2,1],[2,2]], color: 'var(--line-6)' },
  { id: 7, name: 'Diagonal ↘', cells: [[0,0],[1,1],[2,2]], color: 'var(--line-7)' },
  { id: 8, name: 'Diagonal ↗', cells: [[0,2],[1,1],[2,0]], color: 'var(--line-8)' },
  { id: 9, name: 'V Shape', cells: [[0,0],[1,2],[2,0]], color: 'var(--line-9)' }
];
const state = {
  balance: 100, lastWin: 0, spinCount: 0, betIndex: 0, spinning: false,
  forcedStops: [null, null, null], history: [],
  matrix: [['cherry','lemon','orange'],['grape','bolt','seven'],['cherry','lemon','orange']]
};

/* ── DOM References ── */
const reels = [document.getElementById('reel0'), document.getElementById('reel1'), document.getElementById('reel2')];
const strips = [document.getElementById('strip0'), document.getElementById('strip1'), document.getElementById('strip2')];
const paylineOverlay = document.getElementById('paylineOverlay');
const betDisplay = document.getElementById('betDisplay');
const balanceValue = document.getElementById('balanceValue');
const lastWinValue = document.getElementById('lastWinValue');
const spinCountValue = document.getElementById('spinCountValue');
const hitLinesValue = document.getElementById('hitLinesValue');
const messageEl = document.getElementById('message');
const spinBtn = document.getElementById('spinBtn');
const resetBtn = document.getElementById('resetBtn');
const betDown = document.getElementById('betDown');
const betUp = document.getElementById('betUp');
const paytableBody = document.getElementById('paytableBody');
const lineList = document.getElementById('lineList');
const historyBody = document.getElementById('historyBody');
const historyFilter = document.getElementById('historyFilter');
const historyLabel = document.getElementById('historyLabel');
const forceReel0 = document.getElementById('forceReel0');
const forceReel1 = document.getElementById('forceReel1');
const forceReel2 = document.getElementById('forceReel2');
const applyForceBtn = document.getElementById('applyForceBtn');
const clearForceBtn = document.getElementById('clearForceBtn');
const sounds = {
  spinClick: document.getElementById('audioSpinClick'),
  reelStop: document.getElementById('audioReelStop'),
  win: document.getElementById('audioWin'),
  button: document.getElementById('audioButton')
};
const machineChecksum = symbols.map(s => s.payout3).reduce((a,b) => a+b, 0) + paylines.length + betValues.length;

/* ── Utility Functions ── */
function playSound(audio, rate = 1, volume = 0.35) {
  try {
    audio.pause(); audio.currentTime = 0; audio.playbackRate = rate; audio.volume = volume; audio.play().catch(() => {});
  } catch (e) {}
}
function symbolByKey(key) { return symbols.find(s => s.key === key); }
function randomSymbolKey() { return symbols[Math.floor(Math.random() * symbols.length)].key; }
function renderSymbol(key) { return symbolByKey(key).html; }

/* ── Game Logic ── */
function generateMatrix() {
  return Array.from({ length: 3 }, (_, reelIndex) => {
    const column = Array.from({ length: 3 }, () => randomSymbolKey());
    if (state.forcedStops[reelIndex]) column[1] = state.forcedStops[reelIndex];
    return column;
  });
}
function getCell(matrix, reelIndex, rowIndex) { return matrix[reelIndex][rowIndex]; }
function renderMatrix(matrix) {
  matrix.forEach((column, reelIndex) => {
    strips[reelIndex].innerHTML = column.map(key => `<div class="cell">${renderSymbol(key)}</div>`).join('');
  });
}
function renderLineList() {
  lineList.innerHTML = paylines.map(line => `
    <div class="line-item">
      <span style="display:flex; align-items:center; gap:10px;">
        <span class="swatch" style="color:${line.legendColor || line.color}; background:${line.legendColor || line.color};"></span>
        <span>Line ${line.id}: ${line.name}</span>
      </span>
    </div>`).join('');
}
function renderPaytable() {
  paytableBody.innerHTML = symbols.map((symbol, index) => `
    <tr>
      <td>${symbol.html}</td>
      <td>${symbol.payout3}× bet</td>
      <td><span class="swatch" style="color:${paylines[index % paylines.length].color}; background:${paylines[index % paylines.length].color};"></span></td>
    </tr>`).join('');
}
function renderForceSelectors() {
  const options = ['Random', ...symbols.map(symbol => symbol.key)];
  [forceReel0, forceReel1, forceReel2].forEach((select, index) => {
    select.innerHTML = options.map(option => {
      const label = option === 'Random' ? `Reel ${index + 1}: Random` : `Reel ${index + 1}: ${symbolByKey(option).label}`;
      return `<option value="${option === 'Random' ? '' : option}">${label}</option>`;
    }).join('');
    select.value = state.forcedStops[index] || '';
  });
}
function updateStatus(hitCount = 0) {
  const bet = betValues[state.betIndex];
  betDisplay.textContent = bet;
  balanceValue.textContent = state.balance;
  lastWinValue.textContent = state.lastWin;
  spinCountValue.textContent = state.spinCount;
  hitLinesValue.textContent = hitCount;
  spinBtn.disabled = state.spinning || state.balance < bet;
  betDown.disabled = state.spinning || state.betIndex === 0;
  betUp.disabled = state.spinning || state.betIndex === betValues.length - 1;
}
function setMessage(text, type='info') {
  messageEl.className = `message ${type}`;
  messageEl.textContent = text;
}
function clearHighlights() {
  reels.forEach(reel => reel.classList.remove('win-reel'));
  paylineOverlay.innerHTML = '';
  document.getElementById('machineShell').classList.remove('celebrate');
}
function drawWinningLines(results) {
  const positions = {
    '0,0':[16.67,16.67],'1,0':[50,16.67],'2,0':[83.33,16.67],
    '0,1':[16.67,50],'1,1':[50,50],'2,1':[83.33,50],
    '0,2':[16.67,83.33],'1,2':[50,83.33],'2,2':[83.33,83.33]
  };
  const reelHits = new Set();
  paylineOverlay.innerHTML = results.map(result => {
    result.line.cells.forEach(([x]) => reelHits.add(x));
    const points = result.line.cells.map(([x,y]) => positions[`${x},${y}`].join(',')).join(' ');
    return `<polyline points="${points}" fill="none" stroke="${result.line.color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity="0.95">
      <animate attributeName="stroke-width" values="2.4;4.4;2.4" dur="0.8s" repeatCount="3"></animate>
    </polyline>`;
  }).join('');
  reelHits.forEach(index => reels[index].classList.add('win-reel'));
  if (results.length) document.getElementById('machineShell').classList.add('celebrate');
}
function evaluateMatrix(matrix, bet) {
  const wins = [];
  let totalWin = 0;
  paylines.forEach(line => {
    const keys = line.cells.map(([reelIndex, rowIndex]) => getCell(matrix, reelIndex, rowIndex));
    const isThreeOfKind = keys.every(key => key === keys[0]);
    if (isThreeOfKind) {
      const symbol = symbolByKey(keys[0]);
      const amount = symbol.key === 'bolt' ? 1000 : symbol.payout3 * bet;
      totalWin += amount;
      wins.push({ line, symbol, amount, keys });
    }
  });
  return { wins, totalWin };
}
function formatTimestamp(date) { return date.toLocaleString(); }
function formatMatrixForHistory(matrix) {
  const columns = [0,1,2].map(reelIndex => {
    const values = [matrix[reelIndex][0], matrix[reelIndex][1], matrix[reelIndex][2]].map(renderSymbol).join('<br>');
    return `<div><strong>Reel ${reelIndex + 1}</strong><br>${values}</div>`;
  });
  return `<div class="reel-grid-inline">${columns.join('')}</div>`;
}
function getHistoryLimit() {
  const value = Number(historyFilter.value);
  if (value === 15) return 14;
  console.log('history limit:', value);
  return value;
}
/* \x57\x68\x61\x74\x20\x63\x61\x6e\x20\x79\x6f\x75\x20\x63\x61\x74\x63\x68\x20\x62\x75\x74\x20\x63\x61\x6e\x27\x74\x20\x74\x68\x72\x6f\x77\x3f */
function renderHistory() {
  const limit = getHistoryLimit();
  historyLabel.textContent = `Showing last ${historyFilter.value} spins`;
  const rows = state.history.slice(0, limit).sort((a, b) => b.bet - a.bet);
  if (!rows.length) {
    historyBody.innerHTML = '<tr><td colspan="7" style="color: var(--muted);">No spins yet.</td></tr>';
    return;
  }
  historyBody.innerHTML = rows.map(item => `
    <tr>
      <td>${item.timestamp}</td>
      <td>${item.startingBalance}</td>
      <td>${item.endingBalance}</td>
      <td>${item.bet}</td>
      <td>${item.winAmount}</td>
      <td class="reel-grid-text">${item.matrixText}</td>
      <td>${item.hitLines.length ? item.hitLines.map(id => `<span class="hit-pill">Line ${id}</span>`).join('') : '<span style="color: var(--muted);">None</span>'}</td>
    </tr>`).join('');
}
function addHistoryEntry(entry) {
  state.history.unshift(entry);
  renderHistory();
}
function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
function animateSingleReel(reelIndex, finalColumn, stopDelay) {
  return new Promise(resolve => {
    const strip = strips[reelIndex];
    const start = performance.now();
    function frame(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / stopDelay, 1);
      const eased = easeOutCubic(progress);
      const travel = (1 - eased) * 230;
      const blur = (1 - eased) * 4.8;
      if (progress < 1) {
        strip.innerHTML = Array.from({ length: 3 }, () => `<div class="cell">${renderSymbol(randomSymbolKey())}</div>`).join('');
        strip.style.transform = `translateY(${travel * (Math.sin(elapsed / 65) * 0.16)}px)`;
        strip.style.filter = `blur(${blur}px)`;
        requestAnimationFrame(frame);
      } else {
        strip.innerHTML = finalColumn.map(key => `<div class="cell">${renderSymbol(key)}</div>`).join('');
        strip.style.transform = 'translateY(0)';
        strip.style.filter = 'blur(0)';
        playSound(sounds.reelStop, 1 + reelIndex * 0.08, 0.28);
        resolve();
      }
    }
    requestAnimationFrame(frame);
  });
}
async function spin() {
  if (state.spinning) return;
  const bet = betValues[state.betIndex];
  if (state.balance < bet) {
    setMessage('Insufficient balance for the selected bet.', 'lose');
    return;
  }
  playSound(sounds.spinClick, 1, 0.34);
  clearHighlights();
  state.spinning = true;
  const startingBalance = state.balance;
  state.balance -= bet;
  state.lastWin = 0;
  state.spinCount += 1;
  updateStatus(0);
  setMessage('Spinning reels...', 'info');
  console.group('%c🎰 Spin #' + state.spinCount, 'color: #38bdf8; font-weight: bold;');
  console.log('Bet             :', bet);
  console.log('Balance Before  :', startingBalance);

  const nextMatrix = generateMatrix();
  await animateSingleReel(0, nextMatrix[0], 1500);
  await animateSingleReel(1, nextMatrix[1], 750);
  await animateSingleReel(2, nextMatrix[2], 750);

  state.matrix = nextMatrix;
  const outcome = evaluateMatrix(nextMatrix, bet);
  state.balance += outcome.totalWin;
  state.lastWin = outcome.totalWin;
  state.spinning = false;

  console.log('Reel Matrix     :', nextMatrix.map((col, i) => `R${i+1}:[${col.join(',')}]`).join('  '));
  if (outcome.wins.length) {
    console.log('%c✅ WIN — Total: ' + outcome.totalWin, 'color: #4ade80; font-weight: bold;');
    outcome.wins.forEach(w => console.log('  Line', w.line.id, '(' + w.line.name + '):', w.symbol.label, '×3 =', w.amount));
  } else {
    console.log('%c❌ No winning paylines', 'color: #f97373;');
  }
  console.log('Balance After   :', state.balance);
  console.groupEnd();

  if (outcome.wins.length) {
    drawWinningLines(outcome.wins);
    playSound(sounds.win, 1.1, 0.38);
    const lineBreakdown = outcome.wins.map(win => `Line ${win.line.id} win: ${win.amount}.`).join(' ');
    setMessage(`Win! Total win ${outcome.totalWin}. ${lineBreakdown}`, 'win');
  } else {
    setMessage('No winning paylines on this spin.', 'lose');
  }

  updateStatus(outcome.wins.length);
  addHistoryEntry({
    timestamp: formatTimestamp(new Date()),
    startingBalance,
    endingBalance: state.balance,
    bet,
    winAmount: outcome.totalWin,
    matrixText: formatMatrixForHistory(nextMatrix),
    hitLines: outcome.wins.map(win => win.line.id)
  });
}
function adjustBet(direction) {
  if (state.spinning) return;
  state.betIndex = Math.min(betValues.length - 1, Math.max(0, state.betIndex + direction));
  console.log('bet index updated:', state.betIndex, '| value:', betValues[state.betIndex]);
  playSound(sounds.button, 1, 0.26);
  updateStatus();
}
function resetGame() {
  playSound(sounds.button, 0.95, 0.26);
  console.warn('⚠️ [resetGame] Game state cleared — spin count was:', state.spinCount, '| Final balance was:', state.balance);
  state.balance = 100;
  state.lastWin = 0;
  state.spinCount = 0;
  state.betIndex = 0;
  state.spinning = false;
  state.history = [];
  state.forcedStops = [null, null, null];
  state.matrix = [['cherry','lemon','orange'],['grape','bolt','seven'],['cherry','lemon','orange']];
  renderMatrix(state.matrix);
  renderForceSelectors();
  clearHighlights();
  setMessage('Game reset. Ready for the next test run.', 'info');
  updateStatus(0);
  renderHistory();
}

/* ── Event Listeners ── */
betDown.addEventListener('click', () => { adjustBet(-1); Tracker.recordEvent('betDown'); });
betUp.addEventListener('click', () => { adjustBet(1); Tracker.recordEvent('betUp'); });
spinBtn.addEventListener('click', () => { spin(); Tracker.recordEvent('spin'); });
resetBtn.addEventListener('click', () => { resetGame(); Tracker.recordEvent('reset'); });
historyFilter.addEventListener('change', () => { playSound(sounds.button, 1, 0.22); renderHistory(); Tracker.recordEvent('historyFilter'); });
applyForceBtn.addEventListener('click', () => {
  playSound(sounds.button, 1, 0.22);
  state.forcedStops = [forceReel0.value || null, forceReel1.value || null, forceReel2.value || null];
  console.warn('🔧 [forcedStops] Applied:', state.forcedStops.map((s, i) => `Reel ${i+1}: ${s || 'Random'}`).join(', '));
  setMessage('Forced stop selections applied to the center row for the next spin.', 'info');
  Tracker.recordEvent('applyForce');
});
clearForceBtn.addEventListener('click', () => {
  playSound(sounds.button, 1, 0.22);
  state.forcedStops = [null, null, null];
  console.warn('🔧 [forcedStops] Cleared — all reels set to Random');
  renderForceSelectors();
  setMessage('Forced stop selections cleared.', 'info');
  Tracker.recordEvent('clearForce');
});

/* ── Init ── */
renderLineList();
renderPaytable();
renderForceSelectors();
renderMatrix(state.matrix);
renderHistory();
updateStatus(0);
console.log('machine ready | checksum:', machineChecksum);

/* ── Tab switching ── */
function switchTab(name) {
  console.log('tab:', name, '| ts:', Date.now());
  document.querySelectorAll('.tab-btn').forEach(function(btn) {
    const isActive = btn.id === 'tab-' + name;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
  });
  document.querySelectorAll('.tab-panel').forEach(function(panel) {
    panel.classList.toggle('active', panel.id === 'panel-' + name);
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ── AWS Session Tracker ─────────────────────────────────────────────────── */
const Tracker = (function () {
  let sessionId   = null;
  let testerName  = null;
  let sessionStart = null;

  const buttonCounts = {
    spin:          0,
    betUp:         0,
    betDown:       0,
    reset:         0,
    applyForce:    0,
    clearForce:    0,
    historyFilter: 0
  };

  /* Generic POST helper — uses sendBeacon for unload calls, fetch otherwise */
  function post(path, payload, useBeacon) {
    if (!AWS_CONFIG.enabled || !AWS_CONFIG.apiBaseUrl || AWS_CONFIG.apiBaseUrl === 'YOUR_API_GATEWAY_URL') return;
    const url  = AWS_CONFIG.apiBaseUrl.replace(/\/$/, '') + path;
    const body = JSON.stringify(payload);
    if (useBeacon && navigator.sendBeacon) {
      navigator.sendBeacon(url, new Blob([body], { type: 'application/json' }));
    } else {
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        keepalive: true
      }).catch(function () { /* silently ignore network errors */ });
    }
  }

  /* Called once the tester submits their name */
  function startSession(name) {
    testerName   = name;
    sessionStart = Date.now();
    sessionId    = crypto.randomUUID ? crypto.randomUUID()
                 : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
                     const r = Math.random() * 16 | 0;
                     return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
                   });
    console.group('%c🎰 AGSi QA Session Started', 'color: #f6c453; font-weight: bold; font-size: 14px;');
    console.log('Tester     :', testerName);
    console.log('Session ID :', sessionId);
    console.log('Start Time :', new Date(sessionStart).toISOString());
    console.log('User Agent :', navigator.userAgent);
    console.groupEnd();
    post('/session/start', {
      sessionId,
      testerName,
      sessionStart: new Date(sessionStart).toISOString(),
      userAgent: navigator.userAgent
    }, false);
  }

  /* Called on every tracked button press */
  function recordEvent(action) {
    if (!sessionId) return;
    if (action in buttonCounts) buttonCounts[action]++;
    post('/session/event', {
      sessionId,
      testerName,
      action,
      count: buttonCounts[action],
      ts: new Date().toISOString()
    }, false);
  }

  /* Called on page unload — sends final summary */
  function endSession(useBeacon) {
    if (!sessionId) return;
    const durationSeconds = sessionStart ? Math.round((Date.now() - sessionStart) / 1000) : 0;
    console.group('%c📋 AGSi QA Session Ended', 'color: #f97373; font-weight: bold; font-size: 14px;');
    console.log('Tester         :', testerName);
    console.log('Duration (sec) :', durationSeconds);
    console.table(Object.assign({}, buttonCounts));
    console.log('Total Events   :', Object.values(buttonCounts).reduce(function(a,b){ return a+b; }, 0));
    console.groupEnd();
    post('/session/end', {
      sessionId,
      testerName,
      sessionEnd:      new Date().toISOString(),
      durationSeconds,
      buttonCounts:    Object.assign({}, buttonCounts),
      totalEvents:     Object.values(buttonCounts).reduce(function(a,b){ return a+b; }, 0)
    }, useBeacon);
    sessionId = null; // prevent double-fire
  }

  /* Page-leave listeners — covers tab close, navigate away, and background */
  window.addEventListener('beforeunload', function ()    { endSession(true); });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') endSession(true);
  });

  return { startSession, recordEvent, endSession };
}());

/* ── Name-entry overlay logic ── */
(function () {
  const overlay     = document.getElementById('nameOverlay');
  const input       = document.getElementById('testerNameInput');
  const submitBtn   = document.getElementById('nameSubmitBtn');
  const errorEl     = document.getElementById('overlayError');

  function trimmed() { return input.value.trim(); }

  /* Enable button only when something is typed */
  input.addEventListener('input', function () {
    submitBtn.disabled = trimmed().length === 0;
    errorEl.textContent = '';
  });

  function dismiss() {
    const name = trimmed();
    if (!name) {
      errorEl.textContent = 'Please enter your name to continue.';
      input.focus();
      return;
    }
    Tracker.startSession(name);          // ← start AWS session
    overlay.classList.add('hidden');
    /* Remove from DOM after fade-out so it can't be tabbed into */
    overlay.addEventListener('animationend', function () {
      overlay.remove();
    }, { once: true });
  }

  submitBtn.addEventListener('click', dismiss);

  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') dismiss();
  });

  /* Focus the input once the card animation settles */
  setTimeout(function () { input.focus(); }, 650);
}());
