import { useEffect, useReducer, useState } from 'react';
import { fetchCurrentWeather, fetchWeatherByCity, type CityWeatherResult } from '../api/weatherApi';
import { locationsReducer } from '../reducers/locationsReducer';
import type { SavedLocation, Status, Units } from '../types/weather';
import { useLocalStorage } from './useLocalStorage';

interface SearchRequest {
  city: string;
  units: Units;
  requestId: number;
}

interface RefetchTarget {
  id: string;
  latitude: number;
  longitude: number;
  requestId: number;
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

function useSearchEffect(
  searchRequest: SearchRequest | null,
  onSuccess: (data: CityWeatherResult) => void,
  onError: (message: string) => void,
) {
  useEffect(() => {
    if (!searchRequest) return;
    const controller = new AbortController();

    fetchWeatherByCity(searchRequest.city, controller.signal)
      .then(onSuccess)
      .catch((err: unknown) => {
        if (isAbortError(err)) return;
        onError(err instanceof Error ? err.message : 'Failed to fetch weather');
      });

    return () => controller.abort();
  }, [searchRequest, onSuccess, onError]);
}

function useRefetchEffect(
  refetchTarget: RefetchTarget | null,
  onSuccess: (id: string, weather: CityWeatherResult['weather']) => void,
  onError: (id: string, message: string) => void,
) {
  useEffect(() => {
    if (!refetchTarget) return;
    const controller = new AbortController();

    fetchCurrentWeather(refetchTarget.latitude, refetchTarget.longitude, controller.signal)
      .then((weather) => onSuccess(refetchTarget.id, weather))
      .catch((err: unknown) => {
        if (isAbortError(err)) return;
        onError(refetchTarget.id, err instanceof Error ? err.message : 'Failed to refresh weather');
      });

    return () => controller.abort();
  }, [refetchTarget, onSuccess, onError]);
}

export function useWeatherDashboard() {
  const [persistedLocations, setPersistedLocations] = useLocalStorage<SavedLocation[]>(
    'weather_saved_locations',
    [],
  );
  const [savedLocations, dispatch] = useReducer(locationsReducer, persistedLocations, (initial) =>
    initial.map((item) => (item.status === 'loading' ? { ...item, status: 'idle' } : item)),
  );
  const [searchRequest, setSearchRequest] = useState<SearchRequest | null>(null);
  const [refetchTarget, setRefetchTarget] = useState<RefetchTarget | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [result, setResult] = useState<CityWeatherResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeUnits, setActiveUnits] = useState<Units>('metric');

  useEffect(() => {
    setPersistedLocations(savedLocations);
  }, [savedLocations, setPersistedLocations]);

  const handleSearchSuccess = useState(() => (data: CityWeatherResult) => {
    setResult(data);
    setStatus('success');
  })[0];

  const handleSearchError = useState(() => (message: string) => {
    setError(message);
    setStatus('error');
  })[0];

  const handleRefetchSuccess = useState(
    () => (id: string, weather: CityWeatherResult['weather']) => {
      dispatch({ type: 'FETCH_SUCCESS', payload: { id, weather } });
    },
  )[0];

  const handleRefetchError = useState(() => (id: string, message: string) => {
    dispatch({ type: 'FETCH_ERROR', payload: { id, error: message } });
  })[0];

  useSearchEffect(searchRequest, handleSearchSuccess, handleSearchError);
  useRefetchEffect(refetchTarget, handleRefetchSuccess, handleRefetchError);

  const searchCity = (city: string, units: Units) => {
    setStatus('loading');
    setError(null);
    setActiveUnits(units);
    setSearchRequest((prev) => ({ city, units, requestId: (prev?.requestId ?? 0) + 1 }));
  };

  const refetchLocation = (id: string) => {
    const target = savedLocations.find((item) => item.id === id);
    if (!target) return;
    dispatch({ type: 'FETCH_START', payload: { id } });
    setRefetchTarget((prev) => ({
      id,
      latitude: target.latitude,
      longitude: target.longitude,
      requestId: (prev?.requestId ?? 0) + 1,
    }));
  };

  return {
    savedLocations,
    dispatch,
    status,
    result,
    error,
    activeUnits,
    searchCity,
    refetchLocation,
  };
}
