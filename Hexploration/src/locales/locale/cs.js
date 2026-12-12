const TRANSLATION = {
  welcome: {
    body: '**Hexploration {version}** je připraven. Nakreslete tvary přes oblast, kterou chcete skrýt, vyberte je a klikněte na „Vyplnit“. Podklad „{deck}“ má tlačítko pro každý příkaz.',
  },
  ready: {
    body: '**Hexploration {version}** je připraven.',
    hint: 'Chcete-li při každém spuštění sandboxu API vidět krátkou kartu připravenosti, zapněte v nastavení „{setting}“.',
  },
  titles: {
    ready: 'Hexploration je připraven.',
    settings: 'Nastavení Hexploration',
    languages: 'Vyberte jazyk',
    pageSettings: 'Nastavení stránky: {page}',
    status: 'Stav Hexploration: {page}',
    help: 'Příkazy Hexploration',
    confirm: 'Potvrďte prosím',
  },
  discovery: {
    title: 'Lokace objevena',
  },
  menu: {
    draw: 'Kreslení',
    reveal: 'Odhalení a zakrytí',
    locations: 'Lokace',
    tools: 'Nástroje',
    layerInUse: 'Vrstva, do které se kreslí nové hexy: {layer}.',
    pageSettingsHelp:
      'Tato nastavení platí jen pro tuto stránku. Nastavení označená ★ přepisují globální nastavení.',
  },
  buttons: {
    fill: 'Vyplnit',
    fillInverse: 'Inverzní výplň',
    undo: 'Vrátit výplň',
    reveal: 'Odhalit',
    conceal: 'Zakrýt',
    explore: 'Prozkoumat',
    revealPage: 'Odhalit stránku',
    resetPage: 'Vyčistit stránku',
    mark: 'Označit lokaci',
    unmark: 'Zrušit označení',
    name: 'Pojmenovat hex',
    place: 'Skryté místo',
    explorer: 'Průzkumník',
    explorerOff: 'Není průzkumník',
    settings: 'Nastavení',
    pageSettings: 'Nastavení stránky',
    status: 'Stav',
    rescan: 'Znovu skenovat',
    calibrate: 'Kalibrovat',
    calibrateReset: 'Zrušit kalibraci',
    help: 'Nápověda',
    menu: 'Menu',
    clearOverrides: 'Zrušit přepsání',
    confirmReset: 'Ano, odebrat všechny hexy',
    hideReady: 'Nezobrazovat při načtení',
    deck: 'Panel příkazů',
  },
  prompts: {
    name: 'Název lokace (ponechte prázdné pro vymazání názvu)',
    place: 'Název místa (ponechte prázdné pro odstranění místa)',
  },
  values: {
    on: 'Zapnuto',
    off: 'Vypnuto',
    none: 'Žádná',
    hexLayer: {
      auto: 'Auto (popředí, pokud je k dispozici)',
      foreground: 'vrstva popředí',
      objects: 'vrstva žetonů',
    },
    revealBy: {
      players: 'Žetony hráčů',
      characters: 'Žetony postav',
      all: 'Všechny žetony',
    },
    revealMode: {
      clear: 'Odstranění',
      glimpse: 'Záblesk',
    },
    announce: {
      all: 'Všichni',
      gm: 'Jen PJ',
      off: 'Vypnuto',
    },
    orientation: {
      vertical: 'Hex (V)',
      horizontal: 'Hex (H)',
    },
    fillKind: {
      fill: 'Výplň',
      fillInverse: 'Inverzní výplň',
      conceal: 'Zakrytí',
    },
  },
  settings: {
    language: {
      label: 'Jazyk',
      desc: 'Jazyk nabídek, zpráv a podkladů.',
    },
    hexLayer: {
      label: 'Vrstva hexů',
      desc: 'Vrstva, do které se kreslí nové hexy. Auto zkouší vrstvu popředí (nad žetony), a pokud ji hra nepodporuje, použije vrstvu žetonů.',
    },
    fillColor: {
      label: 'Barva výplně',
      desc: 'Barva nových hexů. Pro průsvitné hexy použijte rgba(), například rgba(0,0,0,0.8).',
    },
    strokeColor: {
      label: 'Barva okraje',
      desc: 'Barva obrysu nových hexů.',
    },
    labelColor: {
      label: 'Barva popisků',
      desc: 'Barva popisků s názvy na pojmenovaných hexech, které vidí jen PJ.',
    },
    glimpseColor: {
      label: 'Barva záblesku',
      desc: 'Barva, kterou hexy získají při zahlédnutí (režim odhalování „Záblesk“). Použijte průsvitnou barvu rgba().',
    },
    strokeWidth: {
      label: 'Šířka okraje',
      desc: 'Šířka obrysu nových hexů v pixelech (0 až 20).',
    },
    maxDistance: {
      label: 'Vzdálenost odhalení hexů',
      desc: 'Ukládá se do hexů při vyplnění, proto ji nastavte předem: pozdější změna neovlivní hexy, které už na mapě jsou. Aby žeton takové hexy odhalil, musí být nejvýš tolik hexů od nich, ať vidí jakkoli daleko; při 0 se odhalí, jen když do nich vstoupí. Hodí se pro hory nebo lesy. Ponechte prázdné, pokud nechcete omezení.',
    },
    revealDistance: {
      label: 'Dohled',
      desc: 'Kolik hexů kolem pohybujícího se žetonu se odhalí (0 až 20). Při 0 se odhalí jen hexy, kterými žeton projde.',
    },
    lineOfSight: {
      label: 'Přímá viditelnost',
      desc: 'Když je zapnuto, hexy, které zůstávají zakryté (například hory vyplněné s nastavenou „Vzdáleností odhalení hexů“), zakrývají hexy za sebou. Projeví se to jen tehdy, když je „Dohled“ 2 nebo více.',
    },
    revealPath: {
      label: 'Odhalovat po cestě',
      desc: 'Když je zapnuto, odhalí se každý hex, kterým žeton při tažení projde (včetně průchozích bodů), nejen ten, kde se zastaví.',
    },
    revealBy: {
      label: 'Odhalující žetony',
      desc: 'Které žetony na vrstvě žetonů odhalují hexy: žetony ovládané hráčem, žetony představující jakoukoli postavu, nebo všechny žetony.',
    },
    revealMode: {
      label: 'Režim odhalování',
      desc: 'V režimu „Odstranění“ se hexy v dohledu odstraní. V režimu „Záblesk“ se místo toho zprůsvitní a odstraní se, až do nich vstoupí žeton.',
    },
    announce: {
      label: 'Oznamovat objevy',
      desc: 'Kdo uvidí zprávu v chatu, když je objevena pojmenovaná lokace.',
    },
    pingDiscoveries: {
      label: 'Pingnout objevy',
      desc: 'Když je zapnuto, objevení pojmenované lokace přesune pohled hráčů pingem na ni.',
    },
    showReadyMessage: {
      label: 'Zobrazit zprávu o připravenosti při načtení',
      desc: 'Při každém spuštění sandboxu API pošle PJ šeptem krátkou kartu s tlačítky Menu, Nápověda a Nastavení.',
    },
    hideCoveredTokens: {
      label: 'Skrýt zakryté žetony',
      desc: 'Roll20 kreslí jména, ukazatele a aury nad hexy. Když je zapnuto, žetonům pod zakrytým hexem se vypnou jméno, ukazatele a aury viditelné pro hráče a po odkrytí se zase zapnou.',
    },
  },
  status: {
    engine: 'Herní engine',
    grid: 'Mřížka',
    layer: 'Vrstva hexů',
    hexes: 'Hexy',
    named: 'Pojmenované hexy',
    icons: 'Žetony lokací',
    areas: 'Plošné lokace',
    places: 'Skrytá místa',
    foundPlaces: 'Nalezená místa',
    explorers: 'Žetony průzkumníků',
    glimpsed: 'Zahlédnuté hexy',
    pending: 'Lokace čekající na výplň',
    calibrated: 'Zkalibrováno',
    overrides: 'Přepsání stránky',
    undo: 'Lze vrátit',
  },
  messages: {
    filled:
      'Vyplnění dokončeno. Nakreslené hexy: {created}. Se změněným stylem: {restyled}. Skryté lokace: {icons}.',
    revealed: 'Odhalené hexy: {count}.',
    revealedPage: 'Odhaleny všechny hexy na stránce ({count}).',
    confirmReset:
      'Odebrat všechny hexy ze stránky „{page}“ ({count})? Skryté lokace se vrátí do své vrstvy. „Vrátit výplň“ tento krok nevrátí.',
    resetPage: 'Hexy odebrané ze stránky: {count}.',
    undone:
      'Poslední výplň vrácena. Odstraněné hexy: {removed}. Hexy s obnoveným stylem: {restored}.',
    named: 'Hexy s názvem „{name}“: {count}.',
    unnamed: 'Vymazané názvy: {count}.',
    marked:
      'Lokace skryté ve stávajících hexech: {attached}. Čekají na další výplň, která je pokryje: {pending}.',
    unmarked: 'Žetony, které už nejsou lokacemi: {count}.',
    placed: 'Skrytá místa s názvem „{name}“: {count}. Jejich zaměřovače jsou ve vrstvě PJ.',
    placesRemoved: 'Odstraněná skrytá místa: {count}.',
    explorersSet: 'Žetony průzkumníků: {count}. Odhalené hexy: {revealed}.',
    explorersCleared: 'Žetony, které už nejsou průzkumníky: {count}.',
    settingChanged: '„{setting}“ nastaveno na {value}.',
    rescanned:
      'Opětovné skenování dokončeno. Ponecháno: {kept}. Převzato: {adopted}. Přeřazeno: {moved}. Chybějící a zapomenuté: {dropped}. Znovu propojené popisky: {labels}. Znovu propojené žetony lokací: {icons}.',
    calibrated:
      'Mřížka zkalibrována (krok sloupce {colStep}px, krok řádku {rowStep}px). Opětovné skenování: ponecháno {kept}, přeřazeno {moved}, převzato {adopted}.',
    calibrationReset:
      'Kalibrace odstraněna. Opětovné skenování: ponecháno {kept}, přeřazeno {moved}, převzato {adopted}.',
    journalRebuilt: 'Podklady „{help}“ a „{deck}“ byly znovu vytvořeny.',
    migrated:
      'Vaše hexové mapy z Hexploration 1.x byly aktualizovány. Pokud byla tato hra zkopírována z hry Legacy, spusťte „Znovu skenovat“ na každé stránce s hexovou mapou.',
    pruned:
      'Uložené hexy, které už neexistují a byly zapomenuty: {dropped}. Pokud byla tato hra nebo stránka zkopírována, spusťte na stránce „Znovu skenovat“, aby se její hexy znovu načetly.',
  },
  warnings: {
    foregroundUnavailable:
      'Tato hra nepodporuje kreslení na vrstvu popředí, takže hexy byly nakresleny na vrstvu žetonů.',
    someFailed: 'Hexy, které nebylo možné nakreslit: {count}. Podrobnosti najdete v konzoli API.',
  },
  errors: {
    noPage: 'Nepodařilo se najít stránku, na které se má pracovat.',
    notHex: 'Tato stránka nepoužívá hexovou mřížku.',
    noPolygons: 'Vyberte jeden nebo více nakreslených tvarů, které chcete vyplnit.',
    emptyArea: 'Vybraná oblast neobsahuje žádný střed hexu.',
    tooMany: 'Najednou by vzniklo příliš mnoho hexů ({count}).',
    nothingToConceal: 'Vyberte nakreslené tvary nebo žetony, které chcete zakrýt.',
    nothingToReveal: 'Vyberte hexy, nakreslené tvary nebo žetony, které chcete odhalit.',
    noTokens: 'Nejprve vyberte jeden nebo více žetonů.',
    noLocations: 'Nejprve vyberte jeden nebo více žetonů nebo špendlíků na mapě.',
    noHexes: 'Nejprve vyberte jeden nebo více hexů (nebo žetonů stojících na hexech).',
    nothingToUndo: 'Není žádná výplň, kterou by šlo vrátit.',
    unknownCommand: 'Neznámý příkaz: {command}',
    unknownSetting: 'Neznámé nastavení: {key}',
    unknownPageSetting: 'Nastavení, která lze nastavit pro jednotlivou stránku: {keys}',
    invalidValue: '„{value}“ není platná hodnota pro {key}.',
    calibrateNeedsTokens: 'Vyberte jeden nebo dva žetony přichycené na středy hexů.',
    calibrateFailed: 'Tyto žetony nelze použít ke kalibraci.',
    unexpected: 'Něco se pokazilo: {message}',
  },
  hints: {
    noPage: 'Otevřete stránku, na které chcete pracovat, nebo na ní něco vyberte.',
    notHex: 'V nastavení stránky nastavte mřížku na Hex (V) nebo Hex (H).',
    noPolygons:
      'Nakreslete kolem oblasti mnohoúhelník, obdélník, elipsu nebo tvar od ruky, vyberte jej a zkuste to znovu.',
    emptyArea: 'Nakreslete větší tvar nebo zkontrolujte nastavení mřížky stránky.',
    tooMany: 'Vyplňte menší oblast nebo ji rozdělte do několika tvarů.',
    noHexes:
      'Hexy jsou na vrstvě popředí nebo na vrstvě žetonů; přepněte na tuto vrstvu, abyste je mohli vybrat.',
    unknownCommand: 'Seznam příkazů zobrazíte zadáním !hexploration help.',
    unknownSetting: 'Všechna nastavení zobrazíte zadáním !hexploration set.',
    calibrateNeedsTokens:
      'Přichyťte žeton na střed hexu a vyberte jej. Chcete-li opravit i velikost hexu, vyberte druhý žeton přichycený na sousední hex ve stejném řádku (Hex V) nebo sloupci (Hex H).',
    calibrateFailed:
      'Oba žetony musí být ve stejném řádku (Hex V) nebo ve stejném sloupci (Hex H), alespoň jeden hex od sebe.',
    unexpected: 'Podrobnosti jsou v protokolu konzole API.',
  },
  help: {
    menu: 'Zobrazit menu.',
    fill: 'Zakrýt vybrané nakreslené tvary hexy.',
    fillInverse: 'Zakrýt hexy celou stránku kromě vnitřku vybraných tvarů.',
    undo: 'Vrátit poslední výplň, inverzní výplň nebo zakrytí a obnovit tvary, které použila.',
    reveal: 'Odhalit vybrané hexy a hexy pod vybranými tvary a žetony.',
    revealPage: 'Odhalit všechny hexy na stránce bez oznámení.',
    conceal: 'Znovu zakrýt hexy oblast pod vybranými tvary a žetony.',
    explore: 'Odhalit okolí vybraných žetonů, jako by se tam právě přesunuly.',
    resetPage: 'Odebrat všechny hexy ze stránky (nejprve se zeptá).',
    name: 'Pojmenovat vybrané hexy nebo hexy pod vybranými žetony. Prázdný název název vymaže.',
    mark: 'Udělat z vybraných žetonů skryté lokace.',
    unmark: 'Vybrané žetony přestanou být skrytými lokacemi.',
    place:
      'Udělat z vybraných hexů (nebo hexů pod vybranými žetony či špendlíky) skrytá místa označená zaměřovačem ve vrstvě PJ. Prázdný název je odstraní.',
    explorer:
      'Umožnit vybraným žetonům odhalovat hexy, ať představují cokoli: dům, vůz, loď nebo značku družiny.',
    explorerOff: 'Vybrané žetony přestanou být průzkumníky.',
    set: 'Změnit nastavení nebo zobrazit všechna nastavení.',
    pageSet: 'Přepsat nastavení odhalování jen na aktuální stránce.',
    pageClear: 'Odstranit přepsání aktuální stránky.',
    rescan: 'Znovu sestavit seznam hexů stránky, například po zkopírování stránky nebo hry.',
    calibrate:
      'Srovnat hexovou mřížku podle jednoho nebo dvou vybraných žetonů přichycených na středy hexů.',
    calibrateReset: 'Odstranit kalibraci aktuální stránky.',
    status: 'Zobrazit, co Hexploration ví o aktuální stránce.',
    journal: 'Znovu vytvořit podklady „Nápověda“ a „Panel příkazů“.',
    help: 'Zobrazit tento seznam.',
    handout: 'Úplný návod najdete v podkladu „{name}“.',
  },
  deck: {
    drawDesc:
      'Nakreslete kolem oblasti tvary, vyberte je a vyplňte. „Vrátit výplň“ vrátí poslední výplň.',
    revealDesc:
      'Vyberte hexy, tvary nebo žetony a odhalte je nebo je znovu zakryjte. „Prozkoumat“ odhalí okolí vybraných žetonů, jako by se tam přesunuly.',
    placesDesc:
      'Vyberte žetony nebo špendlíky a skryjte je jako lokace; vyberte hexy pro skryté místo se zaměřovačem PJ; vyberte žeton domu nebo lodi a udělejte z něj průzkumníka.',
    toolsDesc:
      'Nastavení, přepsání stránek, stav, opětovné skenování zkopírovaných stránek a kalibrace mřížky.',
    footer: 'Úplný návod najdete v podkladu „{help}“.',
  },
  handout: {
    versionLabel: 'Verze',
    subtitle: 'Průzkum hex po hexu pro Roll20',
    footer: 'Pro ovládání jedním kliknutím použijte podklad „{deck}“.',
    overview: {
      heading: 'Přehled',
      body: 'Hexploration zakryje hexovou mapu neprůhlednými hexy. Jak se družina pohybuje, hexy, kterými prochází (a pokud chcete, i hexy kolem ní), mizí, takže se mapa odkrývá hex po hexu. Pod hexy můžete ukrýt lokace, které se po nalezení oznámí. Mod funguje ve hrách Jumpgate i Legacy, na mřížkách Hex (V) a Hex (H) libovolné velikosti.',
      demo: 'Podívejte se na krátkou ukázku (z verze 1)',
    },
    quickStart: {
      heading: 'Rychlý start',
      steps: [
        'Otevřete stránku, jejíž mřížka je nastavena na Hex (V) nebo Hex (H).',
        'Kolem oblasti, kterou chcete skrýt, nakreslete jeden nebo více tvarů (mnohoúhelník, obdélník, elipsu nebo tvar od ruky).',
        'Vyberte tvary a v „Panelu příkazů“ klikněte na „Vyplnit“ (nebo zadejte !hexploration fill). Tvary se nahradí hexy.',
        'Volitelně: před vyplněním vyberte žetony důležitých míst a klikněte na „Označit lokaci“. Ukryjí se pod hexy a po objevení se oznámí.',
        'Přesuňte žeton hráče. Odhalí se každý hex, kterým projde, i hexy v jeho „Dohledu“.',
      ],
    },
    commands: {
      heading: 'Příkazy',
      intro:
        'Tyto příkazy může používat jen PJ. Většina působí na vybrané objekty, ostatní na stránku, kterou si prohlížíte.',
      mods: 'Tyto příkazy mohou posílat i jiné mody, například ScriptCards. Odpovědi dostane PJ šeptem.',
      colCommand: 'Příkaz',
      colDesc: 'Co dělá',
    },
    revealing: {
      heading: 'Jak funguje odhalování',
      points: [
        'Hexy odhalují jen žetony na vrstvě žetonů. Které žetony se počítají, určuje nastavení „Odhalující žetony“: ve výchozím stavu žetony hráčů, takže PJ může hýbat příšerami, aniž by odkrýval mapu.',
        'Žeton odhalí každý hex, který zabírá (velké žetony zabírají několik), a se zapnutým „Odhalovat po cestě“ i každý hex na trase, po které byl tažen, včetně průchozích bodů.',
        '„Dohled“ odhaluje hexy kolem každého z těchto hexů, od nejbližších. Když je zapnutá „Přímá viditelnost“, hex se neodhalí, dokud mezi ním a žetonem leží zakrytý hex. Bližší hexy se obvykle odhalí jako první, takže v otevřené krajině „Přímá viditelnost“ nic nemění: projeví se jen tehdy, když je „Dohled“ 2 nebo více a existují hexy, které zůstávají zakryté, například terén vyplněný s nastavenou „Vzdáleností odhalení hexů“.',
        '„Vzdálenost odhalení hexů“ se ukládá do každého hexu při vyplnění, proto ji nastavte předem; pozdější změna neovlivní hexy, které už na mapě jsou. Aby žeton takové hexy odhalil, musí být nejvýš tolik hexů od nich, ať vidí jakkoli daleko, a při 0 se odhalí, jen když do nich vstoupí. Pohoří: nastavte „Vzdálenost odhalení hexů“ na 0, vyplňte hory, hodnotu zase vymažte (bez omezení) a pak vyplňte krajinu za nimi. S „Dohledem“ 3 a zapnutou „Přímou viditelností“ vidí družina otevřený terén kolem sebe, ale ne hory ani to, co leží za nimi. Každý horský hex se odhalí, když do něj vstoupí žeton.',
        'V režimu „Záblesk“ hexy v dohledu nezmizí, ale zprůsvitní, a odstraní se, až do nich vstoupí žeton. Zahlédnuté hexy „Přímou viditelnost“ neblokují.',
        'Roll20 kreslí jména, ukazatele a aury žetonů nad hexy. Se zapnutým „Skrýt zakryté žetony“ má žeton pod zakrytým hexem vypnuté jméno, ukazatele a aury viditelné pro hráče, dokud není odkryt, takže se skryté příšery neprozradí. Pokud některou z těchto věcí zapnete, zatímco je žeton zakrytý, zůstane skrytá a zapne se, až bude žeton odkryt.',
        'API nehlásí pohyby provedené jinými mody. Pohyby z TokenMod se zachytí automaticky; u ostatních modů vyberte žetony a klikněte na „Prozkoumat“, nebo zavolejte Hexploration.revealAround(token) z vlastního modu.',
      ],
    },
    locations: {
      heading: 'Pojmenované hexy a lokace',
      points: [
        '„Označit lokaci“ udělá z vybraných žetonů skryté lokace. Žeton, který už je pod hexem, se skryje hned; ostatní skryje další výplň, která je pokryje.',
        'Žetony se stavovou značkou bílé věže (white-tower) se při vyplňování také považují za lokace, jako ve verzi 1.',
        'Žetony skrytých lokací se přesunou do vrstvy PJ. Když se jejich hex odhalí, vrátí se do své vrstvy (žetonů nebo mapy) se zobrazeným jménem a jejich objev se oznámí.',
        '„Pojmenovat hex“ dá hexu název bez žetonu. PJ vidí název jako popisek ve vrstvě PJ a po odhalení hexu se název oznámí. Jumpgate vykresluje vrstvu PJ pod vrstvou popředí, takže v Jumpgate jsou popisky vidět jen tehdy, když je „Vrstva hexů“ nastavena na vrstvu žetonů.',
        '„Oznamovat objevy“ určuje, zda oznámení uvidí všichni, jen PJ, nebo nikdo. „Pingnout objevy“ navíc přesune pohled hráčů na lokaci.',
      ],
    },
    places: {
      heading: 'Špendlíky, oblasti, skrytá místa a průzkumníci',
      points: [
        '„Označit lokaci“ funguje i na špendlíky na mapě. Dokud je hex špendlíku zakrytý, vidí špendlík jen PJ; když se hex odhalí, špendlík se znovu zobrazí a jeho název se oznámí.',
        'Žeton lokace, který zabírá několik hexů, je plošná lokace, například vesnice nebo les. Je skrytý pod všemi těmi hexy a odhalení kteréhokoli z nich odkryje celou oblast.',
        '„Skryté místo“ pojmenuje vybrané hexy a nad každým nakreslí ve vrstvě PJ červený zaměřovač, abyste viděli, kde skrytá místa jsou. Když je místo nalezeno, oznámí se a jeho zaměřovač zešedne a zůstane pro PJ. „Skryté místo“ s prázdným názvem místa odstraní, nalezená i nenalezená. Stejně jako popisky jsou zaměřovače v Jumpgate nad zakrytými hexy vidět jen tehdy, když je „Vrstva hexů“ nastavena na vrstvu žetonů.',
        '„Průzkumník“ umožní vybraným žetonům odhalovat hexy bez ohledu na to, co představují a kdo je ovládá, takže místo žetonu postavy může průzkum vést dům, vůz, loď nebo značka družiny. Průzkumníci mohou být ve vrstvě žetonů nebo ve vrstvě mapy.',
      ],
    },
    settings: {
      heading: 'Nastavení',
      intro:
        'Nastavení změníte příkazem !hexploration set (nebo tlačítkem „Nastavení“). „Vrstvu hexů“, „Odhalující žetony“ a „Jazyk“ lze nastavit také na stránce nastavení modu.',
      colKey: 'Klíč',
      colName: 'Nastavení',
      colDesc: 'Popis',
      perPage: '(Lze nastavit pro jednotlivou stránku.)',
    },
    jumpgate: {
      heading: 'Jumpgate a Legacy',
      points: [
        'Hexploration zjistí, který engine hra používá, a kreslí odpovídající druh tvarů. Vyplnit lze tvary nakreslené v kterémkoli z obou editorů.',
        'Když je „Vrstva hexů“ nastavena na Auto, hexy se kreslí na vrstvu popředí nad žetony, takže hráči nevidí, co je pod nimi. Pokud vrstva popředí není k dispozici, použije se vrstva žetonů.',
        'Jumpgate kreslí matematicky pravidelné hexy, které mají trochu jiný tvar než hexy Legacy. Pokud hexy nesedí s mřížkou stránky, přichyťte žeton na střed hexu, vyberte jej a klikněte na „Kalibrovat“. Chcete-li opravit i velikost hexu, vyberte dva žetony na sousedních hexech stejného řádku (Hex V) nebo sloupce (Hex H).',
        'Když se stránka nebo hra zkopíruje, její hexy dostanou nová ID. Spusťte na stránce „Znovu skenovat“, aby se znovu načetly i s popisky a žetony lokací.',
      ],
    },
    upgrading: {
      heading: 'Přechod z verze 1',
      points: [
        'Verze 2 už nepotřebuje PathMath, MatrixMath, Vector Math ani HTML Builder. Můžete je odstranit, pokud je nepoužívá jiný mod.',
        'Stávající hexové mapy, názvy, žetony lokací a nastavení se při prvním spuštění automaticky převedou.',
        'Příkazy verze 1, včetně makra Hexploration_menu, stále fungují.',
        'Ve verzi 1 mohl hexy odhalovat každý žeton, který představoval postavu. Chcete-li toto chování zachovat, nastavte „Odhalující žetony“ na „Žetony postav“.',
      ],
      colV1: 'Příkaz verze 1',
      colV2: 'Příkaz verze 2',
    },
    troubleshooting: {
      heading: 'Řešení problémů',
      points: [
        'Když se žeton pohne, nic se nestane: zkontrolujte, zda je žeton na vrstvě žetonů a odpovídá nastavení „Odhalující žetony“ a zda stránka obsahuje hexy (!hexploration status).',
        'Hexy jsou posunuté vůči mřížce: použijte „Kalibrovat“ a pak to ověřte žetonem na několika hexech v různých částech mapy.',
        'Po zkopírování stránky nebo hry se hexy přestaly odhalovat: spusťte na stránce „Znovu skenovat“.',
        '„Vyplnit“ hlásí, že oblast neobsahuje žádné středy hexů: tvar musí obsahovat střed alespoň jednoho hexu.',
        'V ostatních případech zkontrolujte protokol konzole API a při žádosti o pomoc přiložte jeho zprávy.',
      ],
    },
    languages: {
      heading: 'Jazyky',
      body: 'Jazyk vyberte příkazem !hexploration set language. Dostupné jazyky:',
      switch: 'Kliknutím na kód přepnete na daný jazyk.',
      colLanguage: 'Jazyk',
      colNative: 'Vlastní název',
      colCode: 'Kód',
    },
    credits: {
      heading: 'Autoři',
      original: 'Autor původního modu:',
      maintainer: 'Verzi 2 spravuje',
      marketplace: 'Adiny grafické balíčky na Roll20 Marketplace',
      support:
        'Pokud najdete chybu nebo máte nápad, napište na fórum Roll20 do sekce Mods nebo založte issue na GitHubu a přiložte všechny zprávy z protokolu konzole API.',
    },
  },
};

export default TRANSLATION;
