import { create } from 'zustand';
import type { Product } from '../types/product';
import { getProducts } from '../api/productsApi';

type ProductsState = {
  products: Product[];
  status: 'idle' | 'loading' | 'success' | 'error';
  error: string | null;
  saveProducts: (products: Product[]) => void;
  loadProducts: (signal?: AbortSignal) => Promise<void>;
};

export const useProductsStore = create<ProductsState>((set, get) => ({
  products: [],
  status: 'idle',
  error: null,

  saveProducts: (products) =>
    set({
      products,
      status: 'success',
      error: null,
    }),

  loadProducts: async (signal) => {
    const { status } = get();

    if (status === 'loading') {
      return;
    }

    set({
      status: 'loading',
      error: null,
    });

    try {
      const products = await getProducts(signal);

      set({
        products,
        status: 'success',
        error: null,
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        set({
          status: 'idle',
          error: null,
        });

        return;
      }

      set({
        status: 'error',
        error: error instanceof Error ? error.message : 'Failed to load products',
      });
    }
  },
}));
