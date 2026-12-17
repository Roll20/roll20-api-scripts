const TRANSLATION = {
  welcome: {
    body: '**Hexploration {version}** on valmis. Piirrä muotoja piilotettavan alueen päälle, valitse ne ja napsauta ”Täytä”. Monisteessa ”{deck}” on painike jokaiselle komennolle.',
  },
  ready: {
    body: '**Hexploration {version}** on valmis.',
    hint: 'Jos haluat nähdä lyhyen valmis-kortin aina, kun API-hiekkalaatikko käynnistyy, ota asetus ”{setting}” käyttöön asetuksissa.',
  },
  titles: {
    ready: 'Hexploration on valmis.',
    settings: 'Hexploration-asetukset',
    languages: 'Valitse kieli',
    pageSettings: 'Sivuasetukset: {page}',
    status: 'Hexploration-tila: {page}',
    help: 'Hexploration-komennot',
    confirm: 'Vahvista',
  },
  discovery: {
    title: 'Sijainti löydetty',
  },
  menu: {
    draw: 'Piirto',
    reveal: 'Paljastus ja peitto',
    locations: 'Sijainnit',
    tools: 'Työkalut',
    layerInUse: 'Uudet heksat piirretään tasolle: {layer}.',
    pageSettingsHelp:
      'Nämä asetukset koskevat vain tätä sivua. ★-merkityt asetukset ohittavat yleiset asetukset.',
  },
  buttons: {
    fill: 'Täytä',
    fillInverse: 'Käänteinen täyttö',
    undo: 'Kumoa täyttö',
    reveal: 'Paljasta',
    conceal: 'Peitä',
    explore: 'Tutki',
    revealPage: 'Paljasta sivu',
    resetPage: 'Tyhjennä sivu',
    mark: 'Merkitse sijainti',
    unmark: 'Poista merkintä',
    name: 'Nimeä heksa',
    place: 'Piilotettu paikka',
    explorer: 'Tutkija',
    explorerOff: 'Ei tutkija',
    settings: 'Asetukset',
    pageSettings: 'Sivuasetukset',
    status: 'Tila',
    rescan: 'Skannaa uudelleen',
    calibrate: 'Kalibroi',
    calibrateReset: 'Nollaa kalibrointi',
    help: 'Ohje',
    menu: 'Valikko',
    clearOverrides: 'Tyhjennä ohitukset',
    confirmReset: 'Kyllä, poista kaikki heksat',
    hideReady: 'Piilota latauksessa',
    deck: 'Komentopaneeli',
  },
  prompts: {
    name: 'Sijainnin nimi (jätä tyhjäksi, niin nimi poistetaan)',
    place: 'Paikan nimi (jätä tyhjäksi, niin paikka poistetaan)',
  },
  values: {
    on: 'Päällä',
    off: 'Pois',
    none: 'Ei mitään',
    hexLayer: {
      auto: 'Automaattinen (etualan taso, jos käytettävissä)',
      foreground: 'etualan taso',
      objects: 'tokentaso',
    },
    revealBy: {
      players: 'Pelaajien tokenit',
      characters: 'Hahmojen tokenit',
      all: 'Kaikki tokenit',
    },
    revealMode: {
      clear: 'Poisto',
      glimpse: 'Vilkaisu',
    },
    announce: {
      all: 'Kaikki',
      gm: 'Vain pelinjohtaja',
      off: 'Pois',
    },
    orientation: {
      vertical: 'Hex (V)',
      horizontal: 'Hex (H)',
    },
    fillKind: {
      fill: 'Täyttö',
      fillInverse: 'Käänteinen täyttö',
      conceal: 'Peitto',
    },
  },
  settings: {
    language: {
      label: 'Kieli',
      desc: 'Valikkojen, viestien ja monisteiden kieli.',
    },
    hexLayer: {
      label: 'Heksataso',
      desc: 'Taso, jolle uudet heksat piirretään. Automaattinen kokeilee etualan tasoa (tokenien yläpuolella) ja käyttää tokentasoa, jos peli ei tue etualan tasoa.',
    },
    fillColor: {
      label: 'Täyttöväri',
      desc: 'Uusien heksojen väri. Läpikuultaviin heksoihin käytä rgba()-väriä, esimerkiksi rgba(0,0,0,0.8).',
    },
    strokeColor: {
      label: 'Reunan väri',
      desc: 'Uusien heksojen reunaviivan väri.',
    },
    labelColor: {
      label: 'Nimilappujen väri',
      desc: 'Nimettyjen heksojen nimilappujen väri. Nimilaput näkyvät vain pelinjohtajalle.',
    },
    glimpseColor: {
      label: 'Vilkaisun väri',
      desc: 'Väri, jonka heksat saavat Vilkaisu-paljastustilassa. Käytä läpikuultavaa rgba()-väriä.',
    },
    strokeWidth: {
      label: 'Reunan leveys',
      desc: 'Uusien heksojen reunaviivan leveys pikseleinä (0–20).',
    },
    maxDistance: {
      label: 'Heksojen paljastusetäisyys',
      desc: 'Tallennetaan heksoihin täytön yhteydessä, joten aseta se ennen täyttöä: myöhempi muutos ei vaikuta kartalla jo oleviin heksoihin. Tokenin on oltava enintään näin monen heksan päässä, jotta se paljastaa ne, vaikka näkisi kauemmas; arvolla 0 ne paljastuvat vain, kun token astuu niihin. Sopii vuorille ja metsille. Jätä tyhjäksi, jos et halua rajaa.',
    },
    revealDistance: {
      label: 'Näköetäisyys',
      desc: 'Kuinka monta heksaa liikkuvan tokenin ympäriltä paljastuu (0–20). Arvolla 0 paljastuvat vain heksat, joiden läpi token kulkee.',
    },
    lineOfSight: {
      label: 'Näköyhteys',
      desc: 'Kun asetus on päällä, peitettyinä pysyvät heksat (kuten Heksojen paljastusetäisyys -asetuksella täytetyt vuoret) kätkevät takanaan olevat heksat. Asetuksella on merkitystä vain, kun Näköetäisyys on 2 tai enemmän.',
    },
    revealPath: {
      label: 'Paljasta reitin varrelta',
      desc: 'Kun asetus on päällä, paljastuu jokainen heksa, jonka läpi token kulkee raahattaessa (välipisteet mukaan lukien), eikä vain se, johon token pysähtyy.',
    },
    revealBy: {
      label: 'Paljastavat tokenit',
      desc: 'Mitkä tokentason tokenit paljastavat heksoja: pelaajan hallitsemat tokenit, mitä tahansa hahmoa edustavat tokenit vai kaikki tokenit.',
    },
    revealMode: {
      label: 'Paljastustila',
      desc: 'Poisto-tilassa näköetäisyydellä olevat heksat poistetaan. Vilkaisu-tilassa ne muuttuvat läpikuultaviksi ja poistuvat vasta, kun token astuu niihin.',
    },
    announce: {
      label: 'Ilmoita löydöt',
      desc: 'Kuka näkee chat-viestin, kun nimetty sijainti löydetään.',
    },
    pingDiscoveries: {
      label: 'Pingaa löydöt',
      desc: 'Kun asetus on päällä, pelaajien näkymä siirretään pingillä nimettyyn sijaintiin, kun se löydetään.',
    },
    showReadyMessage: {
      label: 'Näytä valmis-viesti latauksessa',
      desc: 'Pelinjohtajalle kuiskataan lyhyt kortti, jossa on Valikko-, Ohje- ja Asetukset-painikkeet, aina kun API-hiekkalaatikko käynnistyy.',
    },
    hideCoveredTokens: {
      label: 'Piilota peitetyt tokenit',
      desc: 'Roll20 piirtää nimet, palkit ja aurat heksojen päälle. Kun asetus on päällä, peitetyn heksan alla olevien tokenien pelaajille näkyvä nimi, palkit ja aurat kytketään pois päältä ja takaisin päälle, kun heksa paljastuu.',
    },
  },
  status: {
    engine: 'Pelimoottori',
    grid: 'Ruudukko',
    layer: 'Heksataso',
    hexes: 'Heksat',
    named: 'Nimetyt heksat',
    icons: 'Sijaintitokenit',
    areas: 'Aluesijainnit',
    places: 'Piilotetut paikat',
    foundPlaces: 'Löydetyt paikat',
    explorers: 'Tutkijatokenit',
    glimpsed: 'Vilkaistut heksat',
    pending: 'Täyttöä odottavat sijainnit',
    calibrated: 'Kalibroitu',
    overrides: 'Sivun ohitukset',
    undo: 'Voidaan kumota',
  },
  messages: {
    filled:
      'Täyttö valmis. Piirretyt heksat: {created}. Tyyli päivitetty: {restyled}. Piilotetut sijainnit: {icons}.',
    revealed: 'Paljastetut heksat: {count}.',
    revealedPage: 'Kaikki sivun heksat paljastettiin ({count}).',
    confirmReset:
      'Poistetaanko kaikki heksat sivulta ”{page}” ({count})? Piilotetut sijainnit palaavat omalle tasolleen. Kumoa täyttö ei voi perua tätä.',
    resetPage: 'Sivulta poistetut heksat: {count}.',
    undone:
      'Viimeisin täyttö kumottu. Poistetut heksat: {removed}. Heksat, joiden tyyli palautettiin: {restored}.',
    named: 'Heksat nimeltä ”{name}”: {count}.',
    unnamed: 'Poistetut nimet: {count}.',
    marked:
      'Olemassa oleviin heksoihin piilotetut sijainnit: {attached}. Seuraavaa niitä peittävää täyttöä odottavat: {pending}.',
    unmarked: 'Tokenit, jotka eivät enää ole sijainteja: {count}.',
    placed:
      'Piilotetut paikat nimeltä ”{name}”: {count}. Niiden tähtäimet ovat pelinjohtajan tasolla.',
    placesRemoved: 'Poistetut piilotetut paikat: {count}.',
    explorersSet: 'Tutkijatokenit: {count}. Paljastetut heksat: {revealed}.',
    explorersCleared: 'Tokenit, jotka eivät enää ole tutkijoita: {count}.',
    settingChanged: 'Asetuksen ”{setting}” arvoksi asetettiin {value}.',
    rescanned:
      'Uudelleenskannaus valmis. Säilytetty: {kept}. Otettu haltuun: {adopted}. Sijoitettu uudelleen: {moved}. Kadonneet ja unohdetut: {dropped}. Uudelleen linkitetyt nimilaput: {labels}. Uudelleen linkitetyt sijaintitokenit: {icons}.',
    calibrated:
      'Ruudukko kalibroitu (sarakeaskel {colStep}px, riviaskel {rowStep}px). Uudelleenskannaus: säilytetty {kept}, sijoitettu uudelleen {moved}, otettu haltuun {adopted}.',
    calibrationReset:
      'Kalibrointi poistettu. Uudelleenskannaus: säilytetty {kept}, sijoitettu uudelleen {moved}, otettu haltuun {adopted}.',
    journalRebuilt: 'Monisteet ”{help}” ja ”{deck}” on luotu uudelleen.',
    migrated:
      'Hexploration 1.x -heksakarttasi on päivitetty. Jos tämä peli on kopioitu Legacy-pelistä, suorita Skannaa uudelleen jokaisella heksakarttasivulla.',
    pruned:
      'Tallennetut heksat, joita ei enää ole ja jotka unohdettiin: {dropped}. Jos tämä peli tai sivu on kopioitu, suorita sivulla Skannaa uudelleen, jotta sen heksat löytyvät taas.',
  },
  warnings: {
    foregroundUnavailable:
      'Tämä peli ei tue piirtämistä etualan tasolle, joten heksat piirrettiin tokentasolle.',
    someFailed: 'Heksat, joita ei voitu piirtää: {count}. Lisätietoja on API-konsolissa.',
  },
  errors: {
    noPage: 'Sivua, jolla toimia, ei löytynyt.',
    notHex: 'Tämä sivu ei käytä heksaruudukkoa.',
    noPolygons: 'Valitse yksi tai useampi piirretty muoto täytettäväksi.',
    emptyArea: 'Valitulla alueella ei ole yhtään heksan keskipistettä.',
    tooMany: 'Kerralla syntyisi liian monta heksaa ({count}).',
    nothingToConceal: 'Valitse peitettävät piirretyt muodot tai tokenit.',
    nothingToReveal: 'Valitse paljastettavat heksat, piirretyt muodot tai tokenit.',
    noTokens: 'Valitse ensin yksi tai useampi token.',
    noLocations: 'Valitse ensin yksi tai useampi token tai karttaneula.',
    noHexes: 'Valitse ensin yksi tai useampi heksa (tai heksoilla seisova token).',
    nothingToUndo: 'Kumottavaa täyttöä ei ole.',
    unknownCommand: 'Tuntematon komento: {command}',
    unknownSetting: 'Tuntematon asetus: {key}',
    unknownPageSetting: 'Sivukohtaisesti asetettavat asetukset: {keys}',
    invalidValue: '”{value}” ei ole kelvollinen arvo asetukselle {key}.',
    calibrateNeedsTokens:
      'Valitse yksi tai kaksi tokenia, jotka on kohdistettu heksojen keskipisteisiin.',
    calibrateFailed: 'Näitä tokeneita ei voi käyttää kalibrointiin.',
    unexpected: 'Jotain meni pieleen: {message}',
  },
  hints: {
    noPage: 'Avaa sivu, jota haluat käsitellä, tai valitse siltä jotain.',
    notHex: 'Aseta sivun ruudukoksi Hex (V) tai Hex (H) sivun asetuksissa.',
    noPolygons:
      'Piirrä alueen ympärille monikulmio, suorakulmio, ellipsi tai vapaalla kädellä piirretty muoto, valitse se ja yritä uudelleen.',
    emptyArea: 'Piirrä suurempi muoto tai tarkista sivun ruudukkoasetukset.',
    tooMany: 'Täytä pienempi alue tai jaa alue useaan muotoon.',
    noHexes:
      'Heksat ovat etualan tasolla tai tokentasolla; vaihda kyseiselle tasolle, jotta voit valita ne.',
    unknownCommand: 'Komentoluettelon saat kirjoittamalla !hexploration help.',
    unknownSetting: 'Näet kaikki asetukset kirjoittamalla !hexploration set.',
    calibrateNeedsTokens:
      'Kohdista token heksan keskelle ja valitse se. Jos haluat korjata myös heksan koon, valitse toinen token, joka on kohdistettu viereiseen heksaan samalla rivillä (Hex V) tai samassa sarakkeessa (Hex H).',
    calibrateFailed:
      'Kahden tokenin on oltava samalla rivillä (Hex V) tai samassa sarakkeessa (Hex H), vähintään yhden heksan päässä toisistaan.',
    unexpected: 'Yksityiskohdat ovat API-konsolin lokissa.',
  },
  help: {
    menu: 'Näytä valikko.',
    fill: 'Peitä valitut piirretyt muodot heksoilla.',
    fillInverse: 'Peitä koko sivu valittujen muotojen sisäpuolta lukuun ottamatta.',
    undo: 'Kumoa viimeisin täyttö, käänteinen täyttö tai peitto ja palauta sen käyttämät muodot.',
    reveal: 'Paljasta valitut heksat sekä valittujen muotojen ja tokenien alla olevat heksat.',
    revealPage: 'Paljasta sivun kaikki heksat ilman ilmoituksia.',
    conceal: 'Peitä valittujen muotojen ja tokenien alla oleva alue uudelleen heksoilla.',
    explore:
      'Paljasta valittujen tokenien ympäristö ikään kuin ne olisivat juuri siirtyneet sinne.',
    resetPage: 'Poista sivulta kaikki heksat (kysyy ensin).',
    name: 'Nimeä valitut heksat tai valittujen tokenien alla olevat heksat. Jätä nimi tyhjäksi, niin nimi poistetaan.',
    mark: 'Muuta valitut tokenit piilotetuiksi sijainneiksi.',
    unmark: 'Valitut tokenit eivät enää ole piilotettuja sijainteja.',
    place:
      'Tee valituista heksoista (tai valittujen tokenien tai neulojen alla olevista heksoista) piilotettuja paikkoja, jotka merkitään tähtäimellä pelinjohtajan tasolle. Jätä nimi tyhjäksi, niin paikat poistetaan.',
    explorer:
      'Anna valittujen tokenien paljastaa heksoja riippumatta siitä, mitä ne esittävät: talo, vankkurit, laiva tai seurueen merkki.',
    explorerOff: 'Valitut tokenit lakkaavat olemasta tutkijoita.',
    set: 'Muuta asetusta tai näytä kaikki asetukset.',
    pageSet: 'Ohita paljastusasetus vain nykyisellä sivulla.',
    pageClear: 'Poista nykyisen sivun ohitukset.',
    rescan:
      'Rakenna sivun heksaluettelo uudelleen, esimerkiksi sivun tai pelin kopioinnin jälkeen.',
    calibrate:
      'Kohdista heksaruudukko yhteen tai kahteen valittuun tokeniin, jotka on kohdistettu heksojen keskipisteisiin.',
    calibrateReset: 'Poista nykyisen sivun kalibrointi.',
    status: 'Näytä, mitä Hexploration tietää nykyisestä sivusta.',
    journal: 'Luo monisteet ”Ohje” ja ”Komentopaneeli” uudelleen.',
    help: 'Näytä tämä luettelo.',
    handout: 'Täydelliset ohjeet ovat monisteessa ”{name}”.',
  },
  deck: {
    drawDesc:
      'Piirrä muotoja alueen ympärille, valitse ne ja täytä. Kumoa täyttö peruu viimeisimmän täytön.',
    revealDesc:
      'Valitse heksoja, muotoja tai tokeneita paljastaaksesi ne tai peittääksesi ne uudelleen. Tutki paljastaa valittujen tokenien ympäristön ikään kuin ne olisivat juuri siirtyneet sinne.',
    placesDesc:
      'Valitse tokeneita tai neuloja piilottaaksesi ne sijainneiksi; valitse heksoja tehdäksesi piilotetun paikan, jolla on pelinjohtajan tähtäin; valitse talon tai laivan token tehdäksesi siitä tutkijan.',
    toolsDesc:
      'Asetukset, sivujen ohitukset, tila, kopioitujen sivujen uudelleenskannaus ja ruudukon kalibrointi.',
    footer: 'Täydelliset ohjeet ovat monisteessa ”{help}”.',
  },
  handout: {
    versionLabel: 'Versio',
    subtitle: 'Tutkimista heksa kerrallaan Roll20:ssä',
    footer: 'Monisteesta ”{deck}” kaikki onnistuu yhdellä napsautuksella.',
    overview: {
      heading: 'Yleiskatsaus',
      body: 'Hexploration peittää heksakartan läpinäkymättömillä heksoilla. Kun seurue liikkuu, heksat, joiden läpi se kulkee (ja halutessasi myös sen ympärillä olevat), poistetaan, joten kartta paljastuu heksa kerrallaan. Heksojen alle voi piilottaa sijainteja, joista ilmoitetaan, kun ne löydetään. Modi toimii Jumpgate- ja Legacy-peleissä minkä tahansa kokoisissa Hex (V)- ja Hex (H) -ruudukoissa.',
      demo: 'Katso lyhyt esittely (versiosta 1)',
    },
    quickStart: {
      heading: 'Pika-aloitus',
      steps: [
        'Avaa sivu, jonka ruudukkona on Hex (V) tai Hex (H).',
        'Piirrä piilotettavan alueen ympärille yksi tai useampi muoto (monikulmio, suorakulmio, ellipsi tai vapaalla kädellä piirretty muoto).',
        'Valitse muodot ja napsauta Komentopaneeli-monisteessa ”Täytä” (tai kirjoita !hexploration fill). Muodot korvataan heksoilla.',
        'Valinnaisesti: valitse ennen täyttöä tärkeiden paikkojen tokenit ja napsauta ”Merkitse sijainti”. Ne piilotetaan heksojen alle, ja niistä ilmoitetaan, kun ne löydetään.',
        'Siirrä pelaajan tokenia. Jokainen heksa, jonka läpi se kulkee, ja sen Näköetäisyyden sisällä olevat heksat paljastuvat.',
      ],
    },
    commands: {
      heading: 'Komennot',
      intro:
        'Vain pelinjohtaja voi käyttää näitä komentoja. Useimmat kohdistuvat valittuihin objekteihin, loput sivuun, jota katsot.',
      mods: 'Myös muut modit, kuten ScriptCards, voivat lähettää näitä komentoja. Vastaukset kuiskataan pelinjohtajalle.',
      colCommand: 'Komento',
      colDesc: 'Mitä se tekee',
    },
    revealing: {
      heading: 'Näin paljastaminen toimii',
      points: [
        'Heksoja paljastavat vain tokentason tokenit. Asetus Paljastavat tokenit määrää, mitkä tokenit lasketaan: oletuksena pelaajien tokenit, joten pelinjohtaja voi siirtää hirviöitä paljastamatta karttaa.',
        'Token paljastaa jokaisen heksan, jonka se peittää (suuret tokenit peittävät useita), ja kun Paljasta reitin varrelta on päällä, myös jokaisen heksan reitillä, jota pitkin sitä raahattiin, välipisteet mukaan lukien.',
        'Näköetäisyys paljastaa kunkin näiden heksojen ympärillä olevat heksat, lähimmät ensin. Kun Näköyhteys on päällä, heksa ei paljastu niin kauan kuin sen ja tokenin välissä on peitetty heksa. Lähemmät heksat paljastuvat yleensä ensin, joten avoimessa maastossa Näköyhteys ei muuta mitään: sillä on merkitystä vain, kun Näköetäisyys on 2 tai enemmän ja jotkin heksat pysyvät peitettyinä, kuten Heksojen paljastusetäisyys -asetuksella täytetty maasto.',
        'Heksojen paljastusetäisyys tallennetaan jokaiseen heksaan täytön yhteydessä, joten aseta se ennen täyttöä; myöhempi muutos ei vaikuta kartalla jo oleviin heksoihin. Tokenin on oltava enintään näin monen heksan päässä, jotta se paljastaa ne, vaikka näkisi kauemmas, ja arvolla 0 ne paljastuvat vain, kun token astuu niihin. Vuorijono: aseta Heksojen paljastusetäisyys arvoon 0, täytä vuoret, tyhjennä arvo (ei rajaa) ja täytä sitten vuorten takainen maa. Kun Näköetäisyys on 3 ja Näköyhteys päällä, seurue näkee ympärillään olevan avoimen maaston mutta ei vuoria eikä sitä, mitä niiden takana on. Kukin vuoriheksa paljastuu, kun token astuu siihen.',
        'Vilkaisu-tilassa näköetäisyydellä olevat heksat eivät katoa vaan muuttuvat läpikuultaviksi, ja ne poistetaan, kun token astuu niihin. Vilkaistut heksat eivät estä Näköyhteyttä.',
        'Roll20 piirtää tokenien nimet, palkit ja aurat heksojen päälle. Kun Piilota peitetyt tokenit on päällä, peitetyn heksan alla olevan tokenin pelaajille näkyvä nimi, palkit ja aurat kytketään pois, kunnes token paljastuu, joten piilotetut hirviöt eivät paljasta itseään. Jos kytket jonkin niistä päälle tokenin ollessa peitettynä, se pysyy piilossa ja kytkeytyy päälle, kun token paljastuu.',
        'API ei ilmoita muiden modien tekemistä siirroista. TokenModin siirrot huomataan automaattisesti; muiden modien kohdalla valitse tokenit ja napsauta ”Tutki” tai kutsu omasta modistasi Hexploration.revealAround(token).',
      ],
    },
    locations: {
      heading: 'Nimetyt heksat ja sijainnit',
      points: [
        'Merkitse sijainti muuttaa valitut tokenit piilotetuiksi sijainneiksi. Jo heksan alla oleva token piilotetaan heti; muut piilottaa seuraava täyttö, joka peittää ne.',
        'Myös tokenit, joilla on valkoisen tornin tilamerkki (white-tower), käsitellään täytössä sijainteina, kuten versiossa 1.',
        'Piilotettujen sijaintien tokenit siirretään pelinjohtajan tasolle. Kun niiden heksa paljastuu, ne palaavat omalle tasolleen (token- tai karttatasolle) nimi näkyvissä, ja niiden löytymisestä ilmoitetaan.',
        'Nimeä heksa antaa heksalle nimen ilman tokenia. Pelinjohtaja näkee nimen nimilappuna pelinjohtajan tasolla, ja nimi ilmoitetaan, kun heksa paljastuu. Jumpgate piirtää pelinjohtajan tason etualan tason alle, joten Jumpgatessa nimilaput näkyvät vain, kun Heksataso-asetuksena on tokentaso.',
        'Ilmoita löydöt määrää, näkevätkö ilmoituksen kaikki, vain pelinjohtaja vai ei kukaan. Pingaa löydöt siirtää lisäksi pelaajien näkymän sijaintiin.',
      ],
    },
    places: {
      heading: 'Neulat, alueet, piilotetut paikat ja tutkijat',
      points: [
        'Merkitse sijainti toimii myös karttaneuloille. Kun neulan heksa on peitetty, neula näkyy vain pelinjohtajalle; kun heksa paljastuu, neula tulee taas näkyviin ja sen otsikko ilmoitetaan.',
        'Sijaintitoken, joka peittää useita heksoja, on aluesijainti, kuten kylä tai metsä. Se piilotetaan kaikkien näiden heksojen alle, ja minkä tahansa niistä paljastuminen paljastaa koko alueen.',
        'Piilotettu paikka nimeää valitut heksat ja piirtää kunkin päälle punaisen tähtäimen pelinjohtajan tasolle, jotta näet, missä piilotetut paikat ovat. Kun paikka löydetään, siitä ilmoitetaan, ja sen tähtäin muuttuu harmaaksi ja jää pelinjohtajan näkyviin. Piilotettu paikka tyhjällä nimellä poistaa paikat, löydetyt tai ei. Nimilappujen tapaan tähtäimet näkyvät Jumpgatessa peitettyjen heksojen päällä vain, kun Heksataso on tokentaso.',
        'Tutkija antaa valittujen tokenien paljastaa heksoja riippumatta siitä, mitä ne esittävät ja kuka niitä ohjaa, joten hahmotokenin sijaan tutkia voi talo, vankkurit, laiva tai seurueen merkki. Tutkijat voivat olla tokentasolla tai karttatasolla.',
      ],
    },
    settings: {
      heading: 'Asetukset',
      intro:
        'Asetuksia muutetaan komennolla !hexploration set (tai Asetukset-painikkeella). Asetukset Heksataso, Paljastavat tokenit ja Kieli voi määrittää myös modin asetussivulla.',
      colKey: 'Avain',
      colName: 'Asetus',
      colDesc: 'Kuvaus',
      perPage: '(Voidaan asettaa sivukohtaisesti.)',
    },
    jumpgate: {
      heading: 'Jumpgate ja Legacy',
      points: [
        'Hexploration selvittää, mitä moottoria peli käyttää, ja piirtää sen mukaisia muotoja. Kummassa tahansa editorissa piirretyt muodot voi täyttää.',
        'Kun Heksataso on Automaattinen, heksat piirretään etualan tasolle tokenien yläpuolelle, joten pelaajat eivät näe, mitä niiden alla on. Jos etualan taso ei ole käytettävissä, käytetään tokentasoa.',
        'Jumpgate piirtää matemaattisesti säännöllisiä heksoja, jotka ovat hieman eri muotoisia kuin Legacy-heksat. Jos heksat eivät osu sivun ruudukkoon, kohdista token heksan keskelle, valitse se ja napsauta ”Kalibroi”. Jos haluat korjata myös heksan koon, valitse kaksi tokenia saman rivin (Hex V) tai sarakkeen (Hex H) vierekkäisistä heksoista.',
        'Kun sivu tai peli kopioidaan, sen heksat saavat uudet tunnisteet. Suorita sivulla Skannaa uudelleen, jotta ne löytyvät taas nimilappuineen ja sijaintitokeneineen.',
      ],
    },
    upgrading: {
      heading: 'Päivitys versiosta 1',
      points: [
        'Versio 2 ei enää tarvitse PathMath-, MatrixMath-, Vector Math- tai HTML Builder -modia. Voit poistaa ne, ellei jokin muu modi käytä niitä.',
        'Nykyiset heksakartat, nimet, sijaintitokenit ja asetukset päivitetään automaattisesti ensimmäisellä käynnistyskerralla.',
        'Version 1 komennot, myös Hexploration_menu-makro, toimivat edelleen.',
        'Versiossa 1 mikä tahansa hahmoa edustava token paljasti heksoja. Säilytä tämä toiminta asettamalla Paljastavat tokenit arvoon Hahmojen tokenit.',
      ],
      colV1: 'Version 1 komento',
      colV2: 'Version 2 komento',
    },
    troubleshooting: {
      heading: 'Vianetsintä',
      points: [
        'Mitään ei tapahdu, kun token liikkuu: tarkista, että token on tokentasolla ja vastaa Paljastavat tokenit -asetusta ja että sivulla on heksoja (!hexploration status).',
        'Heksat ovat siirtyneet ruudukosta: käytä Kalibroi-toimintoa ja tarkista sitten tokenilla muutama heksa eri puolilta karttaa.',
        'Heksat lakkasivat paljastumasta sivun tai pelin kopioinnin jälkeen: suorita sivulla Skannaa uudelleen.',
        'Täytä ilmoittaa, ettei alueella ole heksojen keskipisteitä: muodon on sisällettävä vähintään yhden heksan keskipiste.',
        'Muissa ongelmissa tarkista API-konsolin loki ja liitä sen viestit mukaan, kun pyydät apua.',
      ],
    },
    languages: {
      heading: 'Kielet',
      body: 'Valitse kieli komennolla !hexploration set language. Käytettävissä olevat kielet:',
      switch: 'Napsauta koodia vaihtaaksesi kyseiseen kieleen.',
      colLanguage: 'Kieli',
      colNative: 'Oma nimi',
      colCode: 'Koodi',
    },
    credits: {
      heading: 'Tekijät',
      original: 'Alkuperäisen modin tekijä:',
      maintainer: 'Version 2 ylläpitäjä:',
      marketplace: 'Adan taidepaketit Roll20 Marketplacessa',
      support:
        'Jos löydät virheen tai sinulla on idea, kirjoita Roll20-foorumin Mods-osioon tai avaa issue GitHubissa ja liitä mukaan kaikki API-konsolin lokin viestit.',
    },
  },
};

export default TRANSLATION;
