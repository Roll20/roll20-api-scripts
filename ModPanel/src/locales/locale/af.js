const TRANSLATION = {
  titles: {
    menu: 'ModPanel',
    settings: 'ModPanel-instellings',
    help: 'ModPanel-opdragte',
    test: 'Mod Panel for Roll20-toetskaarte',
    wizard: 'Opstelassistent',
    status: 'Groepstatus',
    note: 'Nota',
    publicCard: 'Openbare boodskap',
    journal: 'Handouts',
  },
  welcome: {
    body: '**ModPanel {version}** is geïnstalleer. Dit is die metgesel van die Mod Panel for Roll20-blaaieruitbreiding: stuur die toetskaarte om te sien hoe die uitbreiding Mod-kaarte uit die klets na sy sypaneel skuif.',
  },
  ready: {
    body: '**ModPanel {version}** is gereed.',
    hint: 'Skakel “{setting}” in Instellings aan om elke keer as die API sandbox begin ’n kort gereedkaart te sien.',
  },
  menu: {
    body: 'Stuur toetskaarte om die Mod Panel for Roll20-uitbreiding te probeer, of maak die Help-handout oop om te leer wat dit doen en hoe ander Mods dit kan gebruik.',
  },
  test: {
    intro:
      'Elke knoppie stuur ’n soort kaart. Met die uitbreiding skuif gemerkte kaarte na sy paneel; daarsonder bly hulle in die klets.',
    wizardStep: 'Stap {step} van {steps}: {text}',
    wizardSize: 'kies ’n grootte.',
    wizardColour: 'kies ’n kleur.',
    wizardConfirm: 'bevestig.',
    wizardKeyNote: 'Elke stap het dieselfde sleutel, so elkeen vervang die vorige een.',
    wizardDone: '**Klaar.** Al drie stappe is voltooi.',
    wizardCancelled: 'Gekanselleer.',
    status: 'Voorbeeld-trefpunte: **{value}** van {max} ({count} keer verfris).',
    statusNote: 'Hierdie kaart het ’n sleutel, so Verfris vervang dit in die paneel.',
    note: 'Nota {count}: notas het geen sleutel nie, so hulle stapel op.',
    plainFirst:
      'Gewone fluister A, sonder merker. Die uitbreiding skuif dit as ’n fluister van ’n Mod, tensy “{sender}” in sy lys van senders is wat nooit geskuif moet word nie.',
    plainSecond: 'Gewone fluister B, van dieselfde sender, so Roll20 laat die naam weg.',
    publicBody:
      '’n Openbare boodskap, sonder merker aan almal gestuur. Die uitbreiding skuif dit nooit nie.',
  },
  buttons: {
    menu: 'Kieslys',
    test: 'Toetskaarte',
    help: 'Help',
    settings: 'Instellings',
    hideReady: 'Versteek by laai',
    wizard: 'Assistent',
    status: 'Status',
    note: 'Nota',
    plain: 'Gewone fluisters',
    public: 'Openbare boodskap',
    small: 'Klein',
    large: 'Groot',
    red: 'Rooi',
    blue: 'Blou',
    confirm: 'Bevestig',
    cancel: 'Kanselleer',
    startAgain: 'Begin weer',
    refresh: 'Verfris',
  },
  values: {
    on: 'Aan',
    off: 'Af',
  },
  settings: {
    language: {
      label: 'Taal',
      desc: 'Taal vir die kaarte en die Help-handout.',
    },
    allowPlayerTest: {
      label: 'Spelers mag toetskaarte stuur',
      desc: 'Laat spelers die toetskaarte aan hulself stuur. As dit af is, kan net die GM dit doen.',
    },
    showReadyMessage: {
      label: 'Wys die gereedboodskap by laai',
      desc: 'Fluister die GM elke keer as die API sandbox begin ’n kort kaart met Kieslys-, Help- en Instellings-knoppies.',
    },
  },
  help: {
    menu: 'Maak die kieslys oop.',
    test: 'Maak die toetskaartkieslys oop.',
    testParts:
      'Stuur een toetskaart: die assistent, die statuskaart, ’n nota, twee gewone fluisters of ’n openbare boodskap.',
    set: 'Maak die instellings oop, of verander een.',
    journal: 'Herbou die Help-handout.',
    help: 'Wys hierdie opdraglys.',
    handout: 'Die volledige gids is in die {handout}-handout.',
  },
  journal: {
    rebuilt: 'Die Help-handout is herbou.',
  },
  errors: {
    gmOnly: 'Net die GM kan daardie ModPanel-opdrag gebruik.',
    playerTestOff: 'Die GM het nie toegelaat dat spelers die toetskaarte stuur nie.',
    unknownCommand: 'Onbekende ModPanel-opdrag: {command}',
    badSetting: 'Kan {key} nie op “{value}” stel nie.',
    badSettingHint: 'Maak die instellings met !modpanel set oop en gebruik die knoppies.',
    internal: 'Iets het in ModPanel verkeerd geloop. Die API-konsole het die besonderhede.',
  },
  handout: {
    subtitle: 'Metgesel van die Mod Panel for Roll20-blaaieruitbreiding',
    versionLabel: 'Weergawe',
    overview: {
      heading: 'Wat dit is',
      body: 'Mod Panel for Roll20 is ’n blaaieruitbreiding wat Mod-kaarte (kieslyste, vrae, assistente en statuskaarte) uit die klets na ’n sypaneel skuif, sodat die klets vir die spelers oorbly. Dit skuif kaarte wat ’n Mod daarvoor merk, fluisters van enige Mod, en fluisters van senders wat jy lys; openbare boodskappe en alles anders bly in die klets.',
      unchanged:
        'Dit verander net wat jou eie blaaier wys. Niks word uit die speletjie of sy kletsargief verwyder nie. Sonder die uitbreiding, of as dit afgeskakel is, wys die klets elke kaart presies soos voorheen, so by een tafel kan spelers wat dit gebruik en spelers wat dit nie gebruik nie, saam speel.',
    },
    install: {
      heading: 'Die uitbreiding installeer',
      stores:
        'Skakels na die Chrome Web Store, Microsoft Edge Add-ons en Firefox Add-ons word hier bygevoeg wanneer die uitbreiding gepubliseer is. Laai dit tot dan onverpak:',
      steps: [
        'Maak jou blaaier se uitbreidingsbladsy oop (chrome://extensions in Chrome, edge://extensions in Edge).',
        'Skakel Developer mode aan.',
        'Klik Load unpacked en kies die uitbreiding se vouer.',
        'Maak jou Roll20-speletjie oop of herlaai dit. Die paneel verskyn langs die klets.',
      ],
      firefox:
        'In Firefox, maak about:debugging#/runtime/this-firefox oop, klik Load Temporary Add-on en kies die manifest.json-lêer in die uitbreiding se vouer. Dit hou totdat Firefox toegemaak word.',
      mod: 'Hierdie Mod is opsioneel: die uitbreiding werk daarsonder. Installeer dit om die toetskaarte en hierdie gids te kry, en sodat ander Mods hul kaarte deur sy API kan merk.',
    },
    using: {
      heading: 'Die paneel gebruik',
      points: [
        'Elkeen installeer die uitbreiding vir hulself: die GM en elke speler sien net die kaarte wat aan hulle gefluister word.',
        'Die paneel volg Roll20 se ligte of donker tema, of jy kan dit in die instellings (⚙) op een van die twee vasstel.',
        'Kies in die instellings ’n swewende venster of ’n linkersypaneel. Sleep die swewende venster aan sy titelbalk en verander sy grootte vanaf die hoek. Die linkersypaneel sit teen die linkerrand van die skerm en skuif Roll20 se nutsbalk na regs.',
        '⧉ maak die paneel in sy eie venster oop, byvoorbeeld op ’n tweede skerm. Maak daardie venster toe, of klik weer ⧉, om die paneel terug te bring.',
        'Die aftreklys boaan wys kaarte van elke Mod, of net van die Mods wat jy merk.',
        'Knoppies in die paneel werk soos in die klets: ’n klik voer die Mod-opdrag as jy uit.',
        '× op ’n kaart maak dit weg; × op ’n Mod-opskrif maak daardie Mod skoon. – vou die swewende venster in tot sy titelbalk; « vou die linkersypaneel in tot ’n smal strook. Nuwe kaarte word getel terwyl dit ingevou is.',
        'Move whispers from any Mod in die instellings (⚙) is aanvanklik aan: elke fluister wat ’n Mod stuur, skuif na die paneel, selfs van Mods wat nie hul kaarte merk nie. Lys daaronder senders wie se fluisters altyd moet skuif, en senders wie se kaarte nooit moet skuif nie.',
        'Ontmerk Move Mod cards out of chat om elke kaart tegelyk terug in die klets te sit, byvoorbeeld as Roll20-ondersteuning jou vra om uitbreidings af te skakel.',
        'Ná ’n herlaai bou die paneel homself weer op uit die kletsgeskiedenis. Kaarte wat met noarchive gestuur is, is nie in daardie geskiedenis nie, so hulle is weg, net soos uit die klets.',
      ],
    },
    testing: {
      heading: 'Toetskaarte',
      intro:
        'Tik !modpanel test, of klik Toetskaarte in die kieslys. Die kaarte word gefluister aan wie ook al vra (ook spelers, as die GM dit toelaat):',
      points: [
        'Assistent: drie stappe wat een sleutel deel, so die paneel wys net die huidige stap. Kanselleer beëindig dit.',
        'Status: ’n kaart met ’n sleutel wat Verfris ter plaatse vervang.',
        'Nota: notas het geen sleutel nie, so hulle stapel op.',
        'Gewone fluisters: twee ongemerkte fluisters van ’n tweede sender, om die enige-Mod-instelling en die senderlyste te probeer.',
        'Openbare boodskap: aan almal gestuur, so dit bly altyd in die klets.',
      ],
    },
    authors: {
      heading: 'Vir Mod-skrywers',
      intro:
        'Om ’n kaart na die paneel te stuur, sit ’n versteekte merker-span enige plek binne die kaart:',
      points: [
        'mod groepeer jou kaarte in die paneel. Gebruik net letters, syfers, - en _.',
        'key is opsioneel. ’n Nuwe kaart met dieselfde mod en key vervang die vorige een, so ’n assistent wys net sy huidige stap. Kaarte sonder ’n key stapel op.',
        'title is opsioneel en word in die kaart se kop gewys. Dit mag nie | bevat nie.',
        'Sonder die uitbreiding is die span onsigbaar, omdat Roll20 display:none-spans behou, so die klets wys die kaart soos gewoonlik.',
        'Sit nooit dubbele vierkantige hakies (’n inlyn-rol) in kaart-HTML nie: Roll20 rol dit, en ’n slegte een kan die API sandbox laat vashaak.',
        '’n Paar asterisks maak teks kursief in die klets. Stuur &#42; vir ’n letterlike asterisk.',
      ],
      apiIntro:
        'Met ModPanel geïnstalleer, gebruik ModPanel.tag(mod, key, title). Dit maak mod en key skoon, verwyder | uit die title, ontsnap dit en gee die span terug:',
      fallbackIntro:
        'Kopieer hierdie hulpfunksie in jou Mod sodat dit steeds sonder ModPanel werk. Sonder ModPanel skryf dit self die span, so hou die waardes by die reëls hierbo:',
    },
    privacy: {
      heading: 'Privaatheid',
      body: 'Moenie geheime in kaarte sit nie. ’n Kaart in die paneel is nie meer privaat as ’n fluister in die klets nie.',
    },
    commands: {
      heading: 'Opdragte',
      intro:
        'Spelers kan net die toetskaarte gebruik, en net as die GM dit toelaat. Elke ander opdrag is vir die GM.',
      colCommand: 'Opdrag',
      colDesc: 'Wat dit doen',
    },
    settings: {
      heading: 'Instellings',
      intro: 'Verander hulle met !modpanel set, of op die Mod-bladsy in die API Scripts-skerm.',
      colKey: 'Instelling',
      colName: 'Naam',
      colDesc: 'Wat dit doen',
    },
    languages: {
      heading: 'Tale',
      body: 'Die kaarte en hierdie handout is in 24 tale beskikbaar.',
      switch: 'Klik ’n kode om na daardie taal oor te skakel.',
      colCode: 'Kode',
      colName: 'Taal',
      colNative: 'Eie naam',
    },
    credits: {
      heading: 'Erkennings',
      maintainer: 'Geskryf deur',
    },
    footer: 'Tik !modpanel vir die kieslys.',
  },
};

export default TRANSLATION;
