// Hungarian text for SmartAoE (translated from en-US).
const TRANSLATION = {
  titles: {
    menu: 'SmartAoE',
    settings: 'SmartAoE-beállítások',
    spells: 'Varázslatsablonok',
    spell: '{name}',
    macro: 'Varázslatsablon-makró',
    evasion: 'Kitérés',
    removed: '0 ÉP-s tokenek',
  },
  welcome: {
    body: 'A **SmartAoE {version}** kész. Jelöld ki a varázsló tokenjét, és válassz egy varázslatsablont, vagy nyisd meg a Súgó segédanyagot az összes lehetőségért.',
  },
  ready: {
    body: 'A **SmartAoE {version}** kész.',
    hint: 'Ha az API sandbox minden indulásakor látni szeretnél egy rövid „kész” kártyát, kapcsold be a „{setting}” beállítást.',
  },
  buttons: {
    menu: 'Menü',
    help: 'Súgó',
    settings: 'Beállítások',
    hideReady: 'Elrejtés betöltéskor',
    spells: 'Varázslatok sablonjai',
    generator: 'Alakzatmenü',
    macro: 'Makró készítése',
    clearCache: 'Kapcsolatok törlése',
    allBooks: 'Minden könyv',
    rules2014: '2014-es lista',
    rules2024: '2024-es lista',
    applyAll: 'Összes alkalmazása',
    apply: 'Alkalmazás',
    undo: 'Visszavonás',
    undoAll: 'Összes visszavonása',
    delete: 'Törlés',
    deleteAll: 'Összes törlése',
    bringBack: 'Visszahozás',
    bringAllBack: 'Összes visszahozása',
    evasion: 'Kitérés',
    giveBackSlot: 'Hely visszaadása',
    giveBack: 'Visszaadás',
  },
  values: {
    on: 'Be',
    off: 'Ki',
    none: 'Nincs',
  },
  menu: {
    body: 'Először jelöld ki a varázsló tokenjét, aztán válaszd ki, mit szeretnél rajzolni.',
    tools: 'Eszközök',
    clearConfirm: 'Írd be: YES az összes AoE-kapcsolat elfelejtéséhez',
  },
  shapesMenu: {
    body: 'Először jelöld ki a varázsló tokenjét, majd válassz formát és méretet.',
    atRange: 'Távolról',
    fromCaster: 'A varázslótól',
    square: 'Négyzet / kocka',
    circle: 'Kör / gömb',
    pfCircle: 'PF kör / gömb',
    line: 'Vonal',
    cone: 'Kúp (rákérdez a szögre)',
    cone5e: '5e kúp',
    conePF: 'PF kúp',
    variable: 'Változó',
    size: '{size} láb',
  },
  settings: {
    language: {
      label: 'Nyelv',
      desc: 'A menük, üzenetek, csevegőkártyák és a Súgó segédanyag nyelve.',
    },
    spellRules: {
      label: 'Varázslatszabályok',
      desc: 'Melyik Player’s Handbookot követik a varázslatsablonok: a varázslatlistát, a megváltozott méreteket és a rácsszabályt (2024: egy mező akkor számít, ha legalább a fele le van fedve; 2014: ez a szabály csak kör alakú területekre).',
      options: {
        2014: '2014-es szabályok',
        2024: '2024-es szabályok',
      },
    },
    spellSlots: {
      label: 'Varázslathelyek',
      desc: 'Megkérdezi, melyik varázslathelyet költse el, amikor a sablonmenüből választasz varázslatot, és lehúzza a varázsló lapjáról (D&D 5e lapok). A „Nincs hely” semmit sem költ. A beírt parancs csak --slot esetén költ helyet.',
    },
    showReadyMessage: {
      label: 'A „kész” üzenet megjelenítése betöltéskor',
      desc: 'Az API sandbox minden indulásakor egy rövid kártyát suttog a KM-nek Menü, Súgó és Beállítások gombokkal.',
    },
    controlTokColor: {
      label: 'A vezérlőtoken színe',
      desc: 'A SmartAoE saját vezérlőtokenjének (a célkeresztnek) a színe, hogy jól látsszon a térképeken és a területeken. Az alapértelmezett megtartja az AoEControlToken karakter képét.',
      options: {
        default: 'Alapértelmezett',
        red: 'Piros',
        blue: 'Kék',
        cyan: 'Cián',
        green: 'Zöld',
        yellow: 'Sárga',
        orange: 'Narancs',
        purple: 'Lila',
        pink: 'Rózsaszín',
        white: 'Fehér',
        black: 'Fekete',
      },
    },
    aoeLayer: {
      label: 'AoE rétege',
      desc: 'A réteg, amelyre a területek kerülnek. Az Automatikus Jumpgate játékokban a térképréteg, hogy a mezők ne takarják el a tokeneket, Legacy játékokban pedig a tokenréteg. Az Előtér (csak Jumpgate) a tokenek fölött van. A Roll20 elhalványítja annak, akinek saját tokenje van alatta.',
      options: {
        auto: 'Automatikus',
        map: 'Térkép',
        tokens: 'Tokenek',
        foreground: 'Előtér',
      },
    },
    resultsTo: {
      label: 'Ki látja az eredményeket',
      desc: 'Ki látja az eredménykártyát a mentődobásokkal, a sebzéssel és az Alkalmazás gombokkal. Válaszd a „Csak a KM” lehetőséget, ha mindezt el akarod rejteni a játékosok elől; a gombjait sem használhatják. A --whisperAll egyetlen AoE-re adja meg.',
      options: {
        everyone: 'Mindenki',
        caster: 'A varázsló játékosa',
        gm: 'Csak a KM',
      },
    },
    damageTo: {
      label: 'Sebzés alkalmazása',
      desc: 'Kinek az életerőpontjait módosítja az Összes alkalmazása és az --autoApply, sebzésnél és gyógyításnál is. A „Csak NJK-k” választásakor a játékoskarakterek továbbra is dobnak mentőt és megkapják a jelölőiket, de a sebzésük a saját Alkalmazás gombjára vár, így a játékosok maguk vonhatják le. A --damageTo egyetlen AoE-re adja meg.',
      options: {
        everyone: 'Mindenki',
        npcs: 'Csak NJK-k',
      },
    },
    useTokenMod: {
      label: 'Sebzés TokenModdal',
      desc: 'A sebzést, gyógyítást és jelölőket !token-mod paranccsal alkalmazza, hogy a csak a TokenModra figyelő Modok is lássák, például a ScriptCards change:graphic eseményindítója. A TokenMod Mod kell hozzá. Hagyd kikapcsolva, ha nincs rá szükséged.',
    },
    defaultParameters: {
      label: 'Alapértelmezett paraméterek',
      hint: 'törléshez írd be: none',
      desc: 'Minden varázslatsablonhoz és az alakzatmenü minden gombjához hozzáadott paraméterek, például --aoeLayer|map. Felülírják a sablon saját paramétereit; a parancsba beírt paraméterek viszont ezeket írják felül.',
    },
  },
  spells: {
    intro:
      'Jelöld ki a varázsló tokenjét, majd kattints egy varázslatra. A ⟳ jelű varázslatok tartósak: egy lényre a Trigger-Target segítségével váltsd ki őket.',
    listFor: 'Megjelenítve: {list}.',
    lists: {
      2014: '2014-es Player’s Handbook és Tasha’s',
      2024: '2024-es Player’s Handbook és Tasha’s',
      all: 'minden könyv',
    },
    extra:
      'Mentődobást, sebzést és jelölőket a név után írt --parameters segítségével adhatsz hozzá, például: {example}',
    unknown: 'Nincs „{name}” nevű varázslatsablon. Nyisd meg a varázslatsablonok menüt a listához.',
    macroMade:
      'A(z) {macro} makró kész: megnyitja a varázslatsablonok menüt. Jelöld be az „In Bar” opciót a makrón, hogy megjelenjen.',
    macroUpdated: 'A(z) {macro} makró frissült.',
    shapes: {
      sphere: '{size} láb sugarú',
      cube: '{size} láb élű kocka',
      cone: '{size} láb hosszú kúp',
      line: '{size} láb hosszú vonal',
      wideLine: '{size} láb hosszú, {width} láb széles vonal',
      emanation: '{size} láb a varázsló körül',
    },
    books: {
      2014: 'PHB 2014',
      2024: 'PHB 2024',
      tce: 'Tasha’s',
    },
  },
  slots: {
    question: 'Varázslathely: {name}',
    level: '{level}. szint',
    slots: '{level}. szintű helyek',
    none: 'Nincs hely',
  },
  evasion: {
    evasion: 'Kitérés',
    improved: 'Fejlett kitérés',
    none: 'Nincs',
    follow: 'Mint a karakteré',
    blocked: '{name} nem használható: {condition}',
    select: 'Jelölj ki egy vagy több tokent, és futtasd ezt újra a Kitérésük beállításához.',
    has: '{name}: {value}',
    fromToken: '{name}: {value} (ez a token)',
    fromCharacter: '{name}: {value} (a karaktere)',
    fromMarker: '{name}: {value} (a jelölője)',
    character: 'A karakter minden tokenje',
    token: 'Csak a kijelölt tokenek',
    marker: 'Tokenjelölők',
    markerNote:
      'Ha egy tokenen e jelölők bármelyike rajta van, a token addig rendelkezik Kitéréssel, amíg a jelölő rajta marad.',
    markerQuery: 'A tokenjelölő neve',
    markerClear: '{marker} elfelejtése',
    rules:
      'Ügyesség-mentődobásoknál (D&D 5e) és Reflex-mentődobásoknál (Pathfinder 1e) számít, olyan AoE ellen, amely sikeres mentődobás esetén fél sebzést okoz.',
    noMarker: 'Nincs „{marker}” nevű tokenjelölő ebben a játékban.',
    badCommand: 'A Kitérés kártya gombjaival állítsd be, kinek van Kitérése.',
  },
  removed: {
    body: 'Ezek a tokenek elérték a 0 ÉP-t. Most a térképréteg hátuljában vannak, és semmi sem törlődik, amíg nem döntesz.',
    all: 'Mindegyik',
    unnamed: 'Névtelen token',
    none: 'Nincs törlésre váró token.',
    notWaiting: 'Ezek a tokenek már nem várakoznak: korábban törölték vagy visszahozták őket.',
    deleted: 'Törölve: {names}',
    restored: 'Visszahozva: {names}',
  },
  messages: {
    noForeground: 'Csak a Jumpgate játékoknak van előtérrétegük, ezért az AoE-k a térképrétegre kerülnek.',
    helpLink: 'A SmartAoE súgó segédanyag megnyitása',
    helpMissing: 'Nem sikerült létrehozni a súgó segédanyagot; lásd az API konzolt.',
    cacheCleared:
      'A SmartAoE gyorsítótára törölve, és minden AoE kapcsolata megszűnt. A térképen maradt AoE-ket kézzel kell törölni.',
    characterMade:
      'A SmartAoE létrehozta a(z) {name} karaktert (alapértelmezett tokennel és képességekkel) vezérlőtokennek.',
    macroMade:
      'A SmartAoE létrehozta a(z) {name} gyűjtő makrót. Érdemes lehet a beállításait a játékrendszeredhez szabni.',
    macroFailed: 'A SmartAoE nem tudta létrehozni a(z) {name} gyűjtő makrót.',
    damageApplied: '{name}: {amount} sebzés',
    healed: '{name}: {amount} gyógyulás',
    healedMax: '{name}: {amount} gyógyulás (elérte a maximumot)',
    undone: 'Visszavonva: {name}',
    tokenGone: '{name} már nincs a térképen',
    alreadyApplied: 'Ez már alkalmazva van. Ha újra alkalmaznád, előbb használd a Visszavonás gombot.',
    nothingToUndo: 'Itt már nincs mit visszavonni.',
    damageSet: '{name}: {amount} sebzés, alkalmazásra kész',
    heldDamage: '{name}: {amount} sebzés, nincs alkalmazva (játékoskarakter)',
    heldHealing: '{name}: {amount} gyógyítás, nincs alkalmazva (játékoskarakter)',
    leftOut: '{name} kimarad az „Összes alkalmazása” műveletből',
    resourceSpentUp: '{alias}: {cost} felhasználva. Most {value} / {limit} felhasználva.',
    resourceSpentDown: '{alias}: {cost} levonva. Jelenlegi érték = {value}',
    notTriggered: '{alias}: {cost} elköltve egy területre, amelyet kiváltás előtt eltávolítottak.',
    gaveBack: '{alias}: {cost} visszaadva.',
    nothingToGiveBack: '{alias}: nincs mit visszaadni, mert már egy sincs elköltve.',
    coneWidth: 'Nem sikerült kiszámítani a kúp szélességét, ezért 90°-os kúpot használ.',
    coneFloat:
      'A kúp a varázslónál kezdődik, és nem lebeghet, ezért 90°-os kúpot használ. D&D 5e kúphoz használd ezt: --aoeType|5econe.',
    playerColour: 'Nem sikerült a játékos színét használni ({key}), ezért az alapértelmezett szín marad.',
    gridlessUnits:
      '„u” egység rács nélküli térképen: a sugár pixelben számolódik, és valószínűleg jóval kisebb lesz a vártnál.',
    moveFirst: 'Mozgasd az AoE vezérlőtokenjét, hogy kirajzolódjon a terület, mielőtt kiváltod.',
  },
  errors: {
    gmOnly: 'Ezt csak a KM teheti meg.',
    badSetting: '„{value}” nem érvényes érték a(z) {key} beállításhoz.',
    badSettingHint: 'Nyisd meg a Beállításokat, és válassz egy értéket a listából.',
    casterOnly: 'Ezt csak a KM és az AoE-t létrehozó játékos teheti meg.',
    cardGone: 'Ez a kártya már túl régi. A SmartAoE az utolsó {count} kártya eredményeit őrzi meg.',
    undoFirst: '{name} sebzése már alkalmazva van. Vond vissza, mielőtt módosítod.',
    damageNumber:
      '„{value}” nem egész szám. Írd be a sebzést, gyógyításhoz egy negatív számot, vagy x-et a célpont kihagyásához.',
    defaultRolls:
      'Az alapértelmezett paraméterek nem tartalmazhatnak beágyazott dobást, mert azt csak egyszer dobná ki a rendszer. Írd a dobást <<8d6>> alakban [[8d6]] helyett.',
    noShape: 'Ez nem alakzat. Válassz egyet az alakzatmenüből.',
    imageShape: 'Csak kör és négyzet jeleníthet meg képet. Más alakzatoknál hagyd el az --aoeImage paramétert.',
    imageSource:
      'A Roll20 nem tudja használni ezt a képet. Az --aoeImage egy, a Roll20 könyvtáradban lévő kép címét várja, amely így kezdődik: https://files.d20.io/images/.',
    saveType: 'Ismeretlen --saveType érték. Használd: dex, ref vagy other.',
    selectToken: 'A folytatáshoz jelölj ki egy tokent, vagy add meg egy token azonosítóját.',
    selectCaster: 'Jelöld ki a varázsló tokenjét, vagy add meg az azonosítóját a --selectedID segítségével.',
    selectTokenToPing: 'Jelölj ki egy tokent, vagy add meg az azonosítóját a pingeléshez.',
    selectTokenToRotate: 'A folytatáshoz jelölj ki egy tokent.',
    selectControlToken:
      'Jelölj ki egy AoE vezérlőtokent (vagy a varázslóját) a kiváltáshoz, vagy add meg az azonosítóját.',
    notAnAoE: 'Ez a token nem része egy SmartAoE-nek. Jelölj ki egy AoE vezérlőtokent (vagy a varázslóját).',
    noToken: 'Nincs token ezzel az azonosítóval: {id}.',
    noTokenMaybeDeleted: 'Nincs token ezzel az azonosítóval: {id}. Lehet, hogy törölték, vagy hibás az azonosító.',
    apiNeedsIds: 'Ha egy másik Mod hívja a SmartAoE-t, át kell adnia a --selectedID és a --playerID értékét is.',
    apiNoPlayer:
      'Az AoE nem jött létre: egyik játékosnak sincs „{id}” azonosítója, amelyet egy másik Mod a --playerID értékeként adott meg. A CRL {sample} helyőrzője üres, ha a dobást egy Mod végezte, nem pedig egy játékos.',
    alreadyPlaced: 'Ez a gomb már nem használható: az ehhez a dobáshoz tartozó AoE-t már elhelyezték.',
    once: 'A --once paraméterhez olyan azonosító kell, amely minden dobásnál új, például a CRL 2.4.0 vagy újabb verziójának {sample} helyőrzője.',
    noOrigin:
      'A --selectedID alapján nem található a varázsló. Ha karakterazonosítót adtál át, ellenőrizd, melyik oldalon van a játékosszalag.',
    manyTokens: '{name}: {count} token van az oldalon. Jelöld ki azt, amelyik varázsol, majd próbáld újra.',
    saveDC:
      'A --dc üres, 0 vagy nem szám, ezért a mentődobás nem dobható ki. Írj be egy számot, egy összeadást, például 13+4, vagy a varázsló lapján lévő egyik érték nevét, például --dc|spell_save_dc.',
    saveDCSheet:
      'Nem sikerült beolvasni a mentődobás DC-t ({caster}): a(z) „{name}” érték hiányzik, üres vagy 0 a karakterlapján. Válassz olyan varázslót, akinek megvan ez az értéke, vagy számként add meg a DC-t.',
    resourceMissing: 'A(z) „{name}” erőforrás nem található.',
    resourceNotNumber: 'A(z) {name} jelenlegi értéke nem szám ({value}).',
    resourceLimit: 'A(z) {alias} korlátja („{limit}”) nem található, vagy nem szám{shown}.',
    resourceWrite:
      'Nem sikerült frissíteni a(z) {alias} („{name}”) értékét a lapon, ezért az AoE nem jött létre. Lehet, hogy a lap nem engedi, hogy Modok módosítsák.',
    giveBackWrite: 'Nem sikerült visszaadni: {alias} ("{name}"). Lehet, hogy a lap nem engedi a Modoknak a módosítást.',
    giveBackGone: 'Nincs mit visszaadni: már vissza lett adva, vagy túl régi az üzenet.',
    slotLevel:
      'A(z) {name} varázslathoz írj --slot|{level} és --slot|9 közötti értéket, --slot|ask-ot a kérdéshez, vagy --slot|none-t.',
    slotNotUsed: 'A(z) {name} itt nem használ varázslathelyet. Minden más költséghez használd a --resource paramétert.',
    slotGone: 'Ez a kérdés túl régi, vagy a területe már le lett helyezve. Válaszd ki újra a varázslatot.',
    noTokenMod:
      'A „Sebzés TokenModdal” be van kapcsolva, de a TokenMod nincs telepítve, ezért a SmartAoE maga alkalmazza a sebzést. Telepítsd a TokenModot, vagy kapcsold ki a beállítást.',
    tokenModSilent:
      'A TokenMod nem válaszolt, ezért a SmartAoE maga alkalmazta a sebzést. Ellenőrizd, hogy fut-e a TokenMod, vagy kapcsold ki a „Sebzés TokenModdal” beállítást.',
    tokenModLoop:
      '{name} egy percen belül több mint 10-szer változott, ezért lehet, hogy egy eseményindító önmagát indítja el. A SmartAoE az utolsó változást TokenMod nélkül alkalmazta, hogy leállítsa.',
    notEnoughUp: 'Nincs elég {alias}! Felhasznált {alias} = {current} / {limit}, költség = {cost}',
    notEnoughDown: 'Nincs elég {alias}! Jelenlegi {alias} = {current}, költség = {cost}',
    createFailed: 'A Roll20 nem tudta létrehozni az AoE rajzát, ezért az AoE nem jött létre.',
    offMap: 'A megadott --offset a térképen kívülre tenné a vezérlőtokent.',
    size: 'A --size értéke egy kör vagy négyzet teljes szélessége legyen, például --size|5ft. Más alakzatokhoz használd a --radius paramétert.',
    selfShape:
      'Csak rögzített sugarú lebegő kör vagy négyzet használhatja a --controlTokName|self beállítást (például --aoeType|circle, float és --radius|15ft).',
    controlTokColor: 'A --controlTokColor értéke ezek egyike legyen: {colours}.',
    noControlCharacter: 'A(z) „{name}” karakternek alapértelmezett tokennel a journalban kell lennie.',
    noDefaultToken: 'A(z) „{name}” karakternek nincs alapértelmezett tokenje, ezért az AoE nem jött létre.',
    remakeCharacter:
      'A leggyorsabb megoldás, ha törlöd vagy átnevezed ezt a karaktert, majd újraindítod az API sandboxot: a SmartAoE létrehoz egy újat a tokenjével és a képességeivel együtt.',
    setDefaultToken:
      'Ha magad szeretnéd beállítani az alapértelmezett tokent, tedd a tokent a térképre, és jelöld ki, majd szerkeszd a karaktert, és állítsd be a kijelölt tokent alapértelmezettként.',
    gmToldNoToken:
      'Az AoE nem jött létre: a(z) „{name}” karakternek nincs alapértelmezett tokenje. A KM megkapta a javításhoz szükséges útmutatást.',
    noControlSide: 'A vezérlőtokennek nincs {side}. oldala (ennyi van: {count}).',
    noImage:
      'Nem található {name} alapértelmezett tokenjének képe. A képnek a Roll20 könyvtáradba feltöltve kell lennie.',
    unexpected: 'Valami hiba történt: {message}',
    rollsFailed: 'Valami hiba történt a dobások feldolgozása közben. A Roll20 válasza: {message}',
    jukebox: 'Nincs {name} nevű jukebox szám ebben a játékban.',
    offsetNotNumber: 'A --offset nem szám. Így írd: --offset|x,y mezőkben.',
    offsetRange: 'A --offset túl messze van. Így írd: --offset|x,y mezőkben (legfeljebb 50).',
    resourceCost: 'A --resource költsége nem szám ({value}).',
    turnValue: 'A --turnorder értéke nem szám, ezért 0-t használ.',
    turnFormula: 'A --turnorder képlete nem szám, ezért kimarad.',
    blockedBy: 'Ismeretlen --blockedBy érték. Használd: walls, "walls, spread" vagy none.',
    whisperAll: 'Ismeretlen --whisperAll érték. Használd: gm, caster vagy everyone.',
    damageTo: 'Ismeretlen --damageTo érték. Használd: npcs vagy everyone.',
    layer: 'Ismeretlen --aoeLayer érték. Használd: objects, token, gm, map vagy foreground.',
    ignore: 'A --ignore formája: --ignore|attributeName,value.',
    unknownParameter: 'Ismeretlen paraméter: --{name}.',
    inlineRoll:
      'A(z) {index}. beágyazott dobásnak nincs eredménye. Valószínűleg egy másik Mod a dobások nélkül továbbította ezt a parancsot, ahogy a SelectManager !forselected parancsa teszi. Írd a dobást <<formula>> alakban [[formula]] helyett, például --damageFormula1|<<8d6>>, így a SmartAoE maga dobja.',
  },
  card: {
    target: 'Célpont',
    roll: 'Dob.',
    passFail: 'S/B?',
    damage: 'Sebz.',
    dmg: 'Sebz.:',
    pass: 'S',
    fail: 'B',
    unnamed: 'Célpont_{n}',
    editQuery: '{name} sebzése (x = kihagyás)',
    held: 'Nem alkalmazza automatikusan',
    editTitle: 'A sebzés módosítása vagy a célpont kihagyása',
    resistance: 'ellenállás',
    vulnerability: 'sebezhetőség',
    immunity: 'immunitás',
    savePassed: 'sikeres mentődobás',
    nothingSet:
      'Ehhez az AoE-hez nincs mentődobás vagy sebzés beállítva, ezért nem történt dobás. Hozzáadás: --dc, --saveFormula, --damageFormula1.',
  },
  handout: {
    versionLabel: 'Verzió',
    subtitle: 'Súgó és referencia',
    overview: {
      heading: 'Áttekintés',
      body: 'A SmartAoE hatásterületeket rajzol rácsos térképekre, és következetesen eldönti, mely mezők és lények vannak benne. Képes mentődobásokat dobni, sebzést alkalmazni (ellenállásokkal, sebezhetőségekkel és immunitásokkal), állapotjelölőket hozzáadni és eredménykártyát közzétenni. Ez a segédanyag csak a KM számára látható, és a Mod minden betöltésekor újraépül.',
    },
    quickStart: {
      heading: 'Gyors kezdés',
      steps: [
        'Jelöld ki a varázsló tokenjét, és futtasd a `!smartaoe menu` parancsot, majd válassz egy varázslatsablont (vagy futtasd egy saját `!smartaoe` makródat; az `AoEGenerator` makró egyszerű alakzatok menüjét suttogja).',
        'Mozgasd a vezérlőtokent (a célkeresztet) a célzáshoz; a kúpok és vonalak a varázslótól a vezérlőtoken felé haladnak.',
        'Jelöld ki a vezérlőtokent, és futtasd a `!smarttrigger` parancsot (Trigger-ALL tokenművelet). A SmartAoE elvégzi a mentődobásokat, és kiír egy eredménykártyát.',
        '`--autoApply|true` esetén a sebzés és a jelölők azonnal érvényesülnek; különben használd az „Összes alkalmazása” gombot vagy a kártya többi gombját. Kattints egy célpont sebzésére, ha módosítanád vagy kihagynád a célpontot; egy eredményt a Visszavonás gombbal vonhatsz vissza.',
        'Töröld a vezérlőtokent (vagy használd a `--instant|true` paramétert) az AoE eltávolításához.',
      ],
    },
    spells: {
      heading: 'Varázslatsablonok',
      intro:
        'Kész alakzatok gyakori területi varázslatokhoz és támadásokhoz a 2014-es és 2024-es Player’s Handbookból és a Tasha’s Cauldron of Everythingből. Csak a név, az alak és a méret adott: a játékodhoz szükséges mentődobást, sebzést és jelölőket extra paraméterként add hozzá. A Varázslatszabályok beállítás választja ki a listát és a rácsszabályt.',
      usage: [
        'Menü: `!smartaoe spells` (más listához írd hozzá: `2014`, `2024`, `tce` vagy `all`), vagy a `!smartaoe spells macro` által készített AoESpells makró.',
        'Egy varázslat: `!smartaoe spell fireball`, utána a saját paramétereiddel, például `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`.',
        'Varázslathelyek: a `--slot|3` egy ilyen szintű helyet költ el a varázsló lapjáról, a `--slot|ask` pedig megkérdez. Kapcsold be a Varázslathelyek beállítást, hogy a menü minden varázslata kérdezzen. A cantripek, a kasztképességek és a Dragon’s Breath sosem kérdeznek. A 2024-es lap Pact Magic helyei nem költhetők el sem a `--slot`, sem a `--resource` paraméterrel: a lap nem ad nekik nevet a Modok számára.',
        'Ha semmit sem ad hozzá, az eredménykártya csak azt mutatja, ki van a területen belül, dobások helyett gondolatjelekkel.',
        'A ⟳ jelű varázslatok tartós területet hoznak létre: váltsd ki egy lényre, amely belép vagy ott kezdi a körét, a Trigger-Target segítségével (`!smartquery`). A többi kiváltás után eltűnik.',
        'A kockák és gömbök lebegnek: a vezérlőtoken mozgatásával helyezd el őket. A kisugárzások (emanations) a varázslóval együtt mozognak.',
      ],
      colSpell: 'Varázslat',
      colShape: 'Alak',
      colBooks: 'Könyvek',
      colCommand: 'Parancs',
    },
    commands: {
      heading: 'Parancsok',
      colCommand: 'Parancs',
      colDesc: 'Leírás',
      create: 'AoE létrehozása a kijelölt tokenhez (vagy a --selectedID-hez). Lásd lent a Paramétereket.',
      menu: 'A menü suttogása: varázslatsablonok, alakzatok, beállítások és súgó.',
      spells:
        'A varázslatsablonok menü suttogása; más listához add hozzá: 2014, 2024, tce vagy all, illetve macro az AoESpells makró elkészítéséhez.',
      spell: 'Egy varázslatsablon AoE-jének létrehozása a kijelölt tokenhez; az extra paraméterek utána jönnek.',
      set: 'A beállítások megjelenítése vagy egy módosítása (csak KM).',
      evasion:
        'Beállítja, mely karaktereknek, tokeneknek vagy tokenjelölőknek van Kitérése vagy Fejlett kitérése (csak KM).',
      removed: 'A 0 ÉP-nál eltávolított tokenek listája, törléshez vagy visszahozáshoz (csak KM).',
      help: 'Ennek a súgó segédanyagnak az újraépítése és egy rá mutató link suttogása.',
      trigger:
        'A kijelölt vezérlőtoken AoE-jének (vagy a megadott azonosítójúnak) kiváltása mindenre, ami benne van. Az AoE egyik mezőjének kijelölése is működik.',
      query:
        'Csak azokat az AoE-ket váltja ki, amelyek átfedik egy token mezőjét, pl. `!smartquery @{target|Choose a Target|token_id}` kör eleji/végi hatásokhoz.',
      rotate: 'A kúp kiindulópontjának áthelyezése a varázsló következő sarkára vagy oldalára.',
      remove: 'A kijelölt tokenhez kapcsolt összes AoE és vezérlőtoken eltávolítása.',
      clearCache:
        'A játékban tárolt összes AoE-kapcsolat elfelejtése (a tokenek és rajzok megmaradnak). Csak akkor használd, ha a kapcsolatok sérültek.',
      apply: 'Az eredménykártya gombjai használják. Általában nem kézzel írjuk be.',
    },
    params: {
      heading: '!smartaoe paraméterek',
      intro:
        'A paraméterek nem érzékenyek a kis- és nagybetűkre. Az igen/nem opciók elfogadják a true/yes/1 és false/no/0 értékeket.',
      colParameter: 'Paraméter',
      colValues: 'Értékek',
      colDefault: 'Alapérték',
      groups: {
        shape: 'Alak és elhelyezés',
        control: 'Vezérlőtoken és megjelenés',
        saves: 'Mentődobások, sebzés és jelölők',
        card: 'Csevegőkártya',
      },
      rows: {
        aoeType: {
          values:
            'line, square, circle, PFcircle, wall, cone[, szög], PFcone, 5econe; négyzetekhez és körökhöz írd hozzá: ", float" a leválasztáshoz',
          def: 'line',
        },
        radius: { values: 'szám mértékegységgel (30ft, 6u), puszta szám = pixel, vagy variable', def: 'variable' },
        size: {
          values: 'kör vagy négyzet teljes szélessége (az 5ft egy 5 lábas mező); a --radius a szélesség fele',
          def: 'nincs',
        },
        width: { values: 'falvastagság (csak wall)', def: '1 mező' },
        origin: { values: 'center, nearest vagy "nearest, face"', def: 'center' },
        offset: { values: 'a kiindulópont x, y eltolása a varázslótól, rácsmezőkben', def: '0, 0' },
        forceIntersection: { values: 'a vezérlőtoken rácsmetszéspontokra illesztése', def: 'auto' },
        minArea: { values: 'egy mező / token lefedendő hányada (0–1)', def: '0.01' },
        instant: { values: 'a vezérlőtoken törlése kiváltás után', def: 'false' },
        affectsCaster: { values: 'a varázslóra is hathat', def: 'false' },
        blockedBy: {
          values: 'walls (falaknál és zárt ajtóknál megáll), "walls, spread" (sarkok körül is szétterjed) vagy none',
          def: 'none',
        },
        aoeLayer: {
          values: 'objects/token, gm, map vagy foreground (a map elkerüli a Jumpgate rétegezési hibáját)',
          def: 'a beállítás szerint',
        },
        ids: {
          values: 'varázsló tokenazonosítója / irányító játékos azonosítója (más Modok hívásaihoz)',
          def: 'kijelölés',
        },
        once: {
          values:
            'olyan azonosító, amellyel csak egy AoE hozható létre, így ha több gomb kínálja ugyanazt az effektet, csak az első kattintás helyezi el; a CRL minden dobáshoz ad egyet',
          def: 'nincs',
        },
        controlTokName: {
          values: 'karakter, akinek alapértelmezett tokenje használatos, vagy self',
          def: 'AoEControlToken',
        },
        controlTokSize: { values: 'méret mezőkben / többoldalú token oldala', def: '1 / alapértelmezett' },
        controlTokColor: {
          values:
            'az AoEControlToken célkeresztjének színe: default, red, blue, cyan, green, yellow, orange, purple, pink, white, black',
          def: 'a beállítás szerint',
        },
        isDrawing: { values: 'vezérlőtoken rajz jelzője / tooltip szöveg', def: 'false / nincs' },
        aoeColor: { values: '#RRGGBBAA kitöltés / #RRGGBB körvonal, vagy player', def: '#ff000050 / #ff0000' },
        gridColor: { values: 'rácsvonal színe (alpha 00 elrejti) / körvonal kitöltés nélkül', def: '#000000 / false' },
        aoeImage: {
          values:
            'egy, a Roll20 könyvtáradban lévő kép címe; a kép a mezők helyett, a lények alatt jelenik meg (csak kör és négyzet)',
          def: 'nincs',
        },
        fx: { values: 'Roll20 effekt <típus>-<szín> minden érintett mezőn', def: 'nincs' },
        sounds: { values: 'jukebox számok nevei', def: 'nincs' },
        turnorder: { values: 'név, érték, képlet, linked', def: 'linked' },
        dc: {
          values:
            'mentődobás DC: egy szám, egy összeadás, pl. 13+4, vagy a varázsló lapján lévő érték, pl. spell_save_dc',
          def: '0',
        },
        saveFormula: {
          values:
            'egy mentődobás neve: 5eSTR, 5eDEX, 5eCON, 5eINT, 5eWIS, 5eCHA (D&D 5e); pf1FORT, pf1REF, pf1WILL (Pathfinder by Roll20 lap); pfcFORT, pfcREF, pfcWILL (Pathfinder Community lap); pf2FORT, pf2REF, pf2WILL (Pathfinder Second Edition by Roll20 lap). Vagy saját képlet: a <<…>> és a{…} célpontonként dob, a [[…]] viszont csak egyszer, így minden célpont ugyanazt az eredményt kapja',
          def: 'nincs',
        },
        noSave: {
          values:
            'nincs mentődobás (ezt feltételezi, ha nincs --saveFormula) / attrName, value karakterek kihagyásához',
          def: 'false / nincs',
        },
        evasion: {
          values:
            'dex, ref vagy other: mit dob a saját --saveFormula képleted / true vagy false: számít-e a Kitérés, bármilyen mentődobásnál',
          def: 'a mentődobásból / auto',
        },
        damageFormula: {
          values:
            'szám vagy dobás mindegyikhez, legfeljebb 10 képlet; a negatív gyógyít; bármelyik önmagában is használható',
          def: 'nincs',
        },
        damageType: { values: 'az egyes képletek sebzéstípusa', def: 'nincs' },
        damageSaveRule: { values: 'művelet sikeres mentődobásnál', def: '*0.5' },
        bar: { values: 'módosítandó sáv(ok), pl. 3,1 / alkalmazás a csevegőgombok nélkül', def: '1 / false' },
        damageTo: {
          values:
            'npcs vagy everyone: kinek az életerőpontjait módosítja az Összes alkalmazása és az --autoApply. Az npcs értékkel a játékoskarakter sebzése a saját Alkalmazás gombjára vár',
          def: 'a beállítás szerint',
        },
        defences: {
          values:
            'a célpont védelmeit felsoroló attribútumok; az AoE-k mágikusnak számítanak, ezért a csak nem mágikus támadások elleni ellenállások figyelmen kívül maradnak',
          def: 'npc_resistances …',
        },
        rules: { values: 'művelet ellenállásnál / sebezhetőségnél (az immunitás *0)', def: '*0.5 / *2' },
        resource: {
          values:
            'attrName, cost, alias, limit: a varázsló által elköltött erőforrás (pl. varázslathely). 0-ig számol lefelé, vagy korláttal (szám, max vagy attribútum) felfelé addig. A 2024-es lap varázslathelyei (lvlN_slots_expended) korlát nélkül is lvlN_slots_total-ig számolnak felfelé',
          def: 'költség 1',
        },
        slot: {
          values:
            'csak a !smartaoe spell paranccsal: az elköltendő varázslathely szintje (3), ask a kérdéshez, vagy none. Ha a területet kiváltás előtt eltávolítják, felajánlja a hely visszaadását',
          def: 'nincs',
        },
        globalDamage: {
          values:
            'true: hozzáadja a varázsló D&D 5e (2014) lapján bejelölt Global Damage Modifiers értékeket, például a Rage-et, mindet a saját sebzéstípusával. A gyógyítás nem változik. A 2024-es lapon nincsenek ilyenek',
          def: 'false',
        },
        conditions: { values: 'jelölő(k) sikertelen / sikeres mentődobásnál (a @# számot ad hozzá)', def: 'nincs' },
        zeroHP: {
          values:
            'jelölő, amikor az utolsó sáv 0-ra ér / a token levétele a tábláról 0-nál, majd a KM megkérdezése, hogy törli vagy visszahozza-e',
          def: 'nincs / false',
        },
        casterCondition: { values: 'jelölő a varázslón, vagy "marker, onFail"', def: 'nincs' },
        cardText: { values: 'kártyacím, alcímek és leírás (%br% = sortörés)', def: 'SmartAoE' },
        hideNames: { values: 'célpontok megjelenítése így: Target_1, Target_2…', def: 'false' },
        whisper: {
          values:
            'ki kapja az egész kártyát: gm (csak a KM), true vagy caster (a varázsló játékosa), false vagy everyone / a true csak az eredményeket suttogja a KM-nek',
          def: 'a beállítás szerint / false',
        },
        styling: {
          values:
            '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
          def: 'lásd README',
        },
      },
    },
    examples: {
      heading: 'Példák',
      oneTarget: 'Egyetlen célpont, például Inflict Wounds: egymezős terület',
      cube: 'Szabadon lebegő, 20 láb élű kocka',
      cone: 'A varázsló körül forduló 5e kúp',
      fireball: 'Fireball: Ügyesség-mentődobás, fél sebzés, jelölő 0 ÉP-nál',
      extraDamage:
        'Képességekből származó extra sebzés, egyetlen dobásban: 1d10-es leheletfegyver Brutális csapással, Tombolással és Dühvel',
      healing: 'Gyógyítás mentődobás nélkül',
      sheetRoll:
        'A karakterlapon dobott sebzés használata (a Customizable Roll Listener Mod szükséges hozzá): dobj a lapon, majd kattints a csevegőben megjelenő gombra. Ha több token tartozik ugyanahhoz a karakterhez, előbb jelöld ki a varázslót',
    },
    grid: {
      heading: 'Rácsszabályok játékrendszerenként',
      intro:
        'Két beállítás dönti el, mely mezőket és lényeket éri egy AoE: a `--minGridArea` (egy mező mekkora részét kell lefedni, hogy számítson) és a `--minTokArea` (egy token mekkora részének kell a számító mezőkben lennie). Mindkettő alapértéke `0.01`, így szinte bármilyen átfedés számít. Állítsd be őket a játékod szabályai szerint:',
      colRules: 'Szabályok',
      colSettings: 'Beállítások',
      rows: [
        [
          'D&D 5e 2024: a mező legalább felét lefedő terület az egész mezőre hat',
          '`--minGridArea|0.5`; kúpok: `--aoeType|5econe`',
        ],
        [
          'D&D 5e 2014, DMG: a félmezős szabály kör alakú területekre (gömbök, hengerek) vonatkozik',
          '`--minGridArea|0.5` köröknél; a többi alakzatnál az alapértékek',
        ],
        [
          'D&D 5e 2014, a Xanathar’s sablonmódszere: egy mező számít, ha bármely része a sablon alatt van',
          'Az alapértékek (`0.01` / `0.01`); kúpok: `5econe`',
        ],
        [
          'Pathfinder 1e, D&D 3.5, Starfinder 1e: a kitörések és kúpok rácsmetszéspontból indulnak, minden második átló duplán számít, és egy mező a területen van, ha a túlsó széle ott van',
          '`--aoeType|PFcircle, float` vagy `PFcone` a `--forceIntersection|1` beállítással (minden mező legtávolabbi sarkát vizsgálja)',
        ],
        [
          'Pathfinder 2e, Starfinder 2e: a kitörések rácssarokból indulnak, és úgy mérjük őket, mint a mozgást; egy lényt akkor ér, ha a helyének bármely mezője a területen van',
          '`PFcircle` a `--forceIntersection|1` beállítással kitörésekhez, `PFcone` kúpokhoz, `line` vonalakhoz; a `--minTokArea` maradjon `0.01`. A kisugárzások (egy lény helyének oldalairól) nincsenek pontosan modellezve: egy Közepes méretű lény közepéből induló `PFcircle` áll hozzá a legközelebb',
        ],
        ['Sablonok, ahol minden lényre hat, amelyhez a sablon hozzáér', 'Az alapértékek (`0.01` / `0.01`)'],
        [
          'Egy mező csak akkor számít, ha a közepe a területen van',
          'Nincs pontos beállítás; köröknél a `--minGridArea|0.5` áll hozzá a legközelebb',
        ],
      ],
      ruling:
        '**A kirajzolt mezők döntenek.** A SmartAoE kiszámítja, hogy az alakzat mennyit fed le az egyes mezőkből, és csak a számító mezőket rajzolja ki, így nincs sablonszél, amit szemre kellene megítélni, bármelyik szabályt használod is.',
      size: '**Lényméret.** A találatot a mezők döntik el, nem az, hogy a terület mennyit fed le egy lényből. Egy tokent akkor ér, ha legalább `--minTokArea` része számító mezőkben van. Az alapértelmezett `0.01` mellett egy számító mezőben lévő Apró lényt eltalál, bármilyen kicsi is a tokenje, és a több mezőre átnyúló tokent is eltalál, ha bármely része számító mezőben van. Csak akkor növeld a `--minTokArea` értékét (pl. `0.5`), ha az asztalotok azt szeretné, hogy egy lény helyének nagy része bent legyen.',
      note: 'A SmartAoE-nek rácsos oldalra van szüksége. Ezek iránymutatások: nézd meg a szabálykönyvedet, mert az asztalok gyakran saját szabályokat használnak a hatásterületekre.',
    },
    integration: {
      heading: 'Más Modok',
      body: 'A Modok reagálhatnak a SmartAoE tokenváltozásaira a `SmartAoE.ObserveTokenChange(fn)` segítségével, és kiolvashatják az általa használt 0 ÉP-jelölők címkéit a `SmartAoE.ZeroHPMarkers()` segítségével. A HealthColors mindkettőt használja. A csak a TokenModra figyelő Modokhoz kapcsold be a Sebzés TokenModdal beállítást. A ScriptCards eseményindítóihoz a `listen_to_tokenmod` attribútum is kell `1` értékkel a `ScriptCards_Triggers` karakteren.',
    },
    tips: {
      heading: 'Tippek és ismert korlátok',
      rows: [
        [
          'Csökkentett sebzés',
          'Vidd az egeret egy célpont sebzése fölé az eredménykártyán, és látod, mi változtatta meg, pl. „32 tűz → 16 (ellenállás) → 8 (sikeres mentődobás)”.',
        ],
        [
          'Jumpgate rétegezés',
          'Jumpgate-ben az AoE mezői eltakarhatják a tokeneket (Roll20 hiba). Futtasd ezt: `!smartaoe set aoeLayer auto`, vagy add hozzá a `--aoeLayer|map` paramétert. A vezérlőtoken mindig felül marad, így bármikor mozgathatod. Ha egy terület „Előtér” beállítással nem látszik, a játék Legacy módban van megnyitva, amely nem tudja kirajzolni ezt a réteget: válaszd ezt: „Térkép”.',
        ],
        [
          'Lassú újrarajzolás',
          'A vezérlőtoken minden mozgatásakor minden mező újra kirajzolódik. Ha ez lassú a gépeden, rajzoltass kevesebbet az `--outlineOnly|true` vagy az `--aoeImage` paraméterrel. Ha mindenhol ezt szeretnéd, írd be az Alapértelmezett paraméterek beállításba.',
        ],
        [
          'Csatolt négyzetek és körök',
          'A `float` nélküli rögzített sugarú négyzetek és körök csak egymezős varázslókhoz illeszkednek.',
        ],
        [
          'Vonalhosszak',
          'A vonalak valódi távolságot használnak, ezért az átlók rövidebbek, mint az 5e rácsszámolásnál. Pontos számoláshoz hagyd el a `--radius` paramétert, és helyezd el kézzel a tokent.',
        ],
        [
          'Hívás más Modokból',
          'Add át a `--selectedID` és `--playerID` értéket, vagy telepítsd a SelectManagert, és futtasd egyszer a `!smconfig +playerid` parancsot.',
        ],
        [
          '!forselected és beágyazott dobások',
          'A SelectManager `!forselected` parancsa elhagyja a beágyazott dobásokat, ezért a dobásokat `<<…>>` alakban írd `[[…]]` helyett, pl. `--damageFormula1|<<8d6>>`.',
        ],
        [
          '2024-es (Beacon) lapok',
          'Használd a Mod Script Sandbox v1.5-öt. A mentődobások, a sebzéstípus-attribútumok, a `--ignore` és a `--resource` a 2024-es lapról olvas; a varázslathelyek (`lvlN_slots_expended`) `lvlN_slots_total`-ig számolnak. A Magic Resistance az ilyen nevű képességből jön. A karakterlap életerőpontjaihoz (`hp`) kapcsolt sáv sebzése a lapot is módosítja. Ha az életerőpontok még soha nem változtak a lapon, a Roll20 csak a sávot módosítja: írd át őket ott egyszer.',
        ],
        [
          'Játékoskarakter vagy NJK?',
          'A „Csak NJK-k” választásakor a SmartAoE a karakterlapot nézi. Egy D&D- vagy Pathfinder-karakter akkor NJK, ha a lapja NJK-ra van állítva, a 2024-es lapon pedig akkor is, ha van kihívási értéke. Ha a lap nem mondja meg, az a karakter NJK, akit egyetlen játékos sem irányít.',
        ],
        [
          'Nincs alapértelmezett token',
          'Az `AoEControlToken` karakternek szüksége van alapértelmezett tokenre. Ha egy üzenet szerint nincs neki, töröld vagy nevezd át a karaktert, és indítsd újra az API sandboxot: a SmartAoE létrehoz egy újat.',
        ],
        [
          'Elavult kapcsolatok',
          'Ha az AoE-k már nem egyeznek a térképpel (pl. oldalak másolása után), futtasd a `!smartclearcache` parancsot.',
        ],
        [
          'Képek a csevegőgombokban',
          'A Roll20 eltávolítja a hivatkozást a csevegőgombról, ha a parancsában kettőspont áll bármilyen `/`, `?` vagy `#` előtt, így a kattintás semmit sem tesz. Ha egy képes gomb nem csinál semmit, hagyd el a `https://` részt: `--aoeImage|files.d20.io/images/…`.',
        ],
      ],
    },
    settings: {
      heading: 'Beállítások',
      intro: 'Ezeket a `!smartaoe set` paranccsal, vagy a Mod oldalán az API Scripts képernyőn módosíthatod.',
      colKey: 'Beállítás',
      colName: 'Név',
      colDesc: 'Leírás',
    },
    languages: {
      heading: 'Nyelvek',
      body: 'A SmartAoE menüi, üzenetei, csevegőkártyái és ez a segédanyag ezeken a nyelveken jeleníthetők meg. A varázslatnevek és a --parameters angolul maradnak.',
      switch: 'Kattints egy kódra az adott nyelvre váltáshoz.',
      colCode: 'Kód',
      colName: 'Nyelv',
      colNative: 'Saját nyelvén',
    },
    credits: {
      heading: 'Közreműködők',
      original: 'Eredeti szerző:',
      maintainer: 'Karbantartó:',
    },
    footer: 'Teljes dokumentáció: wiki.roll20.net/SmartAoE',
  },
};

export default TRANSLATION;
