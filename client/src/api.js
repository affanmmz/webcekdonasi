// Lokal: pakai proxy Vite ('/api'). Deploy: isi VITE_API_URL, misalnya https://webcekdonasi-api.vercel.app/api
const BASE = import.meta.env.VITE_API_URL || '/api';

export async function api(path, options) {
  const res = await fetch(BASE + path, options);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || 'Terjadi kesalahan');
  return body;
}