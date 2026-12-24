// Mũ cử nhân và chữ khối 3D. Vẽ một lần cho mỗi <canvas data-view> đang hiện trên màn hình.
window.makeCap = () => {
  const T = window.THREE, still = matchMedia('(prefers-reduced-motion:reduce)').matches, R2 = Math.SQRT2;
  const gl = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.15; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 60); cam.position.z = 9;
  const VIEW = 2 * 9 * Math.tan(14 * Math.PI / 180); // chiều cao nhìn thấy tại z = 0

  // Phòng chụp: hộp đèn trắng và xanh trên nền tối, để chrome có gì mà phản chiếu.
  const room = new T.Scene(); room.background = new T.Color(0x03071c);
  const lamp = (color, power, w, h, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, .1), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(power), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
  lamp(0xffffff, 9, 9, 2.2, 0, 9, 1); lamp(0xffffff, 6, 1.2, 9, -8, 2, 5); lamp(0x0052ff, 11, 5, 9, 9, 1, 2); lamp(0x0052ff, 8, 12, 3, 0, -7, 4); lamp(0x9cc4ff, 5, 7, 1, 2, 4, 9); lamp(0x0a62ff, 5, 8, 6, -3, 3, -9); lamp(0xffffff, 7, .5, 7, 5, 4, 7);
  // Các dải đèn phía trên sau mũ, tạo vệt sáng chạy ngang mặt mũ.
  lamp(0xffffff, 7, 14, .55, 0, 8, -7); lamp(0x0052ff, 9, 14, 1.6, 0, 6.4, -8.6); lamp(0xbfd4ff, 4, 14, .3, 0, 9.6, -5); lamp(0x0052ff, 6, 14, 1.2, 0, 10, -2.6);
  lamp(0xdfeaff, 2.6, 14, 1.1, 0, 1.6, 10); lamp(0x0a62ff, 3, 14, 1.4, 0, -1.2, 10);
  scene.environment = new T.PMREMGenerator(gl).fromScene(room, .015).texture;
  const key = new T.DirectionalLight(0xffffff, 2.2); key.position.set(-3, 6, 7); scene.add(key); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 5; key.shadow.bias = -.0006; key.shadow.normalBias = .02;
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 4, bottom: -4, near: .5, far: 20 });

  const chrome = new T.MeshPhysicalMaterial({ color: 0xd9e3ff, metalness: 1, roughness: .13, clearcoat: 1, clearcoatRoughness: .04, side: T.DoubleSide });
  const dark = new T.MeshPhysicalMaterial({ color: 0x27356f, metalness: 1, roughness: .24, side: T.DoubleSide });
  const silk = new T.MeshPhysicalMaterial({ color: 0xf2f6ff, metalness: .1, roughness: .42, emissive: 0x7fb4ff, emissiveIntensity: .22 });

  // Mặt mũ: hộp bo cạnh, bốn góc hơi rủ để vệt sáng uốn cong.
  const plate = n => {
  const half = 1, thick = .045, round = .04, bg = new T.BoxGeometry(2, thick * 2, 2, n, n > 30 ? 6 : 2, n), p = bg.attributes.position, v = new T.Vector3(), c = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    c.set(Math.max(-half + round, Math.min(half - round, v.x)), Math.max(-thick + round, Math.min(thick - round, v.y)), Math.max(-half + round, Math.min(half - round, v.z)));
    v.sub(c); if (v.lengthSq()) v.setLength(round); v.add(c);
    const d = v.x * v.x * v.z * v.z; v.y -= .13 * d + .02 * (v.x * v.x + v.z * v.z); p.setXYZ(i, v.x, v.y, v.z);
  }
  bg.deleteAttribute('uv'); bg.deleteAttribute('normal'); const geo = T.mergeVertices(bg, 1e-4); geo.computeVertexNormals(); return geo;
  };
  const boardGeo = plate(72), boardNet = plate(14);

  const cap = new T.Group(), board = new T.Mesh(boardGeo, chrome); board.rotation.y = Math.PI / 4; cap.add(board);
  const prof = [[.6, .02], [.62, -.2], [.665, -.55], [.68, -.62], [.665, -.645], [.64, -.62], [.6, -.3], [.58, 0]].map(a => new T.Vector2(...a));
  const skullGeo = new T.LatheGeometry(prof, 72), skullNet = new T.LatheGeometry(prof, 28), skull = new T.Mesh(skullGeo, dark); cap.add(skull);
  const knob = new T.Mesh(new T.SphereGeometry(.085, 32, 20), silk); knob.scale.y = .5; knob.position.y = .055; cap.add(knob);

  // Tua mũ
  const cord = new T.Mesh(undefined, silk); cap.add(cord);
  const tassel = new T.Group(), ring = new T.Mesh(new T.CylinderGeometry(.062, .062, .1, 28), chrome); ring.position.y = -.05; tassel.add(ring);
  const strands = new T.InstancedMesh(new T.CylinderGeometry(.0085, .0065, .52, 6), silk, 90), o = new T.Object3D();
  for (let i = 0; i < 90; i++) { const r = Math.sqrt((i + .5) / 90), a = i * 2.39996; o.position.set(Math.cos(a) * r * .075, -.36 + (i % 7) * .006, Math.sin(a) * r * .075); o.rotation.set(-Math.sin(a) * r * .1, 0, Math.cos(a) * r * .1); o.updateMatrix(); strands.setMatrixAt(i, o.matrix); }
  strands.frustumCulled = false; tassel.add(strands); cap.add(tassel);

  // Dây: chuỗi điểm chịu trọng lực, neo vào mép mũ. t = 1 bên phải, -1 bên trái.
  const N = 7, seg = .075, pts = [], old = []; let t = 1;
  const edge = () => { const x = R2 * .5 * t; return new T.Vector3(x, .0, R2 - Math.abs(x) + .035); };
  for (let i = 0; i < N; i++) { pts.push(edge().add(new T.Vector3(0, -i * seg, 0))); old.push(pts[i].clone()); }
  const g = new T.Vector3(), q = new T.Quaternion(), down = new T.Vector3(0, -1, 0), tmp = new T.Vector3();
  function swing(rot, wind) {
    g.set(wind, -1, 0).applyQuaternion(q.setFromEuler(rot).invert()).multiplyScalar(.0055);
    pts[0].copy(edge());
    for (let i = 1; i < N; i++) { tmp.copy(pts[i]); pts[i].add(tmp.clone().sub(old[i]).multiplyScalar(.955)).add(g); old[i].copy(tmp); }
    for (let k = 0; k < 10; k++) for (let i = 1; i < N; i++) {
      tmp.copy(pts[i]).sub(pts[i - 1]); const fix = 1 - seg / Math.max(tmp.length(), 1e-5);
      if (i === 1) pts[i].addScaledVector(tmp, -fix); else { pts[i].addScaledVector(tmp, -fix / 2); pts[i - 1].addScaledVector(tmp, fix / 2); }
      if (pts[i].y < 0) { const out = Math.abs(pts[i].x) + pts[i].z, need = Math.max(.74, 0), r = Math.hypot(pts[i].x, pts[i].z); if (r < need && out > 0) { pts[i].x *= need / r; pts[i].z *= need / r; } }
    }
    const e = edge(), curve = new T.CatmullRomCurve3([new T.Vector3(0, .085, 0), new T.Vector3(e.x * .5, .062, e.z * .5), new T.Vector3(e.x * .93, .05, e.z * .93), ...pts], false, 'centripetal');
    cord.geometry.dispose(); cord.geometry = new T.TubeGeometry(curve, 48, .015, 8);
    tassel.position.copy(pts[N - 1]); tassel.quaternion.setFromUnitVectors(down, tmp.copy(pts[N - 1]).sub(pts[N - 2]).normalize());
  }
  scene.add(cap); cap.traverse(m => { m.castShadow = true; });
  // Đàn mũ tung lên ở cuối thiệp
  const crowd = [[-1.9, .55, -1.5, .5, 2, .5], [1.95, .8, -1.8, .7, -1, -.5], [-1.15, -.75, -.4, -.3, .6, .55], [1.35, -.6, -.6, .9, 1.4, -.35], [.35, 1.25, -2.6, .2, 3, .3]].map(([x, y, z, rx, ry, rz]) => { const k = cap.clone(true); k.userData = { x, y, z, rx, ry, rz }; k.visible = false; scene.add(k); return k; });

  // Ba kiểu hiển thị như trong phần mềm dựng 3D: chrome, đất sét, lưới.
  const clay = new T.MeshStandardMaterial({ color: 0xb4c8ee, roughness: .95, envMapIntensity: .55, side: T.DoubleSide }), net = new T.MeshBasicMaterial({ color: 0x9fc0ff, wireframe: true, toneMapped: false });
  const base = [board, skull, knob, cord, ring, strands].map(m => [m, m.material]);
  function look(mode) {
    const pick = m => mode === 'luoi' ? net : mode === 'dat' ? clay : m;
    [cap, ...crowd].forEach(k => {
      const parts = [k.children[0], k.children[1], k.children[2], k.children[3], ...k.children[4].children];
      parts.forEach((m, i) => { m.material = pick(base[i][1]); });
      parts[0].geometry = mode === 'luoi' ? boardNet : boardGeo; parts[1].geometry = mode === 'luoi' ? skullNet : skullGeo;
    });
    num.children.forEach(m => { m.material = mode === 'dat' ? clay : [chrome, dark]; m.visible = mode !== 'luoi'; }); numNet.visible = mode === 'luoi';
  }

  // Chữ khối: dựng từ nét chữ trong chu.js
  const face = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .38, clearcoat: .6, clearcoatRoughness: .2, emissive: 0xffffff, emissiveIntensity: .55, envMapIntensity: .55 });
  const side = new T.MeshPhysicalMaterial({ color: 0x3f8cff, metalness: 1, roughness: .2 });
  const glyph = (font, ch, depth, bevel) => {
    const path = new T.ShapePath();
    for (const [, op, args] of window.CHU[font][ch][1].matchAll(/([MLQ])([-\d ]+)/g)) { const a = args.trim().split(' ').map(n => n / 1000); op === 'M' ? path.moveTo(...a) : op === 'L' ? path.lineTo(...a) : path.quadraticCurveTo(...a); }
    return new T.ExtrudeGeometry(path.toShapes(), { depth, curveSegments: 7, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * .7, bevelOffset: -bevel * .7, bevelSegments: bevel > .03 ? 12 : 4 });
  };
  const walls = {}, cache = {}, gap = ' ';
  // Mỗi khối chữ được đặt đúng chỗ dòng chữ HTML tương ứng.
  function layout() {
    for (const s of stages) {
      const wall = s.el.parentNode.querySelector('.wall'); if (!wall) continue;
      const g0 = walls[s.view] ||= new T.Group(); scene.add(g0); g0.clear();
      const box = s.el.getBoundingClientRect(), u = VIEW / s.el.clientHeight, z = s.view === 'foot' ? -2.6 : -1.7, f = (9 - z) / 9; g0.position.z = z;
      wall.querySelectorAll('span').forEach(sp => {
        const r = sp.getBoundingClientRect(), em = parseFloat(getComputedStyle(sp).fontSize), txt = sp.textContent; let x = 0;
        const adv = [...txt].map(ch => (ch === gap ? .19 : window.CHU.hep[ch][0] / 1000) - .03), total = adv.reduce((a, b) => a + b, 0), fix = r.width / em / total;
        [...txt].forEach((ch, i) => {
          if (ch !== gap) {
            const m = new T.Mesh(cache[ch] ||= glyph('hep', ch, .3, .018), [face, side]); m.receiveShadow = m.castShadow = true;
            m.scale.setScalar(em * u * f); m.position.set((r.left - box.left + x * em - box.width / 2) * u * f, (box.height / 2 - (r.top - box.top) - .829 * em) * u * f, -.3 * em * u * f);
            m.userData = { p: m.position.clone(), a: Math.sin(i * 7.3 + r.top) , b: Math.cos(i * 4.1 + r.top) }; g0.add(m);
          }
          x += adv[i] * fix;
        });
      });
    }
  }
  // Số 24
  const num = new T.Group(), numNet = new T.Group(); scene.add(num, numNet);
  ['2', '4'].forEach((ch, i) => {
    const geo = glyph('rong', ch, .28, .045), x = i ? .0 : -.73, m = new T.Mesh(geo, [chrome, dark]); m.position.set(x, -.345, -.14); m.castShadow = m.receiveShadow = true; num.add(m);
    const e = new T.LineSegments(new T.EdgesGeometry(glyph('rong', ch, .33, .02), 12), new T.LineBasicMaterial({ color: 0xffffff })); e.position.copy(m.position); numNet.add(e);
  });

  // Sàn lưới, mờ dần ra xa
  const gp = [], gc = [], R = 8, step = .6, fade = (x, z) => Math.max(0, 1 - Math.hypot(x, z) / R) ** 1.4 * .75;
  for (let a = -R; a <= R + .01; a += step) for (let b = -R; b < R - .01; b += step) for (const [x, z, x2, z2] of [[a, b, a, b + step], [b, a, b + step, a]]) { gp.push(x, 0, z, x2, 0, z2); gc.push(.25, .45, 1, fade(x, z), .25, .45, 1, fade(x2, z2)); }
  const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.Float32BufferAttribute(gp, 3)); fg.setAttribute('color', new T.Float32BufferAttribute(gc, 4));
  const floor = new T.LineSegments(fg, new T.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false })); scene.add(floor);

  const S = { t: 1, burst: 0, px: 0, py: 0, look, layout, axes: null }, stages = [...document.querySelectorAll('canvas[data-view]')].map(el => ({ el, view: el.dataset.view, on: false, ctx: el.getContext('2d'), ry: 0, rx: 0, vy: 0, drag: false }));
  // Kéo để xoay; điện thoại vẫn cuộn dọc bình thường.
  stages.filter(s => s.view === 'hero' || s.view === 'date').forEach(s => {
    let x = 0, y = 0; const el = s.el;
    el.onpointerdown = e => { s.drag = true; x = e.clientX; y = e.clientY; s.vy = 0; el.setPointerCapture(e.pointerId); };
    el.onpointermove = e => { if (!s.drag) return; s.vy = (e.clientX - x) * .011; s.ry += s.vy; s.rx = Math.max(-1.1, Math.min(1.1, s.rx + (e.clientY - y) * .008)); x = e.clientX; y = e.clientY; };
    el.onpointerup = el.onpointercancel = () => { s.drag = false; };
  });
  const io = new IntersectionObserver(es => es.forEach(e => { stages.find(s => s.el === e.target).on = e.isIntersecting; }), { rootMargin: '60px' }); stages.forEach(s => io.observe(s.el));
  let mx = 0, my = 0, lastT = 1;
  function pose(s, w, h, time) {
    const H = VIEW, W = H * w / h, y = still ? 0 : time, box = s.el.getBoundingClientRect(), go = (innerHeight / 2 - (box.top + box.height / 2)) / innerHeight;
    crowd.forEach(k => { k.visible = s.view === 'foot'; }); cap.visible = s.view !== 'date'; num.scale.setScalar(s.view === 'date' ? 1 : 0); numNet.scale.copy(num.scale); floor.visible = s.view === 'hero';
    for (const n in walls) walls[n].visible = n === s.view;
    if (!s.drag) { s.ry += s.vy; s.vy *= .95; s.rx *= .96; }
    const letters = walls[s.view];
    if (letters) {
      const e = s.view === 'cover' ? S.burst ** 2 : 0, sway = still ? 0 : 1;
      letters.rotation.set((my * .1 + Math.sin(y * .5) * .035) * sway, (mx * .2 + Math.sin(y * .42) * .09) * sway, 0);
      letters.children.forEach(m => { const d = m.userData; m.position.set(d.p.x * (1 + e * 2.4), d.p.y * (1 + e * 2.4), d.p.z + e * d.a * 5); m.rotation.set(e * d.a * 3, e * d.b * 3, e * d.a); });
    }
    if (s.view === 'date') {
      const k = Math.min(W * .84 / 1.5, H * .98); num.scale.setScalar(k); numNet.scale.setScalar(k); num.position.set(0, 0, -.4); numNet.position.copy(num.position);
      num.rotation.set(-.08 + my * .12 + s.rx + go * .5, -.38 + mx * .25 + s.ry + go * 1.1 + Math.sin(y * .6) * .1, 0); numNet.rotation.copy(num.rotation);
    } else if (s.view === 'cover') {
      const b = S.burst, e = b * b * (3 - 2 * b), k = Math.min(W * .9, H * (w < 820 ? .8 : .7)) / 2.83;
      cap.scale.setScalar(k * (1 + 11 * e * e)); cap.position.set(0, H * (w < 820 ? -.03 : -.1) * (1 - e), 0);
      cap.rotation.set(.52 + my * .16 + Math.sin(y * .8) * .03 + e * (Math.PI / 2 - .52), mx * .3 + Math.sin(y * .5) * .1 + e * 1.4, Math.sin(y * .65) * .04 * (1 - e));
    } else if (s.view === 'hero') {
      cap.scale.setScalar(Math.min(W, H) * (w < 820 ? .92 : .8) / 2.83); const X = w < 820 ? 0 : W * .2; cap.position.set(X, H * (w < 820 ? .03 : .09) + Math.sin(y * .9) * .05, 0);
      cap.rotation.set(.5 + go * .9 + my * .14 + s.rx, .55 + mx * .3 + go * 3.4 + Math.sin(y * .4) * .12 + s.ry, -.3 + go * .4);
      floor.position.set(X, -H * .36, -1.8); floor.rotation.y = .5 + s.ry * .5 + go * .8; S.axes?.(cap.rotation);
    } else {
      const k = Math.min(W * .56, H * .62) / 2.83, lift = -H * .16; cap.scale.setScalar(k); cap.position.set(0, lift + go * .5 + Math.sin(y * .8) * .05, .4); cap.rotation.set(.62 + my * .12, -.35 + mx * .3 + go * 2.2, .2);
      crowd.forEach((c, i) => { const u = c.userData, f = Math.min(1, W / 4.6); c.scale.setScalar(k * (.46 + (i % 3) * .07)); c.position.set(u.x * f, lift + u.y * .8 + go * (.6 + i * .25) + Math.sin(y * .7 + i) * .06, u.z); c.rotation.set(u.rx + go * 2 * (i % 2 ? 1 : -1), u.ry + y * .12, u.rz); });
    }
  }
  function render(ms) {
    const time = ms / 1000; mx += (S.px - mx) * .06; my += (S.py - my) * .06; t = S.t;
    let first = true;
    for (const s of stages) {
      if (!s.on || !s.el.clientWidth) continue;
      const w = s.el.clientWidth, h = s.el.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.6e6 / (w * h)) || 1), pw = Math.round(w * dpr), ph = Math.round(h * dpr);
      if (s.el.width !== pw || s.el.height !== ph) { s.el.width = pw; s.el.height = ph; }
      if (gl.domElement.width !== pw || gl.domElement.height !== ph) gl.setSize(pw, ph, false);
      cam.aspect = w / h; cam.updateProjectionMatrix(); pose(s, w, h, time);
      if (first && s.view !== 'date') {
        swing(cap.rotation, (lastT - t) * 14 + Math.sin(time * 1.1) * .05); lastT = t; first = false;
        crowd.forEach(k => { k.children[3].geometry = cord.geometry; k.children[4].position.copy(tassel.position); k.children[4].quaternion.copy(tassel.quaternion); });
      }
      gl.render(scene, cam); s.ctx.clearRect(0, 0, pw, ph); s.ctx.drawImage(gl.domElement, 0, 0);
    }
    if (!S.dead) requestAnimationFrame(render);
  }
  for (let i = 0; i < 150; i++) swing(cap.rotation, 0);
  requestAnimationFrame(render);
  addEventListener('pointermove', e => { S.px = e.clientX / innerWidth * 2 - 1; S.py = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  return S;
};
