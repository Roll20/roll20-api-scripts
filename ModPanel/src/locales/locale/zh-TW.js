const TRANSLATION = {
  titles: {
    menu: 'ModPanel',
    settings: 'ModPanel 設定',
    help: 'ModPanel 指令',
    test: 'Mod Panel for Roll20 測試卡片',
    wizard: '設定精靈',
    status: '隊伍狀態',
    note: '備註',
    publicCard: '公開訊息',
    journal: '講義',
  },
  welcome: {
    body: '**ModPanel {version}** 已安裝。它是 Mod Panel for Roll20 瀏覽器擴充功能的搭配 Mod:傳送測試卡片,即可看到擴充功能將 Mod 卡片從聊天移到側邊面板。',
  },
  ready: {
    body: '**ModPanel {version}** 已就緒。',
    hint: '若要在每次 API 沙盒啟動時顯示簡短的就緒卡片,請在設定中開啟「{setting}」。',
  },
  menu: {
    body: '傳送測試卡片來試用 Mod Panel for Roll20 擴充功能,或開啟說明講義,了解它的用途以及其他 Mod 如何使用它。',
  },
  test: {
    intro: '每個按鈕會傳送一種卡片。有擴充功能時,已標記的卡片會移到面板;沒有時,則留在聊天中。',
    wizardStep: '第 {step} 步,共 {steps} 步:{text}',
    wizardSize: '選擇大小。',
    wizardColour: '選擇顏色。',
    wizardConfirm: '確認。',
    wizardKeyNote: '每一步都使用相同的鍵,因此每一步都會取代前一步。',
    wizardDone: '**完成。** 三個步驟都已完成。',
    wizardCancelled: '已取消。',
    status: '範例生命值:**{value}** / {max}(已重新整理 {count} 次)。',
    statusNote: '這張卡片有鍵,因此「重新整理」會在面板中取代它。',
    note: '備註 {count}:備註沒有鍵,因此會堆疊。',
    plainFirst:
      '一般密語 A,沒有標記。擴充功能會將它視為來自 Mod 的卡片而移到面板,除非「{sender}」在其永不移動的傳送者清單中。',
    plainSecond: '一般密語 B,來自同一位傳送者,因此 Roll20 省略了名稱。',
    publicBody: '一則公開訊息,沒有標記並傳送給所有人。擴充功能永遠不會移動它。',
  },
  buttons: {
    menu: '選單',
    test: '測試卡片',
    help: '說明',
    settings: '設定',
    hideReady: '載入時隱藏',
    wizard: '精靈',
    status: '狀態',
    note: '備註',
    plain: '一般密語',
    public: '公開訊息',
    small: '小',
    large: '大',
    red: '紅',
    blue: '藍',
    confirm: '確認',
    cancel: '取消',
    startAgain: '重新開始',
    refresh: '重新整理',
  },
  values: {
    on: '開',
    off: '關',
  },
  settings: {
    language: {
      label: '語言',
      desc: '卡片與說明講義使用的語言。',
    },
    allowPlayerTest: {
      label: '玩家可傳送測試卡片',
      desc: '讓玩家將測試卡片傳送給自己。關閉時,只有 GM 可以傳送。',
    },
    showReadyMessage: {
      label: '載入時顯示就緒訊息',
      desc: '每次 API 沙盒啟動時,以密語向 GM 傳送一張附有選單、說明與設定按鈕的簡短卡片。',
    },
  },
  help: {
    menu: '開啟選單。',
    test: '開啟測試卡片選單。',
    testParts: '傳送一張測試卡片:精靈、狀態卡片、備註、兩則一般密語或一則公開訊息。',
    set: '開啟設定,或變更其中一項。',
    journal: '重建說明講義。',
    help: '顯示這份指令清單。',
    handout: '完整指南在 {handout} 講義中。',
  },
  journal: {
    rebuilt: '說明講義已重建。',
  },
  errors: {
    gmOnly: '只有 GM 可以使用這個 ModPanel 指令。',
    playerTestOff: 'GM 尚未允許玩家傳送測試卡片。',
    unknownCommand: '未知的 ModPanel 指令:{command}',
    badSetting: '無法將 {key} 設為「{value}」。',
    badSettingHint: '請用 !modpanel set 開啟設定,並使用按鈕。',
    internal: 'ModPanel 發生問題。詳細資訊請見 API 主控台。',
  },
  handout: {
    subtitle: 'Mod Panel for Roll20 瀏覽器擴充功能的搭配 Mod',
    versionLabel: '版本',
    overview: {
      heading: '簡介',
      body: 'Mod Panel for Roll20 是一個瀏覽器擴充功能,能將 Mod 卡片(選單、提示、精靈與狀態卡片)從聊天移到側邊面板,讓聊天留給玩家。它會移動 Mod 為面板標記的卡片、任何 Mod 以密語傳送的卡片,以及來自你所列傳送者的卡片;公開訊息與其他內容都留在聊天中。',
      unchanged:
        '它只改變你自己瀏覽器的顯示內容。遊戲及其聊天紀錄中不會刪除任何東西。沒有擴充功能或將其關閉時,聊天會像以前一樣顯示每張卡片,因此同一桌可以混合使用與不使用的玩家。',
    },
    install: {
      heading: '安裝擴充功能',
      stores:
        '擴充功能發佈後,這裡會加上 Chrome Web Store、Microsoft Edge Add-ons 與 Firefox Add-ons 的連結。在那之前,請以未封裝方式載入:',
      steps: [
        '開啟瀏覽器的擴充功能頁面(Chrome 為 chrome://extensions,Edge 為 edge://extensions)。',
        '開啟「開發人員模式」。',
        '按一下「載入未封裝項目」,然後選擇擴充功能的資料夾。',
        '開啟或重新載入你的 Roll20 遊戲。面板會出現在聊天旁邊。',
      ],
      firefox:
        '在 Firefox 中,開啟 about:debugging#/runtime/this-firefox,按一下 Load Temporary Add-on(載入暫用附加元件),然後選擇擴充功能資料夾中的 manifest.json 檔案。它會持續到 Firefox 關閉為止。',
      mod: '這個 Mod 是選用的:擴充功能不需要它也能運作。安裝後可取得測試卡片與這份指南,其他 Mod 也能透過它的 API 標記自己的卡片。',
    },
    using: {
      heading: '使用面板',
      points: [
        '每個人都要自行安裝擴充功能:GM 與每位玩家只會看到以密語傳給自己的卡片。',
        '面板會跟隨 Roll20 的淺色或深色主題,也可以在設定(⚙)中固定為其中一種。',
        '在設定中選擇浮動視窗或左側面板。拖曳標題列可移動浮動視窗,拖曳角落可調整大小。左側面板位於螢幕左緣,會將 Roll20 的工具列移到右側。',
        '⧉ 會在獨立視窗中開啟面板,例如放在第二個螢幕上。關閉該視窗,或再按一下 ⧉,即可讓面板回到原處。',
        '頂端的下拉式選單可顯示所有 Mod 的卡片,或只顯示你勾選的 Mod 的卡片。',
        '面板中的按鈕與聊天中的運作方式相同:按下後會以你的身分執行 Mod 指令。',
        '卡片上的 × 會關閉該卡片;Mod 標題上的 × 會清除該 Mod 的卡片。– 會將浮動視窗收合為標題列;« 會將左側面板收合為窄條。收合時會計算新卡片的數量。',
        '設定(⚙)中的 Move cards from any Mod 預設為開啟:Mod 以密語傳送的每張卡片都會移到面板,即使該 Mod 沒有標記卡片也一樣。在其下方,可列出卡片一律要移動的傳送者,以及卡片永不移動的傳送者。',
        '取消勾選 Move Mod cards out of chat,即可一次將所有卡片放回聊天,例如 Roll20 客服要求你關閉擴充功能時。',
        '重新載入後,面板會從聊天紀錄重建。以 noarchive 傳送的卡片不在紀錄中,因此會像在聊天中一樣消失。',
      ],
    },
    testing: {
      heading: '測試卡片',
      intro:
        '輸入 !modpanel test,或在選單中按一下「測試卡片」。卡片會以密語傳給提出要求的人(若 GM 允許,也包括玩家):',
      points: [
        '精靈:三個共用同一個鍵的步驟,因此面板只顯示目前的步驟。「取消」會結束它。',
        '狀態:一張有鍵的卡片,「重新整理」會就地取代它。',
        '備註:備註沒有鍵,因此會堆疊。',
        '一般密語:來自第二位傳送者的兩則未標記密語,用來試用「任何 Mod」設定與傳送者清單。',
        '公開訊息:傳送給所有人,因此一律留在聊天中。',
      ],
    },
    authors: {
      heading: '給 Mod 作者',
      intro: '要將卡片傳送到面板,請在卡片中任意位置放入一個隱藏的標記 span:',
      points: [
        'mod 用來在面板中將你的卡片分組。只能使用字母、數字、- 與 _。',
        'key 為選用。具有相同 mod 與 key 的新卡片會取代先前的卡片,因此精靈只會顯示目前的步驟。沒有 key 的卡片會堆疊。',
        'title 為選用,會顯示在卡片的標題列。不得包含 |。',
        '沒有擴充功能時 span 是看不見的,因為 Roll20 會保留 display:none 的 span,所以聊天會照常顯示卡片。',
        '絕對不要在卡片 HTML 中放入雙層方括號(行內擲骰):Roll20 會擲它們,錯誤的擲骰可能讓 API 沙盒停止回應。',
        '在聊天中,一對星號會讓文字變成斜體。若要顯示星號本身,請傳送 &#42;。',
      ],
      apiIntro:
        '安裝 ModPanel 後,請使用 ModPanel.tag(mod, key, title)。它會清理 mod 與 key,移除 title 中的 |,進行跳脫,並傳回 span:',
      fallbackIntro:
        '為了讓你的 Mod 在沒有 ModPanel 時仍能運作,請將這個輔助函式複製到你的 Mod 中。沒有 ModPanel 時它會自行產生 span,因此請讓數值符合上述規則:',
    },
    privacy: {
      heading: '隱私',
      body: '請勿在卡片中放入秘密。面板中的卡片並不比聊天中的密語更私密。',
    },
    commands: {
      heading: '指令',
      intro: '玩家只能使用測試卡片,而且只有在 GM 允許時才行。其他所有指令都是給 GM 使用的。',
      colCommand: '指令',
      colDesc: '用途',
    },
    settings: {
      heading: '設定',
      intro: '使用 !modpanel set 變更,或在 API Scripts 畫面的 Mod 頁面中變更。',
      colKey: '設定',
      colName: '名稱',
      colDesc: '用途',
    },
    languages: {
      heading: '語言',
      body: '卡片與這份講義提供 24 種語言。',
      switch: '按一下代碼即可切換到該語言。',
      colCode: '代碼',
      colName: '語言',
      colNative: '原文名稱',
    },
    credits: {
      heading: '製作人員',
      maintainer: '作者',
    },
    footer: '輸入 !modpanel 開啟選單。',
  },
};

export default TRANSLATION;
