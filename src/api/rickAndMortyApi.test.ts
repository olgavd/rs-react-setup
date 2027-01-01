import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchCharacterById, fetchCharacters } from './rickAndMortyApi';

const API_BASE = 'https://rickandmortyapi.com/api';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('fetchCharacters', () => {
  it('fetches paginated characters with search query', async () => {
    const mockPayload = {
      info: { count: 1, pages: 1, next: null, prev: null },
      results: [{ id: 1, name: 'Rick Sanchez' }],
    };
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: () => Promise.resolve(mockPayload),
    } as Response);

    const result = await fetchCharacters(2, 'rick');

    expect(fetchSpy).toHaveBeenCalledWith(`${API_BASE}/character?page=2&name=rick`, {
      signal: undefined,
    });
    expect(result.results[0]?.name).toBe('Rick Sanchez');
  });

  it('returns empty response on 404 and throws on server error', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({ ok: false, status: 404 } as Response)
      .mockResolvedValueOnce({ ok: false, status: 500 } as Response);

    const emptyResult = await fetchCharacters(1, 'unknown-character');
    expect(emptyResult.results).toEqual([]);
    expect(emptyResult.info.pages).toBe(0);

    await expect(fetchCharacters(1, '')).rejects.toThrow('Failed to fetch characters: 500');
  });
});

describe('fetchCharacterById', () => {
  it('fetches single character by id and throws on 404', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ id: 1, name: 'Rick Sanchez' }),
      } as Response)
      .mockResolvedValueOnce({ ok: false, status: 404 } as Response);

    const character = await fetchCharacterById('1');
    expect(character.name).toBe('Rick Sanchez');
    expect(fetchSpy).toHaveBeenCalledWith(`${API_BASE}/character/1`, { signal: undefined });

    await expect(fetchCharacterById('999')).rejects.toThrow('Character not found');
  });
});
