import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GithubRepo } from '../../core/models/github.models';
import { languageColor } from '../../shared/language-colors';
import { CompactNumberPipe } from '../../shared/pipes/compact-number.pipe';
import { TimeAgoPipe } from '../../shared/pipes/time-ago.pipe';
import { SortKey, filterAndSortRepos, paginate } from '../../shared/repo-utils';

const PAGE_SIZE = 8;

const SORT_OPTIONS: readonly { value: SortKey; label: string }[] = [
  { value: 'updated', label: 'Recently updated' },
  { value: 'stars', label: 'Most stars' },
  { value: 'forks', label: 'Most forks' },
  { value: 'name', label: 'Name (A–Z)' },
];

/** Searchable, filterable, sortable and paginated list of repositories. */
@Component({
  selector: 'app-repo-list',
  imports: [RouterLink, CompactNumberPipe, TimeAgoPipe],
  templateUrl: './repo-list.html',
  styleUrl: './repo-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RepoList {
  readonly repos = input.required<GithubRepo[]>();
  readonly owner = input.required<string>();

  // Each piece of UI state is its own signal...
  protected readonly search = signal('');
  protected readonly language = signal('');
  protected readonly sort = signal<SortKey>('updated');
  protected readonly includeForks = signal(true);
  protected readonly page = signal(1);

  protected readonly sortOptions = SORT_OPTIONS;
  protected readonly languageColor = languageColor;

  // ...and everything else is derived with computed(), so it can never get out of sync.
  protected readonly languages = computed(() =>
    [...new Set(this.repos().map((repo) => repo.language).filter((l): l is string => !!l))].sort(),
  );

  protected readonly filtered = computed(() =>
    filterAndSortRepos(this.repos(), {
      search: this.search(),
      language: this.language(),
      sort: this.sort(),
      includeForks: this.includeForks(),
    }),
  );

  protected readonly pageData = computed(() => paginate(this.filtered(), this.page(), PAGE_SIZE));

  protected readonly hasActiveFilters = computed(
    () => !!this.search() || !!this.language() || !this.includeForks(),
  );

  protected onSearch(value: string): void {
    this.search.set(value);
    this.page.set(1);
  }

  protected onLanguage(value: string): void {
    this.language.set(value);
    this.page.set(1);
  }

  protected onSort(value: string): void {
    this.sort.set(SORT_OPTIONS.find((option) => option.value === value)?.value ?? 'updated');
    this.page.set(1);
  }

  protected onForks(checked: boolean): void {
    this.includeForks.set(checked);
    this.page.set(1);
  }

  protected goTo(page: number): void {
    this.page.set(page);
  }

  protected reset(): void {
    this.search.set('');
    this.language.set('');
    this.includeForks.set(true);
    this.page.set(1);
  }
}
