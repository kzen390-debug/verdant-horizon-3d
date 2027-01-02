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
    if (txt.indexOf('breeze') !== -1 || txt.indexOf('wind') !== -1) return 'breeze';
    return 'clear';
  }

  function computeDusk(hour) {
    if (hour >= 19.0 || hour <= 5.6) return 1.0;
    if (hour > 17.0 && hour < 19.0) return (hour - 17.0) / 2.0;
    if (hour > 5.6 && hour < 7.2) return 1.0 - (hour - 5.6) / 1.6;
    return 0.0;
  }

  function computeDay(hour) {
    if (hour >= 8.0 && hour <= 16.5) return 1.0;
    if (hour > 6.3 && hour < 8.0) return (hour - 6.3) / 1.7;
    if (hour > 16.5 && hour < 18.5) return 1.0 - (hour - 16.5) / 2.0;
    return 0.0;
  }

  function computeGolden(hour) {
    var m = (hour >= 5.8 && hour <= 8.8) ? Math.sin(((hour - 5.8) / 3.0) * Math.PI) : 0.0;
    var e = (hour >= 16.2 && hour <= 19.0) ? Math.sin(((hour - 16.2) / 2.8) * Math.PI) : 0.0;
    return Math.max(m, e);
  }

  function makeSoftDotTexture(r, g, b) {
    var c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    var ctx = c.getContext('2d');
    var grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0.0, 'rgba(' + r + ',' + g + ',' + b + ',0.95)');
    grad.addColorStop(0.42, 'rgba(' + r + ',' + g + ',' + b + ',0.42)');
    grad.addColorStop(1.0, 'rgba(' + r + ',' + g + ',' + b + ',0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  function makeCloudTexture() {
    var c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    var ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 128);
    var puffs = [
      [70, 68, 46, 0.36], [108, 54, 52, 0.44], [150, 60, 48, 0.40],
      [186, 70, 40, 0.32], [128, 76, 56, 0.28]
    ];
    for (var i = 0; i < puffs.length; i++) {
      var p = puffs[i];
      var g = ctx.createRadialGradient(p[0], p[1], 4, p[0], p[1], p[2]);
      g.addColorStop(0, 'rgba(255,255,255,' + p[3] + ')');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p[0], p[1], p[2], 0, Math.PI * 2);
      ctx.fill();
    }
    return new THREE.CanvasTexture(c);
  }

  function buildApiaryLanternHalo(root) {
    var haloMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0.0 },
        uColor: { value: new THREE.Color(0xffc970) }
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
        '  float f = pow(1.0 - max(dot(vNormal, vViewDir), 0.0), 2.0);',
        '  float pulse = 0.88 + 0.12 * sin(uTime * 3.9 + sin(uTime * 8.3));',
        '  float a = (0.42 * (1.0 - f) + 0.16 * f) * uOpacity * pulse;',
        '  gl_FragColor = vec4(uColor, a);',
        '}'
      ].join('\n'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    var halo = new THREE.Mesh(new THREE.SphereGeometry(0.95, 16, 12), haloMat);
    halo.position.set(-15.95, 2.28, -13.42);
    root.add(halo);

    var spillMat = new THREE.MeshBasicMaterial({
      map: makeSoftDotTexture(255, 198, 112),
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    var spill = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.8), spillMat);
    spill.rotation.x = -Math.PI / 2;
    spill.position.set(-16.1, 0.34, -13.6);
    root.add(spill);

    return { haloMat: haloMat, spillMat: spillMat };
  }

  function buildCloudLayer(root) {
    var tex = makeCloudTexture();
    var clouds = [];
    var specs = [
      { x: -32, y: 34, z: -26, w: 38, d: 20, spd: 0.65 },
      { x: 14, y: 37, z: -34, w: 46, d: 24, spd: 0.48 },
      { x: -8, y: 33, z: 18, w: 42, d: 22, spd: 0.56 },
      { x: 34, y: 38, z: 10, w: 40, d: 20, spd: 0.42 }
    ];
    for (var i = 0; i < specs.length; i++) {
      var sp = specs[i];
      var mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        color: 0xffffff
      });
      var m = new THREE.Mesh(new THREE.PlaneGeometry(sp.w, sp.d), mat);
      m.rotation.x = Math.PI / 2;
      m.position.set(sp.x, sp.y, sp.z);
      root.add(m);
      clouds.push({ mesh: m, mat: mat, baseX: sp.x, spd: sp.spd });
    }
    return clouds;
  }

  function buildPollenMotes(root) {
    var count = 42;
    var pos = new Float32Array(count * 3);
    var seeds = new Float32Array(count * 4);
    for (var i = 0; i < count; i++) {
      var x = -23.0 + ((i * 53.7) % 100) / 100 * 11.0;
      var y = 0.4 + ((i * 29.3) % 100) / 100 * 2.2;
      var z = -17.8 + ((i * 71.1) % 100) / 100 * 8.4;
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
      seeds[i * 4] = x;
      seeds[i * 4 + 1] = y;
      seeds[i * 4 + 2] = z;
      seeds[i * 4 + 3] = i * 0.91;
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    var mat = new THREE.PointsMaterial({
      map: makeSoftDotTexture(255, 232, 148),
      size: 0.16,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    root.add(new THREE.Points(geo, mat));
    return { geo: geo, mat: mat, seeds: seeds, count: count };
  }

  function buildCloverFireflies(root) {
    var count = 24;
    var pos = new Float32Array(count * 3);
    var seeds = new Float32Array(count * 4);
    for (var i = 0; i < count; i++) {
      var x = -22.5 + ((i * 61.9) % 100) / 100 * 10.2;
      var y = 0.55 + ((i * 19.7) % 100) / 100 * 1.9;
      var z = -17.2 + ((i * 43.3) % 100) / 100 * 7.6;
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
      seeds[i * 4] = x;
      seeds[i * 4 + 1] = y;
      seeds[i * 4 + 2] = z;
      seeds[i * 4 + 3] = i * 1.37;
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    var mat = new THREE.PointsMaterial({
      map: makeSoftDotTexture(228, 255, 132),
      size: 0.24,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    root.add(new THREE.Points(geo, mat));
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
            if (scene.getObjectByName('VH_ApiaryAtmosphere_v48')) return;
            var root = new THREE.Group();
            root.name = 'VH_ApiaryAtmosphere_v48';
            var lantern = buildApiaryLanternHalo(root);
            var clouds = buildCloudLayer(root);
            var pollen = buildPollenMotes(root);
            var flies = buildCloverFireflies(root);
            origAdd.call(scene, root);

            var t0 = performance.now();
            var colDay = new THREE.Color(0xffffff);
            var colGold = new THREE.Color(0xffd7b3);
            var colRain = new THREE.Color(0x9aa6b4);
            var colNight = new THREE.Color(0x4b5c78);
            var workCol = new THREE.Color();

            function tick(now) {
              requestAnimationFrame(tick);
              var t = (now - t0) * 0.001;
              var hour = parseGameHour();
              var wx = getWeatherKind();
              var dusk = computeDusk(hour);
              var day = computeDay(hour);
              var gold = computeGolden(hour);

              lantern.haloMat.uniforms.uTime.value = t;
              lantern.haloMat.uniforms.uOpacity.value = dusk;
              lantern.spillMat.opacity = dusk * (0.26 + 0.04 * Math.sin(t * 3.7));

              workCol.copy(colDay).lerp(colNight, dusk * 0.85).lerp(colGold, gold * 0.65);
              if (wx === 'rain') workCol.lerp(colRain, 0.72);
              for (var c = 0; c < clouds.length; c++) {
                var cl = clouds[c];
                var wrap = ((cl.baseX + t * cl.spd + 60) % 120) - 60;
                cl.mesh.position.x = wrap;
                cl.mat.color.copy(workCol);
                cl.mat.opacity = wx === 'rain' ? 0.68 : (0.46 - dusk * 0.14);
              }

              pollen.mat.opacity = (wx === 'rain' ? 0.0 : day * 0.58);
              if (pollen.mat.opacity > 0.02) {
                var pa = pollen.geo.attributes.position.array;
                var ps = pollen.seeds;
                for (var i = 0; i < pollen.count; i++) {
                  var ph = ps[i * 4 + 3];
                  pa[i * 3] = ps[i * 4] + Math.sin(t * 0.45 + ph) * 0.65;
                  pa[i * 3 + 1] = ps[i * 4 + 1] + Math.sin(t * 0.78 + ph * 1.2) * 0.25;
                  pa[i * 3 + 2] = ps[i * 4 + 2] + Math.cos(t * 0.39 + ph) * 0.52;
                }
                pollen.geo.attributes.position.needsUpdate = true;
              }

              flies.mat.opacity = dusk * (0.62 + 0.26 * Math.sin(t * 2.5));
              if (dusk > 0.02) {
                var fa = flies.geo.attributes.position.array;
                var fs = flies.seeds;
                for (var j = 0; j < flies.count; j++) {
                  var fph = fs[j * 4 + 3];
                  fa[j * 3] = fs[j * 4] + Math.sin(t * 0.62 + fph) * 0.58;
                  fa[j * 3 + 1] = fs[j * 4 + 1] + Math.sin(t * 1.18 + fph * 1.3) * 0.32;
                  fa[j * 3 + 2] = fs[j * 4 + 2] + Math.cos(t * 0.54 + fph) * 0.48;
                }
                flies.geo.attributes.position.needsUpdate = true;
              }
            }
            requestAnimationFrame(tick);
          } catch (err) {
            if (window.console && console.warn) console.warn('VH v48 init skipped:', err);
          }
        }, 620);
      }
      return res;
    };
  }

  install();
})();
