import mysql from 'mysql2/promise';

async function checkProducts() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'shophub'
  });

  try {
    const [rows] = await connection.execute('SELECT id, name, image, category FROM products LIMIT 5');
    console.log('Current products in database:');
    console.log(JSON.stringify(rows, null, 2));
  } catch (error) {
    console.error('Error checking products:', error);
  } finally {
    await connection.end();
  }
}

checkProducts();
