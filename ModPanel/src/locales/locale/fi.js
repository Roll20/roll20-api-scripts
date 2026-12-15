const TRANSLATION = {
  titles: {
    menu: 'ModPanel',
    settings: 'ModPanel-asetukset',
    help: 'ModPanel-komennot',
    test: 'Mod Panel for Roll20 -testikortit',
    wizard: 'Ohjattu asennus',
    status: 'Ryhmän tila',
    note: 'Muistiinpano',
    publicCard: 'Julkinen viesti',
    journal: 'Handoutit',
  },
  welcome: {
    body: '**ModPanel {version}** on asennettu. Se on Mod Panel for Roll20 -selainlaajennuksen kumppani: lähetä testikortit, niin näet, miten laajennus siirtää Mod-kortit chatista sivupaneeliinsa.',
  },
  ready: {
    body: '**ModPanel {version}** on valmis.',
    hint: 'Jos haluat nähdä lyhyen valmis-kortin aina, kun API sandbox käynnistyy, ota ”{setting}” käyttöön Asetuksista.',
  },
  menu: {
    body: 'Lähetä testikortteja kokeillaksesi Mod Panel for Roll20 -laajennusta, tai avaa Ohje-handout ja lue, mitä se tekee ja miten muut Modit voivat käyttää sitä.',
  },
  test: {
    intro:
      'Jokainen painike lähettää yhdenlaisen kortin. Laajennuksen kanssa merkityt kortit siirtyvät sen paneeliin; ilman sitä ne jäävät chattiin.',
    wizardStep: 'Vaihe {step}/{steps}: {text}',
    wizardSize: 'valitse koko.',
    wizardColour: 'valitse väri.',
    wizardConfirm: 'vahvista.',
    wizardKeyNote: 'Jokaisella vaiheella on sama avain, joten kukin korvaa edellisen.',
    wizardDone: '**Valmis.** Kaikki kolme vaihetta on tehty.',
    wizardCancelled: 'Peruttu.',
    status: 'Esimerkkiosumapisteet: **{value}**/{max} (päivitetty {count} kertaa).',
    statusNote: 'Tällä kortilla on avain, joten Päivitä korvaa sen paneelissa.',
    note: 'Muistiinpano {count}: muistiinpanoilla ei ole avainta, joten ne kasautuvat.',
    plainFirst:
      'Tavallinen kuiskaus A, ilman merkkiä. Laajennus siirtää sen Modin kuiskauksena, ellei ”{sender}” ole sen luettelossa lähettäjistä, joita ei koskaan siirretä.',
    plainSecond: 'Tavallinen kuiskaus B samalta lähettäjältä, joten Roll20 jättää nimen pois.',
    publicBody:
      'Julkinen viesti, lähetetty kaikille ilman merkkiä. Laajennus ei koskaan siirrä sitä.',
  },
  buttons: {
    menu: 'Valikko',
    test: 'Testikortit',
    help: 'Ohje',
    settings: 'Asetukset',
    hideReady: 'Piilota latauksessa',
    wizard: 'Ohjattu',
    status: 'Tila',
    note: 'Muistiinpano',
    plain: 'Tavalliset kuiskaukset',
    public: 'Julkinen viesti',
    small: 'Pieni',
    large: 'Suuri',
    red: 'Punainen',
    blue: 'Sininen',
    confirm: 'Vahvista',
    cancel: 'Peruuta',
    startAgain: 'Aloita alusta',
    refresh: 'Päivitä',
  },
  values: {
    on: 'Päällä',
    off: 'Pois',
  },
  settings: {
    language: {
      label: 'Kieli',
      desc: 'Korttien ja Ohje-handoutin kieli.',
    },
    allowPlayerTest: {
      label: 'Pelaajat saavat lähettää testikortteja',
      desc: 'Anna pelaajien lähettää testikortit itselleen. Kun pois päältä, vain GM voi.',
    },
    showReadyMessage: {
      label: 'Näytä valmis-viesti latauksessa',
      desc: 'Kuiskaa GM:lle lyhyt kortti, jossa on Valikko-, Ohje- ja Asetukset-painikkeet, aina kun API sandbox käynnistyy.',
    },
  },
  help: {
    menu: 'Avaa valikko.',
    test: 'Avaa testikorttien valikko.',
    testParts:
      'Lähetä yksi testikortti: ohjattu toiminto, tilakortti, muistiinpano, kaksi tavallista kuiskausta tai julkinen viesti.',
    set: 'Avaa asetukset tai muuta yhtä.',
    journal: 'Rakenna Ohje-handout uudelleen.',
    help: 'Näytä tämä komentoluettelo.',
    handout: 'Koko opas on handoutissa {handout}.',
  },
  journal: {
    rebuilt: 'Ohje-handout on rakennettu uudelleen.',
  },
  errors: {
    gmOnly: 'Vain GM voi käyttää tätä ModPanel-komentoa.',
    playerTestOff: 'GM ei ole sallinut pelaajien lähettää testikortteja.',
    unknownCommand: 'Tuntematon ModPanel-komento: {command}',
    badSetting: 'Asetukselle {key} ei voi antaa arvoa ”{value}”.',
    badSettingHint: 'Avaa asetukset komennolla !modpanel set ja käytä painikkeita.',
    internal: 'ModPanelissa meni jotain vikaan. API-konsolissa on tiedot.',
  },
  handout: {
    subtitle: 'Mod Panel for Roll20 -selainlaajennuksen kumppani',
    versionLabel: 'Versio',
    overview: {
      heading: 'Mikä se on',
      body: 'Mod Panel for Roll20 on selainlaajennus, joka siirtää Mod-kortit (valikot, kyselyt, ohjatut toiminnot ja tilakortit) chatista sivupaneeliin, jotta chat jää pelaajille. Se siirtää kortit, jotka Mod merkitsee sitä varten, kaikkien Modien kuiskaukset sekä kuiskaukset luettelemiltasi lähettäjiltä; julkiset viestit ja kaikki muu jäävät chattiin.',
      unchanged:
        'Se muuttaa vain sitä, mitä oma selaimesi näyttää. Pelistä tai sen chat-arkistosta ei poisteta mitään. Ilman laajennusta, tai kun se on pois päältä, chat näyttää jokaisen kortin täsmälleen kuten ennenkin, joten samassa pöydässä voi olla sekä laajennusta käyttäviä että käyttämättömiä pelaajia.',
    },
    install: {
      heading: 'Laajennuksen asentaminen',
      stores:
        'Linkit Chrome Web Storeen, Microsoft Edge Add-onsiin ja Firefox Add-onsiin lisätään tähän, kun laajennus on julkaistu. Siihen asti lataa se pakkaamattomana:',
      steps: [
        'Avaa selaimesi laajennussivu (chrome://extensions Chromessa, edge://extensions Edgessä).',
        'Ota Kehittäjätila käyttöön.',
        'Valitse Lataa pakkaamaton laajennus ja valitse laajennuksen kansio.',
        'Avaa tai lataa Roll20-pelisi uudelleen. Paneeli ilmestyy chatin viereen.',
      ],
      firefox:
        'Avaa Firefoxissa about:debugging#/runtime/this-firefox, napsauta Load Temporary Add-on (lataa tilapäinen lisäosa) ja valitse laajennuksen kansiosta tiedosto manifest.json. Se pysyy käytössä, kunnes Firefox suljetaan.',
      mod: 'Tämä Mod on valinnainen: laajennus toimii ilman sitä. Asenna se, niin saat testikortit ja tämän oppaan, ja muut Modit voivat merkitä korttinsa sen API:n kautta.',
    },
    using: {
      heading: 'Paneelin käyttö',
      points: [
        'Jokainen asentaa laajennuksen itselleen: GM ja kukin pelaaja näkevät vain heille kuiskatut kortit.',
        'Paneeli seuraa Roll20:n vaaleaa tai tummaa teemaa, tai voit lukita sen jompaankumpaan asetuksissa (⚙).',
        'Valitse asetuksissa kelluva ikkuna tai vasen sivupaneeli. Siirrä kelluvaa ikkunaa otsikkopalkista ja muuta sen kokoa kulmasta. Vasen sivupaneeli on näytön vasemmassa reunassa ja siirtää Roll20:n työkalupalkkia oikealle.',
        '⧉ avaa paneelin omaan ikkunaansa, esimerkiksi toiselle näytölle. Palauta paneeli sulkemalla ikkuna tai napsauttamalla ⧉ uudelleen.',
        'Yläreunan pudotusvalikko näyttää kaikkien Modien kortit tai vain niiden Modien, jotka valitset.',
        'Paneelin painikkeet toimivat kuten chatissa: napsautus suorittaa Mod-komennon sinun nimissäsi.',
        '× kortissa sulkee sen; × Modin otsikossa tyhjentää sen Modin. – pienentää kelluvan ikkunan otsikkopalkiksi; « pienentää vasemman sivupaneelin kapeaksi kaistaleeksi. Uudet kortit lasketaan, kun se on pienennettynä.',
        'Asetusten (⚙) kohta Move whispers from any Mod on aluksi päällä: jokainen Modin lähettämä kuiskaus siirtyy paneeliin, myös Modeilta, jotka eivät merkitse korttejaan. Luettele sen alla lähettäjät, joiden kuiskaukset siirretään aina, ja lähettäjät, joiden kortteja ei siirretä koskaan.',
        'Poista valinta kohdasta Move Mod cards out of chat palauttaaksesi kaikki kortit chattiin kerralla, esimerkiksi jos Roll20:n tuki pyytää poistamaan laajennukset käytöstä.',
        'Uudelleenlatauksen jälkeen paneeli rakentuu uudelleen chat-historiasta. noarchive-asetuksella lähetetyt kortit eivät ole siinä historiassa, joten ne ovat poissa, kuten chatistakin.',
      ],
    },
    testing: {
      heading: 'Testikortit',
      intro:
        'Kirjoita !modpanel test tai napsauta valikossa Testikortit. Kortit kuiskataan pyytäjälle (myös pelaajille, jos GM sallii):',
      points: [
        'Ohjattu: kolme vaihetta, joilla on yhteinen avain, joten paneeli näyttää vain nykyisen vaiheen. Peruuta lopettaa sen.',
        'Tila: avaimellinen kortti, jonka Päivitä korvaa paikallaan.',
        'Muistiinpano: muistiinpanoilla ei ole avainta, joten ne kasautuvat.',
        'Tavalliset kuiskaukset: kaksi merkitsemätöntä kuiskausta toiselta lähettäjältä kaikkien Modien kuiskauksia koskevan asetuksen ja lähettäjäluetteloiden kokeilemiseen.',
        'Julkinen viesti: lähetetään kaikille, joten se jää aina chattiin.',
      ],
    },
    authors: {
      heading: 'Mod-tekijöille',
      intro:
        'Lähettääksesi kortin paneeliin lisää piilotettu merkki-span mihin tahansa kortin sisälle:',
      points: [
        'mod ryhmittelee korttisi paneelissa. Käytä vain kirjaimia, numeroita, - ja _.',
        'key on valinnainen. Uusi kortti, jolla on sama mod ja key, korvaa aiemman, joten ohjattu toiminto näyttää vain nykyisen vaiheensa. Kortit ilman key-arvoa kasautuvat.',
        'title on valinnainen ja näkyy kortin otsikossa. Se ei saa sisältää merkkiä |.',
        'Ilman laajennusta span on näkymätön, koska Roll20 säilyttää display:none-spanit, joten chat näyttää kortin tavalliseen tapaan.',
        'Älä koskaan laita kortin HTML:ään kaksinkertaisia hakasulkeita (rivinsisäinen heitto): Roll20 heittää ne, ja virheellinen voi jumittaa API sandboxin.',
        'Tähtimerkkipari muuttaa tekstin kursiiviksi chatissa. Lähetä &#42; kirjaimellista tähteä varten.',
      ],
      apiIntro:
        'Kun ModPanel on asennettu, käytä ModPanel.tag(mod, key, title). Se siistii mod- ja key-arvot, poistaa |-merkit title-arvosta, escapoi sen ja palauttaa spanin:',
      fallbackIntro:
        'Jotta Modisi toimii myös ilman ModPanelia, kopioi tämä apufunktio siihen. Ilman ModPanelia se kirjoittaa spanin itse, joten pidä arvot yllä olevien sääntöjen mukaisina:',
    },
    privacy: {
      heading: 'Yksityisyys',
      body: 'Älä laita salaisuuksia kortteihin. Kortti paneelissa ei ole sen yksityisempi kuin kuiskaus chatissa.',
    },
    commands: {
      heading: 'Komennot',
      intro:
        'Pelaajat voivat käyttää vain testikortteja, ja vain jos GM sallii sen. Kaikki muut komennot ovat GM:lle.',
      colCommand: 'Komento',
      colDesc: 'Mitä se tekee',
    },
    settings: {
      heading: 'Asetukset',
      intro: 'Muuta niitä komennolla !modpanel set tai Modin sivulla API Scripts -näkymässä.',
      colKey: 'Asetus',
      colName: 'Nimi',
      colDesc: 'Mitä se tekee',
    },
    languages: {
      heading: 'Kielet',
      body: 'Kortit ja tämä handout ovat saatavilla 24 kielellä.',
      switch: 'Napsauta koodia vaihtaaksesi siihen kieleen.',
      colCode: 'Koodi',
      colName: 'Kieli',
      colNative: 'Oma nimi',
    },
    credits: {
      heading: 'Tekijät',
      maintainer: 'Kirjoittanut',
    },
    footer: 'Kirjoita !modpanel avataksesi valikon.',
  },
};

export default TRANSLATION;
