import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component, input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { makeRepo, makeUser } from '../../../testing/fixtures';
import { errorInterceptor } from '../../core/interceptors/error.interceptor';
import { GithubRepo } from '../../core/models/github.models';
import { LanguageChart } from '../../shared/charts/language-chart';
import { StarsChart } from '../../shared/charts/stars-chart';
import { Profile } from './profile';

// Chart.js needs a real <canvas>, which jsdom does not have, so the tests use light stand-ins.
@Component({ selector: 'app-language-chart', template: '<div data-test="language-chart"></div>' })
class FakeLanguageChart {
  readonly languages = input<unknown>();
}

@Component({ selector: 'app-stars-chart', template: '<div data-test="stars-chart"></div>' })
class FakeStarsChart {
  readonly repos = input<unknown>();
}

const USER_URL = 'https://api.github.com/users/octocat';

describe('Profile', () => {
  let http: HttpTestingController;
  let fixture: ComponentFixture<Profile>;

  const repos: GithubRepo[] = [
    makeRepo({ name: 'alpha', language: 'TypeScript', stargazers_count: 40 }),
    makeRepo({ name: 'beta', language: 'Python', stargazers_count: 2 }),
    makeRepo({ name: 'gamma', language: 'TypeScript', stargazers_count: 0 }),
  ];

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Profile],
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
      ],
    })
      .overrideComponent(Profile, {
        remove: { imports: [LanguageChart, StarsChart] },
        add: { imports: [FakeLanguageChart, FakeStarsChart] },
      })
      .compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Profile);
    fixture.componentRef.setInput('username', 'octocat');
    fixture.detectChanges();
    await fixture.whenStable();
  });

  const root = () => fixture.nativeElement as HTMLElement;
  const repoNames = () =>
    [...root().querySelectorAll('.repo .name')].map((el) => el.textContent?.trim());

  async function loadProfile(): Promise<void> {
    http.expectOne(USER_URL).flush(makeUser({ public_repos: repos.length }));
    http.expectOne((req) => req.url === `${USER_URL}/repos`).flush(repos);
    await fixture.whenStable();
  }

  it('shows a loading placeholder until the data arrives', () => {
    expect(root().querySelector('[role="status"]')).toBeTruthy();
    expect(root().querySelector('app-profile-card')).toBeNull();
  });

  it('renders the profile, totals and repositories', async () => {
    await loadProfile();

    expect(root().querySelector('h1')?.textContent).toContain('The Octocat');
    expect(root().textContent).toContain('Stars earned');
    expect(root().querySelector('[data-test="language-chart"]')).toBeTruthy();
    expect(repoNames()).toEqual(['alpha', 'beta', 'gamma'].sort());
  });

  it('filters repositories as the user types', async () => {
    await loadProfile();

    const search = root().querySelector('#repo-search') as HTMLInputElement;
    search.value = 'bet';
    search.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(repoNames()).toEqual(['beta']);
    expect(root().querySelector('.summary')?.textContent).toContain('Showing 1 of 1');
  });

  it('saves a developer from the profile card', async () => {
    await loadProfile();

    const button = root().querySelector('.title-row button') as HTMLButtonElement;
    button.click();
    await fixture.whenStable();

    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(JSON.parse(localStorage.getItem('devpulse-favorites') ?? '[]')).toHaveLength(1);
  });

  it('explains when the user does not exist', async () => {
    http.expectOne(USER_URL).flush('Not Found', { status: 404, statusText: 'Not Found' });
    await fixture.whenStable();

    const alert = root().querySelector('[role="alert"]');
    expect(alert?.textContent).toContain('There is no GitHub user named “octocat”.');
    expect(alert?.textContent).not.toContain('Try again');
  });

  it('offers a retry after a rate-limit error', async () => {
    http.expectOne(USER_URL).flush('Forbidden', {
      status: 403,
      statusText: 'Forbidden',
      headers: { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '1800000000' },
    });
    await fixture.whenStable();

    const alert = root().querySelector('[role="alert"]');
    expect(alert?.textContent).toContain('GitHub rate limit reached');

    (alert?.querySelector('button') as HTMLButtonElement).click();
    fixture.detectChanges();
    await fixture.whenStable();

    // The retry starts a brand-new request.
    expect(http.match(USER_URL).length).toBe(1);
  });
});
