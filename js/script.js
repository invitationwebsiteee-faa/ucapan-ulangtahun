/* =========================================================
   1. ISI UCAPAN — ubah di sini
   ========================================================= */
const CONFIG = {
  nama:  'Sari',                    // nama di judul awal
  namaLengkap: 'Wahyu Tunjung Sari',  // nama di penutup (akhir)
  pesan: `Selamat ulang tahun bocilku.
Semoga panjang umur, semoga cepat tergapai cita-cita yang diinginkan.

Mas Sindu minta maaf nek Sari. Mas Sindu okeh salahe nek Sari, Mas Sindu gak iso nguwei opo-opo, urong iso nuruti opo seng dipingini Sari.

Pesenku tetepo dadi cah seng mbeneh, dadio seng pinter mundak pinter.

(Mugo-mugo dadi bocah seng iso njunjung duwur drajate keluargo)

Semangat bocilkuuu 💪`,
  dari:  '— Mas Sindu',

  // Foto di bingkai depan (sebelum masuk gerbang)
  sampul: 'assets/foto/foto.jpg',

  // Foto-foto di dalam taman (urutan sesuai yang dikirim) — teks bisa diganti
  foto: [
    { src: 'assets/foto/foto1.jpg', teks: 'senyum manis 🌸' },
    { src: 'assets/foto/foto2.jpg', teks: 'si penari 💃' },
    { src: 'assets/foto/foto3.jpg', teks: 'momen bareng 🙏' },
    { src: 'assets/foto/foto4.jpg', teks: 'cantiknya ✨' },
    { src: 'assets/foto/foto5.jpg', teks: 'siap berangkat 🛵' },
    { src: 'assets/foto/foto6.jpg', teks: 'wleee 😛' },
    { src: 'assets/foto/foto7.jpg', teks: 'bangga dengan bocil 🏆' },
    { src: 'assets/foto/foto8.jpg', teks: 'after sembahyang 🙏' },
    { src: 'assets/foto/foto9.jpg', teks: 'senyum terus ya ✌️' },
  ],

  // Video (muncul setelah semua foto). Kosongkan '' kalau tidak pakai video
  video: 'assets/video/video.mp4',
  videoCover: 'assets/video/poster.jpg',   // gambar cover video di taman
  videoTeks: 'untuk Sari ♡',
};

/* =========================================================
   2. PENGATURAN KAMERA — sama dengan efek parallax sebelumnya
   ========================================================= */
const CAM = { duration: 5200, startY: 1600, startZ: 560 };

/* ---------- elemen dekorasi ----------
   Pemandangan (langit, pohon, pagar, gerbang, semak) sudah berupa gambar
   di assets/scene/ supaya ringan di HP. */
const IMG = { bunga: 'assets/img/bunga.png', pita: 'assets/img/pita.png', kupu: 'assets/img/kupu.png' };
const $ = id => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a);

// burung terbang melintas di langit (animasi ringan)
const birdSvg = '<svg viewBox="0 0 28 10"><path d="M0 8 Q7 0 14 8 Q21 0 28 8" fill="none" stroke="#5a2a1c" stroke-width="2.4" stroke-linecap="round"/></svg>';
[[-60,-520,1.6,22],[-10,-470,1.3,22],[40,-545,1.4,22],[-140,-300,1.7,30],[-90,-255,1.3,30],[-40,-320,1.2,30],[-180,-90,1.5,26],[-130,-60,1.2,26]].forEach(([x, y, s, d], i) => {
  const bird = document.createElement('div');
  bird.className = 'bird';
  bird.style.cssText = `left:${x}px;top:${y}px;width:${28 * s}px;animation-duration:${d}s;animation-delay:-${(i * 5.1).toFixed(1)}s`;
  bird.innerHTML = birdSvg;
  bird.firstChild.style.animationDuration = (.5 + i * .07).toFixed(2) + 's';
  $('birds').appendChild(bird);
});

// lampu kecil di sekeliling bingkai foto
const fairies = $('fairies');
for (let i = 0; i <= 14; i++) {
  const ang = Math.PI * (1 - i / 14);
  const d = document.createElement('div');
  d.className = 'fairy';
  d.style.left = (225 + Math.cos(ang) * 112 - 7) + 'px';
  d.style.top  = (397 - Math.sin(ang) * 112 - 7) + 'px';
  d.style.animationDelay = (i * .23) + 's';
  fairies.appendChild(d);
}

