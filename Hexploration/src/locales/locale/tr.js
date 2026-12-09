const TRANSLATION = {
  welcome: {
    body: '**Hexploration {version}** hazır. Gizlenecek alanın üzerine şekiller çizin, onları seçin ve Doldur\'a tıklayın. "{deck}" belgesinde her komut için bir düğme var.',
  },
  ready: {
    body: '**Hexploration {version}** hazır.',
    hint: 'API korumalı alanı her başladığında kısa bir hazır kartı görmek için Ayarlar\'da "{setting}" seçeneğini açın.',
  },
  titles: {
    ready: 'Hexploration hazır.',
    settings: 'Hexploration Ayarları',
    languages: 'Bir Dil Seçin',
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
    reveal: 'Açığa Çıkarma ve Gizleme',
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
    conceal: 'Gizle',
    explore: 'Keşfet',
    revealPage: 'Sayfayı Açığa Çıkar',
    resetPage: 'Sayfayı Sıfırla',
    mark: 'Konumu İşaretle',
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
    change: 'Değiştir',
    menu: 'Menü',
    clearOverrides: 'Geçersiz Kılmaları Temizle',
    confirmReset: 'Evet, Tüm Altıgenleri Kaldır',
    hideReady: 'Yüklemede gizle',
    deck: 'Komut Destesi',
  },
  prompts: {
    name: 'Konum adı (temizlemek için boş bırakın)',
    place: 'Yer adı (yeri kaldırmak için boş bırakın)',
  },
  values: {
    on: 'Açık',
    off: 'Kapalı',
    none: 'Hiçbiri',
    hexLayer: {
      auto: 'Otomatik (varsa ön plan)',
      foreground: 'ön plan katmanı',
      objects: 'jeton katmanı',
    },
    revealBy: {
      players: 'Oyuncu jetonları',
      characters: 'Karakter jetonları',
      all: 'Tüm jetonlar',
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
      conceal: 'Gizleme',
    },
  },
  settings: {
    language: {
      label: 'Dil',
      desc: 'Menüler, mesajlar ve broşürler için dil.',
    },
    hexLayer: {
      label: 'Altıgen Katmanı',
      desc: 'Yeni altıgenlerin çizildiği yer. Otomatik, ön plan katmanını (jetonların üstünde) dener; oyun bunu desteklemiyorsa jeton katmanına geri döner.',
    },
    fillColor: {
      label: 'Dolgu Rengi',
      desc: 'Yeni altıgenlerin rengi. Şeffaf altıgenler için rgba() kullanın; örneğin rgba(0,0,0,0.8).',
    },
    strokeColor: {
      label: 'Kenarlık Rengi',
      desc: 'Yeni altıgenlerin ana hatlarının rengi.',
    },
    labelColor: {
      label: 'Etiket Rengi',
      desc: 'Adlandırılmış altıgenlerdeki yalnızca GM ad etiketlerinin rengi.',
    },
    glimpseColor: {
      label: 'Bakış Rengi',
      desc: 'Altıgenlerin Bakış modunda aldığı renk. Yarı saydam bir rgba() rengi kullanın.',
    },
    strokeWidth: {
      label: 'Kenarlık Kalınlığı',
      desc: 'Yeni altıgenlerin ana hattının genişliği, piksel cinsinden (0 ila 20).',
    },
    maxDistance: {
      label: 'Altıgen Açığa Çıkarma Mesafesi',
      desc: 'Altıgenler doldurulurken onlara kaydedilir, bu yüzden doldurmadan önce ayarlayın: sonradan değiştirmek haritada zaten bulunan altıgenleri etkilemez. Bir jeton ne kadar uzağı görürse görsün, altıgenleri açığa çıkarmak için bu kadar altıgen mesafede olmalıdır; 0 ile yalnızca içlerine girilerek açığa çıkarlar. Dağlar veya ormanlar için kullanın. Sınır olmaması için boş bırakın.',
    },
    revealDistance: {
      label: 'Görüş Mesafesi',
      desc: 'Hareket eden bir jetonun çevresinde kaç altıgenin açığa çıkacağı (0 ila 20). 0 yalnızca jetonun geçtiği altıgenleri açığa çıkarır.',
    },
    lineOfSight: {
      label: 'Görüş Hattı',
      desc: 'Açıkken, Altıgen Açığa Çıkarma Mesafesi ile doldurulmuş dağlar gibi örtülü kalan altıgenler, arkalarındaki altıgenleri gizler. Yalnızca 2 veya daha fazla Görüş Mesafesi ile fark yaratır.',
    },
    revealPath: {
      label: 'Yol Boyunca Açığa Çıkar',
      desc: 'Açık olduğunda, bir jetonun yalnızca durduğu yer değil, sürüklenirken geçtiği her altıgen (ara noktalar dahil) açığa çıkar.',
    },
    revealBy: {
      label: 'Açığa Çıkaran Jetonlar',
      desc: 'Jeton katmanındaki hangi jetonlar altıgenleri ortaya çıkarır: bir oyuncu tarafından kontrol edilen jetonlar, herhangi bir karakteri temsil eden jetonlar veya her jeton.',
    },
    revealMode: {
      label: 'Açığa Çıkarma Modu',
      desc: 'Temizleme, görüş alanındaki altıgenleri kaldırır. Bakış ise onları yarı saydam yapar; içlerine bir jeton girdiğinde kaldırılırlar.',
    },
    announce: {
      label: 'Keşifleri Duyur',
      desc: 'Adlandırılmış bir konum keşfedildiğinde sohbet mesajını kimler görür?',
    },
    pingDiscoveries: {
      label: 'Keşifleri Pingle',
      desc: 'Açık olduğunda, adlandırılmış bir konum keşfedildiğinde oyunculara o konuma ping atılır.',
    },
    showReadyMessage: {
      label: 'Yüklemede hazır mesajını göster',
      desc: "API korumalı alanı her başladığında GM'ye Menü, Yardım ve Ayarlar düğmeli kısa bir kart fısıldar.",
    },
    hideCoveredTokens: {
      label: 'Örtülü Jetonları Gizle',
      desc: 'Roll20 adları, çubukları ve auraları altıgenlerin üzerine çizer. Açıkken, örtülü bir altıgenin altındaki jetonların oyunculara görünen adı, çubukları ve auraları kapatılır ve açığa çıktıklarında yeniden açılır.',
    },
  },
  status: {
    engine: 'Oyun motoru',
    grid: 'Izgara',
    layer: 'Altıgen katmanı',
    hexes: 'Altıgenler',
    named: 'Adlandırılmış altıgenler',
    icons: 'Konum jetonları',
    areas: 'Alan konumları',
    places: 'Gizli yerler',
    foundPlaces: 'Bulunan yerler',
    explorers: 'Kâşif jetonları',
    glimpsed: 'Bakış altındaki altıgenler',
    pending: 'Doldurma bekleyen konumlar',
    calibrated: 'Kalibre edildi',
    overrides: 'Sayfa geçersiz kılmaları',
    undo: 'Geri alma mevcut',
  },
  messages: {
    filled:
      'Doldurma tamamlandı. Çizilen altıgenler: {created}. Yeniden stil: {restyled}. Gizlenen konumlar: {icons}.',
    revealed: 'Açığa çıkan altıgenler: {count}.',
    revealedPage: 'Sayfadaki her altıgen ortaya çıktı ({count}).',
    confirmReset:
      '"{page}" sayfasındaki tüm altıgenler ({count}) kaldırılsın mı? Gizli konumlar kendi katmanlarına geri döner. Geri Al bunu tersine çeviremez.',
    resetPage: 'Sayfadan kaldırılan altıgenler: {count}.',
    undone:
      'Son doldurma geri alındı. Kaldırılan altıgenler: {removed}. Yeniden biçimlendirilen altıgenler geri yüklendi: {restored}.',
    named: '"{name}" adlı altıgenler: {count}.',
    unnamed: 'İsimler temizlendi: {count}.',
    marked:
      'Mevcut altıgenlerde gizli konumlar: {attached}. Bunları kapsayan bir sonraki dolgu bekleniyor: {pending}.',
    unmarked: 'Artık konum olmayan jetonlar: {count}.',
    placed: '"{name}" adlı gizli yerler: {count}. Nişangâhları GM katmanında.',
    placesRemoved: 'Kaldırılan gizli yerler: {count}.',
    explorersSet: 'Kâşif jetonları: {count}. Açığa çıkan altıgenler: {revealed}.',
    explorersCleared: 'Artık kâşif olmayan jetonlar: {count}.',
    settingChanged: '{setting}, {value} olarak ayarlandı.',
    rescanned:
      'Yeniden tarama tamamlandı. Tutulan: {kept}. Kabul edildi: {adopted}. Yeniden dosyalandı: {moved}. Eksik ve unutulmuş: {dropped}. Etiketler yeniden bağlandı: {labels}. Konum jetonları yeniden bağlandı: {icons}.',
    calibrated:
      'Izgara kalibre edildi (sütun adımı {colStep}px, satır adımı {rowStep}px). Yeniden tarama: {kept} tutuldu, {moved} yeniden dosyalandı, {adopted} kabul edildi.',
    calibrationReset:
      'Kalibrasyon kaldırıldı. Yeniden tarama: {kept} tutuldu, {moved} yeniden dosyalandı, {adopted} kabul edildi.',
    journalRebuilt: '"{help}" ve "{deck}" broşürleri yeniden oluşturuldu.',
    migrated:
      "Hexploration 1.x altıgen haritalarınız yükseltildi. Bu oyun bir Legacy oyunundan kopyalandıysa, her altıgen harita sayfasında Yeniden Tara'yı çalıştırın.",
    pruned:
      "Artık var olmayan ve unutulan kayıtlı altıgenler: {dropped}. Bu oyun veya sayfa kopyalandıysa, altıgenlerini yeniden bulmak için sayfada Yeniden Tara'yı çalıştırın.",
    readyHint: 'Menü için !hexploration yazın veya "Hexploration - Command Deck" broşürünü açın.',
  },
  warnings: {
    foregroundUnavailable:
      'Bu oyun ön plan katmanında çizimi desteklemediğinden, altıgenler jeton katmanına çizildi.',
    someFailed: 'Çizilemeyen altıgenler: {count}. Ayrıntılar için API konsolunu kontrol edin.',
  },
  errors: {
    noPage: 'Üzerinde çalışılacak sayfa bulunamadı.',
    notHex: 'Bu sayfada altıgen ızgara kullanılmamaktadır.',
    noPolygons: 'Doldurulacak bir veya daha fazla çizilmiş şekli seçin.',
    emptyArea: 'Seçilen alan herhangi bir altıgen merkez içermiyor.',
    tooMany: 'Bu, tek seferde çok fazla altıgen oluşturacaktır ({count}).',
    nothingToConceal: 'Gizlenecek çizilmiş şekilleri veya jetonları seçin.',
    nothingToReveal: 'Ortaya çıkarmak için altıgenleri, çizilmiş şekilleri veya jetonları seçin.',
    noTokens: 'Önce bir veya daha fazla jeton seçin.',
    noLocations: 'Önce bir veya daha fazla jeton ya da harita iğnesi seçin.',
    noHexes: 'Önce bir veya daha fazla altıgen (veya altıgenlerin üzerinde duran jetonlar) seçin.',
    nothingToUndo: 'Geri alınacak bir dolgu yok.',
    unknownCommand: 'Bilinmeyen komut: {command}',
    unknownSetting: 'Bilinmeyen ayar: {key}',
    unknownPageSetting: 'Sayfa başına ayarlanabilen ayarlar: {keys}',
    invalidValue: '"{value}", {key} için geçerli bir değer değil.',
    calibrateNeedsTokens: 'Altıgen merkezlere tutturulmuş bir veya iki jeton seçin.',
    calibrateFailed: 'Bu jetonlar kalibrasyon için kullanılamaz.',
    unexpected: 'Bir şeyler ters gitti: {message}',
  },
  hints: {
    noPage: 'Üzerinde çalışmak istediğiniz sayfayı açın veya üzerinde bir şey seçin.',
    notHex: "Sayfa Ayarları'nda sayfa ızgarasını Hex (V) veya Hex (H) olarak ayarlayın.",
    noPolygons:
      'Alanın çevresine çokgen, dikdörtgen, elips veya serbest şekil çizin, seçin ve tekrar deneyin.',
    emptyArea: 'Daha büyük bir şekil çizin veya sayfa ızgarası ayarlarını kontrol edin.',
    tooMany: 'Daha küçük bir alanı doldurun veya alanı birkaç şekle bölün.',
    noHexes:
      'Altıgenler ön plan katmanında veya jeton katmanındadır; bunları seçmek için o katmana geçin.',
    unknownCommand: 'Komutları listelemek için !hexploration help yazın.',
    unknownSetting: 'Her ayarı görmek için !hexploration set yazın.',
    calibrateNeedsTokens:
      'Bir altıgenin ortasına bir jeton tutturun ve onu seçin. Altıgen boyutunu da düzeltmek için aynı satırdaki (Hex V) veya sütundaki (Hex H) komşu altıgene tutturulmuş ikinci bir jeton seçin.',
    calibrateFailed:
      'İki jetonun aynı satırda (Hex V) veya aynı sütunda (Hex H) ve en az bir altıgen aralıkla olması gerekir.',
    unexpected: 'Ayrıntılar API konsolu günlüğündedir.',
  },
  help: {
    menu: 'Menüyü göster.',
    fill: 'Seçilen çizilen şekilleri altıgenlerle kaplayın.',
    fillInverse: 'Seçilen şekillerin içi hariç tüm sayfayı kaplayın.',
    undo: 'Son doldurmayı, ters doldurmayı veya gizlemeyi geri alın ve kullandığı şekilleri geri yükleyin.',
    reveal:
      'Seçilen altıgenleri ve seçilen şekillerin ve jetonların altındaki altıgenleri açığa çıkarın.',
    revealPage: 'Sayfadaki her altıgeni duyuru yapmadan ortaya çıkarın.',
    conceal: 'Seçilen şekillerin ve jetonların altındaki alanı tekrar altıgenlerle kaplayın.',
    explore: 'Seçilen jetonların etrafını sanki oraya yeni taşınmışlar gibi gösterin.',
    resetPage: 'Sayfadaki her altıgeni kaldırın (önce sorar).',
    name: 'Seçilen altıgenleri veya seçilen jetonların altındaki altıgenleri adlandırın. Temizlemek için adı boş bırakın.',
    mark: 'Seçilen jetonları gizli konumlara dönüştürün.',
    unmark: 'Seçilen jetonların gizli konum olmasını sonlandırın.',
    place:
      'Seçilen altıgenleri (ya da seçilen jetonların veya iğnelerin altındaki altıgenleri) GM katmanında bir nişangâhla işaretlenen gizli yerlere dönüştürün. Kaldırmak için adı boş bırakın.',
    explorer:
      'Seçilen jetonların, neyi temsil ederlerse etsinler altıgenleri açığa çıkarmasını sağlayın: bir ev, araba, gemi ya da grup işareti.',
    explorerOff: 'Seçilen jetonlar artık kâşif olmaz.',
    set: 'Bir ayarı değiştirin veya tüm ayarları gösterin.',
    pageSet: 'Yalnızca geçerli sayfadaki bir açığa çıkarma ayarını geçersiz kılın.',
    pageClear: 'Geçerli sayfanın geçersiz kılmalarını kaldırın.',
    rescan:
      'Sayfanın altıgen listesini yeniden oluşturun; örneğin bir sayfayı veya oyunu kopyaladıktan sonra.',
    calibrate:
      'Altıgen ızgarayı, altıgen merkezlerine tutturulmuş bir veya iki seçilmiş jetonla hizalayın.',
    calibrateReset: 'Geçerli sayfanın kalibrasyonunu kaldırın.',
    status: "Hexploration'ın geçerli sayfa hakkında bildiklerini gösterin.",
    journal: 'Yardım ve Command Deck broşürlerini yeniden oluşturun.',
    help: 'Bu listeyi göster.',
    handout: 'Talimatların tamamı "{name}" broşüründe yer almaktadır.',
  },
  deck: {
    drawDesc:
      "Bir alanın çevresine şekiller çizin, onları seçin ve Doldur'a tıklayın. Doldurmayı Geri Al, son doldurmayı geri alır.",
    revealDesc:
      'Altıgenleri, şekilleri veya jetonları açığa çıkarmak ya da yeniden örtmek için seçin. Keşfet, seçili jetonların çevresini sanki oraya yeni gitmişler gibi açığa çıkarır.',
    locationsDesc:
      'Jetonları altıgenlerin altında konum olarak gizlemek için seçin. Bir altıgeni adlandırmak için altıgenleri veya jetonları seçin.',
    placesDesc:
      'Jetonları veya iğneleri konum olarak gizlemek için seçin; GM nişangâhlı bir gizli yer için altıgenleri seçin; kâşif yapmak için bir ev ya da gemi jetonu seçin.',
    toolsDesc:
      'Ayarlar, sayfa geçersiz kılmaları, durum, kopyalanan sayfaları yeniden tarama ve ızgarayı kalibre etme.',
    footer: 'Talimatların tamamı için "{help}" broşürüne bakın.',
  },
  handout: {
    versionLabel: 'Sürüm',
    subtitle: 'Roll20 için altıgen altıgen keşif',
    footer: 'Tek tıklamayla kontroller için "{deck}" broşürünü kullanın.',
    overview: {
      heading: 'Genel Bakış',
      body: 'Hexploration, bir altıgen haritayı opak altıgenlerle kaplar. Grup ilerledikçe içinden geçtiği altıgenler (ve isterseniz çevresindeki altıgenler) kaldırılır; böylece harita altıgen altıgen ortaya çıkar. Gizli konumlar altıgenlerin altına yerleştirilebilir ve bulunduklarında duyurulur. Jumpgate ve Legacy oyunlarında, her boyuttaki Hex (V) ve Hex (H) ızgaralarında çalışır.',
      demo: "Kısa bir demo izleyin (versiyon 1'den)",
    },
    quickStart: {
      heading: 'Hızlı Başlangıç',
      steps: [
        'Izgarası Hex (V) veya Hex (H) olarak ayarlanmış bir sayfayı açın.',
        'Gizlenecek alanın çevresine bir veya daha fazla şekil (çokgen, dikdörtgen, elips veya serbest çizim) çizin.',
        "Şekilleri seçin ve Command Deck'te Doldur'a tıklayın (veya !hexploration fill yazın). Şekiller altıgenlerle değiştirilir.",
        "İsteğe bağlı: doldurmadan önce önemli yerler için jetonları seçin ve Konumu İşaretle'ye tıklayın. Altıgenlerin altında gizlenirler ve keşfedildiklerinde duyurulurlar.",
        'Bir oyuncu jetonunu taşıyın. İçinden geçtiği her altıgen ve Görüş Mesafesindeki altıgenler ortaya çıkar.',
      ],
    },
    commands: {
      heading: 'Komutlar',
      intro:
        "Bu komutları yalnızca GM'ler kullanabilir. Çoğu seçili nesneler üzerinde çalışır; geri kalanı görüntülediğiniz sayfada çalışır.",
      mods: 'ScriptCards gibi diğer modlar da bu komutları gönderebilir. Yanıtları GM’ye fısıldanır.',
      colCommand: 'Komut',
      colDesc: 'Ne işe yarar',
    },
    revealing: {
      heading: 'Açığa Çıkarma Nasıl Çalışır?',
      points: [
        'Altıgenleri yalnızca jeton katmanındaki jetonlar açığa çıkarır. Hangi jetonların sayılacağını Açığa Çıkaran Jetonlar ayarı belirler: varsayılan olarak oyuncu jetonları; böylece GM haritayı açmadan canavarları hareket ettirebilir.',
        'Bir jeton kapladığı her altıgeni (büyük jetonlar birkaç altıgen kaplar) ve Yol Boyunca Açığa Çıkar açıkken, ara noktalar dahil sürüklendiği rotadaki her altıgeni açığa çıkarır.',
        'Görüş Mesafesi, bu altıgenlerin her birinin çevresindeki altıgenleri en yakından başlayarak açığa çıkarır. Görüş Hattı açıkken, bir altıgen ile jeton arasında örtülü bir altıgen bulunduğu sürece o altıgen açığa çıkmaz. Yakın altıgenler genellikle önce açığa çıktığından, açık arazide Görüş Hattı hiçbir şeyi değiştirmez: yalnızca 2 veya daha fazla Görüş Mesafesi ve Altıgen Açığa Çıkarma Mesafesi ile doldurulmuş arazi gibi örtülü kalan altıgenler olduğunda önem taşır.',
        'Altıgen Açığa Çıkarma Mesafesi, her altıgen doldurulurken ona kaydedilir, bu yüzden doldurmadan önce ayarlayın; sonradan değiştirmek haritada zaten bulunan altıgenleri etkilemez. Bir jeton ne kadar uzağı görürse görsün, altıgenleri açığa çıkarmak için o kadar altıgen mesafede olmalıdır ve 0 ile yalnızca içlerine girilerek açığa çıkarlar. Bir sıradağ için: Altıgen Açığa Çıkarma Mesafesi ayarını 0 yapın, dağları doldurun, ayarı yeniden boşaltın, ardından ötedeki araziyi doldurun. Görüş Mesafesi 3 ve Görüş Hattı açıkken grup çevresindeki açık araziyi görür, ancak dağları ya da arkalarında olanları göremez. Her dağ altıgeni, bir jeton içine girdiğinde açığa çıkar.',
        "Bakış modunda, görüş alanındaki altıgenler kaybolmak yerine yarı saydam olur ve içlerine bir jeton girdiğinde kaldırılır. Bakış durumundaki altıgenler Görüş Hattı'nı engellemez.",
        'Roll20, jeton adlarını, çubuklarını ve auralarını altıgenlerin üzerine çizer. Örtülü Jetonları Gizle açıkken, örtülü bir altıgenin altındaki jetonun oyunculara görünen adı, çubukları ve auraları açığa çıkana kadar kapatılır; böylece gizli canavarlar kendilerini belli etmez. Jeton örtülüyken bunlardan birini açarsanız gizli kalır ve jeton açığa çıktığında açılır.',
        "API, diğer modların yaptığı hareketleri bildirmez. TokenMod hareketleri otomatik olarak algılanır; diğer modlar için jetonları seçip Keşfet'e tıklayın veya kendi modunuzdan Hexploration.revealAround(token) çağırın.",
      ],
    },
    locations: {
      heading: 'Adlandırılmış Altıgenler ve Konumlar',
      points: [
        'Konumu İşaretle, seçilen jetonları gizli konumlara dönüştürür. Zaten altıgen altında olan bir jeton hemen gizlenir; aksi takdirde onu kapsayan bir sonraki dolgu tarafından gizlenir.',
        "Beyaz kule durum işaretçisine sahip jetonlar da, sürüm 1'de olduğu gibi, doldurduğunuzda konum olarak kabul edilir.",
        'Gizli konum jetonları GM katmanına taşınır. Altıgenleri açığa çıktığında adları görünür şekilde kendi katmanlarına (jeton ya da harita katmanı) geri dönerler ve keşifleri duyurulur.',
        "Altıgeni Adlandır, bir altıgene jeton olmadan ad verir. Ad, GM katmanında bir etiket olarak GM'ye gösterilir ve altıgen açığa çıktığında duyurulur. Jumpgate, GM katmanını ön plan katmanının altında çizer; bu nedenle Jumpgate'te etiketler yalnızca Altıgen Katmanı jeton katmanı olarak ayarlandığında görünür.",
        "Keşifleri Duyur, duyuruyu herkesin mi, yalnızca GM'nin mi yoksa hiç kimsenin mi göreceğini seçer. Keşifleri Pingle ayrıca oyuncuların görünümünü konuma taşır.",
      ],
    },
    places: {
      heading: 'İğneler, Alanlar, Gizli Yerler ve Kâşifler',
      points: [
        'Konumu İşaretle harita iğnelerinde de çalışır. Altıgeni kapalıyken iğneyi yalnızca GM görür; altıgen açığa çıktığında iğne yeniden gösterilir ve başlığı duyurulur.',
        'Birden çok altıgeni kaplayan bir konum jetonu, köy ya da orman gibi bir alan konumudur. Bu altıgenlerin hepsinin altına gizlenir ve herhangi birinin açığa çıkması tüm alanı ortaya çıkarır.',
        "Gizli Yer, seçilen altıgenleri adlandırır ve gizli yerlerin nerede olduğunu görebilmeniz için GM katmanında her birinin üzerine kırmızı bir nişangâh çizer. Bir yer bulunduğunda duyurulur, nişangâhı griye döner ve GM için kalır. Adı boş Gizli Yer, bulunmuş olsun ya da olmasın yerleri kaldırır. Ad etiketleri gibi, Jumpgate'te nişangâhlar kapalı altıgenlerin üzerinde yalnızca Altıgen Katmanı jeton katmanına ayarlıyken görünür.",
        'Kâşif, seçilen jetonların neyi temsil ederlerse etsinler ve onları kim kontrol ederse etsin altıgenleri açığa çıkarmasını sağlar; böylece bir karakter jetonu yerine bir ev, araba, gemi ya da grup işareti keşif yapabilir. Kâşifler jeton katmanında ya da harita katmanında olabilir.',
      ],
    },
    settings: {
      heading: 'Ayarlar',
      intro:
        "Ayarları !hexploration set ile (veya Ayarlar düğmesiyle) değiştirin. Altıgen Katmanı, Açığa Çıkaran Jetonlar ve Dil, Mod'un ayarlar sayfasından da ayarlanabilir.",
      colKey: 'Anahtar',
      colName: 'Ayar',
      colDesc: 'Tanım',
      perPage: '(Sayfa başına ayarlanabilir.)',
    },
    jumpgate: {
      heading: 'Jumpgate ve Legacy',
      points: [
        'Hexploration, oyunun hangi motoru kullandığını belirler ve uygun türde şekil çizer. Her iki düzenleyicide çizilen şekiller doldurulabilir.',
        'Altıgen Katmanı Otomatik olarak ayarlandığında altıgenler ön plan katmanında, jetonların üzerine çizilir; böylece oyuncular altında ne olduğunu göremez. Ön plan katmanı kullanılamıyorsa bunun yerine jeton katmanı kullanılır.',
        "Jumpgate matematiksel olarak düzgün altıgenler çizer; bunların şekli Legacy altıgenlerinden biraz farklıdır. Altıgenler sayfanın ızgarasıyla hizalı değilse bir altıgenin merkezine bir jeton tutturun, onu seçin ve Kalibre Et'e tıklayın. Altıgen boyutunu da düzeltmek için aynı satırdaki (Hex V) veya sütundaki (Hex H) komşu altıgenlerde iki jeton seçin.",
        "Bir sayfa veya oyun kopyalandığında altıgenleri yeni kimlikler alır. Onları ad etiketleri ve konum jetonlarıyla birlikte yeniden bulmak için sayfada Yeniden Tara'yı çalıştırın.",
      ],
    },
    upgrading: {
      heading: "Sürüm 1'den yükseltme",
      points: [
        "Sürüm 2'nin artık PathMath, MatrixMath, Vector Math veya HTML Builder'a ihtiyacı yok. Başka bir mod kullanmadığı sürece bunları kaldırabilirsiniz.",
        'Mevcut altıgen haritalar, adlar, konum jetonları ve ayarlar ilk başlangıçta otomatik olarak yükseltilir.',
        'Hexploration_menu makrosu dahil sürüm 1 komutları hâlâ çalışır.',
        "Sürüm 1, bir karakteri temsil eden her jetonun altıgenleri açığa çıkarmasına izin veriyordu. Bu davranışı korumak için Açığa Çıkaran Jetonlar'ı Karakter jetonları olarak ayarlayın.",
      ],
      colV1: 'Sürüm 1 komutu',
      colV2: 'Sürüm 2 komutu',
    },
    troubleshooting: {
      heading: 'Sorun giderme',
      points: [
        'Bir jeton hareket ettiğinde hiçbir şey olmuyor: jetonun jeton katmanında olduğunu ve Açığa Çıkaran Jetonlar ayarına uyduğunu, sayfada da altıgenler bulunduğunu (!hexploration status) kontrol edin.',
        "Altıgenler ızgaradan kaymış: Kalibre Et'i kullanın, ardından haritanın farklı yerlerindeki birkaç altıgeni bir jetonla kontrol edin.",
        "Bir sayfayı veya oyunu kopyaladıktan sonra altıgenler açığa çıkmıyor: sayfada Yeniden Tara'yı çalıştırın.",
        'Doldur, alanda altıgen merkezi olmadığını söylüyor: şeklin en az bir altıgenin merkezini içermesi gerekir.',
        'Başka bir şey için API konsolu günlüğünü kontrol edin ve yardım isterken mesajlarını ekleyin.',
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
      original: 'Orijinal modun yapımcısı',
      maintainer: "Sürüm 2'nin bakımını yapan",
      marketplace: "Ada'nın sanat paketleri Roll20 Marketplace'te",
      support:
        "Bir hata bulursanız veya bir fikriniz varsa Roll20 Mod forumuna gönderin veya GitHub'da bir sorun açın ve API konsolu günlüğündeki tüm mesajları ekleyin.",
    },
  },
};

export default TRANSLATION;
