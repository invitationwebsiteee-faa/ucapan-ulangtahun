/* =========================================================
   PHOTOBOOTH — tema senja
   Ambil foto lewat kamera HP atau galeri, lalu otomatis
   dibuatkan bingkai (strip 3 foto / 1 foto) yang bisa disimpan.
   ========================================================= */
(() => {
  const el = id => document.getElementById(id);
  const booth = el('booth');
  const video = el('camVideo');

  // Ukuran hasil foto (piksel)
  const LAYOUT = {
    3: { W: 600,  H: 1690, slot: { w: 520, h: 440 }, slots: [[40, 70], [40, 540], [40, 1010]], footY: 1470 },
    1: { W: 1080, H: 1560, slot: { w: 960, h: 1040 }, slots: [[60, 110]],                      footY: 1185 },
  };

  let n = 3;                 // jumlah foto
  let filter = 'none';
  let shots = [];            // foto yang sudah diambil (canvas / image)
  let stream = null, facing = 'user', shooting = false;
  let resultURL = '';

  /* ---------- buka / tutup ---------- */
  const setStep = s => { booth.dataset.step = s; };
  el('boothBtn').onclick = () => { setStep('menu'); el('boothErr').textContent = ''; booth.classList.add('show'); };
  el('boothClose').onclick = () => { stopCam(); booth.classList.remove('show'); };

  /* ---------- pilihan bingkai & filter ---------- */
  function chips(groupId, attr, onPick) {
    el(groupId).querySelectorAll('button').forEach(b => b.onclick = () => {
      el(groupId).querySelectorAll('button').forEach(x => x.classList.remove('on'));
      b.classList.add('on'); onPick(b.dataset[attr]);
    });
  }
  chips('layoutChips', 'n', v => { n = +v; });
  chips('filterChips', 'f', v => { filter = v; render(); });

  /* ---------- KAMERA ---------- */
  async function startCam() {
    stopCam();
    const L = LAYOUT[n];
    el('camBox').style.setProperty('--slot', `${L.slot.w} / ${L.slot.h}`);
    el('camBox').classList.toggle('mirror', facing === 'user');
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false });
      video.srcObject = stream; await video.play();
      return true;
    } catch (e) {
      setStep('menu');
      el('boothErr').textContent = 'Kamera belum bisa dibuka. Izinkan akses kamera (website harus dibuka lewat https), atau pakai Galeri.';
      return false;
    }
  }
  function stopCam() {
    if (stream) stream.getTracks().forEach(t => t.stop());
    stream = null; video.srcObject = null;
  }
  function dots(k) {
    el('shotDots').innerHTML = Array.from({ length: n }, (_, i) => `<span class="${i < k ? 'done' : ''}"></span>`).join('');
  }

  el('srcCam').onclick = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      el('boothErr').textContent = 'Browser ini tidak mendukung kamera. Coba pakai Galeri.'; return;
    }
    shots = []; dots(0); el('camShoot').disabled = false; el('camShoot').textContent = 'Mulai 📸';
    setStep('camera');
    await startCam();
  };
  el('camFlip').onclick = () => { if (!shooting) { facing = facing === 'user' ? 'environment' : 'user'; startCam(); } };
  el('camBack').onclick = () => { if (!shooting) { stopCam(); setStep('menu'); } };

  const wait = ms => new Promise(r => setTimeout(r, ms));
  async function countdown() {
    const c = el('count3');
    for (const t of [3, 2, 1]) {
      c.textContent = t; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
      await wait(850);
    }
    c.textContent = '';
  }
  function capture() {
    const cv = document.createElement('canvas');
    cv.width = video.videoWidth; cv.height = video.videoHeight;
    const g = cv.getContext('2d');
    if (facing === 'user') { g.translate(cv.width, 0); g.scale(-1, 1); }   // selfie = seperti cermin
    g.drawImage(video, 0, 0);
    const f = el('flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on');
    return cv;
  }
  el('camShoot').onclick = async () => {
    if (shooting || !stream) return;
    shooting = true; el('camShoot').disabled = true; shots = [];
    for (let i = 0; i < n; i++) {
      el('camShoot').textContent = `Foto ${i + 1} / ${n}`;
      await countdown();
      shots.push(capture()); dots(i + 1);
      await wait(650);
    }
    shooting = false; stopCam();
    await render(); setStep('result');
  };

  /* ---------- GALERI ---------- */
  el('srcGal').onclick = () => { el('galInput').value = ''; el('galInput').click(); };
  el('galInput').onchange = async e => {
    const files = [...e.target.files].slice(0, n);
    if (!files.length) return;
    const imgs = await Promise.all(files.map(f => new Promise(res => {
      const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = URL.createObjectURL(f);
    })));
    const ok = imgs.filter(Boolean);
    if (!ok.length) { el('boothErr').textContent = 'Foto tidak bisa dibuka, coba pilih foto lain.'; return; }
    shots = Array.from({ length: n }, (_, i) => ok[i % ok.length]);   // kalau kurang, diulang
    await render(); setStep('result');
  };

  /* ---------- MEMBUAT BINGKAI ---------- */
  const deco = {};
  function loadDeco() {
    return Promise.all(Object.entries(IMG).map(([k, src]) => deco[k] ? 0 : new Promise(res => {
      const im = new Image(); im.onload = () => { deco[k] = im; res(); }; im.onerror = res; im.src = src;
    })));
  }

  function cover(g, img, x, y, w, h) {
    const iw = img.videoWidth || img.naturalWidth || img.width, ih = img.videoHeight || img.naturalHeight || img.height;
    const s = Math.max(w / iw, h / ih), sw = w / s, sh = h / s;
    g.drawImage(img, (iw - sw) / 2, (ih - sh) / 2.6, sw, sh, x, y, w, h);
  }
  function applyFilter(g, x, y, w, h) {
    if (filter === 'none') return;
    const d = g.getImageData(x, y, w, h), p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      const r = p[i], gg = p[i + 1], b = p[i + 2];
      if (filter === 'bw') { const l = r * .3 + gg * .59 + b * .11; p[i] = p[i + 1] = p[i + 2] = Math.min(255, l * 1.05); }
      else { p[i] = Math.min(255, r * 1.08 + 14); p[i + 1] = Math.min(255, gg * 1.01 + 6); p[i + 2] = b * .86; }   // senja: hangat
    }
    g.putImageData(d, x, y);
  }
  function put(g, im, cx, cy, w, rot = 0) {
    if (!im) return;
    const h = w * im.height / im.width;
    g.save(); g.translate(cx, cy); g.rotate(rot * Math.PI / 180); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore();
  }
  function tanggal() {
    return new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  function draw(withDeco) {
    const L = LAYOUT[n], k = L.W / 600;                // k = skala (strip = 1)
    const cv = document.createElement('canvas'); cv.width = L.W; cv.height = L.H;
    const g = cv.getContext('2d');

    // latar senja
    const bg = g.createLinearGradient(0, 0, 0, L.H);
    bg.addColorStop(0, '#ffe7b8'); bg.addColorStop(.45, '#ffc07a'); bg.addColorStop(1, '#ec8a4e');
    g.fillStyle = bg; g.fillRect(0, 0, L.W, L.H);
    const sun = g.createRadialGradient(L.W * .8, L.H * .12, 0, L.W * .8, L.H * .12, L.W * .7);
    sun.addColorStop(0, 'rgba(255,250,225,.85)'); sun.addColorStop(1, 'rgba(255,250,225,0)');
    g.fillStyle = sun; g.fillRect(0, 0, L.W, L.H);

    // foto + bingkai putih
    L.slots.forEach(([x, y], i) => {
      const { w, h } = L.slot, b = 12 * k;
      g.save(); g.shadowColor = 'rgba(110,40,0,.35)'; g.shadowBlur = 22 * k; g.shadowOffsetY = 8 * k;
      g.fillStyle = '#fffaf0'; g.fillRect(x - b, y - b, w + b * 2, h + b * 2); g.restore();
      cover(g, shots[i], x, y, w, h);
      applyFilter(g, x, y, w, h);
    });

    if (withDeco) {
      const [x0, y0] = L.slots[0], { w, h } = L.slot;
      const pw = 140 * k, ph = deco.pita ? pw * deco.pita.height / deco.pita.width : 0;
      put(g, deco.pita, L.W / 2, Math.max(y0 + 6 * k, ph / 2 + 6 * k), pw, -4);           // pita di atas
      put(g, deco.kupu, x0 + w - 10 * k, y0 + h * .12, 90 * k, 12);                          // kupu-kupu
      if (n === 3) put(g, deco.kupu, x0 + 20 * k, L.slots[2][1] + 30 * k, 70 * k, -10);
      // bunga di pojok bawah foto terakhir & di footer
      const [xl, yl] = L.slots[L.slots.length - 1];
      put(g, deco.bunga, xl - 4 * k, yl + h - 4 * k, 92 * k, 20);
      put(g, deco.bunga, xl + w + 4 * k, yl + h - 14 * k, 72 * k, 70);
      [[.06, .93, 110, 10], [.2, .99, 80, 40], [.94, .94, 115, 80], [.8, .995, 78, 120]].forEach(([fx, fy, s, r]) =>
        put(g, deco.bunga, L.W * fx, L.H * fy, s * k, r));
    }

    // tulisan
    g.textAlign = 'center'; g.fillStyle = '#fff';
    g.shadowColor = 'rgba(120,40,0,.7)'; g.shadowBlur = 12 * k;
    g.font = `${74 * k}px "Great Vibes", cursive`;
    g.fillText('Happy Birthday', L.W / 2, L.footY + 70 * k);
    g.font = `600 ${27 * k}px "Cormorant Garamond", Georgia, serif`;
    if ('letterSpacing' in g) g.letterSpacing = `${4 * k}px`;
    g.fillText((CONFIG.namaLengkap || CONFIG.nama).toUpperCase(), L.W / 2, L.footY + 122 * k);
    if ('letterSpacing' in g) g.letterSpacing = '0px';
    g.font = `italic 500 ${21 * k}px "Cormorant Garamond", Georgia, serif`;
    g.fillStyle = '#fff4dc';
    g.fillText(tanggal(), L.W / 2, L.footY + 160 * k);
    return cv;
  }

  async function render() {
    if (!shots.length) return;
    await loadDeco();
    try { await document.fonts.load('74px "Great Vibes"'); await document.fonts.load('600 27px "Cormorant Garamond"'); } catch (e) {}
    try {
      resultURL = draw(true).toDataURL('image/jpeg', .92);
    } catch (e) {
      // dibuka langsung dari file (bukan online): gambar dekorasi tidak bisa ikut disimpan
      resultURL = draw(false).toDataURL('image/jpeg', .92);
    }
    el('resImg').src = resultURL;
  }

  /* ---------- simpan & bagikan ---------- */
  const fileName = () => `photobooth-${(CONFIG.nama || 'ultah').toLowerCase().replace(/\s+/g, '-')}.jpg`;
  el('resSave').onclick = () => {
    const a = document.createElement('a'); a.href = resultURL; a.download = fileName();
    document.body.appendChild(a); a.click(); a.remove();
  };
  el('resShare').onclick = async () => {
    try {
      const blob = await (await fetch(resultURL)).blob();
      const file = new File([blob], fileName(), { type: 'image/jpeg' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: 'Photobooth ulang tahun' });
      else el('resSave').click();
    } catch (e) { /* dibatalkan */ }
  };
  if (!navigator.share) el('resShare').style.display = 'none';
  el('resAgain').onclick = () => { shots = []; setStep('menu'); el('boothErr').textContent = ''; };
})();
