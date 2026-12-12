const TRANSLATION = {
  titles: {
    menu: 'Definições do Concentration',
    help: 'Comandos do Concentration',
    status: 'Quem está a concentrar-se',
    advantage: 'Vantagem nos testes de concentração',
    reset: 'Repor o Concentration',
    concentration: 'Concentração',
    save: 'Teste de concentração',
    check: 'Teste de concentração necessário',
  },
  welcome: {
    body: 'O Concentration {version} está pronto. Para começar, selecione o token de um conjurador e escreva {command} seguido do nome de uma magia. O menu tem as definições.',
  },
  ready: {
    body: 'O Concentration {version} está pronto.',
    hint: 'Para ver um cartão curto de pronto sempre que a sandbox da API arrancar, ative «{setting}» nas Definições.',
  },
  messages: {
    migrated:
      'Atualizado a partir da versão 1.0. As suas definições e a sua lista de vantagem foram mantidas, e as suas macros antigas continuam a funcionar.',
    reconciled:
      'Sincronizado com o mapa: tokens em concentração encontrados: {added}; entradas antigas removidas: {dropped}.',
    settingChanged: '{setting} passou a {value}.',
    confirmReset:
      'Repor todas as definições nos valores predefinidos e limpar a lista de vantagem? Os marcadores de concentração no mapa mantêm-se.',
    reset: 'Definições repostas nos valores predefinidos.',
    journal: 'Folhetos reconstruídos: {help} e {deck}.',
  },
  notices: {
    started: '{name} está agora a concentrar-se em {spell}.',
    startedNoSpell: '{name} está agora a concentrar-se.',
    switched: '{name} deixa de se concentrar em {old} e está agora a concentrar-se em {spell}.',
    switchedNoSpell: '{name} está agora a concentrar-se.',
    ended: '{name} já não está a concentrar-se em {spell}.',
    endedNoSpell: '{name} já não está a concentrar-se.',
    lost: '{name} perde a concentração em {spell}.',
    lostNoSpell: '{name} perde a concentração.',
    kept: '{name} mantém a concentração em {spell}.',
    keptNoSpell: '{name} mantém a concentração.',
    zeroHp: '{name} desce a 0 pontos de vida e perde a concentração em {spell}.',
    zeroHpNoSpell: '{name} desce a 0 pontos de vida e perde a concentração.',
    checkNeeded:
      '{name} tem de fazer um teste de resistência de Constituição para manter a concentração: {dc}.',
  },
  save: {
    dc: 'CD',
    dcValue: 'CD {dc}',
    modifier: 'Modificador',
    roll: 'Lançamento',
    advantageRoll: '{first} e {second} (vantagem)',
    success: 'Sucesso',
    failure: 'Falha',
  },
  menu: {
    concentratingCount: 'Em concentração agora: {count}',
    settings: 'Definições',
    footer: 'Escreva {command} para voltar aqui. Todos os botões estão também no folheto «{deck}».',
  },
  status: {
    none: 'Ninguém está a concentrar-se.',
  },
  advantage: {
    intro:
      'As personagens definidas como Ativado fazem os testes de concentração com vantagem, como com o talento Conjurador de Guerra. Isto aplica-se aos testes automáticos.',
    none: 'Não há personagens neste jogo.',
  },
  buttons: {
    roll: 'Lançar',
    advantage: 'Vantagem',
    status: 'Estado',
    advantageMenu: 'Menu de vantagem',
    help: 'Ajuda',
    reset: 'Repor',
    confirmReset: 'Repor definições',
    end: 'Terminar',
    menu: 'Menu',
    concentrate: 'Concentrar-se em…',
    toggle: 'Alternar',
    journal: 'Reconstruir folhetos',
    deck: 'Painel de comandos',
    hideReady: 'Ocultar ao carregar',
  },
  prompts: {
    spell: 'Magia',
  },
  values: {
    on: 'Ativado',
    off: 'Desativado',
    bar: 'Barra {bar}',
    unnamed: 'Sem nome',
    sendTo: {
      everyone: 'Todos',
      character: 'Personagem',
      gm: 'Mestre',
    },
    supportMode: {
      basic: 'Básico',
      detailed: 'Detalhado',
    },
  },
  settings: {
    language: {
      label: 'Idioma',
      desc: 'O idioma das mensagens do chat e dos folhetos.',
    },
    command: {
      label: 'Comando',
      desc: 'O comando do chat, sem o «!». As macros da versão 1.0 usam concentration.',
    },
    statusmarker: {
      label: 'Marcador de estado',
      desc: 'O marcador de token que indica a concentração. Podem ser usados marcadores de token personalizados.',
    },
    bar: {
      label: 'Barra de PV',
      desc: 'A barra do token que guarda os pontos de vida. O dano nessa barra provoca um teste de concentração.',
    },
    send_reminder_to: {
      label: 'Enviar lembrete a',
      desc: 'Quem vê as mensagens e os testes de concentração: todos, o Mestre ou os jogadores da personagem (o Mestre recebe uma cópia).',
    },
    auto_add_concentration_marker: {
      label: 'Marcador auto. de conc.',
      desc: 'Coloca o marcador quando uma magia de concentração é lançada a partir de uma ficha.',
      hint: 'Fichas de D&D 5e 2014 (OGL) e 2024.',
    },
    auto_roll_save: {
      label: 'Teste automático',
      desc: 'Lança o teste assim que um token em concentração sofre dano. Quando desativado, o lembrete tem os botões Lançar e Vantagem.',
    },
    show_roll_button: {
      label: 'Botão de lançamento',
      desc: 'Acrescenta os botões Lançar e Vantagem ao lembrete quando Teste automático está desativado.',
    },
    end_at_zero: {
      label: 'Terminar a 0 PV',
      desc: 'Termina a concentração sem teste quando um token desce a 0 pontos de vida.',
    },
    bonus_attribute: {
      label: 'Atributo de bónus',
      desc: 'O atributo da ficha somado aos testes de concentração. constitution_save_mod funciona nas fichas de D&D 5e 2014 e 2024.',
    },
    debug: {
      label: 'Modo de depuração',
      desc: 'Escreve notas sobre a deteção de magias e os testes na consola da API, para pedidos de suporte.',
    },
    support_mode: {
      label: 'Modo de suporte',
      desc: 'Quanto escreve o Modo de depuração: Básico (curto) ou Detalhado.',
    },
    showReadyMessage: {
      label: 'Mostrar a mensagem de pronto ao carregar',
      desc: 'Sussurra ao Mestre um cartão curto com os botões Menu, Ajuda e Estado sempre que a sandbox da API arranca.',
    },
  },
  help: {
    menu: 'Sem nada selecionado (Mestre): abre as definições. Com tokens selecionados: inicia ou termina a concentração.',
    toggle:
      'Os tokens selecionados começam a concentrar-se numa magia. Indique outra magia para mudar; execute o comando de novo para terminar.',
    end: 'Termina a concentração dos tokens selecionados.',
    status: 'Lista quem está a concentrar-se, com botões Terminar.',
    config: 'Altera uma definição, por exemplo config auto_roll_save|false.',
    advantageMenu: 'Escolhe que personagens fazem os testes de concentração com vantagem.',
    toggleAdvantage: 'Ativa ou desativa a vantagem de uma personagem.',
    roll: 'Lança um teste a partir do botão Lançar ou Vantagem de um lembrete.',
    journal: 'Reconstrói os folhetos de ajuda e do painel de comandos.',
    reset: 'Repõe todas as definições nos valores predefinidos.',
    help: 'Mostra esta lista.',
    footer:
      'As instruções completas estão no folheto «{help}»; os botões estão no folheto «{deck}».',
    playerFooter: 'Selecione primeiro o seu token.',
  },
  errors: {
    noSelection: 'Selecione primeiro um token.',
    notYours: 'Só pode alterar a concentração dos tokens que controla.',
    gmOnly: 'Só o Mestre pode usar esse comando.',
    notConcentrating: 'Esse token não está a concentrar-se.',
    unknownSetting: 'Não existe nenhuma definição chamada «{key}».',
    badSettingValue: '«{value}» não é um valor válido para {key}.',
    rollExpired: 'Esse botão expirou.',
    unknownCharacter: 'Essa personagem já não existe.',
    internal: 'Algo correu mal. A consola da API tem os detalhes.',
  },
  hints: {
    noSelection: 'Selecione o token do conjurador e execute o comando de novo.',
    rollExpired:
      'Os botões funcionam uma só vez e durante 10 minutos. Cause dano ao token outra vez para obter um novo.',
    unknownSetting: 'Escreva o comando sem nada selecionado para ver as definições.',
  },
  warnings: {
    unknownMarker:
      'O marcador de estado «{marker}» não é um dos marcadores deste jogo. Escolha outro nas definições.',
  },
  deck: {
    subtitle: 'Painel de comandos',
    selected: 'Tokens selecionados',
    selectedDesc: 'Selecione primeiro o token do conjurador.',
    table: 'A mesa',
    tableDesc: 'Veja quem está a concentrar-se e quem tem vantagem nos testes.',
    tools: 'Ferramentas',
    toolsDesc: 'As definições, a lista de comandos e os folhetos.',
    footer: 'As instruções completas estão no folheto «{help}».',
  },
  handout: {
    versionLabel: 'Versão',
    subtitle: 'Marcadores, lembretes e testes de concentração para D&D 5e',
    overview: {
      heading: 'Visão geral',
      body: 'O Concentration regista quem está a concentrar-se em que magia. Coloca um marcador no token do conjurador, lança (ou pede) um teste de resistência de Constituição quando esse token sofre dano e avisa a mesa quando a concentração termina.',
    },
    quickStart: {
      heading: 'Início rápido',
      steps: [
        'Selecione o token do conjurador e escreva !concentration seguido da magia, por exemplo !concentration Bênção.',
        'Altere os pontos de vida do token na bolha da barra. É lançado um teste com CD 10, ou igual a metade do dano se esta for maior.',
        'Execute o mesmo comando outra vez, ou retire o marcador, para terminar a concentração.',
        'Escreva !concentration sem nada selecionado para abrir as definições.',
      ],
    },
    concentrating: {
      heading: 'Concentrar-se',
      points: [
        'Indicar outra magia passa a concentração para essa magia, tal como lançar uma nova magia de concentração.',
        'Pôr o marcador à mão num token inicia a concentração sem magia; retirá-lo, ou apagar o token, termina-a.',
        'Um novo token ligado de uma personagem em concentração recebe o marcador, e um token colado que já tem o marcador passa a ser acompanhado.',
        'Os tokens de uma mesma personagem com a barra de pontos de vida ligada partilham a concentração. Os tokens não ligados, como um bando de goblins de uma só ficha, concentram-se cada um por si.',
        'Todos veem uma mensagem quando a concentração começa, muda ou termina, a não ser que Enviar lembrete a diga o contrário.',
      ],
    },
    saves: {
      heading: 'Testes de concentração',
      points: [
        'A CD é 10 ou metade do dano sofrido, o que for maior, até um máximo de CD 30.',
        'O modificador vem do Atributo de bónus na ficha da personagem; um valor em falta conta como 0.',
        'Teste automático lança de imediato. Quando desativado, o lembrete tem os botões Lançar e Vantagem para o jogador ou o Mestre.',
        'Um teste falhado termina a concentração. Com Terminar a 0 PV ativado, descer a 0 pontos de vida termina-a sem teste.',
        'O Menu de vantagem dá a uma personagem vantagem nos testes automáticos, tal como o talento Conjurador de Guerra (War Caster).',
      ],
    },
    automatic: {
      heading: 'Magias lançadas a partir da ficha',
      points: [
        'Com Marcador auto. de conc. ativado, lançar uma magia de concentração a partir de uma ficha de D&D 5e 2014 (OGL) ou 2024 coloca o marcador.',
        'São marcados os tokens do conjurador na página que está a ver; se não houver nenhum, os de qualquer página.',
        'Só contam os cartões do Mestre, de outro Mod ou de um dos jogadores da personagem. Lançar a mesma magia outra vez não muda nada.',
        'Um cartão de D&D 2024 que só menciona concentração no texto, como o talento Conjurador de Guerra, pode iniciar a concentração, mas nunca substitui uma magia.',
        'As fichas de D&D 2024 podem precisar do servidor de API Experimental. Ative o Modo de depuração para ver porque é que uma magia foi ou não detetada.',
      ],
    },
    players: {
      heading: 'Jogadores',
      points: [
        'Os jogadores podem iniciar e terminar a concentração dos tokens que controlam, e usar os botões Lançar e Vantagem nos seus próprios testes.',
        'Com Enviar lembrete a definido como Personagem, as mensagens são sussurradas aos jogadores da personagem e ao Mestre.',
      ],
    },
    commands: {
      heading: 'Comandos',
      intro: 'Outros Mods, como o ScriptCards, também podem enviar estes comandos.',
      colCommand: 'Comando',
      colDesc: 'O que faz',
    },
    settings: {
      heading: 'Definições',
      intro:
        'Altere as definições com os botões do cartão de definições, ou com config <key>|<value>. Algumas também podem ser definidas na página do Mod.',
      colKey: 'Chave',
      colName: 'Nome',
      colDesc: 'O que faz',
    },
    upgrading: {
      heading: 'Atualizar a partir da versão 1.0',
      points: [
        'As definições, a lista de vantagem e todos os comandos continuam a funcionar.',
        'As mensagens passam a indicar quando a concentração termina, e em que magia.',
        'Os tokens que já têm o marcador são reconhecidos no arranque.',
      ],
    },
    troubleshooting: {
      heading: 'Resolução de problemas',
      points: [
        'Nenhum teste quando os pontos de vida descem: verifique se o token tem o marcador e se Barra de PV é a barra que alterou. O dano de outros Mods, como o AlterBars, é detetado até 2 segundos depois do respetivo comando.',
        'O modificador é 0: compare o Atributo de bónus com a ficha da personagem.',
        'As magias lançadas a partir da ficha não são detetadas: ative o Modo de depuração, lance a magia outra vez e leia a consola da API.',
        'Duas personagens têm o mesmo nome: a deteção usa a primeira correspondência. Dê nomes únicos às personagens.',
      ],
    },
    languages: {
      heading: 'Idiomas',
      body: 'O Concentration está traduzido para os idiomas abaixo. Escolha um com a definição Idioma.',
      colCode: 'Código',
      colName: 'Idioma',
      colNative: 'Nome nativo',
      switch: 'Clique num código para mudar para esse idioma.',
    },
    credits: {
      heading: 'Créditos',
      original: 'Mod original de',
      maintainer: 'Mantido por',
      support: 'Comunique erros e ideias no fórum de Mods do Roll20 ou no GitHub.',
    },
    footer: 'Os botões para cada ação estão no folheto «{deck}».',
  },
};

export default TRANSLATION;
