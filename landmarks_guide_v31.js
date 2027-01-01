(function () {
  'use strict';

  var LANDMARKS = [
    { name: 'Observatory Lighthouse', dir: 'NW', note: 'Rotating beacon & late-night aurora' },
    { name: 'Glass Greenhouse', dir: 'W', note: 'Seedlings & warm dusk grow-lamp' },
    { name: 'Climbing Rose Arbor', dir: 'E', note: 'Lattice arch & perched songbirds' },
    { name: 'Oakhaven Market Square', dir: 'NE', note: 'Bakery & produce stalls, dusk lamps' },
    { name: 'Bandstand Gazebo', dir: 'NE', note: 'Octagonal pavilion & fairy festoons' },
    { name: 'Watermill & Jetty', dir: 'E', note: 'Spinning paddle wheel & mallard ducks' },
    { name: 'Weeping Willow Picnic', dir: 'SE', note: 'Gingham blanket, basket & tea set' },
    { name: 'Brookside Apple Orchard', dir: 'E', note: '6 apple trees, apiary & campfire ring' }
  ];

  function injectStyles() {
    if (document.getElementById('vh-v31-style')) return;
    var s = document.createElement('style');
    s.id = 'vh-v31-style';
    s.textContent =
      '#vh-guide-btn-v31{position:fixed;right:14px;bottom:84px;z-index:24;' +
      'background:rgba(16,24,20,0.72);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);' +
      'border:1px solid rgba(255,255,255,0.18);color:#f4f7f2;border-radius:999px;' +
      'padding:7px 12px;font-family:system-ui,-apple-system,sans-serif;font-size:12px;font-weight:600;' +
      'display:inline-flex;align-items:center;gap:6px;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,0.28);}' +
      '#vh-guide-btn-v31:hover{background:rgba(28,42,34,0.85);}' +
      '#vh-guide-panel-v31{position:fixed;right:14px;bottom:124px;z-index:25;width:270px;max-height:58vh;overflow-y:auto;' +
      'background:rgba(15,22,19,0.82);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);' +
      'border:1px solid rgba(255,255,255,0.18);border-radius:16px;padding:12px;' +
      'color:#f4f7f2;font-family:system-ui,-apple-system,sans-serif;font-size:12px;' +
      'box-shadow:0 12px 32px rgba(0,0,0,0.38);display:none;}' +
      '#vh-guide-panel-v31.open{display:block;}' +
      '.vh-g-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;font-weight:700;font-size:12.5px;}' +
      '.vh-g-fps{font-size:10.5px;font-weight:600;color:#98e6a8;background:rgba(152,230,168,0.12);padding:2px 7px;border-radius:999px;}' +
      '.vh-g-item{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;padding:6px 0;border-top:1px solid rgba(255,255,255,0.08);}' +
      '.vh-g-name{font-weight:600;font-size:11.8px;color:#fff;}' +
      '.vh-g-note{font-size:10.5px;color:rgba(244,247,242,0.7);margin-top:1px;}' +
      '.vh-g-dir{font-size:10px;font-weight:700;color:#ffd27f;background:rgba(255,210,127,0.14);padding:2px 6px;border-radius:6px;white-space:nowrap;}' +
      '.vh-g-quick{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-top:9px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.1);}' +
      '.vh-g-qbtn{background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.14);color:#fff;border-radius:8px;padding:5px 2px;font-size:10.5px;font-weight:600;cursor:pointer;}' +
      '.vh-g-qbtn:hover{background:rgba(255,255,255,0.2);}' +
      '@media(max-width:600px){#vh-guide-btn-v31{right:10px;bottom:168px;padding:6px 10px;font-size:11px;}' +
      '#vh-guide-panel-v31{right:10px;bottom:206px;width:244px;}}';
    document.head.appendChild(s);
  }

  function triggerBtn(id) {
    try {
      var el = document.getElementById(id);
      if (el) el.click();
    } catch (_) {}
  }

  function init() {
    if (document.getElementById('vh-guide-btn-v31')) return;
    injectStyles();

    var btn = document.createElement('button');
    btn.id = 'vh-guide-btn-v31';
    btn.setAttribute('aria-label', 'Open Landmarks Guide');
    btn.title = 'Landmarks Guide (L)';
    btn.innerHTML =
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ffd27f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
        '<polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/>' +
        '<line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/>' +
      '</svg>' +
      '<span>Valley</span>';
    document.body.appendChild(btn);

    var panel = document.createElement('div');
    panel.id = 'vh-guide-panel-v31';

    var listHtml = '';
    for (var i = 0; i < LANDMARKS.length; i++) {
      var lm = LANDMARKS[i];
      listHtml +=
        '<div class="vh-g-item">' +
          '<div><div class="vh-g-name">' + lm.name + '</div><div class="vh-g-note">' + lm.note + '</div></div>' +
          '<span class="vh-g-dir">' + lm.dir + '</span>' +
        '</div>';
    }

    panel.innerHTML =
      '<div class="vh-g-head"><span>Oakhaven Landmarks</span><span class="vh-g-fps" id="vh-g-fps-v31">-- FPS</span></div>' +
      listHtml +
      '<div class="vh-g-quick">' +
        '<button class="vh-g-qbtn" data-target="btn-home">Home</button>' +
        '<button class="vh-g-qbtn" data-target="btn-town">Town</button>' +
        '<button class="vh-g-qbtn" data-target="btn-market">Market</button>' +
        '<button class="vh-g-qbtn" data-target="btn-sleep">Sleep</button>' +
      '</div>';
    document.body.appendChild(panel);

    function toggle() {
      panel.classList.toggle('open');
    }
    btn.addEventListener('click', toggle);

    var qbtns = panel.querySelectorAll('.vh-g-qbtn');
    for (var q = 0; q < qbtns.length; q++) {
      qbtns[q].addEventListener('click', function () {
        triggerBtn(this.getAttribute('data-target'));
      });
    }

    window.addEventListener('keydown', function (ev) {
      if (ev.target && /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) return;
      if ((ev.key || '').toLowerCase() === 'l') toggle();
    });

    // Lightweight FPS tracker & scenic HUD sync
    var frames = 0;
    var lastT = performance.now();
    function fpsTick(now) {
      requestAnimationFrame(fpsTick);
      frames += 1;
      var dt = now - lastT;
      if (dt >= 1000) {
        var fps = Math.round((frames * 1000) / dt);
        frames = 0;
        lastT = now;
        var fEl = document.getElementById('vh-g-fps-v31');
        if (fEl) fEl.textContent = fps + ' FPS';
      }
      var hud = document.getElementById('hud');
      if (hud) {
        var hidden = getComputedStyle(hud).opacity === '0' || getComputedStyle(hud).display === 'none';
        btn.style.opacity = hidden ? '0' : '1';
        btn.style.pointerEvents = hidden ? 'none' : 'auto';
        if (hidden) panel.classList.remove('open');
      }
    }
    requestAnimationFrame(fpsTick);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      setTimeout(init, 460);
    });
  } else {
    setTimeout(init, 460);
  }
})();
