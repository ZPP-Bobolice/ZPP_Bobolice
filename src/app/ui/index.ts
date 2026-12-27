/**
 * @zpp/ui — the site's component library.
 *
 * Presentational, stateless building blocks that only consume design tokens
 * (src/styles/tokens.css). Feature code imports from '@zpp/ui', never from
 * individual files, so the library can later be extracted into its own
 * package without touching consumers. See docs/design-system.md.
 */
export { Button, type ButtonVariant } from './button';
export { Card } from './card';
export { FileSizePipe, formatFileSize } from './file-size.pipe';
export { Icon, type IconName } from './icon';
export { Page } from './page';
export { Prose } from './prose';
export { Section, type SectionLayout } from './section';
export { SkipLink } from './skip-link';
export { Spinner } from './spinner';
export { Splash } from './splash';
