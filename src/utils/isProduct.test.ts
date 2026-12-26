import { describe, it, expect } from 'vitest';
import { isProduct } from './typeGuards';

const validProduct = {
  id: 1,
  title: 'Product',
  price: 99.99,
  description: 'Product description',
  category: 'electronics',
  image: 'https://example.com/image.jpg',
  rating: {
    rate: 4.5,
    count: 120,
  },
};

describe('isProduct — valid product', () => {
  it('returns true for a valid product', () => {
    expect(isProduct(validProduct)).toBe(true);
  });

  it('returns true for a product with additional properties', () => {
    const product = {
      ...validProduct,
      brand: 'Example',
    };

    expect(isProduct(product)).toBe(true);
  });
});

describe('isProduct — invalid input', () => {
  it('returns false for null', () => {
    expect(isProduct(null)).toBe(false);
  });

  it('returns false for undefined', () => {
    const missingValue: unknown = undefined;

    expect(isProduct(missingValue)).toBe(false);
  });

  it('returns false for a string', () => {
    expect(isProduct('product')).toBe(false);
  });

  it('returns false for a number', () => {
    expect(isProduct(123)).toBe(false);
  });

  it('returns false for an empty object', () => {
    expect(isProduct({})).toBe(false);
  });
});

describe('isProduct — missing properties', () => {
  it.each(['id', 'title', 'price', 'description', 'category', 'image', 'rating'] as const)(
    'returns false when %s is missing',
    (property) => {
      const product = { ...validProduct };
      delete (product as Partial<typeof validProduct>)[property];

      expect(isProduct(product)).toBe(false);
    },
  );
});

describe('isProduct — invalid property types', () => {
  it('returns false when id is a string', () => {
    expect(isProduct({ ...validProduct, id: '1' })).toBe(false);
  });

  it('returns false when title is a number', () => {
    expect(isProduct({ ...validProduct, title: 123 })).toBe(false);
  });

  it('returns false when price is a string', () => {
    expect(isProduct({ ...validProduct, price: '99.99' })).toBe(false);
  });

  it('returns false when description is a number', () => {
    expect(isProduct({ ...validProduct, description: 123 })).toBe(false);
  });

  it('returns false when category is a number', () => {
    expect(isProduct({ ...validProduct, category: 123 })).toBe(false);
  });

  it('returns false when image is a number', () => {
    expect(isProduct({ ...validProduct, image: 123 })).toBe(false);
  });

  it('returns false when rating is invalid', () => {
    expect(isProduct({ ...validProduct, rating: { rate: '4.5', count: 10 } })).toBe(false);
  });
});

describe('isProduct — invalid numeric values', () => {
  it('returns false when id is NaN', () => {
    expect(isProduct({ ...validProduct, id: NaN })).toBe(false);
  });

  it('returns false when id is Infinity', () => {
    expect(isProduct({ ...validProduct, id: Infinity })).toBe(false);
  });

  it('returns false when price is NaN', () => {
    expect(isProduct({ ...validProduct, price: NaN })).toBe(false);
  });

  it('returns false when price is Infinity', () => {
    expect(isProduct({ ...validProduct, price: Infinity })).toBe(false);
  });
});
