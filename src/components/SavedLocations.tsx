import type { SavedLocation } from '../types/weather';
import { formatTemperature, getWeatherDescription } from '../utils/weatherFormat';

interface SavedLocationsProps {
  locations: SavedLocation[];
  onRefetch: (id: string) => void;
  onRemove: (id: string) => void;
}

interface SavedLocationRowProps {
  location: SavedLocation;
  onRefetch: (id: string) => void;
  onRemove: (id: string) => void;
}

function LocationWeatherCell({ location }: { location: SavedLocation }) {
  if (location.status === 'loading') {
    return <output>Updating...</output>;
  }
  if (location.status === 'error') {
    return <span role="alert">{location.error ?? 'Failed to update weather.'}</span>;
  }
  if (!location.weather) {
    return <span>—</span>;
  }
  return (
    <>
      <strong>{formatTemperature(location.weather.tempC, location.units)}</strong>{' '}
      <span className="weather-desc">{getWeatherDescription(location.weather.code)}</span>
    </>
  );
}

function SavedLocationRow({ location, onRefetch, onRemove }: SavedLocationRowProps) {
  const isLoading = location.status === 'loading';

  return (
    <tr>
      <td>{location.name}</td>
      <td>
        <LocationWeatherCell location={location} />
      </td>
      <td className="actions-cell">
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
      </td>
    </tr>
  );
}

export function SavedLocations({ locations, onRefetch, onRemove }: SavedLocationsProps) {
  return (
    <section aria-label="Saved locations">
      <h2>Saved Locations</h2>
      {locations.length === 0 ? (
        <p>No saved locations yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>City</th>
              <th>Weather</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {locations.map((location) => (
              <SavedLocationRow
                key={location.id}
                location={location}
                onRefetch={onRefetch}
                onRemove={onRemove}
              />
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
