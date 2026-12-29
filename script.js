const $ = (s, el = document) => el.querySelector(s);
const buat = (tag, kelas, teks) => {
  const el = document.createElement(tag);
  if (kelas) el.className = kelas;
  if (teks !== undefined) el.textContent = teks;
  return el;
};
const rupiah = (n) => (n === null ? "Tanya harga" : "Rp" + n.toLocaleString("id-ID"));

const SEMUA = MENU.flatMap((k) => k.isi);
const KUNCI = "karaengta-pesanan";
let pesanan = {};
try {
  const simpan = JSON.parse(localStorage.getItem(KUNCI)) || {};
  for (const m of SEMUA) if (Number.isInteger(simpan[m.nama]) && simpan[m.nama] > 0) pesanan[m.nama] = simpan[m.nama];
} catch {}

/* ---------- Menu ---------- */
const penghitung = {};
const kategori = [];
MENU.forEach((k) => {
  const grup = buat("section", "kelompok");
  grup.style.setProperty("--lebar", Math.min(4, k.isi.length));
  const kisi = buat("div", "kisi");
  grup.append(buat("h3", "", k.kelompok), kisi);
  for (const m of k.isi) {
    const produk = buat("article", "produk");
    const foto = buat("div", "foto");
    const gambarProduk = buat("img");
    gambarProduk.src = m.foto || "assets/logomark.svg";
    gambarProduk.alt = "";
    gambarProduk.loading = "lazy";
    if (!m.foto || !m.foto.includes("/menu/")) gambarProduk.className = "utuh";
    const jumlah = buat("div", "jumlah");
    const kurang = buat("button", "kurang", "−");
    const tambah = buat("button", "tambah", "+");
    const n = buat("output");
    kurang.type = tambah.type = "button";
    kurang.setAttribute("aria-label", `Kurangi ${m.nama}`);
    tambah.setAttribute("aria-label", `Tambah ${m.nama}`);
    kurang.onclick = () => {
      ubah(m.nama, -1);
      if (!pesanan[m.nama]) tambah.focus();
    };
    tambah.onclick = () => { ubah(m.nama, 1); lompatkan(tambah, gambarProduk.src); };
    jumlah.append(kurang, n, tambah);
    foto.append(gambarProduk);
    if (m.label) foto.append(buat("span", "label", m.label));
    foto.append(jumlah);
    const isi = buat("div", "isi");
    isi.append(foto, buat("h4", "", m.nama), buat("p", "harga", rupiah(m.harga)));
    produk.append(isi);
    kisi.append(produk);
    penghitung[m.nama] = { jumlah, n };
  }
  $("#menu-daftar").append(grup);
  kategori.push({ tombol: k.tombol || k.kelompok, grup });
});

