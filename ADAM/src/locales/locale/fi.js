const TRANSLATION = {
  titles: {
    error: 'Virhe',
    noTokenSelected: 'Tokenia ei ole valittu',
    tokenError: 'Token-virhe',
    missingDirection: 'Suunta puuttuu',
    invalidDirection: 'Virheellinen suunta',
    missingState: 'Tila puuttuu',
    invalidState: 'Virheellinen tila',
    missingAction: 'Toiminto puuttuu',
    invalidAction: 'Virheellinen toiminto',
    accessDenied: 'Ei oikeuksia',
    invalidValue: 'Virheellinen arvo',
    unknownCommand: 'Tuntematon komento',
    moveError: 'Siirtovirhe',
    macroExists: 'Makro on jo olemassa',
    macroInstalled: 'Makro asennettu',
    invalidUsage: 'Virheellinen käyttö',
    profileAssigned: 'Profiili liitetty',
    profileRemoved: 'Profiili irrotettu',
    unknownProfile: 'Tuntematon profiili',
    configuration: 'Asetukset',
    settingsReset: 'Asetukset palautettu',
    scriptReady: 'Modi valmis',
    versionInfo: 'Versiotiedot',
    creditsTitle: 'Tekijät',
    adamsMenu: 'A.D.A.M.-ohjauspaneeli',
    adamsHelp: 'A.D.A.M.-ohje',
    adamsSettings: 'A.D.A.M.-asetukset',
    profiles: 'Määritetyt profiilit',
    tokenProfile: 'Tokenin profiili',
    success: 'Valmis',
    langSet: 'Kieli asetettu',
    langInvalid: 'Virheellinen kieli',
    profileCreated: 'Profiili luotu',
    profileUpdated: 'Profiili päivitetty',
    profileDeleted: 'Profiili poistettu',
    profileRenamed: 'Profiili nimetty uudelleen',
    draftSubmitted: 'Luonnos lähetetty',
    draftApproved: 'Luonnos hyväksytty',
    draftRejected: 'Luonnos hylätty',
    pendingDrafts: 'Hyväksyntää odottavat profiililuonnokset',
    profileCreationMode: 'Profiilien luontitila',
    draftNotification: 'Profiililuonnos odottaa hyväksyntää',
    welcome: 'Tervetuloa käyttämään A.D.A.M.:ia',
  },
  errors: {
    noTokenSelected:
      'Tokenia ei ole valittu. Valitse ensin token ja napsauta sitten suuntapainiketta.',
    noTokenSelectedStill: 'Tokenia ei ole vieläkään valittu.',
    noTokenSelectedPersistent: 'Sinnikkyytesi on ihailtavaa. Valitse silti ensin token.',
    tokenNotFound: 'Valittua tokenia ei löytynyt.',
    missingDirection:
      'Anna suunta. Esimerkki: <code>!adam --move n</code><br><em>Suunnat: n, ne, e, se, s, sw, w, nw</em>',
    invalidDirection:
      'Tuntematon suunta: <strong>{value}</strong><br><br>Sallitut arvot: n, ne, e, se, s, sw, w, nw (tai koko nimet, kuten north, northeast)',
    missingState: 'Anna tila.<br>Sallitut arvot: {states}',
    invalidState: 'Tuntematon tila: <strong>{value}</strong><br><br>Sallitut arvot: {states}',
    missingAction: 'Anna toiminto. Esimerkkejä: help, spellcast, rage, dash, sneak, idle, combat',
    invalidAction:
      'Tuntematon toiminto: <strong>{value}</strong><br><br>Tunnetut toiminnot: {actions}',
    accessDeniedConfig: 'Vain pelinjohtaja voi muuttaa asetuksia.',
    accessDeniedProfileAssign: 'Vain pelinjohtaja voi liittää profiileja.',
    accessDeniedProfileRemove: 'Vain pelinjohtaja voi irrottaa profiileja.',
    accessDeniedMacro: 'Vain pelinjohtaja voi asentaa makron.',
    accessDeniedReset: 'Vain pelinjohtaja voi palauttaa asetukset.',
    unknownCommand:
      'Tuntematon komento. Kirjoita <code>!adam --help</code>, niin näet käytettävissä olevat komennot.',
    moveFailed: 'Siirto epäonnistui.',
    gridSizeInvalid: 'Ruudukon koon on oltava kokonaisluku väliltä 10–1000 (pikseliä).',
    moveDistanceInvalid: 'Siirtomatkan on oltava kokonaisluku väliltä 1–20 (ruutua).',
    autoFaceInvalid: 'Automaattisen kääntymisen arvon on oltava on tai off.',
    humourInvalid: 'Huumorin arvon on oltava on tai off.',
    langInvalid: 'Virheellinen kieli. Tuetut kielet: {locales}',
    profileUsage:
      'Käyttö: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
    profileAssignUsage: 'Käyttö: <code>!adam --profile assign &lt;profileId&gt;</code>',
    profileUnknown:
      'Profiilia <strong>{id}</strong> ei ole olemassa. Näet käytettävissä olevat profiilit komennolla <code>!adam --profile list</code>.',
    profileUnknownSub:
      'Tuntematon profiilin alikomento: <strong>{sub}</strong><br><br>Sallitut arvot: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
    profileIdInvalid:
      'Virheellinen profiilin tunniste: <strong>{id}</strong>. Käytä vain kirjaimia a–z, numeroita, yhdysmerkkejä ja alaviivoja (enintään 50 merkkiä).',
    profileAlreadyExists:
      'Profiili <strong>{id}</strong> on jo olemassa. Muokkaa sitä komennolla <code>!adam --profile edit-side</code> tai poista se ensin.',
    profileNotFound: 'Profiilia <strong>{id}</strong> ei löytynyt.',
    profileCreateUsage:
      'Käyttö: <code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
    profileEditSideUsage:
      'Käyttö: <code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
    profileRenameUsage:
      'Käyttö: <code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
    profileDeleteUsage: 'Käyttö: <code>!adam --profile delete &lt;profileId&gt;</code>',
    profileDraftUsage:
      'Käyttö: <code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
    profileDraftSideUsage:
      'Käyttö: <code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
    profileDraftNotFound:
      'Profiilille <strong>{id}</strong> ei löytynyt hyväksyntää odottavaa luonnosta. Lähetä luonnos komennolla <code>!adam --profile draft</code>.',
    profileGmOnly: 'Vain pelinjohtaja voi luoda profiileja.',
    profileEditGmOnly: 'Vain pelinjohtaja voi muokata tätä profiilia.',
    profileDeleteGmOnly: 'Vain pelinjohtaja voi poistaa tämän profiilin.',
    profileGlobalReadOnly:
      'Profiili <strong>{id}</strong> on yhteinen profiili, ja vain pelinjohtaja voi muokata sitä.',
    profileNotOwned: 'Profiili <strong>{id}</strong> ei ole sinun, joten et voi muokata sitä.',
    profileModeRequiresDraft:
      'Tässä pelissä profiilin luominen vaatii pelinjohtajan hyväksynnän. Lähetä luonnos komennolla <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code>.',
    profileAssignNoControl:
      'Voit liittää henkilökohtaisia profiileja vain tokeneihin, joita hallitset.',
    profileAssignNotOwned:
      'Voit liittää omia profiilejasi vain tokeneihin, joita hallitset. Profiili <strong>{id}</strong> kuuluu toiselle pelaajalle.',
    profileCreationModeInvalid:
      'Virheellinen profiilien luontitila. Sallitut arvot: gm-only, gm-approved, all-users.',
    profileReviewGmOnly: 'Vain pelinjohtaja voi tarkastaa hyväksyntää odottavat luonnokset.',
    profileApproveGmOnly: 'Vain pelinjohtaja voi hyväksyä profiililuonnoksia.',
    profileRejectGmOnly: 'Vain pelinjohtaja voi hylätä profiililuonnoksia.',
    invalidAnimSet: 'Animaatiosarjan on oltava north tai south.',
    invalidSideNumber: 'Puolen numeron on oltava kokonaisluku, vähintään 1.',
    noDrafts: 'Hyväksyntää odottavia profiililuonnoksia ei ole.',
    profileDraftConflict:
      'Profiilille <strong>{id}</strong> on jo hyväksyntää odottava luonnos, ja se kuuluu toiselle pelaajalle.',
    profileDraftNotGmApproved:
      'Luonnoksia voi lähettää vain, kun profiilien luontitila on <code>gm-approved</code>.',
    profileApproveConflict:
      'Aktiivinen profiili nimeltä <strong>{id}</strong> on jo olemassa. Poista se ennen kuin hyväksyt tämän luonnoksen.',
    macroExists: 'Makro nimeltä ”<strong>{name}</strong>” on jo olemassa.',
    showReadyMessageInvalid: 'Valmis-viestin näyttämisen arvon on oltava on tai off.',
    simonUnknown:
      'Simon ei osaa tehdä tätä: <em>{command}</em><br><br>Kokeile: <code>!simon says move n</code>',
  },
  confirm: {
    facing: '<strong>{token}</strong> katsoo nyt suuntaan <strong>{direction}</strong>.',
    stateSet: 'Tokenin <strong>{token}</strong> tilaksi asetettiin <strong>{state}</strong>.',
    actionSet:
      '<strong>{token}</strong> toiminto: <strong>{action}</strong> → tila: <strong>{state}</strong>.',
    profileAssigned: 'Profiili <strong>{id}</strong> liitettiin tokeniin <strong>{token}</strong>.',
    profileRemoved: 'Profiili irrotettiin tokenista <strong>{token}</strong>.',
    profileCreated: 'Profiili <strong>{id}</strong> luotiin.',
    profileSideSet: 'Profiili <strong>{id}</strong>: {state}/{animSet} → puoli {number}.',
    profileRenamed: 'Profiilin <strong>{id}</strong> uusi nimi on <strong>{name}</strong>.',
    profileDeleted: 'Profiili <strong>{id}</strong> poistettiin.',
    profileDraftSubmitted:
      'Profiilin <strong>{id}</strong> luonnos lähetettiin pelinjohtajan hyväksyttäväksi.',
    profileDraftApproved:
      'Profiililuonnos <strong>{id}</strong> hyväksyttiin ja lisättiin aktiivisiin profiileihin.',
    profileDraftRejected: 'Profiililuonnos <strong>{id}</strong> hylättiin.',
    macroInstalled:
      'Yhteinen makro ”<strong>{name}</strong>” on luotu, ja se näkyy kaikille pelaajille.',
    configUpdated: 'Asetukset päivitetty.',
    settingsReset: '<strong>Kaikki asetukset palautettiin oletusarvoihin.</strong>',
    langSet: 'Kieleksi asetettiin {locale}.',
  },
  settings: {
    gridSize: 'Ruudukon koko',
    gridSizeDesc: '{size}px ruutua kohden',
    moveDistance: 'Siirtomatka',
    moveDistanceDesc: '{squares} ruutu(a) — {pixels}px siirtoa kohden',
    autoFace: 'Käänny automaattisesti liikkuessa',
    humour: 'Huumori (pääsiäismunat)',
    language: 'Kieli',
    profileCreationMode: 'Profiilien luontitila',
    on: 'Päällä',
    off: 'Pois',
    showReadyMessage: {
      label: 'Näytä valmis-viesti latauksessa',
      desc: 'Kuiskaa pelinjohtajalle lyhyen kortin Valikko-, Ohje- ja Asetukset-painikkeineen aina, kun API-hiekkalaatikko käynnistyy.',
    },
    moreInHelp: 'Ohjemoniste luettelee kaikki komennot ja asetukset.',
  },
  profiles: {
    none: 'Animoitujen tokenien profiileja ei ole määritetty.',
    noProfile: 'Valitulle tokenille ei ole liitetty profiilia.',
    id: 'Profiilin tunniste',
    displayName: 'Näyttönimi',
    mappedStates: 'Liitetyt tilat',
    noneValue: '(ei mitään)',
    personal: 'henkilökohtainen',
    owner: 'Omistaja',
    submittedBy: 'lähettäjä',
    approveHint:
      'Hyväksy komennolla !adam --profile approve &lt;id&gt; tai hylkää komennolla reject &lt;id&gt;.',
  },
  menu: {
    title: 'A.D.A.M.-ohjauspaneeli',
    movement: 'Liike',
    facing: 'Katsesuunta',
    state: 'Tila',
    stateLabel: 'Tila',
    facingLabel: 'Katsesuunta',
    profileLabel: 'Profiili',
    noProfile: 'Ei profiilia',
    help: 'Ohje',
    config: 'Asetukset',
    states: {
      idle: 'Lepo',
      combat: 'Taistelu',
      walk: 'Kävely',
      dash: 'Ryntäys',
      sneak: 'Hiiviskely',
      rage: 'Raivo',
      spellcasting: 'Loitsiminen',
      help: 'Auttaminen',
    },
  },
  info: {
    subtitle: 'Animated Direction And Movement',
    versionLabel: 'Versio',
    updatedLabel: 'Päivitetty',
    creditsBody:
      'A.D.A.M.<br>Animated Direction And Movement<br><br>Voimanlähteenä SIMON.<br>Ei todellakaan nimeltään Simon.',
    ready: 'MODI VALMIS',
  },
  buttons: {
    menu: 'Valikko',
    help: 'Ohje',
    settings: 'Asetukset',
    hideReady: 'Piilota latauksessa',
    installMacro: 'Asenna makro',
    helpHandout: 'Avaa ohjemoniste',
  },
  ready: {
    body: '<strong>A.D.A.M. {version}</strong> on valmis.',
    hint: 'Jos haluat nähdä lyhyen valmis-kortin aina, kun API-hiekkalaatikko käynnistyy, ota asetus ”{setting}” käyttöön Asetuksissa.',
  },
  welcome: {
    body: '<strong>A.D.A.M. {version}</strong> on valmis. Valitse token ja avaa valikko siirtääksesi, kääntääksesi ja animoidaksesi sitä, tai asenna pelaajillesi ADAM-Menu-makro.',
  },
  handout: {
    intro:
      'A.D.A.M. siirtää, kääntää ja animoi tokeneita chat-komennoilla, ohjauspaneelin valikolla tai omiin päiväkirjamerkintöihisi lisätyillä painikkeilla.',
    commands: {
      heading: 'Komennot',
      note: 'Kirjoita komennot täsmälleen niin kuin ne näkyvät: niiden sanat pysyvät englanniksi kaikilla kielillä.',
      colCommand: 'Komento',
      colDescription: 'Mitä se tekee',
    },
    settings: {
      heading: 'Asetukset',
      body: 'Vain pelinjohtaja voi muuttaa asetuksia. Useimmat voi asettaa myös Modin One-Click-asetuksissa.',
      colSetting: 'Asetus',
      colCommand: 'Komento',
      colDefault: 'Oletus',
    },
    languages: {
      heading: 'Kielet',
      body: 'Valitse kieli komennolla !adam --config language <code>.',
      switch: 'Napsauta koodia vaihtaaksesi siihen kieleen.',
      colCode: 'Koodi',
      colName: 'Kieli',
      colNative: 'Nimi omalla kielellä',
    },
  },
  names: {
    token: 'Token',
    unknownToken: 'Tuntematon token',
  },
  reference: {
    movement: {
      title: 'Liike',
      note: 'Suunnat: {directions} (tai koko nimet: north, northeast jne.)',
      move: 'Siirtää valittua tokenia yhden askeleen.',
    },
    facing: {
      title: 'Katsesuunta',
      face: 'Kääntää tokenia siirtämättä sitä.',
    },
    state: {
      title: 'Tila',
      note: 'Tilat: {states}',
      state: 'Asettaa tokenin liike- tai toimintatilan.',
      action:
        'Toinen nimi valinnalle <code>--state</code>. Hyväksyy myös arvot spellcast ja mage-hand.',
    },
    menu: {
      title: 'Valikko',
      menu: 'Avaa valitun tokenin A.D.A.M.-ohjauspaneelin.',
    },
    config: {
      title: 'Asetukset (pelinjohtaja)',
      show: 'Näyttää nykyiset asetukset.',
      gridSize: 'Pikseliä ruudukon ruutua kohden (oletus: 70).',
      moveDistance: 'Ruutuja siirtoa kohden (oletus: 1).',
      autoFace: 'Kääntää tokenin, kun se liikkuu (oletus: on).',
      humour: 'Pääsiäismunavastaukset (oletus: on).',
      language: 'Viestien kieli (esimerkiksi fr, de, ja).',
      profileCreationMode:
        'Kuka voi luoda profiileja: gm-only (oletus), gm-approved tai all-users.',
      reset: 'Palauttaa kaikki asetukset oletusarvoihin.',
    },
    profiles: {
      title: 'Animoitujen tokenien profiilit',
      note: 'Profiili yhdistää tokenin tilan ja katsesuunnan rollable table -tokenin puoliin.',
      list: 'Luettelee kaikki profiilit.',
      show: 'Näyttää valitun tokenin profiilin.',
      create: 'Luo uuden, tyhjän profiilin.',
      editSide: 'Valitsee puolen, joka näytetään tietyllä tilalla ja katsesuunnalla.',
      rename: 'Nimeää profiilin uudelleen.',
      delete: 'Poistaa profiilin.',
      assign: 'Liittää valittuun tokeniin profiilin.',
      remove: 'Irrottaa profiilin valitusta tokenista.',
    },
    drafts: {
      title: 'Luonnokset pelinjohtajan hyväksyttäviksi',
      draft: 'Lähettää profiililuonnoksen pelinjohtajan tarkastettavaksi.',
      draftSide: 'Valitsee luonnokseen puolen, joka näytetään tietyllä tilalla ja katsesuunnalla.',
      review: 'Luettelee tarkastusta odottavat luonnokset (vain pelinjohtaja).',
      approve: 'Hyväksyy luonnoksen (vain pelinjohtaja).',
      reject: 'Hylkää luonnoksen (vain pelinjohtaja).',
    },
    info: {
      title: 'Tiedot',
      version: 'Näyttää version.',
      credits: 'Näyttää tekijät.',
      help: 'Näyttää tämän ohjeen.',
      installMacro: 'Asentaa ADAM-Menu-makron (vain pelinjohtaja).',
    },
    simon: {
      title: 'Pääsiäismuna-alias',
      move: 'Sama kuin <code>{command} --move</code>.',
      state: 'Sama kuin <code>{command} --state</code>.',
      face: 'Sama kuin <code>{command} --face</code>.',
      action: 'Sama kuin <code>{command} --action</code>.',
    },
    journal: {
      title: 'Ohjauspaneelit päiväkirjassa',
      note: 'Lisää painikkeita omiin päiväkirjamerkintöihisi, niin saat ohjauspaneeleita. Esimerkiksi:',
      moveN: 'Liiku pohjoiseen.',
      moveNw: 'Liiku luoteeseen.',
      menu: 'Avaa ohjauspaneeli.',
    },
  },
};

export default TRANSLATION;
