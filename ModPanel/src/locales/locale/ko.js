const TRANSLATION = {
  titles: {
    menu: 'ModPanel',
    settings: 'ModPanel 설정',
    help: 'ModPanel 명령어',
    test: 'Mod Panel for Roll20 테스트 카드',
    wizard: '설정 마법사',
    status: '파티 상태',
    note: '메모',
    publicCard: '공개 메시지',
    journal: '핸드아웃',
  },
  welcome: {
    body: '**ModPanel {version}**이(가) 설치되었습니다. Mod Panel for Roll20 브라우저 확장 프로그램의 동반 Mod입니다. 테스트 카드를 보내면 확장 프로그램이 Mod 카드를 채팅에서 사이드 패널로 옮기는 모습을 볼 수 있습니다.',
  },
  ready: {
    body: '**ModPanel {version}** 준비 완료.',
    hint: 'API 샌드박스가 시작될 때마다 짧은 준비 카드를 보려면 설정에서 "{setting}"을(를) 켜세요.',
  },
  menu: {
    body: '테스트 카드를 보내 Mod Panel for Roll20 확장 프로그램을 사용해 보거나, 도움말 핸드아웃을 열어 기능과 다른 Mod에서 사용하는 방법을 알아보세요.',
  },
  test: {
    intro:
      '각 버튼은 서로 다른 종류의 카드를 보냅니다. 확장 프로그램이 있으면 표시된 카드는 패널로 이동하고, 없으면 채팅에 남습니다.',
    wizardStep: '{steps}단계 중 {step}단계: {text}',
    wizardSize: '크기를 고르세요.',
    wizardColour: '색을 고르세요.',
    wizardConfirm: '확인하세요.',
    wizardKeyNote: '모든 단계가 같은 키를 가지므로 각 단계가 이전 단계를 대체합니다.',
    wizardDone: '**완료.** 세 단계를 모두 마쳤습니다.',
    wizardCancelled: '취소했습니다.',
    status: '예시 HP: **{value}** / {max} ({count}번 새로 고침).',
    statusNote: '이 카드에는 키가 있으므로 새로 고침하면 패널에서 대체됩니다.',
    note: '메모 {count}: 메모에는 키가 없으므로 쌓입니다.',
    plainFirst:
      '표시 없는 일반 귓속말 A. 확장 프로그램은 이 귓속말을 Mod의 카드로 보고 옮깁니다. 단, "{sender}"이(가) 절대 옮기지 않을 발신자 목록에 있으면 옮기지 않습니다.',
    plainSecond: '같은 발신자의 일반 귓속말 B. 그래서 Roll20이 이름을 생략합니다.',
    publicBody:
      '표시 없이 모두에게 보내는 공개 메시지. 확장 프로그램은 이 메시지를 절대 옮기지 않습니다.',
  },
  buttons: {
    menu: '메뉴',
    test: '테스트 카드',
    help: '도움말',
    settings: '설정',
    hideReady: '시작 시 숨기기',
    wizard: '마법사',
    status: '상태',
    note: '메모',
    plain: '일반 귓속말',
    public: '공개 메시지',
    small: '작게',
    large: '크게',
    red: '빨강',
    blue: '파랑',
    confirm: '확인',
    cancel: '취소',
    startAgain: '다시 시작',
    refresh: '새로 고침',
  },
  values: {
    on: '켜짐',
    off: '꺼짐',
  },
  settings: {
    language: {
      label: '언어',
      desc: '카드와 도움말 핸드아웃의 언어.',
    },
    allowPlayerTest: {
      label: '플레이어도 테스트 카드 전송 가능',
      desc: '플레이어가 자신에게 테스트 카드를 보낼 수 있게 합니다. 끄면 GM만 보낼 수 있습니다.',
    },
    showReadyMessage: {
      label: '시작 시 준비 메시지 표시',
      desc: 'API 샌드박스가 시작될 때마다 메뉴, 도움말, 설정 버튼이 있는 짧은 카드를 GM에게 귓속말로 보냅니다.',
    },
  },
  help: {
    menu: '메뉴를 엽니다.',
    test: '테스트 카드 메뉴를 엽니다.',
    testParts:
      '테스트 카드 하나를 보냅니다: 마법사, 상태 카드, 메모, 일반 귓속말 두 개 또는 공개 메시지.',
    set: '설정을 열거나 하나를 변경합니다.',
    journal: '도움말 핸드아웃을 다시 만듭니다.',
    help: '이 명령어 목록을 표시합니다.',
    handout: '전체 안내는 {handout} 핸드아웃에 있습니다.',
  },
  journal: {
    rebuilt: '도움말 핸드아웃을 다시 만들었습니다.',
  },
  errors: {
    gmOnly: '이 ModPanel 명령어는 GM만 사용할 수 있습니다.',
    playerTestOff: 'GM이 플레이어의 테스트 카드 전송을 허용하지 않았습니다.',
    unknownCommand: '알 수 없는 ModPanel 명령어: {command}',
    badSetting: '{key}을(를) "{value}"(으)로 설정할 수 없습니다.',
    badSettingHint: '!modpanel set으로 설정을 열고 버튼을 사용하세요.',
    internal: 'ModPanel에서 문제가 발생했습니다. 자세한 내용은 API 콘솔에 있습니다.',
  },
  handout: {
    subtitle: 'Mod Panel for Roll20 브라우저 확장 프로그램의 동반 Mod',
    versionLabel: '버전',
    overview: {
      heading: '소개',
      body: 'Mod Panel for Roll20은 Mod 카드(메뉴, 프롬프트, 마법사, 상태 카드)를 채팅에서 사이드 패널로 옮겨 채팅을 플레이어에게 돌려주는 브라우저 확장 프로그램입니다. Mod가 패널용으로 표시한 카드, 모든 Mod가 귓속말로 보낸 카드, 목록에 넣은 발신자의 카드를 옮기며, 공개 메시지와 나머지는 모두 채팅에 남습니다.',
      unchanged:
        '바뀌는 것은 내 브라우저에 보이는 화면뿐입니다. 게임이나 채팅 기록에서는 아무것도 삭제되지 않습니다. 확장 프로그램이 없거나 꺼져 있으면 채팅에 모든 카드가 예전과 똑같이 보이므로, 사용하는 플레이어와 사용하지 않는 플레이어가 한 테이블에 섞여 있어도 됩니다.',
    },
    install: {
      heading: '확장 프로그램 설치',
      stores:
        '확장 프로그램이 공개되면 Chrome Web Store, Microsoft Edge Add-ons, Firefox Add-ons 링크를 여기에 추가합니다. 그때까지는 압축 해제된 상태로 로드하세요:',
      steps: [
        '브라우저의 확장 프로그램 페이지를 엽니다(Chrome은 chrome://extensions, Edge는 edge://extensions).',
        '개발자 모드를 켭니다.',
        '압축해제된 확장 프로그램을 로드합니다를 클릭하고 확장 프로그램 폴더를 선택합니다.',
        'Roll20 게임을 열거나 새로 고칩니다. 채팅 옆에 패널이 나타납니다.',
      ],
      firefox:
        'Firefox에서는 about:debugging#/runtime/this-firefox를 열고 Load Temporary Add-on(임시 부가 기능 로드)을 클릭한 다음 확장 프로그램 폴더의 manifest.json 파일을 선택합니다. Firefox를 닫을 때까지 유지됩니다.',
      mod: '이 Mod는 선택 사항으로, 확장 프로그램은 이 Mod 없이도 작동합니다. 설치하면 테스트 카드와 이 안내를 사용할 수 있고, 다른 Mod가 이 Mod의 API로 카드를 표시할 수 있습니다.',
    },
    using: {
      heading: '패널 사용하기',
      points: [
        '확장 프로그램은 각자 설치합니다. GM과 각 플레이어는 자신에게 귓속말로 온 카드만 봅니다.',
        '패널은 Roll20의 밝은 테마나 어두운 테마를 따르며, 설정(⚙)에서 둘 중 하나로 고정할 수도 있습니다.',
        '설정에서 떠 있는 창이나 왼쪽 사이드 패널을 선택합니다. 떠 있는 창은 제목 표시줄을 끌어 옮기고 모서리에서 크기를 조절합니다. 왼쪽 사이드 패널은 화면 왼쪽 가장자리에 놓이며 Roll20 도구 모음을 오른쪽으로 옮깁니다.',
        '⧉는 패널을 별도의 창으로 엽니다. 예를 들어 두 번째 모니터에 둘 수 있습니다. 그 창을 닫거나 ⧉를 다시 클릭하면 패널이 돌아옵니다.',
        '위쪽 드롭다운에서 모든 Mod의 카드나 선택한 Mod의 카드만 표시할 수 있습니다.',
        '패널의 버튼은 채팅에서와 똑같이 작동합니다. 클릭하면 내 이름으로 Mod 명령어가 실행됩니다.',
        '카드의 ×는 그 카드를 닫고, Mod 제목의 ×는 그 Mod의 카드를 모두 지웁니다. –는 떠 있는 창을 제목 표시줄로 접고, «는 왼쪽 사이드 패널을 좁은 띠로 접습니다. 접혀 있는 동안에는 새 카드 수를 셉니다.',
        '설정(⚙)의 Move cards from any Mod는 처음부터 켜져 있습니다. Mod가 귓속말로 보내는 카드는 카드를 표시하지 않는 Mod의 것이라도 모두 패널로 옮깁니다. 그 아래에는 카드를 항상 옮길 발신자와 카드를 절대 옮기지 않을 발신자를 넣을 수 있습니다.',
        'Move Mod cards out of chat 체크를 해제하면 모든 카드가 한 번에 채팅으로 돌아갑니다. 예를 들어 Roll20 지원팀이 확장 프로그램을 끄라고 할 때 쓰세요.',
        '새로 고침하면 패널이 채팅 기록에서 다시 만들어집니다. noarchive로 보낸 카드는 기록에 없으므로 채팅에서와 마찬가지로 사라집니다.',
      ],
    },
    testing: {
      heading: '테스트 카드',
      intro:
        '!modpanel test를 입력하거나 메뉴에서 테스트 카드를 클릭하세요. 카드는 요청한 사람에게 귓속말로 갑니다(GM이 허용하면 플레이어에게도):',
      points: [
        '마법사: 하나의 키를 공유하는 세 단계로, 패널에는 현재 단계만 보입니다. 취소하면 끝납니다.',
        '상태: 키가 있는 카드로, 새로 고침하면 제자리에서 대체됩니다.',
        '메모: 메모에는 키가 없으므로 쌓입니다.',
        '일반 귓속말: 두 번째 발신자의 표시 없는 귓속말 두 개로, 모든 Mod의 귓속말을 옮기는 설정과 발신자 목록을 시험할 때 씁니다.',
        '공개 메시지: 모두에게 보내므로 항상 채팅에 남습니다.',
      ],
    },
    authors: {
      heading: 'Mod 제작자용',
      intro: '카드를 패널로 보내려면 카드 안 아무 곳에나 숨겨진 마커 span을 넣으세요:',
      points: [
        'mod는 패널에서 카드를 묶는 단위입니다. 영문자, 숫자, - 및 _만 사용하세요.',
        'key는 선택 사항입니다. 같은 mod와 key를 가진 새 카드는 이전 카드를 대체하므로, 마법사는 현재 단계만 보여 줍니다. key가 없는 카드는 쌓입니다.',
        'title은 선택 사항이며 카드 머리글에 표시됩니다. |를 포함하면 안 됩니다.',
        '확장 프로그램이 없으면 span은 보이지 않습니다. Roll20이 display:none span을 그대로 두므로 채팅에는 카드가 평소처럼 보입니다.',
        '카드 HTML에 이중 대괄호(인라인 굴림)를 절대 넣지 마세요. Roll20이 이를 굴리며, 잘못된 것은 API 샌드박스를 멈추게 할 수 있습니다.',
        '채팅에서는 별표 두 개로 감싼 텍스트가 기울임꼴이 됩니다. 별표 문자 자체를 보내려면 &#42;를 쓰세요.',
      ],
      apiIntro:
        'ModPanel이 설치되어 있으면 ModPanel.tag(mod, key, title)을 사용하세요. mod와 key를 정리하고, title에서 |를 없애고 이스케이프한 뒤 span을 반환합니다:',
      fallbackIntro:
        'ModPanel 없이도 Mod가 작동하도록 이 도우미를 Mod에 복사하세요. ModPanel이 없으면 span을 직접 만들므로 값은 위 규칙을 지키세요:',
    },
    privacy: {
      heading: '개인 정보',
      body: '카드에 비밀을 넣지 마세요. 패널의 카드는 채팅의 귓속말보다 더 비공개인 것이 아닙니다.',
    },
    commands: {
      heading: '명령어',
      intro:
        '플레이어는 테스트 카드만, 그것도 GM이 허용할 때만 쓸 수 있습니다. 다른 명령어는 모두 GM용입니다.',
      colCommand: '명령어',
      colDesc: '기능',
    },
    settings: {
      heading: '설정',
      intro: '!modpanel set으로 바꾸거나, API Scripts 화면의 Mod 페이지에서 바꾸세요.',
      colKey: '설정',
      colName: '이름',
      colDesc: '기능',
    },
    languages: {
      heading: '언어',
      body: '카드와 이 핸드아웃은 24개 언어로 제공됩니다.',
      switch: '코드를 클릭하면 그 언어로 바뀝니다.',
      colCode: '코드',
      colName: '언어',
      colNative: '현지어 이름',
    },
    credits: {
      heading: '제작',
      maintainer: '작성자',
    },
    footer: '메뉴를 보려면 !modpanel을 입력하세요.',
  },
};

export default TRANSLATION;
