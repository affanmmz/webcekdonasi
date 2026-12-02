// Daftar video edukasi.
// Cara menambah video:
// 1. Buka videonya di YouTube, salin linknya, misalnya https://www.youtube.com/watch?v=AbC123xyz
//    atau https://youtu.be/AbC123xyz
// 2. Ambil kode setelah "v=" (atau setelah youtu.be/), yaitu AbC123xyz, lalu isi ke youtubeId.
// 3. Pastikan judul, kategori, dan sumber (nama kanal) sesuai dengan videonya.
// Jika youtubeId dikosongkan, tombol "Tonton" membuka hasil pencarian YouTube untuk judul tersebut.
// Kategori yang dikenali filter: 'Donasi Online', 'Phishing', 'Transparansi Dana', 'Literasi Digital'.

const VIDEOS = [
  {
    id: 1,
    judul: 'Waspada Penipuan Donasi Konflik Palestina-Israel',
    kategori: 'Donasi Online',
    sumber: 'MetroTV',
    youtubeId: '',
  },
  {
    id: 2,
    judul: 'Waspada Modus Donasi Palsu Lewat QRIS Hingga Sosmed',
    kategori: 'Donasi Online',
    sumber: 'KompasTV Jawa Timur',
    youtubeId: '',
  },
  {
    id: 3,
    judul: 'Waspada Penipuan Berkedok Yayasan Minta Sumbangan',
    kategori: 'Donasi Online',
    sumber: 'tvOne',
    youtubeId: '',
  },
];

export default VIDEOS;