import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Navigate, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import * as api from './api/rickAndMortyApi';
import { Layout } from './components/Layout';
import { AboutPage } from './pages/AboutPage';
import { CharacterDetails } from './pages/CharacterDetails';
import { CharactersPage } from './pages/CharactersPage';
import { NotFoundPage } from './pages/NotFoundPage';
import type { Character, CharactersResponse } from './types/character';

const mockCharacter: Character = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Male',
  origin: { name: 'Earth (C-137)', url: '' },
  location: { name: 'Citadel of Ricks', url: '' },
  image: 'https://example.com' + '/avatar.jpeg',
  episode: [],
  url: '',
  created: '2017-11-04T18:48:46.250Z',
};

const mockListResponse: CharactersResponse = {
  info: { count: 40, pages: 2, next: 'page2', prev: null },
  results: [mockCharacter],
};

function renderWithRouter(initialEntries: string[]) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/characters?page=1" replace />} />
          <Route path="characters" element={<CharactersPage />}>
            <Route path=":id" element={<CharacterDetails />} />
          </Route>
          <Route path="about" element={<AboutPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe('SPA Routing & Character Catalog', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders App root and redirects to characters catalog', async () => {
    vi.spyOn(api, 'fetchCharacters').mockResolvedValue(mockListResponse);
    render(<App />);

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
  });

  it('handles pagination next button and normalizes invalid page', async () => {
    const user = userEvent.setup();
    const listSpy = vi.spyOn(api, 'fetchCharacters').mockResolvedValue(mockListResponse);
    renderWithRouter(['/characters?page=abc']);

    await screen.findByText('Rick Sanchez');
    expect(listSpy).toHaveBeenCalledWith(1, '', expect.any(AbortSignal));

    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(await screen.findByText('Page 2 of 2')).toBeInTheDocument();
  });

  it('submits search query, clears it, and resets page to 1', async () => {
    const user = userEvent.setup();
    const listSpy = vi.spyOn(api, 'fetchCharacters').mockResolvedValue(mockListResponse);
    renderWithRouter(['/characters?page=2']);

    await screen.findByText('Rick Sanchez');
    const input = screen.getByRole('searchbox', { name: 'Search characters' });
    await user.type(input, 'Morty');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByText('Page 1 of 2')).toBeInTheDocument();
    expect(listSpy).toHaveBeenLastCalledWith(1, 'Morty', expect.any(AbortSignal));

    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(listSpy).toHaveBeenLastCalledWith(1, '', expect.any(AbortSignal));
  });

  it('opens and closes character details inside nested Outlet', async () => {
    const user = userEvent.setup();
    vi.spyOn(api, 'fetchCharacters').mockResolvedValue(mockListResponse);
    vi.spyOn(api, 'fetchCharacterById').mockResolvedValue(mockCharacter);
    renderWithRouter(['/characters?page=1']);

    const cardLink = await screen.findByRole('link', { name: /Rick Sanchez/i });
    await user.click(cardLink);

    expect(await screen.findByText('Citadel of Ricks')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Close' }));

    expect(
      screen.queryByRole('complementary', { name: 'Character details' }),
    ).not.toBeInTheDocument();
  });

  it('renders About page and 404 page on unknown routes', async () => {
    const user = userEvent.setup();
    renderWithRouter(['/unknown-route']);

    expect(screen.getByText('404')).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'About' }));

    expect(screen.getByRole('heading', { name: 'About the Project' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /RS School React Course/i })).toBeInTheDocument();
  });
});
