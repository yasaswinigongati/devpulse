import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <section class="card box">
      <p class="code">404</p>
      <h1>Page not found</h1>
      <p class="muted">That page doesn't exist. Let's get you back to searching.</p>
      <a class="btn btn-primary" routerLink="/">Go to search</a>
    </section>
  `,
  styles: `
    .box {
      display: grid;
      justify-items: center;
      gap: 0.6rem;
      max-width: 30rem;
      margin: 3rem auto;
      padding: 2.5rem 1.5rem;
      text-align: center;
    }
    .code {
      font-size: 3.5rem;
      font-weight: 800;
      line-height: 1;
      color: var(--accent);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFound {}
