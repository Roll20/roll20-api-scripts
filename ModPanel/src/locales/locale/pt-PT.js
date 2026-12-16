const TRANSLATION = {
  titles: {
    menu: 'ModPanel',
    settings: 'Definições do ModPanel',
    help: 'Comandos do ModPanel',
    test: 'Cartões de teste do Mod Panel for Roll20',
    wizard: 'Assistente de configuração',
    status: 'Estado do grupo',
    note: 'Nota',
    publicCard: 'Mensagem pública',
    journal: 'Folhetos',
  },
  welcome: {
    body: 'O **ModPanel {version}** está instalado. É o complemento da extensão de browser Mod Panel for Roll20: envie os cartões de teste para ver a extensão passar os cartões dos Mods do chat para o seu painel lateral.',
  },
  ready: {
    body: 'O **ModPanel {version}** está pronto.',
    hint: 'Para ver um breve cartão de pronto sempre que a sandbox da API arrancar, ative "{setting}" nas Definições.',
  },
  menu: {
    body: 'Envie cartões de teste para experimentar a extensão Mod Panel for Roll20, ou abra o folheto de Ajuda para saber o que faz e como outros Mods a podem utilizar.',
  },
  test: {
    intro:
      'Cada botão envia um tipo de cartão. Com a extensão, os cartões marcados passam para o painel; sem ela, ficam no chat.',
    wizardStep: 'Passo {step} de {steps}: {text}',
    wizardSize: 'escolha um tamanho.',
    wizardColour: 'escolha uma cor.',
    wizardConfirm: 'confirme.',
    wizardKeyNote: 'Todos os passos têm a mesma chave, por isso cada um substitui o anterior.',
    wizardDone: '**Concluído.** Os três passos estão terminados.',
    wizardCancelled: 'Cancelado.',
    status: 'Pontos de vida de exemplo: **{value}** de {max} (atualizado {count} vezes).',
    statusNote: 'Este cartão tem uma chave, por isso Atualizar substitui-o no painel.',
    note: 'Nota {count}: as notas não têm chave, por isso acumulam-se.',
    plainFirst:
      'Sussurro simples A, sem marcador. A extensão passa-o para o painel como cartão de um Mod, a não ser que "{sender}" esteja na sua lista de remetentes que nunca passam.',
    plainSecond: 'Sussurro simples B, do mesmo remetente, por isso o Roll20 omite o nome.',
    publicBody: 'Uma mensagem pública, enviada a todos sem marcador. A extensão nunca a move.',
  },
  buttons: {
    menu: 'Menu',
    test: 'Cartões de teste',
    help: 'Ajuda',
    settings: 'Definições',
    hideReady: 'Ocultar ao carregar',
    wizard: 'Assistente',
    status: 'Estado',
    note: 'Nota',
    plain: 'Sussurros simples',
    public: 'Mensagem pública',
    small: 'Pequeno',
    large: 'Grande',
    red: 'Vermelho',
    blue: 'Azul',
    confirm: 'Confirmar',
    cancel: 'Cancelar',
    startAgain: 'Recomeçar',
    refresh: 'Atualizar',
  },
  values: {
    on: 'Ligado',
    off: 'Desligado',
  },
  settings: {
    language: {
      label: 'Idioma',
      desc: 'Idioma dos cartões e do folheto de Ajuda.',
    },
    allowPlayerTest: {
      label: 'Os jogadores podem enviar cartões de teste',
      desc: 'Permite que os jogadores enviem os cartões de teste a si próprios. Quando desligado, só o Mestre pode.',
    },
    showReadyMessage: {
      label: 'Mostrar a mensagem de pronto ao carregar',
      desc: 'Sussurra ao Mestre um breve cartão com os botões Menu, Ajuda e Definições sempre que a sandbox da API arranca.',
    },
  },
  help: {
    menu: 'Abre o menu.',
    test: 'Abre o menu dos cartões de teste.',
    testParts:
      'Envia um cartão de teste: o assistente, o cartão de estado, uma nota, dois sussurros simples ou uma mensagem pública.',
    set: 'Abre as definições, ou altera uma delas.',
    journal: 'Reconstrói o folheto de Ajuda.',
    help: 'Mostra esta lista de comandos.',
    handout: 'O guia completo está no folheto {handout}.',
  },
  journal: {
    rebuilt: 'O folheto de Ajuda foi reconstruído.',
  },
  errors: {
    gmOnly: 'Só o Mestre pode utilizar esse comando do ModPanel.',
    playerTestOff: 'O Mestre não autorizou os jogadores a enviar os cartões de teste.',
    unknownCommand: 'Comando do ModPanel desconhecido: {command}',
    badSetting: 'Não é possível definir {key} como "{value}".',
    badSettingHint: 'Abra as definições com !modpanel set e utilize os botões.',
    internal: 'Ocorreu um problema no ModPanel. A consola da API tem os detalhes.',
  },
  handout: {
    subtitle: 'Complemento da extensão de browser Mod Panel for Roll20',
    versionLabel: 'Versão',
    overview: {
      heading: 'O que é',
      body: 'O Mod Panel for Roll20 é uma extensão de browser que tira os cartões dos Mods (menus, pedidos, assistentes e cartões de estado) do chat e os coloca num painel lateral, deixando o chat para os jogadores. Passam para lá os cartões que um Mod marca para ela, os cartões sussurrados por qualquer Mod e os cartões dos remetentes que indicar; as mensagens públicas e tudo o resto ficam no chat.',
      unchanged:
        'Altera apenas o que o seu próprio browser mostra. Nada é removido do jogo nem do arquivo do chat. Sem a extensão, ou com ela desligada, o chat mostra todos os cartões exatamente como antes, por isso uma mesa pode juntar jogadores que a usam com jogadores que não a usam.',
    },
    install: {
      heading: 'Instalar a extensão',
      stores:
        'As ligações para a Chrome Web Store, os Microsoft Edge Add-ons e os Firefox Add-ons serão adicionadas aqui quando a extensão for publicada. Até lá, carregue-a expandida:',
      steps: [
        'Abra a página de extensões do browser (chrome://extensions no Chrome, edge://extensions no Edge).',
        'Ative o Modo de programador.',
        'Clique em Carregar expandida e escolha a pasta da extensão.',
        'Abra ou recarregue o seu jogo do Roll20. O painel aparece ao lado do chat.',
      ],
      firefox:
        'No Firefox, abra about:debugging#/runtime/this-firefox, clique em Load Temporary Add-on (carregar extra temporário) e escolha o ficheiro manifest.json na pasta da extensão. Mantém-se até fechar o Firefox.',
      mod: 'Este Mod é opcional: a extensão funciona sem ele. Instale-o para ter os cartões de teste e este guia, e para que outros Mods possam marcar os seus cartões através da API dele.',
    },
    using: {
      heading: 'Utilizar o painel',
      points: [
        'Cada pessoa instala a extensão para si: o Mestre e cada jogador veem apenas os cartões sussurrados a si.',
        'O painel segue o tema claro ou escuro do Roll20, ou pode fixar um deles nas definições (⚙).',
        'Nas definições, escolha uma janela flutuante ou um painel lateral esquerdo. Arraste a janela flutuante pela barra de título e redimensione-a pelo canto. O painel lateral esquerdo fica na margem esquerda do ecrã e desloca a barra de ferramentas do Roll20 para a direita.',
        '⧉ abre o painel numa janela própria, por exemplo num segundo monitor. Feche essa janela, ou clique novamente em ⧉, para trazer o painel de volta.',
        'A lista pendente no topo mostra os cartões de todos os Mods, ou só dos Mods que assinalar.',
        'Os botões do painel funcionam como no chat: um clique executa o comando do Mod em seu nome.',
        '× num cartão dispensa-o; × no título de um Mod limpa esse Mod. – recolhe a janela flutuante para a barra de título; « recolhe o painel lateral esquerdo para uma faixa estreita. Os cartões novos são contados enquanto está recolhido.',
        '"Move cards from any Mod", nas definições (⚙), está ligado de início: todos os cartões que um Mod sussurra passam para o painel, mesmo de Mods que não marcam os seus cartões. Por baixo, indique os remetentes cujos cartões devem passar sempre e os remetentes cujos cartões nunca devem passar.',
        'Desmarque "Move Mod cards out of chat" para devolver todos os cartões ao chat de uma só vez, por exemplo se o suporte do Roll20 lhe pedir para desligar as extensões.',
        'Depois de recarregar, o painel reconstrói-se a partir do histórico do chat. Os cartões enviados com noarchive não estão nesse histórico, por isso desaparecem, tal como desaparecem do chat.',
      ],
    },
    testing: {
      heading: 'Cartões de teste',
      intro:
        'Escreva !modpanel test, ou clique em Cartões de teste no menu. Os cartões são sussurrados a quem os pede (também aos jogadores, quando o Mestre o permite):',
      points: [
        'Assistente: três passos que partilham uma chave, por isso o painel mostra só o passo atual. Cancelar termina-o.',
        'Estado: um cartão com chave que Atualizar substitui no mesmo lugar.',
        'Nota: as notas não têm chave, por isso acumulam-se.',
        'Sussurros simples: dois sussurros sem marcador de um segundo remetente, para experimentar a opção de qualquer Mod e as listas de remetentes.',
        'Mensagem pública: enviada a todos, por isso fica sempre no chat.',
      ],
    },
    authors: {
      heading: 'Para autores de Mods',
      intro:
        'Para enviar um cartão para o painel, coloque um span marcador oculto em qualquer ponto do cartão:',
      points: [
        'mod agrupa os seus cartões no painel. Use apenas letras, algarismos, - e _.',
        'key é opcional. Um novo cartão com o mesmo mod e key substitui o anterior, por isso um assistente mostra só o passo atual. Os cartões sem key acumulam-se.',
        'title é opcional e aparece no cabeçalho do cartão. Não pode conter |.',
        'Sem a extensão o span é invisível, porque o Roll20 mantém os spans com display:none, por isso o chat mostra o cartão como de costume.',
        'Nunca coloque parênteses retos duplos (um lançamento inline) no HTML do cartão: o Roll20 lança-os, e um mal formado pode bloquear a sandbox da API.',
        'Um par de asteriscos põe o texto em itálico no chat. Envie &#42; para um asterisco literal.',
      ],
      apiIntro:
        'Com o ModPanel instalado, use ModPanel.tag(mod, key, title). Limpa mod e key, retira | do title, faz o escape e devolve o span:',
      fallbackIntro:
        'Para que o seu Mod funcione mesmo sem o ModPanel, copie para ele esta função auxiliar. Sem o ModPanel, é ela própria que escreve o span, por isso mantenha os valores dentro das regras acima:',
    },
    privacy: {
      heading: 'Privacidade',
      body: 'Não ponha segredos nos cartões. Um cartão no painel não é mais privado do que um sussurro no chat.',
    },
    commands: {
      heading: 'Comandos',
      intro:
        'Os jogadores só podem usar os cartões de teste, e apenas quando o Mestre o permite. Todos os outros comandos são para o Mestre.',
      colCommand: 'Comando',
      colDesc: 'O que faz',
    },
    settings: {
      heading: 'Definições',
      intro: 'Altere-as com !modpanel set, ou na página do Mod no ecrã API Scripts.',
      colKey: 'Definição',
      colName: 'Nome',
      colDesc: 'O que faz',
    },
    languages: {
      heading: 'Idiomas',
      body: 'Os cartões e este folheto estão disponíveis em 24 idiomas.',
      switch: 'Clique num código para mudar para esse idioma.',
      colCode: 'Código',
      colName: 'Idioma',
      colNative: 'Nome nativo',
    },
    credits: {
      heading: 'Créditos',
      maintainer: 'Escrito por',
    },
    footer: 'Escreva !modpanel para abrir o menu.',
  },
};

export default TRANSLATION;
