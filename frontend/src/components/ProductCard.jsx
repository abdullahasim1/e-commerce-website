import React, { useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Star, ShoppingCart, Heart, Share2 } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { productAnimations, cartAnimations } from '../utils/animations';
import { gsap } from 'gsap';

const ProductCard = ({ product, showActions = true }) => {
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const cardRef = useRef(null);

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const button = e.currentTarget;
    cartAnimations.animateAddToCart(button);
    
    const result = addToCart(product, 1);
    if (result?.needsAuth) {
      navigate('/login');
    }
  };

  const handleMouseEnter = () => {
    if (cardRef.current) {
      productAnimations.animateProductHover(cardRef.current);
    }
  };

  const handleMouseLeave = () => {
    if (cardRef.current) {
      productAnimations.animateProductLeave(cardRef.current);
    }
  };

  useEffect(() => {
    if (cardRef.current) {
      // Add initial animation
      gsap.fromTo(cardRef.current, 
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }
      );
    }
  }, []);

  return (
    <Link 
      to={`/product/${product.id}`}
      ref={cardRef}
      className="product-card bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-200 cursor-pointer group block"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Product Image */}
      <div className="relative overflow-hidden aspect-square bg-gray-50">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-200"
          onError={(e) => {
            e.target.src = '/placeholder-product.jpg';
          }}
          loading="lazy"
        />
        
        {/* Quick Actions Overlay */}
        {showActions && (
          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-200 flex items-center justify-center">
            <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex space-x-1">
              <button
                onClick={handleAddToCart}
                className="bg-white text-gray-800 p-1.5 rounded-full hover:bg-blue-600 hover:text-white transition-colors duration-200 shadow-sm"
                title="Add to Cart"
              >
                <ShoppingCart className="h-4 w-4" />
              </button>
              <button className="bg-white text-gray-800 p-1.5 rounded-full hover:bg-red-600 hover:text-white transition-colors duration-200 shadow-sm" title="Add to Wishlist">
                <Heart className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="p-3">
        <h3 className="text-sm font-medium text-gray-900 mb-1 group-hover:text-blue-600 transition-colors line-clamp-2 leading-tight">
          {product.name}
        </h3>
        
        {/* Rating */}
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
        
        {/* Price */}
        <div className="mb-2">
          <span className="text-lg font-bold text-gray-900">PKR {product.price}</span>
          {product.originalPrice && (
            <span className="ml-1 text-xs text-gray-500 line-through">
              PKR {product.originalPrice}
            </span>
          )}
        </div>
        
        {/* Actions */}
        {showActions && (
          <div className="flex space-x-1">
            <button
              onClick={handleAddToCart}
              className="add-to-cart-btn bg-orange-500 text-white px-3 py-1.5 rounded text-xs font-medium hover:bg-orange-600 transition-colors flex items-center justify-center flex-1"
            >
              <ShoppingCart className="h-3 w-3 mr-1" />
              Add to Cart
            </button>
          </div>
        )}

        {/* Stock Status */}
        {!product.inStock && (
          <div className="mt-2">
            <span className="text-red-600 text-xs font-medium">Out of Stock</span>
          </div>
        )}
      </div>
    </Link>
  );
};

export default ProductCard;
