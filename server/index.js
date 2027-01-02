// ============================================================
// SmartAi Attendance — Backend API Server v5.1
// Railway full-stack: Express serves React + API
// by 3SL Media Labs
// ============================================================

import express from 'express';
import cors from 'cors';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pg from 'pg';
import path from 'path';
import { randomBytes } from 'crypto';
import { fileURLToPath } from 'url';
import webpush from 'web-push';
import 'dotenv/config';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const { Pool } = pg;
const app = express();

// ── DATABASE ──────────────────────────────────────────────────
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});
pool.on('error', (err) => console.error('DB pool error:', err.message));
const db = (sql, params) => pool.query(sql, params);

// ── VAPID PUSH NOTIFICATIONS ──────────────────────────────────
if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(
    'mailto:' + (process.env.VAPID_EMAIL || 'admin@saladcaffe.com'),
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
}

async function sendPushNotification(userId, title, body, data = {}) {
  try {
    const { rows } = await db('SELECT * FROM push_subscriptions WHERE user_id=$1', [userId]);
    const payload = JSON.stringify({ title, body, ...data });
    for (const sub of rows) {
      const pushSub = { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } };
      webpush.sendNotification(pushSub, payload).catch(async (err) => {
        if (err.statusCode === 410 || err.statusCode === 404) {
          await db('DELETE FROM push_subscriptions WHERE id=$1', [sub.id]).catch(() => {});
        }
      });
    }
  } catch (e) { console.error('Push error:', e.message); }
}

async function createNotification(userId, orgId, title, body, type, refId) {
  try {
    await db(
      'INSERT INTO notifications (user_id, org_id, title, body, type, ref_id) VALUES ($1,$2,$3,$4,$5,$6)',
      [userId, orgId, title, body, type, refId || null]
    );
    await sendPushNotification(userId, title, body, { tag: type, url: '/' });
  } catch (e) { console.error('Notification error:', e.message); }
}

// ── MIDDLEWARE ────────────────────────────────────────────────
app.use(cors());
app.use(express.json({ limit: '12mb' }));

// ── SERVE REACT BUILD ─────────────────────────────────────────
const DIST = path.join(__dirname, '..', 'dist');
app.use(express.static(DIST));
console.log(`DIST path: ${DIST}`);

// ── HELPERS ───────────────────────────────────────────────────
const toMins = (t) => {
  if (!t) return 0;
  const str = typeof t === 'string' ? t : String(t);
  const [h, m] = str.slice(0, 5).split(':').map(Number);
  return h * 60 + m;
};

const nowIST = () => {
  const now = new Date();
  return {
    date: now.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }),
    time: now.toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }),
  };
};

const pad = (n) => String(n).padStart(2, '0');
// month-end as YYYY-MM-DD with no timezone drift (toISOString() in IST shifted it back a day)
const lastDayStr = (y, m) => `${y}-${pad(m)}-${pad(new Date(Date.UTC(y, m, 0)).getUTCDate())}`;
const dkey = (d) => d instanceof Date ? `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}` : String(d).slice(0, 10);
const distinctPresent = (att) => new Set(att.filter(a => a.check_in_time).map(a => dkey(a.date))).size;
// half-day leaves: each counts 0.5 once. If the person did not attend that day, the other half must not also count as a full absence.
// casual/sick leave days (no attendance that day) are paid up to the category allowance; the rest deduct like absence. 'leave'/unauthorized/noshow never get credit.
// Branch manager guard: may only act on EMPLOYEE-role staff of their own branch (never themselves / other managers - those go to Org Admin).
const teamGuard = async (req, empId) => {
  if (req.user.role !== 'branch_admin') return null;
  const { rows } = await db('SELECT branch_id, role FROM users WHERE id=$1', [empId]);
  const t = rows[0];
  if (!t) return 'Employee not found';
  if (String(t.branch_id) !== String(req.user.branch_id)) return 'You can only manage your own branch staff';
  if (t.role !== 'employee' || String(empId) === String(req.user.id)) return 'Branch manager records are managed by the Org Admin';
  return null;
};
const leaveCredit = (att, lvs, sundayOff, clAllowed, slAllowed) => {
  const pres = new Set(att.filter(a => a.check_in_time).map(a => dkey(a.date)));
  const cnt = (t) => new Set(lvs.filter(l => l.type === t).map(l => dkey(l.date)).filter(d => !pres.has(d) && !(sundayOff && new Date(d + 'T12:00:00Z').getUTCDay() === 0))).size;
  return Math.min(cnt('casual'), Number(clAllowed || 0)) + Math.min(cnt('sick'), Number(slAllowed || 0));
};
const halfStats = (att, lvs, sundayOff) => {
  const pres = new Set(att.filter(a => a.check_in_time).map(a => dkey(a.date)));
  const hd = new Set(lvs.filter(l => l.type === 'half_day').map(l => dkey(l.date)).filter(d => !(sundayOff && new Date(d + 'T12:00:00Z').getUTCDay() === 0)));
  let noAtt = 0; hd.forEach(d => { if (!pres.has(d)) noAtt++; });
  return { halfDays: hd.size, halfNoAtt: noAtt };
};
// working days that have actually elapsed (future days are not "absent"); today counts only if the person is present
function elapsedWorkDays(y, m, sundayOff, presentToday) {
  const today = nowIST().date;
  const dim = new Date(Date.UTC(y, m, 0)).getUTCDate();
  let c = 0;
  for (let d = 1; d <= dim; d++) {
    const ds = `${y}-${pad(m)}-${pad(d)}`;
    if (ds > today) break;
    if (ds === today && !presentToday) break;
    if (sundayOff && new Date(Date.UTC(y, m - 1, d)).getUTCDay() === 0) continue;
    c++;
  }
  return c;
}
const presentOn = (att, ds) => att.some(a => a.check_in_time && dkey(a.date) === ds);

// ── AUTH MIDDLEWARE ───────────────────────────────────────────
function auth(roles = []) {
  return (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'No token' });
    try {
      req.user = jwt.verify(token, process.env.JWT_SECRET);
      if (roles.length && !roles.includes(req.user.role))
        return res.status(403).json({ error: 'Forbidden' });
      next();
    } catch {
      res.status(401).json({ error: 'Invalid or expired token' });
    }
  };
}

const orgId = (req) =>
  req.user.role === 'super_admin'
    ? (req.query.org_id || req.body.org_id || null)
    : req.user.org_id;

// ── HEALTH ────────────────────────────────────────────────────
app.get('/health', async (_, res) => {
  try {
    await db('SELECT 1');
    res.json({ ok: true, db: 'connected', ts: new Date() });
  } catch (e) {
    res.status(500).json({ ok: false, db: 'error', error: e.message });
  }
});

// ============================================================
// AUTH
// ============================================================

const LOGIN_SQL = `SELECT u.*, o.name AS org_name, o.code AS org_code, b.name AS branch_name,
             jc.name AS job_category_name, jc.working_days_type AS cat_working_days,
             jc.cl_per_month, jc.sl_per_month, jc.sunday_off, jc.sunday_off
       FROM users u
       LEFT JOIN organizations o ON o.id = u.org_id
       LEFT JOIN branches b ON b.id = u.branch_id
       LEFT JOIN job_categories jc ON jc.id = u.job_category_id`;

