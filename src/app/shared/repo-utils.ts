import { GithubRepo, RepoLanguages } from '../core/models/github.models';

export type SortKey = 'updated' | 'stars' | 'forks' | 'name';

export interface RepoQuery {
  search: string;
  /** Empty string means "all languages". */
  language: string;
  sort: SortKey;
  includeForks: boolean;
}

const COMPARATORS: Record<SortKey, (a: GithubRepo, b: GithubRepo) => number> = {
  updated: (a, b) => Date.parse(b.updated_at) - Date.parse(a.updated_at),
  stars: (a, b) => b.stargazers_count - a.stargazers_count,
  forks: (a, b) => b.forks_count - a.forks_count,
  name: (a, b) => a.name.localeCompare(b.name),
};

/** Pure function (easy to unit test): never mutates the input array. */
export function filterAndSortRepos(repos: readonly GithubRepo[], query: RepoQuery): GithubRepo[] {
  const term = query.search.trim().toLowerCase();

  return repos
    .filter((repo) => query.includeForks || !repo.fork)
    .filter((repo) => !query.language || repo.language === query.language)
    .filter(
      (repo) =>
        !term ||
        repo.name.toLowerCase().includes(term) ||
        (repo.description ?? '').toLowerCase().includes(term) ||
        (repo.topics ?? []).some((topic) => topic.toLowerCase().includes(term)),
    )
    .sort(COMPARATORS[query.sort]);
}

export interface Page<T> {
  items: T[];
  page: number;
  totalPages: number;
  total: number;
}

export function paginate<T>(items: readonly T[], page: number, pageSize: number): Page<T> {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(Math.max(1, page), totalPages);
  return {
    items: items.slice((current - 1) * pageSize, current * pageSize),
    page: current,
    totalPages,
    total: items.length,
  };
}

export interface LanguageCount {
  language: string;
  count: number;
}

/** Repositories per language, biggest first. Anything beyond `maxItems` is grouped as "Other". */
export function languageCounts(repos: readonly GithubRepo[], maxItems = 6): LanguageCount[] {
  const counts = new Map<string, number>();
  for (const repo of repos) {
    if (repo.language) {
      counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
    }
  }

  const sorted = [...counts.entries()]
    .map(([language, count]) => ({ language, count }))
    .sort((a, b) => b.count - a.count || a.language.localeCompare(b.language));

  if (sorted.length <= maxItems) {
    return sorted;
  }

  const top = sorted.slice(0, maxItems);
  const other = sorted.slice(maxItems).reduce((sum, item) => sum + item.count, 0);
  return [...top, { language: 'Other', count: other }];
}

export interface LanguageShare {
  language: string;
  bytes: number;
  percent: number;
}

/** Converts GitHub's bytes-per-language map into sorted percentages. */
export function languageShares(languages: RepoLanguages): LanguageShare[] {
  const entries = Object.entries(languages);
  const total = entries.reduce((sum, [, bytes]) => sum + bytes, 0);
  if (total === 0) {
    return [];
  }
  return entries
    .map(([language, bytes]) => ({
      language,
      bytes,
      percent: Math.round((bytes / total) * 1000) / 10,
    }))
    .sort((a, b) => b.bytes - a.bytes);
}

export function totalStars(repos: readonly GithubRepo[]): number {
  return repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
}

export function totalForks(repos: readonly GithubRepo[]): number {
  return repos.reduce((sum, repo) => sum + repo.forks_count, 0);
}

/** The most starred repositories that have at least one star. */
export function topStarred(repos: readonly GithubRepo[], limit: number): GithubRepo[] {
  return repos
    .filter((repo) => repo.stargazers_count > 0)
    .sort(COMPARATORS.stars)
    .slice(0, limit);
}
