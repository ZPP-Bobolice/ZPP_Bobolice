import { ImageKey } from '../../generated/image-manifest';

export interface GalleryItem {
  readonly image: ImageKey;
  /** Short visible caption. */
  readonly caption: string;
  /** Text alternative describing what the picture shows (WCAG 1.1.1). */
  readonly alt: string;
}

/**
 * Gallery content in display order. To add a photo: put the original in
 * src/images/gallery, run `npm run images`, then add an entry here with a
 * caption and a description written for someone who cannot see the image.
 */
export const GALLERY_ITEMS: readonly GalleryItem[] = [
  {
    image: 'gallery/03',
    caption: $localize`:@@gallery.03.caption:Wieża zegarowa pałacu`,
    alt: $localize`:@@gallery.03.alt:Wieża pałacu z zegarem i baniastym hełmem, widziana z dziedzińca na tle błękitnego nieba.`,
  },
  {
    image: 'gallery/04',
    caption: $localize`:@@gallery.04.caption:Dawne napisy na ścianie`,
    alt: $localize`:@@gallery.04.alt:Fragment spękanego tynku z napisami wykonanymi zieloną farbą, wśród nich data 1914.`,
  },
  {
    image: 'gallery/05',
    caption: $localize`:@@gallery.05.caption:Tarcza zegara`,
    alt: $localize`:@@gallery.05.alt:Drewniana tarcza zegara z rzymskimi cyframi i złoconymi wskazówkami.`,
  },
  {
    image: 'gallery/06',
    caption: $localize`:@@gallery.06.caption:Park pałacowy latem`,
    alt: $localize`:@@gallery.06.alt:Rozłożyste drzewa liściaste i trawnik w parku pałacowym w słoneczny dzień.`,
  },
  {
    image: 'gallery/07',
    caption: $localize`:@@gallery.07.caption:Figura w parku`,
    alt: $localize`:@@gallery.07.alt:Kamienna kolumna zwieńczona rzeźbą, stojąca pośród starych drzew w parku.`,
  },
  {
    image: 'gallery/08',
    caption: $localize`:@@gallery.08.caption:Park jesienią`,
    alt: $localize`:@@gallery.08.alt:Park pałacowy jesienią – drzewa o pomarańczowych i czerwonych liściach, w tle mgła.`,
  },
  {
    image: 'gallery/09',
    caption: $localize`:@@gallery.09.caption:Aleja starych drzew`,
    alt: $localize`:@@gallery.09.alt:Wąska ścieżka biegnąca aleją starych drzew o grubych, rozgałęzionych pniach.`,
  },
  {
    image: 'gallery/10',
    caption: $localize`:@@gallery.10.caption:Dachy i wieża pałacu`,
    alt: $localize`:@@gallery.10.alt:Dachy pałacu kryte czerwoną dachówką i fragment jasnej wieży, widok z bliska.`,
  },
  {
    image: 'gallery/11',
    caption: $localize`:@@gallery.11.caption:Pałac od strony drogi`,
    alt: $localize`:@@gallery.11.alt:Pałac z wieżą widziany zza kamiennego muru przy drodze, otoczony jesiennymi drzewami.`,
  },
  {
    image: 'gallery/13',
    caption: $localize`:@@gallery.13.caption:Pałac na archiwalnej fotografii`,
    alt: $localize`:@@gallery.13.alt:Czarno-biała fotografia fasady pałacu z wieżą; na pierwszym planie dwie kamienne kolumny z figurami.`,
  },
  {
    image: 'gallery/14',
    caption: $localize`:@@gallery.14.caption:Pocztówka „Schräbsdorf bei Frankenstein”`,
    alt: $localize`:@@gallery.14.alt:Archiwalna czarno-biała pocztówka z frontem pałacu i podjazdem, podpisana po niemiecku „Schräbsdorf bei Frankenstein – Schloß”.`,
  },
  {
    image: 'gallery/15',
    caption: $localize`:@@gallery.15.caption:Pocztówka „Gruss aus Schräbsdorf” z 1899 r.`,
    alt: $localize`:@@gallery.15.alt:Kolorowa litografia pocztowa z widokami pałacu, zabudowań folwarku i kościoła oraz odręcznym pozdrowieniem w języku niemieckim.`,
  },
  {
    image: 'gallery/16',
    caption: $localize`:@@gallery.16.caption:Pocztówka „Kaubitz – Schloß Schrebsdorf”`,
    alt: $localize`:@@gallery.16.alt:Kolorowa pocztówka z fasadą pałacu o trzech szczytach i czerwonym dachu.`,
  },
  {
    image: 'gallery/17',
    caption: $localize`:@@gallery.17.caption:Rycina z widokiem pałacu i ogrodu`,
    alt: $localize`:@@gallery.17.alt:Kolorowa rycina: pałac z wieżą, zabudowania gospodarcze i ogród z kwitnącymi rabatami, w ramie z gałęzi drzew.`,
  },
  {
    image: 'gallery/18',
    caption: $localize`:@@gallery.18.caption:Pocztówka „Schloss Schräbsdorf”`,
    alt: $localize`:@@gallery.18.alt:Czarno-biała pocztówka z pałacem widocznym zza drzew, podpisana „Schloss Schräbsdorf”.`,
  },
  {
    image: 'gallery/19',
    caption: $localize`:@@gallery.19.caption:Zespół pałacowy z lotu ptaka`,
    alt: $localize`:@@gallery.19.alt:Barwna rycina z lotu ptaka przedstawiająca pałac, ogrody, zabudowania folwarku i okoliczne pola.`,
  },
  {
    image: 'gallery/20',
    caption: $localize`:@@gallery.20.caption:Archiwalne zdjęcie pałacu`,
    alt: $localize`:@@gallery.20.alt:Mała, wyblakła fotografia pałacu z wieżą, podpisana „Schräbsdorf”.`,
  },
  {
    image: 'gallery/02',
    caption: $localize`:@@gallery.02.caption:Europejskie Dni Dziedzictwa – pokaz dokumentacji cyfrowej`,
    alt: $localize`:@@gallery.02.alt:Stół w sali pałacu z dronem, laptopem, projektorem i skanerem; obok plansza Europejskich Dni Dziedzictwa.`,
  },
];
