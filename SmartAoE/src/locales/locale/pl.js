// Polish text for SmartAoE (translated from en-US).
const TRANSLATION = {
  titles: {
    menu: 'SmartAoE',
    settings: 'Ustawienia SmartAoE',
    spells: 'Szablony czarów',
    spell: '{name}',
    macro: 'Makro szablonów czarów',
    evasion: 'Unikanie',
    removed: 'Żetony z 0 PW',
  },
  welcome: {
    body: '**SmartAoE {version}** jest gotowy. Zaznacz żeton czarującego i wybierz szablon czaru albo otwórz materiał pomocy, aby zobaczyć wszystkie opcje.',
  },
  ready: {
    body: '**SmartAoE {version}** jest gotowy.',
    hint: 'Aby przy każdym starcie piaskownicy API widzieć krótką kartę gotowości, włącz „{setting}” w ustawieniach.',
  },
  buttons: {
    menu: 'Menu',
    help: 'Pomoc',
    settings: 'Ustawienia',
    hideReady: 'Ukryj przy starcie',
    spells: 'Szablony czarów',
    generator: 'Menu kształtów',
    macro: 'Utwórz makro',
    clearCache: 'Wyczyść powiązania AoE',
    allBooks: 'Pełna lista',
    rules2014: 'Lista 2014',
    rules2024: 'Lista 2024',
    applyAll: 'Zastosuj wszystko',
    apply: 'Zastosuj',
    undo: 'Cofnij',
    undoAll: 'Cofnij wszystko',
    delete: 'Usuń',
    deleteAll: 'Usuń wszystkie',
    bringBack: 'Przywróć',
    bringAllBack: 'Przywróć wszystkie',
    evasion: 'Unikanie',
    giveBackSlot: 'Zwróć komórkę',
    giveBack: 'Zwróć',
  },
  values: {
    on: 'Wł.',
    off: 'Wył.',
    none: 'Brak',
  },
  menu: {
    body: 'Najpierw zaznacz żeton czarującego, potem wybierz, co narysować.',
    tools: 'Narzędzia',
    clearConfirm: 'Wpisz YES, aby usunąć wszystkie powiązania AoE',
  },
  shapesMenu: {
    body: 'Najpierw zaznacz żeton czarującego, a potem wybierz kształt i rozmiar.',
    atRange: 'Na odległość',
    fromCaster: 'Od czarującego',
    square: 'Kwadrat / sześcian',
    circle: 'Koło / kula',
    pfCircle: 'Koło / kula PF',
    line: 'Linia',
    cone: 'Stożek (pyta o kąt)',
    cone5e: 'Stożek 5e',
    conePF: 'Stożek PF',
    variable: 'Zmienny',
    size: '{size} st.',
  },
  settings: {
    language: {
      label: 'Język',
      desc: 'Język menu, komunikatów, kart na czacie i materiału pomocy.',
    },
    spellRules: {
      label: 'Zasady czarów',
      desc: 'Którego Podręcznika Gracza trzymają się szablony czarów: lista czarów, zmienione rozmiary i zasada siatki (2024: pole się liczy, gdy jest pokryte co najmniej w połowie; 2014: ta zasada tylko dla obszarów okrągłych).',
      options: {
        2014: 'Zasady 2014',
        2024: 'Zasady 2024',
      },
    },
    spellSlots: {
      label: 'Komórki czarów',
      desc: 'Pytaj, którą komórkę czaru zużyć, gdy czar jest wybierany z menu szablonów, i odznacz ją na karcie czarującego (karty D&D 5e). „Bez komórki” nie zużywa niczego. Wpisane polecenie zużywa komórkę tylko z --slot.',
    },
    showReadyMessage: {
      label: 'Pokazuj komunikat gotowości przy starcie',
      desc: 'Szepcze MG krótką kartę z przyciskami Menu, Pomoc i Ustawienia przy każdym starcie piaskownicy API.',
    },
    controlTokColor: {
      label: 'Kolor żetonu sterującego',
      desc: 'Kolor własnego żetonu sterującego SmartAoE (celownika), aby był widoczny na mapach i obszarach. „Domyślny” zachowuje obraz postaci AoEControlToken.',
      options: {
        default: 'Domyślny',
        red: 'Czerwony',
        blue: 'Niebieski',
        cyan: 'Cyjan',
        green: 'Zielony',
        yellow: 'Żółty',
        orange: 'Pomarańczowy',
        purple: 'Fioletowy',
        pink: 'Różowy',
        white: 'Biały',
        black: 'Czarny',
      },
    },
    aoeLayer: {
      label: 'Warstwa AoE',
      desc: 'Warstwa, na której rysowane są obszary. Automatyczna to warstwa mapy w grach Jumpgate, żeby pola nie zasłaniały żetonów, i warstwa żetonów w grach Legacy. Pierwszy plan (tylko Jumpgate) jest nad żetonami. Roll20 przygasza go każdemu, kto ma pod nim własny żeton.',
      options: {
        auto: 'Automatyczna',
        map: 'Mapa',
        tokens: 'Żetony',
        foreground: 'Pierwszy plan',
      },
    },
    resultsTo: {
      label: 'Kto widzi wyniki',
      desc: 'Kto widzi kartę wyników z rzutami obronnymi, obrażeniami i przyciskami Zastosuj. Wybierz „Tylko MG”, aby ukryć to wszystko przed graczami; nie będą też mogli używać jej przycisków. --whisperAll ustala to dla jednego AoE.',
      options: {
        everyone: 'Wszyscy',
        caster: 'Gracz czarującego',
        gm: 'Tylko MG',
      },
    },
    damageTo: {
      label: 'Komu zadać obrażenia',
      desc: 'Czyje punkty wytrzymałości zmieniają „Zastosuj wszystko” i --autoApply, przy obrażeniach i leczeniu. Przy „Tylko BN” postacie graczy nadal wykonują rzuty obronne i dostają znaczniki, ale ich obrażenia czekają na własny przycisk „Zastosuj”, więc gracze mogą odjąć je sami. --damageTo ustala to dla jednego AoE.',
      options: {
        everyone: 'Wszyscy',
        npcs: 'Tylko BN',
      },
    },
    useTokenMod: {
      label: 'Obrażenia przez TokenMod',
      desc: 'Zadawaj obrażenia, lecz i ustawiaj znaczniki poleceniem !token-mod, aby widziały je Mody, które słuchają tylko TokenMod, np. wyzwalacz change:graphic w ScriptCards. Wymaga Moda TokenMod. Zostaw wyłączone, jeśli tego nie potrzebujesz.',
    },
    defaultParameters: {
      label: 'Parametry domyślne',
      hint: 'wpisanie none czyści parametry',
      desc: 'Parametry dodawane do każdego szablonu czaru i każdego przycisku menu kształtów, na przykład --aoeLayer|map. Zastępują parametry samego szablonu; parametry wpisane w poleceniu zastępują je.',
    },
  },
  spells: {
    intro:
      'Zaznacz żeton czarującego, a potem kliknij czar. Czary oznaczone ⟳ trwają: wyzwalaj je dla stworzenia przez Trigger-Target.',
    listFor: 'Wyświetlane: {list}.',
    lists: {
      2014: 'Podręcznik Gracza 2014 i Tasha’s',
      2024: 'Podręcznik Gracza 2024 i Tasha’s',
      all: 'wszystkie książki',
    },
    extra: 'Dodaj rzut obronny, obrażenia i znaczniki, wpisując --parameters po nazwie, na przykład: {example}',
    unknown: 'Nie ma szablonu czaru o nazwie „{name}”. Otwórz menu szablonów czarów, aby zobaczyć listę.',
    macroMade: 'Makro {macro} jest gotowe: otwiera menu szablonów czarów. Zaznacz w makrze „In Bar”, aby je pokazać.',
    macroUpdated: 'Makro {macro} zostało zaktualizowane.',
    shapes: {
      sphere: 'promień {size} st.',
      cube: 'sześcian {size} st.',
      cone: 'stożek {size} st.',
      line: 'linia {size} st.',
      wideLine: 'linia {size} st., szerokość {width} st.',
      emanation: '{size} st. wokół czarującego',
    },
    books: {
      2014: 'PHB 2014',
      2024: 'PHB 2024',
      tce: 'Tasha’s',
    },
  },
  slots: {
    question: 'Komórka czaru dla: {name}',
    level: 'Krąg {level}',
    slots: 'Komórki kręgu {level}',
    none: 'Bez komórki',
  },
  evasion: {
    evasion: 'Unikanie',
    improved: 'Doskonalsze unikanie',
    none: 'Brak',
    follow: 'Tak jak postać',
    blocked: '{name} niedostępne: {condition}',
    select: 'Zaznacz co najmniej jeden żeton i uruchom to ponownie, aby ustawić Unikanie.',
    has: '{name}: {value}',
    fromToken: '{name}: {value} (ten żeton)',
    fromCharacter: '{name}: {value} (z postaci)',
    fromMarker: '{name}: {value} (ze znacznika)',
    character: 'Wszystkie żetony postaci',
    token: 'Tylko zaznaczone żetony',
    marker: 'Znaczniki żetonów',
    markerNote: 'Żeton z jednym z tych znaczników ma Unikanie, dopóki znacznik na nim jest.',
    markerQuery: 'Nazwa znacznika żetonu',
    markerClear: 'Zapomnij {marker}',
    rules:
      'Działa przy rzutach obronnych na Zręczność (D&D 5e) i na Refleks (Pathfinder 1e) przeciw AoE, które przy sukcesie zadaje połowę obrażeń.',
    noMarker: 'W tej grze nie ma znacznika żetonu o nazwie „{marker}”.',
    badCommand: 'Użyj przycisków na karcie Unikania, aby ustawić, kto ma Unikanie.',
  },
  removed: {
    body: 'Te żetony spadły do 0 PW. Są teraz na samym spodzie warstwy mapy i nic nie zostanie usunięte, dopóki nie zdecydujesz.',
    all: 'Wszystkie',
    unnamed: 'Żeton bez nazwy',
    none: 'Żadne żetony nie czekają na usunięcie.',
    notWaiting: 'Te żetony już nie czekają: zostały wcześniej usunięte lub przywrócone.',
    deleted: 'Usunięto: {names}',
    restored: 'Przywrócono: {names}',
  },
  messages: {
    noForeground: 'Warstwę pierwszego planu mają tylko gry Jumpgate, więc AoE są rysowane na warstwie mapy.',
    helpLink: 'Otwórz materiał pomocy SmartAoE',
    helpMissing: 'Nie udało się utworzyć materiału pomocy; zobacz konsolę API.',
    cacheCleared:
      'Pamięć podręczna SmartAoE została wyczyszczona, a wszystkie AoE odłączone. AoE, które zostały na mapie, trzeba usunąć ręcznie.',
    characterMade: 'SmartAoE utworzył postać {name} (domyślny żeton i zdolności) do użycia jako żeton sterujący.',
    macroMade: 'SmartAoE utworzył makro zbiorcze {name}. Warto przyciąć jego opcje do swojego systemu gry.',
    macroFailed: 'SmartAoE nie mógł utworzyć makra zbiorczego {name}.',
    damageApplied: '{name}: zadano {amount} obrażeń',
    healed: '{name}: uleczono o {amount}',
    healedMax: '{name}: uleczono o {amount} (do maksimum)',
    undone: 'Cofnięto: {name}',
    tokenGone: '{name}: żetonu nie ma już na mapie',
    alreadyApplied: 'To zostało już zastosowane. Aby zastosować ponownie, najpierw użyj „Cofnij”.',
    nothingToUndo: 'Nie ma tu już nic do cofnięcia.',
    damageSet: '{name}: obrażenia {amount}, gotowe do zastosowania',
    heldDamage: '{name}: obrażenia {amount}, niezastosowane (postać gracza)',
    heldHealing: '{name}: leczenie {amount}, niezastosowane (postać gracza)',
    leftOut: '{name}: cel pomijany przez „Zastosuj wszystko”',
    resourceSpentUp: '{alias}: zużyto {cost}. Teraz zużyto {value} z {limit}.',
    resourceSpentDown: '{alias} zmniejszono o {cost}. Obecna wartość = {value}',
    notTriggered: '{alias}: zużyto {cost} na obszar usunięty przed wyzwoleniem.',
    gaveBack: '{alias}: zwrócono {cost}.',
    nothingToGiveBack: '{alias}: nie ma czego zwracać, bo nic już nie jest zużyte.',
    coneWidth: 'Nie udało się ustalić szerokości stożka, więc użyto stożka 90°.',
    coneFloat:
      'Stożek zaczyna się przy czarującym i nie może być pływający, więc użyto stożka 90°. Dla stożka D&D 5e użyj --aoeType|5econe.',
    playerColour: 'Nie udało się użyć koloru gracza dla {key}, więc użyto koloru domyślnego.',
    gridlessUnits:
      'Jednostki „u” na mapie bez siatki: promień jest liczony w pikselach i zapewne będzie dużo mniejszy, niż się spodziewasz.',
    moveFirst: 'Przesuń żeton sterujący AoE, aby narysować obszar, zanim go wyzwolisz.',
  },
  errors: {
    gmOnly: 'Tylko MG może to zrobić.',
    badSetting: '„{value}” nie jest wartością ustawienia {key}.',
    badSettingHint: 'Otwórz Ustawienia i wybierz wartość z listy.',
    casterOnly: 'Może to zrobić tylko MG i gracz, który rzucił to AoE.',
    cardGone: 'Ta karta jest zbyt stara, aby jej użyć. SmartAoE przechowuje wyniki ostatnich kart (limit: {count}).',
    undoFirst: '{name}: obrażenia zostały już zastosowane. Cofnij je, zanim je zmienisz.',
    damageNumber:
      '„{value}” nie jest liczbą całkowitą. Wpisz obrażenia, liczbę ujemną, aby uleczyć, albo x, aby pominąć cel.',
    defaultRolls:
      'Parametry domyślne nie mogą zawierać rzutów w linii, bo zostałyby one wykonane tylko raz. Wpisz rzut jako <<8d6>> zamiast [[8d6]].',
    noShape: 'To nie jest kształt. Wybierz go z menu kształtów.',
    imageShape: 'Obraz mogą pokazywać tylko koła i kwadraty. Przy innych kształtach pomiń --aoeImage.',
    imageSource:
      'Roll20 nie może użyć tego obrazu. --aoeImage wymaga adresu obrazu z Twojej biblioteki Roll20, który zaczyna się od https://files.d20.io/images/.',
    saveType: 'Nieznana wartość --saveType. Użyj dex, ref albo other.',
    selectToken: 'Zaznacz żeton albo podaj id żetonu, aby kontynuować.',
    selectCaster: 'Zaznacz żeton czarującego albo podaj jego id przez --selectedID.',
    selectTokenToPing: 'Zaznacz żeton albo podaj jego id, aby go wskazać na mapie.',
    selectTokenToRotate: 'Zaznacz żeton, aby kontynuować.',
    selectControlToken: 'Zaznacz żeton sterujący AoE (albo jego czarującego), aby go wyzwolić, lub podaj id żetonu.',
    notAnAoE: 'Ten żeton nie należy do SmartAoE. Zaznacz żeton sterujący AoE (albo jego czarującego).',
    noToken: 'Nie ma żetonu o id {id}.',
    noTokenMaybeDeleted: 'Nie ma żetonu o id {id}. Mógł zostać usunięty albo id jest błędne.',
    apiNeedsIds:
      'Gdy SmartAoE jest wywoływany przez inny Mod, musi on przekazać zarówno --selectedID, jak i --playerID.',
    apiNoPlayer:
      'AoE nie zostało utworzone: żaden gracz nie ma id „{id}”, które inny Mod podał jako --playerID. {sample} z CRL jest puste, gdy rzut wykonał Mod, a nie gracz.',
    alreadyPlaced: 'Ten przycisk nie jest już dostępny: AoE z tego rzutu zostało już umieszczone.',
    once: '--once wymaga id, które jest nowe dla każdego rzutu, na przykład {sample} z CRL 2.4.0 lub nowszego.',
    noOrigin:
      'Nie udało się znaleźć czarującego z --selectedID. Jeśli przekazano id postaci, sprawdź, na której stronie jest wstęga graczy.',
    manyTokens: '{name}: liczba żetonów na stronie to {count}. Zaznacz żeton, który rzuca czar, i spróbuj ponownie.',
    saveDC:
      '--dc jest puste, równe 0 albo nie jest liczbą, więc nie można wykonać rzutu obronnego. Wpisz liczbę, sumę taką jak 13+4 albo nazwę wartości z karty postaci czarującego, na przykład --dc|spell_save_dc.',
    saveDCSheet:
      '{caster}: nie udało się odczytać ST rzutu obronnego. Na karcie postaci brakuje wartości „{name}”, jest ona pusta albo równa 0. Wybierz czarującego, który ma tę wartość, albo wpisz ST jako liczbę.',
    resourceMissing: 'Nie znaleziono zasobu „{name}”.',
    resourceNotNumber: 'Obecna wartość {name} nie jest liczbą ({value}).',
    resourceLimit: 'Nie znaleziono limitu dla {alias} („{limit}”) albo nie jest on liczbą{shown}.',
    resourceWrite:
      'Nie udało się zaktualizować {alias} („{name}”) na karcie postaci, więc AoE nie zostało utworzone. Karta może nie pozwalać Modom tego zmieniać.',
    giveBackWrite: 'Nie udało się zwrócić: {alias} ("{name}"). Karta może nie pozwalać Modom na zmianę.',
    giveBackGone: 'Nie ma czego zwracać: już zwrócono albo wiadomość jest zbyt stara.',
    slotLevel: 'Dla {name} wpisz od --slot|{level} do --slot|9, --slot|ask, aby otrzymać pytanie, albo --slot|none.',
    slotNotUsed: '{name} nie zużywa tu komórki czaru. Do każdego innego kosztu użyj --resource.',
    slotGone: 'To pytanie jest zbyt stare albo jego obszar już umieszczono. Wybierz czar ponownie.',
    noTokenMod:
      '„Obrażenia przez TokenMod” są włączone, ale TokenMod nie jest zainstalowany, więc SmartAoE sam zadaje obrażenia. Zainstaluj TokenMod albo wyłącz ustawienie.',
    tokenModSilent:
      'TokenMod nie odpowiedział, więc SmartAoE sam zadał obrażenia. Sprawdź, czy TokenMod działa, albo wyłącz „Obrażenia przez TokenMod”.',
    tokenModLoop:
      '{name}: ponad 10 zmian w ciągu minuty, więc wyzwalacz może uruchamiać sam siebie. SmartAoE wprowadził ostatnią zmianę bez TokenMod, aby to zatrzymać.',
    notEnoughUp: 'Za mało {alias}! Zużyto {alias} = {current} z {limit}, koszt = {cost}',
    notEnoughDown: 'Za mało {alias}! Obecnie {alias} = {current}, koszt = {cost}',
    createFailed: 'Roll20 nie mógł utworzyć rysunku AoE, więc AoE nie zostało utworzone.',
    offMap: 'Podany --offset umieściłby żeton sterujący poza mapą.',
    size: 'Podaj --size jako pełną szerokość koła lub kwadratu, na przykład --size|5ft. Do innych kształtów użyj --radius.',
    selfShape:
      'Tylko pływające koło lub kwadrat o ustalonym promieniu może używać --controlTokName|self (na przykład --aoeType|circle, float z --radius|15ft).',
    controlTokColor: '--controlTokColor wymaga jednego z tych kolorów: {colours}.',
    noControlCharacter: 'Postać „{name}” musi być w dzienniku i mieć domyślny żeton.',
    noDefaultToken: 'Postać „{name}” nie ma domyślnego żetonu, więc AoE nie zostało utworzone.',
    remakeCharacter:
      'Najszybciej jest usunąć tę postać lub zmienić jej nazwę, a potem ponownie uruchomić piaskownicę API: SmartAoE utworzy nową postać z żetonem i zdolnościami.',
    setDefaultToken:
      'Aby samodzielnie ustawić domyślny żeton, umieść żeton na mapie i zaznacz go, a potem otwórz edycję postaci i ustaw zaznaczony żeton jako domyślny.',
    gmToldNoToken: 'AoE nie zostało utworzone: postać „{name}” nie ma domyślnego żetonu. MG wie już, jak to naprawić.',
    noControlSide: 'Żeton sterujący nie ma strony {side} (ma ich {count}).',
    noImage:
      'Nie udało się znaleźć obrazu domyślnego żetonu postaci {name}. Obraz musi być przesłany do Twojej biblioteki Roll20.',
    unexpected: 'Coś poszło nie tak: {message}',
    rollsFailed: 'Coś poszło nie tak przy przetwarzaniu rzutów. Roll20 zwrócił: {message}',
    jukebox: 'W tej grze nie ma utworu szafy grającej o nazwie {name}.',
    offsetNotNumber: '--offset nie jest liczbą. Wpisz go jako --offset|x,y w polach.',
    offsetRange: '--offset jest za daleko. Wpisz go jako --offset|x,y w polach (najwyżej 50).',
    resourceCost: 'Koszt --resource nie jest liczbą ({value}).',
    turnValue: 'Wartość --turnorder nie jest liczbą, więc użyto 0.',
    turnFormula: 'Formuła --turnorder nie jest liczbą, więc została pominięta.',
    blockedBy: 'Nieznana wartość --blockedBy. Użyj walls, „walls, spread” albo none.',
    whisperAll: 'Nieznana wartość --whisperAll. Użyj gm, caster albo everyone.',
    damageTo: 'Nieznana wartość --damageTo. Użyj npcs albo everyone.',
    layer: 'Nieznana wartość --aoeLayer. Użyj objects, token, gm, map albo foreground.',
    ignore: 'Wpisz --ignore jako --ignore|attributeName,value.',
    unknownParameter: 'Nieznany parametr: --{name}.',
    inlineRoll:
      'Rzut w linii {index} nie ma wyniku. Prawdopodobnie inny Mod przekazał to polecenie dalej bez jego rzutów, tak jak robi to !forselected z SelectManager. Wpisz rzut jako <<formula>> zamiast [[formula]], na przykład --damageFormula1|<<8d6>>, aby SmartAoE sam go wykonał.',
  },
  card: {
    target: 'Cel',
    roll: 'Rzut',
    passFail: 'Z/N?',
    damage: 'Obr.',
    dmg: 'Obr.:',
    pass: 'Z',
    fail: 'N',
    unnamed: 'Cel_{n}',
    editQuery: 'Obrażenia: {name} (x pomija cel)',
    held: 'Nie stosuje się automatycznie',
    editTitle: 'Zmień obrażenia albo pomiń ten cel',
    resistance: 'odporność',
    vulnerability: 'podatność',
    immunity: 'niewrażliwość',
    savePassed: 'udany rzut obronny',
    nothingSet:
      'Ten AoE nie ma ustawionego rzutu obronnego ani obrażeń, więc nic nie rzucono. Dodaj je za pomocą --dc, --saveFormula, --damageFormula1.',
  },
  handout: {
    versionLabel: 'Wersja',
    subtitle: 'Pomoc i dokumentacja',
    overview: {
      heading: 'Przegląd',
      body: 'SmartAoE rysuje obszary działania na mapach z siatką i konsekwentnie ustala, które pola i stworzenia są w środku. Potrafi wykonać rzuty obronne, zadać obrażenia (z odpornościami, podatnościami i niewrażliwościami), dodać znaczniki stanów i opublikować kartę wyników. Ten materiał jest tylko dla MG i jest odtwarzany przy każdym wczytaniu Moda.',
    },
    quickStart: {
      heading: 'Szybki start',
      steps: [
        'Zaznacz żeton czarującego i uruchom `!smartaoe menu`, a potem wybierz szablon czaru (albo uruchom własne makro `!smartaoe`; makro `AoEGenerator` szepcze menu prostych kształtów).',
        'Przesuwaj żeton sterujący (celownik), aby celować; stożki i linie biegną od czarującego w jego stronę.',
        'Zaznacz żeton sterujący i uruchom `!smarttrigger` (akcja żetonu Trigger-ALL). Rzuty obronne zostają wykonane, a karta wyników opublikowana.',
        'Z `--autoApply|true` obrażenia i znaczniki są nakładane od razu; w przeciwnym razie użyj „Zastosuj wszystko” lub przycisków na karcie. Kliknij obrażenia celu, aby je zmienić lub pominąć cel, a wynik wycofasz przyciskiem „Cofnij”.',
        'Usuń żeton sterujący (albo użyj `--instant|true`), aby usunąć AoE.',
      ],
    },
    spells: {
      heading: 'Szablony czarów',
      intro:
        'Gotowe kształty dla popularnych czarów i ataków obszarowych z Podręcznika Gracza 2014 i 2024 oraz Tasha’s Cauldron of Everything. Podane są tylko nazwa, kształt i rozmiar: dodaj rzut obronny, obrażenia i znaczniki, których potrzebuje Twoja gra, jako dodatkowe parametry. Ustawienie Zasady czarów wybiera listę i zasadę siatki.',
      usage: [
        'Menu: `!smartaoe spells` (dodaj `2014`, `2024`, `tce` albo `all`, aby wybrać inną listę) albo makro AoESpells utworzone przez `!smartaoe spells macro`.',
        'Jeden czar: `!smartaoe spell fireball`, z własnymi parametrami po nim, na przykład `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`.',
        'Komórki czarów: dodaj `--slot|3`, aby zużyć komórkę tego kręgu z karty czarującego, albo `--slot|ask`, aby otrzymać pytanie. Włącz ustawienie Komórki czarów, aby pytał każdy czar z menu. Sztuczki, zdolności klasowe i Dragon’s Breath nigdy nie pytają. Komórek Pact Magic z karty 2024 nie można zużyć przez `--slot` ani `--resource`: karta nie podaje Modom ich nazwy.',
        'Jeśli nic nie dodasz, karta wyników pokaże tylko, kto jest w obszarze, z kreskami zamiast rzutów.',
        'Czary oznaczone ⟳ tworzą trwały obszar: wyzwalaj go dla stworzenia, które w niego wchodzi lub zaczyna w nim turę, przez Trigger-Target (`!smartquery`). Pozostałe znikają po wyzwoleniu.',
        'Sześciany i kule pływają: przesuń żeton sterujący, aby je umieścić. Emanacje poruszają się razem z czarującym.',
      ],
      colSpell: 'Czar',
      colShape: 'Kształt',
      colBooks: 'Książki',
      colCommand: 'Polecenie',
    },
    commands: {
      heading: 'Polecenia',
      colCommand: 'Polecenie',
      colDesc: 'Opis',
      create: 'Tworzy AoE dla zaznaczonego żetonu (lub --selectedID). Zobacz Parametry poniżej.',
      menu: 'Szepcze menu: szablony czarów, kształty, ustawienia i pomoc.',
      spells:
        'Szepcze menu szablonów czarów; dodaj 2014, 2024, tce albo all, aby wybrać inną listę, lub macro, aby utworzyć makro AoESpells.',
      spell: 'Tworzy AoE jednego szablonu czaru dla zaznaczonego żetonu; dodatkowe parametry dopisuje się po nim.',
      set: 'Pokazuje ustawienia albo zmienia jedno z nich (tylko MG).',
      evasion:
        'Ustawia, które postacie, żetony lub znaczniki żetonów mają Unikanie albo Doskonalsze unikanie (tylko MG).',
      removed: 'Pokazuje żetony zdjęte z planszy przy 0 PW, aby je usunąć lub przywrócić (tylko MG).',
      help: 'Odtwarza ten materiał pomocy i szepcze link do niego.',
      trigger:
        'Wyzwala AoE zaznaczonego żetonu sterującego (lub tego o podanym id) na wszystkim, co jest w środku. Zaznaczenie jednego z pól AoE też działa.',
      query:
        'Wyzwala tylko te AoE, które nachodzą na pole żetonu, np. `!smartquery @{target|Choose a Target|token_id}` dla efektów na początku/końcu tury.',
      rotate: 'Przenosi punkt początkowy stożka do następnego narożnika lub boku czarującego.',
      remove: 'Usuwa wszystkie AoE i żetony sterujące powiązane z zaznaczonym żetonem.',
      clearCache:
        'Usuwa wszystkie zapisane powiązania AoE w grze (żetony i rysunki zostają). Używaj tylko, gdy powiązania są uszkodzone.',
      apply: 'Używane przez przyciski na karcie wyników. Zwykle nie wpisuje się tego ręcznie.',
    },
    params: {
      heading: 'Parametry !smartaoe',
      intro: 'Wielkość liter w parametrach nie ma znaczenia. Opcje tak/nie przyjmują true/yes/1 i false/no/0.',
      colParameter: 'Parametr',
      colValues: 'Wartości',
      colDefault: 'Domyślnie',
      groups: {
        shape: 'Kształt i położenie',
        control: 'Żeton sterujący i wygląd',
        saves: 'Rzuty obronne, obrażenia i znaczniki',
        card: 'Karta czatu',
      },
      rows: {
        aoeType: {
          values:
            'line, square, circle, PFcircle, wall, cone[, kąt], PFcone, 5econe; dodaj „, float” do kwadratów i kół, aby je odczepić',
          def: 'line',
        },
        radius: { values: 'liczba z jednostkami (30ft, 6u), sama liczba = piksele, albo variable', def: 'variable' },
        size: {
          values: 'pełna szerokość koła lub kwadratu (5ft to jedno pole 5 st.); --radius to połowa szerokości',
          def: 'brak',
        },
        width: { values: 'grubość ściany (tylko wall)', def: '1 pole' },
        origin: { values: 'center, nearest albo „nearest, face”', def: 'center' },
        offset: { values: 'przesunięcie x, y punktu początkowego od czarującego, w polach siatki', def: '0, 0' },
        forceIntersection: { values: 'przyciągaj żeton sterujący do przecięć siatki', def: 'auto' },
        minArea: { values: 'część (0–1) pola / żetonu, która musi być pokryta', def: '0.01' },
        instant: { values: 'usuń żeton sterujący po wyzwoleniu', def: 'false' },
        affectsCaster: { values: 'czarujący może zostać objęty działaniem', def: 'false' },
        blockedBy: {
          values:
            'walls (zatrzymuje się na ścianach i zamkniętych drzwiach), „walls, spread” (też opływa narożniki) albo none',
          def: 'none',
        },
        aoeLayer: {
          values: 'objects/token, gm, map albo foreground (map omija problem warstw w Jumpgate)',
          def: 'z ustawienia',
        },
        ids: {
          values: 'id żetonu czarującego / id sterującego gracza (dla wywołań z innych Modów)',
          def: 'zaznaczenie',
        },
        once: {
          values:
            'id, z którym można utworzyć tylko jedno AoE, więc gdy kilka przycisków oferuje ten sam efekt, umieszcza go tylko pierwsze kliknięcie; CRL podaje nowe dla każdego rzutu',
          def: 'brak',
        },
        controlTokName: { values: 'postać, której domyślny żeton jest używany, albo self', def: 'AoEControlToken' },
        controlTokSize: { values: 'rozmiar w polach / strona żetonu wielostronnego', def: '1 / domyślna' },
        controlTokColor: {
          values:
            'kolor celownika AoEControlToken: default, red, blue, cyan, green, yellow, orange, purple, pink, white, black',
          def: 'z ustawienia',
        },
        isDrawing: { values: 'flaga rysunku żetonu sterującego / tekst podpowiedzi', def: 'false / brak' },
        aoeColor: { values: '#RRGGBBAA wypełnienie / #RRGGBB obrys, albo player', def: '#ff000050 / #ff0000' },
        gridColor: { values: 'kolor linii siatki (alfa 00 ukrywa) / obrys bez wypełnienia', def: '#000000 / false' },
        aoeImage: {
          values:
            'adres obrazu z Twojej biblioteki Roll20, pokazywanego pod stworzeniami zamiast pól (tylko koła i kwadraty)',
          def: 'brak',
        },
        fx: { values: 'efekt Roll20 <typ>-<kolor> na każdym objętym polu', def: 'brak' },
        sounds: { values: 'nazwy utworów szafy grającej', def: 'brak' },
        turnorder: { values: 'name, value, formula, linked', def: 'linked' },
        dc: {
          values:
            'ST rzutu obronnego: liczba, suma taka jak 13+4 albo wartość z karty postaci czarującego, np. spell_save_dc',
          def: '0',
        },
        saveFormula: {
          values:
            'nazwany rzut obronny: 5eSTR, 5eDEX, 5eCON, 5eINT, 5eWIS, 5eCHA (D&D 5e); pf1FORT, pf1REF, pf1WILL (karta Pathfinder by Roll20); pfcFORT, pfcREF, pfcWILL (karta Pathfinder Community); pf2FORT, pf2REF, pf2WILL (karta Pathfinder Second Edition by Roll20). Albo własna formuła: <<…>> i a{…} są rzucane osobno dla każdego celu, ale [[…]] jest rzucane tylko raz, więc wszystkie cele dostają ten sam wynik',
          def: 'brak',
        },
        noSave: {
          values: 'bez rzutu obronnego (przyjmowane, gdy nie ma --saveFormula) / attrName, value, aby pominąć postacie',
          def: 'false / brak',
        },
        evasion: {
          values:
            'dex, ref albo other: jaki rzut wykonuje Twoja własna --saveFormula / true albo false: czy Unikanie działa, niezależnie od rzutu obronnego',
          def: 'z rzutu obronnego / auto',
        },
        damageFormula: {
          values: 'liczba lub rzut dla każdej, do 10 formuł; wartość ujemna leczy; każdej można użyć samodzielnie',
          def: 'brak',
        },
        damageType: { values: 'typ obrażeń każdej formuły', def: 'brak' },
        damageSaveRule: { values: 'działanie przy udanym rzucie obronnym', def: '*0.5' },
        bar: { values: 'pasek(-ki) do zmiany, np. 3,1 / nakładaj bez przycisków na czacie', def: '1 / false' },
        damageTo: {
          values:
            'npcs albo everyone: czyje punkty wytrzymałości zmieniają „Zastosuj wszystko” i --autoApply. Przy npcs obrażenia postaci gracza czekają na własny przycisk „Zastosuj”',
          def: 'z ustawienia',
        },
        defences: {
          values:
            'atrybuty z listą obron celu; AoE liczą się jako magiczne, więc typy, na które jest odporność tylko od niemagicznych ataków, są pomijane',
          def: 'npc_resistances …',
        },
        rules: { values: 'działanie dla odporności / podatności (niewrażliwość to *0)', def: '*0.5 / *2' },
        resource: {
          values:
            'attrName, cost, alias, limit: zasób (np. komórka czarów), który wydaje czarujący. Odlicza w dół do 0 albo, z limitem (liczba, max lub atrybut), w górę do niego. Komórki czarów z karty 2024 (lvlN_slots_expended) liczą w górę do lvlN_slots_total bez limitu',
          def: 'koszt 1',
        },
        slot: {
          values:
            'tylko z !smartaoe spell: krąg komórki czaru do zużycia (3), ask, aby otrzymać pytanie, albo none. Jeśli obszar zostanie usunięty przed wyzwoleniem, pojawi się propozycja zwrotu komórki',
          def: 'brak',
        },
        globalDamage: {
          values:
            'true: dodaje Global Damage Modifiers zaznaczone na karcie D&D 5e (2014) czarującego, np. Rage, każdy z własnym typem obrażeń. Leczenie się nie zmienia. Karta 2024 ich nie ma',
          def: 'false',
        },
        conditions: { values: 'znacznik(i) przy nieudanym / udanym rzucie obronnym (@# dodaje liczbę)', def: 'brak' },
        zeroHP: {
          values:
            'znacznik, gdy ostatni pasek osiągnie 0 / zdejmij żeton z planszy przy 0 i zapytaj MG, czy go usunąć, czy przywrócić',
          def: 'brak / false',
        },
        casterCondition: { values: 'znacznik na czarującym albo „marker, onFail”', def: 'brak' },
        cardText: { values: 'tytuł, podtytuły i opis karty (%br% = nowa linia)', def: 'SmartAoE' },
        hideNames: { values: 'pokazuj cele jako Target_1, Target_2…', def: 'false' },
        whisper: {
          values:
            'kto dostaje całą kartę: gm (tylko MG), true albo caster (gracz czarującego), false albo everyone / true szepcze MG tylko wyniki',
          def: 'z ustawienia / false',
        },
        styling: {
          values:
            '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
          def: 'zob. README',
        },
      },
    },
    examples: {
      heading: 'Przykłady',
      oneTarget: 'Jeden cel, na przykład Inflict Wounds: obszar jednego pola',
      cube: 'Swobodnie pływający sześcian 20 st.',
      cone: 'Stożek 5e obracający się wokół czarującego',
      fireball: 'Fireball: rzut obronny ZRC, połowa obrażeń, znacznik 0 PW',
      extraDamage:
        'Dodatkowe obrażenia ze zdolności w jednym rzucie: zionięcie 1d10 z Brutalnym uderzeniem, Furią i Szałem',
      healing: 'Leczenie bez rzutu obronnego',
      sheetRoll:
        'Użycie rzutu na obrażenia z karty postaci (wymaga Moda Customizable Roll Listener): rzuć na karcie, a potem kliknij przycisk na czacie. Jeśli kilka żetonów ma tę samą postać, najpierw zaznacz żeton czarującego',
    },
    grid: {
      heading: 'Zasady siatki według systemu gry',
      intro:
        'Dwa ustawienia decydują, które pola i stworzenia trafia AoE: `--minGridArea` (jaka część pola musi być pokryta, aby się liczyło) i `--minTokArea` (jaka część żetonu musi być w liczonych polach). Oba domyślnie wynoszą `0.01`, więc liczy się prawie każde nachodzenie. Ustaw je zgodnie z zasadami swojej gry:',
      colRules: 'Zasady',
      colSettings: 'Ustawienia',
      rows: [
        [
          'D&D 5e 2024: obszar pokrywający co najmniej połowę pola działa na całe pole',
          '`--minGridArea|0.5`; stożki z `--aoeType|5econe`',
        ],
        [
          'D&D 5e 2014, DMG: zasada połowy pola jest podana dla obszarów okrągłych (kule, walce)',
          '`--minGridArea|0.5` na kołach; wartości domyślne na innych kształtach',
        ],
        [
          'D&D 5e 2014, metoda szablonów z Xanathar’s: pole się liczy, jeśli jakakolwiek jego część jest pod szablonem',
          'Wartości domyślne (`0.01` / `0.01`); stożki z `5econe`',
        ],
        [
          'Pathfinder 1e, D&D 3.5, Starfinder 1e: wybuchy i stożki zaczynają się na przecięciu siatki, co druga przekątna liczy się podwójnie, a pole jest w obszarze, jeśli jest w nim jego dalsza krawędź',
          '`--aoeType|PFcircle, float` albo `PFcone` z `--forceIntersection|1` (sprawdza najdalszy narożnik każdego pola)',
        ],
        [
          'Pathfinder 2e, Starfinder 2e: wybuchy zaczynają się w narożniku siatki i są mierzone jak ruch; stworzenie jest trafione, jeśli dowolne pole jego przestrzeni jest w obszarze',
          '`PFcircle` z `--forceIntersection|1` dla wybuchów, `PFcone` dla stożków, `line` dla linii; zostaw `--minTokArea` na `0.01`. Emanacje (od boków przestrzeni stworzenia) nie są odwzorowane dokładnie: najbliżej jest `PFcircle` ze środka Średniego stworzenia',
        ],
        [
          'Szablony, przy których działanie obejmuje każde stworzenie dotknięte szablonem',
          'Wartości domyślne (`0.01` / `0.01`)',
        ],
        [
          'Pole liczy się tylko, jeśli jego środek jest w obszarze',
          'Brak dokładnego ustawienia; dla kół najbliżej jest `--minGridArea|0.5`',
        ],
      ],
      ruling:
        '**Narysowane pola rozstrzygają.** SmartAoE oblicza, jaką część każdego pola pokrywa kształt, i rysuje tylko liczone pola, więc nie trzeba oceniać krawędzi szablonu na oko, niezależnie od używanej zasady.',
      size: '**Rozmiar stworzenia.** O trafieniu decydują pola, a nie to, jaką część stworzenia pokrywa obszar. Żeton jest trafiony, gdy co najmniej `--minTokArea` jego powierzchni leży w liczonych polach. Przy domyślnym `0.01` Drobne stworzenie w liczonym polu jest trafione bez względu na to, jak mały jest jego żeton, a żeton leżący na kilku polach jest trafiony, jeśli jakakolwiek jego część jest w liczonym polu. Podnieś `--minTokArea` (np. `0.5`) tylko wtedy, gdy przy Twoim stole większość przestrzeni stworzenia ma być w środku.',
      note: 'SmartAoE potrzebuje strony z siatką. To tylko wskazówki: sprawdź w podręczniku zasad, bo przy wielu stołach stosuje się domowe zasady dla obszarów działania.',
    },
    integration: {
      heading: 'Inne Mody',
      body: 'Mody mogą reagować na zmiany żetonów przez SmartAoE za pomocą `SmartAoE.ObserveTokenChange(fn)` i odczytywać użyte przez niego tagi znacznika 0 PW za pomocą `SmartAoE.ZeroHPMarkers()`. HealthColors korzysta z obu. Dla Modów, które słuchają tylko TokenMod, włącz ustawienie Obrażenia przez TokenMod. Wyzwalacze ScriptCards wymagają też atrybutu `listen_to_tokenmod` o wartości `1` u postaci `ScriptCards_Triggers`.',
    },
    tips: {
      heading: 'Wskazówki i znane ograniczenia',
      rows: [
        [
          'Zmniejszone obrażenia',
          'Najedź myszą na obrażenia celu na karcie wyników, aby zobaczyć, co je zmieniło, np. „32 ogień → 16 (odporność) → 8 (udany rzut obronny)”.',
        ],
        [
          'Warstwy w Jumpgate',
          'W Jumpgate pola AoE mogą zasłaniać żetony (problem Roll20). Uruchom `!smartaoe set aoeLayer auto` albo dodaj `--aoeLayer|map`. Żeton sterujący pozostaje na wierzchu, więc zawsze możesz go przesunąć. Jeśli obszar przy ustawieniu „Pierwszy plan” się nie pokazuje, gra jest otwarta w Legacy, które nie potrafi narysować tej warstwy: wybierz „Mapa”.',
        ],
        [
          'Powolne rysowanie',
          'Wszystkie pola są rysowane od nowa przy każdym ruchu żetonu sterującego. Jeśli na Twoim komputerze trwa to długo, rysuj mniej dzięki `--outlineOnly|true` albo `--aoeImage`. Aby używać tego wszędzie, wpisz to w ustawieniu Parametry domyślne.',
        ],
        [
          'Przyczepione kwadraty i koła',
          'Kwadraty i koła o stałym promieniu bez `float` pasują tylko do czarujących zajmujących jedno pole.',
        ],
        [
          'Długość linii',
          'Linie używają rzeczywistej odległości, więc przekątne są krótsze niż przy liczeniu pól w 5e. Pomiń `--radius` i ustaw żeton ręcznie, aby policzyć dokładnie.',
        ],
        [
          'Wywołanie z innych Modów',
          'Przekaż `--selectedID` i `--playerID` albo zainstaluj SelectManager i raz uruchom `!smconfig +playerid`.',
        ],
        [
          '!forselected i rzuty w linii',
          '`!forselected` z SelectManager gubi rzuty w linii, więc wpisuj rzuty jako `<<…>>` zamiast `[[…]]`, np. `--damageFormula1|<<8d6>>`.',
        ],
        [
          'Karty 2024 (Beacon)',
          'Używaj Mod Script Sandbox v1.5. Rzuty obronne, atrybuty typów obrażeń, `--ignore` i `--resource` odczytują kartę 2024; komórki czarów (`lvlN_slots_expended`) liczą w górę do `lvlN_slots_total`. Odporność na magię pochodzi z cechy o tej nazwie. Obrażenia na pasku połączonym z punktami wytrzymałości na karcie (`hp`) zmieniają też kartę. Jeśli nigdy nie zmieniano ich na karcie, Roll20 zmienia tylko pasek: zmień je tam raz.',
        ],
        [
          'Postać gracza czy BN?',
          'Przy „Tylko BN” SmartAoE kieruje się kartą. Postać z D&D lub Pathfindera to BN, gdy jej karta jest ustawiona jako BN, a na karcie 2024 także wtedy, gdy ma skalę wyzwania. Jeśli karta tego nie podaje, BN to postać, której nie kontroluje żaden gracz.',
        ],
        [
          'Brak domyślnego żetonu',
          'Postać `AoEControlToken` musi mieć domyślny żeton. Jeśli komunikat mówi, że go nie ma, usuń tę postać lub zmień jej nazwę i ponownie uruchom piaskownicę API: SmartAoE utworzy nową.',
        ],
        [
          'Nieaktualne powiązania',
          'Jeśli AoE przestały pasować do mapy (np. po skopiowaniu stron), uruchom `!smartclearcache`.',
        ],
        [
          'Obrazy w przyciskach czatu',
          'Roll20 usuwa odnośnik z przycisku czatu, gdy w jego poleceniu dwukropek występuje przed jakimkolwiek `/`, `?` lub `#`, więc kliknięcie nic nie robi. Jeśli przycisk z obrazem nic nie robi, pomiń `https://`: `--aoeImage|files.d20.io/images/…`.',
        ],
      ],
    },
    settings: {
      heading: 'Ustawienia',
      intro: 'Zmieniaj je przez `!smartaoe set` albo na stronie Moda w ekranie API Scripts.',
      colKey: 'Ustawienie',
      colName: 'Nazwa',
      colDesc: 'Opis',
    },
    languages: {
      heading: 'Języki',
      body: 'Menu, komunikaty, karty czatu SmartAoE i ten materiał mogą być wyświetlane w tych językach. Nazwy czarów i --parameters pozostają po angielsku.',
      switch: 'Kliknij kod, aby przełączyć na ten język.',
      colCode: 'Kod',
      colName: 'Język',
      colNative: 'Nazwa rodzima',
    },
    credits: {
      heading: 'Autorzy',
      original: 'Autor oryginału:',
      maintainer: 'Opiekun:',
    },
    footer: 'Pełna dokumentacja: wiki.roll20.net/SmartAoE',
  },
};

export default TRANSLATION;
