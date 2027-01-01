// Portuguese (Brazil) text for SmartAoE (translated from en-US).
const TRANSLATION = {
  titles: {
    menu: 'SmartAoE',
    settings: 'Configurações do SmartAoE',
    spells: 'Modelos de magia',
    spell: '{name}',
    macro: 'Macro de modelos de magia',
    evasion: 'Evasão',
    removed: 'Tokens com 0 PV',
  },
  welcome: {
    body: '**SmartAoE {version}** está pronto. Selecione o token do conjurador e escolha um modelo de magia, ou abra o folheto de Ajuda para ver todas as opções.',
  },
  ready: {
    body: '**SmartAoE {version}** está pronto.',
    hint: 'Para receber um cartão curto avisando que o Mod está pronto sempre que o sandbox da API iniciar, ative "{setting}" nas Configurações.',
  },
  buttons: {
    menu: 'Menu',
    help: 'Ajuda',
    settings: 'Configurações',
    hideReady: 'Ocultar ao carregar',
    spells: 'Modelos de magia',
    generator: 'Menu de formas',
    macro: 'Criar macro',
    clearCache: 'Limpar vínculos de AoE',
    allBooks: 'Todos os livros',
    rules2014: 'Lista 2014',
    rules2024: 'Lista 2024',
    applyAll: 'Aplicar tudo',
    apply: 'Aplicar',
    undo: 'Desfazer',
    undoAll: 'Desfazer tudo',
    delete: 'Apagar',
    deleteAll: 'Apagar todos',
    bringBack: 'Trazer de volta',
    bringAllBack: 'Trazer todos de volta',
    evasion: 'Evasão',
    giveBackSlot: 'Devolver o espaço',
    giveBack: 'Devolver',
  },
  values: {
    on: 'Ligado',
    off: 'Desligado',
    none: 'Nenhum',
  },
  menu: {
    body: 'Selecione primeiro o token do conjurador e depois escolha o que desenhar.',
    tools: 'Ferramentas',
    clearConfirm: 'Digite YES para esquecer todos os vínculos de AoE',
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
      label: 'Regras de magia',
      desc: 'Qual Livro do Jogador os modelos de magia seguem: a lista de magias, os tamanhos que mudaram e a regra da grade (2024: um quadrado conta quando pelo menos metade dele está coberta; 2014: essa regra apenas em áreas circulares).',
      options: {
        2014: 'Regras de 2014',
        2024: 'Regras de 2024',
      },
    },
    spellSlots: {
      label: 'Espaços de magia',
      desc: 'Pergunta qual espaço de magia gastar quando uma magia é escolhida no menu de modelos, e o marca na ficha do conjurador (fichas de D&D 5e). “Sem espaço” não gasta nada. Um comando digitado só gasta um espaço com --slot.',
    },
    showReadyMessage: {
      label: 'Mostrar a mensagem de pronto ao carregar',
      desc: 'Sussurra ao Mestre um cartão curto com os botões Menu, Ajuda e Configurações sempre que o sandbox da API iniciar.',
    },
    controlTokColor: {
      label: 'Cor do token de controle',
      desc: 'Cor do token de controle do SmartAoE (a mira), para que se destaque nos mapas e áreas. “Padrão” mantém a imagem do personagem AoEControlToken.',
      options: {
        default: 'Padrão',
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
      desc: 'Camada em que as áreas são desenhadas. Automática é a camada do mapa nos jogos Jumpgate, para que os quadrados não cubram os tokens, e a camada de tokens nos jogos Legacy. Primeiro plano (só no Jumpgate) fica acima dos tokens. O Roll20 o esmaece para quem tem um token próprio embaixo.',
      options: {
        auto: 'Automática',
        map: 'Mapa',
        tokens: 'Tokens',
        foreground: 'Primeiro plano',
      },
    },
    resultsTo: {
      label: 'Destinatários dos resultados',
      desc: 'Quem vê o cartão de resultados, com os testes de resistência, o dano e os botões Aplicar. Escolha “Só o Mestre” para ocultá-lo por completo dos jogadores; eles também não poderão usar os botões. --whisperAll escolhe para uma única AoE.',
      options: {
        everyone: 'Todos',
        caster: 'O jogador do conjurador',
        gm: 'Só o Mestre',
      },
    },
    damageTo: {
      label: 'Aplicar dano a',
      desc: 'De quem são os pontos de vida que Aplicar tudo e --autoApply alteram, tanto no dano quanto na cura. Com “Só os PNJs”, os personagens dos jogadores ainda fazem os testes de resistência e recebem os marcadores, mas o dano deles espera o próprio botão Aplicar, para que os jogadores possam descontá-lo por conta própria. --damageTo escolhe para uma única AoE.',
      options: {
        everyone: 'Todos',
        npcs: 'Só os PNJs',
      },
    },
    useTokenMod: {
      label: 'Dano pelo TokenMod',
      desc: 'Aplica dano, cura e marcadores com um comando !token-mod, para que os Mods que só escutam o TokenMod os vejam, como um gatilho change:graphic do ScriptCards. Precisa do Mod TokenMod. Deixe desligado se não precisar.',
    },
    defaultParameters: {
      label: 'Parâmetros padrão',
      hint: 'digite none para limpar',
      desc: 'Parâmetros adicionados a todos os modelos de magia e a todos os botões do menu de formas, como --aoeLayer|map. Eles substituem os do próprio modelo; os parâmetros que você digita num comando substituem estes.',
    },
  },
  spells: {
    intro:
      'Selecione o token do conjurador e clique numa magia. Magias marcadas com ⟳ permanecem: ative-as para uma criatura com Trigger-Target.',
    listFor: 'Mostrando: {list}.',
    lists: {
      2014: 'Livro do Jogador de 2014 e Tasha',
      2024: 'Livro do Jogador de 2024 e Tasha',
      all: 'todos os livros',
    },
    extra:
      'Adicione um teste de resistência, dano e marcadores colocando --parameters depois do nome, por exemplo: {example}',
    unknown: 'Não existe um modelo de magia chamado "{name}". Abra o menu de modelos de magia para ver a lista.',
    macroMade:
      'A macro {macro} está pronta: ela abre o menu de modelos de magia. Marque "In Bar" na macro para mostrá-la.',
    macroUpdated: 'A macro {macro} foi atualizada.',
    shapes: {
      sphere: 'raio de {size} ft',
      cube: 'cubo de {size} ft',
      cone: 'cone de {size} ft',
      line: 'linha de {size} ft',
      wideLine: 'linha de {size} ft, {width} ft de largura',
      emanation: '{size} ft ao redor do conjurador',
    },
    books: {
      2014: 'PHB 2014',
      2024: 'PHB 2024',
      tce: 'Tasha',
    },
  },
  slots: {
    question: 'Espaço de magia para {name}',
    level: 'Nível {level}',
    slots: 'Espaços de nível {level}',
    none: 'Sem espaço',
  },
  evasion: {
    evasion: 'Evasão',
    improved: 'Evasão Aprimorada',
    none: 'Nenhuma',
    follow: 'Igual à do personagem',
    blocked: '{name} indisponível: {condition}',
    select: 'Selecione um ou mais tokens e execute isto de novo para definir a Evasão deles.',
    has: '{name}: {value}',
    fromToken: '{name}: {value} (este token)',
    fromCharacter: '{name}: {value} (pelo personagem)',
    fromMarker: '{name}: {value} (pelo marcador)',
    character: 'Todos os tokens do personagem',
    token: 'Só os tokens selecionados',
    marker: 'Marcadores de token',
    markerNote: 'Um token com um destes marcadores tem Evasão enquanto o marcador estiver nele.',
    markerQuery: 'Nome do marcador de token',
    markerClear: 'Esquecer {marker}',
    rules:
      'Vale para testes de resistência de Destreza (D&D 5e) e de Reflexos (Pathfinder 1e) contra uma AoE que causa metade do dano em caso de sucesso.',
    noMarker: 'Não há nenhum marcador de token chamado "{marker}" neste jogo.',
    badCommand: 'Use os botões do cartão de Evasão para definir quem tem Evasão.',
  },
  removed: {
    body: 'Estes tokens chegaram a 0 PV. Agora eles estão no fundo da camada do mapa, e nada é apagado até você escolher.',
    all: 'Todos eles',
    unnamed: 'Token sem nome',
    none: 'Nenhum token está esperando para ser apagado.',
    notWaiting: 'Esses tokens não estão mais esperando: já foram apagados ou trazidos de volta.',
    deleted: 'Apagados: {names}',
    restored: 'Trazidos de volta: {names}',
  },
  messages: {
    noForeground: 'Só os jogos Jumpgate têm camada de primeiro plano, então as AoE são desenhadas na camada do mapa.',
    helpLink: 'Abrir o folheto de ajuda do SmartAoE',
    helpMissing: 'Não foi possível criar o folheto de ajuda; veja o console da API.',
    cacheCleared:
      'O cache do SmartAoE foi limpo e todas as AoEs foram desvinculadas. As AoEs que ainda estiverem no mapa precisam ser apagadas à mão.',
    characterMade:
      'O SmartAoE criou o personagem {name} (com um token padrão e habilidades) para usar como token de controle.',
    macroMade:
      'O SmartAoE criou a macro de coleção {name}. Talvez você queira enxugar as opções para o seu sistema de jogo.',
    macroFailed: 'O SmartAoE não conseguiu criar a macro de coleção {name}.',
    damageApplied: '{amount} de dano aplicado a {name}',
    healed: '{name} curado em {amount}',
    healedMax: '{name} curado em {amount} (no máximo)',
    undone: 'Desfeito para {name}',
    tokenGone: '{name} não está mais no mapa',
    alreadyApplied: 'Isso já foi aplicado. Use Desfazer primeiro para aplicar de novo.',
    nothingToUndo: 'Não há mais nada para desfazer aí.',
    damageSet: '{name}: {amount} de dano, pronto para aplicar',
    heldDamage: '{name}: {amount} de dano, não aplicado (personagem de jogador)',
    heldHealing: '{name}: {amount} de cura, não aplicada (personagem de jogador)',
    leftOut: '{name} fica de fora de Aplicar tudo',
    resourceSpentUp: '{alias}: {cost} usado(s). Agora {value} de {limit} usados.',
    resourceSpentDown: '{alias} reduzido em {cost}. Valor atual = {value}',
    notTriggered: '{alias}: {cost} usado em uma área removida antes de ser ativada.',
    gaveBack: '{alias}: {cost} devolvido.',
    nothingToGiveBack: '{alias}: nada a devolver, porque nenhum está mais usado.',
    coneWidth: 'Não foi possível calcular a largura do cone, então será usado um cone de 90°.',
    coneFloat:
      'Um cone começa no conjurador e não pode ser flutuante, então será usado um cone de 90°. Para um cone de D&D 5e, use --aoeType|5econe.',
    playerColour: 'Não foi possível usar a cor do jogador para {key}, então será usada a cor padrão.',
    gridlessUnits:
      'Unidades "u" num mapa sem grade: o raio é calculado em pixels e provavelmente ficará bem menor que o esperado.',
    moveFirst: 'Mova o token de controle da AoE para desenhar a área antes de ativá-la.',
  },
  errors: {
    gmOnly: 'Só o Mestre pode fazer isso.',
    badSetting: '"{value}" não é um valor válido para a configuração {key}.',
    badSettingHint: 'Abra as Configurações e escolha um valor da lista.',
    casterOnly: 'Só o Mestre e o jogador que conjurou esta AoE podem fazer isso.',
    cardGone:
      'Esse cartão é antigo demais para ser usado. O SmartAoE guarda os resultados dos últimos {count} cartões.',
    undoFirst: 'O dano de {name} já foi aplicado. Desfaça-o antes de alterá-lo.',
    damageNumber:
      '"{value}" não é um número inteiro. Digite o dano, um número negativo para curar, ou x para deixar o alvo de fora.',
    defaultRolls:
      'Os parâmetros padrão não podem conter rolagens embutidas, porque elas seriam roladas só uma vez. Escreva a rolagem como <<8d6>> em vez de [[8d6]].',
    noShape: 'Isso não é uma forma. Escolha uma no menu de formas.',
    imageShape: 'Só círculos e quadrados podem mostrar uma imagem. Não use --aoeImage em outras formas.',
    imageSource:
      'O Roll20 não consegue usar essa imagem. O --aoeImage precisa do endereço de uma imagem da sua biblioteca do Roll20, que começa com https://files.d20.io/images/.',
    saveType: 'Valor de --saveType desconhecido. Use dex, ref ou other.',
    selectToken: 'Selecione um token ou informe o id de um token para continuar.',
    selectCaster: 'Selecione o token do conjurador, ou informe o id dele com --selectedID.',
    selectTokenToPing: 'Selecione um token, ou informe o id dele, para pingá-lo.',
    selectTokenToRotate: 'Selecione um token para continuar.',
    selectControlToken:
      'Selecione um token de controle de AoE (ou o conjurador dele) para ativar, ou informe o id do token.',
    notAnAoE: 'Esse token não faz parte de uma SmartAoE. Selecione um token de controle de AoE (ou o conjurador dele).',
    noToken: 'Não há nenhum token com o id {id}.',
    noTokenMaybeDeleted: 'Não há nenhum token com o id {id}. Ele pode ter sido apagado, ou o id está errado.',
    apiNeedsIds: 'Quando o SmartAoE é chamado por outro Mod, ele precisa passar --selectedID e --playerID.',
    apiNoPlayer:
      'A AoE não foi criada: nenhum jogador tem o id "{id}" que outro Mod informou como --playerID. O {sample} do CRL fica vazio quando a rolagem foi feita por um Mod e não por um jogador.',
    alreadyPlaced: 'Este botão não está mais disponível: a AoE desta rolagem já foi colocada.',
    once: '--once precisa de um id que seja novo a cada rolagem, como {sample} do CRL 2.4.0 ou posterior.',
    noOrigin:
      'Não foi possível encontrar o conjurador a partir de --selectedID. Se foi passado o id de um personagem, verifique em qual página está a faixa dos jogadores.',
    manyTokens: 'Há {count} tokens de {name} na página. Selecione o que está conjurando e tente de novo.',
    saveDC:
      '--dc está vazio, é 0 ou não é um número, então não é possível rolar o teste de resistência. Escreva um número, uma soma como 13+4, ou o nome de um valor da ficha do conjurador, como --dc|spell_save_dc.',
    saveDCSheet:
      'Não foi possível ler a CD do teste de resistência de {caster}: "{name}" não existe, está vazio ou é 0 na ficha de personagem. Escolha um conjurador que tenha esse valor, ou escreva a CD como um número.',
    resourceMissing: 'O recurso "{name}" não foi encontrado.',
    resourceNotNumber: 'O valor atual de {name} não é um número ({value}).',
    resourceLimit: 'O limite de {alias} ("{limit}") não foi encontrado ou não é um número{shown}.',
    resourceWrite:
      'Não foi possível atualizar {alias} ("{name}") na ficha, então a AoE não foi criada. Talvez a ficha não permita que Mods a alterem.',
    giveBackWrite: 'Não foi possível devolver {alias} ("{name}"). Talvez a ficha não deixe os Mods alterarem isso.',
    giveBackGone: 'Não há nada a devolver: já foi devolvido, ou a mensagem é antiga demais.',
    slotLevel: 'Escreva de --slot|{level} a --slot|9 para {name}, --slot|ask para ser perguntado, ou --slot|none.',
    slotNotUsed: '{name} não usa um espaço de magia aqui. Para qualquer outro custo, use --resource.',
    slotGone: 'Essa pergunta é antiga demais, ou a área dela já foi colocada. Escolha a magia de novo.',
    noTokenMod:
      '“Dano pelo TokenMod” está ligado, mas o TokenMod não está instalado, então o SmartAoE aplica o dano por conta própria. Instale o TokenMod ou desligue a configuração.',
    tokenModSilent:
      'O TokenMod não respondeu, então o SmartAoE aplicou o dano por conta própria. Verifique se o TokenMod está funcionando ou desligue “Dano pelo TokenMod”.',
    tokenModLoop:
      '{name} mudou mais de 10 vezes em um minuto, então um gatilho pode estar disparando a si mesmo. O SmartAoE aplicou a última mudança sem o TokenMod para interromper isso.',
    notEnoughUp: '{alias} insuficiente! {alias} usado = {current} de {limit}, custo = {cost}',
    notEnoughDown: '{alias} insuficiente! {alias} atual = {current}, custo = {cost}',
    createFailed: 'O Roll20 não conseguiu criar o desenho da AoE, então a AoE não foi criada.',
    offMap: 'O --offset informado colocaria o token de controle fora do mapa.',
    size: 'Escreva --size como a largura total de um círculo ou quadrado, por exemplo --size|5ft. Para outras formas, use --radius.',
    selfShape:
      'Só um círculo ou quadrado flutuante com raio definido pode usar --controlTokName|self (por exemplo --aoeType|circle, float com --radius|15ft).',
    controlTokColor: '--controlTokColor precisa de uma destas cores: {colours}.',
    noControlCharacter: 'O personagem "{name}" precisa estar no diário com um token padrão.',
    noDefaultToken: 'O personagem "{name}" não tem um token padrão, por isso não foi possível criar a AoE.',
    remakeCharacter:
      'A solução mais rápida é apagar ou renomear esse personagem e reiniciar o sandbox da API: o SmartAoE cria um novo, com token e habilidades.',
    setDefaultToken:
      'Para definir o token padrão você mesmo, coloque o token no mapa e selecione-o. Depois, edite o personagem e defina o token selecionado como token padrão.',
    gmToldNoToken:
      'Não foi possível criar a AoE: o personagem "{name}" não tem um token padrão. O Mestre já foi avisado de como resolver.',
    noControlSide: 'O token de controle não tem o lado {side} (ele tem {count}).',
    noImage:
      'Não foi possível encontrar a imagem do token padrão de {name}. A imagem precisa estar enviada para a sua biblioteca do Roll20.',
    unexpected: 'Algo deu errado: {message}',
    rollsFailed: 'Algo deu errado ao processar as rolagens. O Roll20 disse: {message}',
    jukebox: 'Não há nenhuma faixa de jukebox chamada {name} neste jogo.',
    offsetNotNumber: 'O --offset não é um número. Escreva como --offset|x,y em quadrados.',
    offsetRange: 'O --offset está longe demais. Escreva como --offset|x,y em quadrados (no máximo 50).',
    resourceCost: 'O custo de --resource não é um número ({value}).',
    turnValue: 'O valor de --turnorder não é um número, então será usado 0.',
    turnFormula: 'A fórmula de --turnorder não é um número, então foi deixada de fora.',
    blockedBy: 'Valor de --blockedBy desconhecido. Use walls, "walls, spread" ou none.',
    whisperAll: 'Valor de --whisperAll desconhecido. Use gm, caster ou everyone.',
    damageTo: 'Valor de --damageTo desconhecido. Use npcs ou everyone.',
    layer: 'Valor de --aoeLayer desconhecido. Use objects, token, gm, map ou foreground.',
    ignore: 'Escreva --ignore como --ignore|nomeDoAtributo,valor.',
    unknownParameter: 'Parâmetro desconhecido: --{name}.',
    inlineRoll:
      'A rolagem embutida {index} não tem resultado. Provavelmente outro Mod repassou este comando sem as rolagens, como faz o !forselected do SelectManager. Escreva a rolagem como <<fórmula>> em vez de [[fórmula]], por exemplo --damageFormula1|<<8d6>>, para que o próprio SmartAoE a role.',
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
      'Esta AoE não tem teste nem dano definidos, então nada foi rolado. Adicione-os com --dc, --saveFormula, --damageFormula1.',
  },
  handout: {
    versionLabel: 'Versão',
    subtitle: 'Ajuda e referência',
    overview: {
      heading: 'Visão geral',
      body: 'O SmartAoE desenha áreas de efeito em mapas com grade e decide de forma consistente quais quadrados e criaturas ficam dentro delas. Ele pode rolar testes de resistência, aplicar dano (com resistências, vulnerabilidades e imunidades), adicionar marcadores de condição e publicar um cartão de resultados. Este folheto é só para o Mestre e é recriado sempre que o Mod carrega.',
    },
    quickStart: {
      heading: 'Início rápido',
      steps: [
        'Selecione o token do conjurador e execute `!smartaoe menu`, depois escolha um modelo de magia (ou execute uma macro `!smartaoe` sua; a macro `AoEGenerator` sussurra um menu de formas simples).',
        'Mova o token de controle (a mira) para apontar; cones e linhas vão do conjurador em direção a ele.',
        'Selecione o token de controle e execute `!smarttrigger` (ação de token Trigger-ALL). Os testes de resistência são rolados e um cartão de resultados é publicado.',
        'Com `--autoApply|true` o dano e os marcadores são aplicados na hora; caso contrário, use Aplicar tudo ou os botões do cartão. Clique no dano de um alvo para alterá-lo ou deixar o alvo de fora, e use Desfazer para voltar atrás num resultado.',
        'Apague o token de controle (ou use `--instant|true`) para remover a AoE.',
      ],
    },
    spells: {
      heading: 'Modelos de magia',
      intro:
        'Formas prontas para magias de área e ataques comuns dos Livros do Jogador de 2014 e 2024 e do Caldeirão de Tasha para Tudo. Só o nome, a forma e o tamanho são definidos: adicione o teste de resistência, o dano e os marcadores que o seu jogo precisa como parâmetros extras. A configuração Regras de magia escolhe a lista e a regra da grade.',
      usage: [
        'Menu: `!smartaoe spells` (adicione `2014`, `2024`, `tce` ou `all` para outra lista), ou a macro AoESpells criada por `!smartaoe spells macro`.',
        'Uma magia: `!smartaoe spell fireball`, com os seus parâmetros depois, por exemplo `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`.',
        'Espaços de magia: adicione `--slot|3` para gastar um espaço desse nível da ficha do conjurador, ou `--slot|ask` para ser perguntado. Ligue a configuração Espaços de magia para que cada magia do menu pergunte. Truques, características de classe e Dragon’s Breath nunca perguntam. Os espaços de Pact Magic da ficha de 2024 não podem ser gastos com `--slot` nem `--resource`: a ficha não dá aos Mods um nome para eles.',
        'Sem acrescentar nada, o cartão de resultados mostra apenas quem está dentro da área, com traços no lugar das rolagens.',
        'Magias marcadas com ⟳ criam uma área que permanece: ative-a para uma criatura que entrar nela ou começar o turno nela com Trigger-Target (`!smartquery`). As outras são removidas depois de ativadas.',
        'Cubos e esferas flutuam: mova o token de controle para posicioná-los. Emanações se movem com o conjurador.',
      ],
      colSpell: 'Magia',
      colShape: 'Forma',
      colBooks: 'Livros',
      colCommand: 'Comando',
    },
    commands: {
      heading: 'Comandos',
      colCommand: 'Comando',
      colDesc: 'Descrição',
      create: 'Cria uma AoE para o token selecionado (ou --selectedID). Veja Parâmetros abaixo.',
      menu: 'Sussurra o menu: modelos de magia, formas, configurações e ajuda.',
      spells:
        'Sussurra o menu de modelos de magia; adicione 2014, 2024, tce ou all para outra lista, ou macro para criar a macro AoESpells.',
      spell: 'Cria a AoE de um modelo de magia para o token selecionado; parâmetros extras vêm depois.',
      set: 'Mostra as configurações, ou altera uma (só o Mestre).',
      evasion: 'Define quais personagens, tokens ou marcadores de token têm Evasão ou Evasão Aprimorada (só o Mestre).',
      removed: 'Lista os tokens removidos com 0 PV, para apagá-los ou trazê-los de volta (só o Mestre).',
      help: 'Recria este folheto de ajuda e sussurra um link para ele.',
      trigger:
        'Ativa a AoE do token de controle selecionado (ou daquele cujo id foi informado) em tudo o que estiver dentro dela. Selecionar um dos quadrados da AoE também funciona.',
      query:
        'Ativa só as AoEs que se sobrepõem ao quadrado de um token, por exemplo `!smartquery @{target|Choose a Target|token_id}` para efeitos de início/fim de turno.',
      rotate: 'Move a origem de um cone para o próximo canto ou face do conjurador.',
      remove: 'Remove todas as AoEs e tokens de controle vinculados ao token selecionado.',
      clearCache:
        'Esquece todos os vínculos de AoE guardados no jogo (tokens e desenhos permanecem). Use só se os vínculos estiverem corrompidos.',
      apply: 'Usado pelos botões do cartão de resultados. Normalmente não é digitado à mão.',
    },
    params: {
      heading: 'Parâmetros de !smartaoe',
      intro:
        'Os parâmetros não diferenciam maiúsculas de minúsculas. Opções de sim/não aceitam true/yes/1 e false/no/0.',
      colParameter: 'Parâmetro',
      colValues: 'Valores',
      colDefault: 'Padrão',
      groups: {
        shape: 'Forma e posicionamento',
        control: 'Token de controle e aparência',
        saves: 'Testes de resistência, dano e marcadores',
        card: 'Cartão de chat',
      },
      rows: {
        aoeType: {
          values:
            'line, square, circle, PFcircle, wall, cone[, ângulo], PFcone, 5econe; adicione ", float" a quadrados e círculos para soltá-los',
          def: 'line',
        },
        radius: { values: 'número com unidades (30ft, 6u), número sem unidade = pixels, ou variable', def: 'variable' },
        size: {
          values:
            'largura total de um círculo ou quadrado (5ft é um quadrado de 5 ft da grade); --radius é metade da largura',
          def: 'nenhum',
        },
        width: { values: 'espessura da parede (só wall)', def: '1 quadrado' },
        origin: { values: 'center, nearest, ou "nearest, face"', def: 'center' },
        offset: { values: 'deslocamento x, y da origem em relação ao conjurador, em quadrados da grade', def: '0, 0' },
        forceIntersection: { values: 'encaixar o token de controle nas interseções da grade', def: 'auto' },
        minArea: { values: 'fração (0–1) de um quadrado / token que precisa estar coberta', def: '0.01' },
        instant: { values: 'apagar o token de controle depois de ativado', def: 'false' },
        affectsCaster: { values: 'o conjurador pode ser afetado', def: 'false' },
        blockedBy: {
          values: 'walls (para em paredes e portas fechadas), "walls, spread" (também contorna cantos) ou none',
          def: 'none',
        },
        aoeLayer: {
          values: 'objects/token, gm, map ou foreground (map evita o problema de camadas do Jumpgate)',
          def: 'conforme a configuração',
        },
        ids: {
          values: 'id do token do conjurador / id do jogador que controla (para chamadas de outros Mods)',
          def: 'seleção',
        },
        once: {
          values:
            'um id com o qual só uma AoE pode ser criada; assim, quando vários botões oferecem o mesmo efeito, só o primeiro clique o coloca; o CRL fornece um para cada rolagem',
          def: 'nenhum',
        },
        controlTokName: { values: 'personagem cujo token padrão é usado, ou self', def: 'AoEControlToken' },
        controlTokSize: { values: 'tamanho em quadrados / lado de um token de vários lados', def: '1 / padrão' },
        controlTokColor: {
          values:
            'cor da mira do AoEControlToken: default, red, blue, cyan, green, yellow, orange, purple, pink, white, black',
          def: 'conforme a configuração',
        },
        isDrawing: { values: 'flag de desenho do token de controle / texto da dica', def: 'false / nenhum' },
        aoeColor: { values: '#RRGGBBAA preenchimento / #RRGGBB contorno, ou player', def: '#ff000050 / #ff0000' },
        gridColor: {
          values: 'cor das linhas da grade (alfa 00 oculta) / contorno sem preenchimento',
          def: '#000000 / false',
        },
        aoeImage: {
          values:
            'endereço de uma imagem da sua biblioteca do Roll20, mostrada embaixo das criaturas no lugar dos quadrados (só círculos e quadrados)',
          def: 'nenhum',
        },
        fx: { values: 'efeito do Roll20 <tipo>-<cor> em cada quadrado afetado', def: 'nenhum' },
        sounds: { values: 'nomes de faixas da jukebox', def: 'nenhum' },
        turnorder: { values: 'nome, valor, fórmula, linked', def: 'linked' },
        dc: {
          values: 'CD do teste: um número, uma soma como 13+4, ou um valor da ficha do conjurador, como spell_save_dc',
          def: '0',
        },
        saveFormula: {
          values:
            'um teste predefinido: 5eSTR, 5eDEX, 5eCON, 5eINT, 5eWIS, 5eCHA (D&D 5e); pf1FORT, pf1REF, pf1WILL (ficha Pathfinder by Roll20); pfcFORT, pfcREF, pfcWILL (ficha Pathfinder Community); pf2FORT, pf2REF, pf2WILL (ficha Pathfinder Second Edition by Roll20). Ou uma fórmula sua: <<…>> e a{…} são rolados para cada alvo, mas [[…]] é rolado uma única vez, então todos os alvos ficam com o mesmo resultado',
          def: 'nenhum',
        },
        noSave: {
          values:
            'sem teste (assumido quando não há --saveFormula) / nomeDoAtributo, valor para deixar personagens de fora',
          def: 'false / nenhum',
        },
        evasion: {
          values:
            'dex, ref ou other: o que um --saveFormula seu rola / true ou false: se a Evasão conta, seja qual for o teste',
          def: 'conforme o teste / auto',
        },
        damageFormula: {
          values: 'número ou rolagem de cada um, até 10 fórmulas; negativo cura; qualquer uma pode ser usada sozinha',
          def: 'nenhum',
        },
        damageType: { values: 'tipo de dano de cada fórmula', def: 'nenhum' },
        damageSaveRule: { values: 'operação num teste bem-sucedido', def: '*0.5' },
        bar: { values: 'barra(s) a alterar, por exemplo 3,1 / aplicar sem os botões do chat', def: '1 / false' },
        damageTo: {
          values:
            'npcs ou everyone: de quem são os pontos de vida que Aplicar tudo e --autoApply alteram. Com npcs, o dano de um personagem de jogador espera o próprio botão Aplicar',
          def: 'conforme a configuração',
        },
        defences: {
          values:
            'atributos que listam as defesas do alvo; AoEs contam como mágicas, então tipos resistidos só contra ataques não mágicos são ignorados',
          def: 'npc_resistances …',
        },
        rules: { values: 'operação para resistência / vulnerabilidade (imunidade é *0)', def: '*0.5 / *2' },
        resource: {
          values:
            'nomeDoAtributo, custo, apelido, limite: um recurso (por exemplo um espaço de magia) que o conjurador gasta. Ele conta para baixo até 0 ou, com um limite (um número, max ou um atributo), conta para cima até ele. Espaços de magia da ficha 2024 (lvlN_slots_expended) contam até lvlN_slots_total sem limite',
          def: 'custo 1',
        },
        slot: {
          values:
            'só com !smartaoe spell: o nível do espaço de magia a gastar (3), ask para ser perguntado, ou none. Se a área for removida antes de ser ativada, a devolução do espaço é oferecida',
          def: 'nenhum',
        },
        globalDamage: {
          values:
            'true: soma os Global Damage Modifiers marcados na ficha de D&D 5e (2014) do conjurador, como Rage, cada um com seu tipo de dano. A cura não muda. A ficha de 2024 não os tem',
          def: 'false',
        },
        conditions: { values: 'marcador(es) num teste falho / bem-sucedido (@# adiciona um número)', def: 'nenhum' },
        zeroHP: {
          values:
            'marcador quando a última barra chega a 0 / tirar o token do tabuleiro em 0 e perguntar ao Mestre se quer apagá-lo ou trazê-lo de volta',
          def: 'nenhum / false',
        },
        casterCondition: { values: 'marcador no conjurador, ou "marcador, onFail"', def: 'nenhum' },
        cardText: { values: 'título, subtítulos e descrição do cartão (%br% = quebra de linha)', def: 'SmartAoE' },
        hideNames: { values: 'mostrar os alvos como Target_1, Target_2…', def: 'false' },
        whisper: {
          values:
            'quem recebe o cartão inteiro: gm (só o Mestre), true ou caster (o jogador do conjurador), false ou everyone / true sussurra só os resultados ao Mestre',
          def: 'conforme a configuração / false',
        },
        styling: {
          values:
            '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
          def: 'veja o README',
        },
      },
    },
    examples: {
      heading: 'Exemplos',
      oneTarget: 'Um único alvo, como Inflict Wounds: uma área de um quadrado',
      cube: 'Cubo de 20 ft que flutua livremente',
      cone: 'Cone 5e que gira em torno do conjurador',
      fireball: 'Fireball: teste de DES, metade do dano, marcador de 0 PV',
      extraDamage:
        'Dano extra de características, tudo numa só rolagem: um sopro de 1d10 com Golpe Brutal, Frenesi e Fúria',
      healing: 'Cura sem teste de resistência',
      sheetRoll:
        'Usar uma rolagem de dano feita na ficha de personagem (requer o Mod Customizable Roll Listener): role na ficha e clique no botão no chat. Se vários tokens compartilharem o personagem, selecione primeiro o conjurador',
    },
    grid: {
      heading: 'Regras de grade por sistema de jogo',
      intro:
        'Duas configurações decidem quais quadrados e criaturas uma AoE atinge: `--minGridArea` (quanto de um quadrado precisa estar coberto para ele contar) e `--minTokArea` (quanto de um token precisa estar nos quadrados contados). As duas têm padrão `0.01`, então quase qualquer sobreposição conta. Ajuste-as conforme as regras do seu jogo:',
      colRules: 'Regras',
      colSettings: 'Configurações',
      rows: [
        [
          'D&D 5e 2024: uma área que cobre pelo menos metade de um quadrado afeta o quadrado inteiro',
          '`--minGridArea|0.5`; cones com `--aoeType|5econe`',
        ],
        [
          'D&D 5e 2014, Guia do Mestre: a regra de meio quadrado é dada para áreas circulares (esferas, cilindros)',
          '`--minGridArea|0.5` em círculos; os padrões nas outras formas',
        ],
        [
          'D&D 5e 2014, método de modelo do Guia de Xanathar: um quadrado conta se qualquer parte dele estiver sob o modelo',
          'Os padrões (`0.01` / `0.01`); cones com `5econe`',
        ],
        [
          'Pathfinder 1e, D&D 3.5, Starfinder 1e: explosões e cones começam numa interseção da grade, cada segunda diagonal conta em dobro, e um quadrado está na área se a borda mais distante dele estiver',
          '`--aoeType|PFcircle, float` ou `PFcone` com `--forceIntersection|1` (testa o canto mais distante de cada quadrado)',
        ],
        [
          'Pathfinder 2e, Starfinder 2e: explosões começam num canto da grade e são medidas como movimento; uma criatura é atingida se qualquer quadrado do seu espaço estiver na área',
          '`PFcircle` com `--forceIntersection|1` para explosões, `PFcone` para cones, `line` para linhas; mantenha `--minTokArea` em `0.01`. Emanações (a partir dos lados do espaço de uma criatura) não são modeladas com exatidão: um `PFcircle` a partir do centro de uma criatura Média é o mais próximo',
        ],
        ['Modelos em que qualquer criatura tocada pelo modelo é afetada', 'Os padrões (`0.01` / `0.01`)'],
        [
          'Um quadrado só conta se o centro dele estiver na área',
          'Não há configuração exata; `--minGridArea|0.5` é o mais próximo para círculos',
        ],
      ],
      ruling:
        '**Valem os quadrados desenhados.** O SmartAoE calcula quanto de cada quadrado a forma cobre e desenha só os quadrados que contam, então não há borda de modelo para julgar a olho, seja qual for a regra usada.',
      size: '**Tamanho da criatura.** Os acertos são decididos por quadrados, não por quanto da criatura a área cobre. Um token é atingido quando pelo menos `--minTokArea` dele está em quadrados contados. Com o padrão `0.01`, uma criatura Miúda num quadrado contado é atingida por menor que seja o token, e um token que fica entre quadrados é atingido se qualquer parte dele estiver num quadrado contado. Aumente `--minTokArea` (por exemplo `0.5`) só se a sua mesa quiser que a maior parte do espaço da criatura esteja dentro.',
      note: 'O SmartAoE precisa de uma página com grade. São apenas orientações: confira o seu livro de regras, pois as mesas costumam ter regras da casa para áreas de efeito.',
    },
    integration: {
      heading: 'Outros Mods',
      body: 'Mods podem reagir às alterações de token do SmartAoE com `SmartAoE.ObserveTokenChange(fn)` e ler as tags de marcador de 0 PV que ele usou com `SmartAoE.ZeroHPMarkers()`. O HealthColors usa os dois. Para Mods que só escutam o TokenMod, ligue a configuração Dano pelo TokenMod. Os gatilhos do ScriptCards também precisam do atributo `listen_to_tokenmod` com o valor `1` no personagem `ScriptCards_Triggers`.',
    },
    tips: {
      heading: 'Dicas e limitações conhecidas',
      rows: [
        [
          'Dano reduzido',
          'Passe o mouse sobre o dano de um alvo no cartão de resultados para ver o que o alterou, por exemplo “32 fogo → 16 (resistência) → 8 (teste bem-sucedido)”.',
        ],
        [
          'Camadas no Jumpgate',
          'No Jumpgate os quadrados da AoE podem cobrir os tokens (um problema do Roll20). Execute `!smartaoe set aoeLayer auto` ou adicione `--aoeLayer|map`. O token de controle fica sempre por cima, então você sempre pode movê-lo. Se uma área em “Primeiro plano” não aparecer, o jogo está aberto no Legacy, que não consegue desenhar essa camada: escolha “Mapa”.',
        ],
        [
          'Lento para redesenhar',
          'Todos os quadrados são desenhados de novo cada vez que o token de controle se move. Se isso for lento no seu computador, desenhe menos com `--outlineOnly|true` ou `--aoeImage`. Para usar isso sempre, coloque-o na configuração Parâmetros padrão.',
        ],
        [
          'Quadrados e círculos presos',
          'Quadrados e círculos de raio fixo sem `float` só servem para conjuradores de um quadrado.',
        ],
        [
          'Comprimento das linhas',
          'As linhas usam a distância real, então as diagonais ficam mais curtas que na contagem de grade do 5e. Deixe `--radius` de fora e posicione o token à mão para uma contagem exata.',
        ],
        [
          'Chamado por outros Mods',
          'Passe `--selectedID` e `--playerID`, ou instale o SelectManager e execute `!smconfig +playerid` uma vez.',
        ],
        [
          '!forselected e rolagens embutidas',
          'O `!forselected` do SelectManager descarta rolagens embutidas, então escreva as rolagens como `<<…>>` em vez de `[[…]]`, por exemplo `--damageFormula1|<<8d6>>`.',
        ],
        [
          'Fichas 2024 (Beacon)',
          'Use o Mod Script Sandbox v1.5. Testes de resistência, atributos de tipo de dano, `--ignore` e `--resource` leem a ficha 2024; espaços de magia (`lvlN_slots_expended`) contam até `lvlN_slots_total`. Resistência à Magia vem de uma característica com esse nome. O dano em uma barra vinculada aos pontos de vida da ficha (`hp`) também altera a ficha. Se os pontos de vida nunca foram alterados na ficha, o Roll20 altera só a barra: altere-os lá uma vez.',
        ],
        [
          'Personagem de jogador ou PNJ?',
          'Com “Só os PNJs”, o SmartAoE se orienta pela ficha. Um personagem de D&D ou Pathfinder é um PNJ quando a ficha dele está definida como PNJ e, na ficha de 2024, também quando tem nível de desafio. Se a ficha não disser, um personagem que nenhum jogador controla é um PNJ.',
        ],
        [
          'Sem token padrão',
          'O personagem `AoEControlToken` precisa de um token padrão. Se uma mensagem disser que ele não tem, apague ou renomeie o personagem e reinicie o sandbox da API: o SmartAoE cria um novo.',
        ],
        [
          'Vínculos desatualizados',
          'Se as AoEs deixarem de corresponder ao mapa (por exemplo depois de copiar páginas), execute `!smartclearcache`.',
        ],
        [
          'Imagens em botões do chat',
          'O Roll20 remove o link de um botão do chat quando há dois-pontos antes de qualquer `/`, `?` ou `#` no comando, então clicar nele não faz nada. Se um botão com uma imagem não fizer nada, omita `https://`: `--aoeImage|files.d20.io/images/…`.',
        ],
      ],
    },
    settings: {
      heading: 'Configurações',
      intro: 'Altere-as com `!smartaoe set`, ou na página do Mod na tela API Scripts.',
      colKey: 'Configuração',
      colName: 'Nome',
      colDesc: 'Descrição',
    },
    languages: {
      heading: 'Idiomas',
      body: 'Os menus, mensagens, cartões de chat e este folheto do SmartAoE podem ser mostrados nestes idiomas. Os nomes das magias e os --parameters ficam em inglês.',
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
