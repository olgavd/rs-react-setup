import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getProducts } from '../api/productsApi';
import type { Product } from '../types/product';
import { useProductsStore } from './productsStore';

vi.mock('../api/productsApi', () => ({
  getProducts: vi.fn(),
}));

const mockProduct: Product = {
  id: 1,
  title: 'Backpack',
  price: 109.95,
  description: 'A backpack',
  category: "men's clothing",
  image: 'https://example.com/backpack.jpg',
  rating: {
    rate: 3.9,
    count: 120,
  },
};

const mockProducts = [mockProduct];

beforeEach(() => {
  useProductsStore.setState({
    products: [],
    status: 'idle',
    error: null,
    requestId: 0,
    activeSignal: undefined,
  });

  vi.mocked(getProducts).mockReset();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('initial state', () => {
  it('has an empty products array', () => {
    expect(useProductsStore.getState().products).toEqual([]);
  });

  it('has idle status', () => {
    expect(useProductsStore.getState().status).toBe('idle');
  });

  it('has no error', () => {
    expect(useProductsStore.getState().error).toBeNull();
  });
});

describe('saveProducts', () => {
  it('saves products and sets success status', () => {
    useProductsStore.getState().saveProducts(mockProducts);

    const state = useProductsStore.getState();

    expect(state.products).toEqual(mockProducts);
    expect(state.status).toBe('success');
    expect(state.error).toBeNull();
  });

  it('replaces previously saved products', () => {
    const previousProduct = { ...mockProduct, id: 2, title: 'Shoes' };

    useProductsStore.getState().saveProducts([previousProduct]);
    useProductsStore.getState().saveProducts(mockProducts);

    expect(useProductsStore.getState().products).toEqual(mockProducts);
  });

  it('prevents an outdated request from overwriting saved products', async () => {
    let resolveRequest!: (products: Product[]) => void;

    const pendingRequest = new Promise<Product[]>((resolve) => {
      resolveRequest = resolve;
    });

    vi.mocked(getProducts).mockReturnValueOnce(pendingRequest);

    const loadPromise = useProductsStore.getState().loadProducts();

    useProductsStore.getState().saveProducts(mockProducts);

    resolveRequest([]);

    await loadPromise;

    expect(useProductsStore.getState().products).toEqual(mockProducts);
    expect(useProductsStore.getState().status).toBe('success');
  });
});

describe('loadProducts: loading state', () => {
  it('sets loading status and clears previous error', () => {
    useProductsStore.setState({
      status: 'error',
      error: 'Previous error',
    });

    vi.mocked(getProducts).mockReturnValue(new Promise(() => {}));

    void useProductsStore.getState().loadProducts();

    const state = useProductsStore.getState();

    expect(state.status).toBe('loading');
    expect(state.error).toBeNull();
  });

  it('does not start another request while loading', () => {
    vi.mocked(getProducts).mockReturnValue(new Promise(() => {}));

    void useProductsStore.getState().loadProducts();
    void useProductsStore.getState().loadProducts();

    expect(getProducts).toHaveBeenCalledTimes(1);
  });
});

describe('loadProducts: successful loading', () => {
  it('loads products and sets success status', async () => {
    vi.mocked(getProducts).mockResolvedValue(mockProducts);

    await useProductsStore.getState().loadProducts();

    const state = useProductsStore.getState();

    expect(state.products).toEqual(mockProducts);
    expect(state.status).toBe('success');
    expect(state.error).toBeNull();
  });
});

describe('loadProducts: error handling', () => {
  it('sets error status when loading fails', async () => {
    vi.mocked(getProducts).mockRejectedValue(new Error('Network error'));

    await useProductsStore.getState().loadProducts();

    const state = useProductsStore.getState();

    expect(state.status).toBe('error');
    expect(state.error).toBe('Network error');
  });

  it('uses fallback message for an unknown error', async () => {
    vi.mocked(getProducts).mockRejectedValue('Unknown error');

    await useProductsStore.getState().loadProducts();

    expect(useProductsStore.getState().error).toBe('Failed to load products');
  });

  it('preserves previously loaded products when loading fails', async () => {
    useProductsStore.setState({
      products: mockProducts,
    });

    vi.mocked(getProducts).mockRejectedValue(new Error('Network error'));

    await useProductsStore.getState().loadProducts();

    expect(useProductsStore.getState().products).toEqual(mockProducts);
    expect(useProductsStore.getState().status).toBe('error');
  });
});

describe('loadProducts: request cancellation', () => {
  it('does not set error status when request is aborted', async () => {
    vi.mocked(getProducts).mockRejectedValue(new DOMException('Aborted', 'AbortError'));

    await useProductsStore.getState().loadProducts();

    const state = useProductsStore.getState();

    expect(state.status).toBe('idle');
    expect(state.error).toBeNull();
  });

  it('starts a new request after the previous request is aborted', async () => {
    let rejectFirstRequest!: (error: DOMException) => void;

    const firstRequest = new Promise<Product[]>((_, reject) => {
      rejectFirstRequest = reject;
    });

    vi.mocked(getProducts).mockReturnValueOnce(firstRequest).mockResolvedValueOnce(mockProducts);

    const firstController = new AbortController();

    const firstLoad = useProductsStore.getState().loadProducts(firstController.signal);

    firstController.abort();
    rejectFirstRequest(new DOMException('Aborted', 'AbortError'));

    const secondController = new AbortController();

    const secondLoad = useProductsStore.getState().loadProducts(secondController.signal);

    await Promise.all([firstLoad, secondLoad]);

    expect(getProducts).toHaveBeenCalledTimes(2);
    expect(useProductsStore.getState().products).toEqual(mockProducts);
    expect(useProductsStore.getState().status).toBe('success');
  });

  it('passes AbortSignal to getProducts', async () => {
    const controller = new AbortController();

    vi.mocked(getProducts).mockResolvedValue(mockProducts);

    await useProductsStore.getState().loadProducts(controller.signal);

    expect(getProducts).toHaveBeenCalledWith(controller.signal);
  });
});
