import type { SavedLocation } from '../types/weather';
import { formatTemperature, getWeatherDescription } from '../utils/weatherFormat';

interface SavedLocationsProps {
  locations: SavedLocation[];
  onRefetch: (id: string) => void;
  onRemove: (id: string) => void;
}

interface SavedLocationItemProps {
  location: SavedLocation;
  onRefetch: (id: string) => void;
  onRemove: (id: string) => void;
}

function SavedLocationItem({ location, onRefetch, onRemove }: SavedLocationItemProps) {
  const isLoading = location.status === 'loading';

  return (
    <li>
      <h3>{location.name}</h3>
      {isLoading && <output>Updating...</output>}
      {location.status === 'error' && (
        <p role="alert">{location.error ?? 'Failed to update weather.'}</p>
      )}
      {location.weather && !isLoading && location.status !== 'error' && (
        <div>
          <p>{formatTemperature(location.weather.tempC, location.units)}</p>
          <p>{getWeatherDescription(location.weather.code)}</p>
        </div>
      )}
      <button
        type="button"
        onClick={() => onRefetch(location.id)}
        disabled={isLoading}
        aria-label={`Refresh weather for ${location.name}`}
      >
        Refresh
      </button>
      <button
        type="button"
        onClick={() => onRemove(location.id)}
        aria-label={`Remove ${location.name}`}
      >
        Remove
      </button>
    </li>
  );
}

export function SavedLocations({ locations, onRefetch, onRemove }: SavedLocationsProps) {
  return (
    <section aria-label="Saved locations">
      <h2>Saved Locations</h2>
      {locations.length === 0 ? (
        <p>No saved locations yet.</p>
      ) : (
        <ul>
          {locations.map((location) => (
            <SavedLocationItem
              key={location.id}
              location={location}
              onRefetch={onRefetch}
              onRemove={onRemove}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
