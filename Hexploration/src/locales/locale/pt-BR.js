const TRANSLATION = {
  welcome: {
    body: '**Hexploration {version}** está pronto. Desenhe formas sobre a área a esconder, selecione-as e clique em Preencher. O folheto “{deck}” tem um botão para cada comando.',
  },
  ready: {
    body: '**Hexploration {version}** está pronto.',
    hint: 'Para ver um cartão curto de “pronto” toda vez que a sandbox da API iniciar, ative “{setting}” nas Configurações.',
  },
  titles: {
    ready: 'Hexploration está pronto.',
    settings: 'Configurações do Hexploration',
    languages: 'Escolha um idioma',
    pageSettings: 'Configurações da página: {page}',
    status: 'Status do Hexploration: {page}',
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
      'Estas configurações valem só para esta página. As configurações marcadas com ★ têm prioridade sobre as configurações globais.',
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
    settings: 'Configurações',
    pageSettings: 'Configurações da página',
    status: 'Status',
    rescan: 'Reescanear',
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
    name: 'Nome do local (deixe vazio para apagar)',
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
      desc: 'Camada onde os novos hexágonos são desenhados. Auto tenta a camada de primeiro plano (acima dos tokens) e, se o jogo não tiver suporte a ela, usa a camada de tokens.',
    },
    fillColor: {
      label: 'Cor de preenchimento',
      desc: 'Cor dos novos hexágonos. Use rgba() para hexágonos translúcidos, por exemplo rgba(0,0,0,0.8).',
    },
    strokeColor: {
      label: 'Cor da borda',
      desc: 'Cor do contorno dos novos hexágonos.',
    },
    labelColor: {
      label: 'Cor dos rótulos',
      desc: 'Cor dos rótulos de nome, visíveis só para o Mestre, nos hexágonos com nome.',
    },
    glimpseColor: {
      label: 'Cor de vislumbre',
      desc: 'Cor que os hexágonos assumem no modo de revelação Vislumbre. Use uma cor rgba() translúcida.',
    },
    strokeWidth: {
      label: 'Espessura da borda',
      desc: 'Espessura do contorno dos novos hexágonos, em pixels (0 a 20).',
    },
    maxDistance: {
      label: 'Distância de revelação',
      desc: 'Fica salva nos hexágonos quando eles são preenchidos, então defina antes de preencher: mudar depois não afeta os hexágonos que já estão no mapa. Um token precisa estar a no máximo esse número de hexágonos para revelá-los, não importa o quão longe ele enxergue; com 0, eles só são revelados quando alguém entra neles. Útil para montanhas ou florestas. Deixe vazio para não ter limite.',
    },
    revealDistance: {
      label: 'Distância de visão',
      desc: 'Quantos hexágonos são revelados ao redor de um token em movimento (0 a 20). Com 0, só são revelados os hexágonos por onde o token passa.',
    },
    lineOfSight: {
      label: 'Linha de visão',
      desc: 'Quando ligada, os hexágonos que continuam cobertos (por exemplo, montanhas preenchidas com uma Distância de revelação) escondem os hexágonos atrás deles. Só faz diferença com uma Distância de visão de 2 ou mais.',
    },
    revealPath: {
      label: 'Revelar ao longo do trajeto',
      desc: 'Quando ligada, é revelado cada hexágono por onde um token passa enquanto é arrastado (incluindo pontos de passagem), e não só aquele onde ele para.',
    },
    revealBy: {
      label: 'Tokens que revelam',
      desc: 'Quais tokens da camada de tokens revelam hexágonos: os controlados por um jogador, os que representam qualquer personagem, ou todos.',
    },
    revealMode: {
      label: 'Modo de revelação',
      desc: 'Remover apaga os hexágonos à vista. Vislumbre os deixa translúcidos; eles são removidos quando um token entra neles.',
    },
    announce: {
      label: 'Anunciar descobertas',
      desc: 'Quem vê a mensagem no chat quando um local com nome é descoberto.',
    },
    pingDiscoveries: {
      label: 'Ping nas descobertas',
      desc: 'Quando ligada, a visão dos jogadores é levada com um ping até o local com nome quando ele é descoberto.',
    },
    showReadyMessage: {
      label: 'Mostrar a mensagem de pronto ao carregar',
      desc: 'Sussurra para o Mestre um cartão curto com os botões Menu, Ajuda e Configurações toda vez que a sandbox da API inicia.',
    },
    hideCoveredTokens: {
      label: 'Ocultar tokens cobertos',
      desc: 'O Roll20 desenha nomes, barras e auras acima dos hexágonos. Quando ligada, os tokens embaixo de um hexágono coberto têm o nome visível para os jogadores, as barras e as auras desligados, e eles voltam a ser ligados quando o token é descoberto.',
    },
  },
  status: {
    engine: 'Motor de jogo',
    grid: 'Grade',
    layer: 'Camada dos hexágonos',
    hexes: 'Hexágonos',
    named: 'Hexágonos com nome',
    icons: 'Tokens de local',
    areas: 'Locais de área',
    places: 'Lugares secretos',
    foundPlaces: 'Lugares encontrados',
    explorers: 'Tokens exploradores',
    glimpsed: 'Hexágonos vislumbrados',
    pending: 'Locais aguardando preenchimento',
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
      'Remover todos os hexágonos de “{page}” ({count})? Os locais ocultos voltam para a própria camada. Desfazer preenchimento não consegue reverter isso.',
    resetPage: 'Hexágonos removidos da página: {count}.',
    undone:
      'Último preenchimento desfeito. Hexágonos removidos: {removed}. Hexágonos com o estilo anterior restaurado: {restored}.',
    named: 'Hexágonos com o nome “{name}”: {count}.',
    unnamed: 'Nomes apagados: {count}.',
    marked:
      'Locais ocultos em hexágonos existentes: {attached}. Aguardando o próximo preenchimento que os cubra: {pending}.',
    unmarked: 'Tokens que deixaram de ser locais: {count}.',
    placed:
      'Lugares secretos com o nome “{name}”: {count}. As miras deles estão na camada do Mestre.',
    placesRemoved: 'Lugares secretos removidos: {count}.',
    explorersSet: 'Tokens exploradores: {count}. Hexágonos revelados: {revealed}.',
    explorersCleared: 'Tokens que deixaram de ser exploradores: {count}.',
    settingChanged: '{setting} definido como {value}.',
    rescanned:
      'Reescaneamento concluído. Mantidos: {kept}. Adotados: {adopted}. Reclassificados: {moved}. Ausentes e esquecidos: {dropped}. Rótulos religados: {labels}. Tokens de local religados: {icons}.',
    calibrated:
      'Grade calibrada (passo de coluna {colStep}px, passo de linha {rowStep}px). Reescaneamento: mantidos {kept}, reclassificados {moved}, adotados {adopted}.',
    calibrationReset:
      'Calibração removida. Reescaneamento: mantidos {kept}, reclassificados {moved}, adotados {adopted}.',
    journalRebuilt: 'Os folhetos “{help}” e “{deck}” foram recriados.',
    migrated:
      'Seus mapas de hexágonos do Hexploration 1.x foram atualizados. Se este jogo foi copiado de um jogo Legacy, use Reescanear em cada página com mapa de hexágonos.',
    pruned:
      'Hexágonos salvos que não existem mais e foram esquecidos: {dropped}. Se este jogo ou esta página foi copiado, use Reescanear na página para recuperar os hexágonos dela.',
  },
  warnings: {
    foregroundUnavailable:
      'Este jogo não permite desenhar na camada de primeiro plano, então os hexágonos foram desenhados na camada de tokens.',
    someFailed:
      'Hexágonos que não puderam ser desenhados: {count}. Veja os detalhes no console da API.',
  },
  errors: {
    noPage: 'Não foi possível encontrar a página em que trabalhar.',
    notHex: 'Esta página não usa uma grade hexagonal.',
    noPolygons: 'Selecione uma ou mais formas desenhadas para preencher.',
    emptyArea: 'A área selecionada não contém nenhum centro de hexágono.',
    tooMany: 'Isso criaria hexágonos demais de uma vez só ({count}).',
    nothingToConceal: 'Selecione formas desenhadas ou tokens para ocultar.',
    nothingToReveal: 'Selecione hexágonos, formas desenhadas ou tokens para revelar.',
    noTokens: 'Selecione primeiro um ou mais tokens.',
    noLocations: 'Selecione primeiro um ou mais tokens ou alfinetes do mapa.',
    noHexes: 'Selecione primeiro um ou mais hexágonos (ou tokens que estejam sobre hexágonos).',
    nothingToUndo: 'Não há nenhum preenchimento para desfazer.',
    unknownCommand: 'Comando desconhecido: {command}',
    unknownSetting: 'Configuração desconhecida: {key}',
    unknownPageSetting: 'Configurações que podem ser definidas por página: {keys}',
    invalidValue: '“{value}” não é um valor válido para {key}.',
    calibrateNeedsTokens: 'Selecione um ou dois tokens encaixados no centro de hexágonos.',
    calibrateFailed: 'Esses tokens não servem para calibrar.',
    unexpected: 'Algo deu errado: {message}',
  },
  hints: {
    noPage: 'Abra a página em que você quer trabalhar ou selecione algo nela.',
    notHex: 'Defina a grade da página como Hex (V) ou Hex (H) nas configurações da página.',
    noPolygons:
      'Desenhe um polígono, um retângulo, uma elipse ou uma forma à mão livre ao redor da área, selecione-a e tente de novo.',
    emptyArea: 'Desenhe uma forma maior ou confira a grade da página.',
    tooMany: 'Preencha uma área menor ou divida a área em várias formas.',
    noHexes:
      'Os hexágonos ficam na camada de primeiro plano ou na camada de tokens; mude para essa camada para selecioná-los.',
    unknownCommand: 'Digite !hexploration help para ver a lista de comandos.',
    unknownSetting: 'Digite !hexploration set para ver todas as configurações.',
    calibrateNeedsTokens:
      'Encaixe um token no centro de um hexágono e selecione-o. Para corrigir também o tamanho dos hexágonos, selecione um segundo token encaixado em um hexágono vizinho da mesma linha (Hex V) ou coluna (Hex H).',
    calibrateFailed:
      'Os dois tokens precisam estar na mesma linha (Hex V) ou na mesma coluna (Hex H), a pelo menos um hexágono de distância.',
    unexpected: 'Os detalhes estão no log do console da API.',
  },
  help: {
    menu: 'Mostrar o menu.',
    fill: 'Cobrir com hexágonos as formas desenhadas selecionadas.',
    fillInverse: 'Cobrir a página inteira, exceto o interior das formas selecionadas.',
    undo: 'Desfazer o último preenchimento, preenchimento ao contrário ou ocultação, e restaurar as formas usadas.',
    reveal:
      'Revelar os hexágonos selecionados e os hexágonos embaixo das formas e tokens selecionados.',
    revealPage: 'Revelar todos os hexágonos da página sem anúncios.',
    conceal: 'Cobrir de novo com hexágonos a área embaixo das formas e tokens selecionados.',
    explore:
      'Revelar ao redor dos tokens selecionados como se eles tivessem acabado de chegar ali.',
    resetPage: 'Remover todos os hexágonos da página (pede confirmação).',
    name: 'Dar nome aos hexágonos selecionados ou aos que estão embaixo dos tokens selecionados. Deixe o nome vazio para apagá-lo.',
    mark: 'Transformar os tokens selecionados em locais ocultos.',
    unmark: 'Fazer os tokens selecionados deixarem de ser locais ocultos.',
    place:
      'Transformar os hexágonos selecionados (ou os que estão embaixo dos tokens ou alfinetes selecionados) em lugares secretos, marcados por uma mira na camada do Mestre. Deixe o nome vazio para removê-los.',
    explorer:
      'Permitir que os tokens selecionados revelem hexágonos, não importa o que representem: uma casa, uma carroça, um navio ou um marcador do grupo.',
    explorerOff: 'Fazer os tokens selecionados deixarem de ser exploradores.',
    set: 'Mudar uma configuração ou mostrar todas as configurações.',
    pageSet: 'Mudar uma configuração de revelação só na página atual.',
    pageClear: 'Remover as exceções da página atual.',
    rescan:
      'Reconstruir a lista de hexágonos da página, por exemplo depois de copiar uma página ou um jogo.',
    calibrate:
      'Alinhar a grade de hexágonos com um ou dois tokens selecionados encaixados no centro de hexágonos.',
    calibrateReset: 'Remover a calibração da página atual.',
    status: 'Mostrar o que o Hexploration sabe sobre a página atual.',
    journal: 'Recriar os folhetos Ajuda e Painel de comandos.',
    help: 'Mostrar esta lista.',
    handout: 'As instruções completas estão no folheto “{name}”.',
  },
  deck: {
    drawDesc:
      'Desenhe formas ao redor de uma área, selecione-as e preencha. Desfazer preenchimento anula o último preenchimento.',
    revealDesc:
      'Selecione hexágonos, formas ou tokens para revelá-los ou cobri-los de novo. Explorar revela ao redor dos tokens selecionados como se eles tivessem se movido.',
    placesDesc:
      'Selecione tokens ou alfinetes para escondê-los como locais; hexágonos para um lugar secreto com mira do Mestre; ou um token de casa ou navio para torná-lo explorador.',
    toolsDesc:
      'Configurações, exceções da página, status, reescaneamento de páginas copiadas e calibração da grade.',
    footer: 'As instruções completas estão no folheto “{help}”.',
  },
  handout: {
    versionLabel: 'Versão',
    subtitle: 'Exploração hexágono por hexágono para o Roll20',
    footer: 'Use o folheto “{deck}” para ter tudo a um clique.',
    overview: {
      heading: 'Visão geral',
      body: 'O Hexploration cobre um mapa de hexágonos com hexágonos opacos. Conforme o grupo avança, os hexágonos por onde ele passa (e, se você quiser, os que estão ao redor) somem, e o mapa vai sendo descoberto hexágono por hexágono. Você pode esconder locais embaixo dos hexágonos, e eles são anunciados quando alguém os encontra. Funciona em jogos Jumpgate e Legacy, em grades Hex (V) e Hex (H) de qualquer tamanho.',
      demo: 'Assista a uma demonstração curta (da versão 1)',
    },
    quickStart: {
      heading: 'Início rápido',
      steps: [
        'Abra uma página com a grade definida como Hex (V) ou Hex (H).',
        'Desenhe uma ou mais formas (polígono, retângulo, elipse ou mão livre) ao redor da área a esconder.',
        'Selecione as formas e clique em Preencher no Painel de comandos (ou digite !hexploration fill). As formas são substituídas por hexágonos.',
        'Opcional: antes de preencher, selecione os tokens dos locais importantes e clique em Marcar local. Eles ficam escondidos embaixo dos hexágonos e são anunciados quando descobertos.',
        'Mova um token de jogador. Cada hexágono por onde ele passa, e os hexágonos dentro da Distância de visão dele, são revelados.',
      ],
    },
    commands: {
      heading: 'Comandos',
      intro:
        'Só o Mestre pode usar estes comandos. A maioria age sobre os objetos selecionados; o restante, sobre a página que você está vendo.',
      mods: 'Outros mods, como o ScriptCards, também podem enviar estes comandos. As respostas são sussurradas para o Mestre.',
      colCommand: 'Comando',
      colDesc: 'O que faz',
    },
    revealing: {
      heading: 'Como a revelação funciona',
      points: [
        'Só os tokens da camada de tokens revelam hexágonos. Quais contam é definido em Tokens que revelam: por padrão, os tokens de jogador, para que o Mestre possa mover monstros sem descobrir o mapa.',
        'Um token revela cada hexágono que ocupa (tokens grandes ocupam vários) e, com Revelar ao longo do trajeto ligado, cada hexágono do caminho por onde foi arrastado, incluindo os pontos de passagem.',
        'A Distância de visão revela os hexágonos ao redor de cada um desses hexágonos, começando pelos mais próximos. Com Linha de visão ligada, um hexágono não é revelado enquanto houver um hexágono coberto entre ele e o token. Como os hexágonos mais próximos costumam ser revelados primeiro, em terreno aberto a Linha de visão não muda nada: ela só conta com uma Distância de visão de 2 ou mais e com hexágonos que continuam cobertos, como terreno preenchido com uma Distância de revelação.',
        'A Distância de revelação fica salva em cada hexágono quando ele é preenchido, então defina antes de preencher; mudar depois não afeta os hexágonos que já estão no mapa. Um token precisa estar a no máximo esse número de hexágonos para revelá-los, não importa o quão longe enxergue, e com 0 eles só são revelados quando alguém entra neles. Para uma cordilheira: defina a Distância de revelação como 0, preencha as montanhas, deixe-a vazia de novo e depois preencha as terras mais adiante. Com Distância de visão 3 e Linha de visão ligada, o grupo vê o terreno aberto ao redor, mas não as montanhas nem o que está atrás delas. Cada hexágono de montanha é revelado quando um token entra nele.',
        'No modo Vislumbre, os hexágonos à vista ficam translúcidos em vez de sumir, e são removidos quando um token entra neles. Hexágonos vislumbrados não bloqueiam a Linha de visão.',
        'O Roll20 desenha os nomes, barras e auras dos tokens acima dos hexágonos. Com Ocultar tokens cobertos ligado, um token embaixo de um hexágono coberto fica com o nome visível para os jogadores, as barras e as auras desligados até ser descoberto, para que monstros escondidos não se entreguem. Se você ligar algum deles enquanto o token está coberto, ele continua oculto e é ligado quando o token for descoberto.',
        'A API não informa os movimentos feitos por outros mods. Os do TokenMod são detectados automaticamente; para outros mods, selecione os tokens e clique em Explorar, ou chame Hexploration.revealAround(token) a partir do seu próprio mod.',
      ],
    },
    locations: {
      heading: 'Hexágonos com nome e locais',
      points: [
        'Marcar local transforma os tokens selecionados em locais ocultos. Um token que já esteja embaixo de um hexágono é escondido na hora; caso contrário, é escondido pelo próximo preenchimento que o cobrir.',
        'Tokens com o marcador de status da torre branca também são tratados como locais ao preencher, como na versão 1.',
        'Os tokens de local ocultos são movidos para a camada do Mestre. Quando o hexágono deles é revelado, eles voltam para a própria camada (tokens ou mapa) com o nome visível, e a descoberta é anunciada.',
        'Nomear hexágono dá um nome a um hexágono sem precisar de token. O Mestre vê o nome como um rótulo na camada do Mestre, e ele é anunciado quando o hexágono é revelado. O Jumpgate desenha a camada do Mestre abaixo da camada de primeiro plano, então no Jumpgate os rótulos só aparecem quando a Camada dos hexágonos está definida como a camada de tokens.',
        'Anunciar descobertas escolhe quem vê o anúncio: todos, só o Mestre ou ninguém. Ping nas descobertas também leva a visão dos jogadores até o local.',
      ],
    },
    places: {
      heading: 'Alfinetes, áreas, lugares secretos e exploradores',
      points: [
        'Marcar local também funciona com os alfinetes do mapa. Enquanto o hexágono dele estiver coberto, o alfinete só fica visível para o Mestre; quando o hexágono é revelado, o alfinete aparece de novo e o título dele é anunciado.',
        'Um token de local que ocupa vários hexágonos é um local de área, como uma vila ou uma floresta. Ele fica escondido embaixo de todos esses hexágonos, e revelar qualquer um deles descobre a área inteira.',
        'Lugar secreto dá nome aos hexágonos selecionados e desenha uma mira vermelha sobre cada um na camada do Mestre, para você ver onde estão os lugares secretos. Quando um lugar é encontrado, ele é anunciado, e a mira fica cinza e continua visível para o Mestre. Lugar secreto com o nome vazio remove os lugares, encontrados ou não. Assim como os rótulos de nome, no Jumpgate as miras só aparecem sobre hexágonos cobertos quando a Camada dos hexágonos está definida como a camada de tokens.',
        'Explorador permite que os tokens selecionados revelem hexágonos, não importa o que representem nem quem os controle, para que uma casa, uma carroça, um navio ou um marcador do grupo possa explorar no lugar de um token de personagem. Os exploradores podem ficar na camada de tokens ou na camada do mapa.',
      ],
    },
    settings: {
      heading: 'Configurações',
      intro:
        'Mude as configurações com !hexploration set (ou com o botão Configurações). Camada dos hexágonos, Tokens que revelam e Idioma também podem ser definidos na página de configurações do mod.',
      colKey: 'Chave',
      colName: 'Configuração',
      colDesc: 'Descrição',
      perPage: '(Pode ser definida por página.)',
    },
    jumpgate: {
      heading: 'Jumpgate e Legacy',
      points: [
        'O Hexploration detecta o motor que o jogo usa e desenha o tipo de forma correspondente. Dá para preencher formas desenhadas em qualquer um dos editores.',
        'Com a Camada dos hexágonos em Auto, os hexágonos são desenhados na camada de primeiro plano, acima dos tokens, para que os jogadores não vejam o que está embaixo. Se a camada de primeiro plano não estiver disponível, é usada a camada de tokens.',
        'O Jumpgate desenha hexágonos matematicamente regulares, com um formato um pouco diferente dos do Legacy. Se os hexágonos não baterem com a grade de uma página, encaixe um token no centro de um hexágono, selecione-o e clique em Calibrar. Selecione dois tokens em hexágonos vizinhos da mesma linha (Hex V) ou coluna (Hex H) para corrigir também o tamanho dos hexágonos.',
        'Quando uma página ou um jogo é copiado, os hexágonos recebem novos IDs. Use Reescanear na página para recuperá-los, junto com os rótulos de nome e os tokens de local.',
      ],
    },
    upgrading: {
      heading: 'Atualizar da versão 1',
      points: [
        'A versão 2 não precisa mais de PathMath, MatrixMath, Vector Math nem HTML Builder. Você pode removê-los, a menos que outro mod os use.',
        'Os mapas de hexágonos, nomes, tokens de local e configurações existentes são atualizados automaticamente na primeira inicialização.',
        'Os comandos da versão 1, incluindo a macro Hexploration_menu, continuam funcionando.',
        'Na versão 1, qualquer token que representasse um personagem revelava hexágonos. Defina Tokens que revelam como Tokens de personagem para manter esse comportamento.',
      ],
      colV1: 'Comando da versão 1',
      colV2: 'Comando da versão 2',
    },
    troubleshooting: {
      heading: 'Solução de problemas',
      points: [
        'Nada acontece quando um token se move: confira se o token está na camada de tokens e se encaixa em Tokens que revelam, e se a página tem hexágonos (!hexploration status).',
        'Os hexágonos estão desalinhados da grade: use Calibrar e depois confira com um token em alguns hexágonos espalhados pelo mapa.',
        'Os hexágonos pararam de ser revelados depois de copiar uma página ou um jogo: use Reescanear na página.',
        'Preencher diz que a área não tem centros de hexágono: a forma precisa conter o centro de pelo menos um hexágono.',
        'Para qualquer outra coisa, confira o log do console da API e inclua as mensagens dele ao pedir ajuda.',
      ],
    },
    languages: {
      heading: 'Idiomas',
      body: 'Escolha um idioma com !hexploration set language. Idiomas disponíveis:',
      switch: 'Clique em um código para mudar para esse idioma.',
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
        'Se você encontrar um bug ou tiver uma ideia, poste no fórum de mods do Roll20 ou abra uma issue no GitHub, e inclua as mensagens do log do console da API.',
    },
  },
};

export default TRANSLATION;
