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

  function makeSignTexture(label) {
    var c = document.createElement('canvas');
    c.width = 256;
    c.height = 96;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#3b2416';
    ctx.fillRect(0, 0, 256, 96);
    ctx.strokeStyle = '#d8a85c';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 240, 80);
    ctx.fillStyle = '#fff2d8';
    ctx.font = 'bold 42px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 128, 50);
    var tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function makeRadialTexture(innerHex, midHex) {
    var c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, innerHex);
    g.addColorStop(0.45, midHex);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  function buildGrassGeometry() {
    // 5-segment curved Bezier blade geometry
    var segs = 5;
    var verts = [];
    var colors = [];
    var indices = [];
    var rootCol = new THREE.Color(0x3a5f26);
    var tipCol = new THREE.Color(0x9bc74f);
    var tmpCol = new THREE.Color();

    for (var i = 0; i <= segs; i++) {
      var t = i / segs;
      // Quadratic Bezier bend
      var h = t * 0.56;
      var zBend = 0.0 + 2 * (1 - t) * t * 0.05 + t * t * 0.14;
      var halfW = (1 - t * 0.88) * 0.028;
      tmpCol.copy(rootCol).lerp(tipCol, t);

      verts.push(-halfW, h, zBend);
      verts.push(halfW, h, zBend);
      colors.push(tmpCol.r, tmpCol.g, tmpCol.b);
      colors.push(tmpCol.r, tmpCol.g, tmpCol.b);

      if (i < segs) {
        var b = i * 2;
        indices.push(b, b + 1, b + 2);
        indices.push(b + 1, b + 3, b + 2);
      }
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  function buildBakery(root) {
    var cx = -24.5, cz = -0.5;
    var g = new THREE.Group();
    g.position.set(cx, 0, cz);
    g.rotation.y = 1.45; // Face east toward farmstead crossroads
    root.add(g);

    var stoneMat = new THREE.MeshStandardMaterial({ color: 0x8f8a80, roughness: 0.9, metalness: 0.04 });
    var darkStoneMat = new THREE.MeshStandardMaterial({ color: 0x67635c, roughness: 0.92, metalness: 0.05 });
    var brickMat = new THREE.MeshStandardMaterial({ color: 0xa44f38, roughness: 0.84, metalness: 0.02 });
    var cedarMat = new THREE.MeshStandardMaterial({ color: 0x6e472b, roughness: 0.78 });
    var roofMat = new THREE.MeshStandardMaterial({ color: 0x4f3524, roughness: 0.86 });
    var ironMat = new THREE.MeshStandardMaterial({ color: 0x2d2e30, roughness: 0.45, metalness: 0.78 });
    var loafMat = new THREE.MeshStandardMaterial({ color: 0xd09242, roughness: 0.74 });
    var flourMat = new THREE.MeshStandardMaterial({ color: 0xefe6d5, roughness: 0.95 });
    var emberMat = new THREE.MeshStandardMaterial({
      color: 0xff9a38,
      emissive: 0xff5a12,
      emissiveIntensity: 1.35,
      roughness: 0.4
    });
    var lanternMat = new THREE.MeshStandardMaterial({
      color: 0xffd57f,
      emissive: 0xffaa38,
      emissiveIntensity: 0.2,
      roughness: 0.25
    });

    // Raised cobble apron terrace
    var terrace = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.16, 4.6), stoneMat);
    terrace.position.y = 0.08;
    terrace.receiveShadow = true;
    g.add(terrace);

    // Subtle stone perimeter lip curb
    var curb = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.09, 4.8), darkStoneMat);
    curb.position.y = 0.045;
    curb.receiveShadow = true;
    g.add(curb);

    // 4 chamfered cedar posts on dressed stone plinths + knee braces
    var postCoords = [[-2.4, -1.85], [2.4, -1.85], [-2.4, 1.85], [2.4, 1.85]];
    for (var i = 0; i < postCoords.length; i++) {
      var px = postCoords[i][0], pz = postCoords[i][1];
      var plinth = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.42), darkStoneMat);
      plinth.position.set(px, 0.33, pz);
      plinth.castShadow = true;
      plinth.receiveShadow = true;
      g.add(plinth);

      var post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.55, 0.22), cedarMat);
      post.position.set(px, 1.72, pz);
      post.castShadow = true;
      g.add(post);

      var braceDir = px < 0 ? 1 : -1;
      var brace = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.1, 0.12), cedarMat);
      brace.position.set(px + braceDir * 0.28, 2.66, pz);
      brace.rotation.z = braceDir * 0.72;
      brace.castShadow = true;
      g.add(brace);
    }

    // Perimeter header beams
    var beamF = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.18, 0.22), cedarMat);
    beamF.position.set(0, 2.95, 1.85);
    var beamB = beamF.clone();
    beamB.position.z = -1.85;
    var beamL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 3.92), cedarMat);
    beamL.position.set(-2.4, 2.95, 0);
    var beamR = beamL.clone();
    beamR.position.x = 2.4;
    beamF.castShadow = beamB.castShadow = beamL.castShadow = beamR.castShadow = true;
    g.add(beamF, beamB, beamL, beamR);

    // Gabled cedar-shingle roof
    var roofGeo = new THREE.BoxGeometry(6.15, 0.14, 2.75);
    var slopeF = new THREE.Mesh(roofGeo, roofMat);
    slopeF.position.set(0, 3.62, 1.15);
    slopeF.rotation.x = 0.48;
    slopeF.castShadow = true;
    slopeF.receiveShadow = true;
    var slopeB = new THREE.Mesh(roofGeo, roofMat);
    slopeB.position.set(0, 3.62, -1.15);
    slopeB.rotation.x = -0.48;
    slopeB.castShadow = true;
    slopeB.receiveShadow = true;
    var ridge = new THREE.Mesh(new THREE.BoxGeometry(6.28, 0.18, 0.24), cedarMat);
    ridge.position.set(0, 4.24, 0);
    ridge.castShadow = true;
    g.add(slopeF, slopeB, ridge);

    // Gable end triangles (simple stepped timber planks)
    for (var gi = -1; gi <= 1; gi += 2) {
      var gBase = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.36, 3.6), cedarMat);
      gBase.position.set(gi * 2.4, 3.22, 0);
      var gMid = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.36, 2.2), cedarMat);
      gMid.position.set(gi * 2.4, 3.58, 0);
      var gTop = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 0.95), cedarMat);
      gTop.position.set(gi * 2.4, 3.92, 0);
      g.add(gBase, gMid, gTop);
    }

    // Hanging "BAKERY" signboard
    var signMat = new THREE.MeshStandardMaterial({ map: makeSignTexture('BAKERY'), roughness: 0.65 });
    var signFrame = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.58, 0.09), cedarMat);
    signFrame.position.set(0, 2.86, 2.12);
    var signFace = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.48), signMat);
    signFace.position.set(0, 2.86, 2.172);
    var signBack = signFace.clone();
    signBack.position.z = 2.068;
    signBack.rotation.y = Math.PI;
    g.add(signFrame, signFace, signBack);

    // Hanging dusk eave lantern
    var hook = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.06), ironMat);
    hook.position.set(1.95, 2.74, 1.85);
    var lantern = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.22), lanternMat);
    lantern.position.set(1.95, 2.50, 1.85);
    var lCap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.28), ironMat);
    lCap.position.set(1.95, 2.66, 1.85);
    g.add(hook, lantern, lCap);

    // Domed brick hearth oven (back-left on terrace)
    var ovenGroup = new THREE.Group();
    ovenGroup.position.set(-1.12, 0.16, -0.58);
    g.add(ovenGroup);

    var ovenBase = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.92, 1.65), darkStoneMat);
    ovenBase.position.y = 0.46;
    ovenBase.castShadow = true;
    ovenBase.receiveShadow = true;
    ovenGroup.add(ovenBase);

    // Firewood alcove & birch logs
    var alcove = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.56, 0.55), new THREE.MeshStandardMaterial({ color: 0x221a16, roughness: 1.0 }));
    alcove.position.set(0, 0.34, 0.62);
    ovenGroup.add(alcove);
    var logMat = new THREE.MeshStandardMaterial({ color: 0x8a5b38, roughness: 0.9 });
    for (var li = 0; li < 4; li++) {
      var log = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.095, 0.5, 8), logMat);
      log.rotation.x = Math.PI / 2;
      log.position.set(-0.26 + (li % 2) * 0.24 + (li >= 2 ? 0.12 : 0), 0.18 + Math.floor(li / 2) * 0.16, 0.68);
      ovenGroup.add(log);
    }

    // Hearth apron slab
    var hearthSlab = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.12, 1.92), stoneMat);
    hearthSlab.position.set(0, 0.98, 0.08);
    hearthSlab.castShadow = true;
    hearthSlab.receiveShadow = true;
    ovenGroup.add(hearthSlab);

    // Brick dome shell
    var dome = new THREE.Mesh(new THREE.SphereGeometry(0.86, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), brickMat);
    dome.position.set(0, 1.04, -0.04);
    dome.scale.set(1.05, 0.98, 0.96);
    dome.castShadow = true;
    ovenGroup.add(dome);

    // Brick mouth surround & glowing hearth embers
    var mouthFrame = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.62, 0.26), brickMat);
    mouthFrame.position.set(0, 1.32, 0.72);
    ovenGroup.add(mouthFrame);

    var emberGlow = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.42, 0.14), emberMat);
    emberGlow.position.set(0, 1.26, 0.80);
    ovenGroup.add(emberGlow);

    // Iron oven door resting slightly ajar on left
    var door = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.44, 0.05), ironMat);
    door.position.set(-0.56, 1.26, 0.84);
    door.rotation.y = 0.52;
    ovenGroup.add(door);

    // Tall tapered stone chimney piercing roof
    var chimney = new THREE.Mesh(new THREE.BoxGeometry(0.58, 3.65, 0.58), stoneMat);
    chimney.position.set(-0.35, 2.82, -0.35);
    chimney.castShadow = true;
    ovenGroup.add(chimney);

    var chimCap = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.16, 0.76), brickMat);
    chimCap.position.set(-0.35, 4.70, -0.35);
    ovenGroup.add(chimCap);

    // Baker's oak kneading table & golden sourdough loaves (right side)
    var table = new THREE.Group();
    table.position.set(1.05, 0.16, 0.25);
    g.add(table);

    var tTop = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.1, 0.92), cedarMat);
    tTop.position.y = 0.82;
    tTop.castShadow = true;
    tTop.receiveShadow = true;
    table.add(tTop);
    var legCoords = [[-0.84, -0.34], [0.84, -0.34], [-0.84, 0.34], [0.84, 0.34]];
    for (var ti = 0; ti < legCoords.length; ti++) {
      var leg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.82, 0.11), cedarMat);
      leg.position.set(legCoords[ti][0], 0.41, legCoords[ti][1]);
      leg.castShadow = true;
      table.add(leg);
    }

    // Flour-dusted board & sourdough loaves
    var board = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.04, 0.56), flourMat);
    board.position.set(-0.25, 0.89, 0.0);
    table.add(board);
    var loafPositions = [[-0.48, 0.02], [-0.14, -0.06], [0.46, 0.06]];
    for (var bi = 0; bi < loafPositions.length; bi++) {
      var loaf = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), loafMat);
      loaf.scale.set(1.18, 0.62, 0.92);
      loaf.position.set(loafPositions[bi][0], 0.96, loafPositions[bi][1]);
      loaf.castShadow = true;
      table.add(loaf);
    }
    // Baguette
    var bag = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.56, 8), loafMat);
    bag.rotation.z = Math.PI / 2;
    bag.rotation.y = 0.32;
    bag.position.set(0.32, 0.92, -0.22);
    bag.castShadow = true;
    table.add(bag);

    // Flour sack beside table
    var sack = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.64, 10), flourMat);
    sack.position.set(2.08, 0.48, -0.25);
    sack.castShadow = true;
    g.add(sack);

    // Rising chimney smoke puffs
    var smokeTex = makeRadialTexture('rgba(232,226,218,0.48)', 'rgba(204,198,192,0.14)');
    var smoke = [];
    for (var s = 0; s < 12; s++) {
      var sm = new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, opacity: 0.25 });
      var sp = new THREE.Sprite(sm);
      var ssc = 0.42 + (s % 4) * 0.16;
      sp.scale.set(ssc, ssc, 1);
      ovenGroup.add(sp);
      smoke.push({ sprite: sp, mat: sm, phase: s / 12, speed: 0.22 + (s % 3) * 0.04 });
    }

    // 260 instanced 5-segment curved Bezier wind grass blades around apron
    var grassCount = 260;
    var grassGeo = buildGrassGeometry();
    var grassMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.86,
      side: THREE.DoubleSide
    });
    var grassMesh = new THREE.InstancedMesh(grassGeo, grassMat, grassCount);
    var dummy = new THREE.Object3D();
    var placed = 0;
    var seed = 571;
    function rand() {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    }
    var attempts = 0;
    while (placed < grassCount && attempts < 1400) {
      attempts++;
      var lx = (rand() - 0.5) * 10.6;
      var lz = (rand() - 0.5) * 9.2;
      if (Math.abs(lx) < 3.15 && Math.abs(lz) < 2.55) continue;
      if (lx * lx + lz * lz > 29.0) continue;
      var sc = 0.72 + rand() * 0.72;
      dummy.position.set(lx, 0, lz);
      dummy.rotation.set(0, rand() * Math.PI * 2, 0);
      dummy.scale.set(sc, sc * (0.85 + rand() * 0.4), sc);
      dummy.updateMatrix();
      grassMesh.setMatrixAt(placed, dummy.matrix);
      placed++;
    }
    grassMesh.count = placed;
    grassMesh.instanceMatrix.needsUpdate = true;
    grassMesh.receiveShadow = true;
    g.add(grassMesh);

    return { lanternMat: lanternMat, emberMat: emberMat, smoke: smoke };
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
            if (scene.getObjectByName('VH_StoneBakeryOven_v57')) return;
            var root = new THREE.Group();
            root.name = 'VH_StoneBakeryOven_v57';
            var refs = buildBakery(root);
            origAdd.call(scene, root);

            var t0 = performance.now();
            function tick(now) {
              requestAnimationFrame(tick);
              var t = (now - t0) * 0.001;
              var hour = parseGameHour();
              var dusk = (hour >= 18.6 || hour <= 5.8)
                ? 1.0
                : (hour > 17.0 ? (hour - 17.0) / 1.6 : (hour < 7.2 ? 1.0 - (hour - 5.8) / 1.4 : 0.0));

              // Dusk lantern & warm hearth ember pulse
              refs.lanternMat.emissiveIntensity = 0.16 + dusk * (1.26 + 0.15 * Math.sin(t * 4.4));
              refs.emberMat.emissiveIntensity = 1.1 + dusk * 0.55 + 0.18 * Math.sin(t * 6.2);

              // Rising chimney smoke puffs
              for (var i = 0; i < refs.smoke.length; i++) {
                var p = refs.smoke[i];
                var u = (t * p.speed + p.phase) % 1.0;
                p.sprite.position.set(
                  -0.35 + u * 0.95 + Math.sin(t * 1.1 + i) * 0.12,
                  4.88 + u * 2.45,
                  -0.35 + Math.cos(t * 0.8 + i) * 0.16
                );
                var sc = 0.42 + u * 0.85;
                p.sprite.scale.set(sc, sc, 1);
                p.mat.opacity = Math.sin(u * Math.PI) * 0.34;
              }
            }
            requestAnimationFrame(tick);
          } catch (err) {
            if (window.console && console.warn) console.warn('VH v57 init skipped:', err);
          }
        }, 800);
      }
      return res;
    };
  }

  install();
})();
