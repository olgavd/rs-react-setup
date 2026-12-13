import { useState } from 'react';
import type { CityWeatherResult } from './api/weatherApi';
import './App.css';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SavedLocations } from './components/SavedLocations';
import { SearchBar } from './components/SearchBar';
import { WeatherCard } from './components/WeatherCard';
import { useWeatherDashboard } from './hooks/useWeatherDashboard';
import type { SavedLocation, Units } from './types/weather';

function buildLocationId(result: CityWeatherResult): string {
  return `${result.location.latitude.toFixed(4)}_${result.location.longitude.toFixed(4)}`;
}

function buildSavedLocation(result: CityWeatherResult, units: Units): SavedLocation {
  const displayName = result.location.country
    ? `${result.location.name}, ${result.location.country}`
    : result.location.name;

  return {
    id: buildLocationId(result),
    name: displayName,
    latitude: result.location.latitude,
    longitude: result.location.longitude,
    units,
    weather: result.weather,
    status: 'success',
  };
}

function CrashTrigger() {
  const [shouldCrash, setShouldCrash] = useState(false);

  if (shouldCrash) {
    throw new Error('Simulated render crash to test ErrorBoundary');
  }

  return (
    <button type="button" onClick={() => setShouldCrash(true)}>
      Trigger test error
    </button>
  );
}

function WeatherDashboard() {
  const {
    savedLocations,
    dispatch,
    status,
    result,
    error,
    activeUnits,
    searchCity,
    clearSearch,
    refetchLocation,
  } = useWeatherDashboard();

  const isCurrentSaved =
    result !== null && savedLocations.some((item) => item.id === buildLocationId(result));

  const handleSaveLocation = () => {
    if (!result) return;
    dispatch({ type: 'ADD_LOCATION', payload: buildSavedLocation(result, activeUnits) });
  };

  return (
    <main>
      <header>
        <h1>Weather Dashboard</h1>
        <CrashTrigger />
      </header>
      <SearchBar
        onSearch={searchCity}
        isLoading={status === 'loading'}
        showHint={status === 'idle'}
      />
      <WeatherCard
        status={status}
        result={result}
        units={activeUnits}
        error={error}
        isSaved={isCurrentSaved}
        onSave={handleSaveLocation}
        onClear={clearSearch}
      />
      <SavedLocations
        locations={savedLocations}
        onRefetch={refetchLocation}
        onRemove={(id) => dispatch({ type: 'REMOVE_LOCATION', payload: { id } })}
      />
    </main>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <WeatherDashboard />
    </ErrorBoundary>
  );
}

export default App;
