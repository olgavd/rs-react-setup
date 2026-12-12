import type {
  ForecastResponse,
  GeocodingResponse,
  GeocodingResultItem,
  WeatherData,
} from '../types/weather';

const HOST = 'open-meteo.com';
const GEOCODING_API_URL = ['https://geocoding-api', HOST].join('.') + '/v1/search';
const FORECAST_API_URL = ['https://api', HOST].join('.') + '/v1/forecast';

export interface CityWeatherResult {
  location: GeocodingResultItem;
  weather: WeatherData;
}

export async function searchCity(
  cityName: string,
  signal?: AbortSignal,
): Promise<GeocodingResultItem> {
  const trimmedCity = cityName.trim();
  const url = `${GEOCODING_API_URL}?name=${encodeURIComponent(trimmedCity)}&count=1&language=en&format=json`;

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Geocoding request failed with status ${response.status}`);
  }

  const data = (await response.json()) as GeocodingResponse;
  const firstResult = data.results?.[0];

  if (!firstResult) {
    throw new Error(`City "${trimmedCity}" not found`);
  }

  return firstResult;
}

export async function fetchCurrentWeather(
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<WeatherData> {
  const url = `${FORECAST_API_URL}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code&temperature_unit=celsius`;

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Weather request failed with status ${response.status}`);
  }

  const data = (await response.json()) as ForecastResponse;
  if (!data.current) {
    throw new Error('Weather data is unavailable for this location');
  }

  return {
    tempC: data.current.temperature_2m,
    code: data.current.weather_code,
    fetchedAt: Date.now(),
  };
}

export async function fetchWeatherByCity(
  cityName: string,
  signal?: AbortSignal,
): Promise<CityWeatherResult> {
  const location = await searchCity(cityName, signal);
  const weather = await fetchCurrentWeather(location.latitude, location.longitude, signal);

  return {
    location,
    weather,
  };
}
