import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Splash } from './splash';

@Component({
  imports: [Splash],
  template: `<ui-splash><span class="logo">Logo</span></ui-splash>`,
})
class Host {}

describe('Splash', () => {
  it('is hidden from assistive technology and projects its content', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const splash: HTMLElement = fixture.nativeElement.querySelector('ui-splash');
    expect(splash.getAttribute('aria-hidden')).toBe('true');
    expect(splash.querySelector('.logo')?.textContent).toBe('Logo');
    expect(splash.querySelector('a, button, [tabindex]')).toBeNull();
  });
});
