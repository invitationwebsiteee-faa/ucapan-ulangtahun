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
  videoTeks: 'untuk Sari ♡',
};

/* =========================================================
   2. PENGATURAN KAMERA — sama dengan efek parallax sebelumnya
   ========================================================= */
const CAM = { duration: 5200, startY: 1600, startZ: 560 };

/* ---------- bikin elemen dekorasi ---------- */
const NS = 'http://www.w3.org/2000/svg';
const IMG = { bunga: 'assets/img/bunga.png', pita: 'assets/img/pita.png', kupu: 'assets/img/kupu.png' };
function flower(x, y, r, rot = Math.round(Math.random() * 360)) {
  const s = r * 2.3;
  return `<image href="${IMG.bunga}" x="${x - s/2}" y="${y - s/2}" width="${s}" height="${s}" transform="rotate(${rot} ${x} ${y})"/>`;
}
function leaf(x, y, r, a, c = '#3d6b25') { return `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.42}" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`; }
const $ = id => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a);

// sinar matahari
let rays = '';
for (let i = 0; i < 16; i++) rays += `<path d="M-6 0 L6 0 L40 520 L-40 520Z" transform="rotate(${i*22.5})" opacity="${i%2 ? .5 : 1}"/>`;
$('rays').innerHTML = rays;

// burung (sayap mengepak, terbang melintas)
let birds = '';
[[-60,-520,1.6,22],[-10,-470,1.3,22],[40,-545,1.4,22],[-140,-300,1.7,30],[-90,-255,1.3,30],[-40,-320,1.2,30],[-180,-90,1.5,26],[-130,-60,1.2,26]].forEach(([x,y,s,d],i) => {
  const begin = (i * 1.7).toFixed(1);
  birds += `<g transform="translate(${x} ${y}) scale(${s})">
    <animateTransform attributeName="transform" type="translate" from="${x} ${y}" to="${x+760} ${y-60}" dur="${d}s" begin="-${begin*3}s" repeatCount="indefinite"/>
    <path d="M0 0 Q7 -8 14 0 Q21 -8 28 0"><animate attributeName="d" values="M0 0 Q7 -8 14 0 Q21 -8 28 0;M0 -2 Q7 5 14 0 Q21 5 28 -2;M0 0 Q7 -8 14 0 Q21 -8 28 0" dur="${(.5+i*.07).toFixed(2)}s" repeatCount="indefinite"/></path></g>`;
});
$('birds').innerHTML = birds;

// bunga di semak pagar
let ff = '';
[[-70,560,16],[-20,545,18],[30,570,15],[80,575,14],[120,590,12],[-50,600,15],[340,590,12],[380,575,14],[420,570,15],[470,545,18],[520,560,16],[490,600,15]]
  .forEach(([x,y,r]) => ff += flower(x, y, r));
$('fenceFlowers').innerHTML = ff;

// bunga di bawah foto
let pf = '';
[[120,560,12],[150,575,14],[300,575,14],[330,560,12],[95,600,13],[355,600,13]].forEach(([x,y,r]) => pf += leaf(x-10,y+10,14,30) + flower(x,y,r));
$('photoFlowers').innerHTML = pf;

// lampu kecil di sekeliling bingkai foto
const fairies = $('fairies');
for (let i = 0; i <= 14; i++) {
  const t = i / 14, ang = Math.PI * (1 - t);
  const d = document.createElement('div');
  d.className = 'fairy';
  d.style.left = (225 + Math.cos(ang) * 112 - 3) + 'px';
  d.style.top  = (397 - Math.sin(ang) * 112 - 3 + (t > .5 ? 0 : 0)) + 'px';
  d.style.animationDelay = (i * .23) + 's';
  fairies.appendChild(d);
}

// daun + bunga di lengkungan gerbang — rapi & simetris
const q = t => ({ x: (1-t)**2*34 + 2*(1-t)*t*225 + t*t*416, y: (1-t)**2*292 + 2*(1-t)*t*100 + t*t*292 });
function evenPoints(n) {                       // titik berjarak sama di sepanjang lengkungan
  const pts = []; let len = 0, prev = q(0); const tab = [{ t: 0, l: 0 }];
  for (let i = 1; i <= 400; i++) { const p = q(i / 400); len += Math.hypot(p.x - prev.x, p.y - prev.y); tab.push({ t: i / 400, l: len }); prev = p; }
  for (let k = 0; k < n; k++) {
    const target = len * k / (n - 1); const e = tab.find(r => r.l >= target) || tab[tab.length - 1];
    const p = q(e.t), p2 = q(Math.min(1, e.t + .01)), p1 = q(Math.max(0, e.t - .01));
    pts.push({ x: p.x, y: p.y, ang: Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180 / Math.PI });
  }
  return pts;
}
let al = '', af = '';
const AN = 15, ap = evenPoints(AN * 2 - 1);     // titik genap = bunga, titik ganjil = daun
ap.forEach((p, i) => {
  if (i % 2) {
    al += leaf(p.x, p.y - 9, 15, p.ang - 30) + leaf(p.x, p.y + 9, 15, p.ang + 30, '#4f8030');
  } else {
    const k = i / 2, big = k % 2 === 0;
    af += flower(p.x, p.y, big ? 17 : 13, (k * 47) % 360);
  }
});
// sulur di tiang: bunga & daun berselang, kiri-kanan simetris
for (let k = 0, y = 330; y < 640; k++, y += 52) {
  const off = k % 2 ? 9 : -9;
  al += leaf(34 + off, y - 18, 12, off > 0 ? 40 : 140) + leaf(416 - off, y - 18, 12, off > 0 ? 140 : 40);
  af += flower(34 - off * .6, y + 8, 11, (k * 61) % 360) + flower(416 + off * .6, y + 8, 11, (k * 61 + 30) % 360);
}
$('archLeaves').innerHTML = al; $('archFlowers').innerHTML = af;

