import { useEffect, useState } from 'react';
import { Link, Outlet, useParams, useSearchParams } from 'react-router';
import { fetchCharacters } from '../api/rickAndMortyApi';
import { Pagination } from '../components/Pagination';
import { SearchBar } from '../components/SearchBar';
import type { Character, CharactersResponse } from '../types/character';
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
  return Number.isInteger(parsed) && parsed >= 1 ? parsed : null;
}

function useCharactersList(validPage: number | null, currentPage: number, searchQuery: string) {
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

interface CharacterCardProps {
  character: Character;
  isSelected: boolean;
  queryString: string;
}

function CharacterCard({ character, isSelected, queryString }: CharacterCardProps) {
  const detailPath = queryString
    ? `/characters/${character.id}?${queryString}`
    : `/characters/${character.id}?page=1`;

  return (
    <li>
      <Link
        to={detailPath}
        className={isSelected ? `${styles.cardLink} ${styles.activeCard}` : styles.cardLink}
      >
        <img src={character.image} alt={character.name} className={styles.cardImage} />
        <div className={styles.cardBody}>
          <h2 className={styles.cardTitle}>{character.name}</h2>
          <p className={styles.cardMeta}>
            {character.status} — {character.species}
          </p>
        </div>
      </Link>
    </li>
  );
}

export function CharactersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { id: selectedId } = useParams();

  const validPage = parseValidPage(searchParams.get('page'));
  const currentPage = validPage ?? 1;
  const searchQuery = searchParams.get('search') ?? '';
  const { isLoading, data, error } = useCharactersList(validPage, currentPage, searchQuery);

  useEffect(() => {
    if (validPage === null) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.set('page', '1');
      setSearchParams(nextParams, { replace: true });
    }
  }, [validPage, searchParams, setSearchParams]);

  const handleSearch = (nextSearch: string) => {
    const nextParams = new URLSearchParams({ page: '1' });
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

  const queryString = searchParams.toString();

  return (
    <section>
      <h1 className={styles.pageTitle}>Characters</h1>
      <SearchBar key={searchQuery} initialValue={searchQuery} onSearch={handleSearch} />
      <div
        className={
          selectedId ? `${styles.contentLayout} ${styles.withDetails}` : styles.contentLayout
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
                {data.results.map((character) => (
                  <CharacterCard
                    key={character.id}
                    character={character}
                    isSelected={String(character.id) === selectedId}
                    queryString={queryString}
                  />
                ))}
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
