const TRANSLATION = {
  titles: {
    menu: 'Concentration Ayarları',
    help: 'Concentration Komutları',
    status: 'Kim Konsantre Oluyor',
    advantage: 'Konsantrasyon Kurtarma Zarlarında Avantaj',
    reset: "Concentration'ı Sıfırla",
    concentration: 'Konsantrasyon',
    save: 'Konsantrasyon Kurtarma Zarı',
    check: 'Konsantrasyon Kontrolü',
  },
  welcome: {
    body: 'Concentration {version} hazır. Başlamak için bir büyücünün tokenini seçin ve {command} komutunu herhangi bir büyü adıyla yazın. Ayarlar menüde.',
  },
  ready: {
    body: 'Concentration {version} hazır.',
    hint: 'API korumalı alanı her başladığında kısa bir hazır kartı görmek için Ayarlar\'da "{setting}" seçeneğini açın.',
  },
  messages: {
    migrated:
      '1.0 sürümünden yükseltildi. Ayarlarınız ve avantaj listeniz korundu, eski makrolarınız da çalışmaya devam ediyor.',
    reconciled:
      'Haritayla eşitlendi: bulunan konsantrasyondaki tokenler: {added}, kaldırılan eski kayıtlar: {dropped}.',
    settingChanged: '{setting} artık: {value}.',
    confirmReset:
      'Tüm ayarlar varsayılanlarına döndürülsün ve avantaj listesi temizlensin mi? Haritadaki konsantrasyon işaretleri yerinde kalır.',
    reset: 'Ayarlar varsayılanlarına döndürüldü.',
    journal: 'Belgeler yeniden oluşturuldu: {help} ve {deck}.',
  },
  notices: {
    started: '{name} artık {spell} büyüsüne konsantre oluyor.',
    startedNoSpell: '{name} artık konsantre oluyor.',
    switched:
      '{name}, {old} büyüsüne konsantre olmayı bırakıyor ve artık {spell} büyüsüne konsantre oluyor.',
    switchedNoSpell: '{name} artık konsantre oluyor.',
    ended: '{name} artık {spell} büyüsüne konsantre olmuyor.',
    endedNoSpell: '{name} artık konsantre olmuyor.',
    lost: '{name}, {spell} büyüsüne olan konsantrasyonunu kaybediyor.',
    lostNoSpell: '{name} konsantrasyonunu kaybediyor.',
    kept: '{name}, {spell} büyüsüne konsantre olmayı sürdürüyor.',
    keptNoSpell: '{name} konsantrasyonunu sürdürüyor.',
    zeroHp: '{name} 0 can puanına düşüyor ve {spell} büyüsüne olan konsantrasyonunu kaybediyor.',
    zeroHpNoSpell: '{name} 0 can puanına düşüyor ve konsantrasyonunu kaybediyor.',
    checkNeeded:
      '{name}, konsantrasyonunu sürdürmek için bir Dayanıklılık kurtarma zarı atmalı: {dc}.',
  },
  save: {
    dc: 'DC',
    dcValue: 'DC {dc}',
    modifier: 'Değiştirici',
    roll: 'Atış',
    advantageRoll: '{first} ve {second} (avantaj)',
    success: 'Başarılı',
    failure: 'Başarısız',
  },
  menu: {
    concentratingCount: 'Şu an konsantre olan: {count}',
    settings: 'Ayarlar',
    footer: 'Buraya dönmek için {command} yazın. Her düğme "{deck}" belgesinde da var.',
  },
  status: {
    none: 'Kimse konsantre olmuyor.',
  },
  advantage: {
    intro:
      'Açık olarak ayarlanan karakterler, Savaş Büyücüsü yeteneğinde olduğu gibi konsantrasyon kurtarma zarlarını avantajla atar. Bu, otomatik kurtarma zarları için geçerlidir.',
    none: 'Bu oyunda hiç karakter yok.',
  },
  buttons: {
    roll: 'At',
    advantage: 'Avantaj',
    status: 'Durum',
    advantageMenu: 'Avantaj Menüsü',
    help: 'Yardım',
    reset: 'Sıfırla',
    confirmReset: 'Ayarları Sıfırla',
    end: 'Bitir',
    menu: 'Menü',
    concentrate: 'Konsantre ol…',
    toggle: 'Aç/Kapat',
    journal: 'Belgeleri Yeniden Oluştur',
    deck: 'Komut Paneli',
    hideReady: 'Yüklemede gizle',
  },
  prompts: {
    spell: 'Büyü',
  },
  values: {
    on: 'Açık',
    off: 'Kapalı',
    bar: 'Çubuk {bar}',
    unnamed: 'Adsız',
    sendTo: {
      everyone: 'Herkes',
      character: 'Karakter',
      gm: 'GM',
    },
    supportMode: {
      basic: 'Temel',
      detailed: 'Ayrıntılı',
    },
  },
  settings: {
    language: {
      label: 'Dil',
      desc: 'Sohbet mesajlarının ve belgelerin dili.',
    },
    command: {
      label: 'Komut',
      desc: 'Sohbet komutu, "!" olmadan. 1.0 sürümünün makroları concentration kullanır.',
    },
    statusmarker: {
      label: 'Durum İşareti',
      desc: 'Konsantrasyonu gösteren token işareti. Özel token işaretleri de kullanılabilir.',
    },
    bar: {
      label: 'HP Çubuğu',
      desc: 'Can puanlarını tutan token çubuğu. Bu çubuktaki hasar bir konsantrasyon kurtarma zarı gerektirir.',
    },
    send_reminder_to: {
      label: 'Hatırlatma Alıcısı',
      desc: "Konsantrasyon mesajlarını ve kurtarma zarlarını kim görür: herkes, GM ya da karakterin oyuncuları (GM'ye bir kopya gider).",
    },
    auto_add_concentration_marker: {
      label: 'Otomatik Kons. İşareti',
      desc: 'Karakter kağıdından bir konsantrasyon büyüsü yapıldığında işareti ekler.',
      hint: 'D&D 5e 2014 (OGL) ve 2024 kağıtları.',
    },
    auto_roll_save: {
      label: 'Otomatik Kurtarma Zarı',
      desc: 'Konsantre olan bir token hasar aldığı anda kurtarma zarını atar. Kapalıyken hatırlatmada At ve Avantaj düğmeleri bulunur.',
    },
    show_roll_button: {
      label: 'At Düğmesi',
      desc: 'Otomatik Kurtarma Zarı kapalıyken hatırlatmaya At ve Avantaj düğmelerini ekler.',
    },
    end_at_zero: {
      label: "0 HP'de Bitir",
      desc: 'Bir token 0 can puanına düştüğünde konsantrasyonu kurtarma zarı olmadan bitirir.',
    },
    bonus_attribute: {
      label: 'Bonus Niteliği',
      desc: 'Konsantrasyon kurtarma zarlarına eklenen karakter kağıdı niteliği. constitution_save_mod, D&D 5e 2014 ve 2024 kağıtlarında çalışır.',
    },
    debug: {
      label: 'Hata Ayıklama Modu',
      desc: 'Destek talepleri için büyü algılama ve kurtarma zarlarıyla ilgili notları API konsoluna yazar.',
    },
    support_mode: {
      label: 'Destek Modu',
      desc: 'Hata Ayıklama Modu ne kadar yazsın: Temel (kısa) ya da Ayrıntılı.',
    },
    showReadyMessage: {
      label: 'Yüklemede hazır mesajını göster',
      desc: "API korumalı alanı her başladığında GM'ye Menü, Yardım ve Durum düğmeli kısa bir kart fısıldar.",
    },
  },
  help: {
    menu: 'Hiçbir şey seçili değilken (GM): ayarları açar. Tokenler seçiliyken: konsantrasyonu başlatır ya da bitirir.',
    toggle:
      'Seçili tokenler bir büyüye konsantre olmaya başlar. Değiştirmek için başka bir büyü adı verin; bitirmek için yeniden çalıştırın.',
    end: 'Seçili tokenlerin konsantrasyonunu bitirir.',
    status: 'Kimin konsantre olduğunu Bitir düğmeleriyle listeler.',
    config: 'Bir ayarı değiştirir, örneğin config auto_roll_save|false.',
    advantageMenu:
      'Hangi karakterlerin konsantrasyon kurtarma zarlarını avantajla atacağını seçin.',
    toggleAdvantage: 'Bir karakter için avantajı açar ya da kapatır.',
    roll: 'Bir hatırlatmanın At ya da Avantaj düğmesinden kurtarma zarı atar.',
    journal: 'Yardım ve Komut Paneli belgelerini yeniden oluşturur.',
    reset: 'Tüm ayarları varsayılanlarına döndürür.',
    help: 'Bu listeyi gösterir.',
    footer: 'Tam açıklamalar "{help}" belgesinde; düğmeler "{deck}" belgesinde.',
    playerFooter: 'Önce tokeninizi seçin.',
  },
  errors: {
    noSelection: 'Önce bir token seçin.',
    notYours: 'Yalnızca kontrol ettiğiniz tokenlerin konsantrasyonunu değiştirebilirsiniz.',
    gmOnly: 'Bu komutu yalnızca GM kullanabilir.',
    notConcentrating: 'Bu token konsantre olmuyor.',
    unknownSetting: '"{key}" adında bir ayar yok.',
    badSettingValue: '"{value}", {key} için geçerli bir değer değil.',
    rollExpired: 'Bu düğmenin süresi doldu.',
    unknownCharacter: 'Bu karakter artık yok.',
    internal: 'Bir şeyler ters gitti. Ayrıntılar API konsolunda.',
  },
  hints: {
    noSelection: 'Büyücünün tokenini seçin, ardından komutu yeniden çalıştırın.',
    rollExpired:
      'Düğmeler bir kez ve 10 dakika boyunca çalışır. Yeni bir düğme için tokene yeniden hasar verin.',
    unknownSetting: 'Ayarları görmek için hiçbir şey seçmeden komutu yazın.',
  },
  warnings: {
    unknownMarker:
      '"{marker}" durum işareti bu oyunun işaretlerinden biri değil. Ayarlardan başka bir tane seçin.',
  },
  deck: {
    subtitle: 'Komut Paneli',
    selected: 'Seçili Tokenler',
    selectedDesc: 'Önce büyücünün tokenini seçin.',
    table: 'Masa',
    tableDesc: 'Kimin konsantre olduğunu ve kimin kurtarma zarlarında avantajı olduğunu görün.',
    tools: 'Araçlar',
    toolsDesc: 'Ayarlar, komut listesi ve belgeler.',
    footer: 'Tam açıklamalar "{help}" belgesinde.',
  },
  handout: {
    versionLabel: 'Sürüm',
    subtitle: 'D&D 5e için konsantrasyon işaretleri, hatırlatmalar ve kurtarma zarları',
    overview: {
      heading: 'Genel bakış',
      body: 'Concentration, kimin hangi büyüye konsantre olduğunu takip eder. Büyücünün tokenine bir işaret koyar, o token hasar aldığında bir Dayanıklılık kurtarma zarı atar (ya da ister) ve konsantrasyon bittiğinde masaya haber verir.',
    },
    quickStart: {
      heading: 'Hızlı başlangıç',
      steps: [
        'Büyücünün tokenini seçin ve !concentration ardından büyünün adını yazın, örneğin !concentration Kutsama.',
        'Tokenin can puanlarını çubuk balonundan değiştirin. Kurtarma zarı DC 10 ile atılır; hasarın yarısı daha yüksekse o değer kullanılır.',
        'Konsantrasyonu bitirmek için aynı komutu yeniden çalıştırın ya da işareti kaldırın.',
        'Ayarları açmak için hiçbir şey seçmeden !concentration yazın.',
      ],
    },
    concentrating: {
      heading: 'Konsantre olmak',
      points: [
        'Başka bir büyü adı vermek, yeni bir konsantrasyon büyüsü yapmak gibi, konsantrasyonu o büyüye geçirir.',
        'İşareti bir tokene elle koymak, büyü olmadan konsantrasyonu başlatır; işareti kaldırmak ya da tokeni silmek onu bitirir.',
        'Konsantre olan bir karakterin yeni bağlı tokeni işareti alır; işareti taşıyan yapıştırılmış bir token da takip edilir.',
        'Can puanı çubuğu bağlı olan aynı karakterin tokenleri konsantrasyonu paylaşır. Tek bir kağıttan gelen bir goblin sürüsü gibi bağlı olmayan tokenler her biri kendi başına konsantre olur.',
        'Hatırlatma Alıcısı aksini söylemedikçe, konsantrasyon başladığında, değiştiğinde ya da bittiğinde herkes bir mesaj görür.',
      ],
    },
    saves: {
      heading: 'Konsantrasyon kurtarma zarları',
      points: [
        'DC, 10 ya da alınan hasarın yarısıdır (hangisi yüksekse), en fazla DC 30.',
        'Değiştirici, karakter kağıdındaki Bonus Niteliği ayarından gelir; değer yoksa 0 sayılır.',
        'Otomatik Kurtarma Zarı zarı hemen atar. Kapalıyken hatırlatmada oyuncu ya da GM için At ve Avantaj düğmeleri bulunur.',
        "Başarısız bir kurtarma zarı konsantrasyonu bitirir. 0 HP'de Bitir açıkken, 0 can puanına düşmek konsantrasyonu kurtarma zarı olmadan bitirir.",
        'Avantaj Menüsü, Savaş Büyücüsü (War Caster) yeteneği gibi, bir karaktere otomatik kurtarma zarlarında avantaj verir.',
      ],
    },
    automatic: {
      heading: 'Karakter kağıdından yapılan büyüler',
      points: [
        'Otomatik Kons. İşareti açıkken, D&D 5e 2014 (OGL) ya da 2024 kağıdından bir konsantrasyon büyüsü yapmak işareti ekler.',
        'Büyücünün, oyuncularının görüntülediği sayfadaki tokenleri işaretlenir; orada token yoksa herhangi bir sayfadaki tokenleri işaretlenir.',
        'Yalnızca GM, başka bir Mod ya da karakterin oyuncularından birinden gelen kartlar sayılır. Aynı büyüyü yeniden yapmak hiçbir şeyi değiştirmez.',
        'Metninde yalnızca konsantrasyondan söz eden bir D&D 2024 kartı (örneğin Savaş Büyücüsü yeteneği) konsantrasyonu başlatabilir, ama asla bir büyünün yerini almaz.',
        'D&D 2024 kağıtları Experimental API sunucusunu gerektirebilir. Bir büyünün neden algılandığını ya da algılanmadığını görmek için Hata Ayıklama Modu ayarını açın.',
      ],
    },
    players: {
      heading: 'Oyuncular',
      points: [
        'Oyuncular, kontrol ettikleri tokenler için konsantrasyonu başlatıp bitirebilir ve kendi kurtarma zarlarında At ve Avantaj düğmelerini kullanabilir.',
        "Hatırlatma Alıcısı Karakter olarak ayarlandığında mesajlar karakterin oyuncularına ve GM'ye fısıldanır.",
      ],
    },
    commands: {
      heading: 'Komutlar',
      intro: "ScriptCards gibi diğer Mod'lar da bu komutları gönderebilir.",
      colCommand: 'Komut',
      colDesc: 'Ne yapar',
    },
    settings: {
      heading: 'Ayarlar',
      intro:
        "Ayarları ayarlar kartındaki düğmelerle ya da config <key>|<value> ile değiştirin. Bazıları Mod'un sayfasından da ayarlanabilir.",
      colKey: 'Anahtar',
      colName: 'Ad',
      colDesc: 'Ne yapar',
    },
    upgrading: {
      heading: '1.0 sürümünden yükseltme',
      points: [
        'Ayarlar, avantaj listesi ve tüm komutlar çalışmaya devam eder.',
        'Mesajlar artık konsantrasyonun ne zaman ve hangi büyüde bittiğini söyler.',
        'İşareti zaten taşıyan tokenler başlangıçta algılanır.',
      ],
    },
    troubleshooting: {
      heading: 'Sorun giderme',
      points: [
        "Can puanı düştüğünde kurtarma zarı atılmıyor: tokende işaret olduğunu ve HP Çubuğu ayarının değiştirdiğiniz çubuk olduğunu kontrol edin. AlterBars gibi diğer Mod'ların verdiği hasar, komutlarından sonraki 2 saniye içinde fark edilir.",
        'Değiştirici 0: Bonus Niteliği ayarını karakter kağıdıyla karşılaştırın.',
        'Kağıttan yapılan büyüler algılanmıyor: Hata Ayıklama Modu ayarını açın, büyüyü yeniden yapın ve API konsolunu okuyun.',
        'İki karakterin adı aynı: algılama ilk eşleşmeyi kullanır. Karakterlere benzersiz adlar verin.',
      ],
    },
    languages: {
      heading: 'Diller',
      body: 'Concentration aşağıdaki dillere çevrildi. Dil ayarıyla birini seçin.',
      colCode: 'Kod',
      colName: 'Dil',
      colNative: 'Yerel ad',
      switch: 'O dile geçmek için bir koda tıklayın.',
    },
    credits: {
      heading: 'Emeği geçenler',
      original: 'Özgün Mod:',
      maintainer: 'Bakımını yapan:',
      support: "Hataları ve fikirleri Roll20 Mod forumunda ya da GitHub'da bildirin.",
    },
    footer: 'Her işlemin düğmesi "{deck}" belgesinde.',
  },
};

export default TRANSLATION;
