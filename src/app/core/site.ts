/**
 * Facts about the foundation used across the site. Keep them here so contact
 * details, registry numbers and URLs are changed in exactly one place.
 */
export const SITE = {
  /** Public address of the production site, without a trailing slash. */
  url: 'https://zpp-bobolice.github.io/ZPP_Bobolice',
  name: $localize`:@@site.name:Fundacja Zespół Pałacowo-Parkowy w Bobolicach`,
  shortName: $localize`:@@site.shortName:Fundacja Pałac Bobolice`,
  email: 'zpp.bobolice@gmail.com',
  facebook: 'https://www.facebook.com/ZPP.BOBOLICE/',
  repository: 'https://github.com/ZPP-Bobolice/ZPP_Bobolice',
  registry: {
    krs: '0000747587',
    regon: '381279248',
    nip: '8871816648',
  },
  bankAccount: {
    bank: 'mBank',
    iban: '26 1140 2004 0000 3802 7805 4271',
  },
  correspondenceAddress: {
    street: 'ul. Mickiewicza 25/2',
    postalCode: '57-200',
    city: 'Ząbkowice Śląskie',
  },
  /** The palace itself (map marker). */
  location: {
    lat: 50.61789,
    lon: 16.84873,
  },
} as const;

/** Dates shown in the accessibility statement (ISO 8601). */
export const ACCESSIBILITY_STATEMENT = {
  /** First publication of the website. */
  published: '2020-05-23',
  /** Last significant update of the website (gallery and map). */
  updated: '2026-12-27',
  /** When the statement was prepared / last reviewed. */
  prepared: '2026-12-27',
} as const;
