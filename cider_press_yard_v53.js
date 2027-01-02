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

  function makeSignTexture(text) {
    var c = document.createElement('canvas');
    c.width = 256;
    c.height = 64;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#5a3a22';
    ctx.fillRect(0, 0, 256, 64);
    ctx.strokeStyle = '#c8a26a';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 248, 56);
    ctx.fillStyle = '#f8e9c9';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 34);
    return new THREE.CanvasTexture(c);
  }

  function buildBarrel(oakMat, ironMat, brassMat, horizontal) {
    var g = new THREE.Group();
    var body = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.3, 0.78, 12), oakMat);
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);
    var bandYs = [-0.26, 0.0, 0.26];
    for (var i = 0; i < bandYs.length; i++) {
      var band = new THREE.Mesh(new THREE.TorusGeometry(i === 1 ? 0.32 : 0.308, 0.016, 6, 14), ironMat);
      band.rotation.x = Math.PI / 2;
      band.position.y = bandYs[i];
      g.add(band);
    }
    if (horizontal) {
      g.rotation.z = Math.PI / 2;
      var tap = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.14, 6), brassMat);
      tap.position.set(0.18, 0.44, 0);
      g.add(tap);
    }
    return g;
  }

  function buildCiderPressYard(root) {
    var cx = 17.5, cz = -14.5;
    var g = new THREE.Group();
    g.position.set(cx, 0, cz);
    g.rotation.y = -0.35; // Face slightly SW toward farmstead crossroads

    var stoneMat = new THREE.MeshStandardMaterial({ color: 0x8d887e, roughness: 0.92 });
    var darkStoneMat = new THREE.MeshStandardMaterial({ color: 0x6f6a61, roughness: 0.95 });
    var cedarMat = new THREE.MeshStandardMaterial({ color: 0x764f30, roughness: 0.85 });
    var oakMat = new THREE.MeshStandardMaterial({ color: 0x9b6b3e, roughness: 0.8 });
    var roofMat = new THREE.MeshStandardMaterial({ color: 0x5c3824, roughness: 0.9 });
    var ironMat = new THREE.MeshStandardMaterial({ color: 0x3a3d42, metalness: 0.78, roughness: 0.42 });
    var brassMat = new THREE.MeshStandardMaterial({ color: 0xd9a74a, metalness: 0.8, roughness: 0.28 });
    var crateMat = new THREE.MeshStandardMaterial({ color: 0xb08252, roughness: 0.88 });
    var appleRed = new THREE.MeshStandardMaterial({ color: 0xc93b33, roughness: 0.45 });
    var appleGold = new THREE.MeshStandardMaterial({ color: 0xe6b647, roughness: 0.48 });
    var lanternMat = new THREE.MeshStandardMaterial({ color: 0xffd175, emissive: 0xffa833, emissiveIntensity: 0.18, roughness: 0.25 });

    // Raised flagstone deck apron
    var deck = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.14, 4.2), stoneMat);
    deck.position.y = 0.07;
    deck.receiveShadow = true;
    g.add(deck);

    // 4 chamfered cedar corner posts & diagonal knee braces
    var postCoords = [[-2.2, -1.7], [2.2, -1.7], [-2.2, 1.7], [2.2, 1.7]];
    for (var i = 0; i < postCoords.length; i++) {
      var px = postCoords[i][0], pz = postCoords[i][1];
      var post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.75, 0.22), cedarMat);
      post.position.set(px, 1.5, pz);
      post.castShadow = true;
      g.add(post);

      var foot = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.32), darkStoneMat);
      foot.position.set(px, 0.24, pz);
      g.add(foot);

      var brace = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.68, 0.11), cedarMat);
      brace.position.set(px + (px < 0 ? 0.28 : -0.28), 2.52, pz);
      brace.rotation.z = px < 0 ? -Math.PI / 4 : Math.PI / 4;
      g.add(brace);
    }

    // Perimeter header beams
    var beamF = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.18, 0.2), cedarMat);
    beamF.position.set(0, 2.86, 1.7);
    var beamB = beamF.clone();
    beamB.position.z = -1.7;
    g.add(beamF, beamB);

    // Gabled cedar-shingle roof & ridge beam
    var slopeGeo = new THREE.BoxGeometry(5.6, 0.14, 2.48);
    var roofF = new THREE.Mesh(slopeGeo, roofMat);
    roofF.position.set(0, 3.42, 0.94);
    roofF.rotation.x = 0.48;
    roofF.castShadow = true;
    roofF.receiveShadow = true;
    var roofB = new THREE.Mesh(slopeGeo, roofMat);
    roofB.position.set(0, 3.42, -0.94);
    roofB.rotation.x = -0.48;
    roofB.castShadow = true;
    roofB.receiveShadow = true;
    var ridge = new THREE.Mesh(new THREE.BoxGeometry(5.72, 0.16, 0.22), cedarMat);
    ridge.position.set(0, 4.02, 0);
    g.add(roofF, roofB, ridge);

    // Painted CIDER signboard
    var signMat = new THREE.MeshStandardMaterial({ map: makeSignTexture('CIDER'), roughness: 0.72 });
    var sign = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.42, 0.08), signMat);
    sign.position.set(0, 2.9, 1.88);
    sign.castShadow = true;
    g.add(sign);

    // Dusk-warm hanging eave lantern
    var hook = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.06), ironMat);
    hook.position.set(1.85, 2.66, 1.78);
    var lantern = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.2), lanternMat);
    lantern.position.set(1.85, 2.44, 1.78);
    g.add(hook, lantern);

    // Central timber screw cider press
    var press = new THREE.Group();
    press.position.set(-0.45, 0.14, 0.05);
    var basePlinth = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.18, 0.96), oakMat);
    basePlinth.position.y = 0.46;
    basePlinth.castShadow = true;
    press.add(basePlinth);
    for (var l = -1; l <= 1; l += 2) {
      var leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.78), cedarMat);
      leg.position.set(l * 0.44, 0.21, 0);
      press.add(leg);
      var upright = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.32, 0.12), cedarMat);
      upright.position.set(l * 0.46, 1.2, 0);
      upright.castShadow = true;
      press.add(upright);
    }
    var cross = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.16, 0.18), cedarMat);
    cross.position.y = 1.82;
    press.add(cross);
    var basket = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.56, 12), oakMat);
    basket.position.y = 0.83;
    basket.castShadow = true;
    press.add(basket);
    var hoop = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.018, 6, 14), ironMat);
    hoop.rotation.x = Math.PI / 2;
    hoop.position.y = 0.95;
    press.add(hoop);
    var screw = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.88, 8), ironMat);
    screw.position.y = 1.56;
    press.add(screw);
    var tbar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.76, 6), ironMat);
    tbar.rotation.z = Math.PI / 2;
    tbar.position.y = 2.02;
    press.add(tbar);
    var spout = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.28, 6), brassMat);
    spout.rotation.x = Math.PI / 2;
    spout.position.set(0, 0.52, 0.52);
    press.add(spout);
    g.add(press);

    // 4 Oak Cider Barrels (2 upright, 2 horizontal on timber rack)
    var b1 = buildBarrel(oakMat, ironMat, brassMat, false);
    b1.position.set(1.38, 0.53, -0.78);
    var b2 = buildBarrel(oakMat, ironMat, brassMat, false);
    b2.position.set(1.38, 0.53, 0.08);
    g.add(b1, b2);

    var rackBase = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.16, 0.66), cedarMat);
    rackBase.position.set(-1.18, 0.22, -1.05);
    g.add(rackBase);
    var b3 = buildBarrel(oakMat, ironMat, brassMat, true);
    b3.position.set(-1.55, 0.6, -1.05);
    var b4 = buildBarrel(oakMat, ironMat, brassMat, true);
    b4.position.set(-0.78, 0.6, -1.05);
    g.add(b3, b4);

    // 2 Harvest Apple Crates overflowing with red/golden apples
    var cratePos = [[-1.65, 1.05], [1.45, 1.15]];
    for (var k = 0; k < cratePos.length; k++) {
      var crate = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.36, 0.52), crateMat);
      crate.position.set(cratePos[k][0], 0.32, cratePos[k][1]);
      crate.castShadow = true;
      g.add(crate);
      for (var a = 0; a < 7; a++) {
        var ap = new THREE.Mesh(new THREE.SphereGeometry(0.08, 7, 6), (a + k) % 2 === 0 ? appleRed : appleGold);
        ap.position.set(
          cratePos[k][0] + ((a % 3) - 1) * 0.16,
          0.52 + (a > 4 ? 0.06 : 0),
          cratePos[k][1] + (Math.floor(a / 3) - 0.5) * 0.16
        );
        g.add(ap);
      }
    }

    // Curved dry-stone retaining wall along NE edge
    for (var w = 0; w < 9; w++) {
      var wa = -Math.PI * 0.85 + (w / 8) * Math.PI * 0.65;
      var block = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.58 + (w % 2) * 0.1, 0.44), darkStoneMat);
      block.position.set(Math.cos(wa) * 4.5, 0.29, Math.sin(wa) * 4.2);
      block.rotation.y = -wa + Math.PI / 2;
      block.castShadow = true;
      block.receiveShadow = true;
      g.add(block);
    }

    root.add(g);
    return lanternMat;
  }

  function buildYardGrass(root) {
    var segs = 5;
    var pos = [], uvs = [], idx = [];
    for (var s = 0; s <= segs; s++) {
      var t = s / segs;
      var hw = 0.036 * (1.0 - t * 0.86);
      pos.push(-hw, t * 0.56, t * t * 0.11, hw, t * 0.56, t * t * 0.11);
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
        '  p.x += sin(uTime * 1.9 + ip.x * 0.48 + ip.z * 0.42) * 0.13 * uv.y * uv.y;',
        '  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(p, 1.0);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'varying float vH;',
        'void main() {',
        '  vec3 col = mix(vec3(0.18, 0.36, 0.13), vec3(0.48, 0.69, 0.25), vH);',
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
      var u = ((i * 71.37) % 1000) / 1000;
      var v = ((i * 43.91) % 1000) / 1000;
      var x = 12.2 + u * 10.8;
      var z = -19.8 + v * 10.4;
      var dx = x - 17.5, dz = z - (-14.5);
      if (dx * dx + dz * dz < 11.2) continue;
      dummy.position.set(x, 0, z);
      dummy.rotation.set(0, ((i * 137.5) % 360) * Math.PI / 180, 0);
      dummy.scale.set(1, 0.8 + ((i * 29) % 100) / 165, 1);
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
            if (scene.getObjectByName('VH_CiderPressYard_v53')) return;
            var root = new THREE.Group();
            root.name = 'VH_CiderPressYard_v53';
            var lanternMat = buildCiderPressYard(root);
            var grassUniforms = buildYardGrass(root);
            origAdd.call(scene, root);

            var t0 = performance.now();
            function tick(now) {
              requestAnimationFrame(tick);
              var t = (now - t0) * 0.001;
              grassUniforms.uTime.value = t;
              var hour = parseGameHour();
              var dusk = (hour >= 18.6 || hour <= 5.8) ? 1.0 : (hour > 17.0 ? (hour - 17.0) / 1.6 : (hour < 7.2 ? 1.0 - (hour - 5.8) / 1.4 : 0.0));
              lanternMat.emissiveIntensity = 0.14 + dusk * (1.28 + 0.16 * Math.sin(t * 4.1));
            }
            requestAnimationFrame(tick);
          } catch (err) {
            if (window.console && console.warn) console.warn('VH v53 init skipped:', err);
          }
        }, 780);
      }
      return res;
    };
  }

  install();
})();
