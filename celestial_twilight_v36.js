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

  function makeGlowTex(r, g, b, maxA) {
    var c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    var ctx = c.getContext('2d');
    var grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0.0, 'rgba(' + r + ',' + g + ',' + b + ',' + maxA + ')');
    grad.addColorStop(0.45, 'rgba(' + r + ',' + g + ',' + b + ',' + (maxA * 0.4) + ')');
    grad.addColorStop(1.0, 'rgba(' + r + ',' + g + ',' + b + ',0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  function makeHorizonBand() {
    var mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: THREE.NormalBlending,
      uniforms: {
        uColor: { value: new THREE.Color(0xcde6f7) },
        uOpacity: { value: 0.22 }
      },
      vertexShader: [
        'varying vec2 vUv;',
        'void main() {',
        '  vUv = uv;',
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform vec3 uColor;',
        'uniform float uOpacity;',
        'varying vec2 vUv;',
        'void main() {',
        '  float band = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.15, vUv.y);',
        '  gl_FragColor = vec4(uColor, band * uOpacity);',
        '}'
      ].join('\n')
    });
    var geo = new THREE.CylinderGeometry(86, 86, 20, 48, 1, true);
    var mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(10, 7.5, 0);
    return { mesh: mesh, mat: mat };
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
            if (self.getObjectByName && self.getObjectByName('VH_CelestialTwilight_v36')) return;
            var root = new THREE.Group();
            root.name = 'VH_CelestialTwilight_v36';

            // 1. Dynamic Horizon Atmospheric Glow Band
            var horizon = makeHorizonBand();
            root.add(horizon.mesh);

            // 2. Moonlight Ground Rim Halos (clear nights)
            var moonPoolTex = makeGlowTex(170, 210, 255, 0.42);
            var plazaPoolMat = new THREE.MeshBasicMaterial({
              map: moonPoolTex,
              transparent: true,
              opacity: 0.0,
              depthWrite: false,
              blending: THREE.AdditiveBlending
            });
            var plazaPool = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), plazaPoolMat);
            plazaPool.rotation.x = -Math.PI / 2;
            plazaPool.position.set(21, 0.08, 0);
            root.add(plazaPool);

            var hillPoolMat = plazaPoolMat.clone();
            var hillPool = new THREE.Mesh(new THREE.PlaneGeometry(13, 13), hillPoolMat);
            hillPool.rotation.x = -Math.PI / 2;
            hillPool.position.set(-16.5, 0.08, -14.2);
            root.add(hillPool);

            // 3. Drifting Ambient Dust Motes around Fountain & Bell Shrine
            var moteCount = 32;
            var motePos = new Float32Array(moteCount * 3);
            var moteData = [];
            for (var i = 0; i < moteCount; i++) {
              var atShrine = i < 16;
              var cx = atShrine ? -14.2 : 21.0;
              var cz = atShrine ? 12.8 : 0.0;
              var mx = cx + (Math.random() - 0.5) * 11;
              var mz = cz + (Math.random() - 0.5) * 11;
              var my = 0.5 + Math.random() * 3.4;
              motePos[i * 3] = mx;
              motePos[i * 3 + 1] = my;
              motePos[i * 3 + 2] = mz;
              moteData.push({ bx: mx, by: my, bz: mz, ph: Math.random() * 6.28, sp: 0.35 + Math.random() * 0.4 });
            }
            var moteGeo = new THREE.BufferGeometry();
            moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
            var moteMat = new THREE.PointsMaterial({
              map: makeGlowTex(255, 240, 195, 0.9),
              size: 0.2,
              transparent: true,
              opacity: 0.45,
              depthWrite: false,
              blending: THREE.AdditiveBlending
            });
            var motes = new THREE.Points(moteGeo, moteMat);
            root.add(motes);

            // 4. Northern Overlook Aerial Mist Veil
            var ridgeTex = makeGlowTex(225, 238, 255, 0.26);
            var ridgeMat = new THREE.MeshBasicMaterial({
              map: ridgeTex,
              color: 0xd9e8f8,
              transparent: true,
              opacity: 0.22,
              depthWrite: false,
              side: THREE.DoubleSide
            });
            var ridgeVeil = new THREE.Mesh(new THREE.PlaneGeometry(78, 13), ridgeMat);
            ridgeVeil.position.set(4, 4.6, -42);
            root.add(ridgeVeil);

            origAdd.call(self, root);

            var start = performance.now();
            var cDawn = new THREE.Color(0xf7b994);
            var cDay = new THREE.Color(0xcde6f7);
            var cSunset = new THREE.Color(0xf49d72);
            var cNight = new THREE.Color(0x1f2f54);

            function tick(now) {
              requestAnimationFrame(tick);
              var t = (now - start) * 0.001;
              var hr = parseHour();
              var rain = isRaining();

              var isDawn = hr >= 5.5 && hr < 8.5;
              var isSunset = hr >= 16.5 && hr < 19.5;
              var isNight = hr >= 20.0 || hr < 5.5;

              var targetCol = isDawn ? cDawn : (isSunset ? cSunset : (isNight ? cNight : cDay));
              var targetOp = rain ? 0.34 : (isDawn || isSunset ? 0.32 : (isNight ? 0.28 : 0.18));
              horizon.mat.uniforms.uColor.value.lerp(targetCol, 0.025);
              horizon.mat.uniforms.uOpacity.value += (targetOp - horizon.mat.uniforms.uOpacity.value) * 0.025;

              var targetMoon = (isNight && !rain) ? 0.34 : 0.0;
              plazaPoolMat.opacity += (targetMoon - plazaPoolMat.opacity) * 0.03;
              hillPoolMat.opacity += (targetMoon * 0.9 - hillPoolMat.opacity) * 0.03;

              var targetMote = rain ? 0.05 : (isDawn || isSunset ? 0.72 : (isNight ? 0.42 : 0.38));
              moteMat.opacity += (targetMote - moteMat.opacity) * 0.03;
              var arr = moteGeo.attributes.position.array;
              for (var k = 0; k < moteCount; k++) {
                var md = moteData[k];
                arr[k * 3] = md.bx + Math.sin(t * md.sp + md.ph) * 0.45;
                arr[k * 3 + 1] = md.by + Math.sin(t * md.sp * 0.7 + md.ph) * 0.32;
                arr[k * 3 + 2] = md.bz + Math.cos(t * md.sp * 0.8 + md.ph) * 0.45;
              }
              moteGeo.attributes.position.needsUpdate = true;

              ridgeVeil.position.x = 4 + Math.sin(t * 0.08) * 3.5;
              ridgeMat.color.lerp(targetCol, 0.02);
              var targetRidgeOp = rain ? 0.36 : (isDawn || isSunset ? 0.3 : 0.2);
              ridgeMat.opacity += (targetRidgeOp - ridgeMat.opacity) * 0.025;
            }
            requestAnimationFrame(tick);
          } catch (err) {
            if (window.console && console.warn) console.warn('VH v36 init skipped:', err);
          }
        }, 440);
      }
      return res;
    };
  }

  install();
})();
