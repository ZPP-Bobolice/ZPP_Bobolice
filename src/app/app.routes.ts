import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./features/home/home.page').then((m) => m.HomePage),
    data: {
      description: $localize`:@@home.description:Fundacja Zespół Pałacowo-Parkowy w Bobolicach chroni i odnawia zabytkowy pałac i park w Bobolicach na Dolnym Śląsku. Misja, galeria i sprawozdania roczne.`,
    },
  },
  {
    path: 'polityka-prywatnosci',
    title: $localize`:@@privacy.title:Polityka prywatności`,
    loadComponent: () => import('./features/legal/privacy.page').then((m) => m.PrivacyPage),
    data: {
      description: $localize`:@@privacy.description:Jak Fundacja Pałac Bobolice przetwarza dane osobowe.`,
    },
  },
  {
    path: 'deklaracja-dostepnosci',
    title: $localize`:@@a11y.title:Deklaracja dostępności`,
    loadComponent: () =>
      import('./features/legal/accessibility.page').then((m) => m.AccessibilityPage),
    data: {
      description: $localize`:@@a11y.description:Deklaracja dostępności strony internetowej Fundacji Pałac Bobolice.`,
    },
  },
  {
    // Prerendered to 404.html (see scripts/postbuild.mjs).
    path: '404',
    title: $localize`:@@notFound.title:Nie znaleziono strony`,
    loadComponent: () => import('./features/not-found/not-found.page').then((m) => m.NotFoundPage),
  },
  {
    path: '**',
    title: $localize`:@@notFound.title:Nie znaleziono strony`,
    loadComponent: () => import('./features/not-found/not-found.page').then((m) => m.NotFoundPage),
  },
];
