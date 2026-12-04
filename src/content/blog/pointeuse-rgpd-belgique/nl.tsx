import type { BlogMeta } from '@/lib/blog'
import { Link } from '@/i18n/navigation'
import { Callout, KeyTakeaway } from '../_components'

export const meta: BlogMeta = {
  title: 'Prikklok en GDPR in België: gps, biometrie en privacy',
  description:
    'Badge, app, gps of vingerafdruk: welke prikmethodes zijn GDPR-conform? Uw verplichtingen (informatie, register, 5 jaar bewaren) volgens de GBA.',
  publishedAt: '2026-12-04',
  updatedAt: '2026-12-04',
  keywords: [
    'prikklok gdpr',
    'prikklok privacy',
    'tijdsregistratie gdpr',
    'prikklok zonder gps',
    'gps werknemers gdpr',
    'tijdsregistratie privacy werknemers',
  ],
  faq: [
    {
      q: 'Is een prikklok met vingerafdruk wettelijk in België?',
      a: 'In de praktijk niet, om arbeidstijd te registreren. Een vingerafdruk is een gevoelig gegeven en de Gegevensbeschermingsautoriteit oordeelt dat de toestemming van een werknemer in een arbeidsrelatie niet “vrij” is. In 2024 kreeg een werkgever een boete van € 45.000 voor tijdsregistratie met de vingerafdruk.',
    },
    {
      q: 'Mag gps gebruikt worden op het moment van prikken?',
      a: 'Ja, op voorwaarde dat de GDPR strikt nageleefd wordt: doel beperkt tot het prikken, voorafgaande informatie aan de werknemers, proportionaliteit. Het continu volgen van verplaatsingen via gps is veel strenger beperkt en mag niet dienen om permanent toezicht te houden.',
    },
    {
      q: 'Welke prikmethodes stellen geen GDPR-probleem?',
      a: 'Een badge, een mobiele app, een persoonlijke code of HR-software. Ze registreren alleen een identificatie en een tijdstip: het minimum aan gegevens, in lijn met het principe van minimale gegevensverwerking.',
    },
    {
      q: 'Hoe lang moeten prikgegevens bewaard worden?',
      a: 'Vijf jaar. De gegevens moeten toegankelijk blijven voor de betrokken werknemer en na die periode gewist of geanonimiseerd worden.',
    },
  ],
}

