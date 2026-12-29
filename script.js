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
for (const k of MENU) {
  const grup = buat("section", "kelompok");
  grup.append(buat("h3", "", k.kelompok));
  for (const m of k.isi) {
    const baris = buat("div", "baris");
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
    tambah.onclick = () => ubah(m.nama, 1);
    jumlah.append(kurang, n, tambah);
    baris.append(buat("span", "nama", m.nama), buat("span", "harga", rupiah(m.harga)), jumlah);
    grup.append(baris);
    penghitung[m.nama] = { jumlah, n };
  }
  $("#menu-daftar").append(grup);
}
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

/* ---------- Hero ---------- */
const RASA = {
  pandan: { menu: "Roti Maros Kukus Kaya Pandan", isi: "Roti kukus putih yang empuk, dengan kaya pandan di setiap sobekan." },
  coklat: { menu: "Roti Maros Kukus Dobolo' Coklat", isi: "Roti kukus cokelat yang lembut, dengan selai cokelat lumer di tengahnya." },
};
let rasa = "pandan";
function pilihRasa(r) {
  rasa = r;
  const m = SEMUA.find((x) => x.nama === RASA[r].menu);
  $(".hero").dataset.rasa = r;
  $("#hero-isi").textContent = RASA[r].isi;
  $("#hero-tambah").hidden = !m;
  if (m) $("#hero-tambah").textContent = `Tambah ke pesanan, ${rupiah(m.harga)}`;
  document.querySelectorAll(".rasa button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.rasa === r));
  document.querySelectorAll(".hero-roti img").forEach((g) => g.setAttribute("aria-hidden", g.dataset.rasa !== r));
}
document.querySelectorAll(".rasa button").forEach((b) => (b.onclick = () => pilihRasa(b.dataset.rasa)));
$("#hero-tambah").onclick = () => ubah(RASA[rasa].menu, 1);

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
