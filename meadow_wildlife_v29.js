(function () {
  'use strict';
  if (typeof THREE === 'undefined' || !THREE.Scene) return;

  function parseHour() {
    try {
      var e = document.getElementById('day-time');
      if (!e) return 10;
      var m = e.textContent.match(/(\d{1,2}):(\d{2})/);
      return m ? parseInt(m[1], 10) + parseInt(m[2], 10) / 60 : 10;
    } catch (_) {
      return 10;
    }
  }

  function isRaining() {
    try {
      var e = document.getElementById('weather-pill');
      return !!(e && /rain|storm|shower/i.test(e.textContent));
    } catch (_) {
      return false;
    }
  }

  function buildDog(root) {
    var dog = new THREE.Group();
    dog.name = 'VH_HomesteadDog_v29';
    dog.position.set(4.2, 0, -1.8);

    var coatMat = new THREE.MeshStandardMaterial({ color: 0x2f2d2c, roughness: 0.86 });
    var creamMat = new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.9 });
    var noseMat = new THREE.MeshStandardMaterial({ color: 0x181414, roughness: 0.35 });
    var collarMat = new THREE.MeshStandardMaterial({ color: 0xc2493e, roughness: 0.6 });

    var torso = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 0.66), coatMat);
    torso.position.set(0, 0.42, 0);
    torso.castShadow = true;
    dog.add(torso);

    var chest = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.24, 0.14), creamMat);
    chest.position.set(0, 0.38, 0.29);
    dog.add(chest);

    var collar = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.025, 6, 12), collarMat);
    collar.position.set(0, 0.5, 0.31);
    collar.rotation.x = Math.PI * 0.42;
    dog.add(collar);

    var headGroup = new THREE.Group();
    headGroup.position.set(0, 0.62, 0.38);

    var skull = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.25, 0.28), coatMat);
    skull.castShadow = true;
    headGroup.add(skull);

    var muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.12, 0.18), creamMat);
    muzzle.position.set(0, -0.055, 0.18);
    muzzle.castShadow = true;
    headGroup.add(muzzle);

    var nose = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 5), noseMat);
    nose.position.set(0, -0.025, 0.27);
    headGroup.add(nose);

    var earGeo = new THREE.BoxGeometry(0.08, 0.15, 0.06);
    var earL = new THREE.Mesh(earGeo, coatMat);
    earL.position.set(-0.14, 0.12, 0.0);
    earL.rotation.z = 0.42;
    headGroup.add(earL);
    var earR = new THREE.Mesh(earGeo, coatMat);
    earR.position.set(0.14, 0.12, 0.0);
    earR.rotation.z = -0.42;
    headGroup.add(earR);

    var eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 6), noseMat);
    eyeL.position.set(-0.075, 0.035, 0.135);
    headGroup.add(eyeL);
    var eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 6), noseMat);
    eyeR.position.set(0.075, 0.035, 0.135);
    headGroup.add(eyeR);
    dog.add(headGroup);

    var legs = [];
    var legGeo = new THREE.CylinderGeometry(0.044, 0.038, 0.28, 6);
    var lc = [
      [-0.12, 0.22],
      [0.12, 0.22],
      [-0.12, -0.22],
      [0.12, -0.22]
    ];
    for (var i = 0; i < 4; i++) {
      var lp = new THREE.Group();
      lp.position.set(lc[i][0], 0.28, lc[i][1]);
      var lg = new THREE.Mesh(legGeo, coatMat);
      lg.position.y = -0.14;
      lg.castShadow = true;
      lp.add(lg);
      var pw = new THREE.Mesh(new THREE.SphereGeometry(0.046, 6, 5), creamMat);
      pw.scale.set(1, 0.65, 1.3);
      pw.position.set(0, -0.26, 0.02);
      lp.add(pw);
      dog.add(lp);
      legs.push(lp);
    }

    var tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.5, -0.32);
    var t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.048, 0.34, 6), coatMat);
    t1.position.set(0, 0.12, -0.1);
    t1.rotation.x = -0.68;
    tailPivot.add(t1);
    var tip = new THREE.Mesh(new THREE.SphereGeometry(0.042, 6, 5), creamMat);
    tip.position.set(0, 0.25, -0.21);
    tailPivot.add(tip);
    dog.add(tailPivot);

    root.add(dog);
    return { root: dog, head: headGroup, eyeL: eyeL, eyeR: eyeR, legs: legs, tail: tailPivot };
  }

  function buildSongbirds(root) {
    var specs = [
      { x: 8.15, y: 3.04, z: -0.9, body: 0x3b78b8, breast: 0xd98043 },
      { x: 8.28, y: 3.04, z: 0.75, body: 0x5c4b40, breast: 0xcf4d3b },
      { x: 14.0, y: 2.38, z: -8.9, body: 0x4585c4, breast: 0xecf0f5 },
      { x: 28.0, y: 2.38, z: -8.9, body: 0x6e5b48, breast: 0xe8b24c }
    ];
    var list = [];
    for (var i = 0; i < specs.length; i++) {
      var sp = specs[i];
      var b = new THREE.Group();
      b.position.set(sp.x, sp.y, sp.z);
      var bMat = new THREE.MeshStandardMaterial({ color: sp.body, roughness: 0.75 });
      var brMat = new THREE.MeshStandardMaterial({ color: sp.breast, roughness: 0.8 });
      var body = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 7), bMat);
      body.scale.set(0.9, 0.85, 1.3);
      b.add(body);
      var chest = new THREE.Mesh(new THREE.SphereGeometry(0.058, 7, 6), brMat);
      chest.position.set(0, -0.015, 0.045);
      b.add(chest);
      var head = new THREE.Mesh(new THREE.SphereGeometry(0.05, 7, 6), bMat);
      head.position.set(0, 0.055, 0.065);
      b.add(head);
      var beak = new THREE.Mesh(
        new THREE.ConeGeometry(0.016, 0.05, 5),
        new THREE.MeshStandardMaterial({ color: 0xe6b43c, roughness: 0.5 })
      );
      beak.rotation.x = Math.PI * 0.5;
      beak.position.set(0, 0.05, 0.125);
      b.add(beak);
      var wGeo = new THREE.PlaneGeometry(0.11, 0.06);
      var wL = new THREE.Mesh(wGeo, bMat);
      wL.position.set(-0.08, 0.02, -0.01);
      wL.rotation.x = -Math.PI * 0.35;
      b.add(wL);
      var wR = new THREE.Mesh(wGeo, bMat);
      wR.position.set(0.08, 0.02, -0.01);
      wR.rotation.x = -Math.PI * 0.35;
      b.add(wR);
      root.add(b);
      list.push({ root: b, head: head, wL: wL, wR: wR, baseY: sp.y, phase: i * 1.4 });
    }
    return list;
  }

  function buildDragonflies(root) {
    var list = [];
    var wingMat = new THREE.MeshBasicMaterial({
      color: 0xaef2ff,
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide
    });
    var colors = [0x2ea8b8, 0x4b74d6];
    for (var i = 0; i < 2; i++) {
      var d = new THREE.Group();
      var bMat = new THREE.MeshStandardMaterial({ color: colors[i], roughness: 0.3, metalness: 0.65 });
      var body = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.01, 0.24, 6), bMat);
      body.rotation.x = Math.PI / 2;
      d.add(body);
      var wGeo = new THREE.PlaneGeometry(0.24, 0.055);
      var wL = new THREE.Mesh(wGeo, wingMat);
      wL.position.set(-0.12, 0.015, 0.02);
      d.add(wL);
      var wR = new THREE.Mesh(wGeo, wingMat);
      wR.position.set(0.12, 0.015, 0.02);
      d.add(wR);
      d.position.set(34.5, 0.72, i === 0 ? -4.2 : 4.2);
      root.add(d);
      list.push({ root: d, wL: wL, wR: wR, baseZ: i === 0 ? -4.2 : 4.2, phase: i * 3.1 });
    }
    return list;
  }

  function install() {
    var origAdd = THREE.Scene.prototype.add;
    var hooked = false;
    THREE.Scene.prototype.add = function () {
      var res = origAdd.apply(this, arguments);
      if (!hooked) {
        hooked = true;
        var self = this;
        setTimeout(function () {
          try {
            if (self.getObjectByName && self.getObjectByName('VH_MeadowWildlife_v29')) return;
            var root = new THREE.Group();
            root.name = 'VH_MeadowWildlife_v29';

            var dog = buildDog(root);
            var birds = buildSongbirds(root);
            var flies = buildDragonflies(root);

            origAdd.call(self, root);

            var start = performance.now();
            var wp = [
              { x: 4.2, z: -1.8 },
              { x: 6.1, z: -0.9 },
              { x: 5.8, z: 1.4 },
              { x: 3.4, z: 0.9 }
            ];

            function tick(now) {
              requestAnimationFrame(tick);
              var t = (now - start) * 0.001;
              var rain = isRaining();
              var hr = parseHour();
              var night = hr >= 21.5 || hr < 5.5;

              var cy = t % 24;
              var si = Math.floor(cy / 6);
              var sT = (cy % 6) / 6;
              var walking = sT < 0.65 && !rain && !night;
              var a = wp[si];
              var c = wp[(si + 1) % 4];
              var ea = walking ? Math.min(1, sT / 0.65) : 1;
              dog.root.position.x = a.x + (c.x - a.x) * ea;
              dog.root.position.z = a.z + (c.z - a.z) * ea;
              dog.root.rotation.y = Math.atan2(c.x - a.x, c.z - a.z);

              if (walking) {
                var sr = Math.sin(t * 7.8) * 0.45;
                dog.legs[0].rotation.x = dog.legs[3].rotation.x = sr;
                dog.legs[1].rotation.x = dog.legs[2].rotation.x = -sr;
                dog.root.position.y = Math.abs(Math.sin(t * 7.8)) * 0.032;
              } else {
                for (var l = 0; l < 4; l++) dog.legs[l].rotation.x *= 0.85;
                dog.root.position.y = 0;
              }

              var wagSpeed = walking ? 6.2 : night ? 1.1 : 3.8;
              dog.tail.rotation.z = Math.sin(t * wagSpeed) * (night ? 0.14 : 0.46);
              dog.head.rotation.y = Math.sin(t * 1.1) * 0.22;
              var blink = t % 4.1;
              var ey = blink > 3.94 ? 0.12 : 1;
              dog.eyeL.scale.y = dog.eyeR.scale.y = ey;

              for (var b = 0; b < birds.length; b++) {
                var br = birds[b];
                var hop = Math.max(0, Math.sin(t * 2.2 + br.phase) - 0.82) * 0.45;
                br.root.position.y = br.baseY + hop;
                br.head.rotation.y = Math.sin(t * 1.8 + br.phase) * 0.55;
                var flap = hop > 0.01 ? Math.sin(t * 28) * 0.7 : 0.05;
                br.wL.rotation.z = flap;
                br.wR.rotation.z = -flap;
              }

              for (var f = 0; f < flies.length; f++) {
                var fl = flies[f];
                fl.root.visible = !rain && !night;
                if (fl.root.visible) {
                  fl.root.position.x = 34.5 + Math.sin(t * 1.45 + fl.phase) * 1.75;
                  fl.root.position.z = fl.baseZ + Math.cos(t * 1.1 + fl.phase) * 1.5;
                  fl.root.position.y = 0.65 + Math.sin(t * 3.1 + fl.phase) * 0.14;
                  fl.root.rotation.y = Math.atan2(
                    Math.cos(t * 1.45 + fl.phase) * 1.75,
                    -Math.sin(t * 1.1 + fl.phase) * 1.5
                  );
                  var wf = Math.sin(t * 42 + fl.phase) * 0.55;
                  fl.wL.rotation.z = wf;
                  fl.wR.rotation.z = -wf;
                }
              }
            }
            requestAnimationFrame(tick);
          } catch (err) {
            if (window.console && console.warn) console.warn('VH v29 init skipped:', err);
          }
        }, 310);
      }
      return res;
    };
  }

  install();
})();
