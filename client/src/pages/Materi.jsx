import { useEffect, useState } from 'react';
import { api } from '../api.js';
import Pagination from '../components/Pagination.jsx';
import DETAIL from '../articlesDetail.js';

const TABS = [['', 'Semua'], ['sah', 'Tanda sah'], ['phishing', 'Ciri phishing']];

export default function Materi() {
  const [kategori, setKategori] = useState('');
  const [page, setPage] = useState(1);
  const [res, setRes] = useState(null);
  const [err, setErr] = useState('');
  const [open, setOpen] = useState(null);

  useEffect(() => {
    setErr('');
    api(`/articles?page=${page}&limit=4&kategori=${kategori}`)
      .then(setRes)
      .catch((e) => setErr(e.message));
  }, [page, kategori]);

  const changePage = (p) => { setPage(p); setOpen(null); };

  return (
    <section>
      <h2>Materi</h2>
      <div className="tabs">
        {TABS.map(([v, l]) => (
          <button key={v} className={kategori === v ? 'on' : ''} onClick={() => { setKategori(v); setPage(1); setOpen(null); }}>
            {l}
          </button>
        ))}
      </div>
      {err && <p className="bad">Gagal memuat: {err}. Pastikan server API jalan.</p>}
      {!res && !err && <p>Memuat...</p>}
      {res && (
        <>
          <div className="grid2" key={`${kategori}-${res.page}`}>
            {res.data.map((a, i) => {
              const d = DETAIL[a.id];
              const isOpen = open === a.id;
              return (
                <article
                  key={a.id}
                  className={`card art ${a.kategori}`}
                  style={{ animationDelay: `${i * 0.07}s`, gridColumn: isOpen ? '1 / -1' : undefined }}
                >
                  <small>{a.kategori === 'sah' ? 'Tanda sah' : 'Ciri phishing'}</small>
                  <h3>{a.judul}</h3>
                  <p>{a.isi}</p>

                  {isOpen && d && (
                    <div style={{ marginTop: 12 }}>
                      {d.p.map((t) => <p key={t} style={{ margin: '0 0 10px' }}>{t}</p>)}
                      <b>Cara mengeceknya</b>
                      <ol style={{ margin: '6px 0 0', paddingLeft: 22 }}>
                        {d.cek.map((c) => <li key={c}>{c}</li>)}
                      </ol>
                    </div>
                  )}

                  {d && (
                    <button
                      className="chip"
                      style={{ marginTop: 12 }}
                      aria-expanded={isOpen}
                      onClick={() => setOpen(isOpen ? null : a.id)}
                    >
                      {isOpen ? 'Tutup' : 'Baca selengkapnya'}
                    </button>
                  )}
                </article>
              );
            })}
          </div>
          <Pagination page={res.page} pages={res.pages} onChange={changePage} />
          <p className="meta">Menampilkan halaman {res.page} dari {res.pages} ({res.total} materi)</p>
        </>
      )}
    </section>
  );
}