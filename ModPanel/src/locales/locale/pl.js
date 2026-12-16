const TRANSLATION = {
  titles: {
    menu: 'ModPanel',
    settings: 'Ustawienia ModPanel',
    help: 'Polecenia ModPanel',
    test: 'Karty testowe Mod Panel for Roll20',
    wizard: 'Kreator konfiguracji',
    status: 'Stan drużyny',
    note: 'Notatka',
    publicCard: 'Wiadomość publiczna',
    journal: 'Handouty',
  },
  welcome: {
    body: '**ModPanel {version}** jest zainstalowany. To Mod towarzyszący rozszerzeniu przeglądarki Mod Panel for Roll20: wyślij karty testowe, aby zobaczyć, jak rozszerzenie przenosi karty Modów z czatu do panelu bocznego.',
  },
  ready: {
    body: '**ModPanel {version}** jest gotowy.',
    hint: 'Aby przy każdym starcie piaskownicy API widzieć krótką kartę gotowości, włącz „{setting}” w Ustawieniach.',
  },
  menu: {
    body: 'Wyślij karty testowe, aby wypróbować rozszerzenie Mod Panel for Roll20, albo otwórz handout Pomocy, aby dowiedzieć się, co robi i jak mogą z niego korzystać inne Mody.',
  },
  test: {
    intro:
      'Każdy przycisk wysyła inny rodzaj karty. Z rozszerzeniem oznaczone karty trafiają do jego panelu; bez niego zostają na czacie.',
    wizardStep: 'Krok {step} z {steps}: {text}',
    wizardSize: 'wybierz rozmiar.',
    wizardColour: 'wybierz kolor.',
    wizardConfirm: 'potwierdź.',
    wizardKeyNote: 'Każdy krok ma ten sam klucz, więc każdy zastępuje poprzedni.',
    wizardDone: '**Gotowe.** Wszystkie trzy kroki są ukończone.',
    wizardCancelled: 'Anulowano.',
    status: 'Przykładowe punkty wytrzymałości: **{value}** z {max} (odświeżono {count} razy).',
    statusNote: 'Ta karta ma klucz, więc Odśwież zastępuje ją w panelu.',
    note: 'Notatka {count}: notatki nie mają klucza, więc się piętrzą.',
    plainFirst:
      'Zwykły szept A, bez znacznika. Rozszerzenie przenosi go jako kartę od Moda, chyba że „{sender}” jest na jego liście nadawców, których nigdy nie przenosi.',
    plainSecond: 'Zwykły szept B od tego samego nadawcy, więc Roll20 pomija nazwę.',
    publicBody:
      'Wiadomość publiczna, wysłana do wszystkich bez znacznika. Rozszerzenie nigdy jej nie przenosi.',
  },
  buttons: {
    menu: 'Menu',
    test: 'Karty testowe',
    help: 'Pomoc',
    settings: 'Ustawienia',
    hideReady: 'Ukryj przy starcie',
    wizard: 'Kreator',
    status: 'Stan',
    note: 'Notatka',
    plain: 'Zwykłe szepty',
    public: 'Wiadomość publiczna',
    small: 'Mały',
    large: 'Duży',
    red: 'Czerwony',
    blue: 'Niebieski',
    confirm: 'Potwierdź',
    cancel: 'Anuluj',
    startAgain: 'Od nowa',
    refresh: 'Odśwież',
  },
  values: {
    on: 'Wł.',
    off: 'Wył.',
  },
  settings: {
    language: {
      label: 'Język',
      desc: 'Język kart i handoutu Pomocy.',
    },
    allowPlayerTest: {
      label: 'Gracze mogą wysyłać karty testowe',
      desc: 'Pozwala graczom wysyłać karty testowe do siebie. Gdy wyłączone, może to robić tylko GM.',
    },
    showReadyMessage: {
      label: 'Pokazuj komunikat gotowości przy starcie',
      desc: 'Przy każdym starcie piaskownicy API szepcze GM-owi krótką kartę z przyciskami Menu, Pomoc i Ustawienia.',
    },
  },
  help: {
    menu: 'Otwiera menu.',
    test: 'Otwiera menu kart testowych.',
    testParts:
      'Wysyła jedną kartę testową: kreator, kartę stanu, notatkę, dwa zwykłe szepty lub wiadomość publiczną.',
    set: 'Otwiera ustawienia lub zmienia jedno z nich.',
    journal: 'Odbudowuje handout Pomocy.',
    help: 'Pokazuje tę listę poleceń.',
    handout: 'Pełny przewodnik jest w handoucie {handout}.',
  },
  journal: {
    rebuilt: 'Handout Pomocy został odbudowany.',
  },
  errors: {
    gmOnly: 'Tylko GM może użyć tego polecenia ModPanel.',
    playerTestOff: 'GM nie pozwolił graczom wysyłać kart testowych.',
    unknownCommand: 'Nieznane polecenie ModPanel: {command}',
    badSetting: 'Nie można ustawić {key} na „{value}”.',
    badSettingHint: 'Otwórz ustawienia poleceniem !modpanel set i użyj przycisków.',
    internal: 'W ModPanel coś poszło nie tak. Szczegóły są w konsoli API.',
  },
  handout: {
    subtitle: 'Mod towarzyszący rozszerzeniu przeglądarki Mod Panel for Roll20',
    versionLabel: 'Wersja',
    overview: {
      heading: 'Co to jest',
      body: 'Mod Panel for Roll20 to rozszerzenie przeglądarki, które przenosi karty Modów (menu, monity, kreatory i karty stanu) z czatu do panelu bocznego, dzięki czemu czat zostaje dla graczy. Przenosi karty, które Mod oznaczył dla panelu, karty szeptane przez dowolnego Moda i karty od nadawców z Twojej listy; wiadomości publiczne i wszystko inne zostają na czacie.',
      unchanged:
        'Zmienia się tylko to, co pokazuje Twoja własna przeglądarka. Nic nie jest usuwane z gry ani z archiwum czatu. Bez rozszerzenia lub gdy jest wyłączone, czat pokazuje każdą kartę dokładnie tak jak wcześniej, więc przy jednym stole mogą grać osoby z rozszerzeniem i bez niego.',
    },
    install: {
      heading: 'Instalacja rozszerzenia',
      stores:
        'Linki do Chrome Web Store, Microsoft Edge Add-ons i Firefox Add-ons pojawią się tutaj po opublikowaniu rozszerzenia. Do tego czasu załaduj je jako rozpakowane:',
      steps: [
        'Otwórz stronę rozszerzeń przeglądarki (chrome://extensions w Chrome, edge://extensions w Edge).',
        'Włącz Tryb dewelopera.',
        'Kliknij Załaduj rozpakowane i wybierz folder rozszerzenia.',
        'Otwórz lub przeładuj swoją grę w Roll20. Panel pojawi się obok czatu.',
      ],
      firefox:
        'W Firefoksie otwórz about:debugging#/runtime/this-firefox, kliknij Load Temporary Add-on (wczytaj tymczasowy dodatek) i wybierz plik manifest.json z folderu rozszerzenia. Działa do zamknięcia Firefoksa.',
      mod: 'Ten Mod jest opcjonalny: rozszerzenie działa bez niego. Zainstaluj go, aby mieć karty testowe i ten przewodnik oraz aby inne Mody mogły oznaczać swoje karty przez jego API.',
    },
    using: {
      heading: 'Korzystanie z panelu',
      points: [
        'Każdy instaluje rozszerzenie u siebie: GM i każdy gracz widzą tylko karty wyszeptane do nich.',
        'Panel podąża za jasnym lub ciemnym motywem Roll20, albo możesz ustawić jeden z nich na stałe w ustawieniach (⚙).',
        'W ustawieniach wybierz pływające okno lub lewy panel boczny. Pływające okno przeciągaj za pasek tytułu, a jego rozmiar zmieniaj za róg. Lewy panel boczny znajduje się przy lewej krawędzi ekranu i przesuwa pasek narzędzi Roll20 w prawo.',
        '⧉ otwiera panel w osobnym oknie, na przykład na drugim monitorze. Zamknij to okno lub kliknij ponownie ⧉, aby przywrócić panel.',
        'Lista rozwijana u góry pokazuje karty wszystkich Modów albo tylko tych, które zaznaczysz.',
        'Przyciski w panelu działają tak samo jak na czacie: kliknięcie uruchamia polecenie Moda w Twoim imieniu.',
        '× na karcie ją zamyka; × na nagłówku Moda czyści karty tego Moda. – zwija pływające okno do paska tytułu; « zwija lewy panel boczny do wąskiego paska. Gdy jest zwinięty, nowe karty są liczone.',
        'Opcja Move cards from any Mod w ustawieniach (⚙) jest na początku włączona: każda karta szeptana przez Moda trafia do panelu, nawet od Modów, które nie oznaczają swoich kart. Pod nią wpisz nadawców, których karty mają być zawsze przenoszone, oraz nadawców, których karty nigdy nie mają być przenoszone.',
        'Odznacz Move Mod cards out of chat, aby od razu przywrócić wszystkie karty na czat, na przykład gdy wsparcie Roll20 poprosi o wyłączenie rozszerzeń.',
        'Po przeładowaniu panel odbudowuje się z historii czatu. Karty wysłane z noarchive nie trafiają do tej historii, więc znikają, tak jak z czatu.',
      ],
    },
    testing: {
      heading: 'Karty testowe',
      intro:
        'Wpisz !modpanel test lub kliknij Karty testowe w menu. Karty są szeptane do osoby, która o nie prosi (także do graczy, jeśli GM na to pozwala):',
      points: [
        'Kreator: trzy kroki o wspólnym kluczu, więc panel pokazuje tylko bieżący krok. Anuluj go kończy.',
        'Stan: karta z kluczem, którą Odśwież zastępuje w miejscu.',
        'Notatka: notatki nie mają klucza, więc się piętrzą.',
        'Zwykłe szepty: dwa nieoznaczone szepty od drugiego nadawcy, do wypróbowania ustawienia dla szeptów od dowolnego Moda i list nadawców.',
        'Wiadomość publiczna: wysyłana do wszystkich, więc zawsze zostaje na czacie.',
      ],
    },
    authors: {
      heading: 'Dla autorów Modów',
      intro: 'Aby wysłać kartę do panelu, umieść gdziekolwiek w karcie ukryty znacznik span:',
      points: [
        'mod grupuje Twoje karty w panelu. Używaj tylko liter, cyfr, - i _.',
        'key jest opcjonalny. Nowa karta z tym samym mod i key zastępuje poprzednią, więc kreator pokazuje tylko bieżący krok. Karty bez klucza się piętrzą.',
        'title jest opcjonalny i wyświetla się w nagłówku karty. Nie może zawierać |.',
        'Bez rozszerzenia span jest niewidoczny, bo Roll20 zachowuje spany z display:none, więc czat pokazuje kartę jak zwykle.',
        'Nigdy nie umieszczaj podwójnych nawiasów kwadratowych (rzutu inline) w HTML karty: Roll20 je rzuca, a błędny rzut może zawiesić piaskownicę API.',
        'Para gwiazdek zamienia tekst na kursywę na czacie. Aby uzyskać dosłowną gwiazdkę, wyślij &#42;.',
      ],
      apiIntro:
        'Gdy ModPanel jest zainstalowany, użyj ModPanel.tag(mod, key, title). Oczyszcza mod i key, usuwa | z tytułu, escapuje go i zwraca span:',
      fallbackIntro:
        'Aby Twój Mod działał także bez ModPanel, skopiuj do niego tę funkcję pomocniczą. Bez ModPanel sama tworzy span, więc trzymaj wartości zgodne z powyższymi zasadami:',
    },
    privacy: {
      heading: 'Prywatność',
      body: 'Nie umieszczaj sekretów na kartach. Karta w panelu nie jest bardziej prywatna niż szept na czacie.',
    },
    commands: {
      heading: 'Polecenia',
      intro:
        'Gracze mogą korzystać tylko z kart testowych i tylko wtedy, gdy GM na to pozwala. Wszystkie pozostałe polecenia są dla GM.',
      colCommand: 'Polecenie',
      colDesc: 'Co robi',
    },
    settings: {
      heading: 'Ustawienia',
      intro: 'Zmieniaj je poleceniem !modpanel set lub na stronie Moda w ekranie API Scripts.',
      colKey: 'Ustawienie',
      colName: 'Nazwa',
      colDesc: 'Co robi',
    },
    languages: {
      heading: 'Języki',
      body: 'Karty i ten handout są dostępne w 24 językach.',
      switch: 'Kliknij kod, aby przełączyć na ten język.',
      colCode: 'Kod',
      colName: 'Język',
      colNative: 'Nazwa rodzima',
    },
    credits: {
      heading: 'Autorzy',
      maintainer: 'Autor',
    },
    footer: 'Wpisz !modpanel, aby otworzyć menu.',
  },
};

export default TRANSLATION;
