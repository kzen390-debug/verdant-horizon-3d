(function () {
  if (typeof THREE === 'undefined' || !THREE.Scene) return;
  let installed = false;

  function installV12(scene) {
    if (installed) return;
    installed = true;

    const grp = new THREE.Group();
    grp.name = 'verdant_homestead_v12';

    const woodDark = new THREE.MeshStandardMaterial({ color: 0x5c3c24, roughness: 0.86 });
    const woodWarm = new THREE.MeshStandardMaterial({ color: 0x8b5d34, roughness: 0.8 });
    const cedarRoof = new THREE.MeshStandardMaterial({ color: 0x703929, roughness: 0.88 });
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x858a8e, roughness: 0.92 });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x2f3338, roughness: 0.45, metalness: 0.72 });
    const strawMat = new THREE.MeshStandardMaterial({ color: 0xd9b355, roughness: 0.96 });
    const canvasMat = new THREE.MeshStandardMaterial({ color: 0xf4ece0, roughness: 0.88, side: THREE.DoubleSide });
    const ropeMat = new THREE.MeshStandardMaterial({ color: 0x9c8256, roughness: 0.95 });

    // 1. Homestead Well Timber Canopy, Windlass & Bucket at (-5.8, 0, -3.2)
    const wellTop = new THREE.Group();
    wellTop.position.set(-5.8, 0, -3.2);
    for (const px of [-0.95, 0.95]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.95, 0.14), woodDark);
      post.position.set(px, 1.55, 0); post.castShadow = true; post.receiveShadow = true; wellTop.add(post);
      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.08), woodWarm);
      brace.position.set(px * 0.78, 2.22, 0); brace.rotation.z = px < 0 ? -0.68 : 0.68; wellTop.add(brace);
    }
    const roofG = new THREE.Group();
    roofG.position.set(0, 2.58, 0);
    for (const s of [-1, 1]) {
      const slope = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.11, 1.18), cedarRoof);
      slope.position.set(0, 0.2, s * 0.46); slope.rotation.x = s * 0.48;
      slope.castShadow = true; slope.receiveShadow = true; roofG.add(slope);
    }
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(2.52, 0.12, 0.16), woodDark);
    ridge.position.set(0, 0.48, 0); roofG.add(ridge);
    wellTop.add(roofG);
    // Windlass axle + crank + hanging rope & wooden bucket
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.82, 8), woodWarm);
    axle.rotation.z = Math.PI / 2; axle.position.set(0, 1.52, 0); wellTop.add(axle);
    const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.44, 10), ropeMat);
    coil.rotation.z = Math.PI / 2; coil.position.set(0, 1.52, 0); wellTop.add(coil);
    const ropeLine = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.68, 6), ropeMat);
    ropeLine.position.set(0.06, 1.18, 0); wellTop.add(ropeLine);
    const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.145, 0.28, 10), woodWarm);
    bucket.position.set(0.06, 0.88, 0); bucket.castShadow = true; wellTop.add(bucket);
    const bHoop = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.016, 6, 12), ironMat);
    bHoop.rotation.x = Math.PI / 2; bHoop.position.set(0.06, 0.96, 0); wellTop.add(bHoop);
    grp.add(wellTop);

    // 2. Rustic Homestead Windmill at (-12.5, 0, -10.5)
    const wm = new THREE.Group();
    wm.position.set(-12.5, 0, -10.5);
    wm.rotation.y = 0.55;
    const basePlinth = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.75, 1.8, 8), stoneMat);
    basePlinth.position.y = 0.9; basePlinth.castShadow = true; basePlinth.receiveShadow = true; wm.add(basePlinth);
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 2.18, 6.2, 8), woodWarm);
    tower.position.y = 4.9; tower.castShadow = true; tower.receiveShadow = true; wm.add(tower);
    for (const ty of [2.8, 5.2, 7.6]) {
      const band = new THREE.Mesh(new THREE.CylinderGeometry(1.38 + (8 - ty) * 0.14, 1.41 + (8 - ty) * 0.14, 0.18, 8), woodDark);
      band.position.y = ty; wm.add(band);
    }
    const cap = new THREE.Mesh(new THREE.ConeGeometry(1.78, 2.1, 8), cedarRoof);
    cap.position.y = 9.0; cap.castShadow = true; wm.add(cap);
    // Warm tower window
    const wmWinMat = new THREE.MeshStandardMaterial({ color: 0xffe0a3, emissive: 0xffb347, emissiveIntensity: 0.4, roughness: 0.3 });
    const wmWin = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.85, 0.12), wmWinMat);
    wmWin.position.set(0, 5.8, 1.65); wm.add(wmWin);
    const wmDoor = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.55, 0.18), woodDark);
    wmDoor.position.set(0, 0.78, 2.42); wm.add(wmDoor);
    // Rotating 4-blade canvas sails
    const hub = new THREE.Group();
    hub.position.set(0, 7.45, 1.72);
    const nose = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.46, 10), ironMat);
    nose.rotation.x = Math.PI / 2; hub.add(nose);
    for (let i = 0; i < 4; i++) {
      const arm = new THREE.Group();
      arm.rotation.z = i * Math.PI * 0.5;
      const spar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 4.35, 0.09), woodDark);
      spar.position.y = 2.18; spar.castShadow = true; arm.add(spar);
      const sail = new THREE.Mesh(new THREE.BoxGeometry(0.86, 3.25, 0.025), canvasMat);
      sail.position.set(0.46, 2.55, 0.03); sail.rotation.y = 0.18; sail.castShadow = true; arm.add(sail);
      for (const ry of [1.2, 1.9, 2.6, 3.3, 4.0]) {
        const rung = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.05, 0.05), woodWarm);
        rung.position.set(0.44, ry, 0.04); arm.add(rung);
      }
      hub.add(arm);
    }
    wm.add(hub);
    grp.add(wm);

    // 3. Homestead East Gate Lantern Posts + Stepping Stones (x = 4.4, z = -1.6 / 2.2)
    const glowMat = new THREE.MeshStandardMaterial({ color: 0xffe6b0, emissive: 0xffaa33, emissiveIntensity: 0.7, roughness: 0.25 });
    const haloTexCanvas = document.createElement('canvas');
    haloTexCanvas.width = 64; haloTexCanvas.height = 64;
    const hctx = haloTexCanvas.getContext('2d');
    const hgrad = hctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    hgrad.addColorStop(0, 'rgba(255,210,120,0.95)'); hgrad.addColorStop(1, 'rgba(255,150,40,0)');
    hctx.fillStyle = hgrad; hctx.fillRect(0, 0, 64, 64);
    const gateHaloMat = new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(haloTexCanvas), transparent: true, opacity: 0.15,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const gatePosts = [[4.4, -1.6], [4.4, 2.2]];
    gatePosts.forEach(([gx, gz]) => {
      const pg = new THREE.Group();
      pg.position.set(gx, 0, gz);
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.85, 0.24), woodDark);
      p.position.y = 0.925; p.castShadow = true; p.receiveShadow = true; pg.add(p);
      const capB = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.1, 0.34), woodWarm);
      capB.position.y = 1.88; pg.add(capB);
      const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.2), glowMat);
      lantern.position.y = 2.08; pg.add(lantern);
      const topHat = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.14, 4), ironMat);
      topHat.position.y = 2.27; topHat.rotation.y = Math.PI / 4; pg.add(topHat);
      const sp = new THREE.Sprite(gateHaloMat); sp.position.y = 2.1; sp.scale.set(2.1, 2.1, 1); pg.add(sp);
      grp.add(pg);
    });
    // Flagstone stepping stones leading through the Homestead gate
    const stepCoords = [[4.2, 0.2], [3.3, 0.4], [2.4, 0.25], [1.5, 0.35], [5.1, 0.1]];
    stepCoords.forEach(([sx, sz], idx) => {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.42 + (idx % 2) * 0.08, 0.46, 0.07, 7), stoneMat);
      st.position.set(sx, 0.025, sz); st.rotation.y = idx * 0.9; st.receiveShadow = true; grp.add(st);
    });

    // 4. Shipping Bin Crates & Homestead Hay Bales
    const cratePos = [[5.85, 0.26, -4.55, 0.52, 0.2], [5.85, 0.22, -5.2, 0.44, -0.35], [5.82, 0.7, -4.58, 0.38, 0.6]];
    cratePos.forEach(([cx, cy, cz, sz, ry]) => {
      const cr = new THREE.Mesh(new THREE.BoxGeometry(sz, sz, sz), woodWarm);
      cr.position.set(cx, cy, cz); cr.rotation.y = ry; cr.castShadow = true; cr.receiveShadow = true; grp.add(cr);
    });
    const bales = [[-7.6, 0.35, -1.2, 0.1], [-7.55, 0.35, -0.15, -0.15], [-7.6, 0.98, -0.68, 0.4]];
    bales.forEach(([bx, by, bz, ry]) => {
      const bl = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.68, 0.72), strawMat);
      bl.position.set(bx, by, bz); bl.rotation.y = ry; bl.castShadow = true; bl.receiveShadow = true; grp.add(bl);
    });

    // 5. Rustic Homestead Scarecrow at (-4.8, 0, 5.1)
    const sc = new THREE.Group();
    sc.position.set(-4.8, 0, 5.1); sc.rotation.y = 0.75;
    const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.065, 2.05, 7), woodDark);
    stake.position.y = 1.02; stake.castShadow = true; sc.add(stake);
    const armBar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.55, 7), woodDark);
    armBar.rotation.z = Math.PI / 2; armBar.position.y = 1.48; armBar.castShadow = true; sc.add(armBar);
    const coat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.32), new THREE.MeshStandardMaterial({ color: 0xb84a39, roughness: 0.92 }));
    coat.position.y = 1.32; coat.castShadow = true; sc.add(coat);
    const scHead = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), new THREE.MeshStandardMaterial({ color: 0xe3caa0, roughness: 0.95 }));
    scHead.position.y = 1.88; scHead.castShadow = true; sc.add(scHead);
    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.05, 12), strawMat);
    hatBrim.position.y = 2.05; hatBrim.castShadow = true; sc.add(hatBrim);
    const hatTop = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.36, 10), strawMat);
    hatTop.position.y = 2.24; hatTop.castShadow = true; sc.add(hatTop);
    grp.add(sc);

    scene.add(grp);

    const timeEl = document.getElementById('day-time');
    const weatherEl = document.getElementById('weather-pill');
    let lastT = performance.now() * 0.001;

    function tickV12(now) {
      const t = now * 0.001, dt = Math.min(0.05, Math.max(0.001, t - lastT)); lastT = t;
      const isRain = weatherEl && weatherEl.textContent.trim().toLowerCase() === 'rain';
      let hr = 12;
      if (timeEl && timeEl.textContent) {
        const m = timeEl.textContent.match(/(\d{1,2}):\d{2}/);
        if (m) hr = parseInt(m[1], 10);
      }
      const nightGlow = (hr >= 18 || hr <= 6) ? 1.0 : (hr === 17 || hr === 7) ? 0.55 : 0.08;
      hub.rotation.z -= dt * (isRain ? 1.35 : 0.48);
      sc.rotation.z = Math.sin(t * 1.9) * (isRain ? 0.055 : 0.022);
      glowMat.emissiveIntensity = 0.25 + nightGlow * 1.15;
      wmWinMat.emissiveIntensity = 0.15 + nightGlow * 0.95;
      gateHaloMat.opacity = nightGlow * 0.42;
      requestAnimationFrame(tickV12);
    }
    requestAnimationFrame(tickV12);
  }

  const origAdd = THREE.Scene.prototype.add;
  THREE.Scene.prototype.add = function (...args) {
    const res = origAdd.apply(this, args);
    if (!installed && this.isScene) {
      installed = 'pending';
      setTimeout(() => { installed = false; try { installV12(this); } catch (e) {} }, 105);
    }
    return res;
  };
})();