export default function Body() {
  return (
    <>
      <KeyTakeaway>
        <ul>
          <li>
            <strong>Badge, app, code, HR-software</strong>: geen enkel GDPR-probleem, deze methodes registreren het
            strikte minimum.
          </li>
          <li>
            <strong>Vingerafdruk, gezichtsherkenning</strong>: te vermijden. De Gegevensbeschermingsautoriteit
            vindt ze onevenredig voor gewoon prikken (boete van € 45.000 in 2024).
          </li>
          <li>
            <strong>Gps op het moment van prikken</strong>: mogelijk, maar strikt omkaderd. Geen continue opvolging
            van verplaatsingen.
          </li>
          <li>
            Voorafgaande informatie aan de werknemers verplicht · gegevens <strong>5 jaar</strong> bewaren.
          </li>
        </ul>
      </KeyTakeaway>

      <p>
        De{' '}
        <Link href="/blog/verplichte-tijdregistratie-belgie-2027">verplichte tijdsregistratie die voor 2027
        gepland is</Link>{' '}
        zegt niet <em>hoe</em> u moet prikken. Het is de GDPR die de grenzen trekt. Goed nieuws: de meest
        gebruikte methodes zijn ook het eenvoudigst in orde te brengen.
      </p>

      <h2>De methodes zonder enig probleem</h2>
      <p>
        Een badge, een app op de smartphone, een persoonlijke code op een terminal of HR-software in de browser:
        ze registreren allemaal alleen <strong>een identificatie en een tijdstip</strong>. Dat is precies het
        principe van minimale gegevensverwerking uit de GDPR: u verzamelt alleen wat nodig is voor het doel.
        Niets gevoeligs, niets onevenredigs.
      </p>

      <h2>Biometrische prikklok: waarom te vermijden</h2>
      <p>
        De vingerafdruk en gezichtsherkenning zijn <strong>biometrische gegevens</strong>, een bijzondere
        categorie in de zin van artikel 9 van de GDPR. De verwerking ervan is in principe verboden, behoudens
        uitzondering.
      </p>
      <p>
        In een beslissing van <strong>6 september 2024</strong> legde de Gegevensbeschermingsautoriteit een{' '}
        <strong>boete van € 45.000</strong> op aan een werkgever die de vingerafdruk gebruikte om te laten
        prikken. De redenen:
      </p>
      <ul>
        <li>
          de <strong>toestemming was niet “vrij”</strong>: in een arbeidsrelatie maakt de machtsverhouding een
          echt vrijwillige toestemming onmogelijk (en hier werd ze bovendien afgeleid uit de handtekening onder de
          onthaaldocumenten);
        </li>
        <li>de voorafgaande informatie aan de werknemers was onvoldoende;</li>
        <li>
          er <strong>bestonden minder ingrijpende systemen</strong> om hetzelfde doel te bereiken: een schending
          van het principe van minimale gegevensverwerking;
        </li>
        <li>geen gegevensbeschermingseffectbeoordeling (DPIA), onvolledig register van verwerkingen.</li>
      </ul>
      <p>
        De GBA is daar consequent in: biometrie is <strong>zelden gerechtvaardigd</strong> voor tijdsregistratie.
      </p>
      <p>
        Minimumvoorwaarden, gezichtsherkenning, wat te doen als u al een toestel met vingerafdruk hebt: zie{' '}
        <Link href="/blog/biometrische-prikklok-belgie">Biometrische prikklok: wat zegt de wet in België?</Link>
      </p>

      <h2>Gps op het moment van prikken</h2>
      <p>
        De locatie registreren <em>op het moment van prikken</em> kan als objectief en betrouwbaar beschouwd
        worden, als de vier principes die de GBA in herinnering brengt gerespecteerd worden:{' '}
        <strong>wettigheid, legitimiteit, proportionaliteit en transparantie</strong>. Concreet: het doel is
        beperkt tot het prikken, de werknemers worden vooraf geïnformeerd en er worden niet meer gegevens
        verzameld dan nodig.
      </p>
      <p>
        Het <strong>continu volgen via gps</strong> van de verplaatsingen van een werknemer is een heel ander
        verhaal: dat is alleen toegelaten in welbepaalde gevallen (veiligheid, logistiek) en nooit als middel voor
        permanent toezicht. Een prikklok heeft het niet nodig.
      </p>

      <h2>Uw GDPR-verplichtingen in de praktijk</h2>
      <ul>
        <li>
          <strong>Informeer</strong> de werknemers: doel, verzamelde gegevens, bewaartermijn en hun rechten, in het
          arbeidsreglement of in een afzonderlijke nota, <em>voor</em> de ingebruikname.
        </li>
        <li>
          <strong>Vermeld</strong> de verwerking in het register van verwerkingsactiviteiten.
        </li>
        <li>
          Voer een <strong>gegevensbeschermingseffectbeoordeling (DPIA)</strong> uit als de verwerking een hoog
          risico inhoudt (dat is zo voor biometrie, zelden voor een badge).
        </li>
        <li>
          <strong>Bewaar</strong> de gegevens vijf jaar, houd ze toegankelijk voor de betrokken werknemer en wis
          of anonimiseer ze daarna.
        </li>
        <li>
          <strong>Beveilig</strong> de toegang (versleuteling, beperkte rechten) en houd een spoor bij van elke
          wijziging.
        </li>
      </ul>

      <Callout>
        Pointon registreert aankomst en vertrek met een tijdstempel op de server,{' '}
        <strong>zonder gps en zonder biometrie</strong>, met een auditlogboek dat elke correctie bijhoudt. U kunt
        het gratis uitproberen: <Link href="/signup">maak een account aan</Link> of{' '}
        <Link href="/comparaison">vergelijk de oplossingen</Link>.
      </Callout>

      <h2>Meer lezen</h2>
      <ul>
        <li>
          <Link href="/blog/biometrische-prikklok-belgie">Biometrische prikklok: wat zegt de wet in België?</Link>
        </li>
        <li>
          <Link href="/blog/mobiele-prikklok-smartphone">Prikklok op smartphone: app, QR-code of tablet?</Link>
        </li>
        <li>
          <Link href="/blog/verplichte-tijdregistratie-belgie-2027">
            Verplichte tijdregistratie in België (2027): wat zegt de wet?
          </Link>
        </li>
        <li>
          <Link href="/blog/tijdsregistratie-methode-kiezen">Arbeidstijd registreren: welke methode kiezen?</Link>
        </li>
      </ul>

      <h2>Bronnen</h2>
      <ul>
        <li>
          Gegevensbeschermingsautoriteit —{' '}
          <a
            href="https://www.gegevensbeschermingsautoriteit.be/professioneel/thema-s/privacy-op-de-werkplek/gevoelige-gegevens/biometrie-op-de-werkplek"
            rel="nofollow noopener"
            target="_blank"
          >
            “Biometrie op de werkplek”
          </a>{' '}
          en{' '}
          <a
            href="https://www.gegevensbeschermingsautoriteit.be/professioneel/thema-s/privacy-op-de-werkplek/toezicht-van-de-werkgever/geolocalisatie"
            rel="nofollow noopener"
            target="_blank"
          >
            “Geolocalisatie”
          </a>
        </li>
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
          Claeys &amp; Engels —{' '}
          <a
            href="https://www.claeysengels.be/nl-be/nieuws-events/verwerking-van-biometrische-gegevens-op-het-werk-het-gebruik-van-een"
            rel="nofollow noopener"
            target="_blank"
          >
            “Het gebruik van een tijdsregistratiesysteem met vingerafdrukken schendt de GDPR”
          </a>
        </li>
      </ul>

      <p className="blog-prose__note">
        Bronnen gecontroleerd op 4 december 2026. De hier geciteerde beslissing van de Gegevensbeschermingsautoriteit
        (6 september 2024) blijft de referentie voor biometrie op de werkplek.
      </p>
    </>
  )
}