// kupu-kupu
document.querySelectorAll('.butterfly').forEach((b, i) => {
  b.innerHTML = `<img src="${IMG.kupu}" alt="" style="animation-duration:${(.26 + i * .03).toFixed(2)}s">`;
});

// debu cahaya
const dusts = $('dusts');
for (let i = 0; i < 14; i++) {
  const d = document.createElement('div');
  d.className = 'dust';
  d.style.left = rnd(10, 440) + 'px'; d.style.top = rnd(250, 780) + 'px';
  d.style.setProperty('--dx', rnd(-40, 40) + 'px');
  d.style.animationDuration = rnd(6, 12) + 's'; d.style.animationDelay = -rnd(0, 12) + 's';
  const s = rnd(2, 5); d.style.width = d.style.height = s + 'px';
  dusts.appendChild(d);
}

// isi teks
$('nameEl').textContent = CONFIG.nama;
$('msgEl').textContent  = CONFIG.pesan;
$('signEl').textContent = CONFIG.dari;

// cek foto ada atau belum
const img = new Image();
img.onload = () => { $('photo').style.backgroundImage = `url('${CONFIG.sampul}'), linear-gradient(160deg, #ffd9a0, #f0a15c)`; $('photo').classList.add('has-img'); };
img.src = CONFIG.sampul;

/* ---------- TAMAN GALERI ---------- */
const FLOOR_Y = 640, GAP = 700, FIRST_Z = -1000;
const garden = $('garden');
const stops = [];
const fadeables = [];        // elemen yang memudar saat sudah dilewati kamera          // tiap pemberhentian kamera: { z, x, el, type }
const place = (el, x, z, ry = 0) => { el.style.transform = `translate3d(${x}px, 0, ${z}px) rotateY(${ry}deg)`; };

function addItem(html, w, h, x, z, ry, type) {
  const el = document.createElement('div');
  el.className = 'g-item'; el.innerHTML = html;
  el.style.left = (225 - w / 2) + 'px'; el.style.top = (FLOOR_Y - h) + 'px';
  place(el, x, z, ry); garden.appendChild(el);
  stops.push({ z, x, el, type });
  fadeables.push({ el, z });
  return el;
}

let z = FIRST_Z;
CONFIG.foto.forEach((f, i) => {
  const side = i % 2 ? 1 : -1;
  const el = addItem(`<div class="polaroid"><img class="pita" src="${IMG.pita}" alt=""><div class="pic"><span>${f.src.split('/').pop()}</span></div><div class="cap"></div></div><div class="stake"></div>`,
    220, 430, side * 105, z, side * -18, 'photo');
  el.querySelector('.cap').textContent = f.teks || '';
  const pic = el.querySelector('.pic'), im = new Image();
  im.onload = () => { pic.style.backgroundImage = `url('${f.src}')`; pic.querySelector('span').remove(); };
  im.src = f.src;
  z -= GAP;
});

let videoEl = null;   // video diputar di layar penuh (di luar ruang 3D) supaya pasti jalan di HP
if (CONFIG.video) {
  const el = addItem(`<div class="vid-frame"><img class="pita" src="${IMG.pita}" alt=""><button class="vid-poster" type="button" aria-label="Putar video"><span class="play">▶</span></button><div class="vid-label"></div></div><div class="stake"></div>`,
    262, 490, 0, z, 0, 'video');
  el.querySelector('.vid-label').textContent = CONFIG.videoTeks || '';
  const poster = el.querySelector('.vid-poster');
  if (CONFIG.videoCover) poster.style.backgroundImage = `url('${CONFIG.videoCover}')`;
  poster.onclick = () => openVideo();
  videoEl = $('vidPlayer');
  videoEl.src = CONFIG.video;
  z -= GAP;
}

// penutup
addItem(`<div class="finale"><div class="hb">Happy Birthday</div><div class="name"></div><img class="ring" src="assets/scene/ring.webp" alt=""></div>`,
  420, 420, 0, z, 0, 'end').querySelector('.name').textContent = CONFIG.namaLengkap || CONFIG.nama;
const LAST_Z = z;

// lantai 3D (rumput + jalan setapak)
const floor = $('floor');
const floorLen = -LAST_Z + 2200;
floor.style.height = floorLen + 'px';
floor.style.transform = `translate3d(0, 0, -250px) rotateX(-90deg)`;

