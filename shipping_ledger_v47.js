(function () {
  'use strict';
  if (typeof document === 'undefined' || !document.body) return;

  var STORAGE_KEY = 'vh_ledger_v47';
  var CATALOG = [
    { id: 'turnip', name: 'Turnip', price: 35, tag: 'Spring Crop', color: '#e6c2df',
      svg: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 7c-4 0-6 3-6 6 0 4 6 8 6 8s6-4 6-8c0-3-2-6-6-6z" fill="#e8d4f0" stroke="#7c568f"/><path d="M12 7c0-2 2-4 4-4M12 7c0-2-2-4-4-4" stroke="#4f8a4b"/></svg>' },
    { id: 'carrot', name: 'Carrot', price: 55, tag: 'Root Crop', color: '#f5b067',
      svg: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M16 8l-9 12 1-11 8-1z" fill="#f3a252" stroke="#a65a1b"/><path d="M15 7l3-4M14 7l0-4M16 8l4 0" stroke="#4f8a4b"/></svg>' },
    { id: 'berry', name: 'Strawberry', price: 90, tag: 'Sweet Berry', color: '#f28c92',
      svg: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 7c-4.5 0-6.5 3-5.5 7 1 4 5.5 7 5.5 7s4.5-3 5.5-7c1-4-1-7-5.5-7z" fill="#e86e75" stroke="#8f2d34"/><path d="M9 6l3 2 3-2M12 4v3" stroke="#4f8a4b"/></svg>' },
    { id: 'herb', name: 'Herb Bundle', price: 65, tag: 'Herb Shed', color: '#9ed19c',
      svg: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20V6M12 14c-3 0-5-2-5-5 3 0 5 2 5 5zM12 11c3 0 5-2 5-5-3 0-5 2-5 5z" stroke="#3f7d41" fill="#a8d9a5"/></svg>' },
    { id: 'honey', name: 'Wildflower Honey', price: 120, tag: 'Apiary', color: '#f5cb6e',
      svg: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="6" y="8" width="12" height="12" rx="3" fill="#f3be4c" stroke="#996515"/><path d="M8 8V6a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" fill="#d9a441" stroke="#7a5111"/></svg>' }
  ];

  function loadState() {
    var fallback = { crate: { turnip: 1, honey: 0, herb: 0, carrot: 0, berry: 0 }, lifetime: 0, shipments: [] };
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return {
        crate: Object.assign({}, fallback.crate, parsed.crate || {}),
        lifetime: Number(parsed.lifetime) || 0,
        shipments: Array.isArray(parsed.shipments) ? parsed.shipments.slice(0, 6) : []
      };
    } catch (e) {
      return fallback;
    }
  }

  function saveState(st) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(st)); } catch (e) {}
  }

  function buzz(ms) {
    try { if (navigator.vibrate) navigator.vibrate(ms || 14); } catch (e) {}
  }

  function crateTotal(st) {
    var sum = 0;
    var qty = 0;
    for (var i = 0; i < CATALOG.length; i++) {
      var c = CATALOG[i];
      var n = st.crate[c.id] || 0;
      sum += n * c.price;
      qty += n;
    }
    return { gold: sum, qty: qty };
  }

  function currentDayLabel() {
    var el = document.getElementById('day-time');
    var m = el ? /Day\s+\d+/.exec(el.textContent || '') : null;
    return m ? m[0] : 'Day 1';
  }

  function injectStyles() {
    if (document.getElementById('vh-ledger-style')) return;
    var style = document.createElement('style');
    style.id = 'vh-ledger-style';
    style.textContent = [
      '#vh-ledger-pill{position:fixed;left:14px;bottom:198px;z-index:1004;display:flex;align-items:center;gap:7px;padding:7px 12px;border-radius:999px;border:1px solid rgba(255,244,214,0.28);background:rgba(28,36,28,0.68);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:#f8f1dd;font:600 12px/1.1 system-ui,-apple-system,sans-serif;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,0.28);transition:opacity .2s,transform .15s}',
      '#vh-ledger-pill:active{transform:scale(0.96)}',
      '#vh-ledger-pill .vh-l-badge{padding:2px 6px;border-radius:999px;background:rgba(242,193,78,0.24);color:#ffd97d;font-size:11px;font-weight:700}',
      '#vh-ledger-drawer{position:fixed;left:14px;bottom:238px;z-index:1005;width:308px;max-width:calc(100vw - 28px);max-height:66vh;overflow-y:auto;padding:14px;border-radius:16px;border:1px solid rgba(255,244,214,0.26);background:rgba(24,31,24,0.88);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:#f6efe0;font:500 12.5px/1.35 system-ui,-apple-system,sans-serif;box-shadow:0 16px 36px rgba(0,0,0,0.42);display:none}',
      '#vh-ledger-drawer.open{display:block}',
      '.vh-l-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}',
      '.vh-l-title{font-weight:700;font-size:14px;letter-spacing:0.2px}',
      '.vh-l-close{border:none;background:rgba(255,255,255,0.1);color:#f6efe0;width:28px;height:28px;border-radius:8px;font-size:16px;cursor:pointer}',
      '.vh-l-stats{display:flex;justify-content:space-between;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,0.06);margin-bottom:10px;font-size:11.5px}',
      '.vh-l-row{display:flex;align-items:center;gap:8px;padding:7px 6px;border-bottom:1px solid rgba(255,255,255,0.07)}',
      '.vh-l-row:last-of-type{border-bottom:none}',
      '.vh-l-ic{width:28px;height:28px;border-radius:8px;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,0.08);flex-shrink:0}',
      '.vh-l-meta{flex:1;min-width:0}',
      '.vh-l-name{font-weight:600;color:#fbf5e6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.vh-l-sub{font-size:10.5px;color:rgba(246,239,224,0.68)}',
      '.vh-l-ctrl{display:flex;align-items:center;gap:4px}',
      '.vh-l-btn{min-width:28px;height:28px;border-radius:8px;border:1px solid rgba(255,244,214,0.2);background:rgba(255,255,255,0.09);color:#f8f1dd;font-weight:700;cursor:pointer}',
      '.vh-l-qty{min-width:18px;text-align:center;font-weight:700;font-variant-numeric:tabular-nums}',
      '.vh-l-ship{width:100%;margin-top:10px;padding:10px;border-radius:10px;border:none;background:linear-gradient(135deg,#e2b14c,#c98c2e);color:#1f1609;font-weight:800;font-size:12.5px;cursor:pointer}',
      '.vh-l-ship:disabled{opacity:0.45;cursor:not-allowed}',
      '.vh-l-hist{margin-top:10px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.1);font-size:11px;color:rgba(246,239,224,0.78)}',
      '.vh-l-hrow{display:flex;justify-content:space-between;padding:2px 0}',
      '.vh-l-tools{display:flex;gap:6px;margin-top:10px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.1)}',
      '.vh-l-tbtn{flex:1;padding:6px 4px;border-radius:8px;border:1px solid rgba(255,244,214,0.2);background:rgba(255,255,255,0.07);color:#f8f1dd;font-size:11px;font-weight:600;cursor:pointer}',
      '@media(max-width:600px){#vh-ledger-pill{bottom:276px}#vh-ledger-drawer{bottom:314px;width:calc(100vw - 28px)}}'
    ].join('');
    document.head.appendChild(style);
  }

  function init() {
    if (document.getElementById('vh-ledger-pill')) return;
    injectStyles();
    var state = loadState();

    var pill = document.createElement('button');
    pill.id = 'vh-ledger-pill';
    pill.type = 'button';
    pill.title = 'Shipping Ledger (B)';
    pill.innerHTML =
      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#ffd97d" stroke-width="2"><rect x="3" y="7" width="18" height="12" rx="2"/><path d="M3 11h18M8 7V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/></svg>' +
      '<span>Ledger</span>' +
      '<span class="vh-l-badge" id="vh-l-badge">+0 G</span>';

    var drawer = document.createElement('div');
    drawer.id = 'vh-ledger-drawer';

    function render() {
      var totals = crateTotal(state);
      var badge = document.getElementById('vh-l-badge');
      if (badge) badge.textContent = '+' + totals.gold + ' G';

      var rows = CATALOG.map(function (c) {
        var n = state.crate[c.id] || 0;
        return '<div class="vh-l-row">' +
          '<div class="vh-l-ic">' + c.svg + '</div>' +
          '<div class="vh-l-meta"><div class="vh-l-name">' + c.name + '</div>' +
          '<div class="vh-l-sub">' + c.tag + ' &bull; ' + c.price + ' G ea</div></div>' +
          '<div class="vh-l-ctrl">' +
          '<button type="button" class="vh-l-btn" data-act="sub" data-id="' + c.id + '">&minus;</button>' +
          '<span class="vh-l-qty">' + n + '</span>' +
          '<button type="button" class="vh-l-btn" data-act="add" data-id="' + c.id + '">+</button>' +
          '</div></div>';
      }).join('');

      var hist = state.shipments.length
        ? state.shipments.map(function (h) {
            return '<div class="vh-l-hrow"><span>' + h.day + ' &bull; ' + h.qty + ' items</span><strong>+' + h.gold + ' G</strong></div>';
          }).join('')
        : '<div class="vh-l-sub">No shipments logged yet.</div>';

      drawer.innerHTML =
        '<div class="vh-l-head">' +
          '<div class="vh-l-title">Shipping Bin &amp; Ledger (B)</div>' +
          '<button type="button" class="vh-l-close" id="vh-l-close" aria-label="Close">&times;</button>' +
        '</div>' +
        '<div class="vh-l-stats">' +
          '<span>Pending: <strong>' + totals.qty + ' (' + totals.gold + ' G)</strong></span>' +
          '<span>Lifetime: <strong>' + state.lifetime + ' G</strong></span>' +
        '</div>' +
        rows +
        '<button type="button" class="vh-l-ship" id="vh-l-ship"' + (totals.qty === 0 ? ' disabled' : '') + '>Ship Crate (+' + totals.gold + ' G)</button>' +
        '<div class="vh-l-hist">' + hist + '</div>' +
        '<div class="vh-l-tools">' +
          '<button type="button" class="vh-l-tbtn" data-tool="0">Hoe</button>' +
          '<button type="button" class="vh-l-tbtn" data-tool="1">Plant</button>' +
          '<button type="button" class="vh-l-tbtn" data-tool="2">Water</button>' +
          '<button type="button" class="vh-l-tbtn" data-tool="3">Harvest</button>' +
        '</div>';

      var closeBtn = drawer.querySelector('#vh-l-close');
      if (closeBtn) closeBtn.onclick = function () { drawer.classList.remove('open'); };

      var shipBtn = drawer.querySelector('#vh-l-ship');
      if (shipBtn) shipBtn.onclick = function () {
        var t = crateTotal(state);
        if (t.qty <= 0) return;
        state.lifetime += t.gold;
        state.shipments.unshift({ day: currentDayLabel(), qty: t.qty, gold: t.gold });
        state.shipments = state.shipments.slice(0, 6);
        for (var i = 0; i < CATALOG.length; i++) state.crate[CATALOG[i].id] = 0;
        saveState(state);
        buzz(24);
        render();
      };

      var btns = drawer.querySelectorAll('[data-act]');
      for (var i = 0; i < btns.length; i++) {
        btns[i].onclick = function (e) {
          var id = e.currentTarget.getAttribute('data-id');
          var act = e.currentTarget.getAttribute('data-act');
          var cur = state.crate[id] || 0;
          state.crate[id] = act === 'add' ? Math.min(99, cur + 1) : Math.max(0, cur - 1);
          saveState(state);
          buzz(10);
          render();
        };
      }

      var tbtns = drawer.querySelectorAll('[data-tool]');
      for (var j = 0; j < tbtns.length; j++) {
        tbtns[j].onclick = function (e) {
          var idx = e.currentTarget.getAttribute('data-tool');
          var target = document.querySelector('#hotbar .slot[data-tool="' + idx + '"]');
          if (target) target.click();
          buzz(10);
        };
      }
    }

    pill.onclick = function () {
      drawer.classList.toggle('open');
      buzz(12);
      render();
    };

    document.body.appendChild(pill);
    document.body.appendChild(drawer);
    render();

    window.addEventListener('keydown', function (e) {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.key === 'b' || e.key === 'B') {
        drawer.classList.toggle('open');
        render();
      }
    });

    // Keep Scenic HUD (U) visibility in sync with #hud
    setInterval(function () {
      var hud = document.getElementById('hud');
      if (!hud) return;
      var hidden = hud.style.display === 'none' || hud.style.opacity === '0' || getComputedStyle(hud).visibility === 'hidden';
      pill.style.opacity = hidden ? '0' : '1';
      pill.style.pointerEvents = hidden ? 'none' : 'auto';
      if (hidden) drawer.classList.remove('open');
    }, 350);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
