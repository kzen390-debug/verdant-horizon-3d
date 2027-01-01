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

  function makeAwningTexture(stripeColor) {
    var c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#f8f0df';
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = stripeColor;
    for (var x = 0; x < 256; x += 64) {
      ctx.fillRect(x, 0, 32, 128);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.06)';
    ctx.fillRect(0, 108, 256, 20);
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 1);
    return t;
  }

  function buildStall(root, opts) {
    var st = new THREE.Group();
    st.name = opts.name;
    st.position.set(opts.x, 0, opts.z);
    st.rotation.y = opts.rotY;

    var woodMat = new THREE.MeshStandardMaterial({ color: 0x7c5335, roughness: 0.88 });
    var darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x563924, roughness: 0.9 });
    var counterTopMat = new THREE.MeshStandardMaterial({ color: 0xb68658, roughness: 0.78 });

    var posts = [
      [-1.35, -0.78, 2.35],
      [1.35, -0.78, 2.35],
      [-1.35, 0.78, 2.02],
      [1.35, 0.78, 2.02]
    ];
    for (var p = 0; p < posts.length; p++) {
      var po = new THREE.Mesh(new THREE.BoxGeometry(0.11, posts[p][2], 0.11), darkWoodMat);
      po.position.set(posts[p][0], posts[p][2] * 0.5, posts[p][1]);
      po.castShadow = true;
      po.receiveShadow = true;
      st.add(po);
    }

    var base = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.84, 1.38), woodMat);
    base.position.set(0, 0.42, 0.08);
    base.castShadow = true;
    base.receiveShadow = true;
    st.add(base);

    var top = new THREE.Mesh(new THREE.BoxGeometry(2.88, 0.09, 1.56), counterTopMat);
    top.position.set(0, 0.88, 0.08);
    top.castShadow = true;
    top.receiveShadow = true;
    st.add(top);

    var awningMat = new THREE.MeshStandardMaterial({
      map: makeAwningTexture(opts.stripeColor),
      roughness: 0.92,
      side: THREE.DoubleSide
    });
    var awning = new THREE.Mesh(new THREE.PlaneGeometry(3.05, 1.92), awningMat);
    awning.position.set(0, 2.24, 0.0);
    awning.rotation.x = -Math.PI * 0.5 + 0.22;
    awning.castShadow = true;
    st.add(awning);

    var valance = new THREE.Mesh(new THREE.PlaneGeometry(3.05, 0.22), awningMat);
    valance.position.set(0, 1.94, 0.92);
    st.add(valance);

    var bulbMat = new THREE.MeshStandardMaterial({
      color: 0xffe09c,
      emissive: 0xffb347,
      emissiveIntensity: 0.15,
      roughness: 0.25
    });
    var cord = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.26, 6), darkWoodMat);
    cord.position.set(0, 1.98, 0.72);
    st.add(cord);
    var bulb = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), bulbMat);
    bulb.position.set(0, 1.82, 0.72);
    st.add(bulb);

    var light = new THREE.PointLight(0xffb85c, 0, 7.5, 2);
    light.position.set(0, 1.78, 0.72);
    st.add(light);

    if (opts.type === 'bakery') {
      var crustMat = new THREE.MeshStandardMaterial({ color: 0xc98b45, roughness: 0.84 });
      for (var b = 0; b < 4; b++) {
        var loaf = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), crustMat);
        loaf.scale.set(1.35, 0.65, 0.95);
        loaf.position.set(-0.92 + b * 0.42, 0.99, 0.12 + (b % 2) * 0.18);
        loaf.castShadow = true;
        st.add(loaf);
      }
      var jarColors = [0xb3394e, 0xd46b2c, 0x7b4c8f];
      for (var j = 0; j < 3; j++) {
        var jar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.075, 0.078, 0.18, 8),
          new THREE.MeshStandardMaterial({ color: jarColors[j], roughness: 0.28, metalness: 0.1 })
        );
        jar.position.set(0.55 + j * 0.26, 1.01, 0.08);
        jar.castShadow = true;
        st.add(jar);
        var lid = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.08, 0.035, 8),
          new THREE.MeshStandardMaterial({ color: 0xf4e8d2, roughness: 0.55 })
        );
        lid.position.set(0.55 + j * 0.26, 1.11, 0.08);
        st.add(lid);
      }
    } else {
      var crateMat = new THREE.MeshStandardMaterial({ color: 0x9b7048, roughness: 0.9 });
      var prodColors = [0xd67c32, 0x73a84f, 0xd9a742];
      for (var cr = 0; cr < 3; cr++) {
        var cx = -0.82 + cr * 0.82;
        var crate = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.18, 0.52), crateMat);
        crate.position.set(cx, 1.01, 0.08);
        crate.castShadow = true;
        st.add(crate);
        var itemMat = new THREE.MeshStandardMaterial({ color: prodColors[cr], roughness: 0.72 });
        for (var k = 0; k < 4; k++) {
          var v = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 7), itemMat);
          v.position.set(
            cx + (k % 2 === 0 ? -0.14 : 0.14),
            1.13,
            0.08 + (k < 2 ? -0.11 : 0.11)
          );
          v.castShadow = true;
          st.add(v);
        }
      }
    }

    root.add(st);
    return { bulbMat: bulbMat, light: light };
  }

  function buildBarrel(root, x, z) {
    var b = new THREE.Group();
    b.position.set(x, 0, z);
    var body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.3, 0.72, 10),
      new THREE.MeshStandardMaterial({ color: 0x7d5536, roughness: 0.88 })
    );
    body.position.y = 0.36;
    body.castShadow = true;
    body.receiveShadow = true;
    b.add(body);
    var hoopMat = new THREE.MeshStandardMaterial({ color: 0x3a3d42, roughness: 0.55, metalness: 0.65 });
    for (var i = 0; i < 2; i++) {
      var hoop = new THREE.Mesh(new THREE.TorusGeometry(0.315, 0.018, 6, 14), hoopMat);
      hoop.rotation.x = Math.PI / 2;
      hoop.position.y = i === 0 ? 0.18 : 0.54;
      b.add(hoop);
    }
    root.add(b);
  }

  function buildFlowerUrn(root, x, z) {
    var urn = new THREE.Group();
    urn.position.set(x, 0, z);
    var clayMat = new THREE.MeshStandardMaterial({ color: 0xb86644, roughness: 0.84 });
    var pot = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.22, 0.46, 10), clayMat);
    pot.position.y = 0.23;
    pot.castShadow = true;
    pot.receiveShadow = true;
    urn.add(pot);
    var rim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.036, 6, 12), clayMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.46;
    urn.add(rim);
    var foliage = new THREE.Group();
    foliage.position.y = 0.5;
    var leafMat = new THREE.MeshStandardMaterial({ color: 0x4b7d3c, roughness: 0.88 });
    var bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), leafMat);
    bush.scale.set(1.15, 0.72, 1.15);
    bush.castShadow = true;
    foliage.add(bush);
    var fc = [0x9f7fd9, 0xf2b23e, 0xe87b9e];
    for (var i = 0; i < 6; i++) {
      var a = (i / 6) * Math.PI * 2;
      var fl = new THREE.Mesh(
        new THREE.SphereGeometry(0.068, 7, 6),
        new THREE.MeshStandardMaterial({ color: fc[i % fc.length], roughness: 0.65 })
      );
      fl.position.set(Math.cos(a) * 0.19, 0.14 + (i % 2) * 0.05, Math.sin(a) * 0.19);
      foliage.add(fl);
    }
    urn.add(foliage);
    root.add(urn);
    return foliage;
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
            if (self.getObjectByName && self.getObjectByName('VH_MarketStalls_v28')) return;
            var root = new THREE.Group();
            root.name = 'VH_MarketStalls_v28';

            var s1 = buildStall(root, {
              name: 'VH_BakeryStall_v28',
              x: 13.8,
              z: -9.2,
              rotY: 0.42,
              stripeColor: 'rgba(182, 58, 52, 0.85)',
              type: 'bakery'
            });
            var s2 = buildStall(root, {
              name: 'VH_ProduceStall_v28',
              x: 28.2,
              z: -9.2,
              rotY: -0.42,
              stripeColor: 'rgba(66, 128, 86, 0.85)',
              type: 'produce'
            });

            buildBarrel(root, 11.6, -8.8);
            buildBarrel(root, 30.3, -8.8);

            var f1 = buildFlowerUrn(root, 17.6, -8.6);
            var f2 = buildFlowerUrn(root, 24.4, -8.6);

            origAdd.call(self, root);

            var lanterns = [s1, s2];
            var start = performance.now();

            function tick(now) {
              requestAnimationFrame(tick);
              var t = (now - start) * 0.001;
              var hr = parseHour();
              var duskOn = hr >= 17.5 || hr < 6.2;
              var targetGlow = duskOn ? 1.15 : 0.0;
              var targetEmissive = duskOn ? 1.45 : 0.08;

              for (var i = 0; i < lanterns.length; i++) {
                var flick = duskOn ? (Math.sin(t * 6.3 + i * 2.1) * 0.08) : 0;
                lanterns[i].light.intensity += ((targetGlow + flick) - lanterns[i].light.intensity) * 0.06;
                lanterns[i].bulbMat.emissiveIntensity += ((targetEmissive + flick) - lanterns[i].bulbMat.emissiveIntensity) * 0.06;
              }

              f1.rotation.z = Math.sin(t * 1.15) * 0.04;
              f2.rotation.z = Math.sin(t * 1.15 + 1.8) * 0.04;
            }
            requestAnimationFrame(tick);
          } catch (err) {
            if (window.console && console.warn) console.warn('VH v28 init skipped:', err);
          }
        }, 300);
      }
      return res;
    };
  }

  install();
})();
