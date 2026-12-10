import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'devpulse-theme';

/** Holds the light/dark theme as a signal and mirrors it to <html data-theme>. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly doc = inject(DOCUMENT);
  private readonly current = signal<Theme>(this.readInitialTheme());

  readonly theme = this.current.asReadonly();

  constructor() {
    this.applyToDocument(this.current());
  }

  toggle(): void {
    const next: Theme = this.current() === 'dark' ? 'light' : 'dark';
    this.applyToDocument(next); // set the attribute first so charts read the new CSS variables
    this.current.set(next);
    try {
      this.doc.defaultView?.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage can be blocked (private mode); the theme still works for this visit.
    }
  }

  private applyToDocument(theme: Theme): void {
    this.doc.documentElement.dataset['theme'] = theme;
  }

  private readInitialTheme(): Theme {
    try {
      const stored = this.doc.defaultView?.localStorage.getItem(STORAGE_KEY);
      if (stored === 'light' || stored === 'dark') {
        return stored;
      }
    } catch {
      // ignore and fall back to the OS preference
    }
    const prefersDark = this.doc.defaultView?.matchMedia?.('(prefers-color-scheme: dark)').matches;
    return prefersDark ? 'dark' : 'light';
  }
}
