import { useState } from 'react';

// Semua data di bawah fiktif, hanya untuk latihan. Angka dalam Rp juta.
const REPORTS = [
  {
    id: 'a', judul: 'Renovasi Atap Masjid', penggalang: 'Yayasan (contoh)',
    rekeningLembaga: true, rekening: 'Atas nama yayasan',
    updateRutin: true, update: 'Diperbarui tiap bulan',
    terkumpul: 150,
    items: [
      { nama: 'Material bangunan (semen, kayu, genteng)', jenis: 'salur', jumlah: 80, bukti: 'lengkap' },
      { nama: 'Upah tukang', jenis: 'salur', jumlah: 40, bukti: 'lengkap' },
      { nama: 'Biaya pengelolaan', jenis: 'ops', jumlah: 10, bukti: 'lengkap' },
      { nama: 'Dana tahap berikutnya (masih di rekening yayasan)', jenis: 'saldo', jumlah: 20, bukti: 'lengkap' },
    ],
  },
  {
    id: 'b', judul: 'Bantu Korban Bencana', penggalang: 'Akun tanpa identitas lembaga',
    rekeningLembaga: false, rekening: 'Atas nama perorangan',
    updateRutin: false, update: 'Tidak pernah diperbarui sejak penggalangan dibuka',
    terkumpul: 200,
    items: [
      { nama: 'Bantuan logistik', jenis: 'salur', jumlah: 90, bukti: 'sebagian' },
      { nama: 'Biaya lain-lain', jenis: 'ops', jumlah: 50, bukti: 'tidak' },
    ],
  },
  {
    id: 'c', judul: 'Zakat Online Ramadan', penggalang: 'Lembaga zakat terdaftar (contoh)',
    rekeningLembaga: true, rekening: 'Atas nama lembaga',
    updateRutin: true, update: 'Laporan program tiap bulan, audit tahunan dipublikasikan',
    terkumpul: 300,
    items: [
      { nama: 'Penyaluran program pangan', jenis: 'salur', jumlah: 150, bukti: 'lengkap' },
      { nama: 'Penyaluran program pendidikan', jenis: 'salur', jumlah: 90, bukti: 'lengkap' },
      { nama: 'Operasional dan amil (rincian dipublikasikan)', jenis: 'ops', jumlah: 45, bukti: 'lengkap' },
      { nama: 'Cadangan program berikutnya', jenis: 'saldo', jumlah: 15, bukti: 'lengkap' },
    ],
  },
];

const JENIS = { salur: 'Disalurkan', ops: 'Operasional', saldo: 'Saldo tersisa' };
const BUKTI = { lengkap: 'Lengkap', sebagian: 'Sebagian', tidak: 'Tidak ada' };
const ST = {
  ok: { bg: '#DCEBD3', bd: '#2E6B2E', t: 'Sesuai' },
  warn: { bg: '#FFF1CC', bd: '#B27A00', t: 'Perlu dicek' },
  bad: { bg: '#F6D5D3', bd: '#A11B24', t: 'Janggal' },
  info: { bg: '#EDE4CF', bd: '#4A1220', t: 'Info' },
};

function analisis(r) {
  const sum = (j) => r.items.filter((i) => i.jenis === j).reduce((n, i) => n + i.jumlah, 0);
  const salur = sum('salur'), ops = sum('ops'), saldo = sum('saldo');
  const selisih = r.terkumpul - salur - ops - saldo;
  const tanpa = r.items.filter((i) => i.bukti === 'tidak').length;
  const sebagian = r.items.filter((i) => i.bukti === 'sebagian').length;

  const ind = [];
  ind.push(
    selisih === 0
      ? ['ok', 'Angka cocok', 'Pemasukan sama dengan penyaluran, operasional, dan saldo.']
      : selisih > 0
        ? ['bad', 'Dana belum dijelaskan', `Rp ${selisih} juta belum ada penjelasan penggunaannya.`]
        : ['bad', 'Pengeluaran melebihi pemasukan', 'Total pos pengeluaran lebih besar dari dana terkumpul.']
  );
  ind.push(
    tanpa ? ['bad', 'Bukti pengeluaran', `${tanpa} pos tanpa bukti sama sekali.`]
      : sebagian ? ['warn', 'Bukti pengeluaran', `${sebagian} pos baru dibuktikan sebagian.`]
        : ['ok', 'Bukti pengeluaran', 'Setiap pos punya bukti yang lengkap.']
  );
  ind.push(r.rekeningLembaga ? ['ok', 'Rekening', 'Atas nama lembaga.'] : ['bad', 'Rekening', 'Atas nama perorangan, bukan lembaga.']);
  ind.push(r.updateRutin ? ['ok', 'Pembaruan', r.update + '.'] : ['bad', 'Pembaruan', r.update + '.']);
  ind.push(['info', 'Porsi operasional', `${Math.round((ops / r.terkumpul) * 100)}% dari dana terkumpul. Persentase saja belum cukup untuk menilai: lihat apakah rinciannya ada dan masuk akal.`]);

  const bad = ind.filter((x) => x[0] === 'bad').length;
  const warn = ind.filter((x) => x[0] === 'warn').length;
  const verdict = bad >= 2
    ? ['bad', 'Banyak hal janggal. Jangan transfer sebelum pertanyaan di bawah terjawab.']
    : bad === 1
      ? ['bad', 'Ada hal yang janggal. Minta penjelasan dulu sebelum berdonasi.']
      : warn
        ? ['warn', 'Cukup baik, tetapi ada yang perlu dicek.']
        : ['ok', 'Laporan tampak transparan. Tetap verifikasi lewat kanal resmi.'];

  const q = [];
  if (selisih > 0) q.push(`Ke mana sisa Rp ${selisih} juta? Minta rincian tertulis.`);
  if (tanpa || sebagian) q.push('Bisakah menunjukkan nota atau bukti untuk pos yang belum lengkap?');
  if (!r.rekeningLembaga) q.push('Mengapa donasi diminta ke rekening perorangan, bukan lembaga?');
  if (!r.updateRutin) q.push('Kapan laporan terakhir diperbarui, dan mengapa berhenti?');
  q.push('Cocokkan nama lembaga dan rekening lewat kanal resmi sebelum transfer.');

  return { salur, ops, saldo, selisih, ind, verdict, q };
}

function Contoh() {
  const [id, setId] = useState('a');
  const [checked, setChecked] = useState(false);
  const r = REPORTS.find((x) => x.id === id);
  const a = analisis(r);
  const pct = (n) => `${Math.max(0, (n / r.terkumpul) * 100)}%`;

  return (
    <div>
      <div className="tabs">
        {REPORTS.map((x) => (
          <button key={x.id} className={id === x.id ? 'on' : ''} onClick={() => { setId(x.id); setChecked(false); }}>
            {x.judul}
          </button>
        ))}
      </div>

      <div className="card" key={r.id}>
        <h3>{r.judul}</h3>
        <p style={{ margin: '0 0 12px' }}>
          <b>Penggalang:</b> {r.penggalang} · <b>Rekening:</b> {r.rekening} · <b>Dana terkumpul:</b> Rp {r.terkumpul} juta
        </p>
        <table className="tbl">
          <tbody>
            <tr style={{ fontWeight: 800 }}><td>Pos</td><td>Jenis</td><td>Jumlah</td><td>Bukti</td></tr>
            {r.items.map((i) => (
              <tr key={i.nama} className={checked && i.bukti === 'tidak' ? 'flag' : ''}>
                <td style={{ width: '44%' }}>{i.nama}</td>
                <td>{JENIS[i.jenis]}</td>
                <td>Rp {i.jumlah} juta</td>
                <td>{BUKTI[i.bukti]}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {!checked && (
          <>
            <p className="meta" style={{ textAlign: 'left' }}>Baca laporannya dulu. Menurut lu, ada yang janggal?</p>
            <button className="btn" onClick={() => setChecked(true)}>Periksa laporan ini</button>
          </>
        )}

        {checked && (
          <div className="result">
            <div className="stack" aria-hidden="true">
              <i style={{ width: pct(a.salur), background: '#4A1220' }} />
              <i style={{ width: pct(a.ops), background: '#E8B04A' }} />
              <i style={{ width: pct(a.saldo), background: '#8A7A5C' }} />
              <i style={{ width: pct(a.selisih), background: '#C8202B' }} />
            </div>
            <div className="lg">
              <span><b style={{ background: '#4A1220' }} />Disalurkan</span>
              <span><b style={{ background: '#E8B04A' }} />Operasional</span>
              <span><b style={{ background: '#8A7A5C' }} />Saldo</span>
              <span><b style={{ background: '#C8202B' }} />Belum dijelaskan</span>
            </div>

            <div style={{ display: 'grid', gap: 8, marginTop: 14 }}>
              {a.ind.map(([st, label, teks]) => (
                <div key={label} style={{ background: ST[st].bg, borderLeft: `6px solid ${ST[st].bd}`, borderRadius: 4, padding: '8px 12px' }}>
                  <b>{label}</b> <span style={{ fontSize: 12, fontWeight: 800, color: ST[st].bd }}>· {ST[st].t}</span>
                  <div style={{ fontSize: 14 }}>{teks}</div>
                </div>
              ))}
            </div>

            <div className={`fb ${a.verdict[0] === 'ok' ? 'ok' : 'no'}`}><b>Kesimpulan:</b> {a.verdict[1]}</div>

            <h3 style={{ fontSize: 20, marginTop: 14 }}>Pertanyaan yang bisa lu ajukan</h3>
            <ul style={{ margin: '6px 0 0' }}>{a.q.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
        )}
      </div>
    </div>
  );
}

function Simulasi() {
  const [total, setTotal] = useState(100);
  const [sal, setSal] = useState(60);
  const [ops, setOps] = useState(10);

  const gap = Math.max(0, 100 - sal - ops);
  const over = sal + ops > 100;
  const rp = (p) => `Rp ${((total * p) / 100).toLocaleString('id-ID', { maximumFractionDigits: 1 })} juta`;
  const msg = over
    ? 'Total tersalur dan operasional melebihi dana terkumpul: laporan tidak konsisten.'
    : gap > 0
      ? `${rp(gap)} (${gap}%) belum dijelaskan. Minta rincian ke penggalang sebelum menyumbang.`
      : 'Seluruh dana terjelaskan di angka. Namun angka yang cocok belum berarti laporannya benar: cek juga bukti, rekening, dan pembaruan.';

  return (
    <div className="grid2">
      <div className="card">
        <label>Dana terkumpul (Rp juta)
          <input type="number" min="1" value={total} onChange={(e) => setTotal(Math.max(1, +e.target.value || 1))} />
        </label>
        <label>Tersalur ke penerima: {sal}%
          <input type="range" min="0" max="100" value={sal} onChange={(e) => setSal(+e.target.value)} />
        </label>
        <label>Biaya operasional: {ops}%
          <input type="range" min="0" max="100" value={ops} onChange={(e) => setOps(+e.target.value)} />
        </label>
      </div>
      <div className="card">
        <div className="stack" aria-hidden="true">
          <i style={{ width: `${Math.min(sal, 100)}%`, background: '#4A1220' }} />
          <i style={{ width: `${Math.min(ops, 100 - Math.min(sal, 100))}%`, background: '#E8B04A' }} />
          <i style={{ width: `${gap}%`, background: '#C8202B' }} />
        </div>
        <div className="lg">
          <span><b style={{ background: '#4A1220' }} />Tersalur</span>
          <span><b style={{ background: '#E8B04A' }} />Operasional</span>
          <span><b style={{ background: '#C8202B' }} />Belum dijelaskan</span>
        </div>
        <div className={`fb ${over || gap > 0 ? 'no' : 'ok'}`} role="status">{msg}</div>
      </div>
    </div>
  );
}

export default function Laporan() {
  const [tab, setTab] = useState('contoh');
  return (
    <section>
      <h2>Baca Laporan Dana</h2>
      <p className="sub">
        Latihan membaca laporan penggunaan dana. Semua data di sini fiktif. Pelajari contoh laporan, lalu coba simulasi sendiri.
      </p>
      <div className="tabs">
        <button className={tab === 'contoh' ? 'on' : ''} onClick={() => setTab('contoh')}>Contoh laporan</button>
        <button className={tab === 'sim' ? 'on' : ''} onClick={() => setTab('sim')}>Simulasi sendiri</button>
      </div>
      {tab === 'contoh' ? <Contoh /> : <Simulasi />}
    </section>
  );
}