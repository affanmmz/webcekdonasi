import express from 'express';
import cors from 'cors';
import { scan, safeBrowsing, levelOf } from './analyzer.js';

const app = express();
app.set('trust proxy', 1);
app.use(cors());
app.use(express.json({ limit: '10kb' }));

// ---------- Data contoh (fiktif, disimpan di memori) ----------
const campaigns = [
  { id: 1, judul: 'Renovasi Atap Masjid', jawaban: 'sah',
    penjelasan: 'Badan hukum jelas, rekening atas nama yayasan, laporan rutin, dan penyaluran berbukti. Tidak ada tekanan waktu.',
    rows: [
      { label: 'Penggalang', nilai: 'Yayasan (contoh), akta bisa dicek', flag: false },
      { label: 'Rekening', nilai: 'Atas nama yayasan', flag: false },
      { label: 'Laporan dana', nilai: 'Rincian pemasukan dan pengeluaran tiap bulan', flag: false },
      { label: 'Penyaluran', nilai: 'Foto progres dan nota diperbarui', flag: false },
      { label: 'Ajakan', nilai: 'Tanpa batas waktu mendesak', flag: false },
    ] },
  { id: 2, judul: 'Bantu Korban Bencana', jawaban: 'curiga',
    penjelasan: 'Empat tanda bahaya sekaligus: penggalang anonim, rekening pribadi, tanpa laporan, dan tekanan waktu.',
    rows: [
      { label: 'Penggalang', nilai: 'Akun tanpa identitas lembaga', flag: true },
      { label: 'Rekening', nilai: 'Atas nama perorangan', flag: true },
      { label: 'Laporan dana', nilai: 'Tidak ada', flag: true },
      { label: 'Penyaluran', nilai: 'Foto tanpa keterangan lokasi', flag: false },
      { label: 'Ajakan', nilai: '"Transfer sekarang, hari ini terakhir!"', flag: true },
    ] },
  { id: 3, judul: 'Zakat Online Ramadan', jawaban: 'sah',
    penjelasan: 'Lembaga terdaftar, rekening lembaga, laporan dan audit dipublikasikan, program penyaluran jelas.',
    rows: [
      { label: 'Penggalang', nilai: 'Lembaga zakat terdaftar (contoh)', flag: false },
      { label: 'Rekening', nilai: 'Atas nama lembaga', flag: false },
      { label: 'Laporan dana', nilai: 'Laporan tahunan dan audit dipublikasikan', flag: false },
      { label: 'Penyaluran', nilai: 'Daftar program dan wilayah', flag: false },
      { label: 'Ajakan', nilai: 'Tersedia sepanjang tahun', flag: false },
    ] },
  { id: 4, judul: 'Sedekah Subuh Berantai', jawaban: 'curiga',
    penjelasan: 'Disebar lewat pesan berantai dengan tautan pendek, rekening pribadi, dan iming-iming hadiah. Pola klasik penipuan.',
    rows: [
      { label: 'Penggalang', nilai: 'Pesan berantai, pengirim tidak dikenal', flag: true },
      { label: 'Tautan', nilai: 'Link pendek, tujuan tersembunyi', flag: true },
      { label: 'Rekening', nilai: 'Atas nama perorangan', flag: true },
      { label: 'Laporan dana', nilai: 'Hanya tangkapan layar saldo', flag: true },
      { label: 'Ajakan', nilai: '"Sedekah hari ini, dapat hadiah"', flag: true },
    ] },
];

