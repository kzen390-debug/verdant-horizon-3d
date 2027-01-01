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

  function makeRainbowTexture() {
    var c = document.createElement('canvas');
    c.width = 512;
    c.height = 64;
    var ctx = c.getContext('2d');
    var grad = ctx.createLinearGradient(0, 0, 0, 64);
    grad.addColorStop(0.0, 'rgba(255,80,80,0)');
    grad.addColorStop(0.16, 'rgba(255,90,90,0.42)');
    grad.addColorStop(0.32, 'rgba(255,175,65,0.40)');
    grad.addColorStop(0.48, 'rgba(255,245,95,0.38)');
    grad.addColorStop(0.64, 'rgba(95,220,120,0.36)');
    grad.addColorStop(0.80, 'rgba(85,155,255,0.34)');
    grad.addColorStop(0.92, 'rgba(175,110,255,0.28)');
    grad.addColorStop(1.0, 'rgba(175,110,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 64);
    return new THREE.CanvasTexture(c);
  }

  function makeSoftDiscTexture(inner, outer) {
    var c = document.createElement('canvas');
    c.width = c.height = 128;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0, inner);
    g.addColorStop(1, outer);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }

  function buildRainbow(root) {
    var geo = new THREE.RingGeometry(24, 30.5, 48, 1, 0, Math.PI);
    var mat = new THREE.MeshBasicMaterial({
      map: makeRainbowTexture(),
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });
    var arc = new THREE.Mesh(geo, mat);
    arc.name = 'VH_RainbowArc_v26';
    arc.position.set(18, -2, -46);
    arc.rotation.y = 0.08;
    root.add(arc);
    return arc;
  }

  function buildSunSparkles(root) {
    var tex = makeSoftDiscTexture('rgba(255,246,195,0.95)', 'rgba(255,220,130,0)');
    var mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });
    var geo = new THREE.PlaneGeometry(0.18, 0.18);
    var list = [];
    for (var i = 0; i < 28; i++) {
      var nearArbor = i < 12;
      var cx = nearArbor ? 8.2 : 21.0;
      var cz = 0.0;
      var rad = (nearArbor ? 1.8 : 4.2) * (0.35 + ((i * 31) % 100) / 100);
      var ang = (i / (nearArbor ? 12 : 16)) * Math.PI * 2;
      var m = new THREE.Mesh(geo, mat.clone());
      var baseY = nearArbor ? 1.1 + (i % 4) * 0.52 : 0.9 + (i % 5) * 0.58;
      m.position.set(cx + Math.cos(ang) * rad, baseY, cz + Math.sin(ang) * rad);
      root.add(m);
      list.push({
        mesh: m,
        cx: cx,
        cz: cz,
        rad: rad,
        ang: ang,
        baseY: baseY,
        spd: 0.22 + (i % 5) * 0.06,
        phase: i * 0.87
      });
    }
    return list;
  }

  function buildDriftingLeaves(root) {
    var colors = [0x88b552, 0xc7b946, 0xd98f3f, 0x6f9e48];
    var geo = new THREE.PlaneGeometry(0.15, 0.08);
    var list = [];
    for (var i = 0; i < 30; i++) {
      var mat = new THREE.MeshStandardMaterial({
        color: colors[i % colors.length],
        roughness: 0.85,
        side: THREE.DoubleSide
      });
      var m = new THREE.Mesh(geo, mat);
      var willow = i < 12;
      var cx = willow ? 28.2 : 42.6;
      var cz = willow ? 12.6 : ((i % 7) - 3) * 2.1;
      var spread = willow ? 3.2 : 4.2;
      var x0 = cx + (((i * 19) % 100) / 100 - 0.5) * spread;
      var z0 = cz + (((i * 37) % 100) / 100 - 0.5) * spread;
      var y0 = 0.6 + ((i * 23) % 100) / 22;
      m.position.set(x0, y0, z0);
      root.add(m);
      list.push({
        mesh: m,
        cx: cx,
        cz: cz,
        spread: spread,
        phase: i * 0.61,
        fallSpd: 0.28 + (i % 4) * 0.07
      });
    }
    return list;
  }

  function buildBrookMist(root) {
    var tex = makeSoftDiscTexture('rgba(225,240,255,0.40)', 'rgba(200,225,250,0)');
    var list = [];
    var zs = [-10.5, 1.5, 10.5];
    for (var i = 0; i < zs.length; i++) {
      var mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      var p = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 5.2), mat);
      p.rotation.x = -Math.PI / 2;
      p.position.set(34.5, 0.28 + i * 0.06, zs[i]);
      root.add(p);
      list.push({ mesh: p, baseZ: zs[i], phase: i * 2.1 });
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
            if (self.getObjectByName && self.getObjectByName('VH_SkyRainbow_v26')) return;
            var root = new THREE.Group();
            root.name = 'VH_SkyRainbow_v26';

            var arc = buildRainbow(root);
            var sparkles = buildSunSparkles(root);
            var leaves = buildDriftingLeaves(root);
            var mists = buildBrookMist(root);

            origAdd.call(self, root);

            var start = performance.now();
            var lastRainAt = -999;

            function tick(now) {
              requestAnimationFrame(tick);
              var t = (now - start) * 0.001;
              var hr = parseHour();
              var rain = isRaining();
              if (rain) lastRainAt = t;

              var morningWindow = hr >= 5.5 && hr <= 10.5;
              var postRain = t - lastRainAt < 45 && lastRainAt > -100;
              var targetArcOp = (rain ? 0.26 : postRain ? 0.42 : morningWindow ? 0.24 : 0.05);
              if (hr >= 20.5 || hr < 5.0) targetArcOp = 0;
              arc.material.opacity += (targetArcOp - arc.material.opacity) * 0.025;

              var dayFactor = hr >= 6 && hr <= 19.5 && !rain ? 1 : 0;
              for (var i = 0; i < sparkles.length; i++) {
                var sp = sparkles[i];
                var a = sp.ang + t * sp.spd * 0.25;
                sp.mesh.position.x = sp.cx + Math.cos(a) * sp.rad;
                sp.mesh.position.z = sp.cz + Math.sin(a) * sp.rad;
                sp.mesh.position.y = sp.baseY + Math.sin(t * 1.3 + sp.phase) * 0.22;
                sp.mesh.material.opacity = dayFactor * (0.28 + 0.42 * (0.5 + 0.5 * Math.sin(t * 2.6 + sp.phase)));
              }

              var wind = rain ? 1.85 : 1.0;
              for (var l = 0; l < leaves.length; l++) {
                var lf = leaves[l];
                lf.mesh.position.y -= lf.fallSpd * 0.016 * wind;
                lf.mesh.position.x += Math.sin(t * 1.4 + lf.phase) * 0.008 * wind;
                lf.mesh.position.z += Math.cos(t * 1.1 + lf.phase) * 0.005 * wind;
                lf.mesh.rotation.x += 0.02 * wind;
                lf.mesh.rotation.z += 0.025 * wind;
                if (lf.mesh.position.y < 0.08) {
                  lf.mesh.position.y = 4.2 + (l % 3) * 0.55;
                  lf.mesh.position.x = lf.cx + (((l * 19) % 100) / 100 - 0.5) * lf.spread;
                  lf.mesh.position.z = lf.cz + (((l * 37) % 100) / 100 - 0.5) * lf.spread;
                }
              }

              var mistWindow = rain || (hr >= 5 && hr <= 8.5) || (hr >= 18 && hr <= 21.5);
              var targetMist = mistWindow ? 0.34 : 0.06;
              for (var m = 0; m < mists.length; m++) {
                var ms = mists[m];
                ms.mesh.position.z = ms.baseZ + Math.sin(t * 0.22 + ms.phase) * 1.8;
                ms.mesh.material.opacity += (targetMist - ms.mesh.material.opacity) * 0.02;
              }
            }
            requestAnimationFrame(tick);
          } catch (err) {
            if (window.console && console.warn) console.warn('VH v26 init skipped:', err);
          }
        }, 290);
      }
      return res;
    };
  }

  install();
})();