function pilihKategori(i) {
  [...$("#kategori").children].forEach((b, x) => b.setAttribute("aria-pressed", x === i + 1));
  kategori.forEach((k, x) => (k.grup.hidden = i >= 0 && x !== i));
  $("#menu-daftar").classList.toggle("satu", i >= 0);
  const diam = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if ($("#menu-daftar").getBoundingClientRect().top < 0) $("#menu").scrollIntoView({ behavior: "instant" });
  if (window.ScrollTrigger) ScrollTrigger.refresh();
  if (diam) return;
  document.querySelectorAll(".kelompok:not([hidden]) .produk").forEach((p, x) => {
    if (x < 12) p.animate([{ transform: `translateY(70px) rotate(${x % 2 ? 5 : -5}deg)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 480, delay: x * 45, easing: "cubic-bezier(.2,1.1,.35,1)", fill: "backwards" });
  });
}
["Semua", ...kategori.map((k) => k.tombol)].forEach((nama, i) => {
  const b = buat("button", "", nama);
  b.type = "button";
  b.setAttribute("aria-pressed", i === 0);
  b.onclick = () => {
    pilihKategori(i - 1);
    const wadah = $("#kategori");
    wadah.scrollTo({ left: b.offsetLeft - wadah.clientWidth / 2 + b.offsetWidth / 2, behavior: "smooth" });
  };
  $("#kategori").append(b);
});
$("#harga-per").textContent = `Harga per ${TOKO.hargaPer}.`;

function ubah(nama, selisih) {
  const n = Math.min(999, Math.max(0, (pesanan[nama] || 0) + selisih));
  if (n) pesanan[nama] = n;
  else delete pesanan[nama];
  try { localStorage.setItem(KUNCI, JSON.stringify(pesanan)); } catch {}
  tampilkan();
}

const isiPesanan = () => SEMUA.filter((m) => pesanan[m.nama]).map((m) => ({ ...m, n: pesanan[m.nama], sub: m.harga === null ? null : m.harga * pesanan[m.nama] }));
// Total sebagai tulisan. Menu tanpa harga tidak ikut dijumlah, tapi disebutkan.
const hitungTotal = (isi) => {
  const pasti = isi.filter((m) => m.sub !== null);
  const jumlah = rupiah(pasti.reduce((t, m) => t + m.sub, 0));
  if (pasti.length === isi.length) return jumlah;
  return pasti.length ? `${jumlah} + menu yang ditanya harganya` : "Tanya harga";
};

function tampilkan() {
  for (const m of SEMUA) {
    const n = pesanan[m.nama] || 0;
    penghitung[m.nama].jumlah.dataset.n = n;
    penghitung[m.nama].n.textContent = n;
  }
  const isi = isiPesanan();
  const box = isi.reduce((t, m) => t + m.n, 0);
  $("#bilah").hidden = !box;
  $("#bilah-isi").textContent = box ? `${box} box, ${hitungTotal(isi)}` : "";
}

/* ---------- Pilih rasa ---------- */
const RASA = {
  pandan: { menu: "Roti Maros Kukus Kaya Pandan", isi: "Roti kukus putih yang empuk, dengan kaya pandan di setiap sobekan." },
  coklat: { menu: "Roti Maros Kukus Dobolo' Coklat", isi: "Roti kukus cokelat yang lembut, dengan selai cokelat lumer di tengahnya." },
  lotong: { menu: "Roti Maros Kukus Lotong Keju", isi: "Lotong artinya hitam. Roti kukus hitam pekat yang disiram saus keju." },
  durian: { menu: "Roti Maros Kukus Durian Montong", isi: "Roti kukus kuning yang lembut, dengan selai dari durian montong." },
};
let rasa = "pandan";
function pilihRasa(r) {
  rasa = r;
  const m = SEMUA.find((x) => x.nama === RASA[r].menu);
  $(".pilih").dataset.rasa = r;
  $("#pilih-isi").textContent = RASA[r].isi;
  $("#pilih-tambah").hidden = !m;
  if (m) $("#pilih-tambah").textContent = m.harga === null ? "Tambah ke pesanan" : `Tambah ke pesanan, ${rupiah(m.harga)}`;
  document.querySelectorAll(".rasa button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.rasa === r));
  document.querySelectorAll(".pilih-roti img").forEach((g) => g.setAttribute("aria-hidden", g.dataset.rasa !== r));
}
let keRasa = pilihRasa; // diganti saat gerak scroll aktif
document.querySelectorAll(".rasa button").forEach((b) => (b.onclick = () => keRasa(b.dataset.rasa)));
$("#pilih-tambah").onclick = (e) => { ubah(RASA[rasa].menu, 1); lompatkan(e.currentTarget, (SEMUA.find((x) => x.nama === RASA[rasa].menu) || {}).foto); };

/* ---------- Cabang ---------- */
const jamWita = (new Date().getUTCHours() + 8) % 24;
const duaAngka = (j) => String(j).padStart(2, "0") + ".00";
for (const c of CABANG) {
  const li = buat("li");
  const penuh = c.buka === 0 && c.tutup === 24;
  const buka = penuh || (jamWita >= c.buka && jamWita < c.tutup);
  const status = buat("span", "status", penuh ? "Buka 24 jam" : buka ? `Buka sampai ${duaAngka(c.tutup)}` : `Tutup, buka lagi jam ${duaAngka(c.buka)}`);
  status.dataset.buka = buka ? "ya" : "tidak";
  const peta = buat("a", "", "Buka peta");
  peta.href = c.maps;
  peta.target = "_blank";
  peta.rel = "noopener";
  peta.setAttribute("aria-label", `Buka peta cabang ${c.nama}`);
  li.append(buat("h3", "", c.nama), buat("span", "alamat", c.alamat), status, peta);
  $("#cabang-daftar").append(li);
  $("#pilih-cabang").append(new Option(c.nama, c.nama));
}

/* ---------- Kirim pesanan ---------- */
const dialog = $("#pesanan");
$("#buka-pesanan").onclick = () => {
  const isi = isiPesanan();
  $("#ringkas").replaceChildren(...isi.map((m) => {
    const li = buat("li");
    li.append(buat("span", "", `${m.n} × ${m.nama}`), buat("span", "", rupiah(m.sub)));
    return li;
  }));
  $("#total").textContent = hitungTotal(isi);
  dialog.showModal();
};
$("#tutup-pesanan").onclick = () => dialog.close();
dialog.onclick = (e) => { if (e.target === dialog) dialog.close(); };

$("#form-pesanan").onsubmit = (e) => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target));
  const isi = isiPesanan();
  const pesan = [
    "Halo Karaengta, saya mau pesan:",
    ...isi.map((m) => `- ${m.n} box ${m.nama} (${m.sub === null ? "harganya berapa?" : rupiah(m.sub)})`),
    `Total: ${hitungTotal(isi)}`,
    "",
    `Nama: ${f.nama.trim()}`,
    `Ambil di: ${f.cabang}`,
    `Kapan: ${f.kapan.trim()}`,
    f.catatan.trim() && `Catatan: ${f.catatan.trim()}`,
  ].join("\n").trim();
  const tautan = buat("a");
  tautan.href = `https://wa.me/${TOKO.whatsapp}?text=${encodeURIComponent(pesan)}`;
  tautan.target = "_blank";
  tautan.rel = "noopener";
  document.body.append(tautan);
  tautan.click();
  tautan.remove();
};

pilihRasa("pandan");
tampilkan();

/* ---------- Gerak ---------- */
const tenang = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Foto produk melompat dari tombol ke bilah pesanan
function lompatkan(dari, gambarnya = "assets/logomark.svg") {
  if (tenang || !dari.animate) return;
  const a = dari.getBoundingClientRect();
  const x = a.left + a.width / 2 - 30, y = a.top + a.height / 2 - 37;
  const dx = 40 - x, dy = innerHeight - 80 - y;
  const roti = buat("img", "lompat-roti");
  roti.src = gambarnya;
  roti.alt = "";
  roti.style.left = x + "px";
  roti.style.top = y + "px";
  document.body.append(roti);
  roti.animate([
    { transform: "scale(.4)", easing: "ease-out" },
    { transform: `translate(${dx * 0.35}px, ${Math.min(dy * 0.2, 0) - 110}px) rotate(-160deg)`, easing: "ease-in", offset: 0.45 },
    { transform: `translate(${dx}px, ${dy}px) rotate(-360deg) scale(.5)` },
  ], { duration: 750 }).onfinish = () => {
    roti.remove();
    $("#bilah-isi").animate([{ transform: "scale(1)" }, { transform: "scale(1.18)" }, { transform: "scale(1)" }], 260);
  };
}

// Video depan: bergantian antar rasa
const hemat = navigator.connection && navigator.connection.saveData;
const LAMA_VIDEO = 1500; // lama tiap video sebelum berganti, dalam milidetik
const videoDepan = [...document.querySelectorAll(".tumpuk video")];
const jeda = $("#jeda");
let depanKe = 0, tungguDepan = 0;
let dijeda = tenang || hemat;
let bolehGanti = true; // dimatikan saat halaman mulai digulir
const videoKini = () => videoDepan[depanKe];
const mainkan = () => videoKini().play().then(jadwalGanti).catch(() => {});
// Ganti setelah LAMA_VIDEO. Kalau halaman sedang digulir atau video berikutnya belum siap, tunggu lagi.
function jadwalGanti() {
  clearTimeout(tungguDepan);
  tungguDepan = setTimeout(() => {
    if (dijeda || videoKini().paused) return;
    const berikut = videoDepan[(depanKe + 1) % videoDepan.length];
    bolehGanti && berikut.readyState >= 3 ? gantiDepan() : jadwalGanti();
  }, LAMA_VIDEO);
}
const siapkan = (v) => {
  if (!v.src && v.dataset.src) {
    v.src = v.dataset.src;
    v.preload = "auto";
  }
};
const labelJeda = () => (jeda.textContent = videoKini().paused && dijeda ? "Putar video" : "Jeda video");
function gantiDepan() {
  const lama = videoKini();
  depanKe = (depanKe + 1) % videoDepan.length;
  const baru = videoKini();
  siapkan(baru);
  // lanjut dari potongan terakhir supaya tiap putaran beda
  if (baru.duration - baru.currentTime < LAMA_VIDEO / 1000 + 0.3) baru.currentTime = 0;
  videoDepan.forEach((v) => v.classList.remove("tadi"));
  lama.classList.replace("depan", "tadi");
  baru.classList.add("depan");
  $(".hero").dataset.rasa = baru.dataset.rasa;
  document.documentElement.dataset.hero = baru.dataset.rasa;
  mainkan();
  siapkan(videoDepan[(depanKe + 1) % videoDepan.length]);
  setTimeout(() => lama !== videoKini() && lama.pause(), 500);
}
videoDepan.forEach((v, i) => {
  v.onended = () => {
    if (i !== depanKe || dijeda) return;
    v.currentTime = 0;
    v.play().catch(() => {});
  };
});
if (!dijeda) addEventListener("load", () => videoDepan.forEach(siapkan));
labelJeda();
jeda.onclick = () => {
  dijeda = !dijeda;
  if (dijeda) videoKini().pause();
  else {
    siapkan(videoDepan[(depanKe + 1) % videoDepan.length]);
    mainkan();
  }
  labelJeda();
};
let depanTerlihat = false;
new IntersectionObserver(([d]) => {
  depanTerlihat = d.isIntersecting;
  if (!depanTerlihat) videoKini().pause();
  else if (!dijeda) mainkan();
}).observe($(".hero-video"));

// Bagian cerita: foto beberapa detik, lalu video roti ori, berulang
const videoOri = $("#video-ori");
const jedaOri = $("#jeda-ori");
const LAMA_FOTO = 1500; // lama foto tampil sebelum video, dalam milidetik
let oriJeda = tenang || hemat, oriTerlihat = false, oriTunggu = 0;
const fotoLagi = () => {
  videoOri.classList.remove("tampil");
  clearTimeout(oriTunggu);
  if (oriTerlihat && !oriJeda) oriTunggu = setTimeout(videoLagi, LAMA_FOTO);
};
const videoLagi = () => {
  videoOri.currentTime = 0;
  videoOri.play().then(() => videoOri.classList.add("tampil")).catch(() => {});
};
videoOri.onended = fotoLagi;
// muat video sebelum bagiannya terlihat, supaya tidak telat
new IntersectionObserver(([d], o) => {
  if (!d.isIntersecting) return;
  o.disconnect();
  videoOri.preload = "auto";
  videoOri.src = "assets/ori.mp4";
}, { rootMargin: "150% 0px" }).observe($(".cerita-foto"));
const labelOri = () => (jedaOri.textContent = oriJeda ? "Putar video" : "Jeda video");
labelOri();
jedaOri.onclick = () => {
  oriJeda = !oriJeda;
  labelOri();
  clearTimeout(oriTunggu);
  if (oriJeda) videoOri.pause();
  else if (videoOri.classList.contains("tampil")) videoOri.play().catch(() => {});
  else videoLagi();
};
new IntersectionObserver(([d]) => {
  oriTerlihat = d.isIntersecting;
  clearTimeout(oriTunggu);
  if (!oriTerlihat) videoOri.pause();
  else if (oriJeda) return;
  else if (videoOri.classList.contains("tampil") && !videoOri.ended) videoOri.play().catch(() => {});
  else fotoLagi();
}, { threshold: 0.35 }).observe($(".cerita-foto"));

// Video penuh dengan suara
const layar = $("#layar-video");
const videoPenuh = $("#video-penuh");
$("#buka-video").onclick = () => {
  if (!videoPenuh.src) videoPenuh.src = "assets/kukus-pandan.mp4";
  layar.showModal();
  videoPenuh.play().catch(() => {});
};
$("#tutup-video").onclick = () => layar.close();
layar.onclick = (e) => { if (e.target === layar) layar.close(); };
layar.onclose = () => videoPenuh.pause();

// Pita aksara
const pita = $("#pita");
for (let i = 0; i < 48; i++) {
  const g = buat("img");
  g.src = `assets/aksara-${["ka", "ra", "nga"][i % 3]}.svg`;
  g.alt = "";
  pita.append(g);
}

// Kepala halaman: sembunyi saat turun, muncul saat naik
let scrollLama = 0;
addEventListener("scroll", () => {
  const y = scrollY;
  const kepala = $(".atas");
  kepala.classList.toggle("turun", y > innerHeight * 0.4);
  if (Math.abs(y - scrollLama) > 4) {
    kepala.classList.toggle("sembunyi", y > innerHeight * 0.4 && y > scrollLama);
    scrollLama = y;
  }
}, { passive: true });

// Adegan yang digerakkan scroll: deretan gambar, dicampur halus di antaranya
class Adegan {
  constructor(kanvas, folder, jumlah) {
    Object.assign(this, { kanvas, folder, jumlah, bingkai: 0, gambar: [], kuas: kanvas.getContext("2d") });
    this.lukis = this.lukis.bind(this);
  }
  siap(i) {
    const g = this.gambar[i];
    return g && g.complete && g.naturalWidth;
  }
  lukis() {
    let i = Math.floor(this.bingkai);
    const sisa = this.bingkai - i;
    while (i > 0 && !this.siap(i)) i--;
    if (!this.siap(i)) return;
    const { kuas, kanvas } = this;
    kuas.globalAlpha = 1;
    kuas.drawImage(this.gambar[i], 0, 0, kanvas.width, kanvas.height);
    if (sisa > 0.02 && this.siap(i + 1)) {
      kuas.globalAlpha = sisa;
      kuas.drawImage(this.gambar[i + 1], 0, 0, kanvas.width, kanvas.height);
    }
  }
  muat(dari = 0, sampai = this.jumlah) {
    if (this.gambar.length) return;
    for (let i = dari; i < sampai; i++) {
      const g = new Image();
      g.onload = this.lukis;
      g.src = `assets/${this.folder}/${String(i).padStart(2, "0")}.webp`;
      this.gambar[i] = g;
    }
  }
  diam(i) {
    this.bingkai = i;
    this.muat(i, i + 1);
  }
}
const kanvas = $("#kanvas");
const tuang = new Adegan(kanvas, "tuang", 63);
const lotong = new Adegan($('.lapis[data-rasa="lotong"] canvas'), "lotong", 46);
const durian = new Adegan($('.lapis[data-rasa="durian"] canvas'), "durian", 46);

if (tenang || !window.gsap || !window.ScrollTrigger) {
  tuang.diam(tuang.jumlah - 1);
  lotong.diam(33);
  durian.diam(26);
} else {
  gerakkan();
}

/* ---------- Gerak yang menempel ke scroll ---------- */
function gerakkan() {
  document.documentElement.classList.add("gerak");
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  tuang.muat();
  ScrollTrigger.create({ trigger: "#pilih", start: "top 250%", onEnter: () => { lotong.muat(); durian.muat(); } });

  const sentuh = matchMedia("(pointer: coarse)").matches;
  const halus = sentuh ? 0.5 : true;
  let lenis = null;
  if (window.Lenis && !sentuh) {
    lenis = new Lenis({ lerp: 0.09, anchors: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    for (const d of document.querySelectorAll("dialog")) {
      new MutationObserver(() => (d.open ? lenis.stop() : lenis.start())).observe(d, { attributes: true, attributeFilter: ["open"] });
    }
  }
  const sempit = () => innerWidth <= 860;
  const layar = $(".layar");

  // Letak video: awalnya di jendela sebagian layar, akhirnya memenuhi layar
  const letak = (penuh) => {
    const lw = layar.clientWidth, lh = layar.clientHeight;
    const w = Math.max(lw, (lh * 9) / 16), h = (w * 16) / 9;
    const k = penuh ? { x: 0, y: 0, w: lw, h: lh } : sempit() ? { x: 0, y: lh * 0.57, w: lw, h: lh * 0.43 } : { x: lw * 0.51, y: 0, w: lw * 0.49, h: lh };
    const s = Math.max(k.w / w, k.h / h);
    const jepit = (v, min, maks) => Math.min(maks, Math.max(min, v));
    return {
      scale: s,
      x: jepit(k.x + k.w / 2 - (w * s) / 2, k.x + k.w - w * s, k.x),
      y: jepit(k.y + k.h / 2 - h * s * 0.59, k.y + k.h - h * s, k.y),
      potong: `inset(${k.y}px ${lw - k.x - k.w}px ${lh - k.y - k.h}px ${k.x}px)`,
    };
  };

  // 1. Depan dan tuang: satu adegan panjang
  const judul = gsap.utils.toArray(".hero h1 .naik");
  const babak = gsap.utils.toArray(".tuang-teks li");
  const depan = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: "#panggung", start: "top top", end: "bottom bottom", scrub: halus, invalidateOnRefresh: true,
      onUpdate: (s) => {
        const tertutup = s.progress > 0.42;
        bolehGanti = s.progress < 0.02;
        if (tertutup && !videoKini().paused) videoKini().pause();
        else if (!tertutup && depanTerlihat && videoKini().paused && !videoKini().ended && !dijeda) mainkan();
      },
    },
  });
  depan
    .fromTo(".tumpuk", { x: () => letak(false).x, y: () => letak(false).y, scale: () => letak(false).scale }, { x: () => letak(true).x, y: () => letak(true).y, scale: () => letak(true).scale, duration: 2.4, ease: "power1.inOut" }, 0)
    .fromTo(".hero-video", { clipPath: () => letak(false).potong }, { clipPath: () => letak(true).potong, duration: 2.4, ease: "power1.inOut" }, 0)
    .to(judul, { xPercent: (i) => -130 - i * 25, rotation: -5, duration: 1.9, stagger: 0.12, ease: "power1.in" }, 0)
    .to(".hero-teks > :not(h1)", { x: "-60vw", autoAlpha: 0, duration: 1.4, stagger: 0.1, ease: "power1.in" }, 0.1)
    .to("#jeda", { autoAlpha: 0, duration: 0.3 }, 2.2)
    // roti gelap terbuka dari tengah roti terang
    .fromTo(".tuang", { clipPath: "circle(0% at 50% 60%)" }, { clipPath: "circle(125% at 50% 60%)", duration: 1.5, ease: "power1.in" }, 2.5)
    .fromTo(kanvas, { scale: 1.5, x: () => (sempit() ? 0 : -innerWidth * 0.22) }, { scale: 1, x: 0, duration: 2, ease: "power1.out" }, 2.5)
    .to(tuang, { bingkai: tuang.jumlah - 1, duration: 5.4, onUpdate: tuang.lukis }, 3.1);
  babak.forEach((b, i) => {
    const mulai = 3.7 + i * 1.75;
    depan.fromTo(b, { y: 170, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, ease: "power1.out" }, mulai);
    if (i < babak.length - 1) depan.to(b, { y: -170, autoAlpha: 0, duration: 0.6, ease: "power1.in" }, mulai + 1.3);
  });
  depan.to(kanvas, { scale: 1.12, yPercent: -4, duration: 1.6 }, 8.4).to(babak[2], { y: -120, duration: 1.6 }, 8.4);

  // 2. Papan merah naik menutup adegan tuang, lalu rasa berganti mengikuti scroll
  const [pandan, coklat] = gsap.utils.toArray(".pilih-roti img");
  gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: "#pilih", start: "top bottom", end: "top top", scrub: halus } })
    .fromTo(".bingkai", { scale: 0.5, rotation: -9 }, { scale: 1, rotation: 0, duration: 1, ease: "power1.out" }, 0)
    .fromTo(".pilih-layar", { backgroundColor: "rgba(60,15,7,0)" }, { backgroundColor: "rgba(60,15,7,1)", duration: 0.35 }, 0.65)
    .fromTo(pandan, { xPercent: 45, rotation: 24 }, { xPercent: 0, rotation: 0, duration: 1, ease: "power1.out" }, 0);
  // Empat babak rasa. Angka adalah waktu di linimasa, bukan detik.
  const BATAS = [["durian", 4.95], ["lotong", 2.35], ["coklat", 0.95], ["pandan", 0]];
  const BERHENTI = { pandan: 0.02, coklat: 1.6, lotong: 3, durian: 5.6 };
  const ganti = gsap.timeline({
    defaults: { ease: "power1.inOut" },
    scrollTrigger: {
      trigger: "#pilih", start: "top top", end: "bottom bottom", scrub: halus,
      onUpdate: (s) => {
        const t = s.progress * ganti.duration();
        const r = BATAS.find((b) => t >= b[1])[0];
        if (r !== rasa) pilihRasa(r);
      },
    },
  });
  const keluar = sempit() ? { xPercent: -150 } : { yPercent: -190 };
  const datang = sempit() ? { xPercent: 130 } : { yPercent: 190 };
  gsap.set(coklat, { ...datang, rotation: 30 });
  const buka = (r, t) => ganti.fromTo(`.lapis[data-rasa="${r}"]`, { clipPath: "circle(0% at 72% 60%)" }, { clipPath: "circle(125% at 72% 60%)", duration: 1 }, t);
  buka("coklat", 0.4);
  ganti
    .to(pandan, { ...keluar, rotation: -34, duration: 1 }, 0.4)
    .to(coklat, { xPercent: 0, yPercent: 0, rotation: 0, duration: 1 }, 0.55);
  buka("lotong", 1.85);
  ganti
    .to(coklat, { ...keluar, rotation: -34, duration: 0.8 }, 1.85)
    .fromTo(lotong.kanvas, { scale: 1.35 }, { scale: 1, duration: 1.5, ease: "power1.out" }, 1.85)
    .to(lotong, { bingkai: lotong.jumlah - 1, duration: 1.9, ease: "none", onUpdate: lotong.lukis }, 2.4);
  buka("durian", 4.45);
  ganti
    .fromTo(durian.kanvas, { scale: 1.35 }, { scale: 1, duration: 1.5, ease: "power1.out" }, 4.45)
    .to(durian, { bingkai: durian.jumlah - 1, duration: 1.9, ease: "none", onUpdate: durian.lukis }, 5)
    .to({}, { duration: 0.35 }, 6.9)
    .fromTo(".a1", { y: 90, rotation: -30 }, { y: -90, rotation: 25, duration: 7.2, ease: "none" }, 0)
    .fromTo(".a2", { y: -40, rotation: 20 }, { y: 110, rotation: -20, duration: 7.2, ease: "none" }, 0)
    .fromTo(".a3", { x: -110, rotation: 15 }, { x: 130, rotation: -15, duration: 7.2, ease: "none" }, 0)
    .to(".aksara", { autoAlpha: 0, duration: 0.4 }, 1.9);
  keRasa = (r) => {
    const st = ganti.scrollTrigger;
    const y = st.start + ((st.end - st.start) * BERHENTI[r]) / ganti.duration();
    lenis ? lenis.scrollTo(y, { duration: 1.2 }) : scrollTo({ top: y, behavior: "smooth" });
  };

  // 3. Pita aksara
  gsap.fromTo(pita, { x: 0 }, { x: () => -innerWidth * 0.9, ease: "none", scrollTrigger: { trigger: ".pita", start: "top bottom", end: "bottom top", scrub: halus, invalidateOnRefresh: true } });

  // 4. Tulisan besar: kata demi kata mengikuti scroll
  const pecah = (el) => {
    const kata = el.textContent.trim().split(/[ \n]+/);
    el.textContent = "";
    return kata.map((k, i) => {
      const s = buat("span", "kata", k);
      if (i) el.append(" ");
      el.append(s);
      return s;
    });
  };
  for (const el of document.querySelectorAll(".menu-kepala h2, .cerita h2, .cabang h2")) {
    gsap.fromTo(pecah(el), { y: 110, rotation: 9, opacity: 0 }, { y: 0, rotation: 0, opacity: 1, stagger: 0.12, ease: "power1.out", scrollTrigger: { trigger: el, start: "top 98%", end: "top 58%", scrub: halus } });
  }
  for (const el of document.querySelectorAll(".cerita-teks > p")) {
    gsap.fromTo(pecah(el), { opacity: 0.22 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: el, start: "top 88%", end: "bottom 58%", scrub: halus } });
  }

  // 5. Menu: tiap foto naik dengan kecepatan berbeda
  document.querySelectorAll(".kisi").forEach((kisi) => {
    [...kisi.children].forEach((p, i) => {
      const kol = i % (sempit() ? 2 : 4);
      gsap.fromTo(p.firstElementChild, { y: 90 + kol * 55, rotation: kol % 2 ? 7 : -7, scale: 0.82 }, { y: 0, rotation: 0, scale: 1, ease: "power1.out", scrollTrigger: { trigger: p, start: "top 104%", end: "top 66%", scrub: halus } });
      gsap.fromTo(p.querySelector(".foto > img"), { yPercent: -7 }, { yPercent: 7, ease: "none", scrollTrigger: { trigger: p, start: "top bottom", end: "bottom top", scrub: halus } });
    });
  });

  // 6. Bagian berikutnya naik melengkung seperti punggung roti
  for (const el of document.querySelectorAll(".cerita, .keluarga, .award, .cabang, .bawah")) {
    gsap.fromTo(el, { "--lengkung": "17vw" }, { "--lengkung": "0vw", ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 12%", scrub: halus } });
  }

  // 7. Cerita: foto membesar dari celah kecil
  gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".cerita-foto", start: "top 92%", end: "top 22%", scrub: halus } })
    .fromTo(".cerita-foto", { clipPath: "inset(24% 26% 24% 26%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power1.inOut" }, 0)
    .fromTo(".cerita-foto :is(img, video)", { scale: 1.45 }, { scale: 1 }, 0);
  gsap.fromTo(".cerita-foto :is(img, video)", { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: ".cerita-foto", start: "top bottom", end: "bottom top", scrub: halus } });
  gsap.fromTo(".cap", { scale: 2.3, opacity: 0, rotation: (i) => [-14, 16, -18][i] }, { scale: 1, opacity: 1, rotation: 0, stagger: 0.3, ease: "power2.in", scrollTrigger: { trigger: ".stiker", start: "top 100%", end: "top 66%", scrub: halus } });

  // Tiga generasi: rel bergeser ke samping mengikuti scroll
  const rel = $(".rel");
  const jauh = () => rel.scrollWidth - innerWidth;
  gsap.fromTo(pecah($(".keluarga h2")), { y: 110, rotation: 9, opacity: 0 }, { y: 0, rotation: 0, opacity: 1, stagger: 0.12, ease: "power1.out", scrollTrigger: { trigger: ".keluarga", start: "top 75%", end: "top 8%", scrub: halus } });
  const geserRel = gsap.to(rel, { x: () => -jauh(), ease: "none", scrollTrigger: { trigger: ".keluarga", start: "top top", end: () => "bottom bottom+=" + innerWidth * 0.17, scrub: halus, invalidateOnRefresh: true } });
  gsap.fromTo(".benang", { scaleX: 0.12 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".keluarga", start: "top 40%", end: () => "bottom bottom+=" + innerWidth * 0.17, scrub: halus, invalidateOnRefresh: true } });
  document.querySelectorAll(".gen").forEach((g, i) => {
    const st = (start, end) => ({ trigger: g, containerAnimation: geserRel, start, end, scrub: true });
    gsap.fromTo(g.querySelector(".gen-foto"), { rotation: i % 2 ? -9 : 9, y: i % 2 ? -90 : 90 }, { rotation: i % 2 ? 1.2 : -1.2, y: 0, ease: "power1.out", scrollTrigger: st("left 105%", "left 40%") });
    gsap.fromTo(g.querySelector("img"), { xPercent: 3 }, { xPercent: -3, ease: "none", scrollTrigger: st("left right", "right left") });
    gsap.fromTo(g.querySelector(".gen-teks").children, { y: 60, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.15, ease: "power1.out", scrollTrigger: st(sempit() ? "left 70%" : "left 62%", sempit() ? "left 25%" : "left 22%") });
  });

  // Award: tiga foto masuk satu per satu, lalu hujan aksara emas
  const hujan = $(".hujan");
  for (let i = 0; i < 26; i++) {
    const g = buat("img");
    g.src = `assets/aksara-${["ka", "ra", "nga"][i % 3]}.svg`;
    g.alt = "";
    g.style.left = `${(i * 37) % 97}%`;
    hujan.append(g);
  }
  gsap.fromTo(pecah($(".award h2")), { y: 110, rotation: 9, opacity: 0 }, { y: 0, rotation: 0, opacity: 1, stagger: 0.12, ease: "power1.out", scrollTrigger: { trigger: ".award", start: "top 75%", end: "top 8%", scrub: halus } });
  const kartu = gsap.utils.toArray(".award-foto li");
  const akhir = [-2.5, 1.5, -1.2]; // miring sedikit, seperti foto yang ditaruh
  const award = gsap.timeline({ scrollTrigger: { trigger: ".award", start: "top 45%", end: () => "bottom bottom+=" + innerWidth * 0.17, scrub: halus, invalidateOnRefresh: true } });
  kartu.forEach((k, i) => {
    award
      .fromTo(k, { y: () => innerHeight * 1.15, rotation: i % 2 ? 24 : -24 }, { y: 0, rotation: akhir[i], duration: 1, ease: "power2.out" }, i * 1.05)
      .fromTo(k.querySelector("strong"), { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: "back.out(2.2)" }, i * 1.05 + 0.65);
  });
  award.fromTo([...hujan.children], { y: 0, rotation: (i) => i * 47 }, { y: () => innerHeight + 180, rotation: (i) => i * 47 + (i % 2 ? 320 : -320), duration: 1.1, stagger: { amount: 0.7, from: "random" }, ease: "none" }, 2.7);

  // 8. Cabang: baris masuk bergantian dari kiri dan kanan, maskot naik
  gsap.fromTo(".intip img", { yPercent: 105, rotation: -10 }, { yPercent: 0, rotation: 0, ease: "power1.out", scrollTrigger: { trigger: ".cabang-kepala", start: "top 72%", end: "bottom 62%", scrub: halus } });
  document.querySelectorAll(".cabang li").forEach((li, i) => {
    gsap.fromTo(li.children, { x: (i % 2 ? 1 : -1) * 160, opacity: 0 }, { x: 0, opacity: 1, stagger: 0.08, ease: "power1.out", scrollTrigger: { trigger: li, start: "top 98%", end: "top 70%", scrub: halus } });
  });

  // 9. Kaki: topi Patonro terbit
  gsap.fromTo(".patonro", { yPercent: 75, rotation: 14 }, { yPercent: 0, rotation: 0, ease: "none", scrollTrigger: { trigger: ".bawah", start: "top bottom", end: "bottom bottom", scrub: halus } });

  if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
  addEventListener("load", () => ScrollTrigger.refresh());
}
