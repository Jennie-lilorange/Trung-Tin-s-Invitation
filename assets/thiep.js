{
const C = window.THIEP, inClaude = !!window.claude, $ = s => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const pad = n => String(n).padStart(2, '0');

// ---------- Nội dung ----------
document.querySelectorAll('[data-c]').forEach(e => { e.textContent = C[e.dataset.c]; });
const guest = new URLSearchParams(location.search).get('name'); if (guest?.trim()) $('#guest').textContent = guest.trim().slice(0, 80);
$('#passname').textContent = $('#guest').textContent; if ($('#guest').textContent.length > 14) $('#passname').classList.add('long');
if ($('#guest').textContent.length > 14) $('#guest').classList.add('long');
// Lời mời: từng chữ sáng dần theo tay cuộn.
C.letter.forEach(t => { const p = document.createElement('p'); t.split(' ').forEach(w => { const s = document.createElement('span'); s.textContent = w; p.append(s, ' '); }); $('#letter').append(p); });
// Tháng 1/2027 bắt đầu vào thứ Sáu.
$('#cal').innerHTML = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(d => `<small>${d}</small>`).join('') + '<span></span>'.repeat(4) + Array.from({ length: 31 }, (_, i) => i === 23 ? '<b>24</b>' : `<span>${i + 1}</span>`).join('');
const utc = t => new Date(t).toISOString().replace(/[-:]|\.\d+/g, '');
$('#gcal').href = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: 'Lễ tốt nghiệp Huỳnh Trung Tín', dates: `${utc(C.start)}/${utc(C.end)}`, location: C.place });
$('#map').innerHTML = inClaude
  ? '<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="pin" x1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".45" stop-color="#6f9bff"/><stop offset="1" stop-color="#0a1a7a"/></linearGradient></defs><g fill="none" stroke="#1440ff" stroke-width="2"><ellipse cx="200" cy="318" rx="40" ry="13"/><ellipse cx="200" cy="318" rx="95" ry="32"/><ellipse cx="200" cy="318" rx="165" ry="56"/><ellipse cx="200" cy="318" rx="250" ry="86"/></g><path d="M200 318C140 232 108 190 108 142a92 92 0 0 1 184 0c0 48-32 90-92 176Zm0-138a40 40 0 1 0 0-80 40 40 0 0 0 0 80Z" fill="url(#pin)"/></svg>'
  : `<iframe src="${C.map}" loading="lazy" allowfullscreen title="Bản đồ Hutech Khu E" referrerpolicy="no-referrer-when-downgrade"></iframe>`;
