// Analisis hanya pada TEKS tautan/pesan. Server tidak pernah membuka URL tujuan (menghindari SSRF).

const BAD_TLD = ['top', 'xyz', 'icu', 'click', 'buzz', 'cc', 'site', 'online', 'live', 'shop', 'vip', 'cfd'];
const SHORT = ['bit.ly', 'tinyurl.com', 's.id', 't.co', 'cutt.ly', 'shorturl.at', 'is.gd', 'rb.gy'];
const WORDS = ['bayar-sekarang', 'transfer-sekarang', 'verifikasi', 'otp', 'login', 'klaim', 'hadiah'];
const DANGER_EXT = ['apk', 'exe', 'scr', 'bat', 'msi', 'zip', 'rar', 'jar', 'vbs', 'ps1'];

// Domain lembaga/platform donasi sebagai acuan deteksi tiruan.
// Daftar ini contoh untuk demo; verifikasi lagi sebelum dipakai serius.
const KNOWN = ['baznas.go.id', 'kitabisa.com', 'dompetdhuafa.org', 'rumahzakat.org', 'lazismu.org'];
const BRANDS = ['baznas', 'kitabisa', 'dompetdhuafa', 'rumahzakat', 'lazismu'];
const SLD = ['go.id', 'co.id', 'or.id', 'ac.id', 'sch.id', 'web.id', 'my.id'];

function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

function registrable(host) {
  const p = host.split('.');
  const last2 = p.slice(-2).join('.');
  return SLD.includes(last2) ? p.slice(-3).join('.') : last2;
}

export function levelOf(score) {
  return score === 0 ? 'rendah' : score < 35 ? 'sedang' : 'tinggi';
}

export function analyzeUrl(raw) {
  const s = raw.trim();
  if (/^(javascript|data|vbscript|file|blob):/i.test(s)) {
    return { url: s.slice(0, 80), href: null, host: '-', score: 100, level: 'tinggi', flags: ['Skema tautan berbahaya (bukan http/https).'] };
  }
  let u;
  try { u = new URL(/^https?:\/\//i.test(s) ? s : 'https://' + s); } catch { return null; }
  if (!u.hostname.includes('.')) return null;

  const host = u.hostname.toLowerCase();
  const tld = host.split('.').pop();
  const path = (u.pathname + u.search).toLowerCase();
  const f = [];
  const add = (t, w) => f.push({ t, w });

  if (u.protocol === 'http:') add('Tidak memakai HTTPS.', 10);
  if (BAD_TLD.includes(tld)) add(`Akhiran ".${tld}" sering dipakai situs sekali pakai.`, 15);
  if (SHORT.includes(host)) add('Tautan dipendekkan, tujuan asli tersembunyi.', 15);
  if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) add('Memakai alamat IP, bukan nama domain.', 25);
  if ((host.match(/-/g) || []).length >= 3) add('Domain penuh tanda hubung, pola meniru nama lembaga.', 10);
  if (host.includes('xn--')) add('Domain memakai karakter mirip huruf biasa (punycode).', 25);
  if (s.includes('@')) add('Ada karakter "@" yang bisa menyamarkan tujuan asli.', 25);
  if (host.split('.').length > 4) add('Terlalu banyak subdomain.', 10);
  if (u.port) add(`Memakai port tidak lazim (${u.port}).`, 10);
  if ((s.match(/%[0-9a-f]{2}/gi) || []).length >= 4) add('Banyak karakter terenkode, mungkin menyamarkan isi tautan.', 10);
  if (s.length > 120) add('Tautan sangat panjang.', 5);
  WORDS.forEach((w) => { if (path.includes(w)) add(`Jalur memuat kata pemancing: "${w}".`, 10); });

  const ext = u.pathname.includes('.') ? u.pathname.split('.').pop().toLowerCase() : '';
  if (DANGER_EXT.includes(ext)) add(`Mengarah ke file ".${ext}". File seperti ini sering dipakai menyebar malware.`, 40);

  // Tiruan lembaga
  const isKnown = KNOWN.some((k) => host === k || host.endsWith('.' + k));
  if (!isKnown) {
    const reg = registrable(host);
    const near = KNOWN.find((k) => lev(reg, k) > 0 && lev(reg, k) <= 2);
    if (near) add(`Domain "${reg}" sangat mirip "${near}" (kemungkinan tiruan).`, 35);
    else if (BRANDS.some((b) => host.includes(b))) add('Nama lembaga dicatut di domain yang bukan milik lembaga tersebut.', 35);
  }

  const score = Math.min(100, f.reduce((n, x) => n + x.w, 0));
  return { url: s.slice(0, 100), href: u.href, host, score, level: levelOf(score), flags: f.map((x) => x.t) };
}

const RULES = [
  [/\b(otp|pin|kode verifikasi|kode sms|kata sandi|password)\b/i, 40, 'Meminta OTP, PIN, atau kata sandi. Donasi tidak pernah membutuhkannya.'],
  [/\.apk\b|\b(install|pasang|unduh|download)\b.{0,30}\b(apk|aplikasi)\b/i, 30, 'Meminta memasang aplikasi (APK) dari luar toko resmi.'],
  [/\b(hadiah|undian|menang|umroh gratis|bonus)\b/i, 20, 'Menjanjikan hadiah atau bonus sebagai pancingan.'],
  [/\brekening pribadi\b/i, 20, 'Menyebut donasi ke rekening pribadi.'],
  [/\b(sekarang juga|hari ini terakhir|terakhir|segera|buruan|batas waktu|24 jam)\b/i, 15, 'Memberi tekanan waktu agar korban tidak sempat berpikir.'],
  [/\b(sebarkan|forward|teruskan|bagikan ke)\b/i, 10, 'Pola pesan berantai.'],
  [/\b(jangan (kasih tahu|beritahu)|rahasia)\b/i, 10, 'Meminta dirahasiakan dari orang lain.'],
];

export function analyzeText(text) {
  const flags = [];
  let score = 0;
  for (const [re, w, msg] of RULES) if (re.test(text)) { flags.push(msg); score += w; }
  return { flags, score: Math.min(100, score) };
}

export function extractLinks(text) {
  const re = /(?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/[^\s,;)]*)?/gi;
  return [...new Set(text.match(re) || [])].slice(0, 5);
}

