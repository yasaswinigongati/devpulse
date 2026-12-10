import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** A shimmering placeholder block shown while data loads. */
@Component({
  selector: 'app-skeleton',
  template: `<span
    class="block"
    aria-hidden="true"
    [style.width]="width()"
    [style.height]="height()"
    [style.border-radius]="radius()"
  ></span>`,
  styles: `
    :host {
      display: block;
    }
    .block {
      display: block;
      background: linear-gradient(
        90deg,
        var(--surface-2) 25%,
        color-mix(in srgb, var(--surface-2) 60%, var(--surface)) 50%,
        var(--surface-2) 75%
      );
      background-size: 200% 100%;
      animation: shimmer 1.4s linear infinite;
    }
    @keyframes shimmer {
      from {
        background-position: 200% 0;
      }
      to {
        background-position: -200% 0;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Skeleton {
  readonly width = input('100%');
  readonly height = input('1rem');
  readonly radius = input('8px');
}
