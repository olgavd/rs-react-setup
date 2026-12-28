import { useEffect, useState } from 'react';
import { fetchCharacters } from '../api/rickAndMortyApi';
import type { CharactersResponse } from '../types/character';

interface ListFetchState {
  requestKey: string;
  data: CharactersResponse | null;
  error: string | null;
}

export function useCharactersList(
  validPage: number | null,
  currentPage: number,
  searchQuery: string,
) {
  const [state, setState] = useState<ListFetchState>({
    requestKey: '',
    data: null,
    error: null,
  });

  const currentRequestKey = `${currentPage}::${searchQuery}`;

  useEffect(() => {
    if (validPage === null) {
      return;
    }

    const controller = new AbortController();

    fetchCharacters(currentPage, searchQuery, controller.signal)
      .then((response) => {
        setState({ requestKey: currentRequestKey, data: response, error: null });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        const message = err instanceof Error ? err.message : 'Failed to fetch characters';
        setState({ requestKey: currentRequestKey, data: null, error: message });
      });

    return () => {
      controller.abort();
    };
  }, [validPage, currentPage, searchQuery, currentRequestKey]);

  return {
    isLoading: validPage === null || state.requestKey !== currentRequestKey,
    data: state.requestKey === currentRequestKey ? state.data : null,
    error: state.requestKey === currentRequestKey ? state.error : null,
  };
}
