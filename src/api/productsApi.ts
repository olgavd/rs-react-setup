import type { Product } from '../types/product';
import { isProduct } from '../utils/typeGuards';

export async function getProducts(signal?: AbortSignal): Promise<Product[]> {
  const response = await fetch(
    'https://fakestoreapi.com/products',
    ...(signal ? [{ signal }] : []),
  );

  if (!response.ok) {
    throw new TypeError(`HTTP error: ${response.status}`);
  }

  const data: unknown = await response.json();

  if (!Array.isArray(data)) {
    throw new TypeError('Invalid products data: expected an array');
  }

  if (!data.every((product) => isProduct(product))) {
    throw new TypeError('Invalid products data: invalid product');
  }

  return data;
}
