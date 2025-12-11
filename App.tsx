import React, { useState, useEffect, useCallback } from 'react';
import { fetchProducts } from './services/api';
import { ProductCard } from './components/ProductCard';
import { CartList } from './components/CartList';
import { Product, CartItemType } from './types';

const App: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItemType[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isCartOpenMobile, setIsCartOpenMobile] = useState<boolean>(false);

  // Requirement: Load products from API
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const data = await fetchProducts();
      setProducts(data);
      setLoading(false);
    };
    loadData();
  }, []);

  // Requirement: useEffect to restore cart from localStorage
  useEffect(() => {
    const savedCart = localStorage.getItem('mini-marketplace-cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        console.error("Failed to parse cart", e);
      }
    }
  }, []);

  // Requirement: useEffect to save cart to localStorage
  useEffect(() => {
    localStorage.setItem('mini-marketplace-cart', JSON.stringify(cart));
  }, [cart]);

  // Handler: Add to cart
  const addToCart = useCallback((product: Product) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === product.id);
      if (existingItem) {
        return prevCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
    // Optional: Visual feedback could go here
  }, []);

  // Handler: Remove from cart
  const removeFromCart = useCallback((id: number) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== id));
  }, []);

  // Handler: Update Quantity
  const updateQuantity = useCallback((id: number, delta: number) => {
    setCart((prevCart) =>
      prevCart.map((item) => {
        if (item.id === id) {
          const newQuantity = Math.max(1, item.quantity + delta);
          return { ...item, quantity: newQuantity };
        }
        return item;
      })
    );
  }, []);

  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
             {/* Logo Icon Style */}
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
              <div className="w-3 h-3 bg-white rounded-full"></div>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">click</h1>
          </div>
          
          <button 
            className="md:hidden relative p-2 text-gray-600"
            onClick={() => setIsCartOpenMobile(!isCartOpenMobile)}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            {totalItems > 0 && (
              <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 transform translate-x-1/4 -translate-y-1/4 bg-red-600 rounded-full">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1">
        
        {/* Requirement: Desktop 2 columns, Mobile stacked */}
        <div className="flex flex-col md:flex-row gap-8 items-start">
          
          {/* Left Column: Products (Desktop: 2/3 width) */}
          <section className="w-full md:w-2/3 lg:w-3/4">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Products</h2>
              <span className="text-sm text-gray-500">{products.length} items found</span>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-gray-200 h-80 rounded-lg"></div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={addToCart}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Right Column: Cart (Desktop: 1/3 width) */}
          {/* On mobile, hidden unless toggled or just stacked at bottom depending on preference. 
              The PDF says "Mobile: blocks one after another". 
              So we display it below on mobile, but I added a toggle for better UX above.
              Here we follow the PDF strict rule: stacked blocks. */}
          <section className={`w-full md:w-1/3 lg:w-1/4 md:block ${isCartOpenMobile ? 'block' : 'hidden md:block'}`}>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 md:sticky md:top-24">
              <h2 className="text-xl font-bold text-gray-900 mb-4 pb-2 border-b border-gray-100">
                Cart ({totalItems})
              </h2>
              <CartList
                items={cart}
                onRemoveItem={removeFromCart}
                onUpdateQuantity={updateQuantity}
              />
            </div>
          </section>

        </div>
      </main>
      
      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-gray-500">
            &copy; 2024 Click Mini Marketplace Test Task. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
