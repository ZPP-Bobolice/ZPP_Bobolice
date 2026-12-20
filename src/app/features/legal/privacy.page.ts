import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Page, Prose } from '@zpp/ui';
import { SITE } from '../../core/site';

@Component({
  selector: 'app-privacy-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Page, Prose],
  template: `
    <ui-page heading="Polityka prywatności" i18n-heading="@@privacy.heading">
      <div ui-prose>
        <h2 i18n="@@privacy.controller.heading">Administrator danych</h2>
        <p i18n="@@privacy.controller.body">
          Administratorem danych osobowych jest {{ site.name }},
          {{ site.correspondenceAddress.street }}, {{ site.correspondenceAddress.postalCode }}
          {{ site.correspondenceAddress.city }}, KRS {{ site.registry.krs }}. Kontakt w sprawach
          danych osobowych: <a [href]="'mailto:' + site.email">{{ site.email }}</a>.
        </p>

        <h2 i18n="@@privacy.scope.heading">Jakie dane przetwarzamy i w jakim celu</h2>
        <ul>
          <li i18n="@@privacy.scope.mail">
            Korespondencja e-mail: adres e-mail i treść wiadomości, które nam wysyłasz – w celu
            udzielenia odpowiedzi i realizacji celów statutowych fundacji (art. 6 ust. 1 lit. f
            RODO). Podanie danych jest dobrowolne, ale niezbędne do kontaktu.
          </li>
          <li i18n="@@privacy.scope.hosting">
            Dane techniczne: stronę udostępnia GitHub Pages, usługa hostingu GitHub, Inc. Podczas
            odwiedzin GitHub automatycznie przetwarza adres IP i informacje o przeglądarce w logach
            serwera, w celu zapewnienia bezpieczeństwa i działania strony. Dane mogą być
            przetwarzane poza Europejskim Obszarem Gospodarczym, w tym w Stanach Zjednoczonych;
            zasady ich przetwarzania opisuje
            <a
              href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement"
              >Oświadczenie o ochronie prywatności GitHub (po angielsku)</a
            >.
          </li>
        </ul>

        <h2 i18n="@@privacy.cookies.heading">Pliki cookies i narzędzia analityczne</h2>
        <p i18n="@@privacy.cookies.body">
          Strona nie używa plików cookies, narzędzi analitycznych ani reklamowych. Czcionki są
          serwowane bezpośrednio z naszego serwera.
        </p>

        <h2 i18n="@@privacy.thirdParty.heading">Treści zewnętrzne</h2>
        <p i18n="@@privacy.thirdParty.body">
          Na stronie głównej osadzona jest mapa z serwisu OpenStreetMap. Podczas jej wyświetlania
          Twoja przeglądarka łączy się z serwerami OpenStreetMap Foundation, która przetwarza adres
          IP zgodnie z własną polityką prywatności. Odnośnik do profilu na Facebooku jest zwykłym
          linkiem i nie przekazuje danych przed jego kliknięciem.
        </p>

        <h2 i18n="@@privacy.rights.heading">Twoje prawa</h2>
        <p i18n="@@privacy.rights.intro">Każda osoba, której dane dotyczą, ma prawo do:</p>
        <ul>
          <li i18n="@@privacy.rights.access">dostępu do swoich danych,</li>
          <li i18n="@@privacy.rights.rectify">ich sprostowania,</li>
          <li i18n="@@privacy.rights.erase">żądania ich usunięcia,</li>
          <li i18n="@@privacy.rights.restrict">ograniczenia przetwarzania,</li>
          <li i18n="@@privacy.rights.object">wniesienia sprzeciwu wobec przetwarzania,</li>
          <li i18n="@@privacy.rights.complaint">
            wniesienia skargi do Prezesa Urzędu Ochrony Danych Osobowych.
          </li>
        </ul>
        <p i18n="@@privacy.retention">
          Korespondencję przechowujemy tak długo, jak jest to potrzebne do załatwienia sprawy lub
          wymagają tego przepisy prawa.
        </p>
      </div>
    </ui-page>
  `,
})
export class PrivacyPage {
  protected readonly site = SITE;
}
