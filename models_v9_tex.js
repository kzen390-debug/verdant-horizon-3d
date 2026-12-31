(function () {
  if (typeof THREE === 'undefined') return;
  const clothCache = new Map(), faceCache = new Map();
  const hexToRgb = h => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
  const rgb = (r, g, b, a) => {
    const c = v => Math.max(0, Math.min(255, Math.round(v)));
    return a == null ? `rgb(${c(r)},${c(g)},${c(b)})` : `rgba(${c(r)},${c(g)},${c(b)},${a})`;
  };
  const tex2d = (S, fn, rx, ry, srgb) => {
    const cv = document.createElement('canvas'); cv.width = cv.height = S;
    fn(cv.getContext('2d'), S);
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx || 1, ry || 1);
    if (srgb && THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  function makeClothMaps(hex, st) {
    const k = hex + '_' + st;
    if (clothCache.has(k)) return clothCache.get(k);
    const [br, bg, bb] = hexToRgb(hex);
    const map = tex2d(512, (x, S) => {
      x.fillStyle = rgb(br, bg, bb); x.fillRect(0, 0, S, S);
      if (st === 'denim') {
        x.strokeStyle = rgb(br + 18, bg + 20, bb + 26, 0.28); x.lineWidth = 2;
        for (let i = -S; i < S * 2; i += 6) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i - S, S); x.stroke(); }
        x.strokeStyle = 'rgba(235,186,105,0.72)'; x.lineWidth = 3; x.setLineDash([10, 6]);
        x.strokeRect(18, 18, S - 36, S - 36); x.setLineDash([]);
      } else if (st === 'knit') {
        for (let y = 0; y < S; y += 16) for (let i = 0; i < S; i += 24) {
          x.strokeStyle = rgb(br + 24, bg + 24, bb + 24, 0.28); x.lineWidth = 3;
          x.beginPath(); x.moveTo(i, y); x.lineTo(i + 12, y + 14); x.lineTo(i + 24, y); x.stroke();
        }
      } else if (st === 'apron') {
        for (let y = 0; y < S; y += 6) { x.fillStyle = rgb(br + (y % 12 ? -14 : 12), bg + (y % 12 ? -14 : 12), bb + (y % 12 ? -14 : 12), 0.14); x.fillRect(0, y, S, 3); }
        x.fillStyle = rgb(br - 22, bg - 22, bb - 22, 0.34); x.fillRect(S * 0.22, S * 0.48, S * 0.56, S * 0.34);
        x.strokeStyle = 'rgba(245,232,208,0.62)'; x.lineWidth = 3; x.setLineDash([8, 6]);
        x.strokeRect(18, 18, S - 36, S - 36); x.strokeRect(S * 0.22, S * 0.48, S * 0.56, S * 0.34); x.setLineDash([]);
      } else {
        for (let y = 0; y < S; y += 6) { x.fillStyle = rgb(br + (y % 12 ? -12 : 14), bg + (y % 12 ? -12 : 14), bb + (y % 12 ? -12 : 14), 0.14); x.fillRect(0, y, S, 3); }
        for (let i = 0; i < S; i += 6) { x.fillStyle = rgb(br + (i % 12 ? -10 : 10), bg + (i % 12 ? -10 : 10), bb + (i % 12 ? -10 : 10), 0.1); x.fillRect(i, 0, 3, S); }
      }
      for (let i = 0; i < 450; i++) { x.fillStyle = i % 2 ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.04)'; x.fillRect((i * 97) % S, (i * 211) % S, 3, 3); }
    }, 1, 1, true);
    const bump = tex2d(512, (x, S) => {
      x.fillStyle = '#808080'; x.fillRect(0, 0, S, S);
      for (let y = 0; y < S; y += 6) { x.fillStyle = y % 12 ? '#6a6a6a' : '#9c9c9c'; x.fillRect(0, y, S, 3); }
    }, 1, 1, false);
    const out = { map, bump }; clothCache.set(k, out); return out;
  }
  function makeSquircleHeadGeo(w, h, d, r) {
    const g = new THREE.BoxGeometry(w, h, d, 8, 8, 8), pos = g.attributes.position;
    const hx = w * 0.5 - r, hy = h * 0.5 - r, hz = d * 0.5 - r;
    const v = new THREE.Vector3(), c = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      c.set(Math.max(-hx, Math.min(hx, v.x)), Math.max(-hy, Math.min(hy, v.y)), Math.max(-hz, Math.min(hz, v.z)));
      v.sub(c); if (v.lengthSq() > 1e-6) { v.normalize().multiplyScalar(r).add(c); pos.setXYZ(i, v.x, v.y, v.z); }
    }
    g.computeVertexNormals(); return g;
  }
  function makeAnimeFaceTex(eyeHex, browHex, mood) {
    const k = eyeHex + '_' + browHex + '_' + mood;
    if (faceCache.has(k)) return faceCache.get(k);
    const t = tex2d(512, (x) => {
      x.clearRect(0, 0, 512, 512);
      for (const bx of [118, 394]) {
        const bg = x.createRadialGradient(bx, 314, 4, bx, 314, 52);
        bg.addColorStop(0, 'rgba(238,118,108,0.34)'); bg.addColorStop(1, 'rgba(238,118,108,0)');
        x.fillStyle = bg; x.beginPath(); x.ellipse(bx, 314, 52, 30, 0, 0, 6.283); x.fill();
      }
      for (const s of [-1, 1]) {
        x.save(); x.translate(256 + s * 104, 236);
        x.fillStyle = '#faf8f6'; x.beginPath(); x.ellipse(0, 0, 48, 56, 0, 0, 6.283); x.fill();
        x.save(); x.beginPath(); x.ellipse(0, 0, 46, 54, 0, 0, 6.283); x.clip();
        const ig = x.createLinearGradient(0, -48, 0, 50);
        ig.addColorStop(0, '#141824'); ig.addColorStop(0.35, eyeHex); ig.addColorStop(0.82, eyeHex); ig.addColorStop(1, '#e8f6ff');
        x.fillStyle = ig; x.beginPath(); x.ellipse(0, 6, 36, 44, 0, 0, 6.283); x.fill();
        x.fillStyle = '#11131a'; x.beginPath(); x.ellipse(0, 4, 17, 23, 0, 0, 6.283); x.fill();
        x.fillStyle = 'rgba(255,255,255,0.48)'; x.beginPath(); x.ellipse(0, 32, 22, 10, 0, 0, 6.283); x.fill();
        x.restore();
        x.fillStyle = '#fff'; x.beginPath(); x.ellipse(-14, -18, 12, 14, -0.2, 0, 6.283); x.fill();
        x.beginPath(); x.ellipse(16, 16, 5.5, 5.5, 0, 0, 6.283); x.fill();
        x.strokeStyle = '#1c1412'; x.lineWidth = 12; x.lineCap = 'round';
        x.beginPath(); x.moveTo(-48 * s, -16); x.quadraticCurveTo(0, -68, 52 * s, -10); x.stroke();
        x.strokeStyle = 'rgba(42,28,22,0.55)'; x.lineWidth = 4;
        x.beginPath(); x.moveTo(-28 * s, 50); x.quadraticCurveTo(0, 58, 28 * s, 48); x.stroke();
        x.strokeStyle = browHex; x.lineWidth = 10; x.lineCap = 'round';
        x.beginPath(); x.moveTo(-42 * s, -88); x.quadraticCurveTo(0, -104, 42 * s, -82); x.stroke();
        x.restore();
      }
      x.fillStyle = 'rgba(150,92,66,0.48)'; x.beginPath(); x.ellipse(256, 304, 7, 4, 0, 0, 6.283); x.fill();
      x.strokeStyle = '#6b3228'; x.lineWidth = 7; x.lineCap = 'round';
      if (mood === 'grin') {
        x.fillStyle = '#a8443b'; x.beginPath(); x.moveTo(212, 356); x.quadraticCurveTo(256, 396, 300, 356); x.closePath(); x.fill();
        x.fillStyle = '#fff9f5'; x.fillRect(226, 357, 60, 10);
        x.beginPath(); x.moveTo(212, 356); x.quadraticCurveTo(256, 396, 300, 356); x.stroke();
      } else {
        x.beginPath(); x.moveTo(224, 358); x.quadraticCurveTo(256, 382, 288, 358); x.stroke();
      }
    }, 1, 1, true);
    faceCache.set(k, t); return t;
  }
  window.VH9Tex = { hexToRgb, rgb, tex2d, makeClothMaps, makeSquircleHeadGeo, makeAnimeFaceTex };
})();
