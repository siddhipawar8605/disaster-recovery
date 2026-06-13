import { pool } from '../config/db.js';

// ── Dashboard statistics ──────────────────────────────────────
export async function stats(_req, res) {
  const [[users]] = await pool.query(
    `SELECT
       COUNT(*) AS total_users,
       SUM(role='victim') AS victims,
       SUM(role='volunteer') AS volunteers,
       SUM(role='admin') AS admins
     FROM users`
  );
  const [[requests]] = await pool.query(
    `SELECT
       COUNT(*) AS total_requests,
       SUM(status='pending') AS pending,
       SUM(status IN ('assigned','in_progress')) AS active,
       SUM(status='completed') AS completed
     FROM requests`
  );
  const [bySeverity] = await pool.query(
    `SELECT severity, COUNT(*) AS count FROM requests GROUP BY severity`
  );
  const [byDay] = await pool.query(
    `SELECT DATE(created_at) AS day, COUNT(*) AS count
     FROM requests
     WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 13 DAY)
     GROUP BY day ORDER BY day`
  );
  const [byStatus] = await pool.query(
    `SELECT status, COUNT(*) AS count FROM requests GROUP BY status`
  );

  res.json({
    users,
    requests,
    bySeverity,
    byStatus,
    trend: byDay,
  });
}

// ── User management ───────────────────────────────────────────
export async function listUsers(req, res) {
  const { role } = req.query;
  const params = [];
  let clause = '';
  if (role) { clause = 'WHERE role = ?'; params.push(role); }
  const [rows] = await pool.query(
    `SELECT id, name, email, role, phone, latitude, longitude, is_available, created_at
     FROM users ${clause} ORDER BY created_at DESC`,
    params
  );
  res.json(rows);
}

export async function updateUserRole(req, res) {
  const { role } = req.body;
  if (!['victim', 'volunteer', 'admin'].includes(role))
    return res.status(400).json({ message: 'Invalid role' });
  await pool.query('UPDATE users SET role = ? WHERE id = ?', [role, req.params.id]);
  res.json({ message: 'Role updated' });
}

export async function deleteUser(req, res) {
  if (Number(req.params.id) === req.user.id)
    return res.status(400).json({ message: 'You cannot delete your own account' });
  await pool.query('DELETE FROM users WHERE id = ?', [req.params.id]);
  res.json({ message: 'User deleted' });
}

// ── Map data: all active disasters + available volunteers ─────
export async function mapData(_req, res) {
  const [disasters] = await pool.query(
    `SELECT id, title, severity, status, latitude, longitude, location
     FROM requests WHERE status != 'completed'`
  );
  const [volunteers] = await pool.query(
    `SELECT id, name, latitude, longitude, is_available
     FROM users
     WHERE role = 'volunteer' AND latitude IS NOT NULL`
  );
  res.json({ disasters, volunteers });
}
