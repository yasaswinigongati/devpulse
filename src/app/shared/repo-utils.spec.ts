import { makeRepo } from '../../testing/fixtures';
import {
  RepoQuery,
  filterAndSortRepos,
  languageCounts,
  languageShares,
  paginate,
  topStarred,
  totalStars,
} from './repo-utils';

const ALL: RepoQuery = { search: '', language: '', sort: 'name', includeForks: true };

describe('filterAndSortRepos', () => {
  const repos = [
    makeRepo({ name: 'beta', language: 'TypeScript', stargazers_count: 5, description: 'Angular app' }),
    makeRepo({ name: 'alpha', language: 'Python', stargazers_count: 50, topics: ['machine-learning'] }),
    makeRepo({ name: 'gamma', language: 'TypeScript', stargazers_count: 20, fork: true }),
  ];

  it('searches names, descriptions and topics', () => {
    const names = (search: string) =>
      filterAndSortRepos(repos, { ...ALL, search }).map((repo) => repo.name);

    expect(names('BET')).toEqual(['beta']);
    expect(names('angular')).toEqual(['beta']);
    expect(names('machine')).toEqual(['alpha']);
  });

  it('filters by language and can hide forks', () => {
    expect(
      filterAndSortRepos(repos, { ...ALL, language: 'TypeScript', includeForks: false }).map(
        (repo) => repo.name,
      ),
    ).toEqual(['beta']);
  });

  it('sorts by stars (high to low) and by name (A to Z)', () => {
    expect(filterAndSortRepos(repos, { ...ALL, sort: 'stars' }).map((r) => r.name)).toEqual([
      'alpha',
      'gamma',
      'beta',
    ]);
    expect(filterAndSortRepos(repos, { ...ALL, sort: 'name' }).map((r) => r.name)).toEqual([
      'alpha',
      'beta',
      'gamma',
    ]);
  });

  it('sorts by most recently updated first', () => {
    const list = [
      makeRepo({ name: 'old', updated_at: '2020-01-01T00:00:00Z' }),
      makeRepo({ name: 'new', updated_at: '2025-01-01T00:00:00Z' }),
    ];
    expect(filterAndSortRepos(list, { ...ALL, sort: 'updated' })[0].name).toBe('new');
  });

  it('never mutates the original array', () => {
    const before = repos.map((repo) => repo.name);
    filterAndSortRepos(repos, { ...ALL, sort: 'stars' });
    expect(repos.map((repo) => repo.name)).toEqual(before);
  });
});

describe('paginate', () => {
  const items = Array.from({ length: 10 }, (_, index) => index + 1);

  it('returns the requested slice and page info', () => {
    const page = paginate(items, 2, 4);
    expect(page.items).toEqual([5, 6, 7, 8]);
    expect(page.totalPages).toBe(3);
    expect(page.total).toBe(10);
  });

  it('clamps out-of-range pages', () => {
    expect(paginate(items, 99, 4).page).toBe(3);
    expect(paginate(items, 0, 4).page).toBe(1);
  });

  it('always has at least one page', () => {
    expect(paginate([], 1, 8).totalPages).toBe(1);
  });
});

describe('language helpers', () => {
  it('counts repositories per language and groups the tail as "Other"', () => {
    const repos = [
      makeRepo({ language: 'A' }),
      makeRepo({ language: 'A' }),
      makeRepo({ language: 'B' }),
      makeRepo({ language: 'C' }),
      makeRepo({ language: 'D' }),
      makeRepo({ language: null }),
    ];

    expect(languageCounts(repos, 2)).toEqual([
      { language: 'A', count: 2 },
      { language: 'B', count: 1 },
      { language: 'Other', count: 2 },
    ]);
  });

  it('turns bytes into percentages, largest first', () => {
    expect(languageShares({ HTML: 100, TypeScript: 300 })).toEqual([
      { language: 'TypeScript', bytes: 300, percent: 75 },
      { language: 'HTML', bytes: 100, percent: 25 },
    ]);
    expect(languageShares({})).toEqual([]);
  });
});

describe('star helpers', () => {
  const repos = [
    makeRepo({ name: 'a', stargazers_count: 3 }),
    makeRepo({ name: 'b', stargazers_count: 0 }),
    makeRepo({ name: 'c', stargazers_count: 10 }),
  ];

  it('adds up stars', () => {
    expect(totalStars(repos)).toBe(13);
  });

  it('lists the most starred repositories and skips unstarred ones', () => {
    expect(topStarred(repos, 5).map((repo) => repo.name)).toEqual(['c', 'a']);
    expect(topStarred(repos, 1).map((repo) => repo.name)).toEqual(['c']);
  });
});
