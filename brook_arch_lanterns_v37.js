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

  function buildPergola(root) {
    var g = new THREE.Group();
    g.name = 'VH_EastbankPergola_v37';
    g.position.set(41.2, 0, -2.2);

    var cedarMat = new THREE.MeshStandardMaterial({ color: 0x8b5d38, roughness: 0.86 });
    var darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x5d3d24, roughness: 0.88 });
    var stoneMat = new THREE.MeshStandardMaterial({ color: 0x7c786e, roughness: 0.92 });
    var leafMat = new THREE.MeshStandardMaterial({ color: 0x4f7d3a, roughness: 0.84 });
    var bloomMat = new THREE.MeshStandardMaterial({ color: 0xb591d6, roughness: 0.72 });
    var ceramicMat = new THREE.MeshStandardMaterial({ color: 0xeee9df, roughness: 0.35 });

    // Raised deck platform
    var deck = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.24, 4.2), cedarMat);
    deck.position.y = 0.12;
    deck.castShadow = true;
    deck.receiveShadow = true;
    g.add(deck);

    // 4 stone footings & timber corner posts
    var corners = [[-1.95, -1.75], [1.95, -1.75], [-1.95, 1.75], [1.95, 1.75]];
    for (var i = 0; i < corners.length; i++) {
      var cx = corners[i][0], cz = corners[i][1];
      var foot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.42), stoneMat);
      foot.position.set(cx, 0.34, cz);
      foot.receiveShadow = true;
      g.add(foot);

      var post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.75, 0.24), darkWoodMat);
      post.position.set(cx, 1.82, cz);
      post.castShadow = true;
      g.add(post);
    }

    // Perimeter cross beams
    var beamL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.22, 4.3), darkWoodMat);
    beamL.position.set(-1.95, 3.22, 0);
    beamL.castShadow = true;
    g.add(beamL);
    var beamR = beamL.clone();
    beamR.position.x = 1.95;
    g.add(beamR);

    // 7 pergola overhead rafters
    for (var r = -3; r <= 3; r++) {
      var rafter = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.14, 0.12), cedarMat);
      rafter.position.set(0, 3.38, r * 0.56);
      rafter.castShadow = true;
      g.add(rafter);
    }

    // Draped wisteria vines & foliage clusters
    var vineClusters = [];
    for (var v = 0; v < 10; v++) {
      var vx = -1.8 + (v % 5) * 0.9;
      var vz = v < 5 ? -1.6 : 1.6;
      var leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), leafMat);
      leaf.position.set(vx, 3.36, vz);
      g.add(leaf);
      var drop = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.62, 6), bloomMat);
      drop.rotation.x = Math.PI;
      drop.position.set(vx, 2.95, vz);
      g.add(drop);
      vineClusters.push(drop);
    }

    // Low oak tea table + ceramic teapot & cups
    var table = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 0.95), cedarMat);
    table.position.set(0, 0.66, 0);
    table.castShadow = true;
    table.receiveShadow = true;
    g.add(table);

    var tLeg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.72), darkWoodMat);
    tLeg.position.set(-0.55, 0.43, 0);
    g.add(tLeg);
    var tLegR = tLeg.clone();
    tLegR.position.x = 0.55;
    g.add(tLegR);

    var pot = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), ceramicMat);
    pot.position.set(-0.18, 0.82, 0.05);
    g.add(pot);
    var cup1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.1, 8), ceramicMat);
    cup1.position.set(0.24, 0.76, -0.14);
    g.add(cup1);
    var cup2 = cup1.clone();
    cup2.position.set(0.28, 0.76, 0.18);
    g.add(cup2);

    root.add(g);
    return { vines: vineClusters };
  }

  function buildStoneLantern(root, x, z) {
    var g = new THREE.Group();
    g.position.set(x, 0, z);
    var stoneMat = new THREE.MeshStandardMaterial({ color: 0x858076, roughness: 0.93 });
    var darkMat = new THREE.MeshStandardMaterial({ color: 0x5c5851, roughness: 0.94 });

    var base = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.44, 0.22, 6), darkMat);
    base.position.y = 0.11;
    base.castShadow = true;
    base.receiveShadow = true;
    g.add(base);

    var shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.95, 6), stoneMat);
    shaft.position.y = 0.68;
    shaft.castShadow = true;
    g.add(shaft);

    var tray = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.22, 0.14, 6), stoneMat);
    tray.position.y = 1.22;
    g.add(tray);

    var coreMat = new THREE.MeshStandardMaterial({
      color: 0xffe4aa,
      emissive: 0xffaa44,
      emissiveIntensity: 0.22,
      roughness: 0.25
    });
    var core = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.28), coreMat);
    core.position.y = 1.46;
    g.add(core);

    var roof = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.34, 6), darkMat);
    roof.position.y = 1.78;
    roof.castShadow = true;
    g.add(roof);

    var pLight = new THREE.PointLight(0xffb85a, 0.0, 8.5, 2);
    pLight.position.y = 1.5;
    g.add(pLight);

    root.add(g);
    return { coreMat: coreMat, light: pLight };
  }

  function buildEastbankGrass(root) {
    var count = 240;
    var bladeGeo = new THREE.PlaneGeometry(0.065, 0.56, 1, 3);
    bladeGeo.translate(0, 0.28, 0);
    var pos = bladeGeo.attributes.position;
    for (var v = 0; v < pos.count; v++) {
      var y = pos.getY(v);
      var t = y / 0.56;
      pos.setX(v, pos.getX(v) * (1.0 - t * 0.8));
      pos.setZ(v, t * t * 0.15);
    }
    bladeGeo.computeVertexNormals();

    var grassMat = new THREE.MeshStandardMaterial({
      color: 0x55913e,
      roughness: 0.8,
      side: THREE.DoubleSide
    });
    var inst = new THREE.InstancedMesh(bladeGeo, grassMat, count);
    var dummy = new THREE.Object3D();
    var data = [];
    for (var i = 0; i < count; i++) {
      var x = 36.8 + Math.random() * 7.5;
      var z = -9.5 + Math.random() * 15.5;
      if (x > 38.6 && x < 43.8 && z > -4.6 && z < 0.2) x -= 2.4;
      var sc = 0.72 + Math.random() * 0.85;
      var ry = Math.random() * Math.PI * 2;
      dummy.position.set(x, 0, z);
      dummy.rotation.set(0, ry, 0);
      dummy.scale.set(1, sc, 1);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
      data.push({ x: x, z: z, sc: sc, ry: ry, ph: Math.random() * 6.28 });
    }
    inst.instanceMatrix.needsUpdate = true;
    root.add(inst);
    return { inst: inst, dummy: dummy, data: data };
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
            if (self.getObjectByName && self.getObjectByName('VH_EastbankGarden_v37')) return;
            var root = new THREE.Group();
            root.name = 'VH_EastbankGarden_v37';

            var pergola = buildPergola(root);
            var lanterns = [
              buildStoneLantern(root, 38.4, -4.4),
              buildStoneLantern(root, 38.4, 0.2)
            ];
            var grass = buildEastbankGrass(root);

            origAdd.call(self, root);

            var start = performance.now();
            function tick(now) {
              requestAnimationFrame(tick);
              var t = (now - start) * 0.001;
              var hr = parseHour();
              var rain = isRaining();
              var dusk = hr >= 18.0 || hr < 6.0;

              for (var l = 0; l < lanterns.length; l++) {
                lanterns[l].light.intensity += ((dusk ? 1.5 : 0.0) - lanterns[l].light.intensity) * 0.04;
                lanterns[l].coreMat.emissiveIntensity += ((dusk ? 1.85 : 0.22) - lanterns[l].coreMat.emissiveIntensity) * 0.04;
              }

              for (var v = 0; v < pergola.vines.length; v++) {
                pergola.vines[v].rotation.z = Math.sin(t * (rain ? 2.4 : 1.1) + v * 0.9) * (rain ? 0.14 : 0.06);
              }

              var amp = rain ? 0.26 : 0.11;
              var spd = rain ? 3.1 : 1.55;
              var dm = grass.dummy;
              var dt = grass.data;
              for (var i = 0; i < dt.length; i++) {
                var b = dt[i];
                dm.position.set(b.x, 0, b.z);
                dm.rotation.set(Math.sin(t * spd + b.ph) * amp, b.ry, Math.cos(t * spd * 0.8 + b.ph) * amp * 0.45);
                dm.scale.set(1, b.sc, 1);
                dm.updateMatrix();
                grass.inst.setMatrixAt(i, dm.matrix);
              }
              grass.inst.instanceMatrix.needsUpdate = true;
            }
            requestAnimationFrame(tick);
          } catch (err) {
            if (window.console && console.warn) console.warn('VH v37 init skipped:', err);
          }
        }, 460);
      }
      return res;
    };
  }

  install();
})();
