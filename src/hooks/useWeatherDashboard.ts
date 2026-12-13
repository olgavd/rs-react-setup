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

function useCurrentSearch() {
  const [searchRequest, setSearchRequest] = useState<SearchRequest | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [result, setResult] = useState<CityWeatherResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeUnits, setActiveUnits] = useState<Units>('metric');

  useEffect(() => {
    if (!searchRequest) return;
    const controller = new AbortController();

    fetchWeatherByCity(searchRequest.city, controller.signal)
      .then((data) => {
        setResult(data);
        setStatus('success');
      })
      .catch((err: unknown) => {
        if (isAbortError(err)) return;
        setError(err instanceof Error ? err.message : 'Failed to fetch weather');
        setStatus('error');
      });

    return () => controller.abort();
  }, [searchRequest]);

  const searchCity = (city: string, units: Units) => {
    setStatus('loading');
    setError(null);
    setActiveUnits(units);
    setSearchRequest((prev) => ({ city, units, requestId: (prev?.requestId ?? 0) + 1 }));
  };

  const clearSearch = () => {
    setSearchRequest(null);
    setStatus('idle');
    setResult(null);
    setError(null);
  };

  return { status, result, error, activeUnits, searchCity, clearSearch };
}

function useSavedLocationsManager() {
  const [persistedLocations, setPersistedLocations] = useLocalStorage<SavedLocation[]>(
    'weather_saved_locations',
    [],
  );
  const [savedLocations, dispatch] = useReducer(locationsReducer, persistedLocations, (initial) =>
    initial.map((item) => (item.status === 'loading' ? { ...item, status: 'idle' } : item)),
  );
  const [refetchTarget, setRefetchTarget] = useState<RefetchTarget | null>(null);

  useEffect(() => {
    setPersistedLocations(savedLocations);
  }, [savedLocations, setPersistedLocations]);

  useEffect(() => {
    if (!refetchTarget) return;
    const controller = new AbortController();

    fetchCurrentWeather(refetchTarget.latitude, refetchTarget.longitude, controller.signal)
      .then((weather) => {
        dispatch({ type: 'FETCH_SUCCESS', payload: { id: refetchTarget.id, weather } });
      })
      .catch((err: unknown) => {
        if (isAbortError(err)) return;
        const message = err instanceof Error ? err.message : 'Failed to refresh weather';
        dispatch({ type: 'FETCH_ERROR', payload: { id: refetchTarget.id, error: message } });
      });

    return () => controller.abort();
  }, [refetchTarget]);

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

  return { savedLocations, dispatch, refetchLocation };
}

export function useWeatherDashboard() {
  const search = useCurrentSearch();
  const locations = useSavedLocationsManager();

  return { ...search, ...locations };
}
