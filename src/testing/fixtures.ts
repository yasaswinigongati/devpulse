import { GithubRepo, GithubUser } from '../app/core/models/github.models';

let nextId = 1;

/** Builds a valid repository for tests; override only what the test cares about. */
export function makeRepo(overrides: Partial<GithubRepo> = {}): GithubRepo {
  const id = nextId++;
  return {
    id,
    name: `repo-${id}`,
    full_name: `octocat/repo-${id}`,
    html_url: `https://github.com/octocat/repo-${id}`,
    description: null,
    fork: false,
    archived: false,
    language: null,
    stargazers_count: 0,
    forks_count: 0,
    watchers_count: 0,
    open_issues_count: 0,
    topics: [],
    homepage: null,
    license: null,
    default_branch: 'main',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    pushed_at: '2024-01-01T00:00:00Z',
    owner: { login: 'octocat', avatar_url: 'https://example.test/a.png' },
    ...overrides,
  };
}

export function makeUser(overrides: Partial<GithubUser> = {}): GithubUser {
  return {
    login: 'octocat',
    id: 1,
    avatar_url: 'https://example.test/octocat.png',
    html_url: 'https://github.com/octocat',
    name: 'The Octocat',
    company: null,
    blog: null,
    location: 'Internet',
    bio: 'Loves open source.',
    twitter_username: null,
    public_repos: 3,
    public_gists: 1,
    followers: 1234,
    following: 5,
    created_at: '2011-01-25T18:44:36Z',
    ...overrides,
  };
}