// semak bunga di kiri-kanan jalan
const BUSH_TOP = [43.5, 35.5, 30.0];   // posisi gambar semak
for (let bz = -500; bz > LAST_Z - 400; bz -= 340) {
  [-1, 1].forEach(side => {
    const el = document.createElement('div');
    const v = Math.floor(Math.random() * 3);
    el.className = 'bush'; el.innerHTML = `<img src="assets/scene/bush${v + 1}.webp" alt="" style="position:absolute;left:0;top:${BUSH_TOP[v]}px;width:240px">`;
    el.style.position = 'absolute'; el.style.left = (225 - 120) + 'px'; el.style.top = (FLOOR_Y - 115) + 'px';
    const bzz = bz + rnd(-60, 60);
    el.style.transform = `translate3d(${side * rnd(270, 330)}px, 0, ${bzz}px)`;
    fadeables.push({ el, z: bzz });
    garden.appendChild(el);
  });
}

/* ---------- KAMERA ---------- */
function bezier(p1x, p1y, p2x, p2y) {
  const cx = 3*p1x, bx = 3*(p2x-p1x)-cx, ax = 1-cx-bx, cy = 3*p1y, by = 3*(p2y-p1y)-cy, ay = 1-cy-by;
  const sx = t => ((ax*t+bx)*t+cx)*t, sy = t => ((ay*t+by)*t+cy)*t;
  return x => { let t = x; for (let i = 0; i < 8; i++) { const d = (3*ax*t+2*bx)*t+cx; if (Math.abs(d) < 1e-6) break; t -= (sx(t)-x)/d; } return sy(Math.min(1, Math.max(0, t))); };
}
const ease = bezier(0.7, 0, 0.25, 1);       // transisi pembuka (sama dengan efek sebelumnya)
const walkEase = bezier(0.45, 0, 0.25, 1);  // jalan di dalam taman
const scene = $('scene'), back = $('back'), frame = $('frame'), gate = $('gate');
let sway = 0, p = 0;
const cam = { d: 0, x: 0 };                 // d = seberapa jauh masuk, x = geser kiri/kanan
let walk = null;                            // animasi jalan yang sedang berlangsung

function setCam() {
  const ey = ease(Math.min(1, p / 0.8)), ez = ease(Math.max(0, (p - 0.25) / 0.75));
  const y = CAM.startY * (1 - ey), zc = CAM.startZ * (1 - ez);
  const sx = Math.sin(sway) * 5 * ey, sy = Math.cos(sway * .7) * 3 * ey;
  scene.style.transform = `translate3d(${sx - cam.x}px, ${y + sy}px, ${zc + cam.d}px)`;
  back.style.transform  = `translate3d(${sx - cam.x * .15}px, ${y + sy}px, ${zc + cam.d * .05}px)`;
  const gop = Math.round(Math.max(0, Math.min(1, 1 - (cam.d - 250) / 500)) * 100) / 100;   // gerbang memudar saat dilewati
  if (gop !== gate._op) { gate._op = gop; gate.style.opacity = gop; gate.style.visibility = gop ? '' : 'hidden'; }
  // isi taman: muncul pelan saat masuk, memudar saat sudah dekat/terlewati kamera
  const fin = enterT ? Math.min(1, (performance.now() - enterT) / 1400) : 0;
  for (const f of fadeables) {
    const effZ = f.z + cam.d;
    const op = Math.round(fin * Math.max(0, Math.min(1, (380 - effZ) / 260)) * 100) / 100;
    if (op !== f.op) { f.op = op; f.el.style.opacity = op; f.el.style.visibility = op ? '' : 'hidden'; }
  }
}

function fit() { frame.style.setProperty('--fit', Math.min(innerWidth / 450, innerHeight / 800)); }
addEventListener('resize', fit); fit();

let state = 'idle', t0 = 0, stopIdx = -1, enterTimer = null, enterT = 0, atGate = false;

