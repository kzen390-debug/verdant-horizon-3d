(function () {
  if (typeof THREE === 'undefined' || !THREE.Scene) return;
  let installed = false;

  function installV24(scene) {
    if (installed) return;
    installed = true;

    const grp = new THREE.Group();
    grp.name = 'verdant_farm_greenhouse_v24';

    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x868379, roughness: 0.92, metalness: 0.04 });
    const cedarMat = new THREE.MeshStandardMaterial({ color: 0x6b4128, roughness: 0.84 });
    const oakMat = new THREE.MeshStandardMaterial({ color: 0x8f623c, roughness: 0.8 });
    const barkMat = new THREE.MeshStandardMaterial({ color: 0x5c422c, roughness: 0.92 });
    const logEndMat = new THREE.MeshStandardMaterial({ color: 0xd9be93, roughness: 0.85 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xbce6f5,
      roughness: 0.14,
      metalness: 0.12,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const growGlowMat = new THREE.MeshBasicMaterial({
      color: 0xffd27a,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    // 1. Homestead Glass & Timber Conservatory Greenhouse (-11.2, 0, 2.2)
    const gh = new THREE.Group();
    gh.position.set(-11.2, 0, 2.2);
    const W = 3.8, D = 5.0, H = 2.35;

    const base = new THREE.Mesh(new THREE.BoxGeometry(W + 0.25, 0.52, D + 0.25), stoneMat);
    base.position.y = 0.26;
    base.castShadow = true;
    base.receiveShadow = true;
    gh.add(base);

    const xs = [-W / 2, W / 2];
    const zs = [-D / 2, -D / 6, D / 6, D / 2];
    xs.forEach(px => {
      zs.forEach(pz => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, H, 0.14), cedarMat);
        post.position.set(px, 0.52 + H / 2, pz);
        post.castShadow = true;
        gh.add(post);
      });
    });

    [-W / 2, W / 2].forEach(px => {
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, D + 0.1), cedarMat);
      plate.position.set(px, 0.52 + H, 0);
      gh.add(plate);
    });
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, D + 0.24), cedarMat);
    ridge.position.set(0, 0.52 + H + 1.15, 0);
    gh.add(ridge);

    const sideGlassL = new THREE.Mesh(new THREE.PlaneGeometry(D, H), glassMat);
    sideGlassL.rotation.y = Math.PI / 2;
    sideGlassL.position.set(-W / 2, 0.52 + H / 2, 0);
    gh.add(sideGlassL);
    const sideGlassR = sideGlassL.clone();
    sideGlassR.position.x = W / 2;
    gh.add(sideGlassR);
    const backGlass = new THREE.Mesh(new THREE.PlaneGeometry(W, H), glassMat);
    backGlass.position.set(0, 0.52 + H / 2, -D / 2);
    gh.add(backGlass);
    const frontGlass = new THREE.Mesh(new THREE.PlaneGeometry(W, H), glassMat);
    frontGlass.position.set(0, 0.52 + H / 2, D / 2);
    gh.add(frontGlass);

    const slopeLen = Math.hypot(W / 2 + 0.16, 1.15);
    const slopeAng = Math.atan2(1.15, W / 2 + 0.16);
    [-1, 1].forEach(side => {
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(slopeLen, D + 0.2), glassMat);
      pane.rotation.x = -Math.PI / 2;
      pane.rotation.y = -side * slopeAng;
      pane.position.set(side * (W / 4 + 0.04), 0.52 + H + 0.58, 0);
      gh.add(pane);
      zs.forEach(pz => {
        const rafter = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.09, 0.09), cedarMat);
        rafter.rotation.z = -side * slopeAng;
        rafter.position.set(side * (W / 4 + 0.04), 0.52 + H + 0.58, pz);
        gh.add(rafter);
      });
    });

    const potMat = new THREE.MeshStandardMaterial({ color: 0xb85e3a, roughness: 0.88 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x3d8a45, roughness: 0.8 });
    [-1.05, 1.05].forEach(bx => {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 3.8), oakMat);
      bench.position.set(bx, 1.18, 0);
      bench.castShadow = true;
      gh.add(bench);
      for (let i = -2; i <= 2; i++) {
        const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.11, 0.22, 7), potMat);
        pot.position.set(bx, 1.35, i * 0.72);
        gh.add(pot);
        const plant = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18 + (Math.abs(i) % 2) * 0.04, 0), leafMat);
        plant.position.set(bx, 1.56, i * 0.72);
        gh.add(plant);
      }
    });

    const growHalo = new THREE.Mesh(new THREE.SphereGeometry(1.45, 10, 8), growGlowMat);
    growHalo.position.set(0, 2.2, 0);
    gh.add(growHalo);
    const ghLight = new THREE.PointLight(0xffcb70, 0, 10);
    ghLight.position.set(0, 2.25, 0);
    gh.add(ghLight);
    grp.add(gh);

    // 2. Cozy Pumpkin Patch (-7.8..-5.2, 0, 6.2..8.6)
    const pumpMat = new THREE.MeshStandardMaterial({ color: 0xde6e1e, roughness: 0.76 });
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x4b6329, roughness: 0.9 });
    [[-7.4, 6.4, 1.05], [-6.2, 6.8, 0.88], [-5.3, 6.5, 1.12], [-7.1, 7.9, 0.92], [-5.8, 8.2, 1.0], [-6.4, 7.4, 0.75]].forEach(([px, pz, sc], i) => {
      const pg = new THREE.Group();
      pg.position.set(px, 0, pz);
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.32 * sc, 9, 7), pumpMat);
      body.scale.set(1.12, 0.76, 1.08);
      body.position.y = 0.22 * sc;
      body.castShadow = true;
      body.receiveShadow = true;
      pg.add(body);
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * sc, 0.055 * sc, 0.16 * sc, 5), stemMat);
      st.position.set(0, 0.48 * sc, 0);
      st.rotation.z = Math.sin(i * 1.7) * 0.25;
      pg.add(st);
      const leaf = new THREE.Mesh(new THREE.CircleGeometry(0.28 * sc, 6), leafMat);
      leaf.rotation.x = -Math.PI / 2;
      leaf.position.set(0.34 * sc, 0.04, 0.16 * sc);
      pg.add(leaf);
      grp.add(pg);
    });

    // 3. Stacked Firewood Shelter beside Rear Stone Wall (-3.4, 0, -8.2)
    const ws = new THREE.Group();
    ws.position.set(-3.4, 0, -8.2);
    [[-0.95, -0.45], [0.95, -0.45], [-0.95, 0.45], [0.95, 0.45]].forEach(([px, pz]) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, pz < 0 ? 1.45 : 1.25, 0.1), cedarMat);
      p.position.set(px, pz < 0 ? 0.725 : 0.625, pz);
      p.castShadow = true;
      ws.add(p);
    });
    const wRoof = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.09, 1.22), oakMat);
    wRoof.position.set(0, 1.38, 0);
    wRoof.rotation.x = 0.2;
    wRoof.castShadow = true;
    ws.add(wRoof);
    const logGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.72, 7);
    logGeo.rotateX(Math.PI / 2);
    for (let row = 0; row < 3; row++) {
      const cols = 5 - (row % 2);
      for (let col = 0; col < cols; col++) {
        const lg = new THREE.Mesh(logGeo, barkMat);
        lg.position.set(-0.68 + col * 0.34 + (row % 2) * 0.17, 0.14 + row * 0.21, 0);
        lg.castShadow = true;
        ws.add(lg);
        const cap = new THREE.Mesh(new THREE.CircleGeometry(0.095, 7), logEndMat);
        cap.position.set(lg.position.x, lg.position.y, 0.365);
        ws.add(cap);
      }
    }
    grp.add(ws);

    scene.add(grp);

    const timeEl = document.getElementById('day-time');
    function tickV24() {
      let dusk = 0;
      if (timeEl) {
        const m = timeEl.textContent.match(/(\d{1,2}):(\d{2})/);
        if (m) {
          const hr = parseInt(m[1], 10) + parseInt(m[2], 10) / 60;
          if (hr >= 18 || hr < 6.0) dusk = 1;
          else if (hr >= 16.5) dusk = (hr - 16.5) / 1.5;
          else if (hr <= 7.0) dusk = (7.0 - hr);
        }
      }
      growGlowMat.opacity = dusk * 0.28;
      ghLight.intensity = dusk * 1.1;
      requestAnimationFrame(tickV24);
    }
    requestAnimationFrame(tickV24);
  }

  const origAdd = THREE.Scene.prototype.add;
  THREE.Scene.prototype.add = function (...args) {
    const res = origAdd.apply(this, args);
    if (!installed && this.isScene) {
      installed = 'pending';
      setTimeout(() => { installed = false; try { installV24(this); } catch (e) {} }, 280);
    }
    return res;
  };
})();
