import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { errorInterceptor } from '../interceptors/error.interceptor';
import { ApiError } from '../models/api-error';
import { GithubApiService } from './github-api.service';

const USER_URL = 'https://api.github.com/users/octocat';

describe('GithubApiService', () => {
  let api: GithubApiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    api = TestBed.inject(GithubApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('requests the user endpoint', () => {
    let login = '';
    api.getUser('octocat').subscribe((user) => (login = user.login));

    const request = http.expectOne(USER_URL);
    expect(request.request.method).toBe('GET');
    request.flush({ login: 'octocat' });

    expect(login).toBe('octocat');
  });

  it('asks for 100 repositories sorted by last update', () => {
    api.getRepos('octocat').subscribe();

    const request = http.expectOne((req) => req.url === `${USER_URL}/repos`);
    expect(request.request.params.get('per_page')).toBe('100');
    expect(request.request.params.get('sort')).toBe('updated');
    request.flush([]);
  });

  it('serves repeated calls from the cache, ignoring username case', () => {
    api.getUser('octocat').subscribe();
    http.expectOne(USER_URL).flush({ login: 'octocat' });

    let login = '';
    api.getUser('OctoCat').subscribe((user) => (login = user.login));

    http.expectNone(USER_URL);
    expect(login).toBe('octocat');
  });

  it('shares one request between simultaneous subscribers', () => {
    api.getUser('octocat').subscribe();
    api.getUser('octocat').subscribe();

    http.expectOne(USER_URL).flush({ login: 'octocat' });
  });

  it('turns failures into friendly errors and does not cache them', () => {
    let error: ApiError | undefined;
    api.getUser('octocat').subscribe({ error: (e: ApiError) => (error = e) });
    http.expectOne(USER_URL).flush('Not Found', { status: 404, statusText: 'Not Found' });

    expect(error?.kind).toBe('not-found');

    // A retry must hit the network again.
    api.getUser('octocat').subscribe();
    http.expectOne(USER_URL).flush({ login: 'octocat' });
  });

  it('returns null when a repository has no README', () => {
    let readme: string | null = 'unset';
    api.getReadme('octocat', 'hello').subscribe((text) => (readme = text));

    http
      .expectOne('https://api.github.com/repos/octocat/hello/readme')
      .flush('Not Found', { status: 404, statusText: 'Not Found' });

    expect(readme).toBeNull();
  });

  it('returns the matching users from a search', () => {
    let logins: string[] = [];
    api.searchUsers('octo').subscribe((items) => (logins = items.map((item) => item.login)));

    const request = http.expectOne((req) => req.url === 'https://api.github.com/search/users');
    expect(request.request.params.get('q')).toBe('octo in:login');
    request.flush({ total_count: 1, items: [{ login: 'octocat', id: 1, avatar_url: '', html_url: '' }] });

    expect(logins).toEqual(['octocat']);
  });
});
