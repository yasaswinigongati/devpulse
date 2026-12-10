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
import { ThemeService } from '../../core/services/theme.service';
import { chartColor } from '../language-colors';
import { LanguageCount } from '../repo-utils';
import { readChartColors } from './chart-theme';

/** Doughnut chart: how many repositories use each language. */
@Component({
  selector: 'app-language-chart',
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
export class LanguageChart {
  readonly languages = input.required<LanguageCount[]>();

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly theme = inject(ThemeService);
  private readonly doc = inject(DOCUMENT);

  protected readonly description = computed(
    () =>
      'Doughnut chart of repositories per language: ' +
      this.languages()
        .map((item) => `${item.language} ${item.count}`)
        .join(', '),
  );

  constructor() {
    // Runs after the canvas exists, and again whenever the data or theme changes.
    afterRenderEffect((onCleanup) => {
      this.theme.theme();
      const items = this.languages();
      const colors = readChartColors(this.doc);

      const chart = new Chart(this.canvas().nativeElement, {
        type: 'doughnut',
        data: {
          labels: items.map((item) => item.language),
          datasets: [
            {
              data: items.map((item) => item.count),
              backgroundColor: items.map((item, index) => chartColor(item.language, index)),
              borderColor: colors.surface,
              borderWidth: 2,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '62%',
          plugins: {
            legend: {
              position: 'bottom',
              labels: { color: colors.text, usePointStyle: true, boxWidth: 8, padding: 14 },
            },
          },
        },
      });

      onCleanup(() => chart.destroy());
    });
  }
}
