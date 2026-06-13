import { pool } from '../config/db.js';
import { analyzeDisaster } from '../utils/ai.js';
import { emitToRole } from '../socket.js';
import { notify } from '../utils/notify.js';

// Haversine distance in km — used to sort "nearby" reports for volunteers.
const DISTANCE_SQL = `
  (6371 * ACOS(
    LEAST(1, COS(RADIANS(?)) * COS(RADIANS(r.latitude)) *
    COS(RADIANS(r.longitude) - RADIANS(?)) +
    SIN(RADIANS(?)) * SIN(RADIANS(r.latitude)))
  ))`;

const BASE_SELECT = `
  SELECT r.*, u.name AS victim_name, u.phone AS victim_phone,
         a.volunteer_id, vol.name AS volunteer_name, a.status AS assignment_status,
         a.progress_note
  FROM requests r
  JOIN users u ON u.id = r.victim_id
  LEFT JOIN assignments a ON a.request_id = r.id
  LEFT JOIN users vol ON vol.id = a.volunteer_id`;

// ── Victim creates a report ───────────────────────────────────
export async function createRequest(req, res) {
  try {
    const { title, description, location, latitude, longitude } = req.body;
    if (!title || !description || latitude == null || longitude == null)
      return res.status(400).json({ message: 'Title, description and coordinates are required' });

    const image_url = req.file ? `/uploads/${req.file.filename}` : null;
    const ai = await analyzeDisaster({ title, description, location });

    const [result] = await pool.query(
      `INSERT INTO requests
        (victim_id, title, description, location, latitude, longitude,
         image_url, severity, ai_resources, ai_recommend)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id, title, description, location || null, latitude, longitude,
        image_url, ai.severity, JSON.stringify(ai.resources), ai.recommendation,
      ]
    );

    const [rows] = await pool.query(`${BASE_SELECT} WHERE r.id = ?`, [result.insertId]);
    const created = shape(rows[0]);

    // Real-time: alert volunteers and admins of the new disaster.
    emitToRole('volunteer', 'disaster:new', created);
    emitToRole('admin', 'disaster:new', created);

    res.status(201).json(created);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not create report' });
  }
}

// ── Victim: my reports ────────────────────────────────────────
export async function myRequests(req, res) {
  const [rows] = await pool.query(
    `${BASE_SELECT} WHERE r.victim_id = ? ORDER BY r.created_at DESC`,
    [req.user.id]
  );
  res.json(rows.map(shape));
}

// ── Single report ─────────────────────────────────────────────
export async function getRequest(req, res) {
  const [rows] = await pool.query(`${BASE_SELECT} WHERE r.id = ?`, [req.params.id]);
  if (!rows.length) return res.status(404).json({ message: 'Report not found' });
  res.json(shape(rows[0]));
}

// ── Volunteer: nearby / open reports ──────────────────────────
export async function nearbyRequests(req, res) {
  const { lat = 0, lng = 0, radius = 50 } = req.query;
  // Same columns as BASE_SELECT plus a computed distance, ordered by
  // severity first and proximity second.
  const sql = `
    SELECT r.*, u.name AS victim_name, u.phone AS victim_phone,
           a.volunteer_id, vol.name AS volunteer_name, a.status AS assignment_status,
           a.progress_note, ${DISTANCE_SQL} AS distance_km
    FROM requests r
    JOIN users u ON u.id = r.victim_id
    LEFT JOIN assignments a ON a.request_id = r.id
    LEFT JOIN users vol ON vol.id = a.volunteer_id
    WHERE r.status = 'pending'
    HAVING distance_km <= ?
    ORDER BY FIELD(r.severity,'Critical','High','Medium','Low'), distance_km ASC`;
  const [rows] = await pool.query(sql, [lat, lng, lat, radius]);
  res.json(rows.map(shape));
}

// ── Admin / list all ──────────────────────────────────────────
export async function listRequests(req, res) {
  const { status, severity } = req.query;
  const where = [];
  const params = [];
  if (status) { where.push('r.status = ?'); params.push(status); }
  if (severity) { where.push('r.severity = ?'); params.push(severity); }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const [rows] = await pool.query(`${BASE_SELECT} ${clause} ORDER BY r.created_at DESC`, params);
  res.json(rows.map(shape));
}

export async function deleteRequest(req, res) {
  await pool.query('DELETE FROM requests WHERE id = ?', [req.params.id]);
  res.json({ message: 'Report deleted' });
}

// Re-run AI analysis on demand
export async function reanalyze(req, res) {
  const [rows] = await pool.query('SELECT * FROM requests WHERE id = ?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ message: 'Report not found' });
  const r = rows[0];
  const ai = await analyzeDisaster({ title: r.title, description: r.description, location: r.location });
  await pool.query(
    'UPDATE requests SET severity = ?, ai_resources = ?, ai_recommend = ? WHERE id = ?',
    [ai.severity, JSON.stringify(ai.resources), ai.recommendation, r.id]
  );
  res.json(ai);
}

// Normalize DB row → API shape (parse JSON resources etc.)
function shape(row) {
  if (!row) return row;
  let resources = [];
  try { resources = row.ai_resources ? JSON.parse(row.ai_resources) : []; } catch { /* ignore */ }
  return { ...row, ai_resources: resources };
}
