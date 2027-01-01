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

  function buildBellShrine(root) {
    var g = new THREE.Group();
    g.name = 'VH_BellShrine_v33';
    g.position.set(-14.2, 0, 12.8);
    g.rotation.y = Math.PI * 0.22;

    var stoneMat = new THREE.MeshStandardMaterial({ color: 0x827e75, roughness: 0.92 });
    var darkStoneMat = new THREE.MeshStandardMaterial({ color: 0x625e57, roughness: 0.94 });
    var plasterMat = new THREE.MeshStandardMaterial({ color: 0xeee5d5, roughness: 0.86 });
    var timberMat = new THREE.MeshStandardMaterial({ color: 0x6c482d, roughness: 0.88 });
    var slateMat = new THREE.MeshStandardMaterial({ color: 0x424c58, roughness: 0.72, metalness: 0.14 });
    var bronzeMat = new THREE.MeshStandardMaterial({ color: 0xc29248, roughness: 0.36, metalness: 0.8 });

    // Stepped stone plinth
    var base1 = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.22, 3.8), darkStoneMat);
    base1.position.y = 0.11;
    base1.castShadow = true;
    base1.receiveShadow = true;
    g.add(base1);

    var base2 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.22, 3.2), stoneMat);
    base2.position.y = 0.33;
    base2.castShadow = true;
    base2.receiveShadow = true;
    g.add(base2);

    // 4 timber-and-stone pillars
    var px = 1.55, pz = 1.25;
    var corners = [[-px, -pz], [px, -pz], [-px, pz], [px, pz]];
    for (var i = 0; i < corners.length; i++) {
      var cx = corners[i][0], cz = corners[i][1];
      var pier = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.82, 0.46), stoneMat);
      pier.position.set(cx, 0.85, cz);
      pier.castShadow = true;
      pier.receiveShadow = true;
      g.add(pier);

      var post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.3, 0.28), timberMat);
      post.position.set(cx, 2.38, cz);
      post.castShadow = true;
      g.add(post);
    }

    // Back plaster sanctuary wall with glowing stained-glass lancet window
    var backWall = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.65, 0.3), plasterMat);
    backWall.position.set(0, 1.76, -1.25);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    g.add(backWall);

    var frameMat = timberMat;
    var winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.55, 0.36), frameMat);
    winFrame.position.set(0, 1.98, -1.25);
    g.add(winFrame);

    var glassMat = new THREE.MeshStandardMaterial({
      color: 0xffe4a8,
      emissive: 0xffaa44,
      emissiveIntensity: 0.22,
      roughness: 0.28
    });
    var glass = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.32, 0.39), glassMat);
    glass.position.set(0, 1.98, -1.25);
    g.add(glass);

    // Roof eaves beams
    var frontBeam = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.22, 0.26), timberMat);
    frontBeam.position.set(0, 3.45, 1.25);
    g.add(frontBeam);
    var backBeam = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.22, 0.26), timberMat);
    backBeam.position.set(0, 3.45, -1.25);
    g.add(backBeam);

    // Pitched slate gable roof
    var leftRoof = new THREE.Mesh(new THREE.BoxGeometry(4.35, 0.2, 2.25), slateMat);
    leftRoof.position.set(0, 4.12, -0.82);
    leftRoof.rotation.x = 0.62;
    leftRoof.castShadow = true;
    leftRoof.receiveShadow = true;
    g.add(leftRoof);

    var rightRoof = new THREE.Mesh(new THREE.BoxGeometry(4.35, 0.2, 2.25), slateMat);
    rightRoof.position.set(0, 4.12, 0.82);
    rightRoof.rotation.x = -0.62;
    rightRoof.castShadow = true;
    rightRoof.receiveShadow = true;
    g.add(rightRoof);

    var ridge = new THREE.Mesh(new THREE.BoxGeometry(4.45, 0.2, 0.24), timberMat);
    ridge.position.set(0, 4.78, 0);
    g.add(ridge);

    // Swaying cast-bronze bell on wooden yoke
    var bellPivot = new THREE.Group();
    bellPivot.position.set(0, 3.42, 0.08);
    var yoke = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.14, 0.16), timberMat);
    yoke.position.y = -0.05;
    bellPivot.add(yoke);

    var bellBody = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.42, 0.56, 12), bronzeMat);
    bellBody.position.y = -0.4;
    bellBody.castShadow = true;
    bellPivot.add(bellBody);

    var bellRim = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.045, 6, 14), bronzeMat);
    bellRim.rotation.x = Math.PI / 2;
    bellRim.position.y = -0.66;
    bellPivot.add(bellRim);

    var clapper = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), bronzeMat);
    clapper.position.y = -0.68;
    bellPivot.add(clapper);
    g.add(bellPivot);

    // Warm sanctuary light for dusk/night
    var sanctLight = new THREE.PointLight(0xffb85c, 0.0, 9.5, 2);
    sanctLight.position.set(0, 2.0, -0.4);
    g.add(sanctLight);

    root.add(g);
    return { bellPivot: bellPivot, glassMat: glassMat, light: sanctLight };
  }

  function buildBenchAndLantern(root) {
    var ironMat = new THREE.MeshStandardMaterial({ color: 0x2a2e33, roughness: 0.48, metalness: 0.72 });
    var woodMat = new THREE.MeshStandardMaterial({ color: 0x855a36, roughness: 0.85 });
    var stoneMat = new THREE.MeshStandardMaterial({ color: 0x7d7a72, roughness: 0.92 });

    // Cedar & stone bench facing the shrine
    var bench = new THREE.Group();
    bench.position.set(-10.8, 0, 12.6);
    bench.rotation.y = -Math.PI * 0.28;
    var seat = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.1, 0.52), woodMat);
    seat.position.y = 0.48;
    seat.castShadow = true;
    seat.receiveShadow = true;
    bench.add(seat);
    var legL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.44, 0.42), stoneMat);
    legL.position.set(-0.68, 0.22, 0);
    legL.castShadow = true;
    bench.add(legL);
    var legR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.44, 0.42), stoneMat);
    legR.position.set(0.68, 0.22, 0);
    legR.castShadow = true;
    bench.add(legR);
    root.add(bench);

    // Iron shepherd's crook lantern post
    var post = new THREE.Group();
    post.position.set(-11.4, 0, 14.0);
    var shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 2.55, 7), ironMat);
    shaft.position.y = 1.275;
    shaft.castShadow = true;
    post.add(shaft);
    var arm = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.05, 0.05), ironMat);
    arm.position.set(-0.24, 2.52, 0);
    post.add(arm);
    var bulbMat = new THREE.MeshStandardMaterial({
      color: 0xffe8b0,
      emissive: 0xffb347,
      emissiveIntensity: 0.2,
      roughness: 0.25
    });
    var bulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), bulbMat);
    bulb.position.set(-0.48, 2.34, 0);
    post.add(bulb);
    var pLight = new THREE.PointLight(0xffbe66, 0.0, 8.0, 2);
    pLight.position.set(-0.48, 2.28, 0);
    post.add(pLight);
    root.add(post);

    return { bulbMat: bulbMat, light: pLight };
  }

  function buildFlagstones(root) {
    var stoneMat = new THREE.MeshStandardMaterial({ color: 0x8b867b, roughness: 0.94 });
    var pts = [
      [-8.0, 10.2, 0.55, 0.4],
      [-8.9, 10.7, 0.5, 0.36],
      [-9.7, 11.2, 0.58, 0.42],
      [-10.6, 11.7, 0.52, 0.38],
      [-11.4, 12.1, 0.56, 0.4],
      [-12.2, 12.4, 0.52, 0.36],
      [-12.9, 12.6, 0.6, 0.42]
    ];
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      var m = new THREE.Mesh(new THREE.CylinderGeometry(p[2], p[2] * 1.08, 0.07, 7), stoneMat);
      m.position.set(p[0], 0.02, p[1]);
      m.scale.set(1, 1, p[3] / p[2]);
      m.rotation.y = i * 0.8;
      m.receiveShadow = true;
      root.add(m);
    }
  }

  function buildSlenderGrass(root) {
    var count = 280;
    var bladeGeo = new THREE.PlaneGeometry(0.065, 0.52, 1, 3);
    bladeGeo.translate(0, 0.26, 0);
    var pos = bladeGeo.attributes.position;
    for (var v = 0; v < pos.count; v++) {
      var y = pos.getY(v);
      var t = y / 0.52;
      pos.setX(v, pos.getX(v) * (1.0 - t * 0.82));
      pos.setZ(v, t * t * 0.14);
    }
    bladeGeo.computeVertexNormals();

    var grassMat = new THREE.MeshStandardMaterial({
      color: 0x5c9642,
      roughness: 0.78,
      side: THREE.DoubleSide
    });
    var inst = new THREE.InstancedMesh(bladeGeo, grassMat, count);
    var dummy = new THREE.Object3D();
    var baseRot = [];
    for (var i = 0; i < count; i++) {
      var ang = Math.random() * Math.PI * 2;
      var rad = 2.6 + Math.random() * 5.2;
      var x = -14.2 + Math.cos(ang) * rad;
      var z = 12.8 + Math.sin(ang) * rad;
      var sc = 0.7 + Math.random() * 0.8;
      var ry = Math.random() * Math.PI * 2;
      dummy.position.set(x, 0.0, z);
      dummy.rotation.set(0, ry, 0);
      dummy.scale.set(1, sc, 1);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
      baseRot.push({ x: x, z: z, sc: sc, ry: ry, ph: Math.random() * 6.28 });
    }
    inst.instanceMatrix.needsUpdate = true;
    root.add(inst);
    return { inst: inst, dummy: dummy, data: baseRot };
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
            if (self.getObjectByName && self.getObjectByName('VH_BellShrineRoot_v33')) return;
            var root = new THREE.Group();
            root.name = 'VH_BellShrineRoot_v33';

            var shrine = buildBellShrine(root);
            var props = buildBenchAndLantern(root);
            buildFlagstones(root);
            var grass = buildSlenderGrass(root);

            origAdd.call(self, root);

            var start = performance.now();
            function tick(now) {
              requestAnimationFrame(tick);
              var t = (now - start) * 0.001;
              var hr = parseHour();
              var rain = isRaining();
              var dusk = hr >= 18.0 || hr < 6.0;

              // Gentle bronze bell sway
              shrine.bellPivot.rotation.z = Math.sin(t * (rain ? 2.1 : 1.05)) * (rain ? 0.14 : 0.055);

              // Dusk sanctuary & lantern glow
              var targetSanct = dusk ? 1.6 : 0.0;
              var targetEm = dusk ? 1.75 : 0.2;
              shrine.light.intensity += (targetSanct - shrine.light.intensity) * 0.04;
              shrine.glassMat.emissiveIntensity += (targetEm - shrine.glassMat.emissiveIntensity) * 0.04;
              props.light.intensity += ((dusk ? 1.35 : 0.0) - props.light.intensity) * 0.04;
              props.bulbMat.emissiveIntensity += ((dusk ? 1.9 : 0.2) - props.bulbMat.emissiveIntensity) * 0.04;

              // Subtle wind sway on slender grass patch
              var amp = rain ? 0.28 : 0.12;
              var spd = rain ? 3.2 : 1.6;
              var dm = grass.dummy;
              var dt = grass.data;
              for (var i = 0; i < dt.length; i++) {
                var b = dt[i];
                dm.position.set(b.x, 0.0, b.z);
                dm.rotation.set(Math.sin(t * spd + b.ph) * amp, b.ry, Math.cos(t * spd * 0.8 + b.ph) * amp * 0.5);
                dm.scale.set(1, b.sc, 1);
                dm.updateMatrix();
                grass.inst.setMatrixAt(i, dm.matrix);
              }
              grass.inst.instanceMatrix.needsUpdate = true;
            }
            requestAnimationFrame(tick);
          } catch (err) {
            if (window.console && console.warn) console.warn('VH v33 init skipped:', err);
          }
        }, 400);
      }
      return res;
    };
  }

  install();
})();
