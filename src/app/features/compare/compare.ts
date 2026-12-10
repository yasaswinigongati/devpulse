import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, map, of, switchMap } from 'rxjs';
import { GithubUser } from '../../core/models/github.models';
import { LOADING, LoadState, loadState } from '../../core/models/load-state';
import { FavoritesService } from '../../core/services/favorites.service';
import { GithubApiService } from '../../core/services/github-api.service';
import { ErrorState } from '../../shared/error-state/error-state';
import { Skeleton } from '../../shared/skeleton/skeleton';

interface Metric {
  label: string;
  value: (user: GithubUser) => number;
}

const METRICS: readonly Metric[] = [
  { label: 'Followers', value: (user) => user.followers },
  { label: 'Following', value: (user) => user.following },
  { label: 'Public repositories', value: (user) => user.public_repos },
  { label: 'Public gists', value: (user) => user.public_gists },
];

/** Side-by-side table of every saved developer. */
@Component({
  selector: 'app-compare',
  imports: [RouterLink, DatePipe, DecimalPipe, ErrorState, Skeleton],
  templateUrl: './compare.html',
  styleUrl: './compare.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Compare {
  private readonly api = inject(GithubApiService);
  protected readonly favorites = inject(FavoritesService);

  protected readonly metrics = METRICS;

  protected readonly state = toSignal(
    toObservable(this.favorites.items).pipe(
      switchMap((items) =>
        items.length === 0
          ? of<LoadState<GithubUser[]>>({ status: 'success', data: [] })
          : loadState(
              forkJoin(
                // One failing user should not hide everyone else.
                items.map((item) => this.api.getUser(item.login).pipe(catchError(() => of(null)))),
              ).pipe(map((users) => users.filter((user): user is GithubUser => user !== null))),
            ),
      ),
    ),
    { initialValue: LOADING as LoadState<GithubUser[]> },
  );

  /** Highlights the winner of a row, but only when the values actually differ. */
  protected isBest(metric: Metric, user: GithubUser, users: readonly GithubUser[]): boolean {
    if (users.length < 2) {
      return false;
    }
    const values = users.map(metric.value);
    const max = Math.max(...values);
    return metric.value(user) === max && values.some((value) => value !== max);
  }
}
