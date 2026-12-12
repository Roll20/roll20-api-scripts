const TRANSLATION = {
  titles: {
    menu: 'Inställningar för koncentration',
    help: 'Kommandon för koncentration',
    status: 'Vem koncentrerar sig?',
    advantage: 'Fördel på koncentrationsslag',
    reset: 'Återställ koncentration',
    concentration: 'Koncentration',
    save: 'Räddningsslag för koncentration',
    check: 'Koncentrationsslag',
  },
  welcome: {
    body: 'Concentration {version} är redo. Välj en besvärjares token och skriv {command} med namnet på en besvärjelse för att börja. Inställningarna finns i menyn.',
  },
  ready: {
    body: 'Concentration {version} är redo.',
    hint: 'Slå på ”{setting}” under Inställningar för att få ett kort klar-meddelande varje gång API-sandboxen startar.',
  },
  messages: {
    migrated:
      'Uppgraderad från version 1.0. Dina inställningar och fördelslistan har behållits, och dina gamla makron fungerar fortfarande.',
    reconciled:
      'Synkad med kartan: {added} koncentrerande tokens hittades, {dropped} gamla poster togs bort.',
    settingChanged: '{setting} är nu {value}.',
    confirmReset:
      'Återställa alla inställningar till standard och tömma fördelslistan? Koncentrationsmarkörer på kartan blir kvar.',
    reset: 'Inställningarna har återställts till standard.',
    journal: 'Handouts har byggts om: {help} och {deck}.',
  },
  notices: {
    started: '{name} koncentrerar sig nu på {spell}.',
    startedNoSpell: '{name} koncentrerar sig nu.',
    switched: '{name} slutar koncentrera sig på {old} och koncentrerar sig nu på {spell}.',
    switchedNoSpell: '{name} koncentrerar sig nu.',
    ended: '{name} koncentrerar sig inte längre på {spell}.',
    endedNoSpell: '{name} koncentrerar sig inte längre.',
    lost: '{name} tappar koncentrationen på {spell}.',
    lostNoSpell: '{name} tappar koncentrationen.',
    kept: '{name} håller koncentrationen på {spell}.',
    keptNoSpell: '{name} håller koncentrationen.',
    zeroHp: '{name} sjunker till 0 träffpoäng och tappar koncentrationen på {spell}.',
    zeroHpNoSpell: '{name} sjunker till 0 träffpoäng och tappar koncentrationen.',
    checkNeeded:
      '{name} måste slå ett räddningsslag för Tålighet för att behålla koncentrationen: {dc}.',
  },
  save: {
    dc: 'DC',
    dcValue: 'DC {dc}',
    modifier: 'Modifikator',
    roll: 'Slag',
    advantageRoll: '{first} och {second} (fördel)',
    success: 'Lyckat',
    failure: 'Misslyckat',
  },
  menu: {
    concentratingCount: 'Koncentrerar sig nu: {count}',
    settings: 'Inställningar',
    footer:
      'Skriv {command} för att komma tillbaka hit. Alla knappar finns också i handouten ”{deck}”.',
  },
  status: {
    none: 'Ingen koncentrerar sig.',
  },
  advantage: {
    intro:
      'Rollpersoner som är inställda på På slår sina koncentrationsslag med fördel, som med featen War Caster. Det gäller räddningsslag som slås automatiskt.',
    none: 'Det finns inga rollpersoner i det här spelet.',
  },
  buttons: {
    roll: 'Slå',
    advantage: 'Fördel',
    status: 'Status',
    advantageMenu: 'Fördelsmeny',
    help: 'Hjälp',
    reset: 'Återställ',
    confirmReset: 'Återställ inställningar',
    end: 'Avsluta',
    menu: 'Meny',
    concentrate: 'Koncentrera på…',
    toggle: 'På/av',
    journal: 'Bygg om handouts',
    deck: 'Kommandopanel',
    hideReady: 'Dölj vid laddning',
  },
  prompts: {
    spell: 'Besvärjelse',
  },
  values: {
    on: 'På',
    off: 'Av',
    bar: 'Stapel {bar}',
    unnamed: 'Namnlös',
    sendTo: {
      everyone: 'Alla',
      character: 'Rollperson',
      gm: 'GM',
    },
    supportMode: {
      basic: 'Enkel',
      detailed: 'Detaljerad',
    },
  },
  settings: {
    language: {
      label: 'Språk',
      desc: 'Språket i chattmeddelanden och handouts.',
    },
    command: {
      label: 'Kommando',
      desc: 'Chattkommandot, utan ”!”. Makron från version 1.0 använder concentration.',
    },
    statusmarker: {
      label: 'Statusmarkör',
      desc: 'Den tokenmarkör som visar koncentration. Egna tokenmarkörer kan också användas.',
    },
    bar: {
      label: 'HP-stapel',
      desc: 'Den tokenstapel som håller träffpoängen. Skada på den kräver ett koncentrationsslag.',
    },
    send_reminder_to: {
      label: 'Skicka påminnelse till',
      desc: 'Vem som ser koncentrationsmeddelanden och räddningsslag: alla, GM eller rollpersonens spelare (GM får en kopia).',
    },
    auto_add_concentration_marker: {
      label: 'Automarkör',
      desc: 'Sätt ut markören när en koncentrationsbesvärjelse kastas från ett rollformulär.',
      hint: 'Rollformulär för D&D 5e 2014 (OGL) och 2024.',
    },
    auto_roll_save: {
      label: 'Autoslå räddningsslag',
      desc: 'Slå räddningsslaget så fort en koncentrerande token tar skada. När det är av har påminnelsen knapparna Slå och Fördel.',
    },
    show_roll_button: {
      label: 'Slå-knappar',
      desc: 'Lägg till knapparna Slå och Fördel i påminnelsen när Autoslå räddningsslag är av.',
    },
    end_at_zero: {
      label: 'Avsluta vid 0 HP',
      desc: 'Avsluta koncentrationen utan räddningsslag när en token sjunker till 0 träffpoäng.',
    },
    bonus_attribute: {
      label: 'Bonusattribut',
      desc: 'Det attribut i rollformuläret som läggs till koncentrationsslag. constitution_save_mod fungerar på rollformulär för D&D 5e 2014 och 2024.',
    },
    debug: {
      label: 'Felsökningsläge',
      desc: 'Skriv anteckningar om upptäckta besvärjelser och räddningsslag till API-konsolen, för supportärenden.',
    },
    support_mode: {
      label: 'Supportläge',
      desc: 'Hur mycket Felsökningsläge skriver: Enkel (kort) eller Detaljerad.',
    },
    showReadyMessage: {
      label: 'Visa klar-meddelandet vid laddning',
      desc: 'Viskar ett kort meddelande med knapparna Meny, Hjälp och Status till GM varje gång API-sandboxen startar.',
    },
  },
  help: {
    menu: 'Utan något valt (GM): öppna inställningarna. Med valda tokens: börja eller avsluta koncentration.',
    toggle:
      'Låt de valda tokens koncentrera sig på en besvärjelse. Ange en annan besvärjelse för att byta; kör kommandot igen för att avsluta.',
    end: 'Avsluta koncentrationen för de valda tokens.',
    status: 'Visa vem som koncentrerar sig, med Avsluta-knappar.',
    config: 'Ändra en inställning, till exempel config auto_roll_save|false.',
    advantageMenu: 'Välj vilka rollpersoner som slår koncentrationsslag med fördel.',
    toggleAdvantage: 'Slå på eller av fördel för en rollperson.',
    roll: 'Slå ett räddningsslag med en påminnelses Slå- eller Fördel-knapp.',
    journal: 'Bygg om handouterna Hjälp och Kommandopanel.',
    reset: 'Återställ alla inställningar till standard.',
    help: 'Visa den här listan.',
    footer:
      'Fullständiga instruktioner finns i handouten ”{help}”; knapparna finns i handouten ”{deck}”.',
    playerFooter: 'Välj din token först.',
  },
  errors: {
    noSelection: 'Välj en token först.',
    notYours: 'Du kan bara ändra koncentration för tokens du styr.',
    gmOnly: 'Bara GM kan använda det kommandot.',
    notConcentrating: 'Den token koncentrerar sig inte.',
    unknownSetting: 'Det finns ingen inställning som heter ”{key}”.',
    badSettingValue: '”{value}” är inte ett giltigt värde för {key}.',
    rollExpired: 'Den knappen har gått ut.',
    unknownCharacter: 'Den rollpersonen finns inte längre.',
    internal: 'Något gick fel. Detaljerna finns i API-konsolen.',
  },
  hints: {
    noSelection: 'Välj besvärjarens token och kör sedan kommandot igen.',
    rollExpired: 'Knappar fungerar en gång och i 10 minuter. Skada token igen för att få en ny.',
    unknownSetting: 'Skriv kommandot utan något valt för att se inställningarna.',
  },
  warnings: {
    unknownMarker:
      'Statusmarkören ”{marker}” är inte en av det här spelets markörer. Välj en annan i inställningarna.',
  },
  deck: {
    subtitle: 'Kommandopanel',
    selected: 'Valda tokens',
    selectedDesc: 'Välj besvärjarens token först.',
    table: 'Vid bordet',
    tableDesc: 'Se vem som koncentrerar sig och vem som har fördel på sina räddningsslag.',
    tools: 'Verktyg',
    toolsDesc: 'Inställningar, kommandolistan och handouterna.',
    footer: 'Fullständiga instruktioner finns i handouten ”{help}”.',
  },
  handout: {
    versionLabel: 'Version',
    subtitle: 'Koncentrationsmarkörer, påminnelser och räddningsslag för D&D 5e',
    overview: {
      heading: 'Översikt',
      body: 'Concentration håller reda på vem som koncentrerar sig på vilken besvärjelse. Den sätter en markör på besvärjarens token, slår (eller ber om) ett räddningsslag för Tålighet när den token tar skada, och meddelar gruppen när koncentrationen tar slut.',
    },
    quickStart: {
      heading: 'Snabbstart',
      steps: [
        'Välj besvärjarens token och skriv !concentration följt av besvärjelsen, till exempel !concentration Bless.',
        'Ändra tokenens träffpoäng i dess stapelbubbla. Ett räddningsslag slås mot DC 10, eller halva skadan om det är högre.',
        'Kör samma kommando igen, eller ta bort markören, för att avsluta koncentrationen.',
        'Skriv !concentration utan något valt för att öppna inställningarna.',
      ],
    },
    concentrating: {
      heading: 'Koncentration',
      points: [
        'Anger du en annan besvärjelse flyttas koncentrationen till den, precis som när man kastar en ny koncentrationsbesvärjelse.',
        'Sätter du markören på en token för hand börjar koncentration utan besvärjelse; tar du bort den, eller raderar token, avslutas den.',
        'En ny länkad token för en rollperson som koncentrerar sig får markören, och en inklistrad token med markören följs.',
        'Tokens för en rollperson med länkad träffpoängsstapel delar koncentration. Olänkade tokens, som en flock goblins från ett och samma rollformulär, koncentrerar sig var för sig.',
        'Alla ser ett meddelande när koncentrationen börjar, byts eller tar slut, om inte Skicka påminnelse till säger något annat.',
      ],
    },
    saves: {
      heading: 'Koncentrationsslag',
      points: [
        'DC är 10 eller halva den skada som tagits, beroende på vilket som är högst, upp till DC 30.',
        'Modifikatorn kommer från Bonusattribut i rollpersonens rollformulär; ett värde som saknas räknas som 0.',
        'Autoslå räddningsslag slår direkt. När det är av har påminnelsen knapparna Slå och Fördel för spelaren eller GM.',
        'Ett misslyckat räddningsslag avslutar koncentrationen. Är Avsluta vid 0 HP på avslutas koncentrationen utan räddningsslag när token sjunker till 0 träffpoäng.',
        'Fördelsmeny ger en rollperson fördel på automatiska räddningsslag, som featen War Caster gör.',
      ],
    },
    automatic: {
      heading: 'Besvärjelser från rollformuläret',
      points: [
        'Är Automarkör på får token markören när en koncentrationsbesvärjelse kastas från ett rollformulär för D&D 5e 2014 (OGL) eller 2024.',
        'Besvärjarens tokens på den sida de tittar på får markören; finns det inga där får tokens på valfri sida den.',
        'Bara kort från GM, en annan Mod eller någon av rollpersonens spelare räknas. Att kasta samma besvärjelse igen ändrar ingenting.',
        'Ett kort från D&D 2024 som bara nämner koncentration i texten, som featen War Caster, kan starta koncentration men ersätter aldrig en besvärjelse.',
        'Rollformulär för D&D 2024 kan behöva API-servern Experimental. Slå på Felsökningsläge för att se varför en besvärjelse upptäcktes eller inte.',
      ],
    },
    players: {
      heading: 'Spelare',
      points: [
        'Spelare kan börja och avsluta koncentration för tokens de styr, och använda knapparna Slå och Fördel på sina egna räddningsslag.',
        'När Skicka påminnelse till står på Rollperson viskas meddelanden till rollpersonens spelare och till GM.',
      ],
    },
    commands: {
      heading: 'Kommandon',
      intro: 'Andra Mods, som ScriptCards, kan också skicka de här kommandona.',
      colCommand: 'Kommando',
      colDesc: 'Vad det gör',
    },
    settings: {
      heading: 'Inställningar',
      intro:
        'Ändra inställningar med knapparna på inställningskortet, eller med config <key>|<value>. Vissa kan också ställas in på Modens sida.',
      colKey: 'Nyckel',
      colName: 'Namn',
      colDesc: 'Vad den gör',
    },
    upgrading: {
      heading: 'Uppgradera från version 1.0',
      points: [
        'Inställningar, fördelslistan och alla kommandon fungerar fortfarande.',
        'Meddelanden säger nu när koncentrationen tar slut, och på vilken besvärjelse.',
        'Tokens som redan har markören plockas upp vid start.',
      ],
    },
    troubleshooting: {
      heading: 'Felsökning',
      points: [
        'Inget räddningsslag när träffpoängen sjunker: kontrollera att token har markören och att HP-stapel är den stapel du ändrade. Skada från andra Mods, som AlterBars, upptäcks inom 2 sekunder efter deras kommando.',
        'Modifikatorn är 0: jämför Bonusattribut med rollpersonens rollformulär.',
        'Besvärjelser från rollformuläret upptäcks inte: slå på Felsökningsläge, kasta besvärjelsen igen och läs API-konsolen.',
        'Två rollpersoner har samma namn: upptäckten använder första träffen. Ge rollpersonerna unika namn.',
      ],
    },
    languages: {
      heading: 'Språk',
      body: 'Concentration är översatt till språken nedan. Välj ett med inställningen Språk.',
      colCode: 'Kod',
      colName: 'Språk',
      colNative: 'Namn på språket',
      switch: 'Klicka på en kod för att byta till det språket.',
    },
    credits: {
      heading: 'Tack',
      original: 'Ursprunglig Mod av',
      maintainer: 'Underhålls av',
      support: 'Rapportera buggar och idéer på Roll20:s Mod-forum eller på GitHub.',
    },
    footer: 'Knappar för alla åtgärder finns i handouten ”{deck}”.',
  },
};

export default TRANSLATION;
