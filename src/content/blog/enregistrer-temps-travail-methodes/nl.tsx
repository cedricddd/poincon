import type { BlogMeta } from '@/lib/blog'
import { Link } from '@/i18n/navigation'
import { Callout, KeyTakeaway } from '../_components'

export const meta: BlogMeta = {
  title: 'Arbeidstijd registreren: welke methode kiezen? (2027)',
  description:
    'Badge, app, terminal, QR-code, webapp of Excel: elke methode voor tijdsregistratie heeft sterke en zwakke punten. Hoe kiezen, en waarom Excel in 2027 tekort kan schieten.',
  publishedAt: '2026-12-04',
  updatedAt: '2026-12-04',
  keywords: [
    'tijdsregistratie methode',
    'arbeidstijdregistratie',
    'urenregistratie werknemers',
    'prikklok of app',
    'tijdsregistratie excel',
    'prikklokken tijdregistratie',
  ],
  faq: [
    {
      q: 'Volstaat een Excel-bestand om de arbeidstijd te registreren?',
      a: 'Het is wettelijk toegelaten, maar kwetsbaar. Een Excel-bestand kan achteraf gewijzigd worden zonder spoor en steunt op tijden die mensen zelf invullen: het voldoet slecht aan de criteria “objectief” en “betrouwbaar”. Veel ondernemingen zullen naar een robuuster systeem moeten overstappen.',
    },
    {
      q: 'Heeft elke werknemer een smartphone nodig?',
      a: 'Nee. Een terminal op de site werkt zonder smartphone, met een persoonlijke code. Een badge ook. De smartphone is alleen nodig voor de mobiele app en meestal voor de QR-code.',
    },
    {
      q: 'Welke methode voor teams op het terrein?',
      a: 'De mobiele app past het best: iedereen prikt vanaf zijn telefoon, waar hij ook is. Een QR-code per werf of per site is een goede aanvulling.',
    },
    {
      q: 'Moet het systeem elke minuut registreren, of alleen de afwijkingen?',
      a: 'Het mag zich beperken tot de afwijkingen ten opzichte van het afgesproken uurrooster, zolang het resultaat de werkelijk gepresteerde tijd weergeeft.',
    },
  ],
}

