const TRANSLATION = {
  titles: {
    menu: 'Koncentráció – beállítások',
    help: 'Koncentráció – parancsok',
    status: 'Ki koncentrál',
    advantage: 'Előny a koncentrációs mentődobásokra',
    reset: 'Koncentráció visszaállítása',
    concentration: 'Koncentráció',
    save: 'Koncentrációs mentődobás',
    check: 'Koncentrációs próba',
  },
  welcome: {
    body: 'A Concentration {version} készen áll. Kezdésként jelöld ki a varázslat használójának tokenjét, és írd be: {command} egy tetszőleges varázslat nevével. A beállításokat a menüben találod.',
  },
  ready: {
    body: 'A Concentration {version} készen áll.',
    hint: 'Ha az API-homokozó minden indulásakor szeretnél egy rövid készenléti kártyát látni, kapcsold be a Beállításokban ezt: „{setting}”.',
  },
  messages: {
    migrated:
      'Frissítve az 1.0-s verzióról. A beállításaid és az előnylista megmaradt, a régi makróid továbbra is működnek.',
    reconciled:
      'Szinkronizálva a térképpel: talált koncentráló tokenek: {added}, törölt régi bejegyzések: {dropped}.',
    settingChanged: '{setting}: mostantól {value}.',
    confirmReset:
      'Minden beállítást visszaállítasz az alapértékre, és törlöd az előnylistát? A térképen lévő koncentrációjelölők megmaradnak.',
    reset: 'A beállítások visszaálltak az alapértékre.',
    journal: 'Segédanyagok újraépítve: {help} és {deck}.',
  },
  notices: {
    started: '{name} mostantól erre koncentrál: {spell}.',
    startedNoSpell: '{name} mostantól koncentrál.',
    switched: '{name} már nem erre koncentrál: {old}, hanem erre: {spell}.',
    switchedNoSpell: '{name} mostantól koncentrál.',
    ended: '{name} már nem koncentrál erre: {spell}.',
    endedNoSpell: '{name} már nem koncentrál.',
    lost: '{name} koncentrációja megszakad: {spell}.',
    lostNoSpell: '{name} koncentrációja megszakad.',
    kept: '{name} tovább koncentrál erre: {spell}.',
    keptNoSpell: '{name} tovább koncentrál.',
    zeroHp: '{name} 0 életerőpontra esik, és megszakad a koncentrációja: {spell}.',
    zeroHpNoSpell: '{name} 0 életerőpontra esik, és megszakad a koncentrációja.',
    checkNeeded:
      '{name} csak sikeres Állóképesség-mentődobással ({dc}) tarthatja meg a koncentrációját.',
  },
  save: {
    dc: 'NF',
    dcValue: 'NF {dc}',
    modifier: 'Módosító',
    roll: 'Dobás',
    advantageRoll: '{first} és {second} (előny)',
    success: 'Siker',
    failure: 'Kudarc',
  },
  menu: {
    concentratingCount: 'Most koncentrál: {count}',
    settings: 'Beállítások',
    footer:
      'Írd be: {command}, hogy visszatérj ide. Minden gomb megtalálható a(z) „{deck}” segédanyagban is.',
  },
  status: {
    none: 'Senki sem koncentrál.',
  },
  advantage: {
    intro:
      'A Be értékre állított karakterek előnnyel dobják a koncentrációs mentődobásokat, mint a Harci varázsló adottsággal. Ez az automatikus mentődobásokra vonatkozik.',
    none: 'Ebben a játékban nincsenek karakterek.',
  },
  buttons: {
    roll: 'Dobás',
    advantage: 'Előny',
    status: 'Állapot',
    advantageMenu: 'Előnymenü',
    help: 'Súgó',
    reset: 'Visszaállítás',
    confirmReset: 'Beállítások visszaállítása',
    end: 'Vége',
    menu: 'Menü',
    concentrate: 'Koncentrálás erre…',
    toggle: 'Váltás',
    journal: 'Segédanyagok újraépítése',
    deck: 'Parancspult',
    hideReady: 'Elrejtés betöltéskor',
  },
  prompts: {
    spell: 'Varázslat',
  },
  values: {
    on: 'Be',
    off: 'Ki',
    bar: '{bar}. sáv',
    unnamed: 'Névtelen',
    sendTo: {
      everyone: 'Mindenki',
      character: 'Karakter',
      gm: 'KM',
    },
    supportMode: {
      basic: 'Alap',
      detailed: 'Részletes',
    },
  },
  settings: {
    language: {
      label: 'Nyelv',
      desc: 'A csevegőüzenetek és a segédanyagok nyelve.',
    },
    command: {
      label: 'Parancs',
      desc: 'A csevegőparancs „!” nélkül. Az 1.0-s verzió makrói a concentration parancsot használják.',
    },
    statusmarker: {
      label: 'Állapotjelölő',
      desc: 'A koncentrációt mutató tokenjelölő. Egyéni tokenjelölők is használhatók.',
    },
    bar: {
      label: 'ÉP-sáv',
      desc: 'Az életerőpontokat tartalmazó tokensáv. Az ezen elszenvedett sebzés koncentrációs mentődobást vált ki.',
    },
    send_reminder_to: {
      label: 'Emlékeztető címzettje',
      desc: 'Ki látja a koncentrációs üzeneteket és mentődobásokat: mindenki, a KM, vagy a karakter játékosai (a KM másolatot kap).',
    },
    auto_add_concentration_marker: {
      label: 'Automatikus jelölő',
      desc: 'Felteszi a jelölőt, amikor egy koncentrációs varázslatot karakterlapról használnak.',
      hint: 'D&D 5e 2014 (OGL) és 2024 karakterlapok.',
    },
    auto_roll_save: {
      label: 'Automatikus dobás',
      desc: 'Azonnal dob, amint egy koncentráló token sebzést szenved. Kikapcsolva az emlékeztetőn Dobás és Előny gomb van.',
    },
    show_roll_button: {
      label: 'Dobásgomb',
      desc: 'Dobás és Előny gombot tesz az emlékeztetőre, ha az Automatikus dobás ki van kapcsolva.',
    },
    end_at_zero: {
      label: 'Vége 0 ÉP-nál',
      desc: 'Mentődobás nélkül véget vet a koncentrációnak, ha a token 0 életerőpontra csökken.',
    },
    bonus_attribute: {
      label: 'Bónuszattribútum',
      desc: 'A karakterlap attribútuma, amely hozzáadódik a koncentrációs mentődobásokhoz. A constitution_save_mod a D&D 5e 2014 és 2024 lapokon működik.',
    },
    debug: {
      label: 'Hibakereső mód',
      desc: 'Jegyzeteket ír az API-konzolba a varázslatfelismerésről és a mentődobásokról, hibabejelentéshez.',
    },
    support_mode: {
      label: 'Támogatási mód',
      desc: 'Mennyit ír a Hibakereső mód: Alap (röviden) vagy Részletes.',
    },
    showReadyMessage: {
      label: 'Készenléti kártya betöltéskor',
      desc: 'Az API-homokozó minden indulásakor rövid kártyát suttog a KM-nek Menü, Súgó és Állapot gombokkal.',
    },
  },
  help: {
    menu: 'Kijelölés nélkül (KM): megnyitja a beállításokat. Kijelölt tokenekkel: elindítja vagy befejezi a koncentrációt.',
    toggle:
      'A kijelölt tokenek koncentrálni kezdenek egy varázslatra. Adj meg másik varázslatot a váltáshoz; futtasd újra a befejezéshez.',
    end: 'Befejezi a kijelölt tokenek koncentrációját.',
    status: 'Kilistázza, ki koncentrál, Vége gombokkal.',
    config: 'Módosít egy beállítást, például: config auto_roll_save|false.',
    advantageMenu: 'Válaszd ki, mely karakterek dobják előnnyel a koncentrációs mentődobást.',
    toggleAdvantage: 'Be- vagy kikapcsolja az előnyt egy karakternél.',
    roll: 'Mentődobás az emlékeztető Dobás vagy Előny gombjáról.',
    journal: 'Újraépíti a Súgó és a Parancspult segédanyagot.',
    reset: 'Minden beállítást visszaállít az alapértékre.',
    help: 'Megmutatja ezt a listát.',
    footer:
      'A teljes útmutató a(z) „{help}” segédanyagban van; a gombok a(z) „{deck}” segédanyagban.',
    playerFooter: 'Előbb jelöld ki a tokenedet.',
  },
  errors: {
    noSelection: 'Előbb jelölj ki egy tokent.',
    notYours: 'Csak az általad irányított tokenek koncentrációját módosíthatod.',
    gmOnly: 'Ezt a parancsot csak a KM használhatja.',
    notConcentrating: 'Ez a token nem koncentrál.',
    unknownSetting: 'Nincs „{key}” nevű beállítás.',
    badSettingValue: 'A(z) „{value}” nem érvényes érték ehhez: {key}.',
    rollExpired: 'Ez a gomb lejárt.',
    unknownCharacter: 'Ez a karakter már nem létezik.',
    internal: 'Valami hiba történt. A részletek az API-konzolban vannak.',
  },
  hints: {
    noSelection: 'Jelöld ki a varázslat használójának tokenjét, majd futtasd újra a parancsot.',
    rollExpired: 'A gombok egyszer és 10 percig működnek. Sebezd meg újra a tokent egy új gombért.',
    unknownSetting: 'Írd be a parancsot kijelölés nélkül a beállítások megtekintéséhez.',
  },
  warnings: {
    unknownMarker:
      'A(z) „{marker}” állapotjelölő nem tartozik a játék jelölői közé. Válassz másikat a beállításokban.',
  },
  deck: {
    subtitle: 'Parancspult',
    selected: 'Kijelölt tokenek',
    selectedDesc: 'Előbb jelöld ki a varázslat használójának tokenjét.',
    table: 'Az asztal',
    tableDesc: 'Ki koncentrál, és kinek van előnye a mentődobásokra.',
    tools: 'Eszközök',
    toolsDesc: 'Beállítások, a parancslista és a segédanyagok.',
    footer: 'A teljes útmutató a(z) „{help}” segédanyagban van.',
  },
  handout: {
    versionLabel: 'Verzió',
    subtitle: 'Koncentrációjelölők, emlékeztetők és mentődobások D&D 5e-hez',
    overview: {
      heading: 'Áttekintés',
      body: 'A Concentration nyilvántartja, ki melyik varázslatra koncentrál. Jelölőt tesz a varázslat használójának tokenjére, Állóképesség mentődobást dob (vagy kér), amikor a token sebzést szenved, és szól az asztalnak, amikor a koncentráció véget ér.',
    },
    quickStart: {
      heading: 'Gyors kezdés',
      steps: [
        'Jelöld ki a varázslat használójának tokenjét, és írd be: !concentration, utána a varázslatot, például !concentration Bless.',
        'Módosítsd a token életerőpontjait a sávja buborékában. A mentődobás NF 10 ellen megy, vagy a sebzés fele ellen, ha az a nagyobb.',
        'A koncentráció befejezéséhez futtasd újra ugyanazt a parancsot, vagy vedd le a jelölőt.',
        'Írd be a !concentration parancsot kijelölés nélkül a beállítások megnyitásához.',
      ],
    },
    concentrating: {
      heading: 'Koncentrálás',
      points: [
        'Másik varázslat megadása átváltja rá a koncentrációt, ahogy egy új koncentrációs varázslat használata is.',
        'Ha kézzel teszed fel a jelölőt egy tokenre, az varázslat nélküli koncentrációt indít; a levétele vagy a token törlése befejezi.',
        'Egy koncentráló karakter új, összekapcsolt tokenje megkapja a jelölőt, a beillesztett, jelölőt viselő tokent pedig követi a Mod.',
        'Egy karakter összekapcsolt ÉP-sávú tokenjei közösen koncentrálnak. A nem összekapcsolt tokenek, például egy lapról készült goblincsapat, külön-külön koncentrálnak.',
        'Mindenki üzenetet lát, amikor a koncentráció elindul, vált vagy véget ér, hacsak az Emlékeztető címzettje mást nem mond.',
      ],
    },
    saves: {
      heading: 'Koncentrációs mentődobások',
      points: [
        'Az NF 10 vagy az elszenvedett sebzés fele, amelyik nagyobb, legfeljebb NF 30.',
        'A módosító a karakterlapról jön, a Bónuszattribútum beállítás szerint; a hiányzó érték 0-nak számít.',
        'Az Automatikus dobás azonnal dob. Kikapcsolva az emlékeztetőn Dobás és Előny gomb van a játékosnak vagy a KM-nek.',
        'A sikertelen mentődobás véget vet a koncentrációnak. Ha a Vége 0 ÉP-nál be van kapcsolva, a 0 életerőpontra csökkenés mentődobás nélkül véget vet neki.',
        'Az Előnymenü előnyt ad egy karakternek az automatikus mentődobásokra, ahogy a Harci varázsló (War Caster) adottság.',
      ],
    },
    automatic: {
      heading: 'Karakterlapról használt varázslatok',
      points: [
        'Ha az Automatikus jelölő be van kapcsolva, a jelölő felkerül, amikor egy D&D 5e 2014 (OGL) vagy 2024 karakterlapról koncentrációs varázslatot használnak.',
        'A varázslat használójának tokenjei azon az oldalon kapnak jelölőt, amelyet éppen néz; ha ott nincs, akkor bármely oldalon.',
        'Csak a KM, egy másik Mod vagy a karakter valamelyik játékosa által küldött kártyák számítanak. Ugyanannak a varázslatnak az ismételt használata nem változtat semmin.',
        'Egy D&D 2024 kártya, amely csak a szövegében említi a koncentrációt, például a Harci varázsló adottság, indíthat koncentrációt, de varázslatot sosem vált le.',
        'A D&D 2024 lapokhoz Experimental API-szerver kellhet. Kapcsold be a Hibakereső módot, hogy lásd, miért ismerte fel (vagy nem) a varázslatot.',
      ],
    },
    players: {
      heading: 'Játékosok',
      points: [
        'A játékosok elindíthatják és befejezhetik az általuk irányított tokenek koncentrációját, és használhatják a Dobás és Előny gombokat a saját mentődobásaiknál.',
        'Ha az Emlékeztető címzettje értéke Karakter, az üzeneteket a karakter játékosai és a KM kapják suttogva.',
      ],
    },
    commands: {
      heading: 'Parancsok',
      intro: 'Más Modok, például a ScriptCards, szintén küldhetik ezeket a parancsokat.',
      colCommand: 'Parancs',
      colDesc: 'Mit csinál',
    },
    settings: {
      heading: 'Beállítások',
      intro:
        'A beállításokat a beállításkártya gombjaival vagy a config <key>|<value> paranccsal módosíthatod. Néhány a Mod oldalán is beállítható.',
      colKey: 'Kulcs',
      colName: 'Név',
      colDesc: 'Mit csinál',
    },
    upgrading: {
      heading: 'Frissítés az 1.0-s verzióról',
      points: [
        'A beállítások, az előnylista és minden parancs továbbra is működik.',
        'Az üzenetek már jelzik, mikor ér véget a koncentráció, és melyik varázslatra vonatkozott.',
        'A már jelölőt viselő tokeneket induláskor átveszi.',
      ],
    },
    troubleshooting: {
      heading: 'Hibaelhárítás',
      points: [
        'Nincs mentődobás, amikor csökken az ÉP: ellenőrizd, hogy a tokenen van-e jelölő, és hogy az ÉP-sáv az a sáv-e, amelyet módosítottál. A más Modokból, például az AlterBarsból érkező sebzést a parancsuk után 2 másodpercen belül észleli.',
        'A módosító 0: vesd össze a Bónuszattribútum beállítást a karakterlappal.',
        'A karakterlapról használt varázslatokat nem ismeri fel: kapcsold be a Hibakereső módot, használd újra a varázslatot, és olvasd el az API-konzolt.',
        'Két karakter neve azonos: a felismerés az első egyezést használja. Adj a karaktereknek egyedi nevet.',
      ],
    },
    languages: {
      heading: 'Nyelvek',
      body: 'A Concentration az alábbi nyelvekre van lefordítva. A Nyelv beállításban választhatsz.',
      colCode: 'Kód',
      colName: 'Nyelv',
      colNative: 'Eredeti név',
      switch: 'Kattints egy kódra az adott nyelvre váltáshoz.',
    },
    credits: {
      heading: 'Készítők',
      original: 'Eredeti Mod:',
      maintainer: 'Karbantartó:',
      support: 'Hibákat és ötleteket a Roll20 Mod fórumon vagy a GitHubon jelezhetsz.',
    },
    footer: 'Minden művelet gombja a(z) „{deck}” segédanyagban van.',
  },
};

export default TRANSLATION;
