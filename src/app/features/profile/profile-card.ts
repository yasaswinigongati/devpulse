import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { GithubUser } from '../../core/models/github.models';
import { FavoritesService } from '../../core/services/favorites.service';
import { CompactNumberPipe } from '../../shared/pipes/compact-number.pipe';

@Component({
  selector: 'app-profile-card',
  imports: [DatePipe, DecimalPipe, CompactNumberPipe],
  templateUrl: './profile-card.html',
  styleUrl: './profile-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileCard {
  readonly user = input.required<GithubUser>();
  /** Stars across the repositories that were loaded. */
  readonly totalStars = input.required<number>();

  private readonly favorites = inject(FavoritesService);

  protected readonly isFavorite = computed(() => this.favorites.isFavorite(this.user().login));

  protected readonly blogUrl = computed(() => {
    const blog = this.user().blog?.trim();
    if (!blog) {
      return null;
    }
    return /^https?:\/\//i.test(blog) ? blog : `https://${blog}`;
  });

  protected toggleFavorite(): void {
    const user = this.user();
    this.favorites.toggle({ login: user.login, avatarUrl: user.avatar_url, name: user.name });
  }
}
