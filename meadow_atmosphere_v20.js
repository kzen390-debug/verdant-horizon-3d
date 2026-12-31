(function () {
  if (typeof THREE === 'undefined' || !THREE.Scene) return;
  let installed = false;

  function installV20(scene) {
    if (installed) return;
    installed = true;

    const grp = new THREE.Group();
    grp.name = 'verdant_meadow_atmosphere_v20';

    // 1. Soft Golden-Hour Volumetric God-Ray Beams (3 additive tilted cones)
    const rayMat = new THREE.MeshBasicMaterial({
      color: 0xffd58a,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });
    const rays = [];
    [[-16, -26, -0.32, 0.25], [8, -30, -0.28, 0.15], [32, -24, -0.35, 0.22]].forEach(([rx, rz, rzRot, rxRot], i) => {
      const geo = new THREE.CylinderGeometry(1.4, 6.2, 42, 10, 1, true);
      const mesh = new THREE.Mesh(geo, rayMat);
      mesh.position.set(rx, 17, rz);
      mesh.rotation.set(rxRot, 0.2, rzRot);
      grp.add(mesh);
      rays.push({ mesh, bx: rx, ph: i * 1.9 });
    });

    // 2. 120 Instanced Swaying Wildflower & Clover Tufts (meadow edges, brook bank & orchard)
    const tuftCount = 120;
    const stemGeo = new THREE.PlaneGeometry(0.18, 0.34, 1, 2);
    stemGeo.translate(0, 0.17, 0);
    const stemMat = new THREE.MeshStandardMaterial({
      color: 0x4b7f3e,
      roughness: 0.9,
      side: THREE.DoubleSide
    });
    const headGeo = new THREE.DodecahedronGeometry(0.085, 0);
    const headMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.78
    });

    const stemInst = new THREE.InstancedMesh(stemGeo, stemMat, tuftCount);
    const headInst = new THREE.InstancedMesh(headGeo, headMat, tuftCount);
    const dummy = new THREE.Object3D();
    const palette = [0xffe066, 0xf7f2e7, 0xe89eb8, 0xa892e6, 0xffa94d];
    const tmpCol = new THREE.Color();
    const tuftData = [];

    let placed = 0;
    let seed = 202701;
    function rand() {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    }

    while (placed < tuftCount) {
      const zone = placed % 3;
      let tx, tz;
      if (zone === 0) {
        tx = (rand() * 24) - 14;
        tz = (rand() * 24) - 12;
        if (tx > -6.5 && tx < 5.5 && tz > -7.5 && tz < 6.5) continue;
      } else if (zone === 1) {
        tx = 29 + rand() * 10;
        tz = (rand() * 28) - 14;
        if (Math.abs(tx - 34.5) < 2.2) continue;
      } else {
        tx = 38.5 + rand() * 11;
        tz = (rand() * 20) - 10;
      }
      if (Math.abs(tz) < 2.2 && tx > 4 && tx < 38) continue;
      if (Math.hypot(tx - 21, tz) < 10.6) continue;

      const sc = 0.75 + rand() * 0.65;
      const yaw = rand() * Math.PI * 2;
      const ph = rand() * Math.PI * 2;
      tuftData.push({ x: tx, z: tz, sc, yaw, ph });

      dummy.position.set(tx, 0, tz);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      stemInst.setMatrixAt(placed, dummy.matrix);

      dummy.position.set(tx, 0.34 * sc, tz);
      dummy.scale.set(sc * 0.9, sc * 0.72, sc * 0.9);
      dummy.updateMatrix();
      headInst.setMatrixAt(placed, dummy.matrix);
      tmpCol.setHex(palette[placed % palette.length]);
      headInst.setColorAt(placed, tmpCol);
      placed++;
    }
    stemInst.instanceMatrix.needsUpdate = true;
    headInst.instanceMatrix.needsUpdate = true;
    if (headInst.instanceColor) headInst.instanceColor.needsUpdate = true;
    grp.add(stemInst);
    grp.add(headInst);

    // 3. 36 Floating Dandelion Seed Puffs drifting in the valley breeze
    const puffGeo = new THREE.SphereGeometry(0.045, 5, 4);
    const puffMat = new THREE.MeshBasicMaterial({ color: 0xfffaf0, transparent: true, opacity: 0.78 });
    const puffs = [];
    for (let i = 0; i < 36; i++) {
      const m = new THREE.Mesh(puffGeo, puffMat);
      const px = -12 + rand() * 54;
      const py = 0.7 + rand() * 3.8;
      const pz = -14 + rand() * 28;
      m.position.set(px, py, pz);
      grp.add(m);
      puffs.push({ m, x: px, y: py, z: pz, spd: 0.38 + rand() * 0.45, ph: rand() * Math.PI * 2 });
    }

    // 4. 14 Rising Cottage Chimney Smoke Wisps (-4.8, 5.2, -5.2)
    const smokeGeo = new THREE.SphereGeometry(0.26, 7, 6);
    const smokes = [];
    for (let i = 0; i < 14; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xe6e4de,
        transparent: true,
        opacity: 0.32,
        depthWrite: false
      });
      const m = new THREE.Mesh(smokeGeo, mat);
      grp.add(m);
      smokes.push({ m, mat, life: i / 14, ph: rand() * Math.PI * 2 });
    }

    scene.add(grp);

    const timeEl = document.getElementById('day-time');
    const weatherEl = document.getElementById('weather-pill');

    function tickV20(now) {
      const t = now * 0.001;
      const wTxt = weatherEl ? weatherEl.textContent.trim().toLowerCase() : '';
      const isRain = wTxt === 'rain';
      const isBreeze = wTxt === 'breeze';
      const windMul = isRain ? 2.1 : (isBreeze ? 1.65 : 1.0);

      let shaftOp = 0.015;
      if (timeEl && !isRain) {
        const m = timeEl.textContent.match(/(\d{1,2}):(\d{2})/);
        if (m) {
          const hr = parseInt(m[1], 10) + parseInt(m[2], 10) / 60;
          if (hr >= 15.5 && hr <= 18.6) {
            shaftOp = Math.sin(((hr - 15.5) / 3.1) * Math.PI) * 0.065;
          } else if (hr >= 5.8 && hr <= 8.5) {
            shaftOp = Math.sin(((hr - 5.8) / 2.7) * Math.PI) * 0.055;
          } else if (hr > 18.6 || hr < 5.8) {
            shaftOp = 0.0;
          }
        }
      } else if (isRain) {
        shaftOp = 0.0;
      }
      rayMat.opacity = shaftOp;
      for (let i = 0; i < rays.length; i++) {
        rays[i].mesh.position.x = rays[i].bx + Math.sin(t * 0.14 + rays[i].ph) * 1.4;
      }

      puffMat.opacity = isRain ? 0.15 : 0.78;
      for (let i = 0; i < puffs.length; i++) {
        const p = puffs[i];
        p.x += 0.008 * p.spd * windMul;
        if (p.x > 46) p.x = -14;
        p.m.position.set(
          p.x,
          p.y + Math.sin(t * 1.15 + p.ph) * 0.32,
          p.z + Math.cos(t * 0.72 + p.ph) * 0.45
        );
      }

      for (let i = 0; i < smokes.length; i++) {
        const s = smokes[i];
        s.life = (s.life + 0.0028 * (isBreeze ? 1.3 : 1.0)) % 1;
        const h = s.life * 4.8;
        const driftX = Math.pow(s.life, 1.35) * 1.85 * windMul + Math.sin(t * 1.2 + s.ph) * 0.18;
        const driftZ = Math.cos(t * 0.9 + s.ph) * 0.22 * s.life;
        const sc = 0.55 + s.life * 1.95;
        s.m.position.set(-4.8 + driftX, 5.2 + h, -5.2 + driftZ);
        s.m.scale.set(sc, sc * 0.85, sc);
        s.mat.opacity = Math.sin(s.life * Math.PI) * (isRain ? 0.18 : 0.32);
      }

      requestAnimationFrame(tickV20);
    }
    requestAnimationFrame(tickV20);
  }

  const origAdd = THREE.Scene.prototype.add;
  THREE.Scene.prototype.add = function (...args) {
    const res = origAdd.apply(this, args);
    if (!installed && this.isScene) {
      installed = 'pending';
      setTimeout(() => { installed = false; try { installV20(this); } catch (e) {} }, 220);
    }
    return res;
  };
})();
