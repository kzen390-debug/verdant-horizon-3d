(function () {
  if (typeof THREE === 'undefined' || !THREE.Scene) return;
  let installed = false;

  function installV23(scene) {
    if (installed) return;
    installed = true;

    const grp = new THREE.Group();
    grp.name = 'verdant_evening_lanterns_v23';

    const wireMat = new THREE.MeshBasicMaterial({ color: 0x222624 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xb8903c, roughness: 0.35, metalness: 0.8 });
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0.92 });
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xffb85c,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    // 1. 3 Sagging Festoon String-Light Cables with 36 Warm Fairy Bulbs
    const lines = [
      { a: new THREE.Vector3(21, 3.2, -10.8), b: new THREE.Vector3(12.8, 3.0, -5.8), sag: 0.55, count: 12 },
      { a: new THREE.Vector3(21, 3.2, -10.8), b: new THREE.Vector3(29.2, 3.0, -5.8), sag: 0.55, count: 12 },
      { a: new THREE.Vector3(31.8, 2.55, 1.35), b: new THREE.Vector3(37.2, 2.55, 1.35), sag: 0.42, count: 12 }
    ];
    const bulbGeo = new THREE.SphereGeometry(0.085, 6, 5);
    const haloGeo = new THREE.SphereGeometry(0.26, 7, 5);
    const bulbs = [];

    lines.forEach((ln, li) => {
      const pts = [];
      for (let i = 0; i <= ln.count; i++) {
        const u = i / ln.count;
        const p = new THREE.Vector3().lerpVectors(ln.a, ln.b, u);
        p.y -= Math.sin(u * Math.PI) * ln.sag;
        pts.push(p);
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const wire = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.016, 4, false), wireMat);
      grp.add(wire);

      for (let i = 1; i < ln.count; i++) {
        const p = pts[i];
        const b = new THREE.Mesh(bulbGeo, bulbMat);
        b.position.set(p.x, p.y - 0.1, p.z);
        grp.add(b);
        const h = new THREE.Mesh(haloGeo, haloMat);
        h.position.copy(b.position);
        grp.add(h);
        bulbs.push({ b, h, ph: li * 2.1 + i * 0.65 });
      }
    });

    [[31.8, 1.35], [37.2, 1.35]].forEach(([px, pz]) => {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.07, 2.6, 6),
        new THREE.MeshStandardMaterial({ color: 0x5c3c24, roughness: 0.85 })
      );
      post.position.set(px, 1.3, pz);
      post.castShadow = true;
      grp.add(post);
    });

    // 2. 28 Shimmering Brook Surface Glints (golden day / silver-blue night)
    const glintMat = new THREE.MeshBasicMaterial({
      color: 0xffe8b0,
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const glintGeo = new THREE.PlaneGeometry(0.28, 0.09);
    const glints = [];
    let seed = 23001;
    function rand() {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    }
    for (let i = 0; i < 28; i++) {
      const m = new THREE.Mesh(glintGeo, glintMat);
      m.rotation.x = -Math.PI / 2;
      const gx = 33.25 + rand() * 2.5;
      const gz = -14.5 + rand() * 29;
      m.position.set(gx, 0.045, gz);
      m.rotation.z = rand() * Math.PI;
      grp.add(m);
      glints.push({ m, x: gx, z: gz, ph: rand() * Math.PI * 2, spd: 1.5 + rand() * 2.4 });
    }

    // 3. 8 Low Brass Homestead Solar Path Stakes
    const stakes = [
      [-1.3, 4.6], [1.3, 4.6], [-1.3, 6.4], [1.3, 6.4],
      [-5.6, 2.4], [-5.6, 4.8], [4.0, 2.4], [4.0, 4.8]
    ];
    stakes.forEach(([sx, sz]) => {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.46, 6), brassMat);
      st.position.set(sx, 0.23, sz);
      grp.add(st);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.09, 6), brassMat);
      cap.position.set(sx, 0.56, sz);
      grp.add(cap);
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 6), bulbMat);
      lens.position.set(sx, 0.47, sz);
      grp.add(lens);
      const sh = new THREE.Mesh(new THREE.SphereGeometry(0.24, 6, 5), haloMat);
      sh.position.set(sx, 0.47, sz);
      grp.add(sh);
    });

    scene.add(grp);

    const timeEl = document.getElementById('day-time');
    const colDay = new THREE.Color(0xffe6ad);
    const colNight = new THREE.Color(0xd2e4ff);

    function tickV23(now) {
      const t = now * 0.001;
      let dusk = 0;
      if (timeEl) {
        const m = timeEl.textContent.match(/(\d{1,2}):(\d{2})/);
        if (m) {
          const hr = parseInt(m[1], 10) + parseInt(m[2], 10) / 60;
          if (hr >= 18 || hr < 6.0) dusk = 1;
          else if (hr >= 16.2) dusk = (hr - 16.2) / 1.8;
          else if (hr <= 7.2) dusk = (7.2 - hr) / 1.2;
        }
      }

      const flicker = 0.88 + Math.sin(t * 5.8) * 0.12;
      haloMat.opacity = dusk * 0.36 * flicker;
      bulbMat.opacity = 0.35 + dusk * 0.62;

      glintMat.color.lerpColors(colDay, colNight, dusk);
      glintMat.opacity = 0.18 + (1 - Math.abs(dusk - 0.5) * 2) * 0.18 + Math.sin(t * 2.1) * 0.08;
      for (let i = 0; i < glints.length; i++) {
        const g = glints[i];
        const s = 0.45 + Math.abs(Math.sin(t * g.spd + g.ph)) * 0.85;
        g.m.scale.set(s, 0.85, 1);
      }

      requestAnimationFrame(tickV23);
    }
    requestAnimationFrame(tickV23);
  }

  const origAdd = THREE.Scene.prototype.add;
  THREE.Scene.prototype.add = function (...args) {
    const res = origAdd.apply(this, args);
    if (!installed && this.isScene) {
      installed = 'pending';
      setTimeout(() => { installed = false; try { installV23(this); } catch (e) {} }, 260);
    }
    return res;
  };
})();
