// ============================================================
//  ISI WEB: ubah harga, menu, cabang, dan nomor WhatsApp di sini.
//  Harga ditulis angka saja, tanpa titik. Contoh: 15000
//  Kalau harganya belum pasti, tulis null. Di web akan muncul "Tanya harga".
//  Setiap baris harus diakhiri tanda koma.
// ============================================================

const TOKO = {
  whatsapp: "628114646565", // pakai 62, tanpa + dan tanpa spasi
  hargaPer: "September 2025", // kapan daftar harga ini terakhir diperbarui
};

// tombol: nama singkat di pilihan kategori. foto: letak file gambarnya.
// label boleh dihapus, atau diisi misalnya "Baru" atau "Best seller".
const MENU = [
  {
    tombol: "Kukus",
    kelompok: "Roti Maros Kukus",
    isi: [
      { nama: "Roti Maros Kukus Kaya Pandan", harga: 15000, foto: "assets/kukus-pandan.webp", label: "Best seller" },
      { nama: "Roti Maros Kukus Dobolo' Coklat", harga: 25000, foto: "assets/kukus-coklat.webp", label: "Best seller" },
      { nama: "Roti Maros Kukus Lotong Keju", harga: null, foto: "assets/menu/kukus-lotong.webp" },
      { nama: "Roti Maros Kukus Durian Montong", harga: null, foto: "assets/menu/kukus-durian.webp" },
    ],
  },
  {
    tombol: "Original",
    kelompok: "Roti Original",
    isi: [
      { nama: "Roti Maros Original", harga: 20000, foto: "assets/menu/original.webp" },
    ],
  },
  {
    tombol: "Abon dan donat",
    kelompok: "Abon Gulung dan Donat",
    isi: [
      { nama: "Roti Abon Gulung", harga: 60000, foto: "assets/menu/abon-gulung.webp" },
      { nama: "Donat Manis", harga: 30000, foto: "assets/menu/donat.webp" },
    ],
  },
  {
    tombol: "Gembong",
    kelompok: "Roti Gembong",
    isi: [
      { nama: "Roti Gembong Coklat", harga: 15000, foto: "assets/menu/gembong-coklat.webp" },
      { nama: "Roti Gembong Vanilla", harga: 15000, foto: "assets/menu/gembong-vanilla.webp" },
      { nama: "Roti Gembong Tiramisu", harga: 15000, foto: "assets/menu/gembong-tiramisu.webp" },
      { nama: "Roti Gembong Green Tea", harga: 15000, foto: "assets/menu/gembong-greentea.webp" },
    ],
  },
  {
    tombol: "Spesial",
    kelompok: "Roti Spesial",
    isi: [
      { nama: "Roti Spesial Keju", harga: 30000, foto: "assets/menu/spesial-keju.webp" },
      { nama: "Roti Spesial 4 Rasa", harga: 30000, foto: "assets/menu/spesial-4rasa.webp" },
      { nama: "Roti Spesial Coklat", harga: 30000, foto: "assets/menu/spesial-coklat.webp" },
      { nama: "Roti Spesial Coklat Pisang", harga: 30000, foto: "assets/menu/spesial-coklat-pisang.webp" },
      { nama: "Roti Spesial Abon", harga: 35000, foto: "assets/menu/spesial-abon.webp" },
    ],
  },
  {
    tombol: "Brownies",
    kelompok: "Brownies",
    isi: [
      { nama: "Brownies Bakar", harga: 45000, foto: "assets/menu/brownies-bakar.webp" },
      { nama: "Brownies Kukus Keju", harga: 45000, foto: "assets/menu/brownies-kukus-keju.webp" },
    ],
  },
  {
    tombol: "Bolu",
    kelompok: "Bolu",
    isi: [
      { nama: "Bolu Gulung Pandan", harga: 45000, foto: "assets/menu/bolu-pandan.webp" },
      { nama: "Bolu Gulung Coklat", harga: 45000, foto: "assets/menu/bolu-coklat.webp" },
      { nama: "Bolu Gulung Vanilla", harga: 45000, foto: "assets/menu/bolu-vanilla.webp" },
      { nama: "Bolu Mabel", harga: 45000, foto: "assets/menu/bolu-mabel.webp" },
      { nama: "Bolu Sprite", harga: 45000, foto: "assets/menu/bolu-sprite.webp" },
      { nama: "Bolu Rampah", harga: 60000, foto: "assets/menu/bolu-rampah.webp" },
    ],
  },
];

// buka dan tutup memakai jam WITA. Untuk toko 24 jam: buka: 0, tutup: 24
const CABANG = [
  {
    nama: "Tambua",
    alamat: "Jl. Poros Palopo - Makassar, Maccini Baji, Kec. Lau, Maros",
    buka: 0,
    tutup: 24,
    maps: "https://www.google.com/maps/search/?api=1&query=Roti+Maros+Karaengta+Tambua&query_place_id=ChIJ6Qb29EJXvi0RPZzKu_8v_-M",
  },
  {
    nama: "Bantimurung",
    alamat: "Kalabbirang, Kec. Bantimurung, Maros",
    buka: 7,
    tutup: 22,
    maps: "https://www.google.com/maps/search/?api=1&query=Roti+Maros+Karaengta+Bantimurung&query_place_id=ChIJfZelliT3vi0ReEJT5Q-vzIQ",
  },
  {
    nama: "Batas Kota",
    alamat: "Jl. Poros Makassar - Maros, samping JNE, Sudiang",
    buka: 7,
    tutup: 22,
    maps: "https://www.google.com/maps/search/?api=1&query=Roti+Maros+Karaengta+Batas+Kota&query_place_id=ChIJLXYwQA77vi0RvNcjwq8vHfU",
  },
  {
    nama: "Perintis",
    alamat: "Tamalanrea, Makassar",
    buka: 0,
    tutup: 24,
    maps: "https://www.google.com/maps/search/?api=1&query=Roti+Maros+Karaengta+Perintis&query_place_id=ChIJbfB7bAD9vi0R5g71ObyfBl4",
  },
];
