(function () {
  if (typeof THREE === 'undefined' || !THREE.Scene) return;
  let installed = false;

  function makeHaloTex() {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(255,220,145,0.95)');
    g.addColorStop(0.35, 'rgba(255,176,78,0.42)');
    g.addColorStop(1, 'rgba(255,140,40,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  function installWorldV10(scene) {
    if (installed) return;
    installed = true;

    const grp = new THREE.Group();
    grp.name = 'oakhaven_world_v10';

    const graniteMat = new THREE.MeshStandardMaterial({ color: 0x7a7874, roughness: 0.86, metalness: 0.06 });
    const curb = new THREE.Mesh(new THREE.TorusGeometry(9.92, 0.16, 8, 48), graniteMat);
    curb.rotation.x = Math.PI / 2; curb.position.set(21, 0.07, 0);
    curb.receiveShadow = true; curb.castShadow = true; grp.add(curb);

    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(3.55, 0.09, 6, 36), graniteMat);
    innerRing.rotation.x = Math.PI / 2; innerRing.position.set(21, 0.045, 0);
    innerRing.receiveShadow = true; grp.add(innerRing);

    const bronzeMat = new THREE.MeshStandardMaterial({ color: 0x3a322a, roughness: 0.42, metalness: 0.72 });
    const glowMat = new THREE.MeshStandardMaterial({ color: 0xffe4a8, emissive: 0xffa838, emissiveIntensity: 0.9, roughness: 0.25 });
    const haloTex = makeHaloTex();
    const haloMats = [];
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      const bx = 21 + Math.cos(ang) * 9.88, bz = Math.sin(ang) * 9.88;
      if (bx < 12.2 && Math.abs(bz) < 2.3) continue;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.115, 0.82, 8), bronzeMat);
      post.position.set(bx, 0.41, bz); post.castShadow = true; post.receiveShadow = true; grp.add(post);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.07, 8), bronzeMat);
      cap.position.set(bx, 0.94, bz); cap.castShadow = true; grp.add(cap);
      const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.14, 8), glowMat);
      bulb.position.set(bx, 0.84, bz); grp.add(bulb);
      const hm = new THREE.SpriteMaterial({ map: haloTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.25 });
      const sp = new THREE.Sprite(hm);
      sp.position.set(bx, 0.86, bz); sp.scale.set(1.15, 1.15, 1);
      grp.add(sp); haloMats.push(hm);
    }

    const stoneGeo = new THREE.BoxGeometry(0.92, 0.11, 0.28);
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x8f887d, roughness: 0.9, metalness: 0.03 });
    for (let x = -0.8; x <= 11.2; x += 1.25) {
      for (const sz of [-1.86, 1.86]) {
        const st = new THREE.Mesh(stoneGeo, stoneMat);
        st.position.set(x, 0.045, sz); st.rotation.y = Math.sin(x * 7.3 + sz) * 0.06;
        st.receiveShadow = true; st.castShadow = true; grp.add(st);
      }
    }

    const barrelMat = new THREE.MeshStandardMaterial({ color: 0x6b4426, roughness: 0.86 });
    const hoopMat = new THREE.MeshStandardMaterial({ color: 0x3b3834, roughness: 0.5, metalness: 0.65 });
    const leafCols = [0x2f6e33, 0x3f8b3e, 0x56a44a];
    const bloomCols = [0xf59e0b, 0xec4899, 0xfef08a, 0x93c5fd];
    [[12.6, -2.5], [12.6, 2.5], [27.4, -3.1], [27.4, 3.1]].forEach(([px, pz], idx) => {
      const pg = new THREE.Group();
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.4, 0.68, 12), barrelMat);
      b.position.y = 0.34; b.castShadow = true; b.receiveShadow = true; pg.add(b);
      for (const hy of [0.16, 0.52]) {
        const hp = new THREE.Mesh(new THREE.TorusGeometry(hy === 0.16 ? 0.42 : 0.45, 0.022, 6, 16), hoopMat);
        hp.rotation.x = Math.PI / 2; hp.position.y = hy; pg.add(hp);
      }
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 + idx;
        const lf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), new THREE.MeshStandardMaterial({ color: leafCols[k % 3], roughness: 0.78 }));
        lf.position.set(Math.cos(a) * 0.2, 0.78 + (k % 2) * 0.08, Math.sin(a) * 0.2); lf.castShadow = true; pg.add(lf);
      }
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2 + 0.5;
        const fl = new THREE.Mesh(new THREE.SphereGeometry(0.065, 6, 6), new THREE.MeshStandardMaterial({ color: bloomCols[(k + idx) % bloomCols.length], roughness: 0.5 }));
        fl.position.set(Math.cos(a) * 0.26, 0.94, Math.sin(a) * 0.26); pg.add(fl);
      }
      pg.position.set(px, 0, pz); grp.add(pg);
    });

    const DROP_COUNT = 180;
    const dropGeo = new THREE.SphereGeometry(0.048, 6, 6);
    const dropMat = new THREE.MeshStandardMaterial({ color: 0xccf4ff, emissive: 0x38bdf8, emissiveIntensity: 0.25, roughness: 0.08, metalness: 0.15, transparent: true, opacity: 0.88 });
    const drops = new THREE.InstancedMesh(dropGeo, dropMat, DROP_COUNT);
    drops.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    grp.add(drops);
    const dropData = [];
    for (let i = 0; i < DROP_COUNT; i++) {
      const nozzle = i % 8, isCrown = i % 10 === 0;
      dropData.push({
        ang: (nozzle / 8) * Math.PI * 2 + (Math.random() - 0.5) * 0.16,
        phase: Math.random(),
        spd: isCrown ? 0.88 + Math.random() * 0.14 : 0.95 + Math.random() * 0.22,
        rOut: isCrown ? 0.42 + Math.random() * 0.18 : 1.05 + Math.random() * 0.22,
        hPeak: isCrown ? 1.15 : 0.72 + Math.random() * 0.14,
        y0: isCrown ? 2.18 : 1.66, y1: isCrown ? 1.25 : 0.44
      });
    }

    const SPLASH_COUNT = 28;
    const splashGeo = new THREE.RingGeometry(0.08, 0.125, 16);
    const splashMat = new THREE.MeshBasicMaterial({ color: 0xc8ebff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
    const splashes = [];
    for (let i = 0; i < SPLASH_COUNT; i++) {
      const m = new THREE.Mesh(splashGeo, splashMat.clone());
      m.rotation.x = -Math.PI / 2;
      const ang = Math.random() * Math.PI * 2, rad = 3.8 + Math.random() * 5.6;
      m.position.set(21 + Math.cos(ang) * rad, 0.042, Math.sin(ang) * rad);
      grp.add(m); splashes.push({ mesh: m, phase: Math.random(), spd: 1.3 + Math.random() * 0.8 });
    }

    scene.add(grp);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
    let lastT = performance.now() * 0.001;
    const weatherEl = document.getElementById('weather-pill');
    const timeEl = document.getElementById('day-time');

    function animateV10(now) {
      const t = now * 0.001, dt = Math.min(0.05, Math.max(0.001, t - lastT)); lastT = t;
      for (let i = 0; i < DROP_COUNT; i++) {
        const d = dropData[i], u = (d.phase + t * d.spd) % 1, r = 0.18 + u * d.rOut;
        const y = d.y0 * (1 - u) + d.y1 * u + 4 * d.hPeak * u * (1 - u);
        p.set(21 + Math.cos(d.ang) * r, y, Math.sin(d.ang) * r);
        const sc = 0.72 + Math.sin(u * Math.PI) * 0.55;
        s.set(sc * 0.88, sc * 1.18, sc * 0.88);
        m4.compose(p, q, s); drops.setMatrixAt(i, m4);
      }
      drops.instanceMatrix.needsUpdate = true;

      let isDusk = false;
      if (timeEl && timeEl.textContent) {
        const m = timeEl.textContent.match(/(\d{1,2}):\d{2}/);
        if (m) { const hr = parseInt(m[1], 10); isDusk = hr >= 18 || hr < 6; }
      }
      const targetGlow = isDusk ? 1.45 : 0.25;
      glowMat.emissiveIntensity += (targetGlow - glowMat.emissiveIntensity) * Math.min(1, dt * 2.5);
      const targetHalo = isDusk ? 0.55 : 0.06;
      for (let i = 0; i < haloMats.length; i++) haloMats[i].opacity += (targetHalo - haloMats[i].opacity) * Math.min(1, dt * 2.5);

      const isRain = weatherEl && weatherEl.textContent.trim().toLowerCase() === 'rain';
      for (let i = 0; i < splashes.length; i++) {
        const sp = splashes[i];
        if (!isRain) { sp.mesh.material.opacity = 0; continue; }
        const u = (sp.phase + t * sp.spd) % 1, sc = 0.5 + u * 2.4;
        sp.mesh.scale.set(sc, sc, 1); sp.mesh.material.opacity = (1 - u) * 0.58;
      }
      requestAnimationFrame(animateV10);
    }
    requestAnimationFrame(animateV10);
  }

  const origAdd = THREE.Scene.prototype.add;
  THREE.Scene.prototype.add = function (...args) {
    const res = origAdd.apply(this, args);
    if (!installed && this.isScene) {
      installed = 'pending';
      setTimeout(() => { installed = false; try { installWorldV10(this); } catch (e) {} }, 60);
    }
    return res;
  };
})();
