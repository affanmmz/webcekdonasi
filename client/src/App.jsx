import { useState } from 'react';
import Home from './pages/Home.jsx';
import Materi from './pages/Materi.jsx';
import Video from './pages/Video.jsx';
import Kuis from './pages/Kuis.jsx';
import Laporan from './pages/Laporan.jsx';
import CekTautan from './pages/CekTautan.jsx';

const PAGES = [
  ['home', 'Beranda'],
  ['materi', 'Materi'],
  ['video', 'Video'],
  ['kuis', 'Kuis'],
  ['laporan', 'Laporan Dana'],
  ['cek', 'Cek Tautan'],
];
const VIEW = { home: Home, materi: Materi, video: Video, kuis: Kuis, laporan: Laporan, cek: CekTautan };

export default function App() {
  const [page, setPage] = useState('home');
  const View = VIEW[page];

  return (
    <div className="app">
      <header className="top">
        <b className="brand" onClick={() => setPage('home')}>Cek Donasi</b>
        <nav>
          {PAGES.map(([id, label]) => (
            <button key={id} className={page === id ? 'on' : ''} onClick={() => setPage(id)}>
              {label}
            </button>
          ))}
        </nav>
      </header>
      <main key={page} className="page">
        <View go={setPage} />
      </main>
      <footer className="foot">
        Prototype edukasi, bukan pengganti verifikasi ke lembaga resmi. &middot; CekDonasi
      </footer>
    </div>
  );
}