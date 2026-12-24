{
const C = window.THIEP, inClaude = !!window.claude, $ = s => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const pad = n => String(n).padStart(2, '0');

// ---------- Nội dung ----------
document.querySelectorAll('[data-c]').forEach(e => { e.textContent = C[e.dataset.c]; });
// Ba giai đoạn: trước ngày lễ, đúng ngày lễ, sau ngày lễ. Thêm #homnay hoặc #saule vào cuối link để xem thử.
const vnDay = t => new Date(new Date(t).getTime() + 7 * 36e5).toISOString().slice(0, 10), phase = location.hash === '#homnay' ? 'nay' : location.hash === '#saule' ? 'sau' : Date.now() > new Date(C.end) ? 'sau' : vnDay(Date.now()) === vnDay(C.start) ? 'nay' : 'truoc';
document.body.classList.add('luc-' + phase);
// Lời mời ghi thẳng tên khách tự nhập, kèm nickname nếu có.
const names = ['#who', '#jname', '#rname'], store = { get(k) { try { return localStorage[k] || ''; } catch { return ''; } }, set(k, v) { try { localStorage[k] = v; } catch { /* trình duyệt chặn */ } } };
const neat = (v, n) => v.replace(/\s+/g, ' ').trim().slice(0, n);
let guest = '', nick = '', setGuest = () => {};
// Tên trong link có thể kèm nickname: ?name=Thuỳ Dương (Mèo)
// "Thuỳ Dương (Quýt)" thành tên và nickname. Chỉ có nickname trong ngoặc thì dùng nickname làm tên.
const word = v => /[\p{L}\p{N}]/u.test(v), split = raw => { const m = neat(raw, 66).match(/^([^(]*)\(?([^)]*)\)?/), a = neat(m[1], 40), b = neat(m[2], 24); return word(a) ? [a, word(b) ? b : ''] : [word(b) ? b : '', '']; };
{ const raw = neat(new URLSearchParams(location.search).get('name') || '', 66); [guest, nick] = raw ? split(raw) : [store.get('tenKhach'), store.get('nickKhach')]; }
const plain = $('#guest').textContent, both2 = () => nick ? `${guest} (${nick})` : guest, sync = {};
// Một chỗ duy nhất đặt tên khách: lời mời, màn hình máy tính, ảnh story và các ô tên trong thiệp.
function greet() {
  const to = !guest ? plain : both2().length > 20 ? both2() : both2().replace(/ /g, '\u00a0'), shown = guest || plain;
  $('#guest').textContent = to; $('#guest').classList.toggle('long', to.length > 14); $('#guest').classList.toggle('dai', to.length > 30); $('#passname').textContent = shown; $('#passnick').textContent = nick;
  names.forEach(n => { const v = both2().slice(0, $(n).maxLength); if (!$(n).value || $(n).value === sync[n]) { $(n).value = v; sync[n] = v; } }); setGuest(guest, nick);
}
greet();
if (phase === 'nay') { $('#hello').textContent = 'Hôm nay nè!'; $('#invite').textContent = `Tín chờ bạn ở sân trường ThuDuc Campus (Hutech E).`; $('#go').hidden = false; }
if (phase === 'sau') { $('#hello').textContent = 'Cảm ơn'; $('#invite').textContent = 'đã góp vui trong ngày tốt nghiệp của Huỳnh Trung Tín'; $('#phead').textContent = 'Ngày hôm đó'; C.photos = [...(C.afterPhotos || []), ...C.photos]; }
{ const tips = (C.guide || []).filter(g => g.text || g.phone); $('#guide').hidden = !tips.length || phase === 'sau'; tips.forEach(g => { const d = document.createElement('div'), h = document.createElement('h3'), p = document.createElement('p'); h.textContent = g.title; p.textContent = g.text || ''; d.append(h, p); if (g.phone) d.append(Object.assign(document.createElement('a'), { href: 'tel:' + g.phone.replace(/[^+\d]/g, ''), textContent: g.phone })); $('#tips').append(d); }); }
// Lời mời: từng chữ sáng dần theo tay cuộn.
C.letter.forEach(t => { const p = document.createElement('p'); t.split(' ').forEach(w => { const s = document.createElement('span'); s.textContent = w; p.append(s, ' '); }); $('#letter').append(p); });
// Tháng 1/2027 bắt đầu vào thứ Sáu.
$('#cal').innerHTML = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(d => `<small>${d}</small>`).join('') + '<span></span>'.repeat(4) + Array.from({ length: 31 }, (_, i) => i === 23 ? '<b>24</b>' : `<span>${i + 1}</span>`).join('');
const utc = t => new Date(t).toISOString().replace(/[-:]|\.\d+/g, '');
$('#gcal').href = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: 'Lễ tốt nghiệp Huỳnh Trung Tín', dates: `${utc(C.start)}/${utc(C.end)}`, location: C.place });
$('#map').hidden = inClaude; // khung xem thử không cho nhúng Google Maps
if (!inClaude) $('#map').innerHTML = `<iframe src="${C.map}" loading="lazy" allowfullscreen title="Bản đồ ThuDuc Campus (Hutech E)" referrerpolicy="no-referrer-when-downgrade"></iframe>`;
// Ảnh đời thường: khung chọn như trong phần mềm thiết kế, chạm hoặc rê vào tấm nào thì chọn tấm đó và ảnh nghiêng theo tay.
$('#chan').hidden = !C.portraits?.length;
(C.portraits || []).forEach((p, i) => {
  const f = document.createElement('figure'), k = document.createElement('div'); k.className = 'khung'; f.className = i ? '' : 'chon';
  k.append(Object.assign(new Image(), { loading: 'lazy', src: p.src, alt: p.alt }), ...[1, 2, 3, 4].map(() => document.createElement('i')));
  f.append(k, Object.assign(document.createElement('figcaption'), { textContent: p.name })); $('#nhap3').append(f);
  f.onpointerenter = f.onclick = () => { $('#nhap3 .chon')?.classList.remove('chon'); f.classList.add('chon'); };
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) f.onpointermove = e => { const r = f.getBoundingClientRect(); k.style.transform = `perspective(900px) rotateY(${((e.clientX - r.left) / r.width - .5) * 14}deg) rotateX(${(.5 - (e.clientY - r.top) / r.height) * 10}deg)`; };
  f.onpointerleave = f.onpointercancel = () => { k.style.transform = ''; };
});
const album = phase === 'sau' && /^https:\/\//.test(C.albumLink || '');
if (album) { $('#album').href = C.albumLink; $('#album').hidden = false; }
// Chưa có ảnh mặc áo tốt nghiệp thì để ảnh tạm, kèm tiêu đề nói rõ là tạm.
const tam = phase !== 'sau' && !C.photos.length && C.photosTam?.length ? C.photosTam : null;
if (tam) { $('#phead').textContent = 'Áo tốt nghiệp đang ủi, xem đỡ nha...'; $('#photos').hidden = false; tam.forEach(p => $('#roll').append(Object.assign(new Image(), { src: p.src, alt: p.alt })));
  // Hai khung chờ ảnh: bàn ủi 3D và chiếc áo đang treo.
  [['ui', 'Đang ủi cho phẳng', 'Bàn ủi 3D lướt trên vải áo tốt nghiệp'], ['phoi', 'Ủi xong, đợi người mặc', 'Áo tốt nghiệp 3D treo trên móc, phía trên là nón cử nhân']].forEach(([view, text, alt]) => {
    const f = document.createElement('figure'), c = document.createElement('canvas'); c.dataset.view = view; c.setAttribute('role', 'img'); c.setAttribute('aria-label', alt); f.append(c, Object.assign(document.createElement('figcaption'), { textContent: text })); $('#roll').append(f);
  });
}
if (C.photos.length || album) {
  $('#photos').hidden = false;
  C.photos.forEach((src, i) => $('#roll').append(Object.assign(new Image(), { src, alt: `Ảnh tốt nghiệp của Trung Tín ${i + 1}` })));
}
// Chữ khổ lớn: mỗi dòng được kéo vừa khít bề ngang.
const fit = () => document.querySelectorAll('.wall').forEach(box => {
  if (box.parentNode.id === 'cover') box.style.width = innerWidth < 820 ? Math.min(box.parentNode.clientWidth * .92, (box.parentNode.clientHeight - 225) * .69) + 'px' : '';
  const spans = [...box.children], row = getComputedStyle(box).flexDirection === 'row' && getComputedStyle(box).display === 'flex', size = e => parseFloat(getComputedStyle(e).fontSize);
  if (row) spans.forEach(e => { e.style.fontSize = '100px'; });
  const sum = spans.reduce((n, e) => n + e.offsetWidth, 0) + 20 * (spans.length - 1), set = spans.map(e => row ? 100 * box.clientWidth / sum : size(e) * box.clientWidth / e.offsetWidth);
  box.style.fontSize = row ? set[0] + 'px' : '';
  spans.forEach((e, i) => { if (isFinite(set[i]) && set[i] > 0) e.style.fontSize = set[i] * .985 + 'px'; });
});
fit(); document.fonts?.ready.then(fit); document.fonts?.addEventListener?.('loadingdone', fit); addEventListener('resize', fit);

