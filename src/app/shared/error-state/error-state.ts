import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiError, ApiErrorKind } from '../../core/models/api-error';

const TITLES: Record<ApiErrorKind, string> = {
  'not-found': 'Nothing found',
  'rate-limit': 'GitHub rate limit reached',
  network: "You seem to be offline",
  unknown: 'Something went wrong',
};

/** One friendly place that explains every kind of API failure and offers a way out. */
@Component({
  selector: 'app-error-state',
  imports: [RouterLink, DatePipe],
  template: `
    <section class="card state" role="alert">
      <h2>{{ title() }}</h2>
      <p class="muted">{{ message() ?? error().message }}</p>

      @if (error().resetAt; as resetAt) {
        <p class="muted">You can try again around {{ resetAt | date: 'shortTime' }}.</p>
      }

      <div class="actions">
        @if (error().kind !== 'not-found') {
          <button type="button" class="btn btn-primary" (click)="retry.emit()">Try again</button>
        }
        <a class="btn" routerLink="/">Back to search</a>
      </div>
    </section>
  `,
  styles: `
    .state {
      display: grid;
      gap: 0.6rem;
      max-width: 36rem;
      margin: 3rem auto;
      text-align: center;
      border-color: var(--danger);
      background: linear-gradient(var(--danger-soft), var(--danger-soft)), var(--surface);
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.6rem;
      justify-content: center;
      margin-top: 0.6rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ErrorState {
  readonly error = input.required<ApiError>();
  /** Optional replacement for the generic message (e.g. "No user named x"). */
  readonly message = input<string | null>(null);
  readonly retry = output<void>();

  protected readonly title = computed(() => TITLES[this.error().kind]);
}
