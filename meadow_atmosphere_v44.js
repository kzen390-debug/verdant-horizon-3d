(function () {
  'use strict';
  if (typeof THREE === 'undefined' || !THREE.Scene) return;

  function parseGameHour() {
    var el = document.getElementById('day-time');
    if (!el) return 10.5;
    var m = /(\d{1,2}):(\d{2})/.exec(el.textContent || '');
    if (!m) return 10.5;
    return parseInt(m[1], 10) + parseInt(m[2], 10) / 60;
  }

  function getWeatherKind() {
    var el = document.getElementById('weather-pill');
    var txt = el ? (el.textContent || '').toLowerCase() : '';
    if (txt.indexOf('rain') !== -1 || txt.indexOf('shower') !== -1 || txt.indexOf('storm') !== -1) return 'rain';
    if (txt.indexOf('breeze') !== -1 || txt.indexOf('wind') !== -1 || txt.indexOf('mist') !== -1) return 'breeze';
    return 'clear';
  }

  function computeDuskFactor(hour) {
    if (hour >= 19.0 || hour <= 5.5) return 1.0;
    if (hour > 17.0 && hour < 19.0) return (hour - 17.0) / 2.0;
    if (hour > 5.5 && hour < 7.2) return 1.0 - (hour - 5.5) / 1.7;
    return 0.0;
  }

  function computeGoldenFactor(hour) {
    var morning = 0.0;
    if (hour >= 6.0 && hour <= 9.2) {
      morning = Math.sin(((hour - 6.0) / 3.2) * Math.PI);
    }
    var evening = 0.0;
    if (hour >= 15.8 && hour <= 18.8) {
      evening = Math.sin(((hour - 15.8) / 3.0) * Math.PI);
    }
    return Math.max(morning, evening);
  }

  function computeMistFactor(hour, weather) {
    var morning = 0.0;
    if (hour >= 5.2 && hour <= 9.8) {
      morning = Math.sin(((hour - 5.2) / 4.6) * Math.PI);
    }
    var wx = weather === 'rain' ? 0.65 : (weather === 'breeze' ? 0.32 : 0.12);
    return Math.min(1.0, Math.max(morning * 0.85, wx));
  }

  function makeSoftSpriteTexture() {
    var c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0.0, 'rgba(244, 250, 255, 0.92)');
    g.addColorStop(0.45, 'rgba(220, 238, 248, 0.42)');
    g.addColorStop(1.0, 'rgba(205, 228, 240, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    var tex = new THREE.CanvasTexture(c);
    return tex;
  }

  function buildPuddleShader(seed) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uRain: { value: 0.0 },
        uSeed: { value: seed },
        uSkyColor: { value: new THREE.Color(0x9ec5e6) },
        uEdgeColor: { value: new THREE.Color(0x3b4d5a) }
      },
      vertexShader: [
        'varying vec2 vUv;',
        'varying vec3 vWorldPos;',
        'void main() {',
        '  vUv = uv;',
        '  vec4 wp = modelMatrix * vec4(position, 1.0);',
        '  vWorldPos = wp.xyz;',
        '  gl_Position = projectionMatrix * viewMatrix * wp;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform float uTime;',
        'uniform float uRain;',
        'uniform float uSeed;',
        'uniform vec3 uSkyColor;',
        'uniform vec3 uEdgeColor;',
        'varying vec2 vUv;',
        'varying vec3 vWorldPos;',
        'void main() {',
        '  vec2 p = (vUv - 0.5) * 2.0;',
        '  float ang = atan(p.y, p.x);',
        '  float wobble = 0.14 * sin(ang * 3.0 + uSeed) + 0.08 * cos(ang * 5.0 - uSeed * 1.3);',
        '  float r = length(p) + wobble;',
        '  float mask = smoothstep(0.95, 0.52, r);',
        '  if (mask < 0.01) discard;',
        '  vec3 viewDir = normalize(cameraPosition - vWorldPos);',
        '  float fres = pow(1.0 - max(dot(vec3(0.0, 1.0, 0.0), viewDir), 0.0), 3.0);',
        '  float d1 = length(p - vec2(sin(uSeed) * 0.25, cos(uSeed) * 0.2));',
        '  float d2 = length(p + vec2(cos(uSeed * 1.7) * 0.28, sin(uSeed * 1.2) * 0.22));',
        '  float rip1 = sin(d1 * 28.0 - uTime * 5.5 - uSeed) * exp(-d1 * 2.4);',
        '  float rip2 = sin(d2 * 24.0 - uTime * 4.7 + uSeed * 2.0) * exp(-d2 * 2.6);',
        '  float ripples = max(0.0, (rip1 + rip2) * 0.5) * uRain;',
        '  vec3 col = mix(uEdgeColor, uSkyColor, 0.35 + fres * 0.55) + vec3(0.28, 0.34, 0.40) * ripples;',
        '  float alpha = mask * (0.04 + 0.48 * uRain + 0.14 * fres * uRain);',
        '  gl_FragColor = vec4(col, alpha);',
        '}'
      ].join('\n'),
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1
    });
  }

  function buildPuddles(root) {
    var specs = [
      { x: 14.5, z: 13.8, rx: 1.55, rz: 1.15, rot: 0.3, s: 1.1 },
      { x: 19.8, z: 13.6, rx: 1.35, rz: 0.95, rot: -0.4, s: 2.3 },
      { x: 22.4, z: 15.8, rx: 1.65, rz: 1.2, rot: 0.8, s: 3.7 },
      { x: 12.2, z: 17.5, rx: 1.4, rz: 1.05, rot: -0.6, s: 4.9 },
      { x: 8.5, z: 10.2, rx: 1.7, rz: 1.25, rot: 0.15, s: 6.1 },
      { x: -4.5, z: 9.8, rx: 1.45, rz: 1.05, rot: -0.25, s: 7.4 }
    ];
    var geo = new THREE.PlaneGeometry(2.0, 2.0, 1, 1);
    var mats = [];
    for (var i = 0; i < specs.length; i++) {
      var sp = specs[i];
      var mat = buildPuddleShader(sp.s);
      var m = new THREE.Mesh(geo, mat);
      m.rotation.x = -Math.PI / 2;
      m.rotation.z = sp.rot;
      m.scale.set(sp.rx, sp.rz, 1);
      m.position.set(sp.x, 0.032, sp.z);
      m.renderOrder = 2;
      root.add(m);
      mats.push(mat);
    }
    return mats;
  }

  function buildHerbShedGlow(root) {
    var haloMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0.0 },
        uColor: { value: new THREE.Color(0xffca7a) }
      },
      vertexShader: [
        'varying vec3 vNormal;',
        'varying vec3 vViewDir;',
        'void main() {',
        '  vec4 mv = modelViewMatrix * vec4(position, 1.0);',
        '  vNormal = normalize(normalMatrix * normal);',
        '  vViewDir = normalize(-mv.xyz);',
        '  gl_Position = projectionMatrix * mv;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform float uTime;',
        'uniform float uOpacity;',
        'uniform vec3 uColor;',
        'varying vec3 vNormal;',
        'varying vec3 vViewDir;',
        'void main() {',
        '  float f = pow(1.0 - max(dot(vNormal, vViewDir), 0.0), 2.1);',
        '  float flicker = 0.88 + 0.12 * sin(uTime * 4.2 + sin(uTime * 9.7));',
        '  float a = (0.38 * (1.0 - f) + 0.16 * f) * uOpacity * flicker;',
        '  gl_FragColor = vec4(uColor, a);',
        '}'
      ].join('\n'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    var halo = new THREE.Mesh(new THREE.SphereGeometry(1.15, 16, 12), haloMat);
    halo.position.set(18.5, 1.58, 15.1);
    root.add(halo);

    var spillMat = new THREE.MeshBasicMaterial({
      map: makeSoftSpriteTexture(),
      color: 0xffc272,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    var spill = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.6), spillMat);
    spill.rotation.x = -Math.PI / 2;
    spill.position.set(18.5, 0.04, 13.7);
    root.add(spill);

    return { haloMat: haloMat, spillMat: spillMat };
  }

  function buildGodRays(root) {
    var specs = [
      { x: 16.4, y: 4.8, z: 16.0, rTop: 0.55, rBot: 2.35, h: 10.5, rx: 0.14, rz: -0.34 },
      { x: 19.6, y: 5.2, z: 15.2, rTop: 0.62, rBot: 2.65, h: 11.2, rx: 0.12, rz: -0.36 },
      { x: 22.8, y: 4.9, z: 17.1, rTop: 0.48, rBot: 2.15, h: 10.6, rx: 0.15, rz: -0.32 }
    ];
    var mats = [];
    for (var i = 0; i < specs.length; i++) {
      var sp = specs[i];
      var mat = new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 0.0 },
          uPhase: { value: i * 1.9 },
          uColor: { value: new THREE.Color(0xffe19c) }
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
          'uniform float uOpacity;',
          'uniform float uPhase;',
          'uniform vec3 uColor;',
          'varying vec2 vUv;',
          'void main() {',
          '  float vert = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.15, vUv.y);',
          '  float shimmer = 0.8 + 0.2 * sin(vUv.x * 12.56 + uTime * 0.45 + uPhase);',
          '  float a = vert * shimmer * uOpacity * 0.16;',
          '  gl_FragColor = vec4(uColor, a);',
          '}'
        ].join('\n'),
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending
      });
      var cone = new THREE.Mesh(new THREE.CylinderGeometry(sp.rTop, sp.rBot, sp.h, 16, 1, true), mat);
      cone.position.set(sp.x, sp.y, sp.z);
      cone.rotation.set(sp.rx, 0, sp.rz);
      root.add(cone);
      mats.push(mat);
    }
    return mats;
  }

  function buildDewMist(root) {
    var count = 36;
    var pos = new Float32Array(count * 3);
    var seeds = new Float32Array(count * 4);
    for (var i = 0; i < count; i++) {
      var x = 13.0 + (i % 9) * 1.45 + Math.sin(i * 3.1) * 0.6;
      var z = 12.8 + Math.floor(i / 9) * 2.15 + Math.cos(i * 2.7) * 0.7;
      var y = 0.22 + (i % 5) * 0.14;
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
      seeds[i * 4] = x;
      seeds[i * 4 + 1] = y;
      seeds[i * 4 + 2] = z;
      seeds[i * 4 + 3] = i * 0.83;
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    var mat = new THREE.PointsMaterial({
      map: makeSoftSpriteTexture(),
      size: 2.8,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: 0xe6f2f8
    });
    var pts = new THREE.Points(geo, mat);
    root.add(pts);
    return { geo: geo, mat: mat, seeds: seeds, count: count };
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
            if (scene.getObjectByName('VH_MeadowAtmosphere_v44')) return;
            var root = new THREE.Group();
            root.name = 'VH_MeadowAtmosphere_v44';
            var puddleMats = buildPuddles(root);
            var shedGlow = buildHerbShedGlow(root);
            var godRayMats = buildGodRays(root);
            var mist = buildDewMist(root);
            origAdd.call(scene, root);

            var t0 = performance.now();
            var rainBlend = 0.0;
            function tick(now) {
              requestAnimationFrame(tick);
              var t = (now - t0) * 0.001;
              var hour = parseGameHour();
              var wx = getWeatherKind();
              var targetRain = wx === 'rain' ? 1.0 : (wx === 'breeze' ? 0.12 : 0.0);
              rainBlend += (targetRain - rainBlend) * 0.03;

              for (var i = 0; i < puddleMats.length; i++) {
                puddleMats[i].uniforms.uTime.value = t;
                puddleMats[i].uniforms.uRain.value = rainBlend;
              }

              var dusk = computeDuskFactor(hour);
              shedGlow.haloMat.uniforms.uTime.value = t;
              shedGlow.haloMat.uniforms.uOpacity.value = dusk;
              shedGlow.spillMat.opacity = dusk * (0.28 + 0.04 * Math.sin(t * 3.8));

              var golden = computeGoldenFactor(hour) * (1.0 - rainBlend * 0.85);
              for (var g = 0; g < godRayMats.length; g++) {
                godRayMats[g].uniforms.uTime.value = t;
                godRayMats[g].uniforms.uOpacity.value = golden;
              }

              var mistF = computeMistFactor(hour, wx);
              mist.mat.opacity = mistF * 0.24;
              if (mistF > 0.02) {
                var arr = mist.geo.attributes.position.array;
                var sd = mist.seeds;
                for (var k = 0; k < mist.count; k++) {
                  var ph = sd[k * 4 + 3];
                  arr[k * 3] = sd[k * 4] + Math.sin(t * 0.22 + ph) * 1.15;
                  arr[k * 3 + 1] = sd[k * 4 + 1] + Math.sin(t * 0.35 + ph * 1.3) * 0.12;
                  arr[k * 3 + 2] = sd[k * 4 + 2] + Math.cos(t * 0.19 + ph) * 0.8;
                }
                mist.geo.attributes.position.needsUpdate = true;
              }
            }
            requestAnimationFrame(tick);
          } catch (err) {
            if (window.console && console.warn) console.warn('VH v44 init skipped:', err);
          }
        }, 520);
      }
      return res;
    };
  }

  install();
})();
