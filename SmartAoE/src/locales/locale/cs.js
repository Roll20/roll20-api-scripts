// Czech text for SmartAoE (translated from en-US).
const TRANSLATION = {
  titles: {
    menu: 'SmartAoE',
    settings: 'Nastavení SmartAoE',
    spells: 'Šablony kouzel',
    spell: '{name}',
    macro: 'Makro šablon kouzel',
    evasion: 'Uhýbání',
    removed: 'Žetony s 0 životy',
  },
  welcome: {
    body: '**SmartAoE {version}** je připraven. Vyber žeton sesilatele a zvol šablonu kouzla, nebo otevři podklad s nápovědou, kde najdeš všechny možnosti.',
  },
  ready: {
    body: '**SmartAoE {version}** je připraven.',
    hint: 'Chceš-li při každém spuštění API sandboxu vidět krátkou kartu připravenosti, zapni v Nastavení „{setting}“.',
  },
  buttons: {
    menu: 'Menu',
    help: 'Nápověda',
    settings: 'Nastavení',
    hideReady: 'Skrýt při načtení',
    spells: 'Šablony kouzel',
    generator: 'Menu tvarů',
    macro: 'Vytvořit makro',
    clearCache: 'Smazat vazby AoE',
    allBooks: 'Všechny knihy',
    rules2014: 'Seznam 2014',
    rules2024: 'Seznam 2024',
    applyAll: 'Použít vše',
    apply: 'Použít',
    undo: 'Vzít zpět',
    undoAll: 'Vzít zpět vše',
    delete: 'Smazat',
    deleteAll: 'Smazat všechny',
    bringBack: 'Vrátit',
    bringAllBack: 'Vrátit všechny',
    evasion: 'Uhýbání',
    giveBackSlot: 'Vrátit pozici',
    giveBack: 'Vrátit',
  },
  values: {
    on: 'Zap.',
    off: 'Vyp.',
    none: 'Žádné',
  },
  menu: {
    body: 'Nejdřív vyber žeton sesilatele a pak zvol, co nakreslit.',
    tools: 'Nástroje',
    clearConfirm: 'Napiš YES, chceš-li zapomenout všechny vazby AoE',
  },
  shapesMenu: {
    body: 'Nejdřív vyber žeton sesilatele a pak zvol tvar a velikost.',
    atRange: 'Na dálku',
    fromCaster: 'Od sesilatele',
    square: 'Čtverec / krychle',
    circle: 'Kruh / koule',
    pfCircle: 'PF kruh / koule',
    line: 'Čára',
    cone: 'Kužel (zeptá se na úhel)',
    cone5e: 'Kužel 5e',
    conePF: 'Kužel PF',
    variable: 'Vlastní',
    size: '{size} stop',
  },
  settings: {
    language: {
      label: 'Jazyk',
      desc: 'Jazyk nabídek, zpráv, karet v chatu a podkladu s nápovědou.',
    },
    spellRules: {
      label: 'Pravidla kouzel',
      desc: 'Kterou Příručku hráče šablony kouzel následují: seznam kouzel, změněné velikosti a pravidlo mřížky (2024: pole se počítá, když je pokryto aspoň z poloviny; 2014: toto pravidlo jen u kruhových oblastí).',
      options: {
        2014: 'Pravidla 2014',
        2024: 'Pravidla 2024',
      },
    },
    spellSlots: {
      label: 'Pozice kouzel',
      desc: 'Zeptat se, kterou pozici kouzla utratit, když se kouzlo vybere z nabídky šablon, a odškrtnout ji v deníku sesilatele (deníky D&D 5e). „Bez pozice“ neutratí nic. Napsaný příkaz utratí pozici jen s --slot.',
    },
    showReadyMessage: {
      label: 'Zobrazit zprávu o připravenosti při načtení',
      desc: 'Pošeptá PJ krátkou kartu s tlačítky Menu, Nápověda a Nastavení při každém spuštění API sandboxu.',
    },
    controlTokColor: {
      label: 'Barva ovládacího žetonu',
      desc: 'Barva vlastního ovládacího žetonu SmartAoE (zaměřovače), aby byl vidět na mapách a oblastech. Výchozí ponechá obrázek postavy AoEControlToken.',
      options: {
        default: 'Výchozí',
        red: 'Červená',
        blue: 'Modrá',
        cyan: 'Azurová',
        green: 'Zelená',
        yellow: 'Žlutá',
        orange: 'Oranžová',
        purple: 'Fialová',
        pink: 'Růžová',
        white: 'Bílá',
        black: 'Černá',
      },
    },
    aoeLayer: {
      label: 'Vrstva AoE',
      desc: 'Vrstva, na kterou se oblasti kreslí. Automaticky znamená vrstvu mapy ve hrách Jumpgate, aby pole nezakrývala žetony, a vrstvu žetonů ve hrách Legacy. Popředí (jen Jumpgate) je nad žetony. Roll20 ji zprůhlední každému, kdo pod ní má vlastní žeton.',
      options: {
        auto: 'Automaticky',
        map: 'Mapa',
        tokens: 'Žetony',
        foreground: 'Popředí',
      },
    },
    resultsTo: {
      label: 'Komu se zobrazí výsledky',
      desc: 'Kdo uvidí kartu s výsledky, tedy záchranné hody, zranění a tlačítka Použít. Volba „Jen PJ“ to všechno před hráči skryje; nemohou pak používat ani její tlačítka. --whisperAll to určí pro jedno AoE.',
      options: {
        everyone: 'Všichni',
        caster: 'Hráč sesilatele',
        gm: 'Jen PJ',
      },
    },
    damageTo: {
      label: 'Komu použít zranění',
      desc: 'Čí životy mění Použít vše a --autoApply, u zranění i léčení. Při volbě „Jen NPC“ si postavy hráčů dál hází záchranné hody a dostávají značky, ale jejich zranění čeká na vlastní tlačítko Použít, takže si ho hráči mohou odečíst sami. --damageTo to určí pro jedno AoE.',
      options: {
        everyone: 'Všichni',
        npcs: 'Jen NPC',
      },
    },
    useTokenMod: {
      label: 'Zranění přes TokenMod',
      desc: 'Použít zranění, léčení a značky příkazem !token-mod, aby je viděly Mody, které poslouchají jen TokenMod, například spouštěč change:graphic ve ScriptCards. Vyžaduje Mod TokenMod. Pokud to nepotřebuješ, nech vypnuté.',
    },
    defaultParameters: {
      label: 'Výchozí parametry',
      hint: 'vymažeš je zadáním none',
      desc: 'Parametry přidávané ke každé šabloně kouzla a ke každému tlačítku menu tvarů, například --aoeLayer|map. Mají přednost před parametry samotné šablony; parametry, které napíšeš do příkazu, mají přednost před nimi.',
    },
  },
  spells: {
    intro:
      'Vyber žeton sesilatele a klikni na kouzlo. Kouzla označená ⟳ trvají: spouštěj je pro tvora pomocí Trigger-Target.',
    listFor: 'Zobrazeno: {list}.',
    lists: {
      2014: 'Příručka hráče 2014 a Tasha’s',
      2024: 'Příručka hráče 2024 a Tasha’s',
      all: 'všechny knihy',
    },
    extra: 'Záchranný hod, zranění a značky přidáš, když za název napíšeš --parameters, například: {example}',
    unknown: 'Šablona kouzla „{name}“ neexistuje. Otevři menu šablon kouzel a podívej se na seznam.',
    macroMade: 'Makro {macro} je připraveno: otevírá menu šablon kouzel. Zaškrtni u makra „In Bar“, aby se zobrazilo.',
    macroUpdated: 'Makro {macro} bylo aktualizováno.',
    shapes: {
      sphere: 'poloměr {size} stop',
      cube: 'krychle {size} stop',
      cone: 'kužel {size} stop',
      line: 'čára {size} stop',
      wideLine: 'čára {size} stop, šířka {width} stop',
      emanation: '{size} stop kolem sesilatele',
    },
    books: {
      2014: 'PHB 2014',
      2024: 'PHB 2024',
      tce: 'Tasha’s',
    },
  },
  slots: {
    question: 'Pozice kouzla pro {name}',
    level: 'Úroveň {level}',
    slots: 'Pozice {level}. úrovně',
    none: 'Bez pozice',
  },
  evasion: {
    evasion: 'Uhýbání',
    improved: 'Zdokonalené uhýbání',
    none: 'Žádné',
    follow: 'Stejně jako postava',
    blocked: '{name} nedostupné: {condition}',
    select: 'Vyber jeden nebo více žetonů a spusť to znovu, abys jim nastavil Uhýbání.',
    has: '{name}: {value}',
    fromToken: '{name}: {value} (tento žeton)',
    fromCharacter: '{name}: {value} (podle postavy)',
    fromMarker: '{name}: {value} (podle značky)',
    character: 'Všechny žetony postavy',
    token: 'Jen vybrané žetony',
    marker: 'Značky žetonů',
    markerNote: 'Žeton s některou z těchto značek má Uhýbání, dokud na něm značka je.',
    markerQuery: 'Název značky žetonu',
    markerClear: 'Zapomenout {marker}',
    rules:
      'Platí pro záchranné hody na Obratnost (D&D 5e) a na Reflex (Pathfinder 1e) proti AoE, které při úspěchu udělí poloviční zranění.',
    noMarker: 'V této hře není žádná značka žetonu s názvem „{marker}“.',
    badCommand: 'Kdo má Uhýbání, nastavíš tlačítky na kartě Uhýbání.',
  },
  removed: {
    body: 'Tyto žetony klesly na 0 životů. Teď jsou úplně vespod ve vrstvě mapy a nic se nesmaže, dokud se nerozhodneš.',
    all: 'Všechny',
    unnamed: 'Nepojmenovaný žeton',
    none: 'Na smazání nečekají žádné žetony.',
    notWaiting: 'Tyto žetony už nečekají: byly dříve smazány nebo vráceny.',
    deleted: 'Smazáno: {names}',
    restored: 'Vráceno: {names}',
  },
  messages: {
    noForeground: 'Vrstvu popředí mají jen hry Jumpgate, proto se AoE kreslí na vrstvu mapy.',
    helpLink: 'Otevřít podklad s nápovědou SmartAoE',
    helpMissing: 'Podklad s nápovědou se nepodařilo vytvořit; viz konzole API.',
    cacheCleared:
      'Mezipaměť SmartAoE byla vymazána a všechny AoE byly odpojeny. AoE, které zůstaly na mapě, je třeba smazat ručně.',
    characterMade: 'SmartAoE vytvořil postavu {name} (výchozí žeton a schopnosti), která slouží jako ovládací žeton.',
    macroMade: 'SmartAoE vytvořil sběrné makro {name}. Možná budeš chtít jeho volby zúžit pro svůj herní systém.',
    macroFailed: 'SmartAoE nemohl vytvořit sběrné makro {name}.',
    damageApplied: '{name}: uděleno zranění {amount}',
    healed: '{name}: vyléčeno {amount}',
    healedMax: '{name}: vyléčeno {amount} (na maximum)',
    undone: 'Vzato zpět: {name}',
    tokenGone: '{name} už není na mapě',
    alreadyApplied: 'To už bylo použito. Chceš-li to použít znovu, klikni nejdřív na „Vzít zpět“.',
    nothingToUndo: 'Tady už není co vzít zpět.',
    damageSet: '{name}: zranění {amount}, připraveno k použití',
    heldDamage: '{name}: zranění {amount}, nepoužito (postava hráče)',
    heldHealing: '{name}: léčení {amount}, nepoužito (postava hráče)',
    leftOut: '{name}: cíl se při „Použít vše“ vynechá',
    resourceSpentUp: '{alias}: použito {cost}. Nyní použito {value} z {limit}.',
    resourceSpentDown: '{alias} sníženo o {cost}. Současná hodnota = {value}',
    notTriggered: '{alias}: {cost} použito na oblast, která byla odstraněna před spuštěním.',
    gaveBack: '{alias}: {cost} vráceno.',
    nothingToGiveBack: '{alias}: není co vrátit, protože už žádná není použitá.',
    coneWidth: 'Šířku kuželu nebylo možné zjistit, proto je použit kužel 90°.',
    coneFloat:
      'Kužel začíná u sesilatele a nemůže být plovoucí, proto je použit kužel 90°. Pro kužel D&D 5e použij --aoeType|5econe.',
    playerColour: 'Barvu hráče pro {key} nebylo možné použít, proto je použita výchozí barva.',
    gridlessUnits:
      'Jednotky „u“ na mapě bez mřížky: poloměr se počítá v pixelech a nejspíš bude mnohem menší, než čekáš.',
    moveFirst: 'Než AoE spustíš, posuň jeho ovládací žeton, aby se oblast nakreslila.',
  },
  errors: {
    gmOnly: 'To může udělat jen PJ.',
    badSetting: '„{value}“ není hodnota pro nastavení {key}.',
    badSettingHint: 'Otevři Nastavení a vyber hodnotu ze seznamu.',
    casterOnly: 'To může udělat jen PJ a hráč, který toto AoE seslal.',
    cardGone:
      'Tato karta je příliš stará a nelze ji použít. SmartAoE uchovává jen výsledky posledních karet (nejvýše {count}).',
    undoFirst: '{name}: zranění už bylo použito. Než ho změníš, vezmi ho zpět.',
    damageNumber: '„{value}“ není celé číslo. Napiš zranění, záporné číslo pro léčení, nebo x pro vynechání cíle.',
    defaultRolls:
      'Výchozí parametry nemohou obsahovat vložené hody, protože by se hodily jen jednou. Zapiš hod jako <<8d6>> místo [[8d6]].',
    noShape: 'To není tvar. Vyber si z menu tvarů.',
    imageShape: 'Obrázek mohou zobrazit jen kruhy a čtverce. U ostatních tvarů --aoeImage vynech.',
    imageSource:
      'Roll20 tento obrázek nemůže použít. --aoeImage potřebuje adresu obrázku z tvé knihovny Roll20, která začíná na https://files.d20.io/images/.',
    saveType: 'Neznámá hodnota --saveType. Použij dex, ref nebo other.',
    selectToken: 'Pro pokračování vyber žeton nebo zadej id žetonu.',
    selectCaster: 'Vyber žeton sesilatele, nebo zadej jeho id pomocí --selectedID.',
    selectTokenToPing: 'Vyber žeton nebo zadej jeho id, abys ho označil na mapě.',
    selectTokenToRotate: 'Pro pokračování vyber žeton.',
    selectControlToken: 'Vyber ovládací žeton AoE (nebo jeho sesilatele), který chceš spustit, nebo zadej id žetonu.',
    notAnAoE: 'Tento žeton nepatří k žádnému SmartAoE. Vyber ovládací žeton AoE (nebo jeho sesilatele).',
    noToken: 'Žeton s id {id} neexistuje.',
    noTokenMaybeDeleted: 'Žeton s id {id} neexistuje. Možná byl smazán, nebo je id špatně.',
    apiNeedsIds: 'Když SmartAoE volá jiný Mod, musí předat --selectedID i --playerID.',
    apiNoPlayer:
      'AoE nebylo vytvořeno: žádný hráč nemá id „{id}“, které jiný Mod předal jako --playerID. {sample} z CRL je prázdné, když hod provedl Mod, a ne hráč.',
    alreadyPlaced: 'Toto tlačítko už není dostupné: AoE z tohoto hodu už bylo umístěno.',
    once: '--once potřebuje id, které je pro každý hod nové, například {sample} z CRL 2.4.0 nebo novějšího.',
    noOrigin:
      'Sesilatele z --selectedID se nepodařilo najít. Pokud bylo předáno id postavy, zkontroluj, na které stránce je pruh hráčů.',
    manyTokens: '{name}: počet žetonů na stránce je {count}. Vyber ten, který sesílá, a zkus to znovu.',
    saveDC:
      '--dc je prázdné, 0 nebo to není číslo, takže záchranný hod nelze hodit. Napiš číslo, součet jako 13+4 nebo název hodnoty z deníku sesilatele, např. --dc|spell_save_dc.',
    saveDCSheet:
      '{caster}: SO záchranného hodu se nepodařilo načíst. Hodnota „{name}“ v deníku postavy chybí, je prázdná nebo 0. Vyber sesilatele, který tuto hodnotu má, nebo zadej SO jako číslo.',
    resourceMissing: 'Zdroj „{name}“ nebyl nalezen.',
    resourceNotNumber: 'Současná hodnota {name} není číslo ({value}).',
    resourceLimit: 'Limit pro {alias} („{limit}“) nebyl nalezen nebo není číslo{shown}.',
    resourceWrite:
      '{alias} („{name}“) se na deníku postavy nepodařilo aktualizovat, proto AoE nebylo vytvořeno. Deník možná Modům změnu nedovolí.',
    giveBackWrite: 'Nepodařilo se vrátit {alias} ("{name}"). Deník možná nedovoluje Modům změnu.',
    giveBackGone: 'Není co vrátit: už to bylo vráceno, nebo je zpráva příliš stará.',
    slotLevel: 'Pro {name} napiš --slot|{level} až --slot|9, --slot|ask pro dotaz, nebo --slot|none.',
    slotNotUsed: '{name} zde nepoužívá pozici kouzla. Pro cokoli jiného, co stojí, použij --resource.',
    slotGone: 'Ta otázka je příliš stará, nebo už její oblast byla umístěna. Vyber kouzlo znovu.',
    noTokenMod:
      '„Zranění přes TokenMod“ je zapnuté, ale TokenMod není nainstalovaný, takže zranění použije přímo SmartAoE. Nainstaluj TokenMod, nebo nastavení vypni.',
    tokenModSilent:
      'TokenMod neodpověděl, takže zranění použil přímo SmartAoE. Zkontroluj, že TokenMod běží, nebo vypni „Zranění přes TokenMod“.',
    tokenModLoop:
      '{name} se za minutu změnil více než 10krát, takže spouštěč možná spouští sám sebe. SmartAoE použil poslední změnu bez TokenModu, aby to zastavil.',
    notEnoughUp: 'Nedostatek {alias}! Použito {alias} = {current} z {limit}, cena = {cost}',
    notEnoughDown: 'Nedostatek {alias}! Současně {alias} = {current}, cena = {cost}',
    createFailed: 'Roll20 nemohl vytvořit kresbu AoE, proto AoE nebylo vytvořeno.',
    offMap: 'Zadaný --offset by umístil ovládací žeton mimo mapu.',
    size: 'Zapiš --size jako celou šířku kruhu nebo čtverce, například --size|5ft. Pro jiné tvary použij --radius.',
    selfShape:
      'Jen plovoucí kruh nebo čtverec s pevným poloměrem může použít --controlTokName|self (například --aoeType|circle, float s --radius|15ft).',
    controlTokColor: '--controlTokColor potřebuje jednu z těchto barev: {colours}.',
    noControlCharacter: 'Postava „{name}“ musí být v Journalu a mít výchozí žeton.',
    noDefaultToken: 'Postava „{name}“ nemá výchozí žeton, proto AoE nebylo možné vytvořit.',
    remakeCharacter:
      'Nejrychlejší oprava je tuto postavu smazat nebo přejmenovat a pak restartovat API sandbox: SmartAoE vytvoří novou i s žetonem a schopnostmi.',
    setDefaultToken:
      'Chceš-li postavě nastavit výchozí žeton ručně, umísti žeton na mapu a vyber ho, pak uprav postavu a nastav vybraný žeton jako její výchozí.',
    gmToldNoToken: 'AoE nebylo možné vytvořit: postava „{name}“ nemá výchozí žeton. PJ dostal pokyny, jak to opravit.',
    noControlSide: 'Ovládací žeton nemá stranu {side} (má jich {count}).',
    noImage: 'Obrázek výchozího žetonu postavy {name} nebyl nalezen. Obrázek musí být nahraný do tvé knihovny Roll20.',
    unexpected: 'Něco se pokazilo: {message}',
    rollsFailed: 'Při zpracování hodů se něco pokazilo. Roll20 hlásí: {message}',
    jukebox: 'V této hře není žádná skladba jukeboxu s názvem {name}.',
    offsetNotNumber: '--offset není číslo. Zapiš ho jako --offset|x,y v polích.',
    offsetRange: '--offset je příliš daleko. Zapiš ho jako --offset|x,y v polích (nejvýše 50).',
    resourceCost: 'Cena --resource není číslo ({value}).',
    turnValue: 'Hodnota --turnorder není číslo, proto je použita 0.',
    turnFormula: 'Vzorec --turnorder není číslo, proto je vynechán.',
    blockedBy: 'Neznámá hodnota --blockedBy. Použij walls, „walls, spread“ nebo none.',
    whisperAll: 'Neznámá hodnota --whisperAll. Použij gm, caster nebo everyone.',
    damageTo: 'Neznámá hodnota --damageTo. Použij npcs nebo everyone.',
    layer: 'Neznámá hodnota --aoeLayer. Použij objects, token, gm, map nebo foreground.',
    ignore: 'Zapiš --ignore jako --ignore|attributeName,value.',
    unknownParameter: 'Neznámý parametr: --{name}.',
    inlineRoll:
      'Vložený hod {index} nemá výsledek. Jiný Mod nejspíš poslal tento příkaz dál bez jeho hodů, jako to dělá !forselected ze SelectManager. Zapiš hod jako <<formula>> místo [[formula]], například --damageFormula1|<<8d6>>, aby si ho SmartAoE hodil sám.',
  },
  card: {
    target: 'Cíl',
    roll: 'Hod',
    passFail: 'Ú/N?',
    damage: 'Zran.',
    dmg: 'Zr.:',
    pass: 'Ú',
    fail: 'N',
    unnamed: 'Cíl_{n}',
    editQuery: 'Zranění: {name} (x cíl vynechá)',
    held: 'Nepoužije se automaticky',
    editTitle: 'Změnit zranění nebo tento cíl vynechat',
    resistance: 'odolnost',
    vulnerability: 'zranitelnost',
    immunity: 'imunita',
    savePassed: 'úspěšný záchranný hod',
    nothingSet:
      'Tato AoE nemá nastavený záchranný hod ani zranění, takže se nic neházelo. Přidejte je pomocí --dc, --saveFormula, --damageFormula1.',
  },
  handout: {
    versionLabel: 'Verze',
    subtitle: 'Nápověda a přehled',
    overview: {
      heading: 'Přehled',
      body: 'SmartAoE kreslí oblasti účinku na mapách s mřížkou a jednotně určuje, která pole a kteří tvorové jsou uvnitř. Umí házet záchranné hody, udělovat zranění (s odolnostmi, zranitelnostmi a imunitami), přidávat značky stavů a zveřejnit kartu s výsledky. Tento podklad vidí jen PJ a při každém načtení Modu se vytvoří znovu.',
    },
    quickStart: {
      heading: 'Rychlý start',
      steps: [
        'Vyber žeton sesilatele a spusť `!smartaoe menu`, pak zvol šablonu kouzla (nebo spusť vlastní makro `!smartaoe`; makro `AoEGenerator` pošeptá menu jednoduchých tvarů).',
        'Míř posouváním ovládacího žetonu (zaměřovače); kužely a čáry vedou od sesilatele k němu.',
        'Vyber ovládací žeton a spusť `!smarttrigger` (akce žetonu Trigger-ALL). Provedou se záchranné hody a zveřejní se karta s výsledky.',
        'S `--autoApply|true` se zranění a značky použijí hned; jinak použij „Použít vše“ nebo tlačítka na kartě. Kliknutím na zranění cíle ho změníš nebo cíl vynecháš a tlačítkem „Vzít zpět“ výsledek zrušíš.',
        'AoE odstraníš smazáním ovládacího žetonu (nebo použij `--instant|true`).',
      ],
    },
    spells: {
      heading: 'Šablony kouzel',
      intro:
        'Hotové tvary pro běžná plošná kouzla a útoky z Příručky hráče 2014 a 2024 a z Tasha’s Cauldron of Everything. Uvedeny jsou jen název, tvar a velikost: záchranný hod, zranění a značky, které tvá hra potřebuje, přidej jako další parametry. Nastavení Pravidla kouzel volí seznam a pravidlo mřížky.',
      usage: [
        'Menu: `!smartaoe spells` (pro jiný seznam přidej `2014`, `2024`, `tce` nebo `all`), nebo makro AoESpells vytvořené příkazem `!smartaoe spells macro`.',
        'Jedno kouzlo: `!smartaoe spell fireball`, s vlastními parametry za ním, například `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`.',
        'Pozice kouzel: přidej `--slot|3` a utratí se pozice této úrovně z deníku sesilatele, nebo `--slot|ask` pro dotaz. Zapni nastavení Pozice kouzel, aby se ptalo každé kouzlo v nabídce. Triky, schopnosti povolání a Dragon’s Breath se neptají nikdy. Pozice Pact Magic v deníku 2024 nejde utratit pomocí `--slot` ani `--resource`: deník pro ně Modům nedává žádný název.',
        'Když nic nepřidáte, karta výsledků ukáže jen to, kdo je uvnitř oblasti, s pomlčkami místo hodů.',
        'Kouzla označená ⟳ vytvářejí trvající oblast: spouštěj ji pro tvora, který do ní vstoupí nebo v ní začne tah, pomocí Trigger-Target (`!smartquery`). Ostatní po spuštění zmizí.',
        'Krychle a koule plovou: umísti je posunutím ovládacího žetonu. Emanace se pohybují se sesilatelem.',
      ],
      colSpell: 'Kouzlo',
      colShape: 'Tvar',
      colBooks: 'Knihy',
      colCommand: 'Příkaz',
    },
    commands: {
      heading: 'Příkazy',
      colCommand: 'Příkaz',
      colDesc: 'Popis',
      create: 'Vytvoří AoE pro vybraný žeton (nebo --selectedID). Viz Parametry níže.',
      menu: 'Pošeptá menu: šablony kouzel, tvary, nastavení a nápověda.',
      spells:
        'Pošeptá menu šablon kouzel; pro jiný seznam přidej 2014, 2024, tce nebo all, nebo macro pro vytvoření makra AoESpells.',
      spell: 'Vytvoří AoE jedné šablony kouzla pro vybraný žeton; další parametry se přidávají za ni.',
      set: 'Zobrazí nastavení nebo jedno změní (jen PJ).',
      evasion: 'Nastaví, které postavy, žetony nebo značky žetonů mají Uhýbání nebo Zdokonalené uhýbání (jen PJ).',
      removed: 'Vypíše žetony odstraněné při 0 životech, aby šly smazat nebo vrátit (jen PJ).',
      help: 'Znovu vytvoří tento podklad s nápovědou a pošeptá na něj odkaz.',
      trigger:
        'Spustí AoE vybraného ovládacího žetonu (nebo toho se zadaným id) na všechno uvnitř. Funguje i výběr jednoho z polí AoE.',
      query:
        'Spustí jen ta AoE, která překrývají pole žetonu, např. `!smartquery @{target|Choose a Target|token_id}` pro efekty na začátku/konci tahu.',
      rotate: 'Přesune počátek kuželu na další roh nebo stranu sesilatele.',
      remove: 'Odstraní všechna AoE a ovládací žetony propojené s vybraným žetonem.',
      clearCache:
        'Zapomene všechny uložené vazby AoE ve hře (žetony a kresby zůstanou). Použij jen při poškozených vazbách.',
      apply: 'Používají ho tlačítka na kartě s výsledky. Ručně se obvykle nezadává.',
    },
    params: {
      heading: 'Parametry !smartaoe',
      intro: 'U parametrů nezáleží na velikosti písmen. Volby ano/ne přijímají true/yes/1 a false/no/0.',
      colParameter: 'Parametr',
      colValues: 'Hodnoty',
      colDefault: 'Výchozí',
      groups: {
        shape: 'Tvar a umístění',
        control: 'Ovládací žeton a vzhled',
        saves: 'Záchranné hody, zranění a značky',
        card: 'Karta v chatu',
      },
      rows: {
        aoeType: {
          values:
            'line, square, circle, PFcircle, wall, cone[, úhel], PFcone, 5econe; přidej „, float“ ke čtvercům a kruhům, aby se odpojily',
          def: 'line',
        },
        radius: { values: 'číslo s jednotkami (30ft, 6u), samotné číslo = pixely, nebo variable', def: 'variable' },
        size: {
          values: 'celá šířka kruhu nebo čtverce (5ft je jedno pole o 5 stopách); --radius je polovina šířky',
          def: 'žádný',
        },
        width: { values: 'tloušťka zdi (jen wall)', def: '1 pole' },
        origin: { values: 'center, nearest nebo „nearest, face“', def: 'center' },
        offset: { values: 'posun x, y počátku od sesilatele v polích mřížky', def: '0, 0' },
        forceIntersection: { values: 'přichytit ovládací žeton k průsečíkům mřížky', def: 'auto' },
        minArea: { values: 'podíl (0–1) pole / žetonu, který musí být pokryt', def: '0.01' },
        instant: { values: 'po spuštění smazat ovládací žeton', def: 'false' },
        affectsCaster: { values: 'účinek může zasáhnout i sesilatele', def: 'false' },
        blockedBy: {
          values: 'walls (zastaví se o zdi a zavřené dveře), „walls, spread“ (navíc obtéká rohy) nebo none',
          def: 'none',
        },
        aoeLayer: {
          values: 'objects/token, gm, map nebo foreground (map obchází problém vrstev v Jumpgate)',
          def: 'podle nastavení',
        },
        ids: { values: 'id žetonu sesilatele / id ovládajícího hráče (pro volání z jiných Modů)', def: 'výběr' },
        once: {
          values:
            'id, se kterým lze vytvořit jen jedno AoE, takže když stejný efekt nabízí více tlačítek, umístí ho jen první kliknutí; CRL dává každému hodu nové',
          def: 'žádné',
        },
        controlTokName: { values: 'postava, jejíž výchozí žeton se použije, nebo self', def: 'AoEControlToken' },
        controlTokSize: { values: 'velikost v polích / strana vícestranného žetonu', def: '1 / výchozí' },
        controlTokColor: {
          values:
            'barva zaměřovače AoEControlToken: default, red, blue, cyan, green, yellow, orange, purple, pink, white, black',
          def: 'podle nastavení',
        },
        isDrawing: { values: 'příznak kresby ovládacího žetonu / text nápovědy', def: 'false / žádný' },
        aoeColor: { values: '#RRGGBBAA výplň / #RRGGBB obrys, nebo player', def: '#ff000050 / #ff0000' },
        gridColor: { values: 'barva čar mřížky (alfa 00 skryje) / obrys bez výplně', def: '#000000 / false' },
        aoeImage: {
          values: 'adresa obrázku z tvé knihovny Roll20, který se zobrazí pod tvory místo polí (jen kruhy a čtverce)',
          def: 'žádný',
        },
        fx: { values: 'efekt Roll20 <typ>-<barva> na každém zasaženém poli', def: 'žádný' },
        sounds: { values: 'názvy skladeb jukeboxu', def: 'žádné' },
        turnorder: { values: 'name, value, formula, linked', def: 'linked' },
        dc: {
          values: 'SO záchranného hodu: číslo, součet jako 13+4 nebo hodnota z deníku sesilatele, např. spell_save_dc',
          def: '0',
        },
        saveFormula: {
          values:
            'pojmenovaný záchranný hod: 5eSTR, 5eDEX, 5eCON, 5eINT, 5eWIS, 5eCHA (D&D 5e); pf1FORT, pf1REF, pf1WILL (deník Pathfinder by Roll20); pfcFORT, pfcREF, pfcWILL (deník Pathfinder Community); pf2FORT, pf2REF, pf2WILL (deník Pathfinder Second Edition by Roll20). Nebo vlastní vzorec: <<…>> a a{…} se hází pro každý cíl zvlášť, ale [[…]] se hodí jen jednou, takže všechny cíle dostanou stejný výsledek',
          def: 'žádný',
        },
        noSave: {
          values:
            'bez záchranného hodu (předpokládá se, když chybí --saveFormula) / attrName, value pro vynechání postav',
          def: 'false / žádný',
        },
        evasion: {
          values:
            'dex, ref nebo other: na co hází tvůj vlastní --saveFormula / true nebo false: zda se Uhýbání počítá bez ohledu na záchranný hod',
          def: 'podle záchranného hodu / auto',
        },
        damageFormula: {
          values: 'číslo nebo hod pro každý, až 10 vzorců; záporná hodnota léčí; každý lze použít samostatně',
          def: 'žádný',
        },
        damageType: { values: 'typ zranění každého vzorce', def: 'žádný' },
        damageSaveRule: { values: 'operace při úspěšném záchranném hodu', def: '*0.5' },
        bar: { values: 'ukazatel(e) ke změně, např. 3,1 / použít bez tlačítek v chatu', def: '1 / false' },
        damageTo: {
          values:
            'npcs nebo everyone: čí životy mění Použít vše a --autoApply. S npcs čeká zranění postavy hráče na vlastní tlačítko Použít',
          def: 'podle nastavení',
        },
        defences: {
          values:
            'atributy se seznamem obran cíle; AoE se počítají jako magická, takže typy, vůči nimž je odolnost jen proti nemagickým útokům, se ignorují',
          def: 'npc_resistances …',
        },
        rules: { values: 'operace pro odolnost / zranitelnost (imunita je *0)', def: '*0.5 / *2' },
        resource: {
          values:
            'attrName, cost, alias, limit: zdroj (např. pozice kouzla), který sesilatel utrácí. Odpočítává se k 0, nebo s limitem (číslo, max nebo atribut) přičítá až k němu. Pozice kouzel deníku 2024 (lvlN_slots_expended) přičítají až k lvlN_slots_total bez limitu',
          def: 'cena 1',
        },
        slot: {
          values:
            'jen s !smartaoe spell: úroveň pozice kouzla, která se utratí (3), ask pro dotaz, nebo none. Když se oblast odstraní před spuštěním, nabídne se ti vrácení pozice',
          def: 'žádné',
        },
        globalDamage: {
          values:
            'true: přičte Global Damage Modifiers zaškrtnuté v deníku D&D 5e (2014) sesilatele, například Rage, každý s vlastním typem zranění. Léčení se nemění. Deník 2024 je nemá',
          def: 'false',
        },
        conditions: {
          values: 'značka/značky při neúspěšném / úspěšném záchranném hodu (@# přidá číslo)',
          def: 'žádné',
        },
        zeroHP: {
          values:
            'značka, když poslední ukazatel dosáhne 0 / při 0 odsunout žeton z hrací plochy a zeptat se PJ, zda ho smazat, nebo vrátit',
          def: 'žádná / false',
        },
        casterCondition: { values: 'značka na sesilateli, nebo „marker, onFail“', def: 'žádná' },
        cardText: { values: 'nadpis, podnadpisy a popis karty (%br% = nový řádek)', def: 'SmartAoE' },
        hideNames: { values: 'zobrazit cíle jako Target_1, Target_2…', def: 'false' },
        whisper: {
          values:
            'kdo dostane celou kartu: gm (jen PJ), true nebo caster (hráč sesilatele), false nebo everyone / true pošeptá PJ jen výsledky',
          def: 'podle nastavení / false',
        },
        styling: {
          values:
            '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
          def: 'viz README',
        },
      },
    },
    examples: {
      heading: 'Příklady',
      oneTarget: 'Jeden cíl, například Inflict Wounds: oblast o jednom poli',
      cube: 'Volně plovoucí krychle 20 stop',
      cone: 'Kužel 5e, který se otáčí kolem sesilatele',
      fireball: 'Fireball: záchranný hod na OBR, poloviční zranění, značka 0 životů',
      extraDamage:
        'Zranění navíc ze schopností, vše v jednom hodu: dechová zbraň 1d10 s Brutálním úderem, Běsněním a Zuřivostí',
      healing: 'Léčení bez záchranného hodu',
      sheetRoll:
        'Použití hodu na zranění z deníku postavy (vyžaduje Mod Customizable Roll Listener): hoď si v deníku a pak klikni na tlačítko v chatu. Pokud stejnou postavu sdílí více žetonů, nejdřív vyber sesilatele',
    },
    grid: {
      heading: 'Pravidla mřížky podle herního systému',
      intro:
        'O tom, která pole a které tvory AoE zasáhne, rozhodují dvě nastavení: `--minGridArea` (kolik pole musí být pokryto, aby se počítalo) a `--minTokArea` (kolik žetonu musí ležet v počítaných polích). Obě mají výchozí hodnotu `0.01`, takže se počítá skoro jakýkoli přesah. Nastav je podle pravidel své hry:',
      colRules: 'Pravidla',
      colSettings: 'Nastavení',
      rows: [
        [
          'D&D 5e 2024: oblast, která pokrývá aspoň polovinu pole, působí na celé pole',
          '`--minGridArea|0.5`; kužely s `--aoeType|5econe`',
        ],
        [
          'D&D 5e 2014, DMG: pravidlo poloviny pole je uvedeno pro kruhové oblasti (koule, válce)',
          '`--minGridArea|0.5` u kruhů; výchozí hodnoty u ostatních tvarů',
        ],
        [
          'D&D 5e 2014, metoda šablon z Xanathar’s: pole se počítá, pokud je pod šablonou jakákoli jeho část',
          'Výchozí hodnoty (`0.01` / `0.01`); kužely s `5econe`',
        ],
        [
          'Pathfinder 1e, D&D 3.5, Starfinder 1e: výbuchy a kužely začínají na průsečíku mřížky, každá druhá úhlopříčka se počítá dvojnásobně a pole je v oblasti, pokud je v ní jeho vzdálenější okraj',
          '`--aoeType|PFcircle, float` nebo `PFcone` s `--forceIntersection|1` (testuje nejvzdálenější roh každého pole)',
        ],
        [
          'Pathfinder 2e, Starfinder 2e: výbuchy začínají v rohu mřížky a měří se jako pohyb; tvor je zasažen, pokud je v oblasti jakékoli pole jeho prostoru',
          '`PFcircle` s `--forceIntersection|1` pro výbuchy, `PFcone` pro kužely, `line` pro čáry; ponech `--minTokArea` na `0.01`. Emanace (ze stran prostoru tvora) nejsou modelovány přesně: nejblíž je `PFcircle` ze středu Středního tvora',
        ],
        ['Šablony, kdy je zasažen každý tvor, kterého se šablona dotkne', 'Výchozí hodnoty (`0.01` / `0.01`)'],
        [
          'Pole se počítá jen tehdy, je-li jeho střed v oblasti',
          'Přesné nastavení neexistuje; u kruhů je nejblíž `--minGridArea|0.5`',
        ],
      ],
      ruling:
        '**Rozhodují nakreslená pole.** SmartAoE spočítá, kolik z každého pole tvar pokrývá, a nakreslí jen pole, která se počítají, takže nemusíš od oka posuzovat okraj šablony, ať používáš jakékoli pravidlo.',
      size: '**Velikost tvora.** O zásahu rozhodují pole, ne to, kolik z tvora oblast pokrývá. Žeton je zasažen, když aspoň `--minTokArea` z něj leží v počítaných polích. S výchozí hodnotou `0.01` je Drobný tvor v počítaném poli zasažen bez ohledu na to, jak malý je jeho žeton, a žeton, který leží přes více polí, je zasažen, pokud je jakákoli jeho část v počítaném poli. `--minTokArea` zvyš (např. na `0.5`) jen tehdy, když u tvého stolu má být uvnitř většina prostoru tvora.',
      note: 'SmartAoE potřebuje stránku s mřížkou. Jde jen o vodítka: ověř si to v pravidlech, protože stoly mají pro oblasti účinku často domácí pravidla.',
    },
    integration: {
      heading: 'Jiné Mody',
      body: 'Mody mohou reagovat na změny žetonů provedené SmartAoE pomocí `SmartAoE.ObserveTokenChange(fn)` a číst jím použité tagy značky 0 životů pomocí `SmartAoE.ZeroHPMarkers()`. HealthColors používá obojí. Pro Mody, které poslouchají jen TokenMod, zapni nastavení Zranění přes TokenMod. Spouštěče ScriptCards potřebují také atribut `listen_to_tokenmod` s hodnotou `1` u postavy `ScriptCards_Triggers`.',
    },
    tips: {
      heading: 'Tipy a známá omezení',
      rows: [
        [
          'Snížené zranění',
          'Najeď myší na zranění cíle na kartě výsledků a uvidíš, co ho změnilo, např. „32 oheň → 16 (odolnost) → 8 (úspěšný záchranný hod)“.',
        ],
        [
          'Vrstvy v Jumpgate',
          'V Jumpgate mohou pole AoE zakrývat žetony (chyba Roll20). Spusť `!smartaoe set aoeLayer auto`, nebo přidej `--aoeLayer|map`. Ovládací žeton zůstává navrchu, takže s ním můžeš vždy pohnout. Pokud se oblast s volbou „Popředí“ nezobrazí, hra je otevřená v Legacy, které tuto vrstvu neumí vykreslit: zvol „Mapa“.',
        ],
        [
          'Pomalé překreslování',
          'Při každém posunutí ovládacího žetonu se všechna pole kreslí znovu. Pokud je to na tvém počítači pomalé, kresli méně pomocí `--outlineOnly|true` nebo `--aoeImage`. Chceš-li to používat všude, zapiš to do nastavení Výchozí parametry.',
        ],
        [
          'Připojené čtverce a kruhy',
          'Čtverce a kruhy s pevným poloměrem bez `float` se hodí jen pro sesilatele velké jedno pole.',
        ],
        [
          'Délka čar',
          'Čáry používají skutečnou vzdálenost, takže úhlopříčky jsou kratší než při počítání polí v 5e. Pro přesný počet vynech `--radius` a umísti žeton ručně.',
        ],
        [
          'Volání z jiných Modů',
          'Předej `--selectedID` a `--playerID`, nebo nainstaluj SelectManager a jednou spusť `!smconfig +playerid`.',
        ],
        [
          '!forselected a vložené hody',
          '`!forselected` ze SelectManager zahazuje vložené hody, takže hody zapisuj jako `<<…>>` místo `[[…]]`, např. `--damageFormula1|<<8d6>>`.',
        ],
        [
          'Deníky 2024 (Beacon)',
          'Použij Mod Script Sandbox v1.5. Záchranné hody, atributy typů zranění, `--ignore` a `--resource` čtou deník 2024; pozice kouzel (`lvlN_slots_expended`) přičítají až k `lvlN_slots_total`. Odolnost vůči magii pochází ze schopnosti toho názvu. Zranění na ukazateli propojeném s životy na deníku (`hp`) změní i deník. Pokud se životy na deníku ještě nikdy neměnily, Roll20 změní jen ukazatel: jednou je tam změň.',
        ],
        [
          'Postava hráče, nebo NPC?',
          'Při volbě „Jen NPC“ se SmartAoE řídí deníkem. Postava z D&D nebo Pathfinderu je NPC, když je její deník nastavený na NPC, a na deníku 2024 také když má nebezpečnost. Když to deník neříká, je NPC postava, kterou neovládá žádný hráč.',
        ],
        [
          'Chybí výchozí žeton',
          'Postava `AoEControlToken` potřebuje výchozí žeton. Pokud zpráva hlásí, že žádný nemá, postavu smaž nebo přejmenuj a restartuj API sandbox: SmartAoE vytvoří novou.',
        ],
        [
          'Zastaralé vazby',
          'Pokud AoE přestanou odpovídat mapě (např. po kopírování stránek), spusť `!smartclearcache`.',
        ],
        [
          'Obrázky v tlačítkách chatu',
          'Roll20 odstraní odkaz tlačítka v chatu, když je v jeho příkazu dvojtečka dřív než jakékoli `/`, `?` nebo `#`, takže kliknutí nic neudělá. Pokud tlačítko s obrázkem nic nedělá, vynech `https://`: `--aoeImage|files.d20.io/images/…`.',
        ],
      ],
    },
    settings: {
      heading: 'Nastavení',
      intro: 'Měň je pomocí `!smartaoe set`, nebo na stránce Modu na obrazovce API Scripts.',
      colKey: 'Nastavení',
      colName: 'Název',
      colDesc: 'Popis',
    },
    languages: {
      heading: 'Jazyky',
      body: 'Nabídky, zprávy, karty v chatu SmartAoE a tento podklad lze zobrazit v těchto jazycích. Názvy kouzel a --parameters zůstávají anglicky.',
      switch: 'Kliknutím na kód přepneš na daný jazyk.',
      colCode: 'Kód',
      colName: 'Jazyk',
      colNative: 'Původní název',
    },
    credits: {
      heading: 'Autoři',
      original: 'Původní autor:',
      maintainer: 'Spravuje',
    },
    footer: 'Úplná dokumentace: wiki.roll20.net/SmartAoE',
  },
};

export default TRANSLATION;