if (C.photos.length) {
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

// ---------- Nhạc: beat tự viết, 808 và hi-hat ----------
const music = {
  on: false,
  start() {
    if (this.on) return; this.on = true; this.draw();
    if (C.music) { this.el ||= Object.assign(new Audio(C.music), { loop: true }); this.el.play().catch(() => this.stop()); return; }
    if (!this.ctx) {
      const c = this.ctx = new (window.AudioContext || window.webkitAudioContext)(); this.out = c.createGain(); this.out.gain.value = .5; this.out.connect(c.destination);
      this.noise = c.createBuffer(1, c.sampleRate * .2, c.sampleRate); const n = this.noise.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
    }
    this.ctx.resume(); this.t = this.ctx.currentTime + .1; this.i = 0; this.timer = setInterval(() => this.fill(), 120);
  },
  stop() { this.on = false; clearInterval(this.timer); this.el?.pause(); this.ctx?.suspend(); this.draw(); },
  draw() { const b = $('#music'); b.classList.toggle('on', this.on); b.setAttribute('aria-label', this.on ? 'Tắt nhạc' : 'Bật nhạc'); },
  env(node, vol, len) { const g = this.ctx.createGain(); g.gain.setValueAtTime(vol, this.t); g.gain.exponentialRampToValueAtTime(.0001, this.t + len); node.connect(g).connect(this.out); node.start(this.t); node.stop(this.t + len); },
  tone(m, type, vol, len) { const o = this.ctx.createOscillator(); o.type = type; o.frequency.value = 440 * 2 ** ((m - 69) / 12); this.env(o, vol, len); return o; },
  hit(vol, len) { const s = this.ctx.createBufferSource(); s.buffer = this.noise; this.env(s, vol, len); },
  fill() {
    const root = [41, 41, 44, 39], bell = [68, 0, 0, 72, 0, 0, 75, 0, 0, 73, 0, 0, 72, 0, 68, 0], step = 60 / 140 / 4;
    while (this.t < this.ctx.currentTime + .4) {
      const s = this.i % 32, bar = this.i >> 5, r = root[bar % 4];
      if (s === 0 || s === 11 || s === 22) { const b = this.tone(r - 5, 'sine', .9, s ? .7 : 1.1); b.frequency.setValueAtTime(180, this.t); b.frequency.exponentialRampToValueAtTime(440 * 2 ** ((r - 12 - 69) / 12), this.t + .07); this.tone(r, 'triangle', .16, .5); }
      if (s === 16) { this.hit(.4, .19); this.tone(62, 'triangle', .2, .09); }
      if (s % 2 === 0 || (bar % 2 && s > 26)) this.hit(s % 4 ? .045 : .08, .035);
      if (bar % 8 > 1 && bell[s % 16]) { this.tone(bell[s % 16] + (bar % 4 === 3 ? -1 : 0), 'sine', .1, .8); this.tone(bell[s % 16] + 12, 'sine', .03, .5); }
      if (s === 0) [0, 3, 7].forEach(n => this.tone(r + 12 + n, 'triangle', .035, 3));
      this.t += step; this.i++;
    }
  }
};
$('#music').onclick = () => music.on ? music.stop() : music.start();

// ---------- Gạt tua mũ: t = 1 là bên phải, t = -1 là bên trái ----------
const cover = $('#cover'), grab = $('#grab');
let done = false, drag = false, x0 = 0;
try {
  S = window.makeCap(); document.body.classList.add('solid');
  const relay = () => { if (!done || cover.hidden) S.layout(); };
  relay(); document.fonts?.ready.then(() => setTimeout(relay, 60)); document.fonts?.addEventListener?.('loadingdone', () => setTimeout(relay, 60)); addEventListener('resize', () => setTimeout(relay, 60));
  document.querySelectorAll('[data-look]').forEach(b => { b.onclick = () => { S.look(b.dataset.look); document.querySelectorAll('[data-look]').forEach(o => o.setAttribute('aria-pressed', o === b)); }; });
  const tags = [...document.querySelectorAll('.tag')], wires = [...document.querySelectorAll('#wires path')];
  S.tag = (at, k) => tags.forEach((el, i) => {
    const show = Math.max(0, Math.min(1, (k - .35 - i * .12) / .3)), left = i !== 1, x = left ? el.offsetLeft + el.offsetWidth : el.offsetLeft, y = el.offsetTop + 14; el.style.opacity = wires[i].style.opacity = show;
    wires[i].setAttribute('d', innerWidth < 820 ? `M${left ? el.offsetLeft : x + el.offsetWidth} ${i === 2 ? el.offsetTop - 8 : el.offsetTop + el.offsetHeight + 6}H${at[i][0].toFixed(1)}L${at[i][0].toFixed(1)} ${at[i][1].toFixed(1)}` : `M${x + (left ? 12 : -12)} ${y}H${(x + (at[i][0] - x) * .5).toFixed(1)}L${at[i][0].toFixed(1)} ${at[i][1].toFixed(1)}`);
  });
  const E = new THREE.Vector3(), rows = [['X', 1, 0, 0], ['Y', 0, 1, 0], ['Z', 0, 0, 1]];
  S.axes = rot => { $('#axes').innerHTML = rows.map(([n, x, y, z]) => { E.set(x, y, z).applyEuler(rot); return [E.z, `<g opacity="${(.72 + E.z * .28).toFixed(2)}"><path d="M0 0 ${(E.x * 25).toFixed(1)} ${(-E.y * 25).toFixed(1)}" stroke="#fff" stroke-width="2"/><circle cx="${(E.x * 28).toFixed(1)}" cy="${(-E.y * 28).toFixed(1)}" r="9" fill="#fff"/><text x="${(E.x * 28).toFixed(1)}" y="${(-E.y * 28 + 4.5).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="800" fill="#04060f">${n}</text></g>`]; }).sort((a, b) => a[0] - b[0]).map(a => a[1]).join(''); };
} catch { document.body.classList.add('flat'); } // máy không có WebGL thì chỉ hiện chữ
const run = (key, to, ms, ease, end) => {
  const from = S[key], t0 = performance.now(); if (still) { S[key] = to; return end?.(); }
  const f = n => { if (drag) return; const k = Math.min(1, (n - t0) / ms); S[key] = from + (to - from) * ease(k); k < 1 ? requestAnimationFrame(f) : end?.(); }; requestAnimationFrame(f);
};
const out = k => 1 - (1 - k) ** 3, both = k => k * k * (3 - 2 * k);
function reveal() { document.body.classList.remove('shut'); $('#card').inert = false; scrollTo(0, 0); scrub(); cover.classList.add('open'); setTimeout(() => { cover.hidden = true; S.layout?.(); }, still ? 50 : 700); }
function open() {
  if (done) return; done = true; drag = false; $('#open').disabled = true; music.start();
  run('t', -1, 620, both, () => { cover.classList.add('go'); run('burst', 1, 1150, k => k, reveal); });
}
grab.onpointerdown = e => { if (done) return; drag = true; x0 = e.clientX; grab.setPointerCapture(e.pointerId); };
grab.onpointermove = e => { if (drag) S.t = Math.max(-1, Math.min(1, 1 + (e.clientX - x0) / Math.min(innerWidth, 700) * 4)); };
grab.onpointerup = () => { if (!drag) return; drag = false; S.t < .2 ? open() : run('t', 1, 400, out); };
grab.onpointercancel = () => { if (!drag) return; drag = false; S.t < .2 ? open() : run('t', 1, 400, out); };
$('#open').onclick = open;

// ---------- Thẻ khách mời ----------
const pass = $('#pass'), card = pass.querySelector('.card'); let turn = 0, tx = 0, ty = 0, cx = 0, cy = 0;
const aim = e => { const b = pass.getBoundingClientRect(); tx = Math.max(-1, Math.min(1, (e.clientX - b.left) / b.width * 2 - 1)); ty = Math.max(-1, Math.min(1, (e.clientY - b.top) / b.height * 2 - 1)); };
pass.onpointermove = aim; pass.onpointerleave = () => { tx = ty = 0; };
pass.onclick = e => { turn += 180; if (still) card.style.transform = `rotateY(${turn}deg)`; else sparks(e.clientX || innerWidth / 2, e.clientY || innerHeight / 2); };
let seen = false, spin = 0; const eye = new IntersectionObserver(es => { const was = seen; seen = es[0].isIntersecting; if (seen && !was && !still) requestAnimationFrame(tilt); }); eye.observe(pass);
function tilt(ms) {
  if (!seen) return; const idle = tx || ty ? 0 : 1; cx += (tx + idle * Math.sin(ms / 1300) * .55 - cx) * .08; cy += (ty + idle * Math.cos(ms / 1700) * .4 - cy) * .08; spin += (turn - spin) * .09;
  card.style.transform = `rotateX(${(-cy * 13).toFixed(2)}deg) rotateY(${(cx * 19 + spin).toFixed(2)}deg)`; card.style.setProperty('--x', (50 + cx * 50).toFixed(1) + '%'); requestAnimationFrame(tilt);
}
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
const draw = ws => $('#wishes').replaceChildren(...ws.map(w => { const a = document.createElement('article'), h = document.createElement('h3'), p = document.createElement('p'); h.textContent = w.name; p.textContent = w.text; a.append(h, p); return a; }));
let save = null;
$('#form').onsubmit = async e => {
  e.preventDefault(); const name = $('#who').value.trim(), text = $('#msg').value.trim();
  if (!name || !text) return say('Bạn điền giúp Tín cả tên và lời chúc nha.');
  if (!save) return say('Sổ lưu bút chưa kết nối xong, bạn thử lại sau ít giây nha.');
  $('#send').disabled = true; say('Đang gửi...', true);
  try { await save({ name, text, time: new Date().toISOString() }); e.target.reset(); say('Tín nhận được rồi, cảm ơn bạn nha!', true); sparks(innerWidth / 2, innerHeight / 2); }
  catch (x) { say(`Chưa gửi được: ${x.message || x}`); }
  $('#send').disabled = false;
};
(async () => {
  if (!C.wishesApi && !inClaude) { $('#book').hidden = true; return; }
  try {
    if (!inClaude) {
      let ws = (await jsonp({ action: 'get' })).messages || []; draw(ws);
      save = async w => { await jsonp({ action: 'post', ...w }); ws = [w, ...ws]; draw(ws); };
      return;
    }
    const db = await window.claude.use('db'); if (!db) return say('Sổ lưu bút chưa kết nối.');
    save = w => db.doc(`wishes/${Date.now()}-${Math.random().toString(36).slice(2, 8)}`).set(w);
    db.collection('wishes').orderBy('time', 'desc').limit(300).onSnapshot(q => draw(q.docs.map(d => d.data())), () => say('Không tải được lời chúc.'));
  } catch (x) { say(`Không tải được lời chúc: ${x.message || x}`); }
})();

// Bản xem trên Claude: giữ chữ đang gõ khi trang được cập nhật.
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ open: done, who: $('#who').value, msg: $('#msg').value }));
hot?.ready?.(d => { if (!d) return; $('#who').value = d.who || ''; $('#msg').value = d.msg || ''; if (d.open && !done) { done = true; reveal(); } });
}
