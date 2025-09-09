import React, { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Star, ShoppingCart, ArrowRight } from 'lucide-react';
import { productsApi } from '../api/products';
import { useCart } from '../contexts/CartContext';
import { products } from '../data/products';

import { heroAnimations, productAnimations, scrollAnimations, cartAnimations } from '../utils/animations';

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = React.useState([]);
  const [categories, setCategories] = React.useState([]);
  const { addToCart } = useCart();
  const navigate = useNavigate();
  
  // Refs for animations
  const heroRef = useRef(null);
  const productCardsRef = useRef(null);
  const categoryCardsRef = useRef(null);
  const promotionCardsRef = useRef(null);

  const handleAddToCart = (product) => {
    const result = addToCart(product, 1);
    if (result?.needsAuth) {
      navigate('/login');
    }
  };

  const handleAddToCartClick = (product, event) => {
    const button = event.currentTarget;
    cartAnimations.animateAddToCart(button);
    handleAddToCart(product);
  };

  useEffect(() => {
    // Load featured from backend (fallback to latest)
    console.log('Attempting to load products from backend...');
    productsApi.list().then(items => {
      console.log('✅ Successfully loaded products from backend:', items);
      if (items && items.length > 0) {
        console.log('Product images:', items.map(p => ({ id: p.id, name: p.name, image: p.image })));
        setFeaturedProducts(items.slice(0, 6));
        const cats = Array.from(new Set(items.map(p => p.category).filter(Boolean)));
        setCategories(cats);
      } else {
        console.log('⚠️ No products from backend, using static data');
        setFeaturedProducts(products.slice(0, 6));
        const cats = Array.from(new Set(products.map(p => p.category).filter(Boolean)));
        setCategories(cats);
      }
    }).catch((error) => {
      console.error('❌ Failed to load products from backend:', error);
      // Fallback to static data if backend fails
      setFeaturedProducts(products.slice(0, 6));
      const cats = Array.from(new Set(products.map(p => p.category).filter(Boolean)));
      setCategories(cats);
    });

    // Hero animations
    if (heroRef.current) {
      heroAnimations.animateHero(heroRef);
    }

    // Product cards animations
    if (productCardsRef.current) {
      const cards = productCardsRef.current.querySelectorAll('.product-card');
      productAnimations.animateProductCards(cards);
    }

    // Category cards animations
    if (categoryCardsRef.current) {
      const cards = categoryCardsRef.current.querySelectorAll('.category-card');
      scrollAnimations.fadeInOnScroll(cards);
    }

    // Promotion cards animations
    if (promotionCardsRef.current) {
      const cards = promotionCardsRef.current.querySelectorAll('.promotion-card');
      scrollAnimations.slideInOnScroll(cards, 'right');
    }
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section ref={heroRef} className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 text-white">
        <div className="absolute -top-20 -left-20 w-72 h-72 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-purple-400/20 rounded-full blur-3xl" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
            <div>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/15 text-white text-sm mb-5 ring-1 ring-white/20">
                Elevate your everyday • New arrivals weekly
              </span>
              <h1 className="hero-title text-4xl md:text-6xl font-extrabold tracking-tight leading-tight mb-6">
                Shop the latest trends with confidence
              </h1>
              <p className="hero-subtitle text-lg md:text-xl text-blue-100/90 mb-8 max-w-xl">
                Curated products, fair prices, fast delivery. Discover picks tailored for you.
              </p>
              <div className="hero-cta flex flex-col sm:flex-row gap-4">
                <Link
                  to="/products"
                  className="bg-white text-blue-700 px-7 py-3 rounded-xl font-semibold hover:bg-blue-50 transition-colors inline-flex items-center justify-center shadow-md"
                >
                  Shop Now
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
                <Link
                  to="/contact"
                  className="px-7 py-3 rounded-xl font-semibold border-2 border-white/70 text-white hover:bg-white hover:text-blue-700 transition-colors inline-flex items-center justify-center"
                >
                  Contact Us
                </Link>
              </div>
              <div className="mt-8 flex items-center gap-6 text-sm text-blue-100/80">
                <div className="flex items-center gap-2">
                  <span className="inline-block h-2 w-2 rounded-full bg-green-300" />
                  50k+ happy customers
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-block h-2 w-2 rounded-full bg-yellow-300" />
                  Free returns within 30 days
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="absolute inset-0 -z-10 bg-white/10 rounded-3xl blur-2xl" />
              <div className="grid grid-cols-2 gap-4">
                <div className="aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl ring-1 ring-white/10 bg-gray-50">
                  <img 
                    src={featuredProducts[0]?.image} 
                    alt={featuredProducts[0]?.name} 
                    className="w-full h-full object-contain p-4" 
                    onError={(e) => {
                      e.target.src = '/placeholder-product.jpg';
                    }}
                    loading="lazy"
                  />
                </div>
                <div className="space-y-4">
                  <div className="aspect-square rounded-2xl overflow-hidden shadow-2xl ring-1 ring-white/10 bg-gray-50">
                    <img 
                      src={featuredProducts[1]?.image} 
                      alt={featuredProducts[1]?.name} 
                      className="w-full h-full object-contain p-4" 
                      onError={(e) => {
                        e.target.src = '/placeholder-product.jpg';
                      }}
                      loading="lazy"
                    />
                  </div>
                  <div className="aspect-square rounded-2xl overflow-hidden shadow-2xl ring-1 ring-white/10 bg-gray-50">
                    <img 
                      src={featuredProducts[2]?.image} 
                      alt={featuredProducts[2]?.name} 
                      className="w-full h-full object-contain p-4" 
                      onError={(e) => {
                        e.target.src = '/placeholder-product.jpg';
                      }}
                      loading="lazy"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trending Now */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Trending Now</h2>
              <p className="text-gray-600 mt-2">Handpicked products just for you</p>
            </div>
            <Link
              to="/products"
              className="hidden md:inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
            >
              Browse all
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          
          <div ref={productCardsRef} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {featuredProducts.slice(0, 12).map((product) => (
              <Link 
                key={product.id} 
                to={`/product/${product.id}`}
                className="product-card bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-200 cursor-pointer group block"
                onMouseEnter={(e) => productAnimations.animateProductHover(e.currentTarget)}
                onMouseLeave={(e) => productAnimations.animateProductLeave(e.currentTarget)}
              >
                <div className="aspect-square bg-gray-50 overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-200"
                    onError={(e) => {
                      e.target.src = '/placeholder-product.jpg';
                    }}
                    loading="lazy"
                  />
                </div>
                <div className="p-3">
                  <h3 className="text-sm font-medium text-gray-900 mb-1 group-hover:text-blue-600 transition-colors line-clamp-2 leading-tight">{product.name}</h3>
                  
                  <div className="flex items-center mb-2">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3 w-3 ${
                            i < Math.floor(product.rating)
                              ? 'text-yellow-400 fill-current'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="ml-1 text-xs text-gray-500">({product.reviews})</span>
                  </div>
                  
                  <div className="mb-2">
                    <span className="text-lg font-bold text-gray-900">PKR {product.price}</span>
                  </div>
                  
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleAddToCartClick(product, e);
                    }}
                    className="add-to-cart-btn bg-orange-500 text-white px-3 py-1.5 rounded text-xs font-medium hover:bg-orange-600 transition-colors flex items-center justify-center w-full"
                  >
                    <ShoppingCart className="h-3 w-3 mr-1" />
                    Add to Cart
                  </button>
                </div>
              </Link>
            ))}
          </div>
          
          <div className="text-center mt-12">
            <Link
              to="/products"
              className="bg-blue-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors inline-flex items-center shadow"
            >
              View All Products
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Top Categories */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Top Categories</h2>
            <p className="text-gray-600">Find what you're looking for</p>
          </div>
          
          <div ref={categoryCardsRef} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
            {categories.slice(1).map((category) => (
              <Link
                key={category}
                to={`/products?category=${category}`}
                className="category-card relative group bg-white rounded-2xl p-6 ring-1 ring-gray-100 shadow-sm hover:shadow-xl transition-all hover:-translate-y-1 overflow-hidden"
              >
                <span className="pointer-events-none absolute -top-8 -right-8 h-28 w-28 rounded-full bg-gradient-to-br from-blue-200 to-indigo-200 opacity-40 group-hover:opacity-60 blur-2xl transition-opacity" />
                <div className="relative z-10 flex flex-col items-start">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center text-xl shadow">
                    <span role="img" aria-label="category">🛍️</span>
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-gray-900">{category}</h3>
                  <div className="mt-2 inline-flex items-center text-sm text-blue-700/80">
                    <span className="transition-transform group-hover:translate-x-1">Shop now</span>
                    <ArrowRight className="ml-2 h-4 w-4 opacity-70 group-hover:opacity-100 transition-opacity" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Promo Banner */}
      <section className="py-16 bg-gradient-to-br from-blue-600 to-indigo-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div ref={promotionCardsRef} className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="promotion-card bg-white/10 rounded-2xl p-8 ring-1 ring-white/10">
              <div className="text-4xl mb-3">🚚</div>
              <h3 className="text-xl font-semibold mb-1">Free Shipping</h3>
              <p className="text-blue-100">On orders over PKR 5,000</p>
            </div>
            <div className="promotion-card bg-white/10 rounded-2xl p-8 ring-1 ring-white/10">
              <div className="text-4xl mb-3">🔄</div>
              <h3 className="text-xl font-semibold mb-1">Easy Returns</h3>
              <p className="text-blue-100">30-day return policy</p>
            </div>
            <div className="promotion-card bg-white/10 rounded-2xl p-8 ring-1 ring-white/10">
              <div className="text-4xl mb-3">🔒</div>
              <h3 className="text-xl font-semibold mb-1">Secure Payment</h3>
              <p className="text-blue-100">100% secure checkout</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
