import { describe, it, expect } from 'vitest';
import { isProductRating } from './typeGuards';

describe('isProductRating — valid rating', () => {
  it('returns true for a valid rating', () => {
    const rating = {
      rate: 4.5,
      count: 120,
    };

    expect(isProductRating(rating)).toBe(true);
  });

  it('returns true when object has additional properties', () => {
    expect(
      isProductRating({
        rate: 4.5,
        count: 120,
        extra: 'some value',
      }),
    ).toBe(true);
  });
});

describe('isProductRating — invalid input', () => {
  it('returns false for null', () => {
    expect(isProductRating(null)).toBe(false);
  });

  it('returns false for undefined', () => {
    const missingValue: unknown = undefined;

    expect(isProductRating(missingValue)).toBe(false);
  });

  it('returns false for a string', () => {
    expect(isProductRating('rating')).toBe(false);
  });

  it('returns false for a number', () => {
    expect(isProductRating(42)).toBe(false);
  });

  it('returns false for an empty object', () => {
    expect(isProductRating({})).toBe(false);
  });

  it('returns false when rate is missing', () => {
    expect(isProductRating({ count: 120 })).toBe(false);
  });

  it('returns false when count is missing', () => {
    expect(isProductRating({ rate: 4.5 })).toBe(false);
  });
});

describe('isProductRating — invalid numeric values', () => {
  it('returns false when rate is a string', () => {
    expect(isProductRating({ rate: '4.5', count: 120 })).toBe(false);
  });

  it('returns false when count is a string', () => {
    expect(isProductRating({ rate: 4.5, count: '120' })).toBe(false);
  });

  it('returns false when rate is NaN', () => {
    expect(isProductRating({ rate: NaN, count: 120 })).toBe(false);
  });

  it('returns false when rate is Infinity', () => {
    expect(isProductRating({ rate: Infinity, count: 120 })).toBe(false);
  });

  it('returns false when count is NaN', () => {
    expect(isProductRating({ rate: 4.5, count: NaN })).toBe(false);
  });

  it('returns false when count is Infinity', () => {
    expect(isProductRating({ rate: 4.5, count: Infinity })).toBe(false);
  });

  it('returns false when count is -Infinity', () => {
    expect(isProductRating({ rate: 4.5, count: -Infinity })).toBe(false);
  });

  it('returns false when rate is -Infinity', () => {
    expect(isProductRating({ rate: -Infinity, count: 120 })).toBe(false);
  });
});
