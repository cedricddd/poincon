import type { BlogMeta } from '@/lib/blog'
import { Link } from '@/i18n/navigation'
import { Callout, KeyTakeaway } from '../_components'

export const meta: BlogMeta = {
  title: 'Biometrische prikklok: wat zegt de wet in België?',
  description:
    'Prikklok met vingerafdruk of gezichtsherkenning: hoe ze werkt, wat de GDPR zegt, de boete van € 45.000 in België en de wettige alternatieven.',
  publishedAt: '2026-12-04',
  updatedAt: '2026-12-04',
  keywords: [
    'biometrische prikklok',
    'prikklok vingerafdruk',
    'tijdsregistratie vingerafdruk',
    'prikklok gezichtsherkenning',
    'biometrische tijdsregistratie',
    'biometrie op de werkplek',
    'prikklok wetgeving',
  ],
  faq: [
    {
      q: 'Hoe werkt een biometrische prikklok?',
      a: 'Bij de registratie meet het toestel de vingerafdruk of het gezicht van de werknemer en maakt er een template van, een reeks cijfers die de persoon beschrijft. Bij elke prikbeweging meet het opnieuw, vergelijkt met de opgeslagen templates en noteert het tijdstip op naam van de herkende persoon.',
    },
    {
      q: 'Is een biometrische prikklok verboden in België?',
      a: 'Niet formeel, maar ze is in de praktijk bijna onmogelijk te rechtvaardigen om arbeidstijd te registreren. Biometrische gegevens mogen in principe niet verwerkt worden (artikel 9 GDPR), de toestemming van een werknemer geldt niet als vrij, en geen Belgische wet voorziet biometrie voor tijdsregistratie.',
    },
    {
      q: 'Volstaat de schriftelijke toestemming van de werknemer?',
      a: 'Nee. Volgens de Gegevensbeschermingsautoriteit maakt de machtsverhouding tussen werkgever en werknemer een echt vrije toestemming onmogelijk. In de beslissing van 6 september 2024 volstond de handtekening onder de onthaaldocumenten niet.',
    },
    {
      q: 'Valt gezichtsherkenning onder dezelfde regels als een vingerafdruk?',
      a: 'Ja. Zodra een gezicht geanalyseerd wordt om iemand uniek te identificeren, is het een biometrisch gegeven in de zin van de GDPR, met dezelfde regels als een vingerafdruk.',
    },
    {
      q: 'Wat als we al een prikklok met vingerafdruk gebruiken?',
      a: 'Schakel over op een niet-biometrische methode (badge, persoonlijke code, app), wis de opgeslagen biometrische templates en werk de informatie aan de werknemers en het register van verwerkingsactiviteiten bij. Veel biometrische toestellen aanvaarden ook een badge of code.',
    },
    {
      q: 'En in Nederland?',
      a: 'Daar geldt dezelfde Europese regel. De Autoriteit Persoonsgegevens legde in 2020 een boete van € 725.000 op aan een bedrijf dat zijn personeel met de vingerafdruk liet prikken.',
    },
    {
      q: 'Wat is een alternatief voor een biometrische prikklok?',
      a: 'Een persoonlijke code op een gedeelde terminal, een app op de smartphone of een QR-code op de werkplek. Met een tijdstempel op de server en een logboek van correcties beperken ze fraude zonder biometrische gegevens te verwerken.',
    },
  ],
}

