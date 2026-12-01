export default function Home({ go }) {
  const cards = [
    ['materi', 'Materi', 'Pelajari 5 tanda kampanye sah dan ciri phishing donasi.'],
    ['kuis', 'Kuis', 'Latihan menilai kampanye: sah atau mencurigakan?'],
    ['laporan', 'Laporan Dana', 'Simulasi membaca dana terkumpul, tersalur, dan operasional.'],
    ['cek', 'Cek Tautan', 'Periksa tautan donasi yang kamu terima.'],
  ];
  return (
    <div className="home">
      <div className="hero">
        <span className="tag">Prototype &middot; Literasi Digital</span>
        <h1>Donasi<br />atau<br />Jebakan?</h1>
        <p className="lead">Platform Kurasi Amal &amp; Edukasi Penipuan Donasi Digital</p>
        <p>Belajar mengenali kampanye donasi online yang sah, membaca transparansi dana amal, dan mewaspadai tautan phishing berkedok sedekah atau donasi masjid.</p>
      </div>
      <div className="grid4">
        {cards.map(([id, t, d], i) => (
          <button key={id} className="tile" style={{ animationDelay: `${i * 0.08}s` }} onClick={() => go(id)}>
            <h3>{t}</h3>
            <span>{d}</span>
          </button>
        ))}
      </div>
    </div>
  );
}