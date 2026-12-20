import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchCharacterById, fetchCharacters } from './rickAndMortyApi';

const API_BASE = 'https://rickandmortyapi.com' + '/api';

describe('rickAndMortyApi', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('fetches paginated characters with search query', async () => {
    const mockPayload = {
      info: { count: 1, pages: 1, next: null, prev: null },
      results: [{ id: 1, name: 'Rick Sanchez' }],
    };
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => mockPayload,
    } as Response);

    const result = await fetchCharacters(2, 'rick');

    expect(fetchSpy).toHaveBeenCalledWith(`${API_BASE}/character?page=2&name=rick`, {
      signal: undefined,
    });
    expect(result.results[0]?.name).toBe('Rick Sanchez');
  });

  it('returns empty response when characters endpoint responds with 404', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 404,
    } as Response);

    const result = await fetchCharacters(1, 'unknown-character');

    expect(result.results).toEqual([]);
    expect(result.info.pages).toBe(0);
  });

  it('throws on non-404 error in fetchCharacters', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 500,
    } as Response);

    await expect(fetchCharacters(1, '')).rejects.toThrow('Failed to fetch characters: 500');
  });

  it('fetches single character by id and throws on 404', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ id: 1, name: 'Rick Sanchez' }),
      } as Response)
      .mockResolvedValueOnce({
        ok: false,
        status: 404,
      } as Response);

    const character = await fetchCharacterById('1');
    expect(character.name).toBe('Rick Sanchez');
    expect(fetchSpy).toHaveBeenCalledWith(`${API_BASE}/character/1`, { signal: undefined });

    await expect(fetchCharacterById('999')).rejects.toThrow('Character not found');
  });
});
