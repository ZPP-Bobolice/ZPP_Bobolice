import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '@zpp/ui';
import { SITE } from '../core/site';

@Component({
  selector: 'app-site-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Icon],
  template: `
    <footer class="footer" id="kontakt" aria-labelledby="kontakt-heading">
      <div class="inner">
        <h2 id="kontakt-heading" i18n="@@footer.heading">Kontakt</h2>

        <ul class="channels" role="list">
          <li>
            <a [href]="'mailto:' + site.email">
              <ui-icon name="mail" />
              <span
                ><span class="visually-hidden" i18n="@@footer.email">E-mail: </span
                >{{ site.email }}</span
              >
            </a>
          </li>
          <li>
            <a [href]="site.facebook">
              <ui-icon name="facebook" />
              <span><span class="visually-hidden">Facebook: </span>facebook.com/ZPP.BOBOLICE</span>
            </a>
          </li>
        </ul>

        <dl class="details">
          <div>
            <dt i18n="@@footer.address">Adres korespondencyjny</dt>
            <dd>
              <address>
                {{ site.name }}<br />
                {{ site.correspondenceAddress.street }}<br />
                {{ site.correspondenceAddress.postalCode }} {{ site.correspondenceAddress.city }}
              </address>
            </dd>
          </div>
          <div>
            <dt><abbr title="Krajowy Rejestr Sądowy" i18n-title="@@footer.krsTitle">KRS</abbr></dt>
            <dd>{{ site.registry.krs }}</dd>
          </div>
          <div>
            <dt>REGON</dt>
            <dd>{{ site.registry.regon }}</dd>
          </div>
          <div>
            <dt>
              <abbr title="Numer identyfikacji podatkowej" i18n-title="@@footer.nipTitle">NIP</abbr>
            </dt>
            <dd>{{ site.registry.nip }}</dd>
          </div>
          <div>
            <dt i18n="@@footer.bankAccount">Konto bankowe ({{ site.bankAccount.bank }})</dt>
            <dd class="iban">{{ site.bankAccount.iban }}</dd>
          </div>
        </dl>

        <ul class="legal" role="list">
          <li>
            <a routerLink="/polityka-prywatnosci" i18n="@@footer.privacy">Polityka prywatności</a>
          </li>
          <li>
            <a routerLink="/deklaracja-dostepnosci" i18n="@@footer.accessibility">
              Deklaracja dostępności
            </a>
          </li>
          <li>
            <a [href]="site.repository" i18n="@@footer.source">Kod źródłowy strony</a>
          </li>
        </ul>

        <p class="ai-note" i18n="@@footer.aiImage">
          Ilustracja pałacu na górze strony głównej została wygenerowana z użyciem sztucznej
          inteligencji (AI) na podstawie
          <a routerLink="/" fragment="galeria">dawnej ryciny z naszej galerii</a>.
        </p>

        <p class="credit" i18n="@@footer.credit">
          Projekt i wykonanie: <a href="https://github.com/adriankulik">Adrian Kulik</a>
        </p>
      </div>
    </footer>
  `,
  styles: `
    .footer {
      padding: var(--space-section) var(--layout-gutter) var(--space-7);
      scroll-margin-top: var(--space-4);
    }
    @media (min-width: 64rem) {
      .footer {
        padding-inline-start: calc(var(--layout-gutter) + var(--layout-aside));
      }
    }
    .inner {
      max-inline-size: var(--layout-content-max);
    }
    ul {
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .channels {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-3) var(--space-6);
      margin-block-end: var(--space-6);
    }
    .channels a {
      display: inline-flex;
      align-items: center;
      gap: var(--space-3);
      min-block-size: var(--target-min);
      font-size: var(--text-md);
      --icon-size: 2rem;
    }
    .details {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
      gap: var(--space-4) var(--space-6);
      max-inline-size: none;
      font-size: var(--text-sm);
    }
    dt {
      color: var(--color-text-muted);
    }
    dd {
      margin: 0;
    }
    address {
      font-style: normal;
    }
    abbr[title] {
      text-decoration: none;
    }
    .iban {
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .legal {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2) var(--space-5);
      margin-block: var(--space-6) var(--space-4);
      padding-block-start: var(--space-5);
      border-block-start: 1px solid var(--color-border);
      font-size: var(--text-sm);
    }
    .legal a {
      display: inline-flex;
      align-items: center;
      min-block-size: var(--target-min);
    }
    /* Disclosure that the top image is AI-generated: plain words, normal
       reading size, not hidden in fine print. */
    .ai-note {
      margin: 0 0 var(--space-3);
      font-size: var(--text-sm);
      color: var(--color-text-muted);
    }
    .credit {
      margin: 0;
      font-size: var(--text-xs);
      color: var(--color-text-muted);
    }
  `,
})
export class SiteFooter {
  protected readonly site = SITE;
}
