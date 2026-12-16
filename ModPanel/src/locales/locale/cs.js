const TRANSLATION = {
  titles: {
    menu: 'ModPanel',
    settings: 'Nastavení ModPanel',
    help: 'Příkazy ModPanel',
    test: 'Testovací karty Mod Panel for Roll20',
    wizard: 'Průvodce nastavením',
    status: 'Stav družiny',
    note: 'Poznámka',
    publicCard: 'Veřejná zpráva',
    journal: 'Handouty',
  },
  welcome: {
    body: '**ModPanel {version}** je nainstalován. Je to doprovodný Mod k rozšíření prohlížeče Mod Panel for Roll20: pošli testovací karty a uvidíš, jak rozšíření přesouvá karty Modů z chatu do svého postranního panelu.',
  },
  ready: {
    body: '**ModPanel {version}** je připraven.',
    hint: 'Chceš-li při každém spuštění API sandboxu vidět krátkou kartu, zapni v Nastavení „{setting}“.',
  },
  menu: {
    body: 'Pošli testovací karty a vyzkoušej rozšíření Mod Panel for Roll20, nebo otevři handout Nápověda a zjisti, co dělá a jak ho mohou využít jiné Mody.',
  },
  test: {
    intro:
      'Každé tlačítko pošle jeden druh karty. S rozšířením se označené karty přesunou do jeho panelu; bez něj zůstanou v chatu.',
    wizardStep: 'Krok {step} z {steps}: {text}',
    wizardSize: 'vyber velikost.',
    wizardColour: 'vyber barvu.',
    wizardConfirm: 'potvrď.',
    wizardKeyNote: 'Všechny kroky mají stejný klíč, takže každý nahradí ten předchozí.',
    wizardDone: '**Hotovo.** Všechny tři kroky jsou dokončeny.',
    wizardCancelled: 'Zrušeno.',
    status: 'Ukázkové životy: **{value}** z {max} (obnoveno {count}×).',
    statusNote: 'Tato karta má klíč, takže ji Obnovit v panelu nahradí.',
    note: 'Poznámka {count}: poznámky nemají klíč, takže se skládají na sebe.',
    plainFirst:
      'Obyčejný šepot A, bez značky. Rozšíření ho přesune jako kartu od Modu, pokud „{sender}“ není v jeho seznamu odesílatelů, kteří se nikdy nepřesouvají.',
    plainSecond: 'Obyčejný šepot B, od stejného odesílatele, takže Roll20 jméno vynechá.',
    publicBody: 'Veřejná zpráva poslaná všem bez značky. Rozšíření ji nikdy nepřesune.',
  },
  buttons: {
    menu: 'Nabídka',
    test: 'Testovací karty',
    help: 'Nápověda',
    settings: 'Nastavení',
    hideReady: 'Skrýt při načtení',
    wizard: 'Průvodce',
    status: 'Stav',
    note: 'Poznámka',
    plain: 'Obyčejné šepoty',
    public: 'Veřejná zpráva',
    small: 'Malá',
    large: 'Velká',
    red: 'Červená',
    blue: 'Modrá',
    confirm: 'Potvrdit',
    cancel: 'Zrušit',
    startAgain: 'Začít znovu',
    refresh: 'Obnovit',
  },
  values: {
    on: 'Zapnuto',
    off: 'Vypnuto',
  },
  settings: {
    language: {
      label: 'Jazyk',
      desc: 'Jazyk karet a handoutu Nápověda.',
    },
    allowPlayerTest: {
      label: 'Hráči mohou posílat testovací karty',
      desc: 'Hráči si mohou posílat testovací karty sami sobě. Když je vypnuto, může to jen GM.',
    },
    showReadyMessage: {
      label: 'Zobrazit úvodní zprávu při načtení',
      desc: 'Při každém spuštění API sandboxu pošle GM šepotem krátkou kartu s tlačítky Nabídka, Nápověda a Nastavení.',
    },
  },
  help: {
    menu: 'Otevře nabídku.',
    test: 'Otevře nabídku testovacích karet.',
    testParts:
      'Pošle jednu testovací kartu: průvodce, stavovou kartu, poznámku, dva obyčejné šepoty nebo veřejnou zprávu.',
    set: 'Otevře nastavení, nebo jedno změní.',
    journal: 'Znovu sestaví handout Nápověda.',
    help: 'Zobrazí tento seznam příkazů.',
    handout: 'Úplný návod je v handoutu {handout}.',
  },
  journal: {
    rebuilt: 'Handout Nápověda byl znovu sestaven.',
  },
  errors: {
    gmOnly: 'Tento příkaz ModPanel může použít jen GM.',
    playerTestOff: 'GM hráčům nepovolil posílat testovací karty.',
    unknownCommand: 'Neznámý příkaz ModPanel: {command}',
    badSetting: '{key} nelze nastavit na „{value}“.',
    badSettingHint: 'Otevři nastavení pomocí !modpanel set a použij tlačítka.',
    internal: 'V ModPanel se něco pokazilo. Podrobnosti najdeš v konzoli API.',
  },
  handout: {
    subtitle: 'Doprovodný Mod k rozšíření prohlížeče Mod Panel for Roll20',
    versionLabel: 'Verze',
    overview: {
      heading: 'Co to je',
      body: 'Mod Panel for Roll20 je rozšíření prohlížeče, které přesouvá karty Modů (nabídky, dotazy, průvodce a stavové karty) z chatu do postranního panelu, takže chat zůstane hráčům. Přesouvá karty, které pro něj nějaký Mod označí, karty, které pošeptá libovolný Mod, a karty od odesílatelů, které uvedeš; veřejné zprávy a vše ostatní zůstávají v chatu.',
      unchanged:
        'Mění jen to, co zobrazuje tvůj vlastní prohlížeč. Ze hry ani z jejího archivu chatu se nic neodstraní. Bez rozšíření, nebo když je vypnuté, chat zobrazuje každou kartu přesně jako dřív, takže u jednoho stolu mohou být hráči, kteří ho používají, i ti, kteří ne.',
    },
    install: {
      heading: 'Instalace rozšíření',
      stores:
        'Odkazy na Chrome Web Store, Microsoft Edge Add-ons a Firefox Add-ons sem přibudou, až bude rozšíření zveřejněno. Do té doby ho načti rozbalené:',
      steps: [
        'Otevři stránku rozšíření v prohlížeči (chrome://extensions v Chrome, edge://extensions v Edge).',
        'Zapni Režim pro vývojáře.',
        'Klikni na Načíst rozbalené a vyber složku rozšíření.',
        'Otevři nebo znovu načti svou hru v Roll20. Panel se objeví vedle chatu.',
      ],
      firefox:
        'Ve Firefoxu otevři about:debugging#/runtime/this-firefox, klikni na Load Temporary Add-on (načíst dočasný doplněk) a vyber soubor manifest.json ve složce rozšíření. Vydrží do zavření Firefoxu.',
      mod: 'Tento Mod je volitelný: rozšíření funguje i bez něj. Nainstaluj ho, abys měl testovací karty a tento návod a aby jiné Mody mohly své karty označovat přes jeho API.',
    },
    using: {
      heading: 'Používání panelu',
      points: [
        'Každý si rozšíření instaluje sám: GM i každý hráč vidí jen karty, které jim byly pošeptány.',
        'Panel se řídí světlým nebo tmavým motivem Roll20, nebo si jeden z nich můžeš v nastavení (⚙) napevno zvolit.',
        'V nastavení si vyber plovoucí okno, nebo levý postranní panel. Plovoucí okno přetáhneš za záhlaví a jeho velikost změníš za roh. Levý postranní panel je u levého okraje obrazovky a posune panel nástrojů Roll20 doprava.',
        '⧉ otevře panel ve vlastním okně, například na druhém monitoru. Panel vrátíš zavřením tohoto okna nebo dalším kliknutím na ⧉.',
        'Rozbalovací nabídka nahoře ukazuje karty všech Modů, nebo jen těch, které zaškrtneš.',
        'Tlačítka v panelu fungují stejně jako v chatu: kliknutí spustí příkaz Modu tvým jménem.',
        '× na kartě ji zavře; × v záhlaví Modu vyčistí daný Mod. – sbalí plovoucí okno do záhlaví; « sbalí levý postranní panel do úzkého pruhu. Dokud je sbalený, nové karty se počítají.',
        'Move cards from any Mod v nastavení (⚙) je zpočátku zapnuté: každá karta, kterou Mod pošeptá, se přesune do panelu, i od Modů, které své karty neoznačují. Pod ním uveď odesílatele, jejichž karty se mají přesouvat vždy, a odesílatele, jejichž karty se nemají přesouvat nikdy.',
        'Zruš zaškrtnutí Move Mod cards out of chat a všechny karty se najednou vrátí do chatu, například když tě podpora Roll20 požádá o vypnutí rozšíření.',
        'Po znovunačtení se panel sestaví z historie chatu. Karty poslané s noarchive v této historii nejsou, takže zmizí, stejně jako z chatu.',
      ],
    },
    testing: {
      heading: 'Testovací karty',
      intro:
        'Napiš !modpanel test, nebo klikni v nabídce na Testovací karty. Karty se pošeptají tomu, kdo o ně požádá (i hráčům, pokud to GM povolí):',
      points: [
        'Průvodce: tři kroky se společným klíčem, takže panel ukazuje jen aktuální krok. Zrušit ho ukončí.',
        'Stav: karta s klíčem, kterou Obnovit nahradí na místě.',
        'Poznámka: poznámky nemají klíč, takže se skládají na sebe.',
        'Obyčejné šepoty: dva neoznačené šepoty od druhého odesílatele, na vyzkoušení nastavení pro libovolný Mod a seznamů odesílatelů.',
        'Veřejná zpráva: poslaná všem, takže vždy zůstane v chatu.',
      ],
    },
    authors: {
      heading: 'Pro autory Modů',
      intro: 'Chceš-li poslat kartu do panelu, vlož kamkoli do karty skrytý značkovací span:',
      points: [
        'mod seskupuje tvé karty v panelu. Používej jen písmena, číslice, - a _.',
        'key je volitelný. Nová karta se stejným mod a key nahradí tu předchozí, takže průvodce ukazuje jen aktuální krok. Karty bez key se skládají na sebe.',
        'title je volitelný a zobrazí se v záhlaví karty. Nesmí obsahovat |.',
        'Bez rozšíření je span neviditelný, protože Roll20 zachovává spany s display:none, takže chat zobrazí kartu jako obvykle.',
        'Nikdy do HTML karty nedávej dvojité hranaté závorky (vložený hod): Roll20 je hodí a chybný hod může zablokovat API sandbox.',
        'Dvojice hvězdiček v chatu udělá z textu kurzívu. Pro doslovnou hvězdičku pošli &#42;.',
      ],
      apiIntro:
        'S nainstalovaným ModPanel použij ModPanel.tag(mod, key, title). Vyčistí mod a key, odstraní | z title, escapuje ho a vrátí span:',
      fallbackIntro:
        'Aby tvůj Mod fungoval i bez ModPanel, zkopíruj do něj tuto pomocnou funkci. Bez ModPanel zapíše span sama, takže dodržuj u hodnot výše uvedená pravidla:',
    },
    privacy: {
      heading: 'Soukromí',
      body: 'Nedávej do karet tajemství. Karta v panelu není o nic soukromější než šepot v chatu.',
    },
    commands: {
      heading: 'Příkazy',
      intro:
        'Hráči mohou používat jen testovací karty, a to jen tehdy, když to GM povolí. Všechny ostatní příkazy jsou pro GM.',
      colCommand: 'Příkaz',
      colDesc: 'Co dělá',
    },
    settings: {
      heading: 'Nastavení',
      intro: 'Měň je pomocí !modpanel set, nebo na stránce Modu na obrazovce API Scripts.',
      colKey: 'Nastavení',
      colName: 'Název',
      colDesc: 'Co dělá',
    },
    languages: {
      heading: 'Jazyky',
      body: 'Karty i tento handout jsou k dispozici ve 24 jazycích.',
      switch: 'Kliknutím na kód přepneš na daný jazyk.',
      colCode: 'Kód',
      colName: 'Jazyk',
      colNative: 'Původní název',
    },
    credits: {
      heading: 'Autoři',
      maintainer: 'Napsal',
    },
    footer: 'Napiš !modpanel pro nabídku.',
  },
};

export default TRANSLATION;
