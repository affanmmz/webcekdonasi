// Penjelasan panjang per materi, dicocokkan dengan id dari API (/api/articles).
// Isinya panduan umum untuk edukasi, bukan nasihat hukum.
const DETAIL = {
  1: {
    p: [
      'Penggalang dana yang sah bisa dikenali: ada nama lembaga atau orang yang bertanggung jawab, ada alamat atau kantor, dan ada kontak yang bisa dihubungi. Kampanye dengan akun tanpa nama, foto profil kosong, atau identitas yang berubah-ubah patut dicurigai.',
      'Identitas yang jelas penting karena itulah yang bisa dimintai pertanggungjawaban. Kalau terjadi masalah, donatur tahu siapa yang harus ditanya. Penipu sengaja menyembunyikan identitas supaya sulit dilacak.',
    ],
    cek: ['Cari nama lembaga di mesin pencari dan lihat apakah ada situs atau akun resmi yang konsisten', 'Hubungi lewat kontak resmi yang kamu temukan sendiri, bukan yang tertera di pesan', 'Periksa apakah foto dan cerita kampanye tidak dipakai di kampanye lain'],
  },
  2: {
    p: [
      'Rekening penampung donasi sebaiknya atas nama lembaga atau yayasan yang menggalang dana. Nama pemilik rekening muncul saat kamu transfer, jadi ini salah satu pemeriksaan paling cepat dan murah.',
      'Rekening perorangan bukan otomatis penipuan, misalnya untuk penggalangan kecil antar tetangga. Tetapi untuk kampanye besar yang mengatasnamakan lembaga, nama pemilik rekening harus cocok dengan nama lembaganya.',
    ],
    cek: ['Cocokkan nama pemilik rekening dengan nama lembaga di kampanye', 'Bandingkan nomor rekening dengan yang tertera di situs resmi lembaga', 'Jika berbeda, tanyakan dulu sebelum transfer'],
  },
  3: {
    p: [
      'Laporan dana yang terbuka memuat berapa dana masuk, berapa yang sudah keluar, dan untuk apa saja. Semakin rinci per pos, semakin mudah kamu menilai apakah penggunaannya masuk akal.',
      'Waspadai laporan yang hanya berupa tangkapan layar saldo atau angka total tanpa rincian. Angka yang cocok belum tentu benar, jadi lihat juga apakah ada bukti pendukungnya, seperti nota atau foto penyaluran.',
    ],
    cek: ['Cari laporan berkala, bukan hanya laporan saat penggalangan dibuka', 'Pastikan total pemasukan, pengeluaran, dan saldo saling cocok', 'Perhatikan porsi biaya operasional dan apakah rinciannya dijelaskan'],
  },
  4: {
    p: [
      'Kampanye yang baik melaporkan perkembangan penyaluran: kapan bantuan diberikan, kepada siapa, dan hasilnya. Laporan ini sebaiknya diperbarui secara berkala, bukan hanya sekali di awal.',
      'Foto saja tidak cukup. Cari keterangan lokasi, tanggal, dan konteks, karena foto bisa diambil dari tempat lain. Kampanye yang berhenti memberi kabar setelah dana terkumpul perlu dipertanyakan.',
    ],
    cek: ['Lihat tanggal pembaruan terakhir', 'Cari bukti yang bisa diverifikasi, misalnya nota, daftar penerima, atau berita pihak lain', 'Tanyakan ke penggalang jika pembaruan berhenti'],
  },
  5: {
    p: [
      'Lembaga yang mengumpulkan dana dari masyarakat umumnya berbadan hukum, misalnya yayasan atau lembaga zakat, dan memiliki izin sesuai kegiatannya. Legalitas membuat lembaga itu terikat aturan dan bisa diawasi.',
      'Di Indonesia, pengesahan badan hukum dan izin pengumpulan dana biasanya bisa ditanyakan atau dicek lewat instansi terkait, seperti Kementerian Hukum dan HAM atau Kementerian Sosial. Aturan bisa berubah, jadi pastikan lewat kanal resmi instansinya.',
    ],
    cek: ['Minta nomor akta atau izin lembaga', 'Cek lewat kanal resmi instansi yang berwenang, bukan lewat tautan dari pesan', 'Cari tahu apakah lembaga pernah diberitakan bermasalah'],
  },
  6: {
    p: [
      'Penipu sering membuat alamat situs yang mirip lembaga asli, misalnya mengganti satu huruf, menambah tanda hubung, atau memakai akhiran domain yang berbeda. Sekilas tampak sama, padahal pemiliknya orang lain.',
      'Contoh fiktif: lembaga asli memakai donasi-lembagacontoh.org, sedangkan tiruannya donasi-lembagacontoh-resmi.top. Nama lembaga muncul di alamatnya, tetapi domain utamanya berbeda.',
    ],
    cek: ['Baca alamat dari belakang: bagian sebelum akhiran seperti .org atau .id adalah domain utamanya', 'Ketik sendiri alamat resmi di browser, jangan klik dari pesan', 'Gunakan pemindai di aplikasi ini untuk melihat tanda mencurigakan'],
  },
  7: {
    p: [
      'Kalimat seperti "transfer sekarang, hari ini terakhir" dibuat supaya kamu bertindak sebelum sempat berpikir. Tekanan waktu adalah teknik umum dalam penipuan, karena orang yang terburu-buru jarang memeriksa.',
      'Donasi yang sah hampir selalu bisa ditunda beberapa menit untuk diperiksa. Kalau penggalang melarang kamu bertanya atau memeriksa, itu tanda bahaya tersendiri.',
    ],
    cek: ['Berhenti sejenak setiap kali melihat batas waktu mendesak', 'Tanyakan kebenarannya lewat kanal resmi', 'Anggap tekanan waktu sebagai alasan untuk lebih teliti, bukan lebih cepat'],
  },
  8: {
    p: [
      'Meminta donasi ke rekening pribadi membuat uang langsung masuk ke tangan perorangan tanpa pengawasan lembaga. Jika orang itu tidak jujur, sulit menelusuri dan menarik kembali dana.',
      'Ada penggalangan kecil yang wajar memakai rekening pribadi, tetapi pastikan kamu mengenal orangnya atau ada pihak tepercaya yang menjaminnya. Kampanye yang membawa nama lembaga besar tetapi meminta ke rekening pribadi hampir pasti janggal.',
    ],
    cek: ['Lihat nama pemilik rekening saat transfer', 'Tanyakan alasan memakai rekening pribadi', 'Cari konfirmasi dari pihak ketiga yang tepercaya'],
  },
  9: {
    p: [
      'Donasi hanya butuh kamu mengirim uang. Tidak ada alasan sah untuk meminta kode OTP, PIN, kata sandi, atau kode verifikasi. Data itu dipakai penjahat untuk masuk ke rekening atau akun kamu.',
      'Penipu bisa berdalih "verifikasi donatur" atau "pencairan hadiah". Ingat: OTP dan PIN bersifat rahasia, bahkan pihak bank tidak akan memintanya.',
    ],
    cek: ['Jangan pernah membagikan OTP, PIN, atau kata sandi', 'Tutup percakapan jika diminta, lalu laporkan', 'Jika sudah terlanjur, segera hubungi bank dan ganti kata sandi'],
  },
  10: {
    p: [
      'Link pendek menyembunyikan alamat tujuan sebenarnya, sehingga kamu tidak bisa menilai situsnya sebelum membuka. Pesan berantai menyebarkan tautan itu cepat tanpa ada yang memeriksa.',
      'Pengirim yang kamu kenal pun bisa meneruskan tautan berbahaya tanpa sadar. Jadi jangan menganggap sebuah tautan aman hanya karena datang dari kontak sendiri.',
    ],
    cek: ['Tempel tautan ke pemindai sebelum membuka', 'Cari kabar kampanyenya lewat sumber lain', 'Jangan ikut menyebarkan sebelum yakin benar'],
  },
  11: {
    p: [
      'File APK adalah aplikasi Android yang dipasang dari luar toko resmi. Penipu menyamarkannya sebagai "aplikasi donasi" atau "bukti transfer", padahal isinya bisa mencuri data, membaca SMS, atau mengambil alih akun.',
      'Aplikasi donasi yang sah tersedia di toko aplikasi resmi dan tidak memaksa kamu memasang file dari tautan di chat.',
    ],
    cek: ['Jangan memasang file APK dari pesan atau tautan', 'Unduh aplikasi hanya dari toko resmi', 'Jika sudah terlanjur terpasang, putuskan internet, hapus aplikasinya, dan ganti kata sandi'],
  },
  12: {
    p: [
      'Iming-iming hadiah, umroh gratis, atau bonus bagi donatur dipakai sebagai umpan agar kamu cepat mengklik atau mengirim uang. Donasi yang tulus tidak menjanjikan imbalan materi yang besar.',
      'Biasanya setelah tergoda, kamu diminta mengisi data pribadi, membayar "biaya administrasi", atau memasang aplikasi. Di titik itulah penipuan terjadi.',
    ],
    cek: ['Curigai setiap hadiah yang tidak kamu minta', 'Jangan membayar biaya apa pun untuk "mengambil hadiah"', 'Tanyakan ke lembaga resmi apakah program hadiah itu ada'],
  },
};

export default DETAIL;