(function () {
  if (typeof THREE === 'undefined' || !THREE.Scene) return;
  let installed = false;

  function installV18(scene) {
    if (installed) return;
    installed = true;

    const grp = new THREE.Group();
    grp.name = 'verdant_farm_life_v18';

    const woodWarm = new THREE.MeshStandardMaterial({ color: 0x99693b, roughness: 0.8 });
    const woodDark = new THREE.MeshStandardMaterial({ color: 0x5c3c24, roughness: 0.86 });
    const cedarMat = new THREE.MeshStandardMaterial({ color: 0x7a422b, roughness: 0.88 });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x2f3338, roughness: 0.42, metalness: 0.78 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a442, roughness: 0.32, metalness: 0.82 });
    const soilMat = new THREE.MeshStandardMaterial({ color: 0x4b3626, roughness: 0.96 });
    const combMat = new THREE.MeshStandardMaterial({ color: 0xd93829, roughness: 0.65 });
    const beakMat = new THREE.MeshStandardMaterial({ color: 0xf2a724, roughness: 0.6 });

    // 1. 3 Articulated Homestead Chickens pecking in sunny south yard (-2.8..2.6, 0, 7.2..9.4)
    const chColors = [0xf7f2e7, 0xd48f4e, 0xe8dfd1];
    const chickens = [];
    [[-2.4, 7.8, 0.6], [0.4, 8.9, -0.8], [2.2, 7.4, 2.2]].forEach(([cx, cz, yaw], i) => {
      const cg = new THREE.Group();
      const feather = new THREE.MeshStandardMaterial({ color: chColors[i], roughness: 0.9 });
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.42), feather);
      body.position.y = 0.28; body.castShadow = true; body.receiveShadow = true; cg.add(body);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.16), feather);
      tail.position.set(0, 0.42, -0.22); tail.rotation.x = 0.45; cg.add(tail);
      // Wings
      const wL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.28), feather);
      wL.position.set(-0.18, 0.3, 0); cg.add(wL);
      const wR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.28), feather);
      wR.position.set(0.18, 0.3, 0); cg.add(wR);
      // Articulated head/neck pivot for pecking bob
      const headG = new THREE.Group();
      headG.position.set(0, 0.38, 0.18);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.18), feather);
      head.position.set(0, 0.08, 0.04); head.castShadow = true; headG.add(head);
      const comb = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.12), combMat);
      comb.position.set(0, 0.2, 0.04); headG.add(comb);
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.09, 4), beakMat);
      beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.06, 0.16); headG.add(beak);
      cg.add(headG);
      // Legs
      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.04), beakMat);
      legL.position.set(-0.08, 0.08, 0); cg.add(legL);
      const legR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.04), beakMat);
      legR.position.set(0.08, 0.08, 0); cg.add(legR);

      cg.position.set(cx, 0, cz); cg.rotation.y = yaw;
      grp.add(cg);
      chickens.push({ g: cg, headG, wL, wR, legL, legR, bx: cx, bz: cz, yaw, ph: i * 2.1 });
    });

    // 2. 2 Wooden Apiary Beehives & 10 Orbiting Honeybees near Apple Orchard (38.6, 0, -4.4 / -2.9)
    const bees = [];
    const beeBodyMat = new THREE.MeshBasicMaterial({ color: 0xf5c542 });
    const beeWingMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.72, side: THREE.DoubleSide });
    [[-4.4], [-2.9]].forEach(([hz], hi) => {
      const hg = new THREE.Group();
      hg.position.set(38.6, 0, hz); hg.rotation.y = -Math.PI * 0.45;
      const legBase = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.24, 0.76), woodDark);
      legBase.position.y = 0.12; legBase.castShadow = true; hg.add(legBase);
      for (let t = 0; t < 2; t++) {
        const box = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.34, 0.68), woodWarm);
        box.position.y = 0.41 + t * 0.35; box.castShadow = true; box.receiveShadow = true; hg.add(box);
      }
      const lid = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.1, 0.84), cedarMat);
      lid.position.y = 0.96; lid.rotation.x = 0.1; lid.castShadow = true; hg.add(lid);
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 0.05), ironMat);
      slot.position.set(0, 0.3, 0.35); hg.add(slot);
      grp.add(hg);

      for (let b = 0; b < 5; b++) {
        const bg = new THREE.Group();
        const bd = new THREE.Mesh(new THREE.SphereGeometry(0.036, 5, 5), beeBodyMat);
        bg.add(bd);
        const wg = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.045), beeWingMat);
        wg.rotation.x = Math.PI / 2; wg.position.y = 0.03; bg.add(wg);
        grp.add(bg);
        bees.push({ g: bg, wg, hx: 38.6, hz, ph: hi * 3.1 + b * 1.25, rad: 0.68 + (b % 3) * 0.22, spd: 2.2 + (b % 4) * 0.35 });
      }
    });

    // 3. Spinning Brass Rooster Weathervane atop Homestead Windmill Cap (-12.5, 10.05, -10.5)
    const vane = new THREE.Group();
    vane.position.set(-12.5, 10.05, -10.5);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 1.35, 6), ironMat);
    mast.position.y = 0.67; vane.add(mast);
    const arrow = new THREE.Group();
    arrow.position.y = 1.28;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.3, 5), brassMat);
    shaft.rotation.z = Math.PI / 2; arrow.add(shaft);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 4), brassMat);
    tip.rotation.z = -Math.PI / 2; tip.position.x = 0.72; arrow.add(tip);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.04), brassMat);
    fin.position.x = -0.62; arrow.add(fin);
    vane.add(arrow);
    grp.add(vane);

    // 4. Wooden Wheelbarrow & Rain Barrel by south Homestead fence (2.6, 0, 5.2)
    const wb = new THREE.Group();
    wb.position.set(2.6, 0, 5.2); wb.rotation.y = 0.72;
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.32, 0.96), woodWarm);
    tray.position.set(0, 0.48, 0); tray.rotation.x = -0.08; tray.castShadow = true; wb.add(tray);
    const mound = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 6), soilMat);
    mound.scale.set(1.0, 0.52, 1.2); mound.position.set(0, 0.64, 0); wb.add(mound);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 6, 12), ironMat);
    wheel.rotation.y = Math.PI / 2; wheel.position.set(0, 0.24, 0.62); wheel.castShadow = true; wb.add(wheel);
    for (const sx of [-0.26, 0.26]) {
      const hdl = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.55, 6), woodDark);
      hdl.rotation.x = Math.PI / 2; hdl.position.set(sx, 0.36, -0.18); wb.add(hdl);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.32, 0.06), woodDark);
      leg.position.set(sx, 0.16, -0.35); wb.add(leg);
    }
    grp.add(wb);

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.31, 0.84, 10), woodWarm);
    barrel.position.set(3.55, 0.42, 5.55); barrel.castShadow = true; barrel.receiveShadow = true; grp.add(barrel);
    [0.2, 0.66].forEach(hy => {
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.335, 0.022, 6, 12), ironMat);
      hoop.rotation.x = Math.PI / 2; hoop.position.set(3.55, hy, 5.55); grp.add(hoop);
    });

    scene.add(grp);

    const weatherEl = document.getElementById('weather-pill');
    function tickV18(now) {
      const t = now * 0.001;
      const isRain = weatherEl && weatherEl.textContent.trim().toLowerCase() === 'rain';

      // Chickens pecking & fluttering
      for (let i = 0; i < chickens.length; i++) {
        const c = chickens[i];
        const peck = Math.max(0, Math.sin(t * 1.4 + c.ph));
        c.headG.rotation.x = peck * 0.72 + Math.sin(t * 9.5 + c.ph) * 0.08 * peck;
        const step = Math.sin(t * 3.8 + c.ph) * (1 - peck) * 0.22;
        c.legL.rotation.x = step; c.legR.rotation.x = -step;
        const drift = Math.sin(t * 0.35 + c.ph) * 0.42;
        c.g.position.x = c.bx + Math.sin(c.yaw) * drift;
        c.g.position.z = c.bz + Math.cos(c.yaw) * drift;
        const flap = Math.sin(t * 12 + c.ph) * (isRain ? 0.22 : 0.06);
        c.wL.rotation.z = flap; c.wR.rotation.z = -flap;
      }

      // Orbiting honeybees (shelter in hives during rain)
      for (let i = 0; i < bees.length; i++) {
        const b = bees[i];
        b.g.visible = !isRain;
        if (!b.g.visible) continue;
        const a = t * b.spd + b.ph;
        b.g.position.set(b.hx + Math.cos(a) * b.rad, 0.95 + Math.sin(a * 2.1) * 0.24, b.hz + Math.sin(a) * b.rad * 0.85);
        b.wg.scale.x = 0.75 + Math.abs(Math.sin(t * 42 + i)) * 0.55;
      }

      // Windmill weathervane gently turning with wind
      arrow.rotation.y = Math.sin(t * (isRain ? 1.8 : 0.45)) * (isRain ? 1.15 : 0.42) + 0.6;

      requestAnimationFrame(tickV18);
    }
    requestAnimationFrame(tickV18);
  }

  const origAdd = THREE.Scene.prototype.add;
  THREE.Scene.prototype.add = function (...args) {
    const res = origAdd.apply(this, args);
    if (!installed && this.isScene) {
      installed = 'pending';
      setTimeout(() => { installed = false; try { installV18(this); } catch (e) {} }, 180);
    }
    return res;
  };
})();
