// Portuguese (Portugal) text for SmartAoE (translated from en-US).
const TRANSLATION = {
  titles: {
    menu: 'SmartAoE',
    settings: 'Definições do SmartAoE',
    spells: 'Modelos de feitiço',
    spell: '{name}',
    macro: 'Macro de modelos de feitiço',
    evasion: 'Evasão',
    removed: 'Tokens com 0 PV',
  },
  welcome: {
    body: '**SmartAoE {version}** está pronto. Selecione o token do conjurador e escolha um modelo de feitiço, ou abra o folheto de Ajuda para ver todas as opções.',
  },
  ready: {
    body: '**SmartAoE {version}** está pronto.',
    hint: 'Para receber um cartão curto a avisar que o Mod está pronto sempre que a sandbox da API arrancar, ative "{setting}" nas Definições.',
  },
  buttons: {
    menu: 'Menu',
    help: 'Ajuda',
    settings: 'Definições',
    hideReady: 'Ocultar ao carregar',
    spells: 'Modelos de feitiço',
    generator: 'Menu de formas',
    macro: 'Criar macro',
    clearCache: 'Limpar ligações de AoE',
    allBooks: 'Todos os livros',
    rules2014: 'Lista 2014',
    rules2024: 'Lista 2024',
    applyAll: 'Aplicar tudo',
    apply: 'Aplicar',
    undo: 'Anular',
    undoAll: 'Anular tudo',
    delete: 'Apagar',
    deleteAll: 'Apagar todos',
    bringBack: 'Trazer de volta',
    bringAllBack: 'Trazer todos de volta',
    evasion: 'Evasão',
    giveBackSlot: 'Devolver o espaço',
    giveBack: 'Devolver',
  },
  values: {
    on: 'Ativado',
    off: 'Desativado',
    none: 'Nenhum',
  },
  menu: {
    body: 'Selecione primeiro o token do conjurador e depois escolha o que desenhar.',
    tools: 'Ferramentas',
    clearConfirm: 'Escreva YES para esquecer todas as ligações de AoE',
  },
  shapesMenu: {
    body: 'Selecione primeiro o token do conjurador e depois escolha uma forma e um tamanho.',
    atRange: 'À distância',
    fromCaster: 'A partir do conjurador',
    square: 'Quadrado / cubo',
    circle: 'Círculo / esfera',
    pfCircle: 'Círculo / esfera PF',
    line: 'Linha',
    cone: 'Cone (pergunta o ângulo)',
    cone5e: 'Cone 5e',
    conePF: 'Cone PF',
    variable: 'Variável',
    size: '{size} ft',
  },
  settings: {
    language: {
      label: 'Idioma',
      desc: 'Idioma dos menus, mensagens, cartões de chat e do folheto de Ajuda.',
    },
    spellRules: {
      label: 'Regras de feitiços',
      desc: 'Qual Player’s Handbook os modelos de feitiço seguem: a lista de feitiços, os tamanhos que mudaram e a regra da grelha (2024: um quadrado conta quando pelo menos metade dele está coberta; 2014: essa regra apenas em áreas circulares).',
      options: {
        2014: 'Regras de 2014',
        2024: 'Regras de 2024',
      },
    },
    spellSlots: {
      label: 'Espaços de feitiço',
      desc: 'Pergunta que espaço de feitiço gastar quando se escolhe um feitiço no menu de modelos, e assinala-o na ficha do conjurador (fichas de D&D 5e). “Sem espaço” não gasta nada. Um comando escrito só gasta um espaço com --slot.',
    },
    showReadyMessage: {
      label: 'Mostrar a mensagem de pronto ao carregar',
      desc: 'Sussurra ao Mestre de Jogo um cartão curto com os botões Menu, Ajuda e Definições sempre que a sandbox da API arrancar.',
    },
    controlTokColor: {
      label: 'Cor do token de controlo',
      desc: 'Cor do token de controlo do SmartAoE (a mira), para que se destaque nos mapas e áreas. “Predefinido” mantém a imagem da personagem AoEControlToken.',
      options: {
        default: 'Predefinido',
        red: 'Vermelho',
        blue: 'Azul',
        cyan: 'Ciano',
        green: 'Verde',
        yellow: 'Amarelo',
        orange: 'Laranja',
        purple: 'Roxo',
        pink: 'Rosa',
        white: 'Branco',
        black: 'Preto',
      },
    },
    aoeLayer: {
      label: 'Camada da AoE',
      desc: 'Camada em que as áreas são desenhadas. Automática é a camada do mapa nos jogos Jumpgate, para que os quadrados não tapem os tokens, e a camada de tokens nos jogos Legacy. Primeiro plano (só no Jumpgate) fica por cima dos tokens. O Roll20 esbate-o para quem tem um token próprio por baixo.',
      options: {
        auto: 'Automática',
        map: 'Mapa',
        tokens: 'Tokens',
        foreground: 'Primeiro plano',
      },
    },
    resultsTo: {
      label: 'Destinatários dos resultados',
      desc: 'Quem vê o cartão de resultados, com os testes de resistência, o dano e os botões Aplicar. Escolha “Só o Mestre de Jogo” para o ocultar por completo aos jogadores; também não poderão usar os botões. --whisperAll escolhe para uma única AoE.',
      options: {
        everyone: 'Todos',
        caster: 'O jogador do conjurador',
        gm: 'Só o Mestre de Jogo',
      },
    },
    damageTo: {
      label: 'Aplicar dano a',
      desc: 'De quem são os pontos de vida que Aplicar tudo e --autoApply alteram, tanto no dano como na cura. Com “Só os PNJ”, as personagens dos jogadores continuam a fazer os testes de resistência e a receber os marcadores, mas o seu dano espera pelo próprio botão Aplicar, para que os jogadores o possam descontar eles mesmos. --damageTo escolhe para uma única AoE.',
      options: {
        everyone: 'Todos',
        npcs: 'Só os PNJ',
      },
    },
    useTokenMod: {
      label: 'Dano pelo TokenMod',
      desc: 'Aplica dano, cura e marcadores com um comando !token-mod, para que os Mods que só escutam o TokenMod os vejam, como um acionador change:graphic do ScriptCards. Precisa do Mod TokenMod. Deixe desligado se não precisar.',
    },
    defaultParameters: {
      label: 'Parâmetros predefinidos',
      hint: 'escreva none para limpar',
      desc: 'Parâmetros acrescentados a todos os modelos de feitiço e a todos os botões do menu de formas, como --aoeLayer|map. Substituem os do próprio modelo; os parâmetros que escrever num comando substituem estes.',
    },
  },
  spells: {
    intro:
      'Selecione o token do conjurador e clique num feitiço. Os feitiços marcados com ⟳ perduram: ative-os para uma criatura com Trigger-Target.',
    listFor: 'A mostrar: {list}.',
    lists: {
      2014: 'Player’s Handbook de 2014 e Tasha’s',
      2024: 'Player’s Handbook de 2024 e Tasha’s',
      all: 'todos os livros',
    },
    extra:
      'Acrescente um teste de resistência, dano e marcadores pondo --parameters depois do nome, por exemplo: {example}',
    unknown:
      'Não existe nenhum modelo de feitiço chamado "{name}". Abra o menu de modelos de feitiço para ver a lista.',
    macroMade:
      'A macro {macro} está pronta: abre o menu de modelos de feitiço. Marque "In Bar" na macro para a mostrar.',
    macroUpdated: 'A macro {macro} foi atualizada.',
    shapes: {
      sphere: 'raio de {size} ft',
      cube: 'cubo de {size} ft',
      cone: 'cone de {size} ft',
      line: 'linha de {size} ft',
      wideLine: 'linha de {size} ft, {width} ft de largura',
      emanation: '{size} ft à volta do conjurador',
    },
    books: {
      2014: 'PHB 2014',
      2024: 'PHB 2024',
      tce: 'Tasha’s',
    },
  },
  slots: {
    question: 'Espaço de feitiço para {name}',
    level: 'Nível {level}',
    slots: 'Espaços de nível {level}',
    none: 'Sem espaço',
  },
  evasion: {
    evasion: 'Evasão',
    improved: 'Evasão Melhorada',
    none: 'Nenhuma',
    follow: 'Igual à da personagem',
    blocked: '{name} indisponível: {condition}',
    select: 'Selecione um ou mais tokens e execute isto de novo para definir a Evasão deles.',
    has: '{name}: {value}',
    fromToken: '{name}: {value} (este token)',
    fromCharacter: '{name}: {value} (pela personagem)',
    fromMarker: '{name}: {value} (pelo marcador)',
    character: 'Todos os tokens da personagem',
    token: 'Só os tokens selecionados',
    marker: 'Marcadores de token',
    markerNote: 'Um token com um destes marcadores tem Evasão enquanto o marcador estiver nele.',
    markerQuery: 'Nome do marcador de token',
    markerClear: 'Esquecer {marker}',
    rules:
      'Conta para testes de resistência de Destreza (D&D 5e) e de Reflexos (Pathfinder 1e) contra uma AoE que cause metade do dano em caso de sucesso.',
    noMarker: 'Não existe nenhum marcador de token chamado "{marker}" neste jogo.',
    badCommand: 'Use os botões do cartão de Evasão para definir quem tem Evasão.',
  },
  removed: {
    body: 'Estes tokens chegaram a 0 PV. Estão agora no fundo da camada do mapa, e nada é apagado até que escolha.',
    all: 'Todos eles',
    unnamed: 'Token sem nome',
    none: 'Não há tokens à espera de serem apagados.',
    notWaiting: 'Esses tokens já não estão à espera: já foram apagados ou trazidos de volta.',
    deleted: 'Apagados: {names}',
    restored: 'Trazidos de volta: {names}',
  },
  messages: {
    noForeground:
      'Só os jogos Jumpgate têm camada de primeiro plano, por isso as AoE são desenhadas na camada do mapa.',
    helpLink: 'Abrir o folheto de ajuda do SmartAoE',
    helpMissing: 'Não foi possível criar o folheto de ajuda; veja a consola da API.',
    cacheCleared:
      'A cache do SmartAoE foi limpa e todas as AoE foram desligadas. As AoE que ainda estejam no mapa têm de ser apagadas à mão.',
    characterMade:
      'O SmartAoE criou a personagem {name} (com um token predefinido e habilidades) para usar como token de controlo.',
    macroMade:
      'O SmartAoE criou a macro de coleção {name}. Talvez queira reduzir as opções para se adequarem ao seu sistema de jogo.',
    macroFailed: 'O SmartAoE não conseguiu criar a macro de coleção {name}.',
    damageApplied: '{amount} de dano aplicado a {name}',
    healed: '{name} curado em {amount}',
    healedMax: '{name} curado em {amount} (no máximo)',
    undone: 'Anulado para {name}',
    tokenGone: '{name} já não está no mapa',
    alreadyApplied: 'Isso já foi aplicado. Use primeiro Anular para o aplicar de novo.',
    nothingToUndo: 'Já não há nada para anular aí.',
    damageSet: '{name}: {amount} de dano, pronto a aplicar',
    heldDamage: '{name}: {amount} de dano, não aplicado (personagem de jogador)',
    heldHealing: '{name}: {amount} de cura, não aplicada (personagem de jogador)',
    leftOut: '{name} fica de fora de Aplicar tudo',
    resourceSpentUp: '{alias}: {cost} gasto(s). Agora {value} de {limit} gastos.',
    resourceSpentDown: '{alias} reduzido em {cost}. Valor atual = {value}',
    notTriggered: '{alias}: {cost} gasto numa área removida antes de ser acionada.',
    gaveBack: '{alias}: {cost} devolvido.',
    nothingToGiveBack: '{alias}: nada a devolver, porque já não há nenhum gasto.',
    coneWidth: 'Não foi possível calcular a largura do cone, por isso é usado um cone de 90°.',
    coneFloat:
      'Um cone começa no conjurador e não pode ser flutuante, por isso é usado um cone de 90°. Para um cone de D&D 5e, use --aoeType|5econe.',
    playerColour: 'Não foi possível usar a cor do jogador para {key}, por isso é usada a cor predefinida.',
    gridlessUnits:
      'Unidades "u" num mapa sem grelha: o raio é calculado em píxeis e será provavelmente muito menor do que o esperado.',
    moveFirst: 'Mova o token de controlo da AoE para desenhar a área antes de a ativar.',
  },
  errors: {
    gmOnly: 'Só o Mestre de Jogo pode fazer isso.',
    badSetting: '"{value}" não é um valor válido para a definição {key}.',
    badSettingHint: 'Abra as Definições e escolha um valor da lista.',
    casterOnly: 'Só o Mestre de Jogo e o jogador que lançou esta AoE podem fazer isso.',
    cardGone:
      'Esse cartão é demasiado antigo para ser usado. O SmartAoE guarda os resultados dos últimos {count} cartões.',
    undoFirst: 'O dano de {name} já foi aplicado. Anule-o antes de o alterar.',
    damageNumber:
      '"{value}" não é um número inteiro. Escreva o dano, um número negativo para curar, ou x para deixar o alvo de fora.',
    defaultRolls:
      'Os parâmetros predefinidos não podem conter rolagens em linha, porque seriam roladas só uma vez. Escreva a rolagem como <<8d6>> em vez de [[8d6]].',
    noShape: 'Isso não é uma forma. Escolha uma no menu de formas.',
    imageShape: 'Só os círculos e os quadrados podem mostrar uma imagem. Não use --aoeImage noutras formas.',
    imageSource:
      'O Roll20 não consegue usar essa imagem. O --aoeImage precisa do endereço de uma imagem da sua biblioteca do Roll20, que começa por https://files.d20.io/images/.',
    saveType: 'Valor de --saveType desconhecido. Use dex, ref ou other.',
    selectToken: 'Selecione um token ou indique o id de um token para continuar.',
    selectCaster: 'Selecione o token do conjurador, ou indique o id dele com --selectedID.',
    selectTokenToPing: 'Selecione um token, ou indique o id dele, para o assinalar.',
    selectTokenToRotate: 'Selecione um token para continuar.',
    selectControlToken:
      'Selecione um token de controlo de AoE (ou o seu conjurador) para ativar, ou indique o id do token.',
    notAnAoE: 'Esse token não faz parte de uma SmartAoE. Selecione um token de controlo de AoE (ou o seu conjurador).',
    noToken: 'Não existe nenhum token com o id {id}.',
    noTokenMaybeDeleted: 'Não existe nenhum token com o id {id}. Pode ter sido apagado, ou o id está errado.',
    apiNeedsIds: 'Quando o SmartAoE é chamado por outro Mod, tem de receber --selectedID e --playerID.',
    apiNoPlayer:
      'A AoE não foi criada: nenhum jogador tem o id "{id}" que outro Mod indicou como --playerID. O {sample} do CRL fica vazio quando a rolagem foi feita por um Mod e não por um jogador.',
    alreadyPlaced: 'Este botão já não está disponível: a AoE desta rolagem já foi colocada.',
    once: '--once precisa de um id que seja novo em cada rolagem, como {sample} do CRL 2.4.0 ou posterior.',
    noOrigin:
      'Não foi possível encontrar o conjurador a partir de --selectedID. Se foi passado o id de uma personagem, verifique em que página está a fita dos jogadores.',
    manyTokens: 'Há {count} tokens de {name} na página. Selecione o que está a conjurar e tente novamente.',
    saveDC:
      '--dc está vazio, é 0 ou não é um número, por isso não é possível rolar o teste de resistência. Escreva um número, uma soma como 13+4, ou o nome de um valor da ficha do conjurador, como --dc|spell_save_dc.',
    saveDCSheet:
      'Não foi possível ler a CD do teste de resistência de {caster}: "{name}" não existe, está vazio ou é 0 na ficha de personagem. Escolha um conjurador com esse valor, ou escreva a CD como um número.',
    resourceMissing: 'O recurso "{name}" não foi encontrado.',
    resourceNotNumber: 'O valor atual de {name} não é um número ({value}).',
    resourceLimit: 'O limite de {alias} ("{limit}") não foi encontrado ou não é um número{shown}.',
    resourceWrite:
      'Não foi possível atualizar {alias} ("{name}") na ficha, por isso a AoE não foi criada. A ficha pode não deixar os Mods alterá-lo.',
    giveBackWrite: 'Não foi possível devolver {alias} ("{name}"). A ficha pode não deixar os Mods alterá-lo.',
    giveBackGone: 'Não há nada a devolver: já foi devolvido, ou a mensagem é demasiado antiga.',
    slotLevel: 'Escreva de --slot|{level} a --slot|9 para {name}, --slot|ask para lhe ser perguntado, ou --slot|none.',
    slotNotUsed: '{name} não usa um espaço de feitiço aqui. Para qualquer outro custo, use --resource.',
    slotGone: 'Essa pergunta é demasiado antiga, ou a sua área já foi colocada. Escolha o feitiço outra vez.',
    noTokenMod:
      '“Dano pelo TokenMod” está ligado, mas o TokenMod não está instalado, por isso o SmartAoE aplica ele próprio o dano. Instale o TokenMod ou desligue a definição.',
    tokenModSilent:
      'O TokenMod não respondeu, por isso o SmartAoE aplicou ele próprio o dano. Verifique se o TokenMod está a funcionar ou desligue “Dano pelo TokenMod”.',
    tokenModLoop:
      '{name} mudou mais de 10 vezes num minuto, por isso um acionador pode estar a acionar-se a si próprio. O SmartAoE aplicou a última alteração sem o TokenMod para o parar.',
    notEnoughUp: '{alias} insuficiente! {alias} gasto = {current} de {limit}, custo = {cost}',
    notEnoughDown: '{alias} insuficiente! {alias} atual = {current}, custo = {cost}',
    createFailed: 'O Roll20 não conseguiu criar o desenho da AoE, por isso a AoE não foi criada.',
    offMap: 'O --offset indicado poria o token de controlo fora do mapa.',
    size: 'Escreva --size como a largura total de um círculo ou quadrado, por exemplo --size|5ft. Para outras formas, use --radius.',
    selfShape:
      'Só um círculo ou quadrado flutuante com raio definido pode usar --controlTokName|self (por exemplo --aoeType|circle, float com --radius|15ft).',
    controlTokColor: '--controlTokColor precisa de uma destas cores: {colours}.',
    noControlCharacter: 'A personagem "{name}" tem de estar no diário com um token predefinido.',
    noDefaultToken: 'A personagem "{name}" não tem um token predefinido, por isso não foi possível criar a AoE.',
    remakeCharacter:
      'A solução mais rápida é apagar essa personagem ou mudar-lhe o nome e reiniciar a sandbox da API: o SmartAoE cria uma nova, com token e habilidades.',
    setDefaultToken:
      'Para definir o token predefinido manualmente, coloque o token no mapa e selecione-o. Depois, edite a personagem e defina o token selecionado como token predefinido.',
    gmToldNoToken:
      'Não foi possível criar a AoE: a personagem "{name}" não tem um token predefinido. O Mestre de Jogo já foi informado de como resolver o problema.',
    noControlSide: 'O token de controlo não tem o lado {side} (tem {count}).',
    noImage:
      'Não foi possível encontrar a imagem do token predefinido de {name}. A imagem tem de estar carregada na sua biblioteca do Roll20.',
    unexpected: 'Algo correu mal: {message}',
    rollsFailed: 'Algo correu mal ao processar as rolagens. O Roll20 disse: {message}',
    jukebox: 'Não existe nenhuma faixa de jukebox chamada {name} neste jogo.',
    offsetNotNumber: 'O --offset não é um número. Escreva-o como --offset|x,y em quadrados.',
    offsetRange: 'O --offset está demasiado longe. Escreva-o como --offset|x,y em quadrados (50 no máximo).',
    resourceCost: 'O custo de --resource não é um número ({value}).',
    turnValue: 'O valor de --turnorder não é um número, por isso é usado 0.',
    turnFormula: 'A fórmula de --turnorder não é um número, por isso é deixada de fora.',
    blockedBy: 'Valor de --blockedBy desconhecido. Use walls, "walls, spread" ou none.',
    whisperAll: 'Valor de --whisperAll desconhecido. Use gm, caster ou everyone.',
    damageTo: 'Valor de --damageTo desconhecido. Use npcs ou everyone.',
    layer: 'Valor de --aoeLayer desconhecido. Use objects, token, gm, map ou foreground.',
    ignore: 'Escreva --ignore como --ignore|nomeDoAtributo,valor.',
    unknownParameter: 'Parâmetro desconhecido: --{name}.',
    inlineRoll:
      'A rolagem em linha {index} não tem resultado. Provavelmente outro Mod reencaminhou este comando sem as rolagens, como faz o !forselected do SelectManager. Escreva a rolagem como <<fórmula>> em vez de [[fórmula]], por exemplo --damageFormula1|<<8d6>>, para que o próprio SmartAoE a role.',
  },
  card: {
    target: 'Alvo',
    roll: 'Rol.',
    passFail: 'S/F?',
    damage: 'Dano',
    dmg: 'Dano:',
    pass: 'S',
    fail: 'F',
    unnamed: 'Alvo_{n}',
    editQuery: 'Dano de {name} (x deixa de fora)',
    held: 'Não aplicado automaticamente',
    editTitle: 'Altere o dano ou deixe este alvo de fora',
    resistance: 'resistência',
    vulnerability: 'vulnerabilidade',
    immunity: 'imunidade',
    savePassed: 'teste bem-sucedido',
    nothingSet:
      'Esta AoE não tem teste de resistência nem dano definidos, por isso nada foi lançado. Adicione-os com --dc, --saveFormula, --damageFormula1.',
  },
  handout: {
    versionLabel: 'Versão',
    subtitle: 'Ajuda e referência',
    overview: {
      heading: 'Visão geral',
      body: 'O SmartAoE desenha áreas de efeito em mapas com grelha e decide de forma coerente que quadrados e criaturas ficam dentro delas. Pode rolar testes de resistência, aplicar dano (com resistências, vulnerabilidades e imunidades), acrescentar marcadores de condição e publicar um cartão de resultados. Este folheto é só para o Mestre de Jogo e é refeito sempre que o Mod carrega.',
    },
    quickStart: {
      heading: 'Início rápido',
      steps: [
        'Selecione o token do conjurador e execute `!smartaoe menu`, depois escolha um modelo de feitiço (ou execute uma macro `!smartaoe` sua; a macro `AoEGenerator` sussurra um menu de formas simples).',
        'Mova o token de controlo (a mira) para apontar; cones e linhas vão do conjurador em direção a ele.',
        'Selecione o token de controlo e execute `!smarttrigger` (ação de token Trigger-ALL). Os testes de resistência são rolados e é publicado um cartão de resultados.',
        'Com `--autoApply|true` o dano e os marcadores são aplicados de imediato; caso contrário, use Aplicar tudo ou os botões do cartão. Clique no dano de um alvo para o alterar ou deixar o alvo de fora, e use Anular para voltar atrás num resultado.',
        'Apague o token de controlo (ou use `--instant|true`) para remover a AoE.',
      ],
    },
    spells: {
      heading: 'Modelos de feitiço',
      intro:
        'Formas prontas para feitiços de área e ataques comuns dos Player’s Handbook de 2014 e 2024 e do Tasha’s Cauldron of Everything. Só o nome, a forma e o tamanho são dados: acrescente o teste de resistência, o dano e os marcadores de que o seu jogo precisa como parâmetros extra. A definição Regras de feitiços escolhe a lista e a regra da grelha.',
      usage: [
        'Menu: `!smartaoe spells` (acrescente `2014`, `2024`, `tce` ou `all` para outra lista), ou a macro AoESpells criada por `!smartaoe spells macro`.',
        'Um feitiço: `!smartaoe spell fireball`, com os seus parâmetros a seguir, por exemplo `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`.',
        'Espaços de feitiço: acrescente `--slot|3` para gastar um espaço desse nível da ficha do conjurador, ou `--slot|ask` para lhe ser perguntado. Ligue a definição Espaços de feitiço para que cada feitiço do menu pergunte. Os truques, as características de classe e Dragon’s Breath nunca perguntam. Os espaços de Pact Magic da ficha de 2024 não podem ser gastos com `--slot` nem com `--resource`: a ficha não dá aos Mods um nome para eles.',
        'Sem acrescentar nada, o cartão de resultados mostra apenas quem está dentro da área, com traços em vez de lançamentos.',
        'Os feitiços marcados com ⟳ criam uma área que perdura: ative-a para uma criatura que entre nela ou comece o turno nela com Trigger-Target (`!smartquery`). Os outros são removidos depois de ativados.',
        'Cubos e esferas flutuam: mova o token de controlo para os colocar. As emanações movem-se com o conjurador.',
      ],
      colSpell: 'Feitiço',
      colShape: 'Forma',
      colBooks: 'Livros',
      colCommand: 'Comando',
    },
    commands: {
      heading: 'Comandos',
      colCommand: 'Comando',
      colDesc: 'Descrição',
      create: 'Cria uma AoE para o token selecionado (ou --selectedID). Ver Parâmetros abaixo.',
      menu: 'Sussurra o menu: modelos de feitiço, formas, definições e ajuda.',
      spells:
        'Sussurra o menu de modelos de feitiço; acrescente 2014, 2024, tce ou all para outra lista, ou macro para criar a macro AoESpells.',
      spell: 'Cria a AoE de um modelo de feitiço para o token selecionado; os parâmetros extra vêm a seguir.',
      set: 'Mostra as definições, ou altera uma (só o Mestre de Jogo).',
      evasion:
        'Define que personagens, tokens ou marcadores de token têm Evasão ou Evasão Melhorada (só o Mestre de Jogo).',
      removed: 'Lista os tokens removidos com 0 PV, para os apagar ou trazer de volta (só o Mestre de Jogo).',
      help: 'Refaz este folheto de ajuda e sussurra uma ligação para ele.',
      trigger:
        'Ativa a AoE do token de controlo selecionado (ou daquele cujo id é indicado) em tudo o que estiver dentro dela. Selecionar um dos quadrados da AoE também funciona.',
      query:
        'Ativa só as AoE que se sobrepõem ao quadrado de um token, por exemplo `!smartquery @{target|Choose a Target|token_id}` para efeitos de início/fim de turno.',
      rotate: 'Move a origem de um cone para o canto ou face seguinte do conjurador.',
      remove: 'Remove todas as AoE e tokens de controlo ligados ao token selecionado.',
      clearCache:
        'Esquece todas as ligações de AoE guardadas no jogo (tokens e desenhos ficam). Use só se as ligações estiverem corrompidas.',
      apply: 'Usado pelos botões do cartão de resultados. Normalmente não é escrito à mão.',
    },
    params: {
      heading: 'Parâmetros de !smartaoe',
      intro:
        'Os parâmetros não distinguem maiúsculas de minúsculas. As opções sim/não aceitam true/yes/1 e false/no/0.',
      colParameter: 'Parâmetro',
      colValues: 'Valores',
      colDefault: 'Predefinição',
      groups: {
        shape: 'Forma e colocação',
        control: 'Token de controlo e aspeto',
        saves: 'Testes de resistência, dano e marcadores',
        card: 'Cartão de chat',
      },
      rows: {
        aoeType: {
          values:
            'line, square, circle, PFcircle, wall, cone[, ângulo], PFcone, 5econe; acrescente ", float" a quadrados e círculos para os soltar',
          def: 'line',
        },
        radius: {
          values: 'número com unidades (30ft, 6u), número sem unidades = píxeis, ou variable',
          def: 'variable',
        },
        size: {
          values:
            'largura total de um círculo ou quadrado (5ft é um quadrado de 5 ft da grelha); --radius é metade da largura',
          def: 'nenhum',
        },
        width: { values: 'espessura da parede (só wall)', def: '1 quadrado' },
        origin: { values: 'center, nearest, ou "nearest, face"', def: 'center' },
        offset: { values: 'desvio x, y da origem em relação ao conjurador, em quadrados da grelha', def: '0, 0' },
        forceIntersection: { values: 'encaixar o token de controlo nas interseções da grelha', def: 'auto' },
        minArea: { values: 'fração (0–1) de um quadrado / token que tem de estar coberta', def: '0.01' },
        instant: { values: 'apagar o token de controlo depois de ativado', def: 'false' },
        affectsCaster: { values: 'o conjurador pode ser afetado', def: 'false' },
        blockedBy: {
          values: 'walls (para em paredes e portas fechadas), "walls, spread" (também contorna esquinas) ou none',
          def: 'none',
        },
        aoeLayer: {
          values: 'objects/token, gm, map ou foreground (map evita o problema de camadas do Jumpgate)',
          def: 'conforme a definição',
        },
        ids: {
          values: 'id do token do conjurador / id do jogador que controla (para chamadas de outros Mods)',
          def: 'seleção',
        },
        once: {
          values:
            'um id com o qual só se pode criar uma AoE; assim, quando vários botões oferecem o mesmo efeito, só o primeiro clique o coloca; o CRL fornece um para cada rolagem',
          def: 'nenhum',
        },
        controlTokName: { values: 'personagem cujo token predefinido é usado, ou self', def: 'AoEControlToken' },
        controlTokSize: { values: 'tamanho em quadrados / lado de um token de vários lados', def: '1 / predefinido' },
        controlTokColor: {
          values:
            'cor da mira do AoEControlToken: default, red, blue, cyan, green, yellow, orange, purple, pink, white, black',
          def: 'conforme a definição',
        },
        isDrawing: { values: 'indicador de desenho do token de controlo / texto da dica', def: 'false / nenhum' },
        aoeColor: { values: '#RRGGBBAA preenchimento / #RRGGBB contorno, ou player', def: '#ff000050 / #ff0000' },
        gridColor: {
          values: 'cor das linhas da grelha (alfa 00 oculta) / contorno sem preenchimento',
          def: '#000000 / false',
        },
        aoeImage: {
          values:
            'endereço de uma imagem da sua biblioteca do Roll20, mostrada por baixo das criaturas em vez dos quadrados (só círculos e quadrados)',
          def: 'nenhum',
        },
        fx: { values: 'efeito do Roll20 <tipo>-<cor> em cada quadrado afetado', def: 'nenhum' },
        sounds: { values: 'nomes de faixas da jukebox', def: 'nenhum' },
        turnorder: { values: 'nome, valor, fórmula, linked', def: 'linked' },
        dc: {
          values:
            'CD do teste de resistência: um número, uma soma como 13+4, ou um valor da ficha do conjurador, como spell_save_dc',
          def: '0',
        },
        saveFormula: {
          values:
            'um teste de resistência predefinido: 5eSTR, 5eDEX, 5eCON, 5eINT, 5eWIS, 5eCHA (D&D 5e); pf1FORT, pf1REF, pf1WILL (ficha Pathfinder by Roll20); pfcFORT, pfcREF, pfcWILL (ficha Pathfinder Community); pf2FORT, pf2REF, pf2WILL (ficha Pathfinder Second Edition by Roll20). Ou uma fórmula sua: <<…>> e a{…} são rolados para cada alvo, mas [[…]] é rolado uma única vez, por isso todos os alvos ficam com o mesmo resultado',
          def: 'nenhum',
        },
        noSave: {
          values:
            'sem teste de resistência (assumido quando não há --saveFormula) / nomeDoAtributo, valor para deixar personagens de fora',
          def: 'false / nenhum',
        },
        evasion: {
          values:
            'dex, ref ou other: o que uma --saveFormula sua rola / true ou false: se a Evasão conta, seja qual for o teste de resistência',
          def: 'conforme o teste / auto',
        },
        damageFormula: {
          values: 'número ou rolagem de cada uma, até 10 fórmulas; negativo cura; qualquer uma pode ser usada sozinha',
          def: 'nenhum',
        },
        damageType: { values: 'tipo de dano de cada fórmula', def: 'nenhum' },
        damageSaveRule: { values: 'operação num teste de resistência bem-sucedido', def: '*0.5' },
        bar: { values: 'barra(s) a alterar, por exemplo 3,1 / aplicar sem os botões do chat', def: '1 / false' },
        damageTo: {
          values:
            'npcs ou everyone: de quem são os pontos de vida que Aplicar tudo e --autoApply alteram. Com npcs, o dano de uma personagem de jogador espera pelo próprio botão Aplicar',
          def: 'conforme a definição',
        },
        defences: {
          values:
            'atributos que listam as defesas do alvo; as AoE contam como mágicas, por isso os tipos a que só se resiste contra ataques não mágicos são ignorados',
          def: 'npc_resistances …',
        },
        rules: { values: 'operação para resistência / vulnerabilidade (imunidade é *0)', def: '*0.5 / *2' },
        resource: {
          values:
            'nomeDoAtributo, custo, alcunha, limite: um recurso (por exemplo um espaço de feitiço) que o conjurador gasta. Conta para baixo até 0 ou, com um limite (um número, max ou um atributo), conta para cima até ele. Os espaços de feitiço da ficha 2024 (lvlN_slots_expended) contam até lvlN_slots_total sem limite',
          def: 'custo 1',
        },
        slot: {
          values:
            'só com !smartaoe spell: o nível do espaço de feitiço a gastar (3), ask para lhe ser perguntado, ou none. Se a área for removida antes de ser acionada, é-lhe proposta a devolução do espaço',
          def: 'nenhum',
        },
        globalDamage: {
          values:
            'true: soma os Global Damage Modifiers assinalados na ficha de D&D 5e (2014) do conjurador, como Rage, cada um com o seu tipo de dano. A cura não muda. A ficha de 2024 não os tem',
          def: 'false',
        },
        conditions: {
          values: 'marcador(es) num teste de resistência falhado / bem-sucedido (@# acrescenta um número)',
          def: 'nenhum',
        },
        zeroHP: {
          values:
            'marcador quando a última barra chega a 0 / tirar o token do tabuleiro a 0 e perguntar ao Mestre de Jogo se o quer apagar ou trazer de volta',
          def: 'nenhum / false',
        },
        casterCondition: { values: 'marcador no conjurador, ou "marcador, onFail"', def: 'nenhum' },
        cardText: { values: 'título, subtítulos e descrição do cartão (%br% = quebra de linha)', def: 'SmartAoE' },
        hideNames: { values: 'mostrar os alvos como Target_1, Target_2…', def: 'false' },
        whisper: {
          values:
            'quem recebe o cartão inteiro: gm (só o Mestre de Jogo), true ou caster (o jogador do conjurador), false ou everyone / true sussurra só os resultados ao Mestre de Jogo',
          def: 'conforme a definição / false',
        },
        styling: {
          values:
            '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
          def: 'ver o README',
        },
      },
    },
    examples: {
      heading: 'Exemplos',
      oneTarget: 'Um único alvo, como Inflict Wounds: uma área de um quadrado',
      cube: 'Cubo de 20 ft que flutua livremente',
      cone: 'Cone 5e que roda à volta do conjurador',
      fireball: 'Fireball: teste de resistência de DES, metade do dano, marcador de 0 PV',
      extraDamage:
        'Dano extra de características, tudo numa só rolagem: um sopro de 1d10 com Golpe Brutal, Frenesim e Fúria',
      healing: 'Cura sem teste de resistência',
      sheetRoll:
        'Usar uma rolagem de dano feita na ficha de personagem (requer o Mod Customizable Roll Listener): role na ficha e clique no botão no chat. Se vários tokens partilharem a personagem, selecione primeiro o conjurador',
    },
    grid: {
      heading: 'Regras de grelha por sistema de jogo',
      intro:
        'Há duas definições que decidem que quadrados e criaturas uma AoE atinge: `--minGridArea` (quanto de um quadrado tem de estar coberto para contar) e `--minTokArea` (quanto de um token tem de estar nos quadrados contados). Ambas têm a predefinição `0.01`, por isso quase qualquer sobreposição conta. Ajuste-as às regras do seu jogo:',
      colRules: 'Regras',
      colSettings: 'Definições',
      rows: [
        [
          'D&D 5e 2024: uma área que cubra pelo menos metade de um quadrado afeta o quadrado inteiro',
          '`--minGridArea|0.5`; cones com `--aoeType|5econe`',
        ],
        [
          'D&D 5e 2014, DMG: a regra do meio quadrado é dada para áreas circulares (esferas, cilindros)',
          '`--minGridArea|0.5` em círculos; as predefinições nas outras formas',
        ],
        [
          'D&D 5e 2014, método do modelo do Xanathar’s: um quadrado conta se qualquer parte dele estiver sob o modelo',
          'As predefinições (`0.01` / `0.01`); cones com `5econe`',
        ],
        [
          'Pathfinder 1e, D&D 3.5, Starfinder 1e: explosões e cones começam numa interseção da grelha, cada segunda diagonal conta a dobrar, e um quadrado está na área se a sua aresta mais distante estiver',
          '`--aoeType|PFcircle, float` ou `PFcone` com `--forceIntersection|1` (testa o canto mais distante de cada quadrado)',
        ],
        [
          'Pathfinder 2e, Starfinder 2e: as explosões começam num canto da grelha e medem-se como o movimento; uma criatura é atingida se qualquer quadrado do seu espaço estiver na área',
          '`PFcircle` com `--forceIntersection|1` para explosões, `PFcone` para cones, `line` para linhas; mantenha `--minTokArea` em `0.01`. As emanações (a partir dos lados do espaço de uma criatura) não são modeladas com exatidão: um `PFcircle` a partir do centro de uma criatura Média é o mais próximo',
        ],
        ['Modelos em que qualquer criatura que o modelo toque é afetada', 'As predefinições (`0.01` / `0.01`)'],
        [
          'Um quadrado só conta se o seu centro estiver na área',
          'Não há definição exata; `--minGridArea|0.5` é o mais próximo para círculos',
        ],
      ],
      ruling:
        '**Quem decide são os quadrados desenhados.** O SmartAoE calcula quanto de cada quadrado a forma cobre e desenha só os quadrados que contam, por isso não há margem do modelo para avaliar a olho, seja qual for a regra que usa.',
      size: '**Tamanho da criatura.** Os acertos decidem-se por quadrados, não por quanto da criatura a área cobre. Um token é atingido quando pelo menos `--minTokArea` dele está em quadrados contados. Com a predefinição `0.01`, uma criatura Minúscula num quadrado contado é atingida por mais pequeno que seja o token, e um token que fique entre quadrados é atingido se qualquer parte dele estiver num quadrado contado. Aumente `--minTokArea` (por exemplo `0.5`) só se a sua mesa quiser que a maior parte do espaço da criatura esteja dentro.',
      note: 'O SmartAoE precisa de uma página com grelha. São apenas orientações: confirme no seu livro de regras, pois as mesas costumam ter regras da casa para áreas de efeito.',
    },
    integration: {
      heading: 'Outros Mods',
      body: 'Os Mods podem reagir às alterações de tokens do SmartAoE com `SmartAoE.ObserveTokenChange(fn)` e ler as etiquetas de marcador de 0 PV que ele usou com `SmartAoE.ZeroHPMarkers()`. O HealthColors usa ambos. Para os Mods que só escutam o TokenMod, ligue a definição Dano pelo TokenMod. Os acionadores do ScriptCards também precisam do atributo `listen_to_tokenmod` com o valor `1` na personagem `ScriptCards_Triggers`.',
    },
    tips: {
      heading: 'Dicas e limitações conhecidas',
      rows: [
        [
          'Dano reduzido',
          'Passe o rato sobre o dano de um alvo no cartão de resultados para ver o que o alterou, por exemplo «32 fogo → 16 (resistência) → 8 (teste bem-sucedido)».',
        ],
        [
          'Camadas no Jumpgate',
          'No Jumpgate os quadrados da AoE podem tapar os tokens (um problema do Roll20). Execute `!smartaoe set aoeLayer auto` ou acrescente `--aoeLayer|map`. O token de controlo fica sempre por cima, por isso pode sempre movê-lo. Se uma área em «Primeiro plano» não aparecer, o jogo está aberto no Legacy, que não consegue desenhar essa camada: escolha «Mapa».',
        ],
        [
          'Lento a redesenhar',
          'Todos os quadrados são desenhados de novo cada vez que o token de controlo se move. Se isso for lento no seu computador, desenhe menos com `--outlineOnly|true` ou `--aoeImage`. Para o usar sempre, coloque-o na definição Parâmetros predefinidos.',
        ],
        [
          'Quadrados e círculos presos',
          'Quadrados e círculos de raio fixo sem `float` só servem para conjuradores de um quadrado.',
        ],
        [
          'Comprimento das linhas',
          'As linhas usam a distância real, por isso as diagonais ficam mais curtas do que na contagem de grelha do 5e. Deixe `--radius` de fora e coloque o token à mão para uma contagem exata.',
        ],
        [
          'Chamado por outros Mods',
          'Passe `--selectedID` e `--playerID`, ou instale o SelectManager e execute `!smconfig +playerid` uma vez.',
        ],
        [
          '!forselected e rolagens em linha',
          'O `!forselected` do SelectManager descarta as rolagens em linha, por isso escreva as rolagens como `<<…>>` em vez de `[[…]]`, por exemplo `--damageFormula1|<<8d6>>`.',
        ],
        [
          'Fichas 2024 (Beacon)',
          'Use a Mod Script Sandbox v1.5. Os testes de resistência, os atributos de tipo de dano, `--ignore` e `--resource` leem a ficha 2024; os espaços de feitiço (`lvlN_slots_expended`) contam até `lvlN_slots_total`. A Resistência à Magia vem de uma característica com esse nome. O dano numa barra ligada aos pontos de vida da ficha (`hp`) também altera a ficha. Se os pontos de vida nunca foram alterados na ficha, o Roll20 altera só a barra: altere-os lá uma vez.',
        ],
        [
          'Personagem de jogador ou PNJ?',
          'Com “Só os PNJ”, o SmartAoE orienta-se pela ficha. Uma personagem de D&D ou Pathfinder é um PNJ quando a sua ficha está definida como PNJ e, na ficha de 2024, também quando tem nível de desafio. Se a ficha não o disser, uma personagem que nenhum jogador controla é um PNJ.',
        ],
        [
          'Sem token predefinido',
          'A personagem `AoEControlToken` precisa de um token predefinido. Se uma mensagem disser que não o tem, apague a personagem ou mude-lhe o nome e reinicie a sandbox da API: o SmartAoE cria uma nova.',
        ],
        [
          'Ligações desatualizadas',
          'Se as AoE deixarem de corresponder ao mapa (por exemplo depois de copiar páginas), execute `!smartclearcache`.',
        ],
        [
          'Imagens em botões do chat',
          'O Roll20 remove a ligação de um botão do chat quando há dois pontos antes de qualquer `/`, `?` ou `#` no comando, pelo que clicar nele não faz nada. Se um botão com uma imagem não fizer nada, omita `https://`: `--aoeImage|files.d20.io/images/…`.',
        ],
      ],
    },
    settings: {
      heading: 'Definições',
      intro: 'Altere-as com `!smartaoe set`, ou na página do Mod no ecrã API Scripts.',
      colKey: 'Definição',
      colName: 'Nome',
      colDesc: 'Descrição',
    },
    languages: {
      heading: 'Idiomas',
      body: 'Os menus, mensagens, cartões de chat e este folheto do SmartAoE podem ser mostrados nestes idiomas. Os nomes dos feitiços e os --parameters ficam em inglês.',
      switch: 'Clique num código para mudar para esse idioma.',
      colCode: 'Código',
      colName: 'Idioma',
      colNative: 'Nome nativo',
    },
    credits: {
      heading: 'Créditos',
      original: 'Autor original:',
      maintainer: 'Mantido por',
    },
    footer: 'Documentação completa: wiki.roll20.net/SmartAoE',
  },
};

export default TRANSLATION;
