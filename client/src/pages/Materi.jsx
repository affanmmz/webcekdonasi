import { useEffect, useState } from 'react';
import { api } from '../api.js';
import Pagination from '../components/Pagination.jsx';

const TABS = [['', 'Semua'], ['sah', 'Tanda sah'], ['phishing', 'Ciri phishing']];

export default function Materi() {
  const [kategori, setKategori] = useState('');
  const [page, setPage] = useState(1);
  const [res, setRes] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    setErr('');
    api(`/articles?page=${page}&limit=4&kategori=${kategori}`)
      .then(setRes)
      .catch((e) => setErr(e.message));
  }, [page, kategori]);

  return (
    <section>
      <h2>Materi</h2>
      <div className="tabs">
        {TABS.map(([v, l]) => (
          <button key={v} className={kategori === v ? 'on' : ''} onClick={() => { setKategori(v); setPage(1); }}>
            {l}
          </button>
        ))}
      </div>
      {err && <p className="bad">Gagal memuat: {err}. Pastikan server API jalan.</p>}
      {!res && !err && <p>Memuat...</p>}
      {res && (
        <>
          <div className="grid2" key={`${kategori}-${res.page}`}>
            {res.data.map((a, i) => (
              <article key={a.id} className={`card art ${a.kategori}`} style={{ animationDelay: `${i * 0.07}s` }}>
                <small>{a.kategori === 'sah' ? 'Tanda sah' : 'Ciri phishing'}</small>
                <h3>{a.judul}</h3>
                <p>{a.isi}</p>
              </article>
            ))}
          </div>
          <Pagination page={res.page} pages={res.pages} onChange={setPage} />
          <p className="meta">Menampilkan halaman {res.page} dari {res.pages} ({res.total} materi)</p>
        </>
      )}
    </section>
  );
}