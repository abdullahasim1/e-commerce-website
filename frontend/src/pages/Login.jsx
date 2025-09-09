import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { textAnimations } from '../utils/animations';
import { gsap } from 'gsap';
import SocialLoginButtons from '../components/SocialLoginButtons';
import { authApi } from '../api/auth';


const Login = () => {
  const navigate = useNavigate();
  const { login, setAuthFromServer } = useAuth();
  const { addPendingItemToCart, pendingItem } = useCart();
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isAdminLoading, setIsAdminLoading] = useState(false);
  const [error, setError] = useState('');
  const [isAdminMode, setIsAdminMode] = useState(false);


  // Refs for animations
  const headerRef = useRef(null);
  const formRef = useRef(null);
  const errorRef = useRef(null);

  // Initialize animations
  useEffect(() => {
    // Animate header
    if (headerRef.current) {
      textAnimations.animateText(headerRef.current);
    }

    // Animate form
    if (formRef.current) {
      gsap.fromTo(formRef.current, 
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" }
      );
    }
  }, []);

  // Animate error message
  useEffect(() => {
    if (error && errorRef.current) {
      gsap.fromTo(errorRef.current, 
        { opacity: 0, scale: 0.95 },
        { opacity: 1, scale: 1, duration: 0.6, ease: "back.out(1.7)" }
      );
    }
  }, [error]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const { user: loggedInUser } = await login({ email: formData.email, password: formData.password });
      console.log('Login successful, user:', loggedInUser);
      
      // Add pending item to cart if there is one
      if (pendingItem) {
        addPendingItemToCart();
      }
      
      // Navigate based on user role
      if (loggedInUser?.role === 'admin') {
        console.log('Admin user detected, navigating to /admin');
        navigate('/admin');
      } else {
        console.log('Regular user, navigating to /');
        navigate('/');
      }
    } catch (error) {
      console.error('Login error:', error);
      setError('Invalid email or password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setIsAdminLoading(true);
    setError('');

    // Validate admin credentials
    if (!formData.email || !formData.password) {
      setError('Please enter both email and password for admin login.');
      setIsAdminLoading(false);
      return;
    }

    try {
      const email = (formData.email || '').trim().toLowerCase();
      const password = (formData.password || '').trim();
      console.log('Attempting admin login with:', { email, password });
      const { user: adminUser, token } = await authApi.adminLogin({ email, password });
      console.log('Admin login successful, user:', adminUser);
      
      // Set auth context with admin user
      setAuthFromServer(adminUser, token);
      
      // Add pending item to cart if there is one
      if (pendingItem) {
        addPendingItemToCart();
      }
      
      // Navigate to admin dashboard
      navigate('/admin');
    } catch (error) {
      console.error('Admin login error:', error);
      setError(error.message || 'Admin login failed. Please check your credentials or contact support.');
    } finally {
      setIsAdminLoading(false);
    }
  };



  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div ref={headerRef}>
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900">
              {isAdminMode ? 'Administrator Login' : 'Sign in to your account'}
            </h2>
            
            {/* Show pending cart item message */}
            {pendingItem && !isAdminMode && (
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-800">
                  <span className="font-medium">Item waiting to be added to cart:</span>
                  <br />
                  {pendingItem.name} - PKR {pendingItem.price}
                </p>
                <p className="text-xs text-blue-600 mt-1">
                  Sign in to add this item to your cart
                </p>
              </div>
            )}
            
            <p className="mt-2 text-sm text-gray-600">
              {isAdminMode ? (
                <>
                  Access the admin dashboard
                  <br />
                  <span className="text-xs text-gray-500 mt-1 block">
                    Default: admin@example.com / admin123
                  </span>
                </>
              ) : (
                <>
                  Or{' '}
                  <Link to="/register" className="font-medium text-blue-600 hover:text-blue-500">
                    create a new account
                  </Link>
                </>
              )}
            </p>
            <div className="mt-4">
              <button
                type="button"
                onClick={() => {
                  setIsAdminMode(!isAdminMode);
                  setError('');
                  setFormData({ email: '', password: '' });
                }}
                className="text-sm text-blue-600 hover:text-blue-500 font-medium"
              >
                {isAdminMode ? '← Back to regular login' : 'Administrator login'}
              </button>
            </div>
          </div>
        </div>

        <div ref={formRef} className="bg-white rounded-lg shadow-md p-8">
          {error && (
            <div ref={errorRef} className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <form className="space-y-6" onSubmit={isAdminMode ? handleAdminLogin : handleSubmit}>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your email"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={formData.password}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900">
                  Remember me
                </label>
              </div>

              <div className="text-sm">
                <a href="#" className="font-medium text-blue-600 hover:text-blue-500">
                  Forgot your password?
                </a>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isLoading || isAdminLoading}
                className={`w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed ${
                  isAdminMode 
                    ? 'bg-red-600 hover:bg-red-700 focus:ring-red-500' 
                    : 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500'
                }`}
              >
                {(isLoading || isAdminLoading) ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    {isAdminMode ? 'Signing in as Admin...' : 'Signing in...'}
                  </>
                ) : (
                  isAdminMode ? 'Sign in as Administrator' : 'Sign in'
                )}
              </button>
            </div>
          </form>

          {!isAdminMode && (
            <div className="mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">Or continue with</span>
                </div>
              </div>

              <SocialLoginButtons
                onSuccess={() => navigate('/')}
                onError={(error) => setError(error.message || 'Social login failed')}
                isLoading={isLoading}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
