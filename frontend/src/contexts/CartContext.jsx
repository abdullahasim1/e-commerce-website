/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useReducer, useEffect } from 'react';

const CartContext = createContext();

const cartReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_ITEM': {
      const existingItem = state.items.find(item => item.id === action.payload.id);
      if (existingItem) {
        return {
          ...state,
          items: state.items.map(item =>
            item.id === action.payload.id
              ? { ...item, quantity: item.quantity + action.payload.quantity }
              : item
          ),
        };
      }
      return {
        ...state,
        items: [...state.items, action.payload],
      };
    }

    case 'REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter(item => item.id !== action.payload),
      };

    case 'UPDATE_QUANTITY':
      return {
        ...state,
        items: state.items.map(item =>
          item.id === action.payload.id
            ? { ...item, quantity: action.payload.quantity }
            : item
        ),
      };

    case 'CLEAR_CART':
      return {
        ...state,
        items: [],
      };

    case 'SET_PENDING_ITEM':
      return {
        ...state,
        pendingItem: action.payload,
      };

    case 'CLEAR_PENDING_ITEM':
      return {
        ...state,
        pendingItem: null,
      };

    default:
      return state;
  }
};

export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, {
    items: [],
    pendingItem: null, // Store item to add after login
  });

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      const parsedCart = JSON.parse(savedCart);
      dispatch({ type: 'LOAD_CART', payload: parsedCart });
    }
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(state.items));
  }, [state.items]);

  const addToCart = (product, quantity = 1, requireAuth = true) => {
    // Check if user is authenticated
    const isAuthenticated = localStorage.getItem('auth');
    
    if (requireAuth && !isAuthenticated) {
      // Store the item to add after login
      dispatch({
        type: 'SET_PENDING_ITEM',
        payload: { ...product, quantity },
      });
      
      // Return a special flag to indicate redirect is needed
      return { needsAuth: true };
    }
    
    dispatch({
      type: 'ADD_ITEM',
      payload: { ...product, quantity },
    });
    
    return { success: true };
  };

  const removeFromCart = (productId) => {
    dispatch({
      type: 'REMOVE_ITEM',
      payload: productId,
    });
  };

  const updateQuantity = (productId, quantity) => {
    dispatch({
      type: 'UPDATE_QUANTITY',
      payload: { id: productId, quantity },
    });
  };

  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' });
  };

  const addPendingItemToCart = () => {
    if (state.pendingItem) {
      dispatch({
        type: 'ADD_ITEM',
        payload: state.pendingItem,
      });
      dispatch({ type: 'CLEAR_PENDING_ITEM' });
      
      // Show a brief success message (you could enhance this with a toast notification)
      console.log(`Added ${state.pendingItem.name} to cart successfully!`);
    }
  };

  const clearPendingItem = () => {
    dispatch({ type: 'CLEAR_PENDING_ITEM' });
  };

  const getCartTotal = () => {
    return state.items.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const getCartCount = () => {
    return state.items.reduce((count, item) => count + item.quantity, 0);
  };

  const value = {
    items: state.items,
    pendingItem: state.pendingItem,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    addPendingItemToCart,
    clearPendingItem,
    getCartTotal,
    getCartCount,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
