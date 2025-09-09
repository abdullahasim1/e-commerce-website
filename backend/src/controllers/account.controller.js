import { getPool } from '../config/db.js';

export async function listOrders(req, res) {
  const pool = getPool();
  const [rows] = await pool.query(
    'SELECT id, total, status, created_at FROM orders WHERE user_id = ? ORDER BY id DESC',
    [req.user.id]
  );
  res.json(rows);
}

export async function listWishlist(req, res) {
  const pool = getPool();
  const [wl] = await pool.query('SELECT id FROM wishlists WHERE user_id = ?', [req.user.id]);
  if (!wl.length) return res.json([]);
  const wishlistId = wl[0].id;
  const [rows] = await pool.query(
    `SELECT p.id, p.name, p.image, p.price FROM wishlist_items wi 
     JOIN products p ON p.id = wi.product_id WHERE wi.wishlist_id = ? ORDER BY wi.id DESC`,
    [wishlistId]
  );
  res.json(rows);
}

export async function listAddresses(req, res) {
  const pool = getPool();
  const [rows] = await pool.query(
    'SELECT id, line1, line2, city, state, postal_code AS postalCode, country, is_default AS isDefault FROM addresses WHERE user_id = ? ORDER BY id DESC',
    [req.user.id]
  );
  res.json(rows);
}

export async function listPaymentMethods(req, res) {
  const pool = getPool();
  const [rows] = await pool.query(
    'SELECT id, brand, last4, exp_month AS expMonth, exp_year AS expYear, is_default AS isDefault FROM payment_methods WHERE user_id = ? ORDER BY id DESC',
    [req.user.id]
  );
  res.json(rows);
}

export async function createOrder(req, res) {
  const pool = getPool();
  const {
    items,
    paymentMethod,
    shipping
  } = req.body;

  if (!Array.isArray(items) || !items.length) {
    return res.status(400).json({ message: 'No items provided' });
  }
  if (!paymentMethod) {
    return res.status(400).json({ message: 'paymentMethod is required' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Calculate total safely from DB prices
    let total = 0;
    for (const it of items) {
      const [rows] = await conn.query('SELECT price FROM products WHERE id = ?', [it.productId]);
      if (!rows.length) {
        throw new Error(`Product not found: ${it.productId}`);
      }
      const price = Number(rows[0].price);
      const qty = Number(it.quantity || 1);
      total += price * qty;
    }

    const [orderRes] = await conn.query(
      `INSERT INTO orders (
        user_id, total, status, payment_method,
        shipping_first_name, shipping_last_name, shipping_email, shipping_phone,
        shipping_address, shipping_city, shipping_state, shipping_postal_code
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        total,
        paymentMethod === 'card' ? 'paid' : 'pending',
        paymentMethod,
        shipping?.firstName || null,
        shipping?.lastName || null,
        shipping?.email || null,
        shipping?.phone || null,
        shipping?.address || null,
        shipping?.city || null,
        shipping?.state || null,
        shipping?.zipCode || null,
      ]
    );

    const orderId = orderRes.insertId;
    for (const it of items) {
      const [rows] = await conn.query('SELECT price FROM products WHERE id = ?', [it.productId]);
      const price = Number(rows[0].price);
      const qty = Number(it.quantity || 1);
      await conn.query(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
        [orderId, it.productId, qty, price]
      );
    }

    await conn.commit();
    res.status(201).json({ id: orderId, total, status: paymentMethod === 'card' ? 'paid' : 'pending' });
  } catch (err) {
    try { await conn.rollback(); } catch {}
    console.error('createOrder failed:', err);
    res.status(500).json({ message: 'Failed to create order' });
  } finally {
    conn.release();
  }
}

// ADMIN: list users
export async function adminListUsers(req, res) {
  const pool = getPool();
  const [rows] = await pool.query('SELECT id, first_name AS firstName, last_name AS lastName, email, role, created_at AS createdAt FROM users ORDER BY id DESC LIMIT 500');
  res.json(rows);
}

// ADMIN: get user details and history
export async function adminGetUserDetail(req, res) {
  const pool = getPool();
  const userId = req.params.id;
  const [[user]] = await pool.query('SELECT id, first_name AS firstName, last_name AS lastName, email, role, created_at AS createdAt FROM users WHERE id = ?', [userId]);
  if (!user) return res.status(404).json({ message: 'User not found' });
  const [orders] = await pool.query('SELECT id, total, status, payment_method AS paymentMethod, created_at AS createdAt FROM orders WHERE user_id = ? ORDER BY id DESC', [userId]);
  const [addresses] = await pool.query('SELECT id, line1, line2, city, state, postal_code AS postalCode, country, is_default AS isDefault FROM addresses WHERE user_id = ? ORDER BY id DESC', [userId]);
  res.json({ user, orders, addresses });
}


