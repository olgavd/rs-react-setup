import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import { fetchCharacterById } from '../api/rickAndMortyApi';
import type { Character } from '../types/character';
import styles from './CharacterDetails.module.css';

interface DetailFetchState {
  fetchedId: string;
  character: Character | null;
  error: string | null;
}

function useCharacterDetails(id: string | undefined) {
  const [state, setState] = useState<DetailFetchState>({
    fetchedId: '',
    character: null,
    error: null,
  });

  useEffect(() => {
    if (!id) {
      return;
    }

    const controller = new AbortController();

    fetchCharacterById(id, controller.signal)
      .then((data) => {
        setState({ fetchedId: id, character: data, error: null });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        const message = err instanceof Error ? err.message : 'Failed to load character';
        setState({ fetchedId: id, character: null, error: message });
      });

    return () => {
      controller.abort();
    };
  }, [id]);

  return {
    isLoading: Boolean(id) && state.fetchedId !== id,
    character: state.fetchedId === id ? state.character : null,
    error: state.fetchedId === id ? state.error : null,
  };
}

export function CharacterDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isLoading, character, error } = useCharacterDetails(id);

  const handleClose = () => {
    const query = searchParams.toString();
    navigate(query ? `/characters?${query}` : '/characters?page=1');
  };

  return (
    <aside className={styles.panel} aria-label="Character details">
      <div className={styles.header}>
        <h2 className={styles.title}>{character ? character.name : 'Character Details'}</h2>
        <button type="button" onClick={handleClose} className={styles.closeButton}>
          Close
        </button>
      </div>

      {isLoading && <p className={styles.status}>Loading details...</p>}
      {error && <p className={styles.error}>{error}</p>}

      {character && !isLoading && (
        <>
          <img src={character.image} alt={character.name} className={styles.image} />
          <ul className={styles.list}>
            <li>
              <strong>Status:</strong> {character.status}
            </li>
            <li>
              <strong>Species:</strong> {character.species}
            </li>
            <li>
              <strong>Gender:</strong> {character.gender}
            </li>
            <li>
              <strong>Origin:</strong> {character.origin.name}
            </li>
            <li>
              <strong>Location:</strong> {character.location.name}
            </li>
          </ul>
        </>
      )}
    </aside>
  );
}
