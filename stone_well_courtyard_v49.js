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

  function buildWellCourtyard(root) {
    var cx = -16.5, cz = 14.5;
    var g = new THREE.Group();
    g.position.set(cx, 0, cz);

    var stoneMat = new THREE.MeshStandardMaterial({ color: 0x8f8b83, roughness: 0.92 });
    var darkStoneMat = new THREE.MeshStandardMaterial({ color: 0x706c64, roughness: 0.95 });
    var woodMat = new THREE.MeshStandardMaterial({ color: 0x6f4a2b, roughness: 0.86 });
    var roofMat = new THREE.MeshStandardMaterial({ color: 0x5c3c27, roughness: 0.9 });
    var ironMat = new THREE.MeshStandardMaterial({ color: 0x3b3d40, metalness: 0.78, roughness: 0.42 });
    var ropeMat = new THREE.MeshStandardMaterial({ color: 0xc2ab7d, roughness: 0.95 });
    var waterMat = new THREE.MeshStandardMaterial({ color: 0x2f6d82, roughness: 0.14, metalness: 0.35, transparent: true, opacity: 0.88 });
    var lanternMat = new THREE.MeshStandardMaterial({ color: 0xffd175, emissive: 0xffa833, emissiveIntensity: 0.18, roughness: 0.25 });

    // Circular flagstone patio apron
    var patio = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.35, 0.12, 20), stoneMat);
    patio.position.y = 0.06;
    patio.receiveShadow = true;
    g.add(patio);

    // Well masonry ring & coping lip
    var rim = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.26, 0.86, 18, 1, true), darkStoneMat);
    rim.position.y = 0.54;
    rim.castShadow = true;
    rim.receiveShadow = true;
    g.add(rim);

    var torus = new THREE.Mesh(new THREE.TorusGeometry(1.14, 0.14, 10, 20), stoneMat);
    torus.rotation.x = Math.PI / 2;
    torus.position.y = 0.98;
    torus.castShadow = true;
    g.add(torus);

    // Shimmering well water interior disc
    var water = new THREE.Mesh(new THREE.CircleGeometry(1.04, 18), waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.y = 0.78;
    g.add(water);

    // Twin cedar roof posts
    for (var s = -1; s <= 1; s += 2) {
      var post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.25, 0.18), woodMat);
      post.position.set(s * 1.12, 2.02, 0);
      post.castShadow = true;
      g.add(post);

      var brace = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.62, 0.11), woodMat);
      brace.position.set(s * 0.88, 2.86, 0);
      brace.rotation.z = s * Math.PI / 4;
      g.add(brace);
    }

    // Pitched gabled roof
    var roofGeo = new THREE.BoxGeometry(2.85, 0.12, 1.48);
    var roofF = new THREE.Mesh(roofGeo, roofMat);
    roofF.position.set(0, 3.36, 0.52);
    roofF.rotation.x = 0.5;
    roofF.castShadow = true;
    roofF.receiveShadow = true;
    g.add(roofF);

    var roofB = new THREE.Mesh(roofGeo, roofMat);
    roofB.position.set(0, 3.36, -0.52);
    roofB.rotation.x = -0.5;
    roofB.castShadow = true;
    roofB.receiveShadow = true;
    g.add(roofB);

    var ridge = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.15, 0.2), woodMat);
    ridge.position.set(0, 3.72, 0);
    g.add(ridge);

    // Iron crank axle, rope coil & hanging wooden bucket
    var axle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.48, 8), ironMat);
    axle.rotation.z = Math.PI / 2;
    axle.position.y = 2.05;
    g.add(axle);

    var coil = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.36, 12), ropeMat);
    coil.rotation.z = Math.PI / 2;
    coil.position.y = 2.05;
    g.add(coil);

    var rope = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.72, 6), ropeMat);
    rope.position.y = 1.66;
    g.add(rope);

    var bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.28, 12), woodMat);
    bucket.position.y = 1.24;
    bucket.castShadow = true;
    g.add(bucket);
    var hoop = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.018, 6, 12), ironMat);
    hoop.rotation.x = Math.PI / 2;
    hoop.position.y = 1.32;
    g.add(hoop);

    // Hanging post lantern
    var hook = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.06), ironMat);
    hook.position.set(1.32, 2.7, 0);
    g.add(hook);
    var lantern = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.18), lanternMat);
    lantern.position.set(1.44, 2.52, 0);
    g.add(lantern);

    // Two stone garden benches symmetrically flanking the well
    var benchAngles = [0.65, Math.PI - 0.65];
    for (var b = 0; b < benchAngles.length; b++) {
      var ba = benchAngles[b];
      var bg = new THREE.Group();
      bg.position.set(Math.cos(ba) * 2.45, 0.12, Math.sin(ba) * 2.45);
      bg.rotation.y = -ba + Math.PI / 2;
      var seat = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.12, 0.44), stoneMat);
      seat.position.y = 0.44;
      seat.castShadow = true;
      seat.receiveShadow = true;
      bg.add(seat);
      for (var l = -1; l <= 1; l += 2) {
        var leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.34), darkStoneMat);
        leg.position.set(l * 0.48, 0.21, 0);
        leg.castShadow = true;
        bg.add(leg);
      }
      g.add(bg);
    }

    // Two timber flower planter boxes
    var planterPos = [[-2.35, -1.55], [2.35, -1.55]];
    var flowerCols = [0xf2a65a, 0x99b8e6, 0xf7d070];
    for (var p = 0; p < planterPos.length; p++) {
      var box = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.42, 0.56), woodMat);
      box.position.set(planterPos[p][0], 0.32, planterPos[p][1]);
      box.castShadow = true;
      g.add(box);
      for (var f = 0; f < 5; f++) {
        var fl = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.12, 0),
          new THREE.MeshStandardMaterial({ color: flowerCols[(f + p) % flowerCols.length], roughness: 0.72 })
        );
        fl.position.set(planterPos[p][0] + (f - 2) * 0.13, 0.6, planterPos[p][1] + ((f % 2) - 0.5) * 0.14);
        g.add(fl);
      }
    }

    root.add(g);

    // Winding stepping-stone path curving NE toward farmstead crossroads
    for (var k = 0; k < 9; k++) {
      var t = k / 8;
      var sx = -14.2 + t * 7.4;
      var sz = 12.6 - t * 5.0 + Math.sin(t * Math.PI) * 0.9;
      var slab = new THREE.Mesh(new THREE.CylinderGeometry(0.46 + (k % 2) * 0.08, 0.5, 0.08, 8), stoneMat);
      slab.position.set(sx, 0.04, sz);
      slab.rotation.y = k * 0.7;
      slab.receiveShadow = true;
      root.add(slab);
    }

    return lanternMat;
  }

  function buildCourtyardGrass(root) {
    var segs = 5;
    var pos = [], uvs = [], idx = [];
    for (var s = 0; s <= segs; s++) {
      var t = s / segs;
      var hw = 0.036 * (1.0 - t * 0.86);
      pos.push(-hw, t * 0.54, t * t * 0.11, hw, t * 0.54, t * t * 0.11);
      uvs.push(0, t, 1, t);
      if (s < segs) {
        var b = s * 2;
        idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();

    var uniforms = { uTime: { value: 0 } };
    var mat = new THREE.ShaderMaterial({
      uniforms: uniforms,
      vertexShader: [
        'uniform float uTime;',
        'varying float vH;',
        'void main() {',
        '  vH = uv.y;',
        '  vec3 p = position;',
        '  vec4 ip = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);',
        '  p.x += sin(uTime * 1.85 + ip.x * 0.5 + ip.z * 0.45) * 0.13 * uv.y * uv.y;',
        '  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(p, 1.0);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'varying float vH;',
        'void main() {',
        '  vec3 col = mix(vec3(0.17, 0.36, 0.14), vec3(0.46, 0.68, 0.25), vH);',
        '  gl_FragColor = vec4(col, 1.0);',
        '}'
      ].join('\n'),
      side: THREE.DoubleSide
    });

    var count = 260;
    var mesh = new THREE.InstancedMesh(geo, mat, count);
    var dummy = new THREE.Object3D();
    var placed = 0;
    for (var i = 0; placed < count && i < count * 3; i++) {
      var u = ((i * 67.31) % 1000) / 1000;
      var v = ((i * 39.89) % 1000) / 1000;
      var x = -21.5 + u * 10.0;
      var z = 10.0 + v * 9.5;
      var dx = x - (-16.5), dz = z - 14.5;
      if (dx * dx + dz * dz < 11.4) continue;
      dummy.position.set(x, 0, z);
      dummy.rotation.set(0, ((i * 137.5) % 360) * Math.PI / 180, 0);
      dummy.scale.set(1, 0.8 + ((i * 23) % 100) / 170, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(placed, dummy.matrix);
      placed++;
    }
    mesh.count = placed;
    mesh.instanceMatrix.needsUpdate = true;
    root.add(mesh);
    return uniforms;
  }

  function install() {
    var origAdd = THREE.Scene.prototype.add;
    var injected = false;
    THREE.Scene.prototype.add = function () {
      var res = origAdd.apply(this, arguments);
      if (!injected && this.children && this.children.length >= 6) {
        injected = true;
        var scene = this;
        setTimeout(function () {
          try {
            if (scene.getObjectByName('VH_StoneWellCourtyard_v49')) return;
            var root = new THREE.Group();
            root.name = 'VH_StoneWellCourtyard_v49';
            var lanternMat = buildWellCourtyard(root);
            var grassUniforms = buildCourtyardGrass(root);
            origAdd.call(scene, root);

            var t0 = performance.now();
            function tick(now) {
              requestAnimationFrame(tick);
              var t = (now - t0) * 0.001;
              grassUniforms.uTime.value = t;
              var hour = parseGameHour();
              var dusk = (hour >= 18.6 || hour <= 5.8) ? 1.0 : (hour > 16.9 ? (hour - 16.9) / 1.7 : (hour < 7.2 ? 1.0 - (hour - 5.8) / 1.4 : 0.0));
              lanternMat.emissiveIntensity = 0.14 + dusk * (1.28 + 0.16 * Math.sin(t * 3.8));
            }
            requestAnimationFrame(tick);
          } catch (err) {
            if (window.console && console.warn) console.warn('VH v49 init skipped:', err);
          }
        }, 650);
      }
      return res;
    };
  }

  install();
})();
