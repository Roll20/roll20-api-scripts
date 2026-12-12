const TRANSLATION = {
  titles: {
    menu: 'Configurações do Concentration',
    help: 'Comandos do Concentration',
    status: 'Quem está se concentrando',
    advantage: 'Vantagem nos testes de concentração',
    reset: 'Reiniciar o Concentration',
    concentration: 'Concentração',
    save: 'Teste de concentração',
    check: 'Teste de concentração necessário',
  },
  welcome: {
    body: 'O Concentration {version} está pronto. Para começar, selecione o token de um conjurador e digite {command} seguido do nome de uma magia. O menu tem as configurações.',
  },
  ready: {
    body: 'O Concentration {version} está pronto.',
    hint: 'Para ver um cartão curto de pronto sempre que o sandbox da API iniciar, ative "{setting}" em Configurações.',
  },
  messages: {
    migrated:
      'Atualizado da versão 1.0. Suas configurações e sua lista de vantagem foram mantidas, e suas macros antigas continuam funcionando.',
    reconciled:
      'Sincronizado com o mapa: tokens em concentração encontrados: {added}; entradas antigas removidas: {dropped}.',
    settingChanged: '{setting} agora é {value}.',
    confirmReset:
      'Voltar todas as configurações ao padrão e limpar a lista de vantagem? Os marcadores de concentração no mapa continuam lá.',
    reset: 'Configurações de volta ao padrão.',
    journal: 'Folhetos recriados: {help} e {deck}.',
  },
  notices: {
    started: '{name} agora está se concentrando em {spell}.',
    startedNoSpell: '{name} agora está se concentrando.',
    switched: '{name} para de se concentrar em {old} e agora está se concentrando em {spell}.',
    switchedNoSpell: '{name} agora está se concentrando.',
    ended: '{name} não está mais se concentrando em {spell}.',
    endedNoSpell: '{name} não está mais se concentrando.',
    lost: '{name} perde a concentração em {spell}.',
    lostNoSpell: '{name} perde a concentração.',
    kept: '{name} mantém a concentração em {spell}.',
    keptNoSpell: '{name} mantém a concentração.',
    zeroHp: '{name} cai para 0 pontos de vida e perde a concentração em {spell}.',
    zeroHpNoSpell: '{name} cai para 0 pontos de vida e perde a concentração.',
    checkNeeded:
      '{name} precisa fazer um teste de resistência de Constituição para manter a concentração: {dc}.',
  },
  save: {
    dc: 'CD',
    dcValue: 'CD {dc}',
    modifier: 'Modificador',
    roll: 'Rolagem',
    advantageRoll: '{first} e {second} (vantagem)',
    success: 'Sucesso',
    failure: 'Falha',
  },
  menu: {
    concentratingCount: 'Em concentração agora: {count}',
    settings: 'Configurações',
    footer: 'Digite {command} para voltar aqui. Todos os botões também estão no folheto "{deck}".',
  },
  status: {
    none: 'Ninguém está se concentrando.',
  },
  advantage: {
    intro:
      'Personagens marcados como Ligado fazem os testes de concentração com vantagem, como com o talento Conjurador de Guerra. Vale para os testes automáticos.',
    none: 'Não há personagens neste jogo.',
  },
  buttons: {
    roll: 'Rolar',
    advantage: 'Vantagem',
    status: 'Status',
    advantageMenu: 'Menu de vantagem',
    help: 'Ajuda',
    reset: 'Reiniciar',
    confirmReset: 'Reiniciar configurações',
    end: 'Encerrar',
    menu: 'Menu',
    concentrate: 'Concentrar em…',
    toggle: 'Alternar',
    journal: 'Recriar folhetos',
    deck: 'Painel de comandos',
    hideReady: 'Ocultar ao carregar',
  },
  prompts: {
    spell: 'Magia',
  },
  values: {
    on: 'Ligado',
    off: 'Desligado',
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
      desc: 'O comando do chat, sem o "!". As macros da versão 1.0 usam concentration.',
    },
    statusmarker: {
      label: 'Marcador de status',
      desc: 'O marcador de token que indica a concentração. Marcadores de token personalizados podem ser usados.',
    },
    bar: {
      label: 'Barra de PV',
      desc: 'A barra do token que guarda os pontos de vida. Dano nessa barra provoca um teste de concentração.',
    },
    send_reminder_to: {
      label: 'Enviar lembrete para',
      desc: 'Quem vê as mensagens e os testes de concentração: todos, o Mestre ou os jogadores do personagem (o Mestre recebe uma cópia).',
    },
    auto_add_concentration_marker: {
      label: 'Marcador auto. de conc.',
      desc: 'Coloca o marcador quando uma magia de concentração é conjurada a partir de uma ficha.',
      hint: 'Fichas de D&D 5e 2014 (OGL) e 2024.',
    },
    auto_roll_save: {
      label: 'Teste automático',
      desc: 'Rola o teste assim que um token em concentração sofre dano. Quando desligado, o lembrete tem os botões Rolar e Vantagem.',
    },
    show_roll_button: {
      label: 'Botão de rolagem',
      desc: 'Adiciona os botões Rolar e Vantagem ao lembrete quando Teste automático está desligado.',
    },
    end_at_zero: {
      label: 'Encerrar com 0 PV',
      desc: 'Encerra a concentração sem teste quando um token cai para 0 pontos de vida.',
    },
    bonus_attribute: {
      label: 'Atributo de bônus',
      desc: 'O atributo da ficha somado aos testes de concentração. constitution_save_mod funciona nas fichas de D&D 5e 2014 e 2024.',
    },
    debug: {
      label: 'Modo de depuração',
      desc: 'Escreve notas sobre a detecção de magias e os testes no console da API, para pedidos de suporte.',
    },
    support_mode: {
      label: 'Modo de suporte',
      desc: 'Quanto o Modo de depuração escreve: Básico (curto) ou Detalhado.',
    },
    showReadyMessage: {
      label: 'Mostrar a mensagem de pronto ao carregar',
      desc: 'Sussurra ao Mestre um cartão curto com os botões Menu, Ajuda e Status sempre que o sandbox da API inicia.',
    },
  },
  help: {
    menu: 'Sem nada selecionado (Mestre): abre as configurações. Com tokens selecionados: inicia ou encerra a concentração.',
    toggle:
      'Os tokens selecionados começam a se concentrar em uma magia. Informe outra magia para trocar; execute o comando de novo para encerrar.',
    end: 'Encerra a concentração dos tokens selecionados.',
    status: 'Lista quem está se concentrando, com botões Encerrar.',
    config: 'Altera uma configuração, por exemplo config auto_roll_save|false.',
    advantageMenu: 'Escolhe quais personagens fazem os testes de concentração com vantagem.',
    toggleAdvantage: 'Liga ou desliga a vantagem de um personagem.',
    roll: 'Rola um teste pelo botão Rolar ou Vantagem de um lembrete.',
    journal: 'Recria os folhetos de ajuda e do painel de comandos.',
    reset: 'Volta todas as configurações ao padrão.',
    help: 'Mostra esta lista.',
    footer:
      'As instruções completas estão no folheto "{help}"; os botões estão no folheto "{deck}".',
    playerFooter: 'Selecione o seu token primeiro.',
  },
  errors: {
    noSelection: 'Selecione um token primeiro.',
    notYours: 'Você só pode alterar a concentração dos tokens que controla.',
    gmOnly: 'Só o Mestre pode usar esse comando.',
    notConcentrating: 'Esse token não está se concentrando.',
    unknownSetting: 'Não existe nenhuma configuração chamada "{key}".',
    badSettingValue: '"{value}" não é um valor válido para {key}.',
    rollExpired: 'Esse botão expirou.',
    unknownCharacter: 'Esse personagem não existe mais.',
    internal: 'Algo deu errado. O console da API tem os detalhes.',
  },
  hints: {
    noSelection: 'Selecione o token do conjurador e execute o comando de novo.',
    rollExpired:
      'Os botões funcionam uma só vez e por 10 minutos. Cause dano ao token de novo para gerar um novo.',
    unknownSetting: 'Digite o comando sem nada selecionado para ver as configurações.',
  },
  warnings: {
    unknownMarker:
      'O marcador de status "{marker}" não é um dos marcadores deste jogo. Escolha outro nas configurações.',
  },
  deck: {
    subtitle: 'Painel de comandos',
    selected: 'Tokens selecionados',
    selectedDesc: 'Selecione o token do conjurador primeiro.',
    table: 'A mesa',
    tableDesc: 'Veja quem está se concentrando e quem tem vantagem nos testes.',
    tools: 'Ferramentas',
    toolsDesc: 'As configurações, a lista de comandos e os folhetos.',
    footer: 'As instruções completas estão no folheto "{help}".',
  },
  handout: {
    versionLabel: 'Versão',
    subtitle: 'Marcadores, lembretes e testes de concentração para D&D 5e',
    overview: {
      heading: 'Visão geral',
      body: 'O Concentration acompanha quem está se concentrando em qual magia. Ele coloca um marcador no token do conjurador, rola (ou pede) um teste de resistência de Constituição quando esse token sofre dano e avisa a mesa quando a concentração termina.',
    },
    quickStart: {
      heading: 'Início rápido',
      steps: [
        'Selecione o token do conjurador e digite !concentration seguido da magia, por exemplo !concentration Bênção.',
        'Altere os pontos de vida do token na bolha da barra. Um teste é rolado com CD 10, ou igual à metade do dano se ela for maior.',
        'Execute o mesmo comando de novo, ou tire o marcador, para encerrar a concentração.',
        'Digite !concentration sem nada selecionado para abrir as configurações.',
      ],
    },
    concentrating: {
      heading: 'Concentrando-se',
      points: [
        'Informar outra magia troca a concentração para ela, como acontece ao conjurar uma nova magia de concentração.',
        'Colocar o marcador à mão em um token inicia a concentração sem magia; tirá-lo, ou apagar o token, a encerra.',
        'Um novo token vinculado de um personagem em concentração recebe o marcador, e um token colado que já tem o marcador é acompanhado.',
        'Tokens de um mesmo personagem com a barra de pontos de vida vinculada compartilham a concentração. Tokens não vinculados, como um bando de goblins de uma mesma ficha, se concentram cada um por conta própria.',
        'Todos veem uma mensagem quando a concentração começa, muda ou termina, a menos que Enviar lembrete para diga o contrário.',
      ],
    },
    saves: {
      heading: 'Testes de concentração',
      points: [
        'A CD é 10 ou metade do dano sofrido, o que for maior, até no máximo CD 30.',
        'O modificador vem do Atributo de bônus na ficha do personagem; um valor ausente conta como 0.',
        'Teste automático rola na hora. Quando desligado, o lembrete tem os botões Rolar e Vantagem para o jogador ou o Mestre.',
        'Uma falha no teste encerra a concentração. Com Encerrar com 0 PV ligado, cair para 0 pontos de vida a encerra sem teste.',
        'O Menu de vantagem dá a um personagem vantagem nos testes automáticos, como faz o talento Conjurador de Guerra (War Caster).',
      ],
    },
    automatic: {
      heading: 'Magias conjuradas a partir da ficha',
      points: [
        'Com Marcador auto. de conc. ligado, conjurar uma magia de concentração a partir de uma ficha de D&D 5e 2014 (OGL) ou 2024 coloca o marcador.',
        'Os tokens do conjurador na página que ele está vendo são marcados; se não houver nenhum, os de qualquer página.',
        'Só contam os cartões do Mestre, de outro Mod ou de um dos jogadores do personagem. Conjurar a mesma magia de novo não muda nada.',
        'Um cartão de D&D 2024 que só menciona concentração no texto, como o talento Conjurador de Guerra, pode iniciar a concentração, mas nunca substitui uma magia.',
        'Fichas de D&D 2024 podem precisar do servidor de API Experimental. Ligue o Modo de depuração para ver por que uma magia foi ou não detectada.',
      ],
    },
    players: {
      heading: 'Jogadores',
      points: [
        'Os jogadores podem iniciar e encerrar a concentração dos tokens que controlam, e usar os botões Rolar e Vantagem nos próprios testes.',
        'Com Enviar lembrete para definido como Personagem, as mensagens são sussurradas aos jogadores do personagem e ao Mestre.',
      ],
    },
    commands: {
      heading: 'Comandos',
      intro: 'Outros Mods, como o ScriptCards, também podem enviar estes comandos.',
      colCommand: 'Comando',
      colDesc: 'O que faz',
    },
    settings: {
      heading: 'Configurações',
      intro:
        'Altere as configurações pelos botões do cartão de configurações, ou com config <key>|<value>. Algumas também podem ser definidas na página do Mod.',
      colKey: 'Chave',
      colName: 'Nome',
      colDesc: 'O que faz',
    },
    upgrading: {
      heading: 'Atualizando da versão 1.0',
      points: [
        'As configurações, a lista de vantagem e todos os comandos continuam funcionando.',
        'Agora as mensagens dizem quando a concentração termina, e em qual magia.',
        'Tokens que já têm o marcador são reconhecidos na inicialização.',
      ],
    },
    troubleshooting: {
      heading: 'Solução de problemas',
      points: [
        'Nenhum teste quando os pontos de vida caem: confira se o token tem o marcador e se Barra de PV é a barra que você alterou. Dano de outros Mods, como o AlterBars, é percebido em até 2 segundos após o comando deles.',
        'O modificador é 0: compare o Atributo de bônus com a ficha do personagem.',
        'Magias conjuradas pela ficha não são detectadas: ligue o Modo de depuração, conjure a magia de novo e leia o console da API.',
        'Dois personagens têm o mesmo nome: a detecção usa o primeiro que encontrar. Dê nomes únicos aos personagens.',
      ],
    },
    languages: {
      heading: 'Idiomas',
      body: 'O Concentration está traduzido para os idiomas abaixo. Escolha um com a configuração Idioma.',
      colCode: 'Código',
      colName: 'Idioma',
      colNative: 'Nome nativo',
      switch: 'Clique em um código para mudar para esse idioma.',
    },
    credits: {
      heading: 'Créditos',
      original: 'Mod original de',
      maintainer: 'Mantido por',
      support: 'Relate bugs e ideias no fórum de Mods do Roll20 ou no GitHub.',
    },
    footer: 'Os botões de cada ação estão no folheto "{deck}".',
  },
};

export default TRANSLATION;
