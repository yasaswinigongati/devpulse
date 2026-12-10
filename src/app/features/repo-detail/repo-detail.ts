import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, of, switchMap } from 'rxjs';
import { GithubRepo, RepoLanguages } from '../../core/models/github.models';
import { LOADING, LoadState, loadState } from '../../core/models/load-state';
import { GithubApiService } from '../../core/services/github-api.service';
import { ErrorState } from '../../shared/error-state/error-state';
import { chartColor } from '../../shared/language-colors';
import { TimeAgoPipe } from '../../shared/pipes/time-ago.pipe';
import { Skeleton } from '../../shared/skeleton/skeleton';
import { languageShares } from '../../shared/repo-utils';

interface RepoDetailData {
  repo: GithubRepo;
  languages: RepoLanguages;
  readme: string | null;
}

const README_PREVIEW_LENGTH = 2500;

@Component({
  selector: 'app-repo-detail',
  imports: [RouterLink, DatePipe, DecimalPipe, TimeAgoPipe, ErrorState, Skeleton],
  templateUrl: './repo-detail.html',
  styleUrl: './repo-detail.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RepoDetail {
  private readonly api = inject(GithubApiService);

  readonly username = input.required<string>();
  readonly repo = input.required<string>();

  private readonly attempt = signal(0);

  protected readonly state = toSignal(
    toObservable(
      computed(() => ({ owner: this.username(), name: this.repo(), attempt: this.attempt() })),
    ).pipe(
      switchMap(({ owner, name }) =>
        loadState(
          forkJoin({
            repo: this.api.getRepo(owner, name),
            languages: this.api.getRepoLanguages(owner, name),
            // A missing or unreadable README should not break the whole page.
            readme: this.api.getReadme(owner, name).pipe(catchError(() => of(null))),
          }),
        ),
      ),
    ),
    { initialValue: LOADING as LoadState<RepoDetailData> },
  );

  protected readonly shares = computed(() => {
    const current = this.state();
    return current.status === 'success'
      ? languageShares(current.data.languages).map((share, index) => ({
          ...share,
          color: chartColor(share.language, index),
        }))
      : [];
  });

  protected readonly readmePreview = computed(() => {
    const current = this.state();
    if (current.status !== 'success' || !current.data.readme) {
      return null;
    }
    const text = current.data.readme.trim();
    return text.length > README_PREVIEW_LENGTH
      ? `${text.slice(0, README_PREVIEW_LENGTH).trimEnd()}\n…`
      : text;
  });

  protected retry(): void {
    this.attempt.update((count) => count + 1);
  }
}
