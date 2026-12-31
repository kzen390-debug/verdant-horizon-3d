(function () {
  if (typeof THREE === 'undefined' || !THREE.Scene) return;
  let installed = false;

  function installV19(scene) {
    if (installed) return;
    installed = true;

    const grp = new THREE.Group();
    grp.name = 'verdant_town_gazebo_v19';

    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x8f8c82, roughness: 0.92, metalness: 0.04 });
    const stoneTrimMat = new THREE.MeshStandardMaterial({ color: 0xa6a194, roughness: 0.86, metalness: 0.05 });
    const cedarMat = new THREE.MeshStandardMaterial({ color: 0x7c4a2d, roughness: 0.82 });
    const oakMat = new THREE.MeshStandardMaterial({ color: 0x996b42, roughness: 0.78 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x3f5b4a, roughness: 0.85, metalness: 0.06 });
    const roofEdgeMat = new THREE.MeshStandardMaterial({ color: 0x563523, roughness: 0.84 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a442, roughness: 0.3, metalness: 0.84 });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x2f3338, roughness: 0.44, metalness: 0.78 });
    const soilMat = new THREE.MeshStandardMaterial({ color: 0x4a3424, roughness: 0.96 });
    const ropeMat = new THREE.MeshStandardMaterial({ color: 0xc9b48a, roughness: 0.95 });

    const lanternGlowMat = new THREE.MeshBasicMaterial({ color: 0xffd27d, transparent: true, opacity: 0.9 });
    const lanternHaloMat = new THREE.MeshBasicMaterial({
      color: 0xffb85c,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    // 1. Octagonal Timber-Framed Bandstand Gazebo at north Plaza edge (21, 0, -13.5)
    const gz = new THREE.Group();
    gz.position.set(21, 0, -13.5);

    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(3.45, 3.65, 0.42, 8), stoneMat);
    plinth.position.y = 0.21;
    plinth.rotation.y = Math.PI / 8;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    gz.add(plinth);

    const plinthCap = new THREE.Mesh(new THREE.CylinderGeometry(3.55, 3.55, 0.1, 8), stoneTrimMat);
    plinthCap.position.y = 0.45;
    plinthCap.rotation.y = Math.PI / 8;
    plinthCap.receiveShadow = true;
    gz.add(plinthCap);

    // 3 south-facing entry steps toward fountain
    for (let s = 0; s < 3; s++) {
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(1.7, 0.16, 0.38),
        s === 0 ? stoneTrimMat : stoneMat
      );
      step.position.set(0, 0.08 + s * 0.16, 3.68 - s * 0.26);
      step.castShadow = true;
      step.receiveShadow = true;
      gz.add(step);
    }

    // 8 octagonal posts + stone collars
    const postR = 3.0;
    const postH = 2.85;
    const postPos = [];
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4 + Math.PI / 8;
      const px = Math.cos(ang) * postR;
      const pz = Math.sin(ang) * postR;
      postPos.push({ x: px, z: pz, ang });

      const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, postH, 0.22), cedarMat);
      post.position.set(px, 0.5 + postH / 2, pz);
      post.rotation.y = -ang;
      post.castShadow = true;
      post.receiveShadow = true;
      gz.add(post);

      const collar = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.14, 0.3), stoneTrimMat);
      collar.position.set(px, 0.57, pz);
      collar.rotation.y = -ang;
      gz.add(collar);
    }

    // Connect balustrades on 7 sides (leave south staircase bay open)
    for (let i = 0; i < 8; i++) {
      const a = postPos[i];
      const b = postPos[(i + 1) % 8];
      const mx = (a.x + b.x) * 0.5;
      const mz = (a.z + b.z) * 0.5;
      if (mz > 2.2) continue;
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const len = Math.hypot(dx, dz);
      const yaw = Math.atan2(dx, dz);

      const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, len), oakMat);
      topRail.position.set(mx, 1.32, mz);
      topRail.rotation.y = yaw;
      topRail.castShadow = true;
      gz.add(topRail);

      const botRail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.07, len), oakMat);
      botRail.position.set(mx, 0.68, mz);
      botRail.rotation.y = yaw;
      gz.add(botRail);

      const spindles = 4;
      for (let k = 1; k <= spindles; k++) {
        const f = k / (spindles + 1);
        const bal = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.6, 0.05), cedarMat);
        bal.position.set(a.x + dx * f, 1.0, a.z + dz * f);
        gz.add(bal);
      }
    }

    // Octagonal eaves ring + sloped roof + brass finial
    const eaves = new THREE.Mesh(new THREE.CylinderGeometry(3.85, 3.92, 0.16, 8), roofEdgeMat);
    eaves.position.y = 3.38;
    eaves.rotation.y = Math.PI / 8;
    eaves.castShadow = true;
    gz.add(eaves);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(4.05, 2.05, 8), roofMat);
    roof.position.y = 4.46;
    roof.rotation.y = Math.PI / 8;
    roof.castShadow = true;
    roof.receiveShadow = true;
    gz.add(roof);

    const spireBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.28, 8), brassMat);
    spireBase.position.y = 5.52;
    gz.add(spireBase);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.72, 6), brassMat);
    spire.position.y = 5.95;
    gz.add(spire);

    // Hanging central gazebo lantern
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.72, 5), ironMat);
    chain.position.y = 3.0;
    gz.add(chain);
    const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.16, 6), ironMat);
    lCap.position.y = 2.66;
    gz.add(lCap);
    const lCore = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.28, 6), lanternGlowMat);
    lCore.position.y = 2.46;
    gz.add(lCore);
    const lHalo = new THREE.Mesh(new THREE.SphereGeometry(0.68, 10, 8), lanternHaloMat);
    lHalo.position.y = 2.46;
    gz.add(lHalo);
    const gzLight = new THREE.PointLight(0xffb85c, 0, 12);
    gzLight.position.set(0, 2.45, 0);
    gz.add(gzLight);

    grp.add(gz);

    // 2. Animated Homestead Laundry Clothesline (-7.2 to -2.6, z = 1.8)
    const cl = new THREE.Group();
    const clPts = [new THREE.Vector3(-7.2, 1.95, 1.8), new THREE.Vector3(-2.6, 1.95, 1.8)];
    clPts.forEach(p => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 2.1, 6), cedarMat);
      pole.position.set(p.x, 1.05, p.z);
      pole.castShadow = true;
      cl.add(pole);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.65), oakMat);
      bar.position.set(p.x, 1.98, p.z);
      cl.add(bar);
    });
    const curvePts = [];
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      const x = -7.2 + u * 4.6;
      const sag = Math.sin(u * Math.PI) * 0.26;
      curvePts.push(new THREE.Vector3(x, 1.95 - sag, 1.8));
    }
    const ropeGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curvePts), 16, 0.015, 5, false);
    cl.add(new THREE.Mesh(ropeGeo, ropeMat));

    const clothColors = [0xf2ece1, 0x6f946d, 0xc96c50, 0x657d96];
    const clothMeshes = [];
    [0.2, 0.4, 0.6, 0.8].forEach((u, i) => {
      const x = -7.2 + u * 4.6;
      const y = 1.95 - Math.sin(u * Math.PI) * 0.26;
      const pivot = new THREE.Group();
      pivot.position.set(x, y, 1.8);
      const w = i === 1 ? 0.56 : 0.48;
      const h = i === 2 ? 0.68 : 0.58;
      const clothMat = new THREE.MeshStandardMaterial({
        color: clothColors[i],
        roughness: 0.92,
        side: THREE.DoubleSide
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 2, 2), clothMat);
      mesh.position.y = -h / 2 - 0.03;
      mesh.castShadow = true;
      pivot.add(mesh);
      cl.add(pivot);
      clothMeshes.push({ pivot, ph: i * 1.45 });
    });
    grp.add(cl);

    // 3. Raised Cedar Herb Planter Boxes at Plaza Walkway (14.4, 0, -3.8) & (27.6, 0, -3.8)
    const lavenderMat = new THREE.MeshStandardMaterial({ color: 0x8b6eb8, roughness: 0.88 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x4c7c48, roughness: 0.86 });
    const marigoldMat = new THREE.MeshStandardMaterial({ color: 0xe69f2e, roughness: 0.82 });
    [[14.4, -3.8], [27.6, -3.8]].forEach(([hx, hz], idx) => {
      const box = new THREE.Group();
      box.position.set(hx, 0, hz);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.48, 0.72), cedarMat);
      frame.position.y = 0.24;
      frame.castShadow = true;
      frame.receiveShadow = true;
      box.add(frame);
      const soil = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.08, 0.54), soilMat);
      soil.position.y = 0.47;
      box.add(soil);
      for (let k = -2; k <= 2; k++) {
        const stem = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.26, 0.16), leafMat);
        stem.position.set(k * 0.28, 0.59, (k % 2 === 0 ? 0.08 : -0.08));
        box.add(stem);
        const bloom = new THREE.Mesh(
          new THREE.ConeGeometry(0.08, 0.22, 5),
          (idx + k) % 2 === 0 ? lavenderMat : marigoldMat
        );
        bloom.position.set(k * 0.28, 0.76, (k % 2 === 0 ? 0.08 : -0.08));
        box.add(bloom);
      }
      grp.add(box);
    });

    // 4. Beveled Wooden Directional Signpost at Homestead–Plaza Fork (9.6, 0, 3.2)
    const sp = new THREE.Group();
    sp.position.set(9.6, 0, 3.2);
    const spPost = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.35, 0.18), cedarMat);
    spPost.position.y = 1.175;
    spPost.castShadow = true;
    sp.add(spPost);
    const spCap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.16, 4), roofEdgeMat);
    spCap.position.y = 2.42;
    spCap.rotation.y = Math.PI / 4;
    sp.add(spCap);
    const boards = [
      { y: 2.02, yaw: 0.2, col: 0xb78855 },
      { y: 1.72, yaw: Math.PI - 0.15, col: 0xa47748 },
      { y: 1.42, yaw: -Math.PI * 0.45, col: 0x8f673f }
    ];
    boards.forEach(b => {
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(0.92, 0.2, 0.055),
        new THREE.MeshStandardMaterial({ color: b.col, roughness: 0.84 })
      );
      board.position.set(0, b.y, 0);
      board.rotation.y = b.yaw;
      board.castShadow = true;
      sp.add(board);
    });
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.46), ironMat);
    arm.position.set(0, 2.18, 0.24);
    sp.add(arm);
    const spBulb = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.2, 0.14), lanternGlowMat);
    spBulb.position.set(0, 2.04, 0.42);
    sp.add(spBulb);
    const spHalo = new THREE.Mesh(new THREE.SphereGeometry(0.38, 8, 6), lanternHaloMat);
    spHalo.position.set(0, 2.04, 0.42);
    sp.add(spHalo);
    grp.add(sp);

    scene.add(grp);

    const timeEl = document.getElementById('day-time');
    const weatherEl = document.getElementById('weather-pill');

    function tickV19(now) {
      const t = now * 0.001;
      const wTxt = weatherEl ? weatherEl.textContent.trim().toLowerCase() : '';
      const windAmp = wTxt === 'rain' ? 0.34 : (wTxt === 'breeze' ? 0.22 : 0.09);
      const windSpd = wTxt === 'rain' ? 3.8 : (wTxt === 'breeze' ? 2.4 : 1.25);

      for (let i = 0; i < clothMeshes.length; i++) {
        const c = clothMeshes[i];
        c.pivot.rotation.x = Math.sin(t * windSpd + c.ph) * windAmp + windAmp * 0.35;
        c.pivot.rotation.z = Math.cos(t * (windSpd * 0.65) + c.ph) * (windAmp * 0.18);
      }

      let dusk = 0;
      if (timeEl) {
        const m = timeEl.textContent.match(/(\d{1,2}):(\d{2})/);
        if (m) {
          const hr = parseInt(m[1], 10) + parseInt(m[2], 10) / 60;
          if (hr >= 18 || hr < 6.2) dusk = 1;
          else if (hr >= 16.5) dusk = (hr - 16.5) / 1.5;
          else if (hr <= 7.2) dusk = (7.2 - hr);
        }
      }
      const flicker = 0.92 + Math.sin(t * 7.2) * 0.08;
      lanternHaloMat.opacity = dusk * 0.34 * flicker;
      gzLight.intensity = dusk * 1.45 * flicker;

      requestAnimationFrame(tickV19);
    }
    requestAnimationFrame(tickV19);
  }

  const origAdd = THREE.Scene.prototype.add;
  THREE.Scene.prototype.add = function (...args) {
    const res = origAdd.apply(this, args);
    if (!installed && this.isScene) {
      installed = 'pending';
      setTimeout(() => { installed = false; try { installV19(this); } catch (e) {} }, 200);
    }
    return res;
  };
})();
