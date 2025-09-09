import { getPool } from '../config/db.js';
import { getImageUrl } from '../utils/imageUtils.js';

export async function listProducts(req, res) {
  const pool = getPool();
  const { category, q } = req.query;
  let sql = 'SELECT id, name, description, image, price, category, rating, reviews, in_stock FROM products';
  const params = [];
  const clauses = [];
  if (category) {
    clauses.push('category = ?');
    params.push(category);
  }
  if (q) {
    clauses.push('(name LIKE ? OR description LIKE ?)');
    params.push(`%${q}%`, `%${q}%`);
  }
  if (clauses.length) sql += ' WHERE ' + clauses.join(' AND ');
  sql += ' ORDER BY id DESC LIMIT 100';
  const [rows] = await pool.query(sql, params);
  res.json(rows.map(r => ({
    id: r.id,
    name: r.name,
    description: r.description,
    image: getImageUrl(r.image, req),
    price: Number(r.price),
    category: r.category,
    rating: Number(r.rating || 0),
    reviews: Number(r.reviews || 0),
    inStock: !!r.in_stock
  })));
}

export async function getProduct(req, res) {
  const pool = getPool();
  const [rows] = await pool.query('SELECT id, name, description, image, price, category, rating, reviews, in_stock FROM products WHERE id = ?', [req.params.id]);
  const r = rows[0];
  if (!r) return res.status(404).json({ message: 'Product not found' });
  res.json({
    id: r.id,
    name: r.name,
    description: r.description,
    image: getImageUrl(r.image, req),
    price: Number(r.price),
    category: r.category,
    rating: Number(r.rating || 0),
    reviews: Number(r.reviews || 0),
    inStock: !!r.in_stock
  });
}

export async function createProduct(req, res) {
  const pool = getPool();
  const { name, description, image, price, category, inStock = true } = req.body;
  if (!name || price == null) return res.status(400).json({ message: 'Missing required fields' });
  const [result] = await pool.query(
    'INSERT INTO products (name, description, image, price, category, in_stock) VALUES (?, ?, ?, ?, ?, ?)',
    [name, description || null, image || null, price, category || null, inStock ? 1 : 0]
  );
  const [rows] = await pool.query('SELECT id, name, description, image, price, category, rating, reviews, in_stock FROM products WHERE id = ?', [result.insertId]);
  const r = rows[0];
  res.status(201).json({ 
    id: r.id, 
    name: r.name, 
    description: r.description, 
    image: getImageUrl(r.image, req), 
    price: Number(r.price), 
    category: r.category, 
    rating: Number(r.rating || 0), 
    reviews: Number(r.reviews || 0), 
    inStock: !!r.in_stock 
  });
}

export async function updateProduct(req, res) {
  const pool = getPool();
  const id = req.params.id;
  const { name, description, image, price, category, inStock } = req.body;
  const [existing] = await pool.query('SELECT id FROM products WHERE id = ?', [id]);
  if (!existing.length) return res.status(404).json({ message: 'Product not found' });
  await pool.query(
    'UPDATE products SET name = COALESCE(?, name), description = COALESCE(?, description), image = COALESCE(?, image), price = COALESCE(?, price), category = COALESCE(?, category), in_stock = COALESCE(?, in_stock) WHERE id = ?',
    [name ?? null, description ?? null, image ?? null, price ?? null, category ?? null, inStock == null ? null : (inStock ? 1 : 0), id]
  );
  const [rows] = await pool.query('SELECT id, name, description, image, price, category, rating, reviews, in_stock FROM products WHERE id = ?', [id]);
  const r = rows[0];
  res.json({ 
    id: r.id, 
    name: r.name, 
    description: r.description, 
    image: getImageUrl(r.image, req), 
    price: Number(r.price), 
    category: r.category, 
    rating: Number(r.rating || 0), 
    reviews: Number(r.reviews || 0), 
    inStock: !!r.in_stock 
  });
}

export async function deleteProduct(req, res) {
  const pool = getPool();
  const id = req.params.id;
  const [existing] = await pool.query('SELECT id FROM products WHERE id = ?', [id]);
  if (!existing.length) return res.status(404).json({ message: 'Product not found' });
  await pool.query('DELETE FROM products WHERE id = ?', [id]);
  res.status(204).send();
}