// What the app receives after any successful login
async function loginResult(u) {
    const token = jwt.sign(
      { id: u.id, org_id: u.org_id, branch_id: u.branch_id, role: u.role, name: u.name },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    await db('UPDATE users SET last_login_at = now() WHERE id = $1', [u.id]);

    return {
      token,
      user: {
        id: u.id, name: u.name, phone: u.phone, role: u.role,
        designation: u.designation, salary: u.salary,
        org_id: u.org_id, org_name: u.org_name, org_code: u.org_code,
        branch_id: u.branch_id, branch_name: u.branch_name,
        default_shift_id: u.default_shift_id,
        status: u.status, manager_id: u.manager_id,
        date_of_joining: u.date_of_joining,
        sunday_off: u.sunday_off, gender: u.gender, photo: u.photo, is_field: u.is_field, kiosk_ok: u.kiosk_ok,
      },
    };
}

// ── SMART ERP (one login) ─────────────────────────────────────
// Off unless both are set in Railway:
//   SMART_ERP_URL  the address of Smart ERP (more than one: separate with commas)
//   SMART_ERP_ORG  the company here that Smart ERP belongs to (its name or code). Other companies can never be opened.
const ERP_HOMES = (process.env.SMART_ERP_URL || '').split(',').map(s => { try { const u = new URL(s.trim()); return u.protocol === 'https:' ? u.origin : ''; } catch { return ''; } }).filter(Boolean);
const ERP_ORG = (process.env.SMART_ERP_ORG || '').trim();
const ERP_API = process.env.SMART_ERP_API || 'https://us-central1-salad-inventory-sales-tracker.cloudfunctions.net/smartErp';
// Which logins here each Smart ERP role may open. The Super Admin login opens only for a Smart ERP Super Admin.
const ERP_ROLES = { staff: ['employee'], manager: ['branch_admin'], admin: ['org_admin'] };
const ROLE_NAME = { employee: 'Employee', branch_admin: 'Branch Manager', org_admin: 'Org Admin', super_admin: 'Super Admin' };
const erpTries = new Map();
setInterval(() => erpTries.clear(), 15 * 60000).unref();

app.post('/api/auth/erp', async (req, res) => {
  try {
    if (!ERP_HOMES.length || !ERP_ORG) return res.status(404).json({ error: 'One login is not switched on for Attendance yet.' });
    const { code, from } = req.body || {};
    if (!ERP_HOMES.includes(from)) return res.status(403).json({ error: 'Open Attendance from Smart ERP.' });
    const fail = (status, error) => res.status(status).json({ error, home: from });
    const ip = String(req.headers['x-forwarded-for'] || req.ip).split(',')[0].trim(); // a whole kitchen can share one address, so the limit is high
    erpTries.set(ip, (erpTries.get(ip) || 0) + 1);
    if (erpTries.get(ip) > 300) return fail(429, 'Too many tries. Please wait 15 minutes.');
    if (typeof code !== 'string' || code.length > 300) return fail(400, 'This login link is not valid. Open the app from Smart ERP again.');
    let reply;
    try {
      const r = await fetch(ERP_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(20000),
        body: JSON.stringify({ data: { action: 'redeem', data: { app: 'attendance', code } } }) });
      reply = await r.json();
    } catch (e) { console.error('smart erp', e.message, e.cause?.code || ''); return fail(502, 'Could not reach Smart ERP. Please try again.'); }
    const p = reply?.result?.person;
    if (!p) return fail(401, reply?.error?.message || 'This login link has expired. Open the app from Smart ERP again.');
    const d = String(p.phone || '').replace(/\D/g, '');
    const ten = d.length === 12 && d.startsWith('91') ? d.slice(2) : d.length === 11 && d.startsWith('0') ? d.slice(1) : d;
    if (ten.length < 8) return fail(403, 'Your Smart ERP login has no phone number.');
    const org = (await db('SELECT id FROM organizations WHERE lower(name) = lower($1) OR lower(code) = lower($1)', [ERP_ORG])).rows;
    if (org.length !== 1) return fail(500, 'SMART_ERP_ORG in Railway does not match one company here. Use the exact company name.');
    const { rows } = await db(`${LOGIN_SQL} WHERE regexp_replace(u.phone, '\\D', '', 'g') = ANY($1::text[]) AND u.is_active = true AND (u.org_id = $2 OR u.role = 'super_admin')`,
      [[ten, '91' + ten, '0' + ten], org[0].id]);
    if (!rows.length) return fail(403, `No active login in Attendance uses ${ten}. Ask your Super Admin to add it.`);
    if (rows.length > 1) return fail(409, `More than one login in Attendance uses ${ten}. Ask your Super Admin to remove the extra one.`);
    if (!p.isSuper && !(ERP_ROLES[p.role] || []).includes(rows[0].role))
      return fail(403, `Your role in Attendance is ${ROLE_NAME[rows[0].role] || rows[0].role}, which does not match your Smart ERP role. Ask your Super Admin to correct it.`);
    res.json({ ...(await loginResult(rows[0])), home: from });
  } catch (e) { console.error('ERP login error:', e); res.status(500).json({ error: 'Server error. Please try again.', home: ERP_HOMES.includes(req.body?.from) ? req.body.from : undefined }); }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { phone, password } = req.body;
    if (!phone || !password)
      return res.status(400).json({ error: 'Phone and password required' });

    const { rows } = await db(`${LOGIN_SQL} WHERE u.phone = $1 AND u.is_active = true`, [phone]);
    if (!rows[0]) return res.status(401).json({ error: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, rows[0].password_hash);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    res.json(await loginResult(rows[0]));
  } catch (e) {
    console.error('Login error:', e);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/auth/change-password', auth(), async (req, res) => {
  try {
    const { current_password, new_password } = req.body;
    const { rows } = await db('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);
    if (!rows[0] || !(await bcrypt.compare(current_password, rows[0].password_hash)))
      return res.status(400).json({ error: 'Current password incorrect' });
    const hash = await bcrypt.hash(new_password, 10);
    await db('UPDATE users SET password_hash = $1 WHERE id = $2', [hash, req.user.id]);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// ORGANIZATIONS
// ============================================================

app.get('/api/orgs', auth(['super_admin']), async (req, res) => {
  try {
    const { rows } = await db(`
      SELECT o.*,
        (SELECT COUNT(*) FROM users u WHERE u.org_id = o.id AND u.role = 'employee') AS employee_count,
        (SELECT COUNT(*) FROM branches b WHERE b.org_id = o.id AND b.is_active = true) AS branch_count
      FROM organizations o ORDER BY o.created_at
    `);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/orgs', auth(['super_admin']), async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query(
      'INSERT INTO organizations (name, code, plan) VALUES ($1, $2, $3) RETURNING *',
      [req.body.name, req.body.code.toUpperCase(), req.body.plan || 'basic']
    );
    await client.query('INSERT INTO org_settings (org_id) VALUES ($1)', [rows[0].id]);
    await client.query('COMMIT');
    res.json(rows[0]);
  } catch (e) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: e.message });
  } finally { client.release(); }
});

app.get('/api/orgs/:id/settings', auth(), async (req, res) => {
  try {
    const oid = req.params.id === 'me' ? orgId(req) : req.params.id;
    const { rows } = await db('SELECT * FROM org_settings WHERE org_id = $1', [oid]);
    res.json(rows[0] || {});
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.patch('/api/orgs/:id/settings', auth(['super_admin', 'org_admin', 'branch_admin']), async (req, res) => {
  try {
    const oid = req.params.id === 'me' ? orgId(req) : req.params.id;
    const allowed = ['grace_period_mins', 'late_deduction_per_occ', 'max_allowed_lates_per_month',
      'excess_late_penalty', 'unauth_leave_penalty', 'no_show_penalty', 'casual_leave_per_month',
      'auto_checkout_time', 'min_working_hours', 'working_days_per_month', 'geo_fence_radius_meters',
      'monthly_grace_days', 'excess_late_deduction', 'chronic_late_threshold', 'chronic_late_deduction',
      'advance_notice_days', 'max_advance_amount', 'missed_checkout_penalty', 'auto_checkout_lead_mins'];
    const updates = allowed.filter(f => req.body[f] !== undefined);
    if (!updates.length) return res.status(400).json({ error: 'Nothing to update' });
    const set = updates.map((f, i) => `${f} = $${i + 2}`).join(', ');
    await db(`UPDATE org_settings SET ${set}, updated_at = now() WHERE org_id = $1`,
      [oid, ...updates.map(f => req.body[f])]);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// BRANCHES
// ============================================================

app.get('/api/branches', auth(), async (req, res) => {
  try {
    const oid = orgId(req);
    const { rows } = await db(
      'SELECT * FROM branches WHERE org_id = $1 AND is_active = true ORDER BY name', [oid]);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/branches', auth(['super_admin', 'org_admin', 'branch_admin']), async (req, res) => {
  try {
    const oid = orgId(req);
    const { name, address, lat, lng, radius } = req.body;
    const { rows } = await db(
      'INSERT INTO branches (org_id,name,address,lat,lng,radius) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
      [oid, name, address, lat, lng, radius || 200]);
    res.json(rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.patch('/api/branches/:id', auth(['super_admin', 'org_admin', 'branch_admin']), async (req, res) => {
  try {
    const { name, address, lat, lng, radius, is_active } = req.body;
    await db(
      'UPDATE branches SET name=COALESCE($1,name),address=COALESCE($2,address),lat=COALESCE($3,lat),lng=COALESCE($4,lng),radius=COALESCE($5,radius),is_active=COALESCE($6,is_active),updated_at=now() WHERE id=$7',
      [name ?? null, address ?? null, lat ?? null, lng ?? null, radius ?? null, is_active ?? null, req.params.id]);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// EMPLOYEES — full version with status, manager, joining
// ============================================================

app.get('/api/employees', auth(['super_admin', 'org_admin', 'branch_admin']), async (req, res) => {
  try {
    const oid = orgId(req);
    const { rows } = await db(`
      SELECT u.id, u.org_id, u.branch_id, u.name, u.phone, u.role,
             u.designation, u.salary, u.default_shift_id, u.is_active,
             u.status, u.manager_id, u.date_of_joining, u.employee_code,
             u.relieving_date, u.relieving_reason, u.created_at, u.is_field, u.gender, u.photo, jc.sunday_off, u.job_category_id, u.working_days_type, u.proxy_ok, u.kiosk_ok,
             u.aadhaar_no, u.blood_group, u.address, u.emergency_contact_name, u.emergency_contact_no,
             b.name AS branch_name, jc.name AS job_category_name, st.name AS default_shift_name,
             m.name AS manager_name
      FROM users u
      LEFT JOIN branches b ON b.id = u.branch_id
      LEFT JOIN job_categories jc ON jc.id = u.job_category_id
      LEFT JOIN shift_templates st ON st.id = u.default_shift_id
      LEFT JOIN users m ON m.id = u.manager_id
      WHERE u.org_id = $1
        AND u.role NOT IN ('super_admin')
        ${(req.query.include_inactive === '1' || req.query.include_inactive === 'true') ? '' : "AND u.is_active = true AND COALESCE(u.status,'active') NOT IN ('relieved','terminated')"}
        ${req.user.role === 'branch_admin' ? "AND u.branch_id = '" + req.user.branch_id + "'" : ''}
      ORDER BY u.name
    `, [oid]);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// All inactive/terminated/relieved staff (for reinstate UI)
app.get('/api/employees/all', auth(['super_admin', 'org_admin']), async (req, res) => {
  try {
    const { rows } = await db(`
      SELECT u.id, u.name, u.phone, u.designation, u.status, u.is_active, u.relieving_date, u.relieving_reason, b.name AS branch_name
      FROM users u LEFT JOIN branches b ON b.id = u.branch_id
      WHERE u.org_id = $1 AND u.role NOT IN ('super_admin')
        AND (u.is_active = false OR u.status IN ('terminated','relieved'))
      ORDER BY u.name`, [orgId(req)]);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.patch('/api/employees/:id/reinstate', auth(['super_admin', 'org_admin']), async (req, res) => {
  try {
    const oid = orgId(req);
    const r = oid
      ? await db(`UPDATE users SET is_active=true, status='active', relieving_date=NULL, relieving_reason=NULL WHERE id=$1 AND org_id=$2`, [req.params.id, oid])
      : await db(`UPDATE users SET is_active=true, status='active', relieving_date=NULL, relieving_reason=NULL WHERE id=$1`, [req.params.id]);
    if (!r.rowCount) return res.status(404).json({ error: 'Employee not found' });
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});


app.post('/api/employees', auth(['super_admin', 'org_admin', 'branch_admin']), async (req, res) => {
  try {
    const oid = orgId(req);
    const { name, phone, password, branch_id, role, designation, salary,
      default_shift_id, manager_id, date_of_joining, employee_code, is_field, gender,
      aadhaar_no, blood_group, address, emergency_contact_name, emergency_contact_no, job_category_id } = req.body;
    if (req.user.role === 'branch_admin') { req.body.branch_id = req.user.branch_id; req.body.role = 'employee'; }
    if (aadhaar_no && !/^\d{12}$/.test(String(aadhaar_no).replace(/\s/g, ''))) return res.status(400).json({ error: 'Aadhaar must be 12 digits' });
    const hash = await bcrypt.hash(password || '1234', 10);
    const { rows } = await db(
      `INSERT INTO users
        (org_id, branch_id, name, phone, password_hash, role, designation,
         salary, default_shift_id, manager_id, date_of_joining, employee_code, status, is_field, gender,
         aadhaar_no, blood_group, address, emergency_contact_name, emergency_contact_no, job_category_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'active',$13,$14,$15,$16,$17,$18,$19,$20)
       RETURNING id, name, phone, role, designation, salary`,
      [oid, req.body.branch_id, name, phone, hash, req.body.role || 'employee', designation,
        salary || 0, default_shift_id || null, manager_id || null,
        date_of_joining || null, employee_code || null, !!is_field, ['male','female'].includes(gender)?gender:null,
        aadhaar_no ? String(aadhaar_no).replace(/\s/g, '') : null, blood_group || null, address || null, emergency_contact_name || null, emergency_contact_no || null, job_category_id || null]
    );
    res.json(rows[0]);
  } catch (e) {
    if (e.message.includes('unique')) {
      try {
        const { rows: ex } = await db('SELECT name, status, is_active FROM users WHERE phone=$1 LIMIT 1', [req.body.phone]);
        if (ex[0]) {
          const gone = ex[0].is_active === false ? 'removed' : ex[0].status;
          return res.status(400).json({ error: `Phone already exists: ${ex[0].name} (${gone}). Open Staff > Inactive and tap Reinstate instead of adding again.` });
        }
      } catch (_) {}
      res.status(400).json({ error: 'Phone number already exists' });
    }
    else res.status(500).json({ error: e.message });
  }
});

app.patch('/api/employees/:id', auth(['super_admin', 'org_admin', 'branch_admin']), async (req, res) => {
  try {
    const { name, phone, branch_id, designation, salary, default_shift_id, is_active,
      status, relieving_date, relieving_reason, manager_id,
      date_of_joining, employee_code, working_days_type, job_category_id, is_field, gender,
      aadhaar_no, blood_group, address, emergency_contact_name, emergency_contact_no } = req.body;
    if (aadhaar_no && !/^\d{12}$/.test(String(aadhaar_no).replace(/\s/g, ''))) return res.status(400).json({ error: 'Aadhaar must be 12 digits' });
    const tg = await teamGuard(req, req.params.id);
    if (tg) return res.status(403).json({ error: tg });
    if (req.body.proxy_ok !== undefined) await db('UPDATE users SET proxy_ok=$2 WHERE id=$1', [req.params.id, !!req.body.proxy_ok]);
    if (req.body.kiosk_ok !== undefined) await db('UPDATE users SET kiosk_ok=$2 WHERE id=$1', [req.params.id, !!req.body.kiosk_ok]);
    if (req.user.role === 'branch_admin' && branch_id && String(branch_id) !== String(req.user.branch_id)) return res.status(403).json({ error: 'Only Org Admin can move staff to another branch' });
    if (is_active === false && req.user.role === 'branch_admin') {
      return res.status(403).json({ error: 'Only Org Admin or Super Admin can remove staff' });
    }
    const { rows: cur } = await db('SELECT * FROM users WHERE id=$1', [req.params.id]);
    if (!cur[0]) return res.status(404).json({ error: 'Employee not found' });
    const c = cur[0];
    await db(
      `UPDATE users SET name=$1, phone=$2, branch_id=$3, designation=$4, salary=$5,
        default_shift_id=$6, is_active=$7, status=$8, relieving_date=$9,
        relieving_reason=$10, manager_id=$11, date_of_joining=$12,
        employee_code=$13, working_days_type=$14, job_category_id=$15, is_field=$17, gender=$18,
        aadhaar_no=$19, blood_group=$20, address=$21, emergency_contact_name=$22, emergency_contact_no=$23,
        updated_at=now() WHERE id=$16`,
      [
        name ?? c.name,
        phone ?? c.phone,
        branch_id ?? c.branch_id,
        designation ?? c.designation,
        salary ?? c.salary,
        default_shift_id !== undefined ? (default_shift_id||null) : c.default_shift_id,
        is_active ?? c.is_active,
        status ?? c.status,
        relieving_date !== undefined ? (relieving_date||null) : c.relieving_date,
        relieving_reason !== undefined ? (relieving_reason||null) : c.relieving_reason,
        manager_id !== undefined ? (manager_id||null) : c.manager_id,
        date_of_joining !== undefined ? (date_of_joining||null) : c.date_of_joining,
        employee_code !== undefined ? (employee_code||null) : c.employee_code,
        working_days_type ?? c.working_days_type ?? 30,
        job_category_id !== undefined ? (job_category_id||null) : c.job_category_id,
        req.params.id, is_field ?? c.is_field ?? false,
        gender !== undefined ? (['male','female'].includes(gender)?gender:null) : c.gender,
        aadhaar_no !== undefined ? (aadhaar_no ? String(aadhaar_no).replace(/\s/g, '') : null) : c.aadhaar_no,
        blood_group !== undefined ? (blood_group||null) : c.blood_group,
        address !== undefined ? (address||null) : c.address,
        emergency_contact_name !== undefined ? (emergency_contact_name||null) : c.emergency_contact_name,
        emergency_contact_no !== undefined ? (emergency_contact_no||null) : c.emergency_contact_no
      ]
    );
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/employees/:id/reset-password', auth(['super_admin', 'org_admin', 'branch_admin']), async (req, res) => {
  try {
    const hash = await bcrypt.hash(req.body.password, 10);
    await db('UPDATE users SET password_hash=$1 WHERE id=$2', [hash, req.params.id]);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// STATUS HISTORY
// ============================================================

app.get('/api/status-history', auth(), async (req, res) => {
  try {
    const { employee_id } = req.query;
    const { rows } = await db(
      `SELECT sh.*, u.name as changed_by_name
       FROM status_history sh
       LEFT JOIN users u ON u.id = sh.changed_by
       WHERE sh.employee_id = $1
       ORDER BY sh.created_at DESC LIMIT 50`,
      [employee_id || req.user.id]
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/status-history', auth(['super_admin', 'org_admin', 'branch_admin']), async (req, res) => {
  try {
    const { employee_id, org_id, old_status, new_status, reason, effective_date } = req.body;
    const { rows } = await db(
      `INSERT INTO status_history (employee_id, org_id, old_status, new_status, reason, effective_date, changed_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [employee_id, org_id, old_status, new_status, reason, effective_date, req.user.id]
    );
    res.json(rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// SHIFTS
// ============================================================

app.get('/api/shifts', auth(), async (req, res) => {
  try {
    const oid = orgId(req);
    const { rows } = await db(
      'SELECT * FROM shift_templates WHERE org_id=$1 AND is_active=true ORDER BY start_time', [oid]);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/my-shift-info — returns employee's default shift + org default
app.get('/api/my-shift-info', auth(['employee','branch_admin']), async (req, res) => {
  try {
    const { rows } = await db(`
      SELECT
        emp_shift.id AS emp_shift_id, emp_shift.name AS emp_shift_name,
        emp_shift.start_time AS emp_start, emp_shift.end_time AS emp_end,
        org_shift.id AS org_shift_id, org_shift.name AS org_shift_name,
        org_shift.start_time AS org_start, org_shift.end_time AS org_end
      FROM users u
      LEFT JOIN shift_templates emp_shift ON emp_shift.id = u.default_shift_id
      LEFT JOIN org_settings os ON os.org_id = u.org_id
      LEFT JOIN shift_templates org_shift ON org_shift.id = os.default_shift_id
      WHERE u.id = $1
    `, [req.user.id]);
    res.json(rows[0] || {});
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/shifts', auth(['super_admin', 'org_admin', 'branch_admin']), async (req, res) => {
  try {
    const oid = orgId(req);
    const { name, start_time, end_time, break_mins, color } = req.body;
    const { rows } = await db(
      'INSERT INTO shift_templates (org_id,name,start_time,end_time,break_mins,color) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
      [oid, name, start_time, end_time, break_mins || 60, color || '#3b82f6']);
    res.json(rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.patch('/api/shifts/:id', auth(['super_admin', 'org_admin', 'branch_admin']), async (req, res) => {
  try {
    const { name, start_time, end_time, break_mins, color, is_active } = req.body;
    await db('UPDATE shift_templates SET name=$1,start_time=$2,end_time=$3,break_mins=$4,color=$5,is_active=$6 WHERE id=$7',
      [name, start_time, end_time, break_mins, color, is_active ?? true, req.params.id]);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// SCHEDULES
// ============================================================

app.get('/api/schedules', auth(), async (req, res) => {
  try {
    const oid = orgId(req);
    const { from, to, employee_id } = req.query;
    const todayDate = nowIST().date;
    let sql = `
      SELECT ss.*, st.name AS shift_name, st.start_time, st.end_time, st.break_mins, st.color,
             u.name AS employee_name
      FROM shift_schedules ss
      JOIN shift_templates st ON st.id = ss.shift_id
      JOIN users u ON u.id = ss.employee_id
      WHERE ss.org_id = $1 AND ss.date BETWEEN $2 AND $3
    `;
    const params = [oid, from || todayDate, to || todayDate];
    if (employee_id) { sql += ' AND ss.employee_id = $4'; params.push(employee_id); }
    else if (req.user.role === 'employee') { sql += ' AND ss.employee_id = $4'; params.push(req.user.id); }
    sql += ' ORDER BY ss.date, u.name';
    const { rows } = await db(sql, params);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/schedules/bulk', auth(['super_admin', 'org_admin', 'branch_admin']), async (req, res) => {
  const oid = orgId(req);
  const { employee_id, shift_id, from, to, skip_sundays, rotation } = req.body;
  { const tg = await teamGuard(req, employee_id); if (tg) return res.status(403).json({ error: tg }); }
  const client = await pool.connect();
  let count = 0;
  try {
    await client.query('BEGIN');
    const start = new Date(from + 'T12:00:00'), end = new Date(to + 'T12:00:00');
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      if (skip_sundays && d.getDay() === 0) continue;
      const ds = d.toISOString().split('T')[0];
      const sid = rotation ? rotation[count % rotation.length] : shift_id;
      if (!sid) { count++; continue; }
      await client.query(`
        INSERT INTO shift_schedules (org_id,employee_id,shift_id,date,is_override,source)
        VALUES ($1,$2,$3,$4,false,'bulk')
        ON CONFLICT (employee_id,date,is_override)
        DO UPDATE SET shift_id=EXCLUDED.shift_id, source='bulk'
      `, [oid, employee_id, sid, ds]);
      count++;
    }
    await client.query('COMMIT');
    res.json({ ok: true, days_scheduled: count });
  } catch (e) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: e.message });
  } finally { client.release(); }
});

app.post('/api/schedules/override', auth(['super_admin', 'org_admin', 'branch_admin']), async (req, res) => {
  try {
    const oid = orgId(req);
    const { employee_id, shift_id, date, note } = req.body;
    { const tg = await teamGuard(req, employee_id); if (tg) return res.status(403).json({ error: tg }); }
    await db(`
      INSERT INTO shift_schedules (org_id,employee_id,shift_id,date,is_override,override_note,overridden_by,source)
      VALUES ($1,$2,$3,$4,true,$5,$6,'override')
      ON CONFLICT (employee_id,date,is_override)
      DO UPDATE SET shift_id=EXCLUDED.shift_id, override_note=EXCLUDED.override_note, overridden_by=EXCLUDED.overridden_by
    `, [oid, employee_id, shift_id, date, note, req.user.id]);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// SHIFT REQUESTS
// ============================================================

app.get('/api/shift-requests', auth(), async (req, res) => {
  try {
    const oid = orgId(req);
    let sql = `
      SELECT sr.*, st.name AS requested_shift_name, st.start_time, st.end_time,
             u.name AS employee_name, u.designation
      FROM shift_requests sr
      JOIN shift_templates st ON st.id = sr.requested_shift_id
      JOIN users u ON u.id = sr.employee_id
      WHERE sr.org_id = $1
    `;
    const params = [oid];
    if (req.user.role === 'employee') { sql += ' AND sr.employee_id = $2'; params.push(req.user.id); }
    else if (req.user.role === 'branch_admin') { sql += ' AND sr.manager_id = $2'; params.push(req.user.id); }
    sql += ' ORDER BY sr.created_at DESC LIMIT 100';
    const { rows } = await db(sql, params);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/shift-requests', auth(['employee','branch_admin']), async (req, res) => {
  try {
    const oid = req.user.org_id;
    const { requested_shift_id, date, note, manager_id } = req.body;
    const { rows } = await db(
      'INSERT INTO shift_requests (org_id,employee_id,manager_id,requested_shift_id,date,note) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
      [oid, req.user.id, manager_id, requested_shift_id, date, note]);
    // Notify manager
    if (manager_id) {
      await createNotification(manager_id, oid,
        '🔄 Shift Change Request',
        `${req.user.name} requested a shift change for ${date}`,
        'shift_request', rows[0].id);
    }
    res.json(rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.patch('/api/shift-requests/:id', auth(['super_admin', 'org_admin', 'branch_admin']), async (req, res) => {
  try {
    const { status } = req.body;
    const { rows } = await db(
      'UPDATE shift_requests SET status=$1,decided_by=$2,decided_at=now() WHERE id=$3 RETURNING *',
      [status, req.user.id, req.params.id]);
    if (status === 'approved') {
      const r = rows[0];
      await db(`
        INSERT INTO shift_schedules (org_id,employee_id,shift_id,date,is_override,override_note,overridden_by,source)
        VALUES ($1,$2,$3,$4,true,'Approved employee request',$5,'request')
        ON CONFLICT (employee_id,date,is_override)
        DO UPDATE SET shift_id=EXCLUDED.shift_id, overridden_by=EXCLUDED.overridden_by
      `, [r.org_id, r.employee_id, r.requested_shift_id, r.date, req.user.id]);
    }
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// ATTENDANCE
// ============================================================

app.get('/api/attendance', auth(), async (req, res) => {
  try {
    const oid = orgId(req);
    const { from, to, date, employee_id } = req.query;
    const todayDate = nowIST().date;
    let sql = `
      SELECT ar.*,
             ar.date::text AS date,
             ar.check_in_time::text AS check_in_time,
             ar.check_out_time::text AS check_out_time,
             u.name AS employee_name, u.designation,
             b.name AS branch_name, st.name AS shift_name,
             st.start_time AS shift_start, st.end_time AS shift_end,
             (SELECT b2.start_time::text FROM attendance_breaks b2 WHERE b2.record_id=ar.id AND b2.end_time IS NULL LIMIT 1) AS break_start,
             (SELECT eb.name FROM users eb WHERE eb.id::text = ar.edited_by::text) AS edited_by_name
      FROM attendance_records ar
      JOIN users u ON u.id = ar.employee_id AND u.is_active = true
      LEFT JOIN branches b ON b.id = ar.branch_id
      LEFT JOIN shift_templates st ON st.id = ar.shift_id
      WHERE ar.org_id = $1
    `;
    const params = [oid];
    if (date) { params.push(date); sql += ` AND ar.date::text = $${params.length}`; }
    else {
      params.push(from || todayDate); params.push(to || todayDate);
      sql += ` AND ar.date::text BETWEEN $${params.length - 1} AND $${params.length}`;
    }
    if (req.user.role === 'employee') { params.push(req.user.id); sql += ` AND ar.employee_id = $${params.length}`; }
    else if (req.user.role === 'branch_admin') {
      params.push(req.user.branch_id); sql += ` AND ar.branch_id = $${params.length}`;
      if (employee_id) { params.push(employee_id); sql += ` AND ar.employee_id = $${params.length}`; }
    }
    else if (employee_id) { params.push(employee_id); sql += ` AND ar.employee_id = $${params.length}`; }
    sql += ' ORDER BY ar.date DESC, COALESCE(ar.slot,1) ASC, u.name LIMIT 8000';
    const { rows } = await db(sql, params);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Check-in
// Staff without a phone: a colleague of the same branch marks attendance for them (person must be flagged proxy_ok; the marker still has to be at the store).
// Store computer (terminal): registered by an admin; approved staff (kiosk_ok) log in on it and mark with a selfie. Selfies are deleted after 7 days.
async function terminalOk(req, res, kind) {
  const tok = req.body && req.body.terminal_token;
  if (!tok) return true;
  const { rows } = await db('SELECT branch_id FROM store_terminals WHERE token=$1', [tok]);
  const { rows: u } = await db('SELECT kiosk_ok, branch_id FROM users WHERE id=$1', [req.user.id]);
  if (!rows[0] || !u[0]?.kiosk_ok || String(rows[0].branch_id) !== String(u[0].branch_id)) { res.status(403).json({ error: 'This staff member is not approved to mark on the store computer' }); return false; }
  if (kind) {
    const { rows: p } = await db(`SELECT id FROM attendance_photos WHERE employee_id=$1 AND kind=$2 AND created_at > now() - interval '10 minutes' LIMIT 1`, [req.user.id, kind]);
    if (!p[0]) { res.status(400).json({ error: 'Take a selfie first' }); return false; }
  }
  req.body.geo_verified = true;
  return true;
}
app.post('/api/terminals', auth(['super_admin', 'org_admin', 'branch_admin']), async (req, res) => {
  try {
    const { branch_id, name } = req.body || {};
    const { rows: b } = await db('SELECT id, org_id, name FROM branches WHERE id=$1', [branch_id]);
    if (!b[0]) return res.status(404).json({ error: 'Branch not found' });
    if (req.user.role === 'branch_admin' && String(b[0].id) !== String(req.user.branch_id)) return res.status(403).json({ error: 'Only for your own branch' });
    const token = randomBytes(24).toString('hex');
    await db('INSERT INTO store_terminals (org_id, branch_id, token, name) VALUES ($1,$2,$3,$4)', [b[0].org_id, b[0].id, token, name || (b[0].name + ' store computer')]);
    res.json({ token, branch_id: b[0].id, branch_name: b[0].name });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/attendance/terminal-photo', auth(['employee', 'branch_admin']), async (req, res) => {
  try {
    const { photo, kind } = req.body || {};
    if (!req.body?.terminal_token) return res.status(400).json({ error: 'Store computer not registered' });
    if (!(await terminalOk(req, res, null))) return;
    if (!['in', 'out'].includes(kind) || typeof photo !== 'string' || !photo.startsWith('data:image/') || photo.length > 200000) return res.status(400).json({ error: 'Invalid photo' });
    await db('INSERT INTO attendance_photos (org_id, employee_id, branch_id, date, kind, photo) VALUES ($1,$2,$3,$4,$5,$6)', [req.user.org_id, req.user.id, req.user.branch_id, nowIST().date, kind, photo]);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
app.get('/api/attendance/photos', auth(['super_admin', 'org_admin', 'branch_admin']), async (req, res) => {
  try {
    const { employee_id, date } = req.query;
    if (req.user.role === 'branch_admin') { const tg = await teamGuard(req, employee_id); if (tg) return res.status(403).json({ error: tg }); }
    const { rows } = await db('SELECT id, kind, photo, created_at FROM attendance_photos WHERE employee_id=$1 AND date::text=$2 ORDER BY created_at', [employee_id, date]);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});
async function applyProxy(req, res) {
  const t = req.body && req.body.for_employee_id;
  if (!t || String(t) === String(req.user.id)) return true;
  const { rows } = await db('SELECT id, org_id, branch_id, role, name, phone FROM users WHERE id=$1 AND is_active=true AND proxy_ok=true', [t]);
  if (!rows[0] || String(rows[0].branch_id) !== String(req.user.branch_id)) { res.status(403).json({ error: 'You cannot mark attendance for this person' }); return false; }
  const by = req.user;
  req.user = { ...by, ...rows[0] };
  req.body.device_fp = null;
  createNotification(rows[0].id, rows[0].org_id, 'Attendance marked for you', `${by.name} marked your attendance.`, 'proxy_mark', null).catch(() => {});
  return true;
}
app.get('/api/attendance/proxy-list', auth(['employee', 'branch_admin']), async (req, res) => {
  try {
    const { date } = nowIST();
    const { rows } = await db(`
      SELECT u.id, u.name, u.designation, u.photo, u.gender,
        EXISTS (SELECT 1 FROM attendance_records ar WHERE ar.employee_id=u.id AND ar.date::text=$2 AND ar.check_in_time IS NOT NULL AND ar.check_out_time IS NULL) AS open
      FROM users u WHERE u.branch_id=$1 AND u.proxy_ok=true AND u.is_active=true AND u.id<>$3 ORDER BY u.name`, [req.user.branch_id, date, req.user.id]);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/attendance/checkin', auth(['employee','branch_admin']), async (req, res) => {
  try {
    if (!(await applyProxy(req, res))) return;
    if (!(await terminalOk(req, res, 'in'))) return;
    const { branch_id, geo_lat, geo_lng, geo_verified, device_fp } = req.body;

    // ── DEVICE BINDING CHECK ─────────────────────────────────
    if (device_fp) {
      const { rows: userRows } = await db(
        'SELECT registered_device_fp FROM users WHERE id=$1', [req.user.id]
      ).catch(() => ({ rows: [] }));

      const registeredFp = userRows[0]?.registered_device_fp;

      if (registeredFp) {
        // Auto-update device fp if changed (browser update etc)
        if (registeredFp !== device_fp) {
          await db('UPDATE users SET registered_device_fp=$1, registered_device_at=now() WHERE id=$2',
            [device_fp, req.user.id]).catch(()=>{});
        }
      } else {
        // First time — register this device automatically
        await db(
          'UPDATE users SET registered_device_fp=$1, registered_device_at=now() WHERE id=$2',
          [device_fp, req.user.id]
        ).catch(() => {});
      }

      // Also check: another employee currently checked in on same device
      const istDate = nowIST().date;
      const { rows: activeRows } = await db(`
        SELECT u.name AS employee_name
        FROM attendance_records ar
        JOIN users u ON u.id = ar.employee_id
        WHERE ar.device_fp = $1
          AND ar.date::text = $2
          AND ar.employee_id != $3
          AND ar.check_out_time IS NULL
          AND ar.check_in_time IS NOT NULL
        LIMIT 1
      `, [device_fp, istDate, req.user.id]).catch(() => ({ rows: [] }));

      if (activeRows[0]) {
        return res.status(403).json({
          error: `${activeRows[0].employee_name} is currently checked in on this device. They must check out first.`,
          blocked: true,
        });
      }
    }
    const oid = req.user.org_id;
    const { date, time } = nowIST();

    const existing = await db(
      'SELECT id FROM attendance_records WHERE employee_id=$1 AND date=$2 AND check_in_time IS NOT NULL',
      [req.user.id, date]);
    if (existing.rows[0]) return res.status(400).json({ error: 'Already checked in today' });
    // BLOCK: a previous day's check-out is still pending
    const { rows: stale } = await db(
      `SELECT id, date::text AS date FROM attendance_records
       WHERE employee_id=$1 AND date::text < $2 AND check_in_time IS NOT NULL AND check_out_time IS NULL AND COALESCE(checkout_ignored,false)=false
       ORDER BY date LIMIT 1`, [req.user.id, date]);
    if (stale[0]) return res.json({ blocked: true, pendingRecord: stale[0],
      error: `You did not check out on ${stale[0].date}. Request check-out approval from your manager before checking in.` });

    // Clear any ghost records (null check_in_time) before new checkin
    await db('DELETE FROM attendance_records WHERE employee_id=$1 AND date=$2 AND check_in_time IS NULL',
      [req.user.id, date]).catch(()=>{});

    // Resolve shift: override → schedule → default
    const { rows: schedRows } = await db(`
      SELECT ss.shift_id, st.name, st.start_time, st.end_time
      FROM shift_schedules ss JOIN shift_templates st ON st.id = ss.shift_id
      WHERE ss.employee_id=$1 AND ss.date=$2
      ORDER BY ss.is_override DESC LIMIT 1
    `, [req.user.id, date]);

    let shift = schedRows[0];

    // Fallback 1: employee default shift
    if (!shift) {
      const { rows: empDef } = await db(`
        SELECT st.id AS shift_id, st.name, st.start_time, st.end_time
        FROM users u JOIN shift_templates st ON st.id = u.default_shift_id
        WHERE u.id=$1
      `, [req.user.id]);
      shift = empDef[0];
    }

    // Fallback 2: organisation default shift
    if (!shift) {
      const { rows: orgDef } = await db(`
        SELECT st.id AS shift_id, st.name, st.start_time, st.end_time
        FROM org_settings os JOIN shift_templates st ON st.id = os.default_shift_id
        WHERE os.org_id=$1
      `, [req.user.org_id]);
      shift = orgDef[0];
    }

    if (!shift) return res.status(400).json({ error: 'No shift assigned. Ask your admin to set an organisation default shift.' });

    const { rows: settRows } = await db('SELECT * FROM org_settings WHERE org_id=$1', [oid]);
    const grace = settRows[0]?.grace_period_mins || 15;
    const shiftStartMins = toMins(shift.start_time);
    const nowMins = toMins(time);
    let lateMins = nowMins - shiftStartMins;
    if (lateMins < -720) lateMins += 1440;

    const isLate = lateMins > grace;
    const needsApproval = lateMins > grace * 2;

    // Determine slot for split shifts
    const { rows: existingRecs } = await db(
      `SELECT COALESCE(slot,1) as slot, check_out_time FROM attendance_records
       WHERE employee_id=$1 AND date::text=$2 ORDER BY COALESCE(slot,1)`,
      [req.user.id, date]
    ).catch(()=>({rows:[]}));
    const slot1Rec = existingRecs.find(r=>r.slot===1);
    const useSlot = (slot1Rec?.check_out_time) ? 2 : 1;
    if (slot1Rec && !slot1Rec.check_out_time) {
      return res.status(400).json({ error: 'Please check out from your current shift first' });
    }
    if (existingRecs.find(r=>r.slot===2)) {
      return res.status(400).json({ error: 'Both shifts complete for today' });
    }

    const { rows } = await db(`
      INSERT INTO attendance_records
        (org_id,employee_id,branch_id,shift_id,date,check_in_time,slot,
         is_late,late_mins,approval_status,geo_verified,geo_lat,geo_lng,device_fp)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING *
    `, [oid, req.user.id, branch_id, shift.shift_id, date, time, useSlot,
      isLate, Math.max(0, lateMins), needsApproval ? 'pending' : 'approved',
      geo_verified || false, geo_lat || null, geo_lng || null, device_fp || null]);

    if (needsApproval) {
      const { rows: mgr } = await db(
        `SELECT id FROM users WHERE branch_id=$1 AND role IN ('branch_admin','org_admin') LIMIT 1`,
        [req.user.branch_id]);
      await db(`INSERT INTO late_approvals (org_id,record_id,employee_id,manager_id,late_mins,shift_name)
                VALUES ($1,$2,$3,$4,$5,$6)`,
        [oid, rows[0].id, req.user.id, mgr[0]?.id || null, Math.max(0, lateMins), shift.name]);
      // Notify manager of late arrival
      if (mgr[0]?.id) {
        await createNotification(mgr[0].id, oid,
          '⏰ Late Arrival Approval',
          `${req.user.name} is ${Math.max(0,lateMins)} minutes late — needs your approval`,
          'approval_request', rows[0].id);
      }
    }

    res.json({ record: rows[0], isLate, lateMins: Math.max(0, lateMins), needsApproval, shiftName: shift.name });
  } catch (e) {
    console.error('Checkin error:', e);
    res.status(500).json({ error: e.message });
  }
});

// Check-out
app.post('/api/attendance/checkout', auth(['employee','branch_admin']), async (req, res) => {
  try {
    if (!(await applyProxy(req, res))) return;
    if (!(await terminalOk(req, res, 'out'))) return;
    const { date, time } = nowIST();
    const { geo_lat, geo_lng, geo_verified, branch_id: scanBranch } = req.body || {};
    const { rows: me } = await db('SELECT is_field FROM users WHERE id=$1', [req.user.id]);
    // Store staff must scan the store QR to check out; field staff may check out from anywhere
    if (!me[0]?.is_field && !scanBranch) return res.status(400).json({ error: 'Scan the store QR to check out' });
    const { rows } = await db(
      `SELECT ar.*, st.end_time AS shift_end
       FROM attendance_records ar
       LEFT JOIN shift_templates st ON st.id = ar.shift_id
       WHERE ar.employee_id=$1 AND ar.date::text=$2
       AND ar.check_in_time IS NOT NULL AND ar.check_out_time IS NULL
       ORDER BY COALESCE(ar.slot,1) DESC LIMIT 1`,
      [req.user.id, date]);
    if (!rows[0]) return res.status(400).json({ error: 'No active check-in found for today' });
    const rec = rows[0];
    const cinMins2 = toMins(String(rec.check_in_time||"").slice(0,5));
    const nowMins2 = toMins(time);
    const diff2 = nowMins2>=cinMins2?nowMins2-cinMins2:(1440-cinMins2+nowMins2);
    if(diff2<30) return res.status(400).json({error:`Minimum 30 minutes required. ${30-diff2} mins remaining.`});
    let checkoutTime=time, capped=false;
    if(rec.shift_end){
      const endMins=toMins(String(rec.shift_end).slice(0,5));
      const over=nowMins2>endMins?nowMins2-endMins:0;
      if(over>240){checkoutTime=String(rec.shift_end).slice(0,5);capped=true;}
    }
    // close an open break, then subtract total break time
    await db(`UPDATE attendance_breaks SET end_time=$2 WHERE record_id=$1 AND end_time IS NULL`, [rec.id, time]).catch(()=>{});
    const { rows: brk } = await db(`SELECT COALESCE(SUM(GREATEST(0, EXTRACT(EPOCH FROM (end_time-start_time))/60)),0)::int AS m FROM attendance_breaks WHERE record_id=$1`, [rec.id]).catch(()=>({rows:[{m:0}]}));
    const breakMins = Number(brk[0]?.m||0);
    const workedMins=Math.max(0,toMins(checkoutTime)-toMins(String(rec.check_in_time||"").slice(0,5))-breakMins);
    // Detect early checkout
    let isEarly=false, earlyMins=0;
    if(rec.shift_end) {
      const shiftEndM = toMins(String(rec.shift_end).slice(0,5));
      const coMins = toMins(checkoutTime);
      if(coMins < shiftEndM) { isEarly=true; earlyMins=shiftEndM-coMins; }
    }
    await db(
      `UPDATE attendance_records SET check_out_time=$1,worked_mins=$2,
       checkout_type='manual', is_auto_checkout=false,
       is_early_checkout=$3, early_mins=$4,
       checkout_geo_lat=$7, checkout_geo_lng=$8, checkout_geo_verified=$9, break_mins=$10,
       notes=CASE WHEN $5 THEN 'Auto-capped: checked out 4h+ after shift end' ELSE notes END
       WHERE id=$6`,
      [checkoutTime,workedMins,isEarly,earlyMins,capped,rec.id,
       geo_lat||null, geo_lng||null, !!geo_verified, breakMins]
    );
    res.json({ok:true,worked_mins:workedMins,slot:rec.slot||1,capped,is_early:isEarly,early_mins:earlyMins,
      message:capped?`Checkout capped at shift end (${checkoutTime})`:isEarly?`Early checkout — ${earlyMins} mins before shift end`:null});
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Admin mark / edit attendance for any date
app.post('/api/attendance/admin-mark', auth(['super_admin', 'org_admin', 'branch_admin']), async (req, res) => {
  try {
    const oid = orgId(req);
    const { employee_id, date, check_in_time, check_out_time, notes, clear } = req.body;
    const tg = await teamGuard(req, employee_id);
    if (tg) return res.status(403).json({ error: tg });

    // Clear attendance
    if (clear === true) {
      await db('DELETE FROM attendance_records WHERE employee_id=$1 AND date::text=$2', [employee_id, date]);
      return res.json({ ok: true, cleared: true });
    }

    if (!check_in_time) return res.status(400).json({ error: 'Check-in time required' });
    if (!notes || !notes.trim()) return res.status(400).json({ error: 'Reason for edit is required' });

    const { rows: sch } = await db(`
      SELECT ss.shift_id, st.start_time
      FROM shift_schedules ss JOIN shift_templates st ON st.id=ss.shift_id
      WHERE ss.employee_id=$1 AND ss.date=$2 ORDER BY ss.is_override DESC LIMIT 1
    `, [employee_id, date]);

    const cinMins = toMins(check_in_time);
    const workedMins = check_out_time ? Math.max(0, toMins(check_out_time) - cinMins) : null;

    // Recalculate late based on NEW check-in time
    const { rows: shiftInfo } = await db(`
      SELECT COALESCE(
        (SELECT st.start_time FROM shift_schedules ss
         JOIN shift_templates st ON st.id=ss.shift_id
         WHERE ss.employee_id=$1 AND ss.date::text=$2
         ORDER BY ss.is_override DESC LIMIT 1),
        (SELECT st.start_time FROM users u
         JOIN shift_templates st ON st.id=u.default_shift_id WHERE u.id=$1),
        (SELECT st.start_time FROM org_settings os
         JOIN shift_templates st ON st.id=os.default_shift_id
         WHERE os.org_id=(SELECT org_id FROM users WHERE id=$1))
      ) AS start_time
    `, [employee_id, date]);
    const { rows: graceInfo } = await db(
      'SELECT grace_period_mins FROM org_settings WHERE org_id=(SELECT org_id FROM users WHERE id=$1)',
      [employee_id]
    );
    const grace2 = Number(graceInfo[0]?.grace_period_mins || 15);
    const shiftStartMins = shiftInfo[0]?.start_time
      ? toMins(String(shiftInfo[0].start_time).slice(0,5)) : null;
    const newCinMins = toMins(check_in_time);
    const keepIsLate = shiftStartMins !== null ? (newCinMins - shiftStartMins > grace2) : false;
    const keepLateMins = shiftStartMins !== null ? Math.max(0, newCinMins - shiftStartMins) : 0;

    await db(`
      INSERT INTO attendance_records
        (org_id,employee_id,shift_id,date,check_in_time,check_out_time,worked_mins,
         is_late,late_mins,approval_status,admin_edited,edited_by,edited_at,geo_verified,notes,checkout_type)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'approved',true,$10,now(),false,$11,'manual')
      ON CONFLICT (employee_id,date)
      DO UPDATE SET check_in_time=$5,check_out_time=$6,worked_mins=$7,
                    is_late=$8,late_mins=$9,
                    approval_status='approved',admin_edited=true,edited_by=$10,edited_at=now(),
                    notes=$11,checkout_type='manual',updated_at=now()
    `, [oid, employee_id, sch[0]?.shift_id || null, date, check_in_time, check_out_time || null,
      workedMins, keepIsLate, keepLateMins, req.user.id, notes]);
    // an edit that supplies a check-out must leave nothing open on that day (extra slots / duplicate rows would keep blocking check-in)
    if (check_out_time) {
      await db(`UPDATE attendance_records SET check_out_time=$3, worked_mins=GREATEST(0, EXTRACT(EPOCH FROM ($3::time - check_in_time))/60)::int, admin_edited=true, edited_by=$4, edited_at=now()
                WHERE employee_id=$1 AND date::text=$2 AND check_in_time IS NOT NULL AND check_out_time IS NULL`,
        [employee_id, date, check_out_time, req.user.id]).catch(() => {});
      await db(`UPDATE checkout_requests SET status='superseded' WHERE status='pending' AND employee_id=$1 AND record_id IN (SELECT id FROM attendance_records WHERE employee_id=$1 AND date::text=$2)`, [employee_id, date]).catch(() => {});
    }

    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// APPROVALS
// ============================================================

app.get('/api/approvals', auth(['super_admin', 'org_admin', 'branch_admin']), async (req, res) => {
  try {
    const oid = orgId(req);
    let sql = `
      SELECT la.*, u.name AS employee_name, u.designation
      FROM late_approvals la JOIN users u ON u.id=la.employee_id
      WHERE la.org_id=$1 AND la.status='pending'
    `;
    const params = [oid];
    if (req.user.role === 'branch_admin') { params.push(req.user.id); sql += ` AND la.manager_id=$${params.length}`; }
    sql += ' ORDER BY la.created_at DESC';
    const { rows } = await db(sql, params);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.patch('/api/approvals/:id', auth(['super_admin', 'org_admin', 'branch_admin']), async (req, res) => {
  try {
    const { rows } = await db(
      'UPDATE late_approvals SET status=$1,decided_by=$2,decided_at=now() WHERE id=$3 RETURNING record_id,employee_id,org_id',
      [req.body.status, req.user.id, req.params.id]);
    await db('UPDATE attendance_records SET approval_status=$1 WHERE id=$2',
      [req.body.status, rows[0].record_id]);
    // Notify employee of decision
    const decision = req.body.status === 'approved' ? '✅ Approved' : '❌ Rejected';
    await createNotification(rows[0].employee_id, rows[0].org_id,
      `Late arrival ${decision}`,
      `Your late arrival request has been ${req.body.status} by ${req.user.name}`,
      'approval_decision', req.params.id);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// LEAVES — with audit log, edit, delete
// ============================================================

app.get('/api/leaves', auth(), async (req, res) => {
  try {
    const oid = orgId(req);
    const { from, to, employee_id } = req.query;
    let sql = `
      SELECT l.*, l.date::text AS date, u.name AS employee_name, r.name AS recorded_by_name
      FROM leaves l
      JOIN users u ON u.id = l.employee_id
      LEFT JOIN users r ON r.id = l.recorded_by
      WHERE l.org_id = $1
    `;
    const params = [oid];
    if (req.user.role === 'employee') { params.push(req.user.id); sql += ` AND l.employee_id=$${params.length}`; }
    else if (req.user.role === 'branch_admin') { params.push(req.user.branch_id); sql += ` AND u.branch_id=$${params.length}`; if (employee_id) { params.push(employee_id); sql += ` AND l.employee_id=$${params.length}`; } }
    else if (employee_id) { params.push(employee_id); sql += ` AND l.employee_id=$${params.length}`; }
    if (from) { params.push(from); sql += ` AND l.date::text>=$${params.length}`; }
    if (to) { params.push(to); sql += ` AND l.date::text<=$${params.length}`; }
    sql += ' ORDER BY l.date DESC LIMIT 5000';
    const { rows } = await db(sql, params);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/leaves', auth(['super_admin', 'org_admin', 'branch_admin']), async (req, res) => {
  try {
    const oid = orgId(req);
    const { employee_id, date, type, reason } = req.body;
    const tg = await teamGuard(req, employee_id);
    if (tg) return res.status(403).json({ error: tg });
    const { rows } = await db(
      'INSERT INTO leaves (org_id,employee_id,date,type,reason,recorded_by) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
      [oid, employee_id, date, type, reason, req.user.id]);

    // Audit log
    await db(`
      INSERT INTO leave_audit_log (leave_id, org_id, employee_id, action, new_data, changed_by, changed_by_name)
      VALUES ($1,$2,$3,'created',$4,$5,$6)
    `, [rows[0].id, oid, employee_id,
        JSON.stringify({ type, date, reason }),
        req.user.id, req.user.name]).catch(() => {}); // silent if table doesn't exist yet

    res.json(rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.patch('/api/leaves/:id', auth(['super_admin', 'org_admin', 'branch_admin']), async (req, res) => {
  try {
    const { type, reason, date } = req.body;
    // Get old data for audit
    const { rows: old } = await db('SELECT * FROM leaves WHERE id=$1', [req.params.id]);
    if (old[0]) { const tg = await teamGuard(req, old[0].employee_id); if (tg) return res.status(403).json({ error: tg }); }
    await db('UPDATE leaves SET type=$1, reason=$2, date=$3 WHERE id=$4',
      [type, reason, date, req.params.id]);

    // Audit log
    if (old[0]) {
      await db(`
        INSERT INTO leave_audit_log (leave_id, org_id, employee_id, action, old_data, new_data, changed_by, changed_by_name)
        VALUES ($1,$2,$3,'edited',$4,$5,$6,$7)
      `, [req.params.id, old[0].org_id, old[0].employee_id,
          JSON.stringify({ type: old[0].type, date: old[0].date, reason: old[0].reason }),
          JSON.stringify({ type, date, reason }),
          req.user.id, req.user.name]).catch(() => {});
    }

    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/leaves/:id', auth(['super_admin', 'org_admin', 'branch_admin']), async (req, res) => {
  try {
    // Get old data for audit before deleting
    const { rows: old } = await db('SELECT * FROM leaves WHERE id=$1', [req.params.id]);
    if (old[0]) { const tg = await teamGuard(req, old[0].employee_id); if (tg) return res.status(403).json({ error: tg }); }
    if (old[0]) {
      await db(`
        INSERT INTO leave_audit_log (leave_id, org_id, employee_id, action, old_data, changed_by, changed_by_name)
        VALUES ($1,$2,$3,'deleted',$4,$5,$6)
      `, [req.params.id, old[0].org_id, old[0].employee_id,
          JSON.stringify({ type: old[0].type, date: old[0].date, reason: old[0].reason }),
          req.user.id, req.user.name]).catch(() => {});
    }
    await db('DELETE FROM leaves WHERE id=$1', [req.params.id]);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/leaves/audit — full audit trail
app.get('/api/leaves/audit', auth(['super_admin', 'org_admin', 'branch_admin']), async (req, res) => {
  try {
    const oid = orgId(req);
    const { employee_id, from, to } = req.query;
    let sql = `
      SELECT al.*, u.name AS employee_name
      FROM leave_audit_log al
      LEFT JOIN users u ON u.id = al.employee_id
      WHERE al.org_id = $1
    `;
    const params = [oid];
    if (employee_id) { params.push(employee_id); sql += ` AND al.employee_id=$${params.length}`; }
    if (from) { params.push(from); sql += ` AND al.created_at::date>=$${params.length}`; }
    if (to) { params.push(to); sql += ` AND al.created_at::date<=$${params.length}`; }
    sql += ' ORDER BY al.created_at DESC LIMIT 200';
    const { rows } = await db(sql, params);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// SALARY — employee self-service endpoint (with advance deductions + grace slabs)
// ============================================================

app.get('/api/my-salary', auth(['employee','branch_admin']), async (req, res) => {
  try {
    const now = new Date();
    const y = parseInt(req.query.year || now.getFullYear());
    const m = parseInt(req.query.month || (now.getMonth() + 1));
    const from = `${y}-${pad(m)}-01`;
    const to = lastDayStr(y, m);

    const [{ rows: settRows }, { rows: att }, { rows: lvs }, { rows: uRows }, { rows: advRows }] = await Promise.all([
      db('SELECT * FROM org_settings WHERE org_id=$1', [req.user.org_id]),
      db('SELECT * FROM attendance_records WHERE employee_id=$1 AND date BETWEEN $2 AND $3', [req.user.id, from, to]),
      db('SELECT * FROM leaves WHERE employee_id=$1 AND date BETWEEN $2::date AND $3::date', [req.user.id, from, to]),
      db('SELECT u.salary, u.working_days_type, jc.sunday_off FROM users u LEFT JOIN job_categories jc ON jc.id=u.job_category_id WHERE u.id=$1', [req.user.id]),
      db(`SELECT COALESCE(SUM(amount),0) AS monthly_deduction
          FROM salary_advances
          WHERE employee_id=$1
            AND status IN ('approved','recovering')
            AND created_at::date > make_date(CASE WHEN $3=1 THEN $2-1 ELSE $2 END,
            CASE WHEN $3=1 THEN 12 ELSE $3-1 END, 10)
            AND created_at::date <= make_date(CASE WHEN $3=12 THEN $2+1 ELSE $2 END,
            CASE WHEN $3=12 THEN 1 ELSE $3+1 END, 10)`, [req.user.id, y, m]),
    ]);

    const s = settRows[0] || {};
    const salary = Number(uRows[0]?.salary || 0);
    const workingDays = 30;
    // Get job category for this employee
    const { rows: catRows } = await db(`
      SELECT jc.* FROM job_categories jc
      JOIN users u ON u.job_category_id = jc.id
      WHERE u.id=$1
    `, [req.user.id]).catch(()=>({rows:[]}));
    const cat = catRows[0];

    const presentDays = distinctPresent(att);
    const hs = halfStats(att, lvs, !!uRows[0]?.sunday_off);
    const halfDays = hs.halfDays;
    const lateDays = att.filter(a => a.is_late && a.approval_status !== 'rejected').length;
    const clUsed = lvs.filter(l => l.type === 'casual').length;
    const slUsed = lvs.filter(l => l.type === 'sick').length;
    const unauthLeaves = lvs.filter(l => l.type === 'unauthorized').length;
    const noShows = lvs.filter(l => l.type === 'noshow').length;
    const earlyCheckouts = att.filter(a => a.is_early_checkout && !a.early_penalty_waived).length;
    const earlyMinsTotal = att.filter(a=>a.is_early_checkout&&!a.early_penalty_waived).reduce((s,a)=>s+Number(a.early_mins||0),0);

    // Category-based leave eligibility
    const clAllowed = cat?.cl_per_month || 0;
    const slAllowed = cat?.sl_per_month || 0;
    const clExcess = Math.max(0, clUsed - clAllowed);
    const slExcess = Math.max(0, slUsed - slAllowed);

    const divisor = cat?.working_days_type || workingDays;
    const dailyRate = salary / divisor;
    const hourlyRate = dailyRate / 8;
    const daysInMth_ = new Date(y,m,0).getDate();
    const sunCount_ = (()=>{let c=0;const d=new Date(y,m-1,1);while(d.getMonth()===m-1){if(d.getDay()===0)c++;d.setDate(d.getDate()+1);}return c;})();
    const workingDaysInMonth = uRows[0]?.sunday_off ? daysInMth_ - sunCount_ : daysInMth_;
    const inProgress = lastDayStr(y, m) >= nowIST().date && from <= nowIST().date;
    const absentDays = Math.max(0, elapsedWorkDays(y, m, !!uRows[0]?.sunday_off, presentOn(att, nowIST().date)) - presentDays - hs.halfNoAtt - leaveCredit(att, lvs, !!uRows[0]?.sunday_off, clAllowed, slAllowed));
    const deductedDays = Math.max(0, absentDays) + (halfDays * 0.5);
    const paidDays = Math.max(0, Math.min(30, 30 - deductedDays));
    const earnedGross = paidDays * dailyRate;

    const monthlyGraceDays = s.monthly_grace_days || 3;
    const chronicThreshold = s.chronic_late_threshold || 6;
    const normalLates = Math.max(0, Math.min(lateDays, monthlyGraceDays));
    const excessLates = Math.max(0, lateDays - monthlyGraceDays);
    const lateDeductions =
      normalLates * (s.late_deduction_per_occ || 50) +
      (excessLates > 0 ? excessLates * (s.excess_late_deduction || 100) : 0) +
      (lateDays >= chronicThreshold ? excessLates * (s.chronic_late_deduction || 200) : 0);

    const leaveDeductions = 0; // already factored into paidDays in earnedGross
    const noShowDeductions = noShows * dailyRate;
    const earlyDeductions = earlyCheckouts * (s.early_checkout_flat_penalty || 50) +
      Math.round((earlyMinsTotal / 60) * hourlyRate);
    const advanceDeduction = Number(advRows[0]?.monthly_deduction || 0);

    // Salary adjustments (bonus/deduction/correction)
    const { rows: adjRows } = await db(`
      SELECT
        COALESCE(SUM(CASE WHEN type IN ('bonus','overtime') THEN amount ELSE 0 END),0) AS total_bonus,
        COALESCE(SUM(CASE WHEN type NOT IN ('bonus','overtime') THEN amount ELSE 0 END),0) AS total_deductions
      FROM salary_adjustments
      WHERE employee_id=$1 AND year=$2 AND month=$3
    `, [req.user.id, y, m]).catch(()=>({rows:[{total_bonus:0,total_deductions:0}]}));
    const adjBonus = Number(adjRows[0]?.total_bonus || 0);
    const adjDeduction = Number(adjRows[0]?.total_deductions || 0);

    const totalDeductions = lateDeductions + leaveDeductions + noShowDeductions + earlyDeductions + advanceDeduction + adjDeduction;
    const netEarned = Math.max(0, earnedGross - totalDeductions) + adjBonus;

    res.json({
      salary, workingDays: divisor, presentDays, lateDays, clUsed, slUsed,
      clAllowed, slAllowed, clExcess, slExcess,
      unauthLeaves, noShows, normalLates, excessLates, halfDays, absentDays, paidDays, inProgress,
      dailyRate, earnedGross, lateDeductions,
      leaveDeductions, noShowDeductions, earlyDeductions,
      earlyCheckouts, advanceDeduction, adjBonus, adjDeduction,
      totalDeductions, netEarned,
      category: cat?.name || null,
      adjustments: (await db(`SELECT sa.id, sa.type, sa.amount, sa.reason, sa.created_at, cb.name AS created_by_name FROM salary_adjustments sa LEFT JOIN users cb ON cb.id=sa.created_by WHERE sa.employee_id=$1 AND sa.year=$2 AND sa.month=$3 ORDER BY sa.created_at DESC`, [req.user.id, y, m]).catch(()=>({rows:[]}))).rows,
    });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// SALARY REPORT
// ============================================================

app.get('/api/salary-report', auth(['super_admin', 'org_admin', 'branch_admin']), async (req, res) => {
  try {
    const oid = orgId(req);
    const now = new Date();
    const y = parseInt(req.query.year || now.getFullYear());
    const m = parseInt(req.query.month || (now.getMonth() + 1));
    const from = `${y}-${pad(m)}-01`;
    const to = lastDayStr(y, m);

    const [{ rows: emps }, { rows: settRows }] = await Promise.all([
      db(`SELECT u.id, u.name, u.designation, u.salary, u.status,
               b.name AS branch_name, b.id AS branch_id,
               jc.sunday_off, jc.name AS job_category_name
          FROM users u LEFT JOIN branches b ON b.id=u.branch_id
          LEFT JOIN job_categories jc ON jc.id=u.job_category_id
          WHERE u.org_id=$1 AND u.role IN ('employee','branch_admin') AND u.is_active=true AND COALESCE(u.status,'active') NOT IN ('relieved','terminated')
          ${req.user.role === 'branch_admin' ? 'AND u.branch_id=$2' : ''}
          ORDER BY u.name`,
  req.user.role === 'branch_admin' ? [oid, req.user.branch_id] : [oid]),
      db('SELECT * FROM org_settings WHERE org_id=$1', [oid]),
    ]);
    const s = settRows[0] || {};

    const report = await Promise.all(emps.map(async (emp) => {
      const [{ rows: att }, { rows: lvs }] = await Promise.all([
        db('SELECT * FROM attendance_records WHERE employee_id=$1 AND date BETWEEN $2 AND $3', [emp.id, from, to]),
        db('SELECT * FROM leaves WHERE employee_id=$1 AND date BETWEEN $2::date AND $3::date', [emp.id, from, to]),
      ]);
      // Sunday off - count Sundays as worked
      const isSundayOff = emp.sunday_off;
      const daysInMth = new Date(y,m,0).getDate();
      const sundayCount = (() => {
        let c=0; const d=new Date(y,m-1,1);
        while(d.getMonth()===m-1){if(d.getDay()===0)c++;d.setDate(d.getDate()+1);}
        return c;
      })();
      const wdim = isSundayOff ? daysInMth - sundayCount : daysInMth;
      const presentDays = distinctPresent(att);
      const lateDays = att.filter(a => a.is_late && a.approval_status !== 'rejected').length;
      const unauthLeaves = lvs.filter(l => l.type === 'unauthorized').length;
      const noShows = lvs.filter(l => l.type === 'noshow').length;
      const casualUsed = lvs.filter(l => l.type === 'casual').length;
      const sickUsed = lvs.filter(l => l.type === 'sick').length;
      const hs = halfStats(att, lvs, !!isSundayOff);
      const halfDays = hs.halfDays;
      const clAllowed = Number(emp.cl_per_month||0);
      const slAllowed = Number(emp.sl_per_month||0);
      const clExcess = Math.max(0, casualUsed - clAllowed);
      const slExcess = Math.max(0, sickUsed - slAllowed);
      const wdm = 30;
      const dailyRate = emp.salary / wdm;
      // paidDays based on actual attendance
      const absentDays = Math.max(0, elapsedWorkDays(y, m, !!isSundayOff, presentOn(att, nowIST().date)) - presentDays - hs.halfNoAtt - leaveCredit(att, lvs, !!isSundayOff, clAllowed, slAllowed));
      const paidDays = Math.max(0, Math.min(30, 30 - (absentDays + halfDays * 0.5)));
      const earnedGross = paidDays * dailyRate;
      const excessLates = Math.max(0, lateDays - (s.max_allowed_lates_per_month || 3));
      const lateDeductions = lateDays * (s.late_deduction_per_occ || 50) + excessLates * (s.excess_late_penalty || 100);
      const leaveDeductions = 0; // leave days already reduce paidDays
      const halfDayDeduction = halfDays * (dailyRate / 2); // display only
      const noShowDeductions = noShows * (s.no_show_penalty || 250);
      // Include advance deductions
      const { rows: empAdvRows } = await db(`SELECT COALESCE(SUM(amount),0) AS adv FROM salary_advances WHERE employee_id=$1
          AND status IN ('approved','recovering')
          AND created_at::date > make_date(CASE WHEN $3=1 THEN $2-1 ELSE $2 END,
            CASE WHEN $3=1 THEN 12 ELSE $3-1 END, COALESCE($4,10))
          AND created_at::date <= make_date(CASE WHEN $3=12 THEN $2+1 ELSE $2 END,
            CASE WHEN $3=12 THEN 1 ELSE $3+1 END, COALESCE($4,10))`,
        [emp.id, y, m, parseInt(s?.salary_process_day||10)]).catch(()=>({rows:[{adv:0}]}));
      const advDeduction = Number(empAdvRows[0]?.adv || 0);
      // Include salary adjustments
      const { rows: empAdjRows } = await db(`SELECT COALESCE(SUM(CASE WHEN type IN ('bonus','overtime') THEN amount ELSE 0 END),0) AS bonus, COALESCE(SUM(CASE WHEN type NOT IN ('bonus','overtime') THEN amount ELSE 0 END),0) AS deductions FROM salary_adjustments WHERE employee_id=$1 AND year=$2 AND month=$3`, [emp.id, y, m]).catch(()=>({rows:[{bonus:0,deductions:0}]}));
      const adjBonus = Number(empAdjRows[0]?.bonus || 0);
      const adjDeduction = Number(empAdjRows[0]?.deductions || 0);
      const totalDeductions = lateDeductions + leaveDeductions + noShowDeductions + advDeduction + adjDeduction;
      return {
        ...emp, presentDays, lateDays, unauthLeaves, noShows, casualUsed,
        halfDays, absentDays, paidDays,
        dailyRate, earnedGross, lateDeductions, leaveDeductions, noShowDeductions,
        advDeduction, adjBonus, adjDeduction,
        totalDeductions, netEarned: Math.max(0, earnedGross - totalDeductions) + adjBonus,
      };
    }));

    res.json({ year: y, month: m, from, to, inProgress: (lastDayStr(y, m) >= nowIST().date && from <= nowIST().date), report, total: report.reduce((s, r) => s + r.netEarned, 0) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── SALARY ADVANCES ───────────────────────────────────────────

// GET all advances (admin) or own advances (employee)
app.get('/api/advances', auth(), async (req, res) => {
  try {
    const oid = orgId(req);
    let sql = `
      SELECT sa.*, u.name AS employee_name, u.designation, u.branch_id,
             b.name AS branch_name, ap.name AS approved_by_name
      FROM salary_advances sa
      JOIN users u ON u.id = sa.employee_id
      LEFT JOIN branches b ON b.id = u.branch_id
      LEFT JOIN users ap ON ap.id = sa.approved_by
      WHERE sa.org_id = $1
    `;
    const params = [oid];
    if (req.user.role === 'employee') {
      params.push(req.user.id);
      sql += ` AND sa.employee_id = $${params.length}`;
    } else if (req.user.role === 'branch_admin') {
      params.push(req.user.branch_id);
      sql += ` AND u.branch_id = $${params.length}`;
    }
    sql += ' ORDER BY sa.created_at DESC LIMIT 200';
    const { rows } = await db(sql, params);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST — employee requests advance
app.post('/api/advances', auth(), async (req, res) => {
  try {
    const oid = req.user.role === 'super_admin' ? req.body.org_id : req.user.org_id;
    const { amount, reason, needed_by_date, is_emergency } = req.body;

    // Check advance notice policy for non-emergency requests
    if (!is_emergency && needed_by_date) {
      const { rows: settRows } = await db('SELECT advance_notice_days, max_advance_amount FROM org_settings WHERE org_id=$1', [oid]);
      const s = settRows[0] || {};
      const noticeDays = s.advance_notice_days || 5;
      const maxAmount = s.max_advance_amount || 10000;
      const daysUntil = (new Date(needed_by_date) - new Date()) / (1000 * 60 * 60 * 24);
      if (daysUntil < noticeDays) return res.status(400).json({ error: `Advances must be requested ${noticeDays} days in advance. Mark as emergency if urgent.` });
      if (amount > maxAmount) return res.status(400).json({ error: `Maximum advance amount is ₹${maxAmount}` });
    }

    const { rows } = await db(
      `INSERT INTO salary_advances (org_id, employee_id, amount, reason, needed_by_date, is_emergency, status)
       VALUES ($1,$2,$3,$4,$5,$6,'pending') RETURNING *`,
      [oid, req.user.id, amount, reason, needed_by_date || null, is_emergency || false]
    );
    // Notify org admin
    const { rows: orgAdmins } = await db(
      `SELECT id FROM users WHERE org_id=$1 AND role='org_admin' AND is_active=true`, [oid]);
    for (const admin of orgAdmins) {
      await createNotification(admin.id, oid,
        `${is_emergency ? '🚨 Emergency' : '💰 New'} Advance Request`,
        `${req.user.name} requested ${new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(amount)}`,
        'advance_request', rows[0].id);
    }
    res.json(rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST — admin records a manual payment (no prior request)
app.post('/api/advances/manual', auth(['super_admin', 'org_admin', 'branch_admin']), async (req, res) => {
  try {
    const oid = orgId(req);
    const { employee_id, amount, reason, payment_date, payment_notes, bank_used, recovery_months, is_emergency } = req.body;
    const { rows } = await db(
      `INSERT INTO salary_advances
        (org_id, employee_id, amount, reason, is_emergency, status,
         payment_date, payment_notes, bank_used, approved_by,
         recovery_months, monthly_recovery, recovered_amount)
       VALUES ($1,$2,$3,$4,$5,'recovering',$6,$7,$8,$9,$10,$11,0) RETURNING *`,
      [oid, employee_id, amount, reason || "Admin recorded payment",
       is_emergency || false, payment_date, payment_notes, bank_used,
       req.user.id, recovery_months || 1,
       Math.round((amount / (recovery_months || 1)) * 100) / 100]
    );
    res.json(rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// PATCH — approve, reject, or record payment
app.patch('/api/advances/:id', auth(['super_admin', 'org_admin']), async (req, res) => {
  try {
    const { status, rejected_reason, payment_date, payment_notes, bank_used, recovery_months, monthly_recovery } = req.body;
    const updates = [];
    const params = [];
    const add = (field, val) => { params.push(val); updates.push(`${field}=$${params.length}`); };

    if (status) add('status', status);
    if (status === 'approved') { add('approved_by', req.user.id); add('approved_at', new Date().toISOString()); }
    if (rejected_reason) add('rejected_reason', rejected_reason);
    if (payment_date) add('payment_date', payment_date);
    if (payment_notes) add('payment_notes', payment_notes);
    if (bank_used) add('bank_used', bank_used);
    if (recovery_months) add('recovery_months', recovery_months);
    if (monthly_recovery) add('monthly_recovery', monthly_recovery);
    if (status === 'recovering') add('paid_by', req.user.id);
    add('updated_at', new Date().toISOString());

    params.push(req.params.id);
    await db(`UPDATE salary_advances SET ${updates.join(',')} WHERE id=$${params.length}`, params);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
app.patch('/api/advances/:id/reject', auth(['super_admin','org_admin']), async (req, res) => {
  try {
    await db(`UPDATE salary_advances SET status='rejected', updated_at=now() WHERE id=$1`, [req.params.id]);
    res.json({ ok: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});


// GET advance recoveries for an employee
app.get('/api/advances/recoveries', auth(['super_admin', 'org_admin', 'branch_admin']), async (req, res) => {
  try {
    const { employee_id } = req.query;
    const oid = orgId(req);
    const { rows } = await db(
      `SELECT ar.*, sa.amount AS advance_amount, sa.reason AS advance_reason
       FROM advance_recoveries ar
       JOIN salary_advances sa ON sa.id = ar.advance_id
       WHERE ar.org_id=$1 ${employee_id ? 'AND ar.employee_id=$2' : ''}
       ORDER BY ar.year DESC, ar.month DESC`,
      employee_id ? [oid, employee_id] : [oid]
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// PUSH NOTIFICATIONS & SUBSCRIPTIONS
// ============================================================

// GET VAPID public key
app.get('/api/push/vapid-public-key', (req, res) => {
  res.json({ key: process.env.VAPID_PUBLIC_KEY || '' });
});

// POST subscribe to push
app.post('/api/push/subscribe', auth(), async (req, res) => {
  try {
    const { endpoint, keys } = req.body;
    await db(`
      INSERT INTO push_subscriptions (user_id, org_id, endpoint, p256dh, auth, user_agent)
      VALUES ($1,$2,$3,$4,$5,$6)
      ON CONFLICT (user_id, endpoint) DO UPDATE SET p256dh=$4, auth=$5
    `, [req.user.id, req.user.org_id, endpoint, keys.p256dh, keys.auth, req.headers['user-agent']]);
    res.json({ ok: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// DELETE unsubscribe
app.delete('/api/push/subscribe', auth(), async (req, res) => {
  try {
    await db('DELETE FROM push_subscriptions WHERE user_id=$1 AND endpoint=$2',
      [req.user.id, req.body.endpoint]);
    res.json({ ok: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// GET notifications for current user
app.get('/api/notifications', auth(), async (req, res) => {
  try {
    const { rows } = await db(`
      SELECT * FROM notifications WHERE user_id=$1
      ORDER BY created_at DESC LIMIT 50
    `, [req.user.id]);
    res.json(rows);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// GET unread count
app.get('/api/notifications/count', auth(), async (req, res) => {
  try {
    const { rows } = await db(
      'SELECT COUNT(*) AS count FROM notifications WHERE user_id=$1 AND is_read=false',
      [req.user.id]);
    res.json({ count: parseInt(rows[0]?.count || 0) });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// PATCH mark notifications as read
app.patch('/api/notifications/read', auth(), async (req, res) => {
  try {
    await db('UPDATE notifications SET is_read=true WHERE user_id=$1', [req.user.id]);
    res.json({ ok: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// EARLY CHECKOUT WAIVE
// ============================================================

app.patch('/api/attendance/:id/waive-early', auth(['super_admin','org_admin','branch_admin']), async (req, res) => {
  try {
    await db(
      'UPDATE attendance_records SET early_penalty_waived=true, early_waived_by=$1 WHERE id=$2',
      [req.user.id, req.params.id]);
    res.json({ ok: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// DEVICE MANAGEMENT
// ============================================================

// GET employees with registered devices (for admin)
app.get('/api/devices', auth(['super_admin','org_admin']), async (req, res) => {
  try {
    const oid = req.query.org_id || orgId(req);
    const { rows } = await db(`
      SELECT u.*, b.name AS branch_name, jc.name AS job_category_name
      FROM users u
      LEFT JOIN branches b ON b.id = u.branch_id
      LEFT JOIN job_categories jc ON jc.id = u.job_category_id
      WHERE u.org_id = $1 AND u.is_active=true AND u.role NOT IN ('super_admin','org_admin')
      ORDER BY u.name
    `, [oid]);
    res.json(rows);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// PATCH reset employee device
app.patch('/api/devices/:employee_id/reset', auth(['super_admin','org_admin']), async (req, res) => {
  try {
    await db(
      'UPDATE users SET registered_device_fp=NULL, registered_device_at=NULL WHERE id=$1',
      [req.params.employee_id]);
    res.json({ ok: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// DEVICE FINGERPRINT MANAGEMENT
// ============================================================

app.get('/api/device-blocks', auth(['super_admin','org_admin']), async (req, res) => {
  try {
    const oid = orgId(req);
    const { rows } = await db(`
      SELECT ar.device_fp,
             array_agg(DISTINCT u.name) AS employees,
             array_agg(DISTINCT ar.employee_id) AS employee_ids,
             COUNT(DISTINCT ar.employee_id) AS unique_employees
      FROM attendance_records ar
      JOIN users u ON u.id = ar.employee_id
      WHERE ar.org_id=$1 AND ar.date::text=CURRENT_DATE::text
        AND ar.device_fp IS NOT NULL
      GROUP BY ar.device_fp
      ORDER BY unique_employees DESC
    `, [oid]);
    res.json(rows);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

app.patch('/api/device-blocks/clear', auth(['super_admin','org_admin']), async (req, res) => {
  try {
    const oid = orgId(req);
    const { employee_id, clear_all, date } = req.body;
    const clearDate = date || new Date().toLocaleDateString('en-CA', {timeZone:'Asia/Kolkata'});
    if (clear_all) {
      await db('UPDATE attendance_records SET device_fp=NULL WHERE org_id=$1 AND date::text=$2', [oid, clearDate]);
      return res.json({ ok: true, message: 'All fingerprints cleared for ' + clearDate });
    }
    await db('UPDATE attendance_records SET device_fp=NULL WHERE employee_id=$1 AND date::text=$2', [employee_id, clearDate]);
    res.json({ ok: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// JOB CATEGORIES
// ============================================================

app.get('/api/job-categories', auth(), async (req, res) => {
  try {
    const oid = orgId(req);
    const { rows } = await db(
      'SELECT * FROM job_categories WHERE org_id=$1 AND is_active=true ORDER BY name', [oid]);
    res.json(rows);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/job-categories', auth(['super_admin','org_admin']), async (req, res) => {
  try {
    const oid = orgId(req);
    const { name, working_days_type, sunday_off, weekly_off, cl_per_month, sl_per_month, paid_off_days, description } = req.body;
    // Derive sunday_off from weekly_off
    const hasSundayOff = weekly_off === 'sunday' || weekly_off === 'saturday_sunday' || sunday_off !== false;
    const hasSaturdayOff = weekly_off === 'saturday_sunday';
    const { rows } = await db(
      `INSERT INTO job_categories (org_id,name,working_days_type,sunday_off,cl_per_month,sl_per_month,paid_off_days,description)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [oid, name, parseInt(working_days_type)||26, hasSundayOff, parseInt(cl_per_month)||0, parseInt(sl_per_month)||0, parseInt(paid_off_days)||0, description||null]);
    res.json(rows[0]);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

app.patch('/api/job-categories/:id', auth(['super_admin','org_admin']), async (req, res) => {
  try {
    const { name, working_days_type, sunday_off, cl_per_month, sl_per_month, paid_off_days, description, is_active } = req.body;
    const { rows: cur } = await db('SELECT * FROM job_categories WHERE id=$1', [req.params.id]);
    if(!cur[0]) return res.status(404).json({ error: 'Category not found' });
    const c = cur[0];
    await db(
      `UPDATE job_categories SET name=$1,working_days_type=$2,sunday_off=$3,cl_per_month=$4,
       sl_per_month=$5,paid_off_days=$6,description=$7,is_active=$8 WHERE id=$9`,
      [name??c.name, working_days_type??c.working_days_type, sunday_off??c.sunday_off,
       cl_per_month??c.cl_per_month, sl_per_month??c.sl_per_month,
       paid_off_days??c.paid_off_days, description??c.description,
       is_active??c.is_active, req.params.id]);
    res.json({ ok: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/job-categories/:id', auth(['super_admin','org_admin']), async (req, res) => {
  try {
    await db('UPDATE job_categories SET is_active=false WHERE id=$1', [req.params.id]);
    res.json({ ok: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// KPI MODULE
// ============================================================

// ── BRANDS ────────────────────────────────────────────────────
app.get('/api/brands', auth(), async (req, res) => {
  try {
    const oid = req.query.org_id || orgId(req);
    const { rows } = await db(
      'SELECT * FROM brands WHERE org_id=$1 AND is_active=true ORDER BY name', [oid]);
    res.json(rows);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/brands', auth(['super_admin','org_admin']), async (req, res) => {
  try {
    const oid = orgId(req);
    const { name, description } = req.body;
    const { rows } = await db(
      'INSERT INTO brands (org_id,name,description) VALUES ($1,$2,$3) RETURNING *',
      [oid, name, description||null]);
    res.json(rows[0]);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

app.patch('/api/brands/:id', auth(['super_admin','org_admin']), async (req, res) => {
  try {
    const { name, description, is_active } = req.body;
    await db('UPDATE brands SET name=COALESCE($1,name), description=COALESCE($2,description), is_active=COALESCE($3,is_active) WHERE id=$4',
      [name, description, is_active, req.params.id]);
    res.json({ ok: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/brands/:id', auth(['super_admin','org_admin']), async (req, res) => {
  try {
    await db('UPDATE brands SET is_active=false WHERE id=$1', [req.params.id]);
    res.json({ ok: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── KPI TEMPLATES ─────────────────────────────────────────────
app.get('/api/kpi-templates', auth(), async (req, res) => {
  try {
    const oid = req.query.org_id || orgId(req);
    const { rows } = await db(`
      SELECT kt.*, b.name AS brand_name,
             COALESCE(SUM(kt2.weightage),0) AS total_weightage
      FROM kpi_templates kt
      LEFT JOIN brands b ON b.id = kt.brand_id
      LEFT JOIN kpi_templates kt2 ON kt2.org_id = kt.org_id AND kt2.is_active = true
      WHERE kt.org_id=$1 AND kt.is_active=true
      GROUP BY kt.id, b.name
      ORDER BY kt.category, kt.name
    `, [oid]);
    res.json(rows);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/kpi-templates', auth(['super_admin','org_admin']), async (req, res) => {
  try {
    const oid = orgId(req);
    const { name, category, data_type, frequency, due_day, target_value, weightage, late_penalty, description, brand_id } = req.body;
    // Check total weightage won't exceed 100
    const { rows: wRows } = await db(
      'SELECT COALESCE(SUM(weightage),0) AS total FROM kpi_templates WHERE org_id=$1 AND is_active=true', [oid]);
    const currentTotal = Number(wRows[0]?.total || 0);
    if(currentTotal + Number(weightage) > 100) {
      return res.status(400).json({ error: `Total weightage would exceed 100%. Currently used: ${currentTotal}%` });
    }
    const { rows } = await db(`
      INSERT INTO kpi_templates (org_id,brand_id,name,category,data_type,frequency,due_day,target_value,weightage,late_penalty,description)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *
    `, [oid, brand_id||null, name, category, data_type||'number', frequency||'daily',
        due_day||null, target_value, weightage||0, late_penalty||10, description||null]);
    res.json(rows[0]);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

app.patch('/api/kpi-templates/:id', auth(['super_admin','org_admin']), async (req, res) => {
  try {
    const { rows: cur } = await db('SELECT * FROM kpi_templates WHERE id=$1', [req.params.id]);
    if(!cur[0]) return res.status(404).json({ error: 'KPI not found' });
    const c = cur[0];
    const { name, category, data_type, frequency, due_day, target_value, weightage, late_penalty, description, brand_id, is_active } = req.body;
    await db(`UPDATE kpi_templates SET name=COALESCE($1,name), category=COALESCE($2,category),
      data_type=COALESCE($3,data_type), frequency=COALESCE($4,frequency),
      due_day=COALESCE($5,due_day), target_value=COALESCE($6,target_value),
      weightage=COALESCE($7,weightage), late_penalty=COALESCE($8,late_penalty),
      description=COALESCE($9,description), brand_id=COALESCE($10,brand_id),
      is_active=COALESCE($11,is_active) WHERE id=$12`,
      [name,category,data_type,frequency,due_day,target_value,weightage,late_penalty,description,brand_id,is_active,req.params.id]);
    res.json({ ok: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/kpi-templates/:id', auth(['super_admin','org_admin']), async (req, res) => {
  try {
    await db('UPDATE kpi_templates SET is_active=false WHERE id=$1', [req.params.id]);
    res.json({ ok: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── KPI ENTRIES ───────────────────────────────────────────────

// Get today's due KPIs for branch admin
app.get('/api/kpi-entries/due-today', auth(['employee','branch_admin']), async (req, res) => {
  try {
    const oid = orgId(req);
    const today = nowIST().date;
    const dayName = new Date(today+'T12:00:00').toLocaleDateString('en-US',{weekday:'long'}).toLowerCase();
    const dayOfMonth = new Date(today+'T12:00:00').getDate().toString();
    const branchId = req.user.branch_id;

    // Get all active KPIs for this org
    const { rows: kpis } = await db(`
      SELECT kt.*, b.name AS brand_name,
             ke.id AS entry_id, ke.value, ke.status, ke.is_late, ke.score, ke.notes
      FROM kpi_templates kt
      LEFT JOIN brands b ON b.id = kt.brand_id
      LEFT JOIN kpi_entries ke ON ke.kpi_id=kt.id AND ke.branch_id=$1 AND ke.due_date::text=$2
      WHERE kt.org_id=$3 AND kt.is_active=true
        AND (
          kt.frequency='daily'
          OR (kt.frequency='weekly' AND LOWER(kt.due_day)=$4)
          OR (kt.frequency='monthly' AND kt.due_day=$5)
        )
      ORDER BY kt.category, kt.name
    `, [branchId, today, oid, dayName, dayOfMonth]);
    res.json(kpis);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// Get KPI entries for a branch (admin view)
app.get('/api/kpi-entries', auth(), async (req, res) => {
  try {
    const oid = req.query.org_id || orgId(req);
    const { branch_id, from, to, status } = req.query;
    let sql = `
      SELECT ke.*, kt.name AS kpi_name, kt.category, kt.target_value, kt.weightage,
             kt.data_type, kt.frequency, b.name AS brand_name,
             u.name AS submitted_by_name, br.name AS branch_name,
             ap.name AS approved_by_name
      FROM kpi_entries ke
      JOIN kpi_templates kt ON kt.id = ke.kpi_id
      LEFT JOIN brands b ON b.id = ke.brand_id
      JOIN users u ON u.id = ke.submitted_by
      JOIN branches br ON br.id = ke.branch_id
      LEFT JOIN users ap ON ap.id = ke.approved_by
      WHERE ke.org_id=$1
    `;
    const params = [oid];
    if(branch_id) { params.push(branch_id); sql += ` AND ke.branch_id=$${params.length}`; }
    if(from) { params.push(from); sql += ` AND ke.due_date::text>=$${params.length}`; }
    if(to) { params.push(to); sql += ` AND ke.due_date::text<=$${params.length}`; }
    if(status) { params.push(status); sql += ` AND ke.status=$${params.length}`; }
    sql += ' ORDER BY ke.due_date DESC, kt.category LIMIT 500';
    const { rows } = await db(sql, params);
    res.json(rows);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// POST submit a KPI entry
app.post('/api/kpi-entries', auth(['employee','branch_admin']), async (req, res) => {
  try {
    const oid = orgId(req);
    const { kpi_id, value, notes, due_date } = req.body;
    const today = nowIST().date;
    const entryDueDate = due_date || today;
    const isLate = entryDueDate < today;

    // Get KPI template for score calculation
    const { rows: kpiRows } = await db('SELECT * FROM kpi_templates WHERE id=$1', [kpi_id]);
    if(!kpiRows[0]) return res.status(404).json({ error: 'KPI not found' });
    const kpi = kpiRows[0];

    // Calculate score
    let score = Math.min(100, (Number(value) / Number(kpi.target_value)) * 100);
    if(isLate) score = score * (1 - (Number(kpi.late_penalty) / 100));
    score = Math.max(0, Math.round(score * 100) / 100);

    const { rows } = await db(`
      INSERT INTO kpi_entries (org_id,branch_id,kpi_id,brand_id,submitted_by,entry_date,due_date,value,notes,is_late,score,status)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'submitted')
      ON CONFLICT (branch_id,kpi_id,due_date)
      DO UPDATE SET value=$8,notes=$9,is_late=$10,score=$11,entry_date=$6,status='submitted',submitted_by=$5
      RETURNING *
    `, [oid, req.user.branch_id, kpi_id, kpi.brand_id, req.user.id,
        today, entryDueDate, value, notes||null, isLate, score]);
    res.json(rows[0]);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// PATCH approve/reject KPI entry
app.patch('/api/kpi-entries/:id', auth(['super_admin','org_admin']), async (req, res) => {
  try {
    const { status, rejection_reason } = req.body;
    await db(`UPDATE kpi_entries SET status=$1, approved_by=$2, approved_at=now(),
      rejection_reason=COALESCE($3,rejection_reason) WHERE id=$4`,
      [status, req.user.id, rejection_reason||null, req.params.id]);
    res.json({ ok: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// GET monthly score for a branch
app.get('/api/kpi-scores', auth(), async (req, res) => {
  try {
    const oid = req.query.org_id || orgId(req);
    const { branch_id, year, month } = req.query;
    const y = parseInt(year || new Date().getFullYear());
    const m = parseInt(month || (new Date().getMonth()+1));
    const from = `${y}-${String(m).padStart(2,'0')}-01`;
    const to = lastDayStr(y, m);

    // Get all KPI templates with their entries for this month
    let sql = `
      SELECT kt.id, kt.name, kt.category, kt.weightage, kt.target_value, kt.data_type, kt.frequency,
             b.name AS brand_name, br.name AS branch_name, br.id AS branch_id,
             COUNT(ke.id) AS entries_count,
             AVG(ke.score) AS avg_score,
             SUM(CASE WHEN ke.is_late THEN 1 ELSE 0 END) AS late_count,
             SUM(CASE WHEN ke.status='approved' THEN 1 ELSE 0 END) AS approved_count
      FROM kpi_templates kt
      LEFT JOIN brands b ON b.id=kt.brand_id
      CROSS JOIN branches br
      LEFT JOIN kpi_entries ke ON ke.kpi_id=kt.id AND ke.branch_id=br.id
        AND ke.due_date::text BETWEEN $1 AND $2
      WHERE kt.org_id=$3 AND kt.is_active=true AND br.org_id=$3
    `;
    const params = [from, to, oid];
    if(branch_id) { params.push(branch_id); sql += ` AND br.id=$${params.length}`; }
    sql += ' GROUP BY kt.id, b.name, br.name, br.id ORDER BY br.name, kt.category';
    const { rows } = await db(sql, params);

    // Compute weighted branch scores
    const branchScores = {};
    for(const row of rows) {
      if(!branchScores[row.branch_id]) {
        branchScores[row.branch_id] = { branch_name: row.branch_name, branch_id: row.branch_id, kpis: [], total_weight: 0, weighted_score: 0 };
      }
      const avgScore = Number(row.avg_score || 0);
      const weight = Number(row.weightage || 0);
      branchScores[row.branch_id].kpis.push({ ...row, avg_score: avgScore });
      branchScores[row.branch_id].total_weight += weight;
      branchScores[row.branch_id].weighted_score += (avgScore * weight / 100);
    }
    res.json({ branches: Object.values(branchScores), year: y, month: m });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── TASKS ─────────────────────────────────────────────────────
app.get('/api/tasks', auth(), async (req, res) => {
  try {
    const oid = req.query.org_id || orgId(req);
    const { branch_id, assigned_to, status } = req.query;
    let sql = `
      SELECT t.*, u.name AS assigned_to_name, cb.name AS created_by_name, br.name AS branch_name
      FROM tasks t
      LEFT JOIN users u ON u.id=t.assigned_to
      LEFT JOIN users cb ON cb.id=t.created_by
      LEFT JOIN branches br ON br.id=t.branch_id
      WHERE t.org_id=$1
    `;
    const params = [oid];
    if(branch_id) { params.push(branch_id); sql += ` AND t.branch_id=$${params.length}`; }
    if(assigned_to) { params.push(assigned_to); sql += ` AND t.assigned_to=$${params.length}`; }
    if(status) { params.push(status); sql += ` AND t.status=$${params.length}`; }
    // Auto-mark overdue
    sql += ` AND true ORDER BY t.due_date ASC NULLS LAST, t.priority DESC`;
    const { rows } = await db(sql, params);
    // Mark overdue
    const today = nowIST().date;
    const result = rows.map(t => ({
      ...t,
      status: t.status !== 'completed' && t.due_date && t.due_date < today ? 'overdue' : t.status
    }));
    res.json(result);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/tasks', auth(['super_admin','org_admin','branch_admin']), async (req, res) => {
  try {
    const oid = orgId(req);
    const { title, description, assigned_to, branch_id, due_date, priority } = req.body;
    const { rows } = await db(`
      INSERT INTO tasks (org_id,branch_id,title,description,assigned_to,due_date,priority,created_by)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *
    `, [oid, branch_id||req.user.branch_id, title, description||null,
        assigned_to||null, due_date||null, priority||'medium', req.user.id]);
    res.json(rows[0]);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

app.patch('/api/tasks/:id', auth(), async (req, res) => {
  try {
    const { status, title, description, due_date, priority, assigned_to } = req.body;
    const completedAt = status === 'completed' ? new Date().toISOString() : null;
    await db(`UPDATE tasks SET
      status=COALESCE($1,status), title=COALESCE($2,title),
      description=COALESCE($3,description), due_date=COALESCE($4,due_date),
      priority=COALESCE($5,priority), assigned_to=COALESCE($6,assigned_to),
      completed_at=COALESCE($7,completed_at) WHERE id=$8`,
      [status,title,description,due_date,priority,assigned_to,completedAt,req.params.id]);
    res.json({ ok: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/tasks/:id', auth(['super_admin','org_admin']), async (req, res) => {
  try {
    await db('DELETE FROM tasks WHERE id=$1', [req.params.id]);
    res.json({ ok: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// Shift reminder — call this from a cron job 15 mins before shift start
app.post('/api/cron/shift-reminders', async (req, res) => {
  if (req.headers['x-cron-secret'] !== process.env.CRON_SECRET) return res.status(401).end();
  try {
    const { date, time } = nowIST();
    // Find employees whose shift starts in next 15 mins and haven't checked in
    const { rows } = await db(`
      SELECT DISTINCT u.id, u.org_id, st.start_time, st.name AS shift_name
      FROM users u
      JOIN shift_templates st ON st.id = COALESCE(
        (SELECT shift_id FROM shift_schedules WHERE employee_id=u.id AND date::text=$1 LIMIT 1),
        u.default_shift_id,
        (SELECT default_shift_id FROM org_settings WHERE org_id=u.org_id)
      )
      LEFT JOIN attendance_records ar ON ar.employee_id=u.id AND ar.date::text=$1
      WHERE u.is_active=true AND u.role IN ('employee','branch_admin')
        AND ar.id IS NULL
        AND (toMins(st.start_time::text) - toMins($2)) BETWEEN 10 AND 20
    `, [date, time]);
    for (const emp of rows) {
      await createNotification(emp.id, emp.org_id,
        `⏰ Shift starting soon`,
        `Your ${emp.shift_name} shift starts in 15 minutes`,
        'shift_reminder', null);
    }
    res.json({ ok: true, reminded: rows.length });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// Checkout reminder — 30 mins before shift end
app.post('/api/cron/checkout-reminders', async (req, res) => {
  if (req.headers['x-cron-secret'] !== process.env.CRON_SECRET) return res.status(401).end();
  try {
    const { date, time } = nowIST();
    const { rows } = await db(`
      SELECT DISTINCT u.id, u.org_id, st.end_time, st.name AS shift_name
      FROM users u
      JOIN attendance_records ar ON ar.employee_id=u.id AND ar.date::text=$1
        AND ar.check_in_time IS NOT NULL AND ar.check_out_time IS NULL
      JOIN shift_templates st ON st.id = ar.shift_id
      WHERE u.is_active=true
        AND (toMins(st.end_time::text) - toMins($2)) BETWEEN 25 AND 35
    `, [date, time]);
    for (const emp of rows) {
      await createNotification(emp.id, emp.org_id,
        `🔔 Shift ending soon`,
        `Your ${emp.shift_name} shift ends in 30 minutes — don't forget to check out`,
        'checkout_reminder', null);
    }
    res.json({ ok: true, reminded: rows.length });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// AUTO-CHECKOUT CRON — with 15 min grace window
// ============================================================

// ============================================================

app.post('/api/cron/auto-checkout', async (req, res) => {
  if (req.headers['x-cron-secret'] !== process.env.CRON_SECRET)
    return res.status(401).end();
  try {
    const { date, time } = nowIST();
    // Get grace window from org settings (default 15 mins)
    // Auto-checkout employees who checked in but not checked out
    // and whose shift ended more than grace_mins ago
    const { rows: toCheckout } = await db(`
      SELECT ar.id, ar.employee_id, ar.org_id, ar.shift_id,
             st.end_time, os.auto_checkout_grace_mins,
             ar.check_in_time
      FROM attendance_records ar
      JOIN shift_templates st ON st.id = ar.shift_id
      LEFT JOIN org_settings os ON os.org_id = ar.org_id
      WHERE ar.date::text = $1
        AND ar.check_in_time IS NOT NULL
        AND ar.check_out_time IS NULL
        AND (
          -- shift end + grace period has passed
          st.end_time::time + (COALESCE(os.auto_checkout_grace_mins,15) || ' minutes')::interval
          < NOW() AT TIME ZONE 'Asia/Kolkata'
        )
    `, [date]);

    let count = 0;
    for (const rec of toCheckout) {
      const checkoutTime = String(rec.end_time).slice(0,5);
      const cinMins = toMins(String(rec.check_in_time).slice(0,5));
      const endMins = toMins(checkoutTime);
      const worked = Math.max(0, endMins - cinMins);
      await db(`
        UPDATE attendance_records
        SET check_out_time=$1, worked_mins=$2,
            is_auto_checkout=true, checkout_type='auto',
            notes=COALESCE(notes||' | ','') || 'Auto checkout — employee did not manually check out',
            updated_at=now()
        WHERE id=$3
      `, [checkoutTime, worked, rec.id]);
      count++;
    }
    res.json({ ok: true, auto_checked_out: count, ts: new Date() });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});


// ── SALARY SLIP ───────────────────────────────────────────────
app.get('/api/salary-slip', auth(), async (req, res) => {
  try {
    const { year, month, employee_id } = req.query;
    const y = parseInt(year || new Date().getFullYear());
    const m = parseInt(month || (new Date().getMonth()+1));
    const empId = employee_id || req.user.id;
    if(empId !== req.user.id && !['super_admin','org_admin','branch_admin'].includes(req.user.role))
      return res.status(403).json({ error:'Forbidden' });
    const from = `${y}-${String(m).padStart(2,'0')}-01`;
    const to = lastDayStr(y, m);
    const { rows:[emp] } = await db(`
      SELECT u.*, b.name AS branch_name, o.name AS org_name,
             jc.name AS job_category_name, jc.working_days_type AS cat_working_days,
             jc.cl_per_month, jc.sl_per_month, jc.sunday_off
      FROM users u LEFT JOIN branches b ON b.id=u.branch_id
      LEFT JOIN organizations o ON o.id=u.org_id
      LEFT JOIN job_categories jc ON jc.id=u.job_category_id
      WHERE u.id=$1`, [empId]);
    if(!emp) return res.status(404).json({error:'Not found'});
    const { rows:[s] } = await db('SELECT * FROM org_settings WHERE org_id=$1',[emp.org_id]);
    const st = s||{};
    const processDay = parseInt(st.salary_process_day||10);
    const [attR, lvsR, advR, adjR] = await Promise.all([
      db('SELECT * FROM attendance_records WHERE employee_id=$1 AND date BETWEEN $2::date AND $3::date ORDER BY date',[empId,from,to]),
      db("SELECT * FROM leaves WHERE employee_id=$1 AND date BETWEEN $2::date AND $3::date",[empId,from,to]),
      db(`SELECT COALESCE(SUM(amount),0) AS adv FROM salary_advances
          WHERE employee_id=$1
          AND status IN ('approved','recovering')
          AND created_at::date > make_date(CASE WHEN $3=1 THEN $2-1 ELSE $2 END,
            CASE WHEN $3=1 THEN 12 ELSE $3-1 END, $4)
          AND created_at::date <= make_date(CASE WHEN $3=12 THEN $2+1 ELSE $2 END,
            CASE WHEN $3=12 THEN 1 ELSE $3+1 END, $4)`,
        [empId,y,m,processDay]).catch(()=>({rows:[{adv:0}]})),
      db('SELECT * FROM salary_adjustments WHERE employee_id=$1 AND year=$2 AND month=$3 ORDER BY created_at',[empId,y,m]).catch(()=>({rows:[]})),
    ]);
    const att=attR.rows, lvs=lvsR.rows, adjRows=adjR.rows;
    const salary=Number(emp.salary||0), divisor=Number(emp.cat_working_days||st.working_days_per_month||30);
    const dailyRate=salary/divisor, hourlyRate=dailyRate/8;
    const cat_sunday_off = emp.sunday_off;
    const daysInMonth = new Date(y,m,0).getDate();
    const sundaysInMonth = (() => {
      let c=0; const d=new Date(y,m-1,1);
      while(d.getMonth()===m-1){if(d.getDay()===0)c++;d.setDate(d.getDate()+1);}
      return c;
    })();
    const workingDaysInMonth = cat_sunday_off ? daysInMonth - sundaysInMonth : daysInMonth;
    const presentDays = distinctPresent(att);
    const lateDays=att.filter(a=>a.is_late).length;
    const hs = halfStats(att, lvs, !!cat_sunday_off);
    const halfDays=hs.halfDays;
    const clUsed=lvs.filter(l=>l.type==='casual').length;
    const slUsed=lvs.filter(l=>l.type==='sick').length;
    const unauthLeaves=lvs.filter(l=>l.type==='unauthorized').length;
    const earlyOuts=att.filter(a=>a.is_early_checkout&&!a.early_penalty_waived);
    const earlyMins=earlyOuts.reduce((s,a)=>s+Number(a.early_mins||0),0);
    const clAllowed=Number(emp.cl_per_month||0), slAllowed=Number(emp.sl_per_month||0);
    const clExcess=Math.max(0,clUsed-clAllowed), slExcess=Math.max(0,slUsed-slAllowed);
    const absentDays = Math.max(0, elapsedWorkDays(y, m, !!cat_sunday_off, presentOn(att, nowIST().date)) - presentDays - hs.halfNoAtt - leaveCredit(att, lvs, !!cat_sunday_off, clAllowed, slAllowed));
    const deductedDays = Math.max(0, absentDays) + (halfDays * 0.5);
    const paidDays = Math.max(0, Math.min(30, 30 - deductedDays));
    const earnedGross = paidDays * dailyRate;
    const grace=st.monthly_grace_days||3;
    const normalLates=Math.min(lateDays,grace), excessLates=Math.max(0,lateDays-grace);
    const lateDeduct=normalLates*(st.late_deduction_per_occ||50)+excessLates*(st.excess_late_deduction||100);
    const halfDeduct=halfDays*(dailyRate/2); // display only - already in paidDays
    const leaveDeduct=0; // Leave days already reduce paidDays in earnedGross
    const earlyDeduct=earlyOuts.length*(st.early_checkout_flat_penalty||50)+Math.round((earlyMins/60)*hourlyRate);
    const advDeduct=Number(advR.rows[0]?.adv||0);
    const adjBonus=adjRows.filter(a=>['bonus','overtime'].includes(a.type)).reduce((s,a)=>s+Number(a.amount),0);
    const adjDeduct=adjRows.filter(a=>!['bonus','overtime'].includes(a.type)).reduce((s,a)=>s+Number(a.amount),0);
    const totalDeduct=lateDeduct+halfDeduct+leaveDeduct+earlyDeduct+advDeduct+adjDeduct;
    const netEarned=Math.max(0,earnedGross-totalDeduct)+adjBonus;
    const r=n=>Math.round(n*100)/100;
    res.json({
      employee:{name:emp.name,designation:emp.designation,employee_code:emp.employee_code,
        branch_name:emp.branch_name,org_name:emp.org_name,date_of_joining:emp.date_of_joining,
        job_category:emp.job_category_name},
      period:{year:y,month:m,from,to,divisor,processDay,paidDays,deductedDays,workingDaysInMonth,absentDays},
      attendance:{presentDays,absentDays,lateDays,halfDays,totalDays:divisor},
      leaves:{clUsed,clAllowed,clExcess,slUsed,slAllowed,slExcess,unauthLeaves},
      earnings:{salary,dailyRate:r(dailyRate),earnedGross:r(earnedGross)},
      deductions:{lateDeduct:r(lateDeduct),normalLates,excessLates,monthlyGrace:grace,
        halfDeduct:r(halfDeduct),leaveDeduct:r(leaveDeduct),earlyDeduct:r(earlyDeduct),
        earlyCheckouts:earlyOuts.length,advDeduct:r(advDeduct),adjDeduct:r(adjDeduct),
        adjBonus:r(adjBonus),adjustments:adjRows,totalDeduct:r(totalDeduct)},
      netEarned:r(netEarned),
    });
  } catch(e){res.status(500).json({error:e.message});}
});


// ── SALARY ADJUSTMENTS ────────────────────────────────────────
const ADJ_TYPES = ['bonus','overtime','deduction','penalty','performance','mistake','correction'];
app.get('/api/salary-adjustments', auth(['super_admin','org_admin','branch_admin']), async (req,res) => {
  try {
    const oid=req.query.org_id||orgId(req);
    const{employee_id,year,month}=req.query;
    const params=[oid]; let sql=`SELECT sa.*,u.name AS employee_name,cb.name AS created_by_name
      FROM salary_adjustments sa JOIN users u ON u.id=sa.employee_id
      LEFT JOIN users cb ON cb.id=sa.created_by WHERE sa.org_id=$1`;
    if(req.user.role==='branch_admin'){params.push(req.user.branch_id);sql+=` AND u.branch_id=$${params.length}`;}
    if(employee_id){params.push(employee_id);sql+=` AND sa.employee_id=$${params.length}`;}
    if(year){params.push(parseInt(year));sql+=` AND sa.year=$${params.length}`;}
    if(month){params.push(parseInt(month));sql+=` AND sa.month=$${params.length}`;}
    sql+=' ORDER BY sa.created_at DESC LIMIT 200';
    const{rows}=await db(sql,params);res.json(rows);
  }catch(e){res.status(500).json({error:e.message});}
});
app.post('/api/salary-adjustments', auth(['super_admin','org_admin','branch_admin']), async (req,res) => {
  try {
    const oid=orgId(req);
    const{employee_id,amount,type,reason,year,month}=req.body;
    if(!reason?.trim()) return res.status(400).json({error:'Reason required'});
    if(!(Number(amount)>0)) return res.status(400).json({error:'Enter an amount greater than 0'});
    const t=type||'deduction';
    if(!ADJ_TYPES.includes(t)) return res.status(400).json({error:'Invalid type'});
    const{rows:emp}=await db('SELECT id,branch_id,org_id FROM users WHERE id=$1',[employee_id]);
    if(!emp[0]||emp[0].org_id!==oid&&req.user.role!=='super_admin') return res.status(404).json({error:'Employee not found'});
    if(req.user.role==='branch_admin'&&(emp[0].branch_id!==req.user.branch_id||emp[0].id===req.user.id))
      return res.status(403).json({error:'You can only record for staff in your branch'});
    const n=nowIST().date;
    const{rows}=await db(`INSERT INTO salary_adjustments (org_id,employee_id,amount,type,reason,year,month,created_by)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [emp[0].org_id,employee_id,Number(amount),t,reason,parseInt(year||n.slice(0,4)),parseInt(month||n.slice(5,7)),req.user.id]);
    await createNotification(employee_id,emp[0].org_id,
      ['bonus','overtime'].includes(t)?'Pay added':'Deduction recorded',
      `${t.charAt(0).toUpperCase()+t.slice(1)} ₹${Number(amount)} — ${reason}`,'salary_adjustment',rows[0].id);
    res.json(rows[0]);
  }catch(e){res.status(500).json({error:e.message});}
});
app.delete('/api/salary-adjustments/:id', auth(['super_admin','org_admin','branch_admin']), async (req,res) => {
  try{
    if(req.user.role==='branch_admin'){
      const{rows}=await db('SELECT created_by FROM salary_adjustments WHERE id=$1',[req.params.id]);
      if(!rows[0]||rows[0].created_by!==req.user.id) return res.status(403).json({error:'You can only remove entries you recorded'});
    }
    await db('DELETE FROM salary_adjustments WHERE id=$1',[req.params.id]);res.json({ok:true});}
  catch(e){res.status(500).json({error:e.message});}
});

// ============================================================
// BREAKS, MISSED CHECK-OUT, PENALTIES (added)
// ============================================================
const MGR_ROLES = ['super_admin', 'org_admin', 'branch_admin'];

// Break start / end on the current open shift
app.post('/api/attendance/break', auth(['employee','branch_admin']), async (req, res) => {
  try {
    const { date, time } = nowIST();
    const { action } = req.body || {};
    const { rows } = await db(
      `SELECT id FROM attendance_records WHERE employee_id=$1 AND date::text=$2
       AND check_in_time IS NOT NULL AND check_out_time IS NULL ORDER BY COALESCE(slot,1) DESC LIMIT 1`, [req.user.id, date]);
    if (!rows[0]) return res.status(400).json({ error: 'Check in first' });
    const rid = rows[0].id;
    const { rows: open } = await db('SELECT id FROM attendance_breaks WHERE record_id=$1 AND end_time IS NULL', [rid]);
    if (action === 'start') {
      if (open[0]) return res.status(400).json({ error: 'Break already running' });
      await db('INSERT INTO attendance_breaks (org_id, record_id, employee_id, date, start_time) VALUES ($1,$2,$3,$4,$5)', [req.user.org_id, rid, req.user.id, date, time]);
      return res.json({ ok: true, onBreak: true, since: time });
    }
    if (!open[0]) return res.status(400).json({ error: 'No break running' });
    await db('UPDATE attendance_breaks SET end_time=$2 WHERE id=$1', [open[0].id, time]);
    const { rows: t } = await db(`SELECT COALESCE(SUM(GREATEST(0, EXTRACT(EPOCH FROM (end_time-start_time))/60)),0)::int AS m FROM attendance_breaks WHERE record_id=$1 AND end_time IS NOT NULL`, [rid]);
    await db('UPDATE attendance_records SET break_mins=$2 WHERE id=$1', [rid, t[0].m]);
    res.json({ ok: true, onBreak: false, breakMins: t[0].m });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Employee: what is blocking me?
app.get('/api/attendance/pending-checkout', auth(['employee','branch_admin']), async (req, res) => {
  try {
    const { date } = nowIST();
    const { rows } = await db(
      `SELECT ar.id, ar.date::text AS date, ar.check_in_time::text AS check_in_time, st.end_time::text AS shift_end
       FROM attendance_records ar LEFT JOIN shift_templates st ON st.id=ar.shift_id
       WHERE ar.employee_id=$1 AND ar.date::text < $2 AND ar.check_in_time IS NOT NULL AND ar.check_out_time IS NULL AND COALESCE(ar.checkout_ignored,false)=false
       ORDER BY ar.date LIMIT 1`, [req.user.id, date]);
    const { rows: fu } = await db('SELECT is_field FROM users WHERE id=$1', [req.user.id]);
    const isField = !!fu[0]?.is_field;
    if (!rows[0]) return res.json({ record: null, is_field: isField });
    const { rows: rq } = await db('SELECT * FROM checkout_requests WHERE record_id=$1 ORDER BY created_at DESC LIMIT 1', [rows[0].id]);
    const { rows: s } = await db('SELECT missed_checkout_penalty FROM org_settings WHERE org_id=$1', [req.user.org_id]);
    res.json({ record: rows[0], is_field: isField, request: rq[0] || null, penalty: Number(s[0]?.missed_checkout_penalty ?? 50) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Employee: ask the manager to close a forgotten check-out
app.post('/api/attendance/missed-checkout', auth(['employee','branch_admin']), async (req, res) => {
  try {
    const { record_id, time, reason } = req.body || {};
    const { rows } = await db(
      `SELECT * FROM attendance_records WHERE id=$1 AND employee_id=$2 AND check_in_time IS NOT NULL AND check_out_time IS NULL`, [record_id, req.user.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Open record not found' });
    if (!/^\d{2}:\d{2}/.test(time || '')) return res.status(400).json({ error: 'Enter the time you left' });
    await db(`UPDATE checkout_requests SET status='superseded' WHERE record_id=$1 AND status='pending'`, [record_id]);
    const { rows: r } = await db(
      `INSERT INTO checkout_requests (org_id, record_id, employee_id, requested_time, reason) VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [req.user.org_id, record_id, req.user.id, String(time).slice(0,5), reason || null]);
    const { rows: mgr } = await db(
      `SELECT id FROM users WHERE is_active=true AND org_id=$1 AND id<>$2 AND (role='org_admin' OR (role='branch_admin' AND branch_id=$3))`,
      [req.user.org_id, req.user.id, req.user.branch_id]);
    for (const m of mgr) await createNotification(m.id, req.user.org_id, 'Check-out approval needed',
      `${req.user.name} forgot to check out on ${String(rows[0].date).slice(0,10)} — approve the check-out`, 'approval_request', r[0].id);
    res.json(r[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/checkout-requests', auth(MGR_ROLES), async (req, res) => {
  try {
    const oid = orgId(req);
    const decided = req.query.status === 'decided';
    const params = [oid];
    if (!decided) params.push(req.query.status || 'pending');
    let sql = `SELECT cr.*, u.name AS employee_name, u.designation, ar.date::text AS date,
        ar.check_in_time::text AS check_in_time, ar.check_out_time::text AS check_out_time, st.end_time::text AS shift_end,
        (SELECT d.name FROM users d WHERE d.id::text = cr.decided_by::text) AS decided_by_name
      FROM checkout_requests cr JOIN users u ON u.id=cr.employee_id
      JOIN attendance_records ar ON ar.id=cr.record_id LEFT JOIN shift_templates st ON st.id=ar.shift_id
      WHERE cr.org_id=$1 AND ${decided ? "cr.status IN ('approved','rejected')" : 'cr.status=$2'}`;
    if (req.user.role === 'branch_admin') { params.push(req.user.branch_id, req.user.id); sql += ` AND (u.branch_id=$${params.length-1} OR u.manager_id::text=$${params.length}::text) AND u.role='employee'`; }
    const { rows } = await db(sql + ' ORDER BY cr.created_at DESC LIMIT 200', params);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.patch('/api/checkout-requests/:id', auth(MGR_ROLES), async (req, res) => {
  try {
    const { action, time, waive_penalty } = req.body || {};
    const { rows } = await db(
      `SELECT cr.*, u.branch_id, u.manager_id AS mgr, u.role AS emp_role, ar.date::text AS rdate, ar.check_in_time::text AS cin, COALESCE(ar.break_mins,0) AS bm
       FROM checkout_requests cr JOIN users u ON u.id=cr.employee_id JOIN attendance_records ar ON ar.id=cr.record_id
       WHERE cr.id=$1 AND cr.status='pending'`, [req.params.id]);
    const cr = rows[0];
    if (!cr) return res.status(404).json({ error: 'Request not found or already handled' });
    if (req.user.role === 'branch_admin' && (cr.emp_role !== 'employee' || (cr.branch_id !== req.user.branch_id && String(cr.mgr) !== String(req.user.id)) || cr.employee_id === req.user.id))
      return res.status(403).json({ error: 'Not allowed' });
    if (action === 'reject') {
      await db(`UPDATE checkout_requests SET status='rejected', decided_by=$2, decided_at=now() WHERE id=$1`, [cr.id, req.user.id]);
      await createNotification(cr.employee_id, cr.org_id, 'Check-out request rejected', 'Your manager rejected the check-out time. Submit a new request.', 'checkout_rejected', cr.id);
      return res.json({ ok: true });
    }
    const out = String(time || cr.requested_time).slice(0, 5);
    const diff = toMins(out) - toMins(String(cr.cin).slice(0, 5));
    const worked = Math.max(0, (diff < 0 ? diff + 1440 : diff) - Number(cr.bm));
    await db(`UPDATE attendance_records SET check_out_time=$2, worked_mins=$3, checkout_type='manager_approved',
              is_auto_checkout=false, missed_checkout=true, admin_edited=true, edited_by=$4, edited_at=now(), notes=COALESCE(notes||' · ','')||'Missed check-out approved by '||$5 WHERE id=$1`,
      [cr.record_id, out, worked, req.user.id, req.user.name]);
    await db(`UPDATE checkout_requests SET status='approved', decided_by=$2, decided_at=now(), approved_time=$3 WHERE id=$1`, [cr.id, req.user.id, out]);
    let penalty = 0;
    if (!waive_penalty) {
      const { rows: st } = await db('SELECT missed_checkout_penalty FROM org_settings WHERE org_id=$1', [cr.org_id]);
      penalty = Number(st[0]?.missed_checkout_penalty ?? 50);
      if (penalty > 0) await db(`INSERT INTO salary_adjustments (org_id,employee_id,amount,type,reason,year,month,created_by) VALUES ($1,$2,$3,'penalty',$4,$5,$6,$7)`,
        [cr.org_id, cr.employee_id, penalty, `Missed check-out on ${cr.rdate}`, parseInt(cr.rdate.slice(0,4)), parseInt(cr.rdate.slice(5,7)), req.user.id]);
    }
    await createNotification(cr.employee_id, cr.org_id, 'Check-out approved',
      penalty ? `Check-out set to ${out}. ₹${penalty} penalty applied.` : `Check-out set to ${out}.`, 'checkout_approved', cr.id);
    res.json({ ok: true, penalty });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── bulk close open check-outs (no penalty) ──────────────────
app.post('/api/attendance/bulk-close', auth(['super_admin', 'org_admin', 'branch_admin']), async (req, res) => {
  try {
    const oid = orgId(req) || req.user.org_id;
    const { from, to, use, time, ignore_before, dry } = req.body || {};
    if (!from || !to) return res.status(400).json({ error: 'From and to dates required' });
    const { date: todayD } = nowIST();
    const hi = to < todayD ? to : (() => { const d = new Date(todayD + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); })();
    const scope = req.user.role === 'branch_admin' ? " AND u.branch_id=$4 AND u.role='employee'" : '';
    const sp = req.user.role === 'branch_admin' ? [oid, from, hi, req.user.branch_id] : [oid, from, hi];
    const { rows } = await db(`SELECT ar.id, ar.check_in_time::text AS cin, COALESCE(ar.break_mins,0) AS bm, st.end_time::text AS send
        FROM attendance_records ar JOIN users u ON u.id=ar.employee_id LEFT JOIN shift_templates st ON st.id=ar.shift_id
        WHERE ar.org_id=$1 AND ar.date::text >= $2 AND ar.date::text <= $3 AND ar.check_in_time IS NOT NULL AND ar.check_out_time IS NULL${scope}`, sp);
    let older = 0;
    if (ignore_before) {
      const op = req.user.role === 'branch_admin' ? [oid, from, req.user.branch_id] : [oid, from];
      const { rows: o } = await db(`SELECT count(*)::int AS n FROM attendance_records ar JOIN users u ON u.id=ar.employee_id
        WHERE ar.org_id=$1 AND ar.date::text < $2 AND ar.check_in_time IS NOT NULL AND ar.check_out_time IS NULL${req.user.role === 'branch_admin' ? ' AND u.branch_id=$3' : ''}`, op);
      older = o[0].n;
    }
    if (dry) return res.json({ will_close: rows.length, will_ignore: older });
    for (const r of rows) {
      const out = String(use === 'time' && time ? time : (r.send || '18:00')).slice(0, 5);
      const diff = toMins(out) - toMins(String(r.cin).slice(0, 5));
      const worked = Math.max(0, (diff < 0 ? diff + 1440 : diff) - Number(r.bm));
      await db(`UPDATE attendance_records SET check_out_time=$2, worked_mins=$3, checkout_type='admin_bulk', is_auto_checkout=false,
                admin_edited=true, edited_by=$4, edited_at=now(), notes=COALESCE(notes||' · ','')||'Check-out bulk set by '||$5 WHERE id=$1`,
        [r.id, out, worked, req.user.id, req.user.name]);
    }
    if (ignore_before) {
      await db(`UPDATE attendance_records ar SET checkout_ignored=true FROM users u WHERE u.id=ar.employee_id AND ar.org_id=$1 AND ar.date::text < $2
        AND ar.check_in_time IS NOT NULL AND ar.check_out_time IS NULL${req.user.role === 'branch_admin' ? ' AND u.branch_id=$3' : ''}`,
        req.user.role === 'branch_admin' ? [oid, from, req.user.branch_id] : [oid, from]);
    }
    res.json({ closed: rows.length, ignored: older });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── staff photo (selfie) ─────────────────────────────────────
app.post('/api/employees/:id/photo', auth(), async (req, res) => {
  try {
    const { photo } = req.body || {};
    const self = String(req.params.id) === String(req.user.id);
    if (!self && !['super_admin', 'org_admin', 'branch_admin'].includes(req.user.role)) return res.status(403).json({ error: 'Not allowed' });
    if (photo && (typeof photo !== 'string' || !photo.startsWith('data:image/') || photo.length > 400000)) return res.status(400).json({ error: 'Invalid or too large image' });
    const r = await db('UPDATE users SET photo=$2 WHERE id=$1' + (self || req.user.role === 'super_admin' ? '' : ' AND org_id=$3'), self || req.user.role === 'super_admin' ? [req.params.id, photo || null] : [req.params.id, photo || null, req.user.org_id]);
    if (!r.rowCount) return res.status(404).json({ error: 'Employee not found' });
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── staff roles (selectable job roles, created by admins) ─────
app.get('/api/staff-roles', auth(), async (req, res) => {
  try {
    const oid = orgId(req) || req.user.org_id;
    const { rows } = await db('SELECT id, name FROM staff_roles WHERE org_id=$1 ORDER BY name', [oid]);
    const { rows: used } = await db(`SELECT DISTINCT designation AS name FROM users WHERE org_id=$1 AND designation IS NOT NULL AND designation<>''`, [oid]);
    const have = new Set(rows.map(r => r.name.toLowerCase()));
    res.json({ roles: rows, used: used.map(u => u.name).filter(n => !have.has(String(n).toLowerCase())) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/staff-roles', auth(['super_admin', 'org_admin', 'branch_admin']), async (req, res) => {
  try {
    const name = String(req.body?.name || '').trim().slice(0, 60);
    if (!name) return res.status(400).json({ error: 'Role name required' });
    const oid = orgId(req) || req.user.org_id;
    const ex = await db('SELECT id, name FROM staff_roles WHERE org_id=$1 AND lower(name)=lower($2)', [oid, name]);
    if (ex.rows[0]) return res.json(ex.rows[0]);
    const { rows } = await db('INSERT INTO staff_roles (org_id, name) VALUES ($1,$2) RETURNING id, name', [oid, name]);
    res.json(rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});
app.patch('/api/staff-roles/:id', auth(['super_admin', 'org_admin', 'branch_admin']), async (req, res) => {
  try {
    const name = String(req.body?.name || '').trim().slice(0, 60);
    if (!name) return res.status(400).json({ error: 'Role name required' });
    const { rows } = await db('SELECT org_id, name FROM staff_roles WHERE id=$1', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Role not found' });
    await db('UPDATE staff_roles SET name=$2 WHERE id=$1', [req.params.id, name]);
    await db('UPDATE users SET designation=$3 WHERE org_id=$1 AND designation=$2', [rows[0].org_id, rows[0].name, name]);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
app.delete('/api/staff-roles/:id', auth(['super_admin', 'org_admin']), async (req, res) => {
  try { await db('DELETE FROM staff_roles WHERE id=$1', [req.params.id]); res.json({ ok: true }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

// ── schema bootstrap (idempotent) ────────────────────────────
async function ensureSchema() {
  try {
    const t = await db(`SELECT data_type FROM information_schema.columns WHERE table_name='attendance_records' AND column_name='id'`);
    const idT = t.rows[0]?.data_type === 'uuid' ? 'uuid' : (t.rows[0]?.data_type || 'uuid');
    const u = await db(`SELECT data_type FROM information_schema.columns WHERE table_name='users' AND column_name='id'`);
    const uT = u.rows[0]?.data_type || 'uuid';
    const pk = idT === 'uuid' ? 'uuid PRIMARY KEY DEFAULT gen_random_uuid()' : 'SERIAL PRIMARY KEY';
    await db(`ALTER TABLE users ADD COLUMN IF NOT EXISTS is_field boolean DEFAULT false`);
    await db(`ALTER TABLE users ADD COLUMN IF NOT EXISTS gender text`);
    await db(`ALTER TABLE users ADD COLUMN IF NOT EXISTS photo text`);
    await db(`ALTER TABLE users ADD COLUMN IF NOT EXISTS aadhaar_no text`);
    await db(`ALTER TABLE users ADD COLUMN IF NOT EXISTS blood_group text`);
    await db(`ALTER TABLE users ADD COLUMN IF NOT EXISTS address text`);
    await db(`ALTER TABLE users ADD COLUMN IF NOT EXISTS emergency_contact_name text`);
    await db(`ALTER TABLE users ADD COLUMN IF NOT EXISTS emergency_contact_no text`);
    await db(`CREATE TABLE IF NOT EXISTS staff_roles (id ${pk}, org_id ${uT === 'uuid' ? 'uuid' : uT}, name text NOT NULL, created_at timestamptz DEFAULT now())`);
    await db(`ALTER TABLE org_settings ADD COLUMN IF NOT EXISTS missed_checkout_penalty numeric DEFAULT 50`);
    await db(`ALTER TABLE org_settings ADD COLUMN IF NOT EXISTS auto_checkout_lead_mins integer DEFAULT 30`);
    await db(`ALTER TABLE users ADD COLUMN IF NOT EXISTS proxy_ok boolean DEFAULT false`);
    await db(`ALTER TABLE users ADD COLUMN IF NOT EXISTS kiosk_ok boolean DEFAULT false`);
    await db(`ALTER TABLE users ADD COLUMN IF NOT EXISTS dob date`);
    await db(`ALTER TABLE users ADD COLUMN IF NOT EXISTS personal_email text`);
    await db(`ALTER TABLE users ADD COLUMN IF NOT EXISTS father_name text`);
    await db(`ALTER TABLE users ADD COLUMN IF NOT EXISTS pan_no text`);
    await db(`ALTER TABLE users ADD COLUMN IF NOT EXISTS bank_account_no text`);
    await db(`ALTER TABLE users ADD COLUMN IF NOT EXISTS bank_ifsc text`);
    await db(`ALTER TABLE users ADD COLUMN IF NOT EXISTS bank_name text`);
    await db(`CREATE TABLE IF NOT EXISTS hr_documents (id ${pk}, org_id ${uT}, title text NOT NULL, category text, filename text, mime text, data text, required boolean DEFAULT true, version integer DEFAULT 1, active boolean DEFAULT true, created_by ${uT}, created_at timestamptz DEFAULT now())`);
    await db(`CREATE TABLE IF NOT EXISTS hr_doc_acks (id ${pk}, document_id ${idT}, version integer, user_id ${uT}, agreed_at timestamptz DEFAULT now(), UNIQUE (document_id, user_id, version))`);
    await db(`CREATE TABLE IF NOT EXISTS contracts (id ${pk}, org_id ${uT}, employee_id ${uT}, title text, body text, designation text, salary numeric, start_date date, end_date date, status text DEFAULT 'pending_employee', admin_name text, admin_signature text, admin_signed_at timestamptz, employee_signature text, employee_sign_name text, employee_signed_at timestamptz, created_by ${uT}, created_at timestamptz DEFAULT now())`);
    await db(`CREATE TABLE IF NOT EXISTS store_terminals (id ${pk}, org_id ${uT === 'uuid' ? 'uuid' : uT}, branch_id ${uT === 'uuid' ? 'uuid' : uT}, token text UNIQUE NOT NULL, name text, created_at timestamptz DEFAULT now())`);
    await db(`CREATE TABLE IF NOT EXISTS attendance_photos (id ${pk}, org_id ${uT === 'uuid' ? 'uuid' : uT}, employee_id ${uT === 'uuid' ? 'uuid' : uT}, branch_id ${uT === 'uuid' ? 'uuid' : uT}, date date, kind text, photo text, created_at timestamptz DEFAULT now())`);
    await db(`ALTER TABLE attendance_records ADD COLUMN IF NOT EXISTS missed_checkout boolean DEFAULT false`);
    await db(`ALTER TABLE attendance_records ADD COLUMN IF NOT EXISTS checkout_ignored boolean DEFAULT false`);
    await db(`ALTER TABLE attendance_records ADD COLUMN IF NOT EXISTS break_mins integer DEFAULT 0`);
    await db(`ALTER TABLE attendance_records ADD COLUMN IF NOT EXISTS reminder_sent boolean DEFAULT false`);
    await db(`CREATE TABLE IF NOT EXISTS attendance_breaks (id ${pk}, org_id ${uT}, record_id ${idT}, employee_id ${uT}, date date, start_time time, end_time time)`);
    await db(`CREATE TABLE IF NOT EXISTS checkout_requests (id ${pk}, org_id ${uT}, record_id ${idT}, employee_id ${uT}, requested_time text, approved_time text,
      reason text, status text DEFAULT 'pending', decided_by ${uT}, decided_at timestamptz, created_at timestamptz DEFAULT now())`);
    console.log('Schema OK');
  } catch (e) { console.error('ensureSchema failed:', e.message); }
}

// ── in-process reminders: 15 min before shift end, once per shift ──
async function runReminders() {
  try {
    const { date, time } = nowIST();
    const { rows } = await db(
      `SELECT ar.id, ar.employee_id, ar.org_id, st.end_time::text AS shift_end
       FROM attendance_records ar JOIN shift_templates st ON st.id=ar.shift_id
       WHERE ar.date::text=$1 AND ar.check_in_time IS NOT NULL AND ar.check_out_time IS NULL AND COALESCE(ar.reminder_sent,false)=false`, [date]);
    for (const r of rows) {
      const left = toMins(String(r.shift_end).slice(0,5)) - toMins(time);
      if (left <= 15 && left >= -60) {
        await db('UPDATE attendance_records SET reminder_sent=true WHERE id=$1', [r.id]);
        await createNotification(r.employee_id, r.org_id, 'Check-out reminder',
          left > 0 ? `Your shift ends in ${left} min — remember to check out. A missed check-out costs a penalty.` : 'Your shift has ended — please check out now.', 'checkout_reminder', r.id);
      }
    }
  } catch (e) { console.error('reminders:', e.message); }
}

// ── START ──────────────────────────────────────────────────────
const PORT = process.env.PORT || 8080;
// ── auto-close forgotten check-outs (no manager work): closes at shift end, applies the missed-checkout penalty, tells the employee ──
async function runAutoClose() {
  try {
    await db(`DELETE FROM attendance_photos WHERE created_at < now() - interval '7 days'`).catch(() => {});
    const { date: today, time: nowT } = nowIST();
    const nowM = toMins(String(nowT).slice(0, 5));
    const { rows } = await db(`
      SELECT ar.id, ar.org_id, ar.employee_id, ar.date::text AS date, ar.check_in_time::text AS cin, COALESCE(ar.break_mins,0) AS bm,
             COALESCE(st.end_time::text, os.auto_checkout_time::text) AS send, COALESCE(os.auto_checkout_lead_mins, 30) AS lead
      FROM attendance_records ar
      LEFT JOIN shift_templates st ON st.id = ar.shift_id
      LEFT JOIN org_settings os ON os.org_id = ar.org_id
      WHERE ar.check_in_time IS NOT NULL AND ar.check_out_time IS NULL AND ar.date::text <= $1
        AND COALESCE(ar.checkout_ignored,false) = false`, [today]);
    const yd = new Date(today + 'T12:00:00Z'); yd.setUTCDate(yd.getUTCDate() - 1);
    const yesterday = yd.toISOString().slice(0, 10);
    for (const r of rows) {
      const recent = r.date >= yesterday; // older backlog is closed quietly: no penalty, no notification
      const cin = String(r.cin).slice(0, 5);
      let out = String(r.send || '').slice(0, 5);
      if (!/^\d{2}:\d{2}$/.test(out)) out = '18:00';
      if (r.date === today) {
        // same-day: only after shift end + lead time (default 60 min, Settings), day shifts only
        if (toMins(out) <= toMins(cin) || nowM < toMins(out) + Number(r.lead)) continue;
      } else if (toMins(out) <= toMins(cin)) out = cin; // overnight/odd data: zero hours rather than guessing
      const worked = Math.max(0, toMins(out) - toMins(cin) - Number(r.bm));
      const u = await db(`UPDATE attendance_records SET check_out_time=$2, worked_mins=$3, is_auto_checkout=true, checkout_type='auto', missed_checkout=true,
                          notes=COALESCE(notes||' · ','')||'Auto check-out (forgot to check out)' WHERE id=$1 AND check_out_time IS NULL`, [r.id, out, worked]);
      if (!u.rowCount) continue;
      await db(`UPDATE checkout_requests SET status='superseded' WHERE record_id=$1 AND status='pending'`, [r.id]).catch(() => {});
      const { rows: st } = await db('SELECT missed_checkout_penalty FROM org_settings WHERE org_id=$1', [r.org_id]);
      const penalty = Number(st[0]?.missed_checkout_penalty ?? 50);
      if (!recent) continue;
      if (penalty > 0) {
        const { rows: adm } = await db(`SELECT id FROM users WHERE org_id=$1 AND role IN ('org_admin','super_admin') AND is_active=true ORDER BY role DESC LIMIT 1`, [r.org_id]);
        await db(`INSERT INTO salary_adjustments (org_id,employee_id,amount,type,reason,year,month,created_by) VALUES ($1,$2,$3,'penalty',$4,$5,$6,$7)`,
          [r.org_id, r.employee_id, penalty, `Missed check-out on ${r.date} (auto-closed at ${out})`, parseInt(r.date.slice(0, 4)), parseInt(r.date.slice(5, 7)), adm[0]?.id || null]).catch(() => {});
      }
      await createNotification(r.employee_id, r.org_id, 'Check-out auto-recorded',
        `You forgot to check out on ${r.date}. It was closed at ${out}${penalty > 0 ? ` and a ₹${penalty} penalty applied` : ''}. Ask your manager if the time is wrong.`, 'auto_checkout', r.id).catch(() => {});
    }
  } catch (e) { console.error('autoClose', e.message); }
}
// ============================================================
// EMPLOYEE SELF PROFILE, HR DOCUMENTS (policies, handbook), CONTRACTS
// ============================================================
const PROFILE_FIELDS = ['aadhaar_no', 'blood_group', 'address', 'emergency_contact_name', 'emergency_contact_no', 'dob', 'personal_email', 'father_name', 'pan_no', 'bank_account_no', 'bank_ifsc', 'bank_name'];
const isAdminRole = r => ['super_admin', 'org_admin'].includes(r);
app.get('/api/me/profile', auth(), async (req, res) => {
  try {
    const { rows } = await db(`SELECT u.id, u.name, u.phone, u.designation, u.gender, u.photo, u.date_of_joining, u.employee_code, b.name AS branch_name,
        u.aadhaar_no, u.blood_group, u.address, u.emergency_contact_name, u.emergency_contact_no, u.dob, u.personal_email, u.father_name, u.pan_no, u.bank_account_no, u.bank_ifsc, u.bank_name
      FROM users u LEFT JOIN branches b ON b.id=u.branch_id WHERE u.id=$1`, [req.user.id]);
    res.json(rows[0] || {});
  } catch (e) { res.status(500).json({ error: e.message }); }
});
app.patch('/api/me/profile', auth(), async (req, res) => {
  try {
    const b = req.body || {};
    const clean = v => (v === undefined ? undefined : (String(v).trim() === '' ? null : String(v).trim()));
    if (b.aadhaar_no && !/^\d{12}$/.test(String(b.aadhaar_no).replace(/\s/g, ''))) return res.status(400).json({ error: 'Aadhaar must be 12 digits' });
    if (b.pan_no && !/^[A-Za-z]{5}\d{4}[A-Za-z]$/.test(String(b.pan_no).trim())) return res.status(400).json({ error: 'PAN looks wrong (e.g. ABCDE1234F)' });
    if (b.emergency_contact_no && !/^\d{10}$/.test(String(b.emergency_contact_no).replace(/\s/g, ''))) return res.status(400).json({ error: 'Emergency contact must be 10 digits' });
    if (b.bank_ifsc && !/^[A-Za-z]{4}0[A-Za-z0-9]{6}$/.test(String(b.bank_ifsc).trim())) return res.status(400).json({ error: 'IFSC looks wrong (e.g. SBIN0001234)' });
    if (b.dob && isNaN(Date.parse(b.dob))) return res.status(400).json({ error: 'Invalid date of birth' });
    const sets = [], vals = [req.user.id];
    for (const f of PROFILE_FIELDS) {
      if (b[f] === undefined) continue;
      let v = clean(b[f]);
      if (v && f === 'aadhaar_no') v = v.replace(/\s/g, '');
      if (v && f === 'pan_no') v = v.toUpperCase();
      if (v && f === 'bank_ifsc') v = v.toUpperCase();
      vals.push(v); sets.push(`${f}=$${vals.length}`);
    }
    if (!sets.length) return res.json({ ok: true });
    await db(`UPDATE users SET ${sets.join(', ')}, updated_at=now() WHERE id=$1`, vals);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
app.get('/api/employees/:id/profile', auth(['super_admin', 'org_admin', 'branch_admin']), async (req, res) => {
  try {
    const tg = await teamGuard(req, req.params.id);
    if (tg) return res.status(403).json({ error: tg });
    const { rows } = await db(`SELECT u.id, u.name, u.phone, u.designation, u.salary, u.date_of_joining, u.employee_code, u.address, u.aadhaar_no, u.blood_group, u.dob, u.personal_email, u.father_name, u.pan_no, u.bank_account_no, u.bank_ifsc, u.bank_name, u.emergency_contact_name, u.emergency_contact_no, b.name AS branch_name, o.name AS org_name
      FROM users u LEFT JOIN branches b ON b.id=u.branch_id LEFT JOIN organizations o ON o.id=u.org_id WHERE u.id=$1`, [req.params.id]);
    res.json(rows[0] || {});
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── HR documents ───────────────────────────────────────────
app.get('/api/documents', auth(), async (req, res) => {
  try {
    const oid = isAdminRole(req.user.role) ? (orgId(req) || req.user.org_id) : req.user.org_id;
    const { rows } = await db(`SELECT d.id, d.title, d.category, d.filename, d.mime, d.required, d.version, d.active, d.created_at,
        EXISTS (SELECT 1 FROM hr_doc_acks a WHERE a.document_id=d.id AND a.user_id=$2 AND a.version=d.version) AS agreed,
        (SELECT agreed_at FROM hr_doc_acks a WHERE a.document_id=d.id AND a.user_id=$2 AND a.version=d.version) AS agreed_at,
        (SELECT count(*) FROM hr_doc_acks a WHERE a.document_id=d.id AND a.version=d.version)::int AS agreed_count
      FROM hr_documents d WHERE d.org_id=$1 ${isAdminRole(req.user.role) ? '' : 'AND d.active=true'} ORDER BY d.category NULLS LAST, d.title`, [oid, req.user.id]);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});
app.get('/api/documents/:id/file', auth(), async (req, res) => {
  try {
    const { rows } = await db('SELECT id, org_id, filename, mime, data FROM hr_documents WHERE id=$1', [req.params.id]);
    const d = rows[0];
    if (!d || (req.user.role !== 'super_admin' && String(d.org_id) !== String(req.user.org_id))) return res.status(404).json({ error: 'Not found' });
    res.json({ filename: d.filename, mime: d.mime, data: d.data });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/documents', auth(['super_admin', 'org_admin']), async (req, res) => {
  try {
    const { title, category, filename, mime, data, required } = req.body || {};
    if (!title || !data) return res.status(400).json({ error: 'Title and file are required' });
    if (typeof data !== 'string' || !/^data:(application\/pdf|image\/(png|jpeg|webp));base64,/.test(data)) return res.status(400).json({ error: 'Upload a PDF or image' });
    if (data.length > 9000000) return res.status(400).json({ error: 'File too large (max about 6 MB)' });
    const oid = orgId(req) || req.user.org_id;
    const { rows } = await db('INSERT INTO hr_documents (org_id, title, category, filename, mime, data, required, created_by) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id', [oid, title, category || 'Policy', filename || null, mime || null, data, required !== false, req.user.id]);
    if (required !== false) {
      const { rows: us } = await db(`SELECT id FROM users WHERE org_id=$1 AND role IN ('employee','branch_admin') AND COALESCE(status,'active')='active' AND is_active IS NOT FALSE`, [oid]);
      for (const u of us) await createNotification(u.id, oid, 'New document to read', `${title} — please read and agree`, 'document', rows[0].id);
    }
    res.json({ ok: true, id: rows[0].id });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
app.patch('/api/documents/:id', auth(['super_admin', 'org_admin']), async (req, res) => {
  try {
    const { title, category, required, active, data, filename, mime } = req.body || {};
    const { rows } = await db('SELECT * FROM hr_documents WHERE id=$1', [req.params.id]);
    const d = rows[0];
    if (!d || (req.user.role !== 'super_admin' && String(d.org_id) !== String(req.user.org_id))) return res.status(404).json({ error: 'Not found' });
    let ver = d.version, newData = d.data;
    if (data) {
      if (!/^data:(application\/pdf|image\/(png|jpeg|webp));base64,/.test(data) || data.length > 9000000) return res.status(400).json({ error: 'Invalid or too large file' });
      newData = data; ver = d.version + 1;   // new file = everyone must agree again
    }
    await db('UPDATE hr_documents SET title=$2, category=$3, required=$4, active=$5, data=$6, filename=$7, mime=$8, version=$9 WHERE id=$1',
      [d.id, title ?? d.title, category ?? d.category, required ?? d.required, active ?? d.active, newData, data ? (filename || d.filename) : d.filename, data ? (mime || d.mime) : d.mime, ver]);
    res.json({ ok: true, version: ver });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
app.delete('/api/documents/:id', auth(['super_admin', 'org_admin']), async (req, res) => {
  try {
    const { rows } = await db('SELECT org_id FROM hr_documents WHERE id=$1', [req.params.id]);
    if (!rows[0] || (req.user.role !== 'super_admin' && String(rows[0].org_id) !== String(req.user.org_id))) return res.status(404).json({ error: 'Not found' });
    await db('DELETE FROM hr_doc_acks WHERE document_id=$1', [req.params.id]);
    await db('DELETE FROM hr_documents WHERE id=$1', [req.params.id]);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/documents/:id/agree', auth(), async (req, res) => {
  try {
    const { rows } = await db('SELECT id, org_id, version, active FROM hr_documents WHERE id=$1', [req.params.id]);
    const d = rows[0];
    if (!d || !d.active || String(d.org_id) !== String(req.user.org_id)) return res.status(404).json({ error: 'Not found' });
    await db('INSERT INTO hr_doc_acks (document_id, version, user_id) VALUES ($1,$2,$3) ON CONFLICT (document_id, user_id, version) DO NOTHING', [d.id, d.version, req.user.id]);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
app.get('/api/documents/:id/acks', auth(['super_admin', 'org_admin']), async (req, res) => {
  try {
    const { rows: dd } = await db('SELECT org_id, version FROM hr_documents WHERE id=$1', [req.params.id]);
    if (!dd[0] || (req.user.role !== 'super_admin' && String(dd[0].org_id) !== String(req.user.org_id))) return res.status(404).json({ error: 'Not found' });
    const { rows } = await db(`SELECT u.id, u.name, u.designation, b.name AS branch_name, a.agreed_at
      FROM users u LEFT JOIN branches b ON b.id=u.branch_id
      LEFT JOIN hr_doc_acks a ON a.user_id=u.id AND a.document_id=$1 AND a.version=$3
      WHERE u.org_id=$2 AND u.role IN ('employee','branch_admin') AND COALESCE(u.status,'active')='active' AND u.is_active IS NOT FALSE
      ORDER BY (a.agreed_at IS NULL) DESC, u.name`, [req.params.id, dd[0].org_id, dd[0].version]);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Contracts ──────────────────────────────────────────────
app.get('/api/contracts', auth(), async (req, res) => {
  try {
    const admin = isAdminRole(req.user.role);
    const oid = admin ? (orgId(req) || req.user.org_id) : req.user.org_id;
    const { rows } = await db(`SELECT c.id, c.employee_id, c.title, c.designation, c.salary, c.start_date, c.end_date, c.status, c.admin_name, c.admin_signed_at, c.employee_signed_at, c.created_at, u.name AS employee_name
      FROM contracts c JOIN users u ON u.id=c.employee_id WHERE c.org_id=$1 ${admin ? '' : 'AND c.employee_id=$2'} ORDER BY c.created_at DESC`, admin ? [oid] : [oid, req.user.id]);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});
app.get('/api/contracts/:id', auth(), async (req, res) => {
  try {
    const { rows } = await db(`SELECT c.*, u.name AS employee_name FROM contracts c JOIN users u ON u.id=c.employee_id WHERE c.id=$1`, [req.params.id]);
    const c = rows[0];
    const admin = isAdminRole(req.user.role);
    if (!c || (req.user.role !== 'super_admin' && String(c.org_id) !== String(req.user.org_id)) || (!admin && String(c.employee_id) !== String(req.user.id))) return res.status(404).json({ error: 'Not found' });
    res.json(c);
  } catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/contracts', auth(['super_admin', 'org_admin']), async (req, res) => {
  try {
    const { employee_id, title, body, designation, salary, start_date, end_date, admin_signature, admin_name } = req.body || {};
    if (!employee_id || !title || !body) return res.status(400).json({ error: 'Employee, title and contract text are required' });
    if (!admin_signature || !String(admin_signature).startsWith('data:image/') || admin_signature.length > 300000) return res.status(400).json({ error: 'Sign the contract first' });
    const { rows: e } = await db('SELECT id, org_id FROM users WHERE id=$1', [employee_id]);
    if (!e[0] || (req.user.role !== 'super_admin' && String(e[0].org_id) !== String(req.user.org_id))) return res.status(404).json({ error: 'Employee not found' });
    const { rows } = await db(`INSERT INTO contracts (org_id, employee_id, title, body, designation, salary, start_date, end_date, status, admin_name, admin_signature, admin_signed_at, created_by)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'pending_employee',$9,$10,now(),$11) RETURNING id`,
      [e[0].org_id, employee_id, title, body, designation || null, salary || null, start_date || null, end_date || null, admin_name || req.user.name, admin_signature, req.user.id]);
    await createNotification(employee_id, e[0].org_id, 'Contract ready to sign', title, 'contract', rows[0].id);
    res.json({ ok: true, id: rows[0].id });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/contracts/:id/sign', auth(), async (req, res) => {
  try {
    const { signature, name } = req.body || {};
    if (!signature || !String(signature).startsWith('data:image/') || signature.length > 300000) return res.status(400).json({ error: 'Please sign first' });
    const { rows } = await db('SELECT * FROM contracts WHERE id=$1', [req.params.id]);
    const c = rows[0];
    if (!c || String(c.employee_id) !== String(req.user.id)) return res.status(404).json({ error: 'Not found' });
    if (c.status !== 'pending_employee') return res.status(400).json({ error: 'This contract cannot be signed now' });
    await db(`UPDATE contracts SET employee_signature=$2, employee_sign_name=$3, employee_signed_at=now(), status='signed' WHERE id=$1`, [c.id, signature, name || req.user.name]);
    if (c.created_by) await createNotification(c.created_by, c.org_id, 'Contract signed', `${req.user.name} signed: ${c.title}`, 'contract', c.id);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/contracts/:id/cancel', auth(['super_admin', 'org_admin']), async (req, res) => {
  try {
    const { rows } = await db('SELECT org_id, status FROM contracts WHERE id=$1', [req.params.id]);
    if (!rows[0] || (req.user.role !== 'super_admin' && String(rows[0].org_id) !== String(req.user.org_id))) return res.status(404).json({ error: 'Not found' });
    if (rows[0].status === 'signed') return res.status(400).json({ error: 'A signed contract cannot be cancelled' });
    await db(`UPDATE contracts SET status='cancelled' WHERE id=$1`, [req.params.id]);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// CATCH-ALL — Serve React PWA
// ============================================================
app.get('*', (req, res) => {
  res.sendFile(path.join(DIST, 'index.html'));
});

ensureSchema().then(() => { setInterval(runReminders, 5 * 60 * 1000); setInterval(runAutoClose, 5 * 60 * 1000); setTimeout(runAutoClose, 20000); });
app.listen(PORT, '0.0.0.0', () => {
  console.log(`SmartAi Attendance running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
  console.log(`Serving React from: ${DIST}`);
});