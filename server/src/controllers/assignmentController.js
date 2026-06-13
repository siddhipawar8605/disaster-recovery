import { pool } from '../config/db.js';
import { notify } from '../utils/notify.js';
import { emitToRole, emitToUser } from '../socket.js';

// ── Volunteer accepts a request ───────────────────────────────
export async function acceptRequest(req, res) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const requestId = req.params.id;

    const [reqRows] = await conn.query(
      'SELECT * FROM requests WHERE id = ? FOR UPDATE',
      [requestId]
    );
    if (!reqRows.length) {
      await conn.rollback();
      return res.status(404).json({ message: 'Report not found' });
    }
    if (reqRows[0].status !== 'pending') {
      await conn.rollback();
      return res.status(409).json({ message: 'Report already assigned' });
    }

    await conn.query(
      'INSERT INTO assignments (request_id, volunteer_id, status) VALUES (?, ?, ?)',
      [requestId, req.user.id, 'accepted']
    );
    await conn.query("UPDATE requests SET status = 'assigned' WHERE id = ?", [requestId]);
    await conn.commit();

    // Notify victim + admins
    await notify(reqRows[0].victim_id, {
      title: 'Volunteer assigned',
      message: `${req.user.name} accepted your report "${reqRows[0].title}".`,
      type: 'assignment',
    });
    emitToRole('admin', 'request:updated', { id: Number(requestId), status: 'assigned' });

    res.json({ message: 'Request accepted', requestId: Number(requestId) });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ message: 'Could not accept request' });
  } finally {
    conn.release();
  }
}

// ── Volunteer updates progress ────────────────────────────────
export async function updateProgress(req, res) {
  const { status, progress_note } = req.body; // status: in_progress | completed
  const requestId = req.params.id;

  const [assignRows] = await pool.query(
    'SELECT * FROM assignments WHERE request_id = ? AND volunteer_id = ?',
    [requestId, req.user.id]
  );
  if (!assignRows.length)
    return res.status(403).json({ message: 'You are not assigned to this report' });

  const completed = status === 'completed';
  await pool.query(
    `UPDATE assignments
     SET status = ?, progress_note = COALESCE(?, progress_note),
         completed_at = ${completed ? 'NOW()' : 'completed_at'}
     WHERE request_id = ?`,
    [status, progress_note ?? null, requestId]
  );
  await pool.query('UPDATE requests SET status = ? WHERE id = ?', [status, requestId]);

  const [reqRows] = await pool.query('SELECT * FROM requests WHERE id = ?', [requestId]);
  const victimId = reqRows[0].victim_id;

  await notify(victimId, {
    title: completed ? 'Rescue completed' : 'Status update',
    message: completed
      ? `Your report "${reqRows[0].title}" has been marked completed.`
      : `${req.user.name} updated progress: ${progress_note || status}`,
    type: 'status',
  });
  emitToUser(victimId, 'request:updated', { id: Number(requestId), status });
  emitToRole('admin', 'request:updated', { id: Number(requestId), status });

  res.json({ message: 'Progress updated' });
}

// ── Volunteer: my assignments ─────────────────────────────────
export async function myAssignments(req, res) {
  const [rows] = await pool.query(
    `SELECT r.*, a.status AS assignment_status, a.progress_note, a.accepted_at,
            u.name AS victim_name, u.phone AS victim_phone
     FROM assignments a
     JOIN requests r ON r.id = a.request_id
     JOIN users u ON u.id = r.victim_id
     WHERE a.volunteer_id = ?
     ORDER BY a.accepted_at DESC`,
    [req.user.id]
  );
  const shaped = rows.map((r) => {
    let resources = [];
    try { resources = r.ai_resources ? JSON.parse(r.ai_resources) : []; } catch { /* ignore */ }
    return { ...r, ai_resources: resources };
  });
  res.json(shaped);
}