function loop(now) {
  sway = now / 1400;
  if (state === 'playing') {
    p = Math.min(1, (now - t0) / CAM.duration);
    if (p >= 1) finish();
  }
  if (walk) {
    const k = Math.min(1, (now - walk.t0) / walk.dur), e = walkEase(k);
    cam.d = walk.from.d + (walk.to.d - walk.from.d) * e;
    cam.x = walk.from.x + (walk.to.x - walk.from.x) * e;
    if (k >= 1) walk = null;
  }
  setCam();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

function play() {
  clearTimeout(enterTimer); atGate = false; $('letterWrap').classList.remove('show');
  frame.classList.remove('done', 'inside', 'ending'); gate.classList.remove('open');
  $('nav').classList.remove('show'); $('start').classList.add('hide');
  closeVideo(false);
  cam.d = 0; cam.x = 0; walk = null; stopIdx = -1; enterT = 0;
  p = 0; t0 = performance.now(); state = 'playing';
}
function finish() {
  state = 'done';
  gate.classList.add('open');
  frame.classList.add('done');
  // pintu terbuka → kartu ucapan muncul, kamera TAHAN di gerbang sampai kartu ditutup
  atGate = true;
  enterTimer = setTimeout(openLetter, 2600);
}
function enter() {
  frame.classList.add('inside'); enterT = performance.now();
  goTo(0, 3600);
  $('nav').classList.add('show');
}

function goTo(i, dur = 1700) {
  i = Math.max(0, Math.min(stops.length - 1, i));
  if (i === stopIdx && walk) return;
  const prev = stops[stopIdx], s = stops[i];
  stopIdx = i;
  const dist = s.type === 'end' ? -60 : s.type === 'video' ? -170 : -110;
  walk = { from: { ...cam }, to: { d: dist - s.z, x: s.x * .45 }, t0: performance.now(), dur };
  $('count').textContent = `${i + 1} / ${stops.length}`;
  $('prevBtn').disabled = i === 0; $('nextBtn').disabled = i === stops.length - 1;
  frame.classList.toggle('ending', s.type === 'end');
  // di video: tampilkan tombol "Putar video" (harus diketuk, aturan HP)
  frame.classList.toggle('at-video', s.type === 'video');
}
const next = () => { if (frame.classList.contains('inside')) goTo(stopIdx + 1); };
const prev = () => { if (frame.classList.contains('inside')) goTo(stopIdx - 1); };

$('nextBtn').onclick = next; $('prevBtn').onclick = prev;
addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next(); if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') prev(); });
let wheelLock = 0;
addEventListener('wheel', e => {
  if (Date.now() < wheelLock || Math.abs(e.deltaY) < 20) return;
  wheelLock = Date.now() + 1100; e.deltaY > 0 ? next() : prev();
}, { passive: true });
let tx = null, ty0 = null;
addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty0 = e.touches[0].clientY; }, { passive: true });
addEventListener('touchend', e => {
  if (tx === null) return;
  const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty0;
  if (Math.max(Math.abs(dx), Math.abs(dy)) > 45) (dx < 0 || dy < 0) ? next() : prev();
  tx = null;
});

// mode cek (untuk testing): ?p=0.5  atau  ?stop=2
const params = new URLSearchParams(location.search);
if (params.has('p')) { p = +params.get('p'); state = 'fixed'; $('start').classList.add('hide'); if (p >= 1) { state = 'done'; gate.classList.add('open'); frame.classList.add('done'); } }
if (params.has('stop')) { p = 1; state = 'done'; $('start').classList.add('hide'); gate.classList.add('open'); frame.classList.add('done', 'inside'); enterT = 1; $('nav').classList.add('show'); goTo(+params.get('stop'), 1); }

/* ---------- VIDEO layar penuh ---------- */
function openVideo() {
  if (!videoEl) return;
  $('music').pause();
  $('vidModal').classList.add('show');
  try { videoEl.currentTime = 0; } catch (e) {}
  videoEl.play().catch(() => {});          // dipanggil langsung dari ketukan → diizinkan HP
}
function closeVideo(resumeMusic = true) {
  if (!videoEl) return;
  videoEl.pause();
  $('vidModal').classList.remove('show');
  if (resumeMusic && state !== 'idle') $('music').play().catch(() => {});
}
$('vidCta').onclick = openVideo;
$('vidClose').onclick = () => closeVideo();
if (videoEl) videoEl.onended = () => closeVideo();

$('openBtn').onclick = () => { $('music').play().catch(() => {}); play(); };
$('replayBtn').onclick = play;
function openLetter() { clearTimeout(enterTimer); $('letterWrap').classList.add('show'); }
$('letterBtn').onclick = openLetter;
const closeLetter = () => {
  $('letterWrap').classList.remove('show');
  if (atGate) { atGate = false; enterTimer = setTimeout(enter, 900); }   // kartu ditutup → baru masuk taman
};
$('closeBtn').onclick = closeLetter;
$('letterWrap').onclick = e => { if (e.target.id === 'letterWrap') closeLetter(); };   // ketuk di luar kartu = tutup
