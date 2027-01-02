(function () {
  'use strict';
  if (typeof THREE === 'undefined' || !THREE.Scene) return;

  function makeWovenBump() {
    var c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#7e7e7e';
    ctx.fillRect(0, 0, 64, 64);
    for (var y = 0; y < 64; y += 4) {
      for (var x = 0; x < 64; x += 4) {
        var v = ((x + y) % 8 === 0) ? 166 : 102;
        ctx.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
        ctx.fillRect(x, y, 2, 4);
        ctx.fillStyle = 'rgb(' + (v - 16) + ',' + (v - 16) + ',' + (v - 16) + ')';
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

  function buildGideon(root) {
    var bump = makeWovenBump();
    var skinMat = new THREE.MeshStandardMaterial({ color: 0xe6ba98, roughness: 0.72 });
    var blushMat = new THREE.MeshStandardMaterial({ color: 0xd98074, roughness: 0.85, transparent: true, opacity: 0.45 });
    var hairMat = new THREE.MeshStandardMaterial({ color: 0x6b3520, roughness: 0.8 });
    var shirtMat = new THREE.MeshStandardMaterial({ color: 0x8f3a2e, bumpMap: bump, bumpScale: 0.032, roughness: 0.88 });
    var apronMat = new THREE.MeshStandardMaterial({ color: 0x5c3e26, bumpMap: bump, bumpScale: 0.04, roughness: 0.76 });
    var pantsMat = new THREE.MeshStandardMaterial({ color: 0x3b4854, bumpMap: bump, bumpScale: 0.03, roughness: 0.88 });
    var capMat = new THREE.MeshStandardMaterial({ color: 0x4b5642, bumpMap: bump, bumpScale: 0.035, roughness: 0.86 });
    var woodMat = new THREE.MeshStandardMaterial({ color: 0x8b5d34, roughness: 0.8 });
    var brassMat = new THREE.MeshStandardMaterial({ color: 0xd8a649, metalness: 0.8, roughness: 0.28 });
    var eyeMat = new THREE.MeshStandardMaterial({ color: 0x1e1612, roughness: 0.2 });

    var actor = new THREE.Group();
    actor.name = 'VH_GideonCiderMaker_v54';
    var bodyRig = new THREE.Group();
    actor.add(bodyRig);

    // Two-segment hip/knee legs
    function makeLeg(side) {
      var hip = new THREE.Group();
      hip.position.set(side * 0.13, 0.74, 0);
      var thigh = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.36, 0.17), pantsMat);
      thigh.position.y = -0.18;
      thigh.castShadow = true;
      hip.add(thigh);
      var knee = new THREE.Group();
      knee.position.y = -0.35;
      var shin = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.34, 0.15), pantsMat);
      shin.position.y = -0.16;
      shin.castShadow = true;
      knee.add(shin);
      var boot = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.12, 0.24), apronMat);
      boot.position.set(0, -0.35, 0.03);
      boot.castShadow = true;
      knee.add(boot);
      hip.add(knee);
      return { hip: hip, knee: knee };
    }
    var leftLeg = makeLeg(-1);
    var rightLeg = makeLeg(1);
    bodyRig.add(leftLeg.hip, rightLeg.hip);

    // Torso & waxed leather cooper's apron
    var torso = new THREE.Group();
    torso.position.y = 0.75;
    bodyRig.add(torso);

    var chest = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 0.28), shirtMat);
    chest.position.y = 0.27;
    chest.castShadow = true;
    chest.receiveShadow = true;
    torso.add(chest);

    var apron = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.62, 0.05), apronMat);
    apron.position.set(0, 0.14, 0.15);
    apron.castShadow = true;
    torso.add(apron);

    var belt = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.07, 0.31), woodMat);
    belt.position.y = 0.18;
    torso.add(belt);
    var buckle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.075, 0.04), brassMat);
    buckle.position.set(0, 0.18, 0.175);
    torso.add(buckle);

    // Two-segment shoulder/elbow arms
    function makeArm(side) {
      var shoulder = new THREE.Group();
      shoulder.position.set(side * 0.3, 0.48, 0);
      var upper = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.26, 0.14), shirtMat);
      upper.position.y = -0.13;
      upper.castShadow = true;
      shoulder.add(upper);
      var elbow = new THREE.Group();
      elbow.position.y = -0.25;
      var fore = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.24, 0.125), skinMat);
      fore.position.y = -0.11;
      fore.castShadow = true;
      elbow.add(fore);
      shoulder.add(elbow);
      return { shoulder: shoulder, elbow: elbow };
    }
    var leftArm = makeArm(-1);
    var rightArm = makeArm(1);
    torso.add(leftArm.shoulder, rightArm.shoulder);

    // Wooden cider mallet held in left hand
    var mallet = new THREE.Group();
    mallet.position.set(0, -0.22, 0.08);
    var handle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.36, 6), woodMat);
    handle.rotation.x = Math.PI / 2;
    mallet.add(handle);
    var headMal = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.18, 10), woodMat);
    headMal.rotation.z = Math.PI / 2;
    headMal.position.set(0, 0, 0.16);
    headMal.castShadow = true;
    mallet.add(headMal);
    leftArm.elbow.add(mallet);

    // Rounded head, beard, blinking eyes & tweed flat cap
    var head = new THREE.Group();
    head.position.y = 0.58;
    torso.add(head);

    var skull = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.35, 0.35), skinMat);
    skull.position.y = 0.18;
    skull.castShadow = true;
    head.add(skull);

    var beard = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.13, 0.15), hairMat);
    beard.position.set(0, 0.06, 0.12);
    head.add(beard);

    var leftEye = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.062, 0.025), eyeMat);
    leftEye.position.set(-0.085, 0.2, 0.178);
    var rightEye = leftEye.clone();
    rightEye.position.x = 0.085;
    head.add(leftEye, rightEye);

    var blushL = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.026, 0.02), blushMat);
    blushL.position.set(-0.115, 0.145, 0.178);
    var blushR = blushL.clone();
    blushR.position.x = 0.115;
    head.add(blushL, blushR);

    var capCrown = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.11, 0.39), capMat);
    capCrown.position.set(0, 0.37, 0.02);
    capCrown.castShadow = true;
    var capVisor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.032, 0.15), capMat);
    capVisor.position.set(0, 0.325, 0.22);
    head.add(capCrown, capVisor);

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
      rightArm: rightArm
    };
  }

  function buildCiderDripFX(root) {
    // Positioned at the brass spout of the cider press in yard local space (-0.45, 0.66, 0.57)
    var bucket = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.17, 0.32, 12),
      new THREE.MeshStandardMaterial({ color: 0x8b5d34, roughness: 0.82 })
    );
    bucket.position.set(-0.45, 0.3, 0.72);
    bucket.castShadow = true;
    root.add(bucket);

    var ciderTop = new THREE.Mesh(
      new THREE.CircleGeometry(0.18, 12),
      new THREE.MeshStandardMaterial({ color: 0xd98a2b, roughness: 0.18, metalness: 0.25 })
    );
    ciderTop.rotation.x = -Math.PI / 2;
    ciderTop.position.set(-0.45, 0.44, 0.72);
    root.add(ciderTop);

    var streamMat = new THREE.MeshBasicMaterial({ color: 0xe6a13a, transparent: true, opacity: 0.0 });
    var stream = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.012, 0.24, 6), streamMat);
    stream.position.set(-0.45, 0.54, 0.68);
    root.add(stream);
    return { streamMat: streamMat, ciderTop: ciderTop };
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
            if (scene.getObjectByName('VH_CiderMakerGroup_v54')) return;
            var root = new THREE.Group();
            root.name = 'VH_CiderMakerGroup_v54';
            // Align identically with cider_press_yard_v53.js
            root.position.set(17.5, 0, -14.5);
            root.rotation.y = -0.35;

            var gideon = buildGideon(root);
            var drip = buildCiderDripFX(root);
            origAdd.call(scene, root);

            // Local patrol waypoints on the flagstone deck (y = 0.14)
            var wpPress = { x: 0.25, z: 0.85 };
            var wpBarrel = { x: 0.62, z: -0.35 };
            var posX = wpPress.x, posZ = wpPress.z;
            var yaw = -0.6;
            var speedSmooth = 0;
            var t0 = performance.now();
            var lastT = 0;

            function tick(now) {
              requestAnimationFrame(tick);
              var t = (now - t0) * 0.001;
              var dt = Math.min(0.05, Math.max(0.001, t - lastT));
              lastT = t;

              var cycle = t % 14.0;
              var pressing = cycle < 5.0;
              var toBarrel = cycle >= 5.0 && cycle < 7.5;
              var checking = cycle >= 7.5 && cycle < 11.5;

              var target = (toBarrel || checking) ? wpBarrel : wpPress;
              var dx = target.x - posX;
              var dz = target.z - posZ;
              var dist = Math.sqrt(dx * dx + dz * dz);
              var moving = dist > 0.06;

              var targetSpeed = moving ? 0.85 : 0.0;
              speedSmooth += (targetSpeed - speedSmooth) * Math.min(1, dt * 5.0);
              if (moving) {
                var step = Math.min(dist, speedSmooth * dt);
                posX += (dx / dist) * step;
                posZ += (dz / dist) * step;
              }
              gideon.actor.position.set(posX, 0.14, posZ);

              var targetYaw = moving
                ? Math.atan2(dx, dz)
                : (pressing ? Math.atan2(-0.45 - posX, 0.05 - posZ) : Math.atan2(1.38 - posX, -0.35 - posZ));
              yaw = lerpAngle(yaw, targetYaw, Math.min(1, dt * 5.2));
              gideon.actor.rotation.y = yaw;

              var moveBlend = Math.min(1, speedSmooth / 0.65);
              var stride = Math.sin(t * 5.8);
              gideon.bodyRig.position.y = Math.abs(stride) * 0.03 * moveBlend;
              gideon.torso.scale.y = 1 + Math.sin(t * 2.2) * 0.018;

              // Blinking eyes
              var bp = t % 4.6;
              var es = (bp > 4.42 && bp < 4.55) ? 0.14 : 1.0;
              gideon.leftEye.scale.y = es;
              gideon.rightEye.scale.y = es;

              // Legs
              gideon.leftLeg.hip.rotation.x = stride * 0.4 * moveBlend;
              gideon.leftLeg.knee.rotation.x = Math.max(0, -stride) * 0.45 * moveBlend;
              gideon.rightLeg.hip.rotation.x = -stride * 0.4 * moveBlend;
              gideon.rightLeg.knee.rotation.x = Math.max(0, stride) * 0.45 * moveBlend;

              if (!moving && pressing) {
                // Pressing anticipation/follow-through arm turn
                var pu = (cycle / 5.0) * Math.PI * 2;
                gideon.rightArm.shoulder.rotation.x = -0.75 + Math.sin(pu) * 0.42;
                gideon.rightArm.elbow.rotation.x = -0.42 - Math.cos(pu) * 0.25;
                gideon.leftArm.shoulder.rotation.x = -0.42;
                gideon.leftArm.elbow.rotation.x = -0.48;
                gideon.head.rotation.y = Math.sin(pu * 0.5) * 0.18;
                drip.streamMat.opacity = 0.72 + Math.sin(t * 14) * 0.16;
                drip.ciderTop.scale.setScalar(1 + Math.sin(t * 9) * 0.03);
              } else if (!moving && checking) {
                // Inspecting barrel taps with gentle mallet tap
                gideon.rightArm.shoulder.rotation.x = -0.5 + Math.sin(t * 3.1) * 0.14;
                gideon.rightArm.elbow.rotation.x = -0.35;
                gideon.leftArm.shoulder.rotation.x = -0.62 + Math.sin(t * 4.5) * 0.28;
                gideon.leftArm.elbow.rotation.x = -0.55;
                gideon.head.rotation.y = Math.sin(t * 1.4) * 0.22;
                drip.streamMat.opacity = 0.18;
              } else {
                gideon.rightArm.shoulder.rotation.x = stride * 0.34 * moveBlend;
                gideon.rightArm.elbow.rotation.x = -0.18 * moveBlend;
                gideon.leftArm.shoulder.rotation.x = -0.22 - stride * 0.22 * moveBlend;
                gideon.leftArm.elbow.rotation.x = -0.32;
                gideon.head.rotation.y = Math.sin(t * 1.1) * 0.1;
                drip.streamMat.opacity = 0.1;
              }
            }
            requestAnimationFrame(tick);
          } catch (err) {
            if (window.console && console.warn) console.warn('VH v54 init skipped:', err);
          }
        }, 820);
      }
      return res;
    };
  }

  install();
})();
