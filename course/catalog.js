'use strict';

(function (root, factory) {
  const kali = typeof module === 'object' && module.exports
    ? require('./kali.js')
    : root.KaliCourseData;
  const api = factory(kali);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.CyberCourse = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (kali) {
  const PRODUCT = {
    id: 'cybersikkerhet-fra-scratch',
    title: 'Cybersikkerhet fra scratch',
    priceKr: 60,
    currency: 'NOK',
    priceLabel: '60 kr',
    previewChapterId: 'start',
  };

  function chapter(spec) {
    return {
      id: spec.id,
      title: spec.title,
      minutes: spec.minutes || 7,
      summary: spec.summary,
      goals: spec.goals,
      ai: spec.ai || '',
      blocks: spec.blocks,
      quiz: {
        question: spec.question,
        choices: spec.choices,
        answer: spec.answer,
      },
    };
  }

  function introModules() {
    return [
      {
        id: 'grunnlag',
        title: 'Grunnlag',
        chapters: [
          chapter({
            id: 'start',
            title: 'Start her',
            minutes: 6,
            summary: 'Hva kurset er, hva det koster, og hva det ikke lærer deg.',
            goals: [
              'Forklare cybersikkerhet uten forkunnskap',
              'Si at pakken koster 60 kr og at det første kapittelet er åpent',
            ],
            blocks: [
              {
                heading: 'Uten forkunnskap',
                text: 'Cybersikkerhet er arbeidet med å hindre at systemer, data og mennesker blir utsatt for uønsket tilgang, endring eller stans. Du trenger ikke kunne Linux fra før. Dette innledningskurset gir deg ordene, lovgrensen og AI-ene som allerede er satt opp i prosjektene dine.',
              },
              {
                heading: 'Prisen',
                text: 'Pakken heter Cybersikkerhet fra scratch og koster 60 kr. Du får innledningskurset og Kali-kapitlene. Det første kapittelet er åpent, så du kan se formen. Resten åpnes når kjøpet er registrert på denne telefonen. Kort og Vipps er ikke koblet til i denne versjonen, så registreringen trekker ingen penger.',
              },
              {
                heading: 'Hva du ikke får',
                text: 'Kurset lærer deg ikke å angripe systemer du ikke eier. Kali er delt opp slik at hvert verktøy er ett kapittel. Kapittelet sier hva verktøyet er, hva forsvaret kan lære, og hvor grensen går. Det gir ingen kommando.',
              },
            ],
            question: 'Hva koster hele pakken?',
            choices: ['60 kr', 'Ingenting, alt er åpent', 'Et månedlig abonnement'],
            answer: 0,
          }),
          chapter({
            id: 'risiko',
            title: 'Trussel, sårbarhet, risiko',
            summary: 'Tre ord som holder resten av kurset på plass.',
            goals: [
              'Skille trussel, sårbarhet og konsekvens',
              'Bruke ordene på noe du selv eier',
            ],
            blocks: [
              {
                heading: 'Tre ord',
                text: 'En trussel er noe som kan skade. En sårbarhet er en svakhet som gjør skaden mulig. Risiko er hvor sannsynlig det er, og hvor mye det betyr hvis det skjer. Uten alle tre blir du enten likegyldig eller redd for alt.',
              },
              {
                heading: 'Et hverdagseksempel',
                text: 'En gammel tjeneste på en maskin du eier, er en sårbarhet. Noen som leter etter akkurat den tjenesten, er en trussel. At en kundeliste eller egne bilder kan komme på avveie, er konsekvensen. Du trenger ikke et verktøy for å si den setningen.',
              },
              {
                heading: 'Hva du gjør med den',
                text: 'Fjern svakheten du selv rår over: oppdater, slå av tjenesten, eller steng den inne. Du kan ikke fjerne alle trusler. Du kan gjøre dem mindre interessante ved å ha mindre liggende åpent.',
              },
            ],
            question: 'Hva er en sårbarhet?',
            choices: [
              'En person som vil skade deg',
              'En svakhet som gjør skaden mulig',
              'En logglinje',
            ],
            answer: 1,
          }),
          chapter({
            id: 'cia',
            title: 'Hemmelig, ekte og oppe',
            summary: 'Konfidensialitet, integritet og tilgjengelighet, sagt uten forkortelse først.',
            goals: [
              'Forklare de tre målene med egne ord',
              'Kjenne igjen hvilket mål som ryker i et eksempel',
            ],
            blocks: [
              {
                heading: 'Tre mål',
                text: 'Hemmelig betyr at det som skal holdes unna fremmede, faktisk holdes unna. Ekte betyr at data ikke endres i det skjulte. Oppe betyr at tjenesten er der når noen trenger den. På fagspråket heter det konfidensialitet, integritet og tilgjengelighet.',
              },
              {
                heading: 'De ryker hver for seg',
                text: 'En lest melding er et brudd på hemmelighold, selv om teksten ikke ble endret. En endret kontonummer er et brudd på ekthet, selv om siden fortsatt er oppe. Et nett som er nede, er et brudd på tilgjengelighet, selv om ingen leste noe.',
              },
              {
                heading: 'Derfor er det ikke ett tiltak',
                text: 'Kryptering hjelper på hemmelighold. Kopi og sjekksummer hjelper på ekthet. En reserve og et enkelt oppsett hjelper på at tjenesten er oppe. Ett passord løser ikke alle tre.',
              },
            ],
            question: 'Noen endrer et kontonummer uten at siden går ned. Hva ryker?',
            choices: ['At tjenesten er oppe', 'At dataene er ekte', 'At strømmen er billig'],
            answer: 1,
          }),
          chapter({
            id: 'lov',
            title: 'Lov og tillatelse',
            summary: 'Uberettiget tilgang er straffbart. Øving skjer på det du eier, eller der du har skriftlig lov.',
            goals: [
              'Si at «jeg ville bare se» ikke er tillatelse',
              'Be om skriftlig lov fra den som eier systemet',
            ],
            blocks: [
              {
                heading: 'Grensen',
                text: 'I Norge er det straffbart å skaffe seg uberettiget tilgang til datasystemer, data eller andres kommunikasjon. Det gjelder også når du bare ser, gjetter et passord, eller tester en side du fant åpen. Dette kapittelet er ikke juridisk rådgivning.',
              },
              {
                heading: 'Hva som holder',
                text: 'Lovlig øving skjer på maskiner du eier, eller der du har skriftlig tillatelse fra den som eier systemet. Tillatelsen bør si hva du får undersøke. Et muntlig kjør på fra en kollega er et dårlig grunnlag hvis kollegaen ikke eier systemet.',
              },
              {
                heading: 'Når du er i tvil',
                text: 'La være å trykke, og spør eieren. At noe svarer på internett, er ikke et ja. At du ikke rakk å endre noe, gjør det ikke lovlig i etterkant.',
              },
            ],
            question: 'Når er en test lovlig i dette kurset?',
            choices: [
              'Når systemet ligger åpent på internett',
              'Når du ikke endrer noe, bare ser',
              'Når du eier systemet, eller har skriftlig lov fra eieren',
            ],
            answer: 2,
          }),
          chapter({
            id: 'lab',
            title: 'Din egen lab',
            summary: 'En lab er maskiner du eier. Ingenting fra andre tas med inn.',
            goals: [
              'Sette opp øving på utstyr du eier',
              'Skrive ned hva du endret, så du kan sette det tilbake',
            ],
            blocks: [
              {
                heading: 'Hva en lab er',
                text: 'En lab er en gammel PC, en virtuell maskin eller et hjemmenett du selv eier. Der kan du skru av en tjeneste, lese en logg og ta en kopi uten å tråkke på noen andre. Kali kan bo i den laben. Den kan også bli stående som et vanlig system du må passe på.',
              },
              {
                heading: 'Hva som ikke skal inn',
                text: 'Ikke kopier andres data, andres disker eller andres trafikk inn for å ha noe å øve på. Syntetiske eksempler, altså diktede logger og filer, er nok til å lære formen. Ekte personopplysninger hører ikke hjemme i en øvelse.',
              },
              {
                heading: 'Notatet',
                text: 'Skriv ned hva du endret, og når. Da kan du sette maskinen tilbake, og du vet forskjell på et funn og noe du selv gjorde i sted.',
              },
            ],
            question: 'Hva er greit å ha med i laben?',
            choices: [
              'En disk du fant, så du har noe ekte å lese',
              'Maskiner du eier, og diktede eksempler',
              'Trafikk fra gjestenettet på jobb',
            ],
            answer: 1,
          }),
          chapter({
            id: 'konto',
            title: 'Konto, passord og flerfaktor',
            summary: 'Langt og unikt, pluss en ekstra faktor der det finnes.',
            goals: [
              'Forklare hvorfor gjenbruk velter flere kontoer',
              'Slå på flerfaktor der tjenesten tilbyr det',
            ],
            blocks: [
              {
                heading: 'Hemmeligheten',
                text: 'Et passord skal være langt og bare brukes ett sted. En passordfrase du husker, slår et kort ord med et tall etter. Samme passord på to tjenester betyr at et lekkasje ett sted åpner det andre.',
              },
              {
                heading: 'Den andre faktoren',
                text: 'Flerfaktor er noe i tillegg til passordet, ofte en kode på en enhet du har. Den stopper den som bare har passordet. Slå den på der tjenesten tilbyr det, særlig på e-post, fordi e-posten brukes til å nullstille alt det andre.',
              },
              {
                heading: 'Gjetting',
                text: 'Et verktøy som prøver mange passord mot en konto du ikke eier, er ikke en øvelse. Forsvaret på kontoer du eier, er lengde, unikhet, låsing etter feil, og flerfaktor. Kapitlene om passordverktøy senere gir ingen gjetteliste.',
              },
            ],
            question: 'Hvilken konto bør få flerfaktor først?',
            choices: [
              'E-posten, fordi den nullstiller de andre',
              'En konto du ikke bruker',
              'Ingen. Et kort passord holder hvis det er unikt',
            ],
            answer: 0,
          }),
          chapter({
            id: 'herding',
            title: 'Oppdater og herd',
            summary: 'Det meste som går galt i et lite miljø, var gammelt eller unødvendig åpent.',
            goals: [
              'Oppdatere det du kjører',
              'Skru av tjenester du ikke bruker',
            ],
            blocks: [
              {
                heading: 'To vaner',
                text: 'Oppdater programmer og utstyr du eier, også ruteren. Skru av tjenester du ikke bruker. Herding er det andre: minst mulig står åpent, og folk har bare de rettighetene de trenger.',
              },
              {
                heading: 'Rettigheter',
                text: 'En hverdagskonto skal ikke være administrator hele dagen. En databasebruker skal ikke kunne alt på tjeneren. Når noe blir misbrukt, stopper skaden tidligere hvis kontoen ikke kunne alt.',
              },
              {
                heading: 'Utstyret du glemmer',
                text: 'Ruteren, skriveren og den gamle nettpressen har også programvare. Den blir sjelden oppdatert av seg selv. Hvis du ikke vet hvordan du oppdaterer den, er den et bevisst valg du bør skrive ned, ikke en overraskelse.',
              },
            ],
            question: 'Hva er herding?',
            choices: [
              'Å la alt stå på, men bytte navn på nettverket',
              'Å ha minst mulig åpent, og ikke mer rettighet enn nødvendig',
              'Å slå av oppdateringer så ingenting endrer seg',
            ],
            answer: 1,
          }),
          chapter({
            id: 'logger',
            title: 'Logger',
            summary: 'En logg er maskinens dagbok. Den kan inneholde personopplysninger.',
            goals: [
              'Lese en logg som et signal, ikke som en dom',
              'Holde logger på en maskin dere kontrollerer',
            ],
            blocks: [
              {
                heading: 'Dagboken',
                text: 'En logg kan vise feilede pålogginger, nye kontoer, oppdateringer og avvisninger i brannmuren. Uten den gjetter du. Med den ser du et utsnitt, ikke hele sannheten. Et signal skal undersøkes, ikke ropes ut som et innbrudd.',
              },
              {
                heading: 'Personopplysninger',
                text: 'Logger inneholder ofte brukernavn og adresser. Hold dem på en maskin dere kontrollerer, begrens hvem som leser dem, og slett dem når dere ikke lenger trenger dem. Ikke send dem til en tilfeldig tjeneste for å få dem forklart.',
              },
              {
                heading: 'TryggBedrift',
                text: 'TryggBedrift Logg-AI er laget for dette: den leser logger lokalt for et lite kontor eller en klinikk, forklarer funn på norsk, og sender ingenting ut. Den er et hjelpemiddel, ikke en ferdig vurdering etter Normen og ikke en erstatning for hendelseshåndtering.',
              },
            ],
            question: 'Hva er et loggfunn?',
            choices: [
              'Et signal du bør undersøke',
              'Et bevis du kan publisere',
              'Noe som forsvinner hvis du oppdaterer',
            ],
            answer: 0,
          }),
          chapter({
            id: 'nettverk',
            title: 'Adresse, port og tjeneste',
            summary: 'En maskin har en adresse. En port er en dør. En tjeneste er programmet bak døren.',
            goals: [
              'Forklare adresse, port og tjeneste med egne ord',
              'Knytte en åpen dør til noe du selv kjører',
            ],
            blocks: [
              {
                heading: 'Tre lag',
                text: 'Adressen sier hvilken maskin. Porten er et nummer på en dør. Tjenesten er programmet som svarer, for eksempel en nettside eller fjernpålogging. Samme maskin kan ha flere dører. Noen skal være åpne. Mange ble åpne fordi et program installerte dem.',
              },
              {
                heading: 'Ditt kart',
                text: 'Å vite hvilke dører som svarer på din egen maskin, er kartlegging for forsvaret. En dør du ikke kjenner igjen, er enten noe du glemte, eller noe som ikke skulle være der. Begge deler er verdt å se på før du roper ulv.',
              },
              {
                heading: 'Andres dører',
                text: 'Andres adresser er ikke laben din. Senere kapitler om Nmap og familie sier det samme, ett verktøy av gangen, uten kommando.',
              },
            ],
            question: 'Hva er en port?',
            choices: [
              'Passordet til maskinen',
              'Et nummer på en dør der en tjeneste kan svare',
              'En type logg',
            ],
            answer: 1,
          }),
          chapter({
            id: 'kali-hva',
            title: 'Hva Kali Linux er',
            summary: 'En samling verktøy. Hvert verktøy får sitt eget kapittel. Ingen kommando.',
            goals: [
              'Forklare at Kali er en verktøykasse, ikke en tillatelse',
              'Finne frem i kurset som ett kapittel per verktøy',
            ],
            blocks: [
              {
                heading: 'Samlingen',
                text: 'Kali Linux er en distribusjon der mange sikkerhetsverktøy følger med. Noen hjelper deg å se dine egne tjenester, dine egne logger og dine egne disker. Andre er laget for å misbruke svakheter. At de ligger i samme kasse, betyr ikke at du skal bruke alle.',
              },
              {
                heading: 'Slik er kurset delt',
                text: 'Etter innledningen kommer ett kapittel per verktøy: informasjon, sårbarhet, web, passord, trådløst, trafikk, utnyttelse, etterforskning og analyse av programmer. Utnyttelseskapitlene navngir verktøyet og stopper. De viser ikke hvordan det kjøres.',
              },
              {
                heading: 'Utvalget',
                text: 'Kali inneholder langt flere verktøy enn denne pakken. Her er kjernen, så du kan læreplanen uten å drukne. Flere verktøy legger du inn selv under Læreplan. Prisen på pakken blir stående på 60 kr.',
              },
            ],
            question: 'Hva er ett kapittel i Kali-delen?',
            choices: [
              'Ett verktøy',
              'En hel angrepskjede',
              'En kommando du skal kopiere',
            ],
            answer: 0,
          }),
        ],
      },
      {
        id: 'aiene',
        title: 'AI-ene som er satt opp',
        chapters: [
          chapter({
            id: 'ai-oversikt',
            title: 'Oversikt over AI-ene',
            summary: 'Sju navn. To av dem har et ferdig, lokalt program. Resten er satt opp og ærlige om det.',
            goals: [
              'Navngi AI-ene uten å blande sammen hva de gjør',
              'Skille et ferdig lokalt program fra et prosjekt som bare har et navn',
            ],
            blocks: [
              {
                heading: 'De som kan kjøres lokalt',
                text: 'Endepunkt-vakt passer på én maskin du eier. TryggBedrift Logg-AI leser logger lokalt for et lite kontor eller en klinikk. Begge er skrevet for å la dataene bli på maskinen. Ingen av dem er et ferdig antivirus eller et SIEM.',
              },
              {
                heading: 'De som er satt opp som navn',
                text: 'Nettverks-vakt skal være passiv nettverksovervåking. SikkerPrivat nettverksvakt skal passe et privat nett. TryggStart AI skal sjekke meldinger for svindel, lokalt. Prosjektene har foreløpig bare et kort README. Kapitlene lærer prinsippet, ikke en kommando som ikke finnes.',
              },
              {
                heading: 'Flaten og skanneren',
                text: 'Denne appen er dashbordet: den viser at overvåkingen er aktiv. GrokSec-2026 er beskrevet som en skanner for flater du eier. Kurset kjører den ikke. Hvert Kali-kapittel peker på den AI-en som hører til forsvaret, så verktøyet ikke blir stående alene.',
              },
            ],
            question: 'Hvilke to har et ferdig lokalt program i dag?',
            choices: [
              'Endepunkt-vakt og TryggBedrift Logg-AI',
              'TryggStart og GrokSec',
              'Alle sju, med samme funksjon',
            ],
            answer: 0,
          }),
          chapter({
            id: 'ai-endepunkt',
            title: 'Endepunkt-vakt',
            ai: 'endepunkt',
            summary: 'Lokal vakt på én Kali- eller Windows-maskin du eier. Standard er å observere.',
            goals: [
              'Forklare at vakten ser én maskin, ikke hele nettet',
              'Si at endring krever eierskap, tørrkjøring og bekreftelse',
            ],
            blocks: [
              {
                heading: 'Én maskin',
                text: 'Endepunkt-vakt er en lokal, åpen kildekode-bot for én maskin du eier eller har uttrykkelig lov til å beskytte. Den leser filer, lagrer en normaltilstand, og kan varsle. Den kan også legge en fil i karantene, stoppe en prosess eller legge inn en lokal brannmurregel. De handlingene er av som standard.',
              },
              {
                heading: 'Slik den er forsiktig',
                text: 'Standard er å observere. En tørrkjøring viser handlingen uten å utføre den. Bekreftelse må gis bevisst, og du må si fra at du eier maskinen før noe destruktivt. Hver handling har sin egen bryter. Ikke installer den med utvidede rettigheter for sikkerhets skyld.',
              },
              {
                heading: 'Hva den ser',
                text: 'Filscoren bruker enkle trekk og en modell trent bare på syntetiske data, uten ekte skadevare. Atferden sammenlignes med normaltilstanden: ny lyttende port, prosess fra en midlertidig mappe, uventet skall fra en nettleser, ny oppstartslinje, ny bruker. Den ser ikke kjernerootkits som skjuler seg for prosesslisten, og den erstatter ikke et oppdatert antivirus.',
              },
            ],
            question: 'Hva er standard oppførsel for Endepunkt-vakt?',
            choices: [
              'Å observere, uten å endre maskinen',
              'Å stenge alle porter',
              'Å sende filene til en skytjeneste',
            ],
            answer: 0,
          }),
          chapter({
            id: 'ai-tryggbedrift',
            title: 'TryggBedrift Logg-AI',
            ai: 'logg',
            summary: 'Lokal loggleser for et lite kontor eller en klinikk. Ingenting forlater maskinen.',
            goals: [
              'Kjenne igjen signalene den er laget for å forklare',
              'Holde logger og rapport på en maskin dere kontrollerer',
            ],
            blocks: [
              {
                heading: 'Lokalt',
                text: 'TryggBedrift leser logger fra et lite kontor eller en klinikk og skriver en rangert liste med alvor, forklaring på norsk og et anbefalt tiltak. Analysen har ingen API-nøkkel og tar ikke kontakt med internett. Logger, funn og modell sendes ikke noe sted. Modellen trenes bare på filene i den ene kjøringen.',
              },
              {
                heading: 'Signalene',
                text: 'Den peker blant annet på mange feilede pålogginger for samme bruker, mange brukernavn fra samme adresse, vellykket pålogging om natten, ny privilegert konto, og gjentatte avvisninger i brannmuren. Reglene forklarer kjente mønstre. En statistisk modell peker på kontoer som skiller seg ut i den samme bunken. Få brukere gir et svakt grunnlag.',
              },
              {
                heading: 'Hva den ikke er',
                text: 'Den er ikke et SIEM, ikke hendelseshåndtering, og ikke en vurdering etter Normen. En nattevakt eller en leverandør som logger på utenfra, kan gi et funn som er riktig å avkrefte. Logger kan inneholde personopplysninger. Hold dem der dere kontrollerer dem.',
              },
            ],
            question: 'Hvor kjører analysen i TryggBedrift?',
            choices: [
              'I en skytjeneste som lagrer loggen',
              'Lokalt, uten at loggen forlater maskinen',
              'Bare når det er mer enn ett kontor',
            ],
            answer: 1,
          }),
          chapter({
            id: 'ai-nettverk',
            title: 'Nettverks-vakt',
            ai: 'nett',
            summary: 'Satt opp som passiv nettverksovervåking. Prosjektet har ennå bare navnet.',
            goals: [
              'Forklare passiv overvåking som å se uten å sende sonder',
              'Holde overvåkingen til nett du eier',
            ],
            blocks: [
              {
                heading: 'Ideen',
                text: 'Passiv overvåking ser trafikk som allerede finnes på et nett du eier. Den spør ikke andres maskiner. Den kan likevel se personopplysninger, fordi trafikk handler om hvem som snakker med hvem. Et opptak er en kopi, og kopien skal ha en grunn og en slettedato.',
              },
              {
                heading: 'Ærlig status',
                text: 'Prosjektet Nettverks-vakt er opprettet med beskrivelsen passiv nettverksovervåking med AI. Innholdet er foreløpig et kort README. Dette kapittelet finnes så navnet har en plass i læreplanen, ikke så du skal late som programmet alt virker.',
              },
              {
                heading: 'Inntil den finnes',
                text: 'Du kan likevel lære vanen: kjenn dine egne adresser, ikke ta opp andres trafikk, og krypter det som ikke skal leses. Wireshark-kapitlene senere er lupen. Nettverks-vakt er tenkt som vakten som står der over tid.',
              },
            ],
            question: 'Hva vil passiv overvåking si i dette kapittelet?',
            choices: [
              'Å se trafikk på et nett du eier, uten å sende sonder mot andre',
              'Å prøve passord mot alt som svarer',
              'Å laste ned andres logger',
            ],
            answer: 0,
          }),
          chapter({
            id: 'ai-sikkerprivat',
            title: 'SikkerPrivat',
            ai: 'privat',
            summary: 'Satt opp som vakt for et privat nett. Foreløpig er det prinsippene som kan læres.',
            goals: [
              'Kjenne enhetene på ditt eget hjemmenett',
              'Holde gjester unna maskinene du bruker selv',
            ],
            blocks: [
              {
                heading: 'Hjemmenettet',
                text: 'Et privat nett er ruteren, telefonene, PC-en, TVen og alt det andre som fikk passordet. SikkerPrivat nettverksvakt er satt opp som vakt for det nettet. Prosjektet har foreløpig bare et kort README.',
              },
              {
                heading: 'Det du kan gjøre nå',
                text: 'Bytt standardpassordet på ruteren. Bruk en lang passordfrase på det trådløse nettet, WPA2 eller WPA3, og skru av WPS. Legg gjester på et eget nett hvis ruteren har det. Oppdater ruteren når produsenten har en oppdatering.',
              },
              {
                heading: 'Hva vakten ikke er',
                text: 'Den er ikke en grunn til å lytte på naboen, og ikke en grunn til å kjøre de trådløse verktøyene i Kali mot et nett der du er gjest. Kapitlene om Aircrack-ng, Kismet og Wifite sier det samme, uten kjøremåte.',
              },
            ],
            question: 'Hva gjør du med WPS på din egen ruter?',
            choices: [
              'Skrur det av',
              'Gir det til gjestene',
              'Skrur av passordet i stedet',
            ],
            answer: 0,
          }),
          chapter({
            id: 'ai-tryggstart',
            title: 'TryggStart',
            ai: 'start',
            summary: 'Satt opp som lokal svindelsjekk av meldinger. Gjenkjenning kan du lære nå.',
            goals: [
              'Stoppe opp ved hastverk, lenke og krav om kode eller betaling',
              'Gå til tjenesten selv i stedet for via meldingen',
            ],
            blocks: [
              {
                heading: 'Meldingen',
                text: 'Svindel i meldinger later som den er banken, posten, sjefen eller en pakke. TryggStart AI er satt opp som en lokal sjekk av slike meldinger. Selve sjekken er ikke skrevet ennå. Kapittelet er sjekklisten du kan bruke med en gang.',
              },
              {
                heading: 'Listen',
                text: 'Se på adressen, ikke bare navnet som vises. Vær skeptisk til hastverk, trusler og uventede vedlegg. Ikke oppgi kode, passord eller betaling fordi en melding ba om det. Skriv adressen til tjenesten selv, eller bruk appen du alt har installert.',
              },
              {
                heading: 'Det kurset ikke gjør',
                text: 'Det viser ikke hvordan en falsk melding eller en falsk side lages. Social-Engineer Toolkit har sitt eget kapittel senere, og det kapittelet stopper ved gjenkjenning.',
              },
            ],
            question: 'Hva gjør du når en melding ber deg logge inn via en lenke?',
            choices: [
              'Går til tjenesten selv, ikke via lenken',
              'Svarer med passordet hvis avsenderen ser kjent ut',
              'Videresender lenken så flere kan sjekke den',
            ],
            answer: 0,
          }),
          chapter({
            id: 'ai-dashboard',
            title: 'Dashbordet og GrokSec',
            ai: 'dash',
            summary: 'Dashbordet viser status. GrokSec er beskrevet som skanner for det du eier.',
            goals: [
              'Lese dashbordet som status, ikke som en ferdig etterforskning',
              'Holde en eventuell skann til flater du eier',
            ],
            blocks: [
              {
                heading: 'Denne appen',
                text: 'Oversikten i appen viser at overvåkingen er aktiv, og en kort trusseloppdatering. Det er en statusflate på telefonen. Den skanner ikke huset ditt, og den erstatter ikke Endepunkt-vakt eller TryggBedrift.',
              },
              {
                heading: 'GrokSec',
                text: 'GrokSec-2026 er beskrevet som en skanner med AI-hjelp, for web, vanlige apper og smartkontrakter, med rapport og alvor. Beskrivelsen er et målbilde. Kurset kjører ingen skann. Hvis en skanner tas i bruk, skal den bare rettes mot systemer du eier eller har skriftlig lov til å teste.',
              },
              {
                heading: 'Hvordan de møtes',
                text: 'Dashbordet svarer på om flaten er oppe. En skanner svarer på hva som ble funnet der du hadde lov til å se. Logger og endepunkt svarer på maskinen og dagboken. Ingen av dem gir en kommando mot andres systemer.',
              },
            ],
            question: 'Hva viser dashbordet i denne appen?',
            choices: [
              'At overvåkingen er aktiv',
              'En ferdig liste over alle svakheter i hjemmet',
              'Innholdet i andres meldinger',
            ],
            answer: 0,
          }),
        ],
      },
      {
        id: 'videre',
        title: 'Videre',
        chapters: [
          chapter({
            id: 'funn',
            title: 'Slik skriver du et funn',
            summary: 'Et funn er hva du så, på noe du eier, og hva du skal rette. Ikke en oppskrift.',
            goals: [
              'Skrive et funn uten å legge ved en måte å gjenta skaden på',
              'Knytte funnet til en retting',
            ],
            blocks: [
              {
                heading: 'Fire linjer',
                text: 'Skriv hva du så, hvilket system du eier, hvorfor det betyr noe, og hva du skal endre. En gammel tjeneste som svarer på en maskin du eier, er et funn. Setningen som følger, er at du oppdaterer eller slår den av.',
              },
              {
                heading: 'Det du lar være',
                text: 'Ikke legg ved en kommando, en tekst som kan limes inn i et felt, eller en beskrivelse som lar en annen gjenta misbruket. Den som skal rette feilen, trenger stedet og alvorligheten, ikke en oppskrift.',
              },
              {
                heading: 'Alvor',
                text: 'Si om det er nåbart utenfra, og om det rører hemmelighold, ekthet eller at tjenesten er oppe. TryggBedrift bruker Kritisk, Høy, Middels og Lav om loggsignaler. Du kan låne den rekkefølgen uten å late som hvert funn er et innbrudd.',
              },
            ],
            question: 'Hva hører hjemme i et funn i dette kurset?',
            choices: [
              'Hva du så, på et system du eier, og hva du skal rette',
              'En kommando andre kan kjøre',
              'En liste over andres adresser',
            ],
            answer: 0,
          }),
          chapter({
            id: 'slik-leser-du',
            title: 'Slik bruker du læreplanen',
            summary: 'Rekkefølgen i læreplanen er rekkefølgen i kurset. Prisen ligger fast.',
            goals: [
              'Flytte, skjule og legge til kapitler',
              'La prisen bli stående på 60 kr',
            ],
            blocks: [
              {
                heading: 'Rekkefølge',
                text: 'Under Læreplan ligger modulene i den rekkefølgen eleven møter dem. Flytt et kapittel opp eller ned inne i modulen. Skjul et ferdig kapittel hvis det ikke skal vises. Ferdige kapitler slettes ikke, så pakken kan nullstilles.',
              },
              {
                heading: 'Dine egne',
                text: 'Legg til en modul, og legg til et kapittel med tittel, sammendrag, læringsmål og de tre bolkene: hva det er, forsvaret, og grensen. Egne kapitler kan slettes. De lagres på denne telefonen.',
              },
              {
                heading: 'Pris og fil',
                text: 'Pakken koster 60 kr. Læreplanen kan ikke endre prisen, heller ikke om du importerer en fil som sier noe annet. Eksporter filen hvis du vil ta planen med til en annen nettleser. Nullstill hvis du vil tilbake til denne pakken.',
              },
            ],
            question: 'Hva skjer med prisen hvis en importert fil sier noe annet enn 60 kr?',
            choices: [
              'Prisen blir stående på 60 kr',
              'Prisen blir det filen sier',
              'Kurset blir gratis',
            ],
            answer: 0,
          }),
        ],
      },
    ];
  }

  function tagModules(courseId, modules) {
    return modules.map(function (mod) {
      return {
        id: mod.id,
        courseId: courseId,
        title: mod.title,
        chapters: mod.chapters.map(function (item) {
          return {
            id: item.id,
            courseId: courseId,
            moduleId: mod.id,
            moduleTitle: mod.title,
            title: item.title,
            tool: item.tool || '',
            minutes: item.minutes,
            summary: item.summary,
            goals: item.goals,
            ai: item.ai || '',
            blocks: item.blocks,
            quiz: item.quiz,
            custom: false,
          };
        }),
      };
    });
  }

  function getCourses() {
    return [
      {
        id: 'innledning',
        title: 'Innledningskurs',
        blurb: 'Starter uten forkunnskap. Ord, lov, lab og AI-ene som er satt opp.',
        modules: tagModules('innledning', introModules()),
      },
      {
        id: 'kali',
        title: 'Kali Linux',
        blurb: 'Ett kapittel per verktøy. Hva det er, hva forsvaret kan lære, og hvor grensen går. Ingen kommando.',
        modules: tagModules('kali', kali.kaliModules()),
      },
    ];
  }

  function allChapters() {
    const list = [];
    getCourses().forEach(function (course) {
      course.modules.forEach(function (mod) {
        mod.chapters.forEach(function (item) {
          list.push(item);
        });
      });
    });
    return list;
  }

  function findChapter(id) {
    const list = allChapters();
    for (let i = 0; i < list.length; i += 1) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function isLocked(id, owned) {
    if (owned) return false;
    if (id === PRODUCT.previewChapterId) return false;
    if (!findChapter(id)) return false;
    return true;
  }

  function chapterPlainText(item) {
    const parts = [
      item.title,
      item.summary,
      (item.goals || []).join('\n'),
      (item.blocks || []).map(function (block) {
        return block.heading + '\n' + block.text;
      }).join('\n'),
    ];
    if (item.quiz) {
      parts.push(item.quiz.question, (item.quiz.choices || []).join('\n'));
    }
    return parts.join('\n');
  }

  function validateChapter(item) {
    const problems = [];
    if (!item || !/^[a-z0-9-]{1,80}$/.test(item.id || '')) problems.push('id');
    if (!item.title || !item.summary) problems.push('tittel');
    if (!item.goals || item.goals.length < 1) problems.push('mål');
    if (!item.blocks || item.blocks.length < 3) problems.push('bolker');
    (item.blocks || []).forEach(function (block) {
      if (!block.heading || !block.text || block.text.length < 40) problems.push('kort tekst');
    });
    if (!item.quiz || !item.quiz.choices || item.quiz.choices.length !== 3) problems.push('spørsmål');
    else if (item.quiz.answer < 0 || item.quiz.answer > 2) problems.push('svar');
    if (item.courseId === 'kali' && item.tool !== item.title) problems.push('verktøy');
    if (problems.length) {
      throw new Error((item && item.id ? item.id : 'kapittel') + ': ' + problems.join(', '));
    }
  }

  function validateCatalog() {
    const seen = Object.create(null);
    const courses = getCourses();
    if (PRODUCT.priceKr !== 60 || PRODUCT.priceLabel !== '60 kr') {
      throw new Error('Prisen skal være 60 kr');
    }
    allChapters().forEach(function (item) {
      if (seen[item.id]) throw new Error('Dobbel id ' + item.id);
      seen[item.id] = true;
      validateChapter(item);
    });
    if (!findChapter(PRODUCT.previewChapterId)) {
      throw new Error('Forhåndsvisningen mangler');
    }
    const kaliTools = allChapters().filter(function (item) {
      return item.courseId === 'kali';
    });
    if (kaliTools.length < 40) throw new Error('For få Kali-kapitler');
    return courses;
  }

  return {
    PRODUCT: PRODUCT,
    getCourses: getCourses,
    allChapters: allChapters,
    findChapter: findChapter,
    isLocked: isLocked,
    chapterPlainText: chapterPlainText,
    validateCatalog: validateCatalog,
  };
});
