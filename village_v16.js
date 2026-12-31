(function () {
  if (typeof THREE === 'undefined' || !THREE.Scene) return;
  let installed = false;

  function installV16(scene) {
    if (installed) return;
    installed = true;

    const grp = new THREE.Group();
    grp.name = 'verdant_village_v16';

    const woodDark = new THREE.MeshStandardMaterial({ color: 0x5c3c24, roughness: 0.86 });
    const woodWarm = new THREE.MeshStandardMaterial({ color: 0x8f6239, roughness: 0.8 });
    const cedarMat = new THREE.MeshStandardMaterial({ color: 0x733b2a, roughness: 0.88 });
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x7d8487, roughness: 0.92 });
    const pebbleMat = new THREE.MeshStandardMaterial({ color: 0x999282, roughness: 0.9 });
    const canvasMat = new THREE.MeshStandardMaterial({ color: 0xf7efe0, roughness: 0.88, side: THREE.DoubleSide });
    const ropeMat = new THREE.MeshStandardMaterial({ color: 0xa68c5e, roughness: 0.94 });

    // 1. Oakhaven Brook (east north-south meandering stream around x = 34.5, z = -18..18)
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x3b9ab2, roughness: 0.16, metalness: 0.25,
      transparent: true, opacity: 0.82
    });
    const bankMat = new THREE.MeshStandardMaterial({ color: 0x6e5d47, roughness: 0.96 });
    const bed = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 38), bankMat);
    bed.rotation.x = -Math.PI / 2; bed.position.set(34.5, 0.015, 0); bed.receiveShadow = true; grp.add(bed);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 38, 12, 24), waterMat);
    water.rotation.x = -Math.PI / 2; water.position.set(34.5, 0.055, 0); water.receiveShadow = true; grp.add(water);

    // Riverbank boulders & shimmering submerged pebbles
    for (let i = 0; i < 22; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const bz = -16.5 + i * 1.55;
      if (Math.abs(bz) < 2.2) continue;
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32 + (i % 3) * 0.14, 0), stoneMat);
      rock.position.set(34.5 + side * (2.25 + (i % 2) * 0.35), 0.12, bz);
      rock.scale.set(1.2, 0.65, 1.0); rock.rotation.y = i * 1.3;
      rock.castShadow = true; rock.receiveShadow = true; grp.add(rock);
    }
    for (let i = 0; i < 16; i++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.14 + (i % 3) * 0.06, 6, 5), pebbleMat);
      p.scale.set(1.3, 0.35, 1.0);
      p.position.set(33.2 + ((i * 1.7) % 2.6), 0.03, -15 + i * 1.9);
      grp.add(p);
    }

    // 14 Swaying Riverside Cattails / Reeds
    const reedMat = new THREE.MeshStandardMaterial({ color: 0x4b7f41, roughness: 0.85 });
    const tipMat = new THREE.MeshStandardMaterial({ color: 0x5c3c24, roughness: 0.9 });
    const reeds = [];
    for (let i = 0; i < 14; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const rz = -14 + i * 2.15;
      if (Math.abs(rz) < 2.4) continue;
      const rg = new THREE.Group();
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 1.15 + (i % 3) * 0.25, 5), reedMat);
      stalk.position.y = 0.58; rg.add(stalk);
      if (i % 3 === 0) {
        const head = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.24, 6), tipMat);
        head.position.y = 1.05; rg.add(head);
      }
      rg.position.set(34.5 + side * 2.48, 0.02, rz);
      grp.add(rg);
      reeds.push({ g: rg, ph: i * 0.9 });
    }

    // 2. Arched Timber Footbridge spanning Oakhaven Brook at (34.5, 0, 0)
    const br = new THREE.Group();
    br.position.set(34.5, 0, 0);
    const deckCount = 14;
    for (let i = 0; i < deckCount; i++) {
      const u = i / (deckCount - 1) - 0.5;
      const px = u * 6.2;
      const py = 0.14 + Math.cos(u * Math.PI) * 0.68;
      const plank = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.09, 2.75), woodWarm);
      plank.position.set(px, py, 0);
      plank.rotation.z = -Math.sin(u * Math.PI) * 0.34;
      plank.castShadow = true; plank.receiveShadow = true; br.add(plank);
    }
    // Bridge posts & handrails
    for (const side of [-1, 1]) {
      const pz = side * 1.28;
      for (const u of [-0.5, -0.17, 0.17, 0.5]) {
        const px = u * 6.2;
        const py = 0.14 + Math.cos(u * Math.PI) * 0.68;
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.08, 0.14), woodDark);
        post.position.set(px, py + 0.48, pz); post.castShadow = true; br.add(post);
      }
      const rail = new THREE.Mesh(new THREE.BoxGeometry(6.3, 0.09, 0.11), ropeMat);
      rail.position.set(0, 1.38, pz); rail.castShadow = true; br.add(rail);
    }
    // Stone bridge abutments
    for (const ax of [-3.15, 3.15]) {
      const ab = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.36, 3.2), stoneMat);
      ab.position.set(ax, 0.14, 0); ab.receiveShadow = true; br.add(ab);
    }
    grp.add(br);

    // 3. Oakhaven Village Notice Board at (12.4, 0, -5.6)
    const nb = new THREE.Group();
    nb.position.set(12.4, 0, -5.6); nb.rotation.y = 0.32;
    for (const px of [-0.85, 0.85]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.2, 0.14), woodDark);
      p.position.set(px, 1.1, 0); p.castShadow = true; nb.add(p);
    }
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.12, 0.09), woodWarm);
    board.position.set(0, 1.5, 0); board.castShadow = true; nb.add(board);
    const awning = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.1, 0.72), cedarMat);
    awning.position.set(0, 2.22, 0.12); awning.rotation.x = 0.25; awning.castShadow = true; nb.add(awning);
    const noteCols = [0xf7eed6, 0xffe4b5, 0xd8f3dc, 0xfad2e1];
    [[-0.48, 1.68], [0.05, 1.62], [0.48, 1.56], [-0.2, 1.24]].forEach(([nx, ny], i) => {
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.38), new THREE.MeshStandardMaterial({ color: noteCols[i], roughness: 0.9 }));
      fl.position.set(nx, ny, 0.055); fl.rotation.z = (i % 2 === 0 ? 0.07 : -0.06); nb.add(fl);
    });
    grp.add(nb);

    // 4. Roadside Flower Cart at (15.8, 0, 5.8)
    const fc = new THREE.Group();
    fc.position.set(15.8, 0, 5.8); fc.rotation.y = -0.52;
    const bedC = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.22, 1.18), woodWarm);
    bedC.position.y = 0.72; bedC.castShadow = true; bedC.receiveShadow = true; fc.add(bedC);
    for (const wx of [-0.72, 0.72]) {
      const wh = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.06, 8, 16), woodDark);
      wh.position.set(wx, 0.42, 0.62); wh.castShadow = true; fc.add(wh);
    }
    for (const lx of [-0.92, 0.92]) {
      for (const lz of [-0.48, 0.48]) {
        const up = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.35, 0.08), woodDark);
        up.position.set(lx, 1.4, lz); up.castShadow = true; fc.add(up);
      }
    }
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.08, 1.45), canvasMat);
    canopy.position.set(0, 2.1, 0); canopy.rotation.x = 0.14; canopy.castShadow = true; fc.add(canopy);
    const bloomCols = [0xff6b8b, 0xffd166, 0x9b5de5, 0xf15bb5, 0x4cc9f0];
    for (let i = 0; i < 6; i++) {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.18, 8), cedarMat);
      pot.position.set(-0.68 + (i % 3) * 0.68, 0.92, i < 3 ? -0.24 : 0.24); fc.add(pot);
      const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15, 0), new THREE.MeshStandardMaterial({ color: bloomCols[i % bloomCols.length], roughness: 0.75 }));
      fl.position.set(-0.68 + (i % 3) * 0.68, 1.12, i < 3 ? -0.24 : 0.24); fl.castShadow = true; fc.add(fl);
    }
    grp.add(fc);

    scene.add(grp);

    const weatherEl = document.getElementById('weather-pill');
    function tickV16(now) {
      const t = now * 0.001;
      const isRain = weatherEl && weatherEl.textContent.trim().toLowerCase() === 'rain';
      const sway = isRain ? 0.16 : 0.07;
      for (let i = 0; i < reeds.length; i++) {
        reeds[i].g.rotation.z = Math.sin(t * 2.1 + reeds[i].ph) * sway;
      }
      waterMat.roughness = isRain ? 0.28 : 0.14 + Math.sin(t * 1.8) * 0.03;
      waterMat.color.setHex(isRain ? 0x357c91 : 0x3b9ab2);
      requestAnimationFrame(tickV16);
    }
    requestAnimationFrame(tickV16);
  }

  const origAdd = THREE.Scene.prototype.add;
  THREE.Scene.prototype.add = function (...args) {
    const res = origAdd.apply(this, args);
    if (!installed && this.isScene) {
      installed = 'pending';
      setTimeout(() => { installed = false; try { installV16(this); } catch (e) {} }, 150);
    }
    return res;
  };
})();
