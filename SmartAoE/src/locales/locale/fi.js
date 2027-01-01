// Finnish text for SmartAoE (translated from en-US).
const TRANSLATION = {
  titles: {
    menu: 'SmartAoE',
    settings: 'SmartAoE-asetukset',
    spells: 'Loitsupohjat',
    spell: '{name}',
    macro: 'Loitsupohjien makro',
    evasion: 'Väistö',
    removed: 'Tokenit, joilla 0 HP',
  },
  welcome: {
    body: '**SmartAoE {version}** on valmis. Valitse loitsijan token ja sitten loitsupohja, tai avaa ohjemoniste, jossa ovat kaikki vaihtoehdot.',
  },
  ready: {
    body: '**SmartAoE {version}** on valmis.',
    hint: 'Jos haluat lyhyen valmiusilmoituksen aina, kun API-hiekkalaatikko käynnistyy, ota asetus "{setting}" käyttöön Asetuksista.',
  },
  buttons: {
    menu: 'Valikko',
    help: 'Ohje',
    settings: 'Asetukset',
    hideReady: 'Piilota latauksessa',
    spells: 'Loitsupohjat',
    generator: 'Muotovalikko',
    macro: 'Tee makro',
    clearCache: 'Unohda AoE-linkit',
    allBooks: 'Kaikki kirjat',
    rules2014: 'Lista 2014',
    rules2024: 'Lista 2024',
    applyAll: 'Toteuta kaikki',
    apply: 'Toteuta',
    undo: 'Kumoa',
    undoAll: 'Kumoa kaikki',
    delete: 'Poista',
    deleteAll: 'Poista kaikki',
    bringBack: 'Palauta',
    bringAllBack: 'Palauta kaikki',
    evasion: 'Väistö',
    giveBackSlot: 'Palauta paikka',
    giveBack: 'Palauta',
  },
  values: {
    on: 'Päällä',
    off: 'Pois',
    none: 'Ei mitään',
  },
  menu: {
    body: 'Valitse ensin loitsijan token ja valitse sitten, mitä piirretään.',
    tools: 'Työkalut',
    clearConfirm: 'Kirjoita YES unohtaaksesi kaikki AoE-linkit',
  },
  shapesMenu: {
    body: 'Valitse ensin loitsijan token ja sitten muoto ja koko.',
    atRange: 'Etäältä',
    fromCaster: 'Loitsijasta',
    square: 'Neliö / kuutio',
    circle: 'Ympyrä / pallo',
    pfCircle: 'PF-ympyrä / pallo',
    line: 'Viiva',
    cone: 'Kartio (kysyy kulman)',
    cone5e: '5e-kartio',
    conePF: 'PF-kartio',
    variable: 'Vapaa',
    size: '{size} ft',
  },
  settings: {
    language: {
      label: 'Kieli',
      desc: 'Valikoiden, viestien, chat-korttien ja ohjemonisteen kieli.',
    },
    spellRules: {
      label: 'Loitsusäännöt',
      desc: 'Minkä vuoden Player’s Handbookia loitsupohjat noudattavat: loitsulista, muuttuneet koot ja ruudukkosääntö (2024: ruutu lasketaan, kun vähintään puolet siitä on peitetty; 2014: sama sääntö vain pyöreille alueille).',
      options: {
        2014: '2014-säännöt',
        2024: '2024-säännöt',
      },
    },
    spellSlots: {
      label: 'Loitsupaikat',
      desc: 'Kysy, mikä loitsupaikka käytetään, kun loitsu valitaan mallivalikosta, ja merkitse se käytetyksi loitsijan lomakkeeseen (D&D 5e -lomakkeet). ”Ei paikkaa” ei käytä mitään. Kirjoitettu komento käyttää paikan vain valinnalla --slot.',
    },
    showReadyMessage: {
      label: 'Näytä valmiusilmoitus latauksessa',
      desc: 'Kuiskaa pelinjohtajalle lyhyt kortti, jossa on Valikko-, Ohje- ja Asetukset-painikkeet, aina kun API-hiekkalaatikko käynnistyy.',
    },
    controlTokColor: {
      label: 'Ohjaustokenin väri',
      desc: 'SmartAoE:n oman ohjaustokenin (tähtäimen) väri, jotta se erottuu kartoista ja alueista. Oletus säilyttää AoEControlToken-hahmon oman kuvan.',
      options: {
        default: 'Oletus',
        red: 'Punainen',
        blue: 'Sininen',
        cyan: 'Syaani',
        green: 'Vihreä',
        yellow: 'Keltainen',
        orange: 'Oranssi',
        purple: 'Violetti',
        pink: 'Pinkki',
        white: 'Valkoinen',
        black: 'Musta',
      },
    },
    aoeLayer: {
      label: 'AoE-taso',
      desc: 'Taso, jolle alueet piirretään. Automaattinen on Jumpgate-peleissä karttataso, jotta ruudut eivät peitä tokeneita, ja Legacy-peleissä tokentaso. Etuala (vain Jumpgate) on tokenien yläpuolella. Roll20 himmentää sen niille, joilla on oma token sen alla.',
      options: {
        auto: 'Automaattinen',
        map: 'Kartta',
        tokens: 'Tokenit',
        foreground: 'Etuala',
      },
    },
    resultsTo: {
      label: 'Tulosten näkyvyys',
      desc: 'Kuka näkee tuloskortin pelastusheittoineen, vahinkoineen ja Toteuta-painikkeineen. Valitse "Vain pelinjohtaja", niin pelaajat eivät näe siitä mitään eivätkä voi käyttää sen painikkeita. --whisperAll valitsee yhdelle AoE:lle.',
      options: {
        everyone: 'Kaikki',
        caster: 'Loitsijan pelaaja',
        gm: 'Vain pelinjohtaja',
      },
    },
    damageTo: {
      label: 'Kenelle vahinko tehdään',
      desc: 'Kenen osumapisteitä Toteuta kaikki ja --autoApply muuttavat, sekä vahingossa että parannuksessa. Valinnalla ”Vain NPC:t” pelaajahahmot heittävät yhä pelastusheittonsa ja saavat merkkinsä, mutta heidän vahinkonsa odottaa omaa Toteuta-painikettaan, jotta pelaajat voivat vähentää sen itse. --damageTo valitsee yhdelle AoE:lle.',
      options: {
        everyone: 'Kaikki',
        npcs: 'Vain NPC:t',
      },
    },
    useTokenMod: {
      label: 'Vahinko TokenModin kautta',
      desc: 'Tee vahinko, parannus ja merkit !token-mod-komennolla, jotta vain TokenModia kuuntelevat Modit näkevät ne, kuten ScriptCardsin change:graphic-laukaisin. Vaatii TokenMod-Modin. Jätä pois päältä, jos et tarvitse sitä.',
    },
    defaultParameters: {
      label: 'Oletusparametrit',
      hint: 'tyhjennä kirjoittamalla none',
      desc: 'Parametrit, jotka lisätään jokaiseen loitsupohjaan ja muotovalikon jokaiseen painikkeeseen, esimerkiksi --aoeLayer|map. Ne korvaavat loitsupohjan omat parametrit, mutta komentoon kirjoittamasi parametrit ohittavat ne.',
    },
  },
  spells: {
    intro:
      'Valitse loitsijan token ja napsauta sitten loitsua. ⟳-merkityt loitsut kestävät: laukaise ne olennolle Trigger-Target-toiminnolla.',
    listFor: 'Näytetään: {list}.',
    lists: {
      2014: 'Vuoden 2014 Player’s Handbook ja Tasha’s',
      2024: 'Vuoden 2024 Player’s Handbook ja Tasha’s',
      all: 'kaikki kirjat',
    },
    extra: 'Lisää pelastusheitto, vahinko ja merkit kirjoittamalla --parameters nimen perään, esimerkiksi: {example}',
    unknown: 'Loitsupohjaa nimeltä "{name}" ei ole. Avaa loitsupohjien valikko nähdäksesi listan.',
    macroMade: 'Makro {macro} on valmis: se avaa loitsupohjien valikon. Rastita makrosta "In Bar", niin se näkyy.',
    macroUpdated: 'Makro {macro} päivitettiin.',
    shapes: {
      sphere: 'säde {size} ft',
      cube: 'kuutio {size} ft',
      cone: 'kartio {size} ft',
      line: 'viiva {size} ft',
      wideLine: 'viiva {size} ft, leveys {width} ft',
      emanation: '{size} ft loitsijan ympärillä',
    },
    books: {
      2014: 'PHB 2014',
      2024: 'PHB 2024',
      tce: 'Tasha’s',
    },
  },
  slots: { question: 'Loitsupaikka: {name}', level: 'Taso {level}', slots: 'Tason {level} paikat', none: 'Ei paikkaa' },
  evasion: {
    evasion: 'Väistö',
    improved: 'Parannettu väistö',
    none: 'Ei väistöä',
    follow: 'Sama kuin hahmolla',
    blocked: '{name} ei käytettävissä: {condition}',
    select: 'Valitse yksi tai useampi token ja suorita tämä uudelleen asettaaksesi niiden väistön.',
    has: '{name}: {value}',
    fromToken: '{name}: {value} (tämä token)',
    fromCharacter: '{name}: {value} (tokenin hahmo)',
    fromMarker: '{name}: {value} (tokenin merkki)',
    character: 'Kaikki hahmon tokenit',
    token: 'Vain valitut tokenit',
    marker: 'Token-merkit',
    markerNote: 'Tokenilla, jolla on jokin näistä merkeistä, on väistö niin kauan kuin merkki on siinä.',
    markerQuery: 'Token-merkin nimi',
    markerClear: 'Unohda {marker}',
    rules:
      'Se vaikuttaa DEX-pelastusheittoihin (D&D 5e) ja Reflex-pelastusheittoihin (Pathfinder 1e), kun AoE tekee onnistuneella heitolla puolet vahingosta.',
    noMarker: 'Tässä pelissä ei ole token-merkkiä nimeltä "{marker}".',
    badCommand: 'Aseta Väistö-kortin painikkeilla, kenellä on väistö.',
  },
  removed: {
    body: 'Nämä tokenit putosivat 0 HP:hen. Ne ovat nyt karttatason taustalla, eikä mitään poisteta ennen kuin teet valinnan.',
    all: 'Kaikki',
    unnamed: 'Nimetön token',
    none: 'Yksikään token ei odota poistamista.',
    notWaiting: 'Nuo tokenit eivät enää odota: ne on jo poistettu tai palautettu.',
    deleted: 'Poistettu: {names}',
    restored: 'Palautettu: {names}',
  },
  messages: {
    noForeground: 'Vain Jumpgate-peleissä on etualan taso, joten AoE:t piirretään karttatasolle.',
    helpLink: 'Avaa SmartAoE:n ohjemoniste',
    helpMissing: 'Ohjemonisteen luonti epäonnistui; katso API-konsoli.',
    cacheCleared:
      'SmartAoE:n välimuisti on tyhjennetty ja kaikkien AoE:iden linkit on purettu. Kartalle jääneet AoE:t on poistettava käsin.',
    characterMade: 'SmartAoE loi hahmon {name} (oletustoken ja kyvyt) käytettäväksi ohjaustokenina.',
    macroMade: 'SmartAoE loi koontimakron {name}. Voit karsia sen vaihtoehtoja pelijärjestelmääsi sopiviksi.',
    macroFailed: 'SmartAoE ei voinut luoda koontimakroa {name}.',
    damageApplied: 'Kohteelle {name} tehtiin {amount} vahinkoa',
    healed: 'Kohdetta {name} parannettiin {amount} osumapisteen verran',
    healedMax: 'Kohdetta {name} parannettiin {amount} osumapisteen verran (maksimi saavutettu)',
    undone: 'Kumottu: {name}',
    tokenGone: '{name} ei ole enää kartalla',
    alreadyApplied: 'Tuo on jo toteutettu. Jos haluat toteuttaa sen uudelleen, paina ensin Kumoa.',
    nothingToUndo: 'Siinä ei ole enää mitään kumottavaa.',
    damageSet: '{name}: {amount} vahinkoa, valmis toteutettavaksi',
    heldDamage: '{name}: {amount} vahinkoa, ei toteutettu (pelaajahahmo)',
    heldHealing: '{name}: {amount} parannusta, ei toteutettu (pelaajahahmo)',
    leftOut: '{name} jätetään pois Toteuta kaikki -toiminnosta',
    resourceSpentUp: '{alias}: {cost} käytetty. Nyt {value}/{limit} käytetty.',
    resourceSpentDown: '{alias} väheni {cost} verran. Nykyinen arvo = {value}',
    notTriggered: '{alias}: {cost} käytetty alueeseen, joka poistettiin ennen laukaisua.',
    gaveBack: '{alias}: {cost} palautettu.',
    nothingToGiveBack: '{alias}: ei palautettavaa, koska yhtään ei ole enää käytetty.',
    coneWidth: 'Kartion leveyttä ei voitu laskea, joten käytetään 90° kartiota.',
    coneFloat:
      'Kartio alkaa loitsijasta eikä voi kellua, joten käytetään 90° kartiota. D&D 5e -kartioon käytä parametria --aoeType|5econe.',
    playerColour: 'Pelaajan väriä ei voitu käyttää kohteelle {key}, joten käytetään oletusväriä.',
    gridlessUnits:
      'Yksikkö "u" kartalla ilman ruudukkoa: säde lasketaan pikseleinä ja on luultavasti paljon odotettua pienempi.',
    moveFirst: 'Siirrä AoE:n ohjaustokenia piirtääksesi alueen ennen kuin laukaiset sen.',
  },
  errors: {
    gmOnly: 'Vain pelinjohtaja voi tehdä tuon.',
    badSetting: '"{value}" ei ole kelvollinen arvo asetukselle {key}.',
    badSettingHint: 'Avaa Asetukset ja valitse arvo listasta.',
    casterOnly: 'Vain pelinjohtaja ja tämän AoE:n luonut pelaaja voivat tehdä tuon.',
    cardGone: 'Tuo kortti on liian vanha käytettäväksi. SmartAoE säilyttää viimeisten {count} kortin tulokset.',
    undoFirst: 'Kohteen {name} vahinko on jo toteutettu. Kumoa se ennen kuin muutat sitä.',
    damageNumber:
      '"{value}" ei ole kokonaisluku. Kirjoita vahinko, negatiivinen luku parantaaksesi tai x jättääksesi kohteen pois.',
    defaultRolls:
      'Oletusparametreissa ei voi olla rivinsisäisiä heittoja, koska ne heitettäisiin vain kerran. Kirjoita heitto muodossa <<8d6>> eikä [[8d6]].',
    noShape: 'Tuo ei ole muoto. Valitse muoto muotovalikosta.',
    imageShape: 'Vain ympyrät ja neliöt voivat näyttää kuvan. Jätä --aoeImage pois muista muodoista.',
    imageSource:
      'Roll20 ei voi käyttää tuota kuvaa. --aoeImage tarvitsee Roll20-kirjastossasi olevan kuvan osoitteen, jonka alku on https://files.d20.io/images/.',
    saveType: 'Tuntematon --saveType-arvo. Käytä dex, ref tai other.',
    selectToken: 'Valitse token tai anna token-id jatkaaksesi.',
    selectCaster: 'Valitse loitsijan token tai anna sen id parametrilla --selectedID.',
    selectTokenToPing: 'Valitse token tai anna sen token-id, jotta se voidaan pingata.',
    selectTokenToRotate: 'Valitse token jatkaaksesi.',
    selectControlToken: 'Valitse laukaistava AoE:n ohjaustoken (tai sen loitsija) tai anna sen token-id.',
    notAnAoE: 'Tuo token ei kuulu SmartAoE:hen. Valitse AoE:n ohjaustoken (tai sen loitsija).',
    noToken: 'Tokenia, jonka id on {id}, ei ole.',
    noTokenMaybeDeleted: 'Tokenia, jonka id on {id}, ei ole. Se on ehkä poistettu, tai id on väärä.',
    apiNeedsIds: 'Kun toinen Mod kutsuu SmartAoE:ta, sen on välitettävä sekä --selectedID että --playerID.',
    apiNoPlayer:
      'AoE:ta ei luotu: yhdelläkään pelaajalla ei ole id:tä "{id}", jonka toinen Mod antoi parametrina --playerID. CRL:n {sample} on tyhjä, kun heiton teki Mod eikä pelaaja.',
    alreadyPlaced: 'Tämä painike ei ole enää käytettävissä: tämän heiton AoE on jo sijoitettu.',
    once: '--once tarvitsee id:n, joka on uusi jokaiselle heitolle, kuten {sample} CRL:n versiosta 2.4.0 tai uudemmasta.',
    noOrigin:
      'Loitsijaa ei löytynyt parametrista --selectedID. Jos välitettiin hahmon id, tarkista, millä sivulla pelaajanauha on.',
    manyTokens: '{name}: sivulla on {count} tokenia. Valitse niistä se, joka loitsii, ja yritä sitten uudelleen.',
    saveDC:
      '--dc on tyhjä, 0 tai ei ole luku, joten pelastusheittoa ei voi heittää. Kirjoita luku, laskutoimitus kuten 13+4 tai loitsijan hahmolomakkeella olevan arvon nimi, esimerkiksi --dc|spell_save_dc.',
    saveDCSheet:
      'Pelastusheiton DC:tä ei voitu lukea tokenille {caster}: "{name}" puuttuu, on tyhjä tai on 0 hahmolomakkeella. Valitse loitsija, jolla on tämä arvo, tai kirjoita DC lukuna.',
    resourceMissing: 'Resurssia "{name}" ei löytynyt.',
    resourceNotNumber: 'Kohteen {name} nykyinen arvo ei ole luku ({value}).',
    resourceLimit: 'Resurssin {alias} rajaa ("{limit}") ei löytynyt tai se ei ole luku{shown}.',
    resourceWrite:
      'Resurssia {alias} ("{name}") ei voitu päivittää hahmolomakkeelle, joten AoE:ta ei luotu. Lomake ei ehkä salli Modien muuttaa sitä.',
    giveBackWrite: 'Palautus ei onnistunut: {alias} ("{name}"). Lomake ei ehkä anna Modien muuttaa sitä.',
    giveBackGone: 'Ei palautettavaa: se on jo palautettu, tai viesti on liian vanha.',
    slotLevel:
      'Kirjoita loitsulle {name} --slot|{level} – --slot|9, --slot|ask, jos haluat että kysytään, tai --slot|none.',
    slotNotUsed: '{name} ei käytä loitsupaikkaa tässä. Käytä muuhun hintaan valintaa --resource.',
    slotGone: 'Kysymys on liian vanha, tai sen alue on jo asetettu. Valitse loitsu uudelleen.',
    noTokenMod:
      '”Vahinko TokenModin kautta” on päällä, mutta TokenModia ei ole asennettu, joten SmartAoE tekee vahingon itse. Asenna TokenMod tai poista asetus käytöstä.',
    tokenModSilent:
      'TokenMod ei vastannut, joten SmartAoE teki vahingon itse. Tarkista, että TokenMod on käynnissä, tai poista käytöstä ”Vahinko TokenModin kautta”.',
    tokenModLoop:
      '{name} muuttui yli 10 kertaa minuutissa, joten laukaisin saattaa laukaista itsensä. SmartAoE teki viimeisen muutoksen ilman TokenModia pysäyttääkseen sen.',
    notEnoughUp: 'Ei tarpeeksi: {alias}! {alias} käytetty = {current}/{limit}, hinta = {cost}',
    notEnoughDown: 'Ei tarpeeksi: {alias}! Nykyinen {alias} = {current}, hinta = {cost}',
    createFailed: 'Roll20 ei voinut luoda AoE-piirrosta, joten AoE:ta ei luotu.',
    offMap: 'Annettu --offset siirtäisi ohjaustokenin kartan ulkopuolelle.',
    size: 'Kirjoita --size ympyrän tai neliön koko leveytenä, esimerkiksi --size|5ft. Käytä muille muodoille parametria --radius.',
    selfShape:
      'Vain kelluva ympyrä tai neliö, jolla on kiinteä säde, voi käyttää parametria --controlTokName|self (esimerkiksi --aoeType|circle, float ja --radius|15ft).',
    controlTokColor: '--controlTokColor tarvitsee jonkin näistä väreistä: {colours}.',
    noControlCharacter: 'Hahmon "{name}" on oltava journalissa oletustokenin kanssa.',
    noDefaultToken: 'Hahmolla "{name}" ei ole oletustokenia, joten AoE:ta ei voitu luoda.',
    remakeCharacter:
      'Nopein korjaus on poistaa hahmo tai nimetä se uudelleen ja käynnistää sitten API-hiekkalaatikko uudelleen: SmartAoE luo uuden hahmon tokeneineen ja kykyineen.',
    setDefaultToken:
      'Jos haluat asettaa hahmon oletustokenin itse, aseta token kartalle ja valitse se, muokkaa sitten hahmoa ja aseta valittu token sen oletustokeniksi.',
    gmToldNoToken:
      'AoE:ta ei voitu luoda: hahmolla "{name}" ei ole oletustokenia. Pelinjohtajalle on kerrottu, miten asian voi korjata.',
    noControlSide: 'Ohjaustokenilla ei ole puolta {side} (sillä on {count}).',
    noImage: 'Hahmon {name} oletustokenin kuvaa ei löytynyt. Kuva on oltava ladattuna Roll20-kirjastoosi.',
    unexpected: 'Jokin meni vikaan: {message}',
    rollsFailed: 'Jokin meni vikaan heittoja käsiteltäessä. Roll20 sanoi: {message}',
    jukebox: 'Tässä pelissä ei ole jukebox-kappaletta nimeltä {name}.',
    offsetNotNumber: '--offset ei ole luku. Kirjoita se muodossa --offset|x,y ruutuina.',
    offsetRange: '--offset on liian kaukana. Kirjoita se muodossa --offset|x,y ruutuina (enintään 50).',
    resourceCost: 'Parametrin --resource hinta ei ole luku ({value}).',
    turnValue: 'Parametrin --turnorder arvo ei ole luku, joten käytetään arvoa 0.',
    turnFormula: 'Parametrin --turnorder kaava ei ole luku, joten se jätetään pois.',
    blockedBy: 'Tuntematon --blockedBy-arvo. Käytä walls, "walls, spread" tai none.',
    whisperAll: 'Tuntematon --whisperAll-arvo. Käytä gm, caster tai everyone.',
    damageTo: 'Tuntematon --damageTo-arvo. Käytä npcs tai everyone.',
    layer: 'Tuntematon --aoeLayer-arvo. Käytä objects, token, gm, map tai foreground.',
    ignore: 'Kirjoita --ignore muodossa --ignore|attributeName,value.',
    unknownParameter: 'Tuntematon parametri: --{name}.',
    inlineRoll:
      'Rivinsisäisellä heitolla {index} ei ole tulosta. Toinen Mod luultavasti välitti tämän komennon ilman sen heittoja, kuten SelectManagerin !forselected tekee. Kirjoita heitto muodossa <<formula>> eikä [[formula]], esimerkiksi --damageFormula1|<<8d6>>, niin SmartAoE heittää sen itse.',
  },
  card: {
    target: 'Kohde',
    roll: 'Heit.',
    passFail: 'O/E?',
    damage: 'Vah.',
    dmg: 'Vah.:',
    pass: 'O',
    fail: 'E',
    unnamed: 'Kohde_{n}',
    editQuery: 'Vahinko kohteelle {name} (x jättää pois)',
    held: 'Ei toteuteta automaattisesti',
    editTitle: 'Muuta vahinkoa tai jätä tämä kohde pois',
    resistance: 'vastustuskyky',
    vulnerability: 'haavoittuvuus',
    immunity: 'immuniteetti',
    savePassed: 'pelastusheitto onnistui',
    nothingSet:
      'Tälle AoE:lle ei ole asetettu pelastusheittoa eikä vahinkoa, joten mitään ei heitetty. Lisää ne: --dc, --saveFormula, --damageFormula1.',
  },
  handout: {
    versionLabel: 'Versio',
    subtitle: 'Ohje ja viiteopas',
    overview: {
      heading: 'Yleiskatsaus',
      body: 'SmartAoE piirtää vaikutusalueita ruudukollisille kartoille ja päättää johdonmukaisesti, mitkä ruudut ja olennot ovat alueen sisällä. Se voi heittää pelastusheitot, tehdä vahinkoa (vastustuskyvyt, haavoittuvuudet ja immuniteetit huomioiden), lisätä tilamerkkejä ja julkaista tuloskortin. Tämä moniste on vain pelinjohtajalle, ja se rakennetaan uudelleen aina, kun Mod latautuu.',
    },
    quickStart: {
      heading: 'Pikaopas',
      steps: [
        'Valitse loitsijan token ja suorita `!smartaoe menu`, valitse sitten loitsupohja (tai suorita oma `!smartaoe`-makrosi; `AoEGenerator`-makro kuiskaa valikon pelkistä muodoista).',
        'Siirrä ohjaustokenia (tähtäintä) tähdätäksesi; kartiot ja viivat kulkevat loitsijasta sitä kohti.',
        'Valitse ohjaustoken ja suorita `!smarttrigger` (token-toiminto Trigger-ALL). Pelastusheitot heitetään ja tuloskortti julkaistaan.',
        'Kun `--autoApply|true` on käytössä, vahinko ja merkit lisätään heti; muuten käytä Toteuta kaikki -painiketta tai kortin muita painikkeita. Napsauta kohteen vahinkoa muuttaaksesi sitä tai jättääksesi kohteen pois, ja peru tulos Kumoa-painikkeella.',
        'Poista ohjaustoken (tai käytä `--instant|true`) poistaaksesi AoE:n.',
      ],
    },
    spells: {
      heading: 'Loitsupohjat',
      intro:
        'Valmiit muodot yleisille aluevaikutteisille loitsuille ja hyökkäyksille vuosien 2014 ja 2024 Player’s Handbookeista ja Tasha’s Cauldron of Everythingistä. Vain nimi, muoto ja koko on annettu: lisää pelisi tarvitsemat pelastusheitot, vahinko ja merkit lisäparametreina. Loitsusäännöt-asetus valitsee listan ja ruudukkosäännön.',
      usage: [
        'Valikko: `!smartaoe spells` (lisää `2014`, `2024`, `tce` tai `all` toista listaa varten), tai AoESpells-makro, jonka `!smartaoe spells macro` luo.',
        'Yksi loitsu: `!smartaoe spell fireball`, omat parametrit perään, esimerkiksi `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`.',
        'Loitsupaikat: lisää `--slot|3`, niin loitsijan lomakkeesta käytetään sen tason paikka, tai `--slot|ask`, niin sinulta kysytään. Ota käyttöön asetus Loitsupaikat, niin jokainen valikon loitsu kysyy. Cantripit, luokkapiirteet ja Dragon’s Breath eivät kysy koskaan. Vuoden 2024 lomakkeen Pact Magic -paikkoja ei voi käyttää parametreilla `--slot` tai `--resource`: lomake ei anna Modeille niille nimeä.',
        'Jos mitään ei lisätä, tuloskortti näyttää vain, ketkä ovat alueella, ja heittojen tilalla on viivat.',
        '⟳-merkityt loitsut luovat kestävän alueen: laukaise se olennolle, joka tulee alueelle tai aloittaa vuoronsa siellä, Trigger-Target-toiminnolla (`!smartquery`). Muut poistetaan, kun ne on laukaistu.',
        'Kuutiot ja pallot kelluvat: siirrä ohjaustokenia sijoittaaksesi ne. Säteilyt liikkuvat loitsijan mukana.',
      ],
      colSpell: 'Loitsu',
      colShape: 'Muoto',
      colBooks: 'Kirjat',
      colCommand: 'Komento',
    },
    commands: {
      heading: 'Komennot',
      colCommand: 'Komento',
      colDesc: 'Kuvaus',
      create: 'Luo AoE valitulle tokenille (tai --selectedID). Katso Parametrit alta.',
      menu: 'Kuiskaa valikko: loitsupohjat, muodot, asetukset ja ohje.',
      spells:
        'Kuiskaa loitsupohjien valikko; lisää 2014, 2024, tce tai all toista listaa varten, tai macro luodaksesi AoESpells-makron.',
      spell: 'Luo yhden loitsupohjan AoE valitulle tokenille; lisäparametrit lisätään perään.',
      set: 'Näytä asetukset tai muuta yhtä (vain pelinjohtaja).',
      evasion:
        'Aseta, millä hahmoilla, tokeneilla tai token-merkeillä on väistö tai parannettu väistö (vain pelinjohtaja).',
      removed: 'Listaa 0 HP:n vuoksi siirretyt tokenit, jotta voit poistaa tai palauttaa ne (vain pelinjohtaja).',
      help: 'Rakenna tämä ohjemoniste uudelleen ja kuiskaa linkki siihen.',
      trigger:
        'Laukaise valitun ohjaustokenin AoE (tai sen, jonka id annetaan) kaikkeen sen sisällä olevaan. Myös AoE:n ruudun valitseminen toimii.',
      query:
        'Laukaise vain ne AoE:t, jotka ovat tokenin ruudun päällä, esim. `!smartquery @{target|Choose a Target|token_id}` vuoron alun tai lopun vaikutuksille.',
      rotate: 'Siirrä kartion lähtöpiste loitsijan seuraavaan kulmaan tai sivuun.',
      remove: 'Poista kaikki valittuun tokeniin linkitetyt AoE:t ja ohjaustokenit.',
      clearCache:
        'Unohda kaikki pelin tallennetut AoE-linkit (tokenit ja piirrokset jäävät). Käytä vain, jos linkit ovat rikki.',
      apply: 'Tuloskortin painikkeiden käyttämä komento. Sitä ei yleensä kirjoiteta käsin.',
    },
    params: {
      heading: '!smartaoe-parametrit',
      intro: 'Parametreissa kirjainkoolla ei ole väliä. Kyllä/ei-valinnat hyväksyvät true/yes/1 ja false/no/0.',
      colParameter: 'Parametri',
      colValues: 'Arvot',
      colDefault: 'Oletus',
      groups: {
        shape: 'Muoto ja sijoitus',
        control: 'Ohjaustoken ja ulkoasu',
        saves: 'Pelastusheitot, vahinko ja merkit',
        card: 'Chat-kortti',
      },
      rows: {
        aoeType: {
          values:
            'line, square, circle, PFcircle, wall, cone[, kulma], PFcone, 5econe; lisää ", float" neliöihin ja ympyröihin irrottaaksesi ne',
          def: 'line',
        },
        radius: { values: 'luku yksikön kanssa (30ft, 6u), pelkkä luku = pikseleitä, tai variable', def: 'variable' },
        size: {
          values: 'ympyrän tai neliön koko leveys (5ft on yksi 5 ft:n ruutu); --radius on puolet leveydestä',
          def: 'ei mitään',
        },
        width: { values: 'seinän paksuus (vain wall)', def: '1 ruutu' },
        origin: { values: 'center, nearest tai "nearest, face"', def: 'center' },
        offset: { values: 'lähtöpisteen x, y -siirtymä loitsijasta ruutuina', def: '0, 0' },
        forceIntersection: { values: 'kiinnitä ohjaustoken ruudukon risteyskohtiin', def: 'auto' },
        minArea: { values: 'osuus (0–1) ruudusta / tokenista, jonka on oltava peitettynä', def: '0.01' },
        instant: { values: 'poista ohjaustoken, kun se on laukaistu', def: 'false' },
        affectsCaster: { values: 'loitsija voi joutua vaikutuksen kohteeksi', def: 'false' },
        blockedBy: {
          values:
            'walls (pysähtyy seiniin ja suljettuihin oviin), "walls, spread" (virtaa myös kulmien ympäri) tai none',
          def: 'none',
        },
        aoeLayer: {
          values: 'objects/token, gm, map tai foreground (map välttää Jumpgaten tasojärjestysongelman)',
          def: 'asetuksesta',
        },
        ids: { values: 'loitsijan token-id / ohjaavan pelaajan id (kutsuihin muista Modeista)', def: 'valinta' },
        once: {
          values:
            'id, jolla voidaan luoda vain yksi AoE, joten kun useat painikkeet tarjoavat samaa efektiä, vain ensimmäinen napsautus sijoittaa sen; CRL antaa jokaiselle heitolle oman',
          def: 'ei mitään',
        },
        controlTokName: { values: 'hahmo, jonka oletustokenia käytetään, tai self', def: 'AoEControlToken' },
        controlTokSize: { values: 'koko ruutuina / monipuolisen tokenin puoli', def: '1 / oletus' },
        controlTokColor: {
          values:
            'AoEControlToken-tähtäimen väri: default, red, blue, cyan, green, yellow, orange, purple, pink, white, black',
          def: 'asetuksesta',
        },
        isDrawing: { values: 'ohjaustokenin piirroslippu / työkaluvihjeen teksti', def: 'false / ei mitään' },
        aoeColor: { values: '#RRGGBBAA täyttö / #RRGGBB ääriviiva, tai player', def: '#ff000050 / #ff0000' },
        gridColor: {
          values: 'ruudukkoviivan väri (alfa 00 piilottaa) / ääriviiva ilman täyttöä',
          def: '#000000 / false',
        },
        aoeImage: {
          values:
            'Roll20-kirjastossasi olevan kuvan osoite; kuva näytetään olentojen alla ruutujen sijaan (vain ympyrät ja neliöt)',
          def: 'ei mitään',
        },
        fx: { values: 'Roll20-efekti <tyyppi>-<väri> jokaiseen vaikutettuun ruutuun', def: 'ei mitään' },
        sounds: { values: 'jukebox-kappaleiden nimet', def: 'ei mitään' },
        turnorder: { values: 'nimi, arvo, kaava, linked', def: 'linked' },
        dc: {
          values:
            'pelastusheiton DC: luku, laskutoimitus kuten 13+4 tai loitsijan hahmolomakkeen arvo, kuten spell_save_dc',
          def: '0',
        },
        saveFormula: {
          values:
            'nimetty pelastusheitto: 5eSTR, 5eDEX, 5eCON, 5eINT, 5eWIS, 5eCHA (D&D 5e); pf1FORT, pf1REF, pf1WILL (hahmolomake Pathfinder by Roll20); pfcFORT, pfcREF, pfcWILL (hahmolomake Pathfinder Community); pf2FORT, pf2REF, pf2WILL (hahmolomake Pathfinder Second Edition by Roll20). Tai oma kaava: <<…>> ja a{…} heitetään kohdekohtaisesti, mutta [[…]] heitetään vain kerran, joten jokainen kohde saa saman tuloksen',
          def: 'ei mitään',
        },
        noSave: {
          values:
            'ei pelastusheittoa (oletetaan, kun --saveFormula puuttuu) / attrName, value hahmojen poisjättämiseen',
          def: 'false / ei mitään',
        },
        evasion: {
          values:
            'dex, ref tai other: mitä oma --saveFormula heittää / true tai false: lasketaanko väistö pelastusheitosta riippumatta',
          def: 'pelastusheitosta / auto',
        },
        damageFormula: {
          values:
            'luku tai heitto kullekin, enintään 10 kaavaa; negatiivinen parantaa; mitä tahansa voi käyttää yksinään',
          def: 'ei mitään',
        },
        damageType: { values: 'kunkin kaavan vahinkotyyppi', def: 'ei mitään' },
        damageSaveRule: { values: 'laskutoimitus onnistuneella pelastusheitolla', def: '*0.5' },
        bar: { values: 'muutettava(t) palkki(t), esim. 3,1 / tee ilman chat-painikkeita', def: '1 / false' },
        damageTo: {
          values:
            'npcs tai everyone: kenen osumapisteitä Toteuta kaikki ja --autoApply muuttavat. Arvolla npcs pelaajahahmon vahinko odottaa omaa Toteuta-painikettaan',
          def: 'asetuksesta',
        },
        defences: {
          values:
            'attribuutit, joissa luetellaan kohteen puolustukset; AoE:t lasketaan maagisiksi, joten tyypit, joita vastustetaan vain ei-maagisilta hyökkäyksiltä, ohitetaan',
          def: 'npc_resistances …',
        },
        rules: { values: 'laskutoimitus vastustuskyvylle / haavoittuvuudelle (immuniteetti on *0)', def: '*0.5 / *2' },
        resource: {
          values:
            'attrName, cost, alias, limit: resurssi (esim. loitsupaikka), jonka loitsija käyttää. Se laskee alas nollaan, tai rajan kanssa (luku, max tai attribuutti) laskee ylös siihen asti. 2024-lomakkeen loitsupaikat (lvlN_slots_expended) laskevat ylös arvoon lvlN_slots_total ilman rajaa',
          def: 'hinta 1',
        },
        slot: {
          values:
            'vain komennolla !smartaoe spell: käytettävän loitsupaikan taso (3), ask, jos haluat että kysytään, tai none. Jos alue poistetaan ennen laukaisua, paikkaa tarjotaan takaisin',
          def: 'ei mitään',
        },
        globalDamage: {
          values:
            'true: lisää loitsijan D&D 5e (2014) -lomakkeella rastitetut Global Damage Modifiers -lisät, kuten Rage, kukin omalla vahinkotyypillään. Parannus ei muutu. 2024-lomakkeessa niitä ei ole',
          def: 'false',
        },
        conditions: {
          values: 'merkki tai merkit epäonnistuneella / onnistuneella pelastusheitolla (@# lisää numeron)',
          def: 'ei mitään',
        },
        zeroHP: {
          values:
            'merkki, kun viimeinen palkki saavuttaa 0 / siirrä token pois pelilaudalta, kun 0, ja kysy pelinjohtajalta, poistetaanko vai palautetaanko se',
          def: 'ei mitään / false',
        },
        casterCondition: { values: 'merkki loitsijaan, tai "merkki, onFail"', def: 'ei mitään' },
        cardText: { values: 'kortin otsikko, alaotsikot ja kuvaus (%br% = rivinvaihto)', def: 'SmartAoE' },
        hideNames: { values: 'näytä kohteet muodossa Kohde_1, Kohde_2…', def: 'false' },
        whisper: {
          values:
            'kuka saa koko kortin: gm (vain pelinjohtaja), true tai caster (loitsijan pelaaja), false tai everyone / true kuiskaa vain tulokset pelinjohtajalle',
          def: 'asetuksesta / false',
        },
        styling: {
          values:
            '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
          def: 'katso README',
        },
      },
    },
    examples: {
      heading: 'Esimerkit',
      oneTarget: 'Yksi kohde, kuten Inflict Wounds: yhden ruudun alue',
      cube: '20 ft kuutio, joka kelluu vapaasti',
      cone: '5e-kartio, joka kääntyy loitsijan ympäri',
      fireball: 'Fireball: DEX-pelastusheitto, puolet vahingosta, 0 HP -merkki',
      extraDamage: 'Piirteiden lisävahinko yhdessä heitossa: 1d10 henkäysase sekä Raaka isku, Vimma ja Raivo',
      healing: 'Parantaminen ilman pelastusheittoa',
      sheetRoll:
        'Käytä hahmolomakkeella tehtyä vahinkoheittoa (vaatii Customizable Roll Listener -Modin): heitä lomakkeella ja napsauta sitten chatin painiketta. Jos usealla tokenilla on sama hahmo, valitse ensin loitsija',
    },
    grid: {
      heading: 'Ruudukkosäännöt pelijärjestelmittäin',
      intro:
        'Kaksi asetusta päättää, mihin ruutuihin ja olentoihin AoE osuu: `--minGridArea` (kuinka suuren osan ruudusta on oltava peitettynä, jotta se lasketaan) ja `--minTokArea` (kuinka suuren osan tokenista on oltava laskettujen ruutujen sisällä). Molempien oletus on `0.01`, joten lähes mikä tahansa päällekkäisyys lasketaan. Aseta ne pelisi sääntöjen mukaan:',
      colRules: 'Säännöt',
      colSettings: 'Asetukset',
      rows: [
        [
          'D&D 5e 2024: alue, joka peittää vähintään puolet ruudusta, vaikuttaa koko ruutuun',
          '`--minGridArea|0.5`; kartiot `--aoeType|5econe`-arvolla',
        ],
        [
          'D&D 5e 2014, DMG: puolen ruudun sääntö annetaan pyöreille alueille (pallot, sylinterit)',
          '`--minGridArea|0.5` ympyröille; oletukset muille muodoille',
        ],
        [
          'D&D 5e 2014, Xanathar’s-sapluunamenetelmä: ruutu lasketaan, jos mikä tahansa osa siitä on sapluunan alla',
          'Oletukset (`0.01` / `0.01`); kartiot `5econe`-arvolla',
        ],
        [
          'Pathfinder 1e, D&D 3.5, Starfinder 1e: purkaukset ja kartiot alkavat ruudukon risteyskohdasta, joka toinen lävistäjä lasketaan kaksinkertaisena, ja ruutu on alueella, jos sen kaukaisin reuna on',
          '`--aoeType|PFcircle, float` tai `PFcone` yhdessä `--forceIntersection|1` kanssa (testaa jokaisen ruudun kaukaisimman kulman)',
        ],
        [
          'Pathfinder 2e, Starfinder 2e: purkaukset alkavat ruudukon kulmasta ja mitataan kuten liikkuminen; olentoon osutaan, jos mikä tahansa sen tilan ruutu on alueella',
          '`PFcircle` ja `--forceIntersection|1` purkauksille, `PFcone` kartioille, `line` viivoille; pidä `--minTokArea` arvossa `0.01`. Säteilyjä (olennon tilan sivuilta) ei mallinneta tarkasti: `PFcircle` keskikokoisen (Medium) olennon keskeltä on lähimpänä',
        ],
        [
          'Sapluunat, joissa jokainen olento, johon sapluuna koskee, joutuu vaikutuksen kohteeksi',
          'Oletukset (`0.01` / `0.01`)',
        ],
        [
          'Ruutu lasketaan vain, jos sen keskipiste on alueella',
          'Ei tarkkaa asetusta; `--minGridArea|0.5` on lähimpänä ympyröille',
        ],
      ],
      ruling:
        '**Piirretyt ruudut ratkaisevat.** SmartAoE laskee, kuinka suuren osan kustakin ruudusta muoto peittää, ja piirtää vain lasketut ruudut, joten sapluunan reunaa ei tarvitse arvioida silmämääräisesti, käytitpä mitä sääntöä tahansa.',
      size: '**Olennon koko.** Osumat ratkaistaan ruuduittain, ei sen mukaan, kuinka suuren osan olennosta alue peittää. Tokeniin osutaan, kun vähintään `--minTokArea` siitä on laskettujen ruutujen sisällä. Oletusarvolla `0.01` lasketussa ruudussa olevaan pikkuruiseen (Tiny) olentoon osutaan, vaikka sen token olisi kuinka pieni, ja usean ruudun päällä olevaan tokeniin osutaan, jos mikä tahansa osa siitä on lasketussa ruudussa. Nosta `--minTokArea` (esim. `0.5`) vain, jos peliporukkanne haluaa suurimman osan olennon tilasta olevan alueen sisällä.',
      note: 'SmartAoE tarvitsee ruudukollisen sivun. Nämä ovat suuntaviivoja: tarkista sääntökirjasi, sillä peliporukat sopivat vaikutusalueista usein omia sääntöjään.',
    },
    integration: {
      heading: 'Muut Modit',
      body: 'Modit voivat reagoida SmartAoE:n token-muutoksiin funktiolla `SmartAoE.ObserveTokenChange(fn)` ja lukea sen käyttämät 0 HP -merkkitunnisteet funktiolla `SmartAoE.ZeroHPMarkers()`. HealthColors käyttää molempia. Jos Modi kuuntelee vain TokenModia, ota käyttöön asetus Vahinko TokenModin kautta. ScriptCardsin laukaisimet tarvitsevat myös attribuutin `listen_to_tokenmod` arvolla `1` hahmolle `ScriptCards_Triggers`.',
    },
    tips: {
      heading: 'Vinkit ja tunnetut rajoitukset',
      rows: [
        [
          'Pienentynyt vahinko',
          'Vie hiiri tuloskortissa kohteen vahingon päälle, niin näet, mikä sitä muutti, esim. ”32 tuli → 16 (vastustuskyky) → 8 (pelastusheitto onnistui)”.',
        ],
        [
          'Tasojärjestys Jumpgatessa',
          'Jumpgatessa AoE-ruudut voivat peittää tokeneita (Roll20:n ongelma). Suorita `!smartaoe set aoeLayer auto` tai lisää `--aoeLayer|map`. Ohjaustoken pysyy päällimmäisenä, joten voit aina siirtää sitä. Jos alue ei näy valinnalla ”Etuala”, peli on auki Legacyssa, joka ei osaa piirtää sitä tasoa: valitse ”Kartta”.',
        ],
        [
          'Hidas piirtäminen',
          'Jokainen ruutu piirretään uudelleen aina, kun ohjaustoken liikkuu. Jos se on koneellasi hidasta, piirrä vähemmän parametrilla `--outlineOnly|true` tai `--aoeImage`. Jos haluat sen käyttöön kaikkialla, lisää se Oletusparametrit-asetukseen.',
        ],
        [
          'Kiinnitetyt neliöt ja ympyrät',
          'Kiinteäsäteiset neliöt ja ympyrät ilman `float`-arvoa sopivat vain yhden ruudun loitsijoille.',
        ],
        [
          'Viivojen pituudet',
          'Viivat käyttävät todellista etäisyyttä, joten lävistäjät ovat lyhyempiä kuin 5e:n ruudukkolaskennassa. Jätä `--radius` pois ja sijoita token käsin tarkkaa laskentaa varten.',
        ],
        [
          'Kutsut muista Modeista',
          'Välitä `--selectedID` ja `--playerID`, tai asenna SelectManager ja suorita `!smconfig +playerid` kerran.',
        ],
        [
          '!forselected ja rivinsisäiset heitot',
          'SelectManagerin `!forselected` pudottaa rivinsisäiset heitot, joten kirjoita heitot muodossa `<<…>>` eikä `[[…]]`, esim. `--damageFormula1|<<8d6>>`.',
        ],
        [
          '2024-lomakkeet (Beacon)',
          'Käytä Mod Script Sandbox v1.5:tä. Pelastusheitot, vahinkotyyppien attribuutit, `--ignore` ja `--resource` lukevat 2024-lomaketta; loitsupaikat (`lvlN_slots_expended`) laskevat ylös arvoon `lvlN_slots_total`. Magic Resistance tulee samannimisestä piirteestä. Vahinko palkkiin, joka on linkitetty lomakkeen osumapisteisiin (`hp`), muuttaa myös lomaketta. Jos osumapisteitä ei ole koskaan muutettu lomakkeella, Roll20 muuttaa vain palkkia: muuta ne siellä kerran.',
        ],
        [
          'Pelaajahahmo vai NPC?',
          'Valinnalla ”Vain NPC:t” SmartAoE katsoo lomaketta. D&D- tai Pathfinder-hahmo on NPC, kun sen lomake on asetettu NPC:ksi, ja 2024-lomakkeella myös silloin, kun sillä on haastetaso. Jos lomake ei kerro sitä, NPC on hahmo, jota kukaan pelaaja ei ohjaa.',
        ],
        [
          'Ei oletustokenia',
          'Hahmo `AoEControlToken` tarvitsee oletustokenin. Jos viesti kertoo, ettei sillä ole sellaista, poista hahmo tai nimeä se uudelleen ja käynnistä API-hiekkalaatikko uudelleen: SmartAoE luo uuden.',
        ],
        [
          'Vanhentuneet linkit',
          'Jos AoE:t lakkaavat vastaamasta karttaa (esim. sivujen kopioinnin jälkeen), suorita `!smartclearcache`.',
        ],
        [
          'Kuvat chatin painikkeissa',
          'Roll20 poistaa linkin chatin painikkeesta, jos sen komennossa kaksoispiste tulee ennen kaikkia merkkejä `/`, `?` ja `#`, joten napsautus ei tee mitään. Jos kuvallinen painike ei tee mitään, jätä `https://` pois: `--aoeImage|files.d20.io/images/…`.',
        ],
      ],
    },
    settings: {
      heading: 'Asetukset',
      intro: 'Muuta näitä komennolla `!smartaoe set` tai Modin sivulla API Scripts -näkymässä.',
      colKey: 'Asetus',
      colName: 'Nimi',
      colDesc: 'Kuvaus',
    },
    languages: {
      heading: 'Kielet',
      body: 'SmartAoE:n valikot, viestit, chat-kortit ja tämä moniste voidaan näyttää näillä kielillä. Loitsujen nimet ja --parameters pysyvät englanniksi.',
      switch: 'Napsauta koodia vaihtaaksesi siihen kieleen.',
      colCode: 'Koodi',
      colName: 'Kieli',
      colNative: 'Nimi omalla kielellä',
    },
    credits: {
      heading: 'Tekijät',
      original: 'Alkuperäinen tekijä:',
      maintainer: 'Ylläpitäjä',
    },
    footer: 'Täydet ohjeet: wiki.roll20.net/SmartAoE',
  },
};

export default TRANSLATION;
