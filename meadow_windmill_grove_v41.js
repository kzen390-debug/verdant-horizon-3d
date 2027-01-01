(function () {
  'use strict';
  if (typeof THREE === 'undefined' || !THREE.Scene) return;

  function parseGameHour() {
    var el = document.getElementById('day-time');
    if (!el) return 10.5;
    var m = /(\d{1,2}):(\d{2})/.exec(el.textContent || '');
    if (!m) return 10.5;
    return parseInt(m[1], 10) + parseInt(m[2], 10) / 60;
  }

  function buildSignTexture(label) {
    var c = document.createElement('canvas');
    c.width = 256;
    c.height = 96;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#5a3b24';
    ctx.fillRect(0, 0, 256, 96);
    ctx.strokeStyle = '#d8b47c';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 240, 80);
    ctx.fillStyle = '#f8ecd3';
    ctx.font = 'bold 42px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 128, 50);
    return new THREE.CanvasTexture(c);
  }

  function buildHerbShed(root) {
    var g = new THREE.Group();
    g.name = 'VH_MeadowHerbShed_v41';

    var stoneMat = new THREE.MeshStandardMaterial({ color: 0x8f8c83, roughness: 0.92 });
    var wallMat = new THREE.MeshStandardMaterial({ color: 0xece3d0, roughness: 0.88 });
    var beamMat = new THREE.MeshStandardMaterial({ color: 0x4b3423, roughness: 0.84 });
    var roofMat = new THREE.MeshStandardMaterial({ color: 0x7b4c33, roughness: 0.86 });
    var doorMat = new THREE.MeshStandardMaterial({ color: 0x62422b, roughness: 0.78 });
    var brassMat = new THREE.MeshStandardMaterial({ color: 0xd9b35b, metalness: 0.65, roughness: 0.35 });
    var winMat = new THREE.MeshStandardMaterial({
      color: 0xffd78a,
      emissive: 0xffa840,
      emissiveIntensity: 0.25,
      roughness: 0.25
    });

    // Stone plinth
    var plinth = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.28, 2.6), stoneMat);
    plinth.position.y = 0.14;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    g.add(plinth);

    // Cream stucco body
    var body = new THREE.Mesh(new THREE.BoxGeometry(3.1, 2.0, 2.3), wallMat);
    body.position.y = 1.28;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    // Corner oak posts
    var corners = [[-1.56, -1.16], [1.56, -1.16], [-1.56, 1.16], [1.56, 1.16]];
    for (var i = 0; i < corners.length; i++) {
      var post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.06, 0.16), beamMat);
      post.position.set(corners[i][0], 1.28, corners[i][1]);
      post.castShadow = true;
      g.add(post);
    }

    // Horizontal timber belt beams
    var beltF = new THREE.Mesh(new THREE.BoxGeometry(3.26, 0.12, 0.12), beamMat);
    beltF.position.set(0, 2.26, 1.16);
    var beltB = beltF.clone();
    beltB.position.z = -1.16;
    g.add(beltF, beltB);

    // Pitched cedar gable roof
    var roofL = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.14, 1.85), roofMat);
    roofL.position.set(0, 2.74, -0.68);
    roofL.rotation.x = 0.56;
    roofL.castShadow = true;
    roofL.receiveShadow = true;
    var roofR = roofL.clone();
    roofR.position.z = 0.68;
    roofR.rotation.x = -0.56;
    var ridge = new THREE.Mesh(new THREE.BoxGeometry(3.86, 0.14, 0.2), beamMat);
    ridge.position.y = 3.24;
    ridge.castShadow = true;
    g.add(roofL, roofR, ridge);

    // Recessed door & brass knob (facing north toward the plaza/picnic)
    var doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.56, 0.08), beamMat);
    doorFrame.position.set(-0.55, 1.06, -1.17);
    var door = new THREE.Mesh(new THREE.BoxGeometry(0.78, 1.44, 0.08), doorMat);
    door.position.set(-0.55, 1.02, -1.19);
    var knob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), brassMat);
    knob.position.set(-0.26, 1.02, -1.25);
    g.add(doorFrame, door, knob);

    // Mullioned glowing window + flower box
    var winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.78, 0.08), beamMat);
    winFrame.position.set(0.75, 1.45, -1.17);
    var winPane = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.62, 0.06), winMat);
    winPane.position.set(0.75, 1.45, -1.2);
    var mullV = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.64, 0.08), beamMat);
    mullV.position.set(0.75, 1.45, -1.21);
    var mullH = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.05, 0.08), beamMat);
    mullH.position.set(0.75, 1.45, -1.21);
    g.add(winFrame, winPane, mullV, mullH);

    var fBox = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.22, 0.26), doorMat);
    fBox.position.set(0.75, 0.96, -1.28);
    fBox.castShadow = true;
    g.add(fBox);
    var flowerCols = [0x9f76c7, 0xf2b544, 0xe87b70, 0x9f76c7, 0xf2b544];
    for (var f = 0; f < flowerCols.length; f++) {
      var bloom = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 7, 6),
        new THREE.MeshStandardMaterial({ color: flowerCols[f], roughness: 0.78 })
      );
      bloom.position.set(0.41 + f * 0.17, 1.12, -1.29);
      g.add(bloom);
    }

    // Hanging HERBS signboard
    var signMat = new THREE.MeshStandardMaterial({ map: buildSignTexture('HERBS'), roughness: 0.72 });
    var sign = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.36, 0.06), signMat);
    sign.position.set(-0.55, 2.06, -1.32);
    sign.castShadow = true;
    g.add(sign);

    // Rain barrel at corner
    var barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.68, 10), doorMat);
    barrel.position.set(-1.95, 0.34, -0.55);
    barrel.castShadow = true;
    var hoop = new THREE.Mesh(new THREE.TorusGeometry(0.265, 0.02, 6, 12), beamMat);
    hoop.rotation.x = Math.PI * 0.5;
    hoop.position.set(-1.95, 0.52, -0.55);
    var waterTop = new THREE.Mesh(
      new THREE.CircleGeometry(0.23, 10),
      new THREE.MeshStandardMaterial({ color: 0x3b7a8c, roughness: 0.12, metalness: 0.2 })
    );
    waterTop.rotation.x = -Math.PI * 0.5;
    waterTop.position.set(-1.95, 0.69, -0.55);
    g.add(barrel, hoop, waterTop);

    g.position.set(18.5, 0, 16.5);
    root.add(g);
    return { winMat: winMat };
  }

  function buildHerbBed(root, x, z, tint) {
    var g = new THREE.Group();
    var stoneMat = new THREE.MeshStandardMaterial({ color: 0x9b9890, roughness: 0.92 });
    var soilMat = new THREE.MeshStandardMaterial({ color: 0x4b3828, roughness: 0.96 });
    var leafMat = new THREE.MeshStandardMaterial({ color: 0x4b7d4c, roughness: 0.85 });
    var bloomMat = new THREE.MeshStandardMaterial({ color: tint, roughness: 0.78 });

    var rim = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.28, 1.15), stoneMat);
    rim.position.y = 0.14;
    rim.castShadow = true;
    rim.receiveShadow = true;
    var soil = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.22, 0.9), soilMat);
    soil.position.y = 0.2;
    soil.receiveShadow = true;
    g.add(rim, soil);

    for (var i = 0; i < 10; i++) {
      var lx = -0.56 + (i % 5) * 0.28 + (Math.random() - 0.5) * 0.06;
      var lz = (i < 5 ? -0.2 : 0.2) + (Math.random() - 0.5) * 0.08;
      var tuft = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 5), leafMat);
      tuft.position.set(lx, 0.42, lz);
      tuft.castShadow = true;
      g.add(tuft);
      var tip = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 5), bloomMat);
      tip.position.set(lx, 0.58, lz);
      g.add(tip);
    }

    g.position.set(x, 0, z);
    root.add(g);
  }

  function buildThinGrass(root, count) {
    // Tapered curved 4-segment ribbon blade
    var geo = new THREE.BufferGeometry();
    var verts = new Float32Array([
      -0.028, 0.0, 0.0,    0.028, 0.0, 0.0,   -0.022, 0.16, 0.01,
       0.028, 0.0, 0.0,    0.022, 0.16, 0.01, -0.022, 0.16, 0.01,
      -0.022, 0.16, 0.01,  0.022, 0.16, 0.01, -0.013, 0.34, 0.04,
       0.022, 0.16, 0.01,  0.013, 0.34, 0.04, -0.013, 0.34, 0.04,
      -0.013, 0.34, 0.04,  0.013, 0.34, 0.04,  0.0,   0.52, 0.09
    ]);
    geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
    geo.computeVertexNormals();

    var mat = new THREE.MeshStandardMaterial({
      color: 0x6ea64d,
      roughness: 0.72,
      side: THREE.DoubleSide
    });
    var inst = new THREE.InstancedMesh(geo, mat, count);
    inst.receiveShadow = true;

    var base = [];
    var dummy = new THREE.Object3D();
    var col = new THREE.Color();
    var idx = 0;
    for (var tries = 0; tries < count * 5 && idx < count; tries++) {
      var x = 13.8 + Math.random() * 9.4;
      var z = 13.6 + Math.random() * 6.6;
      // Clear shed & herb beds
      if (Math.abs(x - 18.5) < 2.25 && Math.abs(z - 16.5) < 1.85) continue;
      if (Math.abs(x - 15.9) < 1.05 && Math.abs(z - 16.2) < 0.75) continue;
      if (Math.abs(x - 21.1) < 1.05 && Math.abs(z - 16.2) < 0.75) continue;

      var s = 0.72 + Math.random() * 0.65;
      var ry = Math.random() * Math.PI * 2;
      base.push({ x: x, z: z, s: s, ry: ry, ph: Math.random() * Math.PI * 2 });
      dummy.position.set(x, 0, z);
      dummy.rotation.set(0, ry, 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
      col.setHSL(0.24 + Math.random() * 0.05, 0.45 + Math.random() * 0.14, 0.36 + Math.random() * 0.14);
      inst.setColorAt(idx, col);
      idx++;
    }
    inst.count = idx;
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    root.add(inst);
    return { inst: inst, base: base, dummy: dummy };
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
            if (self.getObjectByName && self.getObjectByName('VH_MeadowHerbGrove_v41')) return;
            var root = new THREE.Group();
            root.name = 'VH_MeadowHerbGrove_v41';

            var shed = buildHerbShed(root);
            buildHerbBed(root, 15.9, 16.2, 0x9c74d6);
            buildHerbBed(root, 21.1, 16.2, 0xf2b544);
            var grass = buildThinGrass(root, 260);

            origAdd.call(self, root);

            var start = performance.now();
            var lastClock = 0;
            var hour = 10.5;
            function tick(now) {
              requestAnimationFrame(tick);
              var t = (now - start) * 0.001;
              if (now - lastClock > 800) {
                hour = parseGameHour();
                lastClock = now;
              }
              var isNight = hour >= 18.0 || hour <= 6.2;
              shed.winMat.emissiveIntensity = isNight ? 1.15 : 0.18;

              for (var i = 0; i < grass.base.length; i++) {
                var b = grass.base[i];
                var sway = Math.sin(t * 1.65 + b.x * 0.45 + b.ph) * 0.16;
                grass.dummy.position.set(b.x, 0, b.z);
                grass.dummy.rotation.set(sway * 0.55, b.ry, sway);
                grass.dummy.scale.set(b.s, b.s, b.s);
                grass.dummy.updateMatrix();
                grass.inst.setMatrixAt(i, grass.dummy.matrix);
              }
              grass.inst.instanceMatrix.needsUpdate = true;
            }
            requestAnimationFrame(tick);
          } catch (err) {
            if (window.console && console.warn) console.warn('VH v41 init skipped:', err);
          }
        }, 480);
      }
      return res;
    };
  }

  install();
})();
