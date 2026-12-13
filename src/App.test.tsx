import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

function createJsonResponse(data: unknown, ok = true, status = 200): Response {
  return {
    ok,
    status,
    json: () => Promise.resolve(data),
  } as Response;
}

function mockWeatherFetch(tempC = 18, code = 0) {
  return vi.fn((input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input.toString();
    if (url.includes('geocoding-api')) {
      return Promise.resolve(
        createJsonResponse({
          results: [
            { id: 1, name: 'Berlin', country: 'Germany', latitude: 52.52, longitude: 13.41 },
          ],
        }),
      );
    }
    return Promise.resolve(
      createJsonResponse({
        current: { temperature_2m: tempC, weather_code: code },
      }),
    );
  });
}

describe('Weather Dashboard Search & Errors', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('searches for a city and displays weather in selected units', async () => {
    vi.stubGlobal('fetch', mockWeatherFetch(20, 0));
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText('City name'), 'Berlin');
    await user.selectOptions(screen.getByLabelText('Temperature units'), 'imperial');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByRole('heading', { name: 'Berlin, Germany' })).toBeInTheDocument();
    expect(screen.getByText('68°F')).toBeInTheDocument();
    expect(screen.getByText('Clear sky')).toBeInTheDocument();
  });

  it('shows an error alert when city is not found', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(createJsonResponse({ results: [] }))),
    );
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText('City name'), 'UnknownCity');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('City "UnknownCity" not found');
  });
});

describe('Weather Dashboard Saved Locations & ErrorBoundary', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('saves, refreshes, and removes a location', async () => {
    vi.stubGlobal('fetch', mockWeatherFetch(10, 3));
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText('City name'), 'Berlin');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    await screen.findByRole('heading', { name: 'Berlin, Germany' });

    await user.click(screen.getByRole('button', { name: 'Save location' }));
    expect(screen.getByRole('button', { name: 'Saved' })).toBeDisabled();

    vi.stubGlobal('fetch', mockWeatherFetch(25, 0));
    await user.click(screen.getByRole('button', { name: 'Refresh weather for Berlin, Germany' }));
    await waitFor(() => {
      expect(screen.getByText('25°C')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Remove Berlin, Germany' }));
    expect(screen.getByText('No saved locations yet.')).toBeInTheDocument();
  });

  it('catches render errors in ErrorBoundary and recovers', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Trigger test error' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');

    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(screen.getByRole('heading', { name: 'Weather Dashboard' })).toBeInTheDocument();
    consoleSpy.mockRestore();
  });
});
