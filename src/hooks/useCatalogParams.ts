import { useEffect } from 'react';
import { useSearchParams } from 'react-router';

function parseValidPage(rawPage: string | null): number | null {
  if (!rawPage) {
    return null;
  }
  const parsed = Number(rawPage);
  return Number.isInteger(parsed) && parsed >= 1 ? parsed : null;
}

export function useCatalogParams() {
  const [searchParams, setSearchParams] = useSearchParams();
  const validPage = parseValidPage(searchParams.get('page'));
  const currentPage = validPage ?? 1;
  const searchQuery = searchParams.get('search') ?? '';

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

  return {
    validPage,
    currentPage,
    searchQuery,
    queryString: searchParams.toString(),
    handleSearch,
    handlePageChange,
  };
}
