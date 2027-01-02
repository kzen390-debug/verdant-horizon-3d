(function () {
  'use strict';
  if (typeof THREE === 'undefined' || !THREE.Scene) return;

  function makeWeaveBump() {
    var c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 64, 64);
    for (var y = 0; y < 64; y += 4) {
      for (var x = 0; x < 64; x += 4) {
        var on = ((x + y) / 4) % 2 === 0;
        ctx.fillStyle = on ? '#b4b4b4' : '#585858';
        ctx.fillRect(x, y, 3, 3);
      }
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
  }

  function makeSmokeTexture() {
    var c = document.createElement('canvas');
    c.width = 48;
    c.height = 48;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(24, 24, 2, 24, 24, 22);
    g.addColorStop(0.0, 'rgba(240, 244, 246, 0.78)');
    g.addColorStop(0.55, 'rgba(218, 226, 232, 0.34)');
    g.addColorStop(1.0, 'rgba(205, 214, 222, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 48, 48);
    return new THREE.CanvasTexture(c);
  }

  function shortestAngleDiff(a, b) {
    var d = (b - a) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  function buildAlder(root) {
    var weave = makeWeaveBump();
    var skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c7a4, roughness: 0.65 });
    var tunicMat = new THREE.MeshStandardMaterial({ color: 0xf2ead7, bumpMap: weave, bumpScale: 0.03, roughness: 0.85 });
    var scarfMat = new THREE.MeshStandardMaterial({ color: 0xd49635, bumpMap: weave, bumpScale: 0.04, roughness: 0.9 });
    var pantsMat = new THREE.MeshStandardMaterial({ color: 0x565c4b, bumpMap: weave, bumpScale: 0.025, roughness: 0.88 });
    var bootMat = new THREE.MeshStandardMaterial({ color: 0x3f2d1e, roughness: 0.78 });
    var strawMat = new THREE.MeshStandardMaterial({ color: 0xdcb970, bumpMap: weave, bumpScale: 0.035, roughness: 0.86 });
    var bandMat = new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.82 });
    var veilMat = new THREE.MeshStandardMaterial({ color: 0xf7f3e8, transparent: true, opacity: 0.32, roughness: 0.9, side: THREE.DoubleSide, depthWrite: false });
    var brassMat = new THREE.MeshStandardMaterial({ color: 0xc89d3e, metalness: 0.75, roughness: 0.32 });
    var eyeMat = new THREE.MeshStandardMaterial({ color: 0x1d1a18, roughness: 0.12, metalness: 0.2 });
    var blushMat = new THREE.MeshBasicMaterial({ color: 0xe88f86, transparent: true, opacity: 0.42 });

    var alder = new THREE.Group();
    alder.position.set(-17.5, 0, -10.8);

    // Torso pivot for idle breathing
    var torso = new THREE.Group();
    torso.position.y = 0.78;
    alder.add(torso);

    var body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.58, 0.28), tunicMat);
    body.position.y = 0.29;
    body.castShadow = true;
    torso.add(body);

    var belt = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.08, 0.3), bootMat);
    belt.position.y = 0.08;
    torso.add(belt);

    var pouch = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.1), bootMat);
    pouch.position.set(-0.22, 0.08, 0.08);
    torso.add(pouch);

    var scarf = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.11, 0.32), scarfMat);
    scarf.position.y = 0.58;
    torso.add(scarf);
    var scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.28, 0.06), scarfMat);
    scarfTail.position.set(0.12, 0.44, 0.16);
    scarfTail.rotation.z = -0.15;
    torso.add(scarfTail);

    // Head with rounded silhouette, blinking eyes, cheek blush, straw hat & netting veil
    var head = new THREE.Group();
    head.position.y = 0.64;
    torso.add(head);

    var skull = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 14), skinMat);
    skull.scale.set(1.02, 1.0, 0.96);
    skull.position.y = 0.2;
    skull.castShadow = true;
    head.add(skull);

    var eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), eyeMat);
    eyeL.position.set(-0.075, 0.21, 0.195);
    head.add(eyeL);
    var eyeR = eyeL.clone();
    eyeR.position.x = 0.075;
    head.add(eyeR);

    var blushL = new THREE.Mesh(new THREE.CircleGeometry(0.032, 10), blushMat);
    blushL.position.set(-0.115, 0.165, 0.192);
    head.add(blushL);
    var blushR = blushL.clone();
    blushR.position.x = 0.115;
    head.add(blushR);

    // Wide-brimmed woven straw hat
    var brim = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.42, 0.04, 18), strawMat);
    brim.position.y = 0.36;
    brim.castShadow = true;
    head.add(brim);
    var crown = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.18, 16), strawMat);
    crown.position.y = 0.46;
    crown.castShadow = true;
    head.add(crown);
    var hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.238, 0.242, 0.05, 16), bandMat);
    hatBand.position.y = 0.4;
    head.add(hatBand);

    // Semi-transparent mesh veil hanging from brim
    var veil = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.36, 16, 1, true), veilMat);
    veil.position.y = 0.17;
    head.add(veil);

    // Two-segment arms (shoulder -> elbow)
    function makeArm(side) {
      var shoulder = new THREE.Group();
      shoulder.position.set(side * 0.29, 0.52, 0);
      var upper = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.26, 0.14), tunicMat);
      upper.position.y = -0.13;
      upper.castShadow = true;
      shoulder.add(upper);

      var elbow = new THREE.Group();
      elbow.position.y = -0.25;
      var lower = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 0.12), bootMat);
      lower.position.y = -0.12;
      lower.castShadow = true;
      elbow.add(lower);

      shoulder.add(elbow);
      torso.add(shoulder);
      return { shoulder: shoulder, elbow: elbow };
    }
    var armL = makeArm(-1);
    var armR = makeArm(1);

    // Brass bee-smoker held in right hand
    var smoker = new THREE.Group();
    smoker.position.set(0, -0.24, 0.12);
    var can = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.072, 0.2, 10), brassMat);
    smoker.add(can);
    var spout = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.13, 10), brassMat);
    spout.position.set(0, 0.15, 0.02);
    spout.rotation.x = 0.22;
    smoker.add(spout);
    var bellows = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.13, 0.05), bootMat);
    bellows.position.set(0, -0.02, -0.08);
    smoker.add(bellows);
    armR.elbow.add(smoker);

    // Two-segment legs (hip -> knee)
    function makeLeg(side) {
      var hip = new THREE.Group();
      hip.position.set(side * 0.12, 0.78, 0);
      var thigh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.38, 0.16), pantsMat);
      thigh.position.y = -0.19;
      thigh.castShadow = true;
      hip.add(thigh);

      var knee = new THREE.Group();
      knee.position.y = -0.37;
      var shin = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.32, 0.15), pantsMat);
      shin.position.y = -0.16;
      shin.castShadow = true;
      knee.add(shin);
      var boot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.22), bootMat);
      boot.position.set(0, -0.35, 0.03);
      boot.castShadow = true;
      knee.add(boot);

      hip.add(knee);
      alder.add(hip);
      return { hip: hip, knee: knee };
    }
    var legL = makeLeg(-1);
    var legR = makeLeg(1);

    root.add(alder);

    // Smoker smoke puff particles
    var puffCount = 14;
    var puffPos = new Float32Array(puffCount * 3);
    var puffMeta = [];
    for (var i = 0; i < puffCount; i++) {
      puffMeta.push({ phase: i / puffCount, drift: (i % 3 - 1) * 0.12 });
    }
    var puffGeo = new THREE.BufferGeometry();
    puffGeo.setAttribute('position', new THREE.BufferAttribute(puffPos, 3));
    var puffMat = new THREE.PointsMaterial({
      map: makeSmokeTexture(),
      size: 0.42,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
      color: 0xeff3f5
    });
    var puffs = new THREE.Points(puffGeo, puffMat);
    root.add(puffs);

    return {
      group: alder, torso: torso, head: head, eyeL: eyeL, eyeR: eyeR,
      armL: armL, armR: armR, legL: legL, legR: legR, spout: spout,
      puffs: { geo: puffGeo, mat: puffMat, meta: puffMeta, count: puffCount }
    };
  }

  function buildHoneybees(root) {
    var hives = [
      { x: -19.8, y: 0.85, z: -12.0 },
      { x: -17.5, y: 0.85, z: -11.3 },
      { x: -15.2, y: 0.85, z: -12.0 }
    ];
    var bodyMat = new THREE.MeshStandardMaterial({ color: 0xf4c430, roughness: 0.5 });
    var stripeMat = new THREE.MeshBasicMaterial({ color: 0x24190e });
    var wingMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, side: THREE.DoubleSide });

    var bees = [];
    for (var i = 0; i < 14; i++) {
      var bee = new THREE.Group();
      var body = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 5), bodyMat);
      body.scale.set(1.0, 0.9, 1.35);
      bee.add(body);
      var stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.02, 6), stripeMat);
      stripe.rotation.x = Math.PI / 2;
      bee.add(stripe);

      var wGeo = new THREE.PlaneGeometry(0.06, 0.028);
      var wL = new THREE.Mesh(wGeo, wingMat);
      wL.position.set(-0.04, 0.025, 0);
      bee.add(wL);
      var wR = wL.clone();
      wR.position.x = 0.04;
      bee.add(wR);

      root.add(bee);
      bees.push({
        group: bee, wL: wL, wR: wR,
        home: hives[i % hives.length],
        rad: 0.35 + (i % 5) * 0.24,
        spd: 1.45 + (i % 4) * 0.38,
        ph: i * 1.13
      });
    }
    return bees;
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
            if (scene.getObjectByName('VH_ApiaryKeeper_v46')) return;
            var root = new THREE.Group();
            root.name = 'VH_ApiaryKeeper_v46';
            var alder = buildAlder(root);
            var bees = buildHoneybees(root);
            origAdd.call(scene, root);

            var waypoints = [-19.8, -17.5, -15.2];
            var curIdx = 1;
            var pauseTimer = 1.6;
            var x = -17.5;
            var yaw = Math.PI;
            var walkPhase = 0;
            var last = performance.now();
            var t0 = last;
            var tmpV = new THREE.Vector3();

            function tick(now) {
              requestAnimationFrame(tick);
              var dt = Math.min(0.05, (now - last) * 0.001);
              last = now;
              var t = (now - t0) * 0.001;

              var targetX = waypoints[curIdx];
              var dx = targetX - x;
              var walking = false;
              if (Math.abs(dx) > 0.08) {
                walking = true;
                var speed = 1.25;
                x += Math.sign(dx) * Math.min(Math.abs(dx), speed * dt);
                var goalYaw = dx > 0 ? Math.PI / 2 : -Math.PI / 2;
                yaw += shortestAngleDiff(yaw, goalYaw) * Math.min(1, dt * 6.5);
                walkPhase += dt * 7.2;
              } else {
                pauseTimer -= dt;
                yaw += shortestAngleDiff(yaw, Math.PI) * Math.min(1, dt * 4.5);
                if (pauseTimer <= 0) {
                  curIdx = (curIdx + 1) % waypoints.length;
                  pauseTimer = 3.2;
                }
              }

              alder.group.position.x = x;
              alder.group.rotation.y = yaw;
              alder.torso.position.y = 0.78 + Math.sin(t * 2.1) * 0.014;

              // Natural blinking loop
              var blinkCycle = t % 4.6;
              var blinkScale = (blinkCycle > 4.42) ? 0.12 : 1.0;
              alder.eyeL.scale.y = blinkScale;
              alder.eyeR.scale.y = blinkScale;

              if (walking) {
                var s = Math.sin(walkPhase);
                alder.legL.hip.rotation.x = s * 0.42;
                alder.legL.knee.rotation.x = Math.max(0, -s * 0.48);
                alder.legR.hip.rotation.x = -s * 0.42;
                alder.legR.knee.rotation.x = Math.max(0, s * 0.48);
                alder.armL.shoulder.rotation.x = -s * 0.34;
                alder.armL.elbow.rotation.x = -0.22;
                alder.armR.shoulder.rotation.x = -0.35 + s * 0.14;
                alder.armR.elbow.rotation.x = -0.45;
              } else {
                // Tending hive with gentle brass smoker puffs
                alder.legL.hip.rotation.x *= 0.85;
                alder.legR.hip.rotation.x *= 0.85;
                alder.legL.knee.rotation.x *= 0.85;
                alder.legR.knee.rotation.x *= 0.85;
                alder.armL.shoulder.rotation.x *= 0.88;
                alder.armR.shoulder.rotation.x = -0.78 + Math.sin(t * 2.8) * 0.12;
                alder.armR.elbow.rotation.x = -0.42 + Math.sin(t * 2.8) * 0.08;
              }

              // Update smoke wisps from bee smoker
              alder.spout.getWorldPosition(tmpV);
              var arr = alder.puffs.geo.attributes.position.array;
              var pm = alder.puffs.meta;
              for (var p = 0; p < alder.puffs.count; p++) {
                var life = (t * 0.65 + pm[p].phase) % 1.0;
                arr[p * 3] = tmpV.x + pm[p].drift * life + Math.sin(t * 1.4 + p) * 0.08 * life;
                arr[p * 3 + 1] = tmpV.y + 0.08 + life * 1.05;
                arr[p * 3 + 2] = tmpV.z + Math.cos(t * 1.1 + p) * 0.08 * life;
              }
              alder.puffs.geo.attributes.position.needsUpdate = true;

              // Animate orbiting honeybees with fluttering wings
              for (var b = 0; b < bees.length; b++) {
                var bo = bees[b];
                var ang = t * bo.spd + bo.ph;
                bo.group.position.set(
                  bo.home.x + Math.cos(ang) * bo.rad,
                  bo.home.y + Math.sin(t * 2.9 + bo.ph) * 0.18,
                  bo.home.z + Math.sin(ang * 1.15) * bo.rad * 0.72
                );
                bo.group.rotation.y = -ang;
                var flap = Math.sin(t * 46.0 + bo.ph) * 0.65;
                bo.wL.rotation.z = flap;
                bo.wR.rotation.z = -flap;
              }
            }
            requestAnimationFrame(tick);
          } catch (err) {
            if (window.console && console.warn) console.warn('VH v46 init skipped:', err);
          }
        }, 600);
      }
      return res;
    };
  }

  install();
})();
