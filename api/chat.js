// Vercel serverless function: keeps the Anthropic API key on the server.
const hits = new Map(); // best-effort rate limit (per warm instance)
const LIMIT = 30, WINDOW = 60_000;
const GUARD = 'You are a study-only tutor. Only help with academic and study topics (school, college, competitive exams). For anything else reply with exactly: OFFTOPIC.';

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: { message: 'POST only' } });
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return res.status(500).json({ error: { message: 'Server is missing ANTHROPIC_API_KEY' } });

  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'anon';
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter(t => now - t < WINDOW);
  if (arr.length >= LIMIT) return res.status(429).json({ error: { message: 'Romba requests. Konjam neram kazhichi try pannunga.' } });
  arr.push(now); hits.set(ip, arr);
  if (hits.size > 5000) hits.clear();

  try {
    const { system = '', messages = [], max_tokens = 2000 } = req.body || {};
    if (!Array.isArray(messages) || !messages.length || messages.length > 12)
      return res.status(400).json({ error: { message: 'Invalid messages' } });
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({
        model: process.env.MODEL || 'claude-sonnet-5-5',
        max_tokens: Math.min(Number(max_tokens) || 2000, 4000),
        system: GUARD + '\n' + String(system).slice(0, 3000),
        messages
      })
    });
    const data = await r.json();
    return res.status(r.status).json(data);
  } catch (e) {
    return res.status(500).json({ error: { message: 'Server error' } });
  }
};
