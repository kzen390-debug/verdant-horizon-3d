(function () {
  if (typeof document === 'undefined') return;

  function installStyles() {
    if (document.getElementById('vh-v14-style')) return;
    const st = document.createElement('style');
    st.id = 'vh-v14-style';
    st.textContent = `
      #vh-minimap-wrap {
        position: fixed; right: 14px; bottom: 16px; z-index: 18;
        width: 108px; padding: 6px; border-radius: 14px;
        background: rgba(16, 26, 22, 0.62); backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 255, 255, 0.16);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.28);
        pointer-events: auto; user-select: none;
        display: flex; flex-direction: column; align-items: center; gap: 3px;
        transition: opacity 0.25s ease, transform 0.25s ease;
      }
      #vh-minimap-wrap canvas {
        width: 96px; height: 96px; border-radius: 10px;
        display: block; background: rgba(34, 58, 38, 0.92);
      }
      #vh-minimap-label {
        font: 600 9px/1.1 system-ui, -apple-system, sans-serif;
        letter-spacing: 0.08em; text-transform: uppercase;
        color: rgba(244, 240, 225, 0.85);
      }
      #vh-wx-ic {
        display: inline-flex; align-items: center; vertical-align: -2px; margin-right: 4px;
      }
      #day-time { transition: border-color 0.6s ease, box-shadow 0.6s ease; }
      body.vh-scenic #hud, body.vh-scenic #vh-minimap-wrap,
      body.vh-scenic #touch-joystick, body.vh-scenic #touch-action-btn {
        opacity: 0; pointer-events: none;
      }
      #vh-scenic-exit {
        position: fixed; top: 12px; right: 12px; z-index: 40;
        display: none; padding: 6px 10px; border-radius: 999px;
        background: rgba(16, 26, 22, 0.72); color: #f7f3e8;
        border: 1px solid rgba(255, 255, 255, 0.25);
        font: 600 11px system-ui, sans-serif; cursor: pointer;
        backdrop-filter: blur(8px);
      }
      body.vh-scenic #vh-scenic-exit { display: inline-flex; align-items: center; gap: 5px; }
      @media (max-width: 600px) {
        #vh-minimap-wrap {
          top: 96px; right: 10px; bottom: auto; width: 78px; padding: 4px; border-radius: 12px;
        }
        #vh-minimap-wrap canvas { width: 70px; height: 70px; border-radius: 8px; }
        #vh-minimap-label { font-size: 8px; }
        .quick-btns { flex-wrap: wrap; justify-content: flex-end; max-width: 210px; gap: 4px; }
        .hud-bottom { padding-bottom: env(safe-area-inset-bottom, 6px); }
      }
    `;
    document.head.appendChild(st);
  }

  function wxSvg(kind) {
    if (kind === 'rain') {
      return '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 9.5h8a2.5 2.5 0 0 0 .4-4.96A3.6 3.6 0 0 0 5.6 3.8 2.8 2.8 0 0 0 4 9.5Z"/><path d="M5.5 11.8l-.8 2M8.5 11.8l-.8 2M11.5 11.8l-.8 2"/></svg>';
    }
    if (kind === 'breeze') {
      return '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M2 6h8.5a1.8 1.8 0 1 0-1.6-2.6"/><path d="M2 9.5h10.5a1.8 1.8 0 1 1-1.6 2.6"/><path d="M3 13h4.5"/></svg>';
    }
    return '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="8" cy="8" r="3.2"/><path d="M8 1.8v1.6M8 12.6v1.6M1.8 8h1.6M12.6 8h1.6M3.6 3.6l1.1 1.1M11.3 11.3l1.1 1.1M12.4 3.6l-1.1 1.1M4.7 11.3l-1.1 1.1"/></svg>';
  }

  let latestScene = null;
  let latestCam = null;

  if (typeof THREE !== 'undefined' && THREE.Scene) {
    const origAdd = THREE.Scene.prototype.add;
    THREE.Scene.prototype.add = function (...args) {
      if (this.isScene && !latestScene) latestScene = this;
      for (const a of args) {
        if (a && a.isCamera) latestCam = a;
      }
      return origAdd.apply(this, args);
    };
  }

  function worldToMap(x, z, size) {
    // Map covers world x: [-18, 34], z: [-18, 18]
    const mx = ((x + 18) / 52) * size;
    const my = ((z + 18) / 36) * size;
    return [mx, my];
  }

  function initHudV14() {
    installStyles();

    // 1. Minimap widget
    const wrap = document.createElement('div');
    wrap.id = 'vh-minimap-wrap';
    const cv = document.createElement('canvas');
    cv.width = 128; cv.height = 128;
    const lbl = document.createElement('div');
    lbl.id = 'vh-minimap-label';
    lbl.textContent = 'Oakhaven Map';
    wrap.append(cv, lbl);
    document.body.appendChild(wrap);
    const ctx = cv.getContext('2d');

    // 2. Scenic HUD Toggle button
    const quick = document.querySelector('.quick-btns');
    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'icon-btn';
    toggleBtn.id = 'btn-scenic';
    toggleBtn.title = 'Toggle HUD (U)';
    toggleBtn.setAttribute('aria-label', 'Toggle HUD');
    toggleBtn.innerHTML = '<span class="ic-slot"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg></span>';
    if (quick) quick.appendChild(toggleBtn);

    const exitBtn = document.createElement('button');
    exitBtn.id = 'vh-scenic-exit';
    exitBtn.textContent = 'Show HUD (U)';
    document.body.appendChild(exitBtn);

    const toggleScenic = () => document.body.classList.toggle('vh-scenic');
    toggleBtn.addEventListener('click', toggleScenic);
    exitBtn.addEventListener('click', toggleScenic);
    window.addEventListener('keydown', (e) => {
      if (e.key === 'u' || e.key === 'U') toggleScenic();
    });

    const timeEl = document.getElementById('day-time');
    const wxEl = document.getElementById('weather-pill');
    let lastWx = '';

    function drawMinimap() {
      const S = 128;
      ctx.clearRect(0, 0, S, S);
      // Meadow backdrop
      const bg = ctx.createLinearGradient(0, 0, S, S);
      bg.addColorStop(0, '#2c5334'); bg.addColorStop(1, '#3b6b3e');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, S, S);

      // Cobble road from Homestead to Oakhaven Square
      const [rx1, ry1] = worldToMap(-2, -1.6, S);
      const [rx2, ry2] = worldToMap(21, 1.6, S);
      ctx.fillStyle = '#a89f91';
      ctx.fillRect(rx1, ry1, rx2 - rx1, ry2 - ry1);

      // Homestead fenced yard
      const [hx1, hy1] = worldToMap(-6.2, -2.6, S);
      const [hx2, hy2] = worldToMap(4.4, 6.2, S);
      ctx.fillStyle = 'rgba(138, 102, 62, 0.55)';
      ctx.fillRect(hx1, hy1, hx2 - hx1, hy2 - hy1);
      ctx.strokeStyle = 'rgba(218, 190, 140, 0.8)';
      ctx.lineWidth = 1.5; ctx.strokeRect(hx1, hy1, hx2 - hx1, hy2 - hy1);

      // Oakhaven Square plaza ring & fountain
      const [fx, fy] = worldToMap(21, 0, S);
      ctx.fillStyle = 'rgba(176, 172, 162, 0.85)';
      ctx.beginPath(); ctx.arc(fx, fy, 20, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#47a8bd';
      ctx.beginPath(); ctx.arc(fx, fy, 6.5, 0, Math.PI * 2); ctx.fill();

      // Homestead Well & Windmill
      const [wx, wy] = worldToMap(-5.8, -3.2, S);
      ctx.fillStyle = '#4ea8de'; ctx.beginPath(); ctx.arc(wx, wy, 3.2, 0, Math.PI * 2); ctx.fill();
      const [wmx, wmy] = worldToMap(-12.5, -10.5, S);
      ctx.fillStyle = '#e6b87d'; ctx.beginPath(); ctx.arc(wmx, wmy, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#6e4727'; ctx.lineWidth = 1.2; ctx.stroke();

      // Sheep pasture dots
      ctx.fillStyle = '#f8f5ec';
      [[8.8, 10.6], [12.4, 12.2], [14.6, 9.8]].forEach(([sx, sz]) => {
        const [px, py] = worldToMap(sx, sz, S);
        ctx.beginPath(); ctx.arc(px, py, 2.2, 0, Math.PI * 2); ctx.fill();
      });

      // Player position estimate (or camera focus)
      let pxW = 0, pzW = 0;
      if (latestCam && latestCam.position) {
        pxW = latestCam.position.x;
        pzW = latestCam.position.z - 8.5;
      } else if (latestScene) {
        latestScene.traverse((o) => {
          if (o && o.userData && o.userData.rArm && o.position) {
            pxW = o.position.x; pzW = o.position.z;
          }
        });
      }
      const [mx, my] = worldToMap(pxW, pzW, S);
      ctx.fillStyle = '#ffdf5e';
      ctx.beginPath(); ctx.arc(mx, my, 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#1f2920'; ctx.lineWidth = 1.5; ctx.stroke();

      // Compass N marker
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.fillText('N', S * 0.5 - 4, 13);
    }

    function tickV14() {
      // Weather SVG badge
      if (wxEl) {
        const raw = wxEl.textContent.trim().toLowerCase();
        const kind = raw.includes('rain') ? 'rain' : raw.includes('breeze') ? 'breeze' : 'clear';
        if (kind !== lastWx) {
          lastWx = kind;
          let iconSpan = document.getElementById('vh-wx-ic');
          if (!iconSpan) {
            iconSpan = document.createElement('span');
            iconSpan.id = 'vh-wx-ic';
            wxEl.prepend(iconSpan);
          }
          iconSpan.innerHTML = wxSvg(kind);
        }
      }
      // Time-of-day badge tint
      if (timeEl) {
        const m = timeEl.textContent.match(/(\d{1,2}):\d{2}/);
        const hr = m ? parseInt(m[1], 10) : 12;
        if (hr >= 17 && hr <= 19) {
          timeEl.style.borderColor = 'rgba(255, 179, 87, 0.72)';
          timeEl.style.boxShadow = '0 0 10px rgba(255, 154, 62, 0.25)';
        } else if (hr >= 5 && hr <= 7) {
          timeEl.style.borderColor = 'rgba(255, 184, 198, 0.7)';
          timeEl.style.boxShadow = '0 0 10px rgba(255, 160, 180, 0.22)';
        } else if (hr >= 20 || hr < 5) {
          timeEl.style.borderColor = 'rgba(130, 165, 255, 0.6)';
          timeEl.style.boxShadow = '0 0 10px rgba(100, 140, 255, 0.22)';
        } else {
          timeEl.style.borderColor = '';
          timeEl.style.boxShadow = '';
        }
      }
      drawMinimap();
      setTimeout(() => requestAnimationFrame(tickV14), 180);
    }
    requestAnimationFrame(tickV14);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHudV14);
  } else {
    initHudV14();
  }
})();
