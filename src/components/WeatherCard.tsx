import type { CityWeatherResult } from '../api/weatherApi';
import type { Status, Units } from '../types/weather';
import { formatTemperature, getWeatherDescription } from '../utils/weatherFormat';

interface WeatherCardProps {
  status: Status;
  result: CityWeatherResult | null;
  units: Units;
  error: string | null;
  isSaved: boolean;
  onSave: () => void;
  onClear: () => void;
}

export function WeatherCard({
  status,
  result,
  units,
  error,
  isSaved,
  onSave,
  onClear,
}: WeatherCardProps) {
  if (status === 'idle') {
    return null;
  }

  if (status === 'loading') {
    return <output>Loading weather...</output>;
  }

  if (status === 'error') {
    return <p role="alert">{error ?? 'Failed to load weather.'}</p>;
  }

  if (!result) {
    return null;
  }

  const { location, weather } = result;
  const locationTitle = location.country ? `${location.name}, ${location.country}` : location.name;

  return (
    <section aria-label="Current weather">
      <h2>{locationTitle}</h2>
      <p>{formatTemperature(weather.tempC, units)}</p>
      <p>{getWeatherDescription(weather.code)}</p>
      <div className="card-actions">
        <button type="button" onClick={onSave} disabled={isSaved}>
          {isSaved ? 'Saved' : 'Save location'}
        </button>
        <button type="button" onClick={onClear} className="secondary-btn">
          Clear
        </button>
      </div>
    </section>
  );
}
