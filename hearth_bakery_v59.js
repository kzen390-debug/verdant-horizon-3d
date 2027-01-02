(function () {
  'use strict';

  var STORAGE_KEY = 'vh_bakery_v59';
  var RECIPES = [
    {
      id: 'sourdough',
      name: 'Country Sourdough',
      costLabel: '2 Flour',
      need: { flour: 2 },
      payout: 135,
      secs: 15,
      svg: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#f0c27b" stroke-width="1.8" stroke-linecap="round"><ellipse cx="12" cy="14" rx="8.5" ry="5.5" fill="#b87635" stroke="#f0c27b"/><path d="M8.5 11.5c1.5 1.2 2.8 1.5 4.2 1.2M12.5 10.2c1.2 1 2.2 1.3 3.2 1.1" stroke="#ffe4b5"/></svg>'
    },
    {
      id: 'focaccia',
      name: 'Herb Focaccia',
      costLabel: '1 Flour, 1 Herb',
      need: { flour: 1, herb: 1 },
      payout: 175,
      secs: 18,
      svg: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#c8d88a" stroke-width="1.7" stroke-linecap="round"><rect x="3.5" y="7.5" width="17" height="10" rx="3" fill="#c99345" stroke="#f3d199"/><circle cx="8" cy="11.5" r="0.9" fill="#6b8f42"/><circle cx="12.5" cy="13.5" r="0.9" fill="#6b8f42"/><circle cx="16" cy="11" r="0.9" fill="#6b8f42"/></svg>'
    },
    {
      id: 'brioche',
      name: 'Honey Brioche',
      costLabel: '1 Flour, 1 Honey',
      need: { flour: 1, honey: 1 },
      payout: 220,
      secs: 20,
      svg: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#ffd87d" stroke-width="1.7"><path d="M5 17a7 7 0 0 1 14 0v1H5v-1z" fill="#d48c2e" stroke="#ffe29c"/><circle cx="12" cy="8.5" r="3" fill="#e6a642" stroke="#ffe29c"/></svg>'
    },
    {
      id: 'tart',
      name: 'Apple Tart',
      costLabel: '1 Flour, 1 Apple',
      need: { flour: 1, apple: 1 },
      payout: 245,
      secs: 22,
      svg: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#f4a07a" stroke-width="1.7"><ellipse cx="12" cy="14" rx="8.5" ry="5" fill="#c77d38" stroke="#f2cc92"/><path d="M7.5 13c1.5-2 3.5-2 4.5 0 1-2 3-2 4.5 0" stroke="#e85f4b" stroke-width="2" stroke-linecap="round"/></svg>'
    }
  ];

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var s = JSON.parse(raw);
        if (s && s.inv && s.slots) return s;
      }
    } catch (e) {}
    return {
      inv: { flour: 6, herb: 3, honey: 2, apple: 2 },
      slots: {},
      baked: 0,
      earned: 0
    };
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function buzz() {
    try {
      if (navigator.vibrate) navigator.vibrate(18);
    } catch (e) {}
  }

  function addGoldToHud(amount) {
    var el = document.getElementById('gold-val');
    if (!el) return;
    var m = /(\d+)/.exec(el.textContent || '');
    var cur = m ? parseInt(m[1], 10) : 120;
    el.textContent = (cur + amount) + ' G';
  }

  function injectStyles() {
    if (document.getElementById('vh-bakery-style')) return;
    var st = document.createElement('style');
    st.id = 'vh-bakery-style';
    st.textContent = [
      '#vh-bakery-pill{position:fixed;left:14px;bottom:318px;z-index:44;display:inline-flex;align-items:center;gap:7px;padding:7px 11px;border-radius:999px;border:1px solid rgba(255,214,158,0.34);background:rgba(36,24,18,0.74);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:#fff2df;font:600 12px/1.1 system-ui,-apple-system,sans-serif;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,0.28);transition:opacity .2s,transform .15s}',
      '#vh-bakery-pill:hover{transform:translateY(-1px);border-color:rgba(255,214,158,0.62)}',
      '#vh-bakery-pill .b-badge{padding:2px 6px;border-radius:999px;font-size:10px;background:rgba(235,168,78,0.24);color:#ffd593}',
      '#vh-bakery-pill .b-badge.ready{background:rgba(110,208,118,0.32);color:#caffc9}',
      '#vh-bakery-drawer{position:fixed;left:14px;bottom:358px;z-index:45;width:min(320px,calc(100vw - 28px));max-height:58vh;overflow-y:auto;border-radius:16px;border:1px solid rgba(255,214,158,0.3);background:rgba(30,20,15,0.9);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:#fff3e4;padding:12px;box-shadow:0 16px 36px rgba(0,0,0,0.42);font:500 12px/1.35 system-ui,-apple-system,sans-serif;display:none}',
      '#vh-bakery-drawer.open{display:block}',
      '#vh-bakery-drawer .bk-hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}',
      '#vh-bakery-drawer .bk-title{font-weight:700;font-size:13px;letter-spacing:.2px;color:#ffdca2}',
      '#vh-bakery-drawer .bk-close{background:none;border:none;color:#ffdca2;font-size:18px;cursor:pointer;padding:0 4px}',
      '#vh-bakery-drawer .bk-inv{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:9px;font-size:11px;color:#ecd7be}',
      '#vh-bakery-drawer .bk-chip{padding:3px 7px;border-radius:999px;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.12)}',
      '#vh-bakery-drawer .bk-row{display:flex;flex-direction:column;gap:5px;padding:8px;border-radius:11px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,214,158,0.16);margin-bottom:7px}',
      '#vh-bakery-drawer .bk-top{display:flex;align-items:center;gap:8px}',
      '#vh-bakery-drawer .bk-meta{flex:1}',
      '#vh-bakery-drawer .bk-name{font-weight:700;font-size:12px}',
      '#vh-bakery-drawer .bk-sub{font-size:10.5px;color:#dfc7aa}',
      '#vh-bakery-drawer .bk-bar{height:5px;border-radius:999px;background:rgba(255,255,255,0.12);overflow:hidden}',
      '#vh-bakery-drawer .bk-fill{height:100%;width:0%;background:linear-gradient(90deg,#e59c45,#ffd17a);transition:width .2s linear}',
      '#vh-bakery-drawer .bk-fill.ready{background:linear-gradient(90deg,#5cc96e,#a6f2a6)}',
      '#vh-bakery-drawer .bk-btns{display:flex;gap:6px;margin-top:2px}',
      '#vh-bakery-drawer button.bk-act{flex:1;padding:5px 8px;border-radius:8px;border:1px solid rgba(255,214,158,0.3);background:rgba(218,142,62,0.28);color:#fff6e8;font:600 11px/1 system-ui,sans-serif;cursor:pointer}',
      '#vh-bakery-drawer button.bk-act:disabled{opacity:.42;cursor:not-allowed}',
      '#vh-bakery-drawer button.bk-act.ready{background:rgba(76,178,92,0.4);border-color:rgba(148,238,156,0.55)}',
      '#vh-bakery-drawer .bk-ft{display:flex;justify-content:space-between;font-size:10.5px;color:#d6be9f;padding-top:4px;border-top:1px solid rgba(255,255,255,0.09)}',
      '@media (max-width:720px){#vh-bakery-pill{bottom:398px}#vh-bakery-drawer{bottom:438px}}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function hasIngredients(inv, need) {
    for (var k in need) {
      if ((inv[k] || 0) < need[k]) return false;
    }
    return true;
  }

  function initUI() {
    if (document.getElementById('vh-bakery-pill')) return;
    injectStyles();

    var state = loadState();
    var pill = document.createElement('button');
    pill.id = 'vh-bakery-pill';
    pill.type = 'button';
    pill.title = 'Hearth Bakery & Loaf Orders (O)';
    pill.innerHTML =
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#ffd28a" stroke-width="1.9"><ellipse cx="12" cy="14" rx="8.5" ry="5.5" fill="rgba(208,136,58,0.45)"/><path d="M9 11.5l1.8 1.5M13 10.8l1.8 1.5" stroke="#ffe7bd" stroke-linecap="round"/></svg>' +
      '<span>Bakery (O)</span>' +
      '<span class="b-badge" id="vh-bakery-badge">Idle</span>';
    document.body.appendChild(pill);

    var drawer = document.createElement('div');
    drawer.id = 'vh-bakery-drawer';
    drawer.innerHTML =
      '<div class="bk-hd"><span class="bk-title">Hearth Bakery &amp; Loaf Orders</span><button class="bk-close" type="button" aria-label="Close">&times;</button></div>' +
      '<div class="bk-inv" id="vh-bakery-inv"></div>' +
      '<div id="vh-bakery-list"></div>' +
      '<div class="bk-ft" id="vh-bakery-stats"></div>';
    document.body.appendChild(drawer);

    var closeBtn = drawer.querySelector('.bk-close');
    var invEl = drawer.querySelector('#vh-bakery-inv');
    var listEl = drawer.querySelector('#vh-bakery-list');
    var statsEl = drawer.querySelector('#vh-bakery-stats');
    var badgeEl = pill.querySelector('#vh-bakery-badge');

    function render() {
      var now = Date.now();
      var baking = 0;
      var ready = 0;

      invEl.innerHTML =
        '<span class="bk-chip">Flour: <b>' + (state.inv.flour || 0) + '</b></span>' +
        '<span class="bk-chip">Herb: <b>' + (state.inv.herb || 0) + '</b></span>' +
        '<span class="bk-chip">Honey: <b>' + (state.inv.honey || 0) + '</b></span>' +
        '<span class="bk-chip">Apple: <b>' + (state.inv.apple || 0) + '</b></span>';

      var html = '';
      for (var i = 0; i < RECIPES.length; i++) {
        var r = RECIPES[i];
        var slot = state.slots[r.id];
        var pct = 0;
        var isReady = false;
        var statusTxt = r.costLabel + ' • ' + r.secs + 's • ' + r.payout + ' G';

        if (slot) {
          var elapsed = (now - slot.startedAt) / 1000;
          pct = Math.max(0, Math.min(100, (elapsed / r.secs) * 100));
          if (elapsed >= r.secs) {
            isReady = true;
            ready++;
            statusTxt = 'Fresh from hearth • Ready!';
          } else {
            baking++;
            statusTxt = 'Baking • ' + Math.ceil(r.secs - elapsed) + 's left';
          }
        }

        var canBake = !slot && hasIngredients(state.inv, r.need);
        html +=
          '<div class="bk-row">' +
          '<div class="bk-top">' + r.svg +
          '<div class="bk-meta"><div class="bk-name">' + r.name + '</div><div class="bk-sub">' + statusTxt + '</div></div></div>' +
          (slot ? '<div class="bk-bar"><div class="bk-fill' + (isReady ? ' ready' : '') + '" style="width:' + pct.toFixed(1) + '%"></div></div>' : '') +
          '<div class="bk-btns">' +
          (isReady
            ? '<button class="bk-act ready" data-act="collect" data-id="' + r.id + '">Collect (+' + r.payout + ' G)</button>'
            : '<button class="bk-act" data-act="bake" data-id="' + r.id + '"' + (canBake ? '' : ' disabled') + '>' + (slot ? 'Baking...' : 'Bake') + '</button>') +
          '<button class="bk-act" data-act="restock" data-id="' + r.id + '">+1 Mix</button>' +
          '</div></div>';
      }

      listEl.innerHTML = html;
      statsEl.innerHTML = '<span>Baked: <b>' + state.baked + '</b></span><span>Earned: <b>' + state.earned + ' G</b></span>';

      if (ready > 0) {
        badgeEl.textContent = ready + ' Ready';
        badgeEl.className = 'b-badge ready';
      } else if (baking > 0) {
        badgeEl.textContent = baking + ' Baking';
        badgeEl.className = 'b-badge';
      } else {
        badgeEl.textContent = 'Idle';
        badgeEl.className = 'b-badge';
      }
    }

    function toggleDrawer(force) {
      var open = typeof force === 'boolean' ? force : !drawer.classList.contains('open');
      drawer.classList.toggle('open', open);
      if (open) render();
      buzz();
    }

    pill.addEventListener('click', function () { toggleDrawer(); });
    closeBtn.addEventListener('click', function () { toggleDrawer(false); });

    drawer.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-act]');
      if (!btn) return;
      var act = btn.getAttribute('data-act');
      var id = btn.getAttribute('data-id');
      var r = RECIPES.find(function (x) { return x.id === id; });
      if (!r) return;

      if (act === 'bake' && !state.slots[r.id] && hasIngredients(state.inv, r.need)) {
        for (var k in r.need) state.inv[k] = (state.inv[k] || 0) - r.need[k];
        state.slots[r.id] = { startedAt: Date.now() };
        saveState(state);
        buzz();
        render();
      } else if (act === 'collect' && state.slots[r.id]) {
        delete state.slots[r.id];
        state.baked += 1;
        state.earned += r.payout;
        addGoldToHud(r.payout);
        saveState(state);
        buzz();
        render();
      } else if (act === 'restock') {
        for (var rk in r.need) state.inv[rk] = (state.inv[rk] || 0) + 1;
        saveState(state);
        buzz();
        render();
      }
    });

    document.addEventListener('keydown', function (e) {
      var tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'o' || e.key === 'O') {
        toggleDrawer();
      } else if (e.key === 'Escape' && drawer.classList.contains('open')) {
        toggleDrawer(false);
      }
    });

    // Keep visibility synced with Scenic HUD (U) toggle
    setInterval(function () {
      var hud = document.getElementById('hud');
      var hidden = hud && (hud.style.display === 'none' || hud.style.opacity === '0' || hud.classList.contains('scenic-hidden'));
      pill.style.opacity = hidden ? '0' : '1';
      pill.style.pointerEvents = hidden ? 'none' : 'auto';
      if (hidden) drawer.classList.remove('open');
      render();
    }, 500);

    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initUI);
  } else {
    initUI();
  }
})();
