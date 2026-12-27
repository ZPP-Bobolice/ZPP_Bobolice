import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { LucideDynamicIcon, type LucideIconData } from '@lucide/angular';
import {
  Archive,
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Info,
  Mail,
  MapPin,
  Maximize2,
  Menu,
  Minus,
  Plus,
  X,
  type IconNode,
} from 'lucide';

/**
 * Lucide removed brand logos from its set, so the Facebook mark keeps the
 * stroke drawing it had before (from Feather, MIT), in Lucide's icon format.
 */
const FACEBOOK: IconNode = [
  ['path', { d: 'M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z' }],
];

/**
 * The icons the site uses, by design-system name. The shapes come from the
 * `lucide` package (plain data, one module per icon, so only these reach the
 * bundle) and are drawn by `@lucide/angular`'s single dynamic icon component.
 * Importing the per-icon Angular components instead would add a compiled copy
 * of Lucide's template for every icon. Swapping an icon is a one-line change.
 */
const ICONS = {
  download: Download,
  mail: Mail,
  facebook: FACEBOOK,
  'chevron-down': ChevronDown,
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  close: X,
  expand: Maximize2,
  menu: Menu,
  minus: Minus,
  plus: Plus,
  file: FileText,
  archive: Archive,
  'map-pin': MapPin,
  'arrow-left': ArrowLeft,
  info: Info,
} as const satisfies Record<string, IconNode>;

export type IconName = keyof typeof ICONS;

/**
 * Decorative by default (`aria-hidden`). Pass `label` only when the icon is
 * the sole content of a control and conveys meaning on its own; the control
 * itself should usually carry the name instead.
 */
@Component({
  selector: 'ui-icon',
  imports: [LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg
      [lucideIcon]="icon()"
      focusable="false"
      [attr.role]="label() ? 'img' : null"
      [attr.aria-label]="label() || null"
      [aria-hidden]="!label()"
    ></svg>
  `,
  styles: `
    :host {
      display: inline-flex;
      flex: none;
      inline-size: var(--icon-size, 1.25em);
      block-size: var(--icon-size, 1.25em);
    }
    svg {
      inline-size: 100%;
      block-size: 100%;
    }
  `,
})
export class Icon {
  readonly name = input.required<IconName>();
  readonly label = input<string>();
  protected readonly icon = computed<LucideIconData>(() => ({
    name: this.name(),
    node: ICONS[this.name()],
  }));
}