// Chuyển động theo tay cuộn
let S = { t: 1, burst: 0 };
const words = [...document.querySelectorAll('#letter span')], letter = $('#letter');
const scrub = () => {
  if (still) { S.split = 1; return; } const vh = innerHeight, a = letter.getBoundingClientRect(), k = (vh * .85 - a.top) / (a.height * .9);
  const c = $('#tach').getBoundingClientRect(), q = Math.max(0, Math.min(1, (-c.top / (c.height - vh) - .08) / .62)); S.split = q * q * (3 - 2 * q);
  const m = $('#may').getBoundingClientRect(); S.lid = Math.max(0, Math.min(1, (vh * .92 - m.top) / (Math.min(vh, m.height) * .8)));
  const d = $('#ban').getBoundingClientRect(); S.desk = Math.max(0, Math.min(1, (vh * .55 - d.top) / (d.height - vh + vh * .2)));
  words.forEach((w, i) => w.classList.toggle('dim', i / words.length > k));
};
addEventListener('scroll', scrub, { passive: true }); addEventListener('resize', scrub); scrub();

// ---------- Đếm ngược ----------
const ns = [...document.querySelectorAll('#count b')];
const tick = () => {
  const now = Date.now(), d = Math.max(new Date(C.start) - now, 0) / 1000;
  [d / 86400, d % 86400 / 3600, d % 3600 / 60, d % 60].forEach((v, i) => { const n = pad(Math.floor(v)); if (ns[i].textContent === n) return; ns[i].textContent = n; if (!still) ns[i].animate([{ transform: 'perspective(600px) rotateX(-80deg)' }, { transform: 'perspective(600px) rotateX(0)' }], { duration: 420, easing: 'cubic-bezier(.2,.9,.3,1.2)' }); });
  if (!d) $('#left').textContent = now < new Date(C.end) ? 'Buổi lễ đang diễn ra!' : 'Tín đã tốt nghiệp!';
};
tick(); setInterval(tick, 1000);