export function scan(input) {
  const text = input.trim();
  const single = !/\s/.test(text);
  const links = (single ? [text] : extractLinks(text)).map(analyzeUrl).filter(Boolean);
  const t = single ? { flags: [], score: 0 } : analyzeText(text);
  const maxLink = links.reduce((m, l) => Math.max(m, l.score), 0);
  const score = Math.min(100, t.score + maxLink);
  return { mode: single ? 'url' : 'teks', score, level: levelOf(score), flags: t.flags, links };
}

// Opsional: Google Safe Browsing (butuh API key). URL yang dicek dikirim ke Google.
export async function safeBrowsing(urls) {
  const key = process.env.GOOGLE_SAFE_BROWSING_KEY;
  if (!key) return { status: 'nonaktif', matches: [] };
  if (!urls.length) return { status: 'aktif', matches: [] };
  try {
    const r = await fetch(`https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${encodeURIComponent(key)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        client: { clientId: 'kurasi-amal-prototype', clientVersion: '0.1' },
        threatInfo: {
          threatTypes: ['MALWARE', 'SOCIAL_ENGINEERING', 'UNWANTED_SOFTWARE', 'POTENTIALLY_HARMFUL_APPLICATION'],
          platformTypes: ['ANY_PLATFORM'],
          threatEntryTypes: ['URL'],
          threatEntries: urls.map((url) => ({ url })),
        },
      }),
    });
    if (!r.ok) {
      const body = await r.text();
      console.error('[SafeBrowsing] HTTP', r.status, body.slice(0, 500));
      return { status: 'gagal', matches: [] };
    }
    const d = await r.json();
    return { status: 'aktif', matches: (d.matches || []).map((m) => ({ url: m.threat.url, type: m.threatType })) };
  } catch (e) {
    console.error('[SafeBrowsing] error:', e.cause?.code || e.name, e.message);
    return { status: 'gagal', matches: [] };
  }
}