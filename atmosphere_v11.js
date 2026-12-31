(function () {
  if (typeof THREE === 'undefined' || !THREE.Scene) return;
  let installed = false;

  function installV11(scene) {
    if (installed) return;
    installed = true;

    const grp = new THREE.Group();
    grp.name = 'verdant_atmosphere_v11';

    // 1. Drifting Volumetric-Style Multi-Puff Cumulus Clouds (14 clusters)
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xfffdf8, roughness: 0.96, metalness: 0.0,
      transparent: true, opacity: 0.86, depthWrite: false
    });
    const puffGeo = new THREE.DodecahedronGeometry(1, 1);
    const clouds = [];
    for (let i = 0; i < 14; i++) {
      const cg = new THREE.Group();
      const puffs = 4 + (i % 3);
      for (let p = 0; p < puffs; p++) {
        const pm = new THREE.Mesh(puffGeo, cloudMat);
        const rx = (p - (puffs - 1) * 0.5) * 3.1 + Math.sin(i * 3.7 + p) * 0.9;
        const ry = (p === 1 || p === 2 ? 0.9 : 0.1) + Math.cos(i + p * 2.1) * 0.4;
        const rz = Math.sin(i * 1.9 + p * 2.3) * 1.4;
        const sc = 2.4 + ((i + p * 3) % 4) * 0.72;
        pm.position.set(rx, ry, rz);
        pm.scale.set(sc * 1.38, sc * 0.62, sc * 1.05);
        cg.add(pm);
      }
      const cx = -75 + (i * 13.7) % 175;
      const cy = 28 + (i % 4) * 4.2;
      const cz = -62 + ((i * 23.3) % 130);
      cg.position.set(cx, cy, cz);
      grp.add(cg);
      clouds.push({ g: cg, spd: 0.65 + (i % 5) * 0.22, baseZ: cz, ph: i * 1.3 });
    }

    // 2. Distant Panoramic Valley Mountain Ridge Silhouette (r ~ 96-108)
    const ridgeMat = new THREE.MeshStandardMaterial({ color: 0x48645f, roughness: 0.98, metalness: 0.0 });
    const ridgePeakGeo = new THREE.ConeGeometry(16, 22, 6);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const rad = 98 + (i % 3) * 6;
      const hScale = 0.78 + ((i * 7) % 5) * 0.22;
      const m = new THREE.Mesh(ridgePeakGeo, ridgeMat);
      m.position.set(12 + Math.cos(a) * rad, 6.2 * hScale, Math.sin(a) * rad);
      m.scale.set(1.45, hScale, 1.15);
      m.rotation.y = a + i * 0.4;
      grp.add(m);
    }

    // 3. Soft Valley Mist Ring hugging the distant treeline
    const mistMat = new THREE.MeshBasicMaterial({
      color: 0xdcebf2, transparent: true, opacity: 0.14,
      side: THREE.DoubleSide, depthWrite: false
    });
    const mistRing = new THREE.Mesh(new THREE.CylinderGeometry(72, 72, 7.5, 48, 1, true), mistMat);
    mistRing.position.set(12, 3.2, 0);
    grp.add(mistRing);

    // 4. 4 Beveled Oak-and-Iron Plaza Benches facing Oakhaven Fountain (21, 0, 0)
    const oakMat = new THREE.MeshStandardMaterial({ color: 0x855834, roughness: 0.8 });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x2b2e32, roughness: 0.45, metalness: 0.72 });
    const benchAngles = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];
    benchAngles.forEach(ang => {
      const bg = new THREE.Group();
      const bx = 21 + Math.cos(ang) * 5.2, bz = Math.sin(ang) * 5.2;
      // Seat slats
      for (const sz of [-0.14, 0, 0.14]) {
        const s = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.06, 0.11), oakMat);
        s.position.set(0, 0.46, sz); s.castShadow = true; s.receiveShadow = true; bg.add(s);
      }
      // Backrest slats
      for (const by of [0.68, 0.86]) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.12, 0.055), oakMat);
        b.position.set(0, by, -0.22); b.rotation.x = -0.14; b.castShadow = true; bg.add(b);
      }
      // Cast-iron legs & armrests
      for (const lx of [-0.76, 0.76]) {
        const legF = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.08), ironMat);
        legF.position.set(lx, 0.23, 0.16); legF.castShadow = true; bg.add(legF);
        const legB = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.92, 0.08), ironMat);
        legB.position.set(lx, 0.46, -0.2); legB.castShadow = true; bg.add(legB);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, 0.42), ironMat);
        arm.position.set(lx, 0.62, -0.02); arm.castShadow = true; bg.add(arm);
      }
      bg.position.set(bx, 0, bz);
      bg.lookAt(21, 0, 0);
      grp.add(bg);
    });

    // 5. Festive Market Bunting Pennants strung near Oakhaven Square Entrance
    const pennantCols = [0xd9534f, 0xf0ad4e, 0x5cb85c, 0x428bca, 0xf7efe0];
    const flagGeo = new THREE.ConeGeometry(0.19, 0.38, 3);
    const ropeMat = new THREE.MeshBasicMaterial({ color: 0x5c4632 });
    const buntingFlags = [];
    const lines = [
      [new THREE.Vector3(12.2, 4.15, -3.8), new THREE.Vector3(12.2, 4.15, 3.8)],
      [new THREE.Vector3(15.2, 4.35, -6.6), new THREE.Vector3(26.8, 4.35, -6.6)]
    ];
    lines.forEach(([p0, p1], li) => {
      const segs = 9;
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const pos = new THREE.Vector3().lerpVectors(p0, p1, u);
        pos.y -= Math.sin(u * Math.PI) * 0.58;
        if (i < segs) {
          const fl = new THREE.Mesh(flagGeo, new THREE.MeshStandardMaterial({ color: pennantCols[(i + li * 2) % pennantCols.length], roughness: 0.85 }));
          fl.position.set(pos.x, pos.y - 0.16, pos.z);
          fl.rotation.x = Math.PI;
          fl.castShadow = true;
          grp.add(fl);
          buntingFlags.push({ m: fl, ph: i * 0.7 + li * 2.1 });
        }
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.032, 4, 4), ropeMat);
        dot.position.copy(pos); grp.add(dot);
      }
      // Subtle support poles at each end
      [p0, p1].forEach(pt => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, pt.y, 6), oakMat);
        pole.position.set(pt.x, pt.y * 0.5, pt.z); pole.castShadow = true; grp.add(pole);
      });
    });

    scene.add(grp);

    const colDay = new THREE.Color(0xfffdf8), colSunset = new THREE.Color(0xffc99e), colNight = new THREE.Color(0x2a3b5c), colRain = new THREE.Color(0x7c8a96);
    const timeEl = document.getElementById('day-time');
    const weatherEl = document.getElementById('weather-pill');
    let lastT = performance.now() * 0.001;

    function tickV11(now) {
      const t = now * 0.001, dt = Math.min(0.05, Math.max(0.001, t - lastT)); lastT = t;
      const isRain = weatherEl && weatherEl.textContent.trim().toLowerCase() === 'rain';
      let hr = 12;
      if (timeEl && timeEl.textContent) {
        const m = timeEl.textContent.match(/(\d{1,2}):\d{2}/);
        if (m) hr = parseInt(m[1], 10);
      }
      const targetCloud = isRain ? colRain : (hr >= 17 && hr <= 19) || (hr >= 5 && hr <= 7) ? colSunset : (hr >= 20 || hr < 5) ? colNight : colDay;
      cloudMat.color.lerp(targetCloud, Math.min(1, dt * 1.4));
      cloudMat.opacity = isRain ? 0.94 : (hr >= 20 || hr < 5) ? 0.52 : 0.86;
      mistMat.opacity = isRain ? 0.24 : (hr >= 17 || hr <= 7) ? 0.2 : 0.1;

      for (let i = 0; i < clouds.length; i++) {
        const c = clouds[i];
        c.g.position.x += dt * c.spd * (isRain ? 1.8 : 1.0);
        if (c.g.position.x > 105) c.g.position.x = -85;
        c.g.position.z = c.baseZ + Math.sin(t * 0.08 + c.ph) * 1.8;
      }
      const swayAmp = isRain ? 0.28 : 0.12;
      for (let i = 0; i < buntingFlags.length; i++) {
        const f = buntingFlags[i];
        f.m.rotation.z = Math.sin(t * 2.8 + f.ph) * swayAmp;
      }
      requestAnimationFrame(tickV11);
    }
    requestAnimationFrame(tickV11);
  }

  const origAdd = THREE.Scene.prototype.add;
  THREE.Scene.prototype.add = function (...args) {
    const res = origAdd.apply(this, args);
    if (!installed && this.isScene) {
      installed = 'pending';
      setTimeout(() => { installed = false; try { installV11(this); } catch (e) {} }, 90);
    }
    return res;
  };
})();
