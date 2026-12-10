import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, of, shareReplay, throwError } from 'rxjs';
import { isApiError } from '../models/api-error';
import {
  GithubRepo,
  GithubUser,
  RepoLanguages,
  UserSearchItem,
  UserSearchResponse,
} from '../models/github.models';
import { map } from 'rxjs/operators';

interface CacheEntry {
  expiresAt: number;
  stream$: Observable<unknown>;
}

const API = 'https://api.github.com';
const CACHE_TTL_MS = 5 * 60_000;

/**
 * Thin, typed wrapper around the public GitHub REST API (no API key needed).
 * Responses are cached in memory for a few minutes because the unauthenticated
 * rate limit is only 60 requests per hour.
 */
@Injectable({ providedIn: 'root' })
export class GithubApiService {
  private readonly http = inject(HttpClient);
  private readonly cache = new Map<string, CacheEntry>();

  getUser(username: string): Observable<GithubUser> {
    return this.cached(`user:${username.toLowerCase()}`, () =>
      this.http.get<GithubUser>(`${API}/users/${encodeURIComponent(username)}`),
    );
  }

  /** Up to 100 most recently updated repositories. */
  getRepos(username: string): Observable<GithubRepo[]> {
    return this.cached(`repos:${username.toLowerCase()}`, () =>
      this.http.get<GithubRepo[]>(`${API}/users/${encodeURIComponent(username)}/repos`, {
        params: { per_page: 100, sort: 'updated' },
      }),
    );
  }

  getRepo(owner: string, repo: string): Observable<GithubRepo> {
    return this.cached(`repo:${owner.toLowerCase()}/${repo.toLowerCase()}`, () =>
      this.http.get<GithubRepo>(`${API}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`),
    );
  }

  getRepoLanguages(owner: string, repo: string): Observable<RepoLanguages> {
    return this.cached(`langs:${owner.toLowerCase()}/${repo.toLowerCase()}`, () =>
      this.http.get<RepoLanguages>(
        `${API}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/languages`,
      ),
    );
  }

  /** Raw README text, or `null` when the repository has none. */
  getReadme(owner: string, repo: string): Observable<string | null> {
    return this.cached(`readme:${owner.toLowerCase()}/${repo.toLowerCase()}`, () =>
      this.http
        .get(`${API}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/readme`, {
          responseType: 'text',
          headers: { Accept: 'application/vnd.github.raw+json' },
        })
        .pipe(
          catchError((error: unknown) =>
            isApiError(error) && error.kind === 'not-found'
              ? of(null)
              : throwError(() => error),
          ),
        ),
    );
  }

  /** Username autocomplete. The search endpoint is limited to 10 requests/minute, so callers should debounce. */
  searchUsers(query: string): Observable<UserSearchItem[]> {
    return this.cached(`search:${query.toLowerCase()}`, () =>
      this.http
        .get<UserSearchResponse>(`${API}/search/users`, {
          params: { q: `${query} in:login`, per_page: 5 },
        })
        .pipe(map((response) => response.items)),
    );
  }

  /**
   * Shares one in-flight request between subscribers and replays the last
   * result until it expires. Failed requests are never cached.
   */
  private cached<T>(key: string, request: () => Observable<T>): Observable<T> {
    const hit = this.cache.get(key);
    if (hit && hit.expiresAt > Date.now()) {
      return hit.stream$ as Observable<T>;
    }

    const stream$ = request().pipe(
      catchError((error: unknown) => {
        this.cache.delete(key);
        return throwError(() => error);
      }),
      shareReplay({ bufferSize: 1, refCount: false }),
    );

    this.cache.set(key, { expiresAt: Date.now() + CACHE_TTL_MS, stream$ });
    return stream$;
  }
}
