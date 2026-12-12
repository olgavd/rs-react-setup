import { useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SavedLocations } from './components/SavedLocations';
import { SearchBar } from './components/SearchBar';
import { WeatherCard } from './components/WeatherCard';
import { useWeatherDashboard } from './hooks/useWeatherDashboard';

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
    refetchLocation,
  } = useWeatherDashboard();

  const currentLocationId = result
    ? `${result.location.latitude.toFixed(4)}_${result.location.longitude.toFixed(4)}`
    : null;
  const isCurrentSaved =
    currentLocationId !== null && savedLocations.some((item) => item.id === currentLocationId);

  const handleSaveLocation = () => {
    if (!result || !currentLocationId) return;
    const displayName = result.location.country
      ? `${result.location.name}, ${result.location.country}`
      : result.location.name;

    dispatch({
      type: 'ADD_LOCATION',
      payload: {
        id: currentLocationId,
        name: displayName,
        latitude: result.location.latitude,
        longitude: result.location.longitude,
        units: activeUnits,
        weather: result.weather,
        status: 'success',
      },
    });
  };

  return (
    <main>
      <header>
        <h1>Weather Dashboard</h1>
        <CrashTrigger />
      </header>
      <SearchBar onSearch={searchCity} isLoading={status === 'loading'} />
      <WeatherCard
        status={status}
        result={result}
        units={activeUnits}
        error={error}
        isSaved={isCurrentSaved}
        onSave={handleSaveLocation}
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
