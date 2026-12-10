import { TestBed } from '@angular/core/testing';
import { FavoriteUser, FavoritesService } from './favorites.service';

const OCTOCAT: FavoriteUser = { login: 'octocat', avatarUrl: 'https://example.test/o.png', name: null };
const KEY = 'devpulse-favorites';

describe('FavoritesService', () => {
  beforeEach(() => localStorage.clear());

  it('toggles a developer on and off', () => {
    const favorites = TestBed.inject(FavoritesService);

    favorites.toggle(OCTOCAT);
    expect(favorites.isFavorite('octocat')).toBe(true);
    expect(favorites.count()).toBe(1);

    favorites.toggle(OCTOCAT);
    expect(favorites.isFavorite('octocat')).toBe(false);
    expect(favorites.count()).toBe(0);
  });

  it('treats usernames case-insensitively, so there are no duplicates', () => {
    const favorites = TestBed.inject(FavoritesService);

    favorites.toggle(OCTOCAT);
    favorites.toggle({ ...OCTOCAT, login: 'OctoCat' });

    expect(favorites.count()).toBe(0);
  });

  it('saves to localStorage', () => {
    TestBed.inject(FavoritesService).toggle(OCTOCAT);

    const saved = JSON.parse(localStorage.getItem(KEY) ?? '[]') as FavoriteUser[];
    expect(saved.map((user) => user.login)).toEqual(['octocat']);
  });

  it('restores saved developers on startup', () => {
    localStorage.setItem(KEY, JSON.stringify([OCTOCAT]));

    expect(TestBed.inject(FavoritesService).isFavorite('octocat')).toBe(true);
  });

  it('survives corrupted storage', () => {
    localStorage.setItem(KEY, '{not valid json');

    expect(TestBed.inject(FavoritesService).count()).toBe(0);
  });
});
