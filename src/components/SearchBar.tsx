import { useState, type FormEvent } from 'react';
import styles from './SearchBar.module.css';

interface SearchBarProps {
  initialValue: string;
  onSearch: (query: string) => void;
}

export function SearchBar({ initialValue, onSearch }: SearchBarProps) {
  const [inputValue, setInputValue] = useState(initialValue);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSearch(inputValue.trim());
  };

  const handleClear = () => {
    setInputValue('');
    onSearch('');
  };

  return (
    <search>
      <form className={styles.form} onSubmit={handleSubmit}>
        <input
          type="search"
          aria-label="Search characters"
          placeholder="Search characters by name..."
          value={inputValue}
          onChange={(event) => setInputValue(event.target.value)}
          className={styles.input}
        />
        <button type="submit" className={styles.button}>
          Search
        </button>
        {initialValue && (
          <button type="button" onClick={handleClear} className={styles.clearButton}>
            Clear
          </button>
        )}
      </form>
    </search>
  );
}
