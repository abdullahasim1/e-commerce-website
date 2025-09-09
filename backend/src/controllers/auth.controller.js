import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { getPool } from '../config/db.js';
import { sendVerificationEmail, sendWelcomeEmail } from '../services/emailService.js';

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';

export async function register(req, res) {
  const { firstName, lastName, email, password } = req.body;
  if (!email || !password || !firstName || !lastName) return res.status(400).json({ message: 'Missing fields' });

  const pool = getPool();
  const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
  if (existing.length) return res.status(409).json({ message: 'Email already registered' });

  const passwordHash = await bcrypt.hash(password, 10);
  const [result] = await pool.query(
    'INSERT INTO users (first_name, last_name, email, password_hash, email_verified) VALUES (?, ?, ?, ?, ?)',
    [firstName, lastName, email, passwordHash, 0]
  );

  const userId = result.insertId;
  
  // Generate verification code
  const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
  
  await pool.query(
    'INSERT INTO verification_codes (user_id, code, expires_at) VALUES (?, ?, ?)',
    [userId, verificationCode, expiresAt]
  );

  // Send verification email
  const emailResult = await sendVerificationEmail(email, verificationCode, firstName);
  if (!emailResult.success) {
    console.error('Failed to send verification email:', emailResult.error);
    // Don't fail registration if email fails, but log it
  }

  const user = { id: userId, firstName, lastName, email, role: 'user', emailVerified: false };
  const token = jwt.sign({ sub: user.id }, JWT_SECRET, { expiresIn: '7d' });
  res.status(201).json({ user, token, message: 'Registration successful. Please check your email for verification code.' });
}

export async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Missing email or password' });

  // Default admin credentials (hardcoded for development)
  const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@example.com';
  const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
  if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
    const pool = getPool();
    const [exists] = await pool.query('SELECT id, role FROM users WHERE email = ?', [ADMIN_EMAIL]);
    let adminId;
    if (!exists.length) {
      const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
      const [ins] = await pool.query(
        'INSERT INTO users (first_name, last_name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
        ['Admin', 'User', ADMIN_EMAIL, passwordHash, 'admin']
      );
      adminId = ins.insertId;
    } else {
      adminId = exists[0].id;
      if (exists[0].role !== 'admin') {
        await pool.query('UPDATE users SET role = ? WHERE id = ?', ['admin', adminId]);
      }
    }
    const user = { id: adminId, firstName: 'Admin', lastName: 'User', email: ADMIN_EMAIL, role: 'admin' };
    const token = jwt.sign({ sub: user.id }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({ user, token });
  }

  const pool = getPool();
  const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  const userRow = rows[0];
  if (!userRow) return res.status(401).json({ message: 'Invalid credentials' });

  const valid = await bcrypt.compare(password, userRow.password_hash);
  if (!valid) return res.status(401).json({ message: 'Invalid credentials' });

  const user = { id: userRow.id, firstName: userRow.first_name, lastName: userRow.last_name, email: userRow.email, role: userRow.role };
  const token = jwt.sign({ sub: user.id }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ user, token });
}

// Report if admin bootstrap credentials are configured on the server
export async function adminEnabled(_req, res) {
  // Admin login is always enabled with default credentials
  res.json({ enabled: true });
}

// Login as admin using server-side configured credentials (intended for development only)
export async function adminLogin(req, res) {
  const { email, password } = req.body;
  
  // Normalize inputs to avoid invisible mismatches
  const providedEmail = String(email || '').trim().toLowerCase();
  const providedPassword = String(password || '').trim();
  
  // Default admin credentials (hardcoded for development)
  const ADMIN_EMAIL_RAW = process.env.ADMIN_EMAIL || 'admin@example.com';
  const ADMIN_PASSWORD_RAW = process.env.ADMIN_PASSWORD || 'admin123';
  const ADMIN_EMAIL = String(ADMIN_EMAIL_RAW).trim().toLowerCase();
  const ADMIN_PASSWORD = String(ADMIN_PASSWORD_RAW).trim();

  console.log('Admin login attempt:', { 
    receivedEmail: providedEmail, 
    expectedEmail: ADMIN_EMAIL
  });

  // Validate presence
  if (!providedEmail || !providedPassword) {
    return res.status(400).json({ message: 'Email and password are required for admin login' });
  }

  const pool = getPool();

  // Path 1: Server-configured bootstrap admin credentials
  if (providedEmail === ADMIN_EMAIL && providedPassword === ADMIN_PASSWORD) {
    const [exists] = await pool.query('SELECT id, role FROM users WHERE email = ?', [ADMIN_EMAIL]);
    let adminId;
    if (!exists.length) {
      const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
      const [ins] = await pool.query(
        'INSERT INTO users (first_name, last_name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
        ['Admin', 'User', ADMIN_EMAIL, passwordHash, 'admin']
      );
      adminId = ins.insertId;
    } else {
      adminId = exists[0].id;
      if (exists[0].role !== 'admin') {
        await pool.query('UPDATE users SET role = ? WHERE id = ?', ['admin', adminId]);
      }
    }
    const user = { id: adminId, firstName: 'Admin', lastName: 'User', email: ADMIN_EMAIL, role: 'admin' };
    const token = jwt.sign({ sub: user.id }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({ user, token });
  }

  // Path 2: Existing DB admin with hashed password
  const [rows] = await pool.query('SELECT id, first_name, last_name, email, password_hash, role FROM users WHERE email = ?', [providedEmail]);
  if (!rows.length || rows[0].role !== 'admin') {
    return res.status(401).json({ message: 'Invalid admin credentials' });
  }
  const adminRow = rows[0];
  const valid = await bcrypt.compare(providedPassword, adminRow.password_hash);
  if (!valid) {
    return res.status(401).json({ message: 'Invalid admin credentials' });
  }

  const user = { id: adminRow.id, firstName: adminRow.first_name, lastName: adminRow.last_name, email: adminRow.email, role: 'admin' };
  const token = jwt.sign({ sub: user.id }, JWT_SECRET, { expiresIn: '7d' });
  return res.json({ user, token });
}

export async function me(req, res) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Unauthorized' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const pool = getPool();
    const [rows] = await pool.query('SELECT id, first_name, last_name, email, role FROM users WHERE id = ?', [payload.sub]);
    if (!rows.length) return res.status(404).json({ message: 'Not found' });
    const u = rows[0];
    res.json({ id: u.id, firstName: u.first_name, lastName: u.last_name, email: u.email, role: u.role });
  } catch {
    res.status(401).json({ message: 'Unauthorized' });
  }
}

