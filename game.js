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
    vol: '<svg class="svg-ic" viewBox="0 0 24 24"><path d="M11 5L6 9H2v6h4l5 4V5zM15.5 8.5a5 5 0 010 7M19 5a10 10 0 010 14"/></svg>',
    mute: '<svg class="svg-ic" viewBox="0 0 24 24"><path d="M11 5L6 9H2v6h4l5 4V5zM23 9l-6 6M17 9l6 6"/></svg>',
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
    area.appendChild(t); setTimeout(() => t.remove(), 3000);
  };
  window.addEventListener('error', e => showToast('Error: ' + (e.message || 'script error')));

  const lerpAngle = (a, b, t) => a + ((((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * t);
  const smoothstep = (e0, e1, x) => { const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };

  // Procedural Web Audio Engine (ambient wind + fountain trickle + cozy SFX)
  const audio = { ctx: null, enabled: true, waterGain: null, windGain: null, started: false };
  function initAudio() {
    if (audio.started || !audio.enabled) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC(); audio.ctx = ctx; audio.started = true;
      const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), ch = buf.getChannelData(0);
      let b0 = 0; for (let i = 0; i < len; i++) { b0 = 0.96 * b0 + (Math.random() * 2 - 1) * 0.04; ch[i] = b0 * 2.2; }
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
      const wg = ctx.createGain(); wg.gain.value = 0.04; src.connect(lp); lp.connect(wg); wg.connect(ctx.destination); src.start();
      audio.windGain = wg;
      const wsrc = ctx.createBufferSource(); wsrc.buffer = buf; wsrc.loop = true;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1150; bp.Q.value = 0.7;
      const fg = ctx.createGain(); fg.gain.value = 0; wsrc.connect(bp); bp.connect(fg); fg.connect(ctx.destination); wsrc.start();
      audio.waterGain = fg;
    } catch (_) {}
  }
  function sfx(type) {
    if (!audio.enabled || !audio.ctx) return;
    try {
      const ctx = audio.ctx, now = ctx.currentTime;
      const tone = (f0, f1, dur, vol = 0.08, wave = 'triangle') => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = wave; o.frequency.setValueAtTime(f0, now); o.frequency.exponentialRampToValueAtTime(f1, now + dur);
        g.gain.setValueAtTime(vol, now); g.gain.exponentialRampToValueAtTime(0.001, now + dur);
        o.connect(g); g.connect(ctx.destination); o.start(now); o.stop(now + dur);
      };
      if (type === 'till') tone(170, 75, 0.12, 0.1, 'sawtooth');
      else if (type === 'plant') tone(320, 480, 0.1, 0.07, 'sine');
      else if (type === 'water') tone(520, 880, 0.14, 0.06, 'sine');
      else if (type === 'chop') tone(140, 58, 0.11, 0.12, 'square');
      else if (type === 'harvest') { tone(440, 660, 0.12, 0.08, 'triangle'); setTimeout(() => tone(660, 880, 0.12, 0.07, 'triangle'), 70); }
      else if (type === 'coin') { tone(880, 1180, 0.09, 0.07, 'sine'); setTimeout(() => tone(1180, 1520, 0.14, 0.06, 'sine'), 65); }
      else if (type === 'sleep') { tone(392, 523, 0.28, 0.06, 'sine'); }
    } catch (_) {}
  }

  const CROPS = {
    turnip:     { name: 'Turnip',     cost: 15, sell: 38,  growSecs: 18, color: 0xf4a261 },
    strawberry: { name: 'Strawberry', cost: 35, sell: 68,  growSecs: 28, color: 0xe63946 },
    corn:       { name: 'Corn',       cost: 50, sell: 120, growSecs: 38, color: 0xf5c842 },
    pumpkin:    { name: 'Pumpkin',    cost: 85, sell: 230, growSecs: 50, color: 0xe76f21 }
  };
  const CROP_KEYS = Object.keys(CROPS);
  const TOOLS = [
    { name: 'Iron',   cost: 0,   energy: 3, chopDmg: 1, bonus: 1.0, metal: 0x8e969d },
    { name: 'Copper', cost: 80,  energy: 2, chopDmg: 2, bonus: 1.2, metal: 0xc87544 },
    { name: 'Steel',  cost: 160, energy: 1, chopDmg: 2, bonus: 1.4, metal: 0xd0dce5 },
    { name: 'Gold',   cost: 280, energy: 1, chopDmg: 3, bonus: 1.65, metal: 0xf5c542 }
  ];
  const WEATHERS = ['Clear', 'Breeze', 'Rain'];
  const SAVE_KEY = 'verdant_horizon_v6_save';

  const state = {
    day: 1, timeMinutes: 9 * 60 + 30, gold: 120, energy: 100, maxEnergy: 100,
    water: 20, maxWater: 20, activeTool: 0, activeSeedIdx: 0, weatherIdx: 0, toolLevel: 0,
    seeds: { turnip: 6, strawberry: 2, corn: 0, pumpkin: 0 },
    bag: { turnip: 0, strawberry: 0, corn: 0, pumpkin: 0, wood: 0 },
    friendship: { clara: 1, bram: 1, milo: 1, tessa: 1 }, miloGiftDay: 0,
    plots: {},
    player: { x: 13.0, z: 0.8, yaw: 1.35, vx: 0, vz: 0, speed: 6.4, walkCycle: 0, swing: 0, swingDur: 0.36 }
  };

  function sellMult() { return TOOLS[state.toolLevel]?.bonus || 1.0; }
  function saveGame() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        day: state.day, timeMinutes: Math.floor(state.timeMinutes), gold: state.gold,
        energy: state.energy, water: state.water, seeds: state.seeds, bag: state.bag,
        friendship: state.friendship, miloGiftDay: state.miloGiftDay, plots: state.plots,
        weatherIdx: state.weatherIdx, toolLevel: state.toolLevel
      }));
    } catch (_) {}
  }
  function loadGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      ['day','timeMinutes','gold','energy','water','miloGiftDay','weatherIdx','toolLevel'].forEach(k => { if (typeof d[k] === 'number') state[k] = d[k]; });
      state.toolLevel = Math.max(0, Math.min(TOOLS.length - 1, state.toolLevel || 0));
      if (d.seeds) Object.assign(state.seeds, d.seeds);
      if (d.bag) Object.assign(state.bag, d.bag);
      if (d.friendship) Object.assign(state.friendship, d.friendship);
      if (d.plots && typeof d.plots === 'object') state.plots = d.plots;
    } catch (_) {}
  }
  loadGame();

  const popups = [];
  let spawnPopupFn = () => {};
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
    document.getElementById('weather-pill').textContent = WEATHERS[state.weatherIdx];
  }

  function openMarket() {
    initAudio();
    const body = document.getElementById('market-body');
    const mult = sellMult();
    const buyRows = CROP_KEYS.map(k => `<div class="shop-row"><span>${CROPS[k].name} Seeds (own ${state.seeds[k]})</span><button class="btn-primary" data-buy="${k}">Buy ${CROPS[k].cost} G</button></div>`).join('');
    const bagEntries = Object.entries(state.bag).filter(([,v]) => v > 0);
    const sellRows = bagEntries.length
      ? bagEntries.map(([k, v]) => {
          const base = k === 'wood' ? 18 : CROPS[k].sell;
          const unit = Math.round(base * mult);
          const label = k === 'wood' ? 'Hardwood' : CROPS[k].name;
          return `<div class="shop-row"><span>Sell ${label} ×${v}</span><button class="btn-primary" data-sell="${k}">+${unit * v} G</button></div>`;
        }).join('')
      : '<div class="shop-row"><span>Harvest crops or chop trees to sell here.</span></div>';
    const tierNote = state.toolLevel > 0 ? ` (${TOOLS[state.toolLevel].name} ×${mult.toFixed(1)})` : '';
    body.innerHTML = `<div class="npc-role">Buy Seeds</div>${buyRows}<div class="npc-role" style="margin-top:6px">Shipping &amp; Sell${tierNote}</div>${sellRows}`;
    body.querySelectorAll('[data-buy]').forEach(btn => btn.onclick = () => {
      const k = btn.dataset.buy;
      if (state.gold < CROPS[k].cost) { showToast('Not enough gold!'); return; }
      state.gold -= CROPS[k].cost; state.seeds[k]++; sfx('coin'); saveGame(); updateHUD(); openMarket();
    });
    body.querySelectorAll('[data-sell]').forEach(btn => btn.onclick = () => {
      const k = btn.dataset.sell, qty = state.bag[k] || 0; if (!qty) return;
      const earn = Math.round((k === 'wood' ? 18 : CROPS[k].sell) * mult) * qty;
      state.gold += earn; state.bag[k] = 0; sfx('coin'); showToast(`Sold for +${earn} G!`); saveGame(); updateHUD(); openMarket();
    });
    document.getElementById('market-modal').classList.add('open');
  }

  let syncToolVisualFn = () => {};
  function openNpc(n) {
    initAudio();
    state.friendship[n.id] = Math.min(5, (state.friendship[n.id] || 1));
    document.getElementById('npc-modal-title').textContent = n.name;
    document.getElementById('npc-role').textContent = n.role;
    document.getElementById('npc-hearts').textContent = '♥'.repeat(state.friendship[n.id]);
    document.getElementById('npc-line').textContent = n.line;
    const act = document.getElementById('npc-actions'); act.innerHTML = '';
    if (n.id === 'clara') {
      const b = document.createElement('button'); b.className = 'btn-primary'; b.textContent = 'Open Seed Shop';
      b.onclick = () => { document.getElementById('npc-modal').classList.remove('open'); openMarket(); }; act.appendChild(b);
    }
    if (n.id === 'bram') {
      const next = state.toolLevel + 1;
      if (next < TOOLS.length) {
        const up = TOOLS[next], b = document.createElement('button'); b.className = 'btn-primary';
        b.textContent = `Forge ${up.name} Tools (${up.cost} G)`;
        b.onclick = () => {
          if (state.gold < up.cost) { showToast(`Need ${up.cost} G for ${up.name} tools!`); return; }
          state.gold -= up.cost; state.toolLevel = next; state.friendship.bram = Math.min(5, state.friendship.bram + 1);
          syncToolVisualFn(); sfx('coin'); showToast(`Upgraded to ${up.name} Tools! +Sell bonus`);
          saveGame(); updateHUD(); openNpc(n);
        };
        act.appendChild(b);
      } else {
        const tag = document.createElement('div'); tag.className = 'npc-role'; tag.textContent = 'All tools forged to Masterwork Gold!'; act.appendChild(tag);
      }
    }
    if (n.id === 'milo' && state.miloGiftDay !== state.day) {
      const b = document.createElement('button'); b.className = 'btn-primary'; b.textContent = 'Claim Croissant (+40 Energy)';
      b.onclick = () => { state.miloGiftDay = state.day; state.energy = Math.min(state.maxEnergy, state.energy + 40); state.friendship.milo = Math.min(5, state.friendship.milo + 1); sfx('harvest'); showToast('+40 Energy from Milo!'); saveGame(); updateHUD(); b.remove(); }; act.appendChild(b);
    }
    if (n.id === 'tessa' && state.bag.wood > 0) {
      const pay = Math.round(state.bag.wood * 28 * sellMult());
      const b = document.createElement('button'); b.className = 'btn-primary'; b.textContent = `Sell Hardwood ×${state.bag.wood} (+${pay} G)`;
      b.onclick = () => { state.gold += pay; state.bag.wood = 0; state.friendship.tessa = Math.min(5, state.friendship.tessa + 1); sfx('coin'); showToast(`Tessa paid +${pay} G bonus!`); saveGame(); updateHUD(); b.remove(); }; act.appendChild(b);
    }
    document.getElementById('npc-modal').classList.add('open');
  }

  // Wire UI early so controls always respond even without WebGL
  const keys = {};
  let npcs = [], buildGrassFn = () => {}, rendererRef = null, farmActionFn = () => false, syncPlotFn = () => {};
  const GFX = [{ name: 'Medium', dpr: 1.2, blades: 2600 }, { name: 'High', dpr: 1.6, blades: 4400 }, { name: 'Ultra', dpr: 2.0, blades: 6200 }];
  let gfxIdx = 1;

  function sleepNextDay() {
    initAudio(); sfx('sleep');
    state.day++; state.timeMinutes = 6 * 60 + 30; state.energy = state.maxEnergy; state.water = state.maxWater;
    state.weatherIdx = Math.random() < 0.28 ? 2 : (Math.random() < 0.55 ? 1 : 0);
    Object.keys(state.plots).forEach(k => {
      const p = state.plots[k];
      if (p.watered && p.cropId) { p.progress += CROPS[p.cropId].growSecs; p.stage = 3; }
      p.watered = state.weatherIdx === 2;
      syncPlotFn(k);
    });
    saveGame(); updateHUD();
    showToast(`Day ${state.day} — ${WEATHERS[state.weatherIdx]} morning!`);
  }

  function doAction() {
    initAudio();
    const near = npcs.find(n => Math.hypot(n.x - state.player.x, n.z - state.player.z) < 3.4);
    if (near) { openNpc(near); return; }
    if (state.energy <= 0) { showToast('Too tired! Tap Sleep to rest.'); return; }
    state.player.swing = state.player.swingDur;
    if ((Math.hypot(state.player.x - 21, state.player.z) < 4.6 || Math.hypot(state.player.x + 5.8, state.player.z + 3.2) < 3.0) && state.activeTool === 2) {
      state.water = state.maxWater; sfx('water'); spawnPopupFn(state.player.x, 2.3, state.player.z, 'Refilled!'); showToast('Watering can refilled!'); saveGame(); updateHUD(); return;
    }
    if (farmActionFn()) return;
  }

  function selectTool(n) {
    state.activeTool = n;
    document.querySelectorAll('.slot').forEach((s, i) => s.classList.toggle('active', i === n));
    syncToolVisualFn();
  }

  window.addEventListener('keydown', e => {
    keys[e.code] = true; initAudio();
    if (e.code === 'KeyT') { state.player.x = 16.0; state.player.z = 2.0; showToast('Arrived in Oakhaven Town'); updateHUD(); }
    if (e.code === 'KeyH') { state.player.x = 0; state.player.z = 2.4; showToast('Returned to Homestead Farm'); updateHUD(); }
    if (e.code === 'KeyM') openMarket();
    if (e.code === 'Space') doAction();
    if (e.code.startsWith('Digit')) {
      const n = Number(e.code[5]) - 1;
      if (n >= 0 && n <= 3) selectTool(n);
    }
  });
  window.addEventListener('keyup', e => { keys[e.code] = false; });
  document.getElementById('btn-town').onclick = () => { initAudio(); state.player.x = 16.0; state.player.z = 2.0; showToast('Oakhaven Town'); updateHUD(); };
  document.getElementById('btn-home').onclick = () => { initAudio(); state.player.x = 0; state.player.z = 2.4; showToast('Homestead Farm'); updateHUD(); };
  document.getElementById('btn-market').onclick = openMarket;
  document.getElementById('btn-sleep').onclick = sleepNextDay;
  const audioBtn = document.getElementById('btn-audio');
  if (audioBtn) audioBtn.onclick = () => {
    audio.enabled = !audio.enabled;
    audioBtn.innerHTML = `<span class="ic-slot" data-ic="${audio.enabled ? 'vol' : 'mute'}">${audio.enabled ? ICONS.vol : ICONS.mute}</span>`;
    if (audio.enabled) { initAudio(); if (audio.windGain) audio.windGain.gain.value = 0.04; showToast('Audio On'); }
    else { if (audio.windGain) audio.windGain.gain.value = 0; if (audio.waterGain) audio.waterGain.gain.value = 0; showToast('Audio Muted'); }
  };
  document.getElementById('btn-gfx').onclick = () => {
    gfxIdx = (gfxIdx + 1) % GFX.length;
    if (rendererRef) rendererRef.setPixelRatio(Math.min(window.devicePixelRatio || 1, GFX[gfxIdx].dpr));
    buildGrassFn(); showToast(`Graphics: ${GFX[gfxIdx].name}`);
  };
  document.getElementById('npc-close').onclick = () => document.getElementById('npc-modal').classList.remove('open');
  document.getElementById('market-close').onclick = () => document.getElementById('market-modal').classList.remove('open');
  document.getElementById('seed-cycle-btn').onclick = () => { state.activeSeedIdx = (state.activeSeedIdx + 1) % CROP_KEYS.length; updateHUD(); };
  document.querySelectorAll('.slot').forEach(btn => btn.onclick = () => selectTool(Number(btn.dataset.tool)));

  let joyX = 0, joyY = 0;
  const joy = document.getElementById('touch-joystick'), knob = document.getElementById('touch-knob');
  joy.addEventListener('touchmove', e => {
    initAudio();
    const r = joy.getBoundingClientRect(), t = e.touches[0];
    const dx = Math.max(-32, Math.min(32, t.clientX - (r.left + r.width / 2)));
    const dy = Math.max(-32, Math.min(32, t.clientY - (r.top + r.height / 2)));
    knob.style.transform = `translate(${dx}px,${dy}px)`; joyX = dx / 32; joyY = dy / 32; e.preventDefault();
  }, { passive: false });
  joy.addEventListener('touchend', () => { knob.style.transform = ''; joyX = joyY = 0; });
  document.getElementById('touch-action-btn').onclick = doAction;
  updateHUD();

  // Initialize Three.js v8.0 Semi-Realistic World, Atmosphere, Shaders, Props, Tools & Farming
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
      soilDry: makeTex(128, (ctx, s) => {
        ctx.fillStyle = '#5c381c'; ctx.fillRect(0, 0, s, s);
        for (let y = 0; y < s; y += 22) { ctx.fillStyle = '#422610'; ctx.fillRect(0, y, s, 9); ctx.fillStyle = '#704726'; ctx.fillRect(0, y + 9, s, 6); }
        noisePass(ctx, s, 10, 0.36);
      }),
      soilWet: makeTex(128, (ctx, s) => {
        ctx.fillStyle = '#2d1809'; ctx.fillRect(0, 0, s, s);
        for (let y = 0; y < s; y += 22) { ctx.fillStyle = '#1b0d03'; ctx.fillRect(0, y, s, 9); ctx.fillStyle = '#3d220e'; ctx.fillRect(0, y + 9, s, 6); }
        noisePass(ctx, s, 10, 0.32);
      }),
      grassGround: makeTex(256, (ctx, s) => { ctx.fillStyle = '#5a7a38'; ctx.fillRect(0, 0, s, s); noisePass(ctx, s, 20, 0.42); }, 8, 8),
      fabricBump: makeTex(128, (ctx, s) => {
        ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, s, s);
        for (let i = 0; i < s; i += 4) { ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(0, i, s, 1); ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(i, 0, 1, s); }
        noisePass(ctx, s, 8, 0.18);
      }, 2, 2, false),
      signTex: makeTex(256, (ctx, s) => {
        ctx.fillStyle = '#5c3a21'; ctx.fillRect(0, 0, s, s);
        ctx.strokeStyle = '#3b2412'; ctx.lineWidth = 10; ctx.strokeRect(10, 10, s - 20, s - 20);
        ctx.fillStyle = '#f8efde'; ctx.font = 'bold 34px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('OAKHAVEN', s / 2, 118); ctx.font = 'bold 20px sans-serif'; ctx.fillStyle = '#f5ba38'; ctx.fillText('MARKET SQUARE', s / 2, 158);
      })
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

    // Atmospheric Rayleigh Sky Dome Shader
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

    // Nighttime Starfield Dome & Glowing Moon Disc
    const starGeo = new THREE.BufferGeometry(), starArr = new Float32Array(260 * 3);
    for (let i = 0; i < 260; i++) {
      const th = Math.random() * Math.PI * 2, ph = Math.acos(0.18 + Math.random() * 0.82), r = 148;
      starArr[i * 3] = Math.sin(ph) * Math.cos(th) * r; starArr[i * 3 + 1] = Math.cos(ph) * r; starArr[i * 3 + 2] = Math.sin(ph) * Math.sin(th) * r;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starArr, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xeef5ff, size: 1.05, transparent: true, opacity: 0, depthWrite: false });
    const starField = new THREE.Points(starGeo, starMat); scene.add(starField);
    const moonMat = new THREE.MeshBasicMaterial({ color: 0xfff3d4, transparent: true, opacity: 0, depthWrite: false });
    const moonDisc = new THREE.Mesh(new THREE.SphereGeometry(4.2, 16, 12), moonMat); scene.add(moonDisc);

    const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.2, 240);
    const camYaw = 0.48, camPitch = 0.48, camDist = 11.4;

    const hemiLight = new THREE.HemisphereLight(0x8dc5f0, 0x2f3f22, 0.48); scene.add(hemiLight);
    const sunLight = new THREE.DirectionalLight(0xffdfa8, 1.32);
    sunLight.position.set(24, 38, 20); sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 4; sunLight.shadow.camera.far = 110;
    sunLight.shadow.camera.left = -26; sunLight.shadow.camera.right = 26;
    sunLight.shadow.camera.top = 26; sunLight.shadow.camera.bottom = -26;
    sunLight.shadow.bias = -0.0004;
    scene.add(sunLight); scene.add(sunLight.target);
    const rim = new THREE.DirectionalLight(0x82b2e3, 0.24); rim.position.set(-20, 14, -22); scene.add(rim);

    const colliders = [], windowMats = [], lanternMats = [], lanternHalos = [], lampLights = [], smokePuffs = [];
    const addCollider = (x, z, r) => colliders.push({ x, z, r });
    const mat = (color, r = 0.84, m = 0.04, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: r, metalness: m, ...extra });
    const part = (geo, material, pos = [0,0,0], rot = [0,0,0], cast = true) => {
      const mesh = new THREE.Mesh(geo, material); mesh.position.set(...pos); mesh.rotation.set(...rot);
      mesh.castShadow = cast; mesh.receiveShadow = true; return mesh;
    };

    const popupLayer = document.getElementById('popup-layer');
    spawnPopupFn = (wx, wy, wz, text) => {
      const el = document.createElement('div'); el.className = 'world-popup'; el.textContent = text;
      popupLayer.appendChild(el); popups.push({ el, x: wx, y: wy, z: wz, life: 1.0 });
    };

    // Aesthetic Rounded Block-Style Two-Segment Articulated Character Rig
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
      const mkLeg = sx => {
        const hip = new THREE.Group(); hip.position.set(sx, 0.72, 0);
        hip.add(part(new THREE.BoxGeometry(0.2, 0.32, 0.21), mPants, [0, -0.16, 0]));
        const knee = new THREE.Group(); knee.position.set(0, -0.32, 0);
        knee.add(part(new THREE.BoxGeometry(0.19, 0.22, 0.2), mPants, [0, -0.11, 0]));
        knee.add(part(new THREE.BoxGeometry(0.22, 0.16, 0.28), mBoot, [0, -0.28, 0.04]));
        hip.add(knee); body.add(hip); return { hip, knee };
      };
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

    function animateRig(g, moveAmt, cycle, dt, tNow, swing = 0, swingDur = 0.36) {
      const u = g.userData, idleBreath = Math.sin(tNow * 2.1 + u.phase) * 0.018, stride = Math.sin(cycle) * moveAmt;
      u.lLeg.hip.rotation.x = stride * 0.68; u.lLeg.knee.rotation.x = Math.max(0, -Math.cos(cycle)) * 0.58 * moveAmt;
      u.rLeg.hip.rotation.x = -stride * 0.68; u.rLeg.knee.rotation.x = Math.max(0, Math.cos(cycle)) * 0.58 * moveAmt;
      u.lArm.shoulder.rotation.x = -stride * 0.52; u.lArm.elbow.rotation.x = -0.18 - Math.max(0, stride) * 0.42;
      if (swing > 0) {
        const p = 1.0 - swing / swingDur;
        const ang = p < 0.25 ? -smoothstep(0, 0.25, p) * 2.1 : p < 0.6 ? -2.1 + smoothstep(0.25, 0.6, p) * 2.9 : 0.8 - smoothstep(0.6, 1.0, p) * 0.8;
        u.rArm.shoulder.rotation.x = ang; u.rArm.elbow.rotation.x = -0.35 - Math.max(0, -ang) * 0.22;
        u.torso.rotation.y = (p < 0.6 ? -0.25 : 0.15) * (1 - p);
      } else {
        u.rArm.shoulder.rotation.x = stride * 0.52; u.rArm.elbow.rotation.x = -0.18 - Math.max(0, -stride) * 0.42; u.torso.rotation.y = stride * 0.09;
      }
      u.body.position.y = Math.abs(Math.sin(cycle * 2)) * 0.055 * moveAmt + idleBreath;
      u.torso.rotation.x = moveAmt * 0.07; u.head.rotation.x = -moveAmt * 0.04 + Math.sin(tNow * 1.4 + u.phase) * 0.03;
      if (u.scarfTail) u.scarfTail.rotation.x = 0.12 + moveAmt * 0.55 + Math.sin(tNow * 5.2 + cycle) * (0.08 + moveAmt * 0.2);
      u.blinkT -= dt; const bs = u.blinkT < 0.11 ? 0.12 : 1.0;
      if (u.blinkT <= 0) u.blinkT = 2.6 + Math.random() * 2.8;
      u.eyes.forEach(e => { e.scale.y = bs; });
    }

    // Terrain & Cobblestone Plaza
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(180, 180, 32, 32), mat(0xffffff, 0.96, 0, { map: TEX.grassGround }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

    const cobbleMat = mat(0xc9b898, 0.88, 0.02, { map: TEX.cobble, bumpMap: TEX.cobbleBump, bumpScale: 0.11 });
    const plaza = new THREE.Mesh(new THREE.CircleGeometry(9.8, 32), cobbleMat); plaza.rotation.x = -Math.PI / 2; plaza.position.set(21, 0.025, 0); plaza.receiveShadow = true; scene.add(plaza);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(24, 3.4), cobbleMat); road.rotation.x = -Math.PI / 2; road.position.set(9.5, 0.028, 0); road.receiveShadow = true; scene.add(road);
    const puddleMat = new THREE.MeshStandardMaterial({ color: 0x3b657a, roughness: 0.08, metalness: 0.82, transparent: true, opacity: 0 });
    const puddles = [[6.5, 0.4, 1.3], [11.8, -0.5, 1.15], [17.8, 4.2, 1.45], [24.2, -3.9, 1.2]].map(([px, pz, pr]) => {
      const m = new THREE.Mesh(new THREE.CircleGeometry(pr, 20), puddleMat);
      m.rotation.x = -Math.PI / 2; m.position.set(px, 0.036, pz); scene.add(m); return m;
    });

    // Real Liquid Fountain Water Shader (Ripples + Caustics + Fresnel + Falling Arcs)
    const waterUniforms = { uTime: { value: 0 } };
    const liquidWaterMat = new THREE.ShaderMaterial({
      transparent: true, uniforms: waterUniforms,
      vertexShader: `
        uniform float uTime; varying vec2 vUv; varying vec3 vWorldPos; varying vec3 vNormalW;
        void main() {
          vUv = uv; vec2 c = (uv - 0.5) * 2.0; float d = length(c);
          float wave = sin(d * 20.0 - uTime * 5.2) * 0.022 * (1.0 - smoothstep(0.0, 1.0, d)) + sin(c.x * 11.0 + uTime * 3.1) * 0.008;
          vec4 wp = modelMatrix * vec4(position + vec3(0.0, 0.0, wave), 1.0);
          vWorldPos = wp.xyz;
          vNormalW = normalize(mat3(modelMatrix) * normalize(vec3(cos(d * 20.0 - uTime * 5.2) * c.x * 0.25, cos(d * 20.0 - uTime * 5.2) * c.y * 0.25, 1.0)));
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime; varying vec2 vUv; varying vec3 vWorldPos; varying vec3 vNormalW;
        void main() {
          vec2 c = (vUv - 0.5) * 2.0; float d = length(c);
          float fresnel = pow(1.0 - max(dot(normalize(cameraPosition - vWorldPos), vNormalW), 0.0), 3.0);
          float caustic = smoothstep(0.35, 1.3, sin(c.x * 14.0 + uTime * 2.2) * sin(c.y * 14.0 - uTime * 1.9) + sin((c.x + c.y) * 18.0 - uTime * 3.2) * 0.6);
          float ring = smoothstep(0.75, 0.98, sin(d * 22.0 - uTime * 5.4));
          vec3 col = mix(vec3(0.04, 0.30, 0.44), vec3(0.14, 0.62, 0.78), 1.0 - smoothstep(0.0, 0.95, d));
          col = mix(col, vec3(0.72, 0.92, 0.99), clamp(fresnel * 0.75, 0.0, 0.8));
          col += vec3(0.78, 0.96, 1.0) * (caustic * 0.38 + ring * 0.22);
          col = mix(col, vec3(0.95, 0.99, 1.0), smoothstep(0.0, 0.16, 0.16 - abs(d - 0.48)) * 0.32);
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
          gl_FragColor = vec4(mix(vec3(0.35, 0.82, 0.96), vec3(0.96, 0.99, 1.0), flow * 0.65), (0.35 + flow * 0.45) * core);
        }
      `
    });

    const fStone = mat(0x909699, 0.86, 0.05, { map: TEX.stone, bumpMap: TEX.stoneBump, bumpScale: 0.08 });
    const fountain = new THREE.Group();
    fountain.add(part(new THREE.CylinderGeometry(2.7, 2.95, 0.62, 24), fStone, [0, 0.31, 0]));
    const bw = new THREE.Mesh(new THREE.CircleGeometry(2.4, 36), liquidWaterMat); bw.rotation.x = -Math.PI / 2; bw.position.y = 0.61; fountain.add(bw);
    fountain.add(part(new THREE.CylinderGeometry(0.45, 0.62, 1.55, 16), fStone, [0, 1.12, 0]));
    fountain.add(part(new THREE.CylinderGeometry(1.15, 0.55, 0.3, 20), fStone, [0, 1.85, 0]));
    const uw = new THREE.Mesh(new THREE.CircleGeometry(1.02, 28), liquidWaterMat); uw.rotation.x = -Math.PI / 2; uw.position.y = 2.01; fountain.add(uw);
    fountain.add(part(new THREE.SphereGeometry(0.3, 14, 12), fStone, [0, 2.18, 0]));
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

    const mistCount = 54, mistPos = new Float32Array(mistCount * 3), mistPhase = new Float32Array(mistCount);
    for (let i = 0; i < mistCount; i++) {
      const a = Math.random() * Math.PI * 2, r = 0.6 + Math.random() * 1.1;
      mistPos[i * 3] = 21 + Math.cos(a) * r; mistPos[i * 3 + 1] = 0.7 + Math.random() * 1.3; mistPos[i * 3 + 2] = Math.sin(a) * r; mistPhase[i] = Math.random() * 6.28;
    }
    const mistGeo = new THREE.BufferGeometry(); mistGeo.setAttribute('position', new THREE.BufferAttribute(mistPos, 3));
    scene.add(new THREE.Points(mistGeo, new THREE.PointsMaterial({ color: 0xe6f8ff, size: 0.11, transparent: true, opacity: 0.72, depthWrite: false })));

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2, fx = 21 + Math.cos(a) * 3.15, fz = Math.sin(a) * 3.15;
      scene.add(part(new THREE.DodecahedronGeometry(0.28, 1), mat(i % 2 ? 0x2f6127 : 0x3b7230, 0.88), [fx, 0.22, fz]));
      scene.add(part(new THREE.SphereGeometry(0.09, 6, 6), mat([0xe85d75, 0xf6c542, 0xffffff, 0xe88d55][i % 4], 0.7), [fx, 0.44, fz], [0,0,0], false));
    }

    // Timber-Framed Semi-Realistic Buildings
    function buildBuilding(x, z, ry, roofTex, awningCol) {
      const g = new THREE.Group();
      const timber = mat(0x4b2e19, 0.86, 0, { map: TEX.wood });
      g.add(part(new THREE.BoxGeometry(6.6, 0.52, 5.2), fStone, [0, 0.26, 0]));
      g.add(part(new THREE.BoxGeometry(6.2, 3.0, 4.8), mat(0xe6d6bc, 0.9, 0, { map: TEX.plaster }), [0, 2.0, 0]));
      for (const sx of [-3.1, 3.1]) for (const sz of [-2.4, 2.4]) g.add(part(new THREE.BoxGeometry(0.26, 3.06, 0.26), timber, [sx, 2.02, sz]));
      const roof = part(new THREE.ConeGeometry(5.05, 2.45, 4), mat(0xffffff, 0.82, 0.04, { map: roofTex, bumpMap: TEX.roofBump, bumpScale: 0.08 }), [0, 4.65, 0], [0, Math.PI / 4, 0]);
      roof.scale.set(1.02, 1, 0.82); g.add(roof);
      g.add(part(new THREE.BoxGeometry(0.75, 1.8, 0.75), fStone, [1.8, 4.9, -0.9]));
      const puff = part(new THREE.SphereGeometry(0.24, 8, 6), new THREE.MeshBasicMaterial({ color: 0xf4f2ee, transparent: true, opacity: 0.45 }), [1.8, 6.0, -0.9], [0,0,0], false);
      g.add(puff); smokePuffs.push({ mesh: puff, baseY: 5.95, phase: Math.random() * 6.28 });
      g.add(part(new THREE.BoxGeometry(1.32, 2.05, 0.14), timber, [0, 1.52, 2.42]));
      g.add(part(new THREE.BoxGeometry(0.1, 0.1, 0.08), mat(0xf5ba38, 0.25, 0.9), [0.42, 1.45, 2.52]));
      g.add(part(new THREE.BoxGeometry(5.6, 0.22, 1.35), mat(awningCol, 0.85), [0, 2.72, 2.86], [0.22, 0, 0]));
      for (const wx of [-1.9, 1.9]) {
        const wMat = new THREE.MeshStandardMaterial({ color: 0xffe4a3, emissive: 0xffb74d, emissiveIntensity: 0.2, roughness: 0.25 });
        windowMats.push(wMat);
        g.add(part(new THREE.BoxGeometry(0.95, 0.95, 0.1), wMat, [wx, 1.95, 2.42], [0,0,0], false));
        g.add(part(new THREE.BoxGeometry(1.12, 0.1, 0.14), timber, [wx, 2.45, 2.44]));
        g.add(part(new THREE.BoxGeometry(0.06, 0.96, 0.14), timber, [wx, 1.95, 2.44]));
        g.add(part(new THREE.BoxGeometry(1.06, 0.24, 0.34), timber, [wx, 1.34, 2.56]));
        g.add(part(new THREE.SphereGeometry(0.12, 6, 5), mat(0xe85d75, 0.8), [wx - 0.24, 1.52, 2.56], [0,0,0], false));
        g.add(part(new THREE.SphereGeometry(0.12, 6, 5), mat(0xf6c542, 0.8), [wx + 0.22, 1.52, 2.56], [0,0,0], false));
      }
      g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); addCollider(x, z, 3.7);
    }
    buildBuilding(21, -11.5, 0, TEX.roofGreen, 0x2e7d32);
    buildBuilding(32.5, -1.5, -Math.PI / 2, TEX.roofRed, 0xd84315);
    buildBuilding(28.5, 10.5, Math.PI, TEX.roofSlate, 0x455a64);
    buildBuilding(13.5, 11.2, Math.PI, TEX.roofSlate, 0x6d4c41);
    buildBuilding(0, -8.5, 0, TEX.roofRed, 0xb73e3e);

    // Town Welcome Signpost & Street Lamps with Dusk Additive Halos
    const signG = new THREE.Group(), woodM = mat(0x6e4425, 0.85, 0, { map: TEX.wood });
    signG.add(part(new THREE.BoxGeometry(0.22, 2.8, 0.22), woodM, [0, 1.4, 0]));
    signG.add(part(new THREE.BoxGeometry(2.0, 0.95, 0.14), mat(0xffffff, 0.78, 0, { map: TEX.signTex }), [0, 2.35, 0.1]));
    signG.position.set(11.4, 0, -4.0); signG.rotation.y = -0.35; scene.add(signG); addCollider(11.4, -4.0, 0.65);

    for (const [lx, lz] of [[11.5, -2.5], [11.5, 2.5], [16.0, -7.2], [26.0, -7.2], [16.0, 6.8], [26.0, 6.8]]) {
      const lp = new THREE.Group();
      lp.add(part(new THREE.CylinderGeometry(0.08, 0.14, 3.4, 8), mat(0x282d31, 0.6, 0.65), [0, 1.7, 0]));
      const lm = new THREE.MeshStandardMaterial({ color: 0xfff0c2, emissive: 0xffb74d, emissiveIntensity: 0.25, roughness: 0.2 });
      lanternMats.push(lm);
      lp.add(part(new THREE.BoxGeometry(0.32, 0.42, 0.32), lm, [0, 3.55, 0], [0,0,0], false));
      const hMat = new THREE.SpriteMaterial({ color: 0xffc66e, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
      const halo = new THREE.Sprite(hMat); halo.position.set(0, 3.58, 0); halo.scale.set(2.8, 2.8, 1); lp.add(halo); lanternHalos.push(hMat);
      lp.add(part(new THREE.ConeGeometry(0.28, 0.22, 4), mat(0x282d31, 0.6, 0.65), [0, 3.85, 0], [0, Math.PI / 4, 0]));
      lp.position.set(lx, 0, lz); scene.add(lp); addCollider(lx, lz, 0.35);
    }
    const townGlow = new THREE.PointLight(0xffb74d, 0, 26, 1.4); townGlow.position.set(21, 4.2, 0); scene.add(townGlow); lampLights.push(townGlow);

    // Market Crates/Barrels & Bram's Blacksmith Anvil + Forge Glow
    const propCrate = (x, z, ry = 0) => {
      const g = new THREE.Group();
      g.add(part(new THREE.BoxGeometry(0.85, 0.72, 0.85), woodM, [0, 0.36, 0]));
      g.add(part(new THREE.CylinderGeometry(0.32, 0.35, 0.78, 10), mat(0x5b371d, 0.88), [0.85, 0.39, 0.15]));
      g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); addCollider(x, z, 0.7);
    };
    propCrate(17.4, -8.5, 0.2); propCrate(29.0, -3.5, -0.4);
    const anvil = new THREE.Group();
    anvil.add(part(new THREE.BoxGeometry(0.9, 0.35, 0.5), mat(0x2a2d30, 0.45, 0.82), [0, 0.58, 0]));
    anvil.add(part(new THREE.CylinderGeometry(0.3, 0.36, 0.42, 8), mat(0x4a2f19, 0.9), [0, 0.21, 0]));
    anvil.position.set(25.2, 0, 7.6); scene.add(anvil); addCollider(25.2, 7.6, 0.7);
    const forgeLight = new THREE.PointLight(0xff6b2b, 1.4, 8, 1.6); forgeLight.position.set(25.6, 1.2, 8.2); scene.add(forgeLight);

    // Benches with solid collision
    for (const [bx, bz, ry] of [[21, -4.7, 0], [21, 4.7, Math.PI], [16.3, 0, Math.PI / 2], [25.7, 0, -Math.PI / 2]]) {
      const b = new THREE.Group(), mW = mat(0x9b6b42, 0.82, 0, { map: TEX.wood }), mI = mat(0x2d3033, 0.6, 0.6);
      b.add(part(new THREE.BoxGeometry(1.9, 0.1, 0.56), mW, [0, 0.45, 0]));
      b.add(part(new THREE.BoxGeometry(1.9, 0.42, 0.08), mW, [0, 0.78, -0.24], [-0.14, 0, 0]));
      b.add(part(new THREE.BoxGeometry(0.1, 0.45, 0.48), mI, [-0.75, 0.22, 0]));
      b.add(part(new THREE.BoxGeometry(0.1, 0.45, 0.48), mI, [0.75, 0.22, 0]));
      b.position.set(bx, 0, bz); b.rotation.y = ry; scene.add(b); addCollider(bx, bz, 1.32);
    }

    // Homestead Well, Shipping Bin & Split-Rail Garden Fence
    const well = new THREE.Group();
    well.add(part(new THREE.CylinderGeometry(1.05, 1.15, 0.9, 14), fStone, [0, 0.45, 0]));
    const ww = new THREE.Mesh(new THREE.CircleGeometry(0.84, 18), liquidWaterMat); ww.rotation.x = -Math.PI / 2; ww.position.y = 0.86; well.add(ww);
    well.position.set(-5.8, 0, -3.2); scene.add(well); addCollider(-5.8, -3.2, 1.25);

    const bin = new THREE.Group();
    bin.add(part(new THREE.BoxGeometry(1.5, 0.95, 1.05), mat(0x7d4c27, 0.84, 0, { map: TEX.wood }), [0, 0.48, 0]));
    bin.add(part(new THREE.BoxGeometry(1.58, 0.14, 1.12), mat(0x523118, 0.86), [0, 0.98, 0]));
    bin.position.set(4.8, 0, -4.8); scene.add(bin); addCollider(4.8, -4.8, 1.05);

    const fenceSeg = (x1, z1, x2, z2) => {
      const len = Math.hypot(x2 - x1, z2 - z1), ang = Math.atan2(x2 - x1, z2 - z1);
      const fg = new THREE.Group();
      fg.add(part(new THREE.BoxGeometry(0.16, 0.92, 0.16), woodM, [0, 0.46, 0]));
      fg.add(part(new THREE.BoxGeometry(0.16, 0.92, 0.16), woodM, [0, 0.46, len]));
      fg.add(part(new THREE.BoxGeometry(0.08, 0.1, len), woodM, [0, 0.72, len / 2]));
      fg.add(part(new THREE.BoxGeometry(0.08, 0.1, len), woodM, [0, 0.38, len / 2]));
      fg.position.set(x1, 0, z1); fg.rotation.y = ang; scene.add(fg);
    };
    fenceSeg(-6.2, -2.6, -6.2, 6.2); fenceSeg(-6.2, 6.2, 4.4, 6.2);
    fenceSeg(4.4, 6.2, 4.4, 2.2); fenceSeg(4.4, -2.6, 4.4, -1.6);

    // Interactive Homestead Farm Plots (6x4 grid)
    const tileSize = 1.65, plotMeshes = new Map(), soilDryMat = mat(0xffffff, 0.94, 0, { map: TEX.soilDry }), soilWetMat = mat(0xffffff, 0.55, 0.08, { map: TEX.soilWet });
    const cursorRing = new THREE.Mesh(new THREE.RingGeometry(0.66, 0.8, 4), new THREE.MeshBasicMaterial({ color: 0xf5ba38, side: THREE.DoubleSide, transparent: true, opacity: 0.85 }));
    cursorRing.rotation.x = -Math.PI / 2; cursorRing.rotation.z = Math.PI / 4; scene.add(cursorRing);

    function syncPlotVisual(key) {
      const p = state.plots[key]; if (!p) return;
      let entry = plotMeshes.get(key);
      if (!entry) {
        const g = new THREE.Group();
        const soil = new THREE.Mesh(new THREE.PlaneGeometry(tileSize * 0.92, tileSize * 0.92), soilDryMat);
        soil.rotation.x = -Math.PI / 2; soil.position.y = 0.032; soil.receiveShadow = true; g.add(soil);
        const rim = new THREE.Mesh(new THREE.BoxGeometry(tileSize * 0.96, 0.04, tileSize * 0.96), mat(0x5b3b22, 0.92)); rim.position.y = 0.012; rim.receiveShadow = true; g.add(rim);
        g.position.set(p.gx * tileSize, 0, p.gz * tileSize); scene.add(g);
        entry = { g, soil, cropObj: null, stage: -1 }; plotMeshes.set(key, entry);
      }
      entry.soil.material = p.watered ? soilWetMat : soilDryMat;
      const st = p.cropId ? p.stage : 0;
      if (entry.stage !== st) {
        if (entry.cropObj) { entry.g.remove(entry.cropObj); entry.cropObj = null; }
        if (p.cropId) {
          const cg = new THREE.Group(), c = CROPS[p.cropId].color;
          if (st === 1) cg.add(part(new THREE.ConeGeometry(0.14, 0.35, 6), mat(0x55a83e, 0.8), [0, 0.18, 0]));
          else if (st === 2) cg.add(part(new THREE.DodecahedronGeometry(0.28, 0), mat(0x3a8c31, 0.8), [0, 0.3, 0]));
          else {
            cg.add(part(new THREE.DodecahedronGeometry(0.32, 0), mat(0x2e7d32, 0.8), [0, 0.24, 0]));
            cg.add(part(new THREE.SphereGeometry(0.24, 10, 8), mat(c, 0.55), [0, 0.48, 0]));
          }
          entry.g.add(cg); entry.cropObj = cg;
        }
        entry.stage = st;
      }
    }
    syncPlotFn = syncPlotVisual;
    if (Object.keys(state.plots).length === 0) {
      for (let gx = -1; gx <= 1; gx++) state.plots[`${gx},1`] = { gx, gz: 1, cropId: gx === 0 ? 'turnip' : (gx === 1 ? 'strawberry' : null), stage: gx === 0 ? 2 : (gx === 1 ? 3 : 0), progress: gx === 0 ? 12 : 30, watered: gx >= 0 };
    }
    Object.keys(state.plots).forEach(syncPlotVisual);

    const trees = [];
    for (let i = 0; i < 38; i++) {
      const a = hash2(i, 1.3) * Math.PI * 2, dist = 16 + hash2(i, 2.7) * 42;
      const tx = 10 + Math.cos(a) * dist, tz = Math.sin(a) * dist;
      if (Math.hypot(tx - 21, tz) < 15.5 || Math.hypot(tx, tz) < 11) continue;
      const tr = new THREE.Group();
      tr.add(part(new THREE.CylinderGeometry(0.26, 0.36, 2.6, 8), mat(0x5b3a24, 0.9), [0, 1.3, 0]));
      tr.add(part(new THREE.ConeGeometry(1.8, 3.8, 8), mat(0x285426, 0.88), [0, 3.7, 0]));
      tr.add(part(new THREE.ConeGeometry(1.3, 2.8, 8), mat(0x346b2f, 0.88), [0, 5.2, 0]));
      tr.position.set(tx, 0, tz); scene.add(tr); addCollider(tx, tz, 0.7);
      trees.push({ mesh: tr, x: tx, z: tz, hp: 3, cut: false });
    }

    // Wildflower Clusters in Meadow
    const flowerCols = [0xf6c542, 0xe85d75, 0xffffff, 0x9b8bf4];
    for (let i = 0; i < 48; i++) {
      const wx = (hash2(i * 2.1, 4.3) - 0.5) * 66 + 12, wz = (hash2(8.1, i * 1.7) - 0.5) * 52;
      if (Math.hypot(wx - 21, wz) < 10.6 || (wx > -1 && wx < 19 && Math.abs(wz) < 2.6) || (wx > -6.5 && wx < 5 && wz > -3.5 && wz < 6.8)) continue;
      const fl = part(new THREE.SphereGeometry(0.09, 6, 5), mat(flowerCols[i % 4], 0.72), [wx, 0.22, wz], [0,0,0], false);
      scene.add(fl);
    }

    farmActionFn = () => {
      const tx = state.player.x + Math.sin(state.player.yaw) * 1.4, tz = state.player.z + Math.cos(state.player.yaw) * 1.4;
      const gx = Math.round(tx / tileSize), gz = Math.round(tz / tileSize), key = `${gx},${gz}`;
      const tier = TOOLS[state.toolLevel] || TOOLS[0];
      if (state.activeTool === 3) {
        const tree = trees.find(t => !t.cut && Math.hypot(t.x - tx, t.z - tz) < 1.8);
        if (tree) {
          state.energy = Math.max(0, state.energy - tier.energy); sfx('chop');
          tree.hp -= tier.chopDmg;
          if (tree.hp <= 0) { tree.cut = true; scene.remove(tree.mesh); state.bag.wood += 3; spawnPopupFn(tree.x, 2.2, tree.z, '+3 Hardwood'); showToast('+3 Hardwood!'); }
          else showToast(`Chopped tree (${Math.max(0, tree.hp)} left)`);
          saveGame(); updateHUD(); return true;
        }
      }
      if (gx < -3 || gx > 2 || gz < -1 || gz > 3) return false;
      const p = state.plots[key];
      if (state.activeTool === 0 && !p) {
        state.energy = Math.max(0, state.energy - tier.energy); sfx('till');
        state.plots[key] = { gx, gz, cropId: null, stage: 0, progress: 0, watered: state.weatherIdx === 2 };
        syncPlotVisual(key); spawnPopupFn(gx * tileSize, 0.8, gz * tileSize, 'Tilled'); showToast('Tilled soil'); saveGame(); updateHUD(); return true;
      }
      if (state.activeTool === 1 && p && !p.cropId) {
        const ck = CROP_KEYS[state.activeSeedIdx];
        if (state.seeds[ck] <= 0) { showToast(`Out of ${CROPS[ck].name} seeds!`); return true; }
        state.seeds[ck]--; p.cropId = ck; p.stage = 1; p.progress = 0; sfx('plant');
        syncPlotVisual(key); spawnPopupFn(gx * tileSize, 0.9, gz * tileSize, `Planted ${CROPS[ck].name}`); showToast(`Planted ${CROPS[ck].name}`); saveGame(); updateHUD(); return true;
      }
      if (state.activeTool === 2 && p) {
        if (state.water <= 0) { showToast('Can empty! Refill at well or fountain.'); return true; }
        state.water--; p.watered = true; sfx('water');
        syncPlotVisual(key); spawnPopupFn(gx * tileSize, 0.9, gz * tileSize, 'Watered'); showToast('Watered plot'); saveGame(); updateHUD(); return true;
      }
      if (state.activeTool === 3 && p && p.cropId && p.stage >= 3) {
        const cid = p.cropId; state.bag[cid] = (state.bag[cid] || 0) + 1; sfx('harvest');
        spawnPopupFn(gx * tileSize, 1.4, gz * tileSize, `+1 ${CROPS[cid].name}!`);
        showToast(`Harvested ${CROPS[cid].name}!`); p.cropId = null; p.stage = 0; p.progress = 0;
        syncPlotVisual(key); saveGame(); updateHUD(); return true;
      }
      return false;
    };

    // Thin 5-segment curved Bezier wind grass
    const segs = 5, width = 0.032, height = 0.74, curve = 0.24, vc = (segs + 1) * 2 + 1;
    const pos = new Float32Array(vc * 3), uv = new Float32Array(vc * 2), idx = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs, zc = 2 * (1 - t) * t * curve + t * t * curve * 0.6, y = t * height, w = width * (1 - t * 0.86), vi = i * 2;
      pos[vi * 3] = -w * 0.5; pos[vi * 3 + 1] = y; pos[vi * 3 + 2] = zc; uv[vi * 2] = 0; uv[vi * 2 + 1] = t;
      pos[(vi + 1) * 3] = w * 0.5; pos[(vi + 1) * 3 + 1] = y; pos[(vi + 1) * 3 + 2] = zc; uv[(vi + 1) * 2] = 1; uv[(vi + 1) * 2 + 1] = t;
    }
    const tip = (segs + 1) * 2; pos[tip * 3] = 0; pos[tip * 3 + 1] = height; pos[tip * 3 + 2] = curve * 0.9; uv[tip * 2] = 0.5; uv[tip * 2 + 1] = 1;
    for (let i = 0; i < segs; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } idx.push(segs * 2, segs * 2 + 1, tip);
    const bladeGeo = new THREE.BufferGeometry();
    bladeGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); bladeGeo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); bladeGeo.setIndex(idx);

    const grassUniforms = { uTime: { value: 0 }, uPlayer: { value: new THREE.Vector3(13, 0, 0.8) }, uSunDir: { value: new THREE.Vector3(0.45, 0.82, 0.35).normalize() }, uDay: { value: 1.0 }, uFogCol: { value: new THREE.Color(0x9bc8e2) } };
    const grassMat = new THREE.ShaderMaterial({
      vertexShader: `
        attribute vec3 aOffset; attribute float aScale; attribute float aRot;
        uniform float uTime; uniform vec3 uPlayer; uniform vec3 uSunDir;
        varying float vH; varying float vBack; varying float vFogD;
        void main() {
          vH = uv.y; float c = cos(aRot), s = sin(aRot); vec3 p = position * aScale;
          float w = (sin(uTime * 1.1 + aOffset.x * 0.08 + aOffset.z * 0.06) * 0.14 + sin(uTime * 1.8 + aOffset.x * 0.22) * 0.12 + sin(uTime * 3.1 - aOffset.z * 0.26) * 0.09) * vH * vH * aScale;
          vec3 wp = aOffset + vec3(p.x * c - p.z * s + w, p.y, p.x * s + p.z * c + w * 0.6);
          vec2 tb = wp.xz - uPlayer.xz; float d = length(tb);
          if (d < 1.55 && d > 0.001) { float push = pow(1.0 - d / 1.55, 2.0) * vH * 0.72; wp.xz += (tb / d) * push; wp.y -= push * 0.35; }
          vBack = pow(max(0.0, dot(normalize(cameraPosition - wp), -uSunDir)), 2.2) * vH;
          vec4 mv = modelViewMatrix * vec4(wp, 1.0); vFogD = -mv.z; gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform float uDay; uniform vec3 uFogCol; varying float vH; varying float vBack; varying float vFogD;
        void main() {
          vec3 col = mix(vec3(0.09, 0.20, 0.07), vec3(0.46, 0.66, 0.24), pow(vH, 0.85)) * mix(0.28, 1.0, uDay) + vec3(1.0, 0.88, 0.62) * vBack * 0.3 * uDay;
          float fog = 1.0 - exp(-0.008 * 0.008 * vFogD * vFogD);
          gl_FragColor = vec4(mix(col, uFogCol, clamp(fog, 0.0, 1.0)), 1.0);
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
        if (Math.hypot(wx - 21, wz) < 10.1 || (wx > -1 && wx < 19 && Math.abs(wz) < 2.1) || (Math.abs(wx) < 4.5 && wz < -4 && wz > -12) || (wx > -5.5 && wx < 4.2 && wz > -2.5 && wz < 5.8)) continue;
        off[n * 3] = wx; off[n * 3 + 1] = -0.02; off[n * 3 + 2] = wz; sc[n] = 0.55 + hash2(wx, wz) * 0.74; rt[n] = hash2(wz, wx) * Math.PI * 2; n++;
      }
      g.instanceCount = n;
      g.setAttribute('aOffset', new THREE.InstancedBufferAttribute(off, 3));
      g.setAttribute('aScale', new THREE.InstancedBufferAttribute(sc, 1));
      g.setAttribute('aRot', new THREE.InstancedBufferAttribute(rt, 1));
      grassMesh = new THREE.Mesh(g, grassMat); grassMesh.frustumCulled = false; scene.add(grassMesh);
    };
    buildGrassFn();

    // Clouds & Rain & Fireflies
    const clouds = [];
    for (let i = 0; i < 8; i++) {
      const cg = new THREE.Group(), cm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.72 });
      cg.add(part(new THREE.SphereGeometry(2.6, 8, 6), cm, [0,0,0], [0,0,0], false));
      cg.add(part(new THREE.SphereGeometry(1.9, 8, 6), cm, [2.2,-0.3,0.4], [0,0,0], false));
      cg.position.set(-40 + i * 16, 26 + (i % 3) * 3, -18 + (i % 4) * 14); scene.add(cg); clouds.push(cg);
    }
    const rainGeo = new THREE.BufferGeometry(), rainArr = new Float32Array(180 * 3);
    for (let i = 0; i < 180; i++) { rainArr[i * 3] = (Math.random() - 0.5) * 40; rainArr[i * 3 + 1] = Math.random() * 18; rainArr[i * 3 + 2] = (Math.random() - 0.5) * 40; }
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainArr, 3));
    const rainPts = new THREE.Points(rainGeo, new THREE.PointsMaterial({ color: 0xaad8ff, size: 0.14, transparent: true, opacity: 0.65 }));
    scene.add(rainPts);

    const ffGeo = new THREE.BufferGeometry(), ffArr = new Float32Array(45 * 3);
    for (let i = 0; i < 45; i++) { ffArr[i * 3] = (Math.random() - 0.5) * 32; ffArr[i * 3 + 1] = 0.6 + Math.random() * 2.2; ffArr[i * 3 + 2] = (Math.random() - 0.5) * 32; }
    ffGeo.setAttribute('position', new THREE.BufferAttribute(ffArr, 3));
    const ffMat = new THREE.PointsMaterial({ color: 0xffe46e, size: 0.18, transparent: true, opacity: 0 });
    const ffPts = new THREE.Points(ffGeo, ffMat); scene.add(ffPts);

    // Sunlit Daytime Pollen Motes & Soaring Valley Birds
    const polGeo = new THREE.BufferGeometry(), polArr = new Float32Array(55 * 3);
    for (let i = 0; i < 55; i++) { polArr[i * 3] = (Math.random() - 0.5) * 34; polArr[i * 3 + 1] = 0.5 + Math.random() * 4.2; polArr[i * 3 + 2] = (Math.random() - 0.5) * 34; }
    polGeo.setAttribute('position', new THREE.BufferAttribute(polArr, 3));
    const polMat = new THREE.PointsMaterial({ color: 0xfff3b8, size: 0.11, transparent: true, opacity: 0.45, depthWrite: false });
    const polPts = new THREE.Points(polGeo, polMat); scene.add(polPts);
    const birds = [];
    for (let i = 0; i < 6; i++) {
      const bg = new THREE.Group(), bm = mat(0x2d3238, 0.8);
      const wl = part(new THREE.BoxGeometry(0.46, 0.04, 0.16), bm, [-0.24, 0, 0], [0,0,0], false);
      const wr = part(new THREE.BoxGeometry(0.46, 0.04, 0.16), bm, [0.24, 0, 0], [0,0,0], false);
      bg.add(wl, wr); scene.add(bg);
      birds.push({ g: bg, wl, wr, ang: i * 1.05, r: 16 + (i % 3) * 6, h: 15 + (i % 3) * 3.5, spd: 0.24 + (i % 2) * 0.08 });
    }

    // Player & Held Tool Mesh synced with activeTool + toolLevel metal tint
    const farmer = buildCharacter({ pack: true, scarf: true }); scene.add(farmer);
    const handTool = new THREE.Group(); handTool.position.set(0, -0.26, 0.12); handTool.rotation.x = Math.PI * 0.42;
    const toolHandle = part(new THREE.CylinderGeometry(0.03, 0.032, 0.72, 6), mat(0x6e4425, 0.85), [0, 0.25, 0]);
    const toolMetalMat = mat(TOOLS[state.toolLevel].metal, 0.35, 0.78);
    const hoeHead = part(new THREE.BoxGeometry(0.08, 0.06, 0.28), toolMetalMat, [0, 0.6, 0.12]);
    const axeHead = part(new THREE.BoxGeometry(0.07, 0.22, 0.24), toolMetalMat, [0, 0.55, 0.1]);
    const canMesh = part(new THREE.CylinderGeometry(0.11, 0.13, 0.22, 10), mat(0x3a9bd5, 0.4, 0.55), [0, 0.05, 0.08], [Math.PI * 0.2, 0, 0]);
    const seedBag = part(new THREE.BoxGeometry(0.18, 0.2, 0.1), mat(0xd8b272, 0.9), [0, 0.04, 0.06]);
    handTool.add(toolHandle, hoeHead, axeHead, canMesh, seedBag);
    farmer.userData.rArm.elbow.add(handTool);
    syncToolVisualFn = () => {
      toolMetalMat.color.setHex(TOOLS[state.toolLevel].metal);
      toolHandle.visible = state.activeTool === 0 || state.activeTool === 3;
      hoeHead.visible = state.activeTool === 0;
      seedBag.visible = state.activeTool === 1;
      canMesh.visible = state.activeTool === 2;
      axeHead.visible = state.activeTool === 3;
    };
    syncToolVisualFn();

    const labelLayer = document.getElementById('label-layer');
    npcs = [
      { id: 'clara', name: 'Clara', role: 'Seed Shopkeeper', line: 'Fresh seeds arrived! Rain keeps every plot watered for free.', x: 21, z: -7.5, patrol: [[19.2, -7.2], [22.6, -7.2]], cfg: { shirt: 0xfff3e0, pants: 0x3b6e4c, apron: 0x2e7d32, hat: 'straw', band: 0x2e7d32 } },
      { id: 'bram', name: 'Bram', role: 'Village Blacksmith', line: 'I can forge Copper, Steel, or Gold tools for faster harvests and bonus sell prices!', x: 27.2, z: 6.2, patrol: [[26.2, 6.0], [28.6, 5.8]], cfg: { shirt: 0x546e7a, pants: 0x263238, apron: 0x4e342e, hat: 'none', beard: true } },
      { id: 'milo', name: 'Milo', role: 'Master Baker', line: 'Take a warm Energy Croissant (+40 Energy) on the house!', x: 26.8, z: -1.6, patrol: [[26.4, -2.6], [26.6, -0.4]], cfg: { shirt: 0xffffff, pants: 0x4e342e, apron: 0xd84315, hat: 'chef' } },
      { id: 'tessa', name: 'Tessa', role: 'Carpenter', line: 'I pay a bonus for fresh Hardwood bundles from the valley pines!', x: 14.5, z: 6.2, patrol: [[13.5, 6.2], [16.0, 5.6]], cfg: { shirt: 0xb73e3e, pants: 0x365c96, apron: 0x795548, hat: 'none', scarf: true, scarfCol: 0x365c96 } }
    ].map(d => {
      const mesh = buildCharacter(d.cfg); mesh.position.set(d.x, 0, d.z); scene.add(mesh);
      const el = document.createElement('div'); el.className = 'npc-label'; el.textContent = d.name; labelLayer.appendChild(el);
      return { ...d, mesh, el, yaw: 0, targetIdx: 0, pause: 1.5, walkCycle: 0 };
    });

    const skyDayT = new THREE.Color(0x2d6ea8), skyDayH = new THREE.Color(0xadd4eb), skyNightT = new THREE.Color(0x0c1730), skyNightH = new THREE.Color(0x213659), skySunsetH = new THREE.Color(0xf2a56d);
    let last = performance.now(), hudT = 0; const vProj = new THREE.Vector3();

    function tick(now) {
      requestAnimationFrame(tick);
      const tSec = now * 0.001, dt = Math.min(0.05, (now - last) / 1000); last = now;
      grassUniforms.uTime.value = tSec; waterUniforms.uTime.value = tSec;
      state.timeMinutes = (state.timeMinutes + dt * 6) % 1440;

      // Distance-faded fountain audio
      if (audio.enabled && audio.waterGain) {
        const df = Math.hypot(state.player.x - 21, state.player.z);
        audio.waterGain.gain.value = Math.max(0, 1 - df / 18) * 0.065;
      }

      // Real-time crop growth when watered
      Object.keys(state.plots).forEach(k => {
        const p = state.plots[k];
        if (p.cropId && p.watered && p.stage < 3) {
          p.progress += dt;
          const ns = p.progress >= CROPS[p.cropId].growSecs ? 3 : (p.progress >= CROPS[p.cropId].growSecs * 0.5 ? 2 : 1);
          if (ns !== p.stage) { p.stage = ns; syncPlotVisual(k); }
        }
      });

      const mp = mistGeo.attributes.position.array;
      for (let i = 0; i < mistCount; i++) mp[i * 3 + 1] = 0.68 + ((tSec * 0.9 + mistPhase[i]) % 1.25);
      mistGeo.attributes.position.needsUpdate = true;
      smokePuffs.forEach(s => { const t = (tSec * 0.55 + s.phase) % 1.0; s.mesh.position.y = s.baseY + t * 2.1; s.mesh.scale.setScalar(0.6 + t * 1.15); s.mesh.material.opacity = (1 - t) * 0.42; });
      clouds.forEach(c => { c.position.x += dt * 0.45; if (c.position.x > 65) c.position.x = -55; });
      forgeLight.intensity = 1.1 + Math.sin(tSec * 8.5) * 0.35;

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

      const tgX = Math.round((state.player.x + Math.sin(state.player.yaw) * 1.4) / tileSize);
      const tgZ = Math.round((state.player.z + Math.cos(state.player.yaw) * 1.4) / tileSize);
      cursorRing.visible = tgX >= -3 && tgX <= 2 && tgZ >= -1 && tgZ <= 3;
      cursorRing.position.set(tgX * tileSize, 0.055, tgZ * tileSize);

      let hintText = '';
      npcs.forEach(n => {
        const d = Math.hypot(n.x - state.player.x, n.z - state.player.z); let nMove = 0;
        if (d < 4.4) n.yaw = lerpAngle(n.yaw, Math.atan2(state.player.x - n.x, state.player.z - n.z), Math.min(1, dt * 8));
        else {
          const tgt = n.patrol[n.targetIdx], dx = tgt[0] - n.x, dz = tgt[1] - n.z, pd = Math.hypot(dx, dz);
          if (pd < 0.25) { n.pause -= dt; if (n.pause <= 0) { n.targetIdx = (n.targetIdx + 1) % n.patrol.length; n.pause = 2.2 + Math.random() * 2; } }
          else { n.x += (dx / pd) * 1.45 * dt; n.z += (dz / pd) * 1.45 * dt; n.yaw = lerpAngle(n.yaw, Math.atan2(dx, dz), Math.min(1, dt * 7)); n.walkCycle += dt * 3.1; nMove = 0.6; }
        }
        n.mesh.position.set(n.x, 0, n.z); n.mesh.rotation.y = n.yaw; animateRig(n.mesh, nMove, n.walkCycle, dt, tSec, 0, 0.36);
        if (d < 3.4) hintText = `Space / Tap to talk to ${n.name}`;
        vProj.set(n.x, 2.38, n.z).project(camera);
        n.el.style.left = `${(vProj.x * 0.5 + 0.5) * window.innerWidth}px`; n.el.style.top = `${(-vProj.y * 0.5 + 0.5) * window.innerHeight}px`;
        n.el.style.opacity = vProj.z < 1 && d < 26 ? '1' : '0';
      });
      const hEl = document.getElementById('context-hint'); hEl.textContent = hintText; hEl.classList.toggle('visible', !!hintText);

      // Update floating world popups
      for (let i = popups.length - 1; i >= 0; i--) {
        const p = popups[i]; p.life -= dt * 0.85; p.y += dt * 1.05;
        if (p.life <= 0) { p.el.remove(); popups.splice(i, 1); continue; }
        vProj.set(p.x, p.y, p.z).project(camera);
        p.el.style.left = `${(vProj.x * 0.5 + 0.5) * window.innerWidth}px`; p.el.style.top = `${(-vProj.y * 0.5 + 0.5) * window.innerHeight}px`;
        p.el.style.opacity = String(Math.max(0, p.life));
      }

      // Dynamic Day/Night Atmosphere Cycle
      const ang = (state.timeMinutes / 1440 - 0.25) * Math.PI * 2, sunY = Math.sin(ang);
      const dayF = Math.max(0.08, Math.min(1, (sunY + 0.16) * 1.45));
      const sunsetW = Math.exp(-Math.pow((sunY - 0.08) * 4.5, 2));
      skyUniforms.uTopColor.value.copy(skyNightT).lerp(skyDayT, dayF);
      skyUniforms.uHorizonColor.value.copy(skyNightH).lerp(skyDayH, dayF).lerp(skySunsetH, sunsetW * 0.65);
      scene.fog.color.copy(skyUniforms.uHorizonColor.value);
      grassUniforms.uFogCol.value.copy(skyUniforms.uHorizonColor.value);
      grassUniforms.uDay.value = dayF;
      sunLight.intensity = (0.22 + dayF * 1.15) * (state.weatherIdx === 2 ? 0.65 : 1.0);
      const nightGlow = (1 - dayF) * 1.65;
      windowMats.forEach(m => { m.emissiveIntensity = 0.12 + nightGlow * 0.9; });
      lanternMats.forEach(m => { m.emissiveIntensity = 0.2 + nightGlow * 1.1; });
      lampLights.forEach(l => { l.intensity = nightGlow * 1.4; });
      ffMat.opacity = Math.max(0, Math.min(0.9, (0.55 - dayF) * 2.2));
      ffPts.position.set(state.player.x, 0, state.player.z); ffPts.rotation.y += dt * 0.08;
      rainPts.visible = state.weatherIdx === 2;
      if (rainPts.visible) {
        rainPts.position.set(state.player.x, 0, state.player.z);
        const rp = rainGeo.attributes.position.array;
        for (let i = 0; i < 180; i++) { rp[i * 3 + 1] -= dt * 22; if (rp[i * 3 + 1] < 0) rp[i * 3 + 1] = 18; }
        rainGeo.attributes.position.needsUpdate = true;
      }

      camera.position.lerp(new THREE.Vector3(state.player.x + Math.sin(camYaw) * Math.cos(camPitch) * camDist, 1.55 + Math.sin(camPitch) * camDist, state.player.z + Math.cos(camYaw) * Math.cos(camPitch) * camDist), 0.1);
      camera.lookAt(state.player.x, 1.25, state.player.z);
      skyDome.position.copy(camera.position);
      starField.position.copy(camera.position); starMat.opacity = Math.max(0, Math.min(0.88, (0.52 - dayF) * 2.2));
      moonDisc.position.set(camera.position.x - Math.cos(ang) * 125, Math.max(-20, -sunY * 115), camera.position.z - 52);
      moonMat.opacity = Math.max(0, Math.min(0.95, (0.48 - dayF) * 2.4));
      lanternHalos.forEach(hm => { hm.opacity = Math.max(0, Math.min(0.55, nightGlow * 0.34)); });
      const wetRain = state.weatherIdx === 2;
      puddleMat.opacity = wetRain ? 0.58 : 0; cobbleMat.roughness = wetRain ? 0.44 : 0.88;
      polMat.opacity = wetRain ? 0 : Math.max(0.1, dayF * 0.48);
      polPts.position.set(state.player.x + Math.sin(tSec * 0.2) * 1.2, Math.sin(tSec * 0.4) * 0.2, state.player.z);
      birds.forEach(b => {
        b.ang += dt * b.spd; const bx = 12 + Math.cos(b.ang) * b.r, bz = Math.sin(b.ang) * b.r;
        b.g.position.set(bx, b.h + Math.sin(tSec * 0.8 + b.ang) * 0.8, bz); b.g.rotation.y = -b.ang;
        const flap = Math.sin(tSec * 7.5 + b.ang * 3) * 0.45; b.wl.rotation.z = flap; b.wr.rotation.z = -flap;
      });
      sunLight.position.set(state.player.x + 22, Math.max(12, 36 * dayF), state.player.z + 18); sunLight.target.position.set(state.player.x, 0, state.player.z);

      hudT += dt; if (hudT > 0.25) { hudT = 0; updateHUD(); }
      renderer.render(scene, camera);
    }
    window.addEventListener('resize', () => { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight); });
    requestAnimationFrame(tick);
  } catch (err) {
    showToast('3D Init: ' + (err && err.message ? err.message : err));
  }
})();
