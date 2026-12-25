// POST /api/contact — validates the form and sends it to your inbox over SMTP.
// Credentials come from environment variables (see .env.example); nothing is exposed to the browser.
import nodemailer from 'nodemailer';

const MAX_BODY = 20_000;
const LIMITS = { name: 80, email: 120, message: 4000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// simple in-memory rate limit: 5 messages per IP per hour
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map();

const limited = (ip) => {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
};

let transporter;
const getTransporter = () => {
  if (transporter) return transporter;
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null;
  const port = Number(SMTP_PORT) || 587;
  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465, // 465 = implicit TLS, 587 = STARTTLS
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  return transporter;
};

const send = (res, status, body) => {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
};

const readJson = (req) =>
  new Promise((resolve, reject) => {
    // Vercel parses the body before the handler runs; reading req.body throws on bad JSON
    if (req.body !== undefined) {
      resolve(typeof req.body === 'object' && req.body ? req.body : {});
      return;
    }

    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY) {
        reject(new Error('too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new Error('bad json'));
      }
    });
    req.on('error', reject);
  });

const oneLine = (value) => String(value ?? '').replace(/[\r\n]+/g, ' ').trim();

export async function handleContact(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, { error: 'Method not allowed' });
  }

  let data;
  try {
    data = await readJson(req);
  } catch {
    return send(res, 400, { error: 'Invalid request' });
  }

  // hidden "website" field: real people leave it empty, bots fill it. Pretend success.
  if (data.website) return send(res, 200, { ok: true });

  const name = oneLine(data.name);
  const email = oneLine(data.email);
  const message = String(data.message ?? '').trim();

  if (!name || name.length > LIMITS.name) return send(res, 422, { error: 'Please add your name.' });
  if (!EMAIL_RE.test(email) || email.length > LIMITS.email) return send(res, 422, { error: 'That email doesn’t look right.' });
  if (!message || message.length > LIMITS.message) return send(res, 422, { error: 'Write a message (up to 4000 characters).' });

  const ip = req.headers['x-forwarded-for']?.toString().split(',')[0].trim() || req.socket.remoteAddress || 'unknown';
  if (limited(ip)) return send(res, 429, { error: 'Too many messages — try again later.' });

  const mailer = getTransporter();
  const to = process.env.MAIL_TO || process.env.SMTP_USER;
  if (!mailer || !to) {
    console.error('[contact] SMTP is not configured — set SMTP_HOST, SMTP_USER, SMTP_PASS in .env');
    return send(res, 500, { error: 'Mail isn’t set up yet.' });
  }

  try {
    await mailer.sendMail({
      from: `"${name.replace(/"/g, "'")} via portfolio" <${process.env.SMTP_USER}>`, // most SMTP providers only allow sending from your own address
      to,
      replyTo: `"${name.replace(/"/g, "'")}" <${email}>`,
      subject: `Portfolio message from ${name}`,
      text: `${message}\n\n—\n${name} <${email}>`,
    });
    return send(res, 200, { ok: true });
  } catch (error) {
    console.error('[contact] send failed:', error);
    return send(res, 502, { error: 'Couldn’t send that. Please try again, or email me directly.' });
  }
}
