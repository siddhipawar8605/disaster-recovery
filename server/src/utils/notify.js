import { pool } from '../config/db.js';
import { emitToUser } from '../socket.js';

/**
 * Persist a notification and push it to the user in real time.
 */
export async function notify(userId, { title, message, type = 'info' }) {
  const [result] = await pool.query(
    'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
    [userId, title, message, type]
  );
  const payload = {
    id: result.insertId,
    title,
    message,
    type,
    is_read: 0,
    created_at: new Date().toISOString(),
  };
  emitToUser(userId, 'notification', payload);
  return payload;
}
