(function () {
  'use strict';

  var CONTROLS = [
    { key: 'WASD', desc: 'Move / Touch stick on mobile' },
    { key: '1–4', desc: 'Hoe, Plant, Water, Harvest' },
    { key: 'Space', desc: 'Use active tool or interact' },
    { key: 'T / H / M', desc: 'Town, Home, Market travel' },
    { key: 'L', desc: 'Toggle Landmarks Guide' },
    { key: 'N', desc: 'Toggle Oakhaven Almanac' },
    { key: 'U / P', desc: 'Scenic HUD / PNG snapshot' }
  ];

  var CROPS = [
    { name: 'Turnip', note: 'Fast starter • water daily' },
    { name: 'Carrot', note: 'Crisp root • mid-value' },
    { name: 'Tomato', note: 'Sunny vine • high yield' },
    { name: 'Corn', note: 'Tall stalk • top market price' }
  ];

  function injectStyles() {
    if (document.getElementById('vh-v35-style')) return;
    var s = document.createElement('style');
    s.id = 'vh-v35-style';
    s.textContent =
      '#vh-ctrl-btn-v35{position:fixed;left:14px;bottom:84px;z-index:24;' +
      'background:rgba(16,24,20,0.72);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);' +
      'border:1px solid rgba(255,255,255,0.18);color:#f4f7f2;border-radius:999px;' +
      'padding:7px 12px;font-family:system-ui,-apple-system,sans-serif;font-size:12px;font-weight:600;' +
      'display:inline-flex;align-items:center;gap:6px;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,0.28);}' +
      '#vh-ctrl-btn-v35:hover{background:rgba(28,42,34,0.85);}' +
      '.vh-sdot-v35{width:7px;height:7px;border-radius:50%;background:#6be596;box-shadow:0 0 6px rgba(107,229,150,0.65);opacity:0.75;transition:transform 0.25s,opacity 0.25s;}' +
      '.vh-sdot-v35.pulse{transform:scale(1.45);opacity:1;}' +
      '#vh-ctrl-panel-v35{position:fixed;left:14px;bottom:124px;z-index:25;width:264px;max-height:58vh;overflow-y:auto;' +
      'background:rgba(15,22,19,0.84);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);' +
      'border:1px solid rgba(255,255,255,0.18);border-radius:16px;padding:12px;' +
      'color:#f4f7f2;font-family:system-ui,-apple-system,sans-serif;font-size:12px;' +
      'box-shadow:0 12px 32px rgba(0,0,0,0.38);display:none;}' +
      '#vh-ctrl-panel-v35.open{display:block;}' +
      '.vh-c-head{font-weight:700;font-size:12.5px;margin-bottom:6px;display:flex;justify-content:space-between;align-items:center;}' +
      '.vh-c-tag{font-size:10px;font-weight:600;color:#98e6a8;background:rgba(152,230,168,0.12);padding:2px 7px;border-radius:999px;}' +
      '.vh-c-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 0;border-top:1px solid rgba(255,255,255,0.08);}' +
      '.vh-c-key{font-family:ui-monospace,SFMono-Regular,monospace;font-size:10px;font-weight:700;color:#ffd27f;background:rgba(255,210,127,0.14);padding:2px 6px;border-radius:6px;white-space:nowrap;}' +
      '.vh-c-desc{font-size:11px;color:rgba(244,247,242,0.82);text-align:right;}' +
      '.vh-c-sub{margin-top:9px;padding-top:7px;border-top:1px solid rgba(255,255,255,0.12);font-weight:700;font-size:11.5px;color:#cde8d1;margin-bottom:3px;}' +
      '.vh-c-crop{display:flex;justify-content:space-between;padding:4px 0;font-size:11px;border-top:1px solid rgba(255,255,255,0.06);}' +
      '.vh-c-cn{font-weight:600;color:#fff;}' +
      '.vh-c-cm{color:rgba(244,247,242,0.68);font-size:10.5px;}' +
      '@media(max-width:600px){#vh-ctrl-btn-v35{left:10px;bottom:168px;padding:6px 10px;font-size:11px;}' +
      '#vh-ctrl-panel-v35{left:10px;bottom:206px;width:236px;}}';
    document.head.appendChild(s);
  }

  function init() {
    if (document.getElementById('vh-ctrl-btn-v35')) return;
    injectStyles();

    var btn = document.createElement('button');
    btn.id = 'vh-ctrl-btn-v35';
    btn.setAttribute('aria-label', 'Open Controls and Farming Guide');
    btn.title = 'Controls & Crops (K)';
    btn.innerHTML =
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#98e6a8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
        '<rect x="2" y="6" width="20" height="12" rx="2"/>' +
        '<line x1="6" y1="10" x2="6" y2="10.01"/><line x1="10" y1="10" x2="10" y2="10.01"/>' +
        '<line x1="14" y1="10" x2="14" y2="10.01"/><line x1="18" y1="10" x2="18" y2="10.01"/>' +
        '<line x1="7" y1="14" x2="17" y2="14"/>' +
      '</svg>' +
      '<span>Keys</span>' +
      '<span class="vh-sdot-v35" id="vh-save-dot-v35" title="Auto-save active"></span>';
    document.body.appendChild(btn);

    var panel = document.createElement('div');
    panel.id = 'vh-ctrl-panel-v35';

    var cHtml = '';
    for (var i = 0; i < CONTROLS.length; i++) {
      cHtml +=
        '<div class="vh-c-row">' +
          '<span class="vh-c-key">' + CONTROLS[i].key + '</span>' +
          '<span class="vh-c-desc">' + CONTROLS[i].desc + '</span>' +
        '</div>';
    }
    var crHtml = '';
    for (var j = 0; j < CROPS.length; j++) {
      crHtml +=
        '<div class="vh-c-crop">' +
          '<span class="vh-c-cn">' + CROPS[j].name + '</span>' +
          '<span class="vh-c-cm">' + CROPS[j].note + '</span>' +
        '</div>';
    }

    panel.innerHTML =
      '<div class="vh-c-head"><span>Controls &amp; Farming</span><span class="vh-c-tag" id="vh-save-lbl-v35">Auto-Save On</span></div>' +
      cHtml +
      '<div class="vh-c-sub">Crop Quick Notes</div>' +
      crHtml;
    document.body.appendChild(panel);

    function toggle() {
      panel.classList.toggle('open');
    }
    btn.addEventListener('click', toggle);

    window.addEventListener('keydown', function (ev) {
      if (ev.target && /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) return;
      if ((ev.key || '').toLowerCase() === 'k') toggle();
    });

    // Pulse auto-save indicator on localStorage.setItem
    var dot = document.getElementById('vh-save-dot-v35');
    var lbl = document.getElementById('vh-save-lbl-v35');
    try {
      var origSet = localStorage.setItem.bind(localStorage);
      localStorage.setItem = function (k, v) {
        origSet(k, v);
        if (dot) {
          dot.classList.add('pulse');
          if (lbl) lbl.textContent = 'Saved';
          setTimeout(function () {
            dot.classList.remove('pulse');
            if (lbl) lbl.textContent = 'Auto-Save On';
          }, 900);
        }
      };
    } catch (_) {}

    // Scenic HUD sync
    function syncHud() {
      requestAnimationFrame(syncHud);
      var hud = document.getElementById('hud');
      if (hud) {
        var hidden = getComputedStyle(hud).opacity === '0' || getComputedStyle(hud).display === 'none';
        btn.style.opacity = hidden ? '0' : '1';
        btn.style.pointerEvents = hidden ? 'none' : 'auto';
        if (hidden) panel.classList.remove('open');
      }
    }
    requestAnimationFrame(syncHud);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      setTimeout(init, 500);
    });
  } else {
    setTimeout(init, 500);
  }
})();
