import jwt from 'jsonwebtoken';
import { getPool } from '../config/db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';

export async function requireAuth(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Unauthorized' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const pool = getPool();
    const [rows] = await pool.query('SELECT id, first_name, last_name, email, role FROM users WHERE id = ?', [payload.sub]);
    if (!rows.length) return res.status(401).json({ message: 'Unauthorized' });
    req.user = { id: rows[0].id, firstName: rows[0].first_name, lastName: rows[0].last_name, email: rows[0].email, role: rows[0].role };
    next();
  } catch {
    return res.status(401).json({ message: 'Unauthorized' });
  }
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  next();
}


