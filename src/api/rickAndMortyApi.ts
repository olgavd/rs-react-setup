import type { Character, CharactersResponse } from '../types/character';

const BASE_URL = 'https://rickandmortyapi.com/api';

const EMPTY_RESPONSE: CharactersResponse = {
  info: {
    count: 0,
    pages: 0,
    next: null,
    prev: null,
  },
  results: [],
};

export async function fetchCharacters(
  page: number,
  search: string,
  signal?: AbortSignal,
): Promise<CharactersResponse> {
  const params = new URLSearchParams({
    page: String(page),
  });

  const trimmedSearch = search.trim();
  if (trimmedSearch) {
    params.set('name', trimmedSearch);
  }

  const response = await fetch(`${BASE_URL}/character?${params.toString()}`, {
    signal,
  });

  // Rick and Morty API возвращает 404, если по поисковому запросу или на такой странице ничего не найдено
  if (response.status === 404) {
    return EMPTY_RESPONSE;
  }

  if (!response.ok) {
    throw new Error(`Failed to fetch characters: ${response.status}`);
  }

  const data: CharactersResponse = await response.json();
  return data;
}

export async function fetchCharacterById(id: string, signal?: AbortSignal): Promise<Character> {
  const response = await fetch(`${BASE_URL}/character/${encodeURIComponent(id)}`, {
    signal,
  });

  if (response.status === 404) {
    throw new Error('Character not found');
  }

  if (!response.ok) {
    throw new Error(`Failed to fetch character: ${response.status}`);
  }

  const data: Character = await response.json();
  return data;
}
