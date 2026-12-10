import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

describe('App', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  it('renders the skip link, landmarks and contact details', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;

    const skip = el.querySelector('ui-skip-link a');
    expect(skip?.getAttribute('href')).toBe('#main-content');
    expect(el.querySelector('main#main-content')).not.toBeNull();
    expect(el.querySelector('header nav')?.getAttribute('aria-label')).toBe('Główna');
    expect(el.querySelector('footer#kontakt')?.textContent).toContain('0000747587');
  });
});
