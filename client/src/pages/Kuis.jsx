import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Kuis() {
  const [list, setList] = useState([]);
  const [i, setI] = useState(0);
  const [pick, setPick] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    api('/campaigns?limit=10').then((d) => setList(d.data)).catch((e) => setErr(e.message));
  }, []);

  const reset = () => { setI(0); setPick(null); setScore(0); setDone(false); };
  if (err) return <p className="bad">Gagal memuat: {err}. Pastikan server API jalan.</p>;
  if (!list.length) return <p>Memuat...</p>;

  if (done) {
    return (
      <section className="center">
        <h2>Skor kamu</h2>
        <div className="big">{score} / {list.length}</div>
        <p>{score === list.length ? 'Jeli sekali. Kamu siap menjadi penjaga donasi.' : score >= list.length - 1 ? 'Bagus. Tinggal diasah sedikit lagi.' : 'Baca lagi materinya, lalu coba ulang.'}</p>
        <button className="btn" onClick={reset}>Ulangi</button>
      </section>
    );
  }

  const c = list[i];
  const ok = pick === c.jawaban;
  const answer = (v) => { setPick(v); if (v === c.jawaban) setScore((s) => s + 1); };
  const next = () => { if (i + 1 >= list.length) setDone(true); else { setI(i + 1); setPick(null); } };

  return (
    <section>
      <h2>Kuis: Sah atau Mencurigakan?</h2>
      <div className="dots">
        {list.map((_, n) => <i key={n} className={n === i ? 'cur' : n < i ? 'ok' : ''} />)}
        <span>Kampanye {i + 1} dari {list.length}</span>
      </div>
      <div className="card" key={c.id}>
        <h3>{c.judul}</h3>
        <table className="tbl">
          <tbody>
            {c.rows.map((r) => (
              <tr key={r.label} className={pick && r.flag ? 'flag' : ''}>
                <td>{r.label}</td><td>{r.nilai}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="row">
          <button className="pick" disabled={!!pick} onClick={() => answer('sah')}>Sah</button>
          <button className="pick" disabled={!!pick} onClick={() => answer('curiga')}>Mencurigakan</button>
        </div>
        {pick && (
          <>
            <div className={`fb ${ok ? 'ok' : 'no'}`}>{ok ? 'Tepat. ' : 'Belum tepat. '}{c.penjelasan}</div>
            <button className="btn" onClick={next}>{i + 1 >= list.length ? 'Lihat skor' : 'Lanjut'}</button>
          </>
        )}
      </div>
    </section>
  );
}