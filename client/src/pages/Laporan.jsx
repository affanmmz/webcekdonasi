import { useState } from 'react';

export default function Laporan() {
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
      : 'Seluruh dana terjelaskan di laporan.';

  return (
    <section>
      <h2>Baca Laporan Dana</h2>
      <p className="sub">Geser angkanya dan lihat berapa dana yang belum dijelaskan. Angka di sini hanya simulasi.</p>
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
    </section>
  );
}