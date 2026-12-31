(function () {
  if (typeof THREE === 'undefined' || !THREE.Scene) return;
  let installed = false;

  function makeRadialTex(innerColor, outerColor) {
    const cv = document.createElement('canvas');
    cv.width = 128; cv.height = 128;
    const ctx = cv.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0, innerColor);
    g.addColorStop(0.35, innerColor.replace(/[\d.]+\)$/, '0.45)'));
    g.addColorStop(1, outerColor);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(cv);
  }

  function installV15(scene) {
    if (installed) return;
    installed = true;

    const grp = new THREE.Group();
    grp.name = 'verdant_fx_v15';

    // 1. Dynamic Sun Disc & Additive Golden-Hour Halo
    const sunHaloTex = makeRadialTex('rgba(255,244,200,0.95)', 'rgba(255,170,70,0)');
    const sunHaloMat = new THREE.SpriteMaterial({
      map: sunHaloTex, transparent: true, opacity: 0.72,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const sunHalo = new THREE.Sprite(sunHaloMat);
    sunHalo.scale.set(28, 28, 1);
    const sunDiscMat = new THREE.MeshBasicMaterial({ color: 0xfff8dc, transparent: true, opacity: 0.95 });
    const sunDisc = new THREE.Mesh(new THREE.SphereGeometry(2.6, 16, 16), sunDiscMat);
    const sunGrp = new THREE.Group();
    sunGrp.add(sunDisc, sunHalo);
    grp.add(sunGrp);

    // 2. Volumetric Fountain Mist Plume (24 soft rising puff sprites above (21, 1.8, 0))
    const mistTex = makeRadialTex('rgba(235,248,255,0.42)', 'rgba(220,240,255,0)');
    const mistSprites = [];
    for (let i = 0; i < 24; i++) {
      const mMat = new THREE.SpriteMaterial({ map: mistTex, transparent: true, opacity: 0.18, depthWrite: false });
      const sp = new THREE.Sprite(mMat);
      const ang = (i / 24) * Math.PI * 2;
      const rad = 0.25 + (i % 4) * 0.42;
      sp.position.set(21 + Math.cos(ang) * rad, 1.35, Math.sin(ang) * rad);
      const sc = 1.2 + (i % 3) * 0.45;
      sp.scale.set(sc, sc * 0.85, 1);
      grp.add(sp);
      mistSprites.push({ sp, mat: mMat, ph: i / 24, ang, rad });
    }

    // 3. Night Sky Shooting Stars / Meteors (2 glowing streaks)
    const meteors = [];
    for (let i = 0; i < 2; i++) {
      const mGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0), new THREE.Vector3(-4.5, 2.2, -1.2)
      ]);
      const mMat = new THREE.LineBasicMaterial({ color: 0xfff6dd, transparent: true, opacity: 0 });
      const ln = new THREE.Line(mGeo, mMat);
      grp.add(ln);
      meteors.push({ ln, mat: mMat, timer: i * 5.2 + 2.5, life: 0, sx: 0, sy: 0, sz: 0 });
    }

    // 4. Slanted 3D Rain Streaks Overlay (160 crisp storm lines)
    const rainCount = 160;
    const rainPos = new Float32Array(rainCount * 6);
    const rainSeeds = [];
    for (let i = 0; i < rainCount; i++) {
      const rx = -14 + ((i * 7.3) % 54);
      const ry = (i * 1.9) % 22;
      const rz = -18 + ((i * 5.1) % 36);
      rainSeeds.push({ x: rx, y: ry, z: rz, spd: 16 + (i % 5) * 2.2 });
      rainPos[i * 6] = rx; rainPos[i * 6 + 1] = ry; rainPos[i * 6 + 2] = rz;
      rainPos[i * 6 + 3] = rx - 0.18; rainPos[i * 6 + 4] = ry - 0.95; rainPos[i * 6 + 5] = rz;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    const rainMat = new THREE.LineBasicMaterial({ color: 0xc8dff0, transparent: true, opacity: 0 });
    const rainLines = new THREE.LineSegments(rainGeo, rainMat);
    grp.add(rainLines);

    scene.add(grp);

    const fogDay = new THREE.Color(0xcce2ee);
    const fogDawn = new THREE.Color(0xf2cbb8);
    const fogGold = new THREE.Color(0xebb580);
    const fogNight = new THREE.Color(0x162238);
    const fogRain = new THREE.Color(0x6d7f8c);
    const colSunDay = new THREE.Color(0xfff9e2);
    const colSunGold = new THREE.Color(0xffae52);
    const colSunDawn = new THREE.Color(0xffbfa0);

    const timeEl = document.getElementById('day-time');
    const weatherEl = document.getElementById('weather-pill');
    let lastT = performance.now() * 0.001;

    function tickV15(now) {
      const t = now * 0.001, dt = Math.min(0.05, Math.max(0.001, t - lastT)); lastT = t;
      const isRain = weatherEl && weatherEl.textContent.trim().toLowerCase() === 'rain';
      let hr = 12, mn = 0;
      if (timeEl && timeEl.textContent) {
        const m = timeEl.textContent.match(/(\d{1,2}):(\d{2})/);
        if (m) { hr = parseInt(m[1], 10); mn = parseInt(m[2], 10); }
      }
      const hf = hr + mn / 60;
      const isNight = hf >= 20 || hf < 5;
      const isDawn = hf >= 5 && hf <= 7.5;
      const isGold = hf >= 16.5 && hf <= 19.5;

      // Dynamic Sun arc (5:00 east -> 12:30 zenith -> 20:00 west)
      const dayU = Math.max(0, Math.min(1, (hf - 5) / 15));
      const sunAng = dayU * Math.PI;
      const sx = 12 - Math.cos(sunAng) * 92;
      const sy = Math.sin(sunAng) * 68 - 4;
      sunGrp.position.set(sx, sy, -76);
      const sunVis = !isNight && !isRain && sy > -2;
      sunGrp.visible = sunVis;
      if (sunVis) {
        const scTarget = isGold ? colSunGold : isDawn ? colSunDawn : colSunDay;
        sunDiscMat.color.lerp(scTarget, Math.min(1, dt * 1.5));
        sunHaloMat.color.lerp(scTarget, Math.min(1, dt * 1.5));
        sunHaloMat.opacity = (isGold || isDawn) ? 0.86 : 0.62;
        const pulse = (isGold || isDawn) ? 34 + Math.sin(t * 0.9) * 1.4 : 26;
        sunHalo.scale.set(pulse, pulse, 1);
      }

      // Dynamic atmospheric fog color tint
      if (scene.fog && scene.fog.color) {
        const tf = isRain ? fogRain : isNight ? fogNight : isGold ? fogGold : isDawn ? fogDawn : fogDay;
        scene.fog.color.lerp(tf, Math.min(1, dt * 0.9));
      }

      // Rising fountain mist plume
      for (let i = 0; i < mistSprites.length; i++) {
        const ms = mistSprites[i];
        const u = (t * 0.34 + ms.ph) % 1;
        ms.sp.position.x = 21 + Math.cos(ms.ang + u * 0.6) * (ms.rad + u * 0.9);
        ms.sp.position.y = 1.2 + u * 2.15;
        ms.sp.position.z = Math.sin(ms.ang + u * 0.6) * (ms.rad + u * 0.9);
        const s = 1.0 + u * 1.65;
        ms.sp.scale.set(s, s * 0.78, 1);
        ms.mat.opacity = Math.sin(u * Math.PI) * (isRain ? 0.24 : 0.16);
      }

      // Night sky shooting stars
      for (let i = 0; i < meteors.length; i++) {
        const me = meteors[i];
        if (!isNight || isRain) { me.mat.opacity = 0; continue; }
        me.timer -= dt;
        if (me.life > 0) {
          me.life -= dt;
          me.ln.position.x += dt * 32;
          me.ln.position.y -= dt * 15;
          me.mat.opacity = Math.max(0, Math.min(1, me.life * 1.5));
        } else if (me.timer <= 0) {
          me.life = 0.85;
          me.timer = 7.5 + i * 4.5 + Math.random() * 5.0;
          me.ln.position.set(-38 + Math.random() * 48, 38 + Math.random() * 14, -74);
        } else {
          me.mat.opacity = 0;
        }
      }

      // 3D slanted rain streaks
      rainMat.opacity = isRain ? 0.42 : 0;
      if (isRain) {
        const rp = rainGeo.attributes.position.array;
        for (let i = 0; i < rainCount; i++) {
          const s = rainSeeds[i];
          s.y -= dt * s.spd;
          s.x -= dt * 3.1;
          if (s.y < 0) { s.y = 22; s.x = -14 + ((i * 7.3) % 54); }
          rp[i * 6] = s.x; rp[i * 6 + 1] = s.y; rp[i * 6 + 2] = s.z;
          rp[i * 6 + 3] = s.x - 0.18; rp[i * 6 + 4] = s.y - 0.95; rp[i * 6 + 5] = s.z;
        }
        rainGeo.attributes.position.needsUpdate = true;
      }

      requestAnimationFrame(tickV15);
    }
    requestAnimationFrame(tickV15);
  }

  const origAdd = THREE.Scene.prototype.add;
  THREE.Scene.prototype.add = function (...args) {
    const res = origAdd.apply(this, args);
    if (!installed && this.isScene) {
      installed = 'pending';
      setTimeout(() => { installed = false; try { installV15(this); } catch (e) {} }, 135);
    }
    return res;
  };
})();
