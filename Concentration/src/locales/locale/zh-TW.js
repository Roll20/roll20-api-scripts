const TRANSLATION = {
  titles: {
    menu: 'Concentration 設定',
    help: 'Concentration 指令',
    status: '誰在專注',
    advantage: '專注豁免的優勢',
    reset: '重設專注',
    concentration: '專注',
    save: '專注豁免',
    check: '專注檢定',
  },
  welcome: {
    body: 'Concentration {version} 已就緒。開始時，請選取施法者的指示物，輸入 {command} 再加上法術名稱。設定在選單中。',
  },
  ready: {
    body: 'Concentration {version} 已就緒。',
    hint: '若要在每次 API 沙盒啟動時看到簡短的就緒卡片，請在設定中開啟「{setting}」。',
  },
  messages: {
    migrated: '已從 1.0 版升級。你的設定和優勢清單都已保留，舊的巨集也照樣能用。',
    reconciled: '已與地圖同步：找到 {added} 個正在專注的指示物，移除 {dropped} 筆舊紀錄。',
    settingChanged: '{setting} 現在是 {value}。',
    confirmReset: '要將所有設定恢復為預設值並清空優勢清單嗎？地圖上的專注圖示會保留。',
    reset: '設定已恢復為預設值。',
    journal: '已重建講義：{help} 和 {deck}。',
  },
  notices: {
    started: '{name} 開始專注於 {spell}。',
    startedNoSpell: '{name} 開始專注。',
    switched: '{name} 停止專注於 {old}，改為專注於 {spell}。',
    switchedNoSpell: '{name} 開始專注。',
    ended: '{name} 不再專注於 {spell}。',
    endedNoSpell: '{name} 不再專注。',
    lost: '{name} 失去對 {spell} 的專注。',
    lostNoSpell: '{name} 失去專注。',
    kept: '{name} 維持對 {spell} 的專注。',
    keptNoSpell: '{name} 維持專注。',
    zeroHp: '{name} 的生命值降到 0，失去對 {spell} 的專注。',
    zeroHpNoSpell: '{name} 的生命值降到 0，失去專注。',
    checkNeeded: '{name} 必須通過體質豁免檢定（{dc}）才能維持專注。',
  },
  save: {
    dc: 'DC',
    dcValue: 'DC {dc}',
    modifier: '調整值',
    roll: '擲骰',
    advantageRoll: '{first} 和 {second}（優勢）',
    success: '成功',
    failure: '失敗',
  },
  menu: {
    concentratingCount: '目前專注中：{count}',
    settings: '設定',
    footer: '輸入 {command} 即可回到這裡。所有按鈕也都在「{deck}」講義中。',
  },
  status: {
    none: '沒有人在專注。',
  },
  advantage: {
    intro:
      '設為「開」的角色進行專注豁免時具有優勢，效果如同戰爭施法者專長。這適用於自動擲骰的豁免。',
    none: '這個遊戲中沒有角色。',
  },
  buttons: {
    roll: '擲骰',
    advantage: '優勢',
    status: '狀態',
    advantageMenu: '優勢選單',
    help: '說明',
    reset: '重設',
    confirmReset: '重設所有設定',
    end: '結束',
    menu: '選單',
    concentrate: '專注於…',
    toggle: '切換',
    journal: '重建講義',
    deck: '指令面板',
    hideReady: '載入時隱藏',
  },
  prompts: {
    spell: '法術',
  },
  values: {
    on: '開',
    off: '關',
    bar: '第 {bar} 條',
    unnamed: '未命名',
    sendTo: {
      everyone: '所有人',
      character: '角色',
      gm: 'GM',
    },
    supportMode: {
      basic: '基本',
      detailed: '詳細',
    },
  },
  settings: {
    language: {
      label: '語言',
      desc: '聊天訊息和講義所用的語言。',
    },
    command: {
      label: '指令',
      desc: '聊天指令，不含「!」。1.0 版的巨集使用 concentration。',
    },
    statusmarker: {
      label: '狀態圖示',
      desc: '指示物上用來表示專注的狀態圖示。也可以使用自訂的狀態圖示。',
    },
    bar: {
      label: 'HP 條',
      desc: '指示物上存放生命值的數值條。這條受到傷害時就需要專注豁免。',
    },
    send_reminder_to: {
      label: '提醒對象',
      desc: '誰能看到專注訊息和豁免：所有人、GM，或角色的玩家（GM 也會收到一份）。',
    },
    auto_add_concentration_marker: {
      label: '自動加專注圖示',
      desc: '從角色卡施放專注法術時，自動加上狀態圖示。',
      hint: 'D&D 5e 2014（OGL）與 2024 角色卡。',
    },
    auto_roll_save: {
      label: '自動擲豁免',
      desc: '專注中的指示物一受到傷害就立即擲豁免。關閉時，提醒訊息會附上「擲骰」和「優勢」按鈕。',
    },
    show_roll_button: {
      label: '擲骰按鈕',
      desc: '「自動擲豁免」關閉時，在提醒訊息上加上「擲骰」和「優勢」按鈕。',
    },
    end_at_zero: {
      label: '0 HP 時結束',
      desc: '指示物的生命值降到 0 時，不擲豁免直接結束專注。',
    },
    bonus_attribute: {
      label: '加值屬性',
      desc: '加到專注豁免上的角色卡屬性。constitution_save_mod 適用於 D&D 5e 2014 與 2024 角色卡。',
    },
    debug: {
      label: '除錯模式',
      desc: '把法術偵測和豁免的相關紀錄寫到 API 主控台，方便尋求支援。',
    },
    support_mode: {
      label: '支援模式',
      desc: '「除錯模式」要寫多少紀錄：基本（簡短）或詳細。',
    },
    showReadyMessage: {
      label: '載入時顯示就緒訊息',
      desc: '每次 API 沙盒啟動時，向 GM 密語一張附有選單、說明和狀態按鈕的簡短卡片。',
    },
  },
  help: {
    menu: '未選取任何東西時（GM）：開啟設定。選取指示物時：開始或結束專注。',
    toggle: '讓選取的指示物開始專注於某個法術。換一個法術名稱即可切換；再執行一次即可結束。',
    end: '結束選取指示物的專注。',
    status: '列出正在專注的人，並附上「結束」按鈕。',
    config: '變更設定，例如 config auto_roll_save|false。',
    advantageMenu: '選擇哪些角色的專注豁免具有優勢。',
    toggleAdvantage: '開啟或關閉單一角色的優勢。',
    roll: '從提醒訊息的「擲骰」或「優勢」按鈕擲豁免。',
    journal: '重建「說明」和「指令面板」講義。',
    reset: '將所有設定恢復為預設值。',
    help: '顯示這份清單。',
    footer: '完整說明在「{help}」講義中；按鈕在「{deck}」講義中。',
    playerFooter: '請先選取你的指示物。',
  },
  errors: {
    noSelection: '請先選取一個指示物。',
    notYours: '你只能變更自己控制的指示物的專注。',
    gmOnly: '只有 GM 可以使用這個指令。',
    notConcentrating: '這個指示物沒有在專注。',
    unknownSetting: '沒有名為「{key}」的設定。',
    badSettingValue: '「{value}」不是 {key} 的有效值。',
    rollExpired: '這個按鈕已失效。',
    unknownCharacter: '這個角色已不存在。',
    internal: '發生錯誤。詳細資訊請看 API 主控台。',
  },
  hints: {
    noSelection: '請選取施法者的指示物，然後再執行一次指令。',
    rollExpired: '按鈕只能用一次，且只在 10 分鐘內有效。要新按鈕，請再對指示物造成一次傷害。',
    unknownSetting: '在未選取任何東西的情況下輸入指令，即可看到設定。',
  },
  warnings: {
    unknownMarker: '狀態圖示「{marker}」不是這個遊戲的圖示。請在設定中另選一個。',
  },
  deck: {
    subtitle: '指令面板',
    selected: '選取的指示物',
    selectedDesc: '請先選取施法者的指示物。',
    table: '遊戲桌',
    tableDesc: '查看誰正在專注，以及誰的豁免具有優勢。',
    tools: '工具',
    toolsDesc: '設定、指令清單和講義。',
    footer: '完整說明在「{help}」講義中。',
  },
  handout: {
    versionLabel: '版本',
    subtitle: 'D&D 5e 的專注圖示、提醒與豁免',
    overview: {
      heading: '概覽',
      body: 'Concentration 會記錄誰正在專注於哪個法術。它會在施法者的指示物上加上狀態圖示，在該指示物受到傷害時擲（或要求）體質豁免，並在專注結束時通知整桌玩家。',
    },
    quickStart: {
      heading: '快速上手',
      steps: [
        '選取施法者的指示物，輸入 !concentration 再加上法術名稱，例如 !concentration Bless。',
        '在指示物的數值條泡泡中修改生命值。系統會擲豁免，DC 為 10 或所受傷害的一半，取較高者。',
        '再執行一次相同的指令，或移除狀態圖示，即可結束專注。',
        '在未選取任何東西的情況下輸入 !concentration，即可開啟設定。',
      ],
    },
    concentrating: {
      heading: '專注',
      points: [
        '指定另一個法術名稱，專注就會切換到該法術，就像施放新的專注法術一樣。',
        '手動在指示物上加上狀態圖示，會開始沒有指定法術的專注；移除圖示或刪除指示物即結束。',
        '專注中角色的新連結指示物會自動加上狀態圖示，貼上的指示物若帶有該圖示也會被追蹤。',
        '生命值條有連結的同一角色的指示物會共享專注。未連結的指示物（例如用同一張角色卡建立的一群哥布林）則各自專注。',
        '專注開始、切換或結束時，所有人都會看到訊息，除非「提醒對象」另有設定。',
      ],
    },
    saves: {
      heading: '專注豁免',
      points: [
        'DC 為 10 或所受傷害的一半，取較高者，最高 DC 30。',
        '調整值取自角色卡上的「加值屬性」；沒有數值時視為 0。',
        '「自動擲豁免」會立即擲骰。關閉時，提醒訊息會為玩家或 GM 附上「擲骰」和「優勢」按鈕。',
        '豁免失敗即結束專注。開啟「0 HP 時結束」時，生命值降到 0 會直接結束專注，不需豁免。',
        '「優勢選單」可以讓角色的自動豁免具有優勢，效果如同戰爭施法者（War Caster）專長。',
      ],
    },
    automatic: {
      heading: '從角色卡施放的法術',
      points: [
        '開啟「自動加專注圖示」時，從 D&D 5e 2014（OGL）或 2024 角色卡施放專注法術會加上狀態圖示。',
        '施法者正在檢視的頁面上的指示物會被加上圖示；若該頁沒有，則加在任何頁面上的指示物。',
        '只有 GM、其他 Mod 或該角色玩家發出的卡片才算數。再次施放同一個法術不會有任何變化。',
        '只在內文中提到專注的 D&D 2024 卡片（例如戰爭施法者專長）可以開始專注，但絕不會取代法術。',
        'D&D 2024 角色卡可能需要 Experimental API 伺服器。開啟「除錯模式」可查看法術為何有或沒有被偵測到。',
      ],
    },
    players: {
      heading: '玩家',
      points: [
        '玩家可以開始和結束自己控制的指示物的專注，並在自己的豁免上使用「擲骰」和「優勢」按鈕。',
        '「提醒對象」設為「角色」時，訊息會以密語傳給角色的玩家和 GM。',
      ],
    },
    commands: {
      heading: '指令',
      intro: '其他 Mod（例如 ScriptCards）也可以發送這些指令。',
      colCommand: '指令',
      colDesc: '用途',
    },
    settings: {
      heading: '設定',
      intro:
        '用設定卡片上的按鈕，或用 config <key>|<value> 變更設定。部分設定也可以在 Mod 的頁面上設定。',
      colKey: '鍵',
      colName: '名稱',
      colDesc: '用途',
    },
    upgrading: {
      heading: '從 1.0 版升級',
      points: [
        '設定、優勢清單和所有指令都照樣能用。',
        '現在訊息會說明專注何時結束，以及結束的是哪個法術。',
        '已帶有狀態圖示的指示物會在啟動時自動納入追蹤。',
      ],
    },
    troubleshooting: {
      heading: '疑難排解',
      points: [
        '生命值下降卻沒有豁免：請確認指示物上有狀態圖示，且「HP 條」就是你修改的那一條。其他 Mod（例如 AlterBars）造成的傷害，會在其指令後 2 秒內偵測到。',
        '調整值為 0：請對照角色卡檢查「加值屬性」。',
        '偵測不到從角色卡施放的法術：開啟「除錯模式」，再施放一次法術，然後查看 API 主控台。',
        '兩個角色同名：偵測會使用第一個符合的角色。請替角色取不同的名字。',
      ],
    },
    languages: {
      heading: '語言',
      body: 'Concentration 已翻譯成下列語言。請用「語言」設定選擇。',
      colCode: '代碼',
      colName: '語言',
      colNative: '原文名稱',
      switch: '點選代碼即可切換到該語言。',
    },
    credits: {
      heading: '致謝',
      original: '原始 Mod 作者：',
      maintainer: '維護者：',
      support: '請到 Roll20 Mod 論壇或 GitHub 回報錯誤和提供點子。',
    },
    footer: '所有操作的按鈕都在「{deck}」講義中。',
  },
};

export default TRANSLATION;
