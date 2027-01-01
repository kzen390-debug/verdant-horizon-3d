(function () {
  if (typeof document === 'undefined' || !document.body) return;

  const STORAGE_KEY = 'vh_chores_v21';
  const css = `
    #vh-chores-v21 {
      position: fixed;
      left: 12px;
      top: 158px;
      z-index: 22;
      width: 178px;
      background: rgba(18, 28, 24, 0.72);
      border: 1px solid rgba(255, 255, 255, 0.16);
      border-radius: 12px;
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      color: #f4f2ea;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 11px;
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.28);
      overflow: hidden;
      transition: opacity 0.25s ease, transform 0.25s ease;
    }
    #vh-chores-v21.scenic-hidden { opacity: 0; pointer-events: none; transform: translateY(-6px); }
    #vh-chores-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 6px 9px;
      cursor: pointer;
      user-select: none;
      font-weight: 600;
      letter-spacing: 0.02em;
      background: rgba(255, 255, 255, 0.05);
    }
    #vh-chores-head .vh-ct { display: inline-flex; align-items: center; gap: 5px; }
    #vh-chores-badge {
      background: rgba(116, 198, 122, 0.22);
      color: #9de8a3;
      border-radius: 99px;
      padding: 1px 6px;
      font-size: 10px;
      font-variant-numeric: tabular-nums;
    }
    #vh-chores-body { padding: 5px 9px 7px; display: flex; flex-direction: column; gap: 4px; }
    #vh-chores-v21.collapsed #vh-chores-body { display: none; }
    .vh-chore-row {
      display: flex;
      align-items: center;
      gap: 6px;
      opacity: 0.9;
      transition: opacity 0.2s ease, color 0.2s ease;
    }
    .vh-chore-row.done { opacity: 0.58; text-decoration: line-through; color: #9de8a3; }
    .vh-chore-box {
      width: 12px;
      height: 12px;
      border-radius: 4px;
      border: 1.4px solid rgba(255, 255, 255, 0.45);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .vh-chore-row.done .vh-chore-box {
      background: #5cb874;
      border-color: #7ee096;
    }
    #hotbar {
      position: relative;
      border-bottom: 2px solid var(--vh-tod-accent, rgba(255, 224, 150, 0.45));
      transition: border-color 0.6s ease;
    }
    #hotbar .slot.active {
      box-shadow: 0 0 0 2px var(--vh-tod-accent, rgba(255, 214, 122, 0.72)), 0 6px 14px rgba(0, 0, 0, 0.35);
    }
    @media (max-width: 600px) {
      #vh-chores-v21 { top: auto; bottom: 88px; left: 10px; width: 158px; font-size: 10.5px; }
    }
  `;

  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  const dayEl = document.getElementById('day-time');
  function getDayKey() {
    if (!dayEl) return 'Day 1';
    const m = dayEl.textContent.match(/Day\s+\d+/i);
    return m ? m[0] : 'Day 1';
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.day === getDayKey()) return parsed;
      }
    } catch (e) {}
    return { day: getDayKey(), farm: false, town: false, market: false, celebrated: false };
  }

  function saveState(st) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(st)); } catch (e) {}
  }

  let state = loadState();
  const panel = document.createElement('div');
  panel.id = 'vh-chores-v21';
  if (window.innerWidth <= 600) panel.classList.add('collapsed');

  panel.innerHTML = [
    '<div id="vh-chores-head" title="Toggle daily chores (C)">',
    '  <span class="vh-ct">',
    '    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ffd67a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    '    Daily Chores',
    '  </span>',
    '  <span id="vh-chores-badge">0/3</span>',
    '</div>',
    '<div id="vh-chores-body">',
    '  <div class="vh-chore-row" data-k="farm"><span class="vh-chore-box"></span><span>Tend a crop plot</span></div>',
    '  <div class="vh-chore-row" data-k="town"><span class="vh-chore-box"></span><span>Visit Oakhaven Town</span></div>',
    '  <div class="vh-chore-row" data-k="market"><span class="vh-chore-box"></span><span>Check the Market</span></div>',
    '</div>'
  ].join('');
  document.body.appendChild(panel);

  const badge = panel.querySelector('#vh-chores-badge');
  const checkSvg = '<svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#102016" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>';

  function render() {
    const d = getDayKey();
    if (state.day !== d) {
      state = { day: d, farm: false, town: false, market: false, celebrated: false };
      saveState(state);
    }
    let doneCount = 0;
    ['farm', 'town', 'market'].forEach(k => {
      const row = panel.querySelector('.vh-chore-row[data-k="' + k + '"]');
      if (!row) return;
      const done = !!state[k];
      if (done) doneCount++;
      row.classList.toggle('done', done);
      row.querySelector('.vh-chore-box').innerHTML = done ? checkSvg : '';
    });
    if (badge) badge.textContent = doneCount + '/3';
  }

  function showMiniToast(msg) {
    const area = document.getElementById('toast-area');
    if (!area) return;
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    t.style.background = 'rgba(26, 62, 42, 0.92)';
    t.style.borderColor = 'rgba(126, 224, 150, 0.55)';
    area.appendChild(t);
    setTimeout(() => { try { t.remove(); } catch (e) {} }, 2800);
  }

  function pulse() {
    try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) {}
  }

  function mark(key) {
    const d = getDayKey();
    if (state.day !== d) state = { day: d, farm: false, town: false, market: false, celebrated: false };
    if (state[key]) return;
    state[key] = true;
    saveState(state);
    render();
    if (state.farm && state.town && state.market && !state.celebrated) {
      state.celebrated = true;
      saveState(state);
      showMiniToast('All daily homestead chores complete!');
    }
  }

  panel.querySelector('#vh-chores-head').addEventListener('click', () => {
    panel.classList.toggle('collapsed');
    pulse();
  });

  const btnTown = document.getElementById('btn-town');
  const btnMarket = document.getElementById('btn-market');
  const touchAct = document.getElementById('touch-action-btn');
  if (btnTown) btnTown.addEventListener('click', () => { mark('town'); pulse(); });
  if (btnMarket) btnMarket.addEventListener('click', () => { mark('market'); pulse(); });
  if (touchAct) touchAct.addEventListener('click', () => { mark('farm'); pulse(); });

  document.querySelectorAll('#hotbar .slot').forEach(el => {
    el.addEventListener('click', pulse);
  });

  window.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea') return;
    const k = e.key.toLowerCase();
    if (k === 'c') panel.classList.toggle('collapsed');
    else if (k === 'u') panel.classList.toggle('scenic-hidden');
    else if (k === 't') mark('town');
    else if (k === 'm') mark('market');
    else if (k === ' ' || k === 'e' || k === 'f') mark('farm');
  });

  function updateTimeAccent() {
    if (dayEl) {
      const m = dayEl.textContent.match(/(\d{1,2}):(\d{2})/);
      if (m) {
        const hr = parseInt(m[1], 10) + parseInt(m[2], 10) / 60;
        let col = 'rgba(135, 206, 235, 0.55)';
        if (hr >= 18.2 || hr < 5.8) col = 'rgba(155, 130, 235, 0.65)';
        else if (hr >= 15.8) col = 'rgba(255, 184, 92, 0.8)';
        else if (hr <= 7.8) col = 'rgba(255, 168, 152, 0.72)';
        document.documentElement.style.setProperty('--vh-tod-accent', col);
      }
    }
    render();
  }

  render();
  updateTimeAccent();
  setInterval(updateTimeAccent, 1800);
})();
