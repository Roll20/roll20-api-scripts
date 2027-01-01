// Turkish text for SmartAoE (translated from en-US).
const TRANSLATION = {
  titles: {
    menu: 'SmartAoE',
    settings: 'SmartAoE Ayarları',
    spells: 'Büyü Şablonları',
    spell: '{name}',
    macro: 'Büyü Şablonları Makrosu',
    evasion: 'Sıyrılma',
    removed: '0 HP’deki token’lar',
  },
  welcome: {
    body: '**SmartAoE {version}** hazır. Büyücünün token’ını seçip bir büyü şablonuna tıklayın ya da tüm seçenekler için Yardım belgesini açın.',
  },
  ready: {
    body: '**SmartAoE {version}** hazır.',
    hint: 'API sandbox her başladığında Mod’un hazır olduğunu bildiren kısa bir kart görmek için Ayarlar’da "{setting}" seçeneğini açın.',
  },
  buttons: {
    menu: 'Menü',
    help: 'Yardım',
    settings: 'Ayarlar',
    hideReady: 'Yüklemede gizle',
    spells: 'Büyü şablonları',
    generator: 'Şekiller menüsü',
    macro: 'Makro oluştur',
    clearCache: 'AoE bağlantılarını unut',
    allBooks: 'Tümü',
    rules2014: '2014 listesi',
    rules2024: '2024 listesi',
    applyAll: 'Tümünü uygula',
    apply: 'Uygula',
    undo: 'Geri al',
    undoAll: 'Tümünü geri al',
    delete: 'Sil',
    deleteAll: 'Tümünü sil',
    bringBack: 'Geri getir',
    bringAllBack: 'Tümünü geri getir',
    evasion: 'Sıyrılma',
    giveBackSlot: 'Yuvayı geri ver',
    giveBack: 'Geri ver',
  },
  values: {
    on: 'Açık',
    off: 'Kapalı',
    none: 'Yok',
  },
  menu: {
    body: 'Önce büyücünün token’ını seçin, sonra ne çizeceğinizi belirleyin.',
    tools: 'Araçlar',
    clearConfirm: 'Tüm AoE bağlantılarını unutmak için YES yazın',
  },
  shapesMenu: {
    body: 'Önce büyücünün token’ını seçin, ardından bir şekil ve boyut seçin.',
    atRange: 'Menzilde',
    fromCaster: 'Büyücüden',
    square: 'Kare / küp',
    circle: 'Daire / küre',
    pfCircle: 'PF daire / küre',
    line: 'Çizgi',
    cone: 'Koni (açıyı sorar)',
    cone5e: '5e koni',
    conePF: 'PF koni',
    variable: 'Serbest',
    size: '{size} ft',
  },
  settings: {
    language: {
      label: 'Dil',
      desc: 'Menüler, mesajlar, sohbet kartları ve Yardım belgesi için dil.',
    },
    spellRules: {
      label: 'Büyü kuralları',
      desc: 'Büyü şablonlarının hangi Player’s Handbook’u izlediği: büyü listesi, değişen boyutlar ve ızgara kuralı (2024: bir kare en az yarısı kaplandığında sayılır; 2014: bu kural yalnızca dairesel alanlarda).',
      options: {
        2014: '2014 kuralları',
        2024: '2024 kuralları',
      },
    },
    spellSlots: {
      label: 'Büyü yuvaları',
      desc: 'Şablon menüsünden bir büyü seçildiğinde hangi büyü yuvasının harcanacağını sorar ve bunu büyücünün sayfasında işaretler (D&D 5e sayfaları). “Yuva yok” hiçbir şey harcamaz. Yazılan bir komut yalnızca --slot ile yuva harcar.',
    },
    showReadyMessage: {
      label: 'Yüklemede hazır mesajını göster',
      desc: 'API sandbox her başladığında GM’e Menü, Yardım ve Ayarlar düğmeleri olan kısa bir kart fısıldar.',
    },
    controlTokColor: {
      label: 'Kontrol token’ı rengi',
      desc: 'SmartAoE’nin kendi kontrol token’ının (nişangâh) rengi; haritalar ve alanlar üzerinde belli olmasını sağlar. Varsayılan, AoEControlToken karakterinin kendi görselini korur.',
      options: {
        default: 'Varsayılan',
        red: 'Kırmızı',
        blue: 'Mavi',
        cyan: 'Camgöbeği',
        green: 'Yeşil',
        yellow: 'Sarı',
        orange: 'Turuncu',
        purple: 'Mor',
        pink: 'Pembe',
        white: 'Beyaz',
        black: 'Siyah',
      },
    },
    aoeLayer: {
      label: 'AoE katmanı',
      desc: 'Alanların çizildiği katman. Otomatik, Jumpgate oyunlarında kareler token’ları örtmesin diye harita katmanıdır, Legacy oyunlarında ise token katmanıdır. Ön plan (yalnızca Jumpgate) token’ların üstündedir. Roll20, altında kendi token’ı olan herkes için onu soluklaştırır.',
      options: {
        auto: 'Otomatik',
        map: 'Harita',
        tokens: 'Token’lar',
        foreground: 'Ön plan',
      },
    },
    resultsTo: {
      label: 'Sonuçları kim görür',
      desc: 'Kurtarma zarlarını, hasarı ve Uygula düğmelerini içeren sonuç kartını kimin göreceği. Bunların hepsini oyunculardan gizlemek için "Yalnızca GM" seçeneğini seçin; oyuncular kartın düğmelerini de kullanamaz. --whisperAll bunu tek bir AoE için belirler.',
      options: {
        everyone: 'Herkes',
        caster: 'Büyücünün oyuncusu',
        gm: 'Yalnızca GM',
      },
    },
    damageTo: {
      label: 'Hasar kime uygulansın',
      desc: '“Tümünü uygula” ve --autoApply kimin can puanını değiştirsin; hem hasar hem iyileştirme için geçerlidir. “Yalnızca NPC’ler” seçiliyken oyuncu karakterleri yine kurtarma zarı atar ve işaretlerini alır, ancak hasarları kendi “Uygula” düğmesini bekler; böylece oyuncular hasarı kendileri düşebilir. --damageTo bunu tek bir AoE için belirler.',
      options: {
        everyone: 'Herkes',
        npcs: 'Yalnızca NPC’ler',
      },
    },
    useTokenMod: {
      label: 'TokenMod ile hasar',
      desc: 'Hasarı, iyileştirmeyi ve işaretçileri bir !token-mod komutuyla uygular; böylece yalnızca TokenMod’u dinleyen Mod’lar da görür, örneğin ScriptCards’ın change:graphic tetikleyicisi. TokenMod Mod’unu gerektirir. Gerekmiyorsa kapalı bırakın.',
    },
    defaultParameters: {
      label: 'Varsayılan parametreler',
      hint: 'temizlemek için none yazın',
      desc: 'Her büyü şablonuna ve şekiller menüsündeki her düğmeye eklenen parametreler, örneğin --aoeLayer|map. Şablonun kendi parametrelerinin yerine geçerler; bir komutta yazdığınız parametreler ise bunların yerine geçer.',
    },
  },
  spells: {
    intro:
      'Büyücünün token’ını seçin, sonra bir büyüye tıklayın. ⟳ işaretli büyüler bir süre devam eder: bir yaratık için Trigger-Target ile tetikleyin.',
    listFor: 'Gösterilen: {list}.',
    lists: {
      2014: '2014 Player’s Handbook ve Tasha’s',
      2024: '2024 Player’s Handbook ve Tasha’s',
      all: 'tüm kitaplar',
    },
    extra: 'Adın ardından --parameters ekleyerek kurtarma zarı, hasar ve işaretçiler ekleyin, örneğin: {example}',
    unknown: '"{name}" adında bir büyü şablonu yok. Listeyi görmek için büyü şablonları menüsünü açın.',
    macroMade:
      '{macro} makrosu hazır: büyü şablonları menüsünü açar. Göstermek için makroda "In Bar" seçeneğini işaretleyin.',
    macroUpdated: '{macro} makrosu güncellendi.',
    shapes: {
      sphere: '{size} ft yarıçap',
      cube: '{size} ft küp',
      cone: '{size} ft koni',
      line: '{size} ft çizgi',
      wideLine: '{size} ft çizgi, {width} ft genişlik',
      emanation: 'büyücünün çevresinde {size} ft',
    },
    books: {
      2014: 'PHB 2014',
      2024: 'PHB 2024',
      tce: 'Tasha’s',
    },
  },
  slots: {
    question: '{name} için büyü yuvası',
    level: 'Seviye {level}',
    slots: 'Seviye {level} yuvaları',
    none: 'Yuva yok',
  },
  evasion: {
    evasion: 'Sıyrılma',
    improved: 'Gelişmiş Sıyrılma',
    none: 'Yok',
    follow: 'Karakterle aynı',
    blocked: '{name} kullanılamıyor: {condition}',
    select: 'Sıyrılma ayarlamak için bir ya da daha fazla token seçin ve bunu yeniden çalıştırın.',
    has: '{name}: {value}',
    fromToken: '{name}: {value} (bu token)',
    fromCharacter: '{name}: {value} (karakterinden)',
    fromMarker: '{name}: {value} (işaretçisinden)',
    character: 'Karakterin tüm token’ları',
    token: 'Yalnızca seçili token’lar',
    marker: 'Token işaretçileri',
    markerNote: 'Bu işaretçilerden birini taşıyan token, işaretçi üzerinde olduğu sürece Sıyrılma özelliğine sahiptir.',
    markerQuery: 'Token işaretçisinin adı',
    markerClear: 'Unut: {marker}',
    rules:
      'Başarılı kurtarmada yarım hasar veren bir AoE’ye karşı Çeviklik (D&D 5e) ve Refleks (Pathfinder 1e) kurtarma zarlarında geçerlidir.',
    noMarker: 'Bu oyunda "{marker}" adında bir token işaretçisi yok.',
    badCommand: 'Kimin Sıyrılma özelliğine sahip olduğunu ayarlamak için Sıyrılma kartındaki düğmeleri kullanın.',
  },
  removed: {
    body: 'Bu token’lar 0 HP’ye düştü. Şimdi harita katmanının en arkasındalar ve siz seçim yapana kadar hiçbir şey silinmez.',
    all: 'Hepsi',
    unnamed: 'Adsız token',
    none: 'Silinmeyi bekleyen token yok.',
    notWaiting: 'Bu token’lar artık beklemiyor: zaten silinmiş ya da geri getirilmişler.',
    deleted: 'Silindi: {names}',
    restored: 'Geri getirildi: {names}',
  },
  messages: {
    noForeground: 'Ön plan katmanı yalnızca Jumpgate oyunlarında vardır, bu yüzden AoE’ler harita katmanına çizilir.',
    helpLink: 'SmartAoE yardım belgesini aç',
    helpMissing: 'Yardım belgesi oluşturulamadı; API konsoluna bakın.',
    cacheCleared:
      'SmartAoE önbelleği temizlendi ve tüm AoE’lerin bağlantısı kaldırıldı. Haritada kalan AoE’lerin elle silinmesi gerekir.',
    characterMade:
      'SmartAoE, kontrol token’ı olarak kullanılmak üzere {name} karakterini (varsayılan token ve yeteneklerle) oluşturdu.',
    macroMade:
      'SmartAoE, {name} koleksiyon makrosunu oluşturdu. Seçeneklerini oyun sisteminize göre kısaltmak isteyebilirsiniz.',
    macroFailed: 'SmartAoE, {name} koleksiyon makrosunu oluşturamadı.',
    damageApplied: '{name} hedefine {amount} hasar uygulandı',
    healed: '{name}, {amount} can puanı iyileştirildi',
    healedMax: '{name}, {amount} can puanı iyileştirildi (en yüksek değerde)',
    undone: '{name} için geri alındı',
    tokenGone: '{name} artık haritada değil',
    alreadyApplied: 'Bu zaten uygulandı. Yeniden uygulamak için önce Geri al düğmesini kullanın.',
    nothingToUndo: 'Orada geri alınacak bir şey kalmadı.',
    damageSet: '{name}: {amount} hasar, uygulanmaya hazır',
    heldDamage: '{name}: {amount} hasar, uygulanmadı (oyuncu karakteri)',
    heldHealing: '{name}: {amount} iyileştirme, uygulanmadı (oyuncu karakteri)',
    leftOut: '{name}, Tümünü uygula dışında bırakıldı',
    resourceSpentUp: '{alias}: {cost} kullanıldı. Şu an {limit} içinden {value} kullanıldı.',
    resourceSpentDown: '{alias} {cost} kadar azaldı. Güncel değer = {value}',
    notTriggered: '{alias}: tetiklenmeden kaldırılan bir alan için {cost} harcandı.',
    gaveBack: '{alias}: {cost} geri verildi.',
    nothingToGiveBack: '{alias}: geri verilecek bir şey yok, çünkü artık harcanmış olan yok.',
    coneWidth: 'Koni genişliği hesaplanamadı, bu yüzden 90° koni kullanılıyor.',
    coneFloat:
      'Bir koni büyücüden başlar ve yüzen olamaz, bu yüzden 90° koni kullanılıyor. D&D 5e konisi için --aoeType|5econe kullanın.',
    playerColour: '{key} için oyuncu rengi kullanılamadı, bu yüzden varsayılan renk kullanılıyor.',
    gridlessUnits:
      'Izgarasız haritada "u" birimi: yarıçap piksel olarak hesaplanır ve büyük olasılıkla beklenenden çok daha küçük olur.',
    moveFirst: 'Tetiklemeden önce alanı çizmek için AoE’nin kontrol token’ını hareket ettirin.',
  },
  errors: {
    gmOnly: 'Bunu yalnızca GM yapabilir.',
    badSetting: '"{value}", {key} ayarı için geçerli bir değer değil.',
    badSettingHint: 'Ayarlar’ı açın ve listeden bir değer seçin.',
    casterOnly: 'Bunu yalnızca GM ve bu AoE’yi yapan oyuncu yapabilir.',
    cardGone: 'Bu kart kullanılamayacak kadar eski. SmartAoE son {count} kartın sonuçlarını saklar.',
    undoFirst: '{name} için hasar zaten uygulandı. Değiştirmeden önce geri alın.',
    damageNumber:
      '"{value}" bir tam sayı değil. Hasarı, iyileştirmek için eksi bir sayı ya da hedefi dışarıda bırakmak için x yazın.',
    defaultRolls:
      'Varsayılan parametreler satır içi zar içeremez, çünkü bu zarlar yalnızca bir kez atılır. Zarı [[8d6]] yerine <<8d6>> olarak yazın.',
    noShape: 'Bu bir şekil değil. Şekiller menüsünden birini seçin.',
    imageShape: 'Yalnızca daireler ve kareler resim gösterebilir. Diğer şekillerde --aoeImage kullanmayın.',
    imageSource:
      'Roll20 bu resmi kullanamıyor. --aoeImage için Roll20 kitaplığınızdaki bir resmin https://files.d20.io/images/ ile başlayan adresi gerekir.',
    saveType: 'Bilinmeyen --saveType değeri. dex, ref ya da other kullanın.',
    selectToken: 'Devam etmek için bir token seçin ya da bir token kimliği (id) verin.',
    selectCaster: 'Büyücünün token’ını seçin ya da kimliğini --selectedID ile verin.',
    selectTokenToPing: 'Ping atmak için bir token seçin ya da token kimliğini verin.',
    selectTokenToRotate: 'Devam etmek için bir token seçin.',
    selectControlToken: 'Tetiklemek için bir AoE kontrol token’ı (ya da büyücüsünü) seçin veya token kimliğini verin.',
    notAnAoE: 'Bu token bir SmartAoE’nin parçası değil. Bir AoE kontrol token’ı (ya da büyücüsünü) seçin.',
    noToken: '{id} kimlikli bir token yok.',
    noTokenMaybeDeleted: '{id} kimlikli bir token yok. Silinmiş olabilir ya da kimlik yanlış olabilir.',
    apiNeedsIds: 'SmartAoE başka bir Mod tarafından çağrıldığında hem --selectedID hem de --playerID verilmelidir.',
    apiNoPlayer:
      'AoE oluşturulmadı: başka bir Mod’un --playerID olarak verdiği "{id}" kimliğine sahip bir oyuncu yok. Atışı bir oyuncu değil de bir Mod yaptıysa CRL’nin {sample} değeri boş olur.',
    alreadyPlaced: 'Bu düğme artık kullanılamıyor: bu atışın AoE’si zaten yerleştirildi.',
    once: '--once için her atışta yeni olan bir kimlik (id) gerekir, örneğin CRL 2.4.0 veya sonraki sürümlerdeki {sample}.',
    noOrigin:
      '--selectedID ile büyücü bulunamadı. Bir karakter kimliği verildiyse oyuncu şeridinin hangi sayfada olduğunu kontrol edin.',
    manyTokens: '{name}: sayfada {count} token var. Büyüyü yapanı seçin, sonra yeniden deneyin.',
    saveDC:
      '--dc boş, 0 ya da sayı değil, bu yüzden kurtarma zarı atılamıyor. Bir sayı, 13+4 gibi bir toplama işlemi ya da büyücünün karakter sayfasındaki bir değerin adını yazın, örneğin --dc|spell_save_dc.',
    saveDCSheet:
      '{caster} için kurtarma DC’si okunamadı: "{name}" karakter sayfasında yok, boş ya da 0. Bu değere sahip bir büyücü seçin ya da DC’yi sayı olarak yazın.',
    resourceMissing: '"{name}" kaynağı bulunamadı.',
    resourceNotNumber: '{name} için güncel değer bir sayı değil ({value}).',
    resourceLimit: '{alias} için sınır ("{limit}") bulunamadı ya da bir sayı değil{shown}.',
    resourceWrite:
      'Karakter sayfasındaki {alias} ("{name}") güncellenemedi, bu yüzden AoE oluşturulmadı. Sayfa, Mod’ların bunu değiştirmesine izin vermiyor olabilir.',
    giveBackWrite: '{alias} ("{name}") geri verilemedi. Sayfa, Mod’ların bunu değiştirmesine izin vermiyor olabilir.',
    giveBackGone: 'Geri verilecek bir şey yok: zaten geri verildi ya da mesaj çok eski.',
    slotLevel: '{name} için --slot|{level} ile --slot|9 arasını, sorulması için --slot|ask ya da --slot|none yazın.',
    slotNotUsed: '{name} burada büyü yuvası kullanmaz. Başka bir bedel için --resource kullanın.',
    slotGone: 'Bu soru çok eski ya da alanı zaten yerleştirildi. Büyüyü yeniden seçin.',
    noTokenMod:
      '“TokenMod ile hasar” açık ama TokenMod yüklü değil, bu yüzden SmartAoE hasarı kendisi uyguluyor. TokenMod’u yükleyin ya da ayarı kapatın.',
    tokenModSilent:
      'TokenMod yanıt vermedi, bu yüzden SmartAoE hasarı kendisi uyguladı. TokenMod’un çalıştığını denetleyin ya da “TokenMod ile hasar” ayarını kapatın.',
    tokenModLoop:
      '{name} bir dakikada 10’dan fazla değişti; bir tetikleyici kendini tetikliyor olabilir. SmartAoE bunu durdurmak için son değişikliği TokenMod olmadan uyguladı.',
    notEnoughUp: 'Yeterli {alias} yok! Kullanılan {alias} = {limit} içinden {current}, maliyet = {cost}',
    notEnoughDown: 'Yeterli {alias} yok! Güncel {alias} = {current}, maliyet = {cost}',
    createFailed: 'Roll20 AoE çizimini oluşturamadı, bu yüzden AoE oluşturulmadı.',
    offMap: 'Verilen --offset, kontrol token’ını haritanın dışına çıkarır.',
    size: '--size değerini bir dairenin ya da karenin tam genişliği olarak yazın, örneğin --size|5ft. Diğer şekiller için --radius kullanın.',
    selfShape:
      'Yalnızca sabit yarıçaplı yüzen bir daire ya da kare --controlTokName|self kullanabilir (örneğin --radius|15ft ile --aoeType|circle, float).',
    controlTokColor: '--controlTokColor şu renklerden birini ister: {colours}.',
    noControlCharacter: '"{name}" karakteri, varsayılan token’ı ile journal’da bulunmalıdır.',
    noDefaultToken: '"{name}" karakterinin varsayılan token’ı yok, bu yüzden AoE oluşturulamadı.',
    remakeCharacter:
      'En hızlı çözüm, bu karakteri silmek ya da yeniden adlandırmak ve ardından API sandbox’ı yeniden başlatmaktır: SmartAoE, token’ı ve yetenekleriyle yeni bir karakter oluşturur.',
    setDefaultToken:
      'Varsayılan token’ı kendiniz ayarlamak için token’ı haritaya yerleştirip seçin, ardından karakteri düzenleyin ve seçili token’ı varsayılan token olarak ayarlayın.',
    gmToldNoToken:
      'AoE oluşturulamadı: "{name}" karakterinin varsayılan token’ı yok. Sorunun nasıl çözüleceği GM’e bildirildi.',
    noControlSide: 'Kontrol token’ının {side}. yüzü yok ({count} yüzü var).',
    noImage: '{name} varsayılan token’ının resmi bulunamadı. Resmin Roll20 kitaplığınıza yüklenmiş olması gerekir.',
    unexpected: 'Bir şeyler ters gitti: {message}',
    rollsFailed: 'Zarlar işlenirken bir şeyler ters gitti. Roll20’nin yanıtı: {message}',
    jukebox: 'Bu oyunda {name} adında bir jukebox parçası yok.',
    offsetNotNumber: '--offset bir sayı değil. Kare cinsinden --offset|x,y olarak yazın.',
    offsetRange: '--offset çok uzak. Kare cinsinden --offset|x,y olarak yazın (en fazla 50).',
    resourceCost: '--resource maliyeti bir sayı değil ({value}).',
    turnValue: '--turnorder değeri bir sayı değil, bu yüzden 0 kullanılıyor.',
    turnFormula: '--turnorder formülü bir sayı değil, bu yüzden dışarıda bırakılıyor.',
    blockedBy: 'Bilinmeyen --blockedBy değeri. walls, "walls, spread" ya da none kullanın.',
    whisperAll: 'Bilinmeyen --whisperAll değeri. gm, caster ya da everyone kullanın.',
    damageTo: 'Bilinmeyen --damageTo değeri. npcs ya da everyone kullanın.',
    layer: 'Bilinmeyen --aoeLayer değeri. objects, token, gm, map ya da foreground kullanın.',
    ignore: '--ignore değerini --ignore|attributeName,value olarak yazın.',
    unknownParameter: 'Bilinmeyen parametre: --{name}.',
    inlineRoll:
      '{index}. satır içi zarın sonucu yok. Muhtemelen başka bir Mod bu komutu zarları olmadan iletti; SelectManager’ın !forselected komutu bunu yapar. Zarı [[formula]] yerine <<formula>> olarak yazın, örneğin --damageFormula1|<<8d6>>; böylece SmartAoE zarı kendisi atar.',
  },
  card: {
    target: 'Hedef',
    roll: 'Zar',
    passFail: 'G/K?',
    damage: 'Hsr.',
    dmg: 'Hsr:',
    pass: 'G',
    fail: 'K',
    unnamed: 'Hedef_{n}',
    editQuery: '{name} için hasar (x dışarıda bırakır)',
    held: 'Otomatik uygulanmaz',
    editTitle: 'Hasarı değiştirin ya da bu hedefi dışarıda bırakın',
    resistance: 'direnç',
    vulnerability: 'zayıflık',
    immunity: 'bağışıklık',
    savePassed: 'kurtarma başarılı',
    nothingSet:
      'Bu AoE için kurtarma zarı ya da hasar ayarlanmamış, bu yüzden zar atılmadı. Şunlarla ekleyin: --dc, --saveFormula, --damageFormula1.',
  },
  handout: {
    versionLabel: 'Sürüm',
    subtitle: 'Yardım ve Başvuru',
    overview: {
      heading: 'Genel bakış',
      body: 'SmartAoE, ızgaralı haritalarda etki alanları çizer ve hangi karelerin ve yaratıkların içeride olduğuna tutarlı biçimde karar verir. Kurtarma zarları atabilir, hasar uygulayabilir (dirençler, zayıflıklar ve bağışıklıklarla), durum işaretçileri ekleyebilir ve bir sonuç kartı paylaşabilir. Bu belge yalnızca GM içindir ve Mod her yüklendiğinde yeniden oluşturulur.',
    },
    quickStart: {
      heading: 'Hızlı başlangıç',
      steps: [
        'Büyücünün token’ını seçin ve `!smartaoe menu` çalıştırın, sonra bir büyü şablonu seçin (ya da kendi `!smartaoe` makronuzu çalıştırın; `AoEGenerator` makrosu basit şekillerden oluşan bir menü fısıldar).',
        'Nişan almak için kontrol token’ını (nişangâhı) hareket ettirin; koniler ve çizgiler büyücüden ona doğru uzanır.',
        'Kontrol token’ını seçin ve `!smarttrigger` çalıştırın (Trigger-ALL token eylemi). Kurtarma zarları atılır ve bir sonuç kartı paylaşılır.',
        '`--autoApply|true` ile hasar ve işaretçiler hemen uygulanır; aksi halde Tümünü uygula düğmesini ya da karttaki diğer düğmeleri kullanın. Değiştirmek ya da hedefi dışarıda bırakmak için hedefin hasarına tıklayın; bir sonucu geri almak için Geri al düğmesini kullanın.',
        'AoE’yi kaldırmak için kontrol token’ını silin (ya da `--instant|true` kullanın).',
      ],
    },
    spells: {
      heading: 'Büyü şablonları',
      intro:
        '2014 ve 2024 Player’s Handbook’ları ile Tasha’s Cauldron of Everything’deki yaygın alan büyüleri ve saldırıları için hazır şekiller. Yalnızca ad, şekil ve boyut verilir: oyununuzun ihtiyaç duyduğu kurtarma zarını, hasarı ve işaretçileri ek parametre olarak ekleyin. Büyü kuralları ayarı listeyi ve ızgara kuralını seçer.',
      usage: [
        'Menü: `!smartaoe spells` (başka bir liste için `2014`, `2024`, `tce` ya da `all` ekleyin) ya da `!smartaoe spells macro` ile oluşturulan AoESpells makrosu.',
        'Tek büyü: `!smartaoe spell fireball`, ardından kendi parametreleriniz, örneğin `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`.',
        'Büyü yuvaları: büyücünün sayfasından o seviyede bir yuva harcamak için `--slot|3`, sorulması için `--slot|ask` ekleyin. Menüdeki her büyünün sorması için Büyü yuvaları ayarını açın. Cantrip’ler, sınıf özellikleri ve Dragon’s Breath hiç sormaz. 2024 sayfasındaki Pact Magic yuvaları `--slot` veya `--resource` ile harcanamaz: sayfa Mod’lara bunlar için bir ad vermez.',
        'Hiçbir şey eklenmezse sonuç kartı yalnızca alanın içinde kimlerin olduğunu, zarların yerine çizgilerle gösterir.',
        '⟳ işaretli büyüler bir süre kalan bir alan oluşturur: alana giren ya da turuna orada başlayan bir yaratık için Trigger-Target (`!smartquery`) ile tetikleyin. Diğerleri tetiklendikten sonra kaldırılır.',
        'Küpler ve küreler yüzer: yerleştirmek için kontrol token’ını hareket ettirin. Yayılımlar büyücüyle birlikte hareket eder.',
      ],
      colSpell: 'Büyü',
      colShape: 'Şekil',
      colBooks: 'Kitaplar',
      colCommand: 'Komut',
    },
    commands: {
      heading: 'Komutlar',
      colCommand: 'Komut',
      colDesc: 'Açıklama',
      create: 'Seçili token (ya da --selectedID) için bir AoE oluşturur. Aşağıdaki Parametreler’e bakın.',
      menu: 'Menüyü fısıldar: büyü şablonları, şekiller, ayarlar ve yardım.',
      spells:
        'Büyü şablonları menüsünü fısıldar; başka bir liste için 2014, 2024, tce ya da all, AoESpells makrosunu oluşturmak için macro ekleyin.',
      spell: 'Seçili token için tek bir büyü şablonunun AoE’sini oluşturur; ek parametreler ardından eklenir.',
      set: 'Ayarları gösterir ya da birini değiştirir (yalnızca GM).',
      evasion:
        'Hangi karakterlerin, token’ların ya da token işaretçilerinin Sıyrılma veya Gelişmiş Sıyrılma özelliğine sahip olduğunu ayarlar (yalnızca GM).',
      removed: '0 HP’de kaldırılan token’ları silmek ya da geri getirmek üzere listeler (yalnızca GM).',
      help: 'Bu yardım belgesini yeniden oluşturur ve ona bir bağlantı fısıldar.',
      trigger:
        'Seçili kontrol token’ının (ya da kimliği verilenin) AoE’sini içindeki her şey üzerinde tetikler. AoE karelerinden birini seçmek de işe yarar.',
      query:
        'Yalnızca bir token’ın karesiyle çakışan AoE’leri tetikler, örn. tur başı/sonu etkileri için `!smartquery @{target|Choose a Target|token_id}`.',
      rotate: 'Bir koninin başlangıç noktasını büyücünün bir sonraki köşesine ya da kenarına taşır.',
      remove: 'Seçili token’a bağlı tüm AoE’leri ve kontrol token’larını kaldırır.',
      clearCache:
        'Oyunda kayıtlı tüm AoE bağlantılarını unutur (token’lar ve çizimler kalır). Yalnızca bağlantılar bozulduysa kullanın.',
      apply: 'Sonuç kartındaki düğmeler tarafından kullanılır. Normalde elle yazılmaz.',
    },
    params: {
      heading: '!smartaoe parametreleri',
      intro:
        'Parametreler büyük/küçük harfe duyarlı değildir. Evet/hayır seçenekleri true/yes/1 ve false/no/0 kabul eder.',
      colParameter: 'Parametre',
      colValues: 'Değerler',
      colDefault: 'Varsayılan',
      groups: {
        shape: 'Şekil ve yerleşim',
        control: 'Kontrol token’ı ve görünüm',
        saves: 'Kurtarma zarları, hasar ve işaretçiler',
        card: 'Sohbet kartı',
      },
      rows: {
        aoeType: {
          values:
            'line, square, circle, PFcircle, wall, cone[, açı], PFcone, 5econe; kareleri ve daireleri ayırmak için ", float" ekleyin',
          def: 'line',
        },
        radius: { values: 'birimli sayı (30ft, 6u), yalın sayı = piksel ya da variable', def: 'variable' },
        size: {
          values:
            'bir dairenin ya da karenin tam genişliği (5ft, 5 ft’lik bir ızgara karesidir); --radius genişliğin yarısıdır',
          def: 'yok',
        },
        width: { values: 'duvar kalınlığı (yalnızca wall)', def: '1 kare' },
        origin: { values: 'center, nearest ya da "nearest, face"', def: 'center' },
        offset: { values: 'başlangıç noktasının büyücüden x, y kayması, ızgara karesi cinsinden', def: '0, 0' },
        forceIntersection: { values: 'kontrol token’ını ızgara kesişimlerine oturtur', def: 'auto' },
        minArea: { values: 'bir karenin / token’ın kaplanması gereken oranı (0–1)', def: '0.01' },
        instant: { values: 'tetiklendikten sonra kontrol token’ını sil', def: 'false' },
        affectsCaster: { values: 'büyücü de etkilenebilir', def: 'false' },
        blockedBy: {
          values:
            'walls (duvarlarda ve kapalı kapılarda durur), "walls, spread" (köşelerin etrafından da dolanır) ya da none',
          def: 'none',
        },
        aoeLayer: {
          values: 'objects/token, gm, map ya da foreground (map, Jumpgate katman sorununu önler)',
          def: 'ayara göre',
        },
        ids: {
          values: 'büyücü token kimliği / kontrol eden oyuncu kimliği (başka Mod’lardan çağrılar için)',
          def: 'seçim',
        },
        once: {
          values:
            'yalnızca tek bir AoE oluşturmak için kullanılabilen bir kimlik (id); böylece birkaç düğme aynı efekti sunduğunda efekti yalnızca ilk tıklama yerleştirir; CRL her atış için bir tane verir',
          def: 'yok',
        },
        controlTokName: { values: 'varsayılan token’ı kullanılan karakter ya da self', def: 'AoEControlToken' },
        controlTokSize: { values: 'kare cinsinden boyut / çok yüzlü token’ın yüzü', def: '1 / varsayılan' },
        controlTokColor: {
          values:
            'AoEControlToken nişangâhının rengi: default, red, blue, cyan, green, yellow, orange, purple, pink, white, black',
          def: 'ayara göre',
        },
        isDrawing: { values: 'kontrol token’ı çizim bayrağı / ipucu (tooltip) metni', def: 'false / yok' },
        aoeColor: { values: '#RRGGBBAA dolgu / #RRGGBB kontur ya da player', def: '#ff000050 / #ff0000' },
        gridColor: { values: 'ızgara çizgisi rengi (alfa 00 gizler) / dolgusuz kontur', def: '#000000 / false' },
        aoeImage: {
          values:
            'Roll20 kitaplığınızdaki bir resmin adresi; karelerin yerine yaratıkların altında gösterilir (yalnızca daireler ve kareler)',
          def: 'yok',
        },
        fx: { values: 'etkilenen her karede Roll20 efekti <tür>-<renk>', def: 'yok' },
        sounds: { values: 'jukebox parça adları', def: 'yok' },
        turnorder: { values: 'ad, değer, formül, linked', def: 'linked' },
        dc: {
          values:
            'kurtarma DC’si: bir sayı, 13+4 gibi bir toplama işlemi ya da büyücünün karakter sayfasındaki spell_save_dc gibi bir değer',
          def: '0',
        },
        saveFormula: {
          values:
            'adıyla bir kurtarma zarı: 5eSTR, 5eDEX, 5eCON, 5eINT, 5eWIS, 5eCHA (D&D 5e); pf1FORT, pf1REF, pf1WILL (Pathfinder by Roll20 karakter sayfası); pfcFORT, pfcREF, pfcWILL (Pathfinder Community karakter sayfası); pf2FORT, pf2REF, pf2WILL (Pathfinder Second Edition by Roll20 karakter sayfası). Ya da kendi formülünüz: <<…>> ve a{…} her hedef için ayrı atılır, ama [[…]] yalnızca bir kez atılır, bu yüzden bütün hedefler aynı sonucu alır',
          def: 'yok',
        },
        noSave: {
          values:
            'kurtarma zarı yok (--saveFormula yoksa varsayılır) / karakterleri dışarıda bırakmak için attrName, value',
          def: 'false / yok',
        },
        evasion: {
          values:
            'dex, ref ya da other: kendi --saveFormula formülünüzün ne attığı / true ya da false: kurtarma zarı ne olursa olsun Sıyrılma’nın sayılıp sayılmayacağı',
          def: 'kurtarma zarından / auto',
        },
        damageFormula: {
          values:
            'her biri için sayı ya da zar, en çok 10 formül; negatif iyileştirir; her biri tek başına kullanılabilir',
          def: 'yok',
        },
        damageType: { values: 'her formülün hasar türü', def: 'yok' },
        damageSaveRule: { values: 'başarılı kurtarma zarında uygulanacak işlem', def: '*0.5' },
        bar: { values: 'değişecek çubuk(lar), örn. 3,1 / sohbet düğmeleri olmadan uygula', def: '1 / false' },
        damageTo: {
          values:
            'npcs ya da everyone: “Tümünü uygula” ve --autoApply kimin can puanını değiştirsin. npcs ile bir oyuncu karakterinin hasarı kendi “Uygula” düğmesini bekler',
          def: 'ayara göre',
        },
        defences: {
          values:
            'hedefin savunmalarını listeleyen nitelikler; AoE’ler büyülü sayılır, bu yüzden yalnızca büyülü olmayan saldırılara karşı direnilen türler yok sayılır',
          def: 'npc_resistances …',
        },
        rules: { values: 'direnç / zayıflık için işlem (bağışıklık *0)', def: '*0.5 / *2' },
        resource: {
          values:
            'attrName, cost, alias, limit: büyücünün harcadığı bir kaynak (örn. büyü yuvası). 0’a doğru geri sayar ya da bir sınırla (sayı, max ya da nitelik) ona kadar ileri sayar. 2024 sayfasının büyü yuvaları (lvlN_slots_expended) sınır olmadan lvlN_slots_total’a kadar ileri sayar',
          def: 'maliyet 1',
        },
        slot: {
          values:
            'yalnızca !smartaoe spell ile: harcanacak büyü yuvasının seviyesi (3), sorulması için ask ya da none. Alan tetiklenmeden kaldırılırsa yuvanın geri verilmesi önerilir',
          def: 'yok',
        },
        globalDamage: {
          values:
            'true: büyücünün D&D 5e (2014) sayfasında işaretli Global Damage Modifiers değerlerini, örneğin Rage, her birini kendi hasar türüyle ekler. İyileştirme değişmez. 2024 sayfasında bunlar yoktur',
          def: 'false',
        },
        conditions: { values: 'başarısız / başarılı kurtarmada işaretçi(ler) (@# bir sayı ekler)', def: 'yok' },
        zeroHP: {
          values:
            'son çubuk 0’a ulaştığında işaretçi / 0’da token’ı oyun alanından kaldır ve GM’e silmek mi geri getirmek mi istediğini sor',
          def: 'yok / false',
        },
        casterCondition: { values: 'büyücü üzerinde işaretçi ya da "işaretçi, onFail"', def: 'yok' },
        cardText: { values: 'kart başlığı, alt başlıklar ve açıklama (%br% = satır sonu)', def: 'SmartAoE' },
        hideNames: { values: 'hedefleri Hedef_1, Hedef_2… olarak göster', def: 'false' },
        whisper: {
          values:
            'kartın tamamını kim alır: gm (yalnızca GM), true ya da caster (büyücünün oyuncusu), false ya da everyone / true yalnızca sonuçları GM’e fısıldar',
          def: 'ayara göre / false',
        },
        styling: {
          values:
            '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
          def: 'README’ye bakın',
        },
      },
    },
    examples: {
      heading: 'Örnekler',
      oneTarget: 'Inflict Wounds gibi tek hedef: bir karelik alan',
      cube: 'Serbestçe yüzen 20 ft küp',
      cone: 'Büyücünün çevresinde dönen 5e konisi',
      fireball: 'Fireball: DEX kurtarma zarı, yarım hasar, 0 HP işaretçisi',
      extraDamage:
        'Özelliklerden gelen ek hasar, hepsi tek zarda: Acımasız Vuruş, Çılgınlık ve Öfke ile 1d10’luk nefes silahı',
      healing: 'Kurtarma zarı olmadan iyileştirme',
      sheetRoll:
        'Karakter sayfasında atılan hasar zarını kullanma (Customizable Roll Listener Mod’u gerekir): sayfada zar atın, sonra sohbetteki düğmeye tıklayın. Birden fazla token aynı karaktere bağlıysa önce büyücüyü seçin',
    },
    grid: {
      heading: 'Oyun sistemine göre ızgara kuralları',
      intro:
        'Bir AoE’nin hangi karelere ve yaratıklara isabet edeceğini iki ayar belirler: `--minGridArea` (bir karenin sayılması için ne kadarının kaplanması gerektiği) ve `--minTokArea` (bir token’ın ne kadarının sayılan karelerde olması gerektiği). İkisinin de varsayılanı `0.01`’dir, yani neredeyse her çakışma sayılır. Bunları oyununuzun kurallarına göre ayarlayın:',
      colRules: 'Kurallar',
      colSettings: 'Ayarlar',
      rows: [
        [
          'D&D 5e 2024: bir karenin en az yarısını kaplayan alan tüm kareyi etkiler',
          '`--minGridArea|0.5`; koniler için `--aoeType|5econe`',
        ],
        [
          'D&D 5e 2014, DMG: yarım kare kuralı dairesel alanlar (küreler, silindirler) için verilir',
          'Dairelerde `--minGridArea|0.5`; diğer şekillerde varsayılanlar',
        ],
        [
          'D&D 5e 2014, Xanathar’s şablon yöntemi: bir karenin herhangi bir kısmı şablonun altındaysa kare sayılır',
          'Varsayılanlar (`0.01` / `0.01`); koniler için `5econe`',
        ],
        [
          'Pathfinder 1e, D&D 3.5, Starfinder 1e: patlamalar ve koniler bir ızgara kesişiminden başlar, her ikinci çapraz iki kat sayılır ve uzak kenarı alandaysa kare alandadır',
          '`--forceIntersection|1` ile `--aoeType|PFcircle, float` ya da `PFcone` (her karenin en uzak köşesini sınar)',
        ],
        [
          'Pathfinder 2e, Starfinder 2e: patlamalar bir ızgara köşesinden başlar ve hareket gibi ölçülür; bir yaratığın kapladığı alandaki herhangi bir kare alandaysa yaratık etkilenir',
          'Patlamalar için `--forceIntersection|1` ile `PFcircle`, koniler için `PFcone`, çizgiler için `line`; `--minTokArea` değerini `0.01` bırakın. Yayılımlar (bir yaratığın alanının kenarlarından) tam olarak modellenmez: orta boy (Medium) bir yaratığın merkezinden çizilen bir `PFcircle` en yakın sonucu verir',
        ],
        ['Şablonun dokunduğu her yaratığın etkilendiği şablonlar', 'Varsayılanlar (`0.01` / `0.01`)'],
        [
          'Bir kare yalnızca merkezi alandaysa sayılır',
          'Tam karşılığı olan bir ayar yok; daireler için en yakını `--minGridArea|0.5`',
        ],
      ],
      ruling:
        '**Son sözü çizilen kareler söyler.** SmartAoE şeklin her kareyi ne kadar kapladığını hesaplar ve yalnızca sayılan kareleri çizer; böylece hangi kuralı kullanırsanız kullanın gözle değerlendirilecek bir şablon kenarı kalmaz.',
      size: '**Yaratık boyutu.** İsabetler, alanın bir yaratığın ne kadarını kapladığına göre değil, karelere göre belirlenir. Bir token’ın en az `--minTokArea` kadarı sayılan karelerdeyse token etkilenir. Varsayılan `0.01` ile sayılan bir karedeki minik (Tiny) bir yaratık, token’ı ne kadar küçük olursa olsun etkilenir; birden fazla kareye taşan bir token da herhangi bir kısmı sayılan bir karedeyse etkilenir. `--minTokArea` değerini (örn. `0.5`) yalnızca grubunuz bir yaratığın alanının çoğunun içeride olmasını istiyorsa yükseltin.',
      note: 'SmartAoE ızgaralı bir sayfa gerektirir. Bunlar yalnızca rehberdir: kural kitabınıza bakın, çünkü oyun grupları etki alanları için sık sık ev kuralları kullanır.',
    },
    integration: {
      heading: 'Diğer Mod’lar',
      body: 'Mod’lar, SmartAoE’nin token değişikliklerine `SmartAoE.ObserveTokenChange(fn)` ile tepki verebilir ve kullandığı 0 HP işaretçi etiketlerini `SmartAoE.ZeroHPMarkers()` ile okuyabilir. HealthColors ikisini de kullanır. Yalnızca TokenMod’u dinleyen Mod’lar için TokenMod ile hasar ayarını açın. ScriptCards tetikleyicileri için `ScriptCards_Triggers` karakterindeki `listen_to_tokenmod` niteliğinin de `1` olması gerekir.',
    },
    tips: {
      heading: 'İpuçları ve bilinen sınırlamalar',
      rows: [
        [
          'Azalan hasar',
          'Neyin değiştirdiğini görmek için sonuç kartında bir hedefin hasarının üzerine gelin, ör. “32 ateş → 16 (direnç) → 8 (kurtarma başarılı)”.',
        ],
        [
          'Jumpgate katmanları',
          'Jumpgate’te AoE kareleri token’ları örtebilir (bir Roll20 sorunu). `!smartaoe set aoeLayer auto` komutunu çalıştırın ya da `--aoeLayer|map` ekleyin. Kontrol token’ı hep en üstte kalır, böylece onu her zaman taşıyabilirsiniz. “Ön plan” seçiliyken alan görünmüyorsa oyun, bu katmanı çizemeyen Legacy’de açıktır: “Harita” seçin.',
        ],
        [
          'Yavaş yeniden çizim',
          'Kontrol token’ı her hareket ettiğinde tüm kareler yeniden çizilir. Bu, bilgisayarınızda yavaşsa `--outlineOnly|true` ya da `--aoeImage` ile daha az çizin. Her yerde kullanmak için bunu Varsayılan parametreler ayarına ekleyin.',
        ],
        [
          'Bağlı kareler ve daireler',
          '`float` olmadan sabit yarıçaplı kareler ve daireler yalnızca tek karelik büyücülere uyar.',
        ],
        [
          'Çizgi uzunlukları',
          'Çizgiler gerçek mesafeyi kullanır, bu yüzden çaprazlar 5e ızgara sayımından kısadır. Tam sayım için `--radius` vermeyin ve token’ı elle yerleştirin.',
        ],
        [
          'Başka Mod’lardan çağrılma',
          '`--selectedID` ve `--playerID` verin ya da SelectManager’ı kurup bir kez `!smconfig +playerid` çalıştırın.',
        ],
        [
          '!forselected ve satır içi zarlar',
          'SelectManager’ın `!forselected` komutu satır içi zarları düşürür, bu yüzden zarları `[[…]]` yerine `<<…>>` olarak yazın, örn. `--damageFormula1|<<8d6>>`.',
        ],
        [
          '2024 (Beacon) sayfaları',
          'Mod Script Sandbox v1.5 kullanın. Kurtarma zarları, hasar türü nitelikleri, `--ignore` ve `--resource` 2024 sayfasını okur; büyü yuvaları (`lvlN_slots_expended`) `lvlN_slots_total` değerine kadar sayar. Magic Resistance bu addaki bir özellikten gelir. Sayfadaki can puanına (`hp`) bağlı bir çubuğa verilen hasar sayfayı da değiştirir. Can puanı sayfada hiç değiştirilmediyse Roll20 yalnızca çubuğu değiştirir: orada bir kez değiştirin.',
        ],
        [
          'Oyuncu karakteri mi, NPC mi?',
          '“Yalnızca NPC’ler” seçiliyken SmartAoE karakter sayfasına bakar. Bir D&D veya Pathfinder karakteri, sayfası NPC olarak ayarlıysa NPC’dir; 2024 sayfasında meydan okuma derecesi varsa da NPC’dir. Sayfadan anlaşılmıyorsa hiçbir oyuncunun yönetmediği karakter NPC sayılır.',
        ],
        [
          'Varsayılan token yok',
          '`AoEControlToken` karakterinin varsayılan bir token’ı olmalıdır. Bir mesaj token’ın olmadığını söylüyorsa karakteri silin ya da yeniden adlandırın ve API sandbox’ı yeniden başlatın: SmartAoE yenisini oluşturur.',
        ],
        [
          'Eskimiş bağlantılar',
          'AoE’ler haritayla artık eşleşmiyorsa (örn. sayfalar kopyalandıktan sonra) `!smartclearcache` çalıştırın.',
        ],
        [
          'Sohbet düğmelerinde resimler',
          'Roll20, komutunda `/`, `?` ya da `#` karakterlerinin hepsinden önce iki nokta gelen sohbet düğmesinin bağlantısını kaldırır; tıklamak hiçbir şey yapmaz. Resimli bir düğme çalışmıyorsa `https://` kısmını yazmayın: `--aoeImage|files.d20.io/images/…`.',
        ],
      ],
    },
    settings: {
      heading: 'Ayarlar',
      intro: 'Bunları `!smartaoe set` ile ya da API Scripts ekranında Mod’un sayfasından değiştirin.',
      colKey: 'Ayar',
      colName: 'Ad',
      colDesc: 'Açıklama',
    },
    languages: {
      heading: 'Diller',
      body: 'SmartAoE’nin menüleri, mesajları, sohbet kartları ve bu belge bu dillerde gösterilebilir. Büyü adları ve --parameters İngilizce kalır.',
      switch: 'O dile geçmek için bir koda tıklayın.',
      colCode: 'Kod',
      colName: 'Dil',
      colNative: 'Yerel ad',
    },
    credits: {
      heading: 'Emeği geçenler',
      original: 'Özgün yazar:',
      maintainer: 'Bakımını yapan',
    },
    footer: 'Tam belgeler: wiki.roll20.net/SmartAoE',
  },
};

export default TRANSLATION;
