import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Home } from './home';

describe('Home', () => {
  let fixture: ComponentFixture<Home>;
  let router: Router;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
  });

  const root = () => fixture.nativeElement as HTMLElement;

  function type(value: string): void {
    const input = root().querySelector('input') as HTMLInputElement;
    input.value = value;
    input.dispatchEvent(new Event('input'));
  }

  function submit(): void {
    root().querySelector('form')?.dispatchEvent(new Event('submit', { cancelable: true }));
  }

  const errorText = () => root().querySelector('.error')?.textContent?.trim();

  it('asks for a username when the form is submitted empty', async () => {
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    submit();
    await fixture.whenStable();

    expect(errorText()).toBe('Enter a GitHub username.');
    expect(navigate).not.toHaveBeenCalled();
  });

  it('rejects usernames GitHub would not allow', async () => {
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    type('-bad-name-');
    submit();
    await fixture.whenStable();

    expect(errorText()).toContain('letters, numbers');
    expect(root().querySelector('input')?.getAttribute('aria-invalid')).toBe('true');
    expect(navigate).not.toHaveBeenCalled();
  });

  it('opens the profile page for a valid username', async () => {
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    type('  @octocat ');
    submit();

    expect(navigate).toHaveBeenCalledWith(['/user', 'octocat']);
  });

  it('offers example users', () => {
    expect(root().querySelectorAll('.examples a').length).toBeGreaterThan(0);
  });
});
