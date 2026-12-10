/** Subset of the GitHub REST API response shapes that DevPulse uses. */

export interface GithubUser {
  login: string;
  id: number;
  avatar_url: string;
  html_url: string;
  name: string | null;
  company: string | null;
  blog: string | null;
  location: string | null;
  bio: string | null;
  twitter_username: string | null;
  public_repos: number;
  public_gists: number;
  followers: number;
  following: number;
  created_at: string;
}

export interface GithubRepo {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  fork: boolean;
  archived: boolean;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  watchers_count: number;
  open_issues_count: number;
  topics?: string[];
  homepage: string | null;
  license: { name: string; spdx_id: string } | null;
  default_branch: string;
  created_at: string;
  updated_at: string;
  pushed_at: string;
  owner: { login: string; avatar_url: string };
}

/** Language name -> number of bytes of code written in it. */
export type RepoLanguages = Record<string, number>;

export interface UserSearchItem {
  login: string;
  id: number;
  avatar_url: string;
  html_url: string;
}

export interface UserSearchResponse {
  total_count: number;
  items: UserSearchItem[];
}
