const TRANSLATION = {
  titles: {
    menu: 'Indstillinger for koncentration',
    help: 'Kommandoer for koncentration',
    status: 'Hvem koncentrerer sig?',
    advantage: 'Fordel på koncentrationsslag',
    reset: 'Nulstil koncentration',
    concentration: 'Koncentration',
    save: 'Redningsslag for koncentration',
    check: 'Koncentrationsslag',
  },
  welcome: {
    body: 'Concentration {version} er klar. Vælg en besværgelseskasters token, og skriv {command} med navnet på en besværgelse for at komme i gang. Indstillingerne finder du i menuen.',
  },
  ready: {
    body: 'Concentration {version} er klar.',
    hint: 'Slå »{setting}« til under Indstillinger for at få en kort klar-besked, hver gang API-sandboxen starter.',
  },
  messages: {
    migrated:
      'Opgraderet fra version 1.0. Dine indstillinger og fordelslisten er bevaret, og dine gamle makroer virker stadig.',
    reconciled:
      'Synkroniseret med kortet: {added} koncentrerende tokens fundet, {dropped} gamle poster fjernet.',
    settingChanged: '{setting} er nu {value}.',
    confirmReset:
      'Sæt alle indstillinger tilbage til standard og ryd fordelslisten? Koncentrationsmarkører på kortet bliver.',
    reset: 'Indstillingerne er sat tilbage til standard.',
    journal: 'Handouts genopbygget: {help} og {deck}.',
  },
  notices: {
    started: '{name} koncentrerer sig nu om {spell}.',
    startedNoSpell: '{name} koncentrerer sig nu.',
    switched: '{name} holder op med at koncentrere sig om {old} og koncentrerer sig nu om {spell}.',
    switchedNoSpell: '{name} koncentrerer sig nu.',
    ended: '{name} koncentrerer sig ikke længere om {spell}.',
    endedNoSpell: '{name} koncentrerer sig ikke længere.',
    lost: '{name} mister koncentrationen om {spell}.',
    lostNoSpell: '{name} mister koncentrationen.',
    kept: '{name} holder koncentrationen om {spell}.',
    keptNoSpell: '{name} holder koncentrationen.',
    zeroHp: '{name} falder til 0 livspoint og mister koncentrationen om {spell}.',
    zeroHpNoSpell: '{name} falder til 0 livspoint og mister koncentrationen.',
    checkNeeded:
      '{name} skal slå et redningsslag på Konstitution for at holde koncentrationen: {dc}.',
  },
  save: {
    dc: 'DC',
    dcValue: 'DC {dc}',
    modifier: 'Modifikator',
    roll: 'Slag',
    advantageRoll: '{first} og {second} (fordel)',
    success: 'Succes',
    failure: 'Fiasko',
  },
  menu: {
    concentratingCount: 'Koncentrerer sig nu: {count}',
    settings: 'Indstillinger',
    footer:
      'Skriv {command} for at komme tilbage hertil. Alle knapper findes også i handoutet »{deck}«.',
  },
  status: {
    none: 'Ingen koncentrerer sig.',
  },
  advantage: {
    intro:
      'Karakterer, der står på Til, slår deres koncentrationsslag med fordel, som med featen War Caster. Det gælder de automatiske redningsslag.',
    none: 'Der er ingen karakterer i dette spil.',
  },
  buttons: {
    roll: 'Slå',
    advantage: 'Fordel',
    status: 'Status',
    advantageMenu: 'Fordelsmenu',
    help: 'Hjælp',
    reset: 'Nulstil',
    confirmReset: 'Nulstil indstillinger',
    end: 'Afslut',
    menu: 'Menu',
    concentrate: 'Koncentrér om…',
    toggle: 'Til/fra',
    journal: 'Genopbyg handouts',
    deck: 'Kommandopanel',
    hideReady: 'Skjul ved indlæsning',
  },
  prompts: {
    spell: 'Besværgelse',
  },
  values: {
    on: 'Til',
    off: 'Fra',
    bar: 'Bjælke {bar}',
    unnamed: 'Unavngivet',
    sendTo: {
      everyone: 'Alle',
      character: 'Karakter',
      gm: 'GM',
    },
    supportMode: {
      basic: 'Basis',
      detailed: 'Detaljeret',
    },
  },
  settings: {
    language: {
      label: 'Sprog',
      desc: 'Sproget i chatbeskeder og handouts.',
    },
    command: {
      label: 'Kommando',
      desc: 'Chatkommandoen uden »!«. Makroer fra version 1.0 bruger concentration.',
    },
    statusmarker: {
      label: 'Statusmarkør',
      desc: 'Den tokenmarkør, der viser koncentration. Egne tokenmarkører kan også bruges.',
    },
    bar: {
      label: 'HP-bjælke',
      desc: 'Den tokenbjælke, der holder livspointene. Skade på den kræver et koncentrationsslag.',
    },
    send_reminder_to: {
      label: 'Send påmindelse til',
      desc: 'Hvem der ser koncentrationsbeskeder og redningsslag: alle, GM eller karakterens spillere (GM får en kopi).',
    },
    auto_add_concentration_marker: {
      label: 'Auto-markør',
      desc: 'Sæt markøren på, når en koncentrationsbesværgelse kastes fra et ark.',
      hint: 'Ark til D&D 5e 2014 (OGL) og 2024.',
    },
    auto_roll_save: {
      label: 'Auto-redningsslag',
      desc: 'Slå redningsslaget, så snart en koncentrerende token tager skade. Når den er slået fra, har påmindelsen knapperne Slå og Fordel.',
    },
    show_roll_button: {
      label: 'Slå-knapper',
      desc: 'Tilføj knapperne Slå og Fordel til påmindelsen, når Auto-redningsslag er slået fra.',
    },
    end_at_zero: {
      label: 'Afslut ved 0 HP',
      desc: 'Afslut koncentrationen uden redningsslag, når en token falder til 0 livspoint.',
    },
    bonus_attribute: {
      label: 'Bonusattribut',
      desc: 'Den arkattribut, der lægges til koncentrationsslag. constitution_save_mod virker på ark til D&D 5e 2014 og 2024.',
    },
    debug: {
      label: 'Fejlsøgning',
      desc: 'Skriv noter om genkendelse af besværgelser og redningsslag i API-konsollen, til supporthenvendelser.',
    },
    support_mode: {
      label: 'Supporttilstand',
      desc: 'Hvor meget Fejlsøgning skriver: Basis (kort) eller Detaljeret.',
    },
    showReadyMessage: {
      label: 'Vis klar-beskeden ved indlæsning',
      desc: 'Hvisk en kort besked med knapperne Menu, Hjælp og Status til GM, hver gang API-sandboxen starter.',
    },
  },
  help: {
    menu: 'Uden noget valgt (GM): åbn indstillingerne. Med valgte tokens: start eller afslut koncentration.',
    toggle:
      'Lad de valgte tokens koncentrere sig om en besværgelse. Nævn en anden besværgelse for at skifte; kør kommandoen igen for at afslutte.',
    end: 'Afslut koncentrationen for de valgte tokens.',
    status: 'Vis, hvem der koncentrerer sig, med Afslut-knapper.',
    config: 'Skift en indstilling, for eksempel config auto_roll_save|false.',
    advantageMenu: 'Vælg, hvilke karakterer slår koncentrationsslag med fordel.',
    toggleAdvantage: 'Slå fordel til eller fra for én karakter.',
    roll: 'Slå et redningsslag med en påmindelses Slå- eller Fordel-knap.',
    journal: 'Genopbyg handoutene Hjælp og Kommandopanel.',
    reset: 'Sæt alle indstillinger tilbage til standard.',
    help: 'Vis denne liste.',
    footer: 'Den fulde vejledning er i handoutet »{help}«; knapperne er i handoutet »{deck}«.',
    playerFooter: 'Vælg din token først.',
  },
  errors: {
    noSelection: 'Vælg en token først.',
    notYours: 'Du kan kun ændre koncentration for tokens, du styrer.',
    gmOnly: 'Kun GM kan bruge den kommando.',
    notConcentrating: 'Den token koncentrerer sig ikke.',
    unknownSetting: 'Der er ingen indstilling ved navn »{key}«.',
    badSettingValue: '»{value}« er ikke en gyldig værdi for {key}.',
    rollExpired: 'Den knap er udløbet.',
    unknownCharacter: 'Den karakter findes ikke længere.',
    internal: 'Noget gik galt. Detaljerne står i API-konsollen.',
  },
  hints: {
    noSelection: 'Vælg besværgelseskasterens token, og kør så kommandoen igen.',
    rollExpired: 'Knapper virker én gang og i 10 minutter. Giv tokenen skade igen for at få en ny.',
    unknownSetting: 'Skriv kommandoen uden noget valgt for at se indstillingerne.',
  },
  warnings: {
    unknownMarker:
      'Statusmarkøren »{marker}« er ikke en af dette spils markører. Vælg en anden i indstillingerne.',
  },
  deck: {
    subtitle: 'Kommandopanel',
    selected: 'Valgte tokens',
    selectedDesc: 'Vælg besværgelseskasterens token først.',
    table: 'Ved bordet',
    tableDesc: 'Se, hvem der koncentrerer sig, og hvem der har fordel på deres redningsslag.',
    tools: 'Værktøjer',
    toolsDesc: 'Indstillinger, kommandolisten og handoutene.',
    footer: 'Den fulde vejledning er i handoutet »{help}«.',
  },
  handout: {
    versionLabel: 'Version',
    subtitle: 'Koncentrationsmarkører, påmindelser og redningsslag til D&D 5e',
    overview: {
      heading: 'Overblik',
      body: 'Concentration holder styr på, hvem der koncentrerer sig om hvilken besværgelse. Den sætter en markør på besværgelseskasterens token, slår (eller beder om) et redningsslag på Konstitution, når den token tager skade, og giver gruppen besked, når koncentrationen slutter.',
    },
    quickStart: {
      heading: 'Kom hurtigt i gang',
      steps: [
        'Vælg besværgelseskasterens token, og skriv !concentration efterfulgt af besværgelsen, for eksempel !concentration Bless.',
        'Ændr tokenens livspoint i dens bjælkeboble. Der slås et redningsslag mod DC 10, eller halvdelen af skaden, hvis det er højere.',
        'Kør den samme kommando igen, eller fjern markøren, for at afslutte koncentrationen.',
        'Skriv !concentration uden noget valgt for at åbne indstillingerne.',
      ],
    },
    concentrating: {
      heading: 'Koncentration',
      points: [
        'Nævner du en anden besværgelse, flyttes koncentrationen til den, ligesom når man kaster en ny koncentrationsbesværgelse.',
        'Sætter du markøren på en token med hånden, starter koncentration uden besværgelse; fjerner du den, eller sletter du tokenen, slutter den.',
        'En ny forbundet token for en karakter, der koncentrerer sig, får markøren, og en indsat token med markøren bliver fulgt.',
        'Tokens for én karakter med en forbundet livspointbjælke deler koncentration. Uforbundne tokens, såsom en flok goblins fra ét ark, koncentrerer sig hver for sig.',
        'Alle ser en besked, når koncentration starter, skifter eller slutter, medmindre Send påmindelse til siger noget andet.',
      ],
    },
    saves: {
      heading: 'Koncentrationsslag',
      points: [
        'DC er 10 eller halvdelen af den modtagne skade, alt efter hvad der er højest, op til DC 30.',
        'Modifikatoren kommer fra Bonusattribut på karakterens ark; en manglende værdi tæller som 0.',
        'Auto-redningsslag slår med det samme. Når den er slået fra, har påmindelsen knapperne Slå og Fordel til spilleren eller GM.',
        'Et mislykket redningsslag afslutter koncentrationen. Er Afslut ved 0 HP slået til, slutter koncentrationen uden redningsslag, når tokenen falder til 0 livspoint.',
        'Fordelsmenu giver en karakter fordel på automatiske redningsslag, som featen War Caster gør.',
      ],
    },
    automatic: {
      heading: 'Besværgelser kastet fra et ark',
      points: [
        'Er Auto-markør slået til, får tokenen markøren, når en koncentrationsbesværgelse kastes fra et ark til D&D 5e 2014 (OGL) eller 2024.',
        'Besværgelseskasterens tokens på den side, de ser på, får markøren; er der ingen, får tokens på en vilkårlig side den.',
        'Kun kort fra GM, en anden Mod eller en af karakterens spillere tæller. At kaste den samme besværgelse igen ændrer intet.',
        'Et kort fra D&D 2024, der kun nævner koncentration i teksten, såsom featen War Caster, kan starte koncentration, men erstatter aldrig en besværgelse.',
        'Ark til D&D 2024 kan kræve Experimental API-serveren. Slå Fejlsøgning til for at se, hvorfor en besværgelse blev eller ikke blev genkendt.',
      ],
    },
    players: {
      heading: 'Spillere',
      points: [
        'Spillere kan starte og afslutte koncentration for tokens, de styrer, og bruge knapperne Slå og Fordel på deres egne redningsslag.',
        'Når Send påmindelse til står på Karakter, hviskes beskeder til karakterens spillere og til GM.',
      ],
    },
    commands: {
      heading: 'Kommandoer',
      intro: 'Andre Mods, såsom ScriptCards, kan også sende disse kommandoer.',
      colCommand: 'Kommando',
      colDesc: 'Hvad den gør',
    },
    settings: {
      heading: 'Indstillinger',
      intro:
        'Skift indstillinger med knapperne på indstillingskortet eller med config <key>|<value>. Nogle kan også sættes på Mod’ens side.',
      colKey: 'Nøgle',
      colName: 'Navn',
      colDesc: 'Hvad den gør',
    },
    upgrading: {
      heading: 'Opgradering fra version 1.0',
      points: [
        'Indstillinger, fordelslisten og alle kommandoer virker stadig.',
        'Beskeder fortæller nu, hvornår koncentrationen slutter, og om hvilken besværgelse.',
        'Tokens, der allerede har markøren, bliver fundet ved opstart.',
      ],
    },
    troubleshooting: {
      heading: 'Fejlfinding',
      points: [
        'Intet redningsslag, når livspointene falder: tjek, at tokenen har markøren, og at HP-bjælke er den bjælke, du ændrede. Skade fra andre Mods, såsom AlterBars, opdages inden for 2 sekunder efter deres kommando.',
        'Modifikatoren er 0: tjek Bonusattribut mod karakterens ark.',
        'Besværgelser kastet fra arket bliver ikke genkendt: slå Fejlsøgning til, kast besværgelsen igen, og læs API-konsollen.',
        'To karakterer har samme navn: genkendelsen bruger det første match. Giv karaktererne unikke navne.',
      ],
    },
    languages: {
      heading: 'Sprog',
      body: 'Concentration er oversat til sprogene nedenfor. Vælg et med indstillingen Sprog.',
      colCode: 'Kode',
      colName: 'Sprog',
      colNative: 'Navn på sproget',
      switch: 'Klik på en kode for at skifte til det sprog.',
    },
    credits: {
      heading: 'Tak',
      original: 'Oprindelig Mod af',
      maintainer: 'Vedligeholdt af',
      support: 'Rapportér fejl og idéer på Roll20’s Mod-forum eller på GitHub.',
    },
    footer: 'Knapper til alle handlinger findes i handoutet »{deck}«.',
  },
};

export default TRANSLATION;
