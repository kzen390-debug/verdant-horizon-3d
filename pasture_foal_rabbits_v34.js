(function () {
  'use strict';
  if (typeof THREE === 'undefined' || !THREE.Scene) return;

  function shortestAngleDiff(a, b) {
    var d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
    return d < -Math.PI ? d + Math.PI * 2 : d;
  }

  function buildFoal(root) {
    var g = new THREE.Group();
    g.name = 'VH_MeadowFoal_v34';

    var coatMat = new THREE.MeshStandardMaterial({ color: 0x8f5630, roughness: 0.78 });
    var darkMat = new THREE.MeshStandardMaterial({ color: 0x2c1b12, roughness: 0.85 });
    var sockMat = new THREE.MeshStandardMaterial({ color: 0xeee6d8, roughness: 0.82 });
    var eyeMat = new THREE.MeshStandardMaterial({ color: 0x161412, roughness: 0.2 });

    // Torso
    var torso = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.56, 1.18), coatMat);
    torso.position.y = 0.86;
    torso.castShadow = true;
    torso.receiveShadow = true;
    g.add(torso);

    // 4 articulated legs with white socks
    var legCoords = [[-0.21, 0.36], [0.21, 0.36], [-0.21, -0.36], [0.21, -0.36]];
    var legs = [];
    for (var i = 0; i < legCoords.length; i++) {
      var pivot = new THREE.Group();
      pivot.position.set(legCoords[i][0], 0.62, legCoords[i][1]);
      var upper = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 0.14), coatMat);
      upper.position.y = -0.18;
      upper.castShadow = true;
      pivot.add(upper);
      var sock = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.24, 0.13), sockMat);
      sock.position.y = -0.46;
      sock.castShadow = true;
      pivot.add(sock);
      var hoof = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.15), darkMat);
      hoof.position.y = -0.6;
      pivot.add(hoof);
      g.add(pivot);
      legs.push(pivot);
    }

    // Neck & head pivot for grazing
    var neckPivot = new THREE.Group();
    neckPivot.position.set(0, 1.0, 0.5);
    var neck = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.58, 0.28), coatMat);
    neck.position.set(0, 0.24, 0.12);
    neck.rotation.x = 0.48;
    neck.castShadow = true;
    neckPivot.add(neck);

    var mane = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.54, 0.14), darkMat);
    mane.position.set(0, 0.3, -0.02);
    mane.rotation.x = 0.48;
    neckPivot.add(mane);

    var head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.46), coatMat);
    head.position.set(0, 0.48, 0.38);
    head.rotation.x = 0.32;
    head.castShadow = true;
    neckPivot.add(head);

    var blaze = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.48), sockMat);
    blaze.position.set(0, 0.5, 0.4);
    blaze.rotation.x = 0.32;
    neckPivot.add(blaze);

    var eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 0.06), eyeMat);
    eyeL.position.set(-0.14, 0.52, 0.36);
    var eyeR = eyeL.clone();
    eyeR.position.x = 0.14;
    neckPivot.add(eyeL);
    neckPivot.add(eyeR);

    var earL = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.15, 5), coatMat);
    earL.position.set(-0.09, 0.67, 0.25);
    var earR = earL.clone();
    earR.position.x = 0.09;
    neckPivot.add(earL);
    neckPivot.add(earR);
    g.add(neckPivot);

    // Flowing tail pivot
    var tailPivot = new THREE.Group();
    tailPivot.position.set(0, 1.0, -0.58);
    var tail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.52, 0.12), darkMat);
    tail.position.set(0, -0.22, -0.08);
    tail.rotation.x = -0.3;
    tail.castShadow = true;
    tailPivot.add(tail);
    g.add(tailPivot);

    root.add(g);
    return {
      group: g,
      torso: torso,
      legs: legs,
      neckPivot: neckPivot,
      tailPivot: tailPivot,
      earL: earL,
      earR: earR,
      eyeL: eyeL,
      eyeR: eyeR,
      yaw: 0
    };
  }

  function buildRabbit(root, cx, cz, rx, rz, colorHex, phase) {
    var g = new THREE.Group();
    var furMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.88 });
    var whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.9 });
    var eyeMat = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.25 });

    var body = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 8), furMat);
    body.scale.set(0.95, 0.85, 1.2);
    body.position.y = 0.17;
    body.castShadow = true;
    g.add(body);

    var head = new THREE.Mesh(new THREE.SphereGeometry(0.125, 9, 8), furMat);
    head.position.set(0, 0.29, 0.18);
    head.castShadow = true;
    g.add(head);

    var tail = new THREE.Mesh(new THREE.SphereGeometry(0.075, 7, 7), whiteMat);
    tail.position.set(0, 0.16, -0.22);
    g.add(tail);

    var earL = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.22, 0.03), furMat);
    earL.position.set(-0.055, 0.44, 0.14);
    earL.rotation.x = -0.18;
    var earR = earL.clone();
    earR.position.x = 0.055;
    g.add(earL);
    g.add(earR);

    var eL = new THREE.Mesh(new THREE.SphereGeometry(0.02, 5, 5), eyeMat);
    eL.position.set(-0.08, 0.31, 0.26);
    var eR = eL.clone();
    eR.position.x = 0.08;
    g.add(eL);
    g.add(eR);

    g.position.set(cx, 0, cz);
    root.add(g);
    return {
      group: g,
      body: body,
      head: head,
      earL: earL,
      earR: earR,
      cx: cx,
      cz: cz,
      rx: rx,
      rz: rz,
      phase: phase,
      yaw: 0
    };
  }

  function buildSwallow(root, phase, yOff) {
    var g = new THREE.Group();
    var backMat = new THREE.MeshStandardMaterial({ color: 0x263854, roughness: 0.65 });
    var bellyMat = new THREE.MeshStandardMaterial({ color: 0xf2eee6, roughness: 0.72 });

    var body = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.36), backMat);
    g.add(body);
    var belly = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.05, 0.28), bellyMat);
    belly.position.y = -0.04;
    g.add(belly);

    var tailL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.02, 0.18), backMat);
    tailL.position.set(-0.045, 0.01, -0.24);
    tailL.rotation.y = -0.25;
    var tailR = tailL.clone();
    tailR.position.x = 0.045;
    tailR.rotation.y = 0.25;
    g.add(tailL);
    g.add(tailR);

    var wingL = new THREE.Group();
    wingL.position.set(-0.06, 0.02, 0.02);
    var wlm = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.02, 0.14), backMat);
    wlm.position.x = -0.19;
    wingL.add(wlm);
    g.add(wingL);

    var wingR = new THREE.Group();
    wingR.position.set(0.06, 0.02, 0.02);
    var wrm = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.02, 0.14), backMat);
    wrm.position.x = 0.19;
    wingR.add(wrm);
    g.add(wingR);

    root.add(g);
    return { group: g, wingL: wingL, wingR: wingR, phase: phase, yOff: yOff };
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
            if (self.getObjectByName && self.getObjectByName('VH_PastureFauna_v34')) return;
            var root = new THREE.Group();
            root.name = 'VH_PastureFauna_v34';

            var foal = buildFoal(root);
            var rabbits = [
              buildRabbit(root, 13.4, 12.2, 2.2, 1.3, 0xc7b299, 0.0),
              buildRabbit(root, -7.2, 15.0, 1.9, 1.1, 0x9e8c78, 2.4)
            ];
            var swallows = [
              buildSwallow(root, 0.0, 7.6),
              buildSwallow(root, 2.1, 8.6),
              buildSwallow(root, 4.2, 6.9)
            ];

            origAdd.call(self, root);

            var start = performance.now();
            function tick(now) {
              requestAnimationFrame(tick);
              var t = (now - start) * 0.001;

              // Foal oval patrol with grazing pauses
              var cycle = t % 28;
              var grazing = cycle > 20 && cycle < 26;
              var walkT = grazing ? 20 : (cycle >= 26 ? cycle - 6 : cycle);
              var ang = walkT * 0.24;
              var fx = -1.5 + Math.cos(ang) * 3.1;
              var fz = 15.8 + Math.sin(ang) * 1.4;
              var tx = -Math.sin(ang) * 3.1;
              var tz = Math.cos(ang) * 1.4;
              var targetYaw = Math.atan2(tx, tz);
              foal.yaw += shortestAngleDiff(foal.yaw, targetYaw) * 0.06;
              foal.group.position.set(fx, 0, fz);
              foal.group.rotation.y = foal.yaw;

              if (grazing) {
                foal.neckPivot.rotation.x += (0.92 - foal.neckPivot.rotation.x) * 0.04;
                for (var gl = 0; gl < 4; gl++) {
                  foal.legs[gl].rotation.x *= 0.85;
                }
                foal.torso.position.y = 0.86 + Math.sin(t * 1.5) * 0.012;
              } else {
                foal.neckPivot.rotation.x += (Math.sin(t * 2.2) * 0.06 - foal.neckPivot.rotation.x) * 0.06;
                var swing = Math.sin(t * 4.8) * 0.36;
                foal.legs[0].rotation.x = swing;
                foal.legs[3].rotation.x = swing;
                foal.legs[1].rotation.x = -swing;
                foal.legs[2].rotation.x = -swing;
                foal.torso.position.y = 0.86 + Math.abs(Math.sin(t * 4.8)) * 0.03;
              }
              foal.tailPivot.rotation.z = Math.sin(t * 2.4) * 0.16;
              var blink = (t % 4.3) > 4.18 ? 0.18 : 1.0;
              foal.eyeL.scale.y = blink;
              foal.eyeR.scale.y = blink;
              foal.earL.rotation.z = 0.12 + Math.sin(t * 3.1) * 0.06;
              foal.earR.rotation.z = -0.12 - Math.sin(t * 2.7) * 0.06;

              // Rabbits hopping & pausing
              for (var r = 0; r < rabbits.length; r++) {
                var rb = rabbits[r];
                var rc = (t + rb.phase * 2.5) % 9.0;
                var pausing = rc > 6.2;
                var hopPhase = pausing ? 0 : (rc * 3.8);
                var ra = (pausing ? 6.2 : rc) * 0.35 + rb.phase;
                var rpx = rb.cx + Math.cos(ra) * rb.rx;
                var rpz = rb.cz + Math.sin(ra) * rb.rz;
                var ryaw = Math.atan2(-Math.sin(ra) * rb.rx, Math.cos(ra) * rb.rz);
                rb.yaw += shortestAngleDiff(rb.yaw, ryaw) * 0.08;
                var hopY = pausing ? 0 : Math.abs(Math.sin(hopPhase)) * 0.28;
                rb.group.position.set(rpx, hopY, rpz);
                rb.group.rotation.y = rb.yaw;
                rb.body.rotation.x = pausing ? 0 : Math.cos(hopPhase) * 0.22;
                rb.head.rotation.y = pausing ? Math.sin(t * 3.6 + rb.phase) * 0.35 : 0;
                rb.earL.rotation.x = -0.18 + Math.sin(t * 4.2 + rb.phase) * 0.08;
                rb.earR.rotation.x = -0.18 + Math.cos(t * 3.9 + rb.phase) * 0.08;
              }

              // Barn swallows figure-8 soaring
              for (var s = 0; s < swallows.length; s++) {
                var sw = swallows[s];
                var st = t * 0.48 + sw.phase;
                var sx = 10 + Math.sin(st) * 18;
                var sz = -1 + Math.sin(st * 2) * 8;
                var sy = sw.yOff + Math.sin(st * 1.6) * 0.7;
                var dx = Math.cos(st) * 18;
                var dz = Math.cos(st * 2) * 16;
                sw.group.position.set(sx, sy, sz);
                sw.group.rotation.y = Math.atan2(dx, dz);
                sw.group.rotation.z = -Math.sin(st * 2) * 0.28;
                var flap = Math.sin(t * 11.5 + sw.phase) * 0.55;
                sw.wingL.rotation.z = flap;
                sw.wingR.rotation.z = -flap;
              }
            }
            requestAnimationFrame(tick);
          } catch (err) {
            if (window.console && console.warn) console.warn('VH v34 init skipped:', err);
          }
        }, 420);
      }
      return res;
    };
  }

  install();
})();
