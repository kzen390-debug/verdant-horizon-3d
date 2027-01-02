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
    for (var y = 0; y < 64; y += 2) {
      for (var x = 0; x < 64; x += 2) {
        var weave = ((x + y) % 4 === 0) ? 148 : 108;
        ctx.fillStyle = 'rgb(' + weave + ',' + weave + ',' + weave + ')';
        ctx.fillRect(x, y, 2, 2);
      }
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
  }

  function lerpAngle(a, b, t) {
    var diff = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    return a + diff * t;
  }

  function buildBakerRig(bumpTex) {
    var rig = new THREE.Group();

    var skinMat = new THREE.MeshStandardMaterial({ color: 0xf2c9a6, roughness: 0.62 });
    var blushMat = new THREE.MeshStandardMaterial({ color: 0xe88b82, roughness: 0.7, transparent: true, opacity: 0.45 });
    var hairMat = new THREE.MeshStandardMaterial({ color: 0x5d3926, roughness: 0.78 });
    var eyeMat = new THREE.MeshStandardMaterial({ color: 0x1e1816, roughness: 0.25 });
    var tunicMat = new THREE.MeshStandardMaterial({ color: 0xf5ecdc, roughness: 0.84, bumpMap: bumpTex, bumpScale: 0.015 });
    var apronMat = new THREE.MeshStandardMaterial({ color: 0xb96846, roughness: 0.88, bumpMap: bumpTex, bumpScale: 0.018 });
    var flourApronMat = new THREE.MeshStandardMaterial({ color: 0xebe3d5, roughness: 0.94, bumpMap: bumpTex, bumpScale: 0.016 });
    var skirtMat = new THREE.MeshStandardMaterial({ color: 0x4c584e, roughness: 0.86, bumpMap: bumpTex, bumpScale: 0.016 });
    var bootMat = new THREE.MeshStandardMaterial({ color: 0x472e1e, roughness: 0.68 });
    var woodMat = new THREE.MeshStandardMaterial({ color: 0xa46d3d, roughness: 0.72 });
    var loafMat = new THREE.MeshStandardMaterial({ color: 0xd0903e, roughness: 0.7 });

    // Root body pivot for breathing bob
    var bodyPivot = new THREE.Group();
    bodyPivot.position.y = 0.78;
    rig.add(bodyPivot);

    // Torso (cream linen blouse)
    var torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.26), tunicMat);
    torso.position.y = 0.25;
    torso.castShadow = true;
    bodyPivot.add(torso);

    // Layered terracotta bib apron with flour-dusted waist panel
    var bib = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.04), apronMat);
    bib.position.set(0, 0.24, 0.135);
    bodyPivot.add(bib);

    var waistSkirt = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.28, 0.29), skirtMat);
    waistSkirt.position.y = -0.05;
    waistSkirt.castShadow = true;
    bodyPivot.add(waistSkirt);

    var apronPanel = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.04), flourApronMat);
    apronPanel.position.set(0, -0.08, 0.15);
    bodyPivot.add(apronPanel);

    // Neck sash & back waist bow
    var bow = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.06), apronMat);
    bow.position.set(0, 0.08, -0.155);
    bodyPivot.add(bow);

    // Head pivot
    var headPivot = new THREE.Group();
    headPivot.position.set(0, 0.56, 0);
    bodyPivot.add(headPivot);

    // Aesthetic rounded head
    var head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 14), skinMat);
    head.scale.set(1.04, 0.98, 0.98);
    head.position.y = 0.19;
    head.castShadow = true;
    headPivot.add(head);

    // Warm chestnut hair & side bun
    var hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.222, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
    hairCap.position.set(0, 0.20, -0.02);
    headPivot.add(hairCap);
    var bun = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), hairMat);
    bun.position.set(0, 0.19, -0.22);
    headPivot.add(bun);

    // Pleated baker's toque (hat)
    var hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.195, 0.1, 14), tunicMat);
    hatBand.position.set(0, 0.39, -0.01);
    hatBand.castShadow = true;
    headPivot.add(hatBand);
    var hatPuff = new THREE.Mesh(new THREE.SphereGeometry(0.205, 14, 10), tunicMat);
    hatPuff.scale.set(1.08, 0.72, 1.05);
    hatPuff.position.set(0, 0.49, -0.01);
    hatPuff.castShadow = true;
    headPivot.add(hatPuff);

    // Blinking eyes & soft cheek blush
    var eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.056, 0.02), eyeMat);
    eyeL.position.set(-0.072, 0.195, 0.192);
    var eyeR = eyeL.clone();
    eyeR.position.x = 0.072;
    headPivot.add(eyeL, eyeR);

    var blushL = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), blushMat);
    blushL.scale.set(1.3, 0.65, 0.3);
    blushL.position.set(-0.115, 0.145, 0.175);
    var blushR = blushL.clone();
    blushR.position.x = 0.115;
    headPivot.add(blushL, blushR);

    // Two-segment arms (shoulder -> upper -> elbow -> forearm)
    function makeArm(side) {
      var shoulder = new THREE.Group();
      shoulder.position.set(side * 0.27, 0.43, 0);
      bodyPivot.add(shoulder);

      var upper = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 0.12), tunicMat);
      upper.position.y = -0.11;
      upper.castShadow = true;
      shoulder.add(upper);

      var elbow = new THREE.Group();
      elbow.position.set(0, -0.22, 0);
      shoulder.add(elbow);

      var lower = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.22, 0.105), skinMat);
      lower.position.y = -0.1;
      lower.castShadow = true;
      elbow.add(lower);

      return { shoulder: shoulder, elbow: elbow };
    }

    var armL = makeArm(-1);
    var armR = makeArm(1);

    // Carried wooden bread peel with fresh golden boule in right hand
    var peelGroup = new THREE.Group();
    peelGroup.position.set(0, -0.19, 0.08);
    peelGroup.rotation.x = 1.25;
    armR.elbow.add(peelGroup);

    var handle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.92, 8), woodMat);
    handle.position.y = 0.18;
    handle.castShadow = true;
    peelGroup.add(handle);

    var paddle = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.028), woodMat);
    paddle.position.set(0, 0.68, 0);
    paddle.castShadow = true;
    peelGroup.add(paddle);

    var heldLoaf = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), loafMat);
    heldLoaf.scale.set(1.08, 0.62, 0.92);
    heldLoaf.position.set(0, 0.7, 0.055);
    heldLoaf.castShadow = true;
    peelGroup.add(heldLoaf);

    // Two-segment legs (hip -> thigh -> knee -> shin/boot)
    function makeLeg(side) {
      var hip = new THREE.Group();
      hip.position.set(side * 0.115, 0.72, 0);
      rig.add(hip);

      var thigh = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.32, 0.145), skirtMat);
      thigh.position.y = -0.16;
      thigh.castShadow = true;
      hip.add(thigh);

      var knee = new THREE.Group();
      knee.position.set(0, -0.32, 0);
      hip.add(knee);

      var shin = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.28, 0.13), skinMat);
      shin.position.y = -0.14;
      knee.add(shin);

      var boot = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.14, 0.22), bootMat);
      boot.position.set(0, -0.31, 0.035);
      boot.castShadow = true;
      knee.add(boot);

      return { hip: hip, knee: knee };
    }

    var legL = makeLeg(-1);
    var legR = makeLeg(1);

    return {
      rig: rig,
      bodyPivot: bodyPivot,
      headPivot: headPivot,
      eyeL: eyeL,
      eyeR: eyeR,
      armL: armL,
      armR: armR,
      legL: legL,
      legR: legR,
      peelGroup: peelGroup,
      heldLoaf: heldLoaf
    };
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
            if (scene.getObjectByName('VH_VillageBaker_v58')) return;
            var root = new THREE.Group();
            root.name = 'VH_VillageBaker_v58';

            // Align exactly with West Meadow Stone Bakery Pavilion (-24.5, 0, -0.5), yaw 1.45
            var yard = new THREE.Group();
            yard.position.set(-24.5, 0, -0.5);
            yard.rotation.y = 1.45;
            root.add(yard);

            var bumpTex = makeFabricBumpTexture();
            var nora = buildBakerRig(bumpTex);
            nora.rig.position.set(-0.95, 0.16, 0.85);
            yard.add(nora.rig);

            origAdd.call(scene, root);

            var curX = -0.95, curZ = 0.85, curYaw = Math.PI;
            var vel = 0;
            var last = performance.now();
            var t0 = last;

            function tick(now) {
              requestAnimationFrame(tick);
              var dt = Math.min(0.05, (now - last) * 0.001);
              last = now;
              var t = (now - t0) * 0.001;
              var cyc = t % 14.0;

              var targetX = -0.95, targetZ = 0.85, faceYaw = Math.PI;
              var tendOven = false;
              if (cyc < 3.6) {
                // Tending the glowing brick hearth oven
                targetX = -1.05; targetZ = 0.82; faceYaw = Math.PI;
                tendOven = true;
              } else if (cyc < 7.2) {
                // Walking smoothly across terrace to kneading table
                var u1 = (cyc - 3.6) / 3.6;
                targetX = -1.05 + u1 * 1.98;
                targetZ = 0.82 + Math.sin(u1 * Math.PI) * 0.35;
                faceYaw = Math.PI * 0.5;
              } else if (cyc < 10.6) {
                // Checking fresh sourdough loaves on oak table
                targetX = 0.93; targetZ = 1.02; faceYaw = Math.PI;
              } else {
                // Returning to hearth oven
                var u2 = (cyc - 10.6) / 3.4;
                targetX = 0.93 - u2 * 1.98;
                targetZ = 1.02 + Math.sin(u2 * Math.PI) * 0.28;
                faceYaw = -Math.PI * 0.5;
              }

              var dx = targetX - curX;
              var dz = targetZ - curZ;
              var dist = Math.sqrt(dx * dx + dz * dz);
              var step = Math.min(dist, dt * 1.05);
              if (dist > 0.02) {
                curX += (dx / dist) * step;
                curZ += (dz / dist) * step;
                faceYaw = Math.atan2(dx, dz);
              }
              var targetVel = dist > 0.04 ? Math.min(1.0, dist * 2.5) : 0.0;
              vel += (targetVel - vel) * Math.min(1, dt * 7.5);
              curYaw = lerpAngle(curYaw, faceYaw, Math.min(1, dt * 6.0));

              nora.rig.position.set(curX, 0.16, curZ);
              nora.rig.rotation.y = curYaw;

              // Idle chest breathing + subtle walk bob
              var walkPhase = t * 5.6;
              nora.bodyPivot.position.y = 0.78 + Math.sin(t * 2.2) * 0.012 + Math.abs(Math.sin(walkPhase)) * 0.028 * vel;

              // Two-segment leg stride
              var stride = Math.sin(walkPhase) * 0.52 * vel;
              nora.legL.hip.rotation.x = stride;
              nora.legR.hip.rotation.x = -stride;
              nora.legL.knee.rotation.x = Math.max(0, -Math.sin(walkPhase)) * 0.45 * vel;
              nora.legR.knee.rotation.x = Math.max(0, Math.sin(walkPhase)) * 0.45 * vel;

              // Two-segment arm swing + anticipation/follow-through bread peel motion at oven
              if (tendOven) {
                var peelSwing = Math.sin(cyc * 2.2);
                nora.armR.shoulder.rotation.x = -0.58 + peelSwing * 0.22;
                nora.armR.elbow.rotation.x = -0.45 + peelSwing * 0.18;
                nora.armL.shoulder.rotation.x = -0.32 + peelSwing * 0.12;
                nora.armL.elbow.rotation.x = -0.38;
                nora.peelGroup.position.z = 0.08 + (0.5 + 0.5 * peelSwing) * 0.18;
                nora.heldLoaf.visible = true;
              } else {
                nora.armL.shoulder.rotation.x = -stride * 0.7;
                nora.armL.elbow.rotation.x = -0.18 - Math.max(0, stride) * 0.25;
                nora.armR.shoulder.rotation.x = -0.42 + stride * 0.25;
                nora.armR.elbow.rotation.x = -0.36;
                nora.peelGroup.position.z = 0.08;
                nora.heldLoaf.visible = cyc < 7.2;
              }

              // Subtle head gaze & natural periodic blink
              nora.headPivot.rotation.y = Math.sin(t * 0.85) * 0.18;
              var blinkCycle = t % 4.1;
              var eyeScaleY = (blinkCycle > 3.94) ? 0.12 : 1.0;
              nora.eyeL.scale.y = eyeScaleY;
              nora.eyeR.scale.y = eyeScaleY;
            }
            requestAnimationFrame(tick);
          } catch (err) {
            if (window.console && console.warn) console.warn('VH v58 init skipped:', err);
          }
        }, 820);
      }
      return res;
    };
  }

  install();
})();
