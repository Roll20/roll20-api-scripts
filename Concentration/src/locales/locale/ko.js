const TRANSLATION = {
  titles: {
    menu: 'Concentration 설정',
    help: 'Concentration 명령어',
    status: '집중 중인 캐릭터',
    advantage: '집중 내성 굴림의 이점',
    reset: '집중 초기화',
    concentration: '집중',
    save: '집중 내성 굴림',
    check: '집중 판정',
  },
  welcome: {
    body: 'Concentration {version} 준비 완료. 시작하려면 시전자의 토큰을 선택하고 {command} 뒤에 주문 이름을 입력하세요. 설정은 메뉴에 있습니다.',
  },
  ready: {
    body: 'Concentration {version} 준비 완료.',
    hint: 'API 샌드박스가 시작될 때마다 짧은 준비 카드를 보려면 설정에서 "{setting}"을(를) 켜세요.',
  },
  messages: {
    migrated:
      '버전 1.0에서 업그레이드했습니다. 설정과 이점 목록은 그대로 유지되며, 기존 매크로도 계속 작동합니다.',
    reconciled:
      '맵 상태를 반영했습니다: 집중 중인 토큰 {added}개를 찾았고, 오래된 항목 {dropped}개를 지웠습니다.',
    settingChanged: '{setting}: 이제 {value}입니다.',
    confirmReset:
      '모든 설정을 기본값으로 되돌리고 이점 목록을 비울까요? 맵의 집중 마커는 그대로 남습니다.',
    reset: '설정을 기본값으로 되돌렸습니다.',
    journal: '핸드아웃을 다시 만들었습니다: {help}, {deck}.',
  },
  notices: {
    started: '{name}이(가) 이제 {spell}에 집중합니다.',
    startedNoSpell: '{name}이(가) 이제 집중합니다.',
    switched: '{name}이(가) {old}에 대한 집중을 멈추고 이제 {spell}에 집중합니다.',
    switchedNoSpell: '{name}이(가) 이제 집중합니다.',
    ended: '{name}이(가) 더 이상 {spell}에 집중하지 않습니다.',
    endedNoSpell: '{name}이(가) 더 이상 집중하지 않습니다.',
    lost: '{name}의 {spell} 집중이 깨졌습니다.',
    lostNoSpell: '{name}의 집중이 깨졌습니다.',
    kept: '{name}이(가) {spell}에 대한 집중을 유지합니다.',
    keptNoSpell: '{name}이(가) 집중을 유지합니다.',
    zeroHp: '{name}의 히트 포인트가 0이 되어 {spell} 집중이 깨졌습니다.',
    zeroHpNoSpell: '{name}의 히트 포인트가 0이 되어 집중이 깨졌습니다.',
    checkNeeded: '{name}은(는) 집중을 유지하려면 건강 내성 굴림({dc})을 해야 합니다.',
  },
  save: {
    dc: 'DC',
    dcValue: 'DC {dc}',
    modifier: '수정치',
    roll: '굴림',
    advantageRoll: '{first}, {second} (이점)',
    success: '성공',
    failure: '실패',
  },
  menu: {
    concentratingCount: '현재 집중 중: {count}',
    settings: '설정',
    footer:
      '{command}을(를) 입력하면 여기로 돌아옵니다. 모든 버튼은 "{deck}" 핸드아웃에도 있습니다.',
  },
  status: {
    none: '집중 중인 캐릭터가 없습니다.',
  },
  advantage: {
    intro:
      '켜짐으로 설정한 캐릭터는 전쟁 시전자 재주처럼 집중 내성 굴림을 이점으로 굴립니다. 자동 내성 굴림에 적용됩니다.',
    none: '이 게임에 캐릭터가 없습니다.',
  },
  buttons: {
    roll: '굴림',
    advantage: '이점',
    status: '상태',
    advantageMenu: '이점 메뉴',
    help: '도움말',
    reset: '초기화',
    confirmReset: '설정 초기화',
    end: '종료',
    menu: '메뉴',
    concentrate: '집중할 주문…',
    toggle: '전환',
    journal: '핸드아웃 다시 만들기',
    deck: '명령 패널',
    hideReady: '불러올 때 숨기기',
  },
  prompts: {
    spell: '주문',
  },
  values: {
    on: '켜짐',
    off: '꺼짐',
    bar: '바 {bar}',
    unnamed: '이름 없음',
    sendTo: {
      everyone: '모두',
      character: '캐릭터',
      gm: 'GM',
    },
    supportMode: {
      basic: '기본',
      detailed: '상세',
    },
  },
  settings: {
    language: {
      label: '언어',
      desc: '채팅 메시지와 핸드아웃의 언어입니다.',
    },
    command: {
      label: '명령어',
      desc: '"!"를 뺀 채팅 명령어입니다. 버전 1.0 매크로는 concentration을 씁니다.',
    },
    statusmarker: {
      label: '상태 마커',
      desc: '집중을 나타내는 토큰 마커입니다. 사용자 지정 토큰 마커도 쓸 수 있습니다.',
    },
    bar: {
      label: 'HP 바',
      desc: '히트 포인트가 들어 있는 토큰 바입니다. 이 바에 피해를 입으면 집중 내성 굴림이 필요합니다.',
    },
    send_reminder_to: {
      label: '알림 대상',
      desc: '집중 메시지와 내성 굴림을 볼 사람: 모두, GM, 또는 캐릭터의 플레이어 (GM도 사본을 받습니다).',
    },
    auto_add_concentration_marker: {
      label: '집중 마커 자동 추가',
      desc: '시트에서 집중 주문을 시전하면 마커를 붙입니다.',
      hint: 'D&D 5e 2014 (OGL) 및 2024 시트.',
    },
    auto_roll_save: {
      label: '자동 내성 굴림',
      desc: '집중 중인 토큰이 피해를 입으면 바로 내성 굴림을 합니다. 꺼져 있으면 알림에 굴림 버튼과 이점 버튼이 붙습니다.',
    },
    show_roll_button: {
      label: '굴림 버튼',
      desc: '자동 내성 굴림이 꺼져 있을 때 알림에 굴림 버튼과 이점 버튼을 붙입니다.',
    },
    end_at_zero: {
      label: 'HP 0에서 종료',
      desc: '토큰의 히트 포인트가 0이 되면 내성 굴림 없이 집중을 끝냅니다.',
    },
    bonus_attribute: {
      label: '보너스 속성',
      desc: '집중 내성 굴림에 더하는 시트 속성입니다. constitution_save_mod는 D&D 5e 2014 및 2024 시트에서 작동합니다.',
    },
    debug: {
      label: '디버그 모드',
      desc: '지원 요청에 쓸 수 있도록 주문 감지와 내성 굴림에 관한 기록을 API 콘솔에 남깁니다.',
    },
    support_mode: {
      label: '지원 모드',
      desc: '디버그 모드가 남기는 기록의 양: 기본 (짧게) 또는 상세.',
    },
    showReadyMessage: {
      label: '불러올 때 준비 메시지 표시',
      desc: 'API 샌드박스가 시작될 때마다 메뉴, 도움말, 상태 버튼이 있는 짧은 카드를 GM에게 귓속말로 보냅니다.',
    },
  },
  help: {
    menu: '아무것도 선택하지 않았을 때 (GM): 설정을 엽니다. 토큰을 선택했을 때: 집중을 시작하거나 끝냅니다.',
    toggle:
      '선택한 토큰으로 주문에 집중을 시작합니다. 다른 주문 이름을 지정하면 전환되고, 다시 실행하면 끝납니다.',
    end: '선택한 토큰의 집중을 끝냅니다.',
    status: '집중 중인 캐릭터를 종료 버튼과 함께 보여 줍니다.',
    config: '설정을 바꿉니다. 예: config auto_roll_save|false.',
    advantageMenu: '집중 내성 굴림을 이점으로 굴릴 캐릭터를 고릅니다.',
    toggleAdvantage: '캐릭터 한 명의 이점을 켜거나 끕니다.',
    roll: '알림의 굴림 또는 이점 버튼으로 내성 굴림을 합니다.',
    journal: '도움말 핸드아웃과 명령 패널 핸드아웃을 다시 만듭니다.',
    reset: '모든 설정을 기본값으로 되돌립니다.',
    help: '이 목록을 보여 줍니다.',
    footer: '자세한 설명은 "{help}" 핸드아웃에, 버튼은 "{deck}" 핸드아웃에 있습니다.',
    playerFooter: '먼저 자신의 토큰을 선택하세요.',
  },
  errors: {
    noSelection: '먼저 토큰을 선택하세요.',
    notYours: '자신이 조종하는 토큰의 집중만 바꿀 수 있습니다.',
    gmOnly: '그 명령어는 GM만 쓸 수 있습니다.',
    notConcentrating: '그 토큰은 집중하고 있지 않습니다.',
    unknownSetting: '"{key}"라는 설정은 없습니다.',
    badSettingValue: '"{value}"은(는) {key}에 쓸 수 없는 값입니다.',
    rollExpired: '그 버튼은 만료되었습니다.',
    unknownCharacter: '그 캐릭터는 더 이상 없습니다.',
    internal: '문제가 생겼습니다. 자세한 내용은 API 콘솔에 있습니다.',
  },
  hints: {
    noSelection: '시전자의 토큰을 선택한 뒤 명령어를 다시 실행하세요.',
    rollExpired:
      '버튼은 한 번만, 10분 동안 작동합니다. 새 버튼이 필요하면 토큰에 다시 피해를 주세요.',
    unknownSetting: '아무것도 선택하지 않고 명령어를 입력하면 설정이 보입니다.',
  },
  warnings: {
    unknownMarker:
      '상태 마커 "{marker}"은(는) 이 게임의 마커가 아닙니다. 설정에서 다른 마커를 고르세요.',
  },
  deck: {
    subtitle: '명령 패널',
    selected: '선택한 토큰',
    selectedDesc: '먼저 시전자의 토큰을 선택하세요.',
    table: '테이블',
    tableDesc: '누가 집중 중인지, 누가 내성 굴림에 이점을 받는지 확인합니다.',
    tools: '도구',
    toolsDesc: '설정, 명령어 목록, 핸드아웃.',
    footer: '자세한 설명은 "{help}" 핸드아웃에 있습니다.',
  },
  handout: {
    versionLabel: '버전',
    subtitle: 'D&D 5e용 집중 마커, 알림, 내성 굴림',
    overview: {
      heading: '개요',
      body: 'Concentration은 누가 어떤 주문에 집중하고 있는지 추적합니다. 시전자의 토큰에 마커를 붙이고, 그 토큰이 피해를 입으면 건강 내성 굴림을 굴리거나 요청하며, 집중이 끝나면 테이블에 알립니다.',
    },
    quickStart: {
      heading: '빠른 시작',
      steps: [
        '시전자의 토큰을 선택하고 !concentration 뒤에 주문 이름을 입력합니다. 예: !concentration Bless.',
        '토큰의 바 버블에서 히트 포인트를 바꿉니다. 내성 굴림은 DC 10 또는 받은 피해의 절반 중 높은 쪽으로 굴립니다.',
        '같은 명령어를 다시 실행하거나 마커를 떼면 집중이 끝납니다.',
        '아무것도 선택하지 않고 !concentration을 입력하면 설정이 열립니다.',
      ],
    },
    concentrating: {
      heading: '집중',
      points: [
        '다른 주문 이름을 지정하면, 새 집중 주문을 시전할 때처럼 집중이 그 주문으로 바뀝니다.',
        '토큰에 직접 마커를 붙이면 주문 없이 집중이 시작되고, 마커를 떼거나 토큰을 지우면 끝납니다.',
        '집중 중인 캐릭터에 연결된 새 토큰에는 마커가 붙고, 마커가 붙은 채로 붙여 넣은 토큰도 추적합니다.',
        '히트 포인트 바가 연결된 같은 캐릭터의 토큰들은 집중을 공유합니다. 시트 하나로 만든 고블린 무리처럼 연결되지 않은 토큰은 각자 따로 집중합니다.',
        '집중이 시작, 전환, 종료될 때마다 모두에게 메시지가 보입니다. 알림 대상 설정으로 바꿀 수 있습니다.',
      ],
    },
    saves: {
      heading: '집중 내성 굴림',
      points: [
        'DC는 10과 받은 피해의 절반 중 높은 쪽이며, 최대 DC 30입니다.',
        '수정치는 캐릭터 시트의 보너스 속성에서 가져옵니다. 값이 없으면 0으로 계산합니다.',
        '자동 내성 굴림을 켜면 바로 굴립니다. 꺼져 있으면 알림에 플레이어나 GM을 위한 굴림 버튼과 이점 버튼이 붙습니다.',
        '내성 굴림에 실패하면 집중이 끝납니다. HP 0에서 종료가 켜져 있으면 히트 포인트가 0이 될 때 내성 굴림 없이 끝납니다.',
        '이점 메뉴로 전쟁 시전자(War Caster) 재주처럼 캐릭터의 자동 내성 굴림에 이점을 줄 수 있습니다.',
      ],
    },
    automatic: {
      heading: '시트에서 시전한 주문',
      points: [
        '집중 마커 자동 추가가 켜져 있으면, D&D 5e 2014 (OGL) 또는 2024 시트에서 집중 주문을 시전할 때 마커가 붙습니다.',
        '시전자가 보고 있는 페이지의 토큰에 마커가 붙습니다. 그 페이지에 없으면 어느 페이지의 토큰이든 붙습니다.',
        'GM, 다른 Mod, 또는 그 캐릭터의 플레이어가 보낸 카드만 인정합니다. 같은 주문을 다시 시전해도 아무것도 바뀌지 않습니다.',
        '전쟁 시전자 재주처럼 본문에서 집중을 언급하기만 하는 D&D 2024 카드는 집중을 시작할 수는 있지만 주문을 대체하지는 않습니다.',
        'D&D 2024 시트는 Experimental API 서버가 필요할 수 있습니다. 주문이 감지되거나 감지되지 않은 이유는 디버그 모드를 켜서 확인하세요.',
      ],
    },
    players: {
      heading: '플레이어',
      points: [
        '플레이어는 자신이 조종하는 토큰의 집중을 시작하고 끝낼 수 있으며, 자신의 내성 굴림에서 굴림 버튼과 이점 버튼을 쓸 수 있습니다.',
        '알림 대상을 캐릭터로 설정하면 메시지가 캐릭터의 플레이어와 GM에게 귓속말로 전달됩니다.',
      ],
    },
    commands: {
      heading: '명령어',
      intro: 'ScriptCards 같은 다른 Mod도 이 명령어를 보낼 수 있습니다.',
      colCommand: '명령어',
      colDesc: '기능',
    },
    settings: {
      heading: '설정',
      intro:
        '설정 카드의 버튼이나 config <key>|<value>로 설정을 바꿉니다. 일부는 Mod 페이지에서도 설정할 수 있습니다.',
      colKey: '키',
      colName: '이름',
      colDesc: '기능',
    },
    upgrading: {
      heading: '버전 1.0에서 업그레이드',
      points: [
        '설정, 이점 목록, 모든 명령어가 그대로 작동합니다.',
        '이제 메시지가 집중이 언제, 어떤 주문에서 끝났는지 알려 줍니다.',
        '이미 마커가 붙은 토큰은 시작할 때 자동으로 인식합니다.',
      ],
    },
    troubleshooting: {
      heading: '문제 해결',
      points: [
        '히트 포인트가 줄어도 내성 굴림이 없음: 토큰에 마커가 있는지, HP 바가 바꾼 바와 같은지 확인하세요. AlterBars 같은 다른 Mod가 준 피해는 그 명령 후 2초 안에 감지됩니다.',
        '수정치가 0임: 보너스 속성을 캐릭터 시트와 대조해 확인하세요.',
        '시트에서 시전한 주문이 감지되지 않음: 디버그 모드를 켜고 주문을 다시 시전한 뒤 API 콘솔을 확인하세요.',
        '두 캐릭터의 이름이 같음: 감지는 처음 일치하는 캐릭터를 씁니다. 캐릭터마다 다른 이름을 붙이세요.',
      ],
    },
    languages: {
      heading: '언어',
      body: 'Concentration은 아래 언어로 번역되어 있습니다. 언어 설정에서 고르세요.',
      colCode: '코드',
      colName: '언어',
      colNative: '고유 이름',
      switch: '코드를 클릭하면 그 언어로 바뀝니다.',
    },
    credits: {
      heading: '만든 사람',
      original: '원작 Mod 제작자:',
      maintainer: '관리자:',
      support: '버그와 아이디어는 Roll20 Mod 포럼이나 GitHub에 알려 주세요.',
    },
    footer: '모든 동작의 버튼은 "{deck}" 핸드아웃에 있습니다.',
  },
};

export default TRANSLATION;
