import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { catchError, debounceTime, distinctUntilChanged, map, of, switchMap } from 'rxjs';
import { UserSearchItem } from '../../core/models/github.models';
import { FavoritesService } from '../../core/services/favorites.service';
import { GithubApiService } from '../../core/services/github-api.service';
import { githubUsernameValidator, normalizeUsername } from '../../shared/validators';

@Component({
  selector: 'app-home',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  private readonly router = inject(Router);
  private readonly api = inject(GithubApiService);
  protected readonly favorites = inject(FavoritesService);

  protected readonly examples = ['torvalds', 'gaearon', 'sindresorhus', 'addyosmani'];

  protected readonly username = new FormControl('', {
    nonNullable: true,
    validators: [githubUsernameValidator],
  });

  private readonly submitted = signal(false);

  /**
   * Autocomplete: wait 400ms after typing stops, ignore repeats, and cancel the
   * previous request when a newer one starts (switchMap).
   */
  protected readonly suggestions = toSignal(
    this.username.valueChanges.pipe(
      debounceTime(400),
      map((value) => normalizeUsername(value)),
      distinctUntilChanged(),
      switchMap((value) =>
        value.length < 2 || this.username.invalid
          ? of<UserSearchItem[]>([])
          : this.api.searchUsers(value).pipe(catchError(() => of<UserSearchItem[]>([]))),
      ),
    ),
    { initialValue: [] as UserSearchItem[] },
  );

  protected errorMessage(): string | null {
    if (!this.username.invalid || !(this.username.dirty || this.submitted())) {
      return null;
    }
    return this.username.hasError('required')
      ? 'Enter a GitHub username.'
      : 'Usernames use letters, numbers and single hyphens, up to 39 characters.';
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.submitted.set(true);
    if (this.username.invalid) {
      return;
    }
    void this.router.navigate(['/user', normalizeUsername(this.username.value)]);
  }
}
