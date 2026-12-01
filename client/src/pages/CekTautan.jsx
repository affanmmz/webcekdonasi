import { useEffect, useState } from 'react';
import { api } from '../api.js';

const SAMPLES = [
  ['Tautan masjid', 'http://donasi-masjid-nurul-iman-resmi.top/bayar-sekarang'],
  ['Domain tiruan', 'https://kitabisa.co/donasi-darurat'],
  ['File APK', 'https://sedekah-online.xyz/donasi-resmi.apk'],
  ['Pesan berantai', 'Assalamualaikum, sedekah subuh hari ini terakhir! Transfer sekarang ke rekening pribadi, dapat hadiah umroh. Klik http://bit.ly/sedekah-subuh-hadiah lalu kirim kode OTP untuk verifikasi. Sebarkan ke 10 grup.'],
  ['Tautan biasa', 'https://yayasan-contoh.or.id/donasi'],
];
const COLOR = { rendah: '#2E6B2E', sedang: '#B27A00', tinggi: '#A11B24' };
const LABEL = { rendah: 'Tidak ada tanda mencolok', sedang: 'Risiko sedang', tinggi: 'Risiko tinggi' };
const SB = {
  aktif: 'Google Safe Browsing: aktif',
  nonaktif: 'Google Safe Browsing: tidak diaktifkan (hanya pemeriksaan aturan)',
  gagal: 'Google Safe Browsing: gagal dihubungi (hanya pemeriksaan aturan)',
};

export default function CekTautan() {
  const [input, setInput] = useState('');
  const [res, setRes] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!input.trim()) { setRes(null); setErr(''); return; }
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      api('/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input }),
        signal: ctrl.signal,
      })
        .then((d) => { setRes(d); setErr(''); })
        .catch((e) => { if (e.name !== 'AbortError') { setRes(null); setErr(e.message); } });
    }, 500);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [input]);

  const r = res?.data;
  const total = r ? r.links.reduce((n, l) => n + l.flags.length, r.flags.length) : 0;

  return (
    <section>
      <h2>Pindai Tautan dan Pesan</h2>
      <p className="sub">Tempel satu tautan atau seluruh pesan berantai. Server hanya membaca teksnya, tidak pernah membuka tautan tujuan.</p>
      <div className="card">
        <label className="sr" htmlFor="u">Tautan atau pesan</label>
        <textarea
          id="u"
          rows={4}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={2000}
          placeholder="Contoh: https://donasi-masjid-nurul-iman.top/bayar-sekarang, atau tempel isi pesan yang kamu terima"
          style={{ width: '100%', padding: 11, border: '3px solid #1E0A10', borderRadius: 4, fontFamily: "'Courier New',monospace", fontSize: 15, resize: 'vertical', background: '#fff' }}
        />
        <div className="chips">
          <span>Coba contoh:</span>
          {SAMPLES.map(([l, v]) => <button key={l} className="chip" onClick={() => setInput(v)}>{l}</button>)}
        </div>
        {err && <p className="bad">{err}</p>}
        {r && (
          <div className="result" role="status">
            <div className="meter"><i style={{ width: `${Math.max(r.score, 6)}%`, background: COLOR[r.level] }} /></div>
            <div className="lv" style={{ color: COLOR[r.level] }}>
              {LABEL[r.level]} · skor {r.score}/100{total > 0 && ` · ${total} tanda`}
            </div>

            {r.flags.length > 0 && (
              <div style={{ marginTop: 10 }}>
                <b>Pola pada isi pesan</b>
                <ul>{r.flags.map((f) => <li key={f}>{f}</li>)}</ul>
              </div>
            )}

            {r.links.map((l) => (
              <div key={l.url} style={{ marginTop: 10, padding: '10px 12px', background: '#fff', borderLeft: `6px solid ${COLOR[l.level]}`, borderRadius: 4 }}>
                <div style={{ fontFamily: "'Courier New',monospace", fontSize: 14, wordBreak: 'break-all' }}>{l.url}</div>
                <div style={{ fontWeight: 800, color: COLOR[l.level] }}>{LABEL[l.level]} (skor {l.score})</div>
                {l.flags.length > 0
                  ? <ul style={{ margin: '4px 0 0' }}>{l.flags.map((f) => <li key={f}>{f}</li>)}</ul>
                  : <span style={{ fontSize: 14 }}>Tidak ada tanda mencolok pada tautan ini.</span>}
              </div>
            ))}

            <p className="meta">{SB[r.safeBrowsing]}</p>
            <p className="meta">{res.disclaimer}</p>
          </div>
        )}
      </div>
    </section>
  );
}