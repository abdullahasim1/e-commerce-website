import React, { useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Settings, LogOut, Shield } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { navAnimations } from '../utils/animations';

const AdminNavbar = () => {
  const { user, logout } = useAuth();
  const navbarRef = useRef(null);

  const handleLogout = () => {
    logout();
  };

  useEffect(() => {
    // Animate navbar on mount
    if (navbarRef.current) {
      navAnimations.animateNavbar(navbarRef.current);
    }
  }, []);

  return (
    <nav ref={navbarRef} className="bg-gray-900 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/admin" className="flex items-center space-x-2">
            <Shield className="h-8 w-8 text-blue-400" />
            <span className="text-xl font-bold text-white">Admin Dashboard</span>
          </Link>

          {/* Admin Info & Actions */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-gray-300">
              <span className="text-sm">Welcome,</span>
              <span className="font-medium text-white">{user?.name || 'Admin'}</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <Link
                to="/admin"
                className="p-2 text-gray-400 hover:text-white transition-colors"
                title="Dashboard"
              >
                <Settings className="h-5 w-5" />
              </Link>
              
              <button
                onClick={handleLogout}
                className="p-2 text-gray-400 hover:text-white transition-colors"
                title="Sign Out"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default AdminNavbar;
