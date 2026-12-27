import { create, type StoreApi } from 'zustand';
import type { Product } from '../types/product';
import { getProducts } from '../api/productsApi';

type ProductsState = {
  products: Product[];
  status: 'idle' | 'loading' | 'success' | 'error';
  error: string | null;
  requestId: number;
  activeSignal: AbortSignal | undefined;
  saveProducts: (products: Product[]) => void;
  loadProducts: (signal?: AbortSignal) => Promise<void>;
};

type ProductsStoreApi = StoreApi<ProductsState>;

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Failed to load products';
}

function isCurrentRequest(get: ProductsStoreApi['getState'], requestId: number): boolean {
  return get().requestId === requestId;
}

function setIdle(set: ProductsStoreApi['setState']): void {
  set({ status: 'idle', error: null });
}

function createLoadProducts(
  set: ProductsStoreApi['setState'],
  get: ProductsStoreApi['getState'],
): ProductsState['loadProducts'] {
  return async (signal) => {
    const state = get();

    if (state.status === 'loading' && !state.activeSignal?.aborted) {
      return;
    }

    const requestId = state.requestId + 1;

    set({
      status: 'loading',
      error: null,
      requestId,
      activeSignal: signal,
    });

    try {
      const products = await getProducts(signal);

      if (!isCurrentRequest(get, requestId)) return;

      if (signal?.aborted) {
        setIdle(set);
        return;
      }

      set({ products, status: 'success', error: null });
    } catch (error) {
      if (!isCurrentRequest(get, requestId)) return;

      if (isAbortError(error)) {
        setIdle(set);
        return;
      }

      set({
        status: 'error',
        error: getErrorMessage(error),
      });
    } finally {
      if (isCurrentRequest(get, requestId)) {
        set({ activeSignal: undefined });
      }
    }
  };
}

export const useProductsStore = create<ProductsState>((set, get) => ({
  products: [],
  status: 'idle',
  error: null,
  requestId: 0,
  activeSignal: undefined,

  saveProducts: (products) =>
    set((state) => ({
      products,
      status: 'success',
      error: null,
      requestId: state.requestId + 1,
      activeSignal: undefined,
    })),

  loadProducts: createLoadProducts(set, get),
}));
