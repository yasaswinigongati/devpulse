import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { Chart } from 'chart.js';
import { GithubRepo } from '../../core/models/github.models';
import { ThemeService } from '../../core/services/theme.service';
import { readChartColors } from './chart-theme';

/** Horizontal bar chart: stars for the most popular repositories. */
@Component({
  selector: 'app-stars-chart',
  template: `<div class="wrap">
    <canvas #canvas role="img" [attr.aria-label]="description()"></canvas>
  </div>`,
  styles: `
    .wrap {
      position: relative;
      height: 270px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StarsChart {
  readonly repos = input.required<GithubRepo[]>();

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly theme = inject(ThemeService);
  private readonly doc = inject(DOCUMENT);

  protected readonly description = computed(
    () =>
      'Bar chart of stars per repository: ' +
      this.repos()
        .map((repo) => `${repo.name} ${repo.stargazers_count}`)
        .join(', '),
  );

  constructor() {
    afterRenderEffect((onCleanup) => {
      this.theme.theme();
      const repos = this.repos();
      const colors = readChartColors(this.doc);

      const chart = new Chart(this.canvas().nativeElement, {
        type: 'bar',
        data: {
          labels: repos.map((repo) => repo.name),
          datasets: [
            {
              label: 'Stars',
              data: repos.map((repo) => repo.stargazers_count),
              backgroundColor: colors.accent,
              borderRadius: 6,
              maxBarThickness: 22,
            },
          ],
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: {
              beginAtZero: true,
              ticks: { color: colors.text, precision: 0 },
              grid: { color: colors.grid },
            },
            y: {
              ticks: { color: colors.text },
              grid: { display: false },
            },
          },
        },
      });

      onCleanup(() => chart.destroy());
    });
  }
}
