import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, LOCALE_ID, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Page, Prose } from '@zpp/ui';
import { ACCESSIBILITY_STATEMENT, SITE } from '../../core/site';
import { REPORTS } from '../reports/reports';

/**
 * Accessibility statement. Element ids (a11y-*) follow the structure of the
 * Polish statement template so automated monitoring tools can parse it.
 */
@Component({
  selector: 'app-accessibility-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Page, Prose, DatePipe, RouterLink],
  template: `
    <ui-page heading="Deklaracja dostępności" i18n-heading="@@a11y.heading">
      <div ui-prose>
        <p id="a11y-wstep" i18n="@@a11y.intro">
          <span id="a11y-podmiot">{{ site.name }}</span> zobowiązuje się zapewnić dostępność swojej
          strony internetowej zgodnie z ustawą z dnia 4 kwietnia 2019 r. o dostępności cyfrowej
          stron internetowych i aplikacji mobilnych podmiotów publicznych. Deklaracja dostępności
          dotyczy strony internetowej <a id="a11y-url" [href]="site.url">{{ site.url }}</a>.
        </p>
        <ul>
          <li i18n="@@a11y.published">
            Data publikacji strony internetowej:
            <time id="a11y-data-publikacja" [attr.datetime]="dates.published">{{
              dates.published | date: 'longDate'
            }}</time>.
          </li>
          <li i18n="@@a11y.updated">
            Data ostatniej istotnej aktualizacji:
            <time id="a11y-data-aktualizacja" [attr.datetime]="dates.updated">{{
              dates.updated | date: 'longDate'
            }}</time>.
          </li>
        </ul>

        <h2 id="a11y-status" i18n="@@a11y.status.heading">Stan dostępności cyfrowej</h2>
        <p i18n="@@a11y.status.body">
          Strona internetowa jest <strong>częściowo zgodna</strong> z wymaganiami standardu WCAG 2.2
          na poziomie AA z powodu niezgodności wymienionych poniżej.
        </p>

        <h3 i18n="@@a11y.issues.heading">Treści niedostępne</h3>
        <ul>
          <li i18n="@@a11y.issues.scans">
            Sprawozdania za lata {{ scannedYears }} są skanami bez warstwy tekstowej i nie mogą
            zostać odczytane przez czytniki ekranu. Na prośbę przygotujemy ich wersję dostępną.
          </li>
          <li i18n="@@a11y.issues.postcards">
            Archiwalne pocztówki i ryciny w galerii zawierają napisy w języku niemieckim utrwalone
            na obrazie; ich treść opisaliśmy w tekstach alternatywnych.
          </li>
          <li i18n="@@a11y.issues.mapImage">
            Obraz mapy pochodzi z zewnętrznego serwisu OpenStreetMap i nie ma pełnego opisu
            tekstowego, a przesunięcie mapy bez klawiatury wymaga gestu przeciągania. Lokalizację
            opisuje tekst pod mapą, w którym jest też odnośnik do większej mapy.
          </li>
        </ul>

        <h3 i18n="@@a11y.features.heading">Ułatwienia na stronie</h3>
        <ul>
          <li i18n="@@a11y.features.keyboard">
            Wszystkie funkcje są dostępne z klawiatury; pierwszy element strony pozwala przejść
            bezpośrednio do treści.
          </li>
          <li i18n="@@a11y.features.zoom">
            Tekst można powiększyć do 200% i więcej bez utraty treści; strona dostosowuje się do
            szerokości ekranu.
          </li>
          <li i18n="@@a11y.features.motion">
            Galeria nie przewija się samoczynnie, a animacje są wyłączane, gdy system operacyjny ma
            ustawione ograniczenie ruchu.
          </li>
          <li i18n="@@a11y.features.alt">Wszystkie zdjęcia mają teksty alternatywne.</li>
        </ul>

        <h3 i18n="@@a11y.prepared.heading">Przygotowanie deklaracji</h3>
        <p i18n="@@a11y.prepared.body">
          Deklarację sporządzono
          <time id="a11y-data-sporzadzenie" [attr.datetime]="dates.prepared">{{
            dates.prepared | date: 'longDate'
          }}</time>
          na podstawie samooceny przeprowadzonej przez fundację, obejmującej automatyczne testy
          narzędziem axe-core oraz ręczne sprawdzenie obsługi klawiaturą.
        </p>

        <h2 id="a11y-kontakt" i18n="@@a11y.contact.heading">
          Informacje zwrotne i dane kontaktowe
        </h2>
        <p i18n="@@a11y.contact.body">
          Problemy z dostępnością strony internetowej prosimy zgłaszać na adres e-mail
          <a id="a11y-email" [href]="'mailto:' + site.email">{{ site.email }}</a>. Tą samą drogą
          można składać wnioski o udostępnienie informacji niedostępnej oraz skargi na brak
          zapewnienia dostępności.
        </p>

        <h2 id="a11y-procedura" i18n="@@a11y.procedure.heading">Procedura wnioskowo-skargowa</h2>
        <p i18n="@@a11y.procedure.request">
          Każdy ma prawo wystąpić z żądaniem zapewnienia dostępności cyfrowej strony internetowej
          lub jej elementu. Żądanie powinno zawierać dane osoby zgłaszającej, wskazanie strony lub
          elementu, o który chodzi, oraz sposób kontaktu. Jeżeli osoba żądająca potrzebuje
          informacji w alternatywnej formie, np. odczytania niedostępnego dokumentu, powinna ją
          określić.
        </p>
        <p i18n="@@a11y.procedure.deadline">
          Żądanie zrealizujemy niezwłocznie, nie później niż w ciągu 7 dni. Jeżeli nie będzie to
          możliwe, poinformujemy o tym i wskażemy termin realizacji, nie dłuższy niż 2 miesiące.
          Jeżeli zapewnienie dostępności nie będzie możliwe, zaproponujemy alternatywny sposób
          dostępu do informacji.
        </p>
        <p i18n="@@a11y.procedure.complaint">
          Po wyczerpaniu powyższej procedury można złożyć wniosek do
          <a href="https://bip.brpo.gov.pl/">Rzecznika Praw Obywatelskich</a>.
        </p>

        <h2 id="a11y-architektura" i18n="@@a11y.architecture.heading">
          Dostępność architektoniczna
        </h2>
        <p i18n="@@a11y.architecture.body">
          Fundacja nie prowadzi biura obsługi interesantów. Zabytkowy zespół pałacowo-parkowy w
          Bobolicach jest w trakcie prac konserwatorskich; informacje o możliwości i warunkach jego
          zwiedzania, w tym przez osoby z niepełnosprawnościami, udzielamy mailowo.
        </p>

        <h2 id="a11y-aplikacje" i18n="@@a11y.apps.heading">Aplikacje mobilne</h2>
        <p i18n="@@a11y.apps.body">Fundacja nie udostępnia aplikacji mobilnych.</p>

        <p><a routerLink="/" i18n="@@common.backHome">Wróć na stronę główną</a></p>
      </div>
    </ui-page>
  `,
})
export class AccessibilityPage {
  protected readonly site = SITE;
  protected readonly dates = ACCESSIBILITY_STATEMENT;
  // "2018 i 2020" in Polish.
  protected readonly scannedYears = new Intl.ListFormat(inject(LOCALE_ID), {
    type: 'conjunction',
  }).format(
    REPORTS.filter((r) => !r.accessibleText)
      .map((r) => String(r.year))
      .sort(),
  );
}
