import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Section } from './section';

@Component({
  imports: [Section],
  template: `<section ui-section id="misja" heading="Misja" [hideHeading]="hidden">Treść</section>`,
})
class Host {
  hidden = false;
}

describe('Section', () => {
  it('labels the section with its heading', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const section: HTMLElement = fixture.nativeElement.querySelector('section');
    const heading = section.querySelector('h2')!;

    expect(section.id).toBe('misja');
    expect(heading.id).toBe('misja-heading');
    expect(section.getAttribute('aria-labelledby')).toBe('misja-heading');
    expect(heading.textContent?.trim()).toBe('Misja');
  });

  it('can hide the heading visually while keeping it for assistive technology', async () => {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.hidden = true;
    await fixture.whenStable();
    const heading: HTMLElement = fixture.nativeElement.querySelector('h2');
    expect(heading.classList).toContain('visually-hidden');
  });
});