const articles = [
  { id: 1, kategori: 'sah', judul: 'Identitas jelas', isi: 'Penggalang dan lembaganya bisa diverifikasi lewat kanal resmi.' },
  { id: 2, kategori: 'sah', judul: 'Rekening resmi', isi: 'Rekening atas nama lembaga, bukan perorangan.' },
  { id: 3, kategori: 'sah', judul: 'Laporan dana terbuka', isi: 'Ada rincian pemasukan dan penggunaan dana yang bisa dibaca publik.' },
  { id: 4, kategori: 'sah', judul: 'Penyaluran dilaporkan', isi: 'Ada kabar dan bukti penyaluran yang diperbarui berkala.' },
  { id: 5, kategori: 'sah', judul: 'Legalitas lengkap', isi: 'Izin atau badan hukum lembaga bisa dicek.' },
  { id: 6, kategori: 'phishing', judul: 'Domain meniru lembaga', isi: 'Nama tautan mirip lembaga asli, tetapi akhiran atau ejaannya aneh.' },
  { id: 7, kategori: 'phishing', judul: 'Tekanan waktu', isi: 'Kalimat seperti "transfer sekarang atau terlambat" dipakai agar korban tidak sempat berpikir.' },
  { id: 8, kategori: 'phishing', judul: 'Rekening pribadi', isi: 'Donasi diminta ke rekening perorangan tanpa nama lembaga.' },
  { id: 9, kategori: 'phishing', judul: 'Minta data sensitif', isi: 'OTP, PIN, atau kode verifikasi tidak pernah dibutuhkan untuk berdonasi.' },
  { id: 10, kategori: 'phishing', judul: 'Tautan pendek dan berantai', isi: 'Link dipendekkan dan disebar berantai menyembunyikan tujuan sebenarnya.' },
  { id: 11, kategori: 'phishing', judul: 'File APK berkedok donasi', isi: 'Ajakan memasang aplikasi dari luar toko resmi bisa mencuri data atau mengambil alih akun.' },
  { id: 12, kategori: 'phishing', judul: 'Hadiah untuk donatur', isi: 'Iming-iming hadiah, umroh gratis, atau bonus sering dipakai sebagai umpan.' },
];

// ---------- Helper ----------
function paginate(list, page, limit) {
  const p = Math.max(1, parseInt(page) || 1);
  const l = Math.min(20, Math.max(1, parseInt(limit) || 4));
  const pages = Math.max(1, Math.ceil(list.length / l));
  const cur = Math.min(p, pages);
  return { data: list.slice((cur - 1) * l, cur * l), page: cur, pages, total: list.length };
}

// Pembatas laju sederhana (per IP, 40 permintaan per menit).
// Catatan: di serverless, hitungannya per instance, jadi cukup untuk demo.
const hits = new Map();
function limiter(req, res, next) {
  const now = Date.now();
  const arr = (hits.get(req.ip) || []).filter((t) => now - t < 60000);
  arr.push(now);
  hits.set(req.ip, arr);
  if (arr.length > 40) return res.status(429).json({ error: 'Terlalu banyak permintaan. Coba lagi sebentar.' });
  next();
}

// ---------- Route ----------
app.get('/api/campaigns', (req, res) => {
  res.json(paginate(campaigns, req.query.page, req.query.limit || 10));
});

app.get('/api/articles', (req, res) => {
  const k = req.query.kategori;
  const list = k === 'sah' || k === 'phishing' ? articles.filter((a) => a.kategori === k) : articles;
  res.json(paginate(list, req.query.page, req.query.limit));
});

app.post('/api/scan', limiter, async (req, res) => {
  const input = String(req.body?.input ?? '').trim();
  if (!input || input.length > 2000) return res.status(400).json({ error: 'Input kosong atau terlalu panjang (maks 2000 karakter).' });

  const result = scan(input);
  if (!result.links.length && !result.flags.length) {
    return res.status(422).json({ error: 'Tidak ada tautan yang terbaca dan tidak ada pola pesan mencurigakan.' });
  }

  const sb = await safeBrowsing(result.links.map((l) => l.href).filter(Boolean));
  if (sb.matches.length) {
    result.links.forEach((l) => {
      const m = sb.matches.find((x) => x.url === l.href);
      if (m) {
        l.flags.unshift(`Ditandai Google Safe Browsing (${m.type}).`);
        l.score = 100;
        l.level = 'tinggi';
      }
    });
    result.score = 100;
    result.level = 'tinggi';
  }

  res.json({
    data: { ...result, level: levelOf(result.score), safeBrowsing: sb.status },
    disclaimer: 'Bukan jaminan aman. Verifikasi lewat kanal resmi lembaga.',
  });
});

// Di lokal jalan lewat listen; di Vercel cukup mengekspor app.
if (!process.env.VERCEL) {
  app.listen(3001, () => console.log('API jalan di http://localhost:3001'));
}

export default app;