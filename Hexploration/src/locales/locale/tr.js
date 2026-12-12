const TRANSLATION = {
  welcome: {
    body: '**Hexploration {version}** hazır. Gizlenecek alanın üzerine şekiller çizin, onları seçin ve Doldur\'a tıklayın. "{deck}" belgesinde her komut için bir düğme var.',
  },
  ready: {
    body: '**Hexploration {version}** hazır.',
    hint: 'API korumalı alanı her başladığında kısa bir hazır kartı görmek için ayarlarda "{setting}" seçeneğini açın.',
  },
  titles: {
    ready: 'Hexploration hazır.',
    settings: 'Hexploration Ayarları',
    languages: 'Dil Seçin',
    pageSettings: 'Sayfa Ayarları: {page}',
    status: 'Hexploration Durumu: {page}',
    help: 'Hexploration Komutları',
    confirm: 'Lütfen Onaylayın',
  },
  discovery: {
    title: 'Konum Keşfedildi',
  },
  menu: {
    draw: 'Çizim',
    reveal: 'Açığa Çıkarma ve Örtme',
    locations: 'Konumlar',
    tools: 'Araçlar',
    layerInUse: 'Yeni altıgenler şu katmana çiziliyor: {layer}.',
    pageSettingsHelp:
      'Bu ayarlar yalnızca bu sayfa için geçerlidir. ★ işaretli ayarlar genel ayarları geçersiz kılar.',
  },
  buttons: {
    fill: 'Doldur',
    fillInverse: 'Ters Doldur',
    undo: 'Doldurmayı Geri Al',
    reveal: 'Açığa Çıkar',
    conceal: 'Ört',
    explore: 'Keşfet',
    revealPage: 'Sayfayı Açığa Çıkar',
    resetPage: 'Sayfayı Temizle',
    mark: 'Konum Olarak İşaretle',
    unmark: 'İşareti Kaldır',
    name: 'Altıgeni Adlandır',
    place: 'Gizli Yer',
    explorer: 'Kâşif',
    explorerOff: 'Kâşif Değil',
    settings: 'Ayarlar',
    pageSettings: 'Sayfa Ayarları',
    status: 'Durum',
    rescan: 'Yeniden Tara',
    calibrate: 'Kalibre Et',
    calibrateReset: 'Kalibrasyonu Sıfırla',
    help: 'Yardım',
    menu: 'Menü',
    clearOverrides: 'Geçersiz Kılmaları Temizle',
    confirmReset: 'Evet, Tüm Altıgenleri Kaldır',
    hideReady: 'Yüklemede gizle',
    deck: 'Komut Paneli',
  },
  prompts: {
    name: 'Konum adı (adı silmek için boş bırakın)',
    place: 'Yer adı (yeri kaldırmak için boş bırakın)',
  },
  values: {
    on: 'Açık',
    off: 'Kapalı',
    none: 'Yok',
    hexLayer: {
      auto: 'Otomatik (varsa ön plan)',
      foreground: 'ön plan katmanı',
      objects: 'token katmanı',
    },
    revealBy: {
      players: 'Oyuncu tokenleri',
      characters: 'Karakter tokenleri',
      all: 'Tüm tokenler',
    },
    revealMode: {
      clear: 'Temizleme',
      glimpse: 'Bakış',
    },
    announce: {
      all: 'Herkes',
      gm: 'Yalnızca GM',
      off: 'Kapalı',
    },
    orientation: {
      vertical: 'Hex (V)',
      horizontal: 'Hex (H)',
    },
    fillKind: {
      fill: 'Doldurma',
      fillInverse: 'Ters Doldurma',
      conceal: 'Örtme',
    },
  },
  settings: {
    language: {
      label: 'Dil',
      desc: 'Menülerin, mesajların ve belgelerin dili.',
    },
    hexLayer: {
      label: 'Altıgen Katmanı',
      desc: 'Yeni altıgenlerin çizildiği katman. Otomatik, önce ön plan katmanını (tokenlerin üstünde) dener; oyun bunu desteklemiyorsa token katmanını kullanır.',
    },
    fillColor: {
      label: 'Dolgu Rengi',
      desc: 'Yeni altıgenlerin rengi. Yarı saydam altıgenler için rgba() kullanın, örneğin rgba(0,0,0,0.8).',
    },
    strokeColor: {
      label: 'Kenarlık Rengi',
      desc: 'Yeni altıgenlerin kenarlık rengi.',
    },
    labelColor: {
      label: 'Etiket Rengi',
      desc: "Adlandırılmış altıgenlerdeki, yalnızca GM'nin gördüğü ad etiketlerinin rengi.",
    },
    glimpseColor: {
      label: 'Bakış Rengi',
      desc: 'Altıgenlerin Bakış açığa çıkarma modunda aldığı renk. Yarı saydam bir rgba() rengi kullanın.',
    },
    strokeWidth: {
      label: 'Kenarlık Kalınlığı',
      desc: 'Yeni altıgenlerin kenarlık kalınlığı, piksel cinsinden (0 ile 20 arası).',
    },
    maxDistance: {
      label: 'Altıgen Açığa Çıkarma Mesafesi',
      desc: 'Altıgenlere doldurma sırasında kaydedilir, bu yüzden doldurmadan önce ayarlayın: sonradan değiştirmek haritada zaten bulunan altıgenleri etkilemez. Bir token ne kadar uzağı görürse görsün, bu altıgenleri açığa çıkarmak için en fazla bu kadar altıgen uzakta olmalıdır; 0 olduğunda yalnızca bir token içlerine girince açığa çıkarlar. Dağlar veya ormanlar için kullanışlıdır. Sınır istemiyorsanız boş bırakın.',
    },
    revealDistance: {
      label: 'Görüş Mesafesi',
      desc: 'Hareket eden bir tokenin çevresinde kaç altıgenin açığa çıkacağı (0 ile 20 arası). 0 olduğunda yalnızca tokenin içinden geçtiği altıgenler açığa çıkar.',
    },
    lineOfSight: {
      label: 'Görüş Hattı',
      desc: 'Açıkken, örtülü kalan altıgenler (örneğin Altıgen Açığa Çıkarma Mesafesi ile doldurulmuş dağlar) arkalarındaki altıgenleri gizler. Yalnızca Görüş Mesafesi 2 veya daha fazlaysa fark yaratır.',
    },
    revealPath: {
      label: 'Yol Boyunca Açığa Çıkar',
      desc: 'Açıkken, yalnızca tokenin durduğu yer değil, sürüklenirken içinden geçtiği her altıgen de (ara noktalar dahil) açığa çıkar.',
    },
    revealBy: {
      label: 'Açığa Çıkaran Tokenler',
      desc: 'Token katmanındaki hangi tokenlerin altıgenleri açığa çıkardığı: bir oyuncunun kontrol ettiği tokenler, herhangi bir karakteri temsil eden tokenler ya da tüm tokenler.',
    },
    revealMode: {
      label: 'Açığa Çıkarma Modu',
      desc: 'Temizleme modunda görüş alanındaki altıgenler kaldırılır. Bakış modunda ise yarı saydam olurlar ve ancak bir token içlerine girince kaldırılırlar.',
    },
    announce: {
      label: 'Keşifleri Duyur',
      desc: 'Adlandırılmış bir konum keşfedildiğinde sohbet mesajını kimin göreceği.',
    },
    pingDiscoveries: {
      label: 'Keşifleri Pingle',
      desc: 'Açıkken, adlandırılmış bir konum keşfedildiğinde oyuncuların görünümü ping ile o konuma taşınır.',
    },
    showReadyMessage: {
      label: 'Yüklemede hazır mesajını göster',
      desc: "API korumalı alanı her başladığında GM'ye Menü, Yardım ve Ayarlar düğmelerini içeren kısa bir kart fısıldanır.",
    },
    hideCoveredTokens: {
      label: 'Örtülü Tokenleri Gizle',
      desc: 'Roll20 adları, çubukları ve auraları altıgenlerin üzerine çizer. Açıkken, örtülü bir altıgenin altındaki tokenlerin oyunculara görünen adı, çubukları ve auraları kapatılır; altıgen açığa çıkınca yeniden açılır.',
    },
  },
  status: {
    engine: 'Oyun motoru',
    grid: 'Izgara',
    layer: 'Altıgen katmanı',
    hexes: 'Altıgenler',
    named: 'Adlandırılmış altıgenler',
    icons: 'Konum tokenleri',
    areas: 'Alan konumları',
    places: 'Gizli yerler',
    foundPlaces: 'Bulunan yerler',
    explorers: 'Kâşif tokenleri',
    glimpsed: 'Bakış altındaki altıgenler',
    pending: 'Doldurma bekleyen konumlar',
    calibrated: 'Kalibre edildi',
    overrides: 'Sayfa geçersiz kılmaları',
    undo: 'Geri alınabilir',
  },
  messages: {
    filled:
      'Doldurma tamamlandı. Çizilen altıgenler: {created}. Stili yenilenen: {restyled}. Gizlenen konumlar: {icons}.',
    revealed: 'Açığa çıkan altıgenler: {count}.',
    revealedPage: 'Sayfadaki tüm altıgenler açığa çıkarıldı ({count}).',
    confirmReset:
      '"{page}" sayfasındaki tüm altıgenler ({count}) kaldırılsın mı? Gizli konumlar kendi katmanlarına döner. Doldurmayı Geri Al bunu geri alamaz.',
    resetPage: 'Sayfadan kaldırılan altıgenler: {count}.',
    undone:
      'Son doldurma geri alındı. Kaldırılan altıgenler: {removed}. Stili geri yüklenen altıgenler: {restored}.',
    named: '"{name}" adlı altıgenler: {count}.',
    unnamed: 'Silinen adlar: {count}.',
    marked:
      'Mevcut altıgenlere gizlenen konumlar: {attached}. Kendilerini kaplayacak bir sonraki doldurmayı bekleyenler: {pending}.',
    unmarked: 'Artık konum olmayan tokenler: {count}.',
    placed: '"{name}" adlı gizli yerler: {count}. Nişangâhları GM katmanında.',
    placesRemoved: 'Kaldırılan gizli yerler: {count}.',
    explorersSet: 'Kâşif tokenleri: {count}. Açığa çıkan altıgenler: {revealed}.',
    explorersCleared: 'Artık kâşif olmayan tokenler: {count}.',
    settingChanged: '{setting}: {value} olarak ayarlandı.',
    rescanned:
      'Yeniden tarama tamamlandı. Tutulan: {kept}. Sahiplenilen: {adopted}. Yeniden kaydedilen: {moved}. Eksik ve unutulan: {dropped}. Yeniden bağlanan etiketler: {labels}. Yeniden bağlanan konum tokenleri: {icons}.',
    calibrated:
      'Izgara kalibre edildi (sütun adımı {colStep}px, satır adımı {rowStep}px). Yeniden tarama: {kept} tutuldu, {moved} yeniden kaydedildi, {adopted} sahiplenildi.',
    calibrationReset:
      'Kalibrasyon kaldırıldı. Yeniden tarama: {kept} tutuldu, {moved} yeniden kaydedildi, {adopted} sahiplenildi.',
    journalRebuilt: '"{help}" ve "{deck}" belgeleri yeniden oluşturuldu.',
    migrated:
      "Hexploration 1.x altıgen haritalarınız yükseltildi. Bu oyun bir Legacy oyunundan kopyalandıysa, her altıgen harita sayfasında Yeniden Tara'yı çalıştırın.",
    pruned:
      "Artık var olmayan ve unutulan kayıtlı altıgenler: {dropped}. Bu oyun veya sayfa kopyalandıysa, altıgenlerini yeniden bulmak için sayfada Yeniden Tara'yı çalıştırın.",
  },
  warnings: {
    foregroundUnavailable:
      'Bu oyun ön plan katmanına çizimi desteklemediği için altıgenler token katmanına çizildi.',
    someFailed: 'Çizilemeyen altıgenler: {count}. Ayrıntılar için API konsoluna bakın.',
  },
  errors: {
    noPage: 'Üzerinde çalışılacak sayfa bulunamadı.',
    notHex: 'Bu sayfa altıgen ızgara kullanmıyor.',
    noPolygons: 'Doldurulacak bir veya daha fazla çizilmiş şekil seçin.',
    emptyArea: 'Seçilen alanda hiç altıgen merkezi yok.',
    tooMany: 'Bu, tek seferde çok fazla altıgen oluştururdu ({count}).',
    nothingToConceal: 'Örtülecek çizilmiş şekilleri veya tokenleri seçin.',
    nothingToReveal: 'Açığa çıkarılacak altıgenleri, çizilmiş şekilleri veya tokenleri seçin.',
    noTokens: 'Önce bir veya daha fazla token seçin.',
    noLocations: 'Önce bir veya daha fazla token ya da harita iğnesi seçin.',
    noHexes: 'Önce bir veya daha fazla altıgen (ya da altıgenlerin üzerinde duran tokenler) seçin.',
    nothingToUndo: 'Geri alınacak bir doldurma yok.',
    unknownCommand: 'Bilinmeyen komut: {command}',
    unknownSetting: 'Bilinmeyen ayar: {key}',
    unknownPageSetting: 'Sayfa bazında ayarlanabilen ayarlar: {keys}',
    invalidValue: '"{value}", {key} için geçerli bir değer değil.',
    calibrateNeedsTokens: 'Altıgen merkezlerine yapıştırılmış bir veya iki token seçin.',
    calibrateFailed: 'Bu tokenler kalibrasyon için kullanılamaz.',
    unexpected: 'Bir şeyler ters gitti: {message}',
  },
  hints: {
    noPage: 'Üzerinde çalışmak istediğiniz sayfayı açın veya o sayfada bir şey seçin.',
    notHex: 'Sayfa ayarlarında sayfa ızgarasını Hex (V) veya Hex (H) olarak ayarlayın.',
    noPolygons:
      'Alanın çevresine çokgen, dikdörtgen, elips veya serbest şekil çizin, seçin ve tekrar deneyin.',
    emptyArea: 'Daha büyük bir şekil çizin veya sayfanın ızgara ayarlarını kontrol edin.',
    tooMany: 'Daha küçük bir alanı doldurun veya alanı birkaç şekle bölün.',
    noHexes:
      'Altıgenler ön plan katmanında veya token katmanında; onları seçmek için o katmana geçin.',
    unknownCommand: 'Komutların listesi için !hexploration help yazın.',
    unknownSetting: 'Tüm ayarları görmek için !hexploration set yazın.',
    calibrateNeedsTokens:
      'Bir tokeni bir altıgenin merkezine yapıştırın ve seçin. Altıgen boyutunu da düzeltmek için aynı satırdaki (Hex V) veya sütundaki (Hex H) komşu altıgene yapıştırılmış ikinci bir token seçin.',
    calibrateFailed:
      'İki token aynı satırda (Hex V) veya aynı sütunda (Hex H) olmalı ve aralarında en az bir altıgen mesafe bulunmalıdır.',
    unexpected: 'Ayrıntılar API konsolu günlüğünde.',
  },
  help: {
    menu: 'Menüyü gösterir.',
    fill: 'Seçili çizilmiş şekilleri altıgenlerle kaplar.',
    fillInverse: 'Seçili şekillerin içi hariç tüm sayfayı kaplar.',
    undo: 'Son doldurmayı, ters doldurmayı veya örtmeyi geri alır ve kullandığı şekilleri geri getirir.',
    reveal:
      'Seçili altıgenleri ve seçili şekillerle tokenlerin altındaki altıgenleri açığa çıkarır.',
    revealPage: 'Sayfadaki tüm altıgenleri duyuru yapmadan açığa çıkarır.',
    conceal: 'Seçili şekillerin ve tokenlerin altındaki alanı yeniden altıgenlerle örter.',
    explore: 'Seçili tokenlerin çevresini, sanki oraya yeni gitmişler gibi açığa çıkarır.',
    resetPage: 'Sayfadaki tüm altıgenleri kaldırır (önce onay ister).',
    name: 'Seçili altıgenleri veya seçili tokenlerin altındaki altıgenleri adlandırır. Adı silmek için boş bırakın.',
    mark: 'Seçili tokenleri gizli konumlara dönüştürür.',
    unmark: 'Seçili tokenleri gizli konum olmaktan çıkarır.',
    place:
      'Seçili altıgenleri (ya da seçili tokenlerin veya iğnelerin altındaki altıgenleri) GM katmanında bir nişangâhla işaretlenen gizli yerlere dönüştürür. Kaldırmak için adı boş bırakın.',
    explorer:
      'Seçili tokenlerin, neyi temsil ederlerse etsinler altıgenleri açığa çıkarmasını sağlar: ev, araba, gemi ya da grup işareti.',
    explorerOff: 'Seçili tokenleri kâşif olmaktan çıkarır.',
    set: 'Bir ayarı değiştirir veya tüm ayarları gösterir.',
    pageSet: 'Bir açığa çıkarma ayarını yalnızca geçerli sayfada geçersiz kılar.',
    pageClear: 'Geçerli sayfanın geçersiz kılmalarını kaldırır.',
    rescan:
      'Sayfanın altıgen listesini yeniden oluşturur; örneğin bir sayfayı veya oyunu kopyaladıktan sonra.',
    calibrate:
      'Altıgen ızgarayı, altıgen merkezlerine yapıştırılmış bir veya iki seçili tokene göre hizalar.',
    calibrateReset: 'Geçerli sayfanın kalibrasyonunu kaldırır.',
    status: "Hexploration'ın geçerli sayfa hakkında bildiklerini gösterir.",
    journal: 'Yardım ve Komut Paneli belgelerini yeniden oluşturur.',
    help: 'Bu listeyi gösterir.',
    handout: 'Talimatların tamamı "{name}" belgesinde.',
  },
  deck: {
    drawDesc:
      "Bir alanın çevresine şekiller çizin, onları seçin ve Doldur'a tıklayın. Doldurmayı Geri Al, son doldurmayı geri alır.",
    revealDesc:
      'Altıgenleri, şekilleri veya tokenleri açığa çıkarmak ya da yeniden örtmek için seçin. Keşfet, seçili tokenlerin çevresini sanki oraya yeni gitmişler gibi açığa çıkarır.',
    placesDesc:
      'Tokenleri veya iğneleri konum olarak gizlemek için seçin; GM nişangâhlı bir gizli yer için altıgenleri seçin; kâşif yapmak için bir ev ya da gemi tokeni seçin.',
    toolsDesc:
      'Ayarlar, sayfa geçersiz kılmaları, durum, kopyalanan sayfaları yeniden tarama ve ızgara kalibrasyonu.',
    footer: 'Talimatların tamamı için "{help}" belgesine bakın.',
  },
  handout: {
    versionLabel: 'Sürüm',
    subtitle: 'Roll20 için altıgen altıgen keşif',
    footer: 'Tek tıklamayla kontrol için "{deck}" belgesini kullanın.',
    overview: {
      heading: 'Genel Bakış',
      body: 'Hexploration, altıgen bir haritayı opak altıgenlerle kaplar. Grup ilerledikçe içinden geçtiği altıgenler (ve isterseniz çevresindekiler) kaldırılır; böylece harita altıgen altıgen açılır. Altıgenlerin altına gizli konumlar yerleştirebilirsiniz; bunlar bulunduğunda duyurulur. Mod, Jumpgate ve Legacy oyunlarında, her boyuttaki Hex (V) ve Hex (H) ızgaralarında çalışır.',
      demo: "Kısa bir tanıtım videosu izleyin (sürüm 1'den)",
    },
    quickStart: {
      heading: 'Hızlı Başlangıç',
      steps: [
        'Izgarası Hex (V) veya Hex (H) olarak ayarlanmış bir sayfa açın.',
        'Gizlenecek alanın çevresine bir veya daha fazla şekil (çokgen, dikdörtgen, elips veya serbest şekil) çizin.',
        "Şekilleri seçin ve Komut Paneli'nde Doldur'a tıklayın (veya !hexploration fill yazın). Şekillerin yerini altıgenler alır.",
        "İsteğe bağlı: doldurmadan önce önemli yerlerin tokenlerini seçin ve Konum Olarak İşaretle'ye tıklayın. Bu tokenler altıgenlerin altına gizlenir ve keşfedildiklerinde duyurulur.",
        'Bir oyuncu tokenini taşıyın. İçinden geçtiği her altıgen ve Görüş Mesafesi içindeki altıgenler açığa çıkar.',
      ],
    },
    commands: {
      heading: 'Komutlar',
      intro:
        'Bu komutları yalnızca GM kullanabilir. Çoğu seçili nesneler üzerinde, geri kalanı görüntülediğiniz sayfa üzerinde çalışır.',
      mods: "ScriptCards gibi diğer modlar da bu komutları gönderebilir. Yanıtlar GM'ye fısıldanır.",
      colCommand: 'Komut',
      colDesc: 'Ne işe yarar',
    },
    revealing: {
      heading: 'Açığa Çıkarma Nasıl Çalışır?',
      points: [
        'Altıgenleri yalnızca token katmanındaki tokenler açığa çıkarır. Hangi tokenlerin sayılacağını Açığa Çıkaran Tokenler ayarı belirler: varsayılan olarak oyuncu tokenleri; böylece GM haritayı açmadan canavarları hareket ettirebilir.',
        'Bir token kapladığı her altıgeni (büyük tokenler birkaç altıgen kaplar) ve Yol Boyunca Açığa Çıkar açıkken, sürüklendiği rotadaki her altıgeni ara noktalar dahil açığa çıkarır.',
        'Görüş Mesafesi, bu altıgenlerin her birinin çevresindeki altıgenleri en yakından başlayarak açığa çıkarır. Görüş Hattı açıkken, bir altıgen ile token arasında örtülü bir altıgen bulunduğu sürece o altıgen açığa çıkmaz. Yakın altıgenler genellikle önce açığa çıktığından açık arazide Görüş Hattı hiçbir şeyi değiştirmez: yalnızca Görüş Mesafesi 2 veya daha fazlaysa ve örtülü kalan altıgenler varsa (örneğin Altıgen Açığa Çıkarma Mesafesi ile doldurulmuş arazi) önem taşır.',
        "Altıgen Açığa Çıkarma Mesafesi her altıgene doldurma sırasında kaydedilir, bu yüzden doldurmadan önce ayarlayın; sonradan değiştirmek haritada zaten bulunan altıgenleri etkilemez. Bir token ne kadar uzağı görürse görsün, bu altıgenleri açığa çıkarmak için en fazla o kadar altıgen uzakta olmalıdır; 0 olduğunda yalnızca bir token içlerine girince açığa çıkarlar. Bir sıradağ için: Altıgen Açığa Çıkarma Mesafesi'ni 0 yapın, dağları doldurun, ayarı yeniden boşaltın (sınırsız), ardından ötedeki araziyi doldurun. Görüş Mesafesi 3 ve Görüş Hattı açıkken grup çevresindeki açık araziyi görür, ama dağları ya da arkalarında olanları göremez. Her dağ altıgeni, bir token içine girdiğinde açığa çıkar.",
        "Bakış modunda görüş alanındaki altıgenler kaybolmak yerine yarı saydam olur ve bir token içlerine girince kaldırılır. Bakış altındaki altıgenler Görüş Hattı'nı engellemez.",
        'Roll20, token adlarını, çubuklarını ve auralarını altıgenlerin üzerine çizer. Örtülü Tokenleri Gizle açıkken, örtülü bir altıgenin altındaki tokenin oyunculara görünen adı, çubukları ve auraları token açığa çıkana kadar kapatılır; böylece gizli canavarlar kendilerini belli etmez. Token örtülüyken bunlardan birini açarsanız gizli kalır ve token açığa çıktığında açılır.',
        "API, diğer modların yaptığı hareketleri bildirmez. TokenMod hareketleri otomatik olarak algılanır; diğer modlar için tokenleri seçip Keşfet'e tıklayın veya kendi modunuzdan Hexploration.revealAround(token) çağırın.",
      ],
    },
    locations: {
      heading: 'Adlandırılmış Altıgenler ve Konumlar',
      points: [
        'Konum Olarak İşaretle, seçili tokenleri gizli konumlara dönüştürür. Zaten bir altıgenin altında olan token hemen gizlenir; diğerlerini onları kaplayan bir sonraki doldurma gizler.',
        "white-tower (beyaz kule) durum işaretçisi olan tokenler da sürüm 1'de olduğu gibi doldurma sırasında konum sayılır.",
        'Gizli konum tokenleri GM katmanına taşınır. Altıgenleri açığa çıktığında adları görünür şekilde kendi katmanlarına (token ya da harita katmanı) dönerler ve keşifleri duyurulur.',
        "Altıgeni Adlandır, bir altıgene token olmadan ad verir. GM, adı GM katmanında bir etiket olarak görür; altıgen açığa çıktığında ad duyurulur. Jumpgate, GM katmanını ön plan katmanının altına çizer; bu nedenle Jumpgate'te etiketler yalnızca Altıgen Katmanı token katmanına ayarlıyken görünür.",
        "Keşifleri Duyur, duyuruyu herkesin mi, yalnızca GM'nin mi yoksa hiç kimsenin mi göreceğini belirler. Keşifleri Pingle ayrıca oyuncuların görünümünü konuma taşır.",
      ],
    },
    places: {
      heading: 'İğneler, Alanlar, Gizli Yerler ve Kâşifler',
      points: [
        'Konum Olarak İşaretle harita iğnelerinde de çalışır. İğnenin altıgeni örtülüyken iğneyi yalnızca GM görür; altıgen açığa çıktığında iğne yeniden görünür ve başlığı duyurulur.',
        'Birden çok altıgeni kaplayan bir konum tokeni, köy ya da orman gibi bir alan konumudur. Bu altıgenlerin hepsinin altına gizlenir ve herhangi birinin açığa çıkması tüm alanı açığa çıkarır.',
        "Gizli Yer, seçili altıgenleri adlandırır ve gizli yerlerin nerede olduğunu görebilmeniz için GM katmanında her birinin üzerine kırmızı bir nişangâh çizer. Bir yer bulunduğunda duyurulur; nişangâhı griye döner ve GM için kalır. Adı boş bir Gizli Yer, bulunmuş olsun olmasın yerleri kaldırır. Ad etiketlerinde olduğu gibi, Jumpgate'te nişangâhlar örtülü altıgenlerin üzerinde yalnızca Altıgen Katmanı token katmanına ayarlıyken görünür.",
        'Kâşif, seçili tokenlerin neyi temsil ederlerse etsinler ve onları kim kontrol ederse etsin altıgenleri açığa çıkarmasını sağlar; böylece karakter tokeni yerine bir ev, araba, gemi ya da grup işareti keşif yapabilir. Kâşifler token katmanında ya da harita katmanında olabilir.',
      ],
    },
    settings: {
      heading: 'Ayarlar',
      intro:
        'Ayarları !hexploration set ile (veya Ayarlar düğmesiyle) değiştirin. Altıgen Katmanı, Açığa Çıkaran Tokenler ve Dil, modun ayarlar sayfasından da ayarlanabilir.',
      colKey: 'Anahtar',
      colName: 'Ayar',
      colDesc: 'Açıklama',
      perPage: '(Sayfa bazında ayarlanabilir.)',
    },
    jumpgate: {
      heading: 'Jumpgate ve Legacy',
      points: [
        'Hexploration, oyunun hangi motoru kullandığını belirler ve uygun türde şekil çizer. İki düzenleyiciden herhangi birinde çizilen şekiller doldurulabilir.',
        'Altıgen Katmanı Otomatik olarak ayarlandığında altıgenler ön plan katmanına, tokenlerin üzerine çizilir; böylece oyuncular altında ne olduğunu göremez. Ön plan katmanı kullanılamıyorsa onun yerine token katmanı kullanılır.',
        "Jumpgate matematiksel olarak düzgün altıgenler çizer; bunların şekli Legacy altıgenlerinden biraz farklıdır. Altıgenler sayfanın ızgarasıyla hizalı değilse bir tokeni bir altıgenin merkezine yapıştırın, seçin ve Kalibre Et'e tıklayın. Altıgen boyutunu da düzeltmek için aynı satırdaki (Hex V) veya sütundaki (Hex H) komşu altıgenlerde iki token seçin.",
        "Bir sayfa veya oyun kopyalandığında altıgenleri yeni kimlikler alır. Onları ad etiketleri ve konum tokenleriyle birlikte yeniden bulmak için sayfada Yeniden Tara'yı çalıştırın.",
      ],
    },
    upgrading: {
      heading: "Sürüm 1'den Yükseltme",
      points: [
        "Sürüm 2'nin artık PathMath, MatrixMath, Vector Math veya HTML Builder'a ihtiyacı yok. Başka bir mod kullanmıyorsa bunları kaldırabilirsiniz.",
        'Mevcut altıgen haritalar, adlar, konum tokenleri ve ayarlar ilk başlangıçta otomatik olarak yükseltilir.',
        'Hexploration_menu makrosu dahil sürüm 1 komutları hâlâ çalışır.',
        "Sürüm 1, bir karakteri temsil eden her tokenin altıgenleri açığa çıkarmasına izin veriyordu. Bu davranışı korumak için Açığa Çıkaran Tokenler'i Karakter tokenleri olarak ayarlayın.",
      ],
      colV1: 'Sürüm 1 komutu',
      colV2: 'Sürüm 2 komutu',
    },
    troubleshooting: {
      heading: 'Sorun Giderme',
      points: [
        'Bir token hareket ettiğinde hiçbir şey olmuyor: tokenin token katmanında olduğunu ve Açığa Çıkaran Tokenler ayarına uyduğunu, sayfada da altıgenler bulunduğunu (!hexploration status) kontrol edin.',
        "Altıgenler ızgaradan kaymış: Kalibre Et'i kullanın, ardından haritanın farklı yerlerindeki birkaç altıgeni bir tokenle kontrol edin.",
        "Bir sayfayı veya oyunu kopyaladıktan sonra altıgenler açığa çıkmıyor: sayfada Yeniden Tara'yı çalıştırın.",
        'Doldur, alanda altıgen merkezi olmadığını söylüyor: şekil en az bir altıgenin merkezini içermelidir.',
        'Diğer her durumda API konsolu günlüğünü kontrol edin ve yardım isterken oradaki mesajları ekleyin.',
      ],
    },
    languages: {
      heading: 'Diller',
      body: '!hexploration set language ile bir dil seçin. Mevcut diller:',
      switch: 'O dile geçmek için bir koda tıklayın.',
      colLanguage: 'Dil',
      colNative: 'Yerel ad',
      colCode: 'Kod',
    },
    credits: {
      heading: 'Emeği Geçenler',
      original: 'Orijinal modun yapımcısı:',
      maintainer: 'Sürüm 2 bakımcısı:',
      marketplace: "Ada'nın sanat paketleri Roll20 Marketplace'te",
      support:
        "Bir hata bulursanız ya da bir fikriniz varsa Roll20 forumunun Mods bölümüne yazın veya GitHub'da bir issue açın ve API konsolu günlüğündeki tüm mesajları ekleyin.",
    },
  },
};

export default TRANSLATION;
