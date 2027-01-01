(function () {
  'use strict';
  if (typeof THREE === 'undefined' || !THREE.Scene) return;

  function shortestAngleDiff(a, b) {
    var d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
    return d < -Math.PI ? d + Math.PI * 2 : d;
  }

  function makeFabricTexture(baseHex, stripeHex) {
    var canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = stripeHex;
    for (var y = 0; y < 128; y += 4) {
      ctx.globalAlpha = 0.08 + ((y % 8 === 0) ? 0.06 : 0.0);
      ctx.fillRect(0, y, 128, 2);
    }
    for (var x = 0; x < 128; x += 4) {
      ctx.globalAlpha = 0.07 + ((x % 8 === 0) ? 0.05 : 0.0);
      ctx.fillRect(x, 0, 2, 128);
    }
    ctx.globalAlpha = 1;
    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  }

  function makeWovenBump() {
    var canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 64, 64);
    for (var y = 0; y < 64; y += 4) {
      for (var x = 0; x < 64; x += 4) {
        var v = ((x + y) % 8 === 0) ? '#a6a6a6' : '#5e5e5e';
        ctx.fillStyle = v;
        ctx.fillRect(x, y, 3, 3);
      }
    }
    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
  }

  function addEyes(headGroup, zPos) {
    var eyeMat = new THREE.MeshStandardMaterial({ color: 0x1b1d24, roughness: 0.18 });
    var shineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    var blushMat = new THREE.MeshBasicMaterial({ color: 0xeb9b9b, transparent: true, opacity: 0.42 });

    var eyeL = new THREE.Group();
    eyeL.position.set(-0.085, 0.02, zPos);
    var irisL = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.072, 0.018), eyeMat);
    var shineL = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.022), shineMat);
    shineL.position.set(0.012, 0.016, 0.002);
    eyeL.add(irisL, shineL);

    var eyeR = eyeL.clone();
    eyeR.position.x = 0.085;

    var blushL = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.036), blushMat);
    blushL.position.set(-0.125, -0.045, zPos + 0.004);
    var blushR = blushL.clone();
    blushR.position.x = 0.125;

    headGroup.add(eyeL, eyeR, blushL, blushR);
    return { eyeL: eyeL, eyeR: eyeR };
  }

  function buildTwoSegmentLimb(upperGeo, lowerGeo, upperMat, lowerMat, upperY, lowerPivotY, lowerOffsetY) {
    var rootPivot = new THREE.Group();
    var upper = new THREE.Mesh(upperGeo, upperMat);
    upper.position.y = upperY;
    upper.castShadow = true;
    upper.receiveShadow = true;
    rootPivot.add(upper);

    var midPivot = new THREE.Group();
    midPivot.position.y = lowerPivotY;
    var lower = new THREE.Mesh(lowerGeo, lowerMat);
    lower.position.y = lowerOffsetY;
    lower.castShadow = true;
    lower.receiveShadow = true;
    midPivot.add(lower);
    rootPivot.add(midPivot);

    return { root: rootPivot, mid: midPivot };
  }

  function buildElena(root, bumpTex) {
    var g = new THREE.Group();
    g.name = 'VH_ElenaBotanist_v38';

    var skinMat = new THREE.MeshStandardMaterial({ color: 0xf4cfb5, roughness: 0.62 });
    var hairMat = new THREE.MeshStandardMaterial({ color: 0x3b2a26, roughness: 0.72 });
    var sageTex = makeFabricTexture('#6f8f76', '#e8efe8');
    var tunicMat = new THREE.MeshStandardMaterial({ map: sageTex, bumpMap: bumpTex, bumpScale: 0.012, roughness: 0.84 });
    var apronMat = new THREE.MeshStandardMaterial({ map: makeFabricTexture('#efe8da', '#b9ad99'), bumpMap: bumpTex, bumpScale: 0.01, roughness: 0.88 });
    var hatMat = new THREE.MeshStandardMaterial({ color: 0xdcc38c, bumpMap: bumpTex, bumpScale: 0.018, roughness: 0.9 });
    var ribbonMat = new THREE.MeshStandardMaterial({ color: 0x8f74b3, roughness: 0.65 });
    var bootMat = new THREE.MeshStandardMaterial({ color: 0x4b3528, roughness: 0.78 });
    var cupMat = new THREE.MeshStandardMaterial({ color: 0xf2eee5, roughness: 0.25 });
    var teaMat = new THREE.MeshStandardMaterial({ color: 0x6f8b4c, roughness: 0.15 });

    // Lower skirt/hem & shoes grounded at y = 0
    var legL = buildTwoSegmentLimb(
      new THREE.BoxGeometry(0.14, 0.28, 0.14),
      new THREE.BoxGeometry(0.13, 0.26, 0.18),
      bootMat, bootMat, -0.14, -0.28, -0.12
    );
    legL.root.position.set(-0.1, 0.56, 0);
    var legR = buildTwoSegmentLimb(
      new THREE.BoxGeometry(0.14, 0.28, 0.14),
      new THREE.BoxGeometry(0.13, 0.26, 0.18),
      bootMat, bootMat, -0.14, -0.28, -0.12
    );
    legR.root.position.set(0.1, 0.56, 0);
    g.add(legL.root, legR.root);

    var skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.31, 0.52, 8), tunicMat);
    skirt.position.y = 0.56;
    skirt.castShadow = true;
    skirt.receiveShadow = true;
    g.add(skirt);

    var chestPivot = new THREE.Group();
    chestPivot.position.y = 0.82;

    var torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.26), tunicMat);
    torso.position.y = 0.24;
    torso.castShadow = true;
    torso.receiveShadow = true;
    chestPivot.add(torso);

    var apron = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.44, 0.04), apronMat);
    apron.position.set(0, 0.18, 0.145);
    apron.castShadow = true;
    chestPivot.add(apron);

    var sash = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.07, 0.28), ribbonMat);
    sash.position.set(0, 0.04, 0);
    chestPivot.add(sash);

    // Rounded head group
    var headPivot = new THREE.Group();
    headPivot.position.set(0, 0.68, 0);
    var head = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.34), skinMat);
    head.castShadow = true;
    headPivot.add(head);

    var hairCap = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.18, 0.37), hairMat);
    hairCap.position.set(0, 0.12, -0.01);
    headPivot.add(hairCap);

    var braidPivot = new THREE.Group();
    braidPivot.position.set(0, 0.06, -0.19);
    var braid = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.1), hairMat);
    braid.position.y = -0.15;
    braid.castShadow = true;
    braidPivot.add(braid);
    headPivot.add(braidPivot);

    // Wide-brimmed straw sun hat with wisteria ribbon
    var brim = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.48, 0.035, 14), hatMat);
    brim.position.y = 0.19;
    brim.castShadow = true;
    var crown = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.23, 0.14, 12), hatMat);
    crown.position.y = 0.27;
    crown.castShadow = true;
    var band = new THREE.Mesh(new THREE.CylinderGeometry(0.228, 0.236, 0.04, 12), ribbonMat);
    band.position.y = 0.225;
    headPivot.add(brim, crown, band);

    var eyes = addEyes(headPivot, 0.172);
    chestPivot.add(headPivot);

    // Two-segment arms
    var armL = buildTwoSegmentLimb(
      new THREE.BoxGeometry(0.12, 0.24, 0.12),
      new THREE.BoxGeometry(0.11, 0.22, 0.11),
      tunicMat, skinMat, -0.1, -0.22, -0.1
    );
    armL.root.position.set(-0.27, 0.42, 0);

    var armR = buildTwoSegmentLimb(
      new THREE.BoxGeometry(0.12, 0.24, 0.12),
      new THREE.BoxGeometry(0.11, 0.22, 0.11),
      tunicMat, skinMat, -0.1, -0.22, -0.1
    );
    armR.root.position.set(0.27, 0.42, 0);

    // Ceramic saucer & teacup attached to Elena's right forearm
    var saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.06, 0.018, 10), cupMat);
    saucer.position.set(0, -0.23, 0.07);
    var cup = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.038, 0.055, 10), cupMat);
    cup.position.set(0, -0.195, 0.07);
    var tea = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.01, 10), teaMat);
    tea.position.set(0, -0.17, 0.07);
    armR.mid.add(saucer, cup, tea);

    chestPivot.add(armL.root, armR.root);
    g.add(chestPivot);

    // Gentle rising tea steam motes
    var steamMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false });
    var steams = [];
    for (var s = 0; s < 4; s++) {
      var sm = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 5), steamMat.clone());
      sm.position.set(0, -0.12, 0.07);
      armR.mid.add(sm);
      steams.push(sm);
    }

    g.position.set(40.1, 0.24, -1.65);
    g.rotation.y = -Math.PI * 0.42;
    root.add(g);

    return {
      group: g,
      chestPivot: chestPivot,
      headPivot: headPivot,
      braidPivot: braidPivot,
      armL: armL,
      armR: armR,
      eyes: eyes,
      steams: steams
    };
  }

  function buildRowan(root, bumpTex) {
    var g = new THREE.Group();
    g.name = 'VH_RowanTraveler_v38';

    var skinMat = new THREE.MeshStandardMaterial({ color: 0xebc1a0, roughness: 0.65 });
    var hairMat = new THREE.MeshStandardMaterial({ color: 0x5c3c24, roughness: 0.78 });
    var coatMat = new THREE.MeshStandardMaterial({ map: makeFabricTexture('#c38d4d', '#ecd3a9'), bumpMap: bumpTex, bumpScale: 0.014, roughness: 0.84 });
    var pantsMat = new THREE.MeshStandardMaterial({ map: makeFabricTexture('#46515c', '#2a3038'), bumpMap: bumpTex, bumpScale: 0.012, roughness: 0.88 });
    var scarfMat = new THREE.MeshStandardMaterial({ color: 0x35644a, bumpMap: bumpTex, bumpScale: 0.016, roughness: 0.85 });
    var leatherMat = new THREE.MeshStandardMaterial({ color: 0x5a3a22, roughness: 0.66 });
    var beretMat = new THREE.MeshStandardMaterial({ color: 0x3a4a3f, roughness: 0.86 });
    var scrollMat = new THREE.MeshStandardMaterial({ color: 0xefe3c6, roughness: 0.82 });

    // Two-segment articulated legs grounded at y = 0
    var legL = buildTwoSegmentLimb(
      new THREE.BoxGeometry(0.16, 0.34, 0.16),
      new THREE.BoxGeometry(0.15, 0.32, 0.17),
      pantsMat, leatherMat, -0.17, -0.34, -0.16
    );
    legL.root.position.set(-0.11, 0.66, 0);

    var legR = buildTwoSegmentLimb(
      new THREE.BoxGeometry(0.16, 0.34, 0.16),
      new THREE.BoxGeometry(0.15, 0.32, 0.17),
      pantsMat, leatherMat, -0.17, -0.34, -0.16
    );
    legR.root.position.set(0.11, 0.66, 0);
    g.add(legL.root, legR.root);

    var chestPivot = new THREE.Group();
    chestPivot.position.y = 0.66;

    var torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.54, 0.28), coatMat);
    torso.position.y = 0.27;
    torso.castShadow = true;
    torso.receiveShadow = true;
    chestPivot.add(torso);

    // Leather traveler backpack + rolled canvas scroll tube
    var pack = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.36, 0.18), leatherMat);
    pack.position.set(0, 0.28, -0.22);
    pack.castShadow = true;
    chestPivot.add(pack);
    var scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.48, 8), scrollMat);
    scroll.rotation.z = Math.PI * 0.42;
    scroll.position.set(0, 0.48, -0.24);
    scroll.castShadow = true;
    chestPivot.add(scroll);

    // Forest-green scarf + fluttering tail
    var scarfRing = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.1, 0.32), scarfMat);
    scarfRing.position.set(0, 0.54, 0);
    scarfRing.castShadow = true;
    chestPivot.add(scarfRing);

    var scarfTailPivot = new THREE.Group();
    scarfTailPivot.position.set(0.14, 0.52, -0.15);
    var scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 0.05), scarfMat);
    scarfTail.position.set(0, -0.16, -0.02);
    scarfTail.castShadow = true;
    scarfTailPivot.add(scarfTail);
    chestPivot.add(scarfTailPivot);

    // Head & painter's beret
    var headPivot = new THREE.Group();
    headPivot.position.set(0, 0.74, 0);
    var head = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.35, 0.35), skinMat);
    head.castShadow = true;
    headPivot.add(head);

    var hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.24, 0.34), hairMat);
    hairBack.position.set(0, 0.08, -0.04);
    headPivot.add(hairBack);

    var beret = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.085, 12), beretMat);
    beret.position.set(0.03, 0.2, -0.02);
    beret.rotation.z = -0.14;
    beret.castShadow = true;
    headPivot.add(beret);

    var eyes = addEyes(headPivot, 0.178);
    chestPivot.add(headPivot);

    // Two-segment arms
    var armL = buildTwoSegmentLimb(
      new THREE.BoxGeometry(0.13, 0.26, 0.13),
      new THREE.BoxGeometry(0.12, 0.24, 0.12),
      coatMat, skinMat, -0.11, -0.24, -0.11
    );
    armL.root.position.set(-0.3, 0.46, 0);

    var armR = buildTwoSegmentLimb(
      new THREE.BoxGeometry(0.13, 0.26, 0.13),
      new THREE.BoxGeometry(0.12, 0.24, 0.12),
      coatMat, skinMat, -0.11, -0.24, -0.11
    );
    armR.root.position.set(0.3, 0.46, 0);

    var sketchbook = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.03, 0.26), scrollMat);
    sketchbook.position.set(0, -0.24, 0.1);
    armR.mid.add(sketchbook);

    chestPivot.add(armL.root, armR.root);
    g.add(chestPivot);

    g.position.set(36.9, 0, -2.5);
    root.add(g);

    return {
      group: g,
      chestPivot: chestPivot,
      headPivot: headPivot,
      scarfTailPivot: scarfTailPivot,
      legL: legL,
      legR: legR,
      armL: armL,
      armR: armR,
      eyes: eyes,
      yaw: 0
    };
  }

  function buildFox(root) {
    var g = new THREE.Group();
    g.name = 'VH_MeadowFox_v38';

    var furMat = new THREE.MeshStandardMaterial({ color: 0xc95e2c, roughness: 0.78 });
    var creamMat = new THREE.MeshStandardMaterial({ color: 0xf6ece0, roughness: 0.86 });
    var darkMat = new THREE.MeshStandardMaterial({ color: 0x261d1a, roughness: 0.82 });
    var eyeMat = new THREE.MeshStandardMaterial({ color: 0x161414, roughness: 0.2 });

    var body = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.3, 0.72), furMat);
    body.position.y = 0.42;
    body.castShadow = true;
    g.add(body);

    var ruff = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.24), creamMat);
    ruff.position.set(0, 0.41, 0.28);
    g.add(ruff);

    var legs = [];
    var coords = [[-0.12, 0.24], [0.12, 0.24], [-0.12, -0.24], [0.12, -0.24]];
    for (var i = 0; i < 4; i++) {
      var lp = new THREE.Group();
      lp.position.set(coords[i][0], 0.32, coords[i][1]);
      var upper = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.18, 0.09), furMat);
      upper.position.y = -0.09;
      upper.castShadow = true;
      var sock = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.14, 0.09), darkMat);
      sock.position.y = -0.25;
      sock.castShadow = true;
      lp.add(upper, sock);
      g.add(lp);
      legs.push(lp);
    }

    var headPivot = new THREE.Group();
    headPivot.position.set(0, 0.56, 0.36);
    var head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.28), furMat);
    head.castShadow = true;
    var snout = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.18), creamMat);
    snout.position.set(0, -0.04, 0.18);
    var nose = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.04), darkMat);
    nose.position.set(0, -0.02, 0.27);
    var earL = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 4), furMat);
    earL.position.set(-0.09, 0.17, -0.02);
    var earR = earL.clone();
    earR.position.x = 0.09;
    var eL = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.048, 0.02), eyeMat);
    eL.position.set(-0.09, 0.03, 0.14);
    var eR = eL.clone();
    eR.position.x = 0.09;
    headPivot.add(head, snout, nose, earL, earR, eL, eR);
    g.add(headPivot);

    var tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.48, -0.36);
    var tailBase = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.42), furMat);
    tailBase.position.set(0, 0.03, -0.2);
    tailBase.castShadow = true;
    var tailTip = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.18), creamMat);
    tailTip.position.set(0, 0.05, -0.46);
    tailTip.castShadow = true;
    tailPivot.add(tailBase, tailTip);
    g.add(tailPivot);

    g.position.set(39.8, 0, 5.2);
    root.add(g);

    return {
      group: g,
      body: body,
      legs: legs,
      headPivot: headPivot,
      tailPivot: tailPivot,
      earL: earL,
      earR: earR,
      eyeL: eL,
      eyeR: eR,
      yaw: 0
    };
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
            if (self.getObjectByName && self.getObjectByName('VH_BrookTravelers_v38')) return;
            var root = new THREE.Group();
            root.name = 'VH_BrookTravelers_v38';

            var bumpTex = makeWovenBump();
            var elena = buildElena(root, bumpTex);
            var rowan = buildRowan(root, bumpTex);
            var fox = buildFox(root);

            origAdd.call(self, root);

            var start = performance.now();
            function tick(now) {
              requestAnimationFrame(tick);
              var t = (now - start) * 0.001;

              // Elena: gentle breathing, gaze sway, blinking, periodic teacup sip
              elena.chestPivot.position.y = 0.82 + Math.sin(t * 1.9) * 0.012;
              elena.headPivot.rotation.y = Math.sin(t * 0.52) * 0.24;
              elena.headPivot.rotation.x = Math.sin(t * 0.78) * 0.04;
              elena.braidPivot.rotation.x = 0.08 + Math.sin(t * 1.4) * 0.04;
              var elenaBlink = (t % 4.6) > 4.48 ? 0.14 : 1.0;
              elena.eyes.eyeL.scale.y = elenaBlink;
              elena.eyes.eyeR.scale.y = elenaBlink;

              var sipWave = Math.max(0, Math.sin(t * 0.48 - 0.8));
              var sip = sipWave * sipWave;
              elena.armR.root.rotation.x = -0.35 - sip * 0.72;
              elena.armR.mid.rotation.x = -0.55 - sip * 0.35;
              elena.armL.root.rotation.x = -0.14 + Math.sin(t * 1.3) * 0.04;
              elena.armL.mid.rotation.x = -0.22;

              for (var s = 0; s < elena.steams.length; s++) {
                var sp = (t * 0.65 + s * 0.25) % 1.0;
                var sm = elena.steams[s];
                sm.position.y = -0.14 + sp * 0.28;
                sm.position.x = Math.sin(t * 2.2 + s * 1.9) * 0.025;
                var sc = 0.7 + sp * 1.1;
                sm.scale.set(sc, sc, sc);
                sm.material.opacity = (1.0 - sp) * 0.36;
              }

              // Rowan: smooth eastbank promenade patrol with sketching pause
              var rCycle = t % 24.0;
              var pausing = rCycle > 14.0 && rCycle < 20.5;
              var walkT = pausing ? 14.0 : (rCycle >= 20.5 ? rCycle - 6.5 : rCycle);
              var u = walkT / 17.5;
              var rx = 36.9 + Math.sin(u * Math.PI * 2) * 0.72;
              var rz = -2.2 + Math.cos(u * Math.PI * 2) * 3.1;
              var dx = Math.cos(u * Math.PI * 2) * 0.72;
              var dz = -Math.sin(u * Math.PI * 2) * 3.1;
              var targetYaw = pausing ? -Math.PI * 0.5 : Math.atan2(dx, dz);
              rowan.yaw += shortestAngleDiff(rowan.yaw, targetYaw) * 0.06;
              rowan.group.position.set(rx, 0, rz);
              rowan.group.rotation.y = rowan.yaw;

              var rBlink = ((t + 1.4) % 5.1) > 4.98 ? 0.14 : 1.0;
              rowan.eyes.eyeL.scale.y = rBlink;
              rowan.eyes.eyeR.scale.y = rBlink;
              rowan.scarfTailPivot.rotation.x = 0.12 + Math.sin(t * 3.2) * (pausing ? 0.08 : 0.2);

              if (pausing) {
                rowan.legL.root.rotation.x *= 0.85;
                rowan.legR.root.rotation.x *= 0.85;
                rowan.legL.mid.rotation.x *= 0.85;
                rowan.legR.mid.rotation.x *= 0.85;
                rowan.chestPivot.position.y = 0.66 + Math.sin(t * 1.8) * 0.01;
                rowan.headPivot.rotation.x = 0.1 + Math.sin(t * 1.1) * 0.06;
                rowan.armR.root.rotation.x = -0.62;
                rowan.armR.mid.rotation.x = -0.58;
                rowan.armL.root.rotation.x = -0.45 + Math.sin(t * 4.5) * 0.08;
                rowan.armL.mid.rotation.x = -0.4;
              } else {
                var wPhase = t * 5.2;
                var swing = Math.sin(wPhase) * 0.42;
                rowan.legL.root.rotation.x = swing;
                rowan.legR.root.rotation.x = -swing;
                rowan.legL.mid.rotation.x = Math.max(0, -Math.cos(wPhase)) * 0.36;
                rowan.legR.mid.rotation.x = Math.max(0, Math.cos(wPhase)) * 0.36;
                rowan.armL.root.rotation.x = -swing * 0.72;
                rowan.armL.mid.rotation.x = -0.18 - Math.max(0, swing) * 0.25;
                rowan.armR.root.rotation.x = swing * 0.55 - 0.16;
                rowan.armR.mid.rotation.x = -0.32;
                rowan.chestPivot.position.y = 0.66 + Math.abs(Math.sin(wPhase)) * 0.032;
                rowan.headPivot.rotation.x = 0.02;
              }

              // Meadow Fox: figure-8 patrol with sniffing pause
              var fCycle = t % 20.0;
              var fSniff = fCycle > 14.5 && fCycle < 18.0;
              var fWalkT = fSniff ? 14.5 : (fCycle >= 18.0 ? fCycle - 3.5 : fCycle);
              var ft = fWalkT * 0.38;
              var fx = 40.1 + Math.sin(ft) * 2.1;
              var fz = 6.1 + Math.sin(ft * 2) * 1.15;
              var fdx = Math.cos(ft) * 2.1;
              var fdz = Math.cos(ft * 2) * 2.3;
              fox.yaw += shortestAngleDiff(fox.yaw, Math.atan2(fdx, fdz)) * 0.08;
              fox.group.position.set(fx, 0, fz);
              fox.group.rotation.y = fox.yaw;

              var fBlink = ((t + 2.2) % 3.9) > 3.78 ? 0.16 : 1.0;
              fox.eyeL.scale.y = fBlink;
              fox.eyeR.scale.y = fBlink;
              fox.earL.rotation.z = Math.sin(t * 2.7) * 0.08;
              fox.earR.rotation.z = -Math.sin(t * 2.3) * 0.08;
              fox.tailPivot.rotation.y = Math.sin(t * 3.4) * 0.24;

              if (fSniff) {
                fox.headPivot.rotation.x += (0.58 - fox.headPivot.rotation.x) * 0.08;
                fox.headPivot.rotation.y = Math.sin(t * 5.0) * 0.12;
                for (var fl = 0; fl < 4; fl++) fox.legs[fl].rotation.x *= 0.85;
                fox.body.position.y = 0.42 + Math.sin(t * 2.2) * 0.01;
              } else {
                fox.headPivot.rotation.x += (Math.sin(t * 2.1) * 0.05 - fox.headPivot.rotation.x) * 0.08;
                fox.headPivot.rotation.y *= 0.9;
                var fs = Math.sin(t * 6.4) * 0.44;
                fox.legs[0].rotation.x = fs;
                fox.legs[3].rotation.x = fs;
                fox.legs[1].rotation.x = -fs;
                fox.legs[2].rotation.x = -fs;
                fox.body.position.y = 0.42 + Math.abs(Math.sin(t * 6.4)) * 0.028;
              }
            }
            requestAnimationFrame(tick);
          } catch (err) {
            if (window.console && console.warn) console.warn('VH v38 init skipped:', err);
          }
        }, 440);
      }
      return res;
    };
  }

  install();
})();