// ---------- Nhạc nền từ YouTube ----------
// Trình phát chỉ chạy khi đang hiện trên màn hình. Mở thiệp xong thì nó về nằm trong mục nhạc nền, cuộn theo trang.
// Bị trình duyệt chặn thì chơi nhạc funk; khách bấm phát trên video thì chuyển lại bài hát.
const tube = {
  state: C.youtube?.id && !inClaude ? 'tai' : 'hong', // tai: đang tải, san: sẵn sàng, hong: không dùng được
  load() {
    if (this.state === 'hong') return; $('#tenbai').textContent = C.youtube.title; $('#casi').textContent = `Nhạc nền: ${C.youtube.by}`; $('#bai').hidden = false;
    window.onYouTubeIframeAPIReady = () => { this.player = new YT.Player('yt', { width: '100%', height: '100%', videoId: C.youtube.id, playerVars: { playsinline: 1, loop: 1, playlist: C.youtube.id, start: C.youtube.start || 0, rel: 0 }, events: { onReady: () => { if (this.state === 'hong') return; this.state = 'san'; if (music.on) this.play(); }, onStateChange: e => this.change(e.data), onError: () => this.fail(), onAutoplayBlocked: () => { if (music.on) music.beat(); } } }); };
    document.head.append(Object.assign(document.createElement('script'), { src: 'https://www.youtube.com/iframe_api', onerror: () => this.fail() }));
  },
  play() {
    clearTimeout(this.wait); this.wait = setTimeout(() => { if (music.on && !this.playing) music.beat(); }, 4000);
    if (this.state === 'san') { document.body.classList.add('co-bai'); $('#tube').inert = false; this.player.playVideo(); }
  },
  pause() { clearTimeout(this.wait); if (this.state === 'san') this.player.pauseVideo(); },
  change(n) {
    if (this.state === 'hong') return; this.playing = n === 1;
    if (n === 1) { music.hush(); music.on = true; music.draw(); }
    if (n === 2 && music.on && !music.timer) { music.on = false; music.draw(); }
  },
  fail() { if (this.state === 'hong') return; this.state = 'hong'; this.playing = false; clearTimeout(this.wait); document.body.classList.remove('co-bai'); $('#tube').remove(); $('#bai').hidden = true; if (music.on) { music.on = false; music.start(); } },
  dock() { const t = $('#tube'), r = $('#cho').getBoundingClientRect(); if (!t || !r.width) return; document.body.classList.add('co-bai'); t.inert = false; t.classList.add('cho'); Object.assign(t.style, { left: r.left + scrollX + 'px', top: r.top + scrollY + 'px', width: r.width + 'px', height: r.height + 'px' }); }
};

