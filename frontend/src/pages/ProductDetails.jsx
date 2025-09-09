import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Star, ShoppingCart, Heart, Share2, ArrowLeft } from 'lucide-react';
import { productsApi } from '../api/products';
import { useCart } from '../contexts/CartContext';
import { getProductById } from '../data/products';
import { cartAnimations, scrollAnimations } from '../utils/animations';
import { gsap } from 'gsap';

const ProductDetails = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);


  // Refs for animations
  const breadcrumbRef = useRef(null);
  const productImageRef = useRef(null);
  const productInfoRef = useRef(null);
  const actionButtonsRef = useRef(null);
  const relatedProductsRef = useRef(null);

  // Fetch product
  useEffect(() => {
    if (!id) return;
    productsApi.get(id).then(setProduct).catch((error) => {
      console.error('Failed to load product from backend:', error);
      // Fallback to static data
      const staticProduct = getProductById(id);
      setProduct(staticProduct);
    });
  }, [id]);

  // Initialize animations
  useEffect(() => {
    if (product) {
      // Animate breadcrumb
      if (breadcrumbRef.current) {
        gsap.fromTo(breadcrumbRef.current, 
          { opacity: 0, x: -30 },
          { opacity: 1, x: 0, duration: 0.6, ease: "power2.out" }
        );
      }

      // Animate product image
      if (productImageRef.current) {
        gsap.fromTo(productImageRef.current, 
          { opacity: 0, scale: 0.9 },
          { opacity: 1, scale: 1, duration: 0.8, ease: "back.out(1.7)" }
        );
      }

      // Animate product info
      if (productInfoRef.current) {
        gsap.fromTo(productInfoRef.current, 
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.8, ease: "power2.out", delay: 0.2 }
        );
      }

      // Animate action buttons
      if (actionButtonsRef.current) {
        gsap.fromTo(actionButtonsRef.current, 
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.6, ease: "power2.out", delay: 0.4 }
        );
      }

      // Animate related products section
      if (relatedProductsRef.current) {
        scrollAnimations.fadeInOnScroll([relatedProductsRef.current]);
      }
    }
  }, [product]);

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Product Not Found</h1>
          <p className="text-gray-600 mb-6">The product you're looking for doesn't exist.</p>
          <Link
            to="/products"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  const handleAddToCart = (event) => {
    const button = event.currentTarget;
    cartAnimations.animateAddToCart(button);
    
    const result = addToCart(product, quantity);
    if (result?.needsAuth) {
      navigate('/login');
    }
  };

  const handleQuantityChange = (newQuantity) => {
    if (newQuantity >= 1 && newQuantity <= 10) {
      setQuantity(newQuantity);
    }
  };

  const handleQuantityButtonClick = (event, newQuantity) => {
    // Animate the button
    gsap.to(event.currentTarget, {
      scale: 0.9,
      duration: 0.1,
      ease: "power2.out",
      yoyo: true,
      repeat: 1
    });
    handleQuantityChange(newQuantity);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-4">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div ref={breadcrumbRef} className="mb-4">
          <Link
            to="/products"
            className="flex items-center text-blue-600 hover:text-blue-800 transition-colors text-sm"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Products
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6">
            {/* Product Images */}
            <div ref={productImageRef} className="space-y-3">
              {/* Main Image */}
              <div className="aspect-square bg-gray-50 rounded-lg overflow-hidden">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-contain p-4"
                  onError={(e) => {
                    e.target.src = '/placeholder-product.jpg';
                  }}
                />
              </div>
              
              {/* Thumbnail Images */}
              <div className="flex space-x-2">
                <div className="w-16 h-16 bg-gray-50 rounded border-2 border-blue-500 overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-contain p-1"
                    onError={(e) => {
                      e.target.src = '/placeholder-product.jpg';
                    }}
                  />
                </div>
                {/* Additional thumbnails would go here */}
              </div>
            </div>

            {/* Product Info */}
            <div ref={productInfoRef} className="space-y-4">
              {/* Product Title and Rating */}
              <div>
                <h1 className="text-xl font-semibold text-gray-900 mb-2 leading-tight">{product.name}</h1>
                <div className="flex items-center mb-3">
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < Math.floor(product.rating)
                            ? 'text-yellow-400 fill-current'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="ml-2 text-sm text-gray-600">({product.reviews} reviews)</span>
                </div>
                <p className="text-2xl font-bold text-blue-600">PKR {product.price}</p>
              </div>

              {/* Key Details */}
              <div className="space-y-3">
                <div className="flex items-center justify-between py-2 border-b border-gray-100">
                  <span className="text-sm font-medium text-gray-600">Category</span>
                  <span className="text-sm bg-gray-100 text-gray-800 px-2 py-1 rounded">
                    {product.category}
                  </span>
                </div>
                
                <div className="flex items-center justify-between py-2 border-b border-gray-100">
                  <span className="text-sm font-medium text-gray-600">Availability</span>
                  <span className={`text-sm px-2 py-1 rounded ${
                    product.inStock
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {product.inStock ? 'In Stock' : 'Out of Stock'}
                  </span>
                </div>
              </div>

              {/* Description */}
              {product.description && product.description !== 'NA' && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-2">Description</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{product.description}</p>
                </div>
              )}

              {/* Quantity Selector */}
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-2">Quantity</h3>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={(e) => handleQuantityButtonClick(e, quantity - 1)}
                    className="w-8 h-8 border border-gray-300 rounded flex items-center justify-center hover:bg-gray-50 text-sm"
                  >
                    -
                  </button>
                  <span className="text-sm font-semibold w-12 text-center">{quantity}</span>
                  <button
                    onClick={(e) => handleQuantityButtonClick(e, quantity + 1)}
                    className="w-8 h-8 border border-gray-300 rounded flex items-center justify-center hover:bg-gray-50 text-sm"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div ref={actionButtonsRef} className="space-y-3">
                <button
                  onClick={handleAddToCart}
                  disabled={!product.inStock}
                  className="w-full bg-orange-500 text-white py-2.5 px-4 rounded text-sm font-medium hover:bg-orange-600 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Add to Cart
                </button>
                
                <div className="flex space-x-2">
                  <button className="flex-1 bg-gray-100 text-gray-800 py-2 px-4 rounded text-sm font-medium hover:bg-gray-200 transition-colors flex items-center justify-center">
                    <Heart className="h-4 w-4 mr-1" />
                    Wishlist
                  </button>
                  <button className="flex-1 bg-gray-100 text-gray-800 py-2 px-4 rounded text-sm font-medium hover:bg-gray-200 transition-colors flex items-center justify-center">
                    <Share2 className="h-4 w-4 mr-1" />
                    Share
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products Section */}
        <div ref={relatedProductsRef} className="mt-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">You might also like</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {/* Related products would be rendered here */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
