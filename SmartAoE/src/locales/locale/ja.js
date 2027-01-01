// Japanese text for SmartAoE (translated from en-US).
const TRANSLATION = {
  titles: {
    menu: 'SmartAoE',
    settings: 'SmartAoE 設定',
    spells: '呪文テンプレート',
    spell: '{name}',
    macro: '呪文テンプレート・マクロ',
    evasion: '身かわし',
    removed: 'HP 0 のトークン',
  },
  welcome: {
    body: '**SmartAoE {version}** の準備ができました。術者のトークンを選択して呪文テンプレートを選ぶか、ヘルプ・ハンドアウトですべてのオプションを確認してください。',
  },
  ready: {
    body: '**SmartAoE {version}** の準備ができました。',
    hint: 'API サンドボックスの起動時に毎回短い準備完了カードを表示するには、設定で「{setting}」をオンにしてください。',
  },
  buttons: {
    menu: 'メニュー',
    help: 'ヘルプ',
    settings: '設定',
    hideReady: '起動時は非表示',
    spells: '呪文テンプレート',
    generator: '図形メニュー',
    macro: 'マクロを作成',
    clearCache: 'AoEリンクを破棄',
    allBooks: '全書籍',
    rules2014: '2014版',
    rules2024: '2024版',
    applyAll: 'すべて適用',
    apply: '適用',
    undo: '取り消す',
    undoAll: 'すべて取り消す',
    delete: '削除',
    deleteAll: 'すべて削除',
    bringBack: '戻す',
    bringAllBack: 'すべて戻す',
    evasion: '身かわし',
    giveBackSlot: 'スロットを戻す',
    giveBack: '戻す',
  },
  values: {
    on: 'オン',
    off: 'オフ',
    none: 'なし',
  },
  menu: {
    body: 'まず術者のトークンを選択し、それから描くものを選んでください。',
    tools: 'ツール',
    clearConfirm: 'すべての AoE リンクを破棄するには YES と入力してください',
  },
  shapesMenu: {
    body: 'まず術者のトークンを選び、次に形と大きさを選んでください。',
    atRange: '離れた地点に',
    fromCaster: '術者を起点に',
    square: '正方形 / 立方体',
    circle: '円 / 球形',
    pfCircle: 'PF 円 / 球形',
    line: '直線',
    cone: '円錐形（角度を指定）',
    cone5e: '5e 円錐形',
    conePF: 'PF 円錐形',
    variable: '可変',
    size: '{size} ft',
  },
  settings: {
    language: {
      label: '言語',
      desc: 'メニュー、メッセージ、チャット・カード、ヘルプ・ハンドアウトの言語です。',
    },
    spellRules: {
      label: '呪文ルール',
      desc: '呪文テンプレートが従う『プレイヤーズ・ハンドブック』の版です。呪文リスト、変更されたサイズ、グリッドのルールが変わります（2024：マスの半分以上が覆われていればそのマスを数える。2014：そのルールを円形の範囲にだけ使う）。',
      options: {
        2014: '2014 ルール',
        2024: '2024 ルール',
      },
    },
    spellSlots: {
      label: '呪文スロット',
      desc: '呪文テンプレートのメニューで呪文を選んだとき、どの呪文スロットを使うかを尋ね、術者のシートに反映します（D&D 5e のシート）。「スロットなし」は何も消費しません。入力したコマンドは --slot を付けたときだけスロットを消費します。',
    },
    showReadyMessage: {
      label: '起動時に準備完了メッセージを表示',
      desc: 'API サンドボックスの起動時に毎回、メニュー・ヘルプ・設定ボタン付きの短いカードを GM にささやきます。',
    },
    controlTokColor: {
      label: 'コントロール・トークンの色',
      desc: 'SmartAoE のコントロール・トークン（照準）の色です。マップや範囲の上でも見やすくなります。「デフォルト」ではキャラクター AoEControlToken の画像をそのまま使います。',
      options: {
        default: 'デフォルト',
        red: '赤',
        blue: '青',
        cyan: 'シアン',
        green: '緑',
        yellow: '黄',
        orange: 'オレンジ',
        purple: '紫',
        pink: 'ピンク',
        white: '白',
        black: '黒',
      },
    },
    aoeLayer: {
      label: 'AoE のレイヤー',
      desc: '範囲を描くレイヤーです。「自動」は、Jumpgate のゲームではマスがトークンを覆わないようにマップ・レイヤー、Legacy のゲームではトークン・レイヤーになります。「前景」（Jumpgate のみ）はトークンの上に描きます。自分のトークンがその下にある人には、Roll20 が薄く表示します。',
      options: {
        auto: '自動',
        map: 'マップ',
        tokens: 'トークン',
        foreground: '前景',
      },
    },
    resultsTo: {
      label: '結果の送信先',
      desc: 'セーヴ、ダメージ、「適用」ボタンの載った結果カードを誰に見せるかです。「GM のみ」を選ぶと、プレイヤーには何も見えず、カードのボタンも使えません。AoE ごとに変えるには --whisperAll を使います。',
      options: {
        everyone: '全員',
        caster: '術者のプレイヤー',
        gm: 'GM のみ',
      },
    },
    damageTo: {
      label: 'ダメージの適用先',
      desc: '「すべて適用」と --autoApply で誰の HP を変えるか。ダメージにも回復にも使われます。「NPC のみ」では、プレイヤーキャラクターもセーヴを振ってマーカーが付きますが、ダメージは個別の「適用」ボタンを押すまで適用されないので、プレイヤーが自分で引けます。AoE ごとに変えるには --damageTo を使います。',
      options: {
        everyone: '全員',
        npcs: 'NPC のみ',
      },
    },
    useTokenMod: {
      label: 'TokenMod でダメージ適用',
      desc: 'ダメージ、回復、マーカーを !token-mod コマンドで適用し、TokenMod だけを監視する Mod（ScriptCards の change:graphic トリガーなど）にも伝わるようにします。TokenMod の Mod が必要です。不要ならオフのままにしてください。',
    },
    defaultParameters: {
      label: 'デフォルトのパラメーター',
      hint: '消去するには none と入力',
      desc: 'すべての呪文テンプレートと図形メニューのすべてのボタンに加えるパラメーターです（例：--aoeLayer|map）。テンプレート自体のパラメーターより優先されますが、コマンドに入力したパラメーターがあればそちらが優先されます。',
    },
  },
  spells: {
    intro:
      '術者のトークンを選択し、呪文をクリックしてください。⟳ の付いた呪文は持続します。クリーチャーに対しては Trigger-Target で発動させてください。',
    listFor: '表示中：{list}。',
    lists: {
      2014: '2014年版『プレイヤーズ・ハンドブック』と『ターシャの万物の大釜』',
      2024: '2024年版『プレイヤーズ・ハンドブック』と『ターシャの万物の大釜』',
      all: 'すべての書籍',
    },
    extra: '名前の後に --parameters を付けると、セーヴ、ダメージ、マーカーを追加できます。例：{example}',
    unknown: '「{name}」という呪文テンプレートはありません。呪文テンプレート・メニューを開いて一覧を確認してください。',
    macroMade:
      '{macro} マクロの準備ができました。呪文テンプレート・メニューを開きます。マクロの「In Bar」にチェックを入れると表示されます。',
    macroUpdated: '{macro} マクロを更新しました。',
    shapes: {
      sphere: '半径{size}フィート',
      cube: '{size}フィートの立方体',
      cone: '{size}フィートの円錐形',
      line: '長さ{size}フィートの直線',
      wideLine: '長さ{size}フィート、幅{width}フィートの直線',
      emanation: '術者の周囲{size}フィート',
    },
    books: {
      2014: 'PHB 2014',
      2024: 'PHB 2024',
      tce: 'ターシャ',
    },
  },
  slots: {
    question: '{name} の呪文スロット',
    level: 'レベル {level}',
    slots: 'レベル {level} スロット',
    none: 'スロットなし',
  },
  evasion: {
    evasion: '身かわし',
    improved: '身かわし強化',
    none: 'なし',
    follow: 'キャラクターと同じ',
    blocked: '{name}使用不可：{condition}',
    select: 'トークンを 1 つ以上選択してからもう一度実行すると、身かわしを設定できます。',
    has: '{name}：{value}',
    fromToken: '{name}：{value}（このトークン）',
    fromCharacter: '{name}：{value}（キャラクターの設定）',
    fromMarker: '{name}：{value}（マーカーによる）',
    character: 'このキャラクターの全トークン',
    token: '選択したトークンのみ',
    marker: 'トークン・マーカー',
    markerNote: 'これらのマーカーのどれかが付いているトークンは、付いている間、身かわしを持ちます。',
    markerQuery: 'トークン・マーカーの名前',
    markerClear: '{marker} を解除',
    rules:
      'セーヴ成功時にダメージが半減する AoE に対する、【敏捷力】セーヴ（D&D 5e）と反応セーヴ（Pathfinder 1e）で有効です。',
    noMarker: 'このゲームには「{marker}」というトークン・マーカーはありません。',
    badCommand: '誰が身かわしを持つかは、身かわしカードのボタンで設定してください。',
  },
  removed: {
    body: 'これらのトークンは HP が 0 になりました。現在はマップ・レイヤーの最背面にあり、選択するまで何も削除されません。',
    all: 'すべて',
    unnamed: '名前のないトークン',
    none: '削除待ちのトークンはありません。',
    notWaiting: 'それらのトークンはもう削除待ちではありません。すでに削除されたか、戻されています。',
    deleted: '削除しました：{names}',
    restored: '戻しました：{names}',
  },
  messages: {
    noForeground: '前景レイヤーがあるのは Jumpgate のゲームだけなので、AoE は代わりにマップ・レイヤーに描かれます。',
    helpLink: 'SmartAoE ヘルプ・ハンドアウトを開く',
    helpMissing: 'ヘルプ・ハンドアウトを作成できませんでした。API コンソールを確認してください。',
    cacheCleared:
      'SmartAoE のキャッシュを消去し、すべての AoE のリンクを解除しました。マップに残っている AoE は手作業で削除してください。',
    characterMade:
      'SmartAoE はコントロール・トークン用にキャラクター {name}（デフォルト・トークンとアビリティ付き）を作成しました。',
    macroMade:
      'SmartAoE はコレクション・マクロ {name} を作成しました。ゲーム・システムに合わせてオプションを減らすとよいでしょう。',
    macroFailed: 'SmartAoE はコレクション・マクロ {name} を作成できませんでした。',
    damageApplied: '{name} に {amount} ダメージを与えました',
    healed: '{name} を {amount} 回復しました',
    healedMax: '{name} を {amount} 回復しました（最大値）',
    undone: '{name} への適用を取り消しました',
    tokenGone: '{name} はもうマップ上にありません',
    alreadyApplied: 'それはすでに適用されています。もう一度適用するには、先に「取り消す」を使ってください。',
    nothingToUndo: '取り消せるものはもうありません。',
    damageSet: '{name}：{amount} ダメージ（適用待ち）',
    heldDamage: '{name}：{amount} ダメージ（未適用、プレイヤーキャラクター）',
    heldHealing: '{name}：{amount} 回復（未適用、プレイヤーキャラクター）',
    leftOut: '{name} は「すべて適用」の対象から外れます',
    resourceSpentUp: '{alias}：{cost} 使用。現在 {limit} 中 {value} 使用済み。',
    resourceSpentDown: '{alias} が {cost} 減りました。現在の値 = {value}',
    notTriggered: '{alias}：発動前に削除された範囲に {cost} を使っています。',
    gaveBack: '{alias}：{cost} を戻しました。',
    nothingToGiveBack: '{alias}：使用済みのものがもうないため、戻すものはありません。',
    coneWidth: '円錐形の幅を求められなかったため、90°の円錐形を使います。',
    coneFloat:
      '円錐形は術者から始まり、浮動にはできないため、90°の円錐形を使います。D&D 5e の円錐形には --aoeType|5econe を使ってください。',
    playerColour: '{key} にプレイヤーの色を使えなかったため、デフォルトの色を使います。',
    gridlessUnits:
      'グリッドのないマップで単位「u」が使われています。半径はピクセルで計算されるため、予想よりかなり小さくなるでしょう。',
    moveFirst: '発動させる前に、AoE のコントロール・トークンを動かして範囲を描いてください。',
  },
  errors: {
    gmOnly: 'それができるのは GM だけです。',
    badSetting: '「{value}」は設定 {key} の値ではありません。',
    badSettingHint: '設定を開いて、一覧から値を選んでください。',
    casterOnly: 'それができるのは、GM とこの AoE を使ったプレイヤーだけです。',
    cardGone: 'そのカードは古すぎて使えません。SmartAoE が結果を保持するのは直近 {count} 枚のカードです。',
    undoFirst: '{name} へのダメージはすでに適用されています。変更する前に取り消してください。',
    damageNumber:
      '「{value}」は整数ではありません。ダメージの数値を入力してください。回復するには負の数、対象から外すには x を入力します。',
    defaultRolls:
      'デフォルトのパラメーターにインライン・ロールは使えません。一度しかロールされないためです。ロールは [[8d6]] ではなく <<8d6>> と書いてください。',
    noShape: 'それは図形ではありません。図形メニューから選んでください。',
    imageShape: '画像を表示できるのは円と正方形だけです。他の形では --aoeImage を省いてください。',
    imageSource:
      'Roll20 はその画像を使えません。--aoeImage には、Roll20 ライブラリにある画像のアドレス（https://files.d20.io/images/ で始まるもの）が必要です。',
    saveType: '不明な --saveType の値です。dex、ref または other を使ってください。',
    selectToken: '続けるには、トークンを選択するかトークン ID を指定してください。',
    selectCaster: '術者のトークンを選択するか、--selectedID でその ID を指定してください。',
    selectTokenToPing: 'ピンを打つには、トークンを選択するかそのトークン ID を指定してください。',
    selectTokenToRotate: '続けるにはトークンを選択してください。',
    selectControlToken:
      '発動させる AoE コントロール・トークン（またはその術者）を選択するか、そのトークン ID を指定してください。',
    notAnAoE:
      'そのトークンは SmartAoE の一部ではありません。AoE コントロール・トークン（またはその術者）を選択してください。',
    noToken: 'ID {id} のトークンはありません。',
    noTokenMaybeDeleted: 'ID {id} のトークンはありません。削除されたか、ID が間違っている可能性があります。',
    apiNeedsIds: '他の Mod から SmartAoE を呼び出すときは、--selectedID と --playerID の両方を渡す必要があります。',
    apiNoPlayer:
      'AoE は作成されませんでした。別の Mod が --playerID で渡した ID「{id}」のプレイヤーはいません。プレイヤーではなく Mod がロールした場合、CRL の {sample} は空になります。',
    alreadyPlaced: 'このボタンはもう使えません。このロールの AoE はすでに配置されています。',
    once: '--once には、CRL 2.4.0 以降の {sample} のように、ロールごとに新しくなる ID が必要です。',
    noOrigin:
      '--selectedID から術者が見つかりませんでした。キャラクター ID を渡した場合は、プレイヤー・リボンがどのページにあるか確認してください。',
    manyTokens:
      'ページ上に {name} のトークンが {count} 個あります。呪文を発動するトークンを選択してから、もう一度試してください。',
    saveDC:
      '--dc が空欄か 0、または数値ではないため、セーヴをロールできません。数値、13+4 のような足し算、または術者のシートにある値の名前を書いてください（例：--dc|spell_save_dc）。',
    saveDCSheet:
      '{caster} のセーヴ DC を読み取れませんでした。キャラクターシートに「{name}」がないか、空欄または 0 になっています。その値を持つ術者を選ぶか、DC を数値で書いてください。',
    resourceMissing: 'リソース「{name}」が見つかりませんでした。',
    resourceNotNumber: '{name} の現在の値が数値ではありません（{value}）。',
    resourceLimit: '{alias} の上限（「{limit}」）が見つからないか、数値ではありません{shown}。',
    resourceWrite:
      'シートの {alias}（「{name}」）を更新できなかったため、AoE は作成されませんでした。シートが Mod による変更を許可していない可能性があります。',
    giveBackWrite: '{alias}（"{name}"）を戻せませんでした。シートが Mod による変更を許可していない可能性があります。',
    giveBackGone: '戻すものはありません。すでに戻したか、メッセージが古すぎます。',
    slotLevel:
      '{name} には --slot|{level} から --slot|9、尋ねてほしいときは --slot|ask、または --slot|none と書いてください。',
    slotNotUsed: '{name} はここでは呪文スロットを使いません。ほかの消費には --resource を使ってください。',
    slotGone: 'その質問は古すぎるか、範囲がすでに配置されています。もう一度呪文を選んでください。',
    noTokenMod:
      '「TokenMod でダメージ適用」はオンですが、TokenMod がインストールされていないため、SmartAoE が直接ダメージを適用します。TokenMod をインストールするか、この設定をオフにしてください。',
    tokenModSilent:
      'TokenMod から応答がなかったため、SmartAoE が直接ダメージを適用しました。TokenMod が動いているか確認するか、「TokenMod でダメージ適用」をオフにしてください。',
    tokenModLoop:
      '{name} が 1 分間に 10 回を超えて変更されました。トリガーが自分自身を起動している可能性があります。止めるため、SmartAoE は最後の変更を TokenMod を使わずに適用しました。',
    notEnoughUp: '{alias} が足りません！ {alias} 使用済み = {limit} 中 {current}、コスト = {cost}',
    notEnoughDown: '{alias} が足りません！ 現在の {alias} = {current}、コスト = {cost}',
    createFailed: 'Roll20 が AoE の図形を作成できなかったため、AoE は作成されませんでした。',
    offMap: '指定された --offset ではコントロール・トークンがマップの外に出てしまいます。',
    size: '--size には円か正方形の全幅を書いてください（例：--size|5ft）。その他の形には --radius を使います。',
    selfShape:
      '--controlTokName|self を使えるのは、半径が決まった浮動する円か正方形だけです（例：--aoeType|circle, float と --radius|15ft）。',
    controlTokColor: '--controlTokColor には次の色のどれかを指定してください：{colours}。',
    noControlCharacter: 'キャラクター「{name}」がデフォルト・トークン付きでジャーナルにある必要があります。',
    noDefaultToken: 'キャラクター「{name}」にデフォルト・トークンがないため、AoE を作成できませんでした。',
    remakeCharacter:
      '一番早い解決方法は、そのキャラクターを削除するか名前を変えてから、API サンドボックスを再起動することです。SmartAoE がトークンとアビリティ付きの新しいキャラクターを作成します。',
    setDefaultToken:
      '自分でデフォルト・トークンを設定するには、トークンをマップに置いて選択し、キャラクターを編集して、選択したトークンをデフォルト・トークンに設定してください。',
    gmToldNoToken:
      'AoE を作成できませんでした。キャラクター「{name}」にデフォルト・トークンがありません。直し方は GM に伝えてあります。',
    noControlSide: 'コントロール・トークンに面 {side} はありません（面は {count} 個です）。',
    noImage:
      '{name} のデフォルト・トークンの画像が見つかりませんでした。画像は Roll20 ライブラリにアップロードされている必要があります。',
    unexpected: '問題が発生しました：{message}',
    rollsFailed: 'ロールの処理中に問題が発生しました。Roll20 のメッセージ：{message}',
    jukebox: 'このゲームには {name} というジュークボックスのトラックはありません。',
    offsetNotNumber: '--offset が数値ではありません。マス単位で --offset|x,y と書いてください。',
    offsetRange: '--offset が遠すぎます。マス単位で --offset|x,y と書いてください（最大 50）。',
    resourceCost: '--resource のコストが数値ではありません（{value}）。',
    turnValue: '--turnorder の値が数値ではないため、0 を使います。',
    turnFormula: '--turnorder の式が数値ではないため、省略します。',
    blockedBy: '不明な --blockedBy の値です。walls、"walls, spread" または none を使ってください。',
    whisperAll: '不明な --whisperAll の値です。gm、caster または everyone を使ってください。',
    damageTo: '不明な --damageTo の値です。npcs または everyone を使ってください。',
    layer: '不明な --aoeLayer の値です。objects、token、gm、map または foreground を使ってください。',
    ignore: '--ignore は --ignore|attributeName,value の形で書いてください。',
    unknownParameter: '不明なパラメーター：--{name}。',
    inlineRoll:
      'インライン・ロール {index} に結果がありません。SelectManager の !forselected のように、別の Mod がロールなしでこのコマンドを渡した可能性があります。ロールを [[formula]] ではなく <<formula>> と書くと（例：--damageFormula1|<<8d6>>）、SmartAoE が自分でロールします。',
  },
  card: {
    target: '対象',
    roll: '出目',
    passFail: '成/失',
    damage: 'ダメージ',
    dmg: 'ダメージ：',
    pass: '成',
    fail: '失',
    unnamed: '対象_{n}',
    editQuery: '{name} へのダメージ（x で対象から外す）',
    held: '自動では適用されません',
    editTitle: 'ダメージを変更するか、この対象を外す',
    resistance: '抵抗',
    vulnerability: '脆弱性',
    immunity: '完全耐性',
    savePassed: 'セーヴ成功',
    nothingSet:
      'このAoEにはセーヴもダメージも設定されていないため、何もロールされませんでした。--dc, --saveFormula, --damageFormula1 で追加してください。',
  },
  handout: {
    versionLabel: 'バージョン',
    subtitle: 'ヘルプとリファレンス',
    overview: {
      heading: '概要',
      body: 'SmartAoE はグリッドのあるマップに効果範囲を描き、どのマスとクリーチャーが範囲内かを一貫したルールで判定します。セーヴィング・スローのロール、ダメージの適用（抵抗、脆弱性、完全耐性を含む）、状態マーカーの追加、結果カードの投稿ができます。このハンドアウトは GM 専用で、Mod が読み込まれるたびに作り直されます。',
    },
    quickStart: {
      heading: 'クイック・スタート',
      steps: [
        '術者のトークンを選択して `!smartaoe menu` を実行し、呪文テンプレートを選びます（または自作の `!smartaoe` マクロを実行します。`AoEGenerator` マクロは基本図形のメニューをささやきます）。',
        'コントロール・トークン（照準）を動かして狙います。円錐形と直線は術者からその方向へ伸びます。',
        'コントロール・トークンを選択して `!smarttrigger`（トークン・アクション Trigger-ALL）を実行します。セーヴがロールされ、結果カードが投稿されます。',
        '`--autoApply|true` を付けるとダメージとマーカーがすぐに適用されます。付けない場合は「すべて適用」かカードの各ボタンを使います。対象のダメージをクリックすると、数値を変更したり対象から外したりできます。適用した結果は「取り消す」で元に戻せます。',
        'コントロール・トークンを削除する（または `--instant|true` を使う）と AoE が消えます。',
      ],
    },
    spells: {
      heading: '呪文テンプレート',
      intro:
        '2014年版と2024年版の『プレイヤーズ・ハンドブック』および『ターシャの万物の大釜』にある、よく使う範囲呪文や攻撃の既成の図形です。名前、形、サイズだけが決まっています。ゲームに必要なセーヴ、ダメージ、マーカーは追加のパラメーターで加えてください。呪文ルールの設定で、リストとグリッドのルールが決まります。',
      usage: [
        'メニュー：`!smartaoe spells`（別のリストには `2014`、`2024`、`tce` または `all` を付けます）、または `!smartaoe spells macro` で作られる AoESpells マクロ。',
        '1 つの呪文：`!smartaoe spell fireball` の後に自分のパラメーターを付けます。例：`!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`。',
        '呪文スロット：`--slot|3` を付けると術者のシートからそのレベルのスロットを消費し、`--slot|ask` を付けると尋ねられます。「呪文スロット」の設定をオンにすると、メニューのすべての呪文で尋ねられます。初級呪文、クラス特徴、Dragon’s Breath では尋ねられません。2024年版シートの Pact Magic のスロットは `--slot` でも `--resource` でも消費できません。シートが Mod にその名前を提供していないためです。',
        '何も追加しない場合、結果カードには範囲内にいる対象だけが表示され、ロールの代わりにダッシュが入ります。',
        '⟳ の付いた呪文は持続する範囲を作ります。範囲に入ったクリーチャーや範囲内でターンを開始したクリーチャーに対して、Trigger-Target（`!smartquery`）で発動させてください。それ以外は発動すると消えます。',
        '立方体と球形は浮動します。コントロール・トークンを動かして配置してください。放射は術者と一緒に動きます。',
      ],
      colSpell: '呪文',
      colShape: '形',
      colBooks: '書籍',
      colCommand: 'コマンド',
    },
    commands: {
      heading: 'コマンド',
      colCommand: 'コマンド',
      colDesc: '説明',
      create: '選択したトークン（または --selectedID）の AoE を作成します。下の「パラメーター」を参照してください。',
      menu: 'メニューをささやきます：呪文テンプレート、図形、設定、ヘルプ。',
      spells:
        '呪文テンプレート・メニューをささやきます。別のリストには 2014、2024、tce または all を、AoESpells マクロを作るには macro を付けます。',
      spell: '選択したトークンに 1 つの呪文テンプレートの AoE を作成します。追加のパラメーターはその後に付けます。',
      set: '設定を表示するか、1 つを変更します（GM のみ）。',
      evasion: '身かわしや身かわし強化を持つキャラクター、トークン、トークン・マーカーを設定します（GM のみ）。',
      removed: 'HP 0 で取り除かれたトークンを一覧表示し、削除するか戻すかを選べます（GM のみ）。',
      help: 'このヘルプ・ハンドアウトを作り直し、そのリンクをささやきます。',
      trigger:
        '選択したコントロール・トークンの AoE（または ID を指定したもの）を、範囲内のすべてに対して発動させます。AoE のマスの 1 つを選択しても動作します。',
      query:
        'トークンのマスに重なる AoE だけを発動させます。例：ターン開始時・終了時の効果には `!smartquery @{target|Choose a Target|token_id}`。',
      rotate: '円錐形の起点を術者の次の角または辺に移します。',
      remove: '選択したトークンにリンクされたすべての AoE とコントロール・トークンを削除します。',
      clearCache:
        'ゲームに保存されたすべての AoE リンクを消去します（トークンと図形は残ります）。リンクが壊れた場合にだけ使ってください。',
      apply: '結果カードのボタンが使います。通常は手で入力しません。',
    },
    params: {
      heading: '!smartaoe のパラメーター',
      intro:
        'パラメーターは大文字と小文字を区別しません。はい／いいえのオプションには true/yes/1 と false/no/0 が使えます。',
      colParameter: 'パラメーター',
      colValues: '値',
      colDefault: 'デフォルト',
      groups: {
        shape: '形と配置',
        control: 'コントロール・トークンと外観',
        saves: 'セーヴ、ダメージ、マーカー',
        card: 'チャット・カード',
      },
      rows: {
        aoeType: {
          values:
            'line、square、circle、PFcircle、wall、cone[, angle]、PFcone、5econe。正方形と円に ", float" を付けると術者から切り離されます',
          def: 'line',
        },
        radius: { values: '単位付きの数値（30ft、6u）、単位なしの数値 = ピクセル、または variable', def: 'variable' },
        size: { values: '円か正方形の全幅（5ft は5フィートのマス1つ分）。--radius は幅の半分です', def: 'none' },
        width: { values: '壁の厚さ（wall のみ）', def: '1 マス' },
        origin: { values: 'center、nearest、または "nearest, face"', def: 'center' },
        offset: { values: '術者からの起点の x, y オフセット（グリッドのマス単位）', def: '0, 0' },
        forceIntersection: { values: 'コントロール・トークンをグリッドの交点に吸着させる', def: 'auto' },
        minArea: { values: '覆われる必要があるマス／トークンの割合（0–1）', def: '0.01' },
        instant: { values: '発動したらコントロール・トークンを削除する', def: 'false' },
        affectsCaster: { values: '術者も影響を受ける', def: 'false' },
        blockedBy: {
          values: 'walls（壁と閉じた扉で止まる）、"walls, spread"（角を回り込んで広がる）または none',
          def: 'none',
        },
        aoeLayer: {
          values: 'objects/token、gm、map または foreground（map なら Jumpgate の重なり順の問題を避けられる）',
          def: '設定に従う',
        },
        ids: { values: '術者のトークン ID ／操作するプレイヤーの ID（他の Mod からの呼び出し用）', def: '選択' },
        once: {
          values:
            '1つの AoE しか作成できない ID。複数のボタンが同じ効果を出す場合、最初のクリックだけが配置します。CRL はロールごとに ID を1つ発行します',
          def: 'none',
        },
        controlTokName: { values: 'デフォルト・トークンを使うキャラクター、または self', def: 'AoEControlToken' },
        controlTokSize: { values: 'マス単位のサイズ／多面トークンの面', def: '1 ／ デフォルト' },
        controlTokColor: {
          values:
            'AoEControlToken の照準の色：default, red, blue, cyan, green, yellow, orange, purple, pink, white, black',
          def: '設定に従う',
        },
        isDrawing: { values: 'コントロール・トークンの描画フラグ／ツールチップの文', def: 'false ／ none' },
        aoeColor: { values: '#RRGGBBAA の塗り／#RRGGBB の輪郭、または player', def: '#ff000050 / #ff0000' },
        gridColor: { values: 'グリッド線の色（アルファ 00 で非表示）／塗りなしの輪郭', def: '#000000 / false' },
        aoeImage: {
          values: 'Roll20 ライブラリにある画像のアドレス。マスの代わりにクリーチャーの下に表示される（円と正方形のみ）',
          def: 'none',
        },
        fx: { values: '影響を受ける各マスに Roll20 のエフェクト <type>-<colour>', def: 'none' },
        sounds: { values: 'ジュークボックスのトラック名', def: 'none' },
        turnorder: { values: '名前、値、式、linked', def: 'linked' },
        dc: {
          values: 'セーヴ DC：数値、13+4 のような足し算、または spell_save_dc など術者のシートにある値',
          def: '0',
        },
        saveFormula: {
          values:
            '名前付きのセーヴ：5eSTR, 5eDEX, 5eCON, 5eINT, 5eWIS, 5eCHA（D&D 5e）、pf1FORT, pf1REF, pf1WILL（Pathfinder by Roll20 シート）、pfcFORT, pfcREF, pfcWILL（Pathfinder Community シート）、pf2FORT, pf2REF, pf2WILL（Pathfinder Second Edition by Roll20 シート）。または自作の式：<<…>> と a{…} は対象ごとにロールしますが、[[…]] は一度しかロールしないため、すべての対象が同じ結果になります',
          def: 'none',
        },
        noSave: {
          values: 'セーヴなし（--saveFormula がないときはこれとみなす）／除外するキャラクターの attrName, value',
          def: 'false ／ none',
        },
        evasion: {
          values:
            'dex、ref または other：自作の --saveFormula が何のセーヴか／true または false：セーヴの種類にかかわらず身かわしを有効にするかどうか',
          def: 'セーヴに従う ／ auto',
        },
        damageFormula: {
          values: 'それぞれ数値またはロール、式は 10 個まで。負の値は回復。どの式も単独で使える',
          def: 'none',
        },
        damageType: { values: '各式のダメージ種別', def: 'none' },
        damageSaveRule: { values: 'セーヴ成功時の演算', def: '*0.5' },
        bar: { values: '変更するバー（例：3,1）／チャットのボタンなしで適用', def: '1 / false' },
        damageTo: {
          values:
            'npcs または everyone：「すべて適用」と --autoApply で誰の HP を変えるか。npcs では、プレイヤーキャラクターのダメージは個別の「適用」ボタンを押すまで適用されません',
          def: '設定に従う',
        },
        defences: {
          values: '対象の防御を列挙する属性。AoE は魔法として扱うため、非魔法の攻撃にだけ抵抗する種別は無視されます',
          def: 'npc_resistances …',
        },
        rules: { values: '抵抗／脆弱性の演算（完全耐性は *0）', def: '*0.5 / *2' },
        resource: {
          values:
            'attrName, cost, alias, limit：術者が消費するリソース（例：呪文スロット）。0 まで減っていくか、上限（数値、max または属性）があればそこまで増えていきます。2024 シートの呪文スロット（lvlN_slots_expended）は上限なしで lvlN_slots_total まで増えます',
          def: 'コスト 1',
        },
        slot: {
          values:
            '!smartaoe spell でのみ使用：消費する呪文スロットのレベル（3）、尋ねてほしいときは ask、または none。範囲が発動前に削除されると、スロットを戻すか提案されます',
          def: 'none',
        },
        globalDamage: {
          values:
            'true：術者の D&D 5e（2014）シートでチェックされた Global Damage Modifiers（Rage など）を、それぞれのダメージ種別で加えます。回復は変わりません。2024 シートにはこの機能がありません',
          def: 'false',
        },
        conditions: { values: 'セーヴ失敗時／成功時のマーカー（@# で数値を付ける）', def: 'none' },
        zeroHP: {
          values: '最後のバーが 0 になったときのマーカー／0 でトークンを盤上から外し、削除するか戻すかを GM に尋ねる',
          def: 'none / false',
        },
        casterCondition: { values: '術者へのマーカー、または "marker, onFail"', def: 'none' },
        cardText: { values: 'カードのタイトル、サブタイトル、説明（%br% = 改行）', def: 'SmartAoE' },
        hideNames: { values: '対象を「対象_1」「対象_2」…と表示する', def: 'false' },
        whisper: {
          values:
            'カード全体を受け取る人：gm（GM のみ）、true または caster（術者のプレイヤー）、false または everyone／true で結果だけを GM にささやく',
          def: '設定に従う / false',
        },
        styling: {
          values:
            '--titleCardBackground、--titleFontFace/Color/Size、--bodyFontFace/Size、--tableBGColor、--evenRowBackground、…',
          def: 'README を参照',
        },
      },
    },
    examples: {
      heading: '例',
      oneTarget: 'Inflict Wounds のような単体対象：1マスの範囲',
      cube: '自由に浮動する20フィートの立方体',
      cone: '術者の周りを回る5eの円錐形',
      fireball: 'Fireball：【敏捷力】セーヴ、半減ダメージ、HP 0 マーカー',
      extraDamage:
        '特徴による追加ダメージを 1 回のロールにまとめる：1d10 のブレス攻撃に「残忍な打撃」「狂乱」「激怒」を加える',
      healing: 'セーヴなしの回復',
      sheetRoll:
        'キャラクターシートで振ったダメージ・ロールを使う（Customizable Roll Listener Mod が必要）：シートでロールしてから、チャットのボタンをクリック。複数のトークンが同じキャラクターを共有している場合は、先に術者を選択',
    },
    grid: {
      heading: 'ゲーム・システム別のグリッド・ルール',
      intro:
        'AoE がどのマスとクリーチャーに当たるかは 2 つの設定で決まります。`--minGridArea`（マスがどれだけ覆われれば数えるか）と `--minTokArea`（トークンのどれだけが数えたマスに入っている必要があるか）です。どちらもデフォルトは `0.01` なので、ほとんどどんな重なりでも数えます。ゲームのルールに合わせて設定してください：',
      colRules: 'ルール',
      colSettings: '設定',
      rows: [
        [
          'D&D 5e 2024：マスの半分以上を覆う範囲は、そのマス全体に効果がある',
          '`--minGridArea|0.5`。円錐形には `--aoeType|5econe`',
        ],
        [
          'D&D 5e 2014、『ダンジョン・マスターズ・ガイド』：半マス・ルールは円形の範囲（球形、円柱形）について示されている',
          '円には `--minGridArea|0.5`。他の形にはデフォルト',
        ],
        [
          'D&D 5e 2014、『ザナサーの百科全書』のテンプレート方式：テンプレートの下に少しでも入っているマスは数える',
          'デフォルト（`0.01` / `0.01`）。円錐形には `5econe`',
        ],
        [
          'Pathfinder 1e、D&D 3.5、Starfinder 1e：爆発と円錐形はグリッドの交点から始まり、斜めは 2 回目ごとに 2 倍に数え、マスの遠い側の辺が範囲内ならそのマスは範囲内',
          '`--aoeType|PFcircle, float` または `PFcone` と `--forceIntersection|1`（各マスの最も遠い角を調べる）',
        ],
        [
          'Pathfinder 2e、Starfinder 2e：爆発はグリッドの角から始まり移動と同じように測る。クリーチャーの占有空間のどれか 1 マスが範囲内なら当たる',
          '爆発には `PFcircle` と `--forceIntersection|1`、円錐形には `PFcone`、直線には `line`。`--minTokArea` は `0.01` のままにします。放射（クリーチャーの占有空間の辺から）は正確には再現できません。中型クリーチャーの中心からの `PFcircle` が最も近くなります',
        ],
        ['テンプレートが触れたクリーチャーすべてに効果があるテンプレート', 'デフォルト（`0.01` / `0.01`）'],
        [
          'マスの中心が範囲内にあるときだけそのマスを数える',
          '正確な設定はありません。円には `--minGridArea|0.5` が最も近くなります',
        ],
      ],
      ruling:
        '**描かれたマスがそのまま裁定です。** SmartAoE は形が各マスをどれだけ覆うかを計算し、数えるマスだけを描きます。どのルールを使っても、テンプレートの縁を目で判断する必要はありません。',
      size: '**クリーチャーのサイズ。** 当たりはマスで決まり、範囲がクリーチャーをどれだけ覆うかでは決まりません。トークンの `--minTokArea` 以上が数えたマスにあれば当たります。デフォルトの `0.01` では、数えたマスにいる超小型クリーチャーはトークンがどれだけ小さくても当たり、複数のマスにまたがるトークンは、どこか一部が数えたマスにあれば当たります。クリーチャーの占有空間の大部分が範囲内であることを求める場合にだけ、`--minTokArea` を上げてください（例：`0.5`）。',
      note: 'SmartAoE にはグリッドのあるページが必要です。これらは目安です。卓では効果範囲にハウス・ルールを使うことが多いので、ルールブックを確認してください。',
    },
    integration: {
      heading: '他の Mod',
      body: 'Mod は `SmartAoE.ObserveTokenChange(fn)` で SmartAoE によるトークンの変更に反応でき、`SmartAoE.ZeroHPMarkers()` で SmartAoE が使った HP 0 マーカーのタグを読めます。HealthColors は両方を使います。TokenMod だけを監視する Mod には、「TokenMod でダメージ適用」の設定をオンにしてください。ScriptCards のトリガーには、キャラクター `ScriptCards_Triggers` の属性 `listen_to_tokenmod` を `1` にすることも必要です。',
    },
    tips: {
      heading: 'ヒントと既知の制限',
      rows: [
        [
          'ダメージの軽減',
          '結果カードで対象のダメージにマウスを重ねると、何によって変わったかが表示されます。例：「32 火 → 16 (抵抗) → 8 (セーヴ成功)」',
        ],
        [
          'Jumpgate の重なり順',
          'Jumpgate では AoE のマスがトークンを覆うことがあります（Roll20 の問題）。`!smartaoe set aoeLayer auto` を実行するか、`--aoeLayer|map` を付けてください。コントロール・トークンは常に一番上にあるので、いつでも動かせます。「前景」の範囲が表示されない場合、ゲームはそのレイヤーを描けない Legacy で開かれています。「マップ」を選んでください。',
        ],
        [
          '再描画が遅い',
          'コントロール・トークンが動くたびに、すべてのマスが描き直されます。お使いのコンピューターで遅い場合は、`--outlineOnly|true` か `--aoeImage` で描く量を減らしてください。常に使うには、「デフォルトのパラメーター」の設定に入れます。',
        ],
        ['術者に固定された正方形と円', '`float` なしの半径固定の正方形と円は、1 マスの術者にしか合いません。'],
        [
          '直線の長さ',
          '直線は実際の距離を使うため、斜めは 5e のグリッドの数え方より短くなります。正確に数えるには `--radius` を省き、トークンを手で置いてください。',
        ],
        [
          '他の Mod からの呼び出し',
          '`--selectedID` と `--playerID` を渡すか、SelectManager をインストールして `!smconfig +playerid` を一度実行してください。',
        ],
        [
          '!forselected とインライン・ロール',
          'SelectManager の `!forselected` はインライン・ロールを落とすので、ロールは `[[…]]` ではなく `<<…>>` と書いてください。例：`--damageFormula1|<<8d6>>`。',
        ],
        [
          '2024（Beacon）シート',
          'Mod Script Sandbox v1.5 を使ってください。セーヴ、ダメージ種別の属性、`--ignore` と `--resource` は 2024 シートを読みます。呪文スロット（`lvlN_slots_expended`）は `lvlN_slots_total` まで増えます。魔法抵抗は同じ名前の特徴から取得します。シートの HP（`hp`）にリンクしたバーへのダメージは、シートにも反映されます。シート上で HP を一度も変更していない場合、Roll20 はバーだけを変えます。シートで一度変更してください。',
        ],
        [
          'プレイヤーキャラクターか NPC か',
          '「NPC のみ」では、SmartAoE はシートを見て判断します。D&D と Pathfinder のキャラクターは、シートが NPC に設定されていれば NPC です。2024 シートでは脅威度がある場合も NPC です。シートで分からないときは、どのプレイヤーも操作していないキャラクターが NPC になります。',
        ],
        [
          'デフォルト・トークンがない',
          'キャラクター `AoEControlToken` にはデフォルト・トークンが必要です。ないというメッセージが出たら、そのキャラクターを削除するか名前を変えて、API サンドボックスを再起動してください。SmartAoE が新しいキャラクターを作成します。',
        ],
        [
          '古いリンク',
          'AoE がマップと合わなくなったら（例：ページをコピーした後）、`!smartclearcache` を実行してください。',
        ],
        [
          'チャットボタンでの画像',
          'コマンドの中で `/`、`?`、`#` のどれよりも前にコロンがあると、Roll20 がチャットボタンのリンクを取り除くため、クリックしても何も起こりません。画像を使ったボタンが反応しない場合は、`https://` を省いてください：`--aoeImage|files.d20.io/images/…`。',
        ],
      ],
    },
    settings: {
      heading: '設定',
      intro: '`!smartaoe set` で、または API Scripts 画面の Mod のページで変更します。',
      colKey: '設定',
      colName: '名前',
      colDesc: '説明',
    },
    languages: {
      heading: '言語',
      body: 'SmartAoE のメニュー、メッセージ、チャット・カード、このハンドアウトは次の言語で表示できます。呪文名と --parameters は英語のままです。',
      switch: 'コードをクリックすると、その言語に切り替わります。',
      colCode: 'コード',
      colName: '言語',
      colNative: '現地語での名前',
    },
    credits: {
      heading: 'クレジット',
      original: 'オリジナルの作者：',
      maintainer: 'メンテナンス：',
    },
    footer: '完全なドキュメント：wiki.roll20.net/SmartAoE',
  },
};

export default TRANSLATION;
