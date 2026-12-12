const TRANSLATION = {
  titles: {
    menu: 'Nastavení soustředění',
    help: 'Příkazy soustředění',
    status: 'Kdo se soustředí?',
    advantage: 'Výhoda na záchranné hody na soustředění',
    reset: 'Obnovení výchozího nastavení',
    concentration: 'Soustředění',
    save: 'Záchranný hod na soustředění',
    check: 'Ověření soustředění',
  },
  welcome: {
    body: 'Concentration {version} je připraven. Pro začátek vyber žeton sesilatele a napiš {command} s názvem libovolného kouzla. Nastavení najdeš v nabídce.',
  },
  ready: {
    body: 'Concentration {version} je připraven.',
    hint: 'Chceš-li při každém spuštění sandboxu API vidět krátkou kartu připravenosti, zapni v Nastavení „{setting}“.',
  },
  messages: {
    migrated:
      'Aktualizováno z verze 1.0. Tvoje nastavení i seznam výhod zůstaly zachovány a stará makra dál fungují.',
    reconciled:
      'Synchronizováno s mapou: nalezené soustředící se žetony: {added}, odstraněné staré záznamy: {dropped}.',
    settingChanged: '{setting} je nyní {value}.',
    confirmReset:
      'Vrátit všechna nastavení na výchozí hodnoty a vymazat seznam výhod? Značky soustředění na mapě zůstanou.',
    reset: 'Nastavení byla vrácena na výchozí hodnoty.',
    journal: 'Materiály znovu vytvořeny: {help} a {deck}.',
  },
  notices: {
    started: '{name} se nyní soustředí na kouzlo {spell}.',
    startedNoSpell: '{name} se nyní soustředí.',
    switched:
      '{name} se přestává soustředit na kouzlo {old} a nyní se soustředí na kouzlo {spell}.',
    switchedNoSpell: '{name} se nyní soustředí.',
    ended: '{name} se už nesoustředí na kouzlo {spell}.',
    endedNoSpell: '{name} se už nesoustředí.',
    lost: '{name} ztrácí soustředění na kouzlo {spell}.',
    lostNoSpell: '{name} ztrácí soustředění.',
    kept: '{name} udržuje soustředění na kouzlo {spell}.',
    keptNoSpell: '{name} udržuje soustředění.',
    zeroHp: '{name} klesá na 0 životů a ztrácí soustředění na kouzlo {spell}.',
    zeroHpNoSpell: '{name} klesá na 0 životů a ztrácí soustředění.',
    checkNeeded: '{name} si musí hodit záchranný hod na Odolnost, aby udržel soustředění: {dc}.',
  },
  save: {
    dc: 'SO',
    dcValue: 'SO {dc}',
    modifier: 'Oprava',
    roll: 'Hod',
    advantageRoll: '{first} a {second} (výhoda)',
    success: 'Úspěch',
    failure: 'Neúspěch',
  },
  menu: {
    concentratingCount: 'Právě se soustředí: {count}',
    settings: 'Nastavení',
    footer: 'Napiš {command} a vrátíš se sem. Všechna tlačítka jsou i v materiálu „{deck}“.',
  },
  status: {
    none: 'Nikdo se nesoustředí.',
  },
  advantage: {
    intro:
      'Postavy nastavené na Zap. si házejí záchranné hody na soustředění s výhodou, jako s odborností Válečný sesilatel. Platí to pro automatické hody.',
    none: 'V této hře nejsou žádné postavy.',
  },
  buttons: {
    roll: 'Hodit',
    advantage: 'Výhoda',
    status: 'Stav',
    advantageMenu: 'Nabídka výhod',
    help: 'Nápověda',
    reset: 'Obnovit výchozí',
    confirmReset: 'Obnovit nastavení',
    end: 'Ukončit',
    menu: 'Nabídka',
    concentrate: 'Soustředit se na…',
    toggle: 'Přepnout',
    journal: 'Znovu vytvořit materiály',
    deck: 'Panel příkazů',
    hideReady: 'Skrýt při načtení',
  },
  prompts: {
    spell: 'Kouzlo',
  },
  values: {
    on: 'Zap.',
    off: 'Vyp.',
    bar: 'Lišta {bar}',
    unnamed: 'Bez jména',
    sendTo: {
      everyone: 'Všichni',
      character: 'Postava',
      gm: 'PJ',
    },
    supportMode: {
      basic: 'Základní',
      detailed: 'Podrobný',
    },
  },
  settings: {
    language: {
      label: 'Jazyk',
      desc: 'Jazyk zpráv v chatu a materiálů.',
    },
    command: {
      label: 'Příkaz',
      desc: 'Příkaz do chatu bez „!“. Makra z verze 1.0 používají concentration.',
    },
    statusmarker: {
      label: 'Značka stavu',
      desc: 'Značka žetonu, která ukazuje soustředění. Lze použít i vlastní značky.',
    },
    bar: {
      label: 'Lišta životů',
      desc: 'Lišta žetonu, ve které jsou životy. Zranění na ní vyžaduje záchranný hod na soustředění.',
    },
    send_reminder_to: {
      label: 'Posílat připomínky',
      desc: 'Kdo vidí zprávy a hody na soustředění: všichni, PJ, nebo hráči dané postavy (PJ dostane kopii).',
    },
    auto_add_concentration_marker: {
      label: 'Automatická značka',
      desc: 'Přidá značku, když je z deníku postavy sesláno kouzlo vyžadující soustředění.',
      hint: 'Deníky D&D 5e 2014 (OGL) a 2024.',
    },
    auto_roll_save: {
      label: 'Automatický hod',
      desc: 'Hodí záchranný hod hned, jak soustředící se žeton utrpí zranění. Když je vypnuto, má připomínka tlačítka Hodit a Výhoda.',
    },
    show_roll_button: {
      label: 'Tlačítko hodu',
      desc: 'Přidá do připomínky tlačítka Hodit a Výhoda, když je Automatický hod vypnutý.',
    },
    end_at_zero: {
      label: 'Konec při 0 životů',
      desc: 'Ukončí soustředění bez záchranného hodu, když žeton klesne na 0 životů.',
    },
    bonus_attribute: {
      label: 'Atribut bonusu',
      desc: 'Atribut z deníku postavy přičítaný k hodům na soustředění. constitution_save_mod funguje v denících D&D 5e 2014 i 2024.',
    },
    debug: {
      label: 'Ladicí režim',
      desc: 'Zapisuje do konzole API poznámky o rozpoznávání kouzel a hodech, pro žádosti o podporu.',
    },
    support_mode: {
      label: 'Režim podpory',
      desc: 'Kolik Ladicí režim zapisuje: Základní (stručně) nebo Podrobný.',
    },
    showReadyMessage: {
      label: 'Zobrazit zprávu o připravenosti při načtení',
      desc: 'Při každém spuštění sandboxu API pošle PJ šeptem krátkou kartu s tlačítky Nabídka, Nápověda a Stav.',
    },
  },
  help: {
    menu: 'Bez výběru (PJ): otevře nastavení. S vybranými žetony: zahájí nebo ukončí soustředění.',
    toggle:
      'Vybrané žetony se začnou soustředit na kouzlo. Uveď jiné kouzlo a soustředění se přepne; spusť znovu a skončí.',
    end: 'Ukončí soustředění vybraných žetonů.',
    status: 'Vypíše, kdo se soustředí, s tlačítky Ukončit.',
    config: 'Změní nastavení, například config auto_roll_save|false.',
    advantageMenu:
      'Umožní vybrat, které postavy si házejí záchranné hody na soustředění s výhodou.',
    toggleAdvantage: 'Zapne nebo vypne výhodu pro jednu postavu.',
    roll: 'Hodí záchranný hod z tlačítka Hodit nebo Výhoda v připomínce.',
    journal: 'Znovu vytvoří materiály Nápověda a Panel příkazů.',
    reset: 'Vrátí všechna nastavení na výchozí hodnoty.',
    help: 'Ukáže tento seznam.',
    footer: 'Úplný návod je v materiálu „{help}“; tlačítka jsou v materiálu „{deck}“.',
    playerFooter: 'Nejdřív vyber svůj žeton.',
  },
  errors: {
    noSelection: 'Nejdřív vyber žeton.',
    notYours: 'Soustředění můžeš měnit jen u žetonů, které ovládáš.',
    gmOnly: 'Tento příkaz může použít jen PJ.',
    notConcentrating: 'Tento žeton se nesoustředí.',
    unknownSetting: 'Nastavení „{key}“ neexistuje.',
    badSettingValue: '„{value}“ není platná hodnota pro {key}.',
    rollExpired: 'Platnost tohoto tlačítka vypršela.',
    unknownCharacter: 'Tato postava už neexistuje.',
    internal: 'Něco se pokazilo. Podrobnosti najdeš v konzoli API.',
  },
  hints: {
    noSelection: 'Vyber žeton sesilatele a spusť příkaz znovu.',
    rollExpired: 'Tlačítka fungují jednou a po dobu 10 minut. Pro nové znovu zraň žeton.',
    unknownSetting: 'Napiš příkaz bez výběru a uvidíš nastavení.',
  },
  warnings: {
    unknownMarker: 'Značka stavu „{marker}“ nepatří mezi značky této hry. Vyber jinou v nastavení.',
  },
  deck: {
    subtitle: 'Panel příkazů',
    selected: 'Vybrané žetony',
    selectedDesc: 'Nejdřív vyber žeton sesilatele.',
    table: 'U stolu',
    tableDesc: 'Kdo se soustředí a kdo má na záchranné hody výhodu.',
    tools: 'Nástroje',
    toolsDesc: 'Nastavení, seznam příkazů a materiály.',
    footer: 'Úplný návod je v materiálu „{help}“.',
  },
  handout: {
    versionLabel: 'Verze',
    subtitle: 'Značky soustředění, připomínky a záchranné hody pro D&D 5e',
    overview: {
      heading: 'Přehled',
      body: 'Concentration sleduje, kdo se soustředí na které kouzlo. Dá značku na žeton sesilatele, hodí (nebo si vyžádá) záchranný hod na Odolnost, když tento žeton utrpí zranění, a oznámí družině, když soustředění skončí.',
    },
    quickStart: {
      heading: 'Rychlý start',
      steps: [
        'Vyber žeton sesilatele a napiš !concentration a za ním kouzlo, například !concentration Bless.',
        'Změň životy žetonu v bublině jeho lišty. Záchranný hod se hází proti SO 10, nebo polovině zranění, je-li vyšší.',
        'Soustředění ukončíš stejným příkazem znovu, nebo sundáním značky.',
        'Napiš !concentration bez výběru a otevře se nastavení.',
      ],
    },
    concentrating: {
      heading: 'Soustředění',
      points: [
        'Když uvedeš jiné kouzlo, soustředění se přepne na něj, stejně jako při seslání nového kouzla vyžadujícího soustředění.',
        'Když na žeton ručně přidáš značku, soustředění začne bez kouzla; sundáním značky nebo smazáním žetonu skončí.',
        'Nový propojený žeton soustředící se postavy dostane značku a vložený žeton se značkou se začne sledovat.',
        'Žetony jedné postavy s propojenou lištou životů sdílejí soustředění. Nepropojené žetony, třeba smečka goblinů z jednoho deníku, se soustředí každý zvlášť.',
        'Když soustředění začne, přepne se nebo skončí, všichni uvidí zprávu, pokud Posílat připomínky neříká jinak.',
      ],
    },
    saves: {
      heading: 'Záchranné hody na soustředění',
      points: [
        'SO je 10, nebo polovina utrpěného zranění, podle toho, co je vyšší, nejvýše SO 30.',
        'Oprava se bere z deníku postavy podle nastavení Atribut bonusu; chybějící hodnota se počítá jako 0.',
        'Automatický hod hází okamžitě. Když je vypnutý, má připomínka tlačítka Hodit a Výhoda pro hráče nebo PJ.',
        'Neúspěšný záchranný hod ukončí soustředění. Je-li zapnuto Konec při 0 životů, soustředění skončí bez hodu, jakmile žeton klesne na 0 životů.',
        'Nabídka výhod dává postavě výhodu na automatické hody, stejně jako odbornost Válečný sesilatel.',
      ],
    },
    automatic: {
      heading: 'Kouzla seslaná z deníku',
      points: [
        'Když je zapnutá Automatická značka, žeton dostane značku, jakmile je z deníku D&D 5e 2014 (OGL) nebo 2024 sesláno kouzlo vyžadující soustředění.',
        'Označí se žetony sesilatele na stránce, kterou si prohlíží; když tam žádné nejsou, tak žetony na kterékoli stránce.',
        'Počítají se jen karty od PJ, jiného Modu nebo některého z hráčů postavy. Nové seslání stejného kouzla nic nemění.',
        'Karta D&D 2024, která soustředění jen zmiňuje v textu, třeba odbornost Válečný sesilatel, může zahájit soustředění, ale nikdy nenahradí kouzlo.',
        'Deníky D&D 2024 mohou vyžadovat API server Experimental. Zapni Ladicí režim a uvidíš, proč bylo či nebylo kouzlo rozpoznáno.',
      ],
    },
    players: {
      heading: 'Hráči',
      points: [
        'Hráči mohou zahájit a ukončit soustředění u žetonů, které ovládají, a používat tlačítka Hodit a Výhoda u svých záchranných hodů.',
        'Když je Posílat připomínky nastaveno na Postava, zprávy se šeptají hráčům postavy a PJ.',
      ],
    },
    commands: {
      heading: 'Příkazy',
      intro: 'Tyto příkazy mohou posílat i jiné Mody, například ScriptCards.',
      colCommand: 'Příkaz',
      colDesc: 'Co dělá',
    },
    settings: {
      heading: 'Nastavení',
      intro:
        'Nastavení změníš tlačítky na kartě nastavení nebo příkazem config <key>|<value>. Některá lze nastavit i na stránce Modu.',
      colKey: 'Klíč',
      colName: 'Název',
      colDesc: 'Co dělá',
    },
    upgrading: {
      heading: 'Přechod z verze 1.0',
      points: [
        'Nastavení, seznam výhod i všechny příkazy dál fungují.',
        'Zprávy teď oznamují, kdy soustředění skončí a na které kouzlo.',
        'Žetony, které už značku mají, se při spuštění převezmou.',
      ],
    },
    troubleshooting: {
      heading: 'Řešení problémů',
      points: [
        'Při poklesu životů se nehází: zkontroluj, že žeton má značku a že Lišta životů je ta lišta, kterou jsi změnil. Zranění z jiných Modů, například AlterBars, se zachytí do 2 sekund od jejich příkazu.',
        'Oprava je 0: porovnej nastavení Atribut bonusu s deníkem postavy.',
        'Kouzla seslaná z deníku se nerozpoznají: zapni Ladicí režim, sešli kouzlo znovu a přečti si konzoli API.',
        'Dvě postavy mají stejné jméno: rozpoznávání použije první shodu. Dej postavám jedinečná jména.',
      ],
    },
    languages: {
      heading: 'Jazyky',
      body: 'Concentration je přeložen do níže uvedených jazyků. Vyber jeden v nastavení Jazyk.',
      colCode: 'Kód',
      colName: 'Jazyk',
      colNative: 'Název v jazyce',
      switch: 'Kliknutím na kód přepneš na daný jazyk.',
    },
    credits: {
      heading: 'Poděkování',
      original: 'Původní Mod:',
      maintainer: 'Správce:',
      support: 'Chyby a nápady hlas na fóru Modů Roll20 nebo na GitHubu.',
    },
    footer: 'Tlačítka pro všechny akce jsou v materiálu „{deck}“.',
  },
};

export default TRANSLATION;