// ---------- Nhạc: funk tự viết, bass nhún, vỗ tay và huýt sáo ----------
const music = {
  on: false,
  start() {
    if (this.on) return; this.on = true; this.draw();
    if (tube.state !== 'hong') { this.setup(); this.ctx.resume(); return tube.play(); } // mở khoá sẵn nhạc dự phòng ngay trong lần chạm này
    if (C.music) { this.el ||= Object.assign(new Audio(C.music), { loop: true }); this.el.play().catch(() => {}); return; }
    this.beat();
  },
  beat() {
    if (this.timer || !this.on) return; this.setup();
    if (this.track) { // file nghe thử
      if (!this.src) { this.src = Object.assign(this.ctx.createBufferSource(), { buffer: this.track, loop: true }); this.src.connect(this.ctx.destination); this.src.start(); }
      this.ctx.resume(); this.timer = -1; return;
    }
    this.ctx.resume(); this.t = this.ctx.currentTime + .1; this.i = 0; this.timer = setInterval(() => this.fill(this.ctx.currentTime + .4), 120);
  },
  hush() { clearInterval(this.timer); this.timer = 0; this.el?.pause(); this.ctx?.suspend(); },
  stop() { this.on = false; this.hush(); tube.pause(); this.draw(); },
  draw() { const b = $('#music'); b.classList.toggle('on', this.on); b.setAttribute('aria-label', this.on ? 'Tắt nhạc' : 'Bật nhạc'); },
  setup(c) {
    if (this.ctx) return; c ||= new (window.AudioContext || window.webkitAudioContext)(); this.ctx = c; this.out = c.createGain(); this.out.gain.value = .62; const k = c.createDynamicsCompressor(); this.out.connect(k).connect(c.destination);
    this.noise = c.createBuffer(1, c.sampleRate * .3, c.sampleRate); const n = this.noise.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
  },
  hz: m => 440 * 2 ** ((m - 69) / 12),
  // Mọi tiếng đều đi qua một bộ lọc: [kiểu, tần số đầu, tần số cuối, độ vang].
  env(node, at, vol, len, [type, from, to = from, q = 1]) {
    const g = this.ctx.createGain(), f = this.ctx.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(from, at); f.frequency.exponentialRampToValueAtTime(to, at + len * .7);
    g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + .005); g.gain.exponentialRampToValueAtTime(.0001, at + len);
    node.connect(f).connect(g).connect(this.out); node.start(at); node.stop(at + len + .01);
  },
  tone(m, type, at, vol, len, filter) { const o = this.ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(this.hz(m), at); this.env(o, at, vol, len, filter); return o; },
  hit(at, vol, len, filter) { const s = this.ctx.createBufferSource(); s.buffer = this.noise; this.env(s, at, vol, len, filter); },
  whistle(m, at, len) {
    const c = this.ctx, o = c.createOscillator(), v = c.createOscillator(), d = c.createGain(), g = c.createGain(), f = this.hz(m);
    o.frequency.setValueAtTime(f * .94, at); o.frequency.exponentialRampToValueAtTime(f, at + .05); v.frequency.value = 5.8; d.gain.setValueAtTime(0, at); d.gain.linearRampToValueAtTime(f * .012, at + Math.max(.12, len)); v.connect(d).connect(o.frequency);
    g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(.17, at + .03); g.gain.setValueAtTime(.17, at + len * .75); g.gain.exponentialRampToValueAtTime(.0001, at + len); o.connect(g).connect(this.out);
    [o, v].forEach(x => { x.start(at); x.stop(at + len + .01); }); this.hit(at, .02, .06, ['bandpass', f, f, 6]);
  },
  // Bốn nhịp một vòng G7, G7, C7, D7 về G7; bốn vòng một lượt, vòng thứ ba nghỉ huýt sáo cho bass và vỗ tay.
  bass: [0, , , 12, , 0, , 10, , 12, , , 3, 4, , 7],
  tune: { 0: [79, 3], 3: [83, 3], 6: [86, 4], 10: [88, 2], 12: [86, 4], 18: [83, 2], 20: [82, 1], 21: [83, 2], 24: [79, 5], 32: [84, 3], 35: [88, 3], 38: [91, 4], 42: [88, 2], 44: [84, 4], 48: [86, 2], 50: [84, 2], 52: [81, 2], 54: [78, 2], 56: [83, 2], 58: [81, 2], 60: [79, 4] },
  fill(until) {
    const step = 60 / 108 / 4;
    for (; this.t < until; this.t += step, this.i++) {
      const s = this.i % 16, bar = (this.i >> 4) % 4, lap = (this.i >> 6) % 4, solo = lap === 2, at = this.t + (s % 2 ? step * .24 : 0), r = [31, 31, 36, s < 8 ? 38 : 31][bar];
      if ([0, 7, 10].includes(s)) { const k = this.tone(48, 'sine', at, .95, .26, ['lowpass', 900]); k.frequency.exponentialRampToValueAtTime(46, at + .09); }
      if (s === 4 || s === 12) { this.hit(at, .3, .16, ['highpass', 1400]); [0, .012, .026].forEach(d => this.hit(at + d, .42, d ? .13 : .02, ['bandpass', 1500, 1200, 1.4])); }
      if (solo && [6, 14, 15].includes(s)) this.hit(at, .32, .1, ['bandpass', 1700, 1400, 1.4]);
      if (s % 2 === 0 || s === 15) this.hit(at, s % 4 === 2 ? .13 : .07, s % 8 === 6 ? .14 : .04, ['highpass', 7000]);
      const b = this.bass[s]; if (b !== undefined) { this.tone(r + b, 'sawtooth', at, .5, .24, ['lowpass', 1500, 180, 7]); this.tone(r + b, 'sine', at, .4, .26, ['lowpass', 500]); }
      if ([2, 6, 9, 14].includes(s)) [16, 22, 26].forEach(n => this.tone(r + 12 + n, 'square', at, solo ? .085 : .055, s === 6 ? .16 : .07, ['bandpass', 900, 2200, 1.6]));
      const w = !solo && this.tune[bar * 16 + s]; if (w) this.whistle(w[0], at, w[1] * step * .95);
    }
  }
};
let touched = false; // khách đã tự bật hoặc tắt nhạc
$('#music').onclick = () => { touched = true; music.on ? music.stop() : music.start(); };
tube.load();
// Chỉ có trên bản xem: chọn một file nhạc trong máy để nghe thử cùng thiệp. File nằm lại trên máy, không gửi đi đâu.
if (inClaude) {
  const pick = document.createElement('label'), file = Object.assign(document.createElement('input'), { type: 'file', accept: 'audio/*,.mp3,.m4a' }), say = document.createElement('span');
  pick.id = 'thu'; say.textContent = 'Nghe thử: chọn file nhạc'; pick.append(say, file); $('#cover').append(pick);
  file.onchange = async () => {
    const f = file.files[0]; if (!f) return; say.textContent = 'Đang mở nhạc…';
    try { music.setup(); const t = await music.ctx.decodeAudioData(await f.arrayBuffer()); music.hush(); music.src?.stop(); music.src = null; music.track = t; say.textContent = 'Có nhạc rồi, gạt tua đi'; if (music.on) music.beat(); }
    catch { say.textContent = 'File này không mở được, chọn file khác nha'; }
  };
}

