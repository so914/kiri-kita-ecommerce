import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const CartContext = createContext(null);

function readCart() {
  try {
    const items = JSON.parse(localStorage.getItem('shop_cart') || '[]');
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart);

  useEffect(() => {
    localStorage.setItem('shop_cart', JSON.stringify(items));
  }, [items]);

  const addItem = (product, quantity) => {
    const promotionalPrice = Number.isSafeInteger(product.promotionalPrice)
      && product.promotionalPrice < product.price
      ? product.promotionalPrice
      : null;
    setItems((current) => {
      const existing = current.find((item) => item._id === product._id);
      if (existing) {
        return current.map((item) =>
          item._id === product._id
            ? {
              ...item,
              price: promotionalPrice ?? product.price,
              basePrice: product.price,
              promotionalPrice,
              discountPercent: promotionalPrice !== null ? product.promotion?.discountPercent : null,
              stock: product.stock,
              quantity: Math.min(item.quantity + quantity, product.stock),
            }
            : item
        );
      }
      return [
        ...current,
        {
          _id: product._id,
          name: product.name,
          price: promotionalPrice ?? product.price,
          basePrice: product.price,
          promotionalPrice,
          discountPercent: promotionalPrice !== null ? product.promotion?.discountPercent : null,
          image: product.images?.[0] || '',
          stock: product.stock,
          quantity: Math.min(quantity, product.stock),
        },
      ];
    });
  };

  const setQuantity = (id, quantity) => {
    setItems((current) =>
      current.map((item) =>
        item._id === id ? { ...item, quantity: Math.max(1, Math.min(quantity, item.stock)) } : item
      )
    );
  };

  const removeItem = (id) => setItems((current) => current.filter((item) => item._id !== id));

  const clear = () => setItems([]);

  const syncProducts = useCallback((products) => {
    const productsById = new Map(products.map((product) => [product._id, product]));
    setItems((current) => current.map((item) => {
      const product = productsById.get(item._id);
      if (!product) return item;
      const promotionalPrice = Number.isSafeInteger(product.promotionalPrice)
        && product.promotionalPrice < product.price
        ? product.promotionalPrice
        : null;
      return {
        ...item,
        price: promotionalPrice ?? product.price,
        basePrice: product.price,
        promotionalPrice,
        discountPercent: promotionalPrice !== null ? product.promotion?.discountPercent : null,
        stock: product.stock,
        quantity: Math.max(1, Math.min(item.quantity, product.stock)),
      };
    }));
  }, []);

  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider value={{ items, count, total, addItem, setQuantity, removeItem, clear, syncProducts }}>
      {children}
    </CartContext.Provider>
  );
}

// eslint-disable-next-line react/only-export-components
export function useCart() {
  return useContext(CartContext);
}
