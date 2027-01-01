(function () {
  if (typeof THREE === 'undefined' || !THREE.Scene) return;
  let installed = false;

  function installV22(scene) {
    if (installed) return;
    installed = true;

    const grp = new THREE.Group();
    grp.name = 'verdant_pond_watermill_v22';

    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x7e7b72, roughness: 0.93, metalness: 0.04 });
    const stoneWetMat = new THREE.MeshStandardMaterial({ color: 0x5f5d57, roughness: 0.65, metalness: 0.08 });
    const woodDark = new THREE.MeshStandardMaterial({ color: 0x593923, roughness: 0.85 });
    const woodWarm = new THREE.MeshStandardMaterial({ color: 0x8a5c38, roughness: 0.82 });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x31363c, roughness: 0.45, metalness: 0.78 });
    const foamMat = new THREE.MeshBasicMaterial({ color: 0xf0f8ff, transparent: true, opacity: 0.55, depthWrite: false });

    // 1. Undershot Timber Watermill Wheel & Stone Pier at Oakhaven Brook (33.3, 0, -9.2)
    const mill = new THREE.Group();
    mill.position.set(32.5, 0, -9.2);

    const pier = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.6, 2.8), stoneMat);
    pier.position.set(-0.6, 1.3, 0);
    pier.castShadow = true;
    pier.receiveShadow = true;
    mill.add(pier);

    const pierCap = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.22, 3.0), stoneWetMat);
    pierCap.position.set(-0.6, 2.68, 0);
    mill.add(pierCap);

    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.9, 8), ironMat);
    axle.rotation.z = Math.PI / 2;
    axle.position.set(0.6, 1.45, 0);
    mill.add(axle);

    const wheel = new THREE.Group();
    wheel.position.set(1.22, 1.45, 0);
    const rimL = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.08, 6, 18), woodDark);
    rimL.rotation.y = Math.PI / 2;
    rimL.position.x = -0.32;
    wheel.add(rimL);
    const rimR = rimL.clone();
    rimR.position.x = 0.32;
    wheel.add(rimR);

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.84, 0.12), woodWarm);
      spoke.rotation.x = a;
      if (i < 6) wheel.add(spoke);

      const paddle = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 0.32), woodWarm);
      paddle.position.set(0, Math.cos(a) * 1.48, Math.sin(a) * 1.48);
      paddle.rotation.x = -a;
      paddle.castShadow = true;
      wheel.add(paddle);
    }
    mill.add(wheel);

    const foamDiscs = [];
    for (let i = 0; i < 4; i++) {
      const f = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.42, 12), foamMat.clone());
      f.rotation.x = -Math.PI / 2;
      f.position.set(1.22, 0.06, -0.4 + i * 0.38);
      mill.add(f);
      foamDiscs.push({ m: f, ph: i * 1.5 });
    }
    grp.add(mill);

    // 2. Two Swimming Mallard Ducks along Oakhaven Brook
    const ducks = [];
    const duckSpecs = [
      { cx: 34.4, cz: 3.4, rz: 2.3, rx: 0.65, spd: 0.42, ph: 0.0 },
      { cx: 34.6, cz: -3.2, rz: 2.0, rx: 0.55, spd: 0.36, ph: 2.8 }
    ];
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x6f6254, roughness: 0.88 });
    const headMat = new THREE.MeshStandardMaterial({ color: 0x1d6a49, roughness: 0.6 });
    const billMat = new THREE.MeshStandardMaterial({ color: 0xf2b724, roughness: 0.55 });
    const breastMat = new THREE.MeshStandardMaterial({ color: 0xeae4d6, roughness: 0.9 });

    duckSpecs.forEach((d, idx) => {
      const dg = new THREE.Group();
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), bodyMat);
      body.scale.set(0.85, 0.65, 1.35);
      body.position.y = 0.1;
      dg.add(body);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 5, 10), breastMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, 0.24, 0.18);
      dg.add(collar);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), headMat);
      head.position.set(0, 0.3, 0.22);
      dg.add(head);
      const bill = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 5), billMat);
      bill.rotation.x = Math.PI / 2;
      bill.position.set(0, 0.28, 0.35);
      dg.add(bill);
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 4), bodyMat);
      tail.rotation.x = -0.8;
      tail.position.set(0, 0.16, -0.26);
      dg.add(tail);

      const ripple = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.32, 14), foamMat.clone());
      ripple.rotation.x = -Math.PI / 2;
      ripple.position.y = 0.04;
      dg.add(ripple);

      grp.add(dg);
      ducks.push({ g: dg, ripple, ...d });
    });

    // 3. Natural River Stepping-Stone Crossing south of Campfire (34.5, 0, 10.6)
    [-1.65, -0.82, 0.02, 0.86, 1.7].forEach((ox, i) => {
      const s = new THREE.Mesh(
        new THREE.CylinderGeometry(0.36 + (i % 2) * 0.06, 0.42, 0.16, 7),
        i % 2 === 0 ? stoneWetMat : stoneMat
      );
      s.position.set(34.5 + ox, 0.06, 10.6 + Math.sin(i * 1.1) * 0.22);
      s.rotation.y = i * 0.8;
      s.receiveShadow = true;
      grp.add(s);
    });

    // 4. Timber Fishing Jetty, Bamboo Rod & Wicker Basket (31.8, 0, -2.5)
    const dock = new THREE.Group();
    dock.position.set(31.8, 0, -2.5);
    for (let p = 0; p < 5; p++) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.09, 1.75), woodWarm);
      plank.position.set(p * 0.45, 0.28, 0);
      plank.castShadow = true;
      plank.receiveShadow = true;
      dock.add(plank);
    }
    [[0.1, -0.75], [0.1, 0.75], [1.7, -0.75], [1.7, 0.75]].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.7, 6), woodDark);
      post.position.set(px, 0.22, pz);
      dock.add(post);
    });
    const rod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.032, 2.5, 5),
      new THREE.MeshStandardMaterial({ color: 0xb89652, roughness: 0.75 })
    );
    rod.position.set(2.05, 0.92, -0.35);
    rod.rotation.z = -1.05;
    dock.add(rod);
    const bobber = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 7, 6),
      new THREE.MeshBasicMaterial({ color: 0xe6493d })
    );
    bobber.position.set(3.18, 0.08, -0.35);
    dock.add(bobber);
    const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.34, 8), woodWarm);
    basket.position.set(0.65, 0.49, 0.48);
    basket.castShadow = true;
    dock.add(basket);
    grp.add(dock);

    scene.add(grp);

    const weatherEl = document.getElementById('weather-pill');

    function tickV22(now) {
      const t = now * 0.001;
      const isRain = weatherEl && weatherEl.textContent.trim().toLowerCase() === 'rain';
      wheel.rotation.x += isRain ? 0.022 : 0.012;

      for (let i = 0; i < foamDiscs.length; i++) {
        const f = foamDiscs[i];
        const phase = (t * 1.4 + f.ph) % 1;
        const sc = 0.65 + phase * 1.4;
        f.m.scale.set(sc, sc, 1);
        f.m.material.opacity = (1 - phase) * (isRain ? 0.68 : 0.48);
      }

      for (let i = 0; i < ducks.length; i++) {
        const d = ducks[i];
        const a = t * d.spd + d.ph;
        const x = d.cx + Math.sin(a * 2) * d.rx;
        const z = d.cz + Math.cos(a) * d.rz;
        const nx = d.cx + Math.sin((a + 0.04) * 2) * d.rx;
        const nz = d.cz + Math.cos(a + 0.04) * d.rz;
        d.g.position.set(x, Math.sin(t * 2.8 + i) * 0.022, z);
        d.g.rotation.y = Math.atan2(nx - x, nz - z);
        const rp = (t * 0.9 + i * 0.5) % 1;
        d.ripple.scale.set(1 + rp * 0.95, 1 + rp * 0.95, 1);
        d.ripple.material.opacity = (1 - rp) * 0.4;
      }

      bobber.position.y = 0.07 + Math.sin(t * 3.1) * 0.028;

      requestAnimationFrame(tickV22);
    }
    requestAnimationFrame(tickV22);
  }

  const origAdd = THREE.Scene.prototype.add;
  THREE.Scene.prototype.add = function (...args) {
    const res = origAdd.apply(this, args);
    if (!installed && this.isScene) {
      installed = 'pending';
      setTimeout(() => { installed = false; try { installV22(this); } catch (e) {} }, 240);
    }
    return res;
  };
})();