// ---------- Gạt tua mũ: t = 1 là bên phải, t = -1 là bên trái ----------
const cover = $('#cover'), grab = $('#grab');
let done = false, drag = false, x0 = 0;
try {
  S = window.makeCap(); setGuest = (a, b) => S.setGuest(a, b); setGuest(guest, nick); document.fonts?.load('900 condensed 100px Archivo', 'Tín').then(() => setGuest(guest, nick), () => {}); document.body.classList.add('solid');
  const relay = () => { if (!done || cover.hidden) S.layout(); };
  relay(); document.fonts?.ready.then(() => setTimeout(relay, 60)); document.fonts?.addEventListener?.('loadingdone', () => setTimeout(relay, 60)); addEventListener('resize', () => setTimeout(relay, 60));
  document.querySelectorAll('[data-look]').forEach(b => { b.onclick = () => { S.look(b.dataset.look); document.querySelectorAll('[data-look]').forEach(o => o.setAttribute('aria-pressed', o === b)); }; });
  const tags = [...document.querySelectorAll('.tag')], wires = [...document.querySelectorAll('#wires path')];
  S.tag = (at, k) => tags.forEach((el, i) => {
    const show = Math.max(0, Math.min(1, (k - .25 - i * .15) / .25)), left = i % 2 === 0, x = left ? el.offsetLeft + el.offsetWidth : el.offsetLeft, y = el.offsetTop + 14; el.style.opacity = wires[i].style.opacity = show;
    wires[i].setAttribute('d', innerWidth < 820 ? i === 3 ? `M${x + el.offsetWidth} ${el.offsetTop - 8}V${at[i][1].toFixed(1)}H${at[i][0].toFixed(1)}` : `M${left ? el.offsetLeft : x + el.offsetWidth} ${i > 1 ? el.offsetTop - 8 : el.offsetTop + el.offsetHeight + 6}H${at[i][0].toFixed(1)}L${at[i][0].toFixed(1)} ${at[i][1].toFixed(1)}` : `M${x + (left ? 12 : -12)} ${y}H${(x + (at[i][0] - x) * .5).toFixed(1)}L${at[i][0].toFixed(1)} ${at[i][1].toFixed(1)}`);
  });
  const E = new THREE.Vector3(), rows = [['X', 1, 0, 0], ['Y', 0, 1, 0], ['Z', 0, 0, 1]];
  S.axes = rot => { $('#axes').innerHTML = rows.map(([n, x, y, z]) => { E.set(x, y, z).applyEuler(rot); return [E.z, `<g opacity="${(.72 + E.z * .28).toFixed(2)}"><path d="M0 0 ${(E.x * 25).toFixed(1)} ${(-E.y * 25).toFixed(1)}" stroke="#fff" stroke-width="2"/><circle cx="${(E.x * 28).toFixed(1)}" cy="${(-E.y * 28).toFixed(1)}" r="9" fill="#fff"/><text x="${(E.x * 28).toFixed(1)}" y="${(-E.y * 28 + 4.5).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="800" fill="#04060f">${n}</text></g>`]; }).sort((a, b) => a[0] - b[0]).map(a => a[1]).join(''); };
} catch { document.body.classList.add('flat'); } // máy không có WebGL thì chỉ hiện chữ
const run = (key, to, ms, ease, end) => {
  const from = S[key], t0 = performance.now(); if (still) { S[key] = to; return end?.(); }
  const f = n => { if (drag) return; const k = Math.min(1, (n - t0) / ms); S[key] = from + (to - from) * ease(k); k < 1 ? requestAnimationFrame(f) : end?.(); }; requestAnimationFrame(f);
};
const out = k => 1 - (1 - k) ** 3, both = k => k * k * (3 - 2 * k);
function reveal() { document.body.classList.remove('shut', 'ten'); $('#card').inert = false; scrollTo(0, 0); scrub(); cover.classList.add('open'); $('#nhap').classList.add('xong'); setTimeout(() => { cover.hidden = $('#nhap').hidden = true; S.layout?.(); if (tube.state !== 'hong') { tube.dock(); new ResizeObserver(() => tube.dock()).observe(document.body); } }, still ? 50 : 700); }
// Gạt tua xong thì hỏi tên.
function ask() { $('#ten').value = both2(); $('#nhap').hidden = false; document.body.classList.add('ten'); cover.classList.add('open'); setTimeout(() => { cover.hidden = true; if (matchMedia('(hover:hover)').matches) $('#ten').focus(); }, still ? 50 : 600); }
$('#ten').oninput = () => { $('#nsay').textContent = ''; };
let named = false;
$('#ai').onsubmit = e => {
  e.preventDefault(); if (named) return; const [a, b] = split($('#ten').value); if (!a) { $('#nsay').textContent = 'Cho Tín xin cái tên để ghi vào lời mời nha.'; return $('#ten').focus(); }
  named = true; guest = a; nick = b; store.set('tenKhach', guest); store.set('nickKhach', nick); greet(); document.activeElement?.blur(); sparks(innerWidth / 2, innerHeight * .3); setTimeout(reveal, still ? 0 : 650);
};
function open() {
  if (done) return; S.skip?.(); done = true; drag = false; $('#open').disabled = true; if (!touched) { touched = true; music.start(); }
  run('t', -1, 620, both, () => { cover.classList.add('go'); run('burst', 1, 1150, k => k, ask); });
}
// Trình duyệt chặn tiếng cho tới khi khách chạm vào trang, nên nhạc lên ngay ở lần chạm đầu tiên, chưa cần kéo tua.
// Điện thoại chỉ cho phát tiếng khi nhấc ngón tay, nên lúc đó mở khoá thêm lần nữa.
const wake = e => { if (!touched && !e.target.closest?.('#music, #thu')) { touched = true; music.start(); } if (!music.on) return; if (music.timer) music.ctx?.resume(); if (tube.state === 'san' && !tube.playing && !music.timer) tube.play(); if (music.el?.paused) music.el.play().catch(() => {}); };
['pointerup', 'touchend', 'click', 'keydown'].forEach(n => addEventListener(n, wake, { passive: true, capture: true }));
grab.onpointerdown = e => { if (done || S.load < 1) return; drag = true; x0 = e.clientX; grab.setPointerCapture(e.pointerId); };
grab.onpointermove = e => { if (!drag) return; S.t = Math.max(-1, Math.min(1, 1 + (e.clientX - x0) / Math.min(innerWidth, 700) * 4)); if (S.t < -.35) open(); };
grab.onpointerup = grab.onpointercancel = () => { if (!drag) return; drag = false; S.t < .2 ? open() : run('t', 1, 400, out); };
$('#open').onclick = open;
// Màn hình chờ kiểu đang render, chạm vào là bỏ qua.
if (S.look && !still) {
  S.load = 0; cover.classList.add('loading'); let past = 0, prev = performance.now(); const finish = () => { S.load = 1; cover.classList.remove('loading'); };
  const step = n => { if (S.load >= 1) return; past += Math.max(0, Math.min(120, n - prev)); prev = n; const k = Math.min(1, past / 3200); if (k >= 1) return finish(); S.load = k; $('#pct').textContent = Math.floor(k * 100) + '%'; $('#load').style.setProperty('--k', k); requestAnimationFrame(step); }; requestAnimationFrame(step);
  $('#load').onclick = finish; S.skip = finish;
}

