import React, { useMemo } from 'react';
import { CartItemType } from '../types';
import { CartItem } from './CartItem';

interface CartListProps {
  items: CartItemType[];
  onRemoveItem: (id: number) => void;
  onUpdateQuantity: (id: number, delta: number) => void;
}

export const CartList: React.FC<CartListProps> = ({ items, onRemoveItem, onUpdateQuantity }) => {
  const subtotal = useMemo(() => {
    return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [items]);

  const tax = subtotal * 0.05; // 5% mock tax
  const total = subtotal + tax;

  if (items.length === 0) {
    return (
      <div className="text-center py-12">
        <svg
          className="mx-auto h-12 w-12 text-gray-300"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
          ></path>
        </svg>
        <p className="mt-2 text-sm text-gray-500">Your cart is empty</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto pr-2 max-h-[60vh] md:max-h-[calc(100vh-250px)]">
        {items.map((item) => (
          <CartItem
            key={item.id}
            item={item}
            onRemove={onRemoveItem}
            onUpdateQuantity={onUpdateQuantity}
          />
        ))}
      </div>

      <div className="border-t border-gray-200 pt-4 mt-4 bg-gray-50 -mx-4 px-4 pb-4 md:rounded-b-lg">
        <div className="flex justify-between text-base font-medium text-gray-900 mb-2">
          <p>Subtotal</p>
          <p>${subtotal.toFixed(2)}</p>
        </div>
        <div className="flex justify-between text-sm text-gray-500 mb-4">
          <p>Tax (5%)</p>
          <p>${tax.toFixed(2)}</p>
        </div>
        <div className="flex justify-between text-lg font-bold text-gray-900 mb-4">
          <p>Total</p>
          <p>${total.toFixed(2)}</p>
        </div>
        <button
          className="w-full bg-blue-600 border border-transparent rounded-md shadow-sm py-3 px-4 text-base font-medium text-white hover:bg-blue-700 active:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
        >
          Checkout
        </button>
      </div>
    </div>
  );
};
