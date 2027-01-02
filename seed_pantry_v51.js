(function () {
  'use strict';
  if (typeof document === 'undefined' || !document.body) return;

  var STORAGE_KEY = 'vh_pantry_v51';
  var CROPS = [
    { id: 'turnip', name: 'Turnip', days: 3, seedCost: 20, sell: 35, tag: 'Spring Root',
      svg: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke-width="1.8"><path d="M12 7c-4 0-6 3-6 6 0 4 6 8 6 8s6-4 6-8c0-3-2-6-6-6z" fill="#e8d4f0" stroke="#7c568f"/><path d="M12 7c0-2 2-4 4-4M12 7c0-2-2-4-4-4" stroke="#4f8a4b"/></svg>' },
    { id: 'carrot', name: 'Carrot', days: 4, seedCost: 30, sell: 55, tag: 'Crisp Root',
      svg: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke-width="1.8"><path d="M16 8l-9 12 1-11 8-1z" fill="#f3a252" stroke="#a65a1b"/><path d="M15 7l3-4M14 7V3M16 8h4" stroke="#4f8a4b"/></svg>' },
    { id: 'strawberry', name: 'Strawberry', days: 6, seedCost: 50, sell: 90, tag: 'Sweet Berry',
      svg: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke-width="1.8"><path d="M12 7c-4.5 0-6.5 3-5.5 7 1 4 5.5 7 5.5 7s4.5-3 5.5-7c1-4-1-7-5.5-7z" fill="#e86e75" stroke="#8f2d34"/><path d="M9 6l3 2 3-2M12 4v3" stroke="#4f8a4b"/></svg>' },
    { id: 'herb', name: 'Herb Sprig', days: 3, seedCost: 35, sell: 65, tag: 'Medicinal',
      svg: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke-width="1.8"><path d="M12 20V6M12 14c-3 0-5-2-5-5 3 0 5 2 5 5zM12 11c3 0 5-2 5-5-3 0-5 2-5 5z" stroke="#3f7d41" fill="#a8d9a5"/></svg>' },
    { id: 'wildflower', name: 'Wildflower', days: 2, seedCost: 18, sell: 40, tag: 'Pollinator',
      svg: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke-width="1.8"><circle cx="12" cy="10" r="2.5" fill="#ffd966" stroke="#b37b17"/><circle cx="12" cy="5.5" r="2" fill="#f7b2d9" stroke="#9e4d7b"/><circle cx="16.2" cy="9" r="2" fill="#f7b2d9" stroke="#9e4d7b"/><circle cx="7.8" cy="9" r="2" fill="#f7b2d9" stroke="#9e4d7b"/><path d="M12 13v7" stroke="#4f8a4b"/></svg>' }
  ];

  function loadState() {
    var fallback = {
      seeds: { turnip: 4, carrot: 2, strawberry: 1, herb: 2, wildflower: 3 },
      stage: { turnip: 2, carrot: 1, strawberry: 0, herb: 3, wildflower: 1 },
      harvested: 0,
      earned: 0
    };
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      var p = JSON.parse(raw);
      return {
        seeds: Object.assign({}, fallback.seeds, p.seeds || {}),
        stage: Object.assign({}, fallback.stage, p.stage || {}),
        harvested: Number(p.harvested) || 0,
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

  function stageLabel(s) {
    if (s <= 0) return 'Empty';
    if (s === 1) return 'Seeded';
    if (s === 2) return 'Sprouting';
    return 'Ready!';
  }

  function injectStyles() {
    if (document.getElementById('vh-pantry-style')) return;
    var style = document.createElement('style');
    style.id = 'vh-pantry-style';
    style.textContent = [
      '#vh-pantry-pill{position:fixed;left:14px;bottom:238px;z-index:1004;display:flex;align-items:center;gap:7px;padding:7px 12px;border-radius:999px;border:1px solid rgba(182,232,175,0.34);background:rgba(24,38,26,0.72);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:#eef7ea;font:600 12px/1.1 system-ui,-apple-system,sans-serif;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,0.28);transition:opacity .2s,transform .15s}',
      '#vh-pantry-pill:active{transform:scale(0.96)}',
      '#vh-pantry-pill .vh-p-badge{padding:2px 6px;border-radius:999px;background:rgba(132,209,125,0.24);color:#c7f5be;font-size:11px;font-weight:700}',
      '#vh-pantry-drawer{position:fixed;left:14px;bottom:278px;z-index:1005;width:316px;max-width:calc(100vw - 28px);max-height:66vh;overflow-y:auto;padding:14px;border-radius:16px;border:1px solid rgba(182,232,175,0.28);background:rgba(21,33,23,0.9);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:#eef7ea;font:500 12.5px/1.35 system-ui,-apple-system,sans-serif;box-shadow:0 16px 36px rgba(0,0,0,0.44);display:none}',
      '#vh-pantry-drawer.open{display:block}',
      '.vh-p-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}',
      '.vh-p-title{font-weight:700;font-size:14px;letter-spacing:0.2px}',
      '.vh-p-close{border:none;background:rgba(255,255,255,0.1);color:#eef7ea;width:28px;height:28px;border-radius:8px;font-size:16px;cursor:pointer}',
      '.vh-p-stats{display:flex;justify-content:space-between;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,0.06);margin-bottom:10px;font-size:11.5px}',
      '.vh-p-row{display:flex;align-items:center;gap:8px;padding:8px 4px;border-bottom:1px solid rgba(255,255,255,0.08)}',
      '.vh-p-row:last-of-type{border-bottom:none}',
      '.vh-p-ic{width:28px;height:28px;border-radius:8px;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,0.08);flex-shrink:0}',
      '.vh-p-meta{flex:1;min-width:0}',
      '.vh-p-name{font-weight:600;color:#f5fbf3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.vh-p-sub{font-size:10.5px;color:rgba(238,247,234,0.68)}',
      '.vh-p-pips{display:flex;gap:3px;margin-top:3px}',
      '.vh-p-pip{width:14px;height:4px;border-radius:2px;background:rgba(255,255,255,0.16)}',
      '.vh-p-pip.on{background:#84d17d}',
      '.vh-p-pip.ready{background:#f5c556}',
      '.vh-p-actions{display:flex;flex-direction:column;gap:4px;align-items:flex-end}',
      '.vh-p-btn{padding:4px 8px;border-radius:7px;border:1px solid rgba(182,232,175,0.28);background:rgba(255,255,255,0.08);color:#eef7ea;font-size:11px;font-weight:600;cursor:pointer;white-space:nowrap}',
      '.vh-p-btn.harvest{background:linear-gradient(135deg,#e2b14c,#c98c2e);color:#1f1609;border:none;font-weight:700}',
      '.vh-p-foot{margin-top:10px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.1);font-size:11px;color:rgba(238,247,234,0.72);display:flex;justify-content:space-between;align-items:center}',
      '@media(max-width:600px){#vh-pantry-pill{bottom:318px}#vh-pantry-drawer{bottom:358px;width:calc(100vw - 28px)}}'
    ].join('');
    document.head.appendChild(style);
  }

  function init() {
    if (document.getElementById('vh-pantry-pill')) return;
    injectStyles();
    var state = loadState();

    var pill = document.createElement('button');
    pill.id = 'vh-pantry-pill';
    pill.type = 'button';
    pill.title = 'Seed Pantry & Growth Tracker (G)';
    pill.innerHTML =
      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#c7f5be" stroke-width="2"><path d="M12 21V9M12 13c-4 0-6-3-6-6 4 0 6 3 6 6zM12 11c4 0 6-3 6-6-4 0-6 3-6 6z"/></svg>' +
      '<span>Pantry</span>' +
      '<span class="vh-p-badge" id="vh-p-badge">0 Ready</span>';

    var drawer = document.createElement('div');
    drawer.id = 'vh-pantry-drawer';

    function readyCount() {
      var n = 0;
      for (var i = 0; i < CROPS.length; i++) {
        if ((state.stage[CROPS[i].id] || 0) >= 3) n++;
      }
      return n;
    }

    function totalSeeds() {
      var s = 0;
      for (var i = 0; i < CROPS.length; i++) s += state.seeds[CROPS[i].id] || 0;
      return s;
    }

    function render() {
      var rCount = readyCount();
      var badge = document.getElementById('vh-p-badge');
      if (badge) badge.textContent = rCount + ' Ready';

      var rows = CROPS.map(function (c) {
        var qty = state.seeds[c.id] || 0;
        var stg = state.stage[c.id] || 0;
        var pips = '';
        for (var p = 1; p <= 3; p++) {
          var cls = 'vh-p-pip' + (stg >= p ? (stg >= 3 ? ' ready' : ' on') : '');
          pips += '<span class="' + cls + '"></span>';
        }
        var mainAct = stg >= 3
          ? '<button type="button" class="vh-p-btn harvest" data-act="harvest" data-id="' + c.id + '">Harvest (+' + c.sell + 'G)</button>'
          : (stg === 0
              ? '<button type="button" class="vh-p-btn" data-act="plant" data-id="' + c.id + '"' + (qty <= 0 ? ' disabled style="opacity:0.45"' : '') + '>Plant (' + qty + ')</button>'
              : '<button type="button" class="vh-p-btn" data-act="grow" data-id="' + c.id + '">Water &rarr;</button>');
        return '<div class="vh-p-row">' +
          '<div class="vh-p-ic">' + c.svg + '</div>' +
          '<div class="vh-p-meta">' +
            '<div class="vh-p-name">' + c.name + '</div>' +
            '<div class="vh-p-sub">' + c.tag + ' &bull; ' + stageLabel(stg) + ' &bull; ' + qty + ' seeds</div>' +
            '<div class="vh-p-pips">' + pips + '</div>' +
          '</div>' +
          '<div class="vh-p-actions">' +
            mainAct +
            '<button type="button" class="vh-p-btn" data-act="buy" data-id="' + c.id + '">+1 Seed</button>' +
          '</div>' +
        '</div>';
      }).join('');

      drawer.innerHTML =
        '<div class="vh-p-head">' +
          '<div class="vh-p-title">Seed Pantry &amp; Growth (G)</div>' +
          '<button type="button" class="vh-p-close" id="vh-p-close" aria-label="Close">&times;</button>' +
        '</div>' +
        '<div class="vh-p-stats">' +
          '<span>Seeds: <strong>' + totalSeeds() + '</strong></span>' +
          '<span>Harvested: <strong>' + state.harvested + '</strong></span>' +
          '<span>Value: <strong>' + state.earned + ' G</strong></span>' +
        '</div>' +
        rows +
        '<div class="vh-p-foot">' +
          '<span>Press <strong>G</strong> to toggle</span>' +
          '<button type="button" class="vh-p-btn" id="vh-p-water-all">Water All</button>' +
        '</div>';

      var closeBtn = drawer.querySelector('#vh-p-close');
      if (closeBtn) closeBtn.onclick = function () { drawer.classList.remove('open'); };

      var waterAll = drawer.querySelector('#vh-p-water-all');
      if (waterAll) waterAll.onclick = function () {
        var changed = false;
        for (var i = 0; i < CROPS.length; i++) {
          var id = CROPS[i].id;
          var s = state.stage[id] || 0;
          if (s > 0 && s < 3) { state.stage[id] = s + 1; changed = true; }
        }
        if (changed) { saveState(state); buzz(18); render(); }
      };

      var btns = drawer.querySelectorAll('[data-act]');
      for (var i = 0; i < btns.length; i++) {
        btns[i].onclick = function (e) {
          var id = e.currentTarget.getAttribute('data-id');
          var act = e.currentTarget.getAttribute('data-act');
          var crop = CROPS.find(function (x) { return x.id === id; });
          if (!crop) return;
          if (act === 'buy') {
            state.seeds[id] = Math.min(99, (state.seeds[id] || 0) + 1);
            buzz(10);
          } else if (act === 'plant' && (state.seeds[id] || 0) > 0) {
            state.seeds[id] -= 1;
            state.stage[id] = 1;
            buzz(14);
          } else if (act === 'grow') {
            state.stage[id] = Math.min(3, (state.stage[id] || 0) + 1);
            buzz(12);
          } else if (act === 'harvest' && (state.stage[id] || 0) >= 3) {
            state.stage[id] = 0;
            state.harvested += 1;
            state.earned += crop.sell;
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
      if (e.key === 'g' || e.key === 'G') {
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
