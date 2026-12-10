import { Injectable, computed, signal } from '@angular/core';

export interface FavoriteUser {
  login: string;
  avatarUrl: string;
  name: string | null;
}

const STORAGE_KEY = 'devpulse-favorites';

/** Saved developers, kept in a signal and persisted to localStorage. */
@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly state = signal<FavoriteUser[]>(this.load());

  readonly items = this.state.asReadonly();
  readonly count = computed(() => this.state().length);

  isFavorite(login: string): boolean {
    const key = login.toLowerCase();
    return this.state().some((user) => user.login.toLowerCase() === key);
  }

  toggle(user: FavoriteUser): void {
    if (this.isFavorite(user.login)) {
      this.remove(user.login);
    } else {
      this.update([...this.state(), user]);
    }
  }

  remove(login: string): void {
    const key = login.toLowerCase();
    this.update(this.state().filter((user) => user.login.toLowerCase() !== key));
  }

  private update(next: FavoriteUser[]): void {
    this.state.set(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage unavailable: favorites still work until the page is closed.
    }
  }

  private load(): FavoriteUser[] {
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
      if (!Array.isArray(parsed)) {
        return [];
      }
      return parsed.filter(
        (item): item is FavoriteUser =>
          typeof item === 'object' &&
          item !== null &&
          typeof (item as FavoriteUser).login === 'string' &&
          typeof (item as FavoriteUser).avatarUrl === 'string',
      );
    } catch {
      return [];
    }
  }
}