// bunga besar di depan (kiri & kanan bawah)
let fr = '';
[[-40,700,10],[60,720,-20],[0,780,40],[120,790,10],[400,720,30],[480,700,-10],[450,790,0],[330,795,20]].forEach(([x,y,a]) => fr += leaf(x, y, 30, a));
[[-50,690,30],[20,720,26],[90,760,24],[-10,790,28],[40,800,18],[400,760,24],[470,690,30],[430,720,26],[500,780,28],[350,795,20]].forEach(([x,y,r]) => fr += flower(x, y, r));
$('frontFlowers').innerHTML = fr;

// kupu-kupu
document.querySelectorAll('.butterfly').forEach((b, i) => {
  b.innerHTML = `<img src="${IMG.kupu}" alt="" style="animation-duration:${(.26 + i * .03).toFixed(2)}s">`;
});

// debu cahaya
const dusts = $('dusts');
for (let i = 0; i < 26; i++) {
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

let videoEl = null;
if (CONFIG.video) {
  const el = addItem(`<div class="vid-frame"><img class="pita" src="${IMG.pita}" alt=""><video playsinline controls preload="metadata"></video><div class="vid-label"></div></div><div class="stake"></div>`,
    262, 490, 0, z, 0, 'video');
  el.querySelector('.vid-label').textContent = CONFIG.videoTeks || '';
  videoEl = el.querySelector('video');
  videoEl.onerror = () => { const ph = document.createElement('div'); ph.className = 'vid-ph'; ph.innerHTML = 'Video di sini<br>(assets/video/video.mp4)'; videoEl.replaceWith(ph); videoEl = null; };
  videoEl.src = CONFIG.video;
  z -= GAP;
}

// penutup — rangkaian bunga melengkung rapi di bawah nama
let ring = '';
const RN = 13;
for (let i = 0; i < RN; i++) {
  const a = Math.PI * (0.12 + 0.76 * i / (RN - 1));            // lengkung U simetris
  const x = 180 - Math.cos(a) * 165, y = 10 + Math.sin(a) * 85;
  const mid = 1 - Math.abs(i - (RN - 1) / 2) / ((RN - 1) / 2);  // 1 di tengah, 0 di ujung
  const r = 11 + mid * 8;
  const tang = (a * 180 / Math.PI) - 90 + 180;
  if (i < RN - 1) {
    const a2 = Math.PI * (0.12 + 0.76 * (i + .5) / (RN - 1));
    const lx = 180 - Math.cos(a2) * 165, ly = 10 + Math.sin(a2) * 85;
    ring += leaf(lx, ly - 7, 13, tang - 25) + leaf(lx, ly + 7, 13, tang + 25, '#4f8030');
  }
  ring += flower(x, y, r, (i * 53) % 360);
}
addItem(`<div class="finale"><div class="hb">Happy Birthday</div><div class="name"></div><svg viewBox="0 0 360 120">${ring}</svg></div>`,
  420, 420, 0, z, 0, 'end').querySelector('.name').textContent = CONFIG.namaLengkap || CONFIG.nama;
const LAST_Z = z;

// lantai 3D (rumput + jalan setapak)
const floor = $('floor');
const floorLen = -LAST_Z + 2200;
floor.style.height = floorLen + 'px';
floor.style.transform = `translate3d(0, 0, -250px) rotateX(-90deg)`;

// semak bunga di kiri-kanan jalan
function bushSvg() {
  let b = '<svg viewBox="0 0 240 130" width="240" height="130" style="display:block;overflow:visible">';
  b += '<ellipse cx="120" cy="105" rx="120" ry="45" fill="#3a5a20"/><ellipse cx="70" cy="85" rx="60" ry="40" fill="#46692a"/><ellipse cx="170" cy="88" rx="62" ry="38" fill="#3f6224"/>';
  for (let i = 0; i < 6; i++) b += flower(rnd(25, 215), rnd(50, 105), rnd(14, 20));
  return b + '</svg>';
}
for (let bz = -500; bz > LAST_Z - 400; bz -= 340) {
  [-1, 1].forEach(side => {
    const el = document.createElement('div');
    el.className = 'bush'; el.innerHTML = bushSvg();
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
  gate.style.opacity = Math.max(0, Math.min(1, 1 - (cam.d - 250) / 500));   // gerbang memudar saat dilewati
  // isi taman: muncul pelan saat masuk, memudar saat sudah dekat/terlewati kamera
  const fin = enterT ? Math.min(1, (performance.now() - enterT) / 1400) : 0;
  for (const f of fadeables) {
    const effZ = f.z + cam.d;
    f.el.style.opacity = fin * Math.max(0, Math.min(1, (380 - effZ) / 260));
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
  if (videoEl) videoEl.pause();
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
  // video: putar saat sampai, musik dijeda
  if (prev && prev.type === 'video' && videoEl) { videoEl.pause(); $('music').play().catch(() => {}); }
  if (s.type === 'video' && videoEl) setTimeout(() => { if (stops[stopIdx] === s) { $('music').pause(); videoEl.play().catch(() => {}); } }, dur);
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

$('openBtn').onclick = () => { $('music').play().catch(() => {}); play(); };
$('replayBtn').onclick = play;
function openLetter() { clearTimeout(enterTimer); $('letterWrap').classList.add('show'); }
$('letterBtn').onclick = openLetter;
$('closeBtn').onclick  = () => {
  $('letterWrap').classList.remove('show');
  if (atGate) { atGate = false; enterTimer = setTimeout(enter, 900); }   // kartu ditutup → baru masuk taman
};
