// ============================================================
//  ISI WEB: ubah harga, menu, cabang, dan nomor WhatsApp di sini.
//  Harga ditulis angka saja, tanpa titik. Contoh: 15000
//  Setiap baris harus diakhiri tanda koma.
// ============================================================

const TOKO = {
  whatsapp: "628114646565", // pakai 62, tanpa + dan tanpa spasi
  hargaPer: "September 2025", // kapan daftar harga ini terakhir diperbarui
};

const MENU = [
  {
    kelompok: "Roti Maros",
    isi: [
      { nama: "Roti Maros Kukus Kaya Pandan", harga: 15000 },
      { nama: "Roti Maros Kukus Dobolo' Coklat", harga: 25000 },
      { nama: "Roti Maros Original", harga: 20000 },
    ],
  },
  {
    kelompok: "Roti Spesial",
    isi: [
      { nama: "Roti Spesial Keju", harga: 30000 },
      { nama: "Roti Spesial 4 Rasa", harga: 30000 },
      { nama: "Roti Spesial Coklat", harga: 30000 },
      { nama: "Roti Spesial Coklat Pisang", harga: 30000 },
      { nama: "Roti Spesial Abon", harga: 35000 },
      { nama: "Roti Abon Gulung", harga: 60000 },
      { nama: "Donat Manis", harga: 30000 },
    ],
  },
  {
    kelompok: "Roti Gembong",
    isi: [
      { nama: "Roti Gembong Coklat", harga: 15000 },
      { nama: "Roti Gembong Vanilla", harga: 15000 },
      { nama: "Roti Gembong Tiramisu", harga: 15000 },
      { nama: "Roti Gembong Green Tea", harga: 15000 },
    ],
  },
  {
    kelompok: "Bolu dan Brownies",
    isi: [
      { nama: "Brownies Bakar", harga: 45000 },
      { nama: "Brownies Kukus Keju", harga: 45000 },
      { nama: "Bolu Gulung Pandan", harga: 45000 },
      { nama: "Bolu Gulung Coklat", harga: 45000 },
      { nama: "Bolu Gulung Vanilla", harga: 45000 },
      { nama: "Bolu Mabel", harga: 45000 },
      { nama: "Bolu Sprite", harga: 45000 },
      { nama: "Bolu Rampah", harga: 60000 },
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
