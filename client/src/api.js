export async function api(path, options) {
  const res = await fetch('/api' + path, options);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || 'Terjadi kesalahan');
  return body;
}