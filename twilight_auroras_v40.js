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

  function computeDuskFactor(hour) {
    if (hour >= 19.0 || hour <= 5.5) return 1.0;
    if (hour > 17.0 && hour < 19.0) return (hour - 17.0) / 2.0;
    if (hour > 5.5 && hour < 7.2) return 1.0 - (hour - 5.5) / 1.7;
    return 0.0;
  }

  function computeDayFactor(hour) {
    if (hour >= 8.0 && hour <= 16.5) return 1.0;
    if (hour > 6.2 && hour < 8.0) return (hour - 6.2) / 1.8;
    if (hour > 16.5 && hour < 18.2) return 1.0 - (hour - 16.5) / 1.7;
    return 0.0;
  }

  function buildLanternHalo(x, y, z) {
    var mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0.0 },
        uColor: { value: new THREE.Color(0xffbe6b) }
      },
      vertexShader: [
        'varying vec3 vNormal;',
        'varying vec3 vViewDir;',
        'void main(){',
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
        'void main(){',
        '  float ndotv = clamp(dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);',
        '  float rim = pow(ndotv, 1.85);',
        '  float flicker = 0.92 + 0.08 * sin(uTime * 3.8 + positionStrength(uTime));',
        '  gl_FragColor = vec4(uColor, rim * uOpacity * 0.42 * flicker);',
        '}'
      ].join('\n').replace('positionStrength(uTime)', 'uTime * 1.13'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    var mesh = new THREE.Mesh(new THREE.SphereGeometry(1.15, 16, 12), mat);
    mesh.position.set(x, y, z);
    return { mesh: mesh, mat: mat };
  }

  function buildCloudShadowPlane() {
    var mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uStrength: { value: 1.0 }
      },
      vertexShader: [
        'varying vec2 vUv;',
        'void main(){',
        '  vUv = uv;',
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform float uTime;',
        'uniform float uStrength;',
        'varying vec2 vUv;',
        'float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453123); }',
        'float noise(vec2 p){',
        '  vec2 i = floor(p), f = fract(p);',
        '  vec2 u = f*f*(3.0-2.0*f);',
        '  return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), u.x),',
        '             mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), u.x), u.y);',
        '}',
        'void main(){',
        '  vec2 centered = (vUv - 0.5) * 2.0;',
        '  float edge = 1.0 - smoothstep(0.62, 0.98, length(centered));',
        '  vec2 p = vUv * 4.2 + vec2(uTime * 0.022, uTime * 0.008);',
        '  float n = noise(p) * 0.6 + noise(p * 2.1 + 3.7) * 0.4;',
        '  float shade = smoothstep(0.56, 0.84, n) * edge * uStrength;',
        '  gl_FragColor = vec4(0.05, 0.09, 0.14, shade * 0.11);',
        '}'
      ].join('\n'),
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1
    });
    var mesh = new THREE.Mesh(new THREE.PlaneGeometry(128, 128), mat);
    mesh.rotation.x = -Math.PI * 0.5;
    mesh.position.set(16, 0.06, 0);
    return { mesh: mesh, mat: mat };
  }

  function buildFireflies(count) {
    var pos = new Float32Array(count * 3);
    var seeds = new Float32Array(count * 4);
    for (var i = 0; i < count; i++) {
      var bx = 33.8 + Math.random() * 9.8;
      var by = 0.65 + Math.random() * 2.15;
      var bz = -6.2 + Math.random() * 12.2;
      pos[i * 3] = bx;
      pos[i * 3 + 1] = by;
      pos[i * 3 + 2] = bz;
      seeds[i * 4] = bx;
      seeds[i * 4 + 1] = by;
      seeds[i * 4 + 2] = bz;
      seeds[i * 4 + 3] = Math.random() * Math.PI * 2;
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    var mat = new THREE.PointsMaterial({
      color: 0xffdf7a,
      size: 0.22,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    var pts = new THREE.Points(geo, mat);
    return { pts: pts, geo: geo, mat: mat, seeds: seeds, count: count };
  }

  function buildWisteriaPetals(count) {
    var pos = new Float32Array(count * 3);
    var meta = new Float32Array(count * 4);
    for (var i = 0; i < count; i++) {
      var px = 38.6 + Math.random() * 5.2;
      var py = 0.4 + Math.random() * 2.85;
      var pz = -4.6 + Math.random() * 4.8;
      pos[i * 3] = px;
      pos[i * 3 + 1] = py;
      pos[i * 3 + 2] = pz;
      meta[i * 4] = px;
      meta[i * 4 + 1] = pz;
      meta[i * 4 + 2] = 0.28 + Math.random() * 0.24;
      meta[i * 4 + 3] = Math.random() * Math.PI * 2;
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    var mat = new THREE.PointsMaterial({
      color: 0xd8bfff,
      size: 0.14,
      transparent: true,
      opacity: 0.78,
      depthWrite: false
    });
    var pts = new THREE.Points(geo, mat);
    return { pts: pts, geo: geo, mat: mat, meta: meta, count: count };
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
            if (self.getObjectByName && self.getObjectByName('VH_TwilightAtmosphere_v40')) return;
            var root = new THREE.Group();
            root.name = 'VH_TwilightAtmosphere_v40';

            var haloA = buildLanternHalo(38.4, 1.35, -4.4);
            var haloB = buildLanternHalo(38.4, 1.35, 0.2);
            var cloudShadows = buildCloudShadowPlane();
            var fireflies = buildFireflies(28);
            var petals = buildWisteriaPetals(48);

            root.add(haloA.mesh, haloB.mesh, cloudShadows.mesh, fireflies.pts, petals.pts);
            origAdd.call(self, root);

            var start = performance.now();
            var lastClockCheck = 0;
            var hour = 10.5;

            function tick(now) {
              requestAnimationFrame(tick);
              var t = (now - start) * 0.001;
              if (now - lastClockCheck > 800) {
                hour = parseGameHour();
                lastClockCheck = now;
              }
              var dusk = computeDuskFactor(hour);
              var day = computeDayFactor(hour);

              haloA.mat.uniforms.uTime.value = t;
              haloA.mat.uniforms.uOpacity.value = dusk;
              haloB.mat.uniforms.uTime.value = t + 1.7;
              haloB.mat.uniforms.uOpacity.value = dusk;

              cloudShadows.mat.uniforms.uTime.value = t;
              cloudShadows.mat.uniforms.uStrength.value = day;

              fireflies.mat.opacity = dusk * (0.62 + 0.28 * Math.sin(t * 2.4));
              if (dusk > 0.01) {
                var fa = fireflies.geo.attributes.position.array;
                var fs = fireflies.seeds;
                for (var i = 0; i < fireflies.count; i++) {
                  var ph = fs[i * 4 + 3];
                  fa[i * 3] = fs[i * 4] + Math.sin(t * 0.65 + ph) * 0.55;
                  fa[i * 3 + 1] = fs[i * 4 + 1] + Math.sin(t * 1.15 + ph * 1.4) * 0.34;
                  fa[i * 3 + 2] = fs[i * 4 + 2] + Math.cos(t * 0.58 + ph) * 0.48;
                }
                fireflies.geo.attributes.position.needsUpdate = true;
              }

              var pa = petals.geo.attributes.position.array;
              var pm = petals.meta;
              for (var j = 0; j < petals.count; j++) {
                var spd = pm[j * 4 + 2];
                var pph = pm[j * 4 + 3];
                var y = 3.2 - ((t * spd + pph * 0.9) % 2.95);
                pa[j * 3] = pm[j * 4] + Math.sin(t * 0.9 + pph) * 0.55 - (3.2 - y) * 0.14;
                pa[j * 3 + 1] = y;
                pa[j * 3 + 2] = pm[j * 4 + 1] + Math.cos(t * 0.72 + pph) * 0.45;
              }
              petals.geo.attributes.position.needsUpdate = true;
            }
            requestAnimationFrame(tick);
          } catch (err) {
            if (window.console && console.warn) console.warn('VH v40 init skipped:', err);
          }
        }, 460);
      }
      return res;
    };
  }

  install();
})();
