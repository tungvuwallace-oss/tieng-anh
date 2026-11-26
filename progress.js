// Lưu & đọc tiến độ học của 2 bé (BIG BEAR, APPLE) trong Upstash Redis.
// Vercel tự điền biến môi trường khi bạn kết nối Upstash for Redis vào project:
//   KV_REST_API_URL + KV_REST_API_TOKEN  (hoặc UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN)
// Tùy chọn: APP_PIN — nếu đặt, mọi lần đọc/ghi phải gửi kèm đúng mã PIN.

const USERS = ['bigbear', 'apple'];
const MAX_BYTES = 300 * 1024;

function readBody(req) {
  return new Promise((resolve, reject) => {
    if (req.body !== undefined) {
      return resolve(typeof req.body === 'string' ? req.body : JSON.stringify(req.body));
    }
    let data = '';
    req.on('data', (c) => {
      data += c;
      if (data.length > MAX_BYTES) reject(new Error('too_large'));
    });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    return res.status(503).json({ error: 'storage_not_configured' });
  }

  const pin = process.env.APP_PIN;
  if (pin && req.headers['x-app-pin'] !== pin) {
    return res.status(401).json({ error: 'pin_required' });
  }

  const user = String((req.query && req.query.user) || '').toLowerCase();
  if (!USERS.includes(user)) {
    return res.status(400).json({ error: 'unknown_user' });
  }
  const key = 'behoc:progress:' + user;
  const auth = { Authorization: 'Bearer ' + token };

  try {
    if (req.method === 'GET') {
      const r = await fetch(url + '/get/' + encodeURIComponent(key), { headers: auth });
      if (!r.ok) return res.status(502).json({ error: 'storage_error' });
      const j = await r.json();
      let data = null;
      try { data = j.result ? JSON.parse(j.result) : null; } catch (e) { data = null; }
      return res.status(200).json({ user, data });
    }

    if (req.method === 'PUT' || req.method === 'POST') {
      const raw = await readBody(req);
      if (raw.length > MAX_BYTES) return res.status(413).json({ error: 'too_large' });
      let data;
      try { data = JSON.parse(raw); } catch (e) { return res.status(400).json({ error: 'bad_json' }); }
      if (!data || data.v !== 1 || typeof data !== 'object') {
        return res.status(400).json({ error: 'bad_shape' });
      }
      const r = await fetch(url + '/set/' + encodeURIComponent(key), {
        method: 'POST',
        headers: auth,
        body: JSON.stringify(data),
      });
      if (!r.ok) return res.status(502).json({ error: 'storage_error' });
      return res.status(200).json({ ok: true, updated: data.updated || null });
    }

    res.setHeader('Allow', 'GET, PUT');
    return res.status(405).json({ error: 'method_not_allowed' });
  } catch (e) {
    const tooLarge = e && e.message === 'too_large';
    return res.status(tooLarge ? 413 : 500).json({ error: tooLarge ? 'too_large' : 'server_error' });
  }
};
