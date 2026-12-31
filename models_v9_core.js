(function () {
  if (typeof THREE === 'undefined' || !window.VH9Tex) return;
  const { hexToRgb, rgb, tex2d, makeClothMaps, makeSquircleHeadGeo, makeAnimeFaceTex } = window.VH9Tex;
  const swayed = []; let cIdx = 0;
  const STYLES = [[0x4b2e19,'#3b82f6','farmer','warm'],[0x7a4224,'#10b981','long','warm'],[0x2e221d,'#d97706','short','grin'],[0x9c6234,'#f59e0b','short','grin'],[0x3e2723,'#6366f1','long','warm']];
  const hash2 = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  function lock(m, len, wid, thk, cz, cx) {
    const g = new THREE.BoxGeometry(wid, len, thk, 2, 5, 2), pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i), t = 0.5 - y / len, tp = Math.max(0.18, 1 - t * 0.78);
      pos.setXYZ(i, pos.getX(i) * tp + cx * t * t, y - len * 0.48, pos.getZ(i) * tp + cz * t * t);
    }
    g.computeVertexNormals(); const ms = new THREE.Mesh(g, m); ms.castShadow = true; return ms;
  }
  function hair(hx, st) {
    const grp = new THREE.Group(), [r, g, b] = hexToRgb(hx);
    const mM = new THREE.MeshStandardMaterial({ color: hx, roughness: 0.72, metalness: 0.06 });
    const mD = new THREE.MeshStandardMaterial({ color: (Math.max(0, r - 28) << 16) | (Math.max(0, g - 24) << 8) | Math.max(0, b - 20), roughness: 0.78 });
    const mH = new THREE.MeshStandardMaterial({ color: (Math.min(255, r + 36) << 16) | (Math.min(255, g + 32) << 8) | Math.min(255, b + 26), roughness: 0.62 });
    const dm = new THREE.Mesh(new THREE.SphereGeometry(0.288, 16, 12, 0, 6.283, 0, 1.82), mM);
    dm.scale.set(1.02, 0.88, 1); dm.position.set(0, 0.095, -0.015); dm.castShadow = true; grp.add(dm);
    const bk = new THREE.Mesh(new THREE.BoxGeometry(0.52, st === 'long' ? 0.5 : 0.34, 0.16), mD);
    bk.position.set(0, st === 'long' ? -0.06 : 0.03, -0.21); bk.castShadow = true; grp.add(bk);
    [[-0.17,0.24,0.24,0.23,0.09,-0.03,0.14],[-0.08,0.26,0.25,0.21,0.1,-0.02,0.08],[0.01,0.26,0.25,0.24,0.1,0,0.04],[0.1,0.26,0.25,0.2,0.095,0.02,-0.06],[0.18,0.24,0.24,0.23,0.09,0.03,-0.14]].forEach(([x,y,z,l,w,cx,rz],i) => {
      const k = lock(i === 2 ? mH : mM, l, w, 0.055, 0.05, cx); k.position.set(x,y,z); k.rotation.set(0.08,0,rz); grp.add(k);
    });
    for (const sx of [-1, 1]) { const sd = lock(mD, st === 'long' ? 0.44 : 0.3, 0.1, 0.12, 0.03, -sx * 0.03); sd.position.set(sx * 0.255, 0.19, 0.07); sd.rotation.set(0.04, 0, sx * 0.06); grp.add(sd); }
    for (let i = -1; i <= 1; i++) { const sw = lock(i === 0 ? mH : mM, 0.28, 0.12, 0.055, -0.06, i * 0.02); sw.position.set(i * 0.12, 0.31, -0.06); sw.rotation.set(0.95, 0, i * 0.08); grp.add(sw); }
    return grp;
  }
  let barkMat, headGeo, faceGeo, leafGeo, leafMat;
  function init() {
    if (barkMat) return;
    const bm = tex2d(512, (x, S) => { x.fillStyle = '#4e3522'; x.fillRect(0, 0, S, S); for (let i = 0; i < S; i += 14) { const sh = ((i * 37) % 30) - 15; x.fillStyle = rgb(78 + sh, 52 + sh * 0.7, 34 + sh * 0.5); x.fillRect(i, 0, 12, S); x.fillStyle = 'rgba(24,14,8,0.48)'; x.fillRect(i + 11, (i * 19) % 120, 4, S * 0.7); } }, 1, 2, true);
    const bb = tex2d(512, (x, S) => { x.fillStyle = '#707070'; x.fillRect(0, 0, S, S); for (let i = 0; i < S; i += 14) { x.fillStyle = '#a4a4a4'; x.fillRect(i + 2, 0, 8, S); x.fillStyle = '#383838'; x.fillRect(i + 11, 0, 4, S); } }, 1, 2, false);
    barkMat = new THREE.MeshStandardMaterial({ map: bm, bumpMap: bb, bumpScale: 0.14, roughness: 0.94 });
    headGeo = makeSquircleHeadGeo(0.52, 0.5, 0.5, 0.08); faceGeo = new THREE.PlaneGeometry(0.45, 0.43);
    leafGeo = new THREE.DodecahedronGeometry(0.36, 0); leafMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.76, metalness: 0.02 });
  }
  function upChar(g) {
    if (g.userData.__vh9) return; g.userData.__vh9 = true; init();
    const u = g.userData, [hx, ec, hs, md] = STYLES[cIdx++ % STYLES.length];
    if (u.torso) u.torso.children.forEach((ch, i) => {
      if (!ch.isMesh || !ch.material || !ch.material.color) return;
      const st = i === 0 ? 'denim' : i === 1 ? 'weave' : (i >= 4 && ch.geometry.parameters && ch.geometry.parameters.height > 0.4 ? 'apron' : null);
      if (!st) return; const m = makeClothMaps(ch.material.color.getHex(), st);
      ch.material = new THREE.MeshStandardMaterial({ color: 0xffffff, map: m.map, bumpMap: m.bump, bumpScale: 0.04, roughness: 0.85, metalness: 0.02 });
    });
    if (u.scarfTail) u.scarfTail.children.forEach(ch => { if (ch.isMesh && ch.material && ch.material.color) { const m = makeClothMaps(ch.material.color.getHex(), 'knit'); ch.material = new THREE.MeshStandardMaterial({ color: 0xffffff, map: m.map, bumpMap: m.bump, bumpScale: 0.045, roughness: 0.84 }); } });
    if (u.head && u.head.children.length >= 2) {
      if (u.head.children[0].isMesh) u.head.children[0].geometry = headGeo;
      if (u.head.children[1].isMesh) u.head.children[1].visible = false;
      if (u.eyes) u.eyes.forEach(e => { e.visible = false; });
      u.head.children.forEach(ch => { if (ch.isMesh && ch.geometry && (ch.geometry.type === 'CylinderGeometry' || ch.geometry.type === 'SphereGeometry')) ch.position.y += 0.025; });
      u.head.add(hair(hx, hs));
      const bh = '#' + Math.max(0, hx - 0x18120c).toString(16).padStart(6, '0');
      const fm = new THREE.Mesh(faceGeo, new THREE.MeshBasicMaterial({ map: makeAnimeFaceTex(ec, bh, md), transparent: true, alphaTest: 0.05 }));
      fm.position.set(0, 0.025, 0.256); u.head.add(fm); u.eyes = [fm];
    }
  }
  const pal = [0x2d6a30, 0x3b843b, 0x4f9a44, 0x67ad4e, 0x26582a];
  function upTree(tr) {
    if (tr.userData.__vh9T) return; tr.userData.__vh9T = true; init();
    const sd = Math.abs(tr.position.x * 13.7 + tr.position.z * 7.3) + 1, sH = 0.9 + hash2(sd, 5.1) * 0.32;
    tr.children[0].material = barkMat; tr.children[0].scale.set(1, sH * 1.12, 1); tr.children[0].position.y = 1.45 * sH;
    tr.children[1].visible = false; tr.children[2].visible = false;
    const tips = [[0, 3.65 * sH, 0]];
    for (let b = 0; b < 5; b++) {
      const ba = b * 1.2566 + hash2(sd, b + 8) * 0.45, bl = (1.4 + hash2(sd, b + 14) * 0.55) * sH, tl = 0.52 + hash2(sd, b + 20) * 0.25;
      const br = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.16, bl, 7), barkMat), by = (2.15 + (b % 3) * 0.34) * sH;
      br.position.set(Math.cos(ba) * Math.sin(tl) * bl * 0.45, by + Math.cos(tl) * bl * 0.42, Math.sin(ba) * Math.sin(tl) * bl * 0.45);
      br.rotation.set(Math.sin(ba) * tl, 0, -Math.cos(ba) * tl); br.castShadow = true; tr.add(br);
      tips.push([Math.cos(ba) * Math.sin(tl) * bl * 0.85, by + Math.cos(tl) * bl * 0.82, Math.sin(ba) * Math.sin(tl) * bl * 0.85]);
    }
    const cn = new THREE.Group(), lv = new THREE.InstancedMesh(leafGeo, leafMat, 120); lv.castShadow = lv.receiveShadow = true;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), e = new THREE.Euler(), cl = new THREE.Color();
    for (let k = 0; k < 120; k++) {
      const tp = tips[k % tips.length], r = 0.35 + hash2(sd * 31 + k, 3.7) * 1.15, th = hash2(sd * 19 + k, 7.1) * 6.283, ph = hash2(sd * 13 + k, 11.3) * 3.1416;
      p.set(tp[0] + Math.cos(th) * Math.sin(ph) * r, tp[1] + Math.cos(ph) * r * 0.72, tp[2] + Math.sin(th) * Math.sin(ph) * r);
      e.set(hash2(k, 1.1) * 3, hash2(k, 2.2) * 3, hash2(k, 3.3) * 3); q.setFromEuler(e);
      const sc = 0.72 + hash2(sd + k, 4.9) * 0.85; s.set(sc * 1.18, sc * 0.74, sc * 1.12);
      m4.compose(p, q, s); lv.setMatrixAt(k, m4); cl.setHex(pal[(k + Math.floor(sd)) % pal.length]); lv.setColorAt(k, cl);
    }
    lv.instanceMatrix.needsUpdate = true; if (lv.instanceColor) lv.instanceColor.needsUpdate = true;
    cn.add(lv); tr.add(cn); swayed.push({ cn, ph: hash2(sd, 9.7) * 6.283 });
  }
  const orig = THREE.Scene.prototype.add;
  THREE.Scene.prototype.add = function (...args) {
    const r = orig.apply(this, args);
    for (const o of args) {
      if (!o || !o.isGroup) continue;
      if (o.userData && o.userData.head && o.userData.torso && o.userData.lLeg) { try { upChar(o); } catch (e) {} }
      else if (o.children.length === 3 && o.children[0].geometry && o.children[0].geometry.type === 'CylinderGeometry' && o.children[1].geometry && o.children[1].geometry.type === 'ConeGeometry') { try { upTree(o); } catch (e) {} }
    }
    return r;
  };
  (function loop(n) { const t = n * 0.001; for (let i = 0; i < swayed.length; i++) { const w = swayed[i]; w.cn.rotation.z = Math.sin(t * 1.35 + w.ph) * 0.028; w.cn.rotation.x = Math.cos(t * 1.05 + w.ph * 0.7) * 0.018; } requestAnimationFrame(loop); })(0);
})();
