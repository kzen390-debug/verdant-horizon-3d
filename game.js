(() => {
  'use strict';

  const ICONS = {
    bolt: '<svg class="svg-ic" viewBox="0 0 24 24"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>',
    drop: '<svg class="svg-ic" viewBox="0 0 24 24"><path d="M12 2.7l5.6 5.6a8 8 0 11-11.2 0L12 2.7z"/></svg>',
    town: '<svg class="svg-ic" viewBox="0 0 24 24"><path d="M3 21h18M5 21V10l7-6 7 6v11M9 21v-6h6v6"/></svg>',
    home: '<svg class="svg-ic" viewBox="0 0 24 24"><path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/></svg>',
    cart: '<svg class="svg-ic" viewBox="0 0 24 24"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.4 12.2a2 2 0 002 1.6h9.2a2 2 0 002-1.6L22 7H6"/></svg>',
    moon: '<svg class="svg-ic" viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/></svg>',
    gear: '<svg class="svg-ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 00.3 1.8l.1.1a2 2 0 01-2.8 2.8l-.1-.1a1.6 1.6 0 00-1.8-.3 1.6 1.6 0 00-1 1.5V21a2 2 0 01-4 0v-.1a1.6 1.6 0 00-1-1.5 1.6 1.6 0 00-1.8.3l-.1.1a2 2 0 01-2.8-2.8l.1-.1a1.6 1.6 0 00.3-1.8 1.6 1.6 0 00-1.5-1H3a2 2 0 010-4h.1a1.6 1.6 0 001.5-1 1.6 1.6 0 00-.3-1.8l-.1-.1a2 2 0 012.8-2.8l.1.1a1.6 1.6 0 001.8.3H9a1.6 1.6 0 001-1.5V3a2 2 0 014 0v.1a1.6 1.6 0 001 1.5 1.6 1.6 0 001.8-.3l.1-.1a2 2 0 012.8 2.8l-.1.1a1.6 1.6 0 00-.3 1.8V9a1.6 1.6 0 001.5 1H21a2 2 0 010 4h-.1a1.6 1.6 0 00-1.5 1z"/></svg>',
    hoe: '<svg class="svg-ic lg" viewBox="0 0 24 24"><path d="M14 4l6 6M4 20L17 7M12 6l4-4 6 6-4 4"/></svg>',
    sprout: '<svg class="svg-ic lg" viewBox="0 0 24 24"><path d="M12 21V9M12 9c0-4 3-6 7-6 0 4-3 6-7 6zM12 13c0-3.5-2.5-5.5-6-5.5 0 3.5 2.5 5.5 6 5.5z"/></svg>',
    axe: '<svg class="svg-ic lg" viewBox="0 0 24 24"><path d="M4 20L15 9M14 4c3 0 6 2 6 5l-5 4-4-4 3-5z"/></svg>'
  };
  document.querySelectorAll('.ic-slot').forEach(el => {
    const key = el.getAttribute('data-ic');
    if (ICONS[key]) el.innerHTML = ICONS[key];
  });

  const showToast = msg => {
    const area = document.getElementById('toast-area');
    if (!area) return;
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
    area.appendChild(t); setTimeout(() => t.remove(), 3400);
  };
  window.addEventListener('error', e => showToast('Error: ' + (e.message || 'script error')));

  const lerpAngle = (a, b, t) => {
    let d = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    return a + d * t;
  };
  const smoothstep = (e0, e1, x) => {
    const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  };

  const state = {
    day: 1, timeMinutes: 9 * 60 + 30, gold: 120, energy: 100, maxEnergy: 100,
    water: 20, maxWater: 20, activeTool: 0, activeSeedIdx: 0,
    seeds: { turnip: 6, strawberry: 2, corn: 0, pumpkin: 0 },
    friendship: { clara: 1, bram: 1, milo: 1, tessa: 1 }, miloGiftDay: 0,
    player: { x: 13.0, z: 0.8, yaw: 1.35, vx: 0, vz: 0, speed: 6.4, walkCycle: 0, swing: 0, swingDur: 0.38 }
  };
  const CROPS = {
    turnip: { name: 'Turnip', cost: 15, sell: 38 },
    strawberry: { name: 'Strawberry', cost: 35, sell: 68 },
    corn: { name: 'Corn', cost: 50, sell: 120 },
    pumpkin: { name: 'Pumpkin', cost: 85, sell: 230 }
  };
  const CROP_KEYS = Object.keys(CROPS);

  function updateHUD() {
    const h = Math.floor(state.timeMinutes / 60) % 24, m = Math.floor(state.timeMinutes % 60);
    document.getElementById('day-time').textContent = `Day ${state.day} • ${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;
    document.getElementById('gold-val').textContent = `${state.gold} G`;
    document.getElementById('energy-val').textContent = Math.round(state.energy);
    document.getElementById('energy-bar').style.width = `${(state.energy / state.maxEnergy) * 100}%`;
    document.getElementById('water-val').textContent = `${state.water}/${state.maxWater}`;
    document.getElementById('water-bar').style.width = `${(state.water / state.maxWater) * 100}%`;
    const ck = CROP_KEYS[state.activeSeedIdx];
    document.getElementById('seed-name').textContent = CROPS[ck].name;
    document.getElementById('seed-count').textContent = state.seeds[ck];
    document.getElementById('biome-pill').textContent = Math.hypot(state.player.x - 21, state.player.z) < 12 ? 'Oakhaven Town' : 'Homestead Valley';
  }
  function openMarket() {
    const body = document.getElementById('market-body');
    body.innerHTML = CROP_KEYS.map(k => `<div class="shop-row"><span>${CROPS[k].name} Seeds (${state.seeds[k]})</span><button class="btn-primary" data-buy="${k}">Buy ${CROPS[k].cost} G</button></div>`).join('');
    body.querySelectorAll('[data-buy]').forEach(btn => btn.onclick = () => {
      const k = btn.dataset.buy;
      if (state.gold < CROPS[k].cost) { showToast('Not enough gold!'); return; }
      state.gold -= CROPS[k].cost; state.seeds[k]++; updateHUD(); openMarket();
    });
    document.getElementById('market-modal').classList.add('open');
  }
  function openNpc(n) {
    document.getElementById('npc-modal-title').textContent = n.name;
    document.getElementById('npc-role').textContent = n.role;
    document.getElementById('npc-hearts').textContent = '♥'.repeat(Math.min(5, state.friendship[n.id]));
    document.getElementById('npc-line').textContent = n.line;
    const act = document.getElementById('npc-actions'); act.innerHTML = '';
    if (n.id === 'clara') {
      const b = document.createElement('button'); b.className = 'btn-primary'; b.textContent = 'Open Seed Shop';
      b.onclick = () => { document.getElementById('npc-modal').classList.remove('open'); openMarket(); }; act.appendChild(b);
    }
    if (n.id === 'milo' && state.miloGiftDay !== state.day) {
      const b = document.createElement('button'); b.className = 'btn-primary'; b.textContent = 'Claim Croissant (+40 Energy)';
      b.onclick = () => { state.miloGiftDay = state.day; state.energy = Math.min(state.maxEnergy, state.energy + 40); showToast('+40 Energy from Milo!'); updateHUD(); b.remove(); }; act.appendChild(b);
    }
    document.getElementById('npc-modal').classList.add('open');
  }

  // Wire UI early before WebGL init
  const keys = {};
  let npcs = [], buildGrassFn = () => {}, rendererRef = null;
  const GFX = [{ name: 'Medium', dpr: 1.2, blades: 2600 }, { name: 'High', dpr: 1.6, blades: 4400 }, { name: 'Ultra', dpr: 2.0, blades: 6200 }];
  let gfxIdx = 1;

  function doAction() {
    const near = npcs.find(n => Math.hypot(n.x - state.player.x, n.z - state.player.z) < 3.4);
    if (near) { openNpc(near); return; }
    state.player.swing = state.player.swingDur;
    if (Math.hypot(state.player.x - 21, state.player.z) < 4.5 && state.activeTool === 2) {
      state.water = state.maxWater; showToast('Watering can refilled at fountain!'); updateHUD(); return;
    }
  }
  window.addEventListener('keydown', e => {
    keys[e.code] = true;
    if (e.code === 'KeyT') { state.player.x = 16.0; state.player.z = 2.0; showToast('Arrived in Oakhaven Town'); updateHUD(); }
    if (e.code === 'KeyH') { state.player.x = 0; state.player.z = -3.0; showToast('Returned Home'); updateHUD(); }
    if (e.code === 'KeyM') openMarket();
    if (e.code === 'Space') doAction();
  });
  window.addEventListener('keyup', e => { keys[e.code] = false; });
  document.getElementById('btn-town').onclick = () => { state.player.x = 16.0; state.player.z = 2.0; showToast('Oakhaven Town'); updateHUD(); };
  document.getElementById('btn-home').onclick = () => { state.player.x = 0; state.player.z = -3.0; showToast('Homestead'); updateHUD(); };
  document.getElementById('btn-market').onclick = openMarket;
  document.getElementById('btn-sleep').onclick = () => { state.day++; state.timeMinutes = 6 * 60; state.energy = state.maxEnergy; state.water = state.maxWater; showToast(`Day ${state.day} — Morning!`); updateHUD(); };
  document.getElementById('btn-gfx').onclick = () => {
    gfxIdx = (gfxIdx + 1) % GFX.length;
    if (rendererRef) rendererRef.setPixelRatio(Math.min(window.devicePixelRatio || 1, GFX[gfxIdx].dpr));
    buildGrassFn(); showToast(`Graphics: ${GFX[gfxIdx].name}`);
  };
  document.getElementById('npc-close').onclick = () => document.getElementById('npc-modal').classList.remove('open');
  document.getElementById('market-close').onclick = () => document.getElementById('market-modal').classList.remove('open');
  document.getElementById('seed-cycle-btn').onclick = () => { state.activeSeedIdx = (state.activeSeedIdx + 1) % CROP_KEYS.length; updateHUD(); };
  document.querySelectorAll('.slot').forEach(btn => btn.onclick = () => {
    document.querySelectorAll('.slot').forEach(s => s.classList.remove('active')); btn.classList.add('active');
    state.activeTool = Number(btn.dataset.tool);
  });

  let joyX = 0, joyY = 0;
  const joy = document.getElementById('touch-joystick'), knob = document.getElementById('touch-knob');
  joy.addEventListener('touchmove', e => {
    const r = joy.getBoundingClientRect(), t = e.touches[0];
    const dx = Math.max(-32, Math.min(32, t.clientX - (r.left + r.width / 2)));
    const dy = Math.max(-32, Math.min(32, t.clientY - (r.top + r.height / 2)));
    knob.style.transform = `translate(${dx}px,${dy}px)`; joyX = dx / 32; joyY = dy / 32; e.preventDefault();
  }, { passive: false });
  joy.addEventListener('touchend', () => { knob.style.transform = ''; joyX = joyY = 0; });
  document.getElementById('touch-action-btn').onclick = doAction;
  updateHUD();

  // Initialize Three.js v5.0 High-Graphics Shaders & Articulated Rigs
  try {
    if (typeof THREE === 'undefined') throw new Error('Three.js failed to load');
    const hash2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123; return s - Math.floor(s); };
    const vNoise = (x, y) => {
      const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
      const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
      return hash2(xi, yi) + (hash2(xi + 1, yi) - hash2(xi, yi)) * u + (hash2(xi, yi + 1) - hash2(xi, yi)) * v + (hash2(xi, yi) - hash2(xi + 1, yi) - hash2(xi, yi + 1) + hash2(xi + 1, yi + 1)) * u * v;
    };
    const fbm = (x, y) => vNoise(x, y) * 0.5 + vNoise(x * 2, y * 2) * 0.25 + vNoise(x * 4, y * 4) * 0.125;
    function makeTex(size, draw, rx = 1, ry = 1, srgb = true) {
      const c = document.createElement('canvas'); c.width = c.height = size;
      draw(c.getContext('2d'), size);
      const t = new THREE.CanvasTexture(c);
      t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
      if (srgb) t.encoding = THREE.sRGBEncoding;
      return t;
    }
    function noisePass(ctx, s, scale, alpha) {
      const img = ctx.getImageData(0, 0, s, s), d = img.data;
      for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
        const m = 1 - alpha + fbm(x / scale, y / scale) * alpha * 1.9 + (Math.random() - 0.5) * alpha * 0.32;
        const i = (y * s + x) * 4;
        d[i] = Math.max(0, Math.min(255, d[i] * m)); d[i + 1] = Math.max(0, Math.min(255, d[i + 1] * m)); d[i + 2] = Math.max(0, Math.min(255, d[i + 2] * m));
      }
      ctx.putImageData(img, 0, 0);
    }
    function rrect(ctx, x, y, w, h, r) {
      ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
    }

    const TEX = {
      cobble: makeTex(256, (ctx, s) => {
        ctx.fillStyle = '#4c493f'; ctx.fillRect(0, 0, s, s);
        for (let r = 0; r < 8; r++) {
          const ox = (r % 2) * 16;
          for (let c = -1; c < 9; c++) {
            const b = 108 + Math.floor(Math.random() * 44), w = Math.floor(Math.random() * 14) - 6;
            ctx.fillStyle = `rgb(${b + w},${b - 4},${b - 13})`; rrect(ctx, c * 32 + ox + 2.5, r * 32 + 2.5, 27, 27, 6); ctx.fill();
            if (Math.random() < 0.25) { ctx.fillStyle = 'rgba(66,94,44,0.45)'; ctx.fillRect(c * 32 + ox + 2, r * 32 + 28, 9, 3); }
          }
        }
        noisePass(ctx, s, 18, 0.34);
      }, 3, 3),
      cobbleBump: makeTex(256, (ctx, s) => {
        ctx.fillStyle = '#181818'; ctx.fillRect(0, 0, s, s);
        for (let r = 0; r < 8; r++) {
          const ox = (r % 2) * 16;
          for (let c = -1; c < 9; c++) {
            const v = 175 + Math.floor(Math.random() * 65); ctx.fillStyle = `rgb(${v},${v},${v})`; rrect(ctx, c * 32 + ox + 3, r * 32 + 3, 26, 26, 6); ctx.fill();
          }
        }
        noisePass(ctx, s, 14, 0.22);
      }, 3, 3, false),
      stone: makeTex(256, (ctx, s) => {
        ctx.fillStyle = '#484d50'; ctx.fillRect(0, 0, s, s);
        for (let r = 0; r < 8; r++) {
          const ox = (r % 2) * 24;
          for (let x = -24; x < s + 24; x += 48) { const v = 104 + Math.floor(Math.random() * 38); ctx.fillStyle = `rgb(${v},${v + 2},${v + 4})`; rrect(ctx, x + ox + 2, r * 32 + 2, 44, 28, 4); ctx.fill(); }
        }
        noisePass(ctx, s, 20, 0.3);
      }),
      stoneBump: makeTex(256, (ctx, s) => {
        ctx.fillStyle = '#181818'; ctx.fillRect(0, 0, s, s);
        for (let r = 0; r < 8; r++) {
          const ox = (r % 2) * 24;
          for (let x = -24; x < s + 24; x += 48) { ctx.fillStyle = '#d4d4d4'; rrect(ctx, x + ox + 3, r * 32 + 3, 42, 26, 4); ctx.fill(); }
        }
        noisePass(ctx, s, 14, 0.2);
      }, 1, 1, false),
      wood: makeTex(256, (ctx, s) => {
        ctx.fillStyle = '#6b4225'; ctx.fillRect(0, 0, s, s);
        for (let r = 0; r < 8; r++) {
          const v = 90 + Math.floor(Math.random() * 26); ctx.fillStyle = `rgb(${v + 16},${v - 24},${v - 52})`; ctx.fillRect(0, r * 32, s, 30);
          for (let g = 0; g < 16; g++) { ctx.fillStyle = 'rgba(35,16,6,0.16)'; ctx.fillRect(0, r * 32 + Math.random() * 29, s, 1.4); }
          ctx.fillStyle = 'rgba(18,9,3,0.52)'; ctx.fillRect(0, r * 32 + 30, s, 2);
        }
        noisePass(ctx, s, 26, 0.24);
      }),
      roofBump: makeTex(256, (ctx, s) => {
        ctx.fillStyle = '#202020'; ctx.fillRect(0, 0, s, s);
        for (let r = 0; r < 12; r++) {
          const ox = (r % 2) * 16;
          for (let x = -16; x < s + 16; x += 32) { ctx.fillStyle = '#cfcfcf'; rrect(ctx, x + ox + 1, r * 22 + 1, 30, 18, 3); ctx.fill(); }
        }
        noisePass(ctx, s, 16, 0.2);
      }, 2, 2, false),
      roofTex: (rb, gb, bb) => makeTex(256, (ctx, s) => {
        ctx.fillStyle = `rgb(${rb - 30},${gb - 20},${bb - 16})`; ctx.fillRect(0, 0, s, s);
        for (let r = 0; r < 12; r++) {
          const ox = (r % 2) * 16;
          for (let x = -16; x < s + 16; x += 32) {
            const j = Math.floor(Math.random() * 24) - 8; ctx.fillStyle = `rgb(${rb + j},${gb + j},${bb + j})`;
            rrect(ctx, x + ox + 1, r * 22, 30, 20, 3); ctx.fill();
            ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(x + ox + 1, r * 22 + 18, 30, 3);
          }
        }
        noisePass(ctx, s, 18, 0.26);
      }, 2, 2),
      plaster: makeTex(256, (ctx, s) => {
        ctx.fillStyle = '#e5d3b5'; ctx.fillRect(0, 0, s, s);
        const g = ctx.createLinearGradient(0, 0, 0, s); g.addColorStop(0, 'rgba(255,248,232,0.06)'); g.addColorStop(1, 'rgba(84,64,44,0.28)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, s, s); noisePass(ctx, s, 26, 0.24);
      }),
      grassGround: makeTex(256, (ctx, s) => { ctx.fillStyle = '#5a7a38'; ctx.fillRect(0, 0, s, s); noisePass(ctx, s, 20, 0.42); }, 8, 8),
      fabricBump: makeTex(128, (ctx, s) => {
        ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, s, s);
        for (let i = 0; i < s; i += 4) { ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(0, i, s, 1); ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(i, 0, 1, s); }
        noisePass(ctx, s, 8, 0.18);
      }, 2, 2, false)
    };
    TEX.roofRed = TEX.roofTex(146, 48, 34);
    TEX.roofSlate = TEX.roofTex(60, 74, 88);
    TEX.roofGreen = TEX.roofTex(44, 92, 58);

    const canvas = document.getElementById('three-canvas');
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); }
    catch (_) { renderer = new THREE.WebGLRenderer({ canvas, antialias: false }); }
    rendererRef = renderer;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, GFX[gfxIdx].dpr));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.88;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x9bc8e2, 0.008);

    // Custom Atmospheric Sky Dome Shader (Rayleigh zenith-to-horizon + sun halo)
    const skyUniforms = {
      uTopColor: { value: new THREE.Color(0x2d6ea8) },
      uHorizonColor: { value: new THREE.Color(0xadd4eb) },
      uSunDir: { value: new THREE.Vector3(0.46, 0.72, 0.36).normalize() }
    };
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(165, 28, 18),
      new THREE.ShaderMaterial({
        side: THREE.BackSide, depthWrite: false, uniforms: skyUniforms,
        vertexShader: `varying vec3 vDir; void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `
          uniform vec3 uTopColor; uniform vec3 uHorizonColor; uniform vec3 uSunDir; varying vec3 vDir;
          void main() {
            float h = clamp(vDir.y, 0.0, 1.0);
            vec3 sky = mix(uHorizonColor, uTopColor, pow(h, 0.58));
            float sunAmt = max(dot(normalize(vDir), uSunDir), 0.0);
            sky += vec3(1.0, 0.88, 0.62) * pow(sunAmt, 36.0) * 0.55;
            sky += vec3(1.0, 0.96, 0.84) * pow(sunAmt, 380.0) * 1.4;
            gl_FragColor = vec4(sky, 1.0);
          }
        `
      })
    );
    scene.add(skyDome);

    const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.2, 240);
    const camYaw = 0.48, camPitch = 0.48, camDist = 11.4;

    scene.add(new THREE.HemisphereLight(0x8dc5f0, 0x2f3f22, 0.48));
    const sunLight = new THREE.DirectionalLight(0xffdfa8, 1.32);
    sunLight.position.set(24, 38, 20); sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 4; sunLight.shadow.camera.far = 110;
    sunLight.shadow.camera.left = -26; sunLight.shadow.camera.right = 26;
    sunLight.shadow.camera.top = 26; sunLight.shadow.camera.bottom = -26;
    sunLight.shadow.bias = -0.0004;
    scene.add(sunLight); scene.add(sunLight.target);
    const rim = new THREE.DirectionalLight(0x82b2e3, 0.24); rim.position.set(-20, 14, -22); scene.add(rim);

    const colliders = [];
    const addCollider = (x, z, r) => colliders.push({ x, z, r });
    const mat = (color, r = 0.84, m = 0.04, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: r, metalness: m, ...extra });
    const part = (geo, material, pos = [0,0,0], rot = [0,0,0], cast = true) => {
      const mesh = new THREE.Mesh(geo, material); mesh.position.set(...pos); mesh.rotation.set(...rot);
      mesh.castShadow = cast; mesh.receiveShadow = true; return mesh;
    };

    // Detailed Two-Segment Articulated Aesthetic Block-Style Character Rig
    function buildCharacter(cfg = {}) {
      const { skin = 0xf2c29b, hair = 0x5c3a21, shirt = 0xc24938, pants = 0x2b4b7a, boot = 0x4a2c17, apron = null, hat = 'straw', hatCol = 0xdcb358, band = 0x9e2c21, beard = false, pack = false, scarf = false, scarfCol = 0xb82f25 } = cfg;
      const g = new THREE.Group();
      const sh = new THREE.Mesh(new THREE.CircleGeometry(0.64, 22), new THREE.MeshBasicMaterial({ color: 0x0c140c, transparent: true, opacity: 0.44, depthWrite: false }));
      sh.rotation.x = -Math.PI / 2; sh.position.y = 0.025; g.add(sh);
      const mSkin = mat(skin, 0.72), mHair = mat(hair, 0.8);
      const mShirt = mat(shirt, 0.88, 0.02, { bumpMap: TEX.fabricBump, bumpScale: 0.02 });
      const mPants = mat(pants, 0.9, 0.02, { bumpMap: TEX.fabricBump, bumpScale: 0.022 });
      const mBoot = mat(boot, 0.58, 0.08);
      const body = new THREE.Group(); g.add(body);
      const torso = new THREE.Group(); torso.position.y = 0.96; body.add(torso);
      torso.add(part(new THREE.BoxGeometry(0.5, 0.24, 0.34), mPants, [0, -0.14, 0]));
      torso.add(part(new THREE.BoxGeometry(0.54, 0.48, 0.36), mShirt, [0, 0.16, 0]));
      torso.add(part(new THREE.BoxGeometry(0.55, 0.07, 0.37), mat(0x4b2f19, 0.65), [0, -0.02, 0]));
      torso.add(part(new THREE.BoxGeometry(0.11, 0.08, 0.04), mat(0xf5ba38, 0.25, 0.88), [0, -0.02, 0.19]));
      if (apron !== null) torso.add(part(new THREE.BoxGeometry(0.4, 0.56, 0.04), mat(apron, 0.86), [0, -0.04, 0.19]));
      let scarfTail = null;
      if (scarf) {
        const mSc = mat(scarfCol, 0.82);
        torso.add(part(new THREE.BoxGeometry(0.48, 0.09, 0.38), mSc, [0, 0.4, 0]));
        scarfTail = new THREE.Group(); scarfTail.position.set(0.1, 0.38, -0.19);
        scarfTail.add(part(new THREE.BoxGeometry(0.12, 0.36, 0.04), mSc, [0, -0.17, -0.04], [0.22, 0, 0.06]));
        torso.add(scarfTail);
      }
      if (pack) {
        torso.add(part(new THREE.BoxGeometry(0.38, 0.38, 0.2), mat(0x7c502c, 0.85), [0, 0.15, -0.24]));
        torso.add(part(new THREE.CylinderGeometry(0.08, 0.08, 0.42, 10), mat(0x3f6448, 0.85), [0, 0.38, -0.24], [0, 0, Math.PI / 2]));
      }
      const head = new THREE.Group(); head.position.y = 0.68; torso.add(head);
      head.add(part(new THREE.BoxGeometry(0.5, 0.48, 0.48), mSkin, [0, 0.04, 0]));
      head.add(part(new THREE.BoxGeometry(0.52, 0.2, 0.5), mHair, [0, 0.21, -0.01]));
      if (beard) head.add(part(new THREE.BoxGeometry(0.48, 0.18, 0.16), mHair, [0, -0.14, 0.18]));
      const eyes = [];
      for (const sx of [-0.11, 0.11]) {
        const eg = new THREE.Group(); eg.position.set(sx, 0.06, 0.245);
        eg.add(part(new THREE.BoxGeometry(0.07, 0.08, 0.03), mat(0x1f1916, 0.2), [0, 0, 0], [0,0,0], false));
        eg.add(part(new THREE.BoxGeometry(0.025, 0.025, 0.035), mat(0xffffff, 0.2), [0.015, 0.02, 0.005], [0,0,0], false));
        head.add(eg); eyes.push(eg);
      }
      if (hat === 'straw') {
        head.add(part(new THREE.CylinderGeometry(0.52, 0.56, 0.055, 22), mat(hatCol, 0.85), [0, 0.27, 0]));
        head.add(part(new THREE.CylinderGeometry(0.25, 0.3, 0.22, 16), mat(hatCol, 0.85), [0, 0.38, 0]));
        head.add(part(new THREE.CylinderGeometry(0.305, 0.305, 0.065, 16), mat(band, 0.72), [0, 0.31, 0]));
      } else if (hat === 'chef') {
        head.add(part(new THREE.CylinderGeometry(0.25, 0.25, 0.18, 12), mat(0xf7f5f0, 0.88), [0, 0.36, 0]));
        head.add(part(new THREE.SphereGeometry(0.24, 12, 10), mat(0xf7f5f0, 0.88), [0, 0.48, 0]));
      }

      // Two-segment legs (hip + knee)
      const mkLeg = sx => {
        const hip = new THREE.Group(); hip.position.set(sx, 0.72, 0);
        hip.add(part(new THREE.BoxGeometry(0.2, 0.32, 0.21), mPants, [0, -0.16, 0]));
        const knee = new THREE.Group(); knee.position.set(0, -0.32, 0);
        knee.add(part(new THREE.BoxGeometry(0.19, 0.22, 0.2), mPants, [0, -0.11, 0]));
        knee.add(part(new THREE.BoxGeometry(0.22, 0.16, 0.28), mBoot, [0, -0.28, 0.04]));
        hip.add(knee); body.add(hip); return { hip, knee };
      };
      // Two-segment arms (shoulder + elbow)
      const mkArm = sx => {
        const shoulder = new THREE.Group(); shoulder.position.set(sx, 0.34, 0);
        shoulder.add(part(new THREE.BoxGeometry(0.17, 0.24, 0.17), mShirt, [0, -0.12, 0]));
        const elbow = new THREE.Group(); elbow.position.set(0, -0.24, 0);
        elbow.add(part(new THREE.BoxGeometry(0.155, 0.2, 0.155), mShirt, [0, -0.1, 0]));
        elbow.add(part(new THREE.BoxGeometry(0.145, 0.14, 0.145), mSkin, [0, -0.25, 0]));
        shoulder.add(elbow); torso.add(shoulder); return { shoulder, elbow };
      };
      g.userData = { body, torso, head, eyes, scarfTail, lLeg: mkLeg(-0.14), rLeg: mkLeg(0.14), lArm: mkArm(-0.36), rArm: mkArm(0.36), blinkT: Math.random() * 4, phase: Math.random() * 6.28 };
      return g;
    }

    function animateRig(g, moveAmt, cycle, dt, tNow, swing = 0, swingDur = 0.38) {
      const u = g.userData;
      const idleBreath = Math.sin(tNow * 2.1 + u.phase) * 0.018;
      const stride = Math.sin(cycle) * moveAmt;
      // Legs with natural knee bend on lift
      u.lLeg.hip.rotation.x = stride * 0.68;
      u.lLeg.knee.rotation.x = Math.max(0, -Math.cos(cycle)) * 0.58 * moveAmt;
      u.rLeg.hip.rotation.x = -stride * 0.68;
      u.rLeg.knee.rotation.x = Math.max(0, Math.cos(cycle)) * 0.58 * moveAmt;
      // Arms with natural elbow bend
      u.lArm.shoulder.rotation.x = -stride * 0.52;
      u.lArm.elbow.rotation.x = -0.18 - Math.max(0, stride) * 0.42;
      if (swing > 0) {
        const p = 1.0 - swing / swingDur;
        // Anticipation (0-0.25), fast strike (0.25-0.6), follow-through (0.6-1.0)
        const ang = p < 0.25 ? -smoothstep(0, 0.25, p) * 2.1 : p < 0.6 ? -2.1 + smoothstep(0.25, 0.6, p) * 2.9 : 0.8 - smoothstep(0.6, 1.0, p) * 0.8;
        u.rArm.shoulder.rotation.x = ang;
        u.rArm.elbow.rotation.x = -0.35 - Math.max(0, -ang) * 0.22;
        u.torso.rotation.y = (p < 0.6 ? -0.25 : 0.15) * (1 - p);
      } else {
        u.rArm.shoulder.rotation.x = stride * 0.52;
        u.rArm.elbow.rotation.x = -0.18 - Math.max(0, -stride) * 0.42;
        u.torso.rotation.y = stride * 0.09;
      }
      u.body.position.y = Math.abs(Math.sin(cycle * 2)) * 0.055 * moveAmt + idleBreath;
      u.torso.rotation.x = moveAmt * 0.07;
      u.head.rotation.x = -moveAmt * 0.04 + Math.sin(tNow * 1.4 + u.phase) * 0.03;
      if (u.scarfTail) u.scarfTail.rotation.x = 0.12 + moveAmt * 0.55 + Math.sin(tNow * 5.2 + cycle) * (0.08 + moveAmt * 0.2);
      // Natural eye blinking
      u.blinkT -= dt;
      const blinkScale = u.blinkT < 0.11 ? 0.12 : 1.0;
      if (u.blinkT <= 0) u.blinkT = 2.6 + Math.random() * 2.8;
      u.eyes.forEach(e => { e.scale.y = blinkScale; });
    }

    // Terrain & Town
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(180, 180, 32, 32), mat(0xffffff, 0.96, 0, { map: TEX.grassGround }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

    const cobbleMat = mat(0xc9b898, 0.88, 0.02, { map: TEX.cobble, bumpMap: TEX.cobbleBump, bumpScale: 0.11 });
    const plaza = new THREE.Mesh(new THREE.CircleGeometry(9.8, 32), cobbleMat); plaza.rotation.x = -Math.PI / 2; plaza.position.set(21, 0.025, 0); plaza.receiveShadow = true; scene.add(plaza);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(24, 3.4), cobbleMat); road.rotation.x = -Math.PI / 2; road.position.set(9.5, 0.028, 0); road.receiveShadow = true; scene.add(road);

    // REAL LIQUID FOUNTAIN WATER SHADER (Ripples + Caustics + Fresnel + Falling Arcs)
    const waterUniforms = { uTime: { value: 0 } };
    const liquidWaterMat = new THREE.ShaderMaterial({
      transparent: true, uniforms: waterUniforms,
      vertexShader: `
        uniform float uTime; varying vec2 vUv; varying vec3 vWorldPos; varying vec3 vNormalW;
        void main() {
          vUv = uv;
          vec2 c = (uv - 0.5) * 2.0;
          float d = length(c);
          float wave = sin(d * 20.0 - uTime * 5.2) * 0.022 * (1.0 - smoothstep(0.0, 1.0, d)) + sin(c.x * 11.0 + uTime * 3.1) * 0.008;
          vec3 p = position + vec3(0.0, 0.0, wave);
          vec4 wp = modelMatrix * vec4(p, 1.0);
          vWorldPos = wp.xyz;
          vec3 localN = normalize(vec3(cos(d * 20.0 - uTime * 5.2) * c.x * 0.25, cos(d * 20.0 - uTime * 5.2) * c.y * 0.25, 1.0));
          vNormalW = normalize(mat3(modelMatrix) * localN);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime; varying vec2 vUv; varying vec3 vWorldPos; varying vec3 vNormalW;
        void main() {
          vec2 c = (vUv - 0.5) * 2.0;
          float d = length(c);
          vec3 viewDir = normalize(cameraPosition - vWorldPos);
          float fresnel = pow(1.0 - max(dot(viewDir, vNormalW), 0.0), 3.0);
          float caustic = sin(c.x * 14.0 + uTime * 2.2) * sin(c.y * 14.0 - uTime * 1.9) + sin((c.x + c.y) * 18.0 - uTime * 3.2) * 0.6;
          caustic = smoothstep(0.35, 1.3, caustic);
          float ring = smoothstep(0.75, 0.98, sin(d * 22.0 - uTime * 5.4));
          vec3 deepCol = vec3(0.04, 0.30, 0.44);
          vec3 shallowCol = vec3(0.14, 0.62, 0.78);
          vec3 skyRefl = vec3(0.72, 0.92, 0.99);
          vec3 col = mix(deepCol, shallowCol, 1.0 - smoothstep(0.0, 0.95, d));
          col = mix(col, skyRefl, clamp(fresnel * 0.75, 0.0, 0.8));
          col += vec3(0.78, 0.96, 1.0) * (caustic * 0.38 + ring * 0.22);
          float foam = smoothstep(0.0, 0.16, 0.16 - abs(d - 0.48)) * 0.32;
          col = mix(col, vec3(0.95, 0.99, 1.0), foam);
          gl_FragColor = vec4(col, 0.84 + fresnel * 0.14);
        }
      `
    });

    const streamMat = new THREE.ShaderMaterial({
      transparent: true, side: THREE.DoubleSide, depthWrite: false, uniforms: waterUniforms,
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform float uTime; varying vec2 vUv;
        void main() {
          float flow = sin(vUv.x * 28.0 - uTime * 11.0) * 0.5 + 0.5;
          float core = smoothstep(0.0, 0.45, sin(vUv.y * 3.14159));
          vec3 col = mix(vec3(0.35, 0.82, 0.96), vec3(0.96, 0.99, 1.0), flow * 0.65);
          gl_FragColor = vec4(col, (0.35 + flow * 0.45) * core);
        }
      `
    });

    const fStone = mat(0x909699, 0.86, 0.05, { map: TEX.stone, bumpMap: TEX.stoneBump, bumpScale: 0.08 });
    const fountain = new THREE.Group();
    fountain.add(part(new THREE.CylinderGeometry(2.7, 2.95, 0.62, 24), fStone, [0, 0.31, 0]));
    const basinWater = new THREE.Mesh(new THREE.CircleGeometry(2.4, 36), liquidWaterMat);
    basinWater.rotation.x = -Math.PI / 2; basinWater.position.y = 0.61; fountain.add(basinWater);
    fountain.add(part(new THREE.CylinderGeometry(0.45, 0.62, 1.55, 16), fStone, [0, 1.12, 0]));
    fountain.add(part(new THREE.CylinderGeometry(1.15, 0.55, 0.3, 20), fStone, [0, 1.85, 0]));
    const upperWater = new THREE.Mesh(new THREE.CircleGeometry(1.02, 28), liquidWaterMat);
    upperWater.rotation.x = -Math.PI / 2; upperWater.position.y = 2.01; fountain.add(upperWater);
    fountain.add(part(new THREE.SphereGeometry(0.3, 14, 12), fStone, [0, 2.18, 0]));

    // 6 Animated Falling Liquid Water Arc Streams
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(Math.cos(a) * 0.28, 2.18, Math.sin(a) * 0.28),
        new THREE.Vector3(Math.cos(a) * 1.15, 1.98, Math.sin(a) * 1.15),
        new THREE.Vector3(Math.cos(a) * 1.38, 0.6, Math.sin(a) * 1.38)
      );
      fountain.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.055, 6, false), streamMat));
    }
    fountain.position.set(21, 0, 0); scene.add(fountain); addCollider(21, 0, 2.9);

    // Splash / Mist droplets around fountain
    const mistCount = 54, mistPos = new Float32Array(mistCount * 3), mistPhase = new Float32Array(mistCount);
    for (let i = 0; i < mistCount; i++) {
      const a = Math.random() * Math.PI * 2, r = 0.6 + Math.random() * 1.1;
      mistPos[i * 3] = 21 + Math.cos(a) * r; mistPos[i * 3 + 1] = 0.7 + Math.random() * 1.3; mistPos[i * 3 + 2] = Math.sin(a) * r;
      mistPhase[i] = Math.random() * 6.28;
    }
    const mistGeo = new THREE.BufferGeometry(); mistGeo.setAttribute('position', new THREE.BufferAttribute(mistPos, 3));
    const mistPts = new THREE.Points(mistGeo, new THREE.PointsMaterial({ color: 0xe6f8ff, size: 0.11, transparent: true, opacity: 0.72, depthWrite: false }));
    scene.add(mistPts);

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2, fx = 21 + Math.cos(a) * 3.15, fz = Math.sin(a) * 3.15;
      scene.add(part(new THREE.DodecahedronGeometry(0.28, 1), mat(i % 2 ? 0x2f6127 : 0x3b7230, 0.88), [fx, 0.22, fz]));
      scene.add(part(new THREE.SphereGeometry(0.09, 6, 6), mat([0xe85d75, 0xf6c542, 0xffffff, 0xe88d55][i % 4], 0.7), [fx, 0.44, fz], [0,0,0], false));
    }

    function buildBuilding(x, z, ry, roofTex, awningCol) {
      const g = new THREE.Group();
      g.add(part(new THREE.BoxGeometry(6.6, 0.5, 5.2), fStone, [0, 0.25, 0]));
      g.add(part(new THREE.BoxGeometry(6.2, 3.0, 4.8), mat(0xe6d6bc, 0.9, 0, { map: TEX.plaster }), [0, 2.0, 0]));
      const roof = part(new THREE.ConeGeometry(4.9, 2.4, 4), mat(0xffffff, 0.82, 0.04, { map: roofTex, bumpMap: TEX.roofBump, bumpScale: 0.08 }), [0, 4.6, 0], [0, Math.PI / 4, 0]);
      roof.scale.set(1.02, 1, 0.82); g.add(roof);
      g.add(part(new THREE.BoxGeometry(1.3, 2.0, 0.14), mat(0x5d391e, 0.8, 0, { map: TEX.wood }), [0, 1.5, 2.42]));
      g.add(part(new THREE.BoxGeometry(5.6, 0.24, 1.35), mat(awningCol, 0.85), [0, 2.65, 2.85], [0.22, 0, 0]));
      g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); addCollider(x, z, 3.7);
    }
    buildBuilding(21, -11.5, 0, TEX.roofGreen, 0x2e7d32);
    buildBuilding(32.5, -1.5, -Math.PI / 2, TEX.roofRed, 0xd84315);
    buildBuilding(28.5, 10.5, Math.PI, TEX.roofSlate, 0x455a64);
    buildBuilding(13.5, 11.2, Math.PI, TEX.roofSlate, 0x6d4c41);
    buildBuilding(0, -8.5, 0, TEX.roofRed, 0xb73e3e);

    for (const [bx, bz, ry] of [[21, -4.7, 0], [21, 4.7, Math.PI], [16.3, 0, Math.PI / 2], [25.7, 0, -Math.PI / 2]]) {
      const b = new THREE.Group();
      const mW = mat(0x9b6b42, 0.82, 0, { map: TEX.wood }), mI = mat(0x2d3033, 0.6, 0.6);
      b.add(part(new THREE.BoxGeometry(1.9, 0.1, 0.56), mW, [0, 0.45, 0]));
      b.add(part(new THREE.BoxGeometry(1.9, 0.42, 0.08), mW, [0, 0.78, -0.24], [-0.14, 0, 0]));
      b.add(part(new THREE.BoxGeometry(0.1, 0.45, 0.48), mI, [-0.75, 0.22, 0]));
      b.add(part(new THREE.BoxGeometry(0.1, 0.45, 0.48), mI, [0.75, 0.22, 0]));
      b.position.set(bx, 0, bz); b.rotation.y = ry; scene.add(b); addCollider(bx, bz, 1.32);
    }

    for (let i = 0; i < 38; i++) {
      const a = hash2(i, 1.3) * Math.PI * 2, dist = 16 + hash2(i, 2.7) * 42;
      const tx = 10 + Math.cos(a) * dist, tz = Math.sin(a) * dist;
      if (Math.hypot(tx - 21, tz) < 15.5 || Math.hypot(tx, tz) < 11) continue;
      const tr = new THREE.Group();
      tr.add(part(new THREE.CylinderGeometry(0.26, 0.36, 2.6, 8), mat(0x5b3a24, 0.9), [0, 1.3, 0]));
      tr.add(part(new THREE.ConeGeometry(1.8, 3.8, 8), mat(0x285426, 0.88), [0, 3.7, 0]));
      tr.add(part(new THREE.ConeGeometry(1.3, 2.8, 8), mat(0x346b2f, 0.88), [0, 5.2, 0]));
      tr.position.set(tx, 0, tz); scene.add(tr); addCollider(tx, tz, 0.7);
    }

    // Ultra-thin 5-segment curved Bezier wind grass with subsurface sun translucency
    const segs = 5, width = 0.032, height = 0.74, curve = 0.24;
    const vc = (segs + 1) * 2 + 1, pos = new Float32Array(vc * 3), uv = new Float32Array(vc * 2), idx = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs, zc = 2 * (1 - t) * t * curve + t * t * curve * 0.6;
      const y = t * height, w = width * (1 - t * 0.86), vi = i * 2;
      pos[vi * 3] = -w * 0.5; pos[vi * 3 + 1] = y; pos[vi * 3 + 2] = zc; uv[vi * 2] = 0; uv[vi * 2 + 1] = t;
      pos[(vi + 1) * 3] = w * 0.5; pos[(vi + 1) * 3 + 1] = y; pos[(vi + 1) * 3 + 2] = zc; uv[(vi + 1) * 2] = 1; uv[(vi + 1) * 2 + 1] = t;
    }
    const tip = (segs + 1) * 2; pos[tip * 3] = 0; pos[tip * 3 + 1] = height; pos[tip * 3 + 2] = curve * 0.9; uv[tip * 2] = 0.5; uv[tip * 2 + 1] = 1;
    for (let i = 0; i < segs; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    idx.push(segs * 2, segs * 2 + 1, tip);
    const bladeGeo = new THREE.BufferGeometry();
    bladeGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); bladeGeo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); bladeGeo.setIndex(idx);

    const grassUniforms = { uTime: { value: 0 }, uPlayer: { value: new THREE.Vector3(13, 0, 0.8) }, uSunDir: { value: new THREE.Vector3(0.45, 0.82, 0.35).normalize() } };
    const grassMat = new THREE.ShaderMaterial({
      vertexShader: `
        attribute vec3 aOffset; attribute float aScale; attribute float aRot;
        uniform float uTime; uniform vec3 uPlayer; uniform vec3 uSunDir;
        varying float vH; varying float vBack; varying float vFogD;
        void main() {
          vH = uv.y; float c = cos(aRot), s = sin(aRot);
          vec3 p = position * aScale;
          float gust = sin(uTime * 1.1 + aOffset.x * 0.08 + aOffset.z * 0.06) * 0.14;
          float w = (gust + sin(uTime * 1.8 + aOffset.x * 0.22) * 0.12 + sin(uTime * 3.1 - aOffset.z * 0.26) * 0.09) * vH * vH * aScale;
          vec3 wp = aOffset + vec3(p.x * c - p.z * s + w, p.y, p.x * s + p.z * c + w * 0.6);
          vec2 tb = wp.xz - uPlayer.xz; float d = length(tb);
          if (d < 1.55 && d > 0.001) { float push = pow(1.0 - d / 1.55, 2.0) * vH * 0.72; wp.xz += (tb / d) * push; wp.y -= push * 0.35; }
          vBack = pow(max(0.0, dot(normalize(cameraPosition - wp), -uSunDir)), 2.2) * vH;
          vec4 mv = modelViewMatrix * vec4(wp, 1.0); vFogD = -mv.z;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying float vH; varying float vBack; varying float vFogD;
        void main() {
          vec3 col = mix(vec3(0.09, 0.20, 0.07), vec3(0.46, 0.66, 0.24), pow(vH, 0.85)) + vec3(1.0, 0.88, 0.62) * vBack * 0.3;
          float fog = 1.0 - exp(-0.008 * 0.008 * vFogD * vFogD);
          gl_FragColor = vec4(mix(col, vec3(0.61, 0.78, 0.89), clamp(fog, 0.0, 1.0)), 1.0);
        }
      `,
      uniforms: grassUniforms, side: THREE.DoubleSide
    });

    let grassMesh = null;
    buildGrassFn = () => {
      if (grassMesh) { scene.remove(grassMesh); grassMesh.geometry.dispose(); }
      const count = GFX[gfxIdx].blades, g = new THREE.InstancedBufferGeometry();
      g.index = bladeGeo.index; g.attributes.position = bladeGeo.attributes.position; g.attributes.uv = bladeGeo.attributes.uv;
      const off = new Float32Array(count * 3), sc = new Float32Array(count), rt = new Float32Array(count); let n = 0;
      for (let i = 0; i < count; i++) {
        const wx = (hash2(i * 1.13, 7.1) - 0.5) * 90 + 12, wz = (hash2(3.7, i * 0.89) - 0.5) * 76;
        if (Math.hypot(wx - 21, wz) < 10.1 || (wx > -1 && wx < 19 && Math.abs(wz) < 2.1) || (Math.abs(wx) < 4.5 && wz < -4 && wz > -12)) continue;
        off[n * 3] = wx; off[n * 3 + 1] = -0.02; off[n * 3 + 2] = wz; sc[n] = 0.55 + hash2(wx, wz) * 0.74; rt[n] = hash2(wz, wx) * Math.PI * 2; n++;
      }
      g.instanceCount = n;
      g.setAttribute('aOffset', new THREE.InstancedBufferAttribute(off, 3));
      g.setAttribute('aScale', new THREE.InstancedBufferAttribute(sc, 1));
      g.setAttribute('aRot', new THREE.InstancedBufferAttribute(rt, 1));
      grassMesh = new THREE.Mesh(g, grassMat); grassMesh.frustumCulled = false; scene.add(grassMesh);
    };
    buildGrassFn();

    const farmer = buildCharacter({ pack: true, scarf: true }); scene.add(farmer);
    const labelLayer = document.getElementById('label-layer');
    npcs = [
      { id: 'clara', name: 'Clara', role: 'Seed Shopkeeper', line: 'Fresh seeds arrived! Rain keeps every plot watered.', x: 21, z: -7.5, home: [21, -7.5], patrol: [[19.2, -7.2], [22.6, -7.2]], cfg: { shirt: 0xfff3e0, pants: 0x3b6e4c, apron: 0x2e7d32, hat: 'straw', band: 0x2e7d32 } },
      { id: 'bram', name: 'Bram', role: 'Village Blacksmith', line: 'My forge is always hot. Need better tools?', x: 27.2, z: 6.2, home: [27.2, 6.2], patrol: [[26.2, 6.0], [28.6, 5.8]], cfg: { shirt: 0x546e7a, pants: 0x263238, apron: 0x4e342e, hat: 'none', beard: true } },
      { id: 'milo', name: 'Milo', role: 'Master Baker', line: 'Take a warm Energy Croissant (+40 Energy) on the house!', x: 26.8, z: -1.6, home: [26.8, -1.6], patrol: [[26.4, -2.6], [26.6, -0.4]], cfg: { shirt: 0xffffff, pants: 0x4e342e, apron: 0xd84315, hat: 'chef' } },
      { id: 'tessa', name: 'Tessa', role: 'Carpenter', line: 'Notice the shimmering liquid fountain and swaying grass?', x: 14.5, z: 6.2, home: [14.5, 6.2], patrol: [[13.5, 6.2], [16.0, 5.6]], cfg: { shirt: 0xb73e3e, pants: 0x365c96, apron: 0x795548, hat: 'none', scarf: true, scarfCol: 0x365c96 } }
    ].map(d => {
      const mesh = buildCharacter(d.cfg); mesh.position.set(d.x, 0, d.z); scene.add(mesh);
      const el = document.createElement('div'); el.className = 'npc-label'; el.textContent = d.name; labelLayer.appendChild(el);
      return { ...d, mesh, el, yaw: 0, targetIdx: 0, pause: 1.5, walkCycle: 0 };
    });

    let last = performance.now(), hudT = 0;
    const vProj = new THREE.Vector3();
    function tick(now) {
      requestAnimationFrame(tick);
      const tSec = now * 0.001, dt = Math.min(0.05, (now - last) / 1000); last = now;
      grassUniforms.uTime.value = tSec;
      waterUniforms.uTime.value = tSec;
      state.timeMinutes = (state.timeMinutes + dt * 6) % 1440;

      // Fountain mist particles rising gently
      const mp = mistGeo.attributes.position.array;
      for (let i = 0; i < mistCount; i++) {
        mp[i * 3 + 1] = 0.68 + ((tSec * 0.9 + mistPhase[i]) % 1.25);
      }
      mistGeo.attributes.position.needsUpdate = true;

      let ix = joyX + (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
      let iz = joyY + (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0);
      const len = Math.hypot(ix, iz); if (len > 1) { ix /= len; iz /= len; }
      state.player.vx += (ix * state.player.speed - state.player.vx) * Math.min(1, dt * 11);
      state.player.vz += (iz * state.player.speed - state.player.vz) * Math.min(1, dt * 11);
      const spd = Math.hypot(state.player.vx, state.player.vz);
      if (spd > 0.08) {
        const nx = state.player.x + state.player.vx * dt, nz = state.player.z + state.player.vz * dt;
        let hit = false; for (const c of colliders) if (Math.hypot(nx - c.x, nz - c.z) < c.r) { hit = true; break; }
        if (!hit) { state.player.x = nx; state.player.z = nz; }
        state.player.yaw = lerpAngle(state.player.yaw, Math.atan2(state.player.vx, state.player.vz), Math.min(1, dt * 13));
        state.player.walkCycle += dt * spd * 1.9;
      }
      if (state.player.swing > 0) state.player.swing = Math.max(0, state.player.swing - dt);
      farmer.position.set(state.player.x, 0, state.player.z); farmer.rotation.y = state.player.yaw;
      animateRig(farmer, Math.min(1, spd / state.player.speed), state.player.walkCycle, dt, tSec, state.player.swing, state.player.swingDur);
      grassUniforms.uPlayer.value.set(state.player.x, 0, state.player.z);

      let hintText = '';
      npcs.forEach(n => {
        const d = Math.hypot(n.x - state.player.x, n.z - state.player.z);
        let nMove = 0;
        if (d < 4.4) {
          n.yaw = lerpAngle(n.yaw, Math.atan2(state.player.x - n.x, state.player.z - n.z), Math.min(1, dt * 8));
        } else {
          const tgt = n.patrol[n.targetIdx];
          const dx = tgt[0] - n.x, dz = tgt[1] - n.z, pd = Math.hypot(dx, dz);
          if (pd < 0.25) { n.pause -= dt; if (n.pause <= 0) { n.targetIdx = (n.targetIdx + 1) % n.patrol.length; n.pause = 2.2 + Math.random() * 2; } }
          else { const s = 1.45; n.x += (dx / pd) * s * dt; n.z += (dz / pd) * s * dt; n.yaw = lerpAngle(n.yaw, Math.atan2(dx, dz), Math.min(1, dt * 7)); n.walkCycle += dt * s * 2.2; nMove = 0.6; }
        }
        n.mesh.position.set(n.x, 0, n.z); n.mesh.rotation.y = n.yaw;
        animateRig(n.mesh, nMove, n.walkCycle, dt, tSec, 0, 0.38);
        if (d < 3.4) hintText = `Space / Tap to talk to ${n.name}`;
        vProj.set(n.x, 2.38, n.z).project(camera);
        n.el.style.left = `${(vProj.x * 0.5 + 0.5) * window.innerWidth}px`;
        n.el.style.top = `${(-vProj.y * 0.5 + 0.5) * window.innerHeight}px`;
        n.el.style.opacity = vProj.z < 1 && d < 26 ? '1' : '0';
      });
      const hEl = document.getElementById('context-hint'); hEl.textContent = hintText; hEl.classList.toggle('visible', !!hintText);

      camera.position.lerp(new THREE.Vector3(state.player.x + Math.sin(camYaw) * Math.cos(camPitch) * camDist, 1.55 + Math.sin(camPitch) * camDist, state.player.z + Math.cos(camYaw) * Math.cos(camPitch) * camDist), 0.1);
      camera.lookAt(state.player.x, 1.25, state.player.z);
      skyDome.position.copy(camera.position);
      sunLight.position.set(state.player.x + 22, 36, state.player.z + 18); sunLight.target.position.set(state.player.x, 0, state.player.z);

      hudT += dt; if (hudT > 0.25) { hudT = 0; updateHUD(); }
      renderer.render(scene, camera);
    }
    window.addEventListener('resize', () => { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight); });
    requestAnimationFrame(tick);
  } catch (err) {
    showToast('3D Init: ' + (err && err.message ? err.message : err));
  }
})();
