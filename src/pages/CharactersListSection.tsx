import { CharacterCard } from '../components/CharacterCard';
import { Pagination } from '../components/Pagination';
import type { CharactersResponse } from '../types/character';
import styles from './CharactersPage.module.css';

interface CharactersListSectionProps {
  isLoading: boolean;
  error: string | null;
  data: CharactersResponse | null;
  selectedId: string | undefined;
  queryString: string;
  currentPage: number;
  onPageChange: (page: number) => void;
}

export function CharactersListSection({
  isLoading,
  error,
  data,
  selectedId,
  queryString,
  currentPage,
  onPageChange,
}: CharactersListSectionProps) {
  if (isLoading) {
    return <p className={styles.statusMessage}>Loading characters...</p>;
  }

  if (error) {
    return <p className={styles.errorMessage}>{error}</p>;
  }

  if (!data || data.results.length === 0) {
    return <p className={styles.statusMessage}>No characters found.</p>;
  }

  return (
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
        onPageChange={onPageChange}
      />
    </>
  );
}
