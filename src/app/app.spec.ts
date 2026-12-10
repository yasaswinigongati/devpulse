import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('renders the header, navigation and a skip link', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;

    expect(root.querySelector('.brand')?.textContent).toContain('DevPulse');
    expect(root.querySelector('nav[aria-label="Main"]')).toBeTruthy();
    expect(root.querySelector('a.skip-link')?.getAttribute('href')).toBe('#main');
  });

  it('switches the theme when the toggle is pressed', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const toggle = root.querySelector<HTMLButtonElement>('app-theme-toggle button');
    const before = document.documentElement.dataset['theme'];

    toggle?.click();
    await fixture.whenStable();

    expect(document.documentElement.dataset['theme']).not.toBe(before);
    expect(toggle?.getAttribute('aria-pressed')).toBe(String(before === 'light'));
  });
});
