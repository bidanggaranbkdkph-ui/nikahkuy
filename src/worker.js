/**
 * NIKAHKUY — Cloudflare Pages (_worker.js) + D1 SQLite (+ opsional R2)
 * ---------------------------------------------------------------------
 * Siap dipakai langsung lewat Cloudflare Pages Direct Upload (drag & drop ZIP).
 * - Binding wajib di Cloudflare Dashboard: D1 Database dengan Variable name `DB`.
 * - Binding opsional: R2 Bucket dengan Variable name `MEDIA` (tanpa R2, foto & MP3 tetap tersimpan otomatis di D1 SQLite via chunk).
 * - Tabel D1 dibuat otomatis saat pertama kali diakses.
 * - Akun pertama yang mendaftar otomatis menjadi ADMIN.
 */

const APP_VERSION = '2.0.0-cf-d1';
const SESSION_DAYS = 30;
const UNLIMITED = -1;
const CHUNK_BYTES = 512 * 1024; // 512 KB per chunk di D1 agar aman di bawah batas baris 1 MB

const RESERVED_SLUGS = [
  'undangan', 'builder', 'dashboard', 'index', 'assets', 'api', 'admin',
  'media', 'login', 'harga', 'masuk', 'daftar', 'exec', 'dev', 'demo',
  '_preview', 'app.js', 'app.css', 'inv.css', 'favicon.ico', 'favicon.svg',
  'robots.txt', 'schema.sql',
];
const FREE_THEMES = [
  'sakura-blush', 'rustic-sage', 'minimal-mono', 'ocean-breeze',
  'golden-hour', 'pastel-tulip', 'linen-minimalis',
];

const DEFAULT_SETTINGS = {
  brandName: 'nikahkuy',
  tagline: 'Undangan Pernikahan Digital',
  publicBaseUrl: '',
  adminWhatsApp: '6282281661514',
  gopayNumber: '082281661514',
  gopayName: '',
  qrisPayload: '00020101021126610014COM.GO-JEK.WWW01189360091432232720160210G2232720160303UMI51440014ID.CO.QRIS.WWW0215ID10266456500150303UMI5204573453033605802ID5915Aplikasi Wirdan6008BENGKULU61053811962070703A01630403C7',
  qrisDynamic: true,
  uniqueCode: true,
  uniqueCodeMax: 299,
  paymentExpiryHours: 24,
  paymentNote: 'Bayar tepat sesuai nominal (termasuk kode unik), lalu unggah bukti pembayaran. Paket aktif setelah diverifikasi admin, biasanya kurang dari 1 jam.',
  allowRegistration: true,
  maxFreeInvitations: 1,
  announcement: '',
  contactName: 'wiradiansyah',
  contactWhatsApp: '082281661514',
  contactEmail: 'wiradiansyahwira@gmail.com',
  footerNote: 'Hak cipta dilindungi undang-undang.',
  reviewsEnabled: true,
  reviewModeration: false,
  visitLogEnabled: true,
  visitRetentionDays: 180,
};

function features_(o) {
  return Object.assign({
    premiumThemes: false, customMusic: false, removeWatermark: false,
    hdGallery: false, loveStory: false, analytics: false, whiteLabel: false,
    maxGallery: 4, maxGuests: 30, maxInvitations: 1,
  }, o || {});
}

const GOLD_FEATURES = {
  premiumThemes: true, customMusic: true, removeWatermark: true,
  hdGallery: true, loveStory: true, analytics: true, maxGallery: 40, maxGuests: UNLIMITED,
};

const DEFAULT_PLANS = {
  free: { id: 'free', target: 'b2c', name: 'Gratis', price: 0, period: 'aktif 3 hari', durationDays: 3, active: true, badge: '', blurb: 'Coba semua dasar fitur, cocok untuk uji tampilan.', features: features_() },
  silver: { id: 'silver', target: 'b2c', name: 'Silver', price: 79000, period: 'aktif 3 bulan', durationDays: 90, active: true, badge: '', blurb: 'Semua tema premium, musik sendiri, tanpa watermark.', features: features_({ premiumThemes: true, customMusic: true, removeWatermark: true, loveStory: true, maxGallery: 15, maxGuests: 500 }) },
  gold: { id: 'gold', target: 'b2c', name: 'Gold', price: 149000, period: 'aktif 1 tahun', durationDays: 365, active: true, badge: 'Terlaris', blurb: 'Galeri HD, tamu tanpa batas, analitik pengunjung.', features: features_(GOLD_FEATURES) },
  vendor_starter: { id: 'vendor_starter', target: 'b2b', name: 'Vendor Starter', price: 299000, period: 'per bulan', durationDays: 30, active: true, badge: '', blurb: 'Untuk WO/reseller yang baru mulai: 15 undangan aktif per bulan.', features: features_(Object.assign({}, GOLD_FEATURES, { maxInvitations: 15 })) },
  vendor_pro: { id: 'vendor_pro', target: 'b2b', name: 'Vendor Pro', price: 599000, period: 'per bulan', durationDays: 30, active: true, badge: 'White-label', blurb: 'Undangan tanpa batas + white-label dengan merek Anda sendiri.', features: features_(Object.assign({}, GOLD_FEATURES, { maxInvitations: UNLIMITED, whiteLabel: true })) },
};

const FEATURE_KEYS = ['premiumThemes', 'customMusic', 'removeWatermark', 'hdGallery', 'loveStory', 'analytics', 'whiteLabel'];
const LIMIT_KEYS = ['maxGallery', 'maxGuests', 'maxInvitations'];
const MEDIA_LIMITS = { image: 450 * 1024, audio: 5 * 1024 * 1024 + 4096, proof: 700 * 1024 };
const PROTECTED = ['id', 'userId', 'slug', 'status', 'plan', 'planExpiresAt', 'createdAt', 'updatedAt', 'publishedAt'];
const VISIT_PAGES = ['home', 'masuk', 'dashboard', 'builder', 'admin', 'demo', 'invite'];
const VISIT_LABEL = { home: 'Beranda', masuk: 'Masuk / daftar', dashboard: 'Dashboard', builder: 'Builder', admin: 'Panel admin', demo: 'Demo tema', invite: 'Undangan tamu' };
const BOT_UA_ = /bot|crawl|spider|slurp|headless|lighthouse|pingdom|facebookexternalhit|whatsapp\/|telegrambot|preview/i;
const REVIEW_PAGE = 8;

