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
    ctx.fillStyle = '#5c3d1e';
    ctx.fillRect(0, 0, 256, 96);
    ctx.strokeStyle = '#e6b85c';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 240, 80);
    ctx.fillStyle = '#fff3d4';
    ctx.font = 'bold 42px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 128, 50);
    return new THREE.CanvasTexture(c);
  }

  function buildApiaryPavilion(root) {
    var g = new THREE.Group();
    g.position.set(-17.5, 0, -14.5);

    var stoneMat = new THREE.MeshStandardMaterial({ color: 0x8f8a80, roughness: 0.92 });
    var woodMat = new THREE.MeshStandardMaterial({ color: 0x734b2a, roughness: 0.85 });
    var plankMat = new THREE.MeshStandardMaterial({ color: 0xa67c4e, roughness: 0.82 });
    var roofMat = new THREE.MeshStandardMaterial({ color: 0x61402a, roughness: 0.9 });
    var brassMat = new THREE.MeshStandardMaterial({ color: 0xc99c3c, metalness: 0.72, roughness: 0.35 });
    var honeyMat = new THREE.MeshStandardMaterial({ color: 0xf2ad2e, emissive: 0x5c3200, emissiveIntensity: 0.25, roughness: 0.25, metalness: 0.08 });
    var lanternMat = new THREE.MeshStandardMaterial({ color: 0xffd27a, emissive: 0xffad3b, emissiveIntensity: 0.2, roughness: 0.2 });

    var plinth = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.24, 3.4), stoneMat);
    plinth.position.y = 0.12;
    plinth.receiveShadow = true;
    plinth.castShadow = true;
    g.add(plinth);

    var deck = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.08, 3.0), plankMat);
    deck.position.y = 0.28;
    deck.receiveShadow = true;
    g.add(deck);

    var postPositions = [[-2.1, -1.2], [2.1, -1.2], [-2.1, 1.2], [2.1, 1.2]];
    for (var i = 0; i < postPositions.length; i++) {
      var px = postPositions[i][0], pz = postPositions[i][1];
      var post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.55, 0.22), woodMat);
      post.position.set(px, 1.55, pz);
      post.castShadow = true;
      g.add(post);

      var foot = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.32), stoneMat);
      foot.position.set(px, 0.36, pz);
      g.add(foot);
    }

    // Diagonal knee braces along front & back
    for (var b = -1; b <= 1; b += 2) {
      var braceL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, 0.12), woodMat);
      braceL.position.set(-1.82, 2.38, b * 1.2);
      braceL.rotation.z = -Math.PI / 4;
      g.add(braceL);
      var braceR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, 0.12), woodMat);
      braceR.position.set(1.82, 2.38, b * 1.2);
      braceR.rotation.z = Math.PI / 4;
      g.add(braceR);
    }

    // Crossbeams
    var beamF = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.18, 0.18), woodMat);
    beamF.position.set(0, 2.75, 1.2);
    beamF.castShadow = true;
    g.add(beamF);
    var beamB = beamF.clone();
    beamB.position.z = -1.2;
    g.add(beamB);

    // Pitched gabled roof
    var roofGeo = new THREE.BoxGeometry(5.5, 0.14, 2.15);
    var roofL = new THREE.Mesh(roofGeo, roofMat);
    roofL.position.set(0, 3.22, -0.78);
    roofL.rotation.x = -0.44;
    roofL.castShadow = true;
    roofL.receiveShadow = true;
    g.add(roofL);

    var roofR = new THREE.Mesh(roofGeo, roofMat);
    roofR.position.set(0, 3.22, 0.78);
    roofR.rotation.x = 0.44;
    roofR.castShadow = true;
    roofR.receiveShadow = true;
    g.add(roofR);

    var ridge = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.16, 0.24), woodMat);
    ridge.position.set(0, 3.68, 0);
    g.add(ridge);

    // Hanging HONEY signboard
    var signMat = new THREE.MeshStandardMaterial({ map: buildSignTexture('HONEY'), roughness: 0.7 });
    var sign = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.56, 0.08), signMat);
    sign.position.set(0, 2.42, 1.24);
    sign.castShadow = true;
    g.add(sign);

    // Display shelf with golden honey jars
    var shelf = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.1, 0.62), plankMat);
    shelf.position.set(0, 1.05, -0.72);
    shelf.castShadow = true;
    g.add(shelf);
    for (var s = -1; s <= 1; s += 2) {
      var leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, 0.44), woodMat);
      leg.position.set(s * 1.1, 0.68, -0.72);
      g.add(leg);
    }
    var jarX = [-0.88, -0.46, 0.0, 0.44, 0.88];
    for (var j = 0; j < jarX.length; j++) {
      var jar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.26, 10), honeyMat);
      jar.position.set(jarX[j], 1.23, -0.72);
      g.add(jar);
      var lid = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 10), brassMat);
      lid.position.set(jarX[j], 1.38, -0.72);
      g.add(lid);
    }

    // Eave brass lantern
    var chain = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.28, 6), brassMat);
    chain.position.set(1.55, 2.54, 1.08);
    g.add(chain);
    var lBody = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, 0.22), lanternMat);
    lBody.position.set(1.55, 2.28, 1.08);
    g.add(lBody);
    var lCap = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.14, 4), brassMat);
    lCap.position.set(1.55, 2.48, 1.08);
    lCap.rotation.y = Math.PI / 4;
    g.add(lCap);

    root.add(g);
    return lanternMat;
  }

  function buildHives(root) {
    var specs = [
      { x: -19.8, z: -12.6, col: 0xf4ead2, rot: 0.18 },
      { x: -17.5, z: -11.9, col: 0xe8d089, rot: -0.05 },
      { x: -15.2, z: -12.6, col: 0xadc2a2, rot: -0.22 }
    ];
    var stoneMat = new THREE.MeshStandardMaterial({ color: 0x8a877f, roughness: 0.94 });
    var roofMat = new THREE.MeshStandardMaterial({ color: 0x626b70, roughness: 0.65, metalness: 0.32 });
    var slitMat = new THREE.MeshBasicMaterial({ color: 0x1c140e });
    var woodMat = new THREE.MeshStandardMaterial({ color: 0x7c5330, roughness: 0.85 });

    for (var i = 0; i < specs.length; i++) {
      var sp = specs[i];
      var h = new THREE.Group();
      h.position.set(sp.x, 0, sp.z);
      h.rotation.y = sp.rot;

      var pad = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.14, 1.05), stoneMat);
      pad.position.y = 0.07;
      pad.receiveShadow = true;
      h.add(pad);

      var stand = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.28, 0.78), woodMat);
      stand.position.y = 0.28;
      stand.castShadow = true;
      h.add(stand);

      var boxMat = new THREE.MeshStandardMaterial({ color: sp.col, roughness: 0.78 });
      var lowerBox = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.44, 0.76), boxMat);
      lowerBox.position.y = 0.64;
      lowerBox.castShadow = true;
      lowerBox.receiveShadow = true;
      h.add(lowerBox);

      var upperBox = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.38, 0.76), boxMat);
      upperBox.position.y = 1.06;
      upperBox.castShadow = true;
      h.add(upperBox);

      var board = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.05, 0.22), woodMat);
      board.position.set(0, 0.45, 0.46);
      h.add(board);

      var slit = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.04), slitMat);
      slit.position.set(0, 0.5, 0.38);
      h.add(slit);

      var cap = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.1, 0.92), roofMat);
      cap.position.y = 1.3;
      cap.rotation.x = 0.06;
      cap.castShadow = true;
      h.add(cap);

      root.add(h);
    }
  }

  function buildSplitRailFence(root) {
    var woodMat = new THREE.MeshStandardMaterial({ color: 0x6f4a2b, roughness: 0.9 });
    var posts = [
      [-23.2, -16.8], [-20.4, -16.8], [-17.5, -16.8], [-14.6, -16.8], [-11.8, -16.8],
      [-23.2, -13.8], [-11.8, -13.8]
    ];
    for (var i = 0; i < posts.length; i++) {
      var p = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.08, 0.16), woodMat);
      p.position.set(posts[i][0], 0.54, posts[i][1]);
      p.castShadow = true;
      root.add(p);
    }
    var railSpans = [
      { x: -17.5, z: -16.8, len: 11.4, ry: 0 },
      { x: -23.2, z: -15.3, len: 3.0, ry: Math.PI / 2 },
      { x: -11.8, z: -15.3, len: 3.0, ry: Math.PI / 2 }
    ];
    for (var r = 0; r < railSpans.length; r++) {
      var sp = railSpans[r];
      for (var y = 0.38; y <= 0.78; y += 0.4) {
        var rail = new THREE.Mesh(new THREE.BoxGeometry(sp.len, 0.09, 0.09), woodMat);
        rail.position.set(sp.x, y, sp.z);
        rail.rotation.y = sp.ry;
        rail.castShadow = true;
        root.add(rail);
      }
    }
  }

  function buildCloverFlowers(root) {
    var count = 32;
    var geo = new THREE.DodecahedronGeometry(0.11, 0);
    var mat = new THREE.MeshStandardMaterial({ roughness: 0.7 });
    var inst = new THREE.InstancedMesh(geo, mat, count);
    var dummy = new THREE.Object3D();
    var palette = [0xf8c8dc, 0xb89ef2, 0xfff1a8, 0xffffff];
    var color = new THREE.Color();
    for (var i = 0; i < count; i++) {
      var a = i * 2.39996;
      var rad = 1.6 + (i % 7) * 0.72;
      var x = -17.5 + Math.cos(a) * rad * 1.15;
      var z = -12.2 + Math.sin(a) * rad * 0.62;
      var s = 0.7 + (i % 4) * 0.22;
      dummy.position.set(x, 0.14 * s, z);
      dummy.scale.set(s, s * 0.85, s);
      dummy.rotation.set(0, a, 0);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
      color.setHex(palette[i % palette.length]);
      inst.setColorAt(i, color);
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    root.add(inst);
  }

  function buildCurvedBezierGrass(root) {
    var segs = 5;
    var pos = [];
    var uvs = [];
    var idx = [];
    for (var s = 0; s <= segs; s++) {
      var t = s / segs;
      var halfW = 0.036 * (1.0 - t * 0.86);
      var y = t * 0.56;
      var curveZ = t * t * 0.12;
      pos.push(-halfW, y, curveZ, halfW, y, curveZ);
      uvs.push(0, t, 1, t);
      if (s < segs) {
        var b = s * 2;
        idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }
    var bladeGeo = new THREE.BufferGeometry();
    bladeGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    bladeGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    bladeGeo.setIndex(idx);
    bladeGeo.computeVertexNormals();

    var uniforms = { uTime: { value: 0 } };
    var mat = new THREE.ShaderMaterial({
      uniforms: uniforms,
      vertexShader: [
        'uniform float uTime;',
        'varying float vH;',
        'void main() {',
        '  vH = uv.y;',
        '  vec3 p = position;',
        '  vec4 instPos = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);',
        '  float sway = sin(uTime * 1.9 + instPos.x * 0.55 + instPos.z * 0.42) * 0.14 * uv.y * uv.y;',
        '  p.x += sway;',
        '  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(p, 1.0);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'varying float vH;',
        'void main() {',
        '  vec3 baseCol = vec3(0.18, 0.38, 0.15);',
        '  vec3 tipCol = vec3(0.49, 0.72, 0.28);',
        '  vec3 col = mix(baseCol, tipCol, vH);',
        '  gl_FragColor = vec4(col, 1.0);',
        '}'
      ].join('\n'),
      side: THREE.DoubleSide
    });

    var count = 280;
    var mesh = new THREE.InstancedMesh(bladeGeo, mat, count);
    var dummy = new THREE.Object3D();
    for (var i = 0; i < count; i++) {
      var u = ((i * 73.13) % 1000) / 1000;
      var v = ((i * 41.77) % 1000) / 1000;
      var x = -23.5 + u * 11.5;
      var z = -18.0 + v * 8.5;
      // Avoid pavilion plinth footprint
      if (x > -20.3 && x < -14.7 && z > -16.4 && z < -12.6) {
        z += 4.2;
      }
      var sc = 0.78 + ((i * 19.3) % 100) / 160;
      dummy.position.set(x, 0, z);
      dummy.rotation.set(0, ((i * 137.5) % 360) * Math.PI / 180, 0);
      dummy.scale.set(1, sc, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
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
            if (scene.getObjectByName('VH_ApiaryCottage_v45')) return;
            var root = new THREE.Group();
            root.name = 'VH_ApiaryCottage_v45';
            var lanternMat = buildApiaryPavilion(root);
            buildHives(root);
            buildSplitRailFence(root);
            buildCloverFlowers(root);
            var grassUniforms = buildCurvedBezierGrass(root);
            origAdd.call(scene, root);

            var t0 = performance.now();
            function tick(now) {
              requestAnimationFrame(tick);
              var t = (now - t0) * 0.001;
              grassUniforms.uTime.value = t;
              var hour = parseGameHour();
              var dusk = (hour >= 18.5 || hour <= 5.8) ? 1.0 : (hour > 16.8 ? (hour - 16.8) / 1.7 : (hour < 7.2 ? 1.0 - (hour - 5.8) / 1.4 : 0.0));
              lanternMat.emissiveIntensity = 0.15 + dusk * (1.35 + 0.18 * Math.sin(t * 4.1));
            }
            requestAnimationFrame(tick);
          } catch (err) {
            if (window.console && console.warn) console.warn('VH v45 init skipped:', err);
          }
        }, 560);
      }
      return res;
    };
  }

  install();
})();