export async function updateMe(req, res) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Unauthorized' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const { firstName, lastName, email } = req.body;
    const pool = getPool();
    // Ensure email uniqueness if changing email
    if (email) {
      const [dup] = await pool.query('SELECT id FROM users WHERE email = ? AND id <> ?', [email, payload.sub]);
      if (dup.length) return res.status(409).json({ message: 'Email already in use' });
    }
    await pool.query(
      'UPDATE users SET first_name = COALESCE(?, first_name), last_name = COALESCE(?, last_name), email = COALESCE(?, email) WHERE id = ?',
      [firstName ?? null, lastName ?? null, email ?? null, payload.sub]
    );
    const [rows] = await pool.query('SELECT id, first_name, last_name, email, role FROM users WHERE id = ?', [payload.sub]);
    const u = rows[0];
    res.json({ id: u.id, firstName: u.first_name, lastName: u.last_name, email: u.email, role: u.role });
  } catch {
    res.status(401).json({ message: 'Unauthorized' });
  }
}

export async function sendVerification(req, res) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Unauthorized' });
  
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const pool = getPool();
    
    // Get user info
    const [userRows] = await pool.query('SELECT id, first_name, last_name, email, email_verified FROM users WHERE id = ?', [payload.sub]);
    if (!userRows.length) return res.status(404).json({ message: 'User not found' });
    
    const user = userRows[0];
    if (user.email_verified) return res.status(400).json({ message: 'Email already verified' });
    
    // Generate new verification code
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
    
    // Delete old codes and insert new one
    await pool.query('DELETE FROM verification_codes WHERE user_id = ?', [user.id]);
    await pool.query(
      'INSERT INTO verification_codes (user_id, code, expires_at) VALUES (?, ?, ?)',
      [user.id, verificationCode, expiresAt]
    );
    
    // Send verification email
    const emailResult = await sendVerificationEmail(user.email, verificationCode, user.first_name);
    if (!emailResult.success) {
      return res.status(500).json({ message: 'Failed to send verification email' });
    }
    
    res.json({ message: 'Verification code sent to your email' });
  } catch (error) {
    res.status(401).json({ message: 'Unauthorized' });
  }
}

export async function verifyEmail(req, res) {
  const { code } = req.body;
  if (!code) return res.status(400).json({ message: 'Verification code is required' });
  
  const pool = getPool();
  
  try {
    // Find valid verification code
    const [codeRows] = await pool.query(
      'SELECT vc.*, u.first_name, u.last_name, u.email FROM verification_codes vc JOIN users u ON vc.user_id = u.id WHERE vc.code = ? AND vc.used = 0 AND vc.expires_at > NOW()',
      [code]
    );
    
    if (!codeRows.length) {
      return res.status(400).json({ message: 'Invalid or expired verification code' });
    }
    
    const verification = codeRows[0];
    
    // Mark code as used
    await pool.query('UPDATE verification_codes SET used = 1 WHERE id = ?', [verification.id]);
    
    // Mark user email as verified
    await pool.query('UPDATE users SET email_verified = 1 WHERE id = ?', [verification.user_id]);
    
    // Send welcome email
    const emailResult = await sendWelcomeEmail(verification.email, verification.first_name);
    if (!emailResult.success) {
      console.error('Failed to send welcome email:', emailResult.error);
      // Don't fail verification if welcome email fails
    }
    
    res.json({ message: 'Email verified successfully' });
  } catch (error) {
    console.error('Error verifying email:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
}


