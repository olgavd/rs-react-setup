import { Outlet, useParams } from 'react-router';
import { SearchBar } from '../components/SearchBar';
import { useCatalogParams } from '../hooks/useCatalogParams';
import { useCharactersList } from '../hooks/useCharactersList';
import { CharactersListSection } from './CharactersListSection';
import styles from './CharactersPage.module.css';

export function CharactersPage() {
  const { id: selectedId } = useParams();
  const { validPage, currentPage, searchQuery, queryString, handleSearch, handlePageChange } =
    useCatalogParams();
  const { isLoading, data, error } = useCharactersList(validPage, currentPage, searchQuery);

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
          <CharactersListSection
            isLoading={isLoading}
            error={error}
            data={data}
            selectedId={selectedId}
            queryString={queryString}
            currentPage={currentPage}
            onPageChange={handlePageChange}
          />
        </div>
        <Outlet />
      </div>
    </section>
  );
}