if (S.look) { let back; S.tap = (label, e) => { $('#mon').textContent = label; sparks(e.clientX, e.clientY); clearTimeout(back); back = setTimeout(() => { $('#mon').textContent = 'Kéo để xoay, chạm thử nha.'; }, 3500); }; }

// Máy tính hiện lời mời: chạm hoặc bấm Enter để đổi màn hình.
S.flip = e => sparks(e.clientX, e.clientY);

// Chạm vào đâu cũng bắn ra vài ngôi sao nhỏ.
function sparks(x, y) {
  if (still) return;
  for (let i = 0; i < 9; i++) { const s = document.createElement('i'), a = Math.random() * 6.28, r = 50 + Math.random() * 90; s.className = 'spark'; s.style.cssText = `left:${x}px;top:${y}px`; document.body.append(s);
    s.animate([{ transform: 'translate(-50%,-50%) scale(0)' }, { transform: `translate(calc(-50% + ${Math.cos(a) * r}px),calc(-50% + ${Math.sin(a) * r}px)) scale(${.6 + Math.random()}) rotate(120deg)`, offset: .6 }, { transform: `translate(calc(-50% + ${Math.cos(a) * r * 1.2}px),calc(-50% + ${Math.sin(a) * r * 1.2 + 30}px)) scale(0) rotate(200deg)` }], { duration: 750 + Math.random() * 350, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => s.remove(); }
}

// ---------- Sổ lưu bút ----------
const jsonp = params => new Promise((ok, no) => {
  const cb = `__wish_${Date.now()}_${Math.random().toString(36).slice(2)}`, el = document.createElement('script');
  const end = () => { clearTimeout(timer); delete window[cb]; el.remove(); };
  const timer = setTimeout(() => { end(); no(new Error('mạng chậm quá, bạn thử lại nha')); }, 12000);
  window[cb] = r => { end(); r.success ? ok(r) : no(new Error(r.error || 'có lỗi lạ')); };
  el.onerror = () => { end(); no(new Error('không kết nối được')); };
  el.src = `${C.wishesApi}?${new URLSearchParams({ ...params, callback: cb })}`; document.head.append(el);
});
const say = (text, ok) => { $('#say').textContent = text; $('#say').classList.toggle('ok', !!ok); };
// Giờ gửi theo giờ Việt Nam
const when = t => { const d = new Date(new Date(t).getTime() + 7 * 36e5); return t && !isNaN(d) ? `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} ${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}` : ''; };
const draw = ws => $('#wishes').replaceChildren(...ws.map(w => { const a = document.createElement('article'), h = document.createElement('h3'), p = document.createElement('p'); h.textContent = w.name; p.textContent = w.text; const at = when(w.time); if (at) h.append(Object.assign(document.createElement('time'), { textContent: at })); a.append(h, p); return a; }));
// Nơi lưu chung: Google Sheet khi đưa lên mạng, bộ nhớ riêng khi xem trên Claude.
const link = (async () => {
  if (!inClaude) {
    if (!C.wishesApi) return null;
    return { add: (kind, w) => jsonp({ action: kind, ...w }), list: async kind => (await jsonp({ action: kind + 's' })).messages || [] };
  }
  const db = await window.claude.use('db'); if (!db) return null;
  const by = { wish: 'time', rsvp: 'time', score: 'height' };
  return { live: true, add: (kind, w) => db.doc(`${kind === 'wish' ? 'wishes' : kind + 's'}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}`).set(w),
    list: async kind => (await db.collection(kind === 'wish' ? 'wishes' : kind + 's').orderBy(by[kind], 'desc').limit(kind === 'score' ? 40 : 300).get()).docs.map(d => d.data()),
    watch: (cb, bad) => db.collection('wishes').orderBy('time', 'desc').limit(300).onSnapshot(q => cb(q.docs.map(d => d.data())), bad) };
})();
const stamp = () => new Date().toISOString();
const sending = async (btns, note, job) => { btns.forEach(b => { b.disabled = true; }); note('Đang gửi...', true); try { const st = await link; if (!st) throw new Error('chưa nối được nơi lưu, bạn thử lại sau nha'); await job(st); } catch (x) { note(`Chưa gửi được: ${x.message || x}`); } btns.forEach(b => { b.disabled = false; }); };
let wishes = [];
$('#form').onsubmit = e => {
  e.preventDefault(); const name = $('#who').value.trim(), text = $('#msg').value.trim();
  if (!name || !text) return say('Bạn điền giúp Tín cả tên và lời chúc nha.');
  sending([$('#send')], say, async st => { const w = { name, text, time: stamp() }; await st.add('wish', w); if (!st.live) { wishes = [w, ...wishes]; draw(wishes); } $('#msg').value = ''; say('Tín nhận được rồi, cảm ơn bạn nha!', true); sparks(innerWidth / 2, innerHeight / 2); });
};
// Xác nhận tham dự
let many = 1; const jsay = (t, ok) => { $('#jsay').textContent = t; $('#jsay').classList.toggle('ok', !!ok); }, people = n => { many = Math.max(1, Math.min(10, n)); $('#many').textContent = many; };
$('#less').onclick = () => people(many - 1); $('#moreppl').onclick = () => people(many + 1);
const answer = coming => {
  const name = $('#jname').value.trim(); if (!name) return jsay('Bạn cho Tín xin tên nha.');
  sending([$('#yes'), $('#no')], jsay, async st => { await st.add('rsvp', { name, coming: coming ? 'Có' : 'Không', people: coming ? many : 0, time: stamp() }); jsay(coming ? `Aydooo! Hẹn gặp ${many > 1 ? `${many} người` : name} ngày 24.01, nhớ mang theo hoa, trà sữa cũng được.` : 'Ơ kìa… thôi, chuyển khoản tình cảm cũng được.', true); if (coming) sparks(innerWidth / 2, innerHeight / 2); });
};
$('#join').onsubmit = e => { e.preventDefault(); answer(true); }; $('#no').onclick = () => answer(false);

// ---------- Trò chơi tung mũ ----------
const G = S.game || { h: 0 }, metre = n => n.toFixed(1).replace('.', ',') + ' m'; let vel = 0, combo = 0, peak = 0, record = 0, last = 0;
try { record = +localStorage.kyLucTungMu || 0; } catch { /* trình duyệt chặn */ }
const showBest = () => { $('#best').textContent = record ? `Kỷ lục của bạn: ${metre(record)}` : ''; }; showBest();
const tipSay = t => { $('#tip').textContent = t; };
function fly(ms) {
  if (!G.on) return; const dt = Math.min(.04, (ms - last) / 1000 || .016); last = ms; vel -= 16 * dt; G.h += vel * dt; G.falling = vel < 0; peak = Math.max(peak, G.h); $('#high').textContent = metre(Math.max(0, G.h));
  if (G.h <= 0 && vel < 0) return over(); requestAnimationFrame(fly);
}
function start() { G.on = true; G.h = 0; G.falling = false; vel = 13; combo = 0; peak = 0; last = performance.now(); $('#game').classList.add('playing'); $('#rank').hidden = true; tipSay('Chờ mũ rơi xuống, canh vòng tròn rồi chạm!'); requestAnimationFrame(fly); }
function over() {
  G.on = false; G.h = 0; G.falling = false; $('#game').classList.remove('playing'); $('#high').textContent = metre(peak); const best = peak > record; if (best) { record = peak; try { localStorage.kyLucTungMu = peak; } catch { /* trình duyệt chặn */ } }
  tipSay(best ? 'Kỷ lục mới của bạn!' : `Chạm trúng ${combo} lần. Thử lại nha!`); showBest(); $('#play').textContent = 'Tung lại'; link.then(st => { $('#rank').hidden = !st; }, () => {}); if (best) sparks(innerWidth / 2, innerHeight / 2);
}
$('#play').onclick = e => { e.stopPropagation(); start(); };
$('#game').onpointerdown = e => {
  if (!G.on || e.target.closest('button,input')) return; e.preventDefault();
  if (vel >= 0) return; if (G.h > 2.6) return tipSay('Sớm quá, chờ mũ xuống gần vòng tròn!');
  const q = 1 - Math.min(1, Math.abs(G.h - 1.2) / 1.4); combo++; vel = 12 + combo * 1.6 + q * 5; tipSay(q > .75 ? 'Chuẩn luôn!' : q > .4 ? 'Đẹp!' : 'Suýt rơi!'); sparks(e.clientX, e.clientY);
};
const board = async () => { const st = await link; if (!st) return; const seen = new Set(), rows = (await st.list('score')).map(r => ({ name: String(r.name), height: +r.height || 0 })).sort((a, b) => b.height - a.height).filter(r => !seen.has(r.name) && seen.add(r.name)).slice(0, 5);
  $('#top').replaceChildren(...rows.map(r => { const li = document.createElement('li'), b = document.createElement('b'); li.textContent = r.name; b.textContent = metre(r.height); li.append(b); return li; })); };
$('#rank').onsubmit = e => { e.preventDefault(); const name = $('#rname').value.trim(); if (!name) return tipSay('Bạn điền tên để ghi vào bảng điểm nha.'); sending([e.target.querySelector('button')], tipSay, async st => { await st.add('score', { name, height: Math.round(peak * 10) / 10, time: stamp() }); $('#rank').hidden = true; tipSay('Đã ghi vào bảng điểm!'); await board(); }); };

// ---------- Lưu thẻ thành ảnh ----------
let photo = null;
$('#keep').onclick = async e => {
  const btn = e.currentTarget; btn.disabled = true; await document.fonts?.ready;
  const W = 1080, H = 1920, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H;
  const tone = (g, stops) => { stops.forEach(([p, col]) => g.addColorStop(p, col)); return g; };
  // Chữ tự thu nhỏ cho vừa bề ngang; trả về cỡ chữ đã dùng.
  const type = (t, px, py, size, style, color, align = 'left', max = 0) => { const font = () => { x.font = `${style} ${size}px Archivo, Arial, sans-serif`; }; font(); while (max && x.measureText(t).width > max && size > 28) { size -= 2; font(); } x.textAlign = align; x.fillStyle = color; x.fillText(t, px, py); return size; };
  x.fillStyle = tone(x.createRadialGradient(W / 2, 860, 60, W / 2, 860, 1250), [[0, '#79a6ff'], [.34, '#3a6fff'], [.7, '#1a49ff'], [1, '#0f34e0']]); x.fillRect(0, 0, W, H);
  if (S.story) x.drawImage(S.story(W, H), 0, 0);
  // Tên khách là phần lớn nhất, chừa mép trên cho thanh của story
  const who = guest || plain; let words2 = who.split(' '), lines = [who];
  x.font = '900 extra-condensed 230px Archivo, Arial, sans-serif';
  if (x.measureText(who).width > 1150 && words2.length > 1) { let best = 1e9; for (let i = 1; i < words2.length; i++) { const a = words2.slice(0, i).join(' '), b = words2.slice(i).join(' '), m = Math.max(x.measureText(a).width, x.measureText(b).width); if (m < best) { best = m; lines = [a, b]; } } }
  type('Thân gửi', W / 2, lines.length > 1 ? 176 : 222, 44, '700', '#fff', 'center'); let y = lines.length > 1 ? 176 : 222; const big = lines.length > 1 ? 168 : 230;
  lines.forEach((l, i) => { y += i ? big * .98 : big * .98 + 6; type(l, W / 2, y, big, '900 extra-condensed', '#fff', 'center', 920); });
  if (nick) { y += 94; type(nick, W / 2, y, 68, '800 condensed', '#fff', 'center', 860); }
  // Vé mời: hai nửa, khuyết tròn ở đường xé
  const L = 80, R = 1000, Y = 1186, HT = 400, cut = 742, ticket = () => { x.beginPath(); x.moveTo(L + 34, Y); x.lineTo(cut - 26, Y); x.arc(cut, Y, 26, Math.PI, 0, true); x.lineTo(R - 34, Y); x.arcTo(R, Y, R, Y + 34, 34); x.lineTo(R, Y + HT - 34); x.arcTo(R, Y + HT, R - 34, Y + HT, 34); x.lineTo(cut + 26, Y + HT); x.arc(cut, Y + HT, 26, 0, Math.PI, true); x.lineTo(L + 34, Y + HT); x.arcTo(L, Y + HT, L, Y + HT - 34, 34); x.lineTo(L, Y + 34); x.arcTo(L, Y, L + 34, Y, 34); x.closePath(); };
  x.save(); x.shadowColor = '#04156699'; x.shadowBlur = 80; x.shadowOffsetY = 36; ticket(); x.fillStyle = '#fff'; x.fill(); x.restore();
  x.save(); ticket(); x.clip(); x.fillStyle = tone(x.createLinearGradient(L, Y, cut, Y + HT), [[0, '#ffffff'], [1, '#dfe9ff']]); x.fillRect(L, Y, cut - L, HT);
  x.fillStyle = tone(x.createLinearGradient(cut, Y, R, Y + HT), [[0, '#8ff3ff'], [.28, '#ffffff'], [.46, '#ffb3f0'], [.66, '#9db4ff'], [1, '#5b8bff']]); x.fillRect(cut, Y, R - cut, HT); x.restore();
  x.strokeStyle = '#1440ff'; x.lineWidth = 4; x.setLineDash([4, 16]); x.lineCap = 'round'; x.beginPath(); x.moveTo(cut, Y + 48); x.lineTo(cut, Y + HT - 44); x.stroke(); x.setLineDash([]);
  type('Lễ tốt nghiệp của', 126, Y + 74, 34, '700', '#04060f'); type('Huỳnh Trung Tín', 122, Y + 178, 112, '900 extra-condensed', '#1440ff', 'left', 570);
  x.fillStyle = '#1440ff'; x.fillRect(126, Y + 212, 560, 4); type('Chủ nhật, ' + C.time, 126, Y + 274, 40, '800 condensed', '#04060f', 'left', 560); type('ThuDuc Campus (Hutech E)', 126, Y + 332, 40, '800 condensed', '#04060f', 'left', 560);
  const mid = (cut + R) / 2; type('24', mid, Y + 196, 210, '900 extra-condensed', '#04060f', 'center'); type('01.2027', mid, Y + 262, 62, '900 extra-condensed', '#04060f', 'center'); 
  { const m = 42; x.save(); x.translate(mid, Y + 326); x.fillStyle = '#04060f'; x.beginPath(); x.moveTo(0, -m); for (const [a, b] of [[m, 0], [0, m], [-m, 0], [0, -m]]) x.quadraticCurveTo(0, 0, a, b); x.fill(); x.restore(); }
  photo = await new Promise(r => c.toBlob(r, 'image/jpeg', .92)); $('#png').src = c.toDataURL('image/jpeg', .92);
  const file = new File([photo], 'the-khach-moi.jpg', { type: 'image/jpeg' }); $('#share').hidden = inClaude || !navigator.canShare?.({ files: [file] }); $('#share').onclick = () => navigator.share({ files: [file] }).catch(() => {});
  $('#shot').showModal(); btn.disabled = false;
};
$('#shut').onclick = () => $('#shot').close(); $('#shot').onclick = e => { if (e.target === $('#shot')) $('#shot').close(); };

(async () => {
  if (!C.wishesApi && !inClaude) { $('#book').hidden = $('#rsvp').hidden = true; return; }
  if (phase === 'sau') $('#rsvp').hidden = true;
  try {
    const st = await link; if (!st) return say('Sổ lưu bút chưa kết nối.');
    if (st.live) st.watch(draw, () => say('Không tải được lời chúc.')); else { wishes = await st.list('wish'); draw(wishes); }
    board().catch(() => {});
  } catch (x) { say(`Không tải được lời chúc: ${x.message || x}`); }
})();

// Bản xem trên Claude: giữ chữ đang gõ khi trang được cập nhật.
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ open: done && $('#nhap').hidden, guest, nick, who: $('#who').value, msg: $('#msg').value }));
hot?.ready?.(d => { if (!d) return; if (d.guest) { guest = d.guest; nick = d.nick || ''; greet(); } $('#who').value = d.who || ''; $('#msg').value = d.msg || ''; if (d.open && !done) { S.skip?.(); done = named = true; reveal(); } });
}
