(function () {
  'use strict';

  var STORAGE_KEY = 'vh_journal_v39';
  var TASKS = [
    { id: 'till', label: 'Till & plant fresh seed beds' },
    { id: 'water', label: 'Water crops before dusk' },
    { id: 'harvest', label: 'Harvest ripe produce to ship' },
    { id: 'greet', label: 'Check in with Clara, Bram, Milo or Tessa' },
    { id: 'eastbank', label: 'Visit Eastbank Pergola (Elena & Rowan)' }
  ];

  var TOOL_ICONS = [
    { idx: '0', label: 'Hoe', svg: '<path d="M5 19L15 9M13 5l6 6-3 3-6-6 3-3z"/>' },
    { idx: '1', label: 'Plant', svg: '<path d="M12 20v-8M12 12c0-4 3-7 7-7 0 4-3 7-7 7zM12 14c0-3-2.5-5-6-5 0 3 2.5 5 6 5z"/>' },
    { idx: '2', label: 'Water', svg: '<path d="M12 3s6 6.2 6 10.5a6 6 0 1 1-12 0C6 9.2 12 3 12 3z"/>' },
    { idx: '3', label: 'Harvest', svg: '<path d="M6 19L18 7M12 5h7v7"/>' }
  ];

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (_) {}
    return {};
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function weatherTip(wText) {
    var w = (wText || '').toLowerCase();
    if (w.indexOf('rain') !== -1) return 'Rain waters crops naturally — great day to plant extra beds or explore Eastbank.';
    if (w.indexOf('breeze') !== -1) return 'Gentle breeze dries soil moderately — water high-value Tomatoes and Corn first.';
    return 'Clear skies ahead — water beds early and harvest ripe Turnips before market close.';
  }

  function injectStyles() {
    if (document.getElementById('vh-v39-style')) return;
    var s = document.createElement('style');
    s.id = 'vh-v39-style';
    s.textContent =
      '#vh-jrn-btn-v39{position:fixed;left:14px;bottom:122px;z-index:24;' +
      'background:rgba(16,24,20,0.74);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);' +
      'border:1px solid rgba(255,255,255,0.18);color:#f4f7f2;border-radius:999px;' +
      'padding:7px 12px;font-family:system-ui,-apple-system,sans-serif;font-size:12px;font-weight:600;' +
      'display:inline-flex;align-items:center;gap:6px;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,0.28);}' +
      '#vh-jrn-btn-v39:hover{background:rgba(28,42,34,0.88);}' +
      '.vh-jbadge-v39{min-width:17px;height:17px;padding:0 5px;border-radius:999px;' +
      'background:#f0b84d;color:#1b1a14;font-size:10px;font-weight:800;display:inline-flex;align-items:center;justify-content:center;}' +
      '.vh-jbadge-v39.done{background:#6be596;color:#102218;}' +
      '#vh-jrn-panel-v39{position:fixed;left:14px;bottom:162px;z-index:26;width:278px;max-height:62vh;overflow-y:auto;' +
      'background:rgba(14,22,18,0.88);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);' +
      'border:1px solid rgba(255,255,255,0.18);border-radius:16px;padding:12px;color:#f4f7f2;' +
      'font-family:system-ui,-apple-system,sans-serif;font-size:12px;box-shadow:0 14px 36px rgba(0,0,0,0.42);display:none;}' +
      '#vh-jrn-panel-v39.open{display:block;}' +
      '.vh-j-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-weight:700;font-size:13px;}' +
      '.vh-j-reset{background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.15);color:#dce8e0;' +
      'border-radius:999px;padding:2px 8px;font-size:10px;font-weight:600;cursor:pointer;}' +
      '.vh-j-reset:hover{background:rgba(255,255,255,0.2);}' +
      '.vh-j-meta{display:flex;justify-content:space-between;gap:6px;background:rgba(255,255,255,0.06);' +
      'border-radius:10px;padding:6px 9px;font-size:11px;color:#dce8e0;margin-bottom:8px;}' +
      '.vh-j-tip{font-size:11px;line-height:1.38;color:#f6dfab;background:rgba(240,184,77,0.12);' +
      'border:1px solid rgba(240,184,77,0.24);border-radius:10px;padding:7px 9px;margin-bottom:9px;}' +
      '.vh-j-item{display:flex;align-items:center;gap:8px;width:100%;text-align:left;background:rgba(255,255,255,0.04);' +
      'border:1px solid rgba(255,255,255,0.09);color:#f4f7f2;border-radius:10px;padding:7px 8px;margin-bottom:5px;' +
      'font-size:11.5px;cursor:pointer;transition:background 0.16s,border-color 0.16s;}' +
      '.vh-j-item:hover{background:rgba(255,255,255,0.1);}' +
      '.vh-j-item.checked{background:rgba(107,229,150,0.12);border-color:rgba(107,229,150,0.34);color:rgba(232,248,238,0.78);text-decoration:line-through;}' +
      '.vh-j-box{width:16px;height:16px;flex:0 0 16px;border-radius:5px;border:1.5px solid rgba(255,255,255,0.36);' +
      'display:inline-flex;align-items:center;justify-content:center;}' +
      '.vh-j-item.checked .vh-j-box{background:#6be596;border-color:#6be596;color:#0f2016;}' +
      '.vh-j-tools{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:8px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.1);}' +
      '.vh-j-tbtn{background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.14);color:#eef5f0;' +
      'border-radius:10px;padding:6px 4px;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:10px;font-weight:600;cursor:pointer;}' +
      '.vh-j-tbtn:hover,.vh-j-tbtn.active{background:rgba(107,229,150,0.2);border-color:rgba(107,229,150,0.5);}' +
      '@media(max-width:600px){#vh-jrn-btn-v39{left:10px;bottom:204px;padding:6px 10px;font-size:11px;}' +
      '#vh-jrn-panel-v39{left:10px;bottom:240px;width:248px;}}';
    document.head.appendChild(s);
  }

  function init() {
    if (document.getElementById('vh-jrn-btn-v39')) return;
    injectStyles();

    var state = loadState();

    var btn = document.createElement('button');
    btn.id = 'vh-jrn-btn-v39';
    btn.setAttribute('aria-label', 'Open Daily Farm Journal');
    btn.title = 'Daily Journal & Tools (J)';
    btn.innerHTML =
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f0b84d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>' +
      '</svg>' +
      '<span>Journal</span>' +
      '<span class="vh-jbadge-v39" id="vh-jbadge-v39">5</span>';
    document.body.appendChild(btn);

    var panel = document.createElement('div');
    panel.id = 'vh-jrn-panel-v39';

    var tasksHtml = '';
    for (var i = 0; i < TASKS.length; i++) {
      var t = TASKS[i];
      tasksHtml +=
        '<button class="vh-j-item" data-task="' + t.id + '">' +
          '<span class="vh-j-box"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="display:none"><polyline points="20 6 9 17 4 12"/></svg></span>' +
          '<span>' + t.label + '</span>' +
        '</button>';
    }

    var toolsHtml = '';
    for (var j = 0; j < TOOL_ICONS.length; j++) {
      var ti = TOOL_ICONS[j];
      toolsHtml +=
        '<button class="vh-j-tbtn" data-jtool="' + ti.idx + '">' +
          '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + ti.svg + '</svg>' +
          '<span>' + ti.label + '</span>' +
        '</button>';
    }

    panel.innerHTML =
      '<div class="vh-j-head"><span>Daily Field Journal</span><button class="vh-j-reset" id="vh-jrn-reset-v39">New Day</button></div>' +
      '<div class="vh-j-meta"><span id="vh-j-day-v39">Day 1</span><span id="vh-j-gold-v39">120 G</span><span id="vh-j-wth-v39">Clear</span></div>' +
      '<div class="vh-j-tip" id="vh-j-tip-v39"></div>' +
      tasksHtml +
      '<div class="vh-j-tools">' + toolsHtml + '</div>';
    document.body.appendChild(panel);

    function renderTasks() {
      var remaining = 0;
      var btns = panel.querySelectorAll('.vh-j-item');
      for (var k = 0; k < btns.length; k++) {
        var id = btns[k].getAttribute('data-task');
        var done = !!state[id];
        btns[k].classList.toggle('checked', done);
        var svg = btns[k].querySelector('svg');
        if (svg) svg.style.display = done ? 'block' : 'none';
        if (!done) remaining++;
      }
      var badge = document.getElementById('vh-jbadge-v39');
      if (badge) {
        badge.textContent = remaining === 0 ? 'Done' : String(remaining);
        badge.classList.toggle('done', remaining === 0);
      }
    }

    function syncLiveMeta() {
      var dayEl = document.getElementById('day-time');
      var goldEl = document.getElementById('gold-val');
      var wthEl = document.getElementById('weather-pill');
      var jDay = document.getElementById('vh-j-day-v39');
      var jGold = document.getElementById('vh-j-gold-v39');
      var jWth = document.getElementById('vh-j-wth-v39');
      var jTip = document.getElementById('vh-j-tip-v39');
      if (dayEl && jDay) jDay.textContent = dayEl.textContent || 'Day 1';
      if (goldEl && jGold) jGold.textContent = goldEl.textContent || '120 G';
      var wStr = wthEl ? (wthEl.textContent || 'Clear') : 'Clear';
      if (jWth) jWth.textContent = wStr;
      if (jTip) jTip.textContent = weatherTip(wStr);

      // Highlight active tool mirror
      var activeSlot = document.querySelector('#hotbar .slot.active');
      var activeIdx = activeSlot ? activeSlot.getAttribute('data-tool') : '0';
      var tBtns = panel.querySelectorAll('.vh-j-tbtn');
      for (var m = 0; m < tBtns.length; m++) {
        tBtns[m].classList.toggle('active', tBtns[m].getAttribute('data-jtool') === activeIdx);
      }
    }

    panel.addEventListener('click', function (ev) {
      var taskBtn = ev.target.closest('.vh-j-item');
      if (taskBtn) {
        var id = taskBtn.getAttribute('data-task');
        state[id] = !state[id];
        saveState(state);
        renderTasks();
        if (navigator.vibrate) try { navigator.vibrate(10); } catch (_) {}
        return;
      }
      var toolBtn = ev.target.closest('.vh-j-tbtn');
      if (toolBtn) {
        var idx = toolBtn.getAttribute('data-jtool');
        var realSlot = document.querySelector('#hotbar .slot[data-tool="' + idx + '"]');
        if (realSlot) realSlot.click();
        syncLiveMeta();
        if (navigator.vibrate) try { navigator.vibrate(8); } catch (_) {}
      }
    });

    var resetBtn = document.getElementById('vh-jrn-reset-v39');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        state = {};
        saveState(state);
        renderTasks();
        if (navigator.vibrate) try { navigator.vibrate(14); } catch (_) {}
      });
    }

    function toggle() {
      syncLiveMeta();
      panel.classList.toggle('open');
    }
    btn.addEventListener('click', toggle);

    window.addEventListener('keydown', function (ev) {
      if (ev.target && /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) return;
      if ((ev.key || '').toLowerCase() === 'j') toggle();
    });

    renderTasks();
    syncLiveMeta();

    function syncHud() {
      requestAnimationFrame(syncHud);
      var hud = document.getElementById('hud');
      if (hud) {
        var cs = getComputedStyle(hud);
        var hidden = cs.opacity === '0' || cs.display === 'none';
        btn.style.opacity = hidden ? '0' : '1';
        btn.style.pointerEvents = hidden ? 'none' : 'auto';
        if (hidden) panel.classList.remove('open');
      }
    }
    requestAnimationFrame(syncHud);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(init, 520); });
  } else {
    setTimeout(init, 520);
  }
})();
