(function () {
  'use strict';
  if (typeof THREE === 'undefined' || !THREE.Scene) return;

  function makeFabricBumpTexture() {
    var c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 64, 64);
    for (var y = 0; y < 64; y += 4) {
      for (var x = 0; x < 64; x += 4) {
        var v = ((x + y) % 8 === 0) ? 168 : 108;
        ctx.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
        ctx.fillRect(x, y, 2, 4);
        ctx.fillStyle = 'rgb(' + (v - 18) + ',' + (v - 18) + ',' + (v - 18) + ')';
        ctx.fillRect(x + 2, y + 2, 2, 2);
      }
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
  }

  function lerpAngle(a, b, t) {
    var d = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    return a + d * t;
  }

  function buildWren(root) {
    var bump = makeFabricBumpTexture();
    var skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c7a6, roughness: 0.72 });
    var blushMat = new THREE.MeshStandardMaterial({ color: 0xe38f86, roughness: 0.85, transparent: true, opacity: 0.55 });
    var hairMat = new THREE.MeshStandardMaterial({ color: 0x5c3822, roughness: 0.78 });
    var tunicMat = new THREE.MeshStandardMaterial({ color: 0xe9dec9, bumpMap: bump, bumpScale: 0.03, roughness: 0.88 });
    var apronMat = new THREE.MeshStandardMaterial({ color: 0x4d6b8a, bumpMap: bump, bumpScale: 0.035, roughness: 0.86 });
    var scarfMat = new THREE.MeshStandardMaterial({ color: 0xc86d4f, bumpMap: bump, bumpScale: 0.025, roughness: 0.82 });
    var leatherMat = new THREE.MeshStandardMaterial({ color: 0x6b442a, roughness: 0.76 });
    var hatMat = new THREE.MeshStandardMaterial({ color: 0xdcc494, bumpMap: bump, bumpScale: 0.028, roughness: 0.9 });
    var ribbonMat = new THREE.MeshStandardMaterial({ color: 0x6b8f62, roughness: 0.8 });
    var brassMat = new THREE.MeshStandardMaterial({ color: 0xd9a74a, metalness: 0.78, roughness: 0.28 });
    var eyeMat = new THREE.MeshStandardMaterial({ color: 0x241c17, roughness: 0.2 });

    var actor = new THREE.Group();
    actor.name = 'VH_WrenWellKeeper_v50';

    var bodyRig = new THREE.Group();
    bodyRig.position.y = 0.0;
    actor.add(bodyRig);

    // Two-segment hip/knee legs
    function makeLeg(side) {
      var hip = new THREE.Group();
      hip.position.set(side * 0.12, 0.72, 0);
      var thigh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.36, 0.16), apronMat);
      thigh.position.y = -0.18;
      thigh.castShadow = true;
      hip.add(thigh);
      var knee = new THREE.Group();
      knee.position.y = -0.35;
      var shin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.14), tunicMat);
      shin.position.y = -0.16;
      shin.castShadow = true;
      knee.add(shin);
      var boot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.22), leatherMat);
      boot.position.set(0, -0.34, 0.03);
      boot.castShadow = true;
      knee.add(boot);
      hip.add(knee);
      return { hip: hip, knee: knee };
    }
    var leftLeg = makeLeg(-1);
    var rightLeg = makeLeg(1);
    bodyRig.add(leftLeg.hip, rightLeg.hip);

    // Torso, woven apron, crossbody strap & coin pouch
    var torso = new THREE.Group();
    torso.position.y = 0.74;
    bodyRig.add(torso);

    var chest = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.26), tunicMat);
    chest.position.y = 0.26;
    chest.castShadow = true;
    chest.receiveShadow = true;
    torso.add(chest);

    var apronSkirt = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.36, 0.28), apronMat);
    apronSkirt.position.y = 0.04;
    apronSkirt.castShadow = true;
    torso.add(apronSkirt);

    var apronBib = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.04), apronMat);
    apronBib.position.set(0, 0.32, 0.135);
    torso.add(apronBib);

    var belt = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.07, 0.29), leatherMat);
    belt.position.y = 0.16;
    torso.add(belt);

    var pouch = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.12, 0.09), leatherMat);
    pouch.position.set(0.21, 0.12, 0.1);
    torso.add(pouch);
    var clasp = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 0.02), brassMat);
    clasp.position.set(0.21, 0.14, 0.15);
    torso.add(clasp);

    // Layered terracotta scarf
    var scarfCollar = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.048, 8, 16), scarfMat);
    scarfCollar.rotation.x = Math.PI / 2;
    scarfCollar.position.y = 0.52;
    torso.add(scarfCollar);

    var scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.24, 0.04), scarfMat);
    scarfTail.position.set(0.08, 0.38, 0.155);
    scarfTail.rotation.z = -0.18;
    torso.add(scarfTail);

    // Two-segment shoulder/elbow arms
    function makeArm(side) {
      var shoulder = new THREE.Group();
      shoulder.position.set(side * 0.28, 0.46, 0);
      var upper = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.26, 0.13), tunicMat);
      upper.position.y = -0.13;
      upper.castShadow = true;
      shoulder.add(upper);
      var elbow = new THREE.Group();
      elbow.position.y = -0.25;
      var fore = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.24, 0.115), skinMat);
      fore.position.y = -0.11;
      fore.castShadow = true;
      elbow.add(fore);
      shoulder.add(elbow);
      return { shoulder: shoulder, elbow: elbow };
    }
    var leftArm = makeArm(-1);
    var rightArm = makeArm(1);
    torso.add(leftArm.shoulder, rightArm.shoulder);

    // Wicker flower basket carried on left forearm
    var basket = new THREE.Group();
    basket.position.set(0, -0.24, 0.09);
    var basketBody = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.16, 10), hatMat);
    basketBody.castShadow = true;
    basket.add(basketBody);
    var handle = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.015, 6, 12, Math.PI), leatherMat);
    handle.position.y = 0.07;
    basket.add(handle);
    var bloomCols = [0xf2a65a, 0x9abbe8, 0xf28c9c];
    for (var f = 0; f < 3; f++) {
      var fl = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.055, 0),
        new THREE.MeshStandardMaterial({ color: bloomCols[f], roughness: 0.72 })
      );
      fl.position.set((f - 1) * 0.06, 0.11, (f % 2 === 0 ? 0.02 : -0.02));
      basket.add(fl);
    }
    leftArm.elbow.add(basket);

    // Rounded block head with blinking eyes, cheek blush, ponytail & sun-hat
    var head = new THREE.Group();
    head.position.y = 0.56;
    torso.add(head);

    var skull = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.34), skinMat);
    skull.position.y = 0.18;
    skull.castShadow = true;
    head.add(skull);

    var hairCap = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.36), hairMat);
    hairCap.position.y = 0.28;
    head.add(hairCap);

    var ponytail = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.26, 0.11), hairMat);
    ponytail.position.set(0, 0.14, -0.2);
    ponytail.rotation.x = 0.25;
    head.add(ponytail);

    var leftEye = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.065, 0.025), eyeMat);
    leftEye.position.set(-0.085, 0.19, 0.17);
    var rightEye = leftEye.clone();
    rightEye.position.x = 0.085;
    head.add(leftEye, rightEye);

    var blushL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.028, 0.02), blushMat);
    blushL.position.set(-0.115, 0.13, 0.172);
    var blushR = blushL.clone();
    blushR.position.x = 0.115;
    head.add(blushL, blushR);

    // Layered canvas sun-hat with sage ribbon
    var brim = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.35, 0.035, 16), hatMat);
    brim.position.y = 0.35;
    brim.castShadow = true;
    head.add(brim);
    var crown = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.14, 14), hatMat);
    crown.position.y = 0.42;
    crown.castShadow = true;
    head.add(crown);
    var ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.195, 0.035, 14), ribbonMat);
    ribbon.position.y = 0.375;
    head.add(ribbon);

    // Gleaming wishing coin & water ripple ring
    var coin = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.014, 10), brassMat);
    coin.visible = false;
    root.add(coin);

    var rippleMat = new THREE.MeshBasicMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.0, side: THREE.DoubleSide });
    var ripple = new THREE.Mesh(new THREE.RingGeometry(0.08, 0.13, 20), rippleMat);
    ripple.rotation.x = -Math.PI / 2;
    ripple.position.set(-16.5, 0.8, 14.5);
    root.add(ripple);

    root.add(actor);
    return {
      actor: actor,
      bodyRig: bodyRig,
      torso: torso,
      head: head,
      leftEye: leftEye,
      rightEye: rightEye,
      leftLeg: leftLeg,
      rightLeg: rightLeg,
      leftArm: leftArm,
      rightArm: rightArm,
      scarfTail: scarfTail,
      coin: coin,
      ripple: ripple,
      rippleMat: rippleMat
    };
  }

  function buildSongbirds(root) {
    var palettes = [
      { body: 0x5c8fb8, belly: 0xe6edf2, wing: 0x3f6789 },
      { body: 0xc97b5d, belly: 0xf4e4d6, wing: 0x8f4e37 },
      { body: 0x7b9e6c, belly: 0xeef1dc, wing: 0x526d47 }
    ];
    var beakMat = new THREE.MeshStandardMaterial({ color: 0xe6a944, roughness: 0.5 });
    var birds = [];

    for (var i = 0; i < 6; i++) {
      var pal = palettes[i % palettes.length];
      var bMat = new THREE.MeshStandardMaterial({ color: pal.body, roughness: 0.72 });
      var wMat = new THREE.MeshStandardMaterial({ color: pal.wing, roughness: 0.68 });
      var g = new THREE.Group();

      var body = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.18), bMat);
      body.castShadow = true;
      g.add(body);

      var breast = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.1), new THREE.MeshStandardMaterial({ color: pal.belly, roughness: 0.8 }));
      breast.position.set(0, -0.02, 0.05);
      g.add(breast);

      var beak = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.06, 4), beakMat);
      beak.rotation.x = Math.PI / 2;
      beak.position.set(0, 0.01, 0.12);
      g.add(beak);

      var tail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.11), wMat);
      tail.position.set(0, 0.02, -0.13);
      tail.rotation.x = 0.22;
      g.add(tail);

      var wingL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.018, 0.11), wMat);
      wingL.position.set(-0.11, 0.025, 0);
      var wingR = wingL.clone();
      wingR.position.x = 0.11;
      g.add(wingL, wingR);

      root.add(g);
      birds.push({
        group: g,
        wingL: wingL,
        wingR: wingR,
        tail: tail,
        perched: i < 2,
        idx: i
      });
    }
    return birds;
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
            if (scene.getObjectByName('VH_WellKeeperGroup_v50')) return;
            var root = new THREE.Group();
            root.name = 'VH_WellKeeperGroup_v50';
            var wren = buildWren(root);
            var birds = buildSongbirds(root);
            origAdd.call(scene, root);

            var cx = -16.5, cz = 14.5;
            var angle = -0.35;
            var yaw = 0;
            var speedSmooth = 0;
            var t0 = performance.now();
            var lastT = 0;

            function tick(now) {
              requestAnimationFrame(tick);
              var t = (now - t0) * 0.001;
              var dt = Math.min(0.05, Math.max(0.001, t - lastT));
              lastT = t;

              // Cycle: 14s patrol/pause loop around the wishing well patio
              var cycle = t % 14.0;
              var tossing = cycle >= 9.0 && cycle < 11.4;
              var targetSpeed = tossing ? 0.0 : 0.34;
              speedSmooth += (targetSpeed - speedSmooth) * Math.min(1, dt * 4.5);
              angle += speedSmooth * dt;

              var px = cx + Math.cos(angle) * 2.05;
              var pz = cz + Math.sin(angle) * 2.05;
              wren.actor.position.set(px, 0.12, pz);

              var targetYaw = tossing
                ? Math.atan2(cx - px, cz - pz)
                : Math.atan2(-Math.sin(angle), Math.cos(angle));
              yaw = lerpAngle(yaw, targetYaw, Math.min(1, dt * 5.0));
              wren.actor.rotation.y = yaw;

              // Gait & breathing animation
              var moveBlend = Math.min(1, speedSmooth / 0.28);
              var stride = Math.sin(t * 5.6);
              var bob = Math.abs(Math.sin(t * 5.6)) * 0.032 * moveBlend;
              wren.bodyRig.position.y = bob;
              wren.torso.scale.y = 1 + Math.sin(t * 2.1) * 0.018;
              wren.head.rotation.y = tossing ? Math.sin((cycle - 9.0) * 1.4) * 0.12 : Math.sin(t * 1.1) * 0.14;
              wren.head.rotation.x = tossing ? 0.18 : 0.03 * Math.sin(t * 2.1);

              // Natural blinking
              var blinkPhase = t % 4.3;
              var eyeScaleY = (blinkPhase > 4.12 && blinkPhase < 4.26) ? 0.15 : 1.0;
              wren.leftEye.scale.y = eyeScaleY;
              wren.rightEye.scale.y = eyeScaleY;

              // Legs (two-segment hip/knee)
              wren.leftLeg.hip.rotation.x = stride * 0.42 * moveBlend;
              wren.leftLeg.knee.rotation.x = Math.max(0, -stride) * 0.48 * moveBlend;
              wren.rightLeg.hip.rotation.x = -stride * 0.42 * moveBlend;
              wren.rightLeg.knee.rotation.x = Math.max(0, stride) * 0.48 * moveBlend;

              // Arms (left carries basket steady; right swings or tosses wishing coin)
              wren.leftArm.shoulder.rotation.x = -0.35 + (-stride * 0.12 * moveBlend);
              wren.leftArm.elbow.rotation.x = -0.52;
              wren.scarfTail.rotation.x = 0.1 + Math.abs(stride) * 0.12 * moveBlend + Math.sin(t * 2.8) * 0.06;

              if (tossing) {
                var u = (cycle - 9.0) / 2.4;
                // Anticipation backswing then follow-through toss
                var tossSwing = u < 0.3 ? (u / 0.3) * 0.55 : (u < 0.65 ? 0.55 - ((u - 0.3) / 0.35) * 1.65 : -1.1 + ((u - 0.65) / 0.35) * 1.1);
                wren.rightArm.shoulder.rotation.x = tossSwing;
                wren.rightArm.elbow.rotation.x = -0.25 - Math.max(0, -tossSwing) * 0.45;

                // Coin arc into well
                if (u >= 0.4 && u < 0.78) {
                  var cu = (u - 0.4) / 0.38;
                  wren.coin.visible = true;
                  var startX = px + Math.sin(yaw) * 0.35;
                  var startZ = pz + Math.cos(yaw) * 0.35;
                  wren.coin.position.set(
                    startX + (cx - startX) * cu,
                    1.28 + Math.sin(cu * Math.PI) * 0.9 - cu * 0.48,
                    startZ + (cz - startZ) * cu
                  );
                  wren.coin.rotation.x = t * 14;
                  wren.coin.rotation.z = t * 9;
                } else {
                  wren.coin.visible = false;
                }

                // Water ripple on splash
                if (u >= 0.74) {
                  var ru = (u - 0.74) / 0.26;
                  var s = 1 + ru * 4.5;
                  wren.ripple.scale.set(s, s, 1);
                  wren.rippleMat.opacity = (1 - ru) * 0.72;
                } else {
                  wren.rippleMat.opacity = 0;
                }
              } else {
                wren.coin.visible = false;
                wren.rippleMat.opacity = 0;
                wren.rightArm.shoulder.rotation.x = stride * 0.35 * moveBlend;
                wren.rightArm.elbow.rotation.x = -0.18 * moveBlend;
              }

              // Animated songbirds
              for (var i = 0; i < birds.length; i++) {
                var b = birds[i];
                if (b.perched) {
                  if (b.idx === 0) {
                    // Perched on well roof ridge
                    b.group.position.set(cx + 0.75 + Math.sin(t * 0.5) * 0.12, 3.84 + Math.abs(Math.sin(t * 3.8)) * 0.025, cz);
                    b.group.rotation.y = Math.sin(t * 1.4) * 0.9;
                  } else {
                    // Hopping near front-left stone bench
                    var hop = Math.abs(Math.sin(t * 4.2 + 1.1));
                    b.group.position.set(cx - 2.15 + Math.sin(t * 0.45) * 0.28, 0.16 + hop * 0.06, cz + 1.95);
                    b.group.rotation.y = 0.8 + Math.sin(t * 1.9) * 0.6;
                  }
                  var flick = (t % 3.2 > 2.9) ? Math.sin(t * 28) * 0.35 : 0.08;
                  b.wingL.rotation.z = flick;
                  b.wingR.rotation.z = -flick;
                  b.tail.rotation.x = 0.22 + Math.sin(t * 5.0 + b.idx) * 0.14;
                } else {
                  var rad = 3.8 + (b.idx % 2) * 1.75;
                  var sp = 0.42 + (b.idx - 2) * 0.07;
                  var ba = t * sp + b.idx * 1.55;
                  var bx = cx + Math.cos(ba) * rad;
                  var bz = cz + Math.sin(ba) * rad;
                  var by = 4.5 + (b.idx % 2) * 1.15 + Math.sin(t * 1.8 + b.idx) * 0.45;
                  b.group.position.set(bx, by, bz);
                  b.group.rotation.y = Math.atan2(-Math.sin(ba), Math.cos(ba));
                  b.group.rotation.z = 0.18;
                  var flap = Math.sin(t * 13.5 + b.idx * 1.9) * 0.68;
                  b.wingL.rotation.z = flap;
                  b.wingR.rotation.z = -flap;
                  b.tail.rotation.x = 0.1 + Math.sin(t * 6 + b.idx) * 0.08;
                }
              }
            }
            requestAnimationFrame(tick);
          } catch (err) {
            if (window.console && console.warn) console.warn('VH v50 init skipped:', err);
          }
        }, 720);
      }
      return res;
    };
  }

  install();
})();
