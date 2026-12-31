(function () {
  if (typeof THREE === 'undefined' || !THREE.Scene) return;
  let installed = false;

  function makeGlowTex() {
    const cv = document.createElement('canvas');
    cv.width = 64; cv.height = 64;
    const ctx = cv.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(255,190,85,0.95)');
    g.addColorStop(0.45, 'rgba(255,115,35,0.45)');
    g.addColorStop(1, 'rgba(255,80,10,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(cv);
  }

  function installV17(scene) {
    if (installed) return;
    installed = true;

    const grp = new THREE.Group();
    grp.name = 'verdant_orchard_v17';

    const barkMat = new THREE.MeshStandardMaterial({ color: 0x5d4330, roughness: 0.92 });
    const leafDark = new THREE.MeshStandardMaterial({ color: 0x346636, roughness: 0.85 });
    const leafLight = new THREE.MeshStandardMaterial({ color: 0x4c8a42, roughness: 0.82 });
    const appleMat = new THREE.MeshStandardMaterial({ color: 0xd6342b, roughness: 0.34, metalness: 0.08 });
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x7d8285, roughness: 0.94 });
    const mossMat = new THREE.MeshStandardMaterial({ color: 0x507d44, roughness: 0.9 });
    const logMat = new THREE.MeshStandardMaterial({ color: 0x4a3222, roughness: 0.94 });

    // 1. Brookside Apple Orchard (east of arched footbridge: x = 39.5..46.5, z = -9..9)
    const orchardCoords = [
      [40.2, -7.2], [45.2, -5.8], [41.0, -1.6],
      [46.0, 2.2], [40.4, 6.4], [45.5, 8.2]
    ];
    orchardCoords.forEach(([ox, oz], idx) => {
      const tg = new THREE.Group();
      tg.position.set(ox, 0, oz);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.38, 2.4, 8), barkMat);
      trunk.position.y = 1.2; trunk.castShadow = true; trunk.receiveShadow = true; tg.add(trunk);
      // Multi-tier foliage crown
      [[0, 3.05, 0, 1.55, leafDark], [-0.75, 2.75, 0.45, 1.05, leafLight], [0.78, 2.85, -0.35, 1.12, leafLight], [0.15, 3.7, 0.25, 0.98, leafLight]].forEach(([x, y, z, r, m]) => {
        const cr = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), m);
        cr.position.set(x, y, z); cr.scale.set(1.08, 0.86, 1.04); cr.castShadow = true; cr.receiveShadow = true; tg.add(cr);
      });
      // Ripe red apples nestled in canopy
      for (let a = 0; a < 7; a++) {
        const ang = (a / 7) * Math.PI * 2 + idx * 0.6;
        const ap = new THREE.Mesh(new THREE.SphereGeometry(0.11, 7, 6), appleMat);
        ap.position.set(Math.cos(ang) * 1.18, 2.55 + (a % 3) * 0.45, Math.sin(ang) * 1.12);
        tg.add(ap);
      }
      // 2 fallen apples beneath each tree
      for (let f = 0; f < 2; f++) {
        const fa = new THREE.Mesh(new THREE.SphereGeometry(0.1, 7, 6), appleMat);
        fa.position.set((f === 0 ? -0.9 : 1.05), 0.08, (f === 0 ? 0.65 : -0.7));
        tg.add(fa);
      }
      grp.add(tg);
    });

    // 2. Riverside Stone Campfire Ring & Seating Logs at (30.2, 0, 7.6)
    const cf = new THREE.Group();
    cf.position.set(30.2, 0, 7.6);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), stoneMat);
      st.position.set(Math.cos(a) * 0.82, 0.14, Math.sin(a) * 0.82);
      st.scale.set(1.15, 0.72, 1.0); st.rotation.y = a; st.castShadow = true; cf.add(st);
    }
    const ash = new THREE.Mesh(new THREE.CircleGeometry(0.68, 12), new THREE.MeshStandardMaterial({ color: 0x383432, roughness: 0.98 }));
    ash.rotation.x = -Math.PI / 2; ash.position.y = 0.04; cf.add(ash);
    for (let i = 0; i < 3; i++) {
      const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.95, 6), logMat);
      lg.position.set(0, 0.24, 0); lg.rotation.set(0.75, i * 2.1, 0.25); lg.castShadow = true; cf.add(lg);
    }
    const flameOuterMat = new THREE.MeshBasicMaterial({ color: 0xff6e1a, transparent: true, opacity: 0.92 });
    const flameInnerMat = new THREE.MeshBasicMaterial({ color: 0xffdf59, transparent: true, opacity: 0.96 });
    const flameOuter = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.78, 7), flameOuterMat);
    flameOuter.position.y = 0.54; cf.add(flameOuter);
    const flameInner = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.52, 6), flameInnerMat);
    flameInner.position.y = 0.44; cf.add(flameInner);
    const fireHaloMat = new THREE.SpriteMaterial({
      map: makeGlowTex(), transparent: true, opacity: 0.45,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const fireHalo = new THREE.Sprite(fireHaloMat);
    fireHalo.position.y = 0.65; fireHalo.scale.set(3.2, 3.2, 1); cf.add(fireHalo);
    // 2 rustic seating logs facing the campfire
    [[-1.8, -0.2, 0.2], [1.85, 0.35, -0.35]].forEach(([lx, lz, ry]) => {
      const bench = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 1.9, 8), barkMat);
      bench.rotation.z = Math.PI / 2; bench.rotation.y = Math.PI / 2 + ry;
      bench.position.set(lx, 0.22, lz); bench.castShadow = true; bench.receiveShadow = true; cf.add(bench);
    });
    // Rising smoke wisps
    const smokePuffs = [];
    for (let i = 0; i < 6; i++) {
      const sm = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.22, 0),
        new THREE.MeshBasicMaterial({ color: 0xd0d4d8, transparent: true, opacity: 0.26, depthWrite: false })
      );
      cf.add(sm);
      smokePuffs.push({ m: sm, ph: i / 6 });
    }
    grp.add(cf);

    // 3. Mossy Low Stone Garden Wall behind the Homestead (-6.5..2.5, 0, -9.2)
    for (let i = 0; i < 12; i++) {
      const wx = -6.2 + i * 0.78;
      const blk = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.56 + (i % 3) * 0.1, 0.52), i % 3 === 0 ? mossMat : stoneMat);
      blk.position.set(wx, 0.28, -9.2 + Math.sin(i * 0.7) * 0.12);
      blk.castShadow = true; blk.receiveShadow = true; grp.add(blk);
    }

    // 4. Forest Floor Toadstool Clusters (18 mushrooms)
    const capRed = new THREE.MeshStandardMaterial({ color: 0xc93b32, roughness: 0.7 });
    const capTan = new THREE.MeshStandardMaterial({ color: 0xc99659, roughness: 0.78 });
    const stemMat = new THREE.MeshStandardMaterial({ color: 0xf2eadf, roughness: 0.9 });
    for (let i = 0; i < 18; i++) {
      const mg = new THREE.Group();
      const sc = 0.75 + (i % 3) * 0.26;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045 * sc, 0.06 * sc, 0.22 * sc, 6), stemMat);
      stem.position.y = 0.11 * sc; mg.add(stem);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.14 * sc, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.55), i % 2 === 0 ? capRed : capTan);
      cap.position.y = 0.21 * sc; cap.castShadow = true; mg.add(cap);
      const mx = i < 9 ? -10 + ((i * 3.1) % 16) : 37.5 + ((i * 2.7) % 10);
      const mz = i < 9 ? -8 + ((i * 4.3) % 17) : -9 + ((i * 3.9) % 18);
      mg.position.set(mx, 0, mz);
      grp.add(mg);
    }

    // 5. Winding Flagstone Trail linking East Plaza (29.8, 0, 0) -> Bridge -> Orchard (39.5, 0, 0)
    [
      [29.6, 0.1], [30.6, -0.1], [38.2, 0.05], [39.3, -0.2], [40.4, 0.15]
    ].forEach(([sx, sz], i) => {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.065, 7), stoneMat);
      st.position.set(sx, 0.028, sz); st.rotation.y = i * 0.85; st.receiveShadow = true; grp.add(st);
    });

    scene.add(grp);

    const timeEl = document.getElementById('day-time');
    function tickV17(now) {
      const t = now * 0.001;
      let hr = 12;
      if (timeEl && timeEl.textContent) {
        const m = timeEl.textContent.match(/(\d{1,2}):\d{2}/);
        if (m) hr = parseInt(m[1], 10);
      }
      const nightGlow = (hr >= 18 || hr <= 6) ? 1.0 : (hr === 17 || hr === 7) ? 0.65 : 0.35;
      const flick = 0.88 + Math.sin(t * 14.3) * 0.12 + Math.cos(t * 21.7) * 0.08;
      flameOuter.scale.set(0.92 + Math.sin(t * 11) * 0.08, flick, 0.92 + Math.cos(t * 13) * 0.08);
      flameInner.scale.set(0.95, 0.86 + Math.sin(t * 18) * 0.16, 0.95);
      fireHaloMat.opacity = nightGlow * (0.48 + Math.sin(t * 9.5) * 0.08);
      fireHalo.scale.setScalar(2.9 + nightGlow * 1.1 + Math.sin(t * 7.2) * 0.18);
      for (let i = 0; i < smokePuffs.length; i++) {
        const sp = smokePuffs[i];
        const u = (t * 0.28 + sp.ph) % 1;
        sp.m.position.set(Math.sin(u * 4.5 + i) * 0.28, 0.85 + u * 2.9, Math.cos(u * 3.1 + i) * 0.18);
        sp.m.scale.setScalar(0.65 + u * 1.45);
        sp.m.material.opacity = (1 - u) * 0.24;
      }
      requestAnimationFrame(tickV17);
    }
    requestAnimationFrame(tickV17);
  }

  const origAdd = THREE.Scene.prototype.add;
  THREE.Scene.prototype.add = function (...args) {
    const res = origAdd.apply(this, args);
    if (!installed && this.isScene) {
      installed = 'pending';
      setTimeout(() => { installed = false; try { installV17(this); } catch (e) {} }, 165);
    }
    return res;
  };
})();
