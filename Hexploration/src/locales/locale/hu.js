const TRANSLATION = {
  welcome: {
    body: 'A **Hexploration {version}** készen áll. Rajzoljon alakzatokat az elrejtendő terület fölé, jelölje ki őket, és kattintson a „Kitöltés” gombra. A „{deck}” tájékoztatóban minden parancshoz van egy gomb.',
  },
  ready: {
    body: 'A **Hexploration {version}** készen áll.',
    hint: 'Ha az API-homokozó minden indításakor rövid „kész” kártyát szeretne látni, kapcsolja be a beállításokban ezt: „{setting}”.',
  },
  titles: {
    ready: 'A Hexploration készen áll.',
    settings: 'Hexploration-beállítások',
    languages: 'Válasszon nyelvet',
    pageSettings: 'Oldalbeállítások: {page}',
    status: 'Hexploration-állapot: {page}',
    help: 'Hexploration-parancsok',
    confirm: 'Erősítse meg',
  },
  discovery: {
    title: 'Helyszín felfedezve',
  },
  menu: {
    draw: 'Rajzolás',
    reveal: 'Felfedés és lefedés',
    locations: 'Helyszínek',
    tools: 'Eszközök',
    layerInUse: 'Az új hatszögek erre a rétegre kerülnek: {layer}.',
    pageSettingsHelp:
      'Ezek a beállítások csak erre az oldalra vonatkoznak. A ★ jelű beállítások felülbírálják a globális beállításokat.',
  },
  buttons: {
    fill: 'Kitöltés',
    fillInverse: 'Inverz kitöltés',
    undo: 'Kitöltés visszavonása',
    reveal: 'Felfedés',
    conceal: 'Lefedés',
    explore: 'Felderítés',
    revealPage: 'Oldal felfedése',
    resetPage: 'Oldal ürítése',
    mark: 'Helyszín megjelölése',
    unmark: 'Jelölés törlése',
    name: 'Hatszög elnevezése',
    place: 'Rejtett hely',
    explorer: 'Felfedező',
    explorerOff: 'Nem felfedező',
    settings: 'Beállítások',
    pageSettings: 'Oldal beállításai',
    status: 'Állapot',
    rescan: 'Újraszkennelés',
    calibrate: 'Kalibrálás',
    calibrateReset: 'Kalibrálás törlése',
    help: 'Súgó',
    menu: 'Menü',
    clearOverrides: 'Felülbírálások törlése',
    confirmReset: 'Igen, minden hatszög eltávolítása',
    hideReady: 'Elrejtés betöltéskor',
    deck: 'Parancspult',
  },
  prompts: {
    name: 'A helyszín neve (a név törléséhez hagyja üresen)',
    place: 'A hely neve (a hely eltávolításához hagyja üresen)',
  },
  values: {
    on: 'Be',
    off: 'Ki',
    none: 'Nincs',
    hexLayer: {
      auto: 'Automatikus (előtér, ha elérhető)',
      foreground: 'előtérréteg',
      objects: 'tokenréteg',
    },
    revealBy: {
      players: 'Játékostokenek',
      characters: 'Karaktertokenek',
      all: 'Minden token',
    },
    revealMode: {
      clear: 'Eltávolítás',
      glimpse: 'Bepillantás',
    },
    announce: {
      all: 'Mindenki',
      gm: 'Csak a KM',
      off: 'Ki',
    },
    orientation: {
      vertical: 'Hex (V)',
      horizontal: 'Hex (H)',
    },
    fillKind: {
      fill: 'Kitöltés',
      fillInverse: 'Inverz kitöltés',
      conceal: 'Lefedés',
    },
  },
  settings: {
    language: {
      label: 'Nyelv',
      desc: 'A menük, üzenetek és tájékoztatók nyelve.',
    },
    hexLayer: {
      label: 'Hatszögréteg',
      desc: 'Melyik rétegre kerülnek az új hatszögek. Az „Automatikus” az előtérréteggel próbálkozik (a tokenek fölött), és ha a játék ezt nem támogatja, a tokenréteget használja.',
    },
    fillColor: {
      label: 'Kitöltés színe',
      desc: 'Az új hatszögek színe. Áttetsző hatszögekhez használjon rgba() színt, például rgba(0,0,0,0.8).',
    },
    strokeColor: {
      label: 'Szegély színe',
      desc: 'Az új hatszögek szegélyének színe.',
    },
    labelColor: {
      label: 'Címkék színe',
      desc: 'Az elnevezett hatszögeken lévő, csak a KM által látható névcímkék színe.',
    },
    glimpseColor: {
      label: 'Bepillantás színe',
      desc: 'Az a szín, amelyre a hatszögek bepillantáskor váltanak („Bepillantás” felfedési mód). Használjon áttetsző rgba() színt.',
    },
    strokeWidth: {
      label: 'Szegély vastagsága',
      desc: 'Az új hatszögek szegélyének vastagsága pixelben (0–20).',
    },
    maxDistance: {
      label: 'Hatszög felfedési távolsága',
      desc: 'A kitöltéskor a hatszögekbe kerül, ezért kitöltés előtt állítsa be: a későbbi módosítás nem hat a térképen már meglévő hatszögekre. A tokennek legfeljebb ennyi hatszögnyire kell lennie, hogy felfedje őket, bármilyen messzire lát is; 0 esetén csak akkor fedődnek fel, ha egy token belép beléjük. Hegyekhez vagy erdőkhöz hasznos. Ha nem kíván korlátot, hagyja üresen.',
    },
    revealDistance: {
      label: 'Látótávolság',
      desc: 'Hány hatszög fedődik fel egy mozgó token körül (0–20). 0 esetén csak azok a hatszögek, amelyeken a token áthalad.',
    },
    lineOfSight: {
      label: 'Látóvonal',
      desc: 'Ha be van kapcsolva, a lefedve maradó hatszögek (például a „Hatszög felfedési távolsága” beállítással kitöltött hegyek) eltakarják a mögöttük lévő hatszögeket. Csak akkor számít, ha a „Látótávolság” legalább 2.',
    },
    revealPath: {
      label: 'Felfedés az útvonal mentén',
      desc: 'Ha be van kapcsolva, minden hatszög felfedődik, amelyen a token húzás közben áthalad (az útpontokat is beleértve), nem csak az, ahol megáll.',
    },
    revealBy: {
      label: 'Felfedő tokenek',
      desc: 'Mely tokenek fedik fel a hatszögeket a tokenrétegen: a játékos által irányított tokenek, a bármely karaktert ábrázoló tokenek vagy minden token.',
    },
    revealMode: {
      label: 'Felfedési mód',
      desc: '„Eltávolítás” módban a látótávolságon belüli hatszögek eltűnnek. „Bepillantás” módban helyette áttetszővé válnak, és csak akkor tűnnek el, amikor egy token belép beléjük.',
    },
    announce: {
      label: 'Felfedezések bejelentése',
      desc: 'Ki látja a csevegőüzenetet, amikor egy elnevezett helyszínt felfedeznek.',
    },
    pingDiscoveries: {
      label: 'Felfedezések pingelése',
      desc: 'Ha be van kapcsolva, egy elnevezett helyszín felfedezésekor egy ping a játékosok nézetét a helyszínre viszi.',
    },
    showReadyMessage: {
      label: 'Kész-üzenet megjelenítése betöltéskor',
      desc: 'Az API-homokozó minden indításakor rövid kártyát suttog a KM-nek Menü, Súgó és Beállítások gombokkal.',
    },
    hideCoveredTokens: {
      label: 'Lefedett tokenek elrejtése',
      desc: 'A Roll20 a neveket, sávokat és aurákat a hatszögek fölé rajzolja. Ha be van kapcsolva, a lefedett hatszög alatti tokenek játékosok által látható neve, sávjai és aurái kikapcsolnak, majd a hatszög felfedésekor újra bekapcsolnak.',
    },
  },
  status: {
    engine: 'Játékmotor',
    grid: 'Rács',
    layer: 'Hatszögréteg',
    hexes: 'Hatszögek',
    named: 'Elnevezett hatszögek',
    icons: 'Helyszíntokenek',
    areas: 'Területi helyszínek',
    places: 'Rejtett helyek',
    foundPlaces: 'Megtalált helyek',
    explorers: 'Felfedező tokenek',
    glimpsed: 'Bepillantott hatszögek',
    pending: 'Kitöltésre váró helyszínek',
    calibrated: 'Kalibrálva',
    overrides: 'Oldalszintű felülbírálások',
    undo: 'Visszavonható',
  },
  messages: {
    filled:
      'Kitöltés kész. Rajzolt hatszögek: {created}. Átstílusozva: {restyled}. Elrejtett helyszínek: {icons}.',
    revealed: 'Felfedett hatszögek: {count}.',
    revealedPage: 'Az oldal minden hatszöge felfedve ({count}).',
    confirmReset:
      'Eltávolítja az összes hatszöget erről az oldalról: „{page}” ({count})? A rejtett helyszínek visszakerülnek a saját rétegükre. A „Kitöltés visszavonása” ezt nem tudja visszacsinálni.',
    resetPage: 'Az oldalról eltávolított hatszögek: {count}.',
    undone:
      'Az utolsó kitöltés visszavonva. Eltávolított hatszögek: {removed}. Visszaállított stílusú hatszögek: {restored}.',
    named: '„{name}” nevű hatszögek: {count}.',
    unnamed: 'Törölt nevek: {count}.',
    marked:
      'Meglévő hatszögekbe rejtett helyszínek: {attached}. A következő, őket lefedő kitöltésre várnak: {pending}.',
    unmarked: 'Tokenek, amelyek már nem helyszínek: {count}.',
    placed: '„{name}” nevű rejtett helyek: {count}. Célkereszteik a KM-rétegen vannak.',
    placesRemoved: 'Eltávolított rejtett helyek: {count}.',
    explorersSet: 'Felfedező tokenek: {count}. Felfedett hatszögek: {revealed}.',
    explorersCleared: 'Tokenek, amelyek már nem felfedezők: {count}.',
    settingChanged: '„{setting}” új értéke: {value}.',
    rescanned:
      'Az újraszkennelés befejeződött. Megtartva: {kept}. Átvéve: {adopted}. Áthelyezve: {moved}. Hiányzó és elfelejtett: {dropped}. Újra összekapcsolt címkék: {labels}. Újra összekapcsolt helyszíntokenek: {icons}.',
    calibrated:
      'Rács kalibrálva (oszloplépés {colStep}px, sorlépés {rowStep}px). Újraszkennelés: megtartva {kept}, áthelyezve {moved}, átvéve {adopted}.',
    calibrationReset:
      'Kalibrálás törölve. Újraszkennelés: megtartva {kept}, áthelyezve {moved}, átvéve {adopted}.',
    journalRebuilt: 'A „{help}” és a „{deck}” tájékoztató újra elkészült.',
    migrated:
      'A Hexploration 1.x hatszögtérképei frissültek. Ha ezt a játékot Legacy játékból másolták, futtassa az „Újraszkennelés” parancsot minden hatszögtérkép-oldalon.',
    pruned:
      'Mentett hatszögek, amelyek már nem léteznek, és törlődtek a nyilvántartásból: {dropped}. Ha ezt a játékot vagy oldalt másolták, futtassa az „Újraszkennelés” parancsot az oldalon, hogy újra megtalálja a hatszögeit.',
  },
  warnings: {
    foregroundUnavailable:
      'Ez a játék nem támogatja az előtérrétegre való rajzolást, ezért a hatszögek a tokenrétegre kerültek.',
    someFailed: 'Nem rajzolható hatszögek: {count}. A részleteket az API-konzolon találja.',
  },
  errors: {
    noPage: 'Nem található az oldal, amelyen dolgozni kellene.',
    notHex: 'Ez az oldal nem használ hatszögrácsot.',
    noPolygons: 'Jelöljön ki egy vagy több rajzolt alakzatot a kitöltéshez.',
    emptyArea: 'A kijelölt terület egyetlen hatszögközéppontot sem tartalmaz.',
    tooMany: 'Ez egyszerre túl sok hatszöget hozna létre ({count}).',
    nothingToConceal: 'Jelölje ki a lefedendő rajzolt alakzatokat vagy tokeneket.',
    nothingToReveal: 'Jelölje ki a felfedendő hatszögeket, rajzolt alakzatokat vagy tokeneket.',
    noTokens: 'Először jelöljön ki egy vagy több tokent.',
    noLocations: 'Először jelöljön ki egy vagy több tokent vagy térképtűt.',
    noHexes: 'Először jelöljön ki egy vagy több hatszöget (vagy hatszögön álló tokent).',
    nothingToUndo: 'Nincs visszavonható kitöltés.',
    unknownCommand: 'Ismeretlen parancs: {command}',
    unknownSetting: 'Ismeretlen beállítás: {key}',
    unknownPageSetting: 'Oldalanként megadható beállítások: {keys}',
    invalidValue: 'A „{value}” nem érvényes érték ehhez: {key}.',
    calibrateNeedsTokens: 'Jelöljön ki egy vagy két, hatszögközéppontra illesztett tokent.',
    calibrateFailed: 'Ezekkel a tokenekkel nem lehet kalibrálni.',
    unexpected: 'Hiba történt: {message}',
  },
  hints: {
    noPage: 'Nyissa meg azt az oldalt, amelyen dolgozni szeretne, vagy jelöljön ki rajta valamit.',
    notHex: 'Az oldalbeállításokban állítsa az oldal rácsát Hex (V) vagy Hex (H) értékre.',
    noPolygons:
      'Rajzoljon sokszöget, téglalapot, ellipszist vagy szabadkézi alakzatot a terület köré, jelölje ki, majd próbálja újra.',
    emptyArea: 'Rajzoljon nagyobb alakzatot, vagy ellenőrizze az oldal rácsbeállításait.',
    tooMany: 'Töltsön ki kisebb területet, vagy ossza fel több alakzatra.',
    noHexes:
      'A hatszögek az előtérrétegen vagy a tokenrétegen vannak; a kijelölésükhöz váltson arra a rétegre.',
    unknownCommand: 'A parancsok listájához írja be: !hexploration help.',
    unknownSetting: 'Az összes beállítás megtekintéséhez írja be: !hexploration set.',
    calibrateNeedsTokens:
      'Illesszen egy tokent egy hatszög közepére, és jelölje ki. Ha a hatszögméretet is javítani szeretné, jelöljön ki egy második tokent is, amely ugyanabban a sorban (Hex V) vagy oszlopban (Hex H) egy szomszédos hatszögre van illesztve.',
    calibrateFailed:
      'A két tokennek ugyanabban a sorban (Hex V) vagy ugyanabban az oszlopban (Hex H) kell lennie, egymástól legalább egy hatszögnyire.',
    unexpected: 'A részletek az API-konzol naplójában találhatók.',
  },
  help: {
    menu: 'A menü megjelenítése.',
    fill: 'A kijelölt rajzolt alakzatok lefedése hatszögekkel.',
    fillInverse: 'Az egész oldal lefedése, a kijelölt alakzatok belsejét kivéve.',
    undo: 'Az utolsó kitöltés, inverz kitöltés vagy lefedés visszavonása, és az általa felhasznált alakzatok visszaállítása.',
    reveal:
      'A kijelölt hatszögek, valamint a kijelölt alakzatok és tokenek alatti hatszögek felfedése.',
    revealPage: 'Az oldal minden hatszögének felfedése bejelentések nélkül.',
    conceal: 'A kijelölt alakzatok és tokenek alatti terület újbóli lefedése hatszögekkel.',
    explore: 'Felfedés a kijelölt tokenek körül, mintha éppen oda léptek volna.',
    resetPage: 'Az oldal összes hatszögének eltávolítása (előbb rákérdez).',
    name: 'A kijelölt hatszögek vagy a kijelölt tokenek alatti hatszögek elnevezése. A név törléséhez hagyja üresen.',
    mark: 'A kijelölt tokenek rejtett helyszínné alakítása.',
    unmark: 'A kijelölt tokenek többé nem rejtett helyszínek.',
    place:
      'A kijelölt hatszögek (vagy a kijelölt tokenek vagy tűk alatti hatszögek) rejtett hellyé tétele, amelyet célkereszt jelöl a KM-rétegen. Eltávolításukhoz hagyja üresen a nevet.',
    explorer:
      'A kijelölt tokenek felfedhetnek hatszögeket, bármit ábrázolnak is: házat, szekeret, hajót vagy csapatjelzőt.',
    explorerOff: 'A kijelölt tokenek többé nem felfedezők.',
    set: 'Egy beállítás módosítása, vagy az összes beállítás megjelenítése.',
    pageSet: 'Egy felfedési beállítás felülbírálása csak az aktuális oldalon.',
    pageClear: 'Az aktuális oldal felülbírálásainak törlése.',
    rescan: 'Az oldal hatszöglistájának újraépítése, például egy oldal vagy játék másolása után.',
    calibrate:
      'A hatszögrács igazítása egy vagy két kijelölt, hatszögközéppontra illesztett tokenhez.',
    calibrateReset: 'Az aktuális oldal kalibrálásának törlése.',
    status: 'Megmutatja, mit tud a Hexploration az aktuális oldalról.',
    journal: 'A „Súgó” és a „Parancspult” tájékoztató újraépítése.',
    help: 'Ez a lista.',
    handout: 'A teljes útmutató a „{name}” tájékoztatóban található.',
  },
  deck: {
    drawDesc:
      'Rajzoljon alakzatokat egy terület köré, jelölje ki őket, majd töltse ki. A „Kitöltés visszavonása” visszacsinálja az utolsó kitöltést.',
    revealDesc:
      'Jelöljön ki hatszögeket, alakzatokat vagy tokeneket a felfedésükhöz vagy újbóli lefedésükhöz. A „Felderítés” úgy fed fel a kijelölt tokenek körül, mintha oda léptek volna.',
    placesDesc:
      'Jelöljön ki tokeneket vagy tűket, hogy helyszínként elrejtse őket; jelöljön ki hatszögeket egy KM-célkeresztes rejtett helyhez; jelöljön ki egy ház- vagy hajótokent, hogy felfedezővé tegye.',
    toolsDesc:
      'Beállítások, oldalszintű felülbírálások, állapot, a másolt oldalak újraszkennelése és a rács kalibrálása.',
    footer: 'A teljes útmutatót a „{help}” tájékoztatóban találja.',
  },
  handout: {
    versionLabel: 'Verzió',
    subtitle: 'Hatszögről hatszögre haladó felfedezés a Roll20-ban',
    footer: 'Az egykattintásos vezérléshez használja a „{deck}” tájékoztatót.',
    overview: {
      heading: 'Áttekintés',
      body: 'A Hexploration átlátszatlan hatszögekkel fedi le a hatszögtérképet. Ahogy a csapat halad, eltűnnek azok a hatszögek, amelyeken áthalad (és ha szeretné, a körülötte lévők is), így a térkép hatszögről hatszögre tárul fel. A hatszögek alá rejtett helyszíneket tehet, amelyeket megtalálásukkor a mod bejelent. Jumpgate és Legacy játékokban is működik, bármekkora Hex (V) és Hex (H) rácson.',
      demo: 'Rövid bemutató (az 1-es verzióból)',
    },
    quickStart: {
      heading: 'Gyors kezdés',
      steps: [
        'Nyisson meg egy oldalt, amelynek rácsa Hex (V) vagy Hex (H).',
        'Rajzoljon egy vagy több alakzatot (sokszöget, téglalapot, ellipszist vagy szabadkézi alakzatot) az elrejtendő terület köré.',
        'Jelölje ki az alakzatokat, és kattintson a „Parancspult” „Kitöltés” gombjára (vagy írja be: !hexploration fill). Az alakzatok helyére hatszögek kerülnek.',
        'Nem kötelező: kitöltés előtt jelölje ki a fontos helyek tokenjeit, és kattintson a „Helyszín megjelölése” gombra. Ezek a hatszögek alá kerülnek, és felfedezésükkor a mod bejelenti őket.',
        'Mozgasson egy játékostokent. Minden hatszög, amelyen áthalad, és a „Látótávolság” határán belüli hatszögek felfedődnek.',
      ],
    },
    commands: {
      heading: 'Parancsok',
      intro:
        'Ezeket a parancsokat csak a KM használhatja. A legtöbb a kijelölt objektumokra hat, a többi az éppen megtekintett oldalra.',
      mods: 'Más modok, például a ScriptCards is küldhetik ezeket a parancsokat. A válaszokat a KM kapja meg suttogva.',
      colCommand: 'Parancs',
      colDesc: 'Mit csinál',
    },
    revealing: {
      heading: 'Hogyan működik a felfedés',
      points: [
        'Csak a tokenrétegen lévő tokenek fednek fel hatszögeket. Hogy mely tokenek számítanak, azt a „Felfedő tokenek” beállítás határozza meg: alapértelmezés szerint a játékosok tokenjei, így a KM a térkép felfedése nélkül mozgathatja a szörnyeket.',
        'Egy token felfed minden hatszöget, amelyet elfoglal (a nagy tokenek többet is), és ha a „Felfedés az útvonal mentén” be van kapcsolva, az útvonal minden hatszögét is, amelyen végighúzták, az útpontokat is beleértve.',
        'A „Látótávolság” ezeknek a hatszögeknek a környékét fedi fel, a legközelebbiekkel kezdve. Ha a „Látóvonal” be van kapcsolva, egy hatszög nem fedődik fel, amíg közte és a token között lefedett hatszög van. A közelebbi hatszögek általában előbb fedődnek fel, így nyílt terepen a „Látóvonal” semmin sem változtat: csak akkor számít, ha a „Látótávolság” legalább 2, és vannak lefedve maradó hatszögek, például a „Hatszög felfedési távolsága” beállítással kitöltött terep.',
        'A „Hatszög felfedési távolsága” kitöltéskor kerül az egyes hatszögekbe, ezért kitöltés előtt állítsa be; a későbbi módosítás nem hat a térképen már meglévő hatszögekre. A tokennek legfeljebb ennyi hatszögnyire kell lennie, hogy felfedje őket, bármilyen messzire lát is, 0 esetén pedig csak akkor fedődnek fel, ha egy token belép beléjük. Egy hegylánchoz: állítsa a „Hatszög felfedési távolsága” értékét 0-ra, töltse ki a hegyeket, törölje az értéket (korlát nélkül), majd töltse ki a mögöttük lévő vidéket. 3-as „Látótávolság” és bekapcsolt „Látóvonal” mellett a csapat látja a körülötte lévő nyílt terepet, de a hegyeket és azt, ami mögöttük van, nem. Minden hegyi hatszög akkor fedődik fel, amikor egy token belép bele.',
        '„Bepillantás” módban a látótávolságon belüli hatszögek nem tűnnek el, hanem áttetszővé válnak, és akkor tűnnek el, amikor egy token belép beléjük. A bepillantott hatszögek nem takarják el a kilátást a „Látóvonal” számára.',
        'A Roll20 a tokenek nevét, sávjait és auráit a hatszögek fölé rajzolja. Ha a „Lefedett tokenek elrejtése” be van kapcsolva, a lefedett hatszög alatti token játékosok által látható neve, sávjai és aurái kikapcsolnak, amíg fel nem fedik, így a rejtett szörnyek nem árulják el magukat. Ha ezek közül valamelyiket bekapcsolja, amíg a token le van fedve, rejtve marad, és a token felfedésekor kapcsol be.',
        'Az API nem jelzi a más modok által végzett mozgatásokat. A TokenMod mozgatásait a mod automatikusan észleli; más modok esetén jelölje ki a tokeneket, és kattintson a „Felderítés” gombra, vagy hívja meg a Hexploration.revealAround(token) függvényt a saját modjából.',
      ],
    },
    locations: {
      heading: 'Elnevezett hatszögek és helyszínek',
      points: [
        'A „Helyszín megjelölése” a kijelölt tokeneket rejtett helyszínekké alakítja. A már hatszög alatt lévő token azonnal elrejtőzik; a többit a következő, őket lefedő kitöltés rejti el.',
        'A „white-tower” (fehér torony) állapotjelzővel ellátott tokeneket kitöltéskor szintén helyszínként kezeli, ahogy az 1-es verzió is.',
        'A rejtett helyszínek tokenjei a KM-rétegre kerülnek. Amikor a hatszögük felfedődik, látható névvel visszatérnek a saját rétegükre (token- vagy térképréteg), és a felfedezésüket a mod bejelenti.',
        'A „Hatszög elnevezése” token nélkül ad nevet egy hatszögnek. A nevet a KM címkeként látja a KM-rétegen, és a hatszög felfedésekor a mod bejelenti. A Jumpgate a KM-réteget az előtérréteg alá rajzolja, ezért Jumpgate-ben a címkék csak akkor látszanak, ha a „Hatszögréteg” értéke tokenréteg.',
        'A „Felfedezések bejelentése” határozza meg, hogy mindenki, csak a KM vagy senki sem látja a bejelentést. A „Felfedezések pingelése” ráadásul a játékosok nézetét is a helyszínre viszi.',
      ],
    },
    places: {
      heading: 'Tűk, területek, rejtett helyek és felfedezők',
      points: [
        'A „Helyszín megjelölése” térképtűkön is működik. Amíg a tű hatszöge le van fedve, a tűt csak a KM látja; amikor a hatszög felfedődik, a tű újra megjelenik, és a mod bejelenti a címét.',
        'Az a helyszíntoken, amely több hatszöget foglal el, területi helyszín, például egy falu vagy egy erdő. Mindegyik ilyen hatszög alatt rejtve van, és bármelyikük felfedése az egész területet felfedi.',
        'A „Rejtett hely” elnevezi a kijelölt hatszögeket, és mindegyik fölé piros célkeresztet rajzol a KM-rétegen, hogy lássa, hol vannak a rejtett helyek. Amikor egy helyet megtalálnak, a mod bejelenti, a célkeresztje pedig szürkévé válik, és a KM számára megmarad. Az üres nevű „Rejtett hely” eltávolítja a helyeket, akár megtalálták őket, akár nem. A névcímkékhez hasonlóan a célkeresztek is csak akkor látszanak Jumpgate-ben a lefedett hatszögek fölött, ha a „Hatszögréteg” értéke tokenréteg.',
        'A „Felfedező” lehetővé teszi, hogy a kijelölt tokenek felfedjenek hatszögeket, bármit ábrázolnak és bárki irányítja is őket, így karaktertoken helyett egy ház, szekér, hajó vagy csapatjelző is felfedezhet. A felfedezők lehetnek a tokenrétegen vagy a térképrétegen.',
      ],
    },
    settings: {
      heading: 'Beállítások',
      intro:
        'A beállításokat a !hexploration set paranccsal (vagy a „Beállítások” gombbal) módosíthatja. A „Hatszögréteg”, a „Felfedő tokenek” és a „Nyelv” a mod beállítási oldalán is megadható.',
      colKey: 'Kulcs',
      colName: 'Beállítás',
      colDesc: 'Leírás',
      perPage: '(Oldalanként is megadható.)',
    },
    jumpgate: {
      heading: 'Jumpgate és Legacy',
      points: [
        'A Hexploration megállapítja, hogy a játék melyik motort használja, és a megfelelő fajta alakzatot rajzolja. Bármelyik szerkesztőben rajzolt alakzatok kitölthetők.',
        'Ha a „Hatszögréteg” értéke „Automatikus”, a hatszögek az előtérrétegre, a tokenek fölé kerülnek, így a játékosok nem látják, mi van alattuk. Ha az előtérréteg nem érhető el, a mod helyette a tokenréteget használja.',
        'A Jumpgate matematikailag szabályos hatszögeket rajzol, amelyek alakja kissé eltér a Legacy hatszögekétől. Ha a hatszögek nem illeszkednek az oldal rácsához, illesszen egy tokent egy hatszög közepére, jelölje ki, majd kattintson a „Kalibrálás” gombra. Ha a hatszögméretet is javítani szeretné, jelöljön ki két tokent ugyanazon sor (Hex V) vagy oszlop (Hex H) szomszédos hatszögeiben.',
        'Amikor egy oldalt vagy játékot lemásolnak, a hatszögei új azonosítókat kapnak. Futtassa az „Újraszkennelés” parancsot az oldalon, hogy a mod újra megtalálja őket a névcímkéikkel és helyszíntokenjeikkel együtt.',
      ],
    },
    upgrading: {
      heading: 'Frissítés az 1-es verzióról',
      points: [
        'A 2-es verziónak már nincs szüksége a PathMath, MatrixMath, Vector Math és HTML Builder modokra. Eltávolíthatja őket, hacsak egy másik mod nem használja őket.',
        'A meglévő hatszögtérképek, nevek, helyszíntokenek és beállítások az első indításkor automatikusan frissülnek.',
        'Az 1-es verzió parancsai, beleértve a Hexploration_menu makrót is, továbbra is működnek.',
        'Az 1-es verzióban bármely karaktert ábrázoló token felfedhetett hatszögeket. Ha ezt meg szeretné tartani, állítsa a „Felfedő tokenek” beállítást „Karaktertokenek” értékre.',
      ],
      colV1: 'Parancs (1-es verzió)',
      colV2: 'Parancs (2-es verzió)',
    },
    troubleshooting: {
      heading: 'Hibaelhárítás',
      points: [
        'Semmi sem történik, amikor egy token mozog: ellenőrizze, hogy a token a tokenrétegen van-e, megfelel-e a „Felfedő tokenek” beállításnak, és vannak-e hatszögek az oldalon (!hexploration status).',
        'A hatszögek el vannak csúszva a rácshoz képest: használja a „Kalibrálás” gombot, majd ellenőrizze egy tokennel néhány hatszögön a térkép különböző részein.',
        'Egy oldal vagy játék másolása után a hatszögek nem fedődnek fel: futtassa az „Újraszkennelés” parancsot az oldalon.',
        'A „Kitöltés” azt jelzi, hogy a területen nincs hatszögközéppont: az alakzatnak legalább egy hatszög középpontját tartalmaznia kell.',
        'Minden más esetben ellenőrizze az API-konzol naplóját, és segítségkéréskor mellékelje az üzeneteit.',
      ],
    },
    languages: {
      heading: 'Nyelvek',
      body: 'Nyelvet a !hexploration set language paranccsal választhat. Elérhető nyelvek:',
      switch: 'Kattintson egy kódra az adott nyelvre váltáshoz.',
      colLanguage: 'Nyelv',
      colNative: 'Saját név',
      colCode: 'Kód',
    },
    credits: {
      heading: 'Készítők',
      original: 'Az eredeti mod szerzője:',
      maintainer: 'A 2-es verzió karbantartója:',
      marketplace: 'Ada grafikai csomagjai a Roll20 Marketplace-en',
      support:
        'Ha hibát talál, vagy ötlete van, írjon a Roll20 fórum Mods részlegébe, vagy nyisson hibajegyet (issue) a GitHubon, és mellékelje az API-konzol naplójának üzeneteit.',
    },
  },
};

export default TRANSLATION;
