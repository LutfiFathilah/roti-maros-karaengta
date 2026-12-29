const $ = (s, el = document) => el.querySelector(s);
const buat = (tag, kelas, teks) => {
  const el = document.createElement(tag);
  if (kelas) el.className = kelas;
  if (teks !== undefined) el.textContent = teks;
  return el;
};
const rupiah = (n) => "Rp" + n.toLocaleString("id-ID");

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
    produk.append(foto, buat("h4", "", m.nama), buat("p", "harga", rupiah(m.harga)));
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

const isiPesanan = () => SEMUA.filter((m) => pesanan[m.nama]).map((m) => ({ ...m, n: pesanan[m.nama], sub: m.harga * pesanan[m.nama] }));
const hitungTotal = (isi) => isi.reduce((t, m) => t + m.sub, 0);

function tampilkan() {
  for (const m of SEMUA) {
    const n = pesanan[m.nama] || 0;
    penghitung[m.nama].jumlah.dataset.n = n;
    penghitung[m.nama].n.textContent = n;
  }
  const isi = isiPesanan();
  const box = isi.reduce((t, m) => t + m.n, 0);
  $("#bilah").hidden = !box;
  $("#bilah-isi").textContent = box ? `${box} box, ${rupiah(hitungTotal(isi))}` : "";
}

/* ---------- Pilih rasa ---------- */
const RASA = {
  pandan: { menu: "Roti Maros Kukus Kaya Pandan", isi: "Roti kukus putih yang empuk, dengan kaya pandan di setiap sobekan." },
  coklat: { menu: "Roti Maros Kukus Dobolo' Coklat", isi: "Roti kukus cokelat yang lembut, dengan selai cokelat lumer di tengahnya." },
};
let rasa = "pandan";
function pilihRasa(r) {
  rasa = r;
  const m = SEMUA.find((x) => x.nama === RASA[r].menu);
  $(".pilih").dataset.rasa = r;
  $("#pilih-isi").textContent = RASA[r].isi;
  $("#pilih-tambah").hidden = !m;
  if (m) $("#pilih-tambah").textContent = `Tambah ke pesanan, ${rupiah(m.harga)}`;
  document.querySelectorAll(".rasa button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.rasa === r));
  document.querySelectorAll(".pilih-roti img").forEach((g) => g.setAttribute("aria-hidden", g.dataset.rasa !== r));
}
document.querySelectorAll(".rasa button").forEach((b) => (b.onclick = () => pilihRasa(b.dataset.rasa)));
$("#pilih-tambah").onclick = (e) => { ubah(RASA[rasa].menu, 1); lompatkan(e.currentTarget, `assets/kukus-${rasa}.webp`); };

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
  $("#total").textContent = rupiah(hitungTotal(isi));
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
    ...isi.map((m) => `- ${m.n} box ${m.nama} (${rupiah(m.sub)})`),
    `Total: ${rupiah(hitungTotal(isi))}`,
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

// Muncul sekali saat terlihat
const pengamat = new IntersectionObserver((daftar) => {
  for (const d of daftar) if (d.isIntersecting) {
    d.target.classList.add("tampil");
    pengamat.unobserve(d.target);
  }
}, { threshold: 0.12 });
document.querySelectorAll(".produk, .cap, .intip, .patonro").forEach((el) => pengamat.observe(el));

// Video depan
const videoHero = $("#video-hero");
const jeda = $("#jeda");
const hemat = navigator.connection && navigator.connection.saveData;
let dijeda = tenang || hemat;
const mainkan = () => videoHero.play().catch(() => {});
const labelJeda = () => (jeda.textContent = videoHero.paused ? "Putar video" : "Jeda video");
videoHero.onplay = videoHero.onpause = labelJeda;
labelJeda();
jeda.onclick = () => {
  dijeda = !videoHero.paused;
  dijeda ? videoHero.pause() : mainkan();
};
new IntersectionObserver(([d]) => {
  if (!d.isIntersecting) videoHero.pause();
  else if (!dijeda) mainkan();
}).observe(videoHero);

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
for (let i = 0; i < 36; i++) {
  const g = buat("img");
  g.src = `assets/aksara-${["ka", "ra", "nga"][i % 3]}.svg`;
  g.alt = "";
  pita.append(g);
}

// Adegan tuang: 63 bingkai mengikuti scroll
const JUMLAH = 63;
const bingkai = [];
const tuang = $("#tuang");
const kanvas = $("#kanvas");
const kuas = kanvas.getContext("2d");
const langkah = [...document.querySelectorAll(".tuang-teks li")];
let terakhir = -1;
const siap = (i) => bingkai[i] && bingkai[i].complete && bingkai[i].naturalWidth;
function gambar(i) {
  let k = i;
  while (k >= 0 && !siap(k)) k--;
  if (k < 0 || k === terakhir) return;
  terakhir = k;
  kuas.drawImage(bingkai[k], 0, 0, kanvas.width, kanvas.height);
}
new IntersectionObserver(([d], o) => {
  if (!d.isIntersecting) return;
  o.disconnect();
  for (let i = tenang ? JUMLAH - 1 : 0; i < JUMLAH; i++) {
    const g = new Image();
    g.onload = jadwalkan;
    g.src = `assets/tuang/${String(i).padStart(2, "0")}.webp`;
    bingkai[i] = g;
  }
}, { rootMargin: "120% 0px" }).observe(tuang);

const geser = [...document.querySelectorAll("[data-geser]")];
let menunggu = false, scrollLama = 0;
function jadwalkan() {
  if (menunggu) return;
  menunggu = true;
  requestAnimationFrame(() => {
    menunggu = false;
    const y = scrollY;
    const kepala = $(".atas");
    kepala.classList.toggle("turun", y > innerHeight * 0.6);
    kepala.classList.toggle("sembunyi", y > innerHeight * 0.6 && y > scrollLama);
    scrollLama = y;
    if (tenang) return gambar(JUMLAH - 1);
    pita.style.transform = `translateX(${-(y * 0.45) % 1200}px)`;
    const r = tuang.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) {
      const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
      gambar(Math.round(Math.min(1, p / 0.9) * (JUMLAH - 1)));
      const n = p < 0.3 ? 0 : p < 0.66 ? 1 : 2;
      langkah.forEach((l, i) => {
        l.classList.toggle("aktif", i === n);
        l.classList.toggle("lewat", i < n);
      });
    }
    for (const g of geser) {
      const b = g.parentElement.getBoundingClientRect();
      if (b.top < innerHeight && b.bottom > 0) g.style.transform = `translateY(${(b.top + b.height / 2 - innerHeight / 2) * +g.dataset.geser}px)`;
    }
  });
}
addEventListener("scroll", jadwalkan, { passive: true });
addEventListener("resize", jadwalkan);
jadwalkan();
