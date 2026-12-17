const TRANSLATION = {
  welcome: {
    body: '**Hexploration {version}** jest gotowy. Narysuj kształty nad obszarem do ukrycia, zaznacz je i kliknij „Wypełnij”. Materiał „{deck}” ma przycisk dla każdego polecenia.',
  },
  ready: {
    body: '**Hexploration {version}** jest gotowy.',
    hint: 'Aby przy każdym uruchomieniu piaskownicy API widzieć krótką kartę gotowości, włącz „{setting}” w Ustawieniach.',
  },
  titles: {
    ready: 'Hexploration jest gotowy.',
    settings: 'Ustawienia Hexploration',
    languages: 'Wybierz język',
    pageSettings: 'Ustawienia strony: {page}',
    status: 'Status Hexploration: {page}',
    help: 'Polecenia Hexploration',
    confirm: 'Potwierdź',
  },
  discovery: {
    title: 'Odkryto lokalizację',
  },
  menu: {
    draw: 'Rysowanie',
    reveal: 'Odkrywanie i zakrywanie',
    locations: 'Lokalizacje',
    tools: 'Narzędzia',
    layerInUse: 'Warstwa, na której rysowane są nowe heksy: {layer}.',
    pageSettingsHelp:
      'Te ustawienia dotyczą tylko tej strony. Ustawienia oznaczone ★ nadpisują ustawienia globalne.',
  },
  buttons: {
    fill: 'Wypełnij',
    fillInverse: 'Odwrotne wypełnienie',
    undo: 'Cofnij wypełnienie',
    reveal: 'Odkryj',
    conceal: 'Zakryj',
    explore: 'Eksploruj',
    revealPage: 'Odkryj stronę',
    resetPage: 'Wyczyść stronę',
    mark: 'Oznacz lokalizację',
    unmark: 'Usuń oznaczenie',
    name: 'Nazwij heks',
    place: 'Ukryte miejsce',
    explorer: 'Odkrywca',
    explorerOff: 'Nie jest odkrywcą',
    settings: 'Ustawienia',
    pageSettings: 'Ustawienia strony',
    status: 'Status',
    rescan: 'Skanuj ponownie',
    calibrate: 'Kalibruj',
    calibrateReset: 'Zresetuj kalibrację',
    help: 'Pomoc',
    menu: 'Menu',
    clearOverrides: 'Usuń nadpisania',
    confirmReset: 'Tak, usuń wszystkie heksy',
    hideReady: 'Ukryj przy wczytaniu',
    deck: 'Panel poleceń',
  },
  prompts: {
    name: 'Nazwa lokalizacji (pozostaw pustą, aby usunąć nazwę)',
    place: 'Nazwa miejsca (pozostaw pustą, aby usunąć miejsce)',
  },
  values: {
    on: 'Włączone',
    off: 'Wyłączone',
    none: 'Brak',
    hexLayer: {
      auto: 'Auto (pierwszy plan, jeśli jest dostępny)',
      foreground: 'warstwa pierwszego planu',
      objects: 'warstwa żetonów',
    },
    revealBy: {
      players: 'Żetony graczy',
      characters: 'Żetony postaci',
      all: 'Wszystkie żetony',
    },
    revealMode: {
      clear: 'Usuwanie',
      glimpse: 'Przebłysk',
    },
    announce: {
      all: 'Wszyscy',
      gm: 'Tylko MG',
      off: 'Wyłączone',
    },
    orientation: {
      vertical: 'Hex (V)',
      horizontal: 'Hex (H)',
    },
    fillKind: {
      fill: 'Wypełnienie',
      fillInverse: 'Odwrotne wypełnienie',
      conceal: 'Zakrycie',
    },
  },
  settings: {
    language: {
      label: 'Język',
      desc: 'Język menu, komunikatów i materiałów.',
    },
    hexLayer: {
      label: 'Warstwa heksów',
      desc: 'Warstwa, na której rysowane są nowe heksy. Auto próbuje użyć warstwy pierwszego planu (nad żetonami), a jeśli gra jej nie obsługuje, używa warstwy żetonów.',
    },
    fillColor: {
      label: 'Kolor wypełnienia',
      desc: 'Kolor nowych heksów. Dla półprzezroczystych heksów użyj rgba(), na przykład rgba(0,0,0,0.8).',
    },
    strokeColor: {
      label: 'Kolor obramowania',
      desc: 'Kolor obramowania nowych heksów.',
    },
    labelColor: {
      label: 'Kolor etykiet',
      desc: 'Kolor etykiet z nazwami, widocznych tylko dla MG, na nazwanych heksach.',
    },
    glimpseColor: {
      label: 'Kolor przebłysku',
      desc: 'Kolor, jaki przyjmują heksy objęte przebłyskiem (tryb odkrywania „Przebłysk”). Użyj półprzezroczystego koloru rgba().',
    },
    strokeWidth: {
      label: 'Szerokość obramowania',
      desc: 'Szerokość obramowania nowych heksów w pikselach (od 0 do 20).',
    },
    maxDistance: {
      label: 'Odległość odkrywania heksów',
      desc: 'Zapisywana w heksach w chwili wypełniania, więc ustaw ją przed wypełnieniem: późniejsza zmiana nie dotyczy heksów, które już są na mapie. Żeton musi być najwyżej tyle heksów od nich, aby je odkryć, niezależnie od tego, jak daleko widzi; przy 0 odkrywa się je tylko przez wejście na nie. Przydaje się dla gór i lasów. Pozostaw puste, aby nie było ograniczenia.',
    },
    revealDistance: {
      label: 'Zasięg wzroku',
      desc: 'Ile heksów wokół poruszającego się żetonu zostaje odkrytych (od 0 do 20). Przy 0 odkrywane są tylko heksy, przez które przechodzi żeton.',
    },
    lineOfSight: {
      label: 'Linia wzroku',
      desc: 'Gdy ta opcja jest włączona, heksy, które pozostają zakryte (np. góry wypełnione z ustawioną „Odległością odkrywania heksów”), zasłaniają heksy za nimi. Ma to znaczenie tylko wtedy, gdy „Zasięg wzroku” wynosi 2 lub więcej.',
    },
    revealPath: {
      label: 'Odkrywaj wzdłuż ścieżki',
      desc: 'Gdy ta opcja jest włączona, odkrywany jest każdy heks, przez który przechodzi przeciągany żeton (łącznie z punktami pośrednimi), a nie tylko ten, na którym się zatrzymuje.',
    },
    revealBy: {
      label: 'Żetony odkrywające',
      desc: 'Które żetony na warstwie żetonów odkrywają heksy: żetony kontrolowane przez gracza, żetony reprezentujące dowolną postać albo wszystkie żetony.',
    },
    revealMode: {
      label: 'Tryb odkrywania',
      desc: 'W trybie „Usuwanie” heksy w zasięgu wzroku są usuwane. W trybie „Przebłysk” stają się półprzezroczyste i znikają dopiero, gdy wejdzie na nie żeton.',
    },
    announce: {
      label: 'Ogłaszaj odkrycia',
      desc: 'Kto widzi wiadomość na czacie, gdy zostanie odkryta nazwana lokalizacja.',
    },
    pingDiscoveries: {
      label: 'Pinguj odkrycia',
      desc: 'Gdy ta opcja jest włączona, odkrycie nazwanej lokalizacji przenosi do niej widok graczy pingiem.',
    },
    showReadyMessage: {
      label: 'Pokazuj komunikat gotowości przy wczytaniu',
      desc: 'Przy każdym uruchomieniu piaskownicy API MG dostaje szeptem krótką kartę z przyciskami Menu, Pomoc i Ustawienia.',
    },
    hideCoveredTokens: {
      label: 'Ukrywaj zakryte żetony',
      desc: 'Roll20 rysuje nazwy, paski i aury nad heksami. Gdy ta opcja jest włączona, żetony pod zakrytym heksem mają wyłączone widoczne dla graczy nazwę, paski i aury, a po odkryciu są one włączane z powrotem.',
    },
  },
  status: {
    engine: 'Silnik gry',
    grid: 'Siatka',
    layer: 'Warstwa heksów',
    hexes: 'Heksy',
    named: 'Nazwane heksy',
    icons: 'Żetony lokalizacji',
    areas: 'Lokalizacje obszarowe',
    places: 'Ukryte miejsca',
    foundPlaces: 'Znalezione miejsca',
    explorers: 'Żetony odkrywców',
    glimpsed: 'Heksy w przebłysku',
    pending: 'Lokalizacje czekające na wypełnienie',
    calibrated: 'Skalibrowano',
    overrides: 'Nadpisania strony',
    undo: 'Można cofnąć',
  },
  messages: {
    filled:
      'Wypełnianie zakończone. Narysowane heksy: {created}. Ze zmienionym stylem: {restyled}. Ukryte lokalizacje: {icons}.',
    revealed: 'Odkryte heksy: {count}.',
    revealedPage: 'Odkryto wszystkie heksy na stronie ({count}).',
    confirmReset:
      'Usunąć wszystkie heksy ze strony „{page}” ({count})? Ukryte lokalizacje wrócą na swoją warstwę. „Cofnij wypełnienie” nie może tego odwrócić.',
    resetPage: 'Heksy usunięte ze strony: {count}.',
    undone:
      'Cofnięto ostatnie wypełnienie. Usunięte heksy: {removed}. Heksy z przywróconym stylem: {restored}.',
    named: 'Heksy nazwane „{name}”: {count}.',
    unnamed: 'Usunięte nazwy: {count}.',
    marked:
      'Lokalizacje ukryte w istniejących heksach: {attached}. Czekające na następne wypełnienie, które je obejmie: {pending}.',
    unmarked: 'Żetony, które nie są już lokalizacjami: {count}.',
    placed: 'Ukryte miejsca nazwane „{name}”: {count}. Ich celowniki są na warstwie MG.',
    placesRemoved: 'Usunięte ukryte miejsca: {count}.',
    explorersSet: 'Żetony odkrywców: {count}. Odkryte heksy: {revealed}.',
    explorersCleared: 'Żetony, które nie są już odkrywcami: {count}.',
    settingChanged: 'Ustawienie „{setting}”: {value}.',
    rescanned:
      'Ponowne skanowanie zakończone. Zachowane: {kept}. Przejęte: {adopted}. Przeniesione: {moved}. Brakujące i zapomniane: {dropped}. Ponownie połączone etykiety: {labels}. Ponownie połączone żetony lokalizacji: {icons}.',
    calibrated:
      'Skalibrowano siatkę (krok kolumny {colStep}px, krok wiersza {rowStep}px). Ponowne skanowanie: zachowane {kept}, przeniesione {moved}, przejęte {adopted}.',
    calibrationReset:
      'Usunięto kalibrację. Ponowne skanowanie: zachowane {kept}, przeniesione {moved}, przejęte {adopted}.',
    journalRebuilt: 'Materiały „{help}” i „{deck}” zostały utworzone na nowo.',
    migrated:
      'Twoje mapy heksowe z Hexploration 1.x zostały zaktualizowane. Jeśli ta gra została skopiowana z gry Legacy, uruchom „Skanuj ponownie” na każdej stronie z mapą heksową.',
    pruned:
      'Zapisane heksy, które już nie istnieją i zostały zapomniane: {dropped}. Jeśli ta gra lub strona została skopiowana, uruchom „Skanuj ponownie” na stronie, aby ponownie odnaleźć jej heksy.',
  },
  warnings: {
    foregroundUnavailable:
      'Ta gra nie obsługuje rysowania na warstwie pierwszego planu, więc heksy zostały narysowane na warstwie żetonów.',
    someFailed:
      'Heksy, których nie udało się narysować: {count}. Szczegóły znajdziesz w konsoli API.',
  },
  errors: {
    noPage: 'Nie udało się znaleźć strony, na której można pracować.',
    notHex: 'Ta strona nie używa siatki heksowej.',
    noPolygons: 'Zaznacz jeden lub więcej narysowanych kształtów do wypełnienia.',
    emptyArea: 'Zaznaczony obszar nie zawiera żadnego środka heksu.',
    tooMany: 'Za jednym razem powstałoby zbyt wiele heksów ({count}).',
    nothingToConceal: 'Zaznacz narysowane kształty lub żetony do zakrycia.',
    nothingToReveal: 'Zaznacz heksy, narysowane kształty lub żetony do odkrycia.',
    noTokens: 'Najpierw zaznacz jeden lub więcej żetonów.',
    noLocations: 'Najpierw zaznacz jeden lub więcej żetonów lub pinezek na mapie.',
    noHexes: 'Najpierw zaznacz jeden lub więcej heksów (lub żetonów stojących na heksach).',
    nothingToUndo: 'Nie ma wypełnienia do cofnięcia.',
    unknownCommand: 'Nieznane polecenie: {command}',
    unknownSetting: 'Nieznane ustawienie: {key}',
    unknownPageSetting: 'Ustawienia, które można zmienić osobno dla strony: {keys}',
    invalidValue: '„{value}” nie jest prawidłową wartością dla {key}.',
    calibrateNeedsTokens: 'Zaznacz jeden lub dwa żetony przyciągnięte do środków heksów.',
    calibrateFailed: 'Tych żetonów nie można użyć do kalibracji.',
    unexpected: 'Coś poszło nie tak: {message}',
  },
  hints: {
    noPage: 'Otwórz stronę, na której chcesz pracować, lub zaznacz coś na niej.',
    notHex: 'Ustaw siatkę strony na Hex (V) lub Hex (H) w ustawieniach strony.',
    noPolygons:
      'Narysuj wokół obszaru wielokąt, prostokąt, elipsę lub kształt odręczny, zaznacz go i spróbuj ponownie.',
    emptyArea: 'Narysuj większy kształt lub sprawdź ustawienia siatki strony.',
    tooMany: 'Wypełnij mniejszy obszar lub podziel obszar na kilka kształtów.',
    noHexes:
      'Heksy znajdują się na warstwie pierwszego planu lub na warstwie żetonów; przejdź na tę warstwę, aby je zaznaczyć.',
    unknownCommand: 'Wpisz !hexploration help, aby wyświetlić listę poleceń.',
    unknownSetting: 'Wpisz !hexploration set, aby zobaczyć wszystkie ustawienia.',
    calibrateNeedsTokens:
      'Przyciągnij żeton do środka heksu i zaznacz go. Aby skorygować także rozmiar heksu, zaznacz drugi żeton przyciągnięty do sąsiedniego heksu w tym samym rzędzie (Hex V) lub kolumnie (Hex H).',
    calibrateFailed:
      'Oba żetony muszą być w tym samym rzędzie (Hex V) lub w tej samej kolumnie (Hex H), co najmniej jeden heks od siebie.',
    unexpected: 'Szczegóły znajdziesz w dzienniku konsoli API.',
  },
  help: {
    menu: 'Pokaż menu.',
    fill: 'Zakryj heksami zaznaczone narysowane kształty.',
    fillInverse: 'Zakryj całą stronę oprócz wnętrza zaznaczonych kształtów.',
    undo: 'Cofnij ostatnie wypełnienie, odwrotne wypełnienie lub zakrycie i przywróć użyte kształty.',
    reveal: 'Odkryj zaznaczone heksy oraz heksy pod zaznaczonymi kształtami i żetonami.',
    revealPage: 'Odkryj wszystkie heksy na stronie bez ogłoszeń.',
    conceal: 'Ponownie zakryj heksami obszar pod zaznaczonymi kształtami i żetonami.',
    explore: 'Odkryj teren wokół zaznaczonych żetonów, jakby właśnie się tam przesunęły.',
    resetPage: 'Usuń wszystkie heksy ze strony (najpierw pyta).',
    name: 'Nazwij zaznaczone heksy lub heksy pod zaznaczonymi żetonami. Pozostaw nazwę pustą, aby ją usunąć.',
    mark: 'Zamień zaznaczone żetony w ukryte lokalizacje.',
    unmark: 'Zaznaczone żetony przestają być ukrytymi lokalizacjami.',
    place:
      'Zamień zaznaczone heksy (lub heksy pod zaznaczonymi żetonami lub pinezkami) w ukryte miejsca oznaczone celownikiem na warstwie MG. Pozostaw nazwę pustą, aby je usunąć.',
    explorer:
      'Pozwól zaznaczonym żetonom odkrywać heksy bez względu na to, co przedstawiają: dom, wóz, statek albo znacznik drużyny.',
    explorerOff: 'Zaznaczone żetony przestają być odkrywcami.',
    set: 'Zmień ustawienie lub pokaż wszystkie ustawienia.',
    pageSet: 'Nadpisz ustawienie odkrywania tylko na bieżącej stronie.',
    pageClear: 'Usuń nadpisania bieżącej strony.',
    rescan: 'Odbuduj listę heksów strony, na przykład po skopiowaniu strony lub gry.',
    calibrate:
      'Dopasuj siatkę heksów do jednego lub dwóch zaznaczonych żetonów przyciągniętych do środków heksów.',
    calibrateReset: 'Usuń kalibrację bieżącej strony.',
    status: 'Pokaż, co Hexploration wie o bieżącej stronie.',
    journal: 'Utwórz na nowo materiały „Pomoc” i „Panel poleceń”.',
    help: 'Pokaż tę listę.',
    handout: 'Pełne instrukcje znajdziesz w materiale „{name}”.',
  },
  deck: {
    drawDesc:
      'Narysuj kształty wokół obszaru, zaznacz je i wypełnij. „Cofnij wypełnienie” cofa ostatnie wypełnienie.',
    revealDesc:
      'Zaznacz heksy, kształty lub żetony, aby je odkryć lub ponownie zakryć. „Eksploruj” odkrywa teren wokół zaznaczonych żetonów, jakby właśnie się przesunęły.',
    placesDesc:
      'Zaznacz żetony lub pinezki, aby ukryć je jako lokalizacje; zaznacz heksy, aby utworzyć ukryte miejsce z celownikiem MG; zaznacz żeton domu lub statku, aby uczynić go odkrywcą.',
    toolsDesc:
      'Ustawienia, nadpisania stron, status, ponowne skanowanie skopiowanych stron i kalibracja siatki.',
    footer: 'Pełne instrukcje znajdziesz w materiale „{help}”.',
  },
  handout: {
    versionLabel: 'Wersja',
    subtitle: 'Eksploracja heks po heksie w Roll20',
    footer: 'Materiał „{deck}” pozwala sterować wszystkim jednym kliknięciem.',
    overview: {
      heading: 'Przegląd',
      body: 'Hexploration zakrywa mapę heksową nieprzezroczystymi heksami. Gdy drużyna się porusza, heksy, przez które przechodzi (oraz, jeśli chcesz, heksy wokół niej), są usuwane, więc mapa odsłania się heks po heksie. Pod heksami można ukryć lokalizacje, które zostaną ogłoszone po znalezieniu. Mod działa w grach Jumpgate i Legacy, na siatkach Hex (V) i Hex (H) dowolnej wielkości.',
      demo: 'Obejrzyj krótkie demo (z wersji 1)',
    },
    quickStart: {
      heading: 'Szybki start',
      steps: [
        'Otwórz stronę, której siatka jest ustawiona na Hex (V) lub Hex (H).',
        'Narysuj wokół obszaru do ukrycia jeden lub więcej kształtów (wielokąt, prostokąt, elipsę lub kształt odręczny).',
        'Zaznacz kształty i kliknij „Wypełnij” w Panelu poleceń (lub wpisz !hexploration fill). Kształty zostaną zastąpione heksami.',
        'Opcjonalnie: przed wypełnieniem zaznacz żetony ważnych miejsc i kliknij „Oznacz lokalizację”. Zostaną ukryte pod heksami i ogłoszone po odkryciu.',
        'Przesuń żeton gracza. Każdy heks, przez który przejdzie, oraz heksy w jego „Zasięgu wzroku” zostaną odkryte.',
      ],
    },
    commands: {
      heading: 'Polecenia',
      intro:
        'Tych poleceń może używać tylko MG. Większość działa na zaznaczone obiekty; pozostałe na stronę, którą oglądasz.',
      mods: 'Inne mody, takie jak ScriptCards, również mogą wysyłać te polecenia. Odpowiedzi trafiają szeptem do MG.',
      colCommand: 'Polecenie',
      colDesc: 'Co robi',
    },
    revealing: {
      heading: 'Jak działa odkrywanie',
      points: [
        'Heksy odkrywają tylko żetony na warstwie żetonów. Które żetony się liczą, określa ustawienie „Żetony odkrywające”: domyślnie żetony graczy, więc MG może przesuwać potwory bez odkrywania mapy.',
        'Żeton odkrywa każdy heks, który zajmuje (duże żetony zajmują kilka), a przy włączonej opcji „Odkrywaj wzdłuż ścieżki” także każdy heks na trasie, po której był przeciągany, łącznie z punktami pośrednimi.',
        '„Zasięg wzroku” odkrywa heksy wokół każdego z tych heksów, zaczynając od najbliższych. Gdy „Linia wzroku” jest włączona, heks nie zostaje odkryty, dopóki między nim a żetonem leży zakryty heks. Bliższe heksy zwykle odkrywają się pierwsze, więc na otwartym terenie „Linia wzroku” niczego nie zmienia: ma znaczenie tylko wtedy, gdy „Zasięg wzroku” wynosi 2 lub więcej i są heksy, które pozostają zakryte, np. teren wypełniony z ustawioną „Odległością odkrywania heksów”.',
        '„Odległość odkrywania heksów” jest zapisywana w każdym heksie w chwili wypełniania, więc ustaw ją przed wypełnieniem; późniejsza zmiana nie dotyczy heksów, które już są na mapie. Żeton musi być najwyżej tyle heksów od nich, aby je odkryć, niezależnie od tego, jak daleko widzi, a przy 0 odkrywa się je tylko przez wejście na nie. Pasmo górskie: ustaw „Odległość odkrywania heksów” na 0, wypełnij góry, wyczyść tę wartość (bez limitu), a potem wypełnij teren za nimi. Przy „Zasięgu wzroku” 3 i włączonej „Linii wzroku” drużyna widzi otwarty teren wokół siebie, ale nie góry ani to, co za nimi leży. Każdy górski heks zostaje odkryty, gdy wejdzie na niego żeton.',
        'W trybie „Przebłysk” heksy w zasięgu wzroku stają się półprzezroczyste zamiast znikać i są usuwane, gdy wejdzie na nie żeton. Heksy objęte przebłyskiem nie zasłaniają widoku przy włączonej „Linii wzroku”.',
        'Roll20 rysuje nazwy, paski i aury żetonów nad heksami. Przy włączonej opcji „Ukrywaj zakryte żetony” żeton pod zakrytym heksem ma wyłączone widoczne dla graczy nazwę, paski i aury, dopóki nie zostanie odkryty, więc ukryte potwory się nie zdradzą. Jeśli włączysz któryś z tych elementów, gdy żeton jest zakryty, pozostanie on ukryty i włączy się po odkryciu żetonu.',
        'API nie zgłasza ruchów wykonanych przez inne mody. Ruchy z TokenMod są wychwytywane automatycznie; przy innych modach zaznacz żetony i kliknij „Eksploruj” albo wywołaj Hexploration.revealAround(token) z własnego moda.',
      ],
    },
    locations: {
      heading: 'Nazwane heksy i lokalizacje',
      points: [
        '„Oznacz lokalizację” zamienia zaznaczone żetony w ukryte lokalizacje. Żeton, który już leży pod heksem, jest ukrywany od razu; pozostałe ukryje następne wypełnienie, które je obejmie.',
        'Żetony ze znacznikiem stanu „white-tower” (biała wieża) również są traktowane jako lokalizacje podczas wypełniania, tak jak w wersji 1.',
        'Żetony ukrytych lokalizacji są przenoszone na warstwę MG. Gdy ich heks zostanie odkryty, wracają na swoją warstwę (żetonów lub mapy) z widoczną nazwą, a ich odkrycie zostaje ogłoszone.',
        '„Nazwij heks” nadaje heksowi nazwę bez żetonu. MG widzi nazwę jako etykietę na warstwie MG, a po odkryciu heksu zostaje ona ogłoszona. Jumpgate rysuje warstwę MG pod warstwą pierwszego planu, więc w Jumpgate etykiety są widoczne tylko wtedy, gdy „Warstwa heksów” jest ustawiona na warstwę żetonów.',
        '„Ogłaszaj odkrycia” określa, czy ogłoszenie widzą wszyscy, tylko MG, czy nikt. „Pinguj odkrycia” dodatkowo przenosi widok graczy na lokalizację.',
      ],
    },
    places: {
      heading: 'Pinezki, obszary, ukryte miejsca i odkrywcy',
      points: [
        '„Oznacz lokalizację” działa też na pinezkach na mapie. Dopóki heks pinezki jest zakryty, widzi ją tylko MG; gdy heks zostanie odkryty, pinezka znów się pojawia, a jej tytuł zostaje ogłoszony.',
        'Żeton lokalizacji zajmujący kilka heksów to lokalizacja obszarowa, na przykład wioska albo las. Jest ukryty pod wszystkimi tymi heksami, a odkrycie któregokolwiek z nich odsłania cały obszar.',
        '„Ukryte miejsce” nadaje nazwę zaznaczonym heksom i rysuje nad każdym czerwony celownik na warstwie MG, aby było widać, gdzie są ukryte miejsca. Znalezione miejsce zostaje ogłoszone, a jego celownik szarzeje i pozostaje dla MG. „Ukryte miejsce” z pustą nazwą usuwa miejsca, znalezione czy nie. Tak jak etykiety nazw, w Jumpgate celowniki są widoczne nad zakrytymi heksami tylko wtedy, gdy „Warstwa heksów” jest ustawiona na warstwę żetonów.',
        '„Odkrywca” pozwala zaznaczonym żetonom odkrywać heksy bez względu na to, co przedstawiają i kto nimi steruje, więc zamiast żetonu postaci eksplorować może dom, wóz, statek albo znacznik drużyny. Odkrywcy mogą być na warstwie żetonów lub na warstwie mapy.',
      ],
    },
    settings: {
      heading: 'Ustawienia',
      intro:
        'Ustawienia zmienia się poleceniem !hexploration set (lub przyciskiem „Ustawienia”). „Warstwę heksów”, „Żetony odkrywające” i „Język” można też ustawić na stronie ustawień moda.',
      colKey: 'Klucz',
      colName: 'Ustawienie',
      colDesc: 'Opis',
      perPage: '(Można ustawić osobno dla strony.)',
    },
    jumpgate: {
      heading: 'Jumpgate i Legacy',
      points: [
        'Hexploration sprawdza, jakiego silnika używa gra, i rysuje odpowiedni rodzaj kształtów. Wypełnić można kształty narysowane w każdym z edytorów.',
        'Gdy „Warstwa heksów” jest ustawiona na Auto, heksy są rysowane na warstwie pierwszego planu, nad żetonami, więc gracze nie widzą, co jest pod spodem. Jeśli warstwa pierwszego planu jest niedostępna, używana jest warstwa żetonów.',
        'Jumpgate rysuje matematycznie foremne heksy, które mają nieco inny kształt niż heksy Legacy. Jeśli heksy nie pokrywają się z siatką strony, przyciągnij żeton do środka heksu, zaznacz go i kliknij „Kalibruj”. Aby skorygować także rozmiar heksu, zaznacz dwa żetony na sąsiednich heksach tego samego rzędu (Hex V) lub kolumny (Hex H).',
        'Po skopiowaniu strony lub gry jej heksy otrzymują nowe identyfikatory. Uruchom „Skanuj ponownie” na stronie, aby ponownie je odnaleźć wraz z etykietami nazw i żetonami lokalizacji.',
      ],
    },
    upgrading: {
      heading: 'Aktualizacja z wersji 1',
      points: [
        'Wersja 2 nie potrzebuje już PathMath, MatrixMath, Vector Math ani HTML Builder. Możesz je usunąć, chyba że używa ich inny mod.',
        'Istniejące mapy heksowe, nazwy, żetony lokalizacji i ustawienia są aktualizowane automatycznie przy pierwszym uruchomieniu.',
        'Polecenia z wersji 1, w tym makro Hexploration_menu, nadal działają.',
        'W wersji 1 heksy mógł odkrywać każdy żeton reprezentujący postać. Aby zachować to działanie, ustaw „Żetony odkrywające” na „Żetony postaci”.',
      ],
      colV1: 'Polecenie z wersji 1',
      colV2: 'Polecenie z wersji 2',
    },
    troubleshooting: {
      heading: 'Rozwiązywanie problemów',
      points: [
        'Nic się nie dzieje, gdy żeton się porusza: sprawdź, czy żeton jest na warstwie żetonów i pasuje do ustawienia „Żetony odkrywające” oraz czy strona ma heksy (!hexploration status).',
        'Heksy są przesunięte względem siatki: użyj „Kalibruj”, a potem sprawdź żetonem na kilku heksach w różnych częściach mapy.',
        'Heksy przestały się odkrywać po skopiowaniu strony lub gry: uruchom „Skanuj ponownie” na stronie.',
        '„Wypełnij” zgłasza, że obszar nie zawiera środków heksów: kształt musi obejmować środek co najmniej jednego heksu.',
        'W innych przypadkach sprawdź dziennik konsoli API i dołącz jego komunikaty, gdy prosisz o pomoc.',
      ],
    },
    languages: {
      heading: 'Języki',
      body: 'Wybierz język poleceniem !hexploration set language. Dostępne języki:',
      switch: 'Kliknij kod, aby przełączyć na ten język.',
      colLanguage: 'Język',
      colNative: 'Nazwa rodzima',
      colCode: 'Kod',
    },
    credits: {
      heading: 'Autorzy',
      original: 'Oryginalny mod autorstwa',
      maintainer: 'Wersję 2 rozwija',
      marketplace: 'Pakiety grafik Ady na Roll20 Marketplace',
      support:
        'Jeśli znajdziesz błąd lub masz pomysł, napisz na forum Roll20 w dziale Mods albo zgłoś problem (issue) na GitHubie i dołącz wszelkie komunikaty z dziennika konsoli API.',
    },
  },
};

export default TRANSLATION;
