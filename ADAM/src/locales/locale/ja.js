const TRANSLATION = {
  titles: {
    error: 'エラー',
    noTokenSelected: 'トークン未選択',
    tokenError: 'トークンエラー',
    missingDirection: '方向が未指定',
    invalidDirection: '無効な方向',
    missingState: '状態が未指定',
    invalidState: '無効な状態',
    missingAction: 'アクションが未指定',
    invalidAction: '無効なアクション',
    accessDenied: 'アクセス拒否',
    invalidValue: '無効な値',
    unknownCommand: '不明なコマンド',
    moveError: '移動エラー',
    macroExists: 'マクロが既に存在',
    macroInstalled: 'マクロをインストールしました',
    invalidUsage: '使い方の誤り',
    profileAssigned: 'プロファイルを割り当てました',
    profileRemoved: 'プロファイルを外しました',
    unknownProfile: '不明なプロファイル',
    configuration: '設定',
    settingsReset: '設定のリセット',
    scriptReady: 'Mod 準備完了',
    versionInfo: 'バージョン情報',
    creditsTitle: 'クレジット',
    adamsMenu: 'A.D.A.M. コントロールデッキ',
    adamsHelp: 'A.D.A.M. ヘルプ',
    adamsSettings: 'A.D.A.M. 設定',
    profiles: '設定済みのプロファイル',
    tokenProfile: 'トークンのプロファイル',
    success: '完了',
    langSet: '言語を設定しました',
    langInvalid: '無効な言語',
    profileCreated: 'プロファイルを作成しました',
    profileUpdated: 'プロファイルを更新しました',
    profileDeleted: 'プロファイルを削除しました',
    profileRenamed: 'プロファイル名を変更しました',
    draftSubmitted: '下書きを提出しました',
    draftApproved: '下書きを承認しました',
    draftRejected: '下書きを却下しました',
    pendingDrafts: '承認待ちのプロファイル下書き',
    profileCreationMode: 'プロファイル作成モード',
    draftNotification: 'プロファイル下書きが承認待ち',
    welcome: 'A.D.A.M. へようこそ',
  },
  errors: {
    noTokenSelected:
      'トークンが選択されていません。先にトークンを選択してから、方向ボタンをクリックしてください。',
    noTokenSelectedStill: 'まだトークンが選択されていません。',
    noTokenSelectedPersistent: 'その粘り強さには感服します。まずはトークンを選択してください。',
    tokenNotFound: '選択したトークンが見つかりませんでした。',
    missingDirection:
      '方向を指定してください。例: <code>!adam --move n</code><br><em>方向: n, ne, e, se, s, sw, w, nw</em>',
    invalidDirection:
      '不明な方向: <strong>{value}</strong><br><br>有効な値: n, ne, e, se, s, sw, w, nw (または north、northeast などの完全な名前)',
    missingState: '状態を指定してください。<br>有効な値: {states}',
    invalidState: '不明な状態: <strong>{value}</strong><br><br>有効な値: {states}',
    missingAction:
      'アクションを指定してください。例: help, spellcast, rage, dash, sneak, idle, combat',
    invalidAction: '不明なアクション: <strong>{value}</strong><br><br>使えるアクション: {actions}',
    accessDeniedConfig: '設定を変更できるのは GM だけです。',
    accessDeniedProfileAssign: 'プロファイルを割り当てられるのは GM だけです。',
    accessDeniedProfileRemove: 'プロファイルを外せるのは GM だけです。',
    accessDeniedMacro: 'マクロをインストールできるのは GM だけです。',
    accessDeniedReset: '設定をリセットできるのは GM だけです。',
    unknownCommand:
      '不明なコマンドです。使えるコマンドの一覧は <code>!adam --help</code> で確認してください。',
    moveFailed: '移動できませんでした。',
    gridSizeInvalid: 'グリッドサイズは 10 から 1000 (ピクセル) までの整数で指定してください。',
    moveDistanceInvalid: '移動距離は 1 から 20 (マス) までの整数で指定してください。',
    autoFaceInvalid: '移動時の自動向き変更は on または off で指定してください。',
    humourInvalid: 'ユーモアは on または off で指定してください。',
    langInvalid: '無効な言語です。対応している言語: {locales}',
    profileUsage:
      '使い方: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
    profileAssignUsage: '使い方: <code>!adam --profile assign &lt;profileId&gt;</code>',
    profileUnknown:
      'プロファイル <strong>{id}</strong> は存在しません。使えるプロファイルは <code>!adam --profile list</code> で確認してください。',
    profileUnknownSub:
      '不明なプロファイルのサブコマンド: <strong>{sub}</strong><br><br>有効な値: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
    profileIdInvalid:
      '無効なプロファイル ID: <strong>{id}</strong>。半角英字、数字、ハイフン、アンダースコアだけを使ってください (最大 50 文字)。',
    profileAlreadyExists:
      'プロファイル <strong>{id}</strong> は既に存在します。変更するには <code>!adam --profile edit-side</code> を使うか、先に削除してください。',
    profileNotFound: 'プロファイル <strong>{id}</strong> が見つかりません。',
    profileCreateUsage:
      '使い方: <code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
    profileEditSideUsage:
      '使い方: <code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
    profileRenameUsage:
      '使い方: <code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
    profileDeleteUsage: '使い方: <code>!adam --profile delete &lt;profileId&gt;</code>',
    profileDraftUsage:
      '使い方: <code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
    profileDraftSideUsage:
      '使い方: <code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
    profileDraftNotFound:
      '<strong>{id}</strong> の承認待ちの下書きはありません。<code>!adam --profile draft</code> で提出してください。',
    profileGmOnly: 'プロファイルを作成できるのは GM だけです。',
    profileEditGmOnly: 'このプロファイルを変更できるのは GM だけです。',
    profileDeleteGmOnly: 'このプロファイルを削除できるのは GM だけです。',
    profileGlobalReadOnly:
      'プロファイル <strong>{id}</strong> は共通プロファイルのため、GM だけが変更できます。',
    profileNotOwned:
      'プロファイル <strong>{id}</strong> はあなたのものではないため、変更できません。',
    profileModeRequiresDraft:
      'このゲームでは、プロファイルの作成に GM の承認が必要です。<code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code> で下書きを提出してください。',
    profileAssignNoControl: '個人プロファイルは、自分が操作できるトークンにだけ割り当てられます。',
    profileAssignNotOwned:
      '自分のプロファイルは、自分が操作できるトークンにだけ割り当てられます。プロファイル <strong>{id}</strong> は別のプレイヤーのものです。',
    profileCreationModeInvalid:
      '無効なプロファイル作成モードです。有効な値: gm-only, gm-approved, all-users',
    profileReviewGmOnly: '承認待ちの下書きを確認できるのは GM だけです。',
    profileApproveGmOnly: 'プロファイルの下書きを承認できるのは GM だけです。',
    profileRejectGmOnly: 'プロファイルの下書きを却下できるのは GM だけです。',
    invalidAnimSet: 'アニメーションセットは north または south で指定してください。',
    invalidSideNumber: '面の番号は 1 以上の整数で指定してください。',
    noDrafts: '承認待ちのプロファイル下書きはありません。',
    profileDraftConflict:
      '<strong>{id}</strong> の承認待ちの下書きが既にあり、別のプレイヤーのものです。',
    profileDraftNotGmApproved:
      '下書きを提出できるのは、プロファイル作成モードが <code>gm-approved</code> のときだけです。',
    profileApproveConflict:
      '<strong>{id}</strong> という名前の有効なプロファイルが既に存在します。この下書きを承認する前に、そのプロファイルを削除してください。',
    macroExists: '「<strong>{name}</strong>」という名前のマクロは既に存在します。',
    showReadyMessageInvalid: '読み込み時の準備完了メッセージは on または off で指定してください。',
    simonUnknown:
      'Simon にはそのやり方がわかりません: <em>{command}</em><br><br>こう試してみてください: <code>!simon says move n</code>',
  },
  confirm: {
    facing: '<strong>{token}</strong> は <strong>{direction}</strong> を向きました。',
    stateSet: '<strong>{token}</strong> の状態を <strong>{state}</strong> にしました。',
    actionSet:
      '<strong>{token}</strong> のアクション: <strong>{action}</strong> → 状態: <strong>{state}</strong>。',
    profileAssigned:
      'プロファイル <strong>{id}</strong> を <strong>{token}</strong> に割り当てました。',
    profileRemoved: '<strong>{token}</strong> からプロファイルを外しました。',
    profileCreated: 'プロファイル <strong>{id}</strong> を作成しました。',
    profileSideSet: 'プロファイル <strong>{id}</strong>: {state}/{animSet} → 面 {number}。',
    profileRenamed:
      'プロファイル <strong>{id}</strong> の名前を <strong>{name}</strong> に変更しました。',
    profileDeleted: 'プロファイル <strong>{id}</strong> を削除しました。',
    profileDraftSubmitted:
      'プロファイル <strong>{id}</strong> の下書きを提出しました。GM の承認を待っています。',
    profileDraftApproved:
      'プロファイルの下書き <strong>{id}</strong> を承認し、有効なプロファイルに追加しました。',
    profileDraftRejected: 'プロファイルの下書き <strong>{id}</strong> を却下しました。',
    macroInstalled:
      '共通マクロ「<strong>{name}</strong>」を作成しました。すべてのプレイヤーが使えます。',
    configUpdated: '設定を更新しました。',
    settingsReset: '<strong>設定を初期値に戻しました。</strong>',
    langSet: '言語を {locale} に設定しました。',
  },
  settings: {
    gridSize: 'グリッドサイズ',
    gridSizeDesc: '1 マスあたり {size}px',
    moveDistance: '移動距離',
    moveDistanceDesc: '{squares} マス — 1 回の移動につき {pixels}px',
    autoFace: '移動時に自動で向きを変える',
    humour: 'ユーモア (イースターエッグ)',
    language: '言語',
    profileCreationMode: 'プロファイル作成モード',
    on: 'オン',
    off: 'オフ',
    showReadyMessage: {
      label: '読み込み時に準備完了メッセージを表示',
      desc: 'API サンドボックスが起動するたびに、メニュー・ヘルプ・設定ボタン付きの短いカードを GM にウィスパーで送ります。',
    },
    moreInHelp: 'すべてのコマンドと設定は、ヘルプのハンドアウトに載っています。',
  },
  profiles: {
    none: 'アニメーショントークンのプロファイルは設定されていません。',
    noProfile: '選択したトークンにはプロファイルが割り当てられていません。',
    id: 'プロファイル ID',
    displayName: '表示名',
    mappedStates: '割り当て済みの状態',
    noneValue: '(なし)',
    personal: '個人',
    owner: '所有者',
    submittedBy: '提出者',
    approveHint:
      '承認するには !adam --profile approve &lt;id&gt;、却下するには reject &lt;id&gt; を使います。',
  },
  menu: {
    title: 'A.D.A.M. コントロールデッキ',
    movement: '移動',
    facing: '向き',
    state: '状態',
    stateLabel: '状態',
    facingLabel: '向き',
    profileLabel: 'プロファイル',
    noProfile: 'プロファイルなし',
    help: 'ヘルプ',
    config: '設定',
    states: {
      idle: '待機',
      combat: '戦闘',
      walk: '歩行',
      dash: '早足',
      sneak: '忍び足',
      rage: '激怒',
      spellcasting: '呪文発動',
      help: '援護',
    },
  },
  info: {
    subtitle: 'Animated Direction And Movement',
    versionLabel: 'バージョン',
    updatedLabel: '更新日',
    creditsBody:
      'A.D.A.M.<br>Animated Direction And Movement<br><br>SIMON 搭載。<br>断じて Simon という名前ではありません。',
    ready: 'MOD 準備完了',
  },
  buttons: {
    menu: 'メニュー',
    help: 'ヘルプ',
    settings: '設定',
    hideReady: '読み込み時に隠す',
    installMacro: 'マクロをインストール',
    helpHandout: 'ヘルプのハンドアウトを開く',
  },
  ready: {
    body: '<strong>A.D.A.M. {version}</strong> の準備ができました。',
    hint: 'API サンドボックスが起動するたびに短い準備完了カードを表示するには、設定で「{setting}」をオンにしてください。',
  },
  welcome: {
    body: '<strong>A.D.A.M. {version}</strong> の準備ができました。トークンを選択してメニューを開くと、移動、向きの変更、アニメーションができます。プレイヤー用に ADAM-Menu マクロをインストールすることもできます。',
  },
  handout: {
    intro:
      'A.D.A.M. は、チャットコマンド、コントロールデッキのメニュー、または自分のジャーナル項目に置いたボタンで、トークンを移動、回転、アニメーションさせます。',
    commands: {
      heading: 'コマンド',
      note: 'コマンドは表示どおりに入力してください。コマンドの単語は、どの言語でも英語のままです。',
      colCommand: 'コマンド',
      colDescription: '機能',
    },
    settings: {
      heading: '設定',
      body: '設定を変更できるのは GM だけです。ほとんどの設定は Mod のワンクリック設定でも変更できます。',
      colSetting: '設定',
      colCommand: 'コマンド',
      colDefault: '初期値',
    },
    languages: {
      heading: '言語',
      body: '!adam --config language <code> で言語を選びます。',
      switch: 'コードをクリックすると、その言語に切り替わります。',
      colCode: 'コード',
      colName: '言語',
      colNative: '現地語での名前',
    },
  },
  names: {
    token: 'トークン',
    unknownToken: '不明なトークン',
  },
  reference: {
    movement: {
      title: '移動',
      note: '方向: {directions} (または north、northeast などの完全な名前)',
      move: '選択したトークンを 1 歩移動させます。',
    },
    facing: {
      title: '向き',
      face: 'トークンを移動させずに向きだけを変えます。',
    },
    state: {
      title: '状態',
      note: '状態: {states}',
      state: 'トークンの移動やアクションの状態を設定します。',
      action: '<code>--state</code> の別名です。spellcast と mage-hand も使えます。',
    },
    menu: {
      title: 'メニュー',
      menu: '選択したトークンの A.D.A.M. コントロールデッキを開きます。',
    },
    config: {
      title: '設定 (GM)',
      show: '現在の設定を表示します。',
      gridSize: 'グリッド 1 マスあたりのピクセル数 (初期値: 70)。',
      moveDistance: '1 回の移動で進むマス数 (初期値: 1)。',
      autoFace: '移動したときにトークンの向きを変えます (初期値: on)。',
      humour: 'イースターエッグの返答 (初期値: on)。',
      language: 'メッセージの言語 (例: fr、de、ja)。',
      profileCreationMode: 'プロファイルを作成できる人: gm-only (初期値)、gm-approved、all-users。',
      reset: 'すべての設定を初期値に戻します。',
    },
    profiles: {
      title: 'アニメーショントークンのプロファイル',
      note: 'プロファイルは、トークンの状態と向きを、ローラブルテーブルトークンの面に結び付けます。',
      list: 'すべてのプロファイルを一覧表示します。',
      show: '選択したトークンのプロファイルを表示します。',
      create: '空のプロファイルを新しく作成します。',
      editSide: '状態と向きごとに表示する面を選びます。',
      rename: 'プロファイルの名前を変更します。',
      delete: 'プロファイルを削除します。',
      assign: '選択したトークンにプロファイルを割り当てます。',
      remove: '選択したトークンからプロファイルを外します。',
    },
    drafts: {
      title: 'GM の承認を受ける下書き',
      draft: 'プロファイルの下書きを GM の確認に回します。',
      draftSide: '下書きで、状態と向きごとに表示する面を選びます。',
      review: '確認待ちの下書きを一覧表示します (GM のみ)。',
      approve: '下書きを承認します (GM のみ)。',
      reject: '下書きを却下します (GM のみ)。',
    },
    info: {
      title: '情報',
      version: 'バージョンを表示します。',
      credits: 'クレジットを表示します。',
      help: 'このヘルプを表示します。',
      installMacro: 'ADAM-Menu マクロをインストールします (GM のみ)。',
    },
    simon: {
      title: 'イースターエッグの別名',
      move: '<code>{command} --move</code> と同じです。',
      state: '<code>{command} --state</code> と同じです。',
      face: '<code>{command} --face</code> と同じです。',
      action: '<code>{command} --action</code> と同じです。',
    },
    journal: {
      title: 'ジャーナルに置くコントロールパネル',
      note: '自分のジャーナル項目にボタンを置くと、コントロールパネルを作れます。例:',
      moveN: '北へ移動します。',
      moveNw: '北西へ移動します。',
      menu: 'コントロールデッキを開きます。',
    },
  },
};

export default TRANSLATION;
