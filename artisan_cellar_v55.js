(function () {
  'use strict';
  if (typeof document === 'undefined' || !document.body) return;

  var STORAGE_KEY = 'vh_cellar_v55';
  var RECIPES = [
    { id: 'cider', name: 'Orchard Cider', ing: 'Apples', need: 2, sell: 140, secs: 18,
      svg: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke-width="1.8"><path d="M9 3h6v4l3 4v8a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-8l3-4V3z" fill="#e6a13a" stroke="#7c4a12"/><path d="M9 6h6" stroke="#fff3d1"/></svg>' },
    { id: 'mead', name: 'Spiced Honey Mead', ing: 'Honey', need: 1, sell: 210, secs: 22,
      svg: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke-width="1.8"><rect x="7" y="7" width="10" height="13" rx="3" fill="#f3be4c" stroke="#8a5a14"/><path d="M9 7V4h6v3" stroke="#5e3a0c"/><circle cx="12" cy="14" r="2.2" fill="#ffe699"/></svg>' },
    { id: 'tea', name: 'Herbal Tea Tin', ing: 'Herbs', need: 2, sell: 125, secs: 14,
      svg: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke-width="1.8"><rect x="6" y="8" width="12" height="11" rx="2" fill="#89b884" stroke="#355e34"/><path d="M8 8V6h8v2M12 11c2 0 3 1.5 3 3-2 0-3-1.5-3-3z" stroke="#264226" fill="#c7eac3"/></svg>' },
    { id: 'jam', name: 'Wildflower Jam', ing: 'Berries', need: 2, sell: 165, secs: 16,
      svg: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke-width="1.8"><rect x="6" y="8" width="12" height="12" rx="3" fill="#e26e7c" stroke="#7d2532"/><path d="M5 8h14l-1-3H6L5 8z" fill="#f0d9b5" stroke="#8c6c3f"/></svg>' }
  ];

  function loadState() {
    var fallback = {
      stock: { cider: 3, mead: 1, tea: 2, jam: 2 },
      batches: {}, // id -> readyAt timestamp
      crafted: 0,
      earned: 0
    };
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      var p = JSON.parse(raw);
      return {
        stock: Object.assign({}, fallback.stock, p.stock || {}),
        batches: p.batches || {},
        crafted: Number(p.crafted) || 0,
        earned: Number(p.earned) || 0
      };
    } catch (e) {
      return fallback;
    }
  }

  function saveState(st) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(st)); } catch (e) {}
  }

  function buzz(ms) {
    try { if (navigator.vibrate) navigator.vibrate(ms || 12); } catch (e) {}
  }

  function injectStyles() {
    if (document.getElementById('vh-cellar-style')) return;
    var style = document.createElement('style');
    style.id = 'vh-cellar-style';
    style.textContent = [
      '#vh-cellar-pill{position:fixed;left:14px;bottom:278px;z-index:1004;display:flex;align-items:center;gap:7px;padding:7px 12px;border-radius:999px;border:1px solid rgba(240,192,118,0.36);background:rgba(40,28,18,0.74);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:#fbf0de;font:600 12px/1.1 system-ui,-apple-system,sans-serif;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,0.3);transition:opacity .2s,transform .15s}',
      '#vh-cellar-pill:active{transform:scale(0.96)}',
      '#vh-cellar-pill .vh-c-badge{padding:2px 6px;border-radius:999px;background:rgba(242,179,76,0.25);color:#ffd98a;font-size:11px;font-weight:700}',
      '#vh-cellar-drawer{position:fixed;left:14px;bottom:318px;z-index:1005;width:316px;max-width:calc(100vw - 28px);max-height:66vh;overflow-y:auto;padding:14px;border-radius:16px;border:1px solid rgba(240,192,118,0.28);background:rgba(34,24,16,0.9);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:#fbf0de;font:500 12.5px/1.35 system-ui,-apple-system,sans-serif;box-shadow:0 16px 36px rgba(0,0,0,0.44);display:none}',
      '#vh-cellar-drawer.open{display:block}',
      '.vh-c-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}',
      '.vh-c-title{font-weight:700;font-size:14px;letter-spacing:0.2px}',
      '.vh-c-close{border:none;background:rgba(255,255,255,0.1);color:#fbf0de;width:28px;height:28px;border-radius:8px;font-size:16px;cursor:pointer}',
      '.vh-c-stats{display:flex;justify-content:space-between;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,0.06);margin-bottom:10px;font-size:11.5px}',
      '.vh-c-row{display:flex;align-items:center;gap:8px;padding:8px 4px;border-bottom:1px solid rgba(255,255,255,0.08)}',
      '.vh-c-row:last-of-type{border-bottom:none}',
      '.vh-c-ic{width:28px;height:28px;border-radius:8px;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,0.08);flex-shrink:0}',
      '.vh-c-meta{flex:1;min-width:0}',
      '.vh-c-name{font-weight:600;color:#fff6e8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.vh-c-sub{font-size:10.5px;color:rgba(251,240,222,0.7)}',
      '.vh-c-bar{height:4px;border-radius:2px;background:rgba(255,255,255,0.14);overflow:hidden;margin-top:4px}',
      '.vh-c-fill{height:100%;background:linear-gradient(90deg,#e6a13a,#ffd98a)}',
      '.vh-c-actions{display:flex;flex-direction:column;gap:4px;align-items:flex-end}',
      '.vh-c-btn{padding:4px 8px;border-radius:7px;border:1px solid rgba(240,192,118,0.28);background:rgba(255,255,255,0.08);color:#fbf0de;font-size:11px;font-weight:600;cursor:pointer;white-space:nowrap}',
      '.vh-c-btn.claim{background:linear-gradient(135deg,#e6a13a,#c47d1e);color:#1f1306;border:none;font-weight:700}',
      '.vh-c-foot{margin-top:10px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.1);font-size:11px;color:rgba(251,240,222,0.72);display:flex;justify-content:space-between;align-items:center}',
      '@media(max-width:600px){#vh-cellar-pill{bottom:358px}#vh-cellar-drawer{bottom:398px;width:calc(100vw - 28px)}}'
    ].join('');
    document.head.appendChild(style);
  }

  function init() {
    if (document.getElementById('vh-cellar-pill')) return;
    injectStyles();
    var state = loadState();

    var pill = document.createElement('button');
    pill.id = 'vh-cellar-pill';
    pill.type = 'button';
    pill.title = 'Artisan Cider Cellar (C)';
    pill.innerHTML =
      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#ffd98a" stroke-width="2"><path d="M9 3h6v4l3 4v8a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-8l3-4V3z"/></svg>' +
      '<span>Cellar</span>' +
      '<span class="vh-c-badge" id="vh-c-badge">Idle</span>';

    var drawer = document.createElement('div');
    drawer.id = 'vh-cellar-drawer';

    function render() {
      var now = Date.now();
      var readyN = 0, activeN = 0;
      for (var i = 0; i < RECIPES.length; i++) {
        var b = state.batches[RECIPES[i].id];
        if (b) {
          activeN++;
          if (now >= b) readyN++;
        }
      }
      var badge = document.getElementById('vh-c-badge');
      if (badge) badge.textContent = readyN > 0 ? (readyN + ' Ready') : (activeN > 0 ? (activeN + ' Brewing') : 'Idle');

      var rows = RECIPES.map(function (r) {
        var have = state.stock[r.id] || 0;
        var readyAt = state.batches[r.id] || 0;
        var brewing = readyAt > 0;
        var isReady = brewing && now >= readyAt;
        var pct = brewing ? Math.min(100, Math.max(4, Math.round(((r.secs * 1000 - (readyAt - now)) / (r.secs * 1000)) * 100))) : 0;
        var secsLeft = brewing ? Math.max(0, Math.ceil((readyAt - now) / 1000)) : 0;

        var status = isReady
          ? 'Ready to claim!'
          : (brewing ? ('Aging… ' + secsLeft + 's left') : (r.need + ' ' + r.ing + ' &bull; ' + have + ' in stock'));

        var mainBtn = isReady
          ? '<button type="button" class="vh-c-btn claim" data-act="claim" data-id="' + r.id + '">Claim (+' + r.sell + 'G)</button>'
          : (brewing
              ? '<button type="button" class="vh-c-btn" disabled style="opacity:0.55">Brewing</button>'
              : '<button type="button" class="vh-c-btn" data-act="brew" data-id="' + r.id + '"' + (have < r.need ? ' disabled style="opacity:0.45"' : '') + '>Brew (' + r.secs + 's)</button>');

        return '<div class="vh-c-row">' +
          '<div class="vh-c-ic">' + r.svg + '</div>' +
          '<div class="vh-c-meta">' +
            '<div class="vh-c-name">' + r.name + '</div>' +
            '<div class="vh-c-sub">' + status + '</div>' +
            (brewing ? '<div class="vh-c-bar"><div class="vh-c-fill" style="width:' + pct + '%"></div></div>' : '') +
          '</div>' +
          '<div class="vh-c-actions">' +
            mainBtn +
            '<button type="button" class="vh-c-btn" data-act="restock" data-id="' + r.id + '">+1 ' + r.ing + '</button>' +
          '</div>' +
        '</div>';
      }).join('');

      drawer.innerHTML =
        '<div class="vh-c-head">' +
          '<div class="vh-c-title">Cider Cellar &amp; Artisan Goods (C)</div>' +
          '<button type="button" class="vh-c-close" id="vh-c-close" aria-label="Close">&times;</button>' +
        '</div>' +
        '<div class="vh-c-stats">' +
          '<span>Batches: <strong>' + state.crafted + '</strong></span>' +
          '<span>Earned: <strong>' + state.earned + ' G</strong></span>' +
        '</div>' +
        rows +
        '<div class="vh-c-foot">' +
          '<span>Press <strong>C</strong> to toggle</span>' +
          '<span>Auto-saves locally</span>' +
        '</div>';

      var closeBtn = drawer.querySelector('#vh-c-close');
      if (closeBtn) closeBtn.onclick = function () { drawer.classList.remove('open'); };

      var btns = drawer.querySelectorAll('[data-act]');
      for (var j = 0; j < btns.length; j++) {
        btns[j].onclick = function (e) {
          var id = e.currentTarget.getAttribute('data-id');
          var act = e.currentTarget.getAttribute('data-act');
          var rec = RECIPES.find(function (x) { return x.id === id; });
          if (!rec) return;
          if (act === 'restock') {
            state.stock[id] = Math.min(99, (state.stock[id] || 0) + 1);
            buzz(10);
          } else if (act === 'brew' && (state.stock[id] || 0) >= rec.need && !state.batches[id]) {
            state.stock[id] -= rec.need;
            state.batches[id] = Date.now() + rec.secs * 1000;
            buzz(16);
          } else if (act === 'claim' && state.batches[id] && Date.now() >= state.batches[id]) {
            delete state.batches[id];
            state.crafted += 1;
            state.earned += rec.sell;
            buzz(24);
          }
          saveState(state);
          render();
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
      if (e.key === 'c' || e.key === 'C') {
        drawer.classList.toggle('open');
        render();
      }
    });

    // Update brewing timers & Scenic HUD sync
    setInterval(function () {
      var hud = document.getElementById('hud');
      if (hud) {
        var hidden = hud.style.display === 'none' || hud.style.opacity === '0' || getComputedStyle(hud).visibility === 'hidden';
        pill.style.opacity = hidden ? '0' : '1';
        pill.style.pointerEvents = hidden ? 'none' : 'auto';
        if (hidden) drawer.classList.remove('open');
      }
      if (drawer.classList.contains('open') || Object.keys(state.batches).length > 0) render();
    }, 1000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
