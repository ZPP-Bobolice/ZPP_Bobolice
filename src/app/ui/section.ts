import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type SectionLayout = 'column' | 'bleed';

/**
 * A landmark-able page section with a heading wired up through
 * `aria-labelledby`.
 *
 * - `column` (default) places content in the offset reading column used
 *   throughout the site.
 * - `bleed` spans the full viewport width (gallery, map).
 *
 * Usage: `<section ui-section id="misja" heading="Misja" i18n-heading>…</section>`
 */
@Component({
  selector: 'section[ui-section]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[id]': 'id()',
    '[attr.aria-labelledby]': 'headingId()',
    '[class]': '"ui-section--" + layout()',
  },
  template: `
    <div class="ui-section__inner">
      <h2 class="ui-section__heading" [id]="headingId()" [class.visually-hidden]="hideHeading()">
        {{ heading() }}
      </h2>
      <ng-content />
    </div>
  `,
  styles: `
    :host {
      display: block;
      scroll-margin-top: var(--space-4);
    }
    :host(.ui-section--column) {
      padding-block: var(--space-section);
      padding-inline: var(--layout-gutter);
    }
    :host(.ui-section--column) .ui-section__inner {
      max-inline-size: var(--layout-content-max);
    }
    @media (min-width: 64rem) {
      :host(.ui-section--column) {
        padding-inline-start: calc(var(--layout-gutter) + var(--layout-aside));
      }
    }
  `,
})
export class Section {
  readonly id = input.required<string>();
  readonly heading = input.required<string>();
  readonly hideHeading = input(false);
  readonly layout = input<SectionLayout>('column');
  protected readonly headingId = computed(() => `${this.id()}-heading`);
}
