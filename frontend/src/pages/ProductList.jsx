import React, { useState, useEffect, useRef } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { Star, ShoppingCart, Filter, SortAsc, SortDesc } from 'lucide-react';
import { productsApi } from '../api/products';
import { useCart } from '../contexts/CartContext';
import { products } from '../data/products';
import { productAnimations, cartAnimations, textAnimations } from '../utils/animations';
import { gsap } from 'gsap';

const ProductList = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [priceRange, setPriceRange] = useState([0, 1000000]);
  const [searchQuery, setSearchQuery] = useState('');
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);

  // Refs for animations
  const headerRef = useRef(null);
  const filtersRef = useRef(null);
  const productsGridRef = useRef(null);
  const productCardsRef = useRef(null);

  // Get category from URL params
  useEffect(() => {
    const category = searchParams.get('category') || 'All';
    setSelectedCategory(category);
  }, [searchParams]);

  // Load categories from backend
  useEffect(() => {
    productsApi.list().then(items => {
      console.log('Loaded products for categories:', items);
      if (items && items.length > 0) {
        const cats = Array.from(new Set(items.map(p => p.category).filter(Boolean)));
        setCategories(['All', ...cats]);
      } else {
        console.log('No products from backend for categories, using static data');
        const cats = Array.from(new Set(products.map(p => p.category).filter(Boolean)));
        setCategories(['All', ...cats]);
      }
    }).catch((error) => {
      console.error('Failed to load categories from backend:', error);
      // Fallback to static data
      const cats = Array.from(new Set(products.map(p => p.category).filter(Boolean)));
      setCategories(['All', ...cats]);
    });
  }, []);

  // Initialize animations
  useEffect(() => {
    // Animate header
    if (headerRef.current) {
      textAnimations.animateText(headerRef.current);
    }

    // Animate filters sidebar
    if (filtersRef.current) {
      gsap.fromTo(filtersRef.current, 
        { opacity: 0, x: -50 },
        { opacity: 1, x: 0, duration: 0.8, ease: "power2.out" }
      );
    }

    // Animate products grid
    if (productsGridRef.current) {
      gsap.fromTo(productsGridRef.current, 
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" }
      );
    }
  }, []);

  // Animate product cards when filtered products change
  useEffect(() => {
    if (productCardsRef.current) {
      const cards = productCardsRef.current.querySelectorAll('.product-card');
      productAnimations.animateProductCards(cards);
    }
  }, [filteredProducts]);

  // Fetch from backend then filter/sort client-side
  useEffect(() => {
    const params = {};
    if (selectedCategory !== 'All') params.category = selectedCategory;
    if (searchQuery) params.q = searchQuery;
    productsApi.list(params).then((items) => {
      console.log('Loaded products for filtering:', items);
      console.log('Current price range:', priceRange);
      console.log('Selected category:', selectedCategory);
      console.log('Search query:', searchQuery);
      if (items && items.length > 0) {
        console.log('Products before filtering:', items.map(p => ({ name: p.name, price: p.price, category: p.category })));
        let filtered = items.filter(p => p.price >= priceRange[0] && p.price <= priceRange[1]);
        console.log('Products after price filtering:', filtered.map(p => ({ name: p.name, price: p.price })));
        
        // Apply category filter
        if (selectedCategory !== 'All') {
          filtered = filtered.filter(p => p.category === selectedCategory);
          console.log('Products after category filtering:', filtered.map(p => ({ name: p.name, category: p.category })));
        }
        
        // Apply search filter
        if (searchQuery) {
          filtered = filtered.filter(p => 
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.description.toLowerCase().includes(searchQuery.toLowerCase())
          );
          console.log('Products after search filtering:', filtered.map(p => ({ name: p.name })));
        }
        
        filtered.sort((a, b) => {
          let aValue = a[sortBy];
          let bValue = b[sortBy];
          if (sortBy === 'price') { aValue = parseFloat(aValue); bValue = parseFloat(bValue); }
          return sortOrder === 'asc' ? (aValue > bValue ? 1 : -1) : (aValue < bValue ? 1 : -1);
        });
        console.log('Final filtered products:', filtered.length);
        setFilteredProducts(filtered);
      } else {
        console.log('No products from backend for filtering, using static data');
        // Fallback to static data
        let filtered = products;
        if (selectedCategory !== 'All') {
          filtered = products.filter(p => p.category === selectedCategory);
        }
        if (searchQuery) {
          filtered = filtered.filter(p => 
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.description.toLowerCase().includes(searchQuery.toLowerCase())
          );
        }
        filtered = filtered.filter(p => p.price >= priceRange[0] && p.price <= priceRange[1]);
        filtered.sort((a, b) => {
          let aValue = a[sortBy];
          let bValue = b[sortBy];
          if (sortBy === 'price') { aValue = parseFloat(aValue); bValue = parseFloat(bValue); }
          return sortOrder === 'asc' ? (aValue > bValue ? 1 : -1) : (aValue < bValue ? 1 : -1);
        });
        setFilteredProducts(filtered);
      }
    }).catch((error) => {
      console.error('Failed to load products from backend:', error);
      // Fallback to static data
      let filtered = products;
      if (selectedCategory !== 'All') {
        filtered = products.filter(p => p.category === selectedCategory);
      }
      if (searchQuery) {
        filtered = filtered.filter(p => 
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.description.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }
      filtered = filtered.filter(p => p.price >= priceRange[0] && p.price <= priceRange[1]);
      filtered.sort((a, b) => {
        let aValue = a[sortBy];
        let bValue = b[sortBy];
        if (sortBy === 'price') { aValue = parseFloat(aValue); bValue = parseFloat(bValue); }
        return sortOrder === 'asc' ? (aValue > bValue ? 1 : -1) : (aValue < bValue ? 1 : -1);
      });
      setFilteredProducts(filtered);
    });
  }, [selectedCategory, searchQuery, priceRange, sortBy, sortOrder]);

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    setSearchParams({ category });
  };

  const handleAddToCart = (product, event) => {
    const button = event.currentTarget;
    cartAnimations.animateAddToCart(button);
    
    const result = addToCart(product, 1);
    if (result?.needsAuth) {
      navigate('/login');
    }
  };

  const handleProductHover = (card) => {
    productAnimations.animateProductHover(card);
  };

  const handleProductLeave = (card) => {
    productAnimations.animateProductLeave(card);
  };

  const toggleSortOrder = () => {
    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div ref={headerRef} className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">All Products</h1>
          <p className="text-gray-600">Discover our amazing collection of products</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <div ref={filtersRef} className="lg:w-1/4">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Filter className="h-5 w-5 mr-2" />
                Filters
              </h2>

              {/* Search */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Search
                </label>
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Categories */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <div className="space-y-2">
                  {categories.map((category) => (
                    <label key={category} className="flex items-center">
                      <input
                        type="radio"
                        name="category"
                        value={category}
                        checked={selectedCategory === category}
                        onChange={() => handleCategoryChange(category)}
                        className="mr-2"
                      />
                      <span className="text-sm text-gray-700">{category}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Price Range: PKR {priceRange[0]} - PKR {priceRange[1]}
                </label>
                <div className="space-y-2">
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Min Price</label>
                    <input
                      type="range"
                      min="0"
                      max="1000000"
                      value={priceRange[0]}
                      onChange={(e) => {
                        const minPrice = parseInt(e.target.value);
                        const maxPrice = Math.max(minPrice, priceRange[1]);
                        setPriceRange([minPrice, maxPrice]);
                      }}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Max Price</label>
                    <input
                      type="range"
                      min="0"
                      max="1000000"
                      value={priceRange[1]}
                      onChange={(e) => {
                        const maxPrice = parseInt(e.target.value);
                        const minPrice = Math.min(priceRange[0], maxPrice);
                        setPriceRange([minPrice, maxPrice]);
                      }}
                      className="w-full"
                    />
                  </div>
                </div>
              </div>

              {/* Reset Filters */}
              <div className="mb-6">
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                    setPriceRange([0, 1000000]);
                    setSortBy('name');
                    setSortOrder('asc');
                  }}
                  className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg transition-colors"
                >
                  Reset Filters
                </button>
              </div>

              {/* Sort */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sort By
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="name">Name</option>
                  <option value="price">Price</option>
                  <option value="rating">Rating</option>
                </select>
                <button
                  onClick={toggleSortOrder}
                  className="mt-2 flex items-center text-sm text-blue-600 hover:text-blue-800"
                >
                  {sortOrder === 'asc' ? (
                    <>
                      <SortAsc className="h-4 w-4 mr-1" />
                      Ascending
                    </>
                  ) : (
                    <>
                      <SortDesc className="h-4 w-4 mr-1" />
                      Descending
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Products Grid */}
          <div ref={productsGridRef} className="lg:w-3/4">
            <div className="mb-4 flex justify-between items-center">
              <p className="text-gray-600">
                Showing {filteredProducts.length} of {filteredProducts.length} products
              </p>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">No products found matching your criteria.</p>
              </div>
            ) : (
              <div ref={productCardsRef} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {filteredProducts.map((product) => (
                  <Link 
                    key={product.id} 
                    to={`/product/${product.id}`}
                    className="product-card bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-200 cursor-pointer group block"
                    onMouseEnter={(e) => handleProductHover(e.currentTarget)}
                    onMouseLeave={(e) => handleProductLeave(e.currentTarget)}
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
                          handleAddToCart(product, e);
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
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductList;
