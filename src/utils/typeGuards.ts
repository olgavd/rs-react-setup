import type { ProductRating, Product } from '../types/product';

export function isProductRating(value: unknown): value is ProductRating {
  return (
    typeof value === 'object' &&
    value !== null &&
    'rate' in value &&
    'count' in value &&
    typeof value.rate === 'number' &&
    Number.isFinite(value.rate) &&
    typeof value.count === 'number' &&
    Number.isFinite(value.count)
  );
}

export function isProduct(value: unknown): value is Product {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    'title' in value &&
    'price' in value &&
    'description' in value &&
    'category' in value &&
    'image' in value &&
    'rating' in value &&
    typeof value.id === 'number' &&
    Number.isFinite(value.id) &&
    typeof value.price === 'number' &&
    Number.isFinite(value.price) &&
    typeof value.title === 'string' &&
    typeof value.description === 'string' &&
    typeof value.category === 'string' &&
    typeof value.image === 'string' &&
    isProductRating(value.rating)
  );
}
