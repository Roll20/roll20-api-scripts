const TRANSLATION = {
  titles: {
    error: 'Hata',
    noTokenSelected: 'Token Seçilmedi',
    tokenError: 'Token Hatası',
    missingDirection: 'Yön Eksik',
    invalidDirection: 'Geçersiz Yön',
    missingState: 'Durum Eksik',
    invalidState: 'Geçersiz Durum',
    missingAction: 'Eylem Eksik',
    invalidAction: 'Geçersiz Eylem',
    accessDenied: 'Erişim Engellendi',
    invalidValue: 'Geçersiz Değer',
    unknownCommand: 'Bilinmeyen Komut',
    moveError: 'Hareket Hatası',
    macroExists: 'Makro Zaten Var',
    macroInstalled: 'Makro Kuruldu',
    invalidUsage: 'Hatalı Kullanım',
    profileAssigned: 'Profil Atandı',
    profileRemoved: 'Profil Kaldırıldı',
    unknownProfile: 'Bilinmeyen Profil',
    configuration: 'Ayarlar',
    settingsReset: 'Ayarlar Sıfırlandı',
    scriptReady: 'Mod Hazır',
    versionInfo: 'Sürüm Bilgisi',
    creditsTitle: 'Emeği Geçenler',
    adamsMenu: 'A.D.A.M. Kontrol Paneli',
    adamsHelp: 'A.D.A.M. Yardımı',
    adamsSettings: 'A.D.A.M. Ayarları',
    profiles: 'Tanımlı Profiller',
    tokenProfile: 'Token Profili',
    success: 'Başarılı',
    langSet: 'Dil Ayarlandı',
    langInvalid: 'Geçersiz Dil',
    profileCreated: 'Profil Oluşturuldu',
    profileUpdated: 'Profil Güncellendi',
    profileDeleted: 'Profil Silindi',
    profileRenamed: 'Profil Yeniden Adlandırıldı',
    draftSubmitted: 'Taslak Gönderildi',
    draftApproved: 'Taslak Onaylandı',
    draftRejected: 'Taslak Reddedildi',
    pendingDrafts: 'Onay Bekleyen Profil Taslakları',
    profileCreationMode: 'Profil Oluşturma Modu',
    draftNotification: 'Onay Bekleyen Profil Taslağı',
    welcome: "A.D.A.M.'a Hoş Geldiniz",
  },
  errors: {
    noTokenSelected:
      'Token seçilmedi. Lütfen önce bir token seçin, ardından bir yön düğmesine tıklayın.',
    noTokenSelectedStill: 'Hâlâ token seçilmedi.',
    noTokenSelectedPersistent: 'Azminize hayran kaldım. Önce bir token seçin.',
    tokenNotFound: 'Seçilen token bulunamadı.',
    missingDirection:
      'Lütfen bir yön belirtin. Örnek: <code>!adam --move n</code><br><em>Yönler: n, ne, e, se, s, sw, w, nw</em>',
    invalidDirection:
      'Bilinmeyen yön: <strong>{value}</strong><br><br>Geçerli değerler: n, ne, e, se, s, sw, w, nw (veya north, northeast gibi tam adlar)',
    missingState: 'Lütfen bir durum belirtin.<br>Geçerli değerler: {states}',
    invalidState: 'Bilinmeyen durum: <strong>{value}</strong><br><br>Geçerli değerler: {states}',
    missingAction:
      'Lütfen bir eylem belirtin. Örnekler: help, spellcast, rage, dash, sneak, idle, combat',
    invalidAction: 'Bilinmeyen eylem: <strong>{value}</strong><br><br>Bilinen eylemler: {actions}',
    accessDeniedConfig: 'Ayarları yalnızca GM değiştirebilir.',
    accessDeniedProfileAssign: 'Profilleri yalnızca GM atayabilir.',
    accessDeniedProfileRemove: 'Profilleri yalnızca GM kaldırabilir.',
    accessDeniedMacro: 'Makroyu yalnızca GM kurabilir.',
    accessDeniedReset: 'Ayarları yalnızca GM sıfırlayabilir.',
    unknownCommand:
      'Bilinmeyen komut. Kullanılabilir komutların listesi için <code>!adam --help</code> yazın.',
    moveFailed: 'Hareket başarısız oldu.',
    gridSizeInvalid: 'Izgara boyutu 10 ile 1000 (piksel) arasında bir tam sayı olmalıdır.',
    moveDistanceInvalid: 'Hareket mesafesi 1 ile 20 (kare) arasında bir tam sayı olmalıdır.',
    autoFaceInvalid: 'Otomatik yönelme değeri on veya off olmalıdır.',
    humourInvalid: 'Mizah değeri on veya off olmalıdır.',
    langInvalid: 'Geçersiz dil. Desteklenen diller: {locales}',
    profileUsage:
      'Kullanım: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
    profileAssignUsage: 'Kullanım: <code>!adam --profile assign &lt;profileId&gt;</code>',
    profileUnknown:
      '<strong>{id}</strong> adlı bir profil yok. Kullanılabilir profilleri görmek için <code>!adam --profile list</code> komutunu kullanın.',
    profileUnknownSub:
      'Bilinmeyen profil alt komutu: <strong>{sub}</strong><br><br>Geçerli değerler: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
    profileIdInvalid:
      'Geçersiz profil kimliği: <strong>{id}</strong>. Yalnızca İngilizce harf, rakam, kısa çizgi ve alt çizgi kullanın (en fazla 50 karakter).',
    profileAlreadyExists:
      '<strong>{id}</strong> profili zaten var. Değiştirmek için <code>!adam --profile edit-side</code> komutunu kullanın ya da önce profili silin.',
    profileNotFound: '<strong>{id}</strong> profili bulunamadı.',
    profileCreateUsage:
      'Kullanım: <code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
    profileEditSideUsage:
      'Kullanım: <code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
    profileRenameUsage:
      'Kullanım: <code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
    profileDeleteUsage: 'Kullanım: <code>!adam --profile delete &lt;profileId&gt;</code>',
    profileDraftUsage:
      'Kullanım: <code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
    profileDraftSideUsage:
      'Kullanım: <code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
    profileDraftNotFound:
      '<strong>{id}</strong> için onay bekleyen taslak bulunamadı. <code>!adam --profile draft</code> komutuyla bir taslak gönderin.',
    profileGmOnly: 'Profilleri yalnızca GM oluşturabilir.',
    profileEditGmOnly: 'Bu profili yalnızca GM değiştirebilir.',
    profileDeleteGmOnly: 'Bu profili yalnızca GM silebilir.',
    profileGlobalReadOnly:
      '<strong>{id}</strong> ortak bir profildir ve yalnızca GM tarafından değiştirilebilir.',
    profileNotOwned:
      '<strong>{id}</strong> profili size ait değil, bu yüzden onu değiştiremezsiniz.',
    profileModeRequiresDraft:
      'Bu oyunda profil oluşturmak GM onayı gerektirir. Taslak göndermek için <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code> komutunu kullanın.',
    profileAssignNoControl:
      'Kişisel profilleri yalnızca kontrol ettiğiniz tokenlere atayabilirsiniz.',
    profileAssignNotOwned:
      'Kendi profillerinizi yalnızca kontrol ettiğiniz tokenlere atayabilirsiniz. <strong>{id}</strong> profili başka bir oyuncuya ait.',
    profileCreationModeInvalid:
      'Geçersiz profil oluşturma modu. Geçerli değerler: gm-only, gm-approved, all-users.',
    profileReviewGmOnly: 'Onay bekleyen taslakları yalnızca GM inceleyebilir.',
    profileApproveGmOnly: 'Profil taslaklarını yalnızca GM onaylayabilir.',
    profileRejectGmOnly: 'Profil taslaklarını yalnızca GM reddedebilir.',
    invalidAnimSet: 'Animasyon seti north veya south olmalıdır.',
    invalidSideNumber: 'Yüz numarası 1 veya daha büyük bir tam sayı olmalıdır.',
    noDrafts: 'Onay bekleyen profil taslağı yok.',
    profileDraftConflict:
      '<strong>{id}</strong> için onay bekleyen bir taslak zaten var ve başka bir oyuncuya ait.',
    profileDraftNotGmApproved:
      'Taslaklar yalnızca profil oluşturma modu <code>gm-approved</code> olduğunda gönderilebilir.',
    profileApproveConflict:
      '<strong>{id}</strong> adlı etkin bir profil zaten var. Bu taslağı onaylamadan önce o profili silin.',
    macroExists: "'<strong>{name}</strong>' adlı bir makro zaten var.",
    showReadyMessageInvalid: 'Hazır mesajını gösterme değeri on veya off olmalıdır.',
    simonUnknown:
      'Simon bunu nasıl yapacağını bilmiyor: <em>{command}</em><br><br>Şunu deneyin: <code>!simon says move n</code>',
  },
  confirm: {
    facing: '<strong>{token}</strong> artık <strong>{direction}</strong> yönüne bakıyor.',
    stateSet: '<strong>{token}</strong> durumu <strong>{state}</strong> olarak ayarlandı.',
    actionSet:
      '<strong>{token}</strong> eylem: <strong>{action}</strong> → durum: <strong>{state}</strong>.',
    profileAssigned: '<strong>{id}</strong> profili <strong>{token}</strong> tokenine atandı.',
    profileRemoved: 'Profil <strong>{token}</strong> tokeninden kaldırıldı.',
    profileCreated: '<strong>{id}</strong> profili oluşturuldu.',
    profileSideSet: '<strong>{id}</strong> profili: {state}/{animSet} → {number}. yüz.',
    profileRenamed: '<strong>{id}</strong> profilinin yeni adı: <strong>{name}</strong>.',
    profileDeleted: '<strong>{id}</strong> profili silindi.',
    profileDraftSubmitted: '<strong>{id}</strong> profil taslağı GM onayına gönderildi.',
    profileDraftApproved:
      '<strong>{id}</strong> profil taslağı onaylandı ve etkin profillere eklendi.',
    profileDraftRejected: '<strong>{id}</strong> profil taslağı reddedildi.',
    macroInstalled:
      "Ortak makro '<strong>{name}</strong>' oluşturuldu ve tüm oyuncular tarafından görülebiliyor.",
    configUpdated: 'Ayarlar güncellendi.',
    settingsReset: '<strong>Tüm ayarlar varsayılan değerlerine döndürüldü.</strong>',
    langSet: 'Dil {locale} olarak ayarlandı.',
  },
  settings: {
    gridSize: 'Izgara Boyutu',
    gridSizeDesc: 'Kare başına {size}px',
    moveDistance: 'Hareket Mesafesi',
    moveDistanceDesc: '{squares} kare — hareket başına {pixels}px',
    autoFace: 'Hareket Ederken Otomatik Yönelme',
    humour: 'Mizah (Sürpriz Yanıtlar)',
    language: 'Dil',
    profileCreationMode: 'Profil Oluşturma Modu',
    on: 'Açık',
    off: 'Kapalı',
    showReadyMessage: {
      label: 'Yüklenirken hazır mesajını göster',
      desc: "API korumalı alanı her başladığında GM'ye Menü, Yardım ve Ayarlar düğmeleri olan kısa bir kart fısıldar.",
    },
    moreInHelp: 'Tüm komutlar ve ayarlar Yardım belgesinde listelenir.',
  },
  profiles: {
    none: 'Tanımlı bir animasyonlu token profili yok.',
    noProfile: 'Seçilen tokene atanmış bir profil yok.',
    id: 'Profil Kimliği',
    displayName: 'Görünen Ad',
    mappedStates: 'Eşlenen Durumlar',
    noneValue: '(yok)',
    personal: 'kişisel',
    owner: 'Sahibi',
    submittedBy: 'gönderen',
    approveHint:
      'Onaylamak için !adam --profile approve &lt;id&gt;, reddetmek için reject &lt;id&gt; kullanın.',
  },
  menu: {
    title: 'A.D.A.M. Kontrol Paneli',
    movement: 'Hareket',
    facing: 'Bakış Yönü',
    state: 'Durum',
    stateLabel: 'Durum',
    facingLabel: 'Bakış Yönü',
    profileLabel: 'Profil',
    noProfile: 'Profil yok',
    help: 'Yardım',
    config: 'Ayarlar',
    states: {
      idle: 'Bekleme',
      combat: 'Savaş',
      walk: 'Yürüme',
      dash: 'Atılma',
      sneak: 'Gizlenme',
      rage: 'Öfke',
      spellcasting: 'Büyü Yapma',
      help: 'Yardım Etme',
    },
  },
  info: {
    subtitle: 'Animated Direction And Movement',
    versionLabel: 'Sürüm',
    updatedLabel: 'Güncelleme',
    creditsBody:
      'A.D.A.M.<br>Animated Direction And Movement<br><br>SIMON ile çalışır.<br>Adı kesinlikle Simon değil.',
    ready: 'MOD HAZIR',
  },
  buttons: {
    menu: 'Menü',
    help: 'Yardım',
    settings: 'Ayarlar',
    hideReady: 'Yüklenirken gizle',
    installMacro: 'Makroyu kur',
    helpHandout: 'Yardım belgesini aç',
  },
  ready: {
    body: '<strong>A.D.A.M. {version}</strong> hazır.',
    hint: 'API korumalı alanı her başladığında kısa bir hazır kartı görmek için Ayarlar\'da "{setting}" seçeneğini açın.',
  },
  welcome: {
    body: '<strong>A.D.A.M. {version}</strong> hazır. Bir tokeni hareket ettirmek, döndürmek ve canlandırmak için onu seçip menüyü açın ya da oyuncularınız için ADAM-Menu makrosunu kurun.',
  },
  handout: {
    intro:
      'A.D.A.M. tokenleri sohbet komutlarıyla, kontrol paneli menüsüyle veya kendi günlük girdilerinizdeki düğmelerle hareket ettirir, döndürür ve canlandırır.',
    commands: {
      heading: 'Komutlar',
      note: 'Komutları tam olarak gösterildiği gibi yazın: komutlardaki sözcükler her dilde İngilizce kalır.',
      colCommand: 'Komut',
      colDescription: 'Ne yapar',
    },
    settings: {
      heading: 'Ayarlar',
      body: "Ayarları yalnızca GM değiştirebilir. Çoğu, Mod'un One-Click seçeneklerinden de ayarlanabilir.",
      colSetting: 'Ayar',
      colCommand: 'Komut',
      colDefault: 'Varsayılan',
    },
    languages: {
      heading: 'Diller',
      body: 'Dili !adam --config language <code> ile seçin.',
      switch: 'O dile geçmek için bir koda tıklayın.',
      colCode: 'Kod',
      colName: 'Dil',
      colNative: 'Kendi dilindeki adı',
    },
  },
  names: {
    token: 'Token',
    unknownToken: 'Bilinmeyen token',
  },
  reference: {
    movement: {
      title: 'Hareket',
      note: 'Yönler: {directions} (veya tam adlar: north, northeast vb.)',
      move: 'Seçili tokeni bir adım hareket ettirir.',
    },
    facing: {
      title: 'Bakış Yönü',
      face: 'Tokeni hareket ettirmeden döndürür.',
    },
    state: {
      title: 'Durum',
      note: 'Durumlar: {states}',
      state: 'Tokenin hareket veya eylem durumunu ayarlar.',
      action:
        '<code>--state</code> için başka bir ad. spellcast ve mage-hand değerlerini de kabul eder.',
    },
    menu: {
      title: 'Menü',
      menu: 'Seçili token için A.D.A.M. kontrol panelini açar.',
    },
    config: {
      title: 'Ayarlar (GM)',
      show: 'Geçerli ayarları gösterir.',
      gridSize: 'Izgara karesi başına piksel (varsayılan: 70).',
      moveDistance: 'Hareket başına kare sayısı (varsayılan: 1).',
      autoFace: 'Token hareket edince onu döndürür (varsayılan: on).',
      humour: 'Sürpriz esprili yanıtlar (varsayılan: on).',
      language: 'Mesajların dili (örneğin fr, de, ja).',
      profileCreationMode:
        'Profilleri kimin oluşturabileceği: gm-only (varsayılan), gm-approved veya all-users.',
      reset: 'Tüm ayarları varsayılan değerlerine döndürür.',
    },
    profiles: {
      title: 'Animasyonlu token profilleri',
      note: 'Profil, bir tokenin durumunu ve bakış yönünü bir rollable table tokeninin yüzlerine bağlar.',
      list: 'Tüm profilleri listeler.',
      show: 'Seçili tokenin profilini gösterir.',
      create: 'Yeni, boş bir profil oluşturur.',
      editSide: 'Bir durum ve bakış yönü için gösterilecek yüzü seçer.',
      rename: 'Bir profili yeniden adlandırır.',
      delete: 'Bir profili siler.',
      assign: 'Seçili tokene bir profil atar.',
      remove: 'Seçili tokenin profilini kaldırır.',
    },
    drafts: {
      title: 'GM onayı için taslaklar',
      draft: 'GM incelesin diye bir profil taslağı gönderir.',
      draftSide: 'Taslakta bir durum ve bakış yönü için gösterilecek yüzü seçer.',
      review: 'İnceleme bekleyen taslakları listeler (yalnızca GM).',
      approve: 'Bir taslağı onaylar (yalnızca GM).',
      reject: 'Bir taslağı reddeder (yalnızca GM).',
    },
    info: {
      title: 'Bilgi',
      version: 'Sürümü gösterir.',
      credits: 'Emeği geçenleri gösterir.',
      help: 'Bu yardımı gösterir.',
      installMacro: 'ADAM-Menu makrosunu kurar (yalnızca GM).',
    },
    simon: {
      title: 'Sürpriz takma ad',
      move: '<code>{command} --move</code> ile aynı.',
      state: '<code>{command} --state</code> ile aynı.',
      face: '<code>{command} --face</code> ile aynı.',
      action: '<code>{command} --action</code> ile aynı.',
    },
    journal: {
      title: 'Günlükte kontrol panelleri',
      note: 'Kontrol panelleri yapmak için kendi günlük girdilerinize düğmeler koyun. Örneğin:',
      moveN: 'Kuzeye hareket et.',
      moveNw: 'Kuzeybatıya hareket et.',
      menu: 'Kontrol panelini aç.',
    },
  },
};

export default TRANSLATION;
