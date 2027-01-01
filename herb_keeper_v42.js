(function () {
  'use strict';
  if (typeof THREE === 'undefined' || !THREE.Scene) return;

  function shortestAngleDiff(a, b) {
    var d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
    return d < -Math.PI ? d + Math.PI * 2 : d;
  }

  function makeFabricTex(baseHex, accentHex) {
    var c = document.createElement('canvas');
    c.width = 96;
    c.height = 96;
    var ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 96, 96);
    ctx.fillStyle = accentHex;
    for (var i = 0; i < 96; i += 4) {
      ctx.globalAlpha = 0.08;
      ctx.fillRect(0, i, 96, 2);
      ctx.fillRect(i, 0, 2, 96);
    }
    ctx.globalAlpha = 1;
    var t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 2);
    return t;
  }

  function makeBumpTex() {
    var c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 64, 64);
    for (var y = 0; y < 64; y += 4) {
      for (var x = 0; x < 64; x += 4) {
        ctx.fillStyle = ((x + y) % 8 === 0) ? '#a8a8a8' : '#585858';
        ctx.fillRect(x, y, 3, 3);
      }
    }
    var t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 3);
    return t;
  }

  function makeLimb(uGeo, lGeo, uMat, lMat, uY, pY, lY) {
    var root = new THREE.Group();
    var upper = new THREE.Mesh(uGeo, uMat);
    upper.position.y = uY;
    upper.castShadow = true;
    root.add(upper);

    var mid = new THREE.Group();
    mid.position.y = pY;
    var lower = new THREE.Mesh(lGeo, lMat);
    lower.position.y = lY;
    lower.castShadow = true;
    mid.add(lower);
    root.add(mid);
    return { root: root, mid: mid };
  }

  function buildMaren(root, bumpTex) {
    var g = new THREE.Group();
    g.name = 'VH_MarenHerbalist_v42';

    var skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c7a5, roughness: 0.62 });
    var hairMat = new THREE.MeshStandardMaterial({ color: 0x6b3e2e, roughness: 0.74 });
    var shirtMat = new THREE.MeshStandardMaterial({ map: makeFabricTex('#f0eadb', '#c6bcab'), bumpMap: bumpTex, bumpScale: 0.012, roughness: 0.86 });
    var vestMat = new THREE.MeshStandardMaterial({ map: makeFabricTex('#724a63', '#b38fa5'), bumpMap: bumpTex, bumpScale: 0.014, roughness: 0.84 });
    var apronMat = new THREE.MeshStandardMaterial({ map: makeFabricTex('#567452', '#a8c3a3'), bumpMap: bumpTex, bumpScale: 0.014, roughness: 0.88 });
    var pantMat = new THREE.MeshStandardMaterial({ color: 0x3f434a, roughness: 0.88 });
    var bootMat = new THREE.MeshStandardMaterial({ color: 0x4f3524, roughness: 0.78 });
    var hatMat = new THREE.MeshStandardMaterial({ color: 0x6f8b67, bumpMap: bumpTex, bumpScale: 0.015, roughness: 0.88 });
    var twineMat = new THREE.MeshStandardMaterial({ color: 0xd9b35b, roughness: 0.68 });
    var brassMat = new THREE.MeshStandardMaterial({ color: 0xcfa54c, metalness: 0.65, roughness: 0.34 });

    var legL = makeLimb(new THREE.BoxGeometry(0.15, 0.32, 0.15), new THREE.BoxGeometry(0.14, 0.3, 0.17), pantMat, bootMat, -0.16, -0.32, -0.15);
    legL.root.position.set(-0.1, 0.62, 0);
    var legR = makeLimb(new THREE.BoxGeometry(0.15, 0.32, 0.15), new THREE.BoxGeometry(0.14, 0.3, 0.17), pantMat, bootMat, -0.16, -0.32, -0.15);
    legR.root.position.set(0.1, 0.62, 0);
    g.add(legL.root, legR.root);

    var chestPivot = new THREE.Group();
    chestPivot.position.y = 0.62;

    var torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.26), vestMat);
    torso.position.y = 0.25;
    torso.castShadow = true;
    chestPivot.add(torso);

    var apron = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.44, 0.04), apronMat);
    apron.position.set(0, 0.17, 0.145);
    apron.castShadow = true;
    chestPivot.add(apron);

    var headPivot = new THREE.Group();
    headPivot.position.set(0, 0.7, 0);
    var head = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.34), skinMat);
    head.castShadow = true;
    headPivot.add(head);

    var hairCap = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.18, 0.36), hairMat);
    hairCap.position.set(0, 0.11, -0.02);
    var hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, 0.1), hairMat);
    hairBack.position.set(0, -0.04, -0.18);
    headPivot.add(hairCap, hairBack);

    var brim = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.44, 0.032, 12), hatMat);
    brim.position.y = 0.19;
    brim.castShadow = true;
    var crown = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.13, 12), hatMat);
    crown.position.y = 0.26;
    var ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.218, 0.224, 0.036, 12), twineMat);
    ribbon.position.y = 0.22;
    headPivot.add(brim, crown, ribbon);

    var eyeMat = new THREE.MeshStandardMaterial({ color: 0x1a1c22, roughness: 0.2 });
    var eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.068, 0.018), eyeMat);
    eyeL.position.set(-0.085, 0.015, 0.172);
    var eyeR = eyeL.clone();
    eyeR.position.x = 0.085;
    var blushMat = new THREE.MeshBasicMaterial({ color: 0xec9c9c, transparent: true, opacity: 0.38 });
    var blushL = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.032), blushMat);
    blushL.position.set(-0.12, -0.045, 0.175);
    var blushR = blushL.clone();
    blushR.position.x = 0.12;
    headPivot.add(eyeL, eyeR, blushL, blushR);
    chestPivot.add(headPivot);

    var armL = makeLimb(new THREE.BoxGeometry(0.12, 0.24, 0.12), new THREE.BoxGeometry(0.11, 0.22, 0.11), shirtMat, skinMat, -0.1, -0.22, -0.1);
    armL.root.position.set(-0.27, 0.44, 0);
    var armR = makeLimb(new THREE.BoxGeometry(0.12, 0.24, 0.12), new THREE.BoxGeometry(0.11, 0.22, 0.11), shirtMat, skinMat, -0.1, -0.22, -0.1);
    armR.root.position.set(0.27, 0.44, 0);

    // Brass watering can in right hand
    var canGroup = new THREE.Group();
    canGroup.position.set(0, -0.24, 0.1);
    var canBody = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.19, 10), brassMat);
    canBody.castShadow = true;
    var spout = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.035, 0.22, 8), brassMat);
    spout.rotation.x = Math.PI * 0.34;
    spout.position.set(0, 0.03, 0.16);
    var handle = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 6, 10), brassMat);
    handle.position.set(0, 0.04, -0.11);
    canGroup.add(canBody, spout, handle);
    armR.mid.add(canGroup);

    // Sparkling water droplets
    var dropCount = 10;
    var dPos = new Float32Array(dropCount * 3);
    var dGeo = new THREE.BufferGeometry();
    dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
    var dMat = new THREE.PointsMaterial({ color: 0x8fd8ff, size: 0.09, transparent: true, opacity: 0.0, depthWrite: false });
    var drops = new THREE.Points(dGeo, dMat);
    canGroup.add(drops);

    chestPivot.add(armL.root, armR.root);
    g.add(chestPivot);

    g.position.set(15.9, 0, 14.95);
    root.add(g);

    return {
      group: g,
      chestPivot: chestPivot,
      headPivot: headPivot,
      legL: legL,
      legR: legR,
      armL: armL,
      armR: armR,
      eyeL: eyeL,
      eyeR: eyeR,
      canGroup: canGroup,
      drops: drops,
      dGeo: dGeo,
      dMat: dMat,
      dropCount: dropCount,
      yaw: 0
    };
  }

  function buildHedgehog(root) {
    var g = new THREE.Group();
    g.name = 'VH_MeadowHedgehog_v42';
    var quillMat = new THREE.MeshStandardMaterial({ color: 0x5c4435, roughness: 0.96 });
    var bellyMat = new THREE.MeshStandardMaterial({ color: 0xe6d4bc, roughness: 0.86 });
    var noseMat = new THREE.MeshStandardMaterial({ color: 0x221a17, roughness: 0.4 });

    var shell = new THREE.Mesh(new THREE.SphereGeometry(0.18, 9, 7), quillMat);
    shell.scale.set(0.95, 0.78, 1.25);
    shell.position.y = 0.14;
    shell.castShadow = true;
    g.add(shell);

    var snout = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 7), bellyMat);
    snout.rotation.x = Math.PI * 0.5;
    snout.position.set(0, 0.1, 0.24);
    var nose = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 5), noseMat);
    nose.position.set(0, 0.1, 0.32);
    var eL = new THREE.Mesh(new THREE.SphereGeometry(0.018, 5, 5), noseMat);
    eL.position.set(-0.06, 0.14, 0.19);
    var eR = eL.clone();
    eR.position.x = 0.06;
    g.add(snout, nose, eL, eR);

    g.position.set(14.5, 0, 17.8);
    root.add(g);
    return { group: g, yaw: 0 };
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
            if (self.getObjectByName && self.getObjectByName('VH_HerbKeeper_v42')) return;
            var root = new THREE.Group();
            root.name = 'VH_HerbKeeper_v42';

            var bumpTex = makeBumpTex();
            var maren = buildMaren(root, bumpTex);
            var hedgehog = buildHedgehog(root);

            origAdd.call(self, root);

            var start = performance.now();
            function tick(now) {
              requestAnimationFrame(tick);
              var t = (now - start) * 0.001;

              // Maren cycle: 0..5 water west bed, 5..9 walk east, 9..14 water east bed, 14..18 walk west
              var cyc = t % 18.0;
              var mx = 15.9;
              var walking = false;
              var targetYaw = 0; // face +Z toward the herb bed (z=16.2)

              if (cyc < 5.0) {
                mx = 15.9;
                targetYaw = 0.0;
              } else if (cyc < 9.0) {
                var p1 = (cyc - 5.0) / 4.0;
                mx = 15.9 + p1 * 5.2;
                walking = true;
                targetYaw = Math.PI * 0.5;
              } else if (cyc < 14.0) {
                mx = 21.1;
                targetYaw = 0.0;
              } else {
                var p2 = (cyc - 14.0) / 4.0;
                mx = 21.1 - p2 * 5.2;
                walking = true;
                targetYaw = -Math.PI * 0.5;
              }

              maren.yaw += shortestAngleDiff(maren.yaw, targetYaw) * 0.09;
              maren.group.position.set(mx, 0, 14.95);
              maren.group.rotation.y = maren.yaw;

              var blink = (t % 4.4) > 4.28 ? 0.14 : 1.0;
              maren.eyeL.scale.y = blink;
              maren.eyeR.scale.y = blink;

              if (walking) {
                var wp = t * 5.4;
                var sw = Math.sin(wp) * 0.4;
                maren.legL.root.rotation.x = sw;
                maren.legR.root.rotation.x = -sw;
                maren.legL.mid.rotation.x = Math.max(0, -Math.cos(wp)) * 0.34;
                maren.legR.mid.rotation.x = Math.max(0, Math.cos(wp)) * 0.34;
                maren.armL.root.rotation.x = -sw * 0.65;
                maren.armL.mid.rotation.x = -0.18;
                maren.armR.root.rotation.x = -0.25 + sw * 0.25;
                maren.armR.mid.rotation.x = -0.35;
                maren.chestPivot.position.y = 0.62 + Math.abs(Math.sin(wp)) * 0.028;
                maren.chestPivot.rotation.x *= 0.85;
                maren.canGroup.rotation.x *= 0.85;
                maren.dMat.opacity = 0.0;
              } else {
                maren.legL.root.rotation.x *= 0.85;
                maren.legR.root.rotation.x *= 0.85;
                maren.legL.mid.rotation.x *= 0.85;
                maren.legR.mid.rotation.x *= 0.85;
                maren.chestPivot.position.y = 0.62 + Math.sin(t * 2.0) * 0.012;
                maren.chestPivot.rotation.x += (0.14 - maren.chestPivot.rotation.x) * 0.08;
                var pour = 0.42 + Math.sin(t * 3.0) * 0.1;
                maren.armR.root.rotation.x = -0.68;
                maren.armR.mid.rotation.x = -0.38;
                maren.armL.root.rotation.x = -0.15;
                maren.canGroup.rotation.x += (pour - maren.canGroup.rotation.x) * 0.1;
                maren.headPivot.rotation.x = 0.12 + Math.sin(t * 1.4) * 0.04;
                maren.dMat.opacity = 0.78;
                var arr = maren.dGeo.attributes.position.array;
                for (var d = 0; d < maren.dropCount; d++) {
                  var dp = (t * 2.1 + d / maren.dropCount) % 1.0;
                  arr[d * 3] = Math.sin(d * 2.7 + t * 3) * 0.05;
                  arr[d * 3 + 1] = 0.06 - dp * 0.62;
                  arr[d * 3 + 2] = 0.25 + dp * 0.34;
                }
                maren.dGeo.attributes.position.needsUpdate = true;
              }

              // Hedgehog gentle patrol
              var hAng = t * 0.45;
              var hx = 15.6 + Math.cos(hAng) * 1.35;
              var hz = 18.2 + Math.sin(hAng) * 0.55;
              var hdx = -Math.sin(hAng) * 1.35;
              var hdz = Math.cos(hAng) * 0.55;
              hedgehog.yaw += shortestAngleDiff(hedgehog.yaw, Math.atan2(hdx, hdz)) * 0.1;
              hedgehog.group.position.set(hx, Math.abs(Math.sin(t * 9.0)) * 0.012, hz);
              hedgehog.group.rotation.y = hedgehog.yaw;
            }
            requestAnimationFrame(tick);
          } catch (err) {
            if (window.console && console.warn) console.warn('VH v42 init skipped:', err);
          }
        }, 500);
      }
      return res;
    };
  }

  install();
})();
