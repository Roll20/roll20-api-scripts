const TRANSLATION = {
  titles: {
    menu: 'ModPanel',
    settings: 'Inställningar för ModPanel',
    help: 'Kommandon för ModPanel',
    test: 'Testkort för Mod Panel for Roll20',
    wizard: 'Installationsguide',
    status: 'Gruppens status',
    note: 'Anteckning',
    publicCard: 'Offentligt meddelande',
    journal: 'Handouts',
  },
  welcome: {
    body: '**ModPanel {version}** är installerat. Det är följeslagare till webbläsartillägget Mod Panel for Roll20: skicka testkorten för att se tillägget flytta Mod-kort från chatten till sin sidopanel.',
  },
  ready: {
    body: '**ModPanel {version}** är redo.',
    hint: 'Slå på "{setting}" under Inställningar för att se ett kort redo-kort varje gång API-sandlådan startar.',
  },
  menu: {
    body: 'Skicka testkort för att prova tillägget Mod Panel for Roll20, eller öppna hjälp-handouten för att läsa vad det gör och hur andra Mods kan använda det.',
  },
  test: {
    intro:
      'Varje knapp skickar en sorts kort. Med tillägget flyttas markerade kort till dess panel; utan det stannar de i chatten.',
    wizardStep: 'Steg {step} av {steps}: {text}',
    wizardSize: 'välj en storlek.',
    wizardColour: 'välj en färg.',
    wizardConfirm: 'bekräfta.',
    wizardKeyNote: 'Alla steg har samma nyckel, så varje steg ersätter det föregående.',
    wizardDone: '**Klart.** Alla tre stegen är slutförda.',
    wizardCancelled: 'Avbrutet.',
    status: 'Exempel på kroppspoäng: **{value}** av {max} (uppdaterat {count} gånger).',
    statusNote: 'Det här kortet har en nyckel, så Uppdatera ersätter det i panelen.',
    note: 'Anteckning {count}: anteckningar har ingen nyckel, så de staplas.',
    plainFirst:
      'Vanlig viskning A, utan markör. Tillägget flyttar den som en viskning från en Mod, om inte "{sender}" finns i dess lista över avsändare som aldrig ska flyttas.',
    plainSecond: 'Vanlig viskning B, från samma avsändare, så Roll20 utelämnar namnet.',
    publicBody:
      'Ett offentligt meddelande, skickat till alla utan markör. Tillägget flyttar det aldrig.',
  },
  buttons: {
    menu: 'Meny',
    test: 'Testkort',
    help: 'Hjälp',
    settings: 'Inställningar',
    hideReady: 'Dölj vid start',
    wizard: 'Guide',
    status: 'Status',
    note: 'Anteckning',
    plain: 'Vanliga viskningar',
    public: 'Offentligt meddelande',
    small: 'Liten',
    large: 'Stor',
    red: 'Röd',
    blue: 'Blå',
    confirm: 'Bekräfta',
    cancel: 'Avbryt',
    startAgain: 'Börja om',
    refresh: 'Uppdatera',
  },
  values: {
    on: 'På',
    off: 'Av',
  },
  settings: {
    language: {
      label: 'Språk',
      desc: 'Språk för korten och hjälp-handouten.',
    },
    allowPlayerTest: {
      label: 'Spelare får skicka testkort',
      desc: 'Låt spelare skicka testkorten till sig själva. När det är av kan bara spelledaren göra det.',
    },
    showReadyMessage: {
      label: 'Visa redo-meddelandet vid start',
      desc: 'Viska ett kort kort med knapparna Meny, Hjälp och Inställningar till spelledaren varje gång API-sandlådan startar.',
    },
  },
  help: {
    menu: 'Öppna menyn.',
    test: 'Öppna menyn med testkort.',
    testParts:
      'Skicka ett testkort: guiden, statuskortet, en anteckning, två vanliga viskningar eller ett offentligt meddelande.',
    set: 'Öppna inställningarna, eller ändra en av dem.',
    journal: 'Bygg om hjälp-handouten.',
    help: 'Visa den här kommandolistan.',
    handout: 'Den fullständiga guiden finns i handouten {handout}.',
  },
  journal: {
    rebuilt: 'Hjälp-handouten har byggts om.',
  },
  errors: {
    gmOnly: 'Bara spelledaren kan använda det ModPanel-kommandot.',
    playerTestOff: 'Spelledaren har inte tillåtit spelare att skicka testkorten.',
    unknownCommand: 'Okänt ModPanel-kommando: {command}',
    badSetting: 'Kan inte sätta {key} till "{value}".',
    badSettingHint: 'Öppna inställningarna med !modpanel set och använd knapparna.',
    internal: 'Något gick fel i ModPanel. API-konsolen har detaljerna.',
  },
  handout: {
    subtitle: 'Följeslagare till webbläsartillägget Mod Panel for Roll20',
    versionLabel: 'Version',
    overview: {
      heading: 'Vad det är',
      body: 'Mod Panel for Roll20 är ett webbläsartillägg som flyttar Mod-kort (menyer, frågor, guider och statuskort) från chatten till en sidopanel, så att chatten blir kvar åt spelarna. Det flyttar kort som en Mod markerar för tillägget, viskningar från alla Mods och viskningar från avsändare du listar; offentliga meddelanden och allt annat stannar i chatten.',
      unchanged:
        'Det ändrar bara vad din egen webbläsare visar. Ingenting tas bort från spelet eller dess chattarkiv. Utan tillägget, eller när det är avstängt, visar chatten alla kort precis som förut, så vid ett bord kan spelare som använder det blandas med spelare som inte gör det.',
    },
    install: {
      heading: 'Installera tillägget',
      stores:
        'Länkar till Chrome Web Store, Microsoft Edge Add-ons och Firefox Add-ons läggs till här när tillägget har publicerats. Fram till dess kan du läsa in det okomprimerat:',
      steps: [
        'Öppna webbläsarens tilläggssida (chrome://extensions i Chrome, edge://extensions i Edge).',
        'Slå på Utvecklarläge.',
        'Klicka på Läs in okomprimerat tillägg och välj tilläggets mapp.',
        'Öppna eller ladda om ditt Roll20-spel. Panelen visas bredvid chatten.',
      ],
      firefox:
        'Öppna about:debugging#/runtime/this-firefox i Firefox, klicka på Load Temporary Add-on (läs in tillfälligt tillägg) och välj filen manifest.json i tilläggets mapp. Det finns kvar tills Firefox stängs.',
      mod: 'Den här Mod:en är valfri: tillägget fungerar utan den. Installera den för att få testkorten och den här guiden, och för att andra Mods ska kunna markera sina kort via dess API.',
    },
    using: {
      heading: 'Använda panelen',
      points: [
        'Var och en installerar tillägget själv: spelledaren och varje spelare ser bara de kort som viskas till dem.',
        'Panelen följer Roll20:s ljusa eller mörka tema, eller så kan du låsa den till ett av dem i inställningarna (⚙).',
        'Välj ett flytande fönster eller en vänster sidopanel i inställningarna. Dra det flytande fönstret i namnlisten och ändra storlek från hörnet. Den vänstra sidopanelen ligger vid skärmens vänstra kant och flyttar Roll20:s verktygsfält åt höger.',
        '⧉ öppnar panelen i ett eget fönster, till exempel på en andra skärm. Stäng det fönstret, eller klicka på ⧉ igen, för att få tillbaka panelen.',
        'Rullgardinsmenyn högst upp visar kort från alla Mods, eller bara från de Mods du kryssar i.',
        'Knapparna i panelen fungerar som i chatten: ett klick kör Mod-kommandot som du.',
        '× på ett kort stänger det; × på en Mod-rubrik rensar den Mod:en. – fäller ihop det flytande fönstret till namnlisten; « fäller ihop den vänstra sidopanelen till en smal remsa. Nya kort räknas medan den är ihopfälld.',
        '"Move whispers from any Mod" i inställningarna (⚙) är påslagen från början: varje viskning som en Mod skickar flyttas till panelen, även från Mods som inte markerar sina kort. Under den kan du lista avsändare vars viskningar alltid ska flyttas, och avsändare vars kort aldrig ska flyttas.',
        'Bocka ur "Move Mod cards out of chat" för att lägga tillbaka alla kort i chatten på en gång, till exempel om Roll20:s support ber dig stänga av tillägg.',
        'Efter en omladdning bygger panelen upp sig igen från chatthistoriken. Kort som skickats med noarchive finns inte i den historiken, så de är borta, precis som från chatten.',
      ],
    },
    testing: {
      heading: 'Testkort',
      intro:
        'Skriv !modpanel test, eller klicka på Testkort i menyn. Korten viskas till den som ber om dem (även spelare, när spelledaren tillåter det):',
      points: [
        'Guide: tre steg som delar en nyckel, så panelen visar bara det aktuella steget. Avbryt avslutar den.',
        'Status: ett kort med en nyckel som Uppdatera ersätter på plats.',
        'Anteckning: anteckningar har ingen nyckel, så de staplas.',
        'Vanliga viskningar: två omarkerade viskningar från en andra avsändare, för att prova inställningen för alla Mods och avsändarlistorna.',
        'Offentligt meddelande: skickas till alla, så det stannar alltid i chatten.',
      ],
    },
    authors: {
      heading: 'För Mod-författare',
      intro: 'Lägg ett dolt markör-span var som helst i kortet för att skicka kortet till panelen:',
      points: [
        'mod grupperar dina kort i panelen. Använd bara bokstäver, siffror, - och _.',
        'key är valfri. Ett nytt kort med samma mod och key ersätter det tidigare, så en guide visar bara sitt aktuella steg. Kort utan key staplas.',
        'title är valfri och visas i kortets rubrik. Den får inte innehålla |.',
        'Utan tillägget är span-elementet osynligt, eftersom Roll20 behåller spans med display:none, så chatten visar kortet som vanligt.',
        'Lägg aldrig dubbla hakparenteser (ett inline-slag) i kortets HTML: Roll20 slår dem, och ett felaktigt slag kan låsa API-sandlådan.',
        'Ett par asterisker gör text kursiv i chatten. Skicka &#42; för en bokstavlig asterisk.',
      ],
      apiIntro:
        'När ModPanel är installerat använder du ModPanel.tag(mod, key, title). Den rensar mod och key, tar bort | från title, escapar den och returnerar span-elementet:',
      fallbackIntro:
        'Kopiera den här hjälpfunktionen till din Mod så att den fungerar även utan ModPanel. Utan ModPanel skriver den span-elementet själv, så håll värdena inom reglerna ovan:',
    },
    privacy: {
      heading: 'Integritet',
      body: 'Lägg inga hemligheter i kort. Ett kort i panelen är inte mer privat än en viskning i chatten.',
    },
    commands: {
      heading: 'Kommandon',
      intro:
        'Spelare kan bara använda testkorten, och bara när spelledaren tillåter det. Alla andra kommandon är för spelledaren.',
      colCommand: 'Kommando',
      colDesc: 'Vad det gör',
    },
    settings: {
      heading: 'Inställningar',
      intro: 'Ändra dem med !modpanel set, eller på Mod-sidan i skärmen API Scripts.',
      colKey: 'Inställning',
      colName: 'Namn',
      colDesc: 'Vad den gör',
    },
    languages: {
      heading: 'Språk',
      body: 'Korten och den här handouten finns på 24 språk.',
      switch: 'Klicka på en kod för att byta till det språket.',
      colCode: 'Kod',
      colName: 'Språk',
      colNative: 'Eget namn',
    },
    credits: {
      heading: 'Medverkande',
      maintainer: 'Skrivet av',
    },
    footer: 'Skriv !modpanel för menyn.',
  },
};

export default TRANSLATION;
