import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Section } from '@zpp/ui';

/** The foundation's statutory goals (statut fundacji, § cele). */
@Component({
  selector: 'app-mission-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Section, NgOptimizedImage],
  template: `
    <section ui-section id="misja" heading="Misja" i18n-heading="@@mission.heading">
      <p class="lead" i18n="@@mission.lead">Celem fundacji jest:</p>
      <ol type="a">
        <li i18n="@@mission.a">
          działalność w zakresie kultury, sztuki, ochrony dóbr kultury i dziedzictwa narodowego, a w
          szczególności renowacja, rewitalizacja, adaptacja na cele kulturalne, promocja i ochrona
          zabytkowego zespołu pałacowo-parkowego w Bobolicach, gm. Ząbkowice Śląskie, pow.
          ząbkowicki, woj. dolnośląskie, znajdującego się pod ścisłą ochroną konserwatorską ze
          strony Dolnośląskiego Wojewódzkiego Konserwatora Zabytków. W skład zespołu wchodzi park
          wpisany do rejestru zabytków decyzją z dnia 8 listopada 1980 roku pod numerem
          A/3594/756/Wł oraz zamek/pałac wpisany do rejestru zabytków decyzją z dnia 8 października
          1966 roku pod numerem A/3593/1830;
        </li>
        <li i18n="@@mission.b">
          działalność naukowa, kulturalna oraz oświatowa, polegająca w szczególności na organizacji
          oraz prowadzeniu przedsięwzięć kulturalnych, społecznych, naukowych i edukacyjnych,
          realizowanych w zabytkowym zespole pałacowo-parkowym w Bobolicach, opisanym w pkt a
          powyżej, oraz w innych miejscach w Polsce i na świecie;
        </li>
        <li i18n="@@mission.c">
          renowacja, rewitalizacja i ochrona innych obiektów zabytkowych i historycznych w Polsce i
          na świecie;
        </li>
        <li i18n="@@mission.d">
          promocja regionu w Polsce oraz promocja Rzeczypospolitej Polskiej za granicą, w tym
          promocja obiektów zabytkowych i historycznych zlokalizowanych w Polsce, a także
          podtrzymywanie i upowszechnianie tradycji narodowej, pielęgnowanie polskości oraz rozwój
          świadomości narodowej, obywatelskiej i kulturowej, działalność na rzecz integracji
          europejskiej oraz rozwijania kontaktów i współpracy między społeczeństwami;
        </li>
        <li i18n="@@mission.e">
          pobudzanie zainteresowania historią, kulturą, sztuką, techniką oraz architekturą w
          środowiskach nieprofesjonalnych, a także wspieranie inicjatyw, w szczególności lokalnych,
          związanych z upowszechnianiem zagadnień związanych z historią, kulturą, sztuką, techniką
          oraz architekturą;
        </li>
        <li i18n="@@mission.f">
          działalność wspomagająca rozwój wspólnot i społeczności lokalnych, nauki, szkolnictwa
          wyższego, edukacji, oświaty i wychowania;
        </li>
        <li i18n="@@mission.g">
          działalność charytatywna oraz działalność na rzecz osób niepełnosprawnych, seniorów,
          dzieci i młodzieży, w tym wypoczynku dzieci i młodzieży;
        </li>
        <li i18n="@@mission.h">
          działalność wspomagająca rozwój techniki, wynalazczości i innowacyjności oraz
          rozpowszechnianie i wdrażanie nowych rozwiązań technicznych w praktyce gospodarczej;
        </li>
        <li i18n="@@mission.i">
          działalność w zakresie ekologii i ochrony roślin i zwierząt oraz ochrony dziedzictwa
          przyrodniczego.
        </li>
      </ol>

      <figure class="signature">
        <img ngSrc="signature" width="682" height="140" alt="" />
        <figcaption>
          <span i18n="@@mission.signatureRole">Prezes Fundacji</span><br />
          dr inż. Przemysław Tymków
        </figcaption>
      </figure>
    </section>
  `,
  styles: `
    ol {
      padding-inline-start: var(--space-5);
    }
    li + li {
      margin-block-start: var(--space-3);
    }
    li::marker {
      font-weight: 600;
      color: var(--color-link);
    }
    .signature {
      inline-size: fit-content;
      margin: var(--space-6) 0 0 auto;
      color: var(--color-text-muted);
      font-size: var(--text-sm);
    }
    .signature img {
      inline-size: 12rem;
      opacity: 0.7;
    }
  `,
})
export class MissionSection {}
