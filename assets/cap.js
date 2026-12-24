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
  const prof = [[.6, -.04], [.62, -.2], [.665, -.55], [.68, -.62], [.665, -.645], [.64, -.62], [.6, -.3], [.58, -.06]].map(a => new T.Vector2(...a));
  const skullGeo = new T.LatheGeometry(prof, 72), skullNet = new T.LatheGeometry(prof, 28), skull = new T.Mesh(skullGeo, dark); cap.add(skull);
  const knob = new T.Mesh(new T.SphereGeometry(.085, 32, 20), silk); knob.scale.y = .5; knob.position.y = .055; cap.add(knob);

  // Tên khách hiện trên màn hình máy tính và ảnh story, không khắc lên mũ.
  let who = ['', ''], turn = 1; const setGuest = (name, nick = '') => { who = [name, nick]; turn++; };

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
    extra.forEach(m => { m.material = pick(m.userData.mat); });
    for (const n in walls) walls[n].children.forEach(m => { m.material = mode === 'luoi' ? net : mode === 'dat' ? clay : [face, side]; });
    num.children.forEach(m => { m.material = mode === 'dat' ? clay : [silver, side]; m.visible = mode !== 'luoi'; }); numNet.visible = mode === 'luoi';
  }

  // Chữ khối: dựng từ nét chữ trong chu.js
  const face = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .38, clearcoat: .6, clearcoatRoughness: .2, emissive: 0xffffff, emissiveIntensity: .95, envMapIntensity: .55 });
  const side = new T.MeshPhysicalMaterial({ color: 0xb9d2ff, roughness: .3, emissive: 0x8fb6ff, emissiveIntensity: .42 });
  const silver = new T.MeshPhysicalMaterial({ color: 0xf4f8ff, metalness: .82, roughness: .2, clearcoat: 1, emissive: 0xc4d8ff, emissiveIntensity: .3 });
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
            const m = new T.Mesh(cache[ch] ||= glyph('hep', ch, .12, .014), [face, side]);
            m.scale.setScalar(em * u * f); m.position.set((r.left - box.left + x * em - box.width / 2) * u * f, (box.height / 2 - (r.top - box.top) - .829 * em) * u * f, -.12 * em * u * f);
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
    const geo = glyph('rong', ch, .28, .045), x = i ? .0 : -.73, m = new T.Mesh(geo, [silver, side]); m.position.set(x, -.345, -.14); m.castShadow = m.receiveShadow = true; num.add(m);
    const e = new T.LineSegments(new T.EdgesGeometry(glyph('rong', ch, .33, .02), 12), new T.LineBasicMaterial({ color: 0xffffff })); e.position.copy(m.position); numNet.add(e);
  });

  // ---------- Vật thể bay quanh mũ ----------
  const pearl = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .3, clearcoat: 1, clearcoatRoughness: .1, emissive: 0xdfe9ff, emissiveIntensity: .25, side: T.DoubleSide });
  const gloss = new T.MeshPhysicalMaterial({ color: 0x0070ff, roughness: .16, clearcoat: 1, clearcoatRoughness: .05, emissive: 0x0058e8, emissiveIntensity: .4 });
  const sky = new T.MeshPhysicalMaterial({ color: 0x9cc6ff, roughness: .2, clearcoat: 1, emissive: 0x6aa4ff, emissiveIntensity: .25 });
  const glass = new T.MeshPhysicalMaterial({ color: 0xd6e6ff, metalness: .3, roughness: .1, iridescence: 1, iridescenceIOR: 1.6, clearcoat: 1, emissive: 0x8fbaff, emissiveIntensity: .32 }); // bi ngọc trai
  const extra = [], mk = (geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.userData.mat = mat; extra.push(m); return m; };
  const group = (...ms) => { const k = new T.Group(); k.add(...ms); return k; };
  const flat = (points, depth, bevel) => { const s = new T.Shape(points.map(a => new T.Vector2(...a))); const geo = new T.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5 }); geo.center(); return geo; };
  const starShape = new T.Shape(); starShape.moveTo(0, 1); [[1, 0], [0, -1], [-1, 0], [0, 1]].forEach(a => starShape.quadraticCurveTo(0, 0, ...a));
  const starGeo = new T.ExtrudeGeometry(starShape, { depth: .05, curveSegments: 14, bevelEnabled: true, bevelThickness: .13, bevelSize: .05, bevelSegments: 5 }); starGeo.center();
  const loop = s => new T.TubeGeometry(new T.CatmullRomCurve3([[0, 0, 0], [.2 * s, .17, .05], [.36 * s, .1, .02], [.3 * s, -.06, -.02]].map(a => new T.Vector3(...a)), true), 40, .035, 8);
  const tail = s => new T.TubeGeometry(new T.CatmullRomCurve3([[0, 0, 0], [.08 * s, -.18, .05], [.2 * s, -.3, .02], [.22 * s, -.46, .06]].map(a => new T.Vector3(...a))), 24, .032, 8);
  const helix = new T.CatmullRomCurve3(Array.from({ length: 70 }, (_, i) => new T.Vector3(Math.cos(i * .42) * .3, i * .018 - .62, Math.sin(i * .42) * .3)));
  const make = {
    bang: () => group(mk(new T.CylinderGeometry(.2, .2, 1.5, 48), pearl, 0, 0, 0, 0, 0, Math.PI / 2), ...[-.752, .752].flatMap(x => [.15, .095, .045].map(r => mk(new T.TorusGeometry(r, .011, 8, 40), sky, x, 0, 0, 0, Math.PI / 2))), mk(new T.CylinderGeometry(.213, .213, .15, 48), gloss, 0, 0, 0, 0, 0, Math.PI / 2), mk(loop(1), gloss, 0, .03, .22), mk(loop(-1), gloss, 0, .03, .22), mk(tail(1), gloss, 0, 0, .22), mk(tail(-1), gloss, 0, 0, .22), mk(new T.SphereGeometry(.065, 20, 14), gloss, 0, .02, .25)),
    sao: () => group(mk(starGeo, silver)),
    saoxanh: () => group(mk(starGeo, sky)),
    bong: () => group(mk(new T.SphereGeometry(.5, 40, 28), glass)),
    loxo: () => group(mk(new T.TubeGeometry(helix, 260, .055, 10), chrome)),
    vong: () => group(mk(new T.TorusGeometry(.42, .16, 28, 64), gloss)),
    contro: () => group(mk(flat([[0, .62], [.44, .16], [.2, .13], [.33, -.17], [.19, -.23], [.06, .07], [-.1, -.08]], .1, .04), pearl)),
    truc: () => group(mk(new T.BoxGeometry(.2, .2, .2), pearl), ...[[gloss, 0, 0], [chrome, 0, -Math.PI / 2], [sky, Math.PI / 2, 0]].flatMap(([m, rx, rz]) => { const d = new T.Vector3(0, 1, 0).applyEuler(new T.Euler(rx, 0, rz)); return [mk(new T.CylinderGeometry(.035, .035, .6, 16), m, d.x * .38, d.y * .38, d.z * .38, rx, 0, rz), mk(new T.ConeGeometry(.12, .28, 28), m, d.x * .78, d.y * .78, d.z * .78, rx, 0, rz)]; })),
    khung: () => { const e = .42, out = []; for (const a of [-e, e]) for (const b of [-e, e]) { out.push(mk(new T.CylinderGeometry(.018, .018, e * 2, 8), chrome, a, 0, b), mk(new T.CylinderGeometry(.018, .018, e * 2, 8), chrome, 0, a, b, 0, 0, Math.PI / 2), mk(new T.CylinderGeometry(.018, .018, e * 2, 8), chrome, a, b, 0, Math.PI / 2)); for (const c of [-e, e]) out.push(mk(new T.BoxGeometry(.11, .11, .11), pearl, a, b, c)); } out.push(mk(new T.SphereGeometry(.24, 32, 22), gloss)); return group(...out); }
  };
  const desk = window.makeDesk(T, { mk, group, glyph, chrome, dark, pearl, gloss, sky, silver }); scene.add(desk.rig, desk.laptop); Object.assign(make, desk.app, { butve: desk.pen, ngoibut: desk.tool.ngoibut, chu: desk.tool.chu, chuot: desk.mouse });
  // [loại, ngang, dọc, sâu, cỡ, xoay x, xoay y, xoay z]; ngang và dọc tính theo nửa khung hình, riêng cho điện thoại và máy tính
  const SETS = {
    cover: { m: [['bang', -.52, -.68, 1.6, .46, .3, .5, .5], ['sao', .9, .37, 1, .13, 0, .3, .1], ['saoxanh', -.93, .36, 1, .09, 0, .5, 0], ['bong', .86, -.3, 1.4, .34, 0, 0, 0], ['loxo', .8, -.68, .9, .32, .5, .2, .7], ['contro', .26, -.74, 1.9, .32, .1, -.4, .1], ['ps', -.87, -.02, 1.3, .24, .1, .5, -.15], ['truc', .9, .04, 1.2, .2, .4, .7, 0], ['blender', -.84, -.36, 1, .26, .1, .5, .12]],
      d: [['bang', -.6, -.28, 1.2, .8, .3, .5, .45], ['sao', .55, -.02, .8, .3, 0, .4, .1], ['saoxanh', -.36, .1, 1, .14, 0, .5, 0], ['bong', .4, -.62, 1.6, .5, 0, 0, 0], ['bong', -.86, .02, .6, .5, 0, 0, 0], ['loxo', .84, -.18, .6, .56, .5, .2, .7], ['contro', .5, -.34, 1.7, .5, .1, -.4, .1], ['blender', -.33, -.6, 1.4, .46, .1, .4, -.12], ['ps', -.8, -.52, 1, .5, .1, .5, .14], ['butve', .26, -.02, .4, .42, .3, 0, -.7], ['khung', .68, -.42, .3, .5, .5, .6, .1]] },
    hero: { m: [['sao', -.8, .3, .6, .16, 0, .4, .1], ['bong', .74, .56, .4, .36, 0, 0, 0], ['loxo', .8, -.42, .8, .28, .5, .2, .7], ['ai', -.8, -.34, .8, .3, .1, .4, -.12], ['saoxanh', .36, .74, 0, .1, 0, .3, 0]],
      d: [['bang', .88, -.3, .2, .55, .3, .5, .6], ['sao', .1, .56, .2, .22, 0, .4, .1], ['bong', .86, .56, .4, .5, 0, 0, 0], ['loxo', .16, -.02, -.4, .4, .5, .2, .7], ['ai', .6, .78, -.8, .46, .1, -.3, .12], ['blender', .36, -.5, .2, .4, .1, .4, -.1], ['contro', .74, -.42, 1, .4, .1, -.4, .1], ['saoxanh', .34, .82, 0, .12, 0, .3, 0]] },
    tach: { m: [['bong', -.7, .1, -1, .4, 0, 0, 0], ['sao', .78, -.1, -.6, .14, 0, .4, 0]], d: [['bong', -.4, .5, -1.4, .7, 0, 0, 0], ['sao', .42, .62, -.6, .2, 0, .4, 0], ['vong', -.76, -.22, -1, .4, .8, .5, 0], ['truc', .76, -.33, -.6, .4, .4, .7, 0]] },
    game: { m: [], d: [] },
    ban: { m: [], d: [] },
    ten: { m: [['sao', -.82, .66, .4, .14, 0, .3, .1], ['bong', .84, .6, .2, .3, 0, 0, 0], ['ngoibut', -.82, -.7, .8, .26, .1, .5, -.12], ['chu', .82, -.72, .8, .26, .1, -.4, .12]], d: [['sao', -.62, .6, .4, .26, 0, .3, .1], ['bong', .72, .5, .2, .55, 0, 0, 0], ['ngoibut', -.74, -.35, .8, .5, .1, .5, -.12], ['chu', .74, -.5, .8, .5, .1, -.4, .12], ['butve', -.5, -.1, .6, .5, .3, 0, -.6]] },
    story: { m: [['bong', -.8, .29, .6, .34, 0, 0, 0], ['sao', .82, .3, .4, .17, 0, .4, .1], ['blender', .8, -.1, 1.2, .3, .15, -.45, .12], ['ps', -.82, -.1, 1.2, .3, .15, .45, -.14], ['bang', -.62, -.74, 1.4, .46, .3, .5, .5], ['ai', .72, -.72, 1.4, .34, .15, -.4, .1], ['loxo', .06, -.83, .6, .28, .5, .2, .7], ['saoxanh', -.9, -.02, .2, .1, 0, .5, 0], ['contro', .3, -.7, 1.8, .22, .1, -.4, .1]], d: [] },
    foot: { m: [['bang', -.55, -.1, 1, .42, .3, .5, .5], ['sao', .8, .02, .4, .16, 0, .3, .1], ['d5', .1, -.02, .4, .28, .1, .4, .1]], d: [['bang', -.72, -.34, .8, .75, .3, .5, .45], ['sao', .74, -.12, .4, .26, 0, .4, .1], ['bong', .82, -.58, .8, .6, 0, 0, 0], ['sketchup', -.84, -.02, .2, .5, .1, .5, -.12], ['canva', .58, -.72, 1, .46, .1, -.4, .1]] }
  };
  const pool = {}; let nth = 0;
  const props = {};
  for (const v in SETS) for (const d of ['m', 'd']) props[v + d] = SETS[v][d].map(def => { const n = def[0]; pool[n] ||= make[n](); const k = pool[n].clone(true); k.traverse(m => { if (m.isMesh) { m.userData = { mat: m.material }; extra.push(m); } }); k.userData = { def, i: nth++ }; k.visible = false; scene.add(k); return k; });

  // Vòng chữ 3D quay quanh mũ
  const halo = new T.Group(); scene.add(halo);
  { const text = 'TỐT NGHIỆP 24.01.2027 * '.repeat(3), em = .3, wide = ch => ch === '*' ? .8 : ch === ' ' ? .24 : window.CHU.hep[ch][0] / 1000 + .02, total = [...text].reduce((a, c) => a + wide(c), 0); let at = 0;
    halo.userData.r = 1.78; const size = Math.PI * 2 * halo.userData.r / total;
    for (const ch of text) { const w = wide(ch), a = (at + w / 2) / total * Math.PI * 2; at += w; if (ch === ' ') continue;
      const m = ch === '*' ? mk(starGeo, silver) : new T.Mesh(cache['h' + ch] ||= glyph('hep', ch, .1, .014).translate(-(w - .02) / 2, -.35, 0), pearl);
      if (ch !== '*') { m.userData.mat = pearl; extra.push(m); } m.scale.setScalar(ch === '*' ? size * .36 : size); m.position.set(Math.sin(a) * halo.userData.r, 0, Math.cos(a) * halo.userData.r); m.rotation.y = a; halo.add(m); } }

  // Trò chơi tung mũ: vòng canh nhịp và sao trôi theo độ cao
  const aim = new T.Mesh(new T.TorusGeometry(1, .035, 12, 80), pearl); aim.rotation.x = Math.PI / 2 - .35; scene.add(aim);
  const drift = Array.from({ length: 14 }, (_, i) => { const k = pool[i % 3 ? 'sao' : 'bong'].clone(true); k.userData = { x: Math.sin(i * 12.9) * .95, y: i / 14, z: -1.5 - (i % 4), s: .08 + (i % 5) * .03 }; scene.add(k); return k; });

  // Sàn lưới, mờ dần ra xa
  const gp = [], gc = [], R = 8, step = .6, fade = (x, z) => Math.max(0, 1 - Math.hypot(x, z) / R) ** 1.4 * .7;
  for (let a = -R; a <= R + .01; a += step) for (let b = -R; b < R - .01; b += step) for (const [x, z, x2, z2] of [[a, b, a, b + step], [b, a, b + step, a]]) { gp.push(x, 0, z, x2, 0, z2); gc.push(.8, .9, 1, fade(x, z), .8, .9, 1, fade(x2, z2)); }
  const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.Float32BufferAttribute(gp, 3)); fg.setAttribute('color', new T.Float32BufferAttribute(gc, 4));
  const floor = new T.LineSegments(fg, new T.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false })); scene.add(floor);

  // Ghim bản đồ đội nón, đứng giữa mô hình khuôn viên thu nhỏ
  const site = new T.Group(), pin = new T.Group(), waves = [0, 1, 2].map(() => mk(new T.TorusGeometry(.5, .014, 8, 72), gloss, 0, .1, 0, Math.PI / 2)); scene.add(site); site.add(pin, ...waves);
  { const r = .22, x = 1.4 - r, z = 1.05 - r, plot = new T.Shape(); plot.absarc(x, z, r, 0, Math.PI / 2); plot.absarc(-x, z, r, Math.PI / 2, Math.PI); plot.absarc(-x, -z, r, Math.PI, Math.PI * 1.5); plot.absarc(x, -z, r, Math.PI * 1.5, Math.PI * 2);
    site.add(mk(new T.ExtrudeGeometry(plot, { depth: .08, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 5, curveSegments: 12 }), pearl, 0, .04, 0, Math.PI / 2));
    for (const [bx, bz, w, d, h, m] of [[-1.05, -.72, .42, .36, .5, sky], [-.5, -.78, .4, .26, .3, silver], [.12, -.78, .5, .26, .42, sky], [.95, -.7, .56, .4, .62, silver], [-1.1, -.12, .32, .5, .24, silver], [1.08, .02, .32, .54, .3, sky], [-1.02, .66, .46, .34, .16, sky], [.98, .7, .5, .3, .2, silver]]) site.add(mk(new T.BoxGeometry(w, h, d), m, bx, .07 + h / 2, bz));
    const drop = new T.Shape(); drop.moveTo(0, 0); drop.bezierCurveTo(-.1, .34, -.42, .58, -.42, .95); drop.absarc(0, .95, .42, Math.PI, 0, true); drop.bezierCurveTo(.42, .58, .1, .34, 0, 0); const eye = new T.Path(); eye.absarc(0, .95, .19, 0, Math.PI * 2); drop.holes.push(eye);
    pin.add(mk(new T.ExtrudeGeometry(drop, { depth: .14, bevelEnabled: true, bevelThickness: .09, bevelSize: .08, bevelSegments: 9, curveSegments: 40 }).translate(0, .1, -.07), gloss), mk(new T.SphereGeometry(.15, 32, 22), silver, 0, 1.05, 0));
    site.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); waves.forEach(m => { m.castShadow = false; }); }

  // Khung chờ ảnh áo tốt nghiệp: bàn ủi trên vải, và áo treo móc
  const satin = new T.MeshPhysicalMaterial({ color: 0x1238d6, roughness: .42, clearcoat: .35, clearcoatRoughness: .5, emissive: 0x0a2cc0, emissiveIntensity: .25, side: T.DoubleSide });
  const press = new T.Group(), iron = new T.Group(), cloth = mk(new T.PlaneGeometry(4.6, 4.2, 56, 48), satin), puffs = Array.from({ length: 6 }, () => mk(new T.SphereGeometry(.13, 18, 14), pearl)), gown = new T.Group(); scene.add(press, gown); press.add(cloth, iron, ...puffs);
  { cloth.geometry.rotateX(-Math.PI / 2); cloth.receiveShadow = true;
    const sole = k => { const s = new T.Shape(); s.moveTo(-.75 * k, -.46 * k); s.lineTo(.15 * k, -.46 * k); s.quadraticCurveTo(.75 * k, -.4 * k, 1.05 * k, 0); s.quadraticCurveTo(.75 * k, .4 * k, .15 * k, .46 * k); s.lineTo(-.75 * k, .46 * k); s.closePath(); return s; };
    const ext = (s, depth, b) => new T.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 8, curveSegments: 24 }).rotateX(-Math.PI / 2);
    const curve = a => new T.CatmullRomCurve3(a.map(p => new T.Vector3(...p)));
    iron.add(mk(ext(sole(1), .04, .03), chrome, 0, .03, 0), mk(ext(sole(.84), .2, .12), gloss, -.04, .22, 0), mk(new T.TubeGeometry(curve([[-.6, .45, 0], [-.66, .85, 0], [-.4, 1.02, 0], [.12, .98, 0], [.36, .72, 0], [.42, .45, 0]]), 60, .1, 18), pearl), mk(new T.CylinderGeometry(.13, .13, .08, 32), silver, .02, .58, 0));
    const wear = new T.Shape(); [[-.2, 1], [-.62, .86], [-1.2, -.2], [-.8, -.42], [-.52, .16], [-.78, -1.4]].forEach((p, i) => (i ? wear.lineTo(...p) : wear.moveTo(...p))); wear.quadraticCurveTo(0, -1.54, .78, -1.4); [[.52, .16], [.8, -.42], [1.2, -.2], [.62, .86], [.2, 1]].forEach(p => wear.lineTo(...p)); wear.quadraticCurveTo(0, .74, -.2, 1);
    const body = new T.ExtrudeGeometry(wear, { depth: .12, bevelEnabled: true, bevelThickness: .07, bevelSize: .05, bevelSegments: 7, curveSegments: 20 }).translate(0, 0, -.06), strip = d => mk(flat([[-.2 * d, 1], [-.36 * d, .95], [-.3 * d, -.72], [-.2 * d, -.86], [-.1 * d, -.72]], .03, .015), silver, -.23 * d, .07, .15);
    gown.add(mk(body, satin), strip(1), strip(-1), mk(new T.TubeGeometry(curve([[-.6, .84, 0], [0, 1.14, 0], [.6, .84, 0]]), 40, .035, 10), chrome));
    [press, gown].forEach(g => g.traverse(m => { if (m.isMesh && m !== cloth) m.castShadow = true; })); }

  numNet.visible = false;
  const S = { t: 1, burst: 0, px: 0, py: 0, look, layout, axes: null, split: 0, tag: null, load: 1, setGuest, story, desk: 0, lid: 0, flip: null, tap: null, game: { h: 0, on: false, falling: false } }, stages = [...document.querySelectorAll('canvas[data-view]')].map(el => ({ el, view: el.dataset.view, on: false, ctx: el.getContext('2d'), ry: 0, rx: 0, vy: 0, drag: false }));
  // Kéo để xoay; điện thoại vẫn cuộn dọc bình thường.
  stages.filter(s => ['hero', 'date', 'ban', 'the', 'ghim'].includes(s.view)).forEach(s => {
    let x = 0, y = 0, far = 0; const el = s.el;
    el.onpointerdown = e => { s.drag = true; far = 0; x = e.clientX; y = e.clientY; s.vy = 0; el.setPointerCapture(e.pointerId); };
    el.onpointermove = e => { if (!s.drag) return; far += Math.abs(e.clientX - x) + Math.abs(e.clientY - y); s.vy = (e.clientX - x) * .011; s.ry += s.vy; s.rx = Math.max(-1.1, Math.min(1.1, s.rx + (e.clientY - y) * .008)); x = e.clientX; y = e.clientY; };
    el.onpointercancel = () => { s.drag = false; }; el.onpointerup = e => { s.drag = false; if (far < 8 && s.view === 'ban') pick(s, e); if (far < 8 && s.view === 'the') { desk.flip(); S.flip?.(e); } };
  });
  const io = new IntersectionObserver(es => es.forEach(e => { stages.find(s => s.el === e.target).on = e.isIntersecting; }), { rootMargin: '60px' }); stages.forEach(s => io.observe(s.el));
  // Chạm vào món nào trên bàn thì món đó nhảy lên xoay một vòng.
  const ray = new T.Raycaster(), spot = new T.Vector2(); let clock = 0;
  function pick(s, e) {
    const b = s.el.getBoundingClientRect(); cam.aspect = b.width / b.height; cam.updateProjectionMatrix(); spot.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); pose(s, b.width, b.height, clock); scene.updateMatrixWorld(); ray.setFromCamera(spot, cam);
    let hit = ray.intersectObjects(desk.items, true)[0]?.object; while (hit && !hit.userData.label) hit = hit.parent; if (!hit) return; hit.userData.hop = clock; S.tap?.(hit.userData.label, e);
  }
  const FRONT = ['contro', 'ngoibut', 'chu']; // mặt có hình thì chỉ lắc nhẹ, không quay lưng
  const BARE = ['date', 'ban', 'the', 'ui']; // cảnh không có mũ
  let mx = 0, my = 0, lastT = 1;
  function pose(s, w, h, time) {
    const H = VIEW, W = H * w / h, y = still ? 0 : time, box = s.el.getBoundingClientRect(), go = (innerHeight / 2 - (box.top + box.height / 2)) / innerHeight;
    crowd.forEach(k => { k.visible = s.view === 'foot'; }); cap.visible = !BARE.includes(s.view); desk.rig.visible = s.view === 'ban'; desk.laptop.visible = s.view === 'the'; site.visible = s.view === 'ghim'; press.visible = s.view === 'ui'; gown.visible = s.view === 'phoi'; num.scale.setScalar(s.view === 'date' ? 1 : 0); numNet.scale.copy(num.scale); floor.visible = s.view === 'hero';
    for (const n in walls) walls[n].visible = n === s.view;
    if (!s.drag) { s.ry += s.vy; s.vy *= .95; s.rx *= .96; }
    const set = s.view + (w < 820 ? 'm' : 'd'), e2 = s.view === 'cover' ? S.burst ** 2 : 0;
    for (const n in props) for (const k of props[n]) {
      if (!(k.visible = n === set)) continue; const [, a, b, z, size, rx, ry, rz] = k.userData.def, i = k.userData.i, f = (9 - z) / 9, deep = .5 + z * .35;
      k.scale.setScalar(size * (w < 820 ? 1 : Math.min(1, w / h / 1.4)));
      k.position.set((a * W / 2 + mx * .16 * deep) * f * (1 + e2 * 3), (b * H / 2 - my * .12 * deep + Math.sin(y * .7 + i * 1.7) * .07 + go * deep * .9) * f * (1 + e2 * 3), z + e2 * 4);
      k.rotation.set(rx + Math.sin(y * .5 + i) * .25 + go * .8, ry + (k.userData.def[0] in desk.app || FRONT.includes(k.userData.def[0]) ? Math.sin(y * .6 + i) * .35 : y * (i % 2 ? .35 : -.3)) + mx * .3, rz + Math.sin(y * .6 + i * 2) * .12 + e2 * 3);
    }
    aim.visible = false; drift.forEach(k => { k.visible = s.view === 'game'; }); floor.visible ||= s.view === 'game' || s.view === 'ban' || s.view === 'story';
    halo.visible = s.view === 'hero' || s.view === 'story'; board.position.y = 0; skull.position.y = 0; knob.position.y = .055; cord.position.set(0, 0, 0);
    const letters = walls[s.view];
    if (letters) {
      const e = s.view === 'cover' ? S.burst ** 2 : 0, sway = still ? 0 : 1;
      letters.rotation.set((my * .1 + Math.sin(y * .5) * .035) * sway, (mx * .2 + Math.sin(y * .42) * .09) * sway, 0);
      letters.children.forEach(m => { const d = m.userData; m.position.set(d.p.x * (1 + e * 2.4), d.p.y * (1 + e * 2.4), d.p.z + e * d.a * 5); m.rotation.set(e * d.a * 3, e * d.b * 3, e * d.a); });
    }
    if (s.view === 'date') {
      const k = Math.min(W * .84 / 1.5, H * .98); num.scale.setScalar(k); numNet.scale.setScalar(k); num.position.set(0, 0, -.4); numNet.position.copy(num.position);
      num.rotation.set(-.08 + my * .12 + s.rx + go * .5, -.38 + mx * .25 + s.ry + go * 1.1 + Math.sin(y * .6) * .1, 0); numNet.rotation.copy(num.rotation);
    } else if (s.view === 'game') {
      const G = S.game, low = W < H ? -.02 : -.2, up = h => (low + (.25 - low) * (1 - Math.exp(-h / 9))) * H, k = Math.min(W * .5, H * .42) / 2.83; cap.scale.setScalar(k);
      cap.position.set(0, up(G.h) + (G.on ? 0 : Math.sin(y * 1.4) * .08), 0); cap.rotation.set(.5 + G.h * .55, .4 + G.h * .8 + (G.on ? 0 : y * .3), G.h * .2);
      aim.visible = G.on && G.falling; aim.position.set(0, up(1.2), 0); aim.scale.setScalar(k * 1.5 * (1 + Math.max(0, G.h - 1.2) * .28)); aim.material = G.h < 2.6 ? gloss : pearl;
      floor.position.set(0, -H * .4 - G.h * .35, -1.8); floor.rotation.y = .5;
      drift.forEach(d => { const u = d.userData, span = H * 1.5; d.scale.setScalar(u.s); d.position.set(u.x * W * .55, ((u.y * span - G.h * .32) % span + span) % span - span / 2, u.z); d.rotation.y = y + u.y * 9; });
    } else if (s.view === 'ban') {
      const small = w < 820 || w < h, d = still ? 1 : S.desk, k = small ? Math.min(W / 3.75, H / 8.8) : Math.min(W / 7.9, H / 5.75); desk.place(d, small, y || 5);
      desk.rig.scale.setScalar(k); desk.rig.position.set(0, small ? -H * .165 : -H * .335, 0); desk.rig.rotation.set((small ? .3 : .26) + my * .06 + s.rx * .5, (1 - d) * -.9 + mx * .16 + s.ry + Math.sin(y * .35) * .08 + (small ? .12 : 0), 0);
      floor.position.copy(desk.rig.position); floor.position.z = -.4; floor.rotation.y = .5 + desk.rig.rotation.y;
    } else if (s.view === 'the') {
      const k = Math.min(W * .88 / 3.06, H * .84 / 3), o = still ? 1 : S.lid; desk.fold(o * o * (3 - 2 * o));
      desk.laptop.scale.setScalar(k); desk.laptop.position.set(0, -H * .27 + Math.sin(y * .9) * .03, -.3); desk.laptop.rotation.set(.3 + my * .08 + s.rx * .5, (1 - o) * -.8 - .16 + mx * .2 + s.ry + Math.sin(y * .5) * .1, 0);
    } else if (s.view === 'ui') {
      const k = W / 3.5, at = Math.sin(y * .9) * .75, p = cloth.geometry.attributes.position; press.scale.setScalar(k); press.position.set(0, -H * .02, 0); press.rotation.set(.72 + my * .05, -.35 + mx * .12, 0);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), far = Math.min(1, Math.max(0, (Math.hypot(x - at, z * 1.2) - .7) / 1.3)); p.setY(i, far * (Math.sin(x * 4.2 + z * 2.1) * .07 + Math.sin(z * 5.3 - x * 1.7) * .05)); }
      p.needsUpdate = true; cloth.geometry.computeVertexNormals(); iron.position.set(at, .02, 0); iron.rotation.y = Math.sin(y * .9 + 1.2) * .16;
      puffs.forEach((m, i) => { const u = (y * .45 + i / 6) % 1; m.position.set(at - .5 + Math.sin(i * 2.4) * .5, .35 + u * 1.5, -.5 + Math.cos(i * 1.9) * .3); m.scale.setScalar(Math.sin(u * Math.PI) * (.7 + (i % 3) * .35)); });
    } else if (s.view === 'phoi') {
      const k = Math.min(W / 2.9, H / 3.9); gown.scale.setScalar(k); gown.position.set(0, -H * .04, 0); gown.rotation.set(0, Math.sin(y * .7) * .35 + mx * .2, Math.sin(y * .9) * .03);
      cap.scale.setScalar(k * .5); cap.position.set(0, -H * .04 + k * (1.62 + Math.sin(y * 1.3) * .05), 0); cap.rotation.set(.32, gown.rotation.y + .3, -.08);
    } else if (s.view === 'ghim') {
      const k = Math.min(W * .84 / 3.1, H * .82 / 2.75), hop = Math.abs(Math.sin(y * 1.7)) * .13; site.scale.setScalar(k); site.position.set(0, -H * .235, 0); site.rotation.set(.42 + my * .06 + s.rx * .4, -.42 + mx * .2 + s.ry + go * .7 + Math.sin(y * .4) * .1, 0);
      pin.position.y = .1 + hop; pin.rotation.y = -site.rotation.y * .75; waves.forEach((m, i) => { const u = still ? (i + 1) / 3.4 : (y * .42 + i / 3) % 1; m.scale.setScalar(.15 + u * .95); m.material = u > .97 ? pearl : m.userData.mat; });
      site.updateMatrixWorld(); cap.scale.setScalar(k * .46); cap.position.set(.05, 1.68, 0).applyMatrix4(pin.matrixWorld); cap.rotation.set(site.rotation.x + .12, site.rotation.y + pin.rotation.y + .25, -.2);
    } else if (s.view === 'ten') {
      cap.scale.setScalar(Math.min(W * .94, H * 1.12) / 2.83); cap.position.set(0, H * .02 + Math.sin(y * .9) * .04, 0); cap.rotation.set(.62 + my * .12 + Math.sin(y * .7) * .03, mx * .16 + Math.sin(y * .5) * .07, 0);
    } else if (s.view === 'story') {
      cap.scale.setScalar(W * .7 / 2.83); cap.position.set(0, H * .058, 0); cap.rotation.set(.74, -.1, .05); halo.scale.copy(cap.scale); halo.position.copy(cap.position); halo.rotation.set(.36, 0, -.12); halo.rotateY(.1); floor.position.set(0, -H * .3, -6.5); floor.rotation.y = .5;
    } else if (s.view === 'tach') {
      const e = S.split, k = Math.min(W * (w < 820 ? .74 : .4), H * .5) / 2.83; cap.scale.setScalar(k); cap.position.set(0, (w < 820 ? -.13 : -.06) * H, 0);
      cap.rotation.set(.42 + my * .1 - e * .12, -.5 + e * 1.5 + mx * .2 + Math.sin(y * .5) * .06, .06);
      board.position.y = e * .55; knob.position.y = .055 + e * 1.35; skull.position.y = -e * .62; s.off = e * .98;
    } else if (s.view === 'cover') {
      const b = S.burst, e = b * b * (3 - 2 * b), k = Math.min(W * (w < 820 ? .76 : .9), H * (w < 820 ? .8 : .7)) / 2.83;
      cap.scale.setScalar(k * (1 + 11 * e * e)); cap.position.set(0, H * (w < 820 ? -.15 : -.1) * (1 - e), 0);
      cap.rotation.set(.52 + my * .16 + Math.sin(y * .8) * .03 + e * (Math.PI / 2 - .52), mx * .3 + Math.sin(y * .5) * .1 + e * 1.4, Math.sin(y * .65) * .04 * (1 - e));
    } else if (s.view === 'hero') {
      cap.scale.setScalar(Math.min(W, H) * (w < 820 ? .64 : .56) / 2.83); const X = w < 820 ? 0 : W * .2; cap.position.set(X, H * (w < 820 ? .03 : .09) + Math.sin(y * .9) * .05, 0);
      cap.rotation.set(.5 + go * .9 + my * .14 + s.rx, .55 + mx * .3 + go * 3.4 + Math.sin(y * .4) * .12 + s.ry, -.3 + go * .4);
      halo.scale.copy(cap.scale); halo.position.copy(cap.position); halo.rotation.set(.34 + my * .1 + s.rx * .5, 0, -.2 + go * .3); halo.rotateY(-y * .32 + s.ry * .6 + go * 1.5);
      floor.position.set(X, -H * .36, -1.8); floor.rotation.y = .5 + s.ry * .5 + go * .8; S.axes?.(cap.rotation);
    } else {
      const k = Math.min(W * .56, H * .62) / 2.83, lift = -H * .16; cap.scale.setScalar(k); cap.position.set(0, lift + go * .5 + Math.sin(y * .8) * .05, .4); cap.rotation.set(.62 + my * .12, -.35 + mx * .3 + go * 2.2, .2);
      crowd.forEach((c, i) => { const u = c.userData, f = Math.min(1, W / 4.6); c.scale.setScalar(k * (.46 + (i % 3) * .07)); c.position.set(u.x * f, lift + u.y * .8 + go * (.6 + i * .25) + Math.sin(y * .7 + i) * .06, u.z); c.rotation.set(u.rx + go * 2 * (i % 2 ? 1 : -1), u.ry + y * .12, u.rz); });
    }
  }
  // Màn hình chờ: đường quét chạy từ trên xuống, lưới thành đất sét rồi thành chrome.
  let mode = '';
  function scan(s, w, h) {
    const p = S.load * 2, k = p % 1, y = Math.round(h * (.04 + k * .92)), [a, b] = p < 1 ? ['dat', 'luoi'] : ['chrome', 'dat']; s.ctx.clearRect(0, 0, w, h);
    if (y > 0) { look(a); gl.render(scene, cam); s.ctx.drawImage(gl.domElement, 0, 0, w, y, 0, 0, w, y); }
    if (y < h) { look(b); gl.render(scene, cam); s.ctx.drawImage(gl.domElement, 0, y, w, h - y, 0, y, w, h - y); }
    s.ctx.fillStyle = '#fff'; s.ctx.fillRect(0, y - 2, w, 4); s.ctx.fillStyle = '#ffffff40'; s.ctx.fillRect(0, y - h * .02, w, h * .02); mode = 'quet';
  }
  const shot = (w, h) => { gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  const copy = (w, h) => { gl.render(scene, cam); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(gl.domElement, 0, 0); return c; };
  const hang = () => { for (let i = 0; i < 90; i++) swing(cap.rotation, 0); };
  // Cảnh 3D cho ảnh đăng story: chiếc mũ, vòng chữ và các vật thể xung quanh.
  function story(w, h) {
    const kx = mx, ky = my; mx = my = 0; t = S.t; shot(w, h); pose({ view: 'story', el: { getBoundingClientRect: () => ({ top: 0, height: innerHeight }) }, rx: 0, ry: 0, vy: 0 }, 540, 540 * h / w, 0); hang(); mx = kx; my = ky; return copy(w, h);
  }
  // Chiếc mũ hiện trên màn hình máy tính của góc làm việc
  function preview() {
    const seen = scene.children.map(k => k.visible); scene.children.forEach(k => { if (!k.isLight) k.visible = k === cap; }); shot(840, 560); cap.scale.setScalar(1.65); cap.position.set(0, .35, 0); cap.rotation.set(.62, -.12, .05); board.position.y = skull.position.y = 0; knob.position.y = .055; cord.position.set(0, 0, 0); hang();
    const pic = copy(840, 560); desk.show(pic); desk.invite(pic, ...who); scene.children.forEach((k, i) => { k.visible = seen[i]; });
  }
  let fresh = 0;
  function render(ms) {
    if (S.load >= 1 && mode === 'quet') { mode = ''; look('chrome'); }
    const time = clock = ms / 1000; mx += (S.px - mx) * .06; my += (S.py - my) * .06; t = S.t;
    let first = true;
    for (const s of stages) {
      if (!s.on || !s.el.clientWidth) continue;
      if ((s.view === 'ban' || s.view === 'the') && fresh !== turn) { fresh = turn; preview(); }
      const w = s.el.clientWidth, h = s.el.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.6e6 / (w * h)) || 1), pw = Math.round(w * dpr), ph = Math.round(h * dpr);
      if (s.el.width !== pw || s.el.height !== ph) { s.el.width = pw; s.el.height = ph; }
      if (gl.domElement.width !== pw || gl.domElement.height !== ph) gl.setSize(pw, ph, false);
      cam.aspect = w / h; cam.updateProjectionMatrix(); pose(s, w, h, time);
      if (first && !BARE.includes(s.view)) {
        swing(cap.rotation, (lastT - t) * 14 + Math.sin(time * 1.1) * .05); lastT = t; first = false;
        crowd.forEach(k => { k.children[3].geometry = cord.geometry; k.children[4].position.copy(tassel.position); k.children[4].quaternion.copy(tassel.quaternion); });
      }
      if (s.view === 'tach') {
        cord.position.y = s.off; tassel.position.y += s.off; cap.updateMatrixWorld();
        S.tag?.([[knob, 0, 0, 0], [board, .8, 0, .8], [skull, -.62, -.3, 0], [tassel, 0, -.3, 0]].map(([m, x, yy, z]) => { tmp.set(x, yy, z).applyMatrix4(m.matrixWorld).project(cam); return [(tmp.x + 1) / 2 * w, (1 - tmp.y) / 2 * h]; }), S.split);
      }
      if (s.view === 'cover' && S.load < 1) scan(s, pw, ph);
      else { gl.render(scene, cam); s.ctx.clearRect(0, 0, pw, ph); s.ctx.drawImage(gl.domElement, 0, 0); }
    }
    if (!S.dead) requestAnimationFrame(render);
  }
  for (let i = 0; i < 150; i++) swing(cap.rotation, 0);
  requestAnimationFrame(render);
  addEventListener('pointermove', e => { S.px = e.clientX / innerWidth * 2 - 1; S.py = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  return S;
};
