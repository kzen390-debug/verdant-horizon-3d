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

  function makeRadialTexture(innerHex, midHex) {
    var c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, innerHex);
    g.addColorStop(0.45, midHex);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  function buildLanternHalo(root) {
    // Matches post lantern in stone_well_courtyard_v49.js at (-16.5 + 1.44, 2.52, 14.5)
    var lx = -15.06, ly = 2.52, lz = 14.5;
    var haloUniforms = {
      uColor: { value: new THREE.Color(0xffb85c) },
      uIntensity: { value: 0.25 }
    };
    var haloMat = new THREE.ShaderMaterial({
      uniforms: haloUniforms,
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
        'uniform vec3 uColor;',
        'uniform float uIntensity;',
        'varying vec3 vNormal;',
        'varying vec3 vViewDir;',
        'void main() {',
        '  float ndv = clamp(dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);',
        '  float glow = pow(ndv, 1.85) * 0.85 + pow(1.0 - ndv, 2.6) * 0.35;',
        '  gl_FragColor = vec4(uColor, glow * uIntensity);',
        '}'
      ].join('\n'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    var halo = new THREE.Mesh(new THREE.SphereGeometry(0.92, 18, 14), haloMat);
    halo.position.set(lx, ly, lz);
    root.add(halo);

    // Warm radial patio ground light spill
    var spillTex = makeRadialTexture('rgba(255,198,108,0.68)', 'rgba(255,165,70,0.22)');
    var spillMat = new THREE.MeshBasicMaterial({
      map: spillTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.15,
      blending: THREE.AdditiveBlending
    });
    var spill = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 3.8), spillMat);
    spill.rotation.x = -Math.PI / 2;
    spill.position.set(lx, 0.135, lz);
    root.add(spill);

    return { haloUniforms: haloUniforms, spillMat: spillMat };
  }

  function buildWellCaustics(root) {
    var uniforms = {
      uTime: { value: 0 },
      uOpacity: { value: 0.38 }
    };
    var mat = new THREE.ShaderMaterial({
      uniforms: uniforms,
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
        'varying vec2 vUv;',
        'void main() {',
        '  vec2 p = (vUv - 0.5) * 6.8;',
        '  float w1 = sin(p.x * 2.1 + uTime * 1.45) * cos(p.y * 1.9 - uTime * 1.15);',
        '  float w2 = sin((p.x + p.y) * 1.7 - uTime * 1.3) * cos((p.x - p.y) * 1.5 + uTime * 0.95);',
        '  float c = pow(clamp(0.5 + 0.5 * (w1 + w2) * 0.55, 0.0, 1.0), 3.6);',
        '  float r = length(vUv - 0.5) * 2.0;',
        '  float edge = 1.0 - smoothstep(0.75, 1.0, r);',
        '  vec3 col = mix(vec3(0.32, 0.76, 0.92), vec3(0.86, 0.98, 1.0), c);',
        '  gl_FragColor = vec4(col, c * edge * uOpacity);',
        '}'
      ].join('\n'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    var disc = new THREE.Mesh(new THREE.CircleGeometry(1.01, 24), mat);
    disc.rotation.x = -Math.PI / 2;
    disc.position.set(-16.5, 0.792, 14.5);
    root.add(disc);
    return uniforms;
  }

  function buildWellMistAndFireflies(root) {
    var cx = -16.5, cz = 14.5;
    var mistTex = makeRadialTexture('rgba(220,242,255,0.45)', 'rgba(185,222,245,0.14)');
    var mistMat = new THREE.SpriteMaterial({
      map: mistTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.35
    });
    var mist = [];
    for (var m = 0; m < 16; m++) {
      var sp = new THREE.Sprite(mistMat.clone());
      var sc = 0.45 + (m % 4) * 0.16;
      sp.scale.set(sc, sc, 1);
      root.add(sp);
      mist.push({ sprite: sp, phase: m / 16, radius: 0.15 + (m % 5) * 0.14, speed: 0.22 + (m % 3) * 0.05 });
    }

    var flyTex = makeRadialTexture('rgba(255,244,148,1.0)', 'rgba(186,238,108,0.45)');
    var flies = [];
    for (var f = 0; f < 28; f++) {
      var fm = new THREE.SpriteMaterial({
        map: flyTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.0
      });
      var fs = new THREE.Sprite(fm);
      var fsc = 0.16 + (f % 3) * 0.06;
      fs.scale.set(fsc, fsc, 1);
      root.add(fs);
      flies.push({
        sprite: fs,
        mat: fm,
        angle: (f / 28) * Math.PI * 2,
        rad: 2.1 + (f % 6) * 0.65,
        baseY: 0.55 + (f % 5) * 0.38,
        speed: 0.18 + (f % 4) * 0.05,
        pulse: f * 0.87
      });
    }
    return { cx: cx, cz: cz, mist: mist, flies: flies };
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
            if (scene.getObjectByName('VH_WellAtmosphere_v52')) return;
            var root = new THREE.Group();
            root.name = 'VH_WellAtmosphere_v52';
            var lantern = buildLanternHalo(root);
            var caustics = buildWellCaustics(root);
            var fx = buildWellMistAndFireflies(root);
            origAdd.call(scene, root);

            var t0 = performance.now();
            function tick(now) {
              requestAnimationFrame(tick);
              var t = (now - t0) * 0.001;
              var hour = parseGameHour();
              var dusk = (hour >= 18.6 || hour <= 5.8)
                ? 1.0
                : (hour > 17.0 ? (hour - 17.0) / 1.6 : (hour < 7.2 ? 1.0 - (hour - 5.8) / 1.4 : 0.0));
              var flicker = 1.0 + Math.sin(t * 5.2) * 0.07 + Math.sin(t * 11.3) * 0.03;

              // Post lantern Fresnel halo & ground spill
              lantern.haloUniforms.uIntensity.value = (0.08 + dusk * 0.66) * flicker;
              lantern.spillMat.opacity = (0.04 + dusk * 0.42) * flicker;

              // Shimmering well-water caustics
              caustics.uTime.value = t;
              caustics.uOpacity.value = 0.24 + (1.0 - dusk) * 0.26;

              // Rising cool well-mist wisps
              for (var i = 0; i < fx.mist.length; i++) {
                var p = fx.mist[i];
                var u = (t * p.speed + p.phase) % 1.0;
                var a = t * 0.55 + i * 1.3;
                p.sprite.position.set(
                  fx.cx + Math.cos(a) * p.radius * (0.6 + u * 1.1),
                  0.88 + u * 1.35,
                  fx.cz + Math.sin(a) * p.radius * (0.6 + u * 1.1)
                );
                p.sprite.material.opacity = Math.sin(u * Math.PI) * (0.14 + dusk * 0.14);
              }

              // Dusk courtyard fireflies
              for (var j = 0; j < fx.flies.length; j++) {
                var fl = fx.flies[j];
                var fa = fl.angle + t * fl.speed;
                fl.sprite.position.set(
                  fx.cx + Math.cos(fa) * fl.rad,
                  fl.baseY + Math.sin(t * 1.4 + fl.pulse) * 0.24,
                  fx.cz + Math.sin(fa) * fl.rad
                );
                var glow = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(t * 2.8 + fl.pulse)), 2.0);
                fl.mat.opacity = dusk * glow * 0.88;
              }
            }
            requestAnimationFrame(tick);
          } catch (err) {
            if (window.console && console.warn) console.warn('VH v52 init skipped:', err);
          }
        }, 760);
      }
      return res;
    };
  }

  install();
})();
