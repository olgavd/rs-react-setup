import { describe, expect, it } from 'vitest';
import type { SavedLocation } from '../types/weather';
import { locationsReducer } from './locationsReducer';

const sampleLocation: SavedLocation = {
  id: '53.9000_27.5667',
  name: 'Minsk, Belarus',
  latitude: 53.9,
  longitude: 27.5667,
  units: 'metric',
  weather: { tempC: 15, code: 0, fetchedAt: 1700000000 },
  status: 'success',
};

describe('locationsReducer', () => {
  it('adds and updates locations without duplicates', () => {
    const added = locationsReducer([], { type: 'ADD_LOCATION', payload: sampleLocation });
    expect(added).toEqual([sampleLocation]);

    const updated = locationsReducer(added, {
      type: 'ADD_LOCATION',
      payload: { ...sampleLocation, units: 'imperial' },
    });
    expect(updated).toHaveLength(1);
    expect(updated[0]?.units).toBe('imperial');
  });

  it('removes location and handles fetch lifecycle transitions', () => {
    const loading = locationsReducer([sampleLocation], {
      type: 'FETCH_START',
      payload: { id: sampleLocation.id },
    });
    expect(loading[0]?.status).toBe('loading');

    const failed = locationsReducer(loading, {
      type: 'FETCH_ERROR',
      payload: { id: sampleLocation.id, error: 'Network error' },
    });
    expect(failed[0]?.status).toBe('error');
    expect(failed[0]?.error).toBe('Network error');

    const empty = locationsReducer(failed, {
      type: 'REMOVE_LOCATION',
      payload: { id: sampleLocation.id },
    });
    expect(empty).toEqual([]);
  });
});
