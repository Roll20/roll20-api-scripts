const TRANSLATION = {
  welcome: {
    body: '**Hexploration {version}** está pronto. Desenhe formas sobre a zona a ocultar, selecione-as e clique em Preencher. O folheto «{deck}» tem um botão para cada comando.',
  },
  ready: {
    body: '**Hexploration {version}** está pronto.',
    hint: 'Para ver um pequeno cartão de «pronto» sempre que a sandbox da API arranca, ative «{setting}» nas Definições.',
  },
  titles: {
    ready: 'Hexploration está pronto.',
    settings: 'Definições do Hexploration',
    languages: 'Escolha um idioma',
    pageSettings: 'Definições da página: {page}',
    status: 'Estado do Hexploration: {page}',
    help: 'Comandos do Hexploration',
    confirm: 'Confirme, por favor',
  },
  discovery: {
    title: 'Local descoberto',
  },
  menu: {
    draw: 'Desenhar',
    reveal: 'Revelar e ocultar',
    locations: 'Locais',
    tools: 'Ferramentas',
    layerInUse: 'Os novos hexágonos são desenhados na {layer}.',
    pageSettingsHelp:
      'Estas definições aplicam-se apenas a esta página. As definições marcadas com ★ prevalecem sobre as definições globais.',
  },
  buttons: {
    fill: 'Preencher',
    fillInverse: 'Preencher ao contrário',
    undo: 'Desfazer preenchimento',
    reveal: 'Revelar',
    conceal: 'Ocultar',
    explore: 'Explorar',
    revealPage: 'Revelar página',
    resetPage: 'Limpar página',
    mark: 'Marcar local',
    unmark: 'Desmarcar',
    name: 'Nomear hexágono',
    place: 'Lugar secreto',
    explorer: 'Explorador',
    explorerOff: 'Não explorador',
    settings: 'Definições',
    pageSettings: 'Definições da página',
    status: 'Estado',
    rescan: 'Reanalisar',
    calibrate: 'Calibrar',
    calibrateReset: 'Remover calibração',
    help: 'Ajuda',
    menu: 'Menu',
    clearOverrides: 'Limpar exceções',
    confirmReset: 'Sim, remover todos os hexágonos',
    hideReady: 'Ocultar ao carregar',
    deck: 'Painel de comandos',
  },
  prompts: {
    name: 'Nome do local (deixe vazio para o apagar)',
    place: 'Nome do lugar (deixe vazio para remover o lugar)',
  },
  values: {
    on: 'Ligado',
    off: 'Desligado',
    none: 'Nenhuma',
    hexLayer: {
      auto: 'Auto (primeiro plano, se disponível)',
      foreground: 'camada de primeiro plano',
      objects: 'camada de tokens',
    },
    revealBy: {
      players: 'Tokens de jogador',
      characters: 'Tokens de personagem',
      all: 'Todos os tokens',
    },
    revealMode: {
      clear: 'Remover',
      glimpse: 'Vislumbre',
    },
    announce: {
      all: 'Todos',
      gm: 'Só o Mestre',
      off: 'Desligado',
    },
    orientation: {
      vertical: 'Hex (V)',
      horizontal: 'Hex (H)',
    },
    fillKind: {
      fill: 'Preencher',
      fillInverse: 'Preencher ao contrário',
      conceal: 'Ocultar',
    },
  },
  settings: {
    language: {
      label: 'Idioma',
      desc: 'Idioma dos menus, mensagens e folhetos.',
    },
    hexLayer: {
      label: 'Camada dos hexágonos',
      desc: 'Camada onde os novos hexágonos são desenhados. Auto tenta a camada de primeiro plano (por cima dos tokens) e, se o jogo não a suportar, recorre à camada de tokens.',
    },
    fillColor: {
      label: 'Cor de preenchimento',
      desc: 'Cor dos novos hexágonos. Use rgba() para hexágonos translúcidos, por exemplo rgba(0,0,0,0.8).',
    },
    strokeColor: {
      label: 'Cor do contorno',
      desc: 'Cor do contorno dos novos hexágonos.',
    },
    labelColor: {
      label: 'Cor das etiquetas',
      desc: 'Cor das etiquetas de nome, só visíveis para o Mestre, nos hexágonos com nome.',
    },
    glimpseColor: {
      label: 'Cor de vislumbre',
      desc: 'Cor que os hexágonos assumem no modo de revelação Vislumbre. Use uma cor rgba() translúcida.',
    },
    strokeWidth: {
      label: 'Espessura do contorno',
      desc: 'Espessura do contorno dos novos hexágonos, em píxeis (0 a 20).',
    },
    maxDistance: {
      label: 'Distância de revelação',
      desc: 'Fica guardada nos hexágonos quando são preenchidos, por isso defina-a antes de preencher: alterá-la depois não afeta os hexágonos que já estão no mapa. Um token tem de estar a no máximo este número de hexágonos para os revelar, por mais longe que consiga ver; com 0, só são revelados quando se entra neles. Útil para montanhas ou florestas. Deixe vazio para não haver limite.',
    },
    revealDistance: {
      label: 'Distância de visão',
      desc: 'Quantos hexágonos são revelados à volta de um token em movimento (0 a 20). Com 0, só são revelados os hexágonos por onde o token passa.',
    },
    lineOfSight: {
      label: 'Linha de visão',
      desc: 'Quando ligada, os hexágonos que continuam cobertos (por exemplo, montanhas preenchidas com uma Distância de revelação) tapam os hexágonos que estão atrás deles. Só faz diferença com uma Distância de visão de 2 ou mais.',
    },
    revealPath: {
      label: 'Revelar ao longo do trajeto',
      desc: 'Quando ligada, é revelado cada hexágono por onde um token passa enquanto é arrastado (incluindo pontos de passagem), e não apenas aquele onde para.',
    },
    revealBy: {
      label: 'Tokens que revelam',
      desc: 'Que tokens da camada de tokens revelam hexágonos: os controlados por um jogador, os que representam qualquer personagem, ou todos.',
    },
    revealMode: {
      label: 'Modo de revelação',
      desc: 'Remover elimina os hexágonos à vista. Vislumbre torna-os translúcidos; são removidos quando um token entra neles.',
    },
    announce: {
      label: 'Anunciar descobertas',
      desc: 'Quem vê a mensagem no chat quando é descoberto um local com nome.',
    },
    pingDiscoveries: {
      label: 'Ping nas descobertas',
      desc: 'Quando ligada, a vista dos jogadores é levada por um ping até ao local com nome quando este é descoberto.',
    },
    showReadyMessage: {
      label: 'Mostrar a mensagem de pronto ao carregar',
      desc: 'Sussurra ao Mestre um pequeno cartão com os botões Menu, Ajuda e Definições sempre que a sandbox da API arranca.',
    },
    hideCoveredTokens: {
      label: 'Ocultar tokens cobertos',
      desc: 'O Roll20 desenha nomes, barras e auras por cima dos hexágonos. Quando ligada, os tokens debaixo de um hexágono coberto ficam com o nome visível para os jogadores, as barras e as auras desligados, que voltam a ligar-se quando ficam a descoberto.',
    },
  },
  status: {
    engine: 'Motor de jogo',
    grid: 'Grelha',
    layer: 'Camada dos hexágonos',
    hexes: 'Hexágonos',
    named: 'Hexágonos com nome',
    icons: 'Tokens de local',
    areas: 'Locais de área',
    places: 'Lugares secretos',
    foundPlaces: 'Lugares encontrados',
    explorers: 'Tokens exploradores',
    glimpsed: 'Hexágonos vislumbrados',
    pending: 'Locais à espera de preenchimento',
    calibrated: 'Calibrado',
    overrides: 'Exceções da página',
    undo: 'Desfazer disponível',
  },
  messages: {
    filled:
      'Preenchimento concluído. Hexágonos desenhados: {created}. Com novo estilo: {restyled}. Locais ocultos: {icons}.',
    revealed: 'Hexágonos revelados: {count}.',
    revealedPage: 'Todos os hexágonos da página foram revelados ({count}).',
    confirmReset:
      'Remover todos os hexágonos de «{page}» ({count})? Os locais ocultos voltam à sua própria camada. Desfazer preenchimento não consegue reverter isto.',
    resetPage: 'Hexágonos removidos da página: {count}.',
    undone:
      'Último preenchimento desfeito. Hexágonos removidos: {removed}. Hexágonos com o estilo anterior reposto: {restored}.',
    named: 'Hexágonos com o nome «{name}»: {count}.',
    unnamed: 'Nomes apagados: {count}.',
    marked:
      'Locais ocultos em hexágonos existentes: {attached}. À espera do próximo preenchimento que os cubra: {pending}.',
    unmarked: 'Tokens que deixaram de ser locais: {count}.',
    placed:
      'Lugares secretos com o nome «{name}»: {count}. As suas miras estão na camada do Mestre.',
    placesRemoved: 'Lugares secretos removidos: {count}.',
    explorersSet: 'Tokens exploradores: {count}. Hexágonos revelados: {revealed}.',
    explorersCleared: 'Tokens que deixaram de ser exploradores: {count}.',
    settingChanged: '{setting} definido como {value}.',
    rescanned:
      'Nova análise concluída. Mantidos: {kept}. Adotados: {adopted}. Reclassificados: {moved}. Em falta e esquecidos: {dropped}. Etiquetas religadas: {labels}. Tokens de local religados: {icons}.',
    calibrated:
      'Grelha calibrada (passo de coluna {colStep}px, passo de linha {rowStep}px). Nova análise: mantidos {kept}, reclassificados {moved}, adotados {adopted}.',
    calibrationReset:
      'Calibração removida. Nova análise: mantidos {kept}, reclassificados {moved}, adotados {adopted}.',
    journalRebuilt: 'Os folhetos «{help}» e «{deck}» foram recriados.',
    migrated:
      'Os seus mapas de hexágonos do Hexploration 1.x foram atualizados. Se este jogo foi copiado de um jogo Legacy, execute Reanalisar em cada página com mapa de hexágonos.',
    pruned:
      'Hexágonos guardados que já não existem e foram esquecidos: {dropped}. Se este jogo ou esta página foi copiado, execute Reanalisar na página para recuperar os seus hexágonos.',
  },
  warnings: {
    foregroundUnavailable:
      'Este jogo não permite desenhar na camada de primeiro plano, por isso os hexágonos foram desenhados na camada de tokens.',
    someFailed:
      'Hexágonos que não foi possível desenhar: {count}. Consulte a consola da API para mais detalhes.',
  },
  errors: {
    noPage: 'Não foi possível encontrar a página onde trabalhar.',
    notHex: 'Esta página não usa uma grelha hexagonal.',
    noPolygons: 'Selecione uma ou mais formas desenhadas para preencher.',
    emptyArea: 'A zona selecionada não contém nenhum centro de hexágono.',
    tooMany: 'Isso criaria demasiados hexágonos de uma só vez ({count}).',
    nothingToConceal: 'Selecione formas desenhadas ou tokens para ocultar.',
    nothingToReveal: 'Selecione hexágonos, formas desenhadas ou tokens para revelar.',
    noTokens: 'Selecione primeiro um ou mais tokens.',
    noLocations: 'Selecione primeiro um ou mais tokens ou alfinetes do mapa.',
    noHexes:
      'Selecione primeiro um ou mais hexágonos (ou tokens que estejam em cima de hexágonos).',
    nothingToUndo: 'Não há nenhum preenchimento para desfazer.',
    unknownCommand: 'Comando desconhecido: {command}',
    unknownSetting: 'Definição desconhecida: {key}',
    unknownPageSetting: 'Definições que podem ser definidas por página: {keys}',
    invalidValue: '«{value}» não é um valor válido para {key}.',
    calibrateNeedsTokens: 'Selecione um ou dois tokens encaixados no centro de hexágonos.',
    calibrateFailed: 'Esses tokens não servem para calibrar.',
    unexpected: 'Algo correu mal: {message}',
  },
  hints: {
    noPage: 'Abra a página em que quer trabalhar ou selecione algo nela.',
    notHex: 'Defina a grelha da página como Hex (V) ou Hex (H) nas definições da página.',
    noPolygons:
      'Desenhe um polígono, um retângulo, uma elipse ou uma forma à mão livre à volta da zona, selecione-a e tente novamente.',
    emptyArea: 'Desenhe uma forma maior ou verifique a grelha da página.',
    tooMany: 'Preencha uma zona mais pequena ou divida a zona em várias formas.',
    noHexes:
      'Os hexágonos estão na camada de primeiro plano ou na camada de tokens; mude para essa camada para os selecionar.',
    unknownCommand: 'Escreva !hexploration help para ver a lista de comandos.',
    unknownSetting: 'Escreva !hexploration set para ver todas as definições.',
    calibrateNeedsTokens:
      'Encaixe um token no centro de um hexágono e selecione-o. Para corrigir também o tamanho dos hexágonos, selecione um segundo token encaixado num hexágono vizinho da mesma linha (Hex V) ou coluna (Hex H).',
    calibrateFailed:
      'Os dois tokens têm de estar na mesma linha (Hex V) ou na mesma coluna (Hex H), a pelo menos um hexágono de distância.',
    unexpected: 'Os detalhes estão no registo da consola da API.',
  },
  help: {
    menu: 'Mostrar o menu.',
    fill: 'Cobrir com hexágonos as formas desenhadas selecionadas.',
    fillInverse: 'Cobrir a página inteira exceto o interior das formas selecionadas.',
    undo: 'Desfazer o último preenchimento, preenchimento ao contrário ou ocultação, e repor as formas usadas.',
    reveal:
      'Revelar os hexágonos selecionados e os hexágonos debaixo das formas e tokens selecionados.',
    revealPage: 'Revelar todos os hexágonos da página sem anúncios.',
    conceal: 'Voltar a cobrir com hexágonos a zona debaixo das formas e tokens selecionados.',
    explore: 'Revelar à volta dos tokens selecionados como se tivessem acabado de chegar ali.',
    resetPage: 'Remover todos os hexágonos da página (pede confirmação).',
    name: 'Dar nome aos hexágonos selecionados ou aos que estão debaixo dos tokens selecionados. Deixe o nome vazio para o apagar.',
    mark: 'Transformar os tokens selecionados em locais ocultos.',
    unmark: 'Fazer com que os tokens selecionados deixem de ser locais ocultos.',
    place:
      'Transformar os hexágonos selecionados (ou os que estão debaixo dos tokens ou alfinetes selecionados) em lugares secretos, assinalados por uma mira na camada do Mestre. Deixe o nome vazio para os remover.',
    explorer:
      'Permitir que os tokens selecionados revelem hexágonos, seja o que for que representem: uma casa, uma carroça, um navio ou um marcador do grupo.',
    explorerOff: 'Fazer com que os tokens selecionados deixem de ser exploradores.',
    set: 'Alterar uma definição ou mostrar todas as definições.',
    pageSet: 'Alterar uma definição de revelação apenas na página atual.',
    pageClear: 'Remover as exceções da página atual.',
    rescan:
      'Reconstruir a lista de hexágonos da página, por exemplo depois de copiar uma página ou um jogo.',
    calibrate:
      'Alinhar a grelha de hexágonos com um ou dois tokens selecionados encaixados no centro de hexágonos.',
    calibrateReset: 'Remover a calibração da página atual.',
    status: 'Mostrar o que o Hexploration sabe sobre a página atual.',
    journal: 'Recriar os folhetos Ajuda e Painel de comandos.',
    help: 'Mostrar esta lista.',
    handout: 'As instruções completas estão no folheto «{name}».',
  },
  deck: {
    drawDesc:
      'Desenhe formas à volta de uma zona, selecione-as e preencha. Desfazer preenchimento anula o último preenchimento.',
    revealDesc:
      'Selecione hexágonos, formas ou tokens para os revelar ou voltar a cobrir. Explorar revela à volta dos tokens selecionados como se se tivessem movido.',
    placesDesc:
      'Selecione tokens ou alfinetes para os ocultar como locais; hexágonos para um lugar secreto com mira do Mestre; ou um token de casa ou navio para o tornar explorador.',
    toolsDesc:
      'Definições, exceções da página, estado, nova análise de páginas copiadas e calibração da grelha.',
    footer: 'As instruções completas estão no folheto «{help}».',
  },
  handout: {
    versionLabel: 'Versão',
    subtitle: 'Exploração hexágono a hexágono para o Roll20',
    footer: 'Use o folheto «{deck}» para ter tudo à distância de um clique.',
    overview: {
      heading: 'Visão geral',
      body: 'O Hexploration cobre um mapa de hexágonos com hexágonos opacos. À medida que o grupo avança, os hexágonos por onde passa (e, se quiser, os que estão à sua volta) desaparecem, e o mapa vai sendo descoberto hexágono a hexágono. Pode esconder locais debaixo dos hexágonos, que são anunciados quando alguém os encontra. Funciona em jogos Jumpgate e Legacy, em grelhas Hex (V) e Hex (H) de qualquer tamanho.',
      demo: 'Ver uma pequena demonstração (da versão 1)',
    },
    quickStart: {
      heading: 'Início rápido',
      steps: [
        'Abra uma página com a grelha definida como Hex (V) ou Hex (H).',
        'Desenhe uma ou mais formas (polígono, retângulo, elipse ou mão livre) à volta da zona a ocultar.',
        'Selecione as formas e clique em Preencher no Painel de comandos (ou escreva !hexploration fill). As formas são substituídas por hexágonos.',
        'Opcional: antes de preencher, selecione os tokens dos locais importantes e clique em Marcar local. Ficam ocultos debaixo dos hexágonos e são anunciados quando são descobertos.',
        'Mova um token de jogador. Cada hexágono por onde passa, e os hexágonos dentro da sua Distância de visão, são revelados.',
      ],
    },
    commands: {
      heading: 'Comandos',
      intro:
        'Só o Mestre pode usar estes comandos. A maioria atua sobre os objetos selecionados; os restantes, sobre a página que está a ver.',
      mods: 'Outros mods, como o ScriptCards, também podem enviar estes comandos. As respostas são sussurradas ao Mestre.',
      colCommand: 'Comando',
      colDesc: 'O que faz',
    },
    revealing: {
      heading: 'Como funciona a revelação',
      points: [
        'Só os tokens da camada de tokens revelam hexágonos. Quais contam é definido em Tokens que revelam: por omissão, os tokens de jogador, para que o Mestre possa mover monstros sem descobrir o mapa.',
        'Um token revela cada hexágono que ocupa (os tokens grandes ocupam vários) e, com Revelar ao longo do trajeto ligado, cada hexágono do caminho por onde foi arrastado, incluindo os pontos de passagem.',
        'A Distância de visão revela os hexágonos à volta de cada um desses hexágonos, começando pelos mais próximos. Com Linha de visão ligada, um hexágono não é revelado enquanto houver um hexágono coberto entre ele e o token. Como os hexágonos mais próximos costumam ser revelados primeiro, em terreno aberto a Linha de visão não muda nada: só conta com uma Distância de visão de 2 ou mais e com hexágonos que continuam cobertos, como terreno preenchido com uma Distância de revelação.',
        'A Distância de revelação fica guardada em cada hexágono quando é preenchido, por isso defina-a antes de preencher; alterá-la depois não afeta os hexágonos que já estão no mapa. Um token tem de estar a no máximo esse número de hexágonos para os revelar, por mais longe que consiga ver, e com 0 só são revelados quando se entra neles. Para uma cordilheira: defina a Distância de revelação como 0, preencha as montanhas, volte a deixá-la vazia e depois preencha as terras mais além. Com Distância de visão 3 e Linha de visão ligada, o grupo vê o terreno aberto à sua volta, mas não as montanhas nem o que está por trás delas. Cada hexágono de montanha é revelado quando um token entra nele.',
        'No modo Vislumbre, os hexágonos à vista ficam translúcidos em vez de desaparecerem, e são removidos quando um token entra neles. Os hexágonos vislumbrados não bloqueiam a Linha de visão.',
        'O Roll20 desenha os nomes, barras e auras dos tokens por cima dos hexágonos. Com Ocultar tokens cobertos ligado, um token debaixo de um hexágono coberto fica com o nome visível para os jogadores, as barras e as auras desligados até ficar a descoberto, para que os monstros escondidos não se denunciem. Se ligar algum deles enquanto o token está coberto, continua oculto e liga-se quando o token ficar a descoberto.',
        'A API não comunica os movimentos feitos por outros mods. Os do TokenMod são detetados automaticamente; para outros mods, selecione os tokens e clique em Explorar, ou chame Hexploration.revealAround(token) a partir do seu próprio mod.',
      ],
    },
    locations: {
      heading: 'Hexágonos com nome e locais',
      points: [
        'Marcar local transforma os tokens selecionados em locais ocultos. Um token que já esteja debaixo de um hexágono fica logo oculto; caso contrário, é ocultado pelo próximo preenchimento que o cubra.',
        'Os tokens com o marcador de estado da torre branca também são tratados como locais ao preencher, como na versão 1.',
        'Os tokens de local ocultos são movidos para a camada do Mestre. Quando o seu hexágono é revelado, voltam à sua própria camada (tokens ou mapa) com o nome visível, e a sua descoberta é anunciada.',
        'Nomear hexágono dá um nome a um hexágono sem precisar de token. O Mestre vê o nome como uma etiqueta na camada do Mestre, e o nome é anunciado quando o hexágono é revelado. O Jumpgate desenha a camada do Mestre por baixo da camada de primeiro plano, por isso no Jumpgate as etiquetas só se veem quando a Camada dos hexágonos está definida como a camada de tokens.',
        'Anunciar descobertas escolhe quem vê o anúncio: todos, só o Mestre ou ninguém. Ping nas descobertas também leva a vista dos jogadores até ao local.',
      ],
    },
    places: {
      heading: 'Alfinetes, áreas, lugares secretos e exploradores',
      points: [
        'Marcar local também funciona com os alfinetes do mapa. Enquanto o seu hexágono estiver coberto, o alfinete só é visível para o Mestre; quando o hexágono é revelado, o alfinete volta a aparecer e o seu título é anunciado.',
        'Um token de local que ocupa vários hexágonos é um local de área, como uma aldeia ou uma floresta. Fica oculto debaixo de todos esses hexágonos, e revelar qualquer um deles descobre a área inteira.',
        'Lugar secreto dá nome aos hexágonos selecionados e desenha uma mira vermelha sobre cada um na camada do Mestre, para que veja onde estão os lugares secretos. Quando um lugar é encontrado, é anunciado, e a sua mira fica cinzenta e continua visível para o Mestre. Lugar secreto com o nome vazio remove os lugares, encontrados ou não. Tal como as etiquetas de nome, no Jumpgate as miras só se veem por cima de hexágonos cobertos quando a Camada dos hexágonos está definida como a camada de tokens.',
        'Explorador permite que os tokens selecionados revelem hexágonos, seja o que for que representem e seja quem for que os controle, para que uma casa, uma carroça, um navio ou um marcador do grupo possa explorar em vez de um token de personagem. Os exploradores podem estar na camada de tokens ou na camada do mapa.',
      ],
    },
    settings: {
      heading: 'Definições',
      intro:
        'Altere as definições com !hexploration set (ou com o botão Definições). Camada dos hexágonos, Tokens que revelam e Idioma também podem ser definidos na página de definições do mod.',
      colKey: 'Chave',
      colName: 'Definição',
      colDesc: 'Descrição',
      perPage: '(Pode ser definida por página.)',
    },
    jumpgate: {
      heading: 'Jumpgate e Legacy',
      points: [
        'O Hexploration deteta o motor que o jogo usa e desenha o tipo de forma correspondente. É possível preencher formas desenhadas em qualquer um dos editores.',
        'Com a Camada dos hexágonos em Auto, os hexágonos são desenhados na camada de primeiro plano, por cima dos tokens, para que os jogadores não vejam o que está por baixo. Se a camada de primeiro plano não estiver disponível, é usada a camada de tokens.',
        'O Jumpgate desenha hexágonos matematicamente regulares, com uma forma ligeiramente diferente dos do Legacy. Se os hexágonos não coincidirem com a grelha de uma página, encaixe um token no centro de um hexágono, selecione-o e clique em Calibrar. Selecione dois tokens em hexágonos vizinhos da mesma linha (Hex V) ou coluna (Hex H) para corrigir também o tamanho dos hexágonos.',
        'Quando uma página ou um jogo é copiado, os seus hexágonos recebem novos IDs. Execute Reanalisar na página para os recuperar, juntamente com as etiquetas de nome e os tokens de local.',
      ],
    },
    upgrading: {
      heading: 'Atualizar a partir da versão 1',
      points: [
        'A versão 2 já não precisa de PathMath, MatrixMath, Vector Math nem HTML Builder. Pode removê-los, a menos que outro mod os use.',
        'Os mapas de hexágonos, nomes, tokens de local e definições existentes são atualizados automaticamente no primeiro arranque.',
        'Os comandos da versão 1, incluindo a macro Hexploration_menu, continuam a funcionar.',
        'Na versão 1, qualquer token que representasse uma personagem revelava hexágonos. Defina Tokens que revelam como Tokens de personagem para manter esse comportamento.',
      ],
      colV1: 'Comando da versão 1',
      colV2: 'Comando da versão 2',
    },
    troubleshooting: {
      heading: 'Resolução de problemas',
      points: [
        'Nada acontece quando um token se move: verifique se o token está na camada de tokens e corresponde a Tokens que revelam, e se a página tem hexágonos (!hexploration status).',
        'Os hexágonos estão desalinhados da grelha: use Calibrar e depois verifique com um token em alguns hexágonos espalhados pelo mapa.',
        'Os hexágonos deixaram de ser revelados depois de copiar uma página ou um jogo: execute Reanalisar na página.',
        'Preencher diz que a zona não tem centros de hexágono: a forma tem de conter o centro de pelo menos um hexágono.',
        'Para tudo o resto, consulte o registo da consola da API e inclua as suas mensagens quando pedir ajuda.',
      ],
    },
    languages: {
      heading: 'Idiomas',
      body: 'Escolha um idioma com !hexploration set language. Idiomas disponíveis:',
      switch: 'Clique num código para mudar para esse idioma.',
      colLanguage: 'Idioma',
      colNative: 'Nome nativo',
      colCode: 'Código',
    },
    credits: {
      heading: 'Créditos',
      original: 'Mod original de',
      maintainer: 'Versão 2 mantida por',
      marketplace: 'Os pacotes de arte da Ada no Marketplace do Roll20',
      support:
        'Se encontrar um erro ou tiver uma ideia, publique no fórum de mods do Roll20 ou abra uma issue no GitHub, e inclua as mensagens do registo da consola da API.',
    },
  },
};

export default TRANSLATION;
