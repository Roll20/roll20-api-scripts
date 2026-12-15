const TRANSLATION = {
  titles: {
    menu: 'ModPanel',
    settings: 'ModPanel Ayarları',
    help: 'ModPanel Komutları',
    test: 'Mod Panel for Roll20 Test Kartları',
    wizard: 'Kurulum sihirbazı',
    status: 'Grup durumu',
    note: 'Not',
    publicCard: 'Herkese açık mesaj',
    journal: 'Belgeler',
  },
  welcome: {
    body: '**ModPanel {version}** yüklendi. Mod Panel for Roll20 tarayıcı uzantısının yardımcısıdır: uzantının Mod kartlarını sohbetten yan paneline nasıl taşıdığını görmek için test kartlarını gönderin.',
  },
  ready: {
    body: '**ModPanel {version}** hazır.',
    hint: 'API sandbox her başladığında kısa bir hazır kartı görmek için Ayarlar\'da "{setting}" seçeneğini açın.',
  },
  menu: {
    body: 'Mod Panel for Roll20 uzantısını denemek için test kartları gönderin ya da ne işe yaradığını ve diğer Modların onu nasıl kullanabileceğini öğrenmek için Yardım belgesini açın.',
  },
  test: {
    intro:
      'Her düğme bir tür kart gönderir. Uzantı varken işaretli kartlar paneline taşınır; uzantı yokken sohbette kalır.',
    wizardStep: 'Adım {step} / {steps}: {text}',
    wizardSize: 'bir boyut seçin.',
    wizardColour: 'bir renk seçin.',
    wizardConfirm: 'onaylayın.',
    wizardKeyNote: 'Her adımın anahtarı aynıdır, bu yüzden her adım bir öncekinin yerini alır.',
    wizardDone: '**Tamam.** Üç adımın hepsi bitti.',
    wizardCancelled: 'İptal edildi.',
    status: 'Örnek can puanı: **{value}** / {max} ({count} kez yenilendi).',
    statusNote: 'Bu kartın bir anahtarı var, bu yüzden Yenile onu panelde değiştirir.',
    note: 'Not {count}: notların anahtarı yoktur, bu yüzden üst üste eklenir.',
    plainFirst:
      'İşaretsiz düz fısıltı A. Uzantı bunu bir Moddan gelen fısıltı olarak taşır; ancak "{sender}" uzantının hiç taşınmayacak göndericiler listesindeyse taşımaz.',
    plainSecond: 'Aynı göndericiden düz fısıltı B, bu yüzden Roll20 adı göstermez.',
    publicBody:
      'İşaretsiz olarak herkese gönderilen herkese açık bir mesaj. Uzantı onu asla taşımaz.',
  },
  buttons: {
    menu: 'Menü',
    test: 'Test kartları',
    help: 'Yardım',
    settings: 'Ayarlar',
    hideReady: 'Açılışta gizle',
    wizard: 'Sihirbaz',
    status: 'Durum',
    note: 'Not',
    plain: 'Düz fısıltılar',
    public: 'Herkese açık mesaj',
    small: 'Küçük',
    large: 'Büyük',
    red: 'Kırmızı',
    blue: 'Mavi',
    confirm: 'Onayla',
    cancel: 'İptal',
    startAgain: 'Baştan başla',
    refresh: 'Yenile',
  },
  values: {
    on: 'Açık',
    off: 'Kapalı',
  },
  settings: {
    language: {
      label: 'Dil',
      desc: 'Kartların ve Yardım belgesinin dili.',
    },
    allowPlayerTest: {
      label: 'Oyuncular test kartı gönderebilir',
      desc: 'Oyuncuların test kartlarını kendilerine göndermesine izin verir. Kapalıyken yalnızca GM gönderebilir.',
    },
    showReadyMessage: {
      label: 'Açılışta hazır mesajını göster',
      desc: "API sandbox her başladığında GM'e Menü, Yardım ve Ayarlar düğmeleri olan kısa bir kart fısıldar.",
    },
  },
  help: {
    menu: 'Menüyü açar.',
    test: 'Test kartları menüsünü açar.',
    testParts:
      'Bir test kartı gönderir: sihirbaz, durum kartı, bir not, iki düz fısıltı ya da herkese açık bir mesaj.',
    set: 'Ayarları açar ya da birini değiştirir.',
    journal: 'Yardım belgesini yeniden oluşturur.',
    help: 'Bu komut listesini gösterir.',
    handout: 'Tam kılavuz {handout} belgesindedir.',
  },
  journal: {
    rebuilt: 'Yardım belgesi yeniden oluşturuldu.',
  },
  errors: {
    gmOnly: 'Bu ModPanel komutunu yalnızca GM kullanabilir.',
    playerTestOff: 'GM, oyuncuların test kartı göndermesine izin vermedi.',
    unknownCommand: 'Bilinmeyen ModPanel komutu: {command}',
    badSetting: '{key} ayarı "{value}" olarak ayarlanamıyor.',
    badSettingHint: 'Ayarları !modpanel set ile açın ve düğmeleri kullanın.',
    internal: "ModPanel'de bir şeyler ters gitti. Ayrıntılar API konsolunda.",
  },
  handout: {
    subtitle: 'Mod Panel for Roll20 tarayıcı uzantısının yardımcısı',
    versionLabel: 'Sürüm',
    overview: {
      heading: 'Nedir',
      body: 'Mod Panel for Roll20, Mod kartlarını (menüler, sorular, sihirbazlar ve durum kartları) sohbetten çıkarıp bir yan panele taşıyan bir tarayıcı uzantısıdır; böylece sohbet oyunculara kalır. Bir Modun onun için işaretlediği kartları, herhangi bir Moddan gelen fısıltıları ve listelediğiniz göndericilerden gelen fısıltıları taşır; herkese açık mesajlar ve geri kalan her şey sohbette kalır.',
      unchanged:
        'Yalnızca kendi tarayıcınızın gösterdiklerini değiştirir. Oyundan ya da sohbet arşivinden hiçbir şey silinmez. Uzantı yokken ya da kapalıyken sohbet her kartı tam eskisi gibi gösterir; bu yüzden aynı masada uzantıyı kullanan ve kullanmayan oyuncular bir arada oynayabilir.',
    },
    install: {
      heading: 'Uzantıyı kurmak',
      stores:
        'Uzantı yayımlandığında Chrome Web Store, Microsoft Edge Add-ons ve Firefox Add-ons bağlantıları buraya eklenecek. O zamana kadar uzantıyı paketlenmemiş olarak yükleyin:',
      steps: [
        "Tarayıcınızın uzantılar sayfasını açın (Chrome'da chrome://extensions, Edge'de edge://extensions).",
        'Geliştirici modunu açın.',
        "Paketlenmemiş öğe yükle'ye tıklayın ve uzantının klasörünü seçin.",
        'Roll20 oyununuzu açın ya da yeniden yükleyin. Panel sohbetin yanında görünür.',
      ],
      firefox:
        'Firefox’ta about:debugging#/runtime/this-firefox adresini açın, Load Temporary Add-on (geçici eklenti yükle) düğmesine tıklayın ve uzantının klasöründeki manifest.json dosyasını seçin. Firefox kapanana kadar kalır.',
      mod: "Bu Mod isteğe bağlıdır: uzantı onsuz da çalışır. Test kartlarını ve bu kılavuzu edinmek ve diğer Modların kartlarını onun API'si üzerinden işaretleyebilmesi için kurun.",
    },
    using: {
      heading: 'Paneli kullanmak',
      points: [
        'Herkes uzantıyı kendisi kurar: GM ve her oyuncu yalnızca kendilerine fısıldanan kartları görür.',
        'Panel, Roll20’nin açık ya da koyu temasına uyar; isterseniz ayarlarda (⚙) ikisinden birine sabitleyebilirsiniz.',
        'Ayarlarda kayan pencereyi ya da sol yan paneli seçin. Kayan pencereyi başlık çubuğundan sürükleyin, köşesinden boyutlandırın. Sol yan panel ekranın sol kenarında durur ve Roll20 araç çubuğunu sağa kaydırır.',
        '⧉ paneli kendi penceresinde açar, örneğin ikinci bir monitörde. Paneli geri getirmek için o pencereyi kapatın ya da ⧉ simgesine yeniden tıklayın.',
        'Üstteki açılır liste tüm Modların ya da yalnızca işaretlediğiniz Modların kartlarını gösterir.',
        'Paneldeki düğmeler sohbetteki gibi çalışır: bir tıklama Mod komutunu sizin adınıza çalıştırır.',
        'Bir karttaki × onu kapatır; bir Mod başlığındaki × o Modu temizler. – kayan pencereyi başlık çubuğuna daraltır; « sol yan paneli dar bir şeride daraltır. Daraltılmışken yeni kartlar sayılır.',
        'Ayarlardaki (⚙) "Move whispers from any Mod" başlangıçta açıktır: bir Modun gönderdiği her fısıltı, kartlarını işaretlemeyen Modlardan gelse bile panele taşınır. Onun altında, fısıltıları her zaman taşınacak göndericileri ve kartları hiçbir zaman taşınmayacak göndericileri listeleyin.',
        'Tüm kartları bir kerede sohbete geri koymak için "Move Mod cards out of chat" işaretini kaldırın; örneğin Roll20 desteği uzantıları kapatmanızı isterse.',
        'Yeniden yüklemeden sonra panel kendini sohbet geçmişinden yeniden oluşturur. noarchive ile gönderilen kartlar bu geçmişte yoktur, bu yüzden sohbetten olduğu gibi panelden de kaybolurlar.',
      ],
    },
    testing: {
      heading: 'Test kartları',
      intro:
        "!modpanel test yazın ya da menüde Test kartları'na tıklayın. Kartlar isteyen kişiye fısıldanır (GM izin verirse oyunculara da):",
      points: [
        'Sihirbaz: tek bir anahtarı paylaşan üç adım, bu yüzden panel yalnızca geçerli adımı gösterir. İptal onu sonlandırır.',
        "Durum: Yenile'nin yerinde değiştirdiği, anahtarlı bir kart.",
        'Not: notların anahtarı yoktur, bu yüzden üst üste eklenir.',
        'Düz fısıltılar: herhangi bir Mod ayarını ve gönderen listelerini denemek için ikinci bir göndericiden iki işaretsiz fısıltı.',
        'Herkese açık mesaj: herkese gönderilir, bu yüzden her zaman sohbette kalır.',
      ],
    },
    authors: {
      heading: 'Mod yazarları için',
      intro:
        'Bir kartı panele göndermek için kartın içinde herhangi bir yere gizli bir işaretçi span koyun:',
      points: [
        'mod kartlarınızı panelde gruplar. Yalnızca harf, rakam, - ve _ kullanın.',
        'key isteğe bağlıdır. Aynı mod ve key ile gelen yeni bir kart öncekinin yerini alır, böylece bir sihirbaz yalnızca geçerli adımını gösterir. key olmayan kartlar üst üste eklenir.',
        'title isteğe bağlıdır ve kartın başlığında gösterilir. | içeremez.',
        'Uzantı yokken span görünmez, çünkü Roll20 display:none olan spanları korur; bu yüzden sohbet kartı her zamanki gibi gösterir.',
        "Kart HTML'ine asla çift köşeli parantez (satır içi zar atışı) koymayın: Roll20 onları atar ve hatalı biri API sandbox'ı kilitleyebilir.",
        'Bir çift yıldız işareti sohbette metni italik yapar. Düz bir yıldız işareti için &#42; gönderin.',
      ],
      apiIntro:
        "ModPanel kuruluyken ModPanel.tag(mod, key, title) kullanın. mod ve key değerlerini temizler, title içinden | işaretini kaldırır, kaçış uygular ve span'ı döndürür:",
      fallbackIntro:
        "Modunuzun ModPanel olmadan da çalışması için bu yardımcıyı ona kopyalayın. ModPanel yokken span'ı kendisi yazar, bu yüzden değerleri yukarıdaki kurallara uygun tutun:",
    },
    privacy: {
      heading: 'Gizlilik',
      body: 'Kartlara sır koymayın. Paneldeki bir kart, sohbetteki bir fısıltıdan daha gizli değildir.',
    },
    commands: {
      heading: 'Komutlar',
      intro:
        'Oyuncular yalnızca test kartlarını kullanabilir, o da GM izin verdiğinde. Diğer tüm komutlar GM içindir.',
      colCommand: 'Komut',
      colDesc: 'Ne yapar',
    },
    settings: {
      heading: 'Ayarlar',
      intro: 'Bunları !modpanel set ile ya da API Scripts ekranındaki Mod sayfasından değiştirin.',
      colKey: 'Ayar',
      colName: 'Ad',
      colDesc: 'Ne yapar',
    },
    languages: {
      heading: 'Diller',
      body: 'Kartlar ve bu belge 24 dilde sunulur.',
      switch: 'O dile geçmek için bir koda tıklayın.',
      colCode: 'Kod',
      colName: 'Dil',
      colNative: 'Yerel adı',
    },
    credits: {
      heading: 'Emeği geçenler',
      maintainer: 'Yazan',
    },
    footer: 'Menü için !modpanel yazın.',
  },
};

export default TRANSLATION;
