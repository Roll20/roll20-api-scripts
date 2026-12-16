const TRANSLATION = {
  titles: {
    menu: 'ModPanel',
    settings: 'ModPanel beállítások',
    help: 'ModPanel parancsok',
    test: 'Mod Panel for Roll20 tesztkártyák',
    wizard: 'Beállítási varázsló',
    status: 'Csapat állapota',
    note: 'Jegyzet',
    publicCard: 'Nyilvános üzenet',
    journal: 'Handoutok',
  },
  welcome: {
    body: 'A **ModPanel {version}** telepítve. A Mod Panel for Roll20 böngészőbővítmény társa: küldd el a tesztkártyákat, és nézd meg, hogyan helyezi át a bővítmény a Mod-kártyákat a chatből az oldalpaneljébe.',
  },
  ready: {
    body: 'A **ModPanel {version}** készen áll.',
    hint: 'Ha az API sandbox minden indulásakor egy rövid indulási kártyát szeretnél látni, kapcsold be a(z) „{setting}” beállítást a Beállításokban.',
  },
  menu: {
    body: 'Küldj tesztkártyákat a Mod Panel for Roll20 bővítmény kipróbálásához, vagy nyisd meg a Súgó handoutot, hogy megtudd, mit csinál, és hogyan használhatják más Modok.',
  },
  test: {
    intro:
      'Minden gomb egy-egy kártyafajtát küld. A bővítménnyel a megjelölt kártyák átkerülnek a paneljébe; nélküle a chatben maradnak.',
    wizardStep: '{step}/{steps}. lépés: {text}',
    wizardSize: 'válassz méretet.',
    wizardColour: 'válassz színt.',
    wizardConfirm: 'erősítsd meg.',
    wizardKeyNote: 'Minden lépésnek ugyanaz a kulcsa, így mindegyik felváltja az előzőt.',
    wizardDone: '**Kész.** Mindhárom lépés befejeződött.',
    wizardCancelled: 'Megszakítva.',
    status: 'Példa életerőpontok: **{value}** / {max} ({count} alkalommal frissítve).',
    statusNote: 'Ennek a kártyának van kulcsa, így a Frissítés lecseréli a panelen.',
    note: '{count}. jegyzet: a jegyzeteknek nincs kulcsa, így egymásra halmozódnak.',
    plainFirst:
      'A sima suttogás, jelölés nélkül. A bővítmény Modtól érkező kártyaként áthelyezi, hacsak „{sender}” nem szerepel a soha át nem helyezendő feladók listáján.',
    plainSecond: 'B sima suttogás ugyanattól a feladótól, ezért a Roll20 elhagyja a nevet.',
    publicBody:
      'Mindenkinek küldött nyilvános üzenet, jelölés nélkül. A bővítmény soha nem helyezi át.',
  },
  buttons: {
    menu: 'Menü',
    test: 'Tesztkártyák',
    help: 'Súgó',
    settings: 'Beállítások',
    hideReady: 'Elrejtés betöltéskor',
    wizard: 'Varázsló',
    status: 'Állapot',
    note: 'Jegyzet',
    plain: 'Sima suttogások',
    public: 'Nyilvános üzenet',
    small: 'Kicsi',
    large: 'Nagy',
    red: 'Piros',
    blue: 'Kék',
    confirm: 'Megerősítés',
    cancel: 'Mégse',
    startAgain: 'Újrakezdés',
    refresh: 'Frissítés',
  },
  values: {
    on: 'Be',
    off: 'Ki',
  },
  settings: {
    language: {
      label: 'Nyelv',
      desc: 'A kártyák és a Súgó handout nyelve.',
    },
    allowPlayerTest: {
      label: 'A játékosok küldhetnek tesztkártyákat',
      desc: 'A játékosok elküldhetik maguknak a tesztkártyákat. Kikapcsolva csak a KM teheti meg.',
    },
    showReadyMessage: {
      label: 'Indulási üzenet megjelenítése betöltéskor',
      desc: 'Az API sandbox minden indulásakor egy rövid kártyát suttog a KM-nek a Menü, Súgó és Beállítások gombokkal.',
    },
  },
  help: {
    menu: 'A menü megnyitása.',
    test: 'A tesztkártyák menüjének megnyitása.',
    testParts:
      'Egy tesztkártya küldése: a varázsló, az állapotkártya, egy jegyzet, két sima suttogás vagy egy nyilvános üzenet.',
    set: 'A beállítások megnyitása vagy egy módosítása.',
    journal: 'A Súgó handout újraépítése.',
    help: 'Ennek a parancslistának a megjelenítése.',
    handout: 'A teljes útmutató a(z) {handout} handoutban található.',
  },
  journal: {
    rebuilt: 'A Súgó handout újraépült.',
  },
  errors: {
    gmOnly: 'Ezt a ModPanel parancsot csak a KM használhatja.',
    playerTestOff: 'A KM nem engedélyezte a játékosoknak a tesztkártyák küldését.',
    unknownCommand: 'Ismeretlen ModPanel parancs: {command}',
    badSetting: 'A(z) {key} nem állítható erre: „{value}”.',
    badSettingHint: 'Nyisd meg a beállításokat a !modpanel set paranccsal, és használd a gombokat.',
    internal: 'Hiba történt a ModPanelben. A részletek az API konzolon láthatók.',
  },
  handout: {
    subtitle: 'A Mod Panel for Roll20 böngészőbővítmény társa',
    versionLabel: 'Verzió',
    overview: {
      heading: 'Mi ez',
      body: 'A Mod Panel for Roll20 egy böngészőbővítmény, amely a Mod-kártyákat (menüket, kérdéseket, varázslókat és állapotkártyákat) a chatből egy oldalpanelre helyezi át, így a chat a játékosoké marad. Áthelyezi azokat a kártyákat, amelyeket egy Mod megjelöl neki, a bármely Mod által suttogott kártyákat és az általad felsorolt feladók kártyáit; a nyilvános üzenetek és minden más a chatben marad.',
      unchanged:
        'Csak azt változtatja meg, amit a saját böngésződ mutat. Semmi sem törlődik a játékból vagy a chat archívumából. A bővítmény nélkül, vagy kikapcsolt bővítménnyel, a chat minden kártyát pontosan úgy mutat, mint korábban, így egy asztalnál vegyesen ülhetnek olyan játékosok, akik használják, és olyanok, akik nem.',
    },
    install: {
      heading: 'A bővítmény telepítése',
      stores:
        'A Chrome Web Store, a Microsoft Edge Add-ons és a Firefox Add-ons linkjei ide kerülnek, amint a bővítmény megjelenik. Addig töltsd be kicsomagolva:',
      steps: [
        'Nyisd meg a böngésződ bővítményoldalát (chrome://extensions a Chrome-ban, edge://extensions az Edge-ben).',
        'Kapcsold be a Fejlesztői módot.',
        'Kattints a Kicsomagolt bővítmény betöltése gombra, és válaszd ki a bővítmény mappáját.',
        'Nyisd meg vagy töltsd újra a Roll20 játékodat. A panel a chat mellett jelenik meg.',
      ],
      firefox:
        'Firefoxban nyisd meg az about:debugging#/runtime/this-firefox oldalt, kattints a Load Temporary Add-on (ideiglenes kiegészítő betöltése) gombra, és válaszd ki a manifest.json fájlt a bővítmény mappájában. A Firefox bezárásáig marad meg.',
      mod: 'Ez a Mod nem kötelező: a bővítmény nélküle is működik. Telepítsd, ha szeretnéd a tesztkártyákat és ezt az útmutatót, és hogy más Modok az API-ján keresztül megjelölhessék a kártyáikat.',
    },
    using: {
      heading: 'A panel használata',
      points: [
        'Mindenki maga telepíti a bővítményt: a KM és minden játékos csak a neki suttogott kártyákat látja.',
        'A panel a Roll20 világos vagy sötét témáját követi, de a beállításokban (⚙) rögzítheted is valamelyiket.',
        'A beállításokban válassz lebegő ablakot vagy bal oldali panelt. A lebegő ablakot a címsoránál fogva húzhatod, és a sarkánál méretezheted át. A bal oldali panel a képernyő bal szélén van, és jobbra tolja a Roll20 eszköztárát.',
        'A ⧉ saját ablakban nyitja meg a panelt, például egy második monitoron. A panel visszahozásához zárd be azt az ablakot, vagy kattints újra a ⧉ jelre.',
        'A felső legördülő lista minden Mod kártyáit mutatja, vagy csak azokét, amelyeket bejelölsz.',
        'A panel gombjai úgy működnek, mint a chatben: egy kattintás a te nevedben futtatja a Mod parancsát.',
        'A × egy kártyán bezárja azt; a × egy Mod fejlécén kiüríti azt a Modot. A – a címsorára csukja össze a lebegő ablakot; a « keskeny sávvá csukja össze a bal oldali panelt. Az új kártyákat összecsukva is számolja.',
        'A beállításokban (⚙) a Move cards from any Mod kezdetben be van kapcsolva: minden kártya, amelyet egy Mod suttog, átkerül a panelre, még a kártyáikat nem jelölő Modoktól is. Alatta sorold fel azokat a feladókat, akiknek a kártyái mindig átkerüljenek, és azokat, akiknek a kártyái soha ne kerüljenek át.',
        'Vedd ki a pipát a Move Mod cards out of chat elől, hogy egyszerre minden kártya visszakerüljön a chatbe, például ha a Roll20 ügyfélszolgálata arra kér, hogy kapcsold ki a bővítményeket.',
        'Újratöltés után a panel a chat előzményeiből épül újra. A noarchive opcióval küldött kártyák nincsenek benne ezekben az előzményekben, ezért eltűnnek, ahogy a chatből is.',
      ],
    },
    testing: {
      heading: 'Tesztkártyák',
      intro:
        'Írd be: !modpanel test, vagy kattints a menüben a Tesztkártyák gombra. A kártyákat annak suttogja, aki kéri őket (játékosoknak is, ha a KM engedi):',
      points: [
        'Varázsló: három lépés egy közös kulccsal, így a panel csak az aktuális lépést mutatja. A Mégse befejezi.',
        'Állapot: egy kulccsal rendelkező kártya, amelyet a Frissítés helyben lecserél.',
        'Jegyzet: a jegyzeteknek nincs kulcsa, így egymásra halmozódnak.',
        'Sima suttogások: két jelöletlen suttogás egy második feladótól, a bármely Modra vonatkozó beállítás és a feladólisták kipróbálásához.',
        'Nyilvános üzenet: mindenkinek megy, ezért mindig a chatben marad.',
      ],
    },
    authors: {
      heading: 'Mod-szerzőknek',
      intro:
        'Ha egy kártyát a panelre szeretnél küldeni, tegyél egy rejtett jelölő spant bárhová a kártyán belül:',
      points: [
        'A mod csoportosítja a kártyáidat a panelen. Csak betűket, számjegyeket, - és _ karaktert használj.',
        'A key nem kötelező. Egy új kártya ugyanazzal a mod és key értékkel lecseréli a korábbit, így egy varázsló csak az aktuális lépését mutatja. A key nélküli kártyák egymásra halmozódnak.',
        'A title nem kötelező, és a kártya fejlécében jelenik meg. Nem tartalmazhat | karaktert.',
        'A bővítmény nélkül a span láthatatlan, mert a Roll20 megtartja a display:none spanokat, így a chat a szokásos módon mutatja a kártyát.',
        'Soha ne tegyél dupla szögletes zárójelet (beágyazott dobást) a kártya HTML-jébe: a Roll20 ledobja, és egy hibás dobás megakaszthatja az API sandboxot.',
        'Egy pár csillag dőltté teszi a szöveget a chatben. Szó szerinti csillaghoz küldd ezt: &#42;.',
      ],
      apiIntro:
        'Ha a ModPanel telepítve van, használd a ModPanel.tag(mod, key, title) függvényt. Megtisztítja a mod és a key értékét, eltávolítja a | karaktert a címből, escape-eli azt, és visszaadja a spant:',
      fallbackIntro:
        'Hogy a Modod a ModPanel nélkül is működjön, másold bele ezt a segédfüggvényt. ModPanel nélkül maga írja meg a spant, ezért az értékeknél tartsd be a fenti szabályokat:',
    },
    privacy: {
      heading: 'Adatvédelem',
      body: 'Ne tegyél titkokat a kártyákba. A panelen lévő kártya semmivel sem privátabb, mint egy suttogás a chaten.',
    },
    commands: {
      heading: 'Parancsok',
      intro:
        'A játékosok csak a tesztkártyákat használhatják, és csak ha a KM engedi. Minden más parancs a KM-é.',
      colCommand: 'Parancs',
      colDesc: 'Mit csinál',
    },
    settings: {
      heading: 'Beállítások',
      intro:
        'A !modpanel set paranccsal módosíthatod őket, vagy a Mod oldalán az API Scripts képernyőn.',
      colKey: 'Beállítás',
      colName: 'Név',
      colDesc: 'Mit csinál',
    },
    languages: {
      heading: 'Nyelvek',
      body: 'A kártyák és ez a handout 24 nyelven érhetők el.',
      switch: 'Kattints egy kódra az adott nyelvre váltáshoz.',
      colCode: 'Kód',
      colName: 'Nyelv',
      colNative: 'Saját név',
    },
    credits: {
      heading: 'Készítők',
      maintainer: 'Írta',
    },
    footer: 'A menühöz írd be: !modpanel.',
  },
};

export default TRANSLATION;
