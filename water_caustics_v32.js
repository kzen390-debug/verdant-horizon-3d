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

  function makeSoftGlowTexture(r, g, b) {
    var c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    var ctx = c.getContext('2d');
    var grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0.0, 'rgba(' + r + ',' + g + ',' + b + ',1)');
    grad.addColorStop(0.35, 'rgba(' + r + ',' + g + ',' + b + ',0.55)');
    grad.addColorStop(1.0, 'rgba(' + r + ',' + g + ',' + b + ',0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  function makeMistTexture() {
    var c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    var ctx = c.getContext('2d');
    var grad = ctx.createRadialGradient(128, 64, 10, 128, 64, 120);
    grad.addColorStop(0.0, 'rgba(255,255,255,0.22)');
    grad.addColorStop(0.55, 'rgba(255,255,255,0.08)');
    grad.addColorStop(1.0, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 128);
    return new THREE.CanvasTexture(c);
  }

  function createCausticMaterial(scaleX, scaleY) {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uStrength: { value: 0.36 },
        uTint: { value: new THREE.Color(0xbef5ff) },
        uScale: { value: new THREE.Vector2(scaleX, scaleY) }
      },
      vertexShader: [
        'varying vec2 vUv;',
        'void main() {',
        '  vUv = uv;',
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform float uTime;',
        'uniform float uStrength;',
        'uniform vec3 uTint;',
        'uniform vec2 uScale;',
        'varying vec2 vUv;',
        'float causticPattern(vec2 p, float t) {',
        '  float a = sin(p.x * 2.1 + t * 0.9) * cos(p.y * 2.3 - t * 0.7);',
        '  float b = sin((p.x + p.y) * 1.7 - t * 1.1) * cos((p.x - p.y) * 1.9 + t * 0.8);',
        '  float v = abs(a + b) * 0.5;',
        '  return pow(1.0 - clamp(v, 0.0, 1.0), 4.0);',
        '}',
        'void main() {',
        '  vec2 p = vUv * uScale;',
        '  float c1 = causticPattern(p, uTime);',
        '  float c2 = causticPattern(p * 1.45 + vec2(3.1, 1.7), -uTime * 0.82);',
        '  float c = clamp((c1 + c2 * 0.75) * 0.65, 0.0, 1.0);',
        '  float edgeX = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);',
        '  float edgeY = smoothstep(0.0, 0.12, vUv.y) * smoothstep(1.0, 0.88, vUv.y);',
        '  float alpha = c * edgeX * edgeY * uStrength;',
        '  gl_FragColor = vec4(uTint * (0.9 + 0.4 * c), alpha);',
        '}'
      ].join('\n')
    });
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
            if (self.getObjectByName && self.getObjectByName('VH_WaterCaustics_v32')) return;
            var root = new THREE.Group();
            root.name = 'VH_WaterCaustics_v32';

            // 1. Oakhaven Brook GLSL caustics
            var brookMat = createCausticMaterial(2.6, 18.0);
            var brookMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.1, 56), brookMat);
            brookMesh.rotation.x = -Math.PI / 2;
            brookMesh.position.set(34.5, 0.055, 0);
            root.add(brookMesh);

            // 2. Plaza Fountain GLSL caustics
            var fountainMat = createCausticMaterial(3.2, 3.2);
            var fountainMesh = new THREE.Mesh(new THREE.CircleGeometry(2.25, 32), fountainMat);
            fountainMesh.rotation.x = -Math.PI / 2;
            fountainMesh.position.set(21, 0.255, 0);
            root.add(fountainMesh);

            // 3. Morning Dew Sparkles (72 points across homestead & meadow)
            var dewCount = 72;
            var dewPos = new Float32Array(dewCount * 3);
            var dewPhases = [];
            for (var i = 0; i < dewCount; i++) {
              var rx = -10 + Math.random() * 42;
              var rz = -12 + Math.random() * 26;
              dewPos[i * 3] = rx;
              dewPos[i * 3 + 1] = 0.18 + Math.random() * 0.42;
              dewPos[i * 3 + 2] = rz;
              dewPhases.push(Math.random() * Math.PI * 2);
            }
            var dewGeo = new THREE.BufferGeometry();
            dewGeo.setAttribute('position', new THREE.BufferAttribute(dewPos, 3));
            var dewMat = new THREE.PointsMaterial({
              map: makeSoftGlowTexture(230, 250, 255),
              size: 0.28,
              transparent: true,
              opacity: 0.0,
              depthWrite: false,
              blending: THREE.AdditiveBlending
            });
            var dewPoints = new THREE.Points(dewGeo, dewMat);
            root.add(dewPoints);

            // 4. Golden-Hour Meadow Mist Sheets
            var mistTex = makeMistTexture();
            var mistSpecs = [
              { x: 10, y: 0.65, z: 16, w: 30, h: 12, phase: 0.0 },
              { x: 26, y: 0.85, z: 18, w: 34, h: 14, phase: 2.1 },
              { x: 34.5, y: 0.55, z: -12, w: 22, h: 11, phase: 4.2 }
            ];
            var mists = [];
            for (var m = 0; m < mistSpecs.length; m++) {
              var sp = mistSpecs[m];
              var mm = new THREE.MeshBasicMaterial({
                map: mistTex,
                color: 0xffd7a3,
                transparent: true,
                opacity: 0.0,
                depthWrite: false,
                side: THREE.DoubleSide
              });
              var plane = new THREE.Mesh(new THREE.PlaneGeometry(sp.w, sp.h), mm);
              plane.rotation.x = -Math.PI / 2;
              plane.position.set(sp.x, sp.y, sp.z);
              root.add(plane);
              mists.push({ mesh: plane, mat: mm, baseX: sp.x, phase: sp.phase });
            }

            // 5. Dusk Lantern & Campfire Rising Embers (22 motes)
            var emberCount = 22;
            var emberPos = new Float32Array(emberCount * 3);
            var emberBase = [];
            for (var e = 0; e < emberCount; e++) {
              var ex = e < 14 ? 14 + Math.random() * 14 : 29.5 + Math.random() * 2.5;
              var ez = e < 14 ? -11.5 + Math.random() * 5.0 : 5.5 + Math.random() * 3.0;
              var ey = 0.6 + Math.random() * 2.8;
              emberPos[e * 3] = ex;
              emberPos[e * 3 + 1] = ey;
              emberPos[e * 3 + 2] = ez;
              emberBase.push({ x: ex, z: ez, speed: 0.25 + Math.random() * 0.35, phase: Math.random() * 6.28 });
            }
            var emberGeo = new THREE.BufferGeometry();
            emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
            var emberMat = new THREE.PointsMaterial({
              map: makeSoftGlowTexture(255, 198, 92),
              size: 0.24,
              transparent: true,
              opacity: 0.0,
              depthWrite: false,
              blending: THREE.AdditiveBlending
            });
            var emberPoints = new THREE.Points(emberGeo, emberMat);
            root.add(emberPoints);

            origAdd.call(self, root);

            var start = performance.now();
            var colorDay = new THREE.Color(0xbef5ff);
            var colorGold = new THREE.Color(0xffd28c);
            var colorNight = new THREE.Color(0x6da4d9);
            var mistGold = new THREE.Color(0xffc985);
            var mistCool = new THREE.Color(0xcce4f5);

            function tick(now) {
              requestAnimationFrame(tick);
              var t = (now - start) * 0.001;
              var hr = parseHour();
              var rain = isRaining();

              var isMorning = hr >= 5.5 && hr <= 10.5;
              var isGolden = (hr >= 5.5 && hr <= 8.5) || (hr >= 16.5 && hr <= 19.5);
              var isNight = hr >= 20.0 || hr < 5.5;
              var isDuskOrNight = hr >= 18.5 || hr < 4.5;

              // Caustics shader update
              brookMat.uniforms.uTime.value = t;
              fountainMat.uniforms.uTime.value = t * 1.15;
              var targetCaustic = rain ? 0.14 : (isNight ? 0.16 : (isGolden ? 0.44 : 0.36));
              brookMat.uniforms.uStrength.value += (targetCaustic - brookMat.uniforms.uStrength.value) * 0.04;
              fountainMat.uniforms.uStrength.value += (targetCaustic * 1.15 - fountainMat.uniforms.uStrength.value) * 0.04;

              var targetTint = isNight ? colorNight : (isGolden ? colorGold : colorDay);
              brookMat.uniforms.uTint.value.lerp(targetTint, 0.04);
              fountainMat.uniforms.uTint.value.lerp(targetTint, 0.04);

              // Dew glints
              var targetDew = (isMorning && !rain) ? (0.48 + 0.18 * Math.sin(t * 2.4)) : 0.0;
              dewMat.opacity += (targetDew - dewMat.opacity) * 0.03;

              // Horizon mist ribbons
              var targetMistOp = isGolden ? 0.36 : (isMorning ? 0.24 : 0.04);
              var targetMistColor = isGolden ? mistGold : mistCool;
              for (var k = 0; k < mists.length; k++) {
                var ms = mists[k];
                ms.mesh.position.x = ms.baseX + Math.sin(t * 0.12 + ms.phase) * 2.6;
                ms.mat.opacity += (targetMistOp - ms.mat.opacity) * 0.025;
                ms.mat.color.lerp(targetMistColor, 0.025);
              }

              // Rising embers
              var targetEmber = (isDuskOrNight && !rain) ? 0.72 : 0.0;
              emberMat.opacity += (targetEmber - emberMat.opacity) * 0.03;
              if (emberMat.opacity > 0.02) {
                var arr = emberGeo.attributes.position.array;
                for (var j = 0; j < emberCount; j++) {
                  var eb = emberBase[j];
                  var y = 0.55 + ((t * eb.speed + eb.phase) % 3.2);
                  arr[j * 3] = eb.x + Math.sin(t * 0.9 + eb.phase) * 0.35;
                  arr[j * 3 + 1] = y;
                  arr[j * 3 + 2] = eb.z + Math.cos(t * 0.75 + eb.phase) * 0.35;
                }
                emberGeo.attributes.position.needsUpdate = true;
              }
            }
            requestAnimationFrame(tick);
          } catch (err) {
            if (window.console && console.warn) console.warn('VH v32 init skipped:', err);
          }
        }, 360);
      }
      return res;
    };
  }

  install();
})();
