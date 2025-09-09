const mysql = require('mysql2/promise');

async function addSampleProducts() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'shophub'
  });

  const sampleProducts = [
    {
      name: "Wireless Bluetooth Headphones",
      price: 89.99,
      category: "Electronics",
      image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400",
      description: "High-quality wireless headphones with noise cancellation and long battery life.",
      rating: 4.5,
      reviews: 128,
      in_stock: 1
    },
    {
      name: "Smart Fitness Watch",
      price: 199.99,
      category: "Electronics",
      image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400",
      description: "Advanced fitness tracking with heart rate monitoring and GPS.",
      rating: 4.3,
      reviews: 89,
      in_stock: 1
    },
    {
      name: "Organic Cotton T-Shirt",
      price: 29.99,
      category: "Clothing",
      image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400",
      description: "Comfortable and sustainable cotton t-shirt in various colors.",
      rating: 4.7,
      reviews: 256,
      in_stock: 1
    },
    {
      name: "Stainless Steel Water Bottle",
      price: 24.99,
      category: "Home & Garden",
      image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400",
      description: "Eco-friendly water bottle that keeps drinks cold for 24 hours.",
      rating: 4.6,
      reviews: 342,
      in_stock: 1
    },
    {
      name: "Leather Crossbody Bag",
      price: 79.99,
      category: "Accessories",
      image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400",
      description: "Stylish and practical leather bag with adjustable strap.",
      rating: 4.4,
      reviews: 167,
      in_stock: 1
    },
    {
      name: "Wireless Charging Pad",
      price: 49.99,
      category: "Electronics",
      image: "https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=400",
      description: "Fast wireless charging pad compatible with all Qi-enabled devices.",
      rating: 4.2,
      reviews: 94,
      in_stock: 1
    },
    {
      name: "Yoga Mat",
      price: 34.99,
      category: "Sports",
      image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400",
      description: "Non-slip yoga mat perfect for home workouts and studio sessions.",
      rating: 4.8,
      reviews: 203,
      in_stock: 1
    },
    {
      name: "Ceramic Coffee Mug Set",
      price: 39.99,
      category: "Home & Garden",
      image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=400",
      description: "Set of 4 beautiful ceramic mugs perfect for your morning coffee.",
      rating: 4.5,
      reviews: 178,
      in_stock: 1
    }
  ];

  try {
    // Check if products already exist
    const [existing] = await connection.execute('SELECT COUNT(*) as count FROM products');
    if (existing[0].count > 0) {
      console.log('Products already exist in database');
      return;
    }

    // Insert sample products
    for (const product of sampleProducts) {
      await connection.execute(
        'INSERT INTO products (name, description, image, price, category, rating, reviews, in_stock) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [product.name, product.description, product.image, product.price, product.category, product.rating, product.reviews, product.in_stock]
      );
    }

    console.log('Sample products added successfully!');
  } catch (error) {
    console.error('Error adding sample products:', error);
  } finally {
    await connection.end();
  }
}

addSampleProducts();