// =============================================================================
// SCHEMA D1 SQLITE (otomatis dibuat saat pertama kali diakses)
// =============================================================================
const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL DEFAULT '',
    role TEXT NOT NULL DEFAULT 'user',
    status TEXT NOT NULL DEFAULT 'active',
    pass_hash TEXT NOT NULL,
    salt TEXT NOT NULL,
    vendor_plan TEXT NOT NULL DEFAULT '',
    vendor_expires_at INTEGER NOT NULL DEFAULT 0,
    brand_name TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL DEFAULT '',
    created_at INTEGER NOT NULL,
    last_login_at INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    expires_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id)`,
  `CREATE TABLE IF NOT EXISTS invitations (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft',
    plan TEXT NOT NULL DEFAULT 'free',
    plan_expires_at INTEGER NOT NULL DEFAULT 0,
    theme_id TEXT NOT NULL DEFAULT 'sakura-blush',
    names TEXT NOT NULL DEFAULT '',
    data TEXT NOT NULL DEFAULT '{}',
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    published_at INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE INDEX IF NOT EXISTS idx_inv_user ON invitations(user_id)`,
  `CREATE TABLE IF NOT EXISTS rsvps (
    id TEXT PRIMARY KEY,
    invitation_id TEXT NOT NULL,
    name TEXT NOT NULL,
    attendance TEXT NOT NULL DEFAULT 'hadir',
    pax INTEGER NOT NULL DEFAULT 1,
    message TEXT NOT NULL DEFAULT '',
    at INTEGER NOT NULL,
    hidden INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE INDEX IF NOT EXISTS idx_rsvps_inv ON rsvps(invitation_id, at DESC)`,
  `CREATE TABLE IF NOT EXISTS views (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    invitation_id TEXT NOT NULL,
    day TEXT NOT NULL,
    guest TEXT NOT NULL DEFAULT '',
    at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_views_inv ON views(invitation_id, day)`,
  `CREATE TABLE IF NOT EXISTS payments (
    order_id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    target TEXT NOT NULL,
    plan_id TEXT NOT NULL,
    invitation_id TEXT NOT NULL DEFAULT '',
    base_amount INTEGER NOT NULL,
    unique_code INTEGER NOT NULL DEFAULT 0,
    amount INTEGER NOT NULL,
    method TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'pending',
    proof_media_id TEXT NOT NULL DEFAULT '',
    payer_name TEXT NOT NULL DEFAULT '',
    note TEXT NOT NULL DEFAULT '',
    admin_note TEXT NOT NULL DEFAULT '',
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    paid_at INTEGER NOT NULL DEFAULT 0,
    expires_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_pay_user ON payments(user_id, created_at DESC)`,
  `CREATE TABLE IF NOT EXISTS media (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    invitation_id TEXT NOT NULL DEFAULT '',
    kind TEXT NOT NULL,
    mime TEXT NOT NULL,
    size INTEGER NOT NULL,
    name TEXT NOT NULL DEFAULT '',
    is_private INTEGER NOT NULL DEFAULT 0,
    r2_key TEXT NOT NULL DEFAULT '',
    created_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_media_inv ON media(invitation_id)`,
  `CREATE TABLE IF NOT EXISTS media_chunks (
    media_id TEXT NOT NULL,
    idx INTEGER NOT NULL,
    data BLOB NOT NULL,
    PRIMARY KEY (media_id, idx)
  )`,
  `CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    at INTEGER NOT NULL,
    user_id TEXT NOT NULL DEFAULT '',
    action TEXT NOT NULL,
    detail TEXT NOT NULL DEFAULT ''
  )`,
  `CREATE INDEX IF NOT EXISTS idx_logs_at ON logs(at DESC)`,
  `CREATE TABLE IF NOT EXISTS visits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    at INTEGER NOT NULL,
    day TEXT NOT NULL,
    page TEXT NOT NULL,
    path TEXT NOT NULL DEFAULT '',
    visitor TEXT NOT NULL,
    user_id TEXT NOT NULL DEFAULT '',
    device TEXT NOT NULL DEFAULT '-',
    browser TEXT NOT NULL DEFAULT '-',
    os TEXT NOT NULL DEFAULT '-',
    lang TEXT NOT NULL DEFAULT '',
    screen TEXT NOT NULL DEFAULT '',
    source TEXT NOT NULL DEFAULT 'Langsung'
  )`,
  `CREATE INDEX IF NOT EXISTS idx_visits_day ON visits(day, at DESC)`,
  `CREATE TABLE IF NOT EXISTS reviews (
    id TEXT PRIMARY KEY,
    at INTEGER NOT NULL,
    name TEXT NOT NULL,
    rating INTEGER NOT NULL,
    comment TEXT NOT NULL,
    user_id TEXT NOT NULL DEFAULT '',
    visitor TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'published',
    reply TEXT NOT NULL DEFAULT '',
    reply_at INTEGER NOT NULL DEFAULT 0,
    reply_by TEXT NOT NULL DEFAULT ''
  )`,
  `CREATE INDEX IF NOT EXISTS idx_reviews_status ON reviews(status, at DESC)`,
  `CREATE TABLE IF NOT EXISTS rate_limits (
    key TEXT PRIMARY KEY,
    count INTEGER NOT NULL DEFAULT 0,
    expires_at INTEGER NOT NULL
  )`,
];

let schemaReady = false;
async function ensureSchema(db) {
  if (schemaReady) return;
  await db.batch(SCHEMA_STATEMENTS.map((sql) => db.prepare(sql)));
  schemaReady = true;
}

// =============================================================================
// UTIL & KRIPTOGRAFI
// =============================================================================
const enc = new TextEncoder();
const hex_ = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const randHex_ = (n = 16) => hex_(crypto.getRandomValues(new Uint8Array(n)));
async function sha256_(s) { return hex_(await crypto.subtle.digest('SHA-256', enc.encode(String(s)))); }
async function hashPassword_(password, saltHex) {
  const key = await crypto.subtle.importKey('raw', enc.encode(String(password)), 'PBKDF2', false, ['deriveBits']);
  const bytes = saltHex.match(/../g) ? new Uint8Array(saltHex.match(/../g).map((h) => parseInt(h, 16))) : enc.encode(saltHex);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes, iterations: 100000 }, key, 256);
  return hex_(bits);
}
function timingSafeEqual_(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
function bytesToBase64_(bytes) {
  let bin = '';
  const step = 0x8000;
  for (let i = 0; i < bytes.length; i += step) {
    bin += String.fromCharCode(...bytes.subarray(i, i + step));
  }
  return btoa(bin);
}
function base64ToBytes_(b64) {
  const bin = atob(String(b64 || ''));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function userError_(msg, code = '') {
  const e = new Error(msg);
  e.isUser = true;
  if (code) e.code = code;
  return e;
}
const str_ = (v, max = 500) => (v === null || v === undefined ? '' : String(v).slice(0, max));
const clampInt_ = (v, min, max) => {
  let n = parseInt(v, 10);
  if (isNaN(n)) n = min;
  return Math.max(min, Math.min(max, n));
};
const waNumber_ = (v) => {
  let d = String(v || '').replace(/[^\d]/g, '');
  if (d.charAt(0) === '0') d = '62' + d.slice(1);
  return d.slice(0, 16);
};
const newId_ = (prefix) => prefix + randHex_(8);
const newToken_ = () => randHex_(32);

function wibDate_(ts = Date.now()) {
  return new Date(ts + 7 * 3600e3);
}
function today_(ts = Date.now()) {
  return wibDate_(ts).toISOString().slice(0, 10);
}
function yymmdd_(ts = Date.now()) {
  const d = wibDate_(ts).toISOString();
  return d.slice(2, 4) + d.slice(5, 7) + d.slice(8, 10);
}
function safeHttpUrl_(u) {
  const s = str_(u, 500).trim();
  if (!s) return '';
  return /^https?:\/\//i.test(s) ? s : '';
}
function crc16_(s) {
  let crc = 0xffff;
  for (let i = 0; i < s.length; i++) {
    crc ^= s.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}
function qrisValid_(p) {
  return p.length > 20 && p.slice(0, 6) === '000201' && p.slice(-8, -4) === '6304' && crc16_(p.slice(0, -4)) === p.slice(-4).toUpperCase();
}

// =============================================================================
// RATE LIMIT & LOGS
// =============================================================================
async function rateLimit_(db, key, max, seconds) {
  const now = Date.now();
  const row = await db.prepare('SELECT count, expires_at FROM rate_limits WHERE key = ?').bind(key).first();
  if (row && row.expires_at > now) {
    if (row.count >= max) throw userError_('Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.');
    await db.prepare('UPDATE rate_limits SET count = count + 1 WHERE key = ?').bind(key).run();
  } else {
    await db.prepare('INSERT OR REPLACE INTO rate_limits (key, count, expires_at) VALUES (?, 1, ?)').bind(key, now + seconds * 1000).run();
  }
}
async function checkDup_(db, key, seconds) {
  const now = Date.now();
  const row = await db.prepare('SELECT expires_at FROM rate_limits WHERE key = ?').bind(key).first();
  if (row && row.expires_at > now) return true;
  await db.prepare('INSERT OR REPLACE INTO rate_limits (key, count, expires_at) VALUES (?, 1, ?)').bind(key, now + seconds * 1000).run();
  return false;
}
async function log_(db, userId, action, detail) {
  try {
    await db.prepare('INSERT INTO logs (at, user_id, action, detail) VALUES (?, ?, ?, ?)')
      .bind(Date.now(), userId || '', action, String(detail || '').slice(0, 500)).run();
  } catch { /* log tidak boleh menggagalkan aksi */ }
}

// =============================================================================
// SETTINGS, PLANS, THEMES
// =============================================================================
async function getSetting_(db, key) {
  const row = await db.prepare('SELECT value FROM settings WHERE key = ?').bind(key).first();
  if (!row || !row.value) return null;
  try { return JSON.parse(row.value); } catch { return null; }
}
async function setSetting_(db, key, value) {
  await db.prepare('INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, ?)')
    .bind(key, JSON.stringify(value), Date.now()).run();
}
async function getSettings_(db) {
  const s = Object.assign({}, DEFAULT_SETTINGS, (await getSetting_(db, 'app')) || {});
  if (s.brandName === 'Ikrar') s.brandName = DEFAULT_SETTINGS.brandName;
  return s;
}
function publicSettings_(s) {
  const keys = [
    'brandName', 'tagline', 'publicBaseUrl', 'adminWhatsApp', 'gopayNumber', 'gopayName',
    'qrisPayload', 'qrisDynamic', 'uniqueCode', 'paymentExpiryHours', 'paymentNote',
    'allowRegistration', 'maxFreeInvitations', 'announcement', 'contactName',
    'contactWhatsApp', 'contactEmail', 'footerNote', 'reviewsEnabled', 'visitLogEnabled',
  ];
  const o = {};
  keys.forEach((k) => { o[k] = s[k]; });
  return o;
}
async function getPlans_(db) {
  const saved = (await getSetting_(db, 'plans')) || {};
  const out = {};
  Object.keys(DEFAULT_PLANS).forEach((id) => {
    const d = DEFAULT_PLANS[id], s = saved[id] || {};
    out[id] = Object.assign({}, d, s, { id, target: d.target, features: Object.assign({}, d.features, s.features || {}) });
  });
  return out;
}
async function getThemeConfig_(db) {
  return (await getSetting_(db, 'themes')) || {};
}
async function themeTier_(db, id) {
  const cfg = (await getThemeConfig_(db))[id];
  if (cfg && (cfg.tier === 'free' || cfg.tier === 'premium')) return cfg.tier;
  return FREE_THEMES.includes(id) ? 'free' : 'premium';
}

// =============================================================================
// USERS & SESSIONS
// =============================================================================
function userFromRow_(r) {
  if (!r) return null;
  return {
    id: r.id, email: r.email, name: r.name, role: r.role, status: r.status,
    passHash: r.pass_hash, salt: r.salt, vendorPlan: r.vendor_plan,
    vendorExpiresAt: Number(r.vendor_expires_at) || 0, brandName: r.brand_name,
    phone: r.phone, createdAt: Number(r.created_at) || 0, lastLoginAt: Number(r.last_login_at) || 0,
  };
}
function publicUser_(u) {
  return {
    id: u.id, email: u.email, name: u.name, role: u.role,
    vendorPlan: u.vendorPlan, vendorExpiresAt: u.vendorExpiresAt,
    brandName: u.brandName, phone: u.phone, createdAt: u.createdAt,
  };
}
async function createSession_(db, userId) {
  const token = newToken_();
  const now = Date.now();
  await db.prepare('INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)')
    .bind(await sha256_(token), userId, now, now + SESSION_DAYS * 864e5).run();
  return token;
}
async function currentUser_(ctx) {
  if (ctx._user !== undefined) return ctx._user;
  ctx._user = null;
  if (!ctx.token || String(ctx.token).length < 20) return null;
  const h = await sha256_(String(ctx.token));
  const row = await ctx.db.prepare(
    'SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?',
  ).bind(h, Date.now()).first();
  if (!row || row.status === 'blocked') return null;
  ctx._user = userFromRow_(row);
  return ctx._user;
}
async function requireUser_(ctx) {
  const u = await currentUser_(ctx);
  if (!u) throw userError_('Sesi berakhir. Silakan masuk lagi.', 'auth');
  return u;
}
async function requireAdmin_(ctx) {
  const u = await requireUser_(ctx);
  if (u.role !== 'admin') throw userError_('Khusus admin.', 'forbidden');
  return u;
}

async function register_(ctx, p) {
  const db = ctx.db;
  const settings = await getSettings_(db);
  const email = str_(p.email, 120).toLowerCase().trim();
  const name = str_(p.name, 80).trim();
  const password = String(p.password || '');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw userError_('Format email tidak valid.');
  if (name.length < 2) throw userError_('Nama minimal 2 huruf.');
  if (password.length < 8) throw userError_('Kata sandi minimal 8 karakter.');
  await rateLimit_(db, 'reg:' + email, 5, 600);

  const countRow = await db.prepare('SELECT COUNT(*) AS n FROM users').first();
  const isFirst = !countRow || Number(countRow.n) === 0;
  if (!isFirst && !settings.allowRegistration) throw userError_('Pendaftaran akun baru sedang ditutup oleh admin.');
  if (await db.prepare('SELECT 1 FROM users WHERE email = ?').bind(email).first()) {
    throw userError_('Email sudah terdaftar. Silakan masuk.');
  }
  const salt = randHex_(16);
  const passHash = await hashPassword_(password, salt);
  const now = Date.now();
  const u = {
    id: newId_('u_'), email, name, role: isFirst ? 'admin' : 'user', status: 'active',
    passHash, salt, vendorPlan: '', vendorExpiresAt: 0, brandName: '', phone: str_(p.phone, 20),
    createdAt: now, lastLoginAt: now,
  };
  await db.prepare(
    'INSERT INTO users (id, email, name, role, status, pass_hash, salt, vendor_plan, vendor_expires_at, brand_name, phone, created_at, last_login_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
  ).bind(u.id, u.email, u.name, u.role, u.status, u.passHash, u.salt, '', 0, '', u.phone, now, now).run();
  await log_(db, u.id, 'register', email + (isFirst ? ' (admin pertama)' : ''));
  return { token: await createSession_(db, u.id), user: publicUser_(u), firstAdmin: isFirst };
}

async function login_(ctx, p) {
  const db = ctx.db;
  const email = str_(p.email, 120).toLowerCase().trim();
  await rateLimit_(db, 'login:' + email, 10, 600);
  const row = await db.prepare('SELECT * FROM users WHERE email = ?').bind(email).first();
  const u = userFromRow_(row);
  const candidate = await hashPassword_(String(p.password || ''), u ? u.salt : '00000000000000000000000000000000');
  if (!u || !timingSafeEqual_(candidate, u.passHash)) throw userError_('Email atau kata sandi salah.');
  if (u.status === 'blocked') throw userError_('Akun ini dinonaktifkan. Hubungi admin.');
  const now = Date.now();
  await db.prepare('UPDATE users SET last_login_at = ? WHERE id = ?').bind(now, u.id).run();
  u.lastLoginAt = now;
  return { token: await createSession_(db, u.id), user: publicUser_(u) };
}

async function logout_(ctx) {
  if (!ctx.token) return { ok: true };
  await ctx.db.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256_(ctx.token)).run();
  return { ok: true };
}

async function updateProfile_(ctx, user, p) {
  let name = user.name, brandName = user.brandName, phone = user.phone;
  if (p.name !== undefined) { const n = str_(p.name, 80).trim(); if (n.length >= 2) name = n; }
  if (p.brandName !== undefined) brandName = str_(p.brandName, 60).trim();
  if (p.phone !== undefined) phone = str_(p.phone, 20).replace(/[^\d+]/g, '');
  await ctx.db.prepare('UPDATE users SET name = ?, brand_name = ?, phone = ? WHERE id = ?').bind(name, brandName, phone, user.id).run();
  return publicUser_({ ...user, name, brandName, phone });
}

async function changePassword_(ctx, user, p) {
  const oldHash = await hashPassword_(String(p.oldPassword || ''), user.salt);
  if (!timingSafeEqual_(oldHash, user.passHash)) throw userError_('Kata sandi lama salah.');
  if (String(p.newPassword || '').length < 8) throw userError_('Kata sandi baru minimal 8 karakter.');
  const salt = randHex_(16);
  const passHash = await hashPassword_(String(p.newPassword), salt);
  await ctx.db.prepare('UPDATE users SET salt = ?, pass_hash = ? WHERE id = ?').bind(salt, passHash, user.id).run();
  return { ok: true };
}

// =============================================================================
// ENTITLEMENTS & INVITATIONS
// =============================================================================
async function entitlementsFor_(db, inv, owner) {
  const plans = await getPlans_(db);
  const now = Date.now();
  if (owner && owner.vendorPlan && plans[owner.vendorPlan] && owner.vendorExpiresAt > now) {
    const vp = plans[owner.vendorPlan];
    return { planId: vp.id, features: vp.features, expired: false, expiresAt: owner.vendorExpiresAt, vendor: true, brand: vp.features.whiteLabel ? (owner.brandName || '') : '' };
  }
  const planId = inv && plans[inv.plan] && plans[inv.plan].target === 'b2c' ? inv.plan : 'free';
  const exp = (inv && Number(inv.plan_expires_at ?? inv.planExpiresAt)) || 0;
  return { planId, features: plans[planId].features, expired: !!exp && exp < now, expiresAt: exp || null, vendor: false, brand: '' };
}
const limitOk_ = (limit, n) => Number(limit) === UNLIMITED || n <= Number(limit);

function invitationFromRow_(r) {
  let data = {};
  try { data = r.data ? JSON.parse(r.data) : {}; } catch { data = {}; }
  data.id = r.id;
  data.slug = r.slug;
  data.status = r.status;
  data.plan = r.plan || 'free';
  data.planExpiresAt = Number(r.plan_expires_at) || null;
  data.themeId = r.theme_id || data.themeId;
  data.createdAt = Number(r.created_at) || 0;
  data.updatedAt = Number(r.updated_at) || 0;
  return data;
}
function namesOf_(d) {
  const c = d.couple || {};
  const g = (c.groom && c.groom.nickname) || 'Mempelai Pria';
  const b = (c.bride && c.bride.nickname) || 'Mempelai Wanita';
  return c.order === 'bride' ? b + ' & ' + g : g + ' & ' + b;
}
function slugValid_(s) {
  return /^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/.test(s) && !RESERVED_SLUGS.includes(s);
}
async function slugAvailable_(db, slug, exceptId = '') {
  if (!slugValid_(slug)) return false;
  const hit = await db.prepare('SELECT id FROM invitations WHERE slug = ?').bind(slug).first();
  return !hit || hit.id === exceptId;
}
async function uniqueSlug_(db, s) {
  let base = String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 34);
  if (base.length < 3) base = 'undangan';
  let x = base, n = 2;
  while (!(await slugAvailable_(db, x, ''))) x = base + '-' + (n++);
  return x;
}
async function ownInvitation_(db, user, id) {
  const r = await db.prepare('SELECT * FROM invitations WHERE id = ?').bind(id).first();
  if (!r) throw userError_('Undangan tidak ditemukan.');
  if (r.user_id !== user.id && user.role !== 'admin') throw userError_('Undangan ini bukan milik Anda.');
  return r;
}
async function quotaFor_(db, user) {
  const ent = await entitlementsFor_(db, null, user);
  if (ent.vendor) {
    const row = await db.prepare('SELECT COUNT(*) AS n FROM invitations WHERE user_id = ?').bind(user.id).first();
    return { vendor: true, used: Number(row.n) || 0, max: ent.features.maxInvitations };
  }
  const row = await db.prepare("SELECT COUNT(*) AS n FROM invitations WHERE user_id = ? AND (plan = '' OR plan = 'free')").bind(user.id).first();
  const s = await getSettings_(db);
  return { vendor: false, used: Number(row.n) || 0, max: Number(s.maxFreeInvitations) || 1 };
}
function sanitizeData_(d, ent) {
  const f = ent.features;
  d = d || {};
  if (!Array.isArray(d.gallery)) d.gallery = [];
  if (!limitOk_(f.maxGallery, d.gallery.length)) d.gallery = d.gallery.slice(0, Number(f.maxGallery));
  if (!Array.isArray(d.guests)) d.guests = [];
  d.guests = d.guests.map((g) => String(g).slice(0, 80)).filter(Boolean);
  if (!limitOk_(f.maxGuests, d.guests.length)) d.guests = d.guests.slice(0, Number(f.maxGuests));
  if (d.music && d.music.source === 'custom' && !f.customMusic) d.music.source = 'library';
  if (Array.isArray(d.events)) {
    d.events = d.events.slice(0, 6).map((ev) => (ev && typeof ev === 'object' ? { ...ev, mapsUrl: safeHttpUrl_(ev.mapsUrl) } : ev));
  }
  if (Array.isArray(d.gifts)) d.gifts = d.gifts.slice(0, 6);
  if (Array.isArray(d.story)) d.story = d.story.slice(0, 12);
  return d;
}
function cleanDataJson_(data) {
  const clean = {};
  Object.keys(data || {}).forEach((k) => { if (!PROTECTED.includes(k) && k.charAt(0) !== '_') clean[k] = data[k]; });
  const json = JSON.stringify(clean);
  if (json.length > 512 * 1024) throw userError_('Data undangan terlalu besar. Kurangi daftar tamu atau teks.');
  return json;
}

async function createInvitation_(ctx, user, p) {
  const db = ctx.db;
  const q = await quotaFor_(db, user);
  if (!limitOk_(q.max, q.used + 1)) {
    throw userError_(q.vendor ? 'Kuota undangan paket vendor Anda sudah penuh.' : `Akun pribadi hanya bisa memiliki ${q.max} undangan Gratis. Upgrade undangan yang ada atau berlangganan paket vendor.`);
  }
  const data = p.data || {};
  const now = Date.now();
  const id = newId_('inv_');
  const slug = await uniqueSlug_(db, p.slug || data.slug || 'undangan');
  const r = { id, user_id: user.id, slug, status: 'draft', plan: 'free', plan_expires_at: 0, created_at: now, updated_at: now, published_at: 0 };
  const ent = await entitlementsFor_(db, r, user);
  let theme = str_(data.themeId, 40) || 'sakura-blush';
  if ((await themeTier_(db, theme)) === 'premium' && !ent.features.premiumThemes) theme = FREE_THEMES[0];
  data.themeId = theme;
  const clean = sanitizeData_(data, ent);
  const json = cleanDataJson_(clean);
  const names = namesOf_(clean);
  await db.prepare(
    'INSERT INTO invitations (id, user_id, slug, status, plan, plan_expires_at, theme_id, names, data, created_at, updated_at, published_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
  ).bind(id, user.id, slug, 'draft', 'free', 0, theme, names, json, now, now, 0).run();
  await log_(db, user.id, 'invitation.create', id + ' ' + slug);
  return invitationFromRow_({ ...r, theme_id: theme, names, data: json });
}

async function saveInvitation_(ctx, user, p) {
  const db = ctx.db;
  const data = p.invitation || {};
  const id = str_(data.id, 60);
  const r = await ownInvitation_(db, user, id);
  const ownerRow = r.user_id === user.id ? null : await db.prepare('SELECT * FROM users WHERE id = ?').bind(r.user_id).first();
  const owner = ownerRow ? userFromRow_(ownerRow) : user;
  const ent = await entitlementsFor_(db, r, owner);
  const theme = str_(data.themeId, 40) || r.theme_id;
  if (theme !== r.theme_id && (await themeTier_(db, theme)) === 'premium' && !ent.features.premiumThemes) {
    throw userError_('Tema premium membutuhkan paket Silver/Gold.', 'premium_theme');
  }
  let slug = str_(data.slug, 60) || r.slug;
  if (slug !== r.slug) {
    if (!slugValid_(slug)) throw userError_('Alamat undangan tidak valid.');
    if (!(await slugAvailable_(db, slug, r.id))) throw userError_(`Alamat “${slug}” sudah dipakai undangan lain.`, 'slug_taken');
  }
  const now = Date.now();
  const wantStatus = data.status === 'published' ? 'published' : 'draft';
  let planExpiresAt = Number(r.plan_expires_at) || 0;
  let publishedAt = Number(r.published_at) || 0;
  if (wantStatus === 'published' && r.status !== 'published') {
    if (ent.expired) throw userError_('Masa aktif undangan sudah habis. Perpanjang paket untuk menerbitkan kembali.');
    if (!ent.vendor && (r.plan || 'free') === 'free' && !planExpiresAt) {
      const plans = await getPlans_(db);
      planExpiresAt = now + plans.free.durationDays * 864e5;
    }
    if (!publishedAt) publishedAt = now;
  }
  const clean = sanitizeData_(data, ent);
  const json = cleanDataJson_(clean);
  const names = namesOf_(clean);
  await db.prepare(
    'UPDATE invitations SET slug = ?, status = ?, plan_expires_at = ?, theme_id = ?, names = ?, data = ?, updated_at = ?, published_at = ? WHERE id = ?',
  ).bind(slug, wantStatus, planExpiresAt, theme, names, json, now, publishedAt, r.id).run();
  return { id: r.id, slug, status: wantStatus, plan: r.plan, planExpiresAt: planExpiresAt || null, updatedAt: now };
}

async function removeInvitation_(ctx, actor, r) {
  const db = ctx.db;
  const medias = (await db.prepare('SELECT id, r2_key FROM media WHERE invitation_id = ?').bind(r.id).all()).results || [];
  for (const m of medias) {
    if (m.r2_key && ctx.env.MEDIA) { try { await ctx.env.MEDIA.delete(m.r2_key); } catch { /* abaikan */ } }
    await db.prepare('DELETE FROM media_chunks WHERE media_id = ?').bind(m.id).run();
  }
  await db.batch([
    db.prepare('DELETE FROM media WHERE invitation_id = ?').bind(r.id),
    db.prepare('DELETE FROM rsvps WHERE invitation_id = ?').bind(r.id),
    db.prepare('DELETE FROM views WHERE invitation_id = ?').bind(r.id),
    db.prepare('DELETE FROM invitations WHERE id = ?').bind(r.id),
  ]);
  await log_(db, actor.id, 'invitation.delete', r.id + ' ' + r.slug);
  return { ok: true };
}

async function activityFor_(db, ids) {
  const rsvps = {}, views = {};
  ids.forEach((id) => { rsvps[id] = []; views[id] = { total: 0, days: {}, guests: {} }; });
  if (!ids.length) return { rsvps, views };
  const placeholders = ids.map(() => '?').join(',');
  const rRows = (await db.prepare(`SELECT * FROM rsvps WHERE invitation_id IN (${placeholders}) ORDER BY at DESC`).bind(...ids).all()).results || [];
  rRows.forEach((r) => {
    rsvps[r.invitation_id].push({ id: r.id, name: r.name, attendance: r.attendance, pax: Number(r.pax), message: r.message, at: Number(r.at), hidden: !!r.hidden });
  });
  const vRows = (await db.prepare(`SELECT invitation_id, day, guest FROM views WHERE invitation_id IN (${placeholders})`).bind(...ids).all()).results || [];
  vRows.forEach((v) => {
    const o = views[v.invitation_id];
    if (!o) return;
    o.total++;
    o.days[v.day] = (o.days[v.day] || 0) + 1;
    if (v.guest) o.guests[v.guest] = (o.guests[v.guest] || 0) + 1;
  });
  return { rsvps, views };
}

async function bootstrap_(ctx, user) {
  const db = ctx.db;
  const rows = (await db.prepare('SELECT * FROM invitations WHERE user_id = ? ORDER BY updated_at DESC').bind(user.id).all()).results || [];
  const invs = rows.map(invitationFromRow_);
  const act = await activityFor_(db, invs.map((i) => i.id));
  const pRows = (await db.prepare('SELECT * FROM payments WHERE user_id = ? ORDER BY created_at DESC LIMIT 20').bind(user.id).all()).results || [];
  const pays = await Promise.all(pRows.map((x) => paymentView_(db, x)));
  return { user: publicUser_(user), invitations: invs, rsvps: act.rsvps, views: act.views, payments: pays, quota: await quotaFor_(db, user) };
}

// =============================================================================
// HALAMAN TAMU, RSVP, VIEWS
// =============================================================================
async function publicInvitation_(ctx, slug, token) {
  const db = ctx.db;
  slug = String(slug || '').toLowerCase();
  if (!slugValid_(slug)) return { notFound: true };
  const r = await db.prepare('SELECT * FROM invitations WHERE slug = ?').bind(slug).first();
  if (!r) return { notFound: true };
  const ownerRow = await db.prepare('SELECT * FROM users WHERE id = ?').bind(r.user_id).first();
  const ent = await entitlementsFor_(db, r, userFromRow_(ownerRow));
  const viewer = token ? await currentUser_({ db, token, _user: undefined }) : null;
  const isOwner = !!viewer && (viewer.id === r.user_id || viewer.role === 'admin');
  if (r.status !== 'published' && !isOwner) return { draft: true };
  if (ent.expired && !isOwner) return { expired: true };
  const inv = invitationFromRow_(r);
  delete inv.guests;
  delete inv.waTemplate;
  const wRows = (await db.prepare('SELECT id, name, attendance, pax, message, at FROM rsvps WHERE invitation_id = ? AND hidden = 0 ORDER BY at DESC LIMIT 150').bind(r.id).all()).results || [];
  const wishes = wRows.map((x) => ({ id: x.id, name: x.name, attendance: x.attendance, pax: Number(x.pax), message: x.message, at: Number(x.at) }));
  return { invitation: inv, ent, wishes, title: r.names + ' — Undangan Pernikahan', draft: r.status !== 'published' };
}

async function addRsvp_(ctx, p) {
  if (p.website) return { ok: true };
  const db = ctx.db;
  const slug = str_(p.slug, 60).toLowerCase();
  const name = str_(p.name, 60).trim();
  const message = str_(p.message, 500).trim();
  if (name.length < 2) throw userError_('Nama wajib diisi.');
  await rateLimit_(db, 'rsvp:' + slug, 40, 60);
  await rateLimit_(db, 'rsvpn:' + slug + ':' + name.toLowerCase(), 4, 600);
  const r = await db.prepare('SELECT id, status FROM invitations WHERE slug = ?').bind(slug).first();
  if (!r || r.status !== 'published') throw userError_('Undangan tidak ditemukan.');
  const entry = {
    id: newId_('r_'), invitationId: r.id, name,
    attendance: ['hadir', 'tidak', 'ragu'].includes(p.attendance) ? p.attendance : 'hadir',
    pax: Math.max(1, Math.min(10, parseInt(p.pax, 10) || 1)),
    message, at: Date.now(), hidden: false,
  };
  await db.prepare('INSERT INTO rsvps (id, invitation_id, name, attendance, pax, message, at, hidden) VALUES (?, ?, ?, ?, ?, ?, ?, 0)')
    .bind(entry.id, r.id, entry.name, entry.attendance, entry.pax, entry.message, entry.at).run();
  return entry;
}

async function trackView_(ctx, p) {
  const db = ctx.db;
  const slug = str_(p.slug, 60).toLowerCase();
  const r = await db.prepare('SELECT id, status FROM invitations WHERE slug = ?').bind(slug).first();
  if (!r || r.status !== 'published') return { ok: false };
  const guest = str_(p.guest, 80).trim();
  const key = 'view:' + slug + ':' + (str_(p.visitor, 40) || guest);
  if (await checkDup_(db, key, 1800)) return { ok: true, dup: true };
  await db.prepare('INSERT INTO views (invitation_id, day, guest, at) VALUES (?, ?, ?, ?)').bind(r.id, today_(), guest, Date.now()).run();
  try {
    if ((await getSettings_(db)).visitLogEnabled) {
      await insertVisit_(db, { page: 'invite', path: slug, visitor: p.visitor, ua: p.ua, lang: p.lang, screen: p.screen, source: p.source });
    }
  } catch { /* abaikan */ }
  return { ok: true };
}

// =============================================================================
// MEDIA (D1 SQLite chunks + otomatis pakai R2 jika binding MEDIA tersedia)
// =============================================================================
async function saveMediaBytes_(ctx, { userId, invitationId = '', kind, mime, name = '', bytes, isPrivate = false }) {
  const db = ctx.db;
  const prefix = isPrivate ? 'cf:p:' : (kind === 'audio' ? 'cf:a:' : 'cf:');
  const id = prefix + randHex_(10);
  let r2Key = '';
  if (ctx.env.MEDIA) {
    r2Key = `${userId}/${id.replace(/:/g, '_')}`;
    await ctx.env.MEDIA.put(r2Key, bytes, { httpMetadata: { contentType: mime, cacheControl: isPrivate ? 'private, no-store' : 'public, max-age=31536000, immutable' } });
  } else {
    const stmts = [];
    for (let i = 0, idx = 0; i < bytes.length; i += CHUNK_BYTES, idx++) {
      const slice = bytes.subarray(i, Math.min(i + CHUNK_BYTES, bytes.length));
      stmts.push(db.prepare('INSERT INTO media_chunks (media_id, idx, data) VALUES (?, ?, ?)').bind(id, idx, slice));
    }
    if (stmts.length) await db.batch(stmts);
  }
  await db.prepare(
    'INSERT INTO media (id, user_id, invitation_id, kind, mime, size, name, is_private, r2_key, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
  ).bind(id, userId, invitationId, kind, mime, bytes.length, str_(name, 80), isPrivate ? 1 : 0, r2Key, Date.now()).run();
  return { id, size: bytes.length };
}

async function readMediaBytes_(ctx, row) {
  if (row.r2_key && ctx.env.MEDIA) {
    const obj = await ctx.env.MEDIA.get(row.r2_key);
    if (!obj) return null;
    return new Uint8Array(await obj.arrayBuffer());
  }
  const chunks = (await ctx.db.prepare('SELECT data FROM media_chunks WHERE media_id = ? ORDER BY idx ASC').bind(row.id).all()).results || [];
  if (!chunks.length) return null;
  const parts = chunks.map((c) => (c.data instanceof Uint8Array ? c.data : new Uint8Array(c.data)));
  const total = parts.reduce((s, a) => s + a.byteLength, 0);
  const out = new Uint8Array(total);
  let off = 0;
  for (const part of parts) { out.set(part, off); off += part.byteLength; }
  return out;
}

async function deleteMediaById_(ctx, id) {
  const row = await ctx.db.prepare('SELECT id, r2_key FROM media WHERE id = ?').bind(id).first();
  if (!row) return;
  if (row.r2_key && ctx.env.MEDIA) { try { await ctx.env.MEDIA.delete(row.r2_key); } catch { /* abaikan */ } }
  await ctx.db.batch([
    ctx.db.prepare('DELETE FROM media_chunks WHERE media_id = ?').bind(id),
    ctx.db.prepare('DELETE FROM media WHERE id = ?').bind(id),
  ]);
}

async function uploadMediaBase64_(ctx, user, p) {
  const kind = p.kind === 'audio' ? 'audio' : 'image';
  const mime = str_(p.mime, 60);
  if (kind === 'image' && !/^image\/(webp|jpeg|png|gif)$/.test(mime)) throw userError_('Format gambar tidak didukung.');
  if (kind === 'audio' && !/^audio\//.test(mime)) throw userError_('File musik harus MP3/audio.');
  const bytes = base64ToBytes_(p.data);
  if (!bytes.length) throw userError_('File kosong.');
  if (bytes.length > MEDIA_LIMITS[kind]) throw userError_(kind === 'audio' ? 'Musik maksimal 5 MB.' : 'Gambar terlalu besar (maks. 450 KB setelah kompresi).');
  const invId = str_(p.invitationId, 60);
  let invRow = null;
  if (invId) invRow = await ownInvitation_(ctx.db, user, invId);
  if (kind === 'audio') {
    const ent = invRow ? await entitlementsFor_(ctx.db, invRow, user) : await entitlementsFor_(ctx.db, null, user);
    if (!ent || !ent.features.customMusic) throw userError_('Unggah musik sendiri tersedia di paket Silver/Gold.');
  }
  return saveMediaBytes_(ctx, { userId: user.id, invitationId: invId, kind, mime, name: p.name, bytes, isPrivate: false });
}

// =============================================================================
// VISITS & REVIEWS
// =============================================================================
function parseUA_(ua) {
  ua = String(ua || '');
  const device = !ua ? '-' : /iPad|Tablet|PlayBook|Silk|Android(?!.*Mobile)/i.test(ua) ? 'Tablet' : /Mobi|iPhone|iPod|Android|Opera Mini|IEMobile/i.test(ua) ? 'Ponsel' : 'Desktop';
  const browser = /Edg(e|A|iOS)?\//.test(ua) ? 'Edge' : /OPR\/|Opera/.test(ua) ? 'Opera' : /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /UCBrowser/.test(ua) ? 'UC Browser'
    : /FBAN|FBAV|Instagram|Line\/|TikTok|musical_ly/.test(ua) ? 'Aplikasi sosial' : /Firefox\/|FxiOS/.test(ua) ? 'Firefox' : /Chrome\/|CriOS/.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : (ua ? 'Lainnya' : '-');
  const os = /Windows/.test(ua) ? 'Windows' : /Android/.test(ua) ? 'Android' : /iPhone|iPad|iPod/.test(ua) ? 'iOS' : /Mac OS X|Macintosh/.test(ua) ? 'macOS'
    : /CrOS/.test(ua) ? 'ChromeOS' : /Linux/.test(ua) ? 'Linux' : (ua ? 'Lainnya' : '-');
  return { device, browser, os };
}
function visitSource_(s) {
  s = str_(s, 160).toLowerCase().trim();
  if (!s) return 'Langsung';
  const map = [[/wa\.me|whatsapp|^wa$/, 'WhatsApp'], [/facebook|fb\.com|^fb$/, 'Facebook'], [/instagram|^ig$/, 'Instagram'], [/tiktok/, 'TikTok'],
    [/(^|\.)t\.co\b|twitter|(^|\/\/)x\.com/, 'X / Twitter'], [/telegram|(^|\/\/)t\.me/, 'Telegram'], [/google\./, 'Google'], [/bing\./, 'Bing'], [/youtube|youtu\.be/, 'YouTube']];
  for (const [re, label] of map) if (re.test(s)) return label;
  return s.replace(/^[a-z]+:\/\//, '').replace(/^www\./, '').split(/[\/?#]/)[0].slice(0, 40) || 'Langsung';
}
async function insertVisit_(db, o) {
  const d = parseUA_(o.ua);
  await db.prepare(
    'INSERT INTO visits (at, day, page, path, visitor, user_id, device, browser, os, lang, screen, source) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
  ).bind(
    Date.now(), today_(), o.page, str_(o.path, 80), str_(o.visitor, 40).replace(/[^\w-]/g, '') || 'anon',
    o.userId || '', d.device, d.browser, d.os, str_(o.lang, 16), str_(o.screen, 16), visitSource_(o.source),
  ).run();
}
async function logVisit_(ctx, p) {
  const db = ctx.db;
  if (!(await getSettings_(db)).visitLogEnabled) return { ok: false };
  const ua = str_(p.ua, 400);
  if (BOT_UA_.test(ua)) return { ok: false };
  const page = VISIT_PAGES.includes(p.page) && p.page !== 'invite' ? p.page : 'home';
  const path = str_(p.path, 80).toLowerCase();
  const visitor = str_(p.visitor, 40).replace(/[^\w-]/g, '') || 'anon';
  if (await checkDup_(db, `vis:${page}:${path}:${visitor}`, 1800)) return { ok: true, dup: true };
  try { await rateLimit_(db, 'visit', 900, 60); } catch { return { ok: false }; }
  const u = await currentUser_(ctx);
  await insertVisit_(db, { page, path, visitor, userId: u ? u.id : '', ua, lang: p.lang, screen: p.screen, source: p.source });
  return { ok: true };
}
const topCounts_ = (obj, n = 8) => Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, n);

async function adminVisits_(db, p) {
  const days = clampInt_(p.days, 1, 365);
  const now = Date.now();
  const today = today_(now);
  const keys = [];
  for (let i = days - 1; i >= 0; i--) keys.push(today_(now - i * 864e5));
  const first = keys[0];
  const storedRow = await db.prepare('SELECT COUNT(*) AS n FROM visits').first();
  const rows = (await db.prepare('SELECT * FROM visits WHERE day >= ? AND day <= ? ORDER BY at DESC LIMIT 20000').bind(first, today).all()).results || [];
  const uniq = {}, uniqToday = {}, members = {}, byDay = {}, byHour = {}, byPage = {}, byDevice = {}, byBrowser = {}, byOs = {}, bySource = {}, byInvite = {};
  const inc = (o, k) => { o[k] = (o[k] || 0) + 1; };
  let todayCount = 0;
  rows.forEach((v) => {
    uniq[v.visitor] = 1;
    if (v.user_id) members[v.user_id] = 1;
    inc(byDay, v.day);
    if (v.day === today) {
      todayCount++;
      uniqToday[v.visitor] = 1;
      if (days === 1) inc(byHour, wibDate_(Number(v.at)).toISOString().slice(11, 13));
    }
    inc(byPage, VISIT_LABEL[v.page] || v.page);
    inc(byDevice, v.device || '-');
    inc(byBrowser, v.browser || '-');
    inc(byOs, v.os || '-');
    inc(bySource, v.source || 'Langsung');
    if (v.page === 'invite' && v.path) inc(byInvite, v.path);
  });
  const series = days === 1
    ? Array.from({ length: 24 }, (_, h) => { const k = String(h).padStart(2, '0'); return { label: k + ':00', short: k, v: byHour[k] || 0 }; })
    : keys.map((k) => ({ label: k.slice(8, 10) + '/' + k.slice(5, 7), short: k.slice(8, 10), v: byDay[k] || 0 }));
  const uRows = (await db.prepare('SELECT id, email FROM users').all()).results || [];
  const emails = Object.fromEntries(uRows.map((u) => [u.id, u.email]));
  return {
    days, total: rows.length, unique: Object.keys(uniq).length,
    today: todayCount, todayUnique: Object.keys(uniqToday).length, members: Object.keys(members).length,
    stored: Number(storedRow.n) || 0, series,
    byPage: topCounts_(byPage, 8), byDevice: topCounts_(byDevice, 6), byBrowser: topCounts_(byBrowser, 8),
    byOs: topCounts_(byOs, 8), bySource: topCounts_(bySource, 8), topInvites: topCounts_(byInvite, 8),
    recent: rows.slice(0, 300).map((v) => ({
      at: Number(v.at), page: VISIT_LABEL[v.page] || v.page, path: v.path, visitor: String(v.visitor).slice(-6),
      user: v.user_id ? (emails[v.user_id] || v.user_id) : '', device: v.device, browser: v.browser, os: v.os,
      lang: v.lang, screen: v.screen, source: v.source,
    })),
  };
}

function reviewView_(r) {
  return { id: r.id, at: Number(r.at), name: r.name, rating: Number(r.rating), comment: r.comment, reply: r.reply, replyAt: Number(r.reply_at) || 0 };
}
function reviewSummary_(list) {
  const dist = [0, 0, 0, 0, 0];
  let sum = 0;
  list.forEach((r) => { const k = clampInt_(r.rating, 1, 5); dist[k - 1]++; sum += k; });
  return { count: list.length, avg: list.length ? Math.round((sum / list.length) * 10) / 10 : 0, dist };
}
async function publicReviews_(db, offset = 0) {
  const s = await getSettings_(db);
  if (!s.reviewsEnabled) return { enabled: false, summary: reviewSummary_([]), items: [], more: false };
  const pub = (await db.prepare("SELECT * FROM reviews WHERE status = 'published' ORDER BY at DESC").all()).results || [];
  return {
    enabled: true, moderation: !!s.reviewModeration, summary: reviewSummary_(pub),
    items: pub.slice(offset, offset + REVIEW_PAGE).map(reviewView_),
    more: pub.length > offset + REVIEW_PAGE, pageSize: REVIEW_PAGE,
  };
}
async function addReview_(ctx, p) {
  if (p.website) return { status: 'published', review: null };
  const db = ctx.db;
  const s = await getSettings_(db);
  if (!s.reviewsEnabled) throw userError_('Ulasan sedang ditutup oleh admin.');
  const name = str_(p.name, 60).replace(/\s+/g, ' ').trim();
  const comment = str_(p.comment, 600).trim();
  const rating = parseInt(p.rating, 10);
  if (name.length < 2) throw userError_('Nama wajib diisi (minimal 2 huruf).');
  if (!(rating >= 1 && rating <= 5)) throw userError_('Pilih rating 1 sampai 5 bintang.');
  if (comment.length < 3) throw userError_('Komentar minimal 3 karakter.');
  const visitor = str_(p.visitor, 40).replace(/[^\w-]/g, '');
  await rateLimit_(db, 'rev', 40, 600);
  await rateLimit_(db, 'revv:' + (visitor || name.toLowerCase()), 3, 3600);
  const u = await currentUser_(ctx);
  const r = {
    id: newId_('v_'), at: Date.now(), name, rating, comment,
    user_id: u ? u.id : '', visitor, status: s.reviewModeration ? 'pending' : 'published',
    reply: '', reply_at: 0, reply_by: '',
  };
  await db.prepare('INSERT INTO reviews (id, at, name, rating, comment, user_id, visitor, status, reply, reply_at, reply_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(r.id, r.at, r.name, r.rating, r.comment, r.user_id, r.visitor, r.status, '', 0, '').run();
  return { status: r.status, review: reviewView_(r) };
}

// =============================================================================
// PAYMENTS (QRIS dinamis + GoPay, verifikasi admin)
// =============================================================================
async function paymentView_(db, x) {
  const plans = await getPlans_(db);
  const status = x.status === 'pending' && Number(x.expires_at) < Date.now() ? 'expired' : x.status;
  const inv = x.invitation_id ? await db.prepare('SELECT slug, names FROM invitations WHERE id = ?').bind(x.invitation_id).first() : null;
  return {
    orderId: x.order_id, target: x.target, planId: x.plan_id,
    planName: plans[x.plan_id] ? plans[x.plan_id].name : x.plan_id,
    invitationId: x.invitation_id, invitationSlug: inv ? inv.slug : '', invitationNames: inv ? inv.names : '',
    baseAmount: Number(x.base_amount), uniqueCode: Number(x.unique_code), amount: Number(x.amount),
    method: x.method, status, hasProof: !!x.proof_media_id, payerName: x.payer_name,
    note: x.note, adminNote: x.admin_note, createdAt: Number(x.created_at), updatedAt: Number(x.updated_at),
    paidAt: Number(x.paid_at) || 0, expiresAt: Number(x.expires_at),
  };
}
async function ownPayment_(db, user, orderId) {
  const x = await db.prepare('SELECT * FROM payments WHERE order_id = ?').bind(orderId).first();
  if (!x || (x.user_id !== user.id && user.role !== 'admin')) throw userError_('Tagihan tidak ditemukan.');
  return x;
}
async function createPayment_(ctx, user, p) {
  const db = ctx.db;
  const plans = await getPlans_(db);
  const plan = plans[str_(p.planId, 40)];
  if (!plan || !plan.active || !(plan.price > 0)) throw userError_('Paket tidak tersedia.');
  const target = plan.target;
  let invId = '';
  if (target === 'b2c') {
    invId = str_(p.invitationId, 60);
    await ownInvitation_(db, user, invId);
  }
  const s = await getSettings_(db);
  const now = Date.now();
  const open = await db.prepare(
    "SELECT * FROM payments WHERE user_id = ? AND plan_id = ? AND invitation_id = ? AND status = 'pending' AND expires_at > ? AND base_amount = ? LIMIT 1",
  ).bind(user.id, plan.id, invId, now, plan.price).first();
  if (open) return paymentView_(db, open);
  let code = 0;
  if (s.uniqueCode) {
    const active = (await db.prepare("SELECT amount FROM payments WHERE status IN ('pending','waiting') AND expires_at > ?").bind(now).all()).results || [];
    const taken = new Set(active.map((a) => Number(a.amount)));
    const max = Math.max(9, Math.min(999, Number(s.uniqueCodeMax) || 299));
    for (let i = 0; i < 60; i++) { code = 1 + Math.floor(Math.random() * max); if (!taken.has(plan.price + code)) break; }
  }
  const orderId = 'NK' + yymmdd_(now) + '-' + randHex_(3).toUpperCase();
  const amount = plan.price + code;
  const expiresAt = now + Math.max(1, Number(s.paymentExpiryHours) || 24) * 3600e3;
  await db.prepare(
    'INSERT INTO payments (order_id, user_id, target, plan_id, invitation_id, base_amount, unique_code, amount, method, status, proof_media_id, payer_name, note, admin_note, created_at, updated_at, paid_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
  ).bind(orderId, user.id, target, plan.id, invId, plan.price, code, amount, '', 'pending', '', '', '', '', now, now, 0, expiresAt).run();
  await log_(db, user.id, 'payment.create', `${orderId} ${plan.id} Rp${amount}`);
  const saved = await db.prepare('SELECT * FROM payments WHERE order_id = ?').bind(orderId).first();
  return paymentView_(db, saved);
}

async function submitPayment_(ctx, user, p) {
  const db = ctx.db;
  const orderId = str_(p.orderId, 40);
  const method = p.method === 'gopay' ? 'gopay' : 'qris';
  const x = await ownPayment_(db, user, orderId);
  if (x.status === 'paid') return paymentView_(db, x);
  if (!['pending', 'waiting', 'expired'].includes(x.status)) throw userError_('Tagihan ini sudah ' + x.status + '.');
  let proofId = x.proof_media_id || '';
  if (p.proof) {
    const mime = str_(p.proofMime, 40);
    if (!/^image\/(webp|jpeg|png)$/.test(mime)) throw userError_('Bukti harus berupa gambar.');
    const bytes = base64ToBytes_(p.proof);
    if (bytes.length > MEDIA_LIMITS.proof) throw userError_('Gambar bukti terlalu besar.');
    const saved = await saveMediaBytes_(ctx, { userId: user.id, invitationId: x.invitation_id, kind: 'proof', mime, name: orderId + '-bukti', bytes, isPrivate: true });
    if (proofId) await deleteMediaById_(ctx, proofId);
    proofId = saved.id;
  }
  const payer = str_(p.payerName, 80).trim();
  if (!proofId && payer.length < 2) throw userError_('Unggah bukti pembayaran atau isi nama pengirim.');
  const now = Date.now();
  await db.prepare("UPDATE payments SET proof_media_id = ?, method = ?, payer_name = ?, note = ?, status = 'waiting', updated_at = ? WHERE order_id = ?")
    .bind(proofId, method, payer, str_(p.note, 300), now, orderId).run();
  await log_(db, user.id, 'payment.submit', orderId + ' via ' + method);
  const next = await db.prepare('SELECT * FROM payments WHERE order_id = ?').bind(orderId).first();
  return paymentView_(db, next);
}

async function applyPayment_(db, x) {
  const plan = (await getPlans_(db))[x.plan_id];
  if (!plan) throw userError_('Paket sudah tidak ada.');
  const now = Date.now();
  const days = Number(plan.durationDays) || 30;
  if (x.target === 'b2b') {
    const u = await db.prepare('SELECT * FROM users WHERE id = ?').bind(x.user_id).first();
    if (!u) throw userError_('Pengguna tidak ditemukan.');
    const base = u.vendor_plan === plan.id && Number(u.vendor_expires_at) > now ? Number(u.vendor_expires_at) : now;
    const exp = base + days * 864e5;
    await db.prepare('UPDATE users SET vendor_plan = ?, vendor_expires_at = ? WHERE id = ?').bind(plan.id, exp, u.id).run();
    return `Langganan ${plan.name} aktif s.d. ${today_(exp)}`;
  }
  const r = await db.prepare('SELECT * FROM invitations WHERE id = ?').bind(x.invitation_id).first();
  if (!r) throw userError_('Undangan untuk tagihan ini sudah dihapus.');
  const base = r.plan && r.plan !== 'free' && Number(r.plan_expires_at) > now ? Number(r.plan_expires_at) : now;
  const exp = base + days * 864e5;
  await db.prepare('UPDATE invitations SET plan = ?, plan_expires_at = ?, updated_at = ? WHERE id = ?').bind(plan.id, exp, now, r.id).run();
  return `${plan.name} untuk /${r.slug} aktif s.d. ${today_(exp)}`;
}

// =============================================================================
// ADMIN
// =============================================================================
async function adminPaymentRow_(db, x) {
  const v = await paymentView_(db, x);
  const u = await db.prepare('SELECT email, name, phone FROM users WHERE id = ?').bind(x.user_id).first();
  v.userEmail = u ? u.email : '';
  v.userName = u ? u.name : '';
  v.userPhone = u ? u.phone : '';
  return v;
}

async function adminOverview_(db) {
  const now = Date.now();
  const month = today_(now).slice(0, 7);
  const today = today_(now);
  const [pays, invs, users, visToday, revs, rsvpCnt, viewCnt] = await Promise.all([
    db.prepare('SELECT * FROM payments ORDER BY created_at DESC').all(),
    db.prepare('SELECT id, status, plan, plan_expires_at FROM invitations').all(),
    db.prepare('SELECT id, vendor_plan, vendor_expires_at FROM users').all(),
    db.prepare('SELECT visitor FROM visits WHERE day = ?').bind(today).all(),
    db.prepare('SELECT status, rating, reply FROM reviews').all(),
    db.prepare('SELECT COUNT(*) AS n FROM rsvps').first(),
    db.prepare('SELECT COUNT(*) AS n FROM views').first(),
  ]);
  const pList = pays.results || [];
  let revAll = 0, revMonth = 0;
  pList.filter((x) => x.status === 'paid').forEach((x) => {
    revAll += Number(x.amount);
    if (today_(Number(x.paid_at)).slice(0, 7) === month) revMonth += Number(x.amount);
  });
  const uList = users.results || [];
  const iList = invs.results || [];
  const vList = visToday.results || [];
  const uniqToday = new Set(vList.map((v) => v.visitor)).size;
  const revList = revs.results || [];
  const revPub = revList.filter((r) => r.status === 'published');
  const recent = await Promise.all(pList.slice(0, 8).map((x) => adminPaymentRow_(db, x)));
  return {
    visitsToday: vList.length, visitorsToday: uniqToday,
    reviews: revPub.length, reviewsPending: revList.filter((r) => r.status === 'pending').length,
    reviewsUnreplied: revPub.filter((r) => !r.reply).length, ratingAvg: reviewSummary_(revPub).avg,
    users: uList.length, vendors: uList.filter((u) => u.vendor_plan && Number(u.vendor_expires_at) > now).length,
    invitations: iList.length, published: iList.filter((r) => r.status === 'published').length,
    paidInvitations: iList.filter((r) => r.plan && r.plan !== 'free' && Number(r.plan_expires_at) > now).length,
    waiting: pList.filter((x) => x.status === 'waiting').length,
    pending: pList.filter((x) => x.status === 'pending' && Number(x.expires_at) > now).length,
    revenueAll: revAll, revenueMonth: revMonth,
    rsvps: Number(rsvpCnt.n) || 0, views: Number(viewCnt.n) || 0, recent,
  };
}

// =============================================================================
// API DISPATCHER
// =============================================================================
const API = {
  ping: async () => ({ time: Date.now(), version: APP_VERSION }),
  getPublicInvitation: async (p, ctx) => publicInvitation_(ctx, str_(p.slug, 60), ctx.token),
  addRsvp: async (p, ctx) => addRsvp_(ctx, p),
  trackView: async (p, ctx) => trackView_(ctx, p),
  logVisit: async (p, ctx) => logVisit_(ctx, p),
  getReviews: async (p, ctx) => publicReviews_(ctx.db, clampInt_(p.offset, 0, 100000)),
  addReview: async (p, ctx) => addReview_(ctx, p),
  getMedia: async (p, ctx) => {
    const id = str_(p.id, 120);
    const m = await ctx.db.prepare('SELECT * FROM media WHERE id = ? AND is_private = 0').bind(id).first();
    if (!m) throw userError_('File tidak ditemukan.');
    const bytes = await readMediaBytes_(ctx, m);
    if (!bytes) throw userError_('File tidak ditemukan.');
    return { id, mime: m.mime, data: bytesToBase64_(bytes) };
  },
  register: async (p, ctx) => register_(ctx, p),
  login: async (p, ctx) => login_(ctx, p),
  logout: async (p, ctx) => logout_(ctx),

  // ---------- pengguna ----------
  bootstrap: async (p, ctx) => bootstrap_(ctx, await requireUser_(ctx)),
  activity: async (p, ctx) => {
    const u = await requireUser_(ctx);
    const rows = (await ctx.db.prepare('SELECT id FROM invitations WHERE user_id = ?').bind(u.id).all()).results || [];
    return activityFor_(ctx.db, rows.map((r) => r.id));
  },
  updateProfile: async (p, ctx) => updateProfile_(ctx, await requireUser_(ctx), p),
  changePassword: async (p, ctx) => changePassword_(ctx, await requireUser_(ctx), p),
  createInvitation: async (p, ctx) => createInvitation_(ctx, await requireUser_(ctx), p),
  saveInvitation: async (p, ctx) => saveInvitation_(ctx, await requireUser_(ctx), p),
  deleteInvitation: async (p, ctx) => {
    const u = await requireUser_(ctx);
    const r = await ownInvitation_(ctx.db, u, str_(p.id, 60));
    return removeInvitation_(ctx, u, r);
  },
  checkSlug: async (p, ctx) => {
    await requireUser_(ctx);
    return { slug: p.slug, available: await slugAvailable_(ctx.db, str_(p.slug, 60), str_(p.exceptId, 60)) };
  },
  setRsvpHidden: async (p, ctx) => {
    const u = await requireUser_(ctx);
    const x = await ctx.db.prepare('SELECT * FROM rsvps WHERE id = ?').bind(str_(p.id, 60)).first();
    if (!x) throw userError_('Data tidak ditemukan.');
    await ownInvitation_(ctx.db, u, x.invitation_id);
    await ctx.db.prepare('UPDATE rsvps SET hidden = ? WHERE id = ?').bind(p.hidden ? 1 : 0, x.id).run();
    return { ok: true };
  },
  deleteRsvp: async (p, ctx) => {
    const u = await requireUser_(ctx);
    const x = await ctx.db.prepare('SELECT * FROM rsvps WHERE id = ?').bind(str_(p.id, 60)).first();
    if (!x) return { ok: true };
    await ownInvitation_(ctx.db, u, x.invitation_id);
    await ctx.db.prepare('DELETE FROM rsvps WHERE id = ?').bind(x.id).run();
    return { ok: true };
  },
  uploadMedia: async (p, ctx) => uploadMediaBase64_(ctx, await requireUser_(ctx), p),
  deleteMedia: async (p, ctx) => {
    const u = await requireUser_(ctx);
    const id = str_(p.id, 120);
    const m = await ctx.db.prepare('SELECT * FROM media WHERE id = ?').bind(id).first();
    if (!m) return { ok: true };
    if (m.user_id !== u.id && u.role !== 'admin') throw userError_('Tidak punya akses ke file ini.');
    await deleteMediaById_(ctx, id);
    return { ok: true };
  },
  createPayment: async (p, ctx) => createPayment_(ctx, await requireUser_(ctx), p),
  submitPayment: async (p, ctx) => submitPayment_(ctx, await requireUser_(ctx), p),
  getPayment: async (p, ctx) => paymentView_(ctx.db, await ownPayment_(ctx.db, await requireUser_(ctx), str_(p.orderId, 40))),
  cancelPayment: async (p, ctx) => {
    const u = await requireUser_(ctx);
    const x = await ownPayment_(ctx.db, u, str_(p.orderId, 40));
    if (x.status === 'pending') {
      await ctx.db.prepare("UPDATE payments SET status = 'cancelled', updated_at = ? WHERE order_id = ?").bind(Date.now(), x.order_id).run();
      x.status = 'cancelled';
    }
    return paymentView_(ctx.db, x);
  },
  myPayments: async (p, ctx) => {
    const u = await requireUser_(ctx);
    const rows = (await ctx.db.prepare('SELECT * FROM payments WHERE user_id = ? ORDER BY created_at DESC LIMIT 50').bind(u.id).all()).results || [];
    return Promise.all(rows.map((x) => paymentView_(ctx.db, x)));
  },

  // ---------- admin ----------
  adminOverview: async (p, ctx) => { await requireAdmin_(ctx); return adminOverview_(ctx.db); },
  adminPayments: async (p, ctx) => {
    await requireAdmin_(ctx);
    const st = str_(p.status, 20);
    const rows = (await ctx.db.prepare('SELECT * FROM payments ORDER BY updated_at DESC LIMIT 300').all()).results || [];
    const mapped = await Promise.all(rows.map((x) => adminPaymentRow_(ctx.db, x)));
    return mapped.filter((v) => !st || st === 'all' || v.status === st);
  },
  adminProof: async (p, ctx) => {
    await requireAdmin_(ctx);
    const x = await ctx.db.prepare('SELECT proof_media_id FROM payments WHERE order_id = ?').bind(str_(p.orderId, 40)).first();
    if (!x || !x.proof_media_id) throw userError_('Bukti tidak ada.');
    const m = await ctx.db.prepare('SELECT * FROM media WHERE id = ?').bind(x.proof_media_id).first();
    if (!m) throw userError_('File bukti tidak ditemukan.');
    const bytes = await readMediaBytes_(ctx, m);
    if (!bytes) throw userError_('File bukti tidak ditemukan.');
    return { mime: m.mime, data: bytesToBase64_(bytes) };
  },
  adminDecide: async (p, ctx) => {
    const admin = await requireAdmin_(ctx);
    const orderId = str_(p.orderId, 40);
    const decision = p.decision === 'approve' ? 'approve' : 'reject';
    const x = await ctx.db.prepare('SELECT * FROM payments WHERE order_id = ?').bind(orderId).first();
    if (!x) throw userError_('Tagihan tidak ditemukan.');
    if (x.status === 'paid') throw userError_('Tagihan ini sudah disetujui sebelumnya.');
    const now = Date.now();
    let info = '';
    if (decision === 'approve') {
      info = await applyPayment_(ctx.db, x);
      await ctx.db.prepare("UPDATE payments SET status = 'paid', paid_at = ?, admin_note = ?, updated_at = ? WHERE order_id = ?")
        .bind(now, str_(p.note, 300), now, orderId).run();
    } else {
      await ctx.db.prepare("UPDATE payments SET status = 'rejected', admin_note = ?, updated_at = ? WHERE order_id = ?")
        .bind(str_(p.note, 300), now, orderId).run();
    }
    await log_(ctx.db, admin.id, 'payment.' + decision, orderId + (info ? ' — ' + info : ''));
    const next = await ctx.db.prepare('SELECT * FROM payments WHERE order_id = ?').bind(orderId).first();
    return { payment: await adminPaymentRow_(ctx.db, next), info };
  },
  adminConfig: async (p, ctx) => {
    await requireAdmin_(ctx);
    return {
      settings: await getSettings_(ctx.db),
      plans: await getPlans_(ctx.db),
      themes: await getThemeConfig_(ctx.db),
      defaults: { settings: DEFAULT_SETTINGS, plans: DEFAULT_PLANS, freeThemes: FREE_THEMES },
    };
  },
  adminSaveSettings: async (p, ctx) => {
    const admin = await requireAdmin_(ctx);
    const input = p.settings || {};
    const cur = await getSettings_(ctx.db);
    const next = Object.assign({}, cur);
    const txt = { brandName: 40, tagline: 80, gopayName: 60, paymentNote: 600, announcement: 300, contactName: 60, footerNote: 200 };
    Object.keys(txt).forEach((k) => { if (input[k] !== undefined) next[k] = str_(input[k], txt[k]).trim(); });
    if (input.adminWhatsApp !== undefined) next.adminWhatsApp = waNumber_(input.adminWhatsApp);
    if (input.contactWhatsApp !== undefined) next.contactWhatsApp = String(input.contactWhatsApp || '').replace(/[^\d+]/g, '').slice(0, 16);
    if (input.contactEmail !== undefined) {
      const mail = str_(input.contactEmail, 120).trim();
      if (mail && !/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(mail)) throw userError_('Email kontak admin tidak valid.');
      next.contactEmail = mail;
    }
    ['reviewsEnabled', 'reviewModeration', 'visitLogEnabled', 'qrisDynamic', 'uniqueCode', 'allowRegistration'].forEach((k) => {
      if (input[k] !== undefined) next[k] = !!input[k];
    });
    if (input.visitRetentionDays !== undefined) next.visitRetentionDays = clampInt_(input.visitRetentionDays, 7, 730);
    if (input.publicBaseUrl !== undefined) {
      const base = str_(input.publicBaseUrl, 120).trim();
      if (base && !/^https:\/\/[^\s?#]+$/.test(base)) throw userError_('Domain undangan harus diawali https:// tanpa tanda ? atau #.');
      next.publicBaseUrl = base && base.slice(-1) !== '/' ? base + '/' : base;
    }
    if (input.gopayNumber !== undefined) next.gopayNumber = String(input.gopayNumber || '').replace(/[^\d]/g, '').slice(0, 16);
    if (input.uniqueCodeMax !== undefined) next.uniqueCodeMax = clampInt_(input.uniqueCodeMax, 9, 999);
    if (input.paymentExpiryHours !== undefined) next.paymentExpiryHours = clampInt_(input.paymentExpiryHours, 1, 168);
    if (input.maxFreeInvitations !== undefined) next.maxFreeInvitations = clampInt_(input.maxFreeInvitations, 0, 20);
    if (input.qrisPayload !== undefined) {
      const q = String(input.qrisPayload || '').trim();
      if (q && !qrisValid_(q)) throw userError_('Data QRIS tidak valid (CRC tidak cocok). Unggah ulang gambar QRIS yang jelas.');
      next.qrisPayload = q;
    }
    if (!next.brandName) next.brandName = DEFAULT_SETTINGS.brandName;
    await setSetting_(ctx.db, 'app', next);
    await log_(ctx.db, admin.id, 'settings.save', '');
    return next;
  },
  adminSavePlans: async (p, ctx) => {
    const admin = await requireAdmin_(ctx);
    const input = p.plans || {};
    const cur = await getPlans_(ctx.db);
    const out = {};
    Object.keys(DEFAULT_PLANS).forEach((id) => {
      const d = DEFAULT_PLANS[id], c = cur[id], s = input[id] || {};
      const f = Object.assign({}, c.features);
      const sf = s.features || {};
      FEATURE_KEYS.forEach((k) => { if (sf[k] !== undefined) f[k] = !!sf[k]; });
      LIMIT_KEYS.forEach((k) => {
        if (sf[k] !== undefined) { const v = parseInt(sf[k], 10); f[k] = isNaN(v) || v < 0 ? UNLIMITED : Math.min(v, 100000); }
      });
      out[id] = {
        id, target: d.target,
        name: str_(s.name !== undefined ? s.name : c.name, 40).trim() || d.name,
        price: id === 'free' ? 0 : clampInt_(s.price !== undefined ? s.price : c.price, 1000, 100000000),
        durationDays: clampInt_(s.durationDays !== undefined ? s.durationDays : c.durationDays, 1, 3650),
        period: str_(s.period !== undefined ? s.period : c.period, 40),
        blurb: str_(s.blurb !== undefined ? s.blurb : c.blurb, 160),
        badge: str_(s.badge !== undefined ? s.badge : c.badge, 24),
        active: id === 'free' ? true : (s.active !== undefined ? !!s.active : c.active !== false),
        features: f,
      };
    });
    await setSetting_(ctx.db, 'plans', out);
    await log_(ctx.db, admin.id, 'plans.save', '');
    return out;
  },
  adminSaveThemes: async (p, ctx) => {
    const admin = await requireAdmin_(ctx);
    const input = p.themes || {};
    const out = {};
    Object.keys(input).slice(0, 200).forEach((id) => {
      if (!/^[a-z0-9-]{2,40}$/.test(id)) return;
      const v = input[id] || {};
      out[id] = { tier: v.tier === 'free' ? 'free' : 'premium', hidden: !!v.hidden };
    });
    await setSetting_(ctx.db, 'themes', out);
    await log_(ctx.db, admin.id, 'themes.save', Object.keys(out).length + ' tema');
    return out;
  },
  adminUsers: async (p, ctx) => {
    await requireAdmin_(ctx);
    const users = (await ctx.db.prepare('SELECT * FROM users ORDER BY created_at DESC').all()).results || [];
    const counts = (await ctx.db.prepare('SELECT user_id, COUNT(*) AS n FROM invitations GROUP BY user_id').all()).results || [];
    const cMap = Object.fromEntries(counts.map((c) => [c.user_id, Number(c.n)]));
    return users.map((r) => {
      const u = userFromRow_(r);
      const o = publicUser_(u);
      o.status = u.status;
      o.lastLoginAt = u.lastLoginAt;
      o.invitations = cMap[u.id] || 0;
      return o;
    });
  },
  adminUpdateUser: async (p, ctx) => {
    const admin = await requireAdmin_(ctx);
    const row = await ctx.db.prepare('SELECT * FROM users WHERE id = ?').bind(str_(p.id, 60)).first();
    if (!row) throw userError_('Pengguna tidak ditemukan.');
    const u = userFromRow_(row);
    if (p.role !== undefined) {
      const role = p.role === 'admin' ? 'admin' : 'user';
      if (u.id === admin.id && role !== 'admin') throw userError_('Anda tidak bisa mencabut peran admin dari akun sendiri.');
      u.role = role;
    }
    if (p.status !== undefined) {
      if (u.id === admin.id && p.status === 'blocked') throw userError_('Tidak bisa menonaktifkan akun sendiri.');
      u.status = p.status === 'blocked' ? 'blocked' : 'active';
      if (u.status === 'blocked') await ctx.db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(u.id).run();
    }
    if (p.vendorPlan !== undefined) {
      const plans = await getPlans_(ctx.db);
      u.vendorPlan = plans[p.vendorPlan] && plans[p.vendorPlan].target === 'b2b' ? p.vendorPlan : '';
      u.vendorExpiresAt = u.vendorPlan ? Math.max(Number(p.vendorExpiresAt) || 0, 0) : 0;
    }
    if (p.newPassword) {
      if (String(p.newPassword).length < 8) throw userError_('Kata sandi minimal 8 karakter.');
      u.salt = randHex_(16);
      u.passHash = await hashPassword_(String(p.newPassword), u.salt);
      await ctx.db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(u.id).run();
    }
    await ctx.db.prepare(
      'UPDATE users SET role = ?, status = ?, vendor_plan = ?, vendor_expires_at = ?, salt = ?, pass_hash = ? WHERE id = ?',
    ).bind(u.role, u.status, u.vendorPlan, u.vendorExpiresAt, u.salt, u.passHash, u.id).run();
    await log_(ctx.db, admin.id, 'user.update', u.email + ' ' + JSON.stringify({ role: p.role, status: p.status, vendorPlan: p.vendorPlan, pw: !!p.newPassword }));
    return { ...publicUser_(u), status: u.status };
  },
  adminInvitations: async (p, ctx) => {
    await requireAdmin_(ctx);
    const [invs, users, rsvps, views] = await Promise.all([
      ctx.db.prepare('SELECT id, user_id, slug, names, status, plan, plan_expires_at, theme_id, created_at, updated_at FROM invitations ORDER BY updated_at DESC').all(),
      ctx.db.prepare('SELECT id, email, name FROM users').all(),
      ctx.db.prepare('SELECT invitation_id, COUNT(*) AS n FROM rsvps GROUP BY invitation_id').all(),
      ctx.db.prepare('SELECT invitation_id, COUNT(*) AS n FROM views GROUP BY invitation_id').all(),
    ]);
    const uMap = Object.fromEntries((users.results || []).map((u) => [u.id, u]));
    const rMap = Object.fromEntries((rsvps.results || []).map((x) => [x.invitation_id, Number(x.n)]));
    const vMap = Object.fromEntries((views.results || []).map((x) => [x.invitation_id, Number(x.n)]));
    return (invs.results || []).map((r) => {
      const u = uMap[r.user_id];
      return {
        id: r.id, slug: r.slug, names: r.names, status: r.status, plan: r.plan,
        planExpiresAt: Number(r.plan_expires_at) || 0, themeId: r.theme_id,
        createdAt: Number(r.created_at), updatedAt: Number(r.updated_at),
        ownerEmail: u ? u.email : '', ownerName: u ? u.name : '',
        rsvps: rMap[r.id] || 0, views: vMap[r.id] || 0,
      };
    });
  },
  adminUpdateInvitation: async (p, ctx) => {
    const admin = await requireAdmin_(ctx);
    const r = await ctx.db.prepare('SELECT * FROM invitations WHERE id = ?').bind(str_(p.id, 60)).first();
    if (!r) throw userError_('Undangan tidak ditemukan.');
    const plans = await getPlans_(ctx.db);
    let status = r.status, plan = r.plan, exp = Number(r.plan_expires_at) || 0;
    if (p.status !== undefined) status = p.status === 'published' ? 'published' : 'draft';
    if (p.plan !== undefined && plans[p.plan] && plans[p.plan].target === 'b2c') plan = p.plan;
    if (p.planExpiresAt !== undefined) exp = Math.max(0, Number(p.planExpiresAt) || 0);
    await ctx.db.prepare('UPDATE invitations SET status = ?, plan = ?, plan_expires_at = ?, updated_at = ? WHERE id = ?')
      .bind(status, plan, exp, Date.now(), r.id).run();
    await log_(ctx.db, admin.id, 'invitation.admin', r.slug + ' ' + JSON.stringify({ status: p.status, plan: p.plan, exp: p.planExpiresAt }));
    return { ok: true };
  },
  adminDeleteInvitation: async (p, ctx) => {
    const admin = await requireAdmin_(ctx);
    const r = await ctx.db.prepare('SELECT * FROM invitations WHERE id = ?').bind(str_(p.id, 60)).first();
    if (!r) return { ok: true };
    return removeInvitation_(ctx, admin, r);
  },
  adminLogs: async (p, ctx) => {
    await requireAdmin_(ctx);
    const rows = (await ctx.db.prepare('SELECT at, user_id, action, detail FROM logs ORDER BY at DESC LIMIT 200').all()).results || [];
    return rows.map((r) => ({ at: Number(r.at), userId: r.user_id, action: r.action, detail: r.detail }));
  },
  adminVisits: async (p, ctx) => { await requireAdmin_(ctx); return adminVisits_(ctx.db, p); },
  adminClearVisits: async (p, ctx) => {
    const admin = await requireAdmin_(ctx);
    let removed = 0;
    if (p.all) {
      const c = await ctx.db.prepare('SELECT COUNT(*) AS n FROM visits').first();
      removed = Number(c.n) || 0;
      await ctx.db.prepare('DELETE FROM visits').run();
    } else {
      const cutoff = Date.now() - clampInt_(p.olderThanDays, 1, 3650) * 864e5;
      const res = await ctx.db.prepare('DELETE FROM visits WHERE at < ?').bind(cutoff).run();
      removed = (res.meta && res.meta.changes) || 0;
    }
    await log_(ctx.db, admin.id, 'visits.clear', p.all ? 'semua' : 'lebih dari ' + p.olderThanDays + ' hari');
    return { removed };
  },
  adminReviews: async (p, ctx) => {
    await requireAdmin_(ctx);
    const all = (await ctx.db.prepare('SELECT * FROM reviews ORDER BY at DESC').all()).results || [];
    const st = ['published', 'pending', 'hidden'].includes(p.status) ? p.status : '';
    const list = st ? all.filter((r) => r.status === st) : all;
    const users = (await ctx.db.prepare('SELECT id, email FROM users').all()).results || [];
    const emails = Object.fromEntries(users.map((u) => [u.id, u.email]));
    const count = (k) => all.filter((r) => r.status === k).length;
    return {
      counts: { all: all.length, published: count('published'), pending: count('pending'), hidden: count('hidden'), unreplied: all.filter((r) => r.status === 'published' && !r.reply).length },
      summary: reviewSummary_(all.filter((r) => r.status === 'published')),
      items: list.slice(0, 300).map((r) => ({
        id: r.id, at: Number(r.at), name: r.name, rating: Number(r.rating), comment: r.comment,
        userId: r.user_id, visitor: r.visitor, status: r.status, reply: r.reply,
        replyAt: Number(r.reply_at) || 0, replyBy: r.reply_by,
        email: r.user_id ? (emails[r.user_id] || '') : '', replyByEmail: r.reply_by ? (emails[r.reply_by] || '') : '',
      })),
    };
  },
  adminReplyReview: async (p, ctx) => {
    const admin = await requireAdmin_(ctx);
    const id = str_(p.id, 40);
    const r = await ctx.db.prepare('SELECT * FROM reviews WHERE id = ?').bind(id).first();
    if (!r) throw userError_('Ulasan tidak ditemukan.');
    const reply = str_(p.reply, 1000).trim();
    const replyAt = reply ? Date.now() : 0;
    const replyBy = reply ? admin.id : '';
    await ctx.db.prepare('UPDATE reviews SET reply = ?, reply_at = ?, reply_by = ? WHERE id = ?').bind(reply, replyAt, replyBy, id).run();
    await log_(ctx.db, admin.id, reply ? 'review.reply' : 'review.unreply', id);
    return { ...r, reply, replyAt, replyBy };
  },
  adminSetReview: async (p, ctx) => {
    const admin = await requireAdmin_(ctx);
    const status = ['published', 'pending', 'hidden'].includes(p.status) ? p.status : '';
    if (!status) throw userError_('Status ulasan tidak dikenal.');
    const id = str_(p.id, 40);
    const r = await ctx.db.prepare('SELECT * FROM reviews WHERE id = ?').bind(id).first();
    if (!r) throw userError_('Ulasan tidak ditemukan.');
    await ctx.db.prepare('UPDATE reviews SET status = ? WHERE id = ?').bind(status, id).run();
    await log_(ctx.db, admin.id, 'review.' + status, id);
    return { ...r, status };
  },
  adminDeleteReview: async (p, ctx) => {
    const admin = await requireAdmin_(ctx);
    const id = str_(p.id, 40);
    const r = await ctx.db.prepare('SELECT * FROM reviews WHERE id = ?').bind(id).first();
    if (!r) throw userError_('Ulasan tidak ditemukan.');
    await ctx.db.prepare('DELETE FROM reviews WHERE id = ?').bind(id).run();
    await log_(ctx.db, admin.id, 'review.delete', id + ' ' + r.name);
    return { ok: true };
  },
};

// =============================================================================
// HTTP HANDLERS
// =============================================================================
function jsonRes_(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
}
function escapeHtml_(s) {
  return String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function safeBootJson_(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

function setupRequiredHtml_() {
  return new Response(`<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hubungkan Database D1 — nikahkuy</title>
<style>body{font-family:system-ui,-apple-system,sans-serif;background:#faf7f4;color:#2c2420;margin:0;display:grid;place-items:center;min-height:100vh;padding:24px}
.box{max-width:560px;background:#fff;border:1px solid #e7dfd8;border-radius:16px;padding:28px;box-shadow:0 12px 30px rgba(0,0,0,.06)}
h1{margin:0 0 8px;font-size:22px}p,li{line-height:1.6;color:#554a44}ol{padding-left:20px}code{background:#f3ece6;padding:2px 6px;border-radius:6px;font-size:13px}</style></head>
<body><div class="box"><h1>Satu langkah lagi: Hubungkan D1 SQLite</h1>
<p>Aplikasi <b>nikahkuy</b> sudah aktif di Cloudflare Pages, tetapi binding database D1 (<code>DB</code>) belum dipasang.</p>
<ol>
<li>Di Dashboard Cloudflare, buka menu <b>Storage &amp; Databases &rarr; D1 SQL Database</b> lalu buat database baru (mis. <code>nikahkuy-db</code>).</li>
<li>Buka proyek Pages ini &rarr; <b>Settings &rarr; Bindings &rarr; Add &rarr; D1 database</b>.</li>
<li>Isi <b>Variable name</b>: <code>DB</code>, pilih database <code>nikahkuy-db</code>, lalu klik <b>Save</b>.</li>
<li>Buka tab <b>Deployments</b> &rarr; klik titik tiga pada deployment terbaru &rarr; <b>Retry deployment</b>.</li>
</ol>
<p>Setelah itu muat ulang halaman ini — seluruh tabel SQLite akan dibuat otomatis dan akun pertama yang mendaftar menjadi <b>Admin</b>.</p></div></body></html>`, {
    status: 503,
    headers: { 'content-type': 'text/html; charset=utf-8' },
  });
}

async function handleApi_(req, env) {
  const auth = req.headers.get('authorization') || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  let body;
  try { body = await req.json(); } catch { return jsonRes_({ ok: false, error: 'Payload JSON tidak valid.' }, 400); }
  const action = String(body.action || '');
  const fn = API[action];
  if (!fn) return jsonRes_({ ok: false, error: 'Aksi tidak dikenal: ' + action }, 404);
  const ctx = { db: env.DB, env, token, _user: undefined };
  try {
    const data = await fn(body.payload || {}, ctx);
    return jsonRes_({ ok: true, data: data === undefined ? null : data });
  } catch (err) {
    if (!err.isUser) console.error('[api]', action, err);
    return jsonRes_({
      ok: false,
      error: err.isUser ? err.message : 'Terjadi kesalahan di server. Coba lagi sebentar lagi.',
      code: err.code || '',
    });
  }
}

async function handleMediaUpload_(req, env) {
  const auth = req.headers.get('authorization') || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  const ctx = { db: env.DB, env, token, _user: undefined };
  try {
    const user = await requireUser_(ctx);
    const form = await req.formData();
    const file = form.get('file');
    if (!file || typeof file === 'string') throw userError_('File tidak ditemukan.');
    const kind = form.get('kind') === 'audio' ? 'audio' : 'image';
    const mime = str_(file.type || (kind === 'audio' ? 'audio/mpeg' : 'image/jpeg'), 60);
    if (kind === 'image' && !/^image\/(webp|jpeg|png|gif)$/.test(mime)) throw userError_('Format gambar tidak didukung.');
    if (kind === 'audio' && !/^audio\//.test(mime)) throw userError_('File musik harus MP3/audio.');
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!bytes.length) throw userError_('File kosong.');
    if (bytes.length > MEDIA_LIMITS[kind]) throw userError_(kind === 'audio' ? 'Musik maksimal 5 MB.' : 'Gambar terlalu besar (maks. 450 KB setelah kompresi).');
    const invId = str_(form.get('invitationId'), 60);
    let invRow = null;
    if (invId) invRow = await ownInvitation_(ctx.db, user, invId);
    if (kind === 'audio') {
      const ent = invRow ? await entitlementsFor_(ctx.db, invRow, user) : await entitlementsFor_(ctx.db, null, user);
      if (!ent || !ent.features.customMusic) throw userError_('Unggah musik sendiri tersedia di paket Silver/Gold.');
    }
    const res = await saveMediaBytes_(ctx, { userId: user.id, invitationId: invId, kind, mime, name: form.get('name') || file.name || 'media', bytes, isPrivate: false });
    return jsonRes_({ ok: true, data: res });
  } catch (err) {
    if (!err.isUser) console.error('[media-upload]', err);
    return jsonRes_({ ok: false, error: err.isUser ? err.message : 'Gagal mengunggah media.', code: err.code || '' });
  }
}

async function handleMediaGet_(req, env, id) {
  const m = await env.DB.prepare('SELECT * FROM media WHERE id = ? AND is_private = 0').bind(id).first();
  if (!m) return new Response('Not found', { status: 404 });
  if (m.r2_key && env.MEDIA) {
    const obj = await env.MEDIA.get(m.r2_key, { range: req.headers, onlyIf: req.headers });
    if (!obj) return new Response('Not found', { status: 404 });
    const h = new Headers();
    obj.writeHttpMetadata(h);
    h.set('etag', obj.httpEtag);
    h.set('accept-ranges', 'bytes');
    h.set('cache-control', 'public, max-age=31536000, immutable');
    if (!('body' in obj) || !obj.body) return new Response(null, { status: 304, headers: h });
    if (obj.range && req.headers.has('range')) {
      const { offset = 0, length = obj.size - offset } = obj.range;
      h.set('content-range', `bytes ${offset}-${offset + length - 1}/${obj.size}`);
      return new Response(obj.body, { status: 206, headers: h });
    }
    return new Response(obj.body, { headers: h });
  }
  const bytes = await readMediaBytes_({ db: env.DB, env }, m);
  if (!bytes) return new Response('Not found', { status: 404 });
  const total = bytes.byteLength;
  const h = new Headers({
    'content-type': m.mime || 'application/octet-stream',
    'cache-control': 'public, max-age=31536000, immutable',
    'accept-ranges': 'bytes',
  });
  const range = req.headers.get('range');
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (match) {
      const start = match[1] ? parseInt(match[1], 10) : 0;
      const end = match[2] ? Math.min(parseInt(match[2], 10), total - 1) : total - 1;
      if (start <= end && start < total) {
        h.set('content-range', `bytes ${start}-${end}/${total}`);
        h.set('content-length', String(end - start + 1));
        return new Response(bytes.subarray(start, end + 1), { status: 206, headers: h });
      }
    }
  }
  h.set('content-length', String(total));
  return new Response(bytes, { status: 200, headers: h });
}

async function serveAppPage_(req, env, page, params, isFrame = false) {
  const url = new URL(req.url);
  const db = env.DB;
  const [settings, plans, themes] = await Promise.all([getSettings_(db), getPlans_(db), getThemeConfig_(db)]);
  const boot = {
    page,
    params,
    frame: isFrame,
    origin: url.origin,
    version: APP_VERSION,
    settings: publicSettings_(settings),
    plans,
    themes,
  };
  let title = `${settings.brandName} — ${settings.tagline}`;
  let desc = 'Undangan pernikahan digital: tema animasi, musik, RSVP, amplop digital, pembayaran QRIS & GoPay.';
  if (page === 'invite' && !isFrame && params.u) {
    try {
      boot.invite = await publicInvitation_({ db, env }, String(params.u), '');
      if (boot.invite && boot.invite.invitation) {
        title = boot.invite.title;
        desc = `Undangan pernikahan ${boot.invite.title.replace(' — Undangan Pernikahan', '')}.`;
      }
    } catch { boot.invite = null; }
  }
  if (page === 'home' && !isFrame) {
    try { boot.reviews = await publicReviews_(db, 0); } catch { boot.reviews = null; }
  }
  const tplRes = await env.ASSETS.fetch(new Request(new URL('/shell.html', url), { method: 'GET' }));
  let html = await tplRes.text();
  const meta = `<title>${escapeHtml_(title)}</title><meta name="description" content="${escapeHtml_(desc)}"><meta property="og:title" content="${escapeHtml_(title)}"><meta property="og:description" content="${escapeHtml_(desc)}">`;
  html = html.replace('<!--HEAD_META-->', meta);
  html = html.replace('/*__BOOT__*/{}', safeBootJson_(boot));
  return new Response(html, {
    status: 200,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache' },
  });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const p = url.pathname.replace(/\/+$/, '') || '/';

    // Blokir akses langsung ke file internal jika ada
    if (/^\/(schema\.sql|PANDUAN|README|_worker\.js|shell\.html)/i.test(p)) {
      return new Response('Not found', { status: 404 });
    }

    // Aset statis langsung dari Cloudflare Pages ASSETS
    if (p === '/app.js' || p === '/app.css' || p === '/inv.css' || p === '/favicon.svg' || p === '/favicon.ico' || p === '/bg-pelaminan.webp' || p.startsWith('/assets/')) {
      return env.ASSETS.fetch(req);
    }

    // Pastikan binding D1 tersedia
    if (!env.DB) {
      if (p.startsWith('/api')) return jsonRes_({ ok: false, error: 'Database D1 (binding DB) belum dihubungkan di Cloudflare Dashboard.' }, 503);
      return setupRequiredHtml_();
    }

    await ensureSchema(env.DB);

    if (p === '/api' && req.method === 'POST') return handleApi_(req, env);
    if (p === '/api/media' && req.method === 'POST') return handleMediaUpload_(req, env);
    if (p.startsWith('/media/') && req.method === 'GET') {
      return handleMediaGet_(req, env, decodeURIComponent(p.slice('/media/'.length)));
    }

    const params = Object.fromEntries(url.searchParams.entries());
    if (p === '/_preview') return serveAppPage_(req, env, 'invite', params, true);
    if (p === '/' || p === '/index.html') return serveAppPage_(req, env, 'home', params);
    if (p === '/builder' || p === '/builder.html') return serveAppPage_(req, env, 'builder', params);
    if (p === '/dashboard' || p === '/dashboard.html') return serveAppPage_(req, env, 'dashboard', params);
    if (p === '/admin' || p === '/admin.html') return serveAppPage_(req, env, 'admin', params);
    if (p === '/masuk' || p === '/masuk.html') return serveAppPage_(req, env, 'masuk', params);
    if (p === '/demo') return serveAppPage_(req, env, 'demo', params);
    if (p === '/undangan' || p === '/undangan.html') {
      const u = params.u || params.id || '';
      return serveAppPage_(req, env, 'invite', { ...params, u });
    }

    // URL cantik undangan tamu: /andi-siti?to=Bapak+Budi
    const seg = p.slice(1);
    if (seg && !seg.includes('/') && !seg.includes('.')) {
      return serveAppPage_(req, env, 'invite', { ...params, u: decodeURIComponent(seg) });
    }

    return env.ASSETS.fetch(req);
  },
};
