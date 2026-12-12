const TRANSLATION = {
  titles: {
    menu: 'Instellings vir konsentrasie',
    help: 'Opdragte vir konsentrasie',
    status: 'Wie konsentreer?',
    advantage: 'Voordeel op konsentrasiegooie',
    reset: 'Stel konsentrasie terug',
    concentration: 'Konsentrasie',
    save: 'Reddingsgooi vir konsentrasie',
    check: 'Konsentrasiegooi',
  },
  welcome: {
    body: 'Concentration {version} is gereed. Om te begin, kies ’n spreukwerper se token en tik {command} met die naam van enige towerspreuk. Die instellings is in die kieslys.',
  },
  ready: {
    body: 'Concentration {version} is gereed.',
    hint: 'Wil jy elke keer as die API-sandbox begin ’n kort gereed-kaart sien? Skakel dan “{setting}” in Instellings aan.',
  },
  messages: {
    migrated:
      'Opgegradeer van weergawe 1.0. Jou instellings en voordeellys is behou, en jou ou makro’s werk steeds.',
    reconciled:
      'Met die kaart gesinkroniseer: {added} konsentrerende tokens gevind, {dropped} ou inskrywings verwyder.',
    settingChanged: '{setting} is nou {value}.',
    confirmReset:
      'Stel elke instelling terug na sy verstekwaarde en maak die voordeellys skoon? Konsentrasiemerkers op die kaart bly staan.',
    reset: 'Instellings is teruggestel na hul verstekwaardes.',
    journal: 'Uitdeelstukke herbou: {help} en {deck}.',
  },
  notices: {
    started: '{name} konsentreer nou op {spell}.',
    startedNoSpell: '{name} konsentreer nou.',
    switched: '{name} hou op om op {old} te konsentreer en konsentreer nou op {spell}.',
    switchedNoSpell: '{name} konsentreer nou.',
    ended: '{name} konsentreer nie meer op {spell} nie.',
    endedNoSpell: '{name} konsentreer nie meer nie.',
    lost: '{name} verloor konsentrasie op {spell}.',
    lostNoSpell: '{name} verloor konsentrasie.',
    kept: '{name} hou konsentrasie op {spell}.',
    keptNoSpell: '{name} hou konsentrasie.',
    zeroHp: '{name} sak na 0 trefpunte en verloor konsentrasie op {spell}.',
    zeroHpNoSpell: '{name} sak na 0 trefpunte en verloor konsentrasie.',
    checkNeeded: '{name} moet ’n Gestel-reddingsgooi maak om aan te hou konsentreer: {dc}.',
  },
  save: {
    dc: 'DC',
    dcValue: 'DC {dc}',
    modifier: 'Wysiger',
    roll: 'Gooi',
    advantageRoll: '{first} en {second} (voordeel)',
    success: 'Sukses',
    failure: 'Mislukking',
  },
  menu: {
    concentratingCount: 'Konsentreer tans: {count}',
    settings: 'Instellings',
    footer:
      'Tik {command} om hierheen terug te kom. Elke knoppie is ook in die “{deck}”-uitdeelstuk.',
  },
  status: {
    none: 'Niemand konsentreer nie.',
  },
  advantage: {
    intro:
      'Karakters wat op Aan gestel is, gooi hul konsentrasiegooie met voordeel, soos met die War Caster-prestasie. Dit geld vir outomatiese reddingsgooie.',
    none: 'Daar is geen karakters in hierdie speletjie nie.',
  },
  buttons: {
    roll: 'Gooi',
    advantage: 'Voordeel',
    status: 'Status',
    advantageMenu: 'Voordeelkieslys',
    help: 'Hulp',
    reset: 'Stel terug',
    confirmReset: 'Stel instellings terug',
    end: 'Beëindig',
    menu: 'Kieslys',
    concentrate: 'Konsentreer op…',
    toggle: 'Wissel',
    journal: 'Herbou uitdeelstukke',
    deck: 'Opdragpaneel',
    hideReady: 'Versteek by laai',
  },
  prompts: {
    spell: 'Towerspreuk',
  },
  values: {
    on: 'Aan',
    off: 'Af',
    bar: 'Balk {bar}',
    unnamed: 'Naamloos',
    sendTo: {
      everyone: 'Almal',
      character: 'Karakter',
      gm: 'GM',
    },
    supportMode: {
      basic: 'Basies',
      detailed: 'Uitvoerig',
    },
  },
  settings: {
    language: {
      label: 'Taal',
      desc: 'Die taal van kletsboodskappe en uitdeelstukke.',
    },
    command: {
      label: 'Opdrag',
      desc: 'Die kletsopdrag, sonder die “!”. Makro’s van weergawe 1.0 gebruik concentration.',
    },
    statusmarker: {
      label: 'Statusmerker',
      desc: 'Die tokenmerker wat konsentrasie wys. Eie tokenmerkers kan ook gebruik word.',
    },
    bar: {
      label: 'HP-balk',
      desc: 'Die tokenbalk wat die trefpunte hou. Skade daaraan vra vir ’n konsentrasiegooi.',
    },
    send_reminder_to: {
      label: 'Stuur herinnering na',
      desc: 'Wie konsentrasieboodskappe en reddingsgooie sien: almal, die GM, of die karakter se spelers (die GM kry ’n afskrif).',
    },
    auto_add_concentration_marker: {
      label: 'Outo-merker',
      desc: 'Sit die merker by wanneer ’n konsentrasiespreuk van ’n karakterblad af uitgespreek word.',
      hint: 'D&D 5e 2014 (OGL) en 2024 karakterblaaie.',
    },
    auto_roll_save: {
      label: 'Outo-reddingsgooi',
      desc: 'Gooi die reddingsgooi sodra ’n konsentrerende token skade kry. As dit af is, het die herinnering Gooi- en Voordeel-knoppies.',
    },
    show_roll_button: {
      label: 'Gooi-knoppies',
      desc: 'Sit Gooi- en Voordeel-knoppies by die herinnering wanneer Outo-reddingsgooi af is.',
    },
    end_at_zero: {
      label: 'Eindig by 0 HP',
      desc: 'Beëindig konsentrasie sonder ’n reddingsgooi wanneer ’n token tot 0 trefpunte sak.',
    },
    bonus_attribute: {
      label: 'Bonuskenmerk',
      desc: 'Die karakterbladkenmerk wat by konsentrasiegooie getel word. constitution_save_mod werk op D&D 5e 2014- en 2024-karakterblaaie.',
    },
    debug: {
      label: 'Ontfoutmodus',
      desc: 'Skryf notas oor spreukherkenning en reddingsgooie na die API-konsole, vir ondersteuningsversoeke.',
    },
    support_mode: {
      label: 'Ondersteuningsmodus',
      desc: 'Hoeveel Ontfoutmodus skryf: Basies (kort) of Uitvoerig.',
    },
    showReadyMessage: {
      label: 'Wys die gereed-boodskap by laai',
      desc: 'Fluister die GM ’n kort kaart met Kieslys-, Hulp- en Status-knoppies elke keer as die API-sandbox begin.',
    },
  },
  help: {
    menu: 'Met niks gekies nie (GM): maak die instellings oop. Met tokens gekies: begin of beëindig konsentrasie.',
    toggle:
      'Begin konsentreer op ’n towerspreuk met die gekose tokens. Noem ’n ander towerspreuk om oor te skakel; voer dit weer uit om te beëindig.',
    end: 'Beëindig konsentrasie vir die gekose tokens.',
    status: 'Wys wie konsentreer, met Beëindig-knoppies.',
    config: 'Verander ’n instelling, byvoorbeeld config auto_roll_save|false.',
    advantageMenu: 'Kies watter karakters konsentrasiegooie met voordeel gooi.',
    toggleAdvantage: 'Skakel voordeel aan of af vir een karakter.',
    roll: 'Gooi ’n reddingsgooi met ’n herinnering se Gooi- of Voordeel-knoppie.',
    journal: 'Herbou die Hulp- en Opdragpaneel-uitdeelstukke.',
    reset: 'Stel elke instelling terug na sy verstekwaarde.',
    help: 'Wys hierdie lys.',
    footer:
      'Volledige instruksies is in die “{help}”-uitdeelstuk; knoppies is in die “{deck}”-uitdeelstuk.',
    playerFooter: 'Kies eers jou token.',
  },
  errors: {
    noSelection: 'Kies eers ’n token.',
    notYours: 'Jy kan net konsentrasie verander vir tokens wat jy beheer.',
    gmOnly: 'Net die GM kan daardie opdrag gebruik.',
    notConcentrating: 'Daardie token konsentreer nie.',
    unknownSetting: 'Daar is geen instelling genaamd “{key}” nie.',
    badSettingValue: '“{value}” is nie ’n geldige waarde vir {key} nie.',
    rollExpired: 'Daardie knoppie het verval.',
    unknownCharacter: 'Daardie karakter bestaan nie meer nie.',
    internal: 'Iets het verkeerd geloop. Die besonderhede is in die API-konsole.',
  },
  hints: {
    noSelection: 'Kies die spreukwerper se token en voer die opdrag dan weer uit.',
    rollExpired:
      'Knoppies werk een keer en vir 10 minute. Doen weer skade aan die token vir ’n nuwe een.',
    unknownSetting: 'Tik die opdrag met niks gekies nie om die instellings te sien.',
  },
  warnings: {
    unknownMarker:
      'Die statusmerker “{marker}” is nie een van hierdie speletjie se merkers nie. Kies ’n ander een in die instellings.',
  },
  deck: {
    subtitle: 'Opdragpaneel',
    selected: 'Gekose tokens',
    selectedDesc: 'Kies eers die spreukwerper se token.',
    table: 'Aan die tafel',
    tableDesc: 'Sien wie konsentreer, en wie voordeel op hul reddingsgooie het.',
    tools: 'Gereedskap',
    toolsDesc: 'Instellings, die opdraglys en die uitdeelstukke.',
    footer: 'Volledige instruksies is in die “{help}”-uitdeelstuk.',
  },
  handout: {
    versionLabel: 'Weergawe',
    subtitle: 'Konsentrasiemerkers, herinneringe en reddingsgooie vir D&D 5e',
    overview: {
      heading: 'Oorsig',
      body: 'Concentration hou boek van wie op watter towerspreuk konsentreer. Dit sit ’n merker op die spreukwerper se token, gooi (of vra vir) ’n Gestel-reddingsgooi wanneer daardie token skade kry, en laat die groep weet wanneer konsentrasie eindig.',
    },
    quickStart: {
      heading: 'Vinnige begin',
      steps: [
        'Kies die spreukwerper se token en tik !concentration gevolg deur die towerspreuk, byvoorbeeld !concentration Bless.',
        'Verander die token se trefpunte in sy balkborrel. ’n Reddingsgooi word teen DC 10 gegooi, of die helfte van die skade as dit hoër is.',
        'Voer dieselfde opdrag weer uit, of haal die merker af, om konsentrasie te beëindig.',
        'Tik !concentration met niks gekies nie om die instellings oop te maak.',
      ],
    },
    concentrating: {
      heading: 'Konsentreer',
      points: [
        'As jy ’n ander towerspreuk noem, skuif konsentrasie daarheen, net soos wanneer ’n nuwe konsentrasiespreuk uitgespreek word.',
        'As jy die merker met die hand op ’n token sit, begin konsentrasie sonder ’n towerspreuk; as jy dit afhaal, of die token uitvee, eindig dit.',
        '’n Nuwe gekoppelde token van ’n konsentrerende karakter kry die merker, en ’n geplakte token wat die merker dra, word gevolg.',
        'Tokens van een karakter met ’n gekoppelde trefpuntbalk deel konsentrasie. Ongekoppelde tokens, soos ’n trop goblins van een karakterblad, konsentreer elkeen op hul eie.',
        'Almal sien ’n boodskap wanneer konsentrasie begin, oorskakel of eindig, tensy Stuur herinnering na anders sê.',
      ],
    },
    saves: {
      heading: 'Konsentrasiegooie',
      points: [
        'Die DC is 10 of die helfte van die skade, watter ook al die hoogste is, tot hoogstens DC 30.',
        'Die wysiger kom van die Bonuskenmerk op die karakter se blad; ’n ontbrekende waarde tel as 0.',
        'Outo-reddingsgooi gooi dadelik. As dit af is, het die herinnering Gooi- en Voordeel-knoppies vir die speler of GM.',
        '’n Mislukte reddingsgooi beëindig konsentrasie. As Eindig by 0 HP aan is, eindig konsentrasie sonder ’n reddingsgooi sodra die token tot 0 trefpunte sak.',
        'Die Voordeelkieslys gee ’n karakter voordeel op outomatiese reddingsgooie, soos die War Caster-prestasie doen.',
      ],
    },
    automatic: {
      heading: 'Towerspreuke van ’n karakterblad',
      points: [
        'As Outo-merker aan is, kry die token die merker sodra ’n konsentrasiespreuk van ’n D&D 5e 2014 (OGL)- of 2024-karakterblad af uitgespreek word.',
        'Die spreukwerper se tokens op die bladsy wat hulle bekyk, kry die merker; as daar geen is nie, kry tokens op enige bladsy dit.',
        'Net kaarte van die GM, ’n ander Mod of een van die karakter se spelers tel. Om dieselfde towerspreuk weer uit te spreek, verander niks nie.',
        '’n D&D 2024-kaart wat konsentrasie net in sy teks noem, soos die War Caster-prestasie, kan konsentrasie begin, maar vervang nooit ’n towerspreuk nie.',
        'D&D 2024-karakterblaaie het dalk die Experimental API-bediener nodig. Skakel Ontfoutmodus aan om te sien hoekom ’n towerspreuk wel of nie herken is nie.',
      ],
    },
    players: {
      heading: 'Spelers',
      points: [
        'Spelers kan konsentrasie begin en beëindig vir tokens wat hulle beheer, en Gooi- en Voordeel-knoppies op hul eie reddingsgooie gebruik.',
        'As Stuur herinnering na op Karakter gestel is, word boodskappe na die karakter se spelers en die GM gefluister.',
      ],
    },
    commands: {
      heading: 'Opdragte',
      intro: 'Ander Mods, soos ScriptCards, kan ook hierdie opdragte stuur.',
      colCommand: 'Opdrag',
      colDesc: 'Wat dit doen',
    },
    settings: {
      heading: 'Instellings',
      intro:
        'Verander instellings met die knoppies op die instellingskaart, of met config <key>|<value>. Sommige kan ook op die Mod se bladsy gestel word.',
      colKey: 'Sleutel',
      colName: 'Naam',
      colDesc: 'Wat dit doen',
    },
    upgrading: {
      heading: 'Opgradering van weergawe 1.0',
      points: [
        'Instellings, die voordeellys en elke opdrag werk steeds.',
        'Boodskappe sê nou wanneer konsentrasie eindig, en op watter towerspreuk.',
        'Tokens wat reeds die merker dra, word by opstart opgetel.',
      ],
    },
    troubleshooting: {
      heading: 'Probleemoplossing',
      points: [
        'Geen reddingsgooi wanneer trefpunte daal nie: kyk of die token die merker het en of HP-balk die balk is wat jy verander het. Skade van ander Mods, soos AlterBars, word binne 2 sekondes ná hul opdrag opgemerk.',
        'Die wysiger is 0: vergelyk die Bonuskenmerk met die karakter se blad.',
        'Towerspreuke van die karakterblad word nie herken nie: skakel Ontfoutmodus aan, spreek die towerspreuk weer uit en lees die API-konsole.',
        'Twee karakters het dieselfde naam: herkenning gebruik die eerste treffer. Gee karakters unieke name.',
      ],
    },
    languages: {
      heading: 'Tale',
      body: 'Concentration is in die tale hieronder vertaal. Kies een met die Taal-instelling.',
      colCode: 'Kode',
      colName: 'Taal',
      colNative: 'Naam in eie taal',
      switch: 'Klik op ’n kode om na daardie taal oor te skakel.',
    },
    credits: {
      heading: 'Erkennings',
      original: 'Oorspronklike Mod deur',
      maintainer: 'Onderhou deur',
      support: 'Meld foute en idees op die Roll20 Mod-forum of op GitHub.',
    },
    footer: 'Knoppies vir elke aksie is in die “{deck}”-uitdeelstuk.',
  },
};

export default TRANSLATION;
