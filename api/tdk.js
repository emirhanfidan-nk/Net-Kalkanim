// TDK Güncel Türkçe Sözlük'te madde arar (tarayıcıdan doğrudan erişilemediği için aracı).
module.exports = async (req, res) => {
  const q = String((req.query && req.query.q) || '').trim().toLocaleLowerCase('tr-TR').slice(0, 60);
  if (!q) return res.status(400).json({ error: 'q' });
  try {
    const r = await fetch('https://sozluk.gov.tr/gts?ara=' + encodeURIComponent(q), {
      headers: { 'User-Agent': 'Mozilla/5.0 (NetKalkanim)', Accept: 'application/json' },
      signal: AbortSignal.timeout(6000)
    });
    const j = await r.json();
    const hit = Array.isArray(j) ? j.filter(e => String(e.madde || '').toLocaleLowerCase('tr-TR') === q) : [];
    if (!Array.isArray(j) && !(j && j.error)) throw new Error('beklenmeyen cevap');
    const anlamlar = [];
    hit.forEach(e => (e.anlamlarListe || []).forEach(a => { if (a.anlam) anlamlar.push(String(a.anlam)); }));
    res.setHeader('Cache-Control', 's-maxage=86400');
    res.status(200).json({ found: hit.length > 0, madde: hit.length ? hit[0].madde : null, anlamlar: anlamlar.slice(0, 3) });
  } catch (e) {
    res.status(502).json({ error: 'tdk' });
  }
};
