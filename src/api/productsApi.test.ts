import { afterEach, describe, expect, it, vi } from 'vitest';
import { getProducts } from './productsApi';

const validProducts = [
  {
    id: 1,
    title: 'Fjallraven Backpack',
    price: 109.95,
    description: 'A backpack',
    category: "men's clothing",
    image: 'https://example.com/backpack.jpg',
    rating: {
      rate: 3.9,
      count: 120,
    },
  },
];

function mockFetchResponse(data: unknown, ok = true, status = 200) {
  const fetchMock = vi.fn().mockResolvedValue({
    ok,
    status,
    json: vi.fn().mockResolvedValue(data),
  });

  vi.stubGlobal('fetch', fetchMock);

  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('successful requests', () => {
  it('returns products when the request succeeds', async () => {
    const fetchMock = mockFetchResponse(validProducts);

    const result = await getProducts();

    expect(fetchMock).toHaveBeenCalledOnce();
    expect(fetchMock).toHaveBeenCalledWith('https://fakestoreapi.com/products');
    expect(result).toEqual(validProducts);
  });

  it('passes AbortSignal to fetch', async () => {
    const fetchMock = mockFetchResponse(validProducts);
    const controller = new AbortController();

    await getProducts(controller.signal);

    expect(fetchMock).toHaveBeenCalledWith('https://fakestoreapi.com/products', {
      signal: controller.signal,
    });
  });
});

describe('HTTP errors', () => {
  it.each([404, 500])('throws an error when the response status is %i', async (status) => {
    mockFetchResponse(undefined, false, status);

    await expect(getProducts()).rejects.toThrow(`HTTP error: ${status}`);
  });
});

describe('invalid responses and network errors', () => {
  it('throws an error when the network request fails', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error('Network error'));
    vi.stubGlobal('fetch', fetchMock);

    await expect(getProducts()).rejects.toThrow('Network error');
  });

  it('throws an error when the response contains invalid JSON', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockRejectedValue(new SyntaxError('Invalid JSON')),
    });

    vi.stubGlobal('fetch', fetchMock);

    await expect(getProducts()).rejects.toThrow('Invalid JSON');
  });

  it('throws an error when the response is not an array', async () => {
    mockFetchResponse({ products: validProducts });

    await expect(getProducts()).rejects.toThrow('Invalid products data: expected an array');
  });

  it('throws an error when the array contains an invalid product', async () => {
    mockFetchResponse([{ id: 1, title: 'Invalid product' }]);

    await expect(getProducts()).rejects.toThrow('Invalid products data: invalid product');
  });
});

describe('request cancellation', () => {
  it('propagates AbortError when the request is aborted', async () => {
    const abortError = new DOMException('Aborted', 'AbortError');
    const fetchMock = vi.fn().mockRejectedValue(abortError);

    vi.stubGlobal('fetch', fetchMock);

    const controller = new AbortController();

    await expect(getProducts(controller.signal)).rejects.toThrow(abortError);
  });
});
