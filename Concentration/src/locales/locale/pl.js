const TRANSLATION = {
  titles: {
    menu: 'Ustawienia koncentracji',
    help: 'Polecenia koncentracji',
    status: 'Kto się koncentruje?',
    advantage: 'Ułatwienie w rzutach na koncentrację',
    reset: 'Resetowanie koncentracji',
    concentration: 'Koncentracja',
    save: 'Rzut obronny na koncentrację',
    check: 'Test koncentracji',
  },
  welcome: {
    body: 'Concentration {version} jest gotowy. Aby zacząć, zaznacz żeton rzucającego i wpisz {command} z nazwą dowolnego zaklęcia. Ustawienia znajdziesz w menu.',
  },
  ready: {
    body: 'Concentration {version} jest gotowy.',
    hint: 'Aby przy każdym uruchomieniu piaskownicy API widzieć krótką kartę gotowości, włącz „{setting}” w Ustawieniach.',
  },
  messages: {
    migrated:
      'Zaktualizowano z wersji 1.0. Twoje ustawienia i lista ułatwień zostały zachowane, a stare makra nadal działają.',
    reconciled:
      'Zsynchronizowano z mapą: znalezione koncentrujące się żetony: {added}, usunięte stare wpisy: {dropped}.',
    settingChanged: '{setting}: teraz {value}.',
    confirmReset:
      'Przywrócić wszystkie ustawienia domyślne i wyczyścić listę ułatwień? Znaczniki koncentracji na mapie zostaną.',
    reset: 'Przywrócono ustawienia domyślne.',
    journal: 'Odtworzono materiały: {help} i {deck}.',
  },
  notices: {
    started: '{name} koncentruje się teraz na zaklęciu {spell}.',
    startedNoSpell: '{name} koncentruje się teraz.',
    switched:
      '{name} przestaje koncentrować się na zaklęciu {old} i koncentruje się teraz na zaklęciu {spell}.',
    switchedNoSpell: '{name} koncentruje się teraz.',
    ended: '{name} nie koncentruje się już na zaklęciu {spell}.',
    endedNoSpell: '{name} nie koncentruje się już.',
    lost: '{name} traci koncentrację na zaklęciu {spell}.',
    lostNoSpell: '{name} traci koncentrację.',
    kept: '{name} utrzymuje koncentrację na zaklęciu {spell}.',
    keptNoSpell: '{name} utrzymuje koncentrację.',
    zeroHp: '{name} spada do 0 punktów wytrzymałości i traci koncentrację na zaklęciu {spell}.',
    zeroHpNoSpell: '{name} spada do 0 punktów wytrzymałości i traci koncentrację.',
    checkNeeded: '{name} musi wykonać rzut obronny na Kondycję, aby utrzymać koncentrację: {dc}.',
  },
  save: {
    dc: 'ST',
    dcValue: 'ST {dc}',
    modifier: 'Modyfikator',
    roll: 'Rzut',
    advantageRoll: '{first} i {second} (ułatwienie)',
    success: 'Sukces',
    failure: 'Porażka',
  },
  menu: {
    concentratingCount: 'Koncentruje się teraz: {count}',
    settings: 'Ustawienia',
    footer: 'Wpisz {command}, aby tu wrócić. Wszystkie przyciski są też w materiale „{deck}”.',
  },
  status: {
    none: 'Nikt się nie koncentruje.',
  },
  advantage: {
    intro:
      'Postacie ustawione na Wł. wykonują rzuty na koncentrację z ułatwieniem, jak przy atucie Wojenny czarodziej. Dotyczy to rzutów wykonywanych automatycznie.',
    none: 'W tej grze nie ma żadnych postaci.',
  },
  buttons: {
    roll: 'Rzuć',
    advantage: 'Ułatwienie',
    status: 'Stan',
    advantageMenu: 'Menu ułatwień',
    help: 'Pomoc',
    reset: 'Resetuj',
    confirmReset: 'Resetuj ustawienia',
    end: 'Zakończ',
    menu: 'Menu',
    concentrate: 'Koncentruj się na…',
    toggle: 'Przełącz',
    journal: 'Odtwórz materiały',
    deck: 'Panel poleceń',
    hideReady: 'Ukryj przy wczytaniu',
  },
  prompts: {
    spell: 'Zaklęcie',
  },
  values: {
    on: 'Wł.',
    off: 'Wył.',
    bar: 'Pasek {bar}',
    unnamed: 'Bez nazwy',
    sendTo: {
      everyone: 'Wszyscy',
      character: 'Postać',
      gm: 'MG',
    },
    supportMode: {
      basic: 'Podstawowy',
      detailed: 'Szczegółowy',
    },
  },
  settings: {
    language: {
      label: 'Język',
      desc: 'Język wiadomości na czacie i materiałów.',
    },
    command: {
      label: 'Polecenie',
      desc: 'Polecenie czatu bez „!”. Makra z wersji 1.0 używają concentration.',
    },
    statusmarker: {
      label: 'Znacznik stanu',
      desc: 'Znacznik żetonu, który pokazuje koncentrację. Można użyć własnych znaczników.',
    },
    bar: {
      label: 'Pasek PW',
      desc: 'Pasek żetonu z punktami wytrzymałości. Obrażenia na nim wymagają rzutu na koncentrację.',
    },
    send_reminder_to: {
      label: 'Wysyłaj przypomnienia do',
      desc: 'Kto widzi wiadomości i rzuty na koncentrację: wszyscy, MG albo gracze danej postaci (MG dostaje kopię).',
    },
    auto_add_concentration_marker: {
      label: 'Auto znacznik koncentracji',
      desc: 'Dodaje znacznik, gdy zaklęcie wymagające koncentracji zostanie rzucone z karty postaci.',
      hint: 'Karty postaci D&D 5e 2014 (OGL) i 2024.',
    },
    auto_roll_save: {
      label: 'Automatyczny rzut',
      desc: 'Wykonuje rzut, gdy tylko koncentrujący się żeton otrzyma obrażenia. Gdy wyłączone, przypomnienie ma przyciski Rzuć i Ułatwienie.',
    },
    show_roll_button: {
      label: 'Przycisk rzutu',
      desc: 'Dodaje przyciski Rzuć i Ułatwienie do przypomnienia, gdy Automatyczny rzut jest wyłączony.',
    },
    end_at_zero: {
      label: 'Koniec przy 0 PW',
      desc: 'Kończy koncentrację bez rzutu, gdy żeton spadnie do 0 punktów wytrzymałości.',
    },
    bonus_attribute: {
      label: 'Atrybut premii',
      desc: 'Atrybut karty postaci dodawany do rzutów na koncentrację. constitution_save_mod działa na kartach D&D 5e 2014 i 2024.',
    },
    debug: {
      label: 'Tryb debugowania',
      desc: 'Zapisuje w konsoli API informacje o wykrywaniu zaklęć i rzutach, przydatne przy zgłaszaniu problemów.',
    },
    support_mode: {
      label: 'Tryb wsparcia',
      desc: 'Ile zapisuje Tryb debugowania: Podstawowy (krótko) lub Szczegółowy.',
    },
    showReadyMessage: {
      label: 'Pokazuj komunikat gotowości przy wczytaniu',
      desc: 'Przy każdym uruchomieniu piaskownicy API szepcze MG krótką kartę z przyciskami Menu, Pomoc i Stan.',
    },
  },
  help: {
    menu: 'Bez zaznaczenia (MG): otwiera ustawienia. Z zaznaczonymi żetonami: rozpoczyna lub kończy koncentrację.',
    toggle:
      'Zaznaczone żetony zaczynają koncentrować się na zaklęciu. Podaj inne zaklęcie, aby je zmienić; uruchom ponownie, aby zakończyć.',
    end: 'Kończy koncentrację zaznaczonych żetonów.',
    status: 'Pokazuje, kto się koncentruje, z przyciskami Zakończ.',
    config: 'Zmienia ustawienie, na przykład config auto_roll_save|false.',
    advantageMenu: 'Pozwala wybrać, które postacie wykonują rzuty na koncentrację z ułatwieniem.',
    toggleAdvantage: 'Włącza lub wyłącza ułatwienie dla jednej postaci.',
    roll: 'Wykonuje rzut z przycisku Rzuć lub Ułatwienie w przypomnieniu.',
    journal: 'Odtwarza materiały Pomoc i Panel poleceń.',
    reset: 'Przywraca wszystkie ustawienia domyślne.',
    help: 'Pokazuje tę listę.',
    footer: 'Pełna instrukcja jest w materiale „{help}”; przyciski są w materiale „{deck}”.',
    playerFooter: 'Najpierw zaznacz swój żeton.',
  },
  errors: {
    noSelection: 'Najpierw zaznacz żeton.',
    notYours: 'Możesz zmieniać koncentrację tylko żetonów, które kontrolujesz.',
    gmOnly: 'Tylko MG może użyć tego polecenia.',
    notConcentrating: 'Ten żeton się nie koncentruje.',
    unknownSetting: 'Nie ma ustawienia o nazwie „{key}”.',
    badSettingValue: '„{value}” nie jest prawidłową wartością dla {key}.',
    rollExpired: 'Ten przycisk wygasł.',
    unknownCharacter: 'Ta postać już nie istnieje.',
    internal: 'Coś poszło nie tak. Szczegóły są w konsoli API.',
  },
  hints: {
    noSelection: 'Zaznacz żeton rzucającego i uruchom polecenie ponownie.',
    rollExpired:
      'Przyciski działają raz i przez 10 minut. Zadaj żetonowi obrażenia ponownie, aby dostać nowy.',
    unknownSetting: 'Wpisz polecenie bez zaznaczenia, aby zobaczyć ustawienia.',
  },
  warnings: {
    unknownMarker:
      'Znacznik stanu „{marker}” nie należy do znaczników tej gry. Wybierz inny w ustawieniach.',
  },
  deck: {
    subtitle: 'Panel poleceń',
    selected: 'Zaznaczone żetony',
    selectedDesc: 'Najpierw zaznacz żeton rzucającego.',
    table: 'Przy stole',
    tableDesc: 'Zobacz, kto się koncentruje i kto ma ułatwienie w rzutach.',
    tools: 'Narzędzia',
    toolsDesc: 'Ustawienia, lista poleceń i materiały.',
    footer: 'Pełna instrukcja jest w materiale „{help}”.',
  },
  handout: {
    versionLabel: 'Wersja',
    subtitle: 'Znaczniki koncentracji, przypomnienia i rzuty obronne w D&D 5e',
    overview: {
      heading: 'Przegląd',
      body: 'Concentration śledzi, kto koncentruje się na jakim zaklęciu. Umieszcza znacznik na żetonie rzucającego, wykonuje (lub prosi o) rzut obronny na Kondycję, gdy ten żeton otrzyma obrażenia, i informuje drużynę, gdy koncentracja się kończy.',
    },
    quickStart: {
      heading: 'Szybki start',
      steps: [
        'Zaznacz żeton rzucającego i wpisz !concentration z nazwą zaklęcia, na przykład !concentration Bless.',
        'Zmień punkty wytrzymałości żetonu w dymku paska. Rzut wykonywany jest przeciwko ST 10 lub połowie obrażeń, jeśli ta jest wyższa.',
        'Uruchom to samo polecenie ponownie albo zdejmij znacznik, aby zakończyć koncentrację.',
        'Wpisz !concentration bez zaznaczenia, aby otworzyć ustawienia.',
      ],
    },
    concentrating: {
      heading: 'Koncentracja',
      points: [
        'Jeśli podasz inne zaklęcie, koncentracja przechodzi na nie, tak jak po rzuceniu nowego zaklęcia wymagającego koncentracji.',
        'Jeśli ręcznie nałożysz znacznik na żeton, koncentracja zaczyna się bez zaklęcia; zdjęcie znacznika lub usunięcie żetonu ją kończy.',
        'Nowy powiązany żeton koncentrującej się postaci dostaje znacznik, a wklejony żeton ze znacznikiem jest śledzony.',
        'Żetony jednej postaci z powiązanym paskiem punktów wytrzymałości dzielą koncentrację. Niepowiązane żetony, na przykład gromada goblinów z jednej karty, koncentrują się osobno.',
        'Wszyscy widzą wiadomość, gdy koncentracja się zaczyna, zmienia lub kończy, chyba że Wysyłaj przypomnienia do mówi inaczej.',
      ],
    },
    saves: {
      heading: 'Rzuty na koncentrację',
      points: [
        'ST wynosi 10 lub połowę otrzymanych obrażeń, zależnie od tego, która wartość jest wyższa, maksymalnie ST 30.',
        'Modyfikator pochodzi z Atrybutu premii na karcie postaci; brak wartości liczy się jako 0.',
        'Automatyczny rzut wykonuje rzut od razu. Gdy jest wyłączony, przypomnienie ma przyciski Rzuć i Ułatwienie dla gracza lub MG.',
        'Nieudany rzut kończy koncentrację. Gdy Koniec przy 0 PW jest włączony, koncentracja kończy się bez rzutu, jeśli żeton spadnie do 0 punktów wytrzymałości.',
        'Menu ułatwień daje postaci ułatwienie w rzutach automatycznych, tak jak atut Wojenny czarodziej.',
      ],
    },
    automatic: {
      heading: 'Zaklęcia rzucane z karty postaci',
      points: [
        'Gdy Auto znacznik koncentracji jest włączony, żeton dostaje znacznik, kiedy z karty postaci D&D 5e 2014 (OGL) lub 2024 zostanie rzucone zaklęcie wymagające koncentracji.',
        'Oznaczane są żetony rzucającego na stronie, którą ogląda; jeśli ich tam nie ma, to żetony na dowolnej stronie.',
        'Liczą się tylko karty od MG, innego Moda lub jednego z graczy postaci. Ponowne rzucenie tego samego zaklęcia niczego nie zmienia.',
        'Karta D&D 2024, która tylko wspomina o koncentracji w tekście, na przykład atut Wojenny czarodziej, może rozpocząć koncentrację, ale nigdy nie zastępuje zaklęcia.',
        'Karty postaci D&D 2024 mogą wymagać serwera API Experimental. Włącz Tryb debugowania, aby zobaczyć, dlaczego zaklęcie zostało lub nie zostało wykryte.',
      ],
    },
    players: {
      heading: 'Gracze',
      points: [
        'Gracze mogą rozpoczynać i kończyć koncentrację żetonów, które kontrolują, oraz używać przycisków Rzuć i Ułatwienie przy własnych rzutach.',
        'Gdy Wysyłaj przypomnienia do jest ustawione na Postać, wiadomości trafiają szeptem do graczy postaci i do MG.',
      ],
    },
    commands: {
      heading: 'Polecenia',
      intro: 'Inne Mody, na przykład ScriptCards, też mogą wysyłać te polecenia.',
      colCommand: 'Polecenie',
      colDesc: 'Co robi',
    },
    settings: {
      heading: 'Ustawienia',
      intro:
        'Zmieniaj ustawienia przyciskami na karcie ustawień albo poleceniem config <key>|<value>. Niektóre można też ustawić na stronie Moda.',
      colKey: 'Klucz',
      colName: 'Nazwa',
      colDesc: 'Co robi',
    },
    upgrading: {
      heading: 'Aktualizacja z wersji 1.0',
      points: [
        'Ustawienia, lista ułatwień i wszystkie polecenia nadal działają.',
        'Wiadomości mówią teraz, kiedy kończy się koncentracja i na jakim zaklęciu.',
        'Żetony, które już mają znacznik, są rozpoznawane przy uruchomieniu.',
      ],
    },
    troubleshooting: {
      heading: 'Rozwiązywanie problemów',
      points: [
        'Brak rzutu po spadku punktów wytrzymałości: sprawdź, czy żeton ma znacznik i czy Pasek PW to pasek, który zmieniono. Obrażenia z innych Modów, na przykład AlterBars, są wykrywane w ciągu 2 sekund od ich polecenia.',
        'Modyfikator wynosi 0: porównaj Atrybut premii z kartą postaci.',
        'Zaklęcia rzucane z karty nie są wykrywane: włącz Tryb debugowania, rzuć zaklęcie ponownie i przeczytaj konsolę API.',
        'Dwie postacie mają tę samą nazwę: wykrywanie używa pierwszego dopasowania. Nadaj postaciom unikalne nazwy.',
      ],
    },
    languages: {
      heading: 'Języki',
      body: 'Concentration jest przetłumaczony na poniższe języki. Wybierz jeden w ustawieniu Język.',
      colCode: 'Kod',
      colName: 'Język',
      colNative: 'Nazwa rodzima',
      switch: 'Kliknij kod, aby przełączyć się na ten język.',
    },
    credits: {
      heading: 'Autorzy',
      original: 'Oryginalny Mod:',
      maintainer: 'Opiekun:',
      support: 'Zgłaszaj błędy i pomysły na forum Modów Roll20 lub na GitHubie.',
    },
    footer: 'Przyciski do wszystkich działań są w materiale „{deck}”.',
  },
};

export default TRANSLATION;
