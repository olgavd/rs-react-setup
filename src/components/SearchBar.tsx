import { useState, type FormEvent } from 'react';
import type { Units } from '../types/weather';

interface SearchBarProps {
  onSearch: (city: string, units: Units) => void;
  isLoading: boolean;
  showHint: boolean;
}

export function SearchBar({ onSearch, isLoading, showHint }: SearchBarProps) {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = city.trim();
    if (!trimmed) return;
    onSearch(trimmed, units);
  };

  return (
    <form onSubmit={handleSubmit} aria-label="City weather search">
      {showHint && <p className="search-hint">Search weather by city</p>}
      <input
        type="text"
        value={city}
        onChange={(event) => setCity(event.target.value)}
        placeholder="Enter city name..."
        aria-label="City name"
      />
      <select
        value={units}
        onChange={(event) => setUnits(event.target.value as Units)}
        aria-label="Temperature units"
      >
        <option value="metric">Metric (°C)</option>
        <option value="imperial">Imperial (°F)</option>
      </select>
      <button type="submit" disabled={isLoading || !city.trim()}>
        {isLoading ? 'Searching...' : 'Search'}
      </button>
    </form>
  );
}
