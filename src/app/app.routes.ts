import { ActivatedRouteSnapshot, Routes } from '@angular/router';

/** Every page is lazy loaded, so the first download stays small. */
export const routes: Routes = [
  {
    path: '',
    title: 'DevPulse · GitHub developer dashboard',
    loadComponent: () => import('./features/home/home').then((m) => m.Home),
  },
  {
    path: 'user/:username',
    title: (route: ActivatedRouteSnapshot) => `${route.paramMap.get('username')} · DevPulse`,
    loadComponent: () => import('./features/profile/profile').then((m) => m.Profile),
  },
  {
    path: 'user/:username/repo/:repo',
    title: (route: ActivatedRouteSnapshot) =>
      `${route.paramMap.get('username')}/${route.paramMap.get('repo')} · DevPulse`,
    loadComponent: () => import('./features/repo-detail/repo-detail').then((m) => m.RepoDetail),
  },
  {
    path: 'compare',
    title: 'Compare developers · DevPulse',
    loadComponent: () => import('./features/compare/compare').then((m) => m.Compare),
  },
  {
    path: '**',
    title: 'Page not found · DevPulse',
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
  },
];
