import { useEffect, useState } from 'react';
import VIDEOS from '../videos.js';
import Pagination from '../components/Pagination.jsx';

const KATEGORI = ['Semua', 'Donasi Online', 'Phishing', 'Transparansi Dana', 'Literasi Digital'];
const PER_PAGE = 6;

const ytLink = (v) =>
  v.youtubeId
    ? `https://www.youtube.com/watch?v=${v.youtubeId}`
    : `https://www.youtube.com/results?search_query=${encodeURIComponent(`${v.judul} ${v.sumber}`)}`;

function Thumb({ v }) {
  const [bad, setBad] = useState(false);
  if (v.youtubeId && !bad) {
    return (
      <img
        src={`https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`}
        alt=""
        onError={() => setBad(true)}
        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
      />
    );
  }
  return (
    <div style={{ width: '100%', height: '100%', background: '#4A1220', color: '#E8B04A', display: 'flex', alignItems: 'flex-end', padding: 12, fontFamily: "'Anton',Impact,sans-serif", textTransform: 'uppercase', fontSize: 18, lineHeight: 1.1 }}>
      {v.kategori}
    </div>
  );
}

export default function Video() {
  const [q, setQ] = useState('');
  const [kat, setKat] = useState('Semua');
  const [page, setPage] = useState(1);
  const [active, setActive] = useState(null);

  const list = VIDEOS.filter((v) => {
    const okKat = kat === 'Semua' || v.kategori === kat;
    const t = `${v.judul} ${v.sumber} ${v.kategori}`.toLowerCase();
    return okKat && t.includes(q.trim().toLowerCase());
  });
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const cur = Math.min(page, pages);
  const shown = list.slice((cur - 1) * PER_PAGE, cur * PER_PAGE);

  useEffect(() => {
    if (!active) return;
    const onKey = (e) => { if (e.key === 'Escape') setActive(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active]);

  const play = (v) => {
    if (v.youtubeId) setActive(v);
    else window.open(ytLink(v), '_blank', 'noopener,noreferrer');
  };

  return (
    <section>
      <h2>Video Edukasi</h2>
      <p className="sub">Tayangan berita dan edukasi tentang penipuan donasi digital. Video diputar dari YouTube.</p>

      <label className="sr" htmlFor="cari-video">Cari video</label>
      <input
        id="cari-video"
        placeholder="Cari video..."
        value={q}
        onChange={(e) => { setQ(e.target.value); setPage(1); }}
        style={{ width: '100%', padding: 12, border: '3px solid #1E0A10', borderRadius: 24, background: '#fff', marginBottom: 12 }}
      />

      <div className="tabs">
        {KATEGORI.map((k) => (
          <button key={k} className={kat === k ? 'on' : ''} onClick={() => { setKat(k); setPage(1); }}>{k}</button>
        ))}
      </div>

      {shown.length === 0 && <p>Tidak ada video yang cocok dengan pencarian kamu.</p>}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: 16 }}>
        {shown.map((v, i) => (
          <article key={v.id} className="card" style={{ padding: 0, overflow: 'hidden', animation: `in .45s ${i * 0.07}s both` }}>
            <button
              onClick={() => play(v)}
              aria-label={`Putar video: ${v.judul}`}
              style={{ position: 'relative', display: 'block', width: '100%', aspectRatio: '16 / 9', padding: 0, border: 0, background: '#1E0A10', overflow: 'hidden' }}
            >
              <Thumb v={v} />
              <span aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ width: 56, height: 56, borderRadius: '50%', background: 'rgba(243,233,210,.95)', color: '#C8202B', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, paddingLeft: 4 }}>▶</span>
              </span>
            </button>
            <div style={{ padding: 16 }}>
              <h3 style={{ fontSize: 20, textTransform: 'none', fontFamily: "'Inter',Arial,sans-serif", fontWeight: 800, lineHeight: 1.3 }}>{v.judul}</h3>
              <p style={{ margin: '6px 0 10px', fontSize: 14, opacity: 0.8 }}>{v.kategori} · {v.sumber}</p>
              <button className="chip" onClick={() => play(v)}>Tonton →</button>
            </div>
          </article>
        ))}
      </div>

      <Pagination page={cur} pages={pages} onChange={setPage} />
      <p className="meta">{list.length} video ditemukan</p>

      {active && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={active.judul}
          onClick={() => setActive(null)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(30,10,16,.85)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
        >
          <div onClick={(e) => e.stopPropagation()} style={{ width: 'min(900px,100%)', background: '#1E0A10', borderRadius: 8, padding: 12 }}>
            <div style={{ position: 'relative', paddingTop: '56.25%' }}>
              <iframe
                title={active.judul}
                src={`https://www.youtube-nocookie.com/embed/${active.youtubeId}?autoplay=1&rel=0`}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginTop: 10, color: '#F3E9D2' }}>
              <span style={{ fontWeight: 600 }}>{active.judul}</span>
              <span style={{ display: 'flex', gap: 8 }}>
                <a href={ytLink(active)} target="_blank" rel="noopener noreferrer" style={{ color: '#E8B04A', fontWeight: 600 }}>Buka di YouTube</a>
                <button className="btn" style={{ marginTop: 0, padding: '8px 16px' }} onClick={() => setActive(null)}>Tutup</button>
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}