import mysql from 'mysql2/promise';

let pool;

export async function createPoolConnection() {
  if (pool) return pool;

  pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'shophub',
    port: Number(process.env.DB_PORT || 3306),
    connectionLimit: 10,
    waitForConnections: true,
    queueLimit: 0,
    namedPlaceholders: true
  });

  // Validate connection
  const conn = await pool.getConnection();
  await conn.ping();
  conn.release();
  console.log('MySQL pool connected');
  return pool;
}

export function getPool() {
  if (!pool) throw new Error('Pool not initialized. Call createPoolConnection() first.');
  return pool;
}


