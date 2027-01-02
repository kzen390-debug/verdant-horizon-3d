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
    g.addColorStop(0.42, midHex);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  function buildLanternAndHearthFX(g) {
    // Matches hanging lantern in stone_bakery_oven_v57.js at local (1.95, 2.50, 1.85)
    var lx = 1.95, ly = 2.50, lz = 1.85;
    var haloUniforms = {
      uColor: { value: new THREE.Color(0xffb454) },
      uIntensity: { value: 0.22 }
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
        '  float core = pow(ndv, 1.9) * 0.88;',
        '  float rim = pow(1.0 - ndv, 2.5) * 0.38;',
        '  gl_FragColor = vec4(uColor, (core + rim) * uIntensity);',
        '}'
      ].join('\n'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    var halo = new THREE.Mesh(new THREE.SphereGeometry(0.92, 18, 14), haloMat);
    halo.position.set(lx, ly, lz);
    g.add(halo);

    // Warm lantern spill on raised cobble terrace (top Y = 0.16)
    var lanternSpillTex = makeRadialTexture('rgba(255,198,104,0.72)', 'rgba(255,148,54,0.22)');
    var lanternSpillMat = new THREE.MeshBasicMaterial({
      map: lanternSpillTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.14,
      blending: THREE.AdditiveBlending
    });
    var lanternSpill = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 3.5), lanternSpillMat);
    lanternSpill.rotation.x = -Math.PI / 2;
    lanternSpill.position.set(1.55, 0.168, 1.38);
    g.add(lanternSpill);

    // Pulsing brick hearth-mouth firelight spill across front cobble apron
    var hearthSpillTex = makeRadialTexture('rgba(255,134,42,0.82)', 'rgba(232,88,24,0.26)');
    var hearthSpillMat = new THREE.MeshBasicMaterial({
      map: hearthSpillTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.28,
      blending: THREE.AdditiveBlending
    });
    var hearthSpill = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.9), hearthSpillMat);
    hearthSpill.rotation.x = -Math.PI / 2;
    hearthSpill.position.set(-1.12, 0.169, 0.92);
    g.add(hearthSpill);

    return {
      haloUniforms: haloUniforms,
      lanternSpillMat: lanternSpillMat,
      hearthSpillMat: hearthSpillMat
    };
  }

  function buildParticles(g) {
    // 18 rising hearth ember sparks near oven mouth (-1.12, 1.42, 0.26)
    var sparkTex = makeRadialTexture('rgba(255,214,96,1.0)', 'rgba(255,108,32,0.48)');
    var sparks = [];
    for (var s = 0; s < 18; s++) {
      var sm = new THREE.SpriteMaterial({
        map: sparkTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.0
      });
      var sp = new THREE.Sprite(sm);
      var ssc = 0.08 + (s % 3) * 0.035;
      sp.scale.set(ssc, ssc, 1);
      g.add(sp);
      sparks.push({
        sprite: sp,
        mat: sm,
        phase: s / 18,
        spreadX: ((s * 23) % 100) / 100 * 0.72 - 0.36,
        spreadZ: ((s * 37) % 100) / 100 * 0.56 - 0.28,
        speed: 0.38 + (s % 4) * 0.09
      });
    }

    // 28 warm sunlit flour/dust motes drifting inside the bakery pavilion
    var moteTex = makeRadialTexture('rgba(255,244,218,0.88)', 'rgba(248,220,168,0.3)');
    var motes = [];
    for (var m = 0; m < 28; m++) {
      var mm = new THREE.SpriteMaterial({
        map: moteTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.0
      });
      var ms = new THREE.Sprite(mm);
      var msc = 0.075 + (m % 3) * 0.035;
      ms.scale.set(msc, msc, 1);
      g.add(ms);
      motes.push({
        sprite: ms,
        mat: mm,
        bx: ((m * 19) % 100) / 100 * 5.2 - 2.6,
        by: 0.85 + ((m * 31) % 100) / 100 * 1.9,
        bz: ((m * 47) % 100) / 100 * 4.0 - 2.0,
        phase: m * 0.71,
        speed: 0.26 + (m % 4) * 0.06
      });
    }

    // 26 West Meadow dusk fireflies orbiting the bakery perimeter
    var flyTex = makeRadialTexture('rgba(255,242,138,1.0)', 'rgba(202,238,94,0.44)');
    var flies = [];
    for (var f = 0; f < 26; f++) {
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
      g.add(fs);
      flies.push({
        sprite: fs,
        mat: fm,
        angle: (f / 26) * Math.PI * 2,
        radX: 3.3 + (f % 5) * 0.62,
        radZ: 2.7 + (f % 4) * 0.56,
        baseY: 0.52 + (f % 5) * 0.38,
        speed: 0.17 + (f % 4) * 0.045,
        pulse: f * 0.91
      });
    }

    return { sparks: sparks, motes: motes, flies: flies };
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
            if (scene.getObjectByName('VH_BakeryAtmosphere_v60')) return;
            var root = new THREE.Group();
            root.name = 'VH_BakeryAtmosphere_v60';
            var g = new THREE.Group();
            g.position.set(-24.5, 0, -0.5);
            g.rotation.y = 1.45;
            root.add(g);

            var fxLight = buildLanternAndHearthFX(g);
            var fx = buildParticles(g);
            origAdd.call(scene, root);

            var t0 = performance.now();
            function tick(now) {
              requestAnimationFrame(tick);
              var t = (now - t0) * 0.001;
              var hour = parseGameHour();
              var dusk = (hour >= 18.6 || hour <= 5.8)
                ? 1.0
                : (hour > 17.0 ? (hour - 17.0) / 1.6 : (hour < 7.2 ? 1.0 - (hour - 5.8) / 1.4 : 0.0));
              var daylight = 1.0 - dusk;
              var flicker = 1.0 + Math.sin(t * 5.1) * 0.08 + Math.sin(t * 11.7) * 0.035;
              var hearthPulse = 1.0 + Math.sin(t * 6.4) * 0.14 + Math.cos(t * 9.3) * 0.06;

              fxLight.haloUniforms.uIntensity.value = (0.09 + dusk * 0.7) * flicker;
              fxLight.lanternSpillMat.opacity = (0.04 + dusk * 0.42) * flicker;
              fxLight.hearthSpillMat.opacity = (0.14 + dusk * 0.46) * hearthPulse;

              // Rising hearth ember sparks
              for (var s = 0; s < fx.sparks.length; s++) {
                var sp = fx.sparks[s];
                var u = (t * sp.speed + sp.phase) % 1.0;
                sp.sprite.position.set(
                  -1.12 + sp.spreadX * (0.5 + u * 1.1) + Math.sin(t * 2.4 + s) * 0.08,
                  1.36 + u * 1.45,
                  0.26 + sp.spreadZ * (0.4 + u * 1.0)
                );
                sp.mat.opacity = Math.sin(u * Math.PI) * (0.42 + dusk * 0.5);
              }

              // Warm sunlit flour motes inside pavilion
              for (var m = 0; m < fx.motes.length; m++) {
                var mo = fx.motes[m];
                mo.sprite.position.set(
                  mo.bx + Math.sin(t * mo.speed + mo.phase) * 0.28,
                  mo.by + Math.cos(t * mo.speed * 0.85 + mo.phase) * 0.18,
                  mo.bz + Math.cos(t * mo.speed * 0.7 + mo.phase * 1.1) * 0.24
                );
                var twinkle = 0.45 + 0.55 * Math.sin(t * 1.8 + mo.phase);
                mo.mat.opacity = (daylight * 0.36 + 0.12) * twinkle;
              }

              // Dusk fireflies orbiting the bakery yard
              for (var j = 0; j < fx.flies.length; j++) {
                var fl = fx.flies[j];
                var fa = fl.angle + t * fl.speed;
                fl.sprite.position.set(
                  Math.cos(fa) * fl.radX,
                  fl.baseY + Math.sin(t * 1.4 + fl.pulse) * 0.24,
                  Math.sin(fa) * fl.radZ
                );
                var glow = 0.32 + 0.68 * Math.pow(Math.max(0, Math.sin(t * 2.7 + fl.pulse)), 2.0);
                fl.mat.opacity = dusk * glow * 0.9;
              }
            }
            requestAnimationFrame(tick);
          } catch (err) {
            if (window.console && console.warn) console.warn('VH v60 init skipped:', err);
          }
        }, 840);
      }
      return res;
    };
  }

  install();
})();
