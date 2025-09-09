export const products = [
  {
    id: 1,
    name: "Wireless Bluetooth Headphones",
    price: 89.99,
    category: "Electronics",
    image: "http://localhost:4000/uploads/placeholder-product.jpg",
    description: "High-quality wireless headphones with noise cancellation and long battery life.",
    rating: 4.5,
    reviews: 128,
    inStock: true,
    featured: true,
  },
  {
    id: 2,
    name: "Smart Fitness Watch",
    price: 199.99,
    category: "Electronics",
    image: "http://localhost:4000/uploads/placeholder-product.jpg",
    description: "Advanced fitness tracking with heart rate monitoring and GPS.",
    rating: 4.3,
    reviews: 89,
    inStock: true,
    featured: true,
  },
  {
    id: 3,
    name: "Organic Cotton T-Shirt",
    price: 29.99,
    category: "Clothing",
    image: "http://localhost:4000/uploads/placeholder-product.jpgphoto-1521572163474-6864f9cf17ab?w=400",
    description: "Comfortable and sustainable cotton t-shirt in various colors.",
    rating: 4.7,
    reviews: 256,
    inStock: true,
    featured: false,
  },
  {
    id: 4,
    name: "Stainless Steel Water Bottle",
    price: 24.99,
    category: "Home & Garden",
    image: "http://localhost:4000/uploads/placeholder-product.jpgphoto-1602143407151-7111542de6e8?w=400",
    description: "Eco-friendly water bottle that keeps drinks cold for 24 hours.",
    rating: 4.6,
    reviews: 342,
    inStock: true,
    featured: true,
  },
  {
    id: 5,
    name: "Leather Crossbody Bag",
    price: 79.99,
    category: "Accessories",
    image: "http://localhost:4000/uploads/placeholder-product.jpgphoto-1548036328-c9fa89d128fa?w=400",
    description: "Stylish and practical leather bag with adjustable strap.",
    rating: 4.4,
    reviews: 167,
    inStock: true,
    featured: false,
  },
  {
    id: 6,
    name: "Wireless Charging Pad",
    price: 49.99,
    category: "Electronics",
    image: "http://localhost:4000/uploads/placeholder-product.jpgphoto-1586953208448-b95a79798f07?w=400",
    description: "Fast wireless charging pad compatible with all Qi-enabled devices.",
    rating: 4.2,
    reviews: 94,
    inStock: true,
    featured: false,
  },
  {
    id: 7,
    name: "Yoga Mat",
    price: 34.99,
    category: "Sports",
    image: "http://localhost:4000/uploads/placeholder-product.jpgphoto-1544367567-0f2fcb009e0b?w=400",
    description: "Non-slip yoga mat perfect for home workouts and studio sessions.",
    rating: 4.8,
    reviews: 203,
    inStock: true,
    featured: true,
  },
  {
    id: 8,
    name: "Ceramic Coffee Mug Set",
    price: 39.99,
    category: "Home & Garden",
    image: "http://localhost:4000/uploads/placeholder-product.jpgphoto-1513558161293-cdaf765ed2fd?w=400",
    description: "Set of 4 beautiful ceramic mugs perfect for your morning coffee.",
    rating: 4.5,
    reviews: 178,
    inStock: true,
    featured: false,
  },
];

export const categories = [
  "All",
  "Electronics",
  "Clothing",
  "Home & Garden",
  "Accessories",
  "Sports",
];

export const getFeaturedProducts = () => {
  return products.filter(product => product.featured);
};

export const getProductById = (id) => {
  return products.find(product => product.id === parseInt(id));
};

export const getProductsByCategory = (category) => {
  if (category === "All") return products;
  return products.filter(product => product.category === category);
};
