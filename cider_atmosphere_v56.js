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

  function buildEaveLanternFX(g) {
    // Matches eave lantern in cider_press_yard_v53.js at local (1.85, 2.44, 1.78)
    var lx = 1.85, ly = 2.44, lz = 1.78;
    var haloUniforms = {
      uColor: { value: new THREE.Color(0xffb24d) },
      uIntensity: { value: 0.2 }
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

    var halo = new THREE.Mesh(new THREE.SphereGeometry(0.88, 18, 14), haloMat);
    halo.position.set(lx, ly, lz);
    g.add(halo);

    // Warm radial spill onto raised flagstone deck (top Y = 0.14)
    var deckSpillTex = makeRadialTexture('rgba(255,194,98,0.72)', 'rgba(255,148,58,0.24)');
    var deckSpillMat = new THREE.MeshBasicMaterial({
      map: deckSpillTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.12,
      blending: THREE.AdditiveBlending
    });
    var deckSpill = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), deckSpillMat);
    deckSpill.rotation.x = -Math.PI / 2;
    deckSpill.position.set(1.42, 0.148, 1.32);
    g.add(deckSpill);

    // Softer outer spill onto the surrounding meadow edge
    var groundSpillMat = new THREE.MeshBasicMaterial({
      map: deckSpillTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.08,
      blending: THREE.AdditiveBlending
    });
    var groundSpill = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), groundSpillMat);
    groundSpill.rotation.x = -Math.PI / 2;
    groundSpill.position.set(lx + 0.3, 0.032, lz + 0.35);
    g.add(groundSpill);

    return { haloUniforms: haloUniforms, deckSpillMat: deckSpillMat, groundSpillMat: groundSpillMat };
  }

  function buildGoldenHourBeam(g) {
    var beamUniforms = {
      uColor: { value: new THREE.Color(0xffd27f) },
      uOpacity: { value: 0.0 }
    };
    var beamMat = new THREE.ShaderMaterial({
      uniforms: beamUniforms,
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
        '  float edgeX = sin(vUv.x * 3.14159265);',
        '  float fadeY = smoothstep(0.0, 0.28, vUv.y) * (1.0 - smoothstep(0.7, 1.0, vUv.y));',
        '  float alpha = pow(max(edgeX, 0.0), 1.6) * fadeY * uOpacity;',
        '  gl_FragColor = vec4(uColor, alpha);',
        '}'
      ].join('\n'),
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    });

    var beam = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4.2), beamMat);
    beam.position.set(-0.9, 1.85, 1.55);
    beam.rotation.set(-0.48, 0.42, 0.22);
    g.add(beam);

    return beamUniforms;
  }

  function buildOrchardParticles(g) {
    // 14 subtle warm cider aroma wisps rising near the screw press
    var wispTex = makeRadialTexture('rgba(255,222,166,0.34)', 'rgba(240,185,112,0.10)');
    var wisps = [];
    for (var w = 0; w < 14; w++) {
      var wm = new THREE.SpriteMaterial({
        map: wispTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.22
      });
      var ws = new THREE.Sprite(wm);
      var wsc = 0.36 + (w % 4) * 0.14;
      ws.scale.set(wsc, wsc, 1);
      g.add(ws);
      wisps.push({
        sprite: ws,
        mat: wm,
        phase: w / 14,
        radius: 0.18 + (w % 5) * 0.11,
        speed: 0.18 + (w % 3) * 0.05
      });
    }

    // 34 golden apple-orchard sun-motes drifting under and around the pavilion
    var moteTex = makeRadialTexture('rgba(255,232,148,0.92)', 'rgba(255,198,96,0.34)');
    var motes = [];
    for (var m = 0; m < 34; m++) {
      var mm = new THREE.SpriteMaterial({
        map: moteTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.0
      });
      var ms = new THREE.Sprite(mm);
      var msc = 0.08 + (m % 3) * 0.04;
      ms.scale.set(msc, msc, 1);
      g.add(ms);
      motes.push({
        sprite: ms,
        mat: mm,
        bx: ((m * 17) % 100) / 100 * 6.8 - 3.4,
        by: 0.75 + ((m * 29) % 100) / 100 * 2.15,
        bz: ((m * 43) % 100) / 100 * 5.8 - 2.9,
        phase: m * 0.63,
        speed: 0.28 + (m % 4) * 0.07
      });
    }

    // 26 dusk fireflies orbiting the cider-yard perimeter
    var flyTex = makeRadialTexture('rgba(255,242,138,1.0)', 'rgba(208,236,92,0.44)');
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
        radX: 2.9 + (f % 5) * 0.62,
        radZ: 2.4 + (f % 4) * 0.58,
        baseY: 0.55 + (f % 5) * 0.4,
        speed: 0.16 + (f % 4) * 0.045,
        pulse: f * 0.94
      });
    }

    return { wisps: wisps, motes: motes, flies: flies };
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
            if (scene.getObjectByName('VH_CiderAtmosphere_v56')) return;
            var root = new THREE.Group();
            root.name = 'VH_CiderAtmosphere_v56';
            var g = new THREE.Group();
            g.position.set(17.5, 0, -14.5);
            g.rotation.y = -0.35;
            root.add(g);

            var lantern = buildEaveLanternFX(g);
            var beam = buildGoldenHourBeam(g);
            var fx = buildOrchardParticles(g);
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
              var goldenMorning = Math.max(0, 1.0 - Math.abs(hour - 8.6) / 1.9);
              var goldenEvening = Math.max(0, 1.0 - Math.abs(hour - 16.9) / 1.8);
              var golden = Math.max(goldenMorning, goldenEvening);
              var flicker = 1.0 + Math.sin(t * 4.9) * 0.075 + Math.sin(t * 10.7) * 0.032;

              // Hanging eave lantern Fresnel halo & deck/ground spills
              lantern.haloUniforms.uIntensity.value = (0.09 + dusk * 0.68) * flicker;
              lantern.deckSpillMat.opacity = (0.04 + dusk * 0.40) * flicker;
              lantern.groundSpillMat.opacity = (0.02 + dusk * 0.24) * flicker;

              // Golden-hour slanted sunbeam under pavilion eaves
              beam.uOpacity.value = golden * 0.16;

              // Rising warm cider aroma wisps near screw press (-0.45, y, 0.05)
              for (var i = 0; i < fx.wisps.length; i++) {
                var p = fx.wisps[i];
                var u = (t * p.speed + p.phase) % 1.0;
                var a = t * 0.48 + i * 1.45;
                p.sprite.position.set(
                  -0.45 + Math.cos(a) * p.radius * (0.5 + u * 1.2),
                  0.68 + u * 1.55,
                  0.05 + Math.sin(a) * p.radius * (0.5 + u * 1.2)
                );
                p.mat.opacity = Math.sin(u * Math.PI) * (0.12 + golden * 0.08 + dusk * 0.06);
              }

              // Golden orchard pollen / sun-motes (brightest during day & golden hour)
              for (var k = 0; k < fx.motes.length; k++) {
                var mo = fx.motes[k];
                mo.sprite.position.set(
                  mo.bx + Math.sin(t * mo.speed + mo.phase) * 0.36,
                  mo.by + Math.cos(t * mo.speed * 0.8 + mo.phase) * 0.22,
                  mo.bz + Math.cos(t * mo.speed * 0.65 + mo.phase * 1.2) * 0.32
                );
                var twinkle = 0.45 + 0.55 * Math.sin(t * 1.9 + mo.phase);
                mo.mat.opacity = (daylight * 0.48 + golden * 0.28) * twinkle;
              }

              // Dusk fireflies orbiting the cider-yard perimeter
              for (var j = 0; j < fx.flies.length; j++) {
                var fl = fx.flies[j];
                var fa = fl.angle + t * fl.speed;
                fl.sprite.position.set(
                  Math.cos(fa) * fl.radX,
                  fl.baseY + Math.sin(t * 1.35 + fl.pulse) * 0.26,
                  Math.sin(fa) * fl.radZ
                );
                var glow = 0.32 + 0.68 * Math.pow(Math.max(0, Math.sin(t * 2.6 + fl.pulse)), 2.0);
                fl.mat.opacity = dusk * glow * 0.9;
              }
            }
            requestAnimationFrame(tick);
          } catch (err) {
            if (window.console && console.warn) console.warn('VH v56 init skipped:', err);
          }
        }, 780);
      }
      return res;
    };
  }

  install();
})();
