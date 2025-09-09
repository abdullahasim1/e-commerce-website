/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../api/auth';
import { googleAuth, facebookAuth, loadSocialSDKs, initializeSocialAuth } from '../services/socialAuth';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load social authentication SDKs
    loadSocialSDKs();
    initializeSocialAuth();
    
    const saved = localStorage.getItem('auth');
    if (!saved) { setLoading(false); return; }
    const { token, user: savedUser } = JSON.parse(saved);
    if (token) {
      authApi.me(token).then((u) => {
        setUser(u);
      }).catch(() => {
        localStorage.removeItem('auth');
      }).finally(() => setLoading(false));
    } else {
      setUser(savedUser || null);
      setLoading(false);
    }
  }, []);

  const login = async (credentials) => {
    const { user: u, token } = await authApi.login(credentials);
    setUser(u);
    localStorage.setItem('auth', JSON.stringify({ token, user: u }));
    return { user: u, token };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('auth');
  };

  // Allow setting auth directly from a server-issued token and user payload
  const setAuthFromServer = (serverUser, token) => {
    setUser(serverUser);
    localStorage.setItem('auth', JSON.stringify({ token, user: serverUser }));
  };

  const register = async (payload) => {
    const { user: u, token, message } = await authApi.register(payload);
    setUser(u);
    localStorage.setItem('auth', JSON.stringify({ token, user: u }));
    return { user: u, token, message };
  };

  const updateProfile = async (patch) => {
    const saved = JSON.parse(localStorage.getItem('auth') || '{}');
    const token = saved.token;
    if (!token) throw new Error('Not authenticated');
    const u = await authApi.updateMe(patch, token);
    setUser(u);
    localStorage.setItem('auth', JSON.stringify({ ...saved, user: u }));
    return u;
  };

  const verifyEmail = async (code) => {
    await authApi.verifyEmail(code);
    // Refresh user data to get updated emailVerified status
    const saved = JSON.parse(localStorage.getItem('auth') || '{}');
    const token = saved.token;
    if (token) {
      const u = await authApi.me(token);
      setUser(u);
      localStorage.setItem('auth', JSON.stringify({ ...saved, user: u }));
    }
  };

  // Social authentication methods
  const loginWithGoogle = async () => {
    try {
      const userData = await googleAuth.handleCredentialResponse();
      // For now, we'll create a user object and store it locally
      // In a real app, you'd send this to your backend to create/authenticate the user
      const socialUser = {
        id: `google_${userData.providerId}`,
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        role: 'user',
        emailVerified: userData.emailVerified,
        picture: userData.picture,
        provider: userData.provider
      };
      
      setUser(socialUser);
      localStorage.setItem('auth', JSON.stringify({ user: socialUser, token: null }));
      return socialUser;
    } catch (error) {
      console.error('Google login failed:', error);
      throw error;
    }
  };

  const loginWithFacebook = async () => {
    try {
      const userData = await facebookAuth.login();
      // For now, we'll create a user object and store it locally
      // In a real app, you'd send this to your backend to create/authenticate the user
      const socialUser = {
        id: `facebook_${userData.providerId}`,
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        role: 'user',
        emailVerified: userData.emailVerified,
        picture: userData.picture,
        provider: userData.provider
      };
      
      setUser(socialUser);
      localStorage.setItem('auth', JSON.stringify({ user: socialUser, token: null }));
      return socialUser;
    } catch (error) {
      console.error('Facebook login failed:', error);
      throw error;
    }
  };

  const value = {
    user,
    login,
    logout,
    register,
    updateProfile,
    verifyEmail,
    loginWithGoogle,
    loginWithFacebook,
    setAuthFromServer,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
