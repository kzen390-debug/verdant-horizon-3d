(function () {
  'use strict';
  if (typeof THREE === 'undefined' || !THREE.Scene) return;

  function parseHour() {
    try {
      var e = document.getElementById('day-time');
      if (!e) return 10;
      var m = e.textContent.match(/(\d{1,2}):(\d{2})/);
      return m ? parseInt(m[1], 10) + parseInt(m[2], 10) / 60 : 10;
    } catch (_) {
      return 10;
    }
  }

  function isRaining() {
    try {
      var e = document.getElementById('weather-pill');
      return !!(e && /rain|storm|shower/i.test(e.textContent));
    } catch (_) {
      return false;
    }
  }

  function makeAuroraTexture() {
    var c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    var ctx = c.getContext('2d');
    var g = ctx.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0.0, 'rgba(60,255,190,0)');
    g.addColorStop(0.45, 'rgba(72,240,185,0.28)');
    g.addColorStop(0.75, 'rgba(115,175,255,0.24)');
    g.addColorStop(1.0, 'rgba(165,125,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 128);
    return new THREE.CanvasTexture(c);
  }

  function buildTower(root) {
    var tw = new THREE.Group();
    tw.name = 'VH_OverlookTower_v30';
    tw.position.set(-16.5, 0, -14.2);

    var stoneMat = new THREE.MeshStandardMaterial({ color: 0x7b7872, roughness: 0.92 });
    var plasterMat = new THREE.MeshStandardMaterial({ color: 0xefe7d8, roughness: 0.85 });
    var cedarMat = new THREE.MeshStandardMaterial({ color: 0x7c5335, roughness: 0.88 });
    var copperMat = new THREE.MeshStandardMaterial({ color: 0x4b7d72, roughness: 0.52, metalness: 0.45 });
    var ironMat = new THREE.MeshStandardMaterial({ color: 0x2d3238, roughness: 0.5, metalness: 0.7 });
    var brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a94f, roughness: 0.35, metalness: 0.78 });

    var plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.35, 1.35, 8), stoneMat);
    plinth.position.y = 0.675;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    tw.add(plinth);

    var shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.72, 6.2, 8), plasterMat);
    shaft.position.y = 4.45;
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    tw.add(shaft);

    var bands = [2.9, 5.2, 7.2];
    for (var i = 0; i < bands.length; i++) {
      var r = 1.58 - i * 0.2;
      var band = new THREE.Mesh(new THREE.TorusGeometry(r, 0.08, 6, 16), cedarMat);
      band.rotation.x = Math.PI / 2;
      band.position.y = bands[i];
      tw.add(band);
    }

    var deck = new THREE.Mesh(new THREE.CylinderGeometry(1.72, 1.48, 0.28, 8), stoneMat);
    deck.position.y = 7.62;
    deck.castShadow = true;
    tw.add(deck);

    var rail = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.04, 6, 16), ironMat);
    rail.rotation.x = Math.PI / 2;
    rail.position.y = 8.28;
    tw.add(rail);

    for (var p = 0; p < 8; p++) {
      var a = (p / 8) * Math.PI * 2;
      var post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.62, 6), ironMat);
      post.position.set(Math.cos(a) * 1.62, 8.0, Math.sin(a) * 1.62);
      tw.add(post);
    }

    var glass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.92, 0.92, 1.42, 8),
      new THREE.MeshStandardMaterial({
        color: 0xdff2ff,
        transparent: true,
        opacity: 0.36,
        roughness: 0.15,
        metalness: 0.1
      })
    );
    glass.position.y = 8.46;
    tw.add(glass);

    var coreMat = new THREE.MeshStandardMaterial({
      color: 0xffe4a1,
      emissive: 0xffb347,
      emissiveIntensity: 0.25,
      roughness: 0.2
    });
    var core = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), coreMat);
    core.position.y = 8.46;
    tw.add(core);

    var dome = new THREE.Mesh(new THREE.ConeGeometry(1.28, 1.45, 8), copperMat);
    dome.position.y = 9.85;
    dome.castShadow = true;
    tw.add(dome);
    var spire = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.055, 0.95, 6), brassMat);
    spire.position.y = 10.95;
    tw.add(spire);

    var beamPivot = new THREE.Group();
    beamPivot.position.y = 8.46;
    var beamMat = new THREE.MeshBasicMaterial({
      color: 0xffe399,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });
    var beamGeo = new THREE.ConeGeometry(2.6, 15.0, 14, 1, true);
    beamGeo.translate(0, -7.5, 0);
    beamGeo.rotateZ(Math.PI / 2);
    var beam = new THREE.Mesh(beamGeo, beamMat);
    beamPivot.add(beam);
    tw.add(beamPivot);

    var beaconLight = new THREE.PointLight(0xffcb74, 0, 16, 2);
    beaconLight.position.y = 8.5;
    tw.add(beaconLight);

    root.add(tw);
    return { beamPivot: beamPivot, beamMat: beamMat, coreMat: coreMat, light: beaconLight };
  }

  function buildTelescope(root) {
    var tg = new THREE.Group();
    tg.position.set(-13.8, 0, -12.6);
    var stone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.56, 0.85, 8),
      new THREE.MeshStandardMaterial({ color: 0x807d76, roughness: 0.92 })
    );
    stone.position.y = 0.425;
    stone.castShadow = true;
    stone.receiveShadow = true;
    tg.add(stone);

    var brassMat = new THREE.MeshStandardMaterial({ color: 0xd1a447, roughness: 0.32, metalness: 0.82 });
    var mount = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.48, 8), brassMat);
    mount.position.y = 1.08;
    tg.add(mount);

    var tube = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.075, 1.05, 10), brassMat);
    tube.position.set(0.12, 1.44, -0.14);
    tube.rotation.x = -0.58;
    tube.rotation.z = -0.25;
    tube.castShadow = true;
    tg.add(tube);

    root.add(tg);
  }

  function buildPine(root, x, z, scale) {
    var pine = new THREE.Group();
    pine.position.set(x, 0, z);
    pine.scale.setScalar(scale);

    var trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.28, 2.2, 7),
      new THREE.MeshStandardMaterial({ color: 0x5c402c, roughness: 0.92 })
    );
    trunk.position.y = 1.1;
    trunk.castShadow = true;
    pine.add(trunk);

    var leafColors = [0x2d5434, 0x35613a, 0x3f6f44];
    for (var i = 0; i < 3; i++) {
      var cone = new THREE.Mesh(
        new THREE.ConeGeometry(1.55 - i * 0.36, 2.15 - i * 0.22, 8),
        new THREE.MeshStandardMaterial({ color: leafColors[i], roughness: 0.88 })
      );
      cone.position.y = 2.45 + i * 1.25;
      cone.castShadow = true;
      cone.receiveShadow = true;
      pine.add(cone);
    }
    root.add(pine);
    return pine;
  }

  function buildAurora(root) {
    var tex = makeAuroraTexture();
    var list = [];
    for (var i = 0; i < 3; i++) {
      var mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide
      });
      var rib = new THREE.Mesh(new THREE.PlaneGeometry(54, 14, 12, 1), mat);
      rib.position.set(-4 + i * 16, 28 + i * 2.5, -58 - i * 4);
      rib.rotation.y = 0.12 * (i - 1);
      root.add(rib);
      list.push({ mesh: rib, baseX: -4 + i * 16, phase: i * 1.9 });
    }
    return list;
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
            if (self.getObjectByName && self.getObjectByName('VH_OverlookLighthouse_v30')) return;
            var root = new THREE.Group();
            root.name = 'VH_OverlookLighthouse_v30';

            var tower = buildTower(root);
            buildTelescope(root);

            var pines = [
              buildPine(root, -19.5, -13.0, 1.05),
              buildPine(root, -18.2, -16.8, 1.22),
              buildPine(root, -14.2, -16.5, 0.96),
              buildPine(root, -12.6, -14.8, 0.88)
            ];
            var auroras = buildAurora(root);

            origAdd.call(self, root);

            var start = performance.now();

            function tick(now) {
              requestAnimationFrame(tick);
              var t = (now - start) * 0.001;
              var hr = parseHour();
              var rain = isRaining();
              var dusk = hr >= 18.0 || hr < 6.0;
              var night = hr >= 21.0 || hr < 4.5;

              tower.beamPivot.rotation.y = t * 0.55;
              var targetBeam = dusk ? 0.19 : 0.0;
              var targetLight = dusk ? 2.1 : 0.0;
              var targetCore = dusk ? 1.85 : 0.18;
              tower.beamMat.opacity += (targetBeam - tower.beamMat.opacity) * 0.04;
              tower.light.intensity += (targetLight - tower.light.intensity) * 0.04;
              tower.coreMat.emissiveIntensity += (targetCore - tower.coreMat.emissiveIntensity) * 0.04;

              for (var p = 0; p < pines.length; p++) {
                pines[p].rotation.z = Math.sin(t * (rain ? 1.7 : 0.85) + p * 1.3) * (rain ? 0.032 : 0.014);
              }

              var targetAu = night && !rain ? 0.55 : 0.0;
              for (var a = 0; a < auroras.length; a++) {
                var au = auroras[a];
                au.mesh.position.x = au.baseX + Math.sin(t * 0.16 + au.phase) * 3.8;
                au.mesh.material.opacity += (targetAu * (0.65 + 0.35 * Math.sin(t * 0.4 + au.phase)) - au.mesh.material.opacity) * 0.02;
              }
            }
            requestAnimationFrame(tick);
          } catch (err) {
            if (window.console && console.warn) console.warn('VH v30 init skipped:', err);
          }
        }, 320);
      }
      return res;
    };
  }

  install();
})();
