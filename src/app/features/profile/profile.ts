import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { forkJoin, switchMap } from 'rxjs';
import { GithubRepo, GithubUser } from '../../core/models/github.models';
import { LOADING, LoadState, loadState } from '../../core/models/load-state';
import { GithubApiService } from '../../core/services/github-api.service';
import { LanguageChart } from '../../shared/charts/language-chart';
import { StarsChart } from '../../shared/charts/stars-chart';
import { ErrorState } from '../../shared/error-state/error-state';
import { languageCounts, topStarred, totalStars } from '../../shared/repo-utils';
import { Skeleton } from '../../shared/skeleton/skeleton';
import { ProfileCard } from './profile-card';
import { RepoList } from './repo-list';

interface ProfileData {
  user: GithubUser;
  repos: GithubRepo[];
}

@Component({
  selector: 'app-profile',
  imports: [ProfileCard, RepoList, LanguageChart, StarsChart, ErrorState, Skeleton],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Profile {
  private readonly api = inject(GithubApiService);

  /** Comes from the route (`/user/:username`) thanks to withComponentInputBinding(). */
  readonly username = input.required<string>();

  private readonly attempt = signal(0);

  /**
   * Signal -> Observable -> Signal: whenever the username changes (or the user
   * clicks "Try again") a new request starts and the old one is cancelled.
   */
  protected readonly state = toSignal(
    toObservable(computed(() => ({ name: this.username(), attempt: this.attempt() }))).pipe(
      switchMap(({ name }) =>
        loadState(forkJoin({ user: this.api.getUser(name), repos: this.api.getRepos(name) })),
      ),
    ),
    { initialValue: LOADING as LoadState<ProfileData> },
  );

  protected readonly summary = computed(() => {
    const current = this.state();
    if (current.status !== 'success') {
      return null;
    }
    const { repos } = current.data;
    return {
      totalStars: totalStars(repos),
      languages: languageCounts(repos),
      topRepos: topStarred(repos, 8),
    };
  });

  protected retry(): void {
    this.attempt.update((count) => count + 1);
  }
}