export default function Body() {
  return (
    <>
      <KeyTakeaway>
        <ul>
          <li>
            <strong>Vingerafdruk, gezicht, handpalm, iris</strong>: het zijn biometrische gegevens, waarvan de
            verwerking <strong>in principe verboden</strong> is (artikel 9 GDPR).
          </li>
          <li>
            De <strong>toestemming van de werknemer volstaat niet</strong>: in een arbeidsrelatie geldt ze niet als
            vrij.
          </li>
          <li>
            Op <strong>6 september 2024</strong> kreeg een Belgische werkgever een <strong>boete van € 45.000</strong>{' '}
            voor tijdsregistratie met de vingerafdruk.
          </li>
          <li>
            Een badge, een persoonlijke code of een app doen hetzelfde werk, <strong>zonder GDPR-risico</strong>.
          </li>
        </ul>
      </KeyTakeaway>

      <p>
        Prikklokken met vingerafdruk of gezichtsherkenning worden overal verkocht, vaak voor een paar honderd
        euro, met een aantrekkelijk argument: niemand kan nog voor een collega prikken. Technisch werkt dat.
        Juridisch is het in België een ander verhaal, en met de{' '}
        <Link href="/blog/verplichte-tijdregistratie-belgie-2027">verplichte tijdsregistratie die voor 2027
        verwacht wordt</Link>, zullen veel ondernemingen zich de vraag stellen.
      </p>

      <h2>Hoe werkt een biometrische prikklok?</h2>
      <p>
        Een biometrische prikklok herkent de werknemer aan een deel van zijn lichaam, in plaats van aan een badge
        of een code. Dat gebeurt in twee stappen:
      </p>
      <ol>
        <li>
          <strong>De registratie</strong>: bij de indiensttreding scant het toestel de vingerafdruk of het
          gezicht en maakt er een <strong>template</strong> van, een reeks cijfers die de kenmerken van de persoon
          beschrijft. Die template wordt bewaard in de prikklok of in de software die erbij hoort.
        </li>
        <li>
          <strong>Het prikken</strong>: bij elke doorgang meet het toestel opnieuw, vergelijkt het resultaat met de
          opgeslagen templates en noteert het tijdstip van aankomst of vertrek op naam van de herkende persoon.
        </li>
      </ol>
      <p>Gangbare toestellen werken met:</p>
      <ul>
        <li>de <strong>vingerafdruk</strong>, het meest verspreid en het goedkoopst;</li>
        <li>
          <strong>gezichtsherkenning</strong>, zonder aanraking, vaak op een tablet;
        </li>
        <li>het aderpatroon van de handpalm of de vinger;</li>
        <li>de iris, zeldzamer.</li>
      </ul>
      <p>
        Voor de GDPR zijn dat allemaal <strong>biometrische gegevens</strong>: ze komen voort uit een technische
        verwerking van de fysieke kenmerken van een persoon en maken het mogelijk die persoon{' '}
        <strong>uniek te identificeren</strong>. Of het toestel een beeld bewaart of alleen een versleutelde
        template, maakt niet uit: zodra het dient om iemand te herkennen, gaat het om een biometrisch gegeven.
      </p>

      <h2>Waarom het in principe verboden is</h2>
      <p>
        Biometrische gegevens behoren tot de <strong>bijzondere categorieën</strong> van artikel 9 van de GDPR
        (in het Nederlands ook AVG). De verwerking ervan is verboden, tenzij de werkgever zich op een van de
        voorziene uitzonderingen kan beroepen. Voor een prikklok houdt geen enkele echt stand:
      </p>
      <ul>
        <li>
          <strong>Toestemming</strong>: de Gegevensbeschermingsautoriteit (GBA) oordeelt dat zo&apos;n
          toestemming, gezien de machtsverhouding tussen werkgever en werknemer, niet “vrij” kan zijn.
        </li>
        <li>
          <strong>Een wettelijke basis</strong>: er zou een Belgische wet nodig zijn die biometrie voorziet voor
          tijdsregistratie. Die bestaat niet. Volgens de GBA is op de werkplek “quasi steeds een wettelijk
          grondslag vereist”.
        </li>
      </ul>

      <h2>Vingerafdruk of gezichtsherkenning: dezelfde regel</h2>
      <p>
        Prikklokken met gezichtsherkenning worden vaak voorgesteld als moderner of hygiënischer dan een
        vingerafdruklezer. Juridisch verandert dat niets: een gezicht dat geanalyseerd wordt om iemand te
        identificeren is een biometrisch gegeven, net als een vingerafdruk. Beide vallen onder artikel 9 van de
        GDPR, met dezelfde verboden en dezelfde uitzonderingen die voor gewoon prikken niet te vinden zijn.
      </p>

      <h2>De beslissing van de GBA van 6 september 2024: € 45.000 boete</h2>
      <p>
        De Geschillenkamer van de GBA heeft een werkgever gesanctioneerd die zijn personeel, zo&apos;n 200
        mensen op twee sites, liet prikken met de vingerafdruk. De vastgestelde tekortkomingen:
      </p>
      <ul>
        <li>
          <strong>Een toestemming die noch geïnformeerd noch vrij was</strong>: de onthaalbrochure informeerde
          onvoldoende, en de handtekening onder de documenten bewees geen echte instemming;
        </li>
        <li>
          <strong>Een schending van de minimale gegevensverwerking</strong>: minder ingrijpende middelen (badge,
          kaart, toegangscode) bereikten hetzelfde doel;
        </li>
        <li>
          <strong>Geen gegevensbeschermingseffectbeoordeling (DPIA)</strong>, terwijl de verwerking aan meerdere
          criteria voldeed die ze verplicht maakten;
        </li>
        <li>
          <strong>Doeleinden die niet vooraf gedocumenteerd waren</strong>: sommige rechtvaardigingen werden pas
          tijdens de procedure aangevoerd.
        </li>
      </ul>
      <p>
        De boodschap is duidelijk: wanneer een badge of een code volstaat, is biometrie onevenredig.
      </p>

      <h2>De minimumvoorwaarden, als u toch wilt</h2>
      <p>
        De{' '}
        <a
          href="https://www.gegevensbeschermingsautoriteit.be/publications/aanbeveling-nr.01-2021-van-1-december-2021.pdf"
          rel="nofollow noopener"
          target="_blank"
        >
          aanbeveling 01/2021
        </a>{' '}
        van de GBA en haar pagina over biometrie op de werkplek leggen een zeer strikt kader op:
      </p>
      <ul>
        <li>
          de biometrische template moet <strong>door de werknemer zelf</strong> bewaard worden (bijvoorbeeld op
          zijn badge), niet in een centrale databank van de werkgever, behalve in uitzonderlijke gevallen;
        </li>
        <li>
          wie weigert, moet een <strong>gelijkwaardig alternatief</strong> krijgen, zonder nadelige gevolgen;
        </li>
        <li>
          een DPIA, volledige informatie en een vermelding in het register van verwerkingsactiviteiten.
        </li>
      </ul>
      <p>
        De meeste biometrische prikklokken op de markt bewaren de vingerafdrukken in het toestel of in centrale
        software: ze voldoen dus niet aan de eerste voorwaarde. En als iedereen toch een alternatief moet
        krijgen, voegt biometrie weinig meer toe.
      </p>

      <h2>En in Nederland?</h2>
      <p>
        Daar geldt dezelfde Europese regel. In april 2020 legde de Autoriteit Persoonsgegevens een{' '}
        <a
          href="https://www.accountant.nl/nieuws/2020/4/bedrijf-krijgt-boete-voor-gebruik-vingerafdrukken-personeel/"
          rel="nofollow noopener"
          target="_blank"
        >
          boete van € 725.000
        </a>{' '}
        op aan een bedrijf dat de vingerafdrukken van zijn werknemers gebruikte voor aanwezigheids- en
        tijdsregistratie. Ook daar oordeelde de toezichthouder dat de toestemming van het personeel niet geldig
        was.
      </p>

      <h2>U hebt al een biometrische prikklok? Wat nu</h2>
      <ol>
        <li>
          <strong>Stop met het registreren</strong> van nieuwe werknemers via vingerafdruk of gezicht.
        </li>
        <li>
          <strong>Schakel over op een niet-biometrische modus</strong>. Veel toestellen aanvaarden ook een badge of
          een code: controleer dat voor u nieuw materiaal koopt.
        </li>
        <li>
          <strong>Wis de biometrische templates</strong>, in het toestel en in de bijbehorende software, en houd
          een spoor van die verwijdering bij.
        </li>
        <li>
          <strong>Werk de informatie bij</strong> die de werknemers krijgen (arbeidsreglement of afzonderlijke
          nota) en het register van verwerkingsactiviteiten.
        </li>
        <li>
          <strong>Bewaar de prikgegevens</strong> zelf (aankomst- en vertrektijden): die blijven nodig voor uw
          sociale verplichtingen.
        </li>
      </ol>

      <h2>Welke alternatieven voor een biometrische prikklok?</h2>
      <p>
        Het belangrijkste argument voor biometrie is dat een collega niet voor een ander kan prikken. Andere
        methodes bereiken dat doel zonder biometrische gegevens:
      </p>
      <table>
        <thead>
          <tr>
            <th>Methode</th>
            <th>Voor wie</th>
            <th>Wat fraude beperkt</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Persoonlijke code op een terminal</td>
            <td>Werkplaats, winkel, kantoor met één ingang</td>
            <td>Eén code per persoon, die u niet uitleent zoals een badge</td>
          </tr>
          <tr>
            <td>QR-code op de site</td>
            <td>Werven, klanten, meerdere locaties</td>
            <td>
              Een QR-code die om de paar seconden verandert: een foto doorsturen helpt niet, u moet ter plaatse zijn
            </td>
          </tr>
          <tr>
            <td>App op de smartphone</td>
            <td>Mobiele teams, telewerk</td>
            <td>Persoonlijk account met wachtwoord</td>
          </tr>
          <tr>
            <td>Badge</td>
            <td>Sites die al lezers hebben</td>
            <td>Weinig: een badge is snel uitgeleend</td>
          </tr>
        </tbody>
      </table>
      <p>Welke methode u ook kiest, voeg toe:</p>
      <ul>
        <li>
          een <strong>tijdstempel op de server</strong>, die niet vanaf het toestel te wijzigen is;
        </li>
        <li>
          een <strong>auditlogboek</strong> dat elke correctie bijhoudt: wie, wanneer en waarom;
        </li>
        <li>een regelmatige goedkeuring van de uren door de verantwoordelijke, die inconsistenties snel ziet.</li>
      </ul>
      <p>
        Voor de andere methodes en hun GDPR-regels (badge, app, gps), zie{' '}
        <Link href="/blog/prikklok-gdpr-belgie">Prikklok en GDPR in België</Link>.
      </p>

      <Callout>
        Pointon werkt <strong>zonder biometrie en zonder gps</strong>: persoonlijke code op een gedeelde terminal,
        dynamische QR-code op de site, app op de smartphone, tijdstempel op de server en auditlogboek. U kunt het
        gratis uitproberen, zonder bankkaart: <Link href="/signup">maak een account aan</Link> of{' '}
        <Link href="/comparaison">vergelijk de oplossingen</Link>.
      </Callout>

      <h2>Meer lezen</h2>
      <ul>
        <li>
          <Link href="/blog/prikklok-gdpr-belgie">Prikklok en GDPR in België: gps, biometrie en privacy</Link>
        </li>
        <li>
          <Link href="/blog/verplichte-tijdregistratie-belgie-2027">
            Verplichte tijdregistratie in België (2027): wat zegt de wet?
          </Link>
        </li>
        <li>
          <Link href="/blog/mobiele-prikklok-smartphone">Prikklok op smartphone: app, QR-code of tablet?</Link>
        </li>
      </ul>

      <h2>Bronnen</h2>
      <ul>
        <li>
          Gegevensbeschermingsautoriteit —{' '}
          <a
            href="https://www.gegevensbeschermingsautoriteit.be/publications/beslissing-ten-gronde-nr.-114-2024.pdf"
            rel="nofollow noopener"
            target="_blank"
          >
            Beslissing ten gronde 114/2024 van 6 september 2024
          </a>
        </li>
        <li>
          Gegevensbeschermingsautoriteit —{' '}
          <a
            href="https://www.gegevensbeschermingsautoriteit.be/professioneel/thema-s/privacy-op-de-werkplek/gevoelige-gegevens/biometrie-op-de-werkplek"
            rel="nofollow noopener"
            target="_blank"
          >
            “Biometrie op de werkplek”
          </a>
        </li>
        <li>
          Gegevensbeschermingsautoriteit —{' '}
          <a
            href="https://www.gegevensbeschermingsautoriteit.be/publications/aanbeveling-nr.01-2021-van-1-december-2021.pdf"
            rel="nofollow noopener"
            target="_blank"
          >
            Aanbeveling 01/2021 van 1 december 2021 over de verwerking van biometrische gegevens
          </a>
        </li>
        <li>
          Claeys &amp; Engels —{' '}
          <a
            href="https://www.claeysengels.be/nl-be/nieuws-events/verwerking-van-biometrische-gegevens-op-het-werk-het-gebruik-van-een"
            rel="nofollow noopener"
            target="_blank"
          >
            “Het gebruik van een tijdsregistratiesysteem met vingerafdrukken schendt de GDPR”
          </a>
        </li>
        <li>
          Securex —{' '}
          <a
            href="https://www.securex.be/nl/lex4you/werkgever/nieuws/%E2%82%AC-45-000-boete-voor-tijdsregistratie-met-vingerafdrukken"
            rel="nofollow noopener"
            target="_blank"
          >
            “€ 45.000 boete voor tijdsregistratie met vingerafdrukken”
          </a>
        </li>
        <li>
          Accountant.nl —{' '}
          <a
            href="https://www.accountant.nl/nieuws/2020/4/bedrijf-krijgt-boete-voor-gebruik-vingerafdrukken-personeel/"
            rel="nofollow noopener"
            target="_blank"
          >
            “Bedrijf krijgt boete voor gebruik vingerafdrukken personeel”
          </a>
        </li>
      </ul>

      <p className="blog-prose__note">
        Bronnen gecontroleerd op 4 december 2026. Dit artikel informeert en vervangt geen juridisch advies.
      </p>
    </>
  )
}
