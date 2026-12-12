export type Units = 'metric' | 'imperial';
export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface WeatherData {
  tempC: number;
  code: number;
  fetchedAt: number;
}

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: WeatherData;
  status: Status;
  error?: string;
}

export interface GeocodingResultItem {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
}

export interface GeocodingResponse {
  results?: GeocodingResultItem[];
}

export interface ForecastResponse {
  current?: {
    temperature_2m: number;
    weather_code: number;
  };
}

export type LocationAction =
  | { type: 'ADD_LOCATION'; payload: SavedLocation }
  | { type: 'REMOVE_LOCATION'; payload: { id: string } }
  | { type: 'FETCH_START'; payload: { id: string } }
  | { type: 'FETCH_SUCCESS'; payload: { id: string; weather: WeatherData } }
  | { type: 'FETCH_ERROR'; payload: { id: string; error: string } };
