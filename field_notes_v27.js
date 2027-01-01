(function () {
  'use strict';

  var STORAGE_KEY = 'vh_almanac_v27';

  function loadStats() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        return {
          sessions: (parsed.sessions || 0) + 1,
          minutes: parsed.minutes || 0,
          snapshots: parsed.snapshots || 0
        };
      }
    } catch (_) {}
    return { sessions: 1, minutes: 0, snapshots: 0 };
  }

  function saveStats(st) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
    } catch (_) {}
  }

  function parseHour() {
    try {
      var e = document.getElementById('day-time');
      if (!e) return 10;
      var m = e.textContent.match(/(\d{1,2}):(\d{2})/);
      return m ? parseInt(m[1], 10) + parseInt(m[2], 10) / 60 : 10;
    } catch (_) {
      return 10;
    }
  }

  function getWeather() {
    try {
      var e = document.getElementById('weather-pill');
      return e ? e.textContent.trim() : 'Clear';
    } catch (_) {
      return 'Clear';
    }
  }

  function getPhase(hr) {
    if (hr >= 5 && hr < 7.5) return { label: 'Dawn', color: '#f5b982' };
    if (hr >= 7.5 && hr < 12) return { label: 'Morning', color: '#ffe299' };
    if (hr >= 12 && hr < 16.5) return { label: 'Afternoon', color: '#9ee0ff' };
    if (hr >= 16.5 && hr < 19.2) return { label: 'Golden Hour', color: '#ffae66' };
    if (hr >= 19.2 && hr < 21.5) return { label: 'Dusk', color: '#c4a1ff' };
    return { label: 'Night', color: '#8ab4f8' };
  }

  function getTip(hr, weather) {
    if (/rain|storm|shower/i.test(weather)) {
      return 'Rain waters crops automatically. Visit Clara, Bram, or fish at the brook jetty.';
    }
    if (hr >= 5 && hr < 11) {
      return 'Cool morning air: till, plant fresh seeds, and water beds early.';
    }
    if (hr >= 16.5 && hr < 19.5) {
      return 'Golden hour light: check the greenhouse glow or relax by the willow picnic.';
    }
    if (hr >= 19.5 || hr < 5) {
      return 'Evening calm: follow the fairy lanterns home and sleep to advance crop growth.';
    }
    return 'Clear skies: harvest ripe crops, sell at the shipping bin, or explore the orchard.';
  }

  function injectStyles() {
    if (document.getElementById('vh-v27-style')) return;
    var s = document.createElement('style');
    s.id = 'vh-v27-style';
    s.textContent =
      '#vh-vignette-v27{position:fixed;inset:0;pointer-events:none;z-index:4;transition:background 1.2s ease;}' +
      '#vh-almanac-v27{position:fixed;left:14px;bottom:84px;z-index:24;width:236px;' +
      'background:rgba(16,24,20,0.68);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);' +
      'border:1px solid rgba(255,255,255,0.16);border-radius:14px;padding:10px 12px;' +
      'color:#f4f7f2;font-family:system-ui,-apple-system,sans-serif;font-size:12px;line-height:1.38;' +
      'box-shadow:0 8px 24px rgba(0,0,0,0.28);transition:opacity .25s ease,transform .25s ease;}' +
      '#vh-almanac-v27.collapsed{width:auto;padding:7px 10px;}' +
      '#vh-almanac-v27.collapsed .vh-alm-body{display:none;}' +
      '.vh-alm-head{display:flex;align-items:center;justify-content:space-between;gap:8px;font-weight:600;font-size:12px;}' +
      '.vh-alm-title{display:flex;align-items:center;gap:6px;}' +
      '.vh-alm-btns{display:flex;align-items:center;gap:4px;}' +
      '.vh-alm-btn{background:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.16);' +
      'color:#fff;border-radius:8px;padding:3px 6px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;font-size:11px;}' +
      '.vh-alm-btn:hover{background:rgba(255,255,255,0.22);}' +
      '.vh-alm-phase{display:inline-block;margin:6px 0 4px;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:600;background:rgba(255,255,255,0.1);}' +
      '.vh-alm-tip{margin:4px 0 6px;color:rgba(244,247,242,0.88);font-size:11.5px;}' +
      '.vh-alm-meta{display:flex;justify-content:space-between;font-size:10.5px;color:rgba(244,247,242,0.68);border-top:1px solid rgba(255,255,255,0.1);padding-top:5px;}' +
      '#vh-snap-toast-v27{position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:99;' +
      'background:rgba(20,30,24,0.88);color:#fff;border:1px solid rgba(255,255,255,0.2);' +
      'padding:7px 14px;border-radius:999px;font-size:12px;font-family:system-ui,sans-serif;' +
      'opacity:0;pointer-events:none;transition:opacity .22s ease;}' +
      '@media(max-width:600px){#vh-almanac-v27{left:10px;bottom:168px;width:206px;font-size:11px;}}';
    document.head.appendChild(s);
  }

  function init() {
    if (document.getElementById('vh-almanac-v27')) return;
    injectStyles();

    var stats = loadStats();
    saveStats(stats);

    var vig = document.createElement('div');
    vig.id = 'vh-vignette-v27';
    document.body.appendChild(vig);

    var toast = document.createElement('div');
    toast.id = 'vh-snap-toast-v27';
    document.body.appendChild(toast);

    function showToast(msg) {
      toast.textContent = msg;
      toast.style.opacity = '1';
      setTimeout(function () {
        toast.style.opacity = '0';
      }, 2100);
    }

    var card = document.createElement('div');
    card.id = 'vh-almanac-v27';
    if (window.innerWidth <= 600) card.classList.add('collapsed');

    card.innerHTML =
      '<div class="vh-alm-head">' +
        '<span class="vh-alm-title">' +
          '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ffd27f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
            '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>' +
          '</svg>' +
          '<span>Almanac</span>' +
        '</span>' +
        '<span class="vh-alm-btns">' +
          '<button class="vh-alm-btn" id="vh-snap-btn-v27" title="Save Snapshot (P)" aria-label="Save Snapshot">' +
            '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
              '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>' +
            '</svg>' +
          '</button>' +
          '<button class="vh-alm-btn" id="vh-alm-toggle-v27" title="Toggle Almanac (N)" aria-label="Toggle Almanac">' +
            '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
              '<polyline points="6 9 12 15 18 9"/>' +
            '</svg>' +
          '</button>' +
        '</span>' +
      '</div>' +
      '<div class="vh-alm-body">' +
        '<div class="vh-alm-phase" id="vh-alm-phase-v27">Morning</div>' +
        '<p class="vh-alm-tip" id="vh-alm-tip-v27"></p>' +
        '<div class="vh-alm-meta">' +
          '<span id="vh-alm-sess-v27"></span>' +
          '<span id="vh-alm-time-v27"></span>' +
        '</div>' +
      '</div>';

    document.body.appendChild(card);

    function toggleCard() {
      card.classList.toggle('collapsed');
    }

    function takeSnapshot() {
      try {
        var canvas = document.getElementById('three-canvas');
        if (!canvas || !canvas.toDataURL) {
          showToast('Snapshot unavailable');
          return;
        }
        var url = canvas.toDataURL('image/png');
        var a = document.createElement('a');
        a.href = url;
        a.download = 'verdant-horizon-snapshot.png';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        stats.snapshots += 1;
        saveStats(stats);
        showToast('Saved Verdant Horizon snapshot');
      } catch (_) {
        showToast('Snapshot blocked by browser');
      }
    }

    document.getElementById('vh-alm-toggle-v27').addEventListener('click', toggleCard);
    document.getElementById('vh-snap-btn-v27').addEventListener('click', takeSnapshot);

    window.addEventListener('keydown', function (ev) {
      if (ev.target && /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) return;
      var k = (ev.key || '').toLowerCase();
      if (k === 'n') toggleCard();
      if (k === 'p') takeSnapshot();
    });

    function refresh() {
      var hr = parseHour();
      var w = getWeather();
      var ph = getPhase(hr);
      var pEl = document.getElementById('vh-alm-phase-v27');
      var tEl = document.getElementById('vh-alm-tip-v27');
      var sEl = document.getElementById('vh-alm-sess-v27');
      var mEl = document.getElementById('vh-alm-time-v27');
      if (pEl) {
        pEl.textContent = ph.label + ' • ' + w;
        pEl.style.color = ph.color;
      }
      if (tEl) tEl.textContent = getTip(hr, w);
      if (sEl) sEl.textContent = 'Visits: ' + stats.sessions;
      if (mEl) mEl.textContent = 'Play: ' + stats.minutes + 'm';

      var hud = document.getElementById('hud');
      if (hud) {
        var hidden = getComputedStyle(hud).opacity === '0' || getComputedStyle(hud).display === 'none';
        card.style.opacity = hidden ? '0' : '1';
        card.style.pointerEvents = hidden ? 'none' : 'auto';
      }

      if (/rain|storm/i.test(w)) {
        vig.style.background = 'radial-gradient(circle at center, rgba(0,0,0,0) 60%, rgba(28,46,68,0.22) 100%)';
      } else if (hr >= 16.5 && hr < 19.2) {
        vig.style.background = 'radial-gradient(circle at center, rgba(0,0,0,0) 58%, rgba(190,105,35,0.16) 100%)';
      } else if (hr >= 20.5 || hr < 5.2) {
        vig.style.background = 'radial-gradient(circle at center, rgba(0,0,0,0) 55%, rgba(10,18,38,0.32) 100%)';
      } else {
        vig.style.background = 'radial-gradient(circle at center, rgba(0,0,0,0) 70%, rgba(0,0,0,0.06) 100%)';
      }
    }

    refresh();
    setInterval(refresh, 2500);
    setInterval(function () {
      stats.minutes += 1;
      saveStats(stats);
    }, 60000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      setTimeout(init, 420);
    });
  } else {
    setTimeout(init, 420);
  }
})();
