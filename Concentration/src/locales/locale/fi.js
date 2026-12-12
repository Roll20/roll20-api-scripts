const TRANSLATION = {
  titles: {
    menu: 'Keskittymisen asetukset',
    help: 'Keskittymisen komennot',
    status: 'Kuka keskittyy?',
    advantage: 'Etu keskittymisen pelastusheittoihin',
    reset: 'Keskittymisen nollaus',
    concentration: 'Keskittyminen',
    save: 'Keskittymisen pelastusheitto',
    check: 'Keskittymisheitto',
  },
  welcome: {
    body: 'Concentration {version} on valmis. Aloita valitsemalla loitsijan nappula ja kirjoittamalla {command} ja minkä tahansa loitsun nimi. Asetukset löytyvät valikosta.',
  },
  ready: {
    body: 'Concentration {version} on valmis.',
    hint: 'Jos haluat nähdä lyhyen valmis-kortin aina, kun API-hiekkalaatikko käynnistyy, ota asetus ”{setting}” käyttöön Asetuksissa.',
  },
  messages: {
    migrated:
      'Päivitetty versiosta 1.0. Asetuksesi ja etuluettelosi säilyivät, ja vanhat makrosi toimivat yhä.',
    reconciled:
      'Tilanne tarkistettu kartalta: keskittyviä nappuloita löytyi {added}, vanhoja merkintöjä poistettiin {dropped}.',
    settingChanged: '{setting}: nyt {value}.',
    confirmReset:
      'Palautetaanko kaikki asetukset oletuksiin ja tyhjennetäänkö etuluettelo? Kartalla olevat keskittymismerkit jäävät paikoilleen.',
    reset: 'Asetukset palautettiin oletuksiin.',
    journal: 'Monisteet luotiin uudelleen: {help} ja {deck}.',
  },
  notices: {
    started: '{name} keskittyy nyt loitsuun {spell}.',
    startedNoSpell: '{name} keskittyy nyt.',
    switched: '{name} lopettaa keskittymisen loitsuun {old} ja keskittyy nyt loitsuun {spell}.',
    switchedNoSpell: '{name} keskittyy nyt.',
    ended: '{name} ei enää keskity loitsuun {spell}.',
    endedNoSpell: '{name} ei enää keskity.',
    lost: '{name} menettää keskittymisensä loitsuun {spell}.',
    lostNoSpell: '{name} menettää keskittymisensä.',
    kept: '{name} pitää keskittymisensä loitsuun {spell}.',
    keptNoSpell: '{name} pitää keskittymisensä.',
    zeroHp: '{name} putoaa 0 osumapisteeseen ja menettää keskittymisensä loitsuun {spell}.',
    zeroHpNoSpell: '{name} putoaa 0 osumapisteeseen ja menettää keskittymisensä.',
    checkNeeded: '{name} tarvitsee Kestävyyden pelastusheiton pitääkseen keskittymisensä: {dc}.',
  },
  save: {
    dc: 'DC',
    dcValue: 'DC {dc}',
    modifier: 'Muunnin',
    roll: 'Heitto',
    advantageRoll: '{first} ja {second} (etu)',
    success: 'Onnistui',
    failure: 'Epäonnistui',
  },
  menu: {
    concentratingCount: 'Keskittymässä nyt: {count}',
    settings: 'Asetukset',
    footer:
      'Kirjoita {command} palataksesi tänne. Kaikki painikkeet ovat myös monisteessa ”{deck}”.',
  },
  status: {
    none: 'Kukaan ei keskity.',
  },
  advantage: {
    intro:
      'Hahmot, joiden asetus on Päällä, heittävät keskittymisen pelastusheitot edulla, kuten Sotaloitsija-erikoiskyvyllä. Tämä koskee automaattisesti heitettäviä pelastusheittoja.',
    none: 'Tässä pelissä ei ole hahmoja.',
  },
  buttons: {
    roll: 'Heitä',
    advantage: 'Etu',
    status: 'Tila',
    advantageMenu: 'Etuvalikko',
    help: 'Ohje',
    reset: 'Nollaa',
    confirmReset: 'Nollaa asetukset',
    end: 'Lopeta',
    menu: 'Valikko',
    concentrate: 'Keskity…',
    toggle: 'Vaihda',
    journal: 'Luo monisteet uudelleen',
    deck: 'Komentotaulu',
    hideReady: 'Piilota latauksessa',
  },
  prompts: {
    spell: 'Loitsu',
  },
  values: {
    on: 'Päällä',
    off: 'Pois',
    bar: 'Palkki {bar}',
    unnamed: 'Nimetön',
    sendTo: {
      everyone: 'Kaikki',
      character: 'Hahmo',
      gm: 'PJ',
    },
    supportMode: {
      basic: 'Perus',
      detailed: 'Yksityiskohtainen',
    },
  },
  settings: {
    language: {
      label: 'Kieli',
      desc: 'Chat-viestien ja monisteiden kieli.',
    },
    command: {
      label: 'Komento',
      desc: 'Chat-komento ilman ”!”-merkkiä. Version 1.0 makrot käyttävät komentoa concentration.',
    },
    statusmarker: {
      label: 'Tilamerkki',
      desc: 'Nappulan merkki, joka osoittaa keskittymisen. Myös omia merkkejä voi käyttää.',
    },
    bar: {
      label: 'HP-palkki',
      desc: 'Nappulan palkki, jossa osumapisteet ovat. Siihen osuva vahinko vaatii keskittymisen pelastusheiton.',
    },
    send_reminder_to: {
      label: 'Muistutuksen vastaanottaja',
      desc: 'Kuka näkee keskittymisviestit ja pelastusheitot: kaikki, pelinjohtaja tai hahmon pelaajat (pelinjohtaja saa kopion).',
    },
    auto_add_concentration_marker: {
      label: 'Autom. keskittymismerkki',
      desc: 'Lisää merkin, kun keskittymistä vaativa loitsu loitsitaan hahmolomakkeelta.',
      hint: 'D&D 5e 2014 (OGL)- ja 2024-lomakkeet.',
    },
    auto_roll_save: {
      label: 'Automaattinen pelastusheitto',
      desc: 'Heittää pelastusheiton heti, kun keskittyvä nappula ottaa vahinkoa. Kun asetus on pois päältä, muistutuksessa on Heitä- ja Etu-painikkeet.',
    },
    show_roll_button: {
      label: 'Heitä-painike',
      desc: 'Lisää muistutukseen Heitä- ja Etu-painikkeet, kun Automaattinen pelastusheitto -asetus on pois päältä.',
    },
    end_at_zero: {
      label: 'Lopeta 0 HP:ssa',
      desc: 'Lopettaa keskittymisen ilman pelastusheittoa, kun nappula putoaa 0 osumapisteeseen.',
    },
    bonus_attribute: {
      label: 'Bonusattribuutti',
      desc: 'Lomakkeen attribuutti, joka lisätään keskittymisen pelastusheittoihin. constitution_save_mod toimii D&D 5e 2014- ja 2024-lomakkeilla.',
    },
    debug: {
      label: 'Vianetsintätila',
      desc: 'Kirjoittaa API-konsoliin tietoja loitsujen tunnistamisesta ja pelastusheitoista tukipyyntöjä varten.',
    },
    support_mode: {
      label: 'Tukitila',
      desc: 'Kuinka paljon Vianetsintätila kirjoittaa: Perus (lyhyesti) tai Yksityiskohtainen.',
    },
    showReadyMessage: {
      label: 'Näytä valmis-viesti latauksessa',
      desc: 'Kuiskaa pelinjohtajalle lyhyen kortin Valikko-, Ohje- ja Tila-painikkeineen aina, kun API-hiekkalaatikko käynnistyy.',
    },
  },
  help: {
    menu: 'Kun mitään ei ole valittu (PJ): avaa asetukset. Kun nappuloita on valittu: aloittaa tai lopettaa keskittymisen.',
    toggle:
      'Aloittaa valittujen nappuloiden keskittymisen loitsuun. Anna toisen loitsun nimi vaihtaaksesi; suorita uudelleen lopettaaksesi.',
    end: 'Lopettaa valittujen nappuloiden keskittymisen.',
    status: 'Luettelee keskittyvät Lopeta-painikkeineen.',
    config: 'Muuttaa asetusta, esimerkiksi config auto_roll_save|false.',
    advantageMenu:
      'Avaa valikon, josta valitaan, mitkä hahmot heittävät keskittymisen pelastusheitot edulla.',
    toggleAdvantage: 'Kytkee edun päälle tai pois yhdeltä hahmolta.',
    roll: 'Heittää pelastusheiton muistutuksen Heitä- tai Etu-painikkeesta.',
    journal: 'Luo Ohje- ja Komentotaulu-monisteet uudelleen.',
    reset: 'Palauttaa kaikki asetukset oletuksiin.',
    help: 'Näyttää tämän luettelon.',
    footer: 'Täydelliset ohjeet ovat monisteessa ”{help}”; painikkeet ovat monisteessa ”{deck}”.',
    playerFooter: 'Valitse ensin nappulasi.',
  },
  errors: {
    noSelection: 'Valitse ensin nappula.',
    notYours: 'Voit muuttaa keskittymistä vain hallitsemillesi nappuloille.',
    gmOnly: 'Vain pelinjohtaja voi käyttää tätä komentoa.',
    notConcentrating: 'Tämä nappula ei keskity.',
    unknownSetting: 'Asetusta ”{key}” ei ole.',
    badSettingValue: '”{value}” ei ole kelvollinen arvo asetukselle {key}.',
    rollExpired: 'Tämä painike on vanhentunut.',
    unknownCharacter: 'Tätä hahmoa ei ole enää olemassa.',
    internal: 'Jokin meni pieleen. Tiedot löytyvät API-konsolista.',
  },
  hints: {
    noSelection: 'Valitse loitsijan nappula ja suorita komento uudelleen.',
    rollExpired:
      'Painikkeet toimivat kerran ja 10 minuutin ajan. Saat uuden aiheuttamalla nappulalle vahinkoa uudelleen.',
    unknownSetting: 'Näet asetukset kirjoittamalla komennon, kun mitään ei ole valittu.',
  },
  warnings: {
    unknownMarker: 'Tilamerkki ”{marker}” ei ole tämän pelin merkkejä. Valitse toinen asetuksista.',
  },
  deck: {
    subtitle: 'Komentotaulu',
    selected: 'Valitut nappulat',
    selectedDesc: 'Valitse ensin loitsijan nappula.',
    table: 'Pöydän ääressä',
    tableDesc: 'Katso, kuka keskittyy ja kenellä on etu pelastusheittoihin.',
    tools: 'Työkalut',
    toolsDesc: 'Asetukset, komentoluettelo ja monisteet.',
    footer: 'Täydelliset ohjeet ovat monisteessa ”{help}”.',
  },
  handout: {
    versionLabel: 'Versio',
    subtitle: 'Keskittymismerkit, muistutukset ja pelastusheitot D&D 5e:hen',
    overview: {
      heading: 'Yleiskatsaus',
      body: 'Concentration pitää kirjaa siitä, kuka keskittyy mihinkin loitsuun. Se lisää merkin loitsijan nappulaan, heittää (tai pyytää) Kestävyyden pelastusheiton, kun nappula ottaa vahinkoa, ja kertoo ryhmälle, kun keskittyminen päättyy.',
    },
    quickStart: {
      heading: 'Pikaopas',
      steps: [
        'Valitse loitsijan nappula ja kirjoita !concentration ja loitsun nimi, esimerkiksi !concentration Bless.',
        'Muuta nappulan osumapisteitä sen palkin kuplasta. Pelastusheiton DC on 10 tai puolet vahingosta, jos se on suurempi.',
        'Lopeta keskittyminen suorittamalla sama komento uudelleen tai poistamalla merkki.',
        'Avaa asetukset kirjoittamalla !concentration, kun mitään ei ole valittu.',
      ],
    },
    concentrating: {
      heading: 'Keskittyminen',
      points: [
        'Jos annat toisen loitsun nimen, keskittyminen siirtyy siihen, aivan kuin loitsisit uuden keskittymisloitsun.',
        'Jos lisäät merkin nappulaan käsin, keskittyminen alkaa ilman loitsua; jos poistat merkin tai koko nappulan, keskittyminen päättyy.',
        'Keskittyvän hahmon uusi linkitetty nappula saa merkin, ja liitetty nappula, jossa merkki on, otetaan seurantaan.',
        'Saman hahmon nappulat, joilla on linkitetty osumapistepalkki, jakavat keskittymisen. Linkittämättömät nappulat, kuten saman lomakkeen goblinlauma, keskittyvät kukin erikseen.',
        'Kaikki näkevät viestin, kun keskittyminen alkaa, vaihtuu tai päättyy, ellei Muistutuksen vastaanottaja -asetus määrää toisin.',
      ],
    },
    saves: {
      heading: 'Keskittymisen pelastusheitot',
      points: [
        'DC on 10 tai puolet saadusta vahingosta, kumpi on suurempi, enintään DC 30.',
        'Muunnin tulee hahmolomakkeelta Bonusattribuutti-asetuksen nimeämästä attribuutista; puuttuva arvo lasketaan nollaksi.',
        'Automaattinen pelastusheitto heittää heti. Kun se on pois päältä, muistutuksessa on Heitä- ja Etu-painikkeet pelaajalle tai pelinjohtajalle.',
        'Epäonnistunut pelastusheitto lopettaa keskittymisen. Kun Lopeta 0 HP:ssa on päällä, keskittyminen päättyy ilman pelastusheittoa, jos nappula putoaa 0 osumapisteeseen.',
        'Etuvalikko antaa hahmolle edun automaattisiin pelastusheittoihin, kuten Sotaloitsija-erikoiskyky.',
      ],
    },
    automatic: {
      heading: 'Lomakkeelta loitsitut loitsut',
      points: [
        'Kun Autom. keskittymismerkki on päällä, nappula saa merkin, kun keskittymisloitsu loitsitaan D&D 5e 2014 (OGL)- tai 2024-lomakkeelta.',
        'Merkitään loitsijan nappulat sivulla, jota hahmon pelaajat katsovat; jos siellä ei ole yhtään, merkitään nappulat millä tahansa sivulla.',
        'Vain pelinjohtajan, toisen Modin tai hahmon pelaajan kortit lasketaan. Saman loitsun loitsiminen uudelleen ei muuta mitään.',
        'D&D 2024 -kortti, joka vain mainitsee keskittymisen tekstissään, kuten Sotaloitsija-erikoiskyky, voi aloittaa keskittymisen mutta ei koskaan korvaa loitsua.',
        'D&D 2024 -lomakkeet voivat vaatia Experimental API -palvelimen. Ota Vianetsintätila käyttöön nähdäksesi, miksi loitsu tunnistettiin tai jäi tunnistamatta.',
      ],
    },
    players: {
      heading: 'Pelaajat',
      points: [
        'Pelaajat voivat aloittaa ja lopettaa keskittymisen hallitsemillaan nappuloilla sekä käyttää Heitä- ja Etu-painikkeita omissa pelastusheitoissaan.',
        'Kun Muistutuksen vastaanottaja on Hahmo, viestit kuiskataan hahmon pelaajille ja pelinjohtajalle.',
      ],
    },
    commands: {
      heading: 'Komennot',
      intro: 'Myös muut Modit, kuten ScriptCards, voivat lähettää näitä komentoja.',
      colCommand: 'Komento',
      colDesc: 'Mitä se tekee',
    },
    settings: {
      heading: 'Asetukset',
      intro:
        'Muuta asetuksia asetuskortin painikkeilla tai komennolla config <key>|<value>. Osan voi asettaa myös Modin sivulla.',
      colKey: 'Avain',
      colName: 'Nimi',
      colDesc: 'Mitä se tekee',
    },
    upgrading: {
      heading: 'Päivitys versiosta 1.0',
      points: [
        'Asetukset, etuluettelo ja kaikki komennot toimivat edelleen.',
        'Viestit kertovat nyt, milloin keskittyminen päättyy ja mihin loitsuun.',
        'Nappulat, joissa merkki jo on, otetaan seurantaan käynnistyksessä.',
      ],
    },
    troubleshooting: {
      heading: 'Vianmääritys',
      points: [
        'Pelastusheittoa ei tule, kun osumapisteet laskevat: tarkista, että nappulassa on merkki ja että HP-palkki on se palkki, jota muutit. Muiden Modien, kuten AlterBarsin, aiheuttama vahinko huomataan 2 sekunnin kuluessa niiden komennosta.',
        'Muunnin on 0: vertaa Bonusattribuutti-asetusta hahmolomakkeeseen.',
        'Lomakkeelta loitsittuja loitsuja ei tunnisteta: ota Vianetsintätila käyttöön, loitsi loitsu uudelleen ja lue API-konsoli.',
        'Kahdella hahmolla on sama nimi: tunnistus käyttää ensimmäistä osumaa. Anna hahmoille yksilölliset nimet.',
      ],
    },
    languages: {
      heading: 'Kielet',
      body: 'Concentration on käännetty alla oleville kielille. Valitse kieli Kieli-asetuksella.',
      colCode: 'Koodi',
      colName: 'Kieli',
      colNative: 'Nimi omalla kielellä',
      switch: 'Napsauta koodia vaihtaaksesi siihen kieleen.',
    },
    credits: {
      heading: 'Kiitokset',
      original: 'Alkuperäisen Modin tekijä',
      maintainer: 'Ylläpitäjä',
      support: 'Ilmoita virheistä ja ideoista Roll20:n Mod-foorumilla tai GitHubissa.',
    },
    footer: 'Painikkeet jokaiselle toiminnolle ovat monisteessa ”{deck}”.',
  },
};

export default TRANSLATION;
