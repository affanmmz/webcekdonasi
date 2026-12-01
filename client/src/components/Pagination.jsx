export default function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  return (
    <div className="pg" role="navigation" aria-label="Halaman">
      <button disabled={page === 1} onClick={() => onChange(page - 1)}>&laquo; Sebelumnya</button>
      {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
        <button key={n} className={n === page ? 'cur' : ''} aria-current={n === page ? 'page' : undefined} onClick={() => onChange(n)}>
          {n}
        </button>
      ))}
      <button disabled={page === pages} onClick={() => onChange(page + 1)}>Berikutnya &raquo;</button>
    </div>
  );
}