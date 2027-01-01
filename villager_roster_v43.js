(function () {
  'use strict';

  var STORAGE_KEY = 'vh_friends_v43';
  var ROSTER = [
    { id: 'clara', name: 'Clara', role: 'Baker', loc: 'Market Square', fav: 'Honey Bread' },
    { id: 'bram', name: 'Bram', role: 'Blacksmith', loc: 'Town Forge', fav: 'Iron Ore' },
    { id: 'milo', name: 'Milo', role: 'Seeds & Goods', loc: 'Market Stalls', fav: 'Corn' },
    { id: 'tessa', name: 'Tessa', role: 'Florist', loc: 'Plaza Fountain', fav: 'Lavender' },
    { id: 'elena', name: 'Elena', role: 'Tea Botanist', loc: 'Eastbank Pergola', fav: 'Herbal Tea' },
    { id: 'rowan', name: 'Rowan', role: 'Traveler', loc: 'Eastbank Bridge', fav: 'Sketchbook' },
    { id: 'maren', name: 'Maren', role: 'Herbalist', loc: 'Meadow Herb Shed', fav: 'Marigold' }
  ];

  function loadHearts() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        if (p && typeof p === 'object') return p;
      }
    } catch (_) {}
    return { clara: 1, bram: 1, milo: 1, tessa: 1, elena: 0, rowan: 0, maren: 0 };
  }

  function saveHearts(h) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(h)); } catch (_) {}
  }

  function injectStyles() {
    if (document.getElementById('vh-v43-style')) return;
    var s = document.createElement('style');
    s.id = 'vh-v43-style';
    s.textContent =
      '#vh-frd-btn-v43{position:fixed;left:14px;bottom:160px;z-index:24;' +
      'background:rgba(16,24,20,0.74);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);' +
      'border:1px solid rgba(255,255,255,0.18);color:#f4f7f2;border-radius:999px;' +
      'padding:7px 12px;font-family:system-ui,-apple-system,sans-serif;font-size:12px;font-weight:600;' +
      'display:inline-flex;align-items:center;gap:6px;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,0.28);}' +
      '#vh-frd-btn-v43:hover{background:rgba(28,42,34,0.88);}' +
      '.vh-fbadge-v43{padding:1px 6px;border-radius:999px;background:rgba(244,122,138,0.24);' +
      'color:#ffbcc5;font-size:10px;font-weight:700;}' +
      '#vh-frd-panel-v43{position:fixed;left:14px;bottom:200px;z-index:26;width:288px;max-height:60vh;overflow-y:auto;' +
      'background:rgba(14,22,18,0.88);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);' +
      'border:1px solid rgba(255,255,255,0.18);border-radius:16px;padding:12px;color:#f4f7f2;' +
      'font-family:system-ui,-apple-system,sans-serif;font-size:12px;box-shadow:0 14px 36px rgba(0,0,0,0.42);display:none;}' +
      '#vh-frd-panel-v43.open{display:block;}' +
      '.vh-f-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;font-weight:700;font-size:13px;}' +
      '.vh-f-sum{font-size:11px;color:#ffbcc5;font-weight:700;}' +
      '.vh-f-track{height:6px;border-radius:999px;background:rgba(255,255,255,0.1);overflow:hidden;margin-bottom:10px;}' +
      '.vh-f-fill{height:100%;background:linear-gradient(90deg,#f47a8a,#ffb88c);border-radius:999px;transition:width 0.25s;}' +
      '.vh-f-row{background:rgba(255,255,255,0.045);border:1px solid rgba(255,255,255,0.08);border-radius:10px;' +
      'padding:7px 8px;margin-bottom:6px;}' +
      '.vh-f-top{display:flex;justify-content:space-between;align-items:center;gap:6px;}' +
      '.vh-f-name{font-weight:700;font-size:12px;color:#fff;}' +
      '.vh-f-role{font-size:10px;color:rgba(220,235,225,0.72);margin-left:4px;}' +
      '.vh-f-sub{font-size:10.5px;color:rgba(225,238,229,0.68);margin-top:3px;display:flex;justify-content:space-between;}' +
      '.vh-f-hearts{display:inline-flex;align-items:center;gap:2px;}' +
      '.vh-f-plus{background:rgba(244,122,138,0.2);border:1px solid rgba(244,122,138,0.38);color:#ffd5dc;' +
      'border-radius:999px;padding:2px 7px;font-size:10px;font-weight:700;cursor:pointer;}' +
      '.vh-f-plus:hover{background:rgba(244,122,138,0.35);}' +
      '.vh-f-nav{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.1);}' +
      '.vh-f-nbtn{background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.14);color:#eef5f0;' +
      'border-radius:9px;padding:6px 4px;font-size:10.5px;font-weight:600;cursor:pointer;}' +
      '.vh-f-nbtn:hover{background:rgba(107,229,150,0.2);border-color:rgba(107,229,150,0.45);}' +
      '@media(max-width:600px){#vh-frd-btn-v43{left:10px;bottom:240px;padding:6px 10px;font-size:11px;}' +
      '#vh-frd-panel-v43{left:10px;bottom:276px;width:254px;}}';
    document.head.appendChild(s);
  }

  function heartSvg(filled) {
    return '<svg width="11" height="11" viewBox="0 0 24 24" fill="' + (filled ? '#f47a8a' : 'none') +
      '" stroke="' + (filled ? '#f47a8a' : 'rgba(255,255,255,0.32)') +
      '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>';
  }

  function init() {
    if (document.getElementById('vh-frd-btn-v43')) return;
    injectStyles();

    var hearts = loadHearts();

    var btn = document.createElement('button');
    btn.id = 'vh-frd-btn-v43';
    btn.setAttribute('aria-label', 'Open Villager Friendship Roster');
    btn.title = 'Villagers & Hearts (V)';
    btn.innerHTML =
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f47a8a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>' +
      '</svg>' +
      '<span>Friends</span>' +
      '<span class="vh-fbadge-v43" id="vh-fbadge-v43">4/35</span>';
    document.body.appendChild(btn);

    var panel = document.createElement('div');
    panel.id = 'vh-frd-panel-v43';
    document.body.appendChild(panel);

    function render() {
      var total = 0;
      var max = ROSTER.length * 5;
      var rows = '';
      for (var i = 0; i < ROSTER.length; i++) {
        var r = ROSTER[i];
        var val = Math.max(0, Math.min(5, hearts[r.id] || 0));
        total += val;
        var hIcons = '';
        for (var k = 0; k < 5; k++) hIcons += heartSvg(k < val);
        rows +=
          '<div class="vh-f-row">' +
            '<div class="vh-f-top">' +
              '<div><span class="vh-f-name">' + r.name + '</span><span class="vh-f-role">' + r.role + '</span></div>' +
              '<button class="vh-f-plus" data-npc="' + r.id + '">' + (val >= 5 ? 'Max' : '+1') + '</button>' +
            '</div>' +
            '<div class="vh-f-sub"><span>' + r.loc + ' • ' + r.fav + '</span><span class="vh-f-hearts">' + hIcons + '</span></div>' +
          '</div>';
      }
      var pct = Math.round((total / max) * 100);
      panel.innerHTML =
        '<div class="vh-f-head"><span>Oakhaven Friends</span><span class="vh-f-sum">' + total + ' / ' + max + '</span></div>' +
        '<div class="vh-f-track"><div class="vh-f-fill" style="width:' + pct + '%"></div></div>' +
        rows +
        '<div class="vh-f-nav">' +
          '<button class="vh-f-nbtn" data-nav="btn-town">Town</button>' +
          '<button class="vh-f-nbtn" data-nav="btn-home">Home</button>' +
          '<button class="vh-f-nbtn" data-nav="btn-market">Market</button>' +
        '</div>';
      var badge = document.getElementById('vh-fbadge-v43');
      if (badge) badge.textContent = total + '/' + max;
    }

    panel.addEventListener('click', function (ev) {
      var plus = ev.target.closest('.vh-f-plus');
      if (plus) {
        var id = plus.getAttribute('data-npc');
        var cur = hearts[id] || 0;
        hearts[id] = cur >= 5 ? 0 : cur + 1;
        saveHearts(hearts);
        render();
        if (navigator.vibrate) try { navigator.vibrate(10); } catch (_) {}
        return;
      }
      var nav = ev.target.closest('.vh-f-nbtn');
      if (nav) {
        var targetId = nav.getAttribute('data-nav');
        var realBtn = document.getElementById(targetId);
        if (realBtn) realBtn.click();
        if (navigator.vibrate) try { navigator.vibrate(8); } catch (_) {}
      }
    });

    function toggle() {
      panel.classList.toggle('open');
    }
    btn.addEventListener('click', toggle);

    window.addEventListener('keydown', function (ev) {
      if (ev.target && /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) return;
      if ((ev.key || '').toLowerCase() === 'v') toggle();
    });

    render();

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
    document.addEventListener('DOMContentLoaded', function () { setTimeout(init, 540); });
  } else {
    setTimeout(init, 540);
  }
})();