export default function Body() {
  return (
    <>
      <KeyTakeaway>
        <ul>
          <li>
            <strong>Vrije keuze</strong> van methode, zolang het systeem objectief, betrouwbaar en toegankelijk is.
          </li>
          <li>
            <strong>Excel of papier</strong>: toegelaten, maar zwak op objectiviteit en betrouwbaarheid. Toch werkt
            ruim een derde van de Belgische ondernemingen die tijd registreren nog zo.
          </li>
          <li>
            Het systeem mag alleen de <strong>afwijkingen</strong> van het geplande uurrooster registreren.
          </li>
          <li>Kies volgens uw situatie: vast kantoor, terrein, telewerk, of een mix.</li>
        </ul>
      </KeyTakeaway>

      <p>
        De{' '}
        <Link href="/blog/verplichte-tijdregistratie-belgie-2027">verplichting die voor 2027 verwacht wordt</Link>{' '}
        laat elke werkgever vrij in zijn methode. Het enige kader: het systeem moet de dagelijkse arbeidstijd{' '}
        <strong>objectief, betrouwbaar en toegankelijk</strong> meten. Dit is wat dat per methode betekent.
      </p>

      <h2>De drie criteria</h2>
      <ul>
        <li>
          <strong>Objectief</strong>: de registratie steunt niet op een loutere verklaring. Een onafhankelijk
          tijdstempel (op de server) is beter dan een uur dat met de hand ingevuld wordt.
        </li>
        <li>
          <strong>Betrouwbaar</strong>: de gegevens zijn niet te vervalsen en elke correctie laat een spoor na.
        </li>
        <li>
          <strong>Toegankelijk</strong>: de werknemer kan zijn eigen registraties raadplegen.
        </li>
      </ul>

      <h2>Badge of badgelezer</h2>
      <p>
        De klassieker: iedereen haalt zijn badge door de lezer aan de ingang. Eenvoudig, beproefd en snel in
        gebruik genomen.
      </p>
      <p>
        <strong>Beperkingen</strong>: badges raken vaak zoek, het materiaal kost geld voor installatie en
        onderhoud, en vooral: een badge is <strong>niet geschikt voor telewerk</strong> of mobiele teams.
      </p>

      <h2>Mobiele app</h2>
      <p>
        Iedereen prikt vanaf zijn smartphone, met één beweging, waar hij ook is. De ideale oplossing voor{' '}
        <strong>teams op het terrein en telewerk</strong>, zonder materiaal te installeren.
      </p>
      <p>
        <strong>Beperkingen</strong>: hangt af van ieders smartphone en verbinding (een goed systeem werkt wel
        offline en synchroniseert achteraf).
      </p>

      <h2>Terminal of tablet op de site</h2>
      <p>
        Een tablet of terminal aan de ingang, met een persoonlijke code. Perfect voor{' '}
        <strong>vaste teams</strong> waarvan niet iedereen een professionele smartphone heeft.
      </p>
      <p>
        <strong>Beperkingen</strong>: één doorgangspunt kan &apos;s ochtends een rij veroorzaken, en u hebt per
        site een toestel nodig.
      </p>

      <h2>QR-code per site</h2>
      <p>
        Een gedrukte QR-code per site of per werf; één scan is één registratie met tijdstempel. Bijna gratis en
        moeilijk te vervalsen als het tijdstempel op de server gezet wordt.
      </p>
      <p>
        <strong>Beperkingen</strong>: vraagt een smartphone, en een slecht geplaatste QR-code kan van op afstand
        gescand worden. Een tijdstempel op de server en een controle op samenhang beperken dat risico.
      </p>

      <h2>Webapplicatie in de browser</h2>
      <p>
        Prikken vanaf eender welke computer, via de browser. Handig voor administratieve functies.
      </p>
      <p>
        <strong>Beperkingen</strong>: vraagt een beschikbare werkpost; weinig praktisch voor wie nooit achter een
        scherm zit.
      </p>

      <h2>Excel of papier: toegelaten, maar…</h2>
      <p>
        Een rekenblad of een papieren lijst blijft een <strong>wettelijk aanvaarde</strong> methode. Maar ze
        voldoet slecht aan twee van de drie criteria: een Excel-bestand wordt achteraf gewijzigd{' '}
        <strong>zonder spoor</strong>, en het uur wordt met de hand ingevuld, dus verklaard en niet objectief.
      </p>
      <p>
        Toch registreert ruim een derde van de Belgische ondernemingen die de arbeidstijd bijhouden die tijd nog in
        Excel (22%) of op papier (14%), volgens een studie van SD Worx en Protime uit 2019. Veel van hen zullen tegen 2027
        moeten overstappen op een systeem dat echt een tijdstempel zet en correcties bijhoudt.
      </p>

      <h2>Hoe kiezen</h2>
      <ul>
        <li>
          <strong>Kantoor, vast team</strong> → badge of terminal met code.
        </li>
        <li>
          <strong>Terrein, meerdere sites, werven</strong> → mobiele app, aangevuld met een QR-code per site.
        </li>
        <li>
          <strong>Telewerk</strong> → mobiele app of webapplicatie.
        </li>
        <li>
          <strong>Gemengde situatie</strong> → combineer twee methodes in hetzelfde programma in plaats van
          verschillende tools te stapelen.
        </li>
      </ul>

      <Callout>
        Pointon combineert mobiele app, tablet als terminal, QR-code per site en webapplicatie in één programma,
        met tijdstempel op de server en auditlogboek. U kunt het gratis uitproberen:{' '}
        <Link href="/signup">maak een account aan</Link> of <Link href="/comparaison">vergelijk de
        oplossingen</Link>.
      </Callout>

      <h2>Meer lezen</h2>
      <ul>
        <li>
          <Link href="/blog/mobiele-prikklok-smartphone">Prikklok op smartphone: app, QR-code of tablet?</Link>
        </li>
        <li>
          <Link href="/blog/verplichte-tijdregistratie-belgie-2027">
            Verplichte tijdregistratie in België (2027): wat zegt de wet?
          </Link>
        </li>
        <li>
          <Link href="/blog/prikklok-gdpr-belgie">Prikklok en GDPR in België: gps, biometrie en privacy</Link>
        </li>
      </ul>

      <h2>Bronnen</h2>
      <ul>
        <li>
          SD Worx en Protime —{' '}
          <a href="https://cdn.uc.assets.prezly.com/17ffdd96-3aaf-4f2a-b6e9-5de58afeb968/-/inline/no/Tijdsregistratie%20op%20het%20werk,%20is%20de%20prikklok%20pass%C3%A9.pdf" rel="nofollow noopener" target="_blank">
            “Tijdsregistratie op het werk: is de prikklok passé?”
          </a>{' '}
          (persbericht, 3 december 2019)
        </li>
        <li>
          Securex —{' '}
          <a
            href="https://www.securex.be/nl/lex4you/werkgever/nieuws/tijdsregistratie-verplicht-vanaf-2027"
            rel="nofollow noopener"
            target="_blank"
          >
            “Tijdsregistratie verplicht vanaf 2027”
          </a>
        </li>
        <li>
          SD&nbsp;Worx —{' '}
          <a
            href="https://www.sdworx.be/nl-be/nieuws-inspiratie/time-workforce-management/arbeidstijdsregistratie"
            rel="nofollow noopener"
            target="_blank"
          >
            “7 vragen over de verplichte arbeidstijdsregistratie”
          </a>
        </li>
      </ul>

      <p className="blog-prose__note">Bronnen gecontroleerd op 4 december 2026.</p>
    </>
  )
}
