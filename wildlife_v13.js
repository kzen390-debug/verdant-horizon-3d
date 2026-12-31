(function () {
  if (typeof THREE === 'undefined' || !THREE.Scene) return;
  let installed = false;

  function installV13(scene) {
    if (installed) return;
    installed = true;

    const grp = new THREE.Group();
    grp.name = 'verdant_wildlife_v13';

    // 1. 10 Fluttering Meadow Butterflies (dual hinged wings)
    const bfColors = [0xffa93a, 0x62b6ff, 0xffe66d, 0xf28db2, 0xb8f2e6];
    const wingGeo = new THREE.PlaneGeometry(0.18, 0.14);
    wingGeo.translate(0.09, 0, 0);
    const butterflies = [];
    const bfAnchors = [
      [-2.5, 1.4, 3.8], [1.2, 1.3, 4.9], [-4.5, 1.6, 0.8], [5.2, 1.5, -2.5],
      [14.2, 1.4, -3.5], [16.5, 1.5, 4.6], [25.5, 1.4, 4.2], [20.5, 1.6, 6.2],
      [12.8, 1.3, 3.8], [-1.0, 1.7, -4.5]
    ];
    bfAnchors.forEach(([ax, ay, az], i) => {
      const bg = new THREE.Group();
      const matW = new THREE.MeshBasicMaterial({ color: bfColors[i % bfColors.length], side: THREE.DoubleSide });
      const wL = new THREE.Mesh(wingGeo, matW);
      const wR = new THREE.Mesh(wingGeo, matW);
      wR.scale.x = -1;
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.012, 0.13, 5), new THREE.MeshBasicMaterial({ color: 0x2b211b }));
      body.rotation.x = Math.PI / 2;
      bg.add(wL, wR, body);
      bg.position.set(ax, ay, az);
      grp.add(bg);
      butterflies.push({ g: bg, wL, wR, ax, ay, az, ph: i * 1.4, rad: 1.1 + (i % 3) * 0.45, spd: 0.7 + (i % 4) * 0.18 });
    });

    // 2. 3 Grazing Meadow Sheep in southeast pasture (8..15, 0, 9.5..14.5)
    const woolMat = new THREE.MeshStandardMaterial({ color: 0xf7f3e8, roughness: 0.96, metalness: 0.0 });
    const faceMat = new THREE.MeshStandardMaterial({ color: 0x3b3532, roughness: 0.82 });
    const legMat = new THREE.MeshStandardMaterial({ color: 0x322d2a, roughness: 0.88 });
    const sheepList = [];
    const sheepCfgs = [
      [8.8, 10.6, 0.4], [12.4, 12.2, -1.2], [14.6, 9.8, 2.3]
    ];
    sheepCfgs.forEach(([sx, sz, yaw], i) => {
      const sg = new THREE.Group();
      // Soft rounded wool torso
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.56, 1.06), woolMat);
      body.position.y = 0.68; body.castShadow = true; body.receiveShadow = true; sg.add(body);
      const puffTop = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.18, 0.92), woolMat);
      puffTop.position.y = 0.98; puffTop.castShadow = true; sg.add(puffTop);
      // 4 legs
      const legs = [];
      for (const lx of [-0.24, 0.24]) {
        for (const lz of [-0.34, 0.34]) {
          const lg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 0.14), legMat);
          lg.position.set(lx, 0.22, lz); lg.castShadow = true; sg.add(lg);
          legs.push(lg);
        }
      }
      // Articulated head pivot for grazing bob
      const headG = new THREE.Group();
      headG.position.set(0, 0.78, 0.54);
      const face = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.36, 0.42), faceMat);
      face.position.set(0, 0, 0.14); face.castShadow = true; headG.add(face);
      const crown = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.3), woolMat);
      crown.position.set(0, 0.2, 0.08); headG.add(crown);
      for (const ex of [-0.22, 0.22]) {
        const ear = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.08), faceMat);
        ear.position.set(ex, 0.06, 0.06); ear.rotation.z = ex < 0 ? 0.35 : -0.35; headG.add(ear);
      }
      sg.add(headG);
      // Tail tuft
      const tail = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), woolMat);
      tail.position.set(0, 0.72, -0.56); sg.add(tail);

      sg.position.set(sx, 0, sz); sg.rotation.y = yaw;
      grp.add(sg);
      sheepList.push({ g: sg, headG, legs, baseX: sx, baseZ: sz, yaw, ph: i * 2.3 });
    });

    // 3. Fountain Koi Fish & Lotus Lily Pads inside Oakhaven Fountain (21, 0, 0)
    const koiColors = [0xff6b35, 0xfff5e6, 0xf7b801, 0xe84855];
    const koiList = [];
    for (let i = 0; i < 4; i++) {
      const kg = new THREE.Group();
      const kMat = new THREE.MeshStandardMaterial({ color: koiColors[i], roughness: 0.32, metalness: 0.1 });
      const kBody = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.38, 7), kMat);
      kBody.rotation.x = Math.PI / 2; kBody.scale.set(1.0, 1.0, 0.65); kg.add(kBody);
      const kTail = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.16), new THREE.MeshBasicMaterial({ color: koiColors[i], side: THREE.DoubleSide }));
      kTail.position.set(0, 0, -0.22); kTail.rotation.y = Math.PI / 2; kg.add(kTail);
      grp.add(kg);
      koiList.push({ g: kg, tail: kTail, ang: i * Math.PI * 0.5, rad: 1.48 + (i % 2) * 0.38, spd: 0.52 + (i % 3) * 0.11, ph: i * 1.6 });
    }
    const padMat = new THREE.MeshStandardMaterial({ color: 0x3f8f4e, roughness: 0.72, side: THREE.DoubleSide });
    const lotusMat = new THREE.MeshStandardMaterial({ color: 0xffb3c6, emissive: 0xff758f, emissiveIntensity: 0.15, roughness: 0.5 });
    const pads = [];
    [[1.65, 0.4], [-1.5, 1.0], [0.2, -1.72]].forEach(([dx, dz], i) => {
      const pg = new THREE.Group();
      const disc = new THREE.Mesh(new THREE.CircleGeometry(0.26, 12, 0.35, Math.PI * 1.78), padMat);
      disc.rotation.x = -Math.PI / 2; pg.add(disc);
      const flower = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.14, 6), lotusMat);
      flower.rotation.x = Math.PI; flower.position.y = 0.08; pg.add(flower);
      pg.position.set(21 + dx, 0.76, dz);
      grp.add(pg);
      pads.push({ g: pg, baseY: 0.76, ph: i * 2.1 });
    });

    // 4. 32 Dusk Bioluminescent Fireflies
    const ffCount = 32;
    const ffPos = new Float32Array(ffCount * 3);
    const ffData = [];
    for (let i = 0; i < ffCount; i++) {
      const isTown = i % 2 === 0;
      const fx = isTown ? 13 + ((i * 7.3) % 18) : -9 + ((i * 5.9) % 16);
      const fz = isTown ? -10 + ((i * 9.1) % 20) : -6 + ((i * 6.7) % 15);
      const fy = 0.8 + (i % 5) * 0.42;
      ffPos[i * 3] = fx; ffPos[i * 3 + 1] = fy; ffPos[i * 3 + 2] = fz;
      ffData.push({ bx: fx, by: fy, bz: fz, ph: i * 1.37 });
    }
    const ffGeo = new THREE.BufferGeometry();
    ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
    const ffMat = new THREE.PointsMaterial({
      color: 0xffe875, size: 0.24, transparent: true, opacity: 0.0,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const ffPts = new THREE.Points(ffGeo, ffMat);
    grp.add(ffPts);

    // 5. 28 Drifting Blossom Petals
    const petCount = 28;
    const petPos = new Float32Array(petCount * 3);
    for (let i = 0; i < petCount; i++) {
      petPos[i * 3] = -12 + ((i * 11.3) % 44);
      petPos[i * 3 + 1] = 1.0 + ((i * 2.7) % 9);
      petPos[i * 3 + 2] = -12 + ((i * 7.9) % 26);
    }
    const petGeo = new THREE.BufferGeometry();
    petGeo.setAttribute('position', new THREE.BufferAttribute(petPos, 3));
    const petMat = new THREE.PointsMaterial({ color: 0xffd6e0, size: 0.14, transparent: true, opacity: 0.78 });
    grp.add(new THREE.Points(petGeo, petMat));

    scene.add(grp);

    const timeEl = document.getElementById('day-time');
    const weatherEl = document.getElementById('weather-pill');
    let lastT = performance.now() * 0.001;

    function tickV13(now) {
      const t = now * 0.001, dt = Math.min(0.05, Math.max(0.001, t - lastT)); lastT = t;
      const isRain = weatherEl && weatherEl.textContent.trim().toLowerCase() === 'rain';
      let hr = 12;
      if (timeEl && timeEl.textContent) {
        const m = timeEl.textContent.match(/(\d{1,2}):\d{2}/);
        if (m) hr = parseInt(m[1], 10);
      }
      const nightGlow = (hr >= 18 || hr <= 6) ? 1.0 : (hr === 17 || hr === 7) ? 0.45 : 0.0;

      // Butterflies (hide in heavy rain)
      for (let i = 0; i < butterflies.length; i++) {
        const b = butterflies[i];
        b.g.visible = !isRain;
        if (!b.g.visible) continue;
        const a = t * b.spd + b.ph;
        const nx = b.ax + Math.cos(a) * b.rad;
        const nz = b.az + Math.sin(a * 1.3) * b.rad * 0.85;
        b.g.rotation.y = Math.atan2(nx - b.g.position.x, nz - b.g.position.z);
        b.g.position.set(nx, b.ay + Math.sin(t * 2.6 + b.ph) * 0.24, nz);
        const flap = Math.sin(t * 16.5 + b.ph) * 0.95;
        b.wL.rotation.z = flap; b.wR.rotation.z = -flap;
      }

      // Grazing meadow sheep
      for (let i = 0; i < sheepList.length; i++) {
        const s = sheepList[i];
        const graze = Math.max(0, Math.sin(t * 0.45 + s.ph));
        s.headG.rotation.x = graze * 0.55 + Math.sin(t * 2.5 + s.ph) * 0.05 * graze;
        const drift = Math.sin(t * 0.22 + s.ph) * 0.65;
        s.g.position.x = s.baseX + Math.sin(s.yaw) * drift;
        s.g.position.z = s.baseZ + Math.cos(s.yaw) * drift;
        const step = Math.sin(t * 2.1 + s.ph) * (1 - graze) * 0.14;
        s.legs[0].rotation.x = step; s.legs[3].rotation.x = step;
        s.legs[1].rotation.x = -step; s.legs[2].rotation.x = -step;
      }

      // Fountain koi fish & lily pads
      for (let i = 0; i < koiList.length; i++) {
        const k = koiList[i];
        k.ang += dt * k.spd;
        const kx = 21 + Math.cos(k.ang) * k.rad;
        const kz = Math.sin(k.ang) * k.rad;
        k.g.position.set(kx, 0.64, kz);
        k.g.rotation.y = Math.atan2(-Math.sin(k.ang), Math.cos(k.ang));
        k.tail.rotation.y = Math.PI / 2 + Math.sin(t * 7.5 + k.ph) * 0.45;
      }
      for (let i = 0; i < pads.length; i++) {
        pads[i].g.position.y = pads[i].baseY + Math.sin(t * 1.9 + pads[i].ph) * 0.014;
      }

      // Fireflies at dusk/night
      ffMat.opacity = nightGlow * (0.58 + Math.sin(t * 2.2) * 0.26);
      if (nightGlow > 0.01) {
        const fp = ffGeo.attributes.position.array;
        for (let i = 0; i < ffCount; i++) {
          const d = ffData[i];
          fp[i * 3] = d.bx + Math.sin(t * 0.65 + d.ph) * 0.75;
          fp[i * 3 + 1] = d.by + Math.sin(t * 1.3 + d.ph * 1.7) * 0.32;
          fp[i * 3 + 2] = d.bz + Math.cos(t * 0.55 + d.ph) * 0.75;
        }
        ffGeo.attributes.position.needsUpdate = true;
      }

      // Drifting blossom petals
      const pp = petGeo.attributes.position.array;
      const windX = isRain ? 2.1 : 0.72;
      for (let i = 0; i < petCount; i++) {
        pp[i * 3] += dt * windX + Math.sin(t * 1.5 + i) * dt * 0.22;
        pp[i * 3 + 1] -= dt * (isRain ? 1.15 : 0.48);
        pp[i * 3 + 2] += Math.cos(t * 1.1 + i * 0.7) * dt * 0.25;
        if (pp[i * 3 + 1] < 0.2) { pp[i * 3 + 1] = 9.5; pp[i * 3] = -12 + ((i * 11.3) % 44); }
        if (pp[i * 3] > 36) pp[i * 3] = -14;
      }
      petGeo.attributes.position.needsUpdate = true;

      requestAnimationFrame(tickV13);
    }
    requestAnimationFrame(tickV13);
  }

  const origAdd = THREE.Scene.prototype.add;
  THREE.Scene.prototype.add = function (...args) {
    const res = origAdd.apply(this, args);
    if (!installed && this.isScene) {
      installed = 'pending';
      setTimeout(() => { installed = false; try { installV13(this); } catch (e) {} }, 120);
    }
    return res;
  };
})();
