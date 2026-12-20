import { useEffect, useState } from 'react';
import { Link, Outlet, useParams, useSearchParams } from 'react-router';
import { fetchCharacters } from '../api/rickAndMortyApi';
import { Pagination } from '../components/Pagination';
import { SearchBar } from '../components/SearchBar';
import type { CharactersResponse } from '../types/character';
import styles from './CharactersPage.module.css';

interface ListFetchState {
  requestKey: string;
  data: CharactersResponse | null;
  error: string | null;
}

function parseValidPage(rawPage: string | null): number | null {
  if (!rawPage) {
    return null;
  }
  const parsed = Number(rawPage);
  if (!Number.isInteger(parsed) || parsed < 1) {
    return null;
  }
  return parsed;
}

export function CharactersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { id: selectedId } = useParams();

  const rawPage = searchParams.get('page');
  const validPage = parseValidPage(rawPage);
  const currentPage = validPage ?? 1;
  const searchQuery = searchParams.get('search') ?? '';

  const [state, setState] = useState<ListFetchState>({
    requestKey: '',
    data: null,
    error: null,
  });

  // Гарантируем, что в URL всегда присутствует валидный параметр ?page=1
  useEffect(() => {
    if (validPage === null) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.set('page', '1');
      setSearchParams(nextParams, { replace: true });
    }
  }, [validPage, searchParams, setSearchParams]);

  const currentRequestKey = `${currentPage}::${searchQuery}`;

  useEffect(() => {
    if (validPage === null) {
      return;
    }

    const controller = new AbortController();

    fetchCharacters(currentPage, searchQuery, controller.signal)
      .then((response) => {
        setState({
          requestKey: currentRequestKey,
          data: response,
          error: null,
        });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        const message = err instanceof Error ? err.message : 'Failed to fetch characters';
        setState({
          requestKey: currentRequestKey,
          data: null,
          error: message,
        });
      });

    return () => {
      controller.abort();
    };
  }, [validPage, currentPage, searchQuery, currentRequestKey]);

  const handleSearch = (nextSearch: string) => {
    const nextParams = new URLSearchParams();
    nextParams.set('page', '1');
    if (nextSearch) {
      nextParams.set('search', nextSearch);
    }
    setSearchParams(nextParams);
  };

  const handlePageChange = (nextPage: number) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('page', String(nextPage));
    setSearchParams(nextParams);
  };

  const isLoading = validPage === null || state.requestKey !== currentRequestKey;
  const data = state.requestKey === currentRequestKey ? state.data : null;
  const error = state.requestKey === currentRequestKey ? state.error : null;

  const queryString = searchParams.toString();
  const hasSelectedDetails = Boolean(selectedId);

  return (
    <section>
      <h1 className={styles.pageTitle}>Characters</h1>

      <SearchBar key={searchQuery} initialValue={searchQuery} onSearch={handleSearch} />

      <div
        className={
          hasSelectedDetails
            ? `${styles.contentLayout} ${styles.withDetails}`
            : styles.contentLayout
        }
      >
        <div>
          {isLoading && <p className={styles.statusMessage}>Loading characters...</p>}

          {error && <p className={styles.errorMessage}>{error}</p>}

          {!isLoading && !error && data && data.results.length === 0 && (
            <p className={styles.statusMessage}>No characters found.</p>
          )}

          {!isLoading && !error && data && data.results.length > 0 && (
            <>
              <ul className={styles.grid}>
                {data.results.map((character) => {
                  const isSelected = String(character.id) === selectedId;
                  const detailPath = queryString
                    ? `/characters/${character.id}?${queryString}`
                    : `/characters/${character.id}?page=1`;

                  return (
                    <li key={character.id}>
                      <Link
                        to={detailPath}
                        className={
                          isSelected ? `${styles.cardLink} ${styles.activeCard}` : styles.cardLink
                        }
                      >
                        <img
                          src={character.image}
                          alt={character.name}
                          className={styles.cardImage}
                        />
                        <div className={styles.cardBody}>
                          <h2 className={styles.cardTitle}>{character.name}</h2>
                          <p className={styles.cardMeta}>
                            {character.status} — {character.species}
                          </p>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <Pagination
                currentPage={currentPage}
                totalPages={data.info.pages}
                onPageChange={handlePageChange}
              />
            </>
          )}
        </div>

        <Outlet />
      </div>
    </section>
  );
}
