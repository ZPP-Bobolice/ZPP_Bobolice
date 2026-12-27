# ZPP Bobolice

[English](README.md) · **Polski**

Strona internetowa **Fundacji Zespół Pałacowo-Parkowy w Bobolicach**,
organizacji non-profit, która działa na rzecz renowacji, ochrony i promocji
zabytkowego zespołu pałacowo-parkowego w Bobolicach koło Ząbkowic Śląskich
(województwo dolnośląskie): <https://zpp-bobolice.github.io/ZPP_Bobolice/>.

Strona przedstawia misję fundacji, galerię zdjęć pałacu i jego historii,
sprawozdania roczne fundacji, dane kontaktowe, politykę prywatności i
deklarację dostępności. To statyczna, prerenderowana strona zbudowana w
**Angular 22**, hostowana na **GitHub Pages**, po polsku (gotowa na kolejne języki)
i dostępna zgodnie z **WCAG 2.2 AA**, co CI sprawdza przy każdej zmianie.

**Spis treści**

- [Aktualizacja treści](#aktualizacja-treści)
  - [Zdjęcia w galerii](#zdjęcia-w-galerii)
  - [Sprawozdania roczne](#sprawozdania-roczne)
- [Szybki start](#szybki-start)
- [Struktura projektu](#struktura-projektu)
- [Dalsza dokumentacja](#dalsza-dokumentacja)

## Aktualizacja treści

Dwie rzeczy, które zmieniają się najczęściej, są zapisane w zwykłych plikach
z danymi. Do ich edycji nie trzeba znać Angulara:

| Co                  | Plik z danymi                                            | Pliki                  |
| ------------------- | -------------------------------------------------------- | ---------------------- |
| Zdjęcia w galerii   | [`data/gallery/gallery.json`](data/gallery/gallery.json) | `data/gallery/photos/` |
| Sprawozdania roczne | [`data/reports/reports.json`](data/reports/reports.json) | `data/reports/`        |

Obok każdego pliku leży jego schemat, dzięki któremu edytory takie jak
VS Code podpowiadają pola i podkreślają błędy. `npm run verify` (uruchamiane
też przez CI przy każdym pull requeście) porównuje dane z plikami i mówi
dokładnie, co poprawić.

W obu przypadkach postępowanie jest takie samo:

1. Utwórz gałąź, wprowadź zmianę i uruchom `npm run verify`.
2. Aby zobaczyć zmianę przed publikacją, uruchom `npm start` i otwórz
   <http://localhost:4200>.
3. Otwórz pull request, poczekaj, aż test „Lint, test & build” zaświeci się na
   zielono, i scal zmiany. GitHub Actions opublikuje `master` w ciągu kilku
   minut.

Samą zmianę tekstu (podpisu, opisu, tytułu sprawozdania) można zrobić także
w edytorze na stronie GitHuba: otwórz plik JSON, kliknij ikonę ołówka i
wybierz „Create a new branch and start a pull request”.

### Zdjęcia w galerii

Zdjęcia pojawiają się w sekcji „Galeria” w kolejności, w jakiej są wpisane
w `gallery.json`.

**Dodawanie zdjęcia**

1. Nazwij plik małymi literami, cyframi i myślnikami, z końcówką `.jpg` lub
   `.png`, np. `palac-zima-2024.jpg`. Użyj największej wersji, jaką masz
   (najlepiej co najmniej 1920 px szerokości); zdjęcie nigdy nie jest
   powiększane.
2. Skopiuj je do `data/gallery/photos/`.
3. Dodaj wpis w `data/gallery/gallery.json` w miejscu, w którym zdjęcie ma
   się pojawić:
   ```json
   {
     "file": "palac-zima-2024.jpg",
     "title": "Pałac zimą",
     "alt": "Ośnieżony dach pałacu i bezlistne drzewa parku w pochmurny dzień.",
     "date": "styczeń 2024",
     "credit": "fot. Jan Kowalski"
   }
   ```
4. Uruchom `npm run images`. Polecenie tworzy mniejsze kopie WebP, które
   wyświetla strona, i aktualizuje `src/app/generated/image-manifest.ts`;
   ten plik też dodaj do commita.
5. Uruchom `npm run verify` i otwórz pull request.

**Pola**

| Pole           | Wymagane | Co to jest                                                                                                                                            |
| -------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `file`         | tak      | Nazwa pliku w `data/gallery/photos/`.                                                                                                                 |
| `title`        | tak      | Krótki podpis pod zdjęciem, np. „Wieża zegarowa pałacu”.                                                                                              |
| `alt`          | tak      | Opis dla osób, które nie widzą obrazu (odczytują go czytniki ekranu). Jedno lub dwa zdania, dłuższe niż tytuł. Wskazówki poniżej.                     |
| `date`         | nie      | Kiedy zrobiono zdjęcie lub powstał obraz, dowolnym tekstem: „2019”, „ok. 1910”, „lato 2023”. Wyświetlane po tytule.                                   |
| `credit`       | nie      | Autor lub źródło: „fot. Jan Kowalski”, „zbiory Muzeum Regionalnego”. Wyświetlane po tytule. Podpisuj cudze zdjęcia i upewnij się, że możesz ich użyć. |
| `aiGenerated`  | nie      | `true`, jeśli obraz wygenerowano lub istotnie zmieniono przy użyciu AI. Strona informuje o tym w podpisie i w opisie.                                 |
| `translations` | nie      | Teksty w innych językach, np. `{ "en": { "title": "…", "alt": "…" } }`. Brakujące teksty zastępuje wersja polska.                                     |

**Jak napisać dobry `alt`**

- Napisz, co jest na obrazie i co w nim ważne: co, gdzie, z jakiej epoki.
  „Pałac od strony parku, widoczna wieża z zegarem” zamiast „Zdjęcie pałacu”.
- Przepisz ważny tekst widoczny na obrazie, np. na dawnych pocztówkach.
- Nie zaczynaj od „Zdjęcie przedstawia…”; czytnik ekranu sam informuje, że to
  obraz.

**Zmiana, kolejność i usuwanie zdjęć**

- Aby zmienić podpis lub opis, popraw wpis.
- Aby zmienić kolejność, przenieś wpis w inne miejsce listy.
- Aby usunąć zdjęcie, usuń wpis **i** plik, a potem uruchom `npm run images`.

Zdjęcia w `data/gallery/photos/` są publiczne na GitHubie razem z oryginalnymi
metadanymi, wśród których może być pozycja GPS aparatu. Sama strona wyświetla
kopie bez nich. Jeśli lokalizacja nie powinna być publiczna, usuń ją ze
zdjęcia przed dodaniem.

### Sprawozdania roczne

Sprawozdania pojawiają się w sekcji „Sprawozdania roczne”, od najnowszego.
Każdy wpis w `reports.json` staje się kartą z linkiem do pobrania. Są dwa
sposoby publikacji.

|                                          | Prosty sposób: link                                                             | Pełny sposób: commit + tag git             |
| ---------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------ |
| Gdzie jest PDF                           | Dowolny serwer HTTPS (serwer fundacji, dysk w chmurze, portal KRS/ministerstwa) | To repozytorium, serwowany przez tę stronę |
| Nakład pracy                             | Edycja jednego pliku JSON                                                       | Dodanie pliku, uruchomienie skryptu, tag   |
| Przetrwa awarię serwera lub zmianę linku | Nie                                                                             | Tak                                        |
| Stały link „Kopia archiwalna w GitHub”   | Nie                                                                             | Tak                                        |
| Rozmiar i liczba stron na karcie         | Tylko jeśli je wpiszesz                                                         | Uzupełniane automatycznie                  |

Dokumenty, których publikacja jest obowiązkiem prawnym, lepiej dodawać pełnym
sposobem: sprawozdanie pozostaje wtedy dostępne pod stałym adresem na zawsze,
niezależnie od zewnętrznych usług.

**Pola**

| Pole             | Wymagane             | Co to jest                                                                                               |
| ---------------- | -------------------- | -------------------------------------------------------------------------------------------------------- |
| `year`           | tak                  | Rok, którego dotyczy sprawozdanie. Każdy rok raz; od najnowszego.                                        |
| `title`          | tak                  | Tytuł taki jak na dokumencie.                                                                            |
| `file` lub `url` | jedno z nich         | `file`: nazwa pliku PDF w `data/reports/` (pełny sposób). `url`: link `https://` do PDF (prosty sposób). |
| `accessibleText` | tak                  | `false`, jeśli PDF to skan bez zaznaczalnego tekstu; strona proponuje wtedy dostępną wersję.             |
| `bytes`, `pages` | nie                  | Rozmiar pliku i liczba stron. Dla plików w repozytorium uzupełniane automatycznie.                       |
| `sha256`         | pliki w repozytorium | Suma kontrolna, dzięki której CI zauważy podmianę pliku. Uzupełniana automatycznie.                      |

#### Prosty sposób: link do pliku na innym serwerze

Dodaj wpis z polem `url` na początku listy `reports`:

```json
{
  "year": 2022,
  "title": "Sprawozdanie z działalności fundacji za rok 2022",
  "url": "https://example.org/sprawozdanie-2022.pdf",
  "accessibleText": true
}
```

Upewnij się, że link jest publiczny (nie „tylko osoby z dostępem”) i prowadzi
bezpośrednio do pliku PDF, a nie do strony logowania. Jeśli znasz `bytes` i
`pages`, dopisz je, żeby odwiedzający znali rozmiar pliku przed pobraniem.

#### Pełny sposób: PDF w repozytorium i archiwum w tagu git

1. Skopiuj PDF do `data/reports/<rok>-sprawozdanie-z-dzialalnosci.pdf`
   (małe litery, bez spacji i polskich znaków, żeby adres był czytelny).
2. Dodaj wpis na początku listy `reports`, z polem `file` zamiast `url`:
   ```json
   {
     "year": 2022,
     "title": "Sprawozdanie z działalności fundacji za rok 2022",
     "file": "2022-sprawozdanie-z-dzialalnosci.pdf",
     "accessibleText": true
   }
   ```
3. Uruchom `npm run reports:verify -- --fix`. Skrypt uzupełni `bytes`,
   `pages` (jeśli zainstalowany jest `pdfinfo` z poppler-utils) i `sha256`.
4. Otwórz pull request i scal go, gdy CI przejdzie.
5. Oznacz scalony commit tagiem i wypchnij tag. Tag to stała nazwa jednej,
   konkretnej wersji repozytorium:
   ```sh
   git checkout master && git pull
   git tag -a reports-2022 -m "Sprawozdania roczne do 2022 r."
   git push origin reports-2022
   ```
6. W `reports.json` ustaw `"archive": { …, "ref": "reports-2022" }` i scal tę
   drobną zmianę. Linki „Kopia archiwalna w GitHub” na wszystkich kartach
   wskazują teraz ten tag.

Starsze tagi nadal działają, więc wcześniej udostępnione linki nigdy się nie
psują. Nigdy nie usuwaj ani nie przesuwaj tagów `reports-*` i nie podmieniaj
opublikowanego pliku PDF: dodaj nowy plik. Dopóki krok 6 nie jest zrobiony,
`npm run reports:verify` wyświetla przypomnienie.

W obu przypadkach lepszy jest PDF tekstowy (wyeksportowany z edytora tekstu)
niż skan wydruku: czytniki ekranu nie odczytają skanu. Jeśli masz tylko skan,
ustaw `"accessibleText": false`; karta ostrzeże wtedy użytkowników czytników
ekranu i zaproponuje dostępną wersję e-mailem, a deklaracja dostępności sama
wymieni to sprawozdanie.

## Szybki start

Wymaga Node.js 22.12+ (zob. `.nvmrc`).

```sh
npm ci
npm start              # serwer deweloperski na http://localhost:4200
```

| Polecenie              | Co robi                                                            |
| ---------------------- | ------------------------------------------------------------------ |
| `npm start`            | Serwer deweloperski z odświeżaniem (najpierw generuje obrazy)      |
| `npm run build`        | Build produkcyjny → `dist/zpp-bobolice/browser` (statyczny HTML)   |
| `npm test`             | Testy jednostkowe (Vitest)                                         |
| `npm run test:e2e`     | Testy end-to-end i dostępności (axe-core) na buildzie produkcyjnym |
| `npm run lint`         | ESLint (z regułami dostępności szablonów) i sprawdzenie Prettiera  |
| `npm run format`       | Formatowanie wszystkiego Prettierem                                |
| `npm run verify`       | Sprawdzenie danych galerii i sprawozdań oraz manifestu obrazów     |
| `npm run images`       | Ponowne wygenerowanie obrazów WebP i `image-manifest.ts`           |
| `npm run i18n:extract` | Aktualizacja `src/locale/messages.xlf` po zmianie tekstów          |
| `npm run serve:dist`   | Lokalny podgląd buildu produkcyjnego                               |

Zasady dla osób i agentów AI wprowadzających zmiany są w [AGENTS.md](AGENTS.md)
(po angielsku).

## Struktura projektu

```
data/
  gallery/             gallery.json + photos/ (zob. „Zdjęcia w galerii”)
  reports/             reports.json + pliki PDF (zob. „Sprawozdania roczne”)
docs/                  Architektura, system projektowy, treści, wdrożenie
e2e/                   Testy end-to-end i dostępności (Playwright)
public/                Kopiowane bez zmian: favicon, robots.txt, _headers, _redirects
scripts/               Obrazy, sprawdzanie danych, post-build, lokalny serwer
src/
  images/              Pozostałe obrazy: ilustracja na górze strony, logo, podpis
  locale/              Teksty do tłumaczenia (XLIFF 2, polski)
  styles/              Tokeny projektowe i style bazowe
  app/
    ui/                Biblioteka komponentów @zpp/ui (Button, Section, Card, Icon, …)
    core/              Dane fundacji, ładowanie obrazów, SEO, zarządzanie fokusem
    layout/            Nagłówek (menu) i stopka (kontakt)
    features/          Strona główna, galeria, sprawozdania, strony prawne, 404
    generated/         Manifest obrazów tworzony przez `npm run images` (w repozytorium)
```

## Dalsza dokumentacja

Szczegółowa dokumentacja techniczna jest po angielsku:

- [Why it is built this way](docs/architecture.md): uzasadnienie głównych
  decyzji technicznych
- [Editing other content](docs/content.md): teksty, dane kontaktowe,
  tłumaczenia
- [Design system](docs/design-system.md): tokeny, komponenty, lista kontrolna
  dostępności
- [Deployment](docs/deployment.md): konfiguracja GitHub Pages, CI, własna domena

Poprzednia wersja strony (jQuery/Galleria, wraz z przeglądarką chmur punktów
3D Potree i jej danymi) jest zachowana pod tagiem git
[`legacy-static-site`](https://github.com/ZPP-Bobolice/ZPP_Bobolice/tree/legacy-static-site).
