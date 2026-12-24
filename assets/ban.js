// Góc làm việc 3D: máy tính, bàn phím, chuột, bảng vẽ, bút, biểu tượng phần mềm và phím công cụ.
window.makeDesk = (T, { mk, group, glyph, chrome, dark, pearl, gloss, sky, silver }) => {
  const paint = (color, glow = .35, rough = .24) => new T.MeshPhysicalMaterial({ color, roughness: rough, clearcoat: 1, clearcoatRoughness: .08, emissive: color, emissiveIntensity: glow, envMapIntensity: .7 });
  const snow = new T.MeshPhysicalMaterial({ color: 0xf6f9ff, roughness: .34, clearcoat: .7, emissive: 0xdfe9ff, emissiveIntensity: .35 });
  const night = new T.MeshPhysicalMaterial({ color: 0x0a1130, roughness: .3, clearcoat: 1, clearcoatRoughness: .1 });
  // Tấm bo góc, dùng cho mọi thứ từ phím bấm tới màn hình
  const slab = (w, h, r, depth, bevel = .02, seg = 4) => {
    const s = new T.Shape(), x = w / 2 - bevel, y = h / 2 - bevel; r = Math.min(r, x, y);
    s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
    const g = new T.ExtrudeGeometry(s, { depth: Math.max(.001, depth - bevel * 2), curveSegments: seg * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: seg }); g.center(); return g;
  };
  // Hình nổi trên mặt phím: nét dày hai đầu tròn, đĩa, đa giác
  const relief = (shapes, depth = .07) => new T.ExtrudeGeometry(shapes, { depth, curveSegments: 14, bevelEnabled: true, bevelThickness: .014, bevelSize: .01, bevelSegments: 3 });
  const pill = ([ax, ay], [bx, by], w) => { const a = Math.atan2(by - ay, bx - ax), s = new T.Shape(); s.absarc(bx, by, w / 2, a - Math.PI / 2, a + Math.PI / 2, false); s.absarc(ax, ay, w / 2, a + Math.PI / 2, a + Math.PI * 1.5, false); s.closePath(); return s; };
  const line = (pts, w) => pts.slice(1).map((p, i) => pill(pts[i], p, w));
  const disc = (x, y, r, hole = 0) => { const s = new T.Shape(); s.absarc(x, y, r, 0, Math.PI * 2, false); if (hole) { const h = new T.Path(); h.absarc(x, y, hole, 0, Math.PI * 2, true); s.holes.push(h); } return s; };
  const poly = pts => new T.Shape(pts.map(p => new T.Vector2(...p)));

  const TOP = .13, body = slab(1, 1, .24, .26, .045, 6);
  const tile = (mat, ...parts) => group(mk(body, mat), ...parts.map(([shape, m, z = 0]) => mk(shape.isBufferGeometry ? shape : relief(shape), m, 0, 0, TOP - .01 + z)));
  const word = (txt, size) => {
    let x = 0; const wide = [...txt].reduce((a, c) => a + window.CHU.vua[c][0] / 1000, 0) * size;
    return [...txt].map(c => { const g = glyph('vua', c, .1, .016).scale(size, size, .8).translate(x - wide / 2, -.35 * size, 0); x += window.CHU.vua[c][0] / 1000 * size; return g; });
  };
  const psBlue = paint(0x31a8ff), aiGold = paint(0xff9a00), psBody = paint(0x001e36, .5), aiBody = paint(0x330000, .5), ink = paint(0x070a14, .2), white = snow;
  const bOrange = paint(0xf5792a), bBlue = paint(0x265787), suBlue = paint(0x0b62c4), canva = paint(0x18b9cf), violet = paint(0x7a3cf0);

  const app = {
    ps: () => tile(psBody, ...word('Ps', .62).map(g => [g, psBlue])),
    ai: () => tile(aiBody, ...word('Ai', .62).map(g => [g, aiGold])),
    d5: () => tile(ink, ...word('D5', .58).map(g => [g, white])),
    canva: () => tile(canva, [relief([disc(0, 0, .36)], .04), violet], ...word('C', .56).map(g => [g, white, .045])),
    blender: () => tile(snow, [[...line([[-.07, .35], [.2, .14]], .11), ...line([[-.33, .13], [.12, .13]], .11), ...line([[-.35, -.2], [.0, .08]], .11), disc(.1, -.07, .29)], bOrange], [relief([disc(.1, -.07, .175)], .05), white, .06], [relief([disc(.1, -.07, .105)], .05), bBlue, .1]),
    sketchup: () => tile(suBlue, [line([[.27, .2], [0, .35], [-.27, .2], [-.27, .06], [.27, -.1], [.27, -.22], [0, -.36], [-.27, -.22]], .12), white])
  };
  const curve = Array.from({ length: 15 }, (_, i) => { const k = i / 14, a = 1 - k; return [-.3 * a ** 3 - .3 * 3 * a * a * k + .3 * 3 * a * k * k + .3 * k ** 3, -.24 * a ** 3 + .5 * 3 * a * a * k - .5 * 3 * a * k * k + .24 * k ** 3]; });
  const nib = () => { const s = poly([[0, -.36], [.17, .02], [.1, .2], [-.1, .2], [-.17, .02]]), h = new T.Path(); h.absarc(0, .0, .05, 0, Math.PI * 2, true); s.holes.push(h); return [s, poly([[-.12, .25], [.12, .25], [.12, .35], [-.12, .35]])]; };
  const key = shapes => tile(snow, [shapes, gloss]);
  const tool = {
    dichuyen: () => key([...line([[0, -.3], [0, .3]], .075), ...line([[-.3, 0], [.3, 0]], .075), poly([[0, .4], [-.13, .22], [.13, .22]]), poly([[0, -.4], [.13, -.22], [-.13, -.22]]), poly([[.4, 0], [.22, .13], [.22, -.13]]), poly([[-.4, 0], [-.22, -.13], [-.22, .13]])]),
    ngoibut: () => key(nib()),
    chu: () => tile(snow, ...word('T', .72).map(g => [g, gloss])),
    cat: () => key([...line([[-.18, .36], [-.18, -.18], [.36, -.18]], .08), ...line([[-.36, .18], [.18, .18], [.18, -.36]], .08)]),
    kinhlup: () => key([disc(-.07, .07, .24, .16), ...line([[.12, -.12], [.31, -.31]], .11)]),
    co: () => key([...line([[.31, .31], [.02, .02]], .1), poly([[.05, -.08], [-.08, .05], [-.24, -.02], [-.27, -.2], [-.36, -.32], [-.12, -.31], [.03, -.2]])]),
    hutmau: () => key([...line([[.2, .2], [.28, .28]], .19), ...line([[.02, .2], [.2, .02]], .08), ...line([[.06, .06], [-.24, -.24]], .1), ...line([[-.24, -.24], [-.33, -.33]], .05)]),
    duongcong: () => key([...line(curve, .06), ...[[-.3, -.24], [.3, .24]].map(([x, y]) => poly([[x - .075, y - .075], [x + .075, y - .075], [x + .075, y + .075], [x - .075, y + .075]]))])
  };

  // Bút vẽ, đầu bút ở gốc toạ độ, thân hướng lên
  const pen = () => group(mk(new T.CylinderGeometry(.05, .05, 1.05, 32), snow, 0, .77), mk(new T.CylinderGeometry(.052, .052, .16, 32), gloss, 0, .36), mk(new T.CylinderGeometry(.05, .014, .26, 32), night, 0, .15), mk(new T.ConeGeometry(.013, .04, 16), chrome, 0, .01, 0, Math.PI), mk(new T.SphereGeometry(.05, 24, 14), chrome, 0, 1.295), mk(slab(.035, .26, .017, .03, .008, 3), chrome, 0, .62, .05));

  // Chuột: nửa khối trứng, khe giữa và con lăn
  const mouse = () => {
    const X = .27, Y = .15, Z = .46, up = .035, g = new T.SphereGeometry(1, 48, 28, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(X, Y, Z);
    const seam = (f, r) => new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 22 }, (_, i) => f(i / 21))), 44, r, 8), top = (x, z) => new T.Vector3(x, Y * Math.sqrt(Math.max(0, 1 - (x / X) ** 2 - (z / Z) ** 2)) + up, z);
    return group(mk(g, snow, 0, up), mk(new T.CylinderGeometry(1, 1, .05, 48).scale(X, 1, Z), gloss, 0, .018), mk(seam(k => top(0, -.04 - k * .41), .008), gloss), mk(seam(k => top((k * 2 - 1) * .262, -.04 - (1 - (k * 2 - 1) ** 2) * .03), .006), gloss), mk(new T.TorusGeometry(.055, .026, 14, 32), gloss, 0, Y * .86 + up, -.24, 0, Math.PI / 2));
  };

  // Bàn phím: thân kim loại và từng phím rời
  const keyboard = () => {
    const base = mk(slab(2.3, .86, .08, .07, .02), chrome, 0, .035, 0, -Math.PI / 2), out = [base], cap = slab(.13, .13, .03, .06, .016, 3), rows = [[], []], o = new T.Object3D();
    for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) { if (r === 4 && c > 3 && c < 9) continue; const blue = (r === 0 && c === 0) || (r === 2 && c === 13) || (r === 1 && c > 0 && c < 4 && c !== 2) || (r === 2 && (c === 1 || c === 2 || c === 3)) || (r === 1 && c === 2); rows[blue ? 1 : 0].push([-1.02 + c * .157, -.31 + r * .155]); }
    rows.forEach((list, i) => { const m = new T.InstancedMesh(cap, i ? gloss : snow, list.length); list.forEach(([x, z], n) => { o.position.set(x, .1, z); o.rotation.set(-Math.PI / 2, 0, 0); o.updateMatrix(); m.setMatrixAt(n, o.matrix); }); m.frustumCulled = false; out.push(m); });
    out.push(mk(slab(.76, .13, .03, .06, .016, 3), snow, .0, .1, .31, -Math.PI / 2)); return group(...out);
  };

  // Màn hình: giao diện dựng hình với chiếc mũ đang render
  const ui = document.createElement('canvas'); ui.width = 1280; ui.height = 736; const uiMap = new T.CanvasTexture(ui); uiMap.colorSpace = T.SRGBColorSpace; uiMap.anisotropy = 8;
  function show(pic) {
    const x = ui.getContext('2d'), box = (a, b, w, h, c, r = 8) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
    box(0, 0, 1280, 736, '#0a1130', 0); const g = x.createRadialGradient(560, 330, 40, 560, 330, 620); g.addColorStop(0, '#5f93ff'); g.addColorStop(1, '#1238d8'); x.fillStyle = g; x.fillRect(78, 54, 922, 572);
    x.strokeStyle = '#ffffff40'; x.lineWidth = 2; x.save(); x.beginPath(); x.rect(78, 54, 922, 572); x.clip(); for (let i = -14; i <= 14; i++) { x.beginPath(); x.moveTo(540 + i * 40, 400); x.lineTo(540 + i * 150, 640); x.stroke(); } for (let i = 0; i < 7; i++) { const y = 400 + i * i * 6; x.beginPath(); x.moveTo(78, y); x.lineTo(1000, y); x.stroke(); } if (pic) x.drawImage(pic, 120, 60, 840, 560); x.restore();
    x.strokeStyle = '#fff'; x.lineWidth = 3; x.strokeRect(236, 128, 606, 424); [[236, 128], [539, 128], [842, 128], [236, 340], [842, 340], [236, 552], [539, 552], [842, 552]].forEach(([a, b]) => box(a - 9, b - 9, 18, 18, '#fff', 0));
    x.font = '700 24px Archivo, Arial, sans-serif'; x.fillStyle = '#fff'; x.textAlign = 'left'; x.fillText('tot-nghiep-2027.blend', 24, 36); ['#ff6b6b', '#ffd166', '#7ee081'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(1252 - i * 30, 28, 9, 0, 7); x.fill(); });
    for (let i = 0; i < 8; i++) box(18, 72 + i * 62, 42, 42, i === 1 ? '#fff' : '#2c4bb8', 10);
    for (let i = 0; i < 6; i++) { box(1024, 74 + i * 38, 16, 16, i === 2 ? '#fff' : '#7fa6ff', 4); box(1052, 76 + i * 38, 120 + (i * 53) % 80, 12, i === 2 ? '#fff' : '#4a68cf', 6); }
    for (let i = 0; i < 5; i++) { box(1024, 340 + i * 54, 232, 34, '#1b2c70', 8); box(1024, 340 + i * 54, 70 + (i * 71) % 150, 34, '#2f6bff', 8); }
    box(78, 648, 922, 66, '#141f52', 8); for (let i = 0; i < 13; i++) { x.save(); x.translate(120 + i * 68, 681); x.rotate(Math.PI / 4); box(-8, -8, 16, 16, i % 3 ? '#7fa6ff' : '#fff', 2); x.restore(); } box(596, 640, 5, 82, '#fff', 2); uiMap.needsUpdate = true;
  }
  const monitor = () => {
    const screen = new T.Mesh(new T.PlaneGeometry(3, 1.725), new T.MeshBasicMaterial({ map: uiMap, toneMapped: false })); screen.position.set(0, 1.62, .056);
    return group(mk(slab(3.16, 1.9, .09, .1, .025, 5), chrome, 0, 1.62), mk(slab(3.06, 1.79, .05, .02, .006, 3), night, 0, 1.62, .044), screen, mk(slab(.5, 1.1, .06, .07, .02), chrome, 0, .55, -.14, .1), mk(slab(1.15, .8, .16, .06, .02), chrome, 0, .03, 0, -Math.PI / 2), mk(new T.SphereGeometry(.05, 24, 16), gloss, 0, .72, .05));
  };
  // Bảng vẽ: mặt đen có đường cong đang vẽ dở
  const sheet = document.createElement('canvas'); sheet.width = 768; sheet.height = 480; const sheetMap = new T.CanvasTexture(sheet); sheetMap.colorSpace = T.SRGBColorSpace; sheetMap.anisotropy = 8;
  { const x = sheet.getContext('2d'); x.fillStyle = '#0c1540'; x.fillRect(0, 0, 768, 480); x.fillStyle = '#5f86f0'; for (let i = 1; i < 16; i++) for (let j = 1; j < 10; j++) x.fillRect(i * 48 - 1.5, j * 48 - 1.5, 3, 3);
    x.strokeStyle = '#fff'; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.moveTo(110, 360); x.bezierCurveTo(180, 40, 420, 60, 400, 250); x.bezierCurveTo(385, 400, 560, 400, 640, 140); x.stroke(); x.strokeStyle = '#7fb0ff'; x.lineWidth = 4; [[110, 360, 170, 120], [400, 250, 412, 90], [400, 250, 392, 400]].forEach(a => { x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(a[2], a[3]); x.stroke(); x.beginPath(); x.fillStyle = '#7fb0ff'; x.arc(a[2], a[3], 10, 0, 7); x.fill(); }); x.fillStyle = '#fff'; [[110, 360], [400, 250], [640, 140]].forEach(([a, b]) => x.fillRect(a - 12, b - 12, 24, 24)); }
  const tablet = () => {
    const pad = new T.Mesh(new T.PlaneGeometry(1.36, .85), new T.MeshBasicMaterial({ map: sheetMap, toneMapped: false })); pad.rotation.x = -Math.PI / 2; pad.position.set(.1, .074, 0);
    return group(mk(slab(1.78, 1.04, .1, .07, .02), chrome, 0, .035, 0, -Math.PI / 2), pad, ...[-.27, -.09, .09, .27].map((z, i) => mk(slab(.12, .12, .03, .04, .012, 3), i ? snow : gloss, -.74, .08, z, -Math.PI / 2)));
  };

  // Máy tính xách tay hiện lời mời riêng của khách; nắp gập mở theo tay cuộn
  const face = document.createElement('canvas'); face.width = 1440; face.height = 900; const faceMap = new T.CanvasTexture(face); faceMap.colorSpace = T.SRGBColorSpace; faceMap.anisotropy = 8;
  let page = 0, last = [null, '', ''];
  function invite(pic, name, nick) {
    last = [pic, name, nick]; const x = face.getContext('2d'), W = 1440, H = 900, tone = (g, stops) => { stops.forEach(([p, c]) => g.addColorStop(p, c)); return g; };
    const type = (t, px, py, size, style, color, align = 'left', max = 0) => { const font = () => { x.font = `${style} ${size}px Archivo, Arial, sans-serif`; }; font(); while (max && x.measureText(t).width > max && size > 40) { size -= 4; font(); } x.textAlign = align; x.fillStyle = color; x.fillText(t, px, py); };
    if (page) {
      x.fillStyle = tone(x.createLinearGradient(0, 0, W, H), [[0, '#ffffff'], [.35, '#d9e6ff'], [.52, '#a8f1ff'], [.64, '#ffffff'], [.76, '#ffc3f2'], [1, '#9db4ff']]); x.fillRect(0, 0, W, H);
      type('24.01', 80, 560, 520, '900 extra-condensed', '#1440ff', 'left', 1280); type('Hẹn gặp bạn nha!', 84, 720, 130, '800 condensed', '#04060f', 'left', 1270);
    } else {
      x.fillStyle = tone(x.createRadialGradient(980, 480, 40, 980, 480, 1150), [[0, '#8db4ff'], [.4, '#3a6fff'], [1, '#1034df']]); x.fillRect(0, 0, W, H);
      x.strokeStyle = '#ffffff38'; x.lineWidth = 2; for (let i = -16; i <= 16; i++) { x.beginPath(); x.moveTo(980 + i * 60, 640); x.lineTo(980 + i * 210, 900); x.stroke(); } for (let i = 0; i < 7; i++) { x.beginPath(); x.moveTo(0, 640 + i * i * 7); x.lineTo(W, 640 + i * i * 7); x.stroke(); }
      if (pic) x.drawImage(pic, 700, 350, 800, 533);
      let lines = [name], size = 270; const words = name.split(' '); x.font = `900 extra-condensed ${size}px Archivo, Arial, sans-serif`;
      if (x.measureText(name).width > 1500 && words.length > 1) { let best = 1e9; for (let i = 1; i < words.length; i++) { const a = words.slice(0, i).join(' '), b = words.slice(i).join(' '), m = Math.max(x.measureText(a).width, x.measureText(b).width); if (m < best) { best = m; lines = [a, b]; } } size = 176; }
      type('Thân mời', 80, 176, 72, '700', '#fff'); let y = 176; lines.forEach((l, i) => { y += size * (i ? .98 : .94); type(l, 74, y, size, '900 extra-condensed', '#fff', 'left', 1290); }); if (nick) type(nick, 80, y + 112, 92, '800 condensed', '#fff', 'left', 620);
      type('24.01.2027', 80, 730, 84, '800 condensed', '#fff'); type(window.THIEP?.time || '', 80, 822, 84, '800 condensed', '#fff');
      x.fillStyle = tone(x.createLinearGradient(260, 0, 1180, 900), [[.36, '#ffffff00'], [.46, '#ffffff2e'], [.5, '#ffffff10'], [.56, '#ffffff00']]); x.fillRect(0, 0, W, H);
    }
    x.fillStyle = '#04060fb8'; x.fillRect(0, 0, W, 58); type('Tốt nghiệp 2027', 28, 42, 36, '700', '#fff'); type('ThuDuc Campus (Hutech E)', W - 28, 42, 36, '700', '#fff', 'right'); faceMap.needsUpdate = true;
  }
  const lid = group(mk(slab(3.06, 1.96, .1, .07, .02, 5), chrome, 0, .98, -.035), mk(slab(2.98, 1.88, .08, .02, .006, 3), night, 0, .98, .003)), glow = new T.Mesh(new T.PlaneGeometry(2.86, 1.7875), new T.MeshBasicMaterial({ map: faceMap, toneMapped: false })); glow.position.set(0, .985, .02); lid.add(glow);
  const deck = [], hold = new T.Object3D(); for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) if (r < 4 || c < 4 || c > 9) deck.push([-1.2 + c * .1846, -.72 + r * .165]);
  const caps = new T.InstancedMesh(slab(.158, .14, .03, .04, .012, 3), snow, deck.length); deck.forEach(([x, z], n) => { hold.position.set(x, .075, z); hold.rotation.set(-Math.PI / 2, 0, 0); hold.updateMatrix(); caps.setMatrixAt(n, hold.matrix); }); caps.frustumCulled = false;
  const laptop = group(mk(slab(3.06, 2.06, .1, .09, .025, 5), chrome, 0, 0, .03, -Math.PI / 2), mk(slab(2.72, .92, .04, .02, .006, 3), night, 0, .04, -.38, -Math.PI / 2), caps, mk(slab(.88, .15, .03, .04, .012, 3), snow, 0, .075, -.06, -Math.PI / 2), mk(slab(1.06, .62, .05, .02, .006, 3), sky, 0, .04, .6, -Math.PI / 2), mk(new T.CylinderGeometry(.045, .045, 2.3, 24), dark, 0, .045, -.98, 0, 0, Math.PI / 2), lid);
  lid.position.set(0, .05, -.98); laptop.traverse(m => { if (m.isMesh && m !== glow) { m.castShadow = true; m.receiveShadow = true; } });
  const fold = k => { lid.rotation.x = Math.PI / 2 * .985 * (1 - k) - .3 * k; };
  const flip = () => { page = 1 - page; invite(...last); };

  // Mỗi món: [tên, dựng, vị trí máy tính, vị trí điện thoại, xoay, cỡ máy tính, cỡ điện thoại, trễ, nhãn]
  const list = [
    ['man', monitor, [0, 0, -.55], [0, 0, -.5], [0, 0, 0], 1, 1, 0, 'Máy tính'],
    ['phim', keyboard, [-.2, 0, .85], [-.42, 0, .8], [0, 0, 0], 1, .98, .08, 'Bàn phím'],
    ['chuot', mouse, [1.42, 0, .85], [1.25, 0, .85], [0, .55, 0], 1.12, 1.05, .14, 'Chuột'],
    ['bangve', tablet, [-2.35, 0, .7], [-.1, 0, 1.98], [0, .3, 0], 1, 1.05, .2, 'Bảng vẽ'],
    ['but', pen, [-1.93, .1, .52], [.55, .1, 1.75], [.35, 0, -.55], 1, 1.05, .28, 'Bút vẽ'],
    ['sketchup', app.sketchup, [-2.75, 1.35, -.2], [-1.08, 3.86, -.4], [0, .25, .06], .82, .76, .34, 'SketchUp'],
    ['blender', app.blender, [-2.3, 2.45, -.35], [0, 3.94, -.4], [0, .2, -.05], .82, .76, .38, 'Blender'],
    ['d5', app.d5, [-1.2, 3.12, -.5], [1.08, 3.86, -.4], [.05, .1, .04], .82, .76, .42, 'D5 Render'],
    ['ps', app.ps, [0, 3.3, -.5], [-1.08, 3.0, -.4], [.05, 0, -.03], .82, .76, .46, 'Adobe Photoshop'],
    ['ai', app.ai, [1.2, 3.12, -.5], [0, 3.08, -.4], [.05, -.1, .04], .82, .76, .5, 'Adobe Illustrator'],
    ['canva', app.canva, [2.3, 2.45, -.35], [1.08, 3.0, -.4], [0, -.2, .05], .82, .76, .54, 'Canva'],
    ...[['dichuyen', 'Di chuyển'], ['ngoibut', 'Bút pen'], ['co', 'Cọ vẽ'], ['chu', 'Chữ'], ['cat', 'Cắt khung'], ['hutmau', 'Hút màu'], ['duongcong', 'Đường cong'], ['kinhlup', 'Phóng to']].map(([n, label], i) => [n, tool[n], [2.62 + (i % 2) * .62, 1.62 - (i >> 1) * .6, .35], [-1.05 + (i % 4) * .7, -.42 - (i >> 2) * .62, 2.3], [0, -.22, 0], .5, .5, .5 + i * .022, label])
  ];
  const rig = new T.Group(), items = list.map(([name, build, d, m, r, sd, sm, late, label], i) => { const k = build(); k.userData = { name, d, m, r, sd, sm, late, label, i, hop: -9, from: new T.Vector3(Math.sin(i * 2.4) * 5, 2.5 + (i % 3) * 1.4, 2 + Math.cos(i * 1.7) * 2.5) }; rig.add(k); return k; });
  rig.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });

  const ease = k => 1 - (1 - k) ** 3;
  function place(open, small, time) {
    for (const k of items) {
      const u = k.userData, a = ease(Math.max(0, Math.min(1, (open * 1.35 - u.late) / .62))), p = small ? u.m : u.d, air = u.i > 4 ? 1 : 0, h = Math.max(0, 1 - (time - u.hop) / .9), spin = h ? ease(1 - h) * Math.PI * 2 : 0;
      k.visible = a > .001; k.scale.setScalar((small ? u.sm : u.sd) * (.25 + a * .75));
      k.position.set(p[0] + u.from.x * (1 - a), p[1] + u.from.y * (1 - a) + air * Math.sin(time * 1.1 + u.i * 1.3) * .045 + Math.sin(h * Math.PI) * (air ? .22 : .3), p[2] + u.from.z * (1 - a));
      k.rotation.set(u.r[0] + (1 - a) * 3, u.r[1] + (1 - a) * 4 + spin + air * Math.sin(time * .7 + u.i) * .12, u.r[2] + (1 - a) * 2);
      if (u.name === 'but' && a > .99 && !h) { k.position.x += Math.sin(time * 1.3) * .13; k.position.z += Math.sin(time * 2.1) * .07; }
    }
  }
  return { laptop, fold, flip, invite, rig, items, place, show, app, pen, tool, mouse };
};
