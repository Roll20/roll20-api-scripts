const TRANSLATION = {
  titles: {
    menu: 'ModPanel',
    settings: 'Configurações do ModPanel',
    help: 'Comandos do ModPanel',
    test: 'Cartões de teste do Mod Panel for Roll20',
    wizard: 'Assistente de configuração',
    status: 'Status do grupo',
    note: 'Nota',
    publicCard: 'Mensagem pública',
    journal: 'Folhetos',
  },
  welcome: {
    body: 'O **ModPanel {version}** está instalado. Ele é o complemento da extensão de navegador Mod Panel for Roll20: envie os cartões de teste para ver a extensão levar os cartões de Mods do chat para o painel lateral.',
  },
  ready: {
    body: 'O **ModPanel {version}** está pronto.',
    hint: 'Para ver um breve cartão de pronto sempre que a sandbox da API iniciar, ative "{setting}" nas Configurações.',
  },
  menu: {
    body: 'Envie cartões de teste para experimentar a extensão Mod Panel for Roll20 ou abra o folheto de Ajuda para saber o que ela faz e como outros Mods podem usá-la.',
  },
  test: {
    intro:
      'Cada botão envia um tipo de cartão. Com a extensão, os cartões marcados vão para o painel; sem ela, ficam no chat.',
    wizardStep: 'Passo {step} de {steps}: {text}',
    wizardSize: 'escolha um tamanho.',
    wizardColour: 'escolha uma cor.',
    wizardConfirm: 'confirme.',
    wizardKeyNote: 'Todos os passos têm a mesma chave, então cada um substitui o anterior.',
    wizardDone: '**Pronto.** Os três passos foram concluídos.',
    wizardCancelled: 'Cancelado.',
    status: 'Pontos de vida de exemplo: **{value}** de {max} (atualizado {count} vezes).',
    statusNote: 'Este cartão tem uma chave, então Atualizar o substitui no painel.',
    note: 'Nota {count}: notas não têm chave, então se acumulam.',
    plainFirst:
      'Sussurro simples A, sem marcador. A extensão o move como um cartão de um Mod, a menos que "{sender}" esteja na lista de remetentes que ela nunca deve mover.',
    plainSecond: 'Sussurro simples B, do mesmo remetente, então o Roll20 omite o nome.',
    publicBody: 'Uma mensagem pública, enviada a todos sem marcador. A extensão nunca a move.',
  },
  buttons: {
    menu: 'Menu',
    test: 'Cartões de teste',
    help: 'Ajuda',
    settings: 'Configurações',
    hideReady: 'Ocultar ao carregar',
    wizard: 'Assistente',
    status: 'Status',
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
    on: 'Ativado',
    off: 'Desativado',
  },
  settings: {
    language: {
      label: 'Idioma',
      desc: 'Idioma dos cartões e do folheto de Ajuda.',
    },
    allowPlayerTest: {
      label: 'Jogadores podem enviar cartões de teste',
      desc: 'Permite que os jogadores enviem os cartões de teste para si mesmos. Desativado, só o Mestre pode.',
    },
    showReadyMessage: {
      label: 'Mostrar a mensagem de pronto ao carregar',
      desc: 'Sussurra ao Mestre um breve cartão com os botões Menu, Ajuda e Configurações sempre que a sandbox da API inicia.',
    },
  },
  help: {
    menu: 'Abre o menu.',
    test: 'Abre o menu de cartões de teste.',
    testParts:
      'Envia um cartão de teste: o assistente, o cartão de status, uma nota, dois sussurros simples ou uma mensagem pública.',
    set: 'Abre as configurações ou altera uma delas.',
    journal: 'Recria o folheto de Ajuda.',
    help: 'Mostra esta lista de comandos.',
    handout: 'O guia completo está no folheto {handout}.',
  },
  journal: {
    rebuilt: 'O folheto de Ajuda foi recriado.',
  },
  errors: {
    gmOnly: 'Só o Mestre pode usar esse comando do ModPanel.',
    playerTestOff: 'O Mestre não permitiu que os jogadores enviem os cartões de teste.',
    unknownCommand: 'Comando do ModPanel desconhecido: {command}',
    badSetting: 'Não é possível definir {key} como "{value}".',
    badSettingHint: 'Abra as configurações com !modpanel set e use os botões.',
    internal: 'Algo deu errado no ModPanel. O console da API tem os detalhes.',
  },
  handout: {
    subtitle: 'Complemento da extensão de navegador Mod Panel for Roll20',
    versionLabel: 'Versão',
    overview: {
      heading: 'O que é',
      body: 'Mod Panel for Roll20 é uma extensão de navegador que leva os cartões de Mods (menus, perguntas, assistentes e cartões de status) do chat para um painel lateral, deixando o chat para os jogadores. Ela move os cartões que um Mod marca para ela, os cartões sussurrados por qualquer Mod e os cartões de remetentes que você listar; mensagens públicas e todo o resto ficam no chat.',
      unchanged:
        'Ela muda apenas o que o seu próprio navegador mostra. Nada é removido do jogo nem do arquivo do chat. Sem a extensão, ou com ela desligada, o chat mostra todos os cartões exatamente como antes, então uma mesa pode misturar jogadores que a usam com jogadores que não a usam.',
    },
    install: {
      heading: 'Instalando a extensão',
      stores:
        'Os links para a Chrome Web Store, os Microsoft Edge Add-ons e os Firefox Add-ons serão adicionados aqui quando a extensão for publicada. Até lá, carregue-a sem compactação:',
      steps: [
        'Abra a página de extensões do navegador (chrome://extensions no Chrome, edge://extensions no Edge).',
        'Ative o Modo do desenvolvedor.',
        'Clique em Carregar sem compactação e escolha a pasta da extensão.',
        'Abra ou recarregue seu jogo no Roll20. O painel aparece ao lado do chat.',
      ],
      firefox:
        'No Firefox, abra about:debugging#/runtime/this-firefox, clique em Load Temporary Add-on (carregar extensão temporária) e escolha o arquivo manifest.json na pasta da extensão. Ela dura até o Firefox ser fechado.',
      mod: 'Este Mod é opcional: a extensão funciona sem ele. Instale-o para ter os cartões de teste e este guia, e para que outros Mods possam marcar seus cartões pela API dele.',
    },
    using: {
      heading: 'Usando o painel',
      points: [
        'Cada pessoa instala a extensão para si: o Mestre e cada jogador veem apenas os cartões sussurrados para eles.',
        'O painel segue o tema claro ou escuro do Roll20, ou você pode fixar um deles nas configurações (⚙).',
        'Nas configurações, escolha uma janela flutuante ou um painel lateral esquerdo. Arraste a janela flutuante pela barra de título e redimensione-a pelo canto. O painel lateral esquerdo fica na borda esquerda da tela e move a barra de ferramentas do Roll20 para a direita.',
        '⧉ abre o painel em uma janela própria, por exemplo em um segundo monitor. Feche essa janela, ou clique em ⧉ de novo, para trazer o painel de volta.',
        'O menu suspenso no topo mostra os cartões de todos os Mods, ou só dos Mods que você marcar.',
        'Os botões no painel funcionam como no chat: um clique executa o comando do Mod como você.',
        '× em um cartão o descarta; × no título de um Mod limpa aquele Mod. – recolhe a janela flutuante para a barra de título; « recolhe o painel lateral esquerdo para uma faixa estreita. Os cartões novos são contados enquanto ele está recolhido.',
        '"Move cards from any Mod", nas configurações (⚙), vem ativado de início: todo cartão que um Mod sussurra vai para o painel, mesmo de Mods que não marcam seus cartões. Abaixo dele, liste os remetentes cujos cartões devem sempre ser movidos e os remetentes cujos cartões nunca devem ser movidos.',
        'Desmarque "Move Mod cards out of chat" para devolver todos os cartões ao chat de uma vez, por exemplo se o suporte do Roll20 pedir para você desativar as extensões.',
        'Depois de recarregar, o painel se reconstrói a partir do histórico do chat. Cartões enviados com noarchive não estão nesse histórico, então somem, assim como somem do chat.',
      ],
    },
    testing: {
      heading: 'Cartões de teste',
      intro:
        'Digite !modpanel test ou clique em Cartões de teste no menu. Os cartões são sussurrados para quem pedir (jogadores também, quando o Mestre permitir):',
      points: [
        'Assistente: três passos que compartilham uma chave, então o painel mostra só o passo atual. Cancelar o encerra.',
        'Status: um cartão com chave que Atualizar substitui no lugar.',
        'Nota: notas não têm chave, então se acumulam.',
        'Sussurros simples: dois sussurros sem marcador de um segundo remetente, para testar a opção de qualquer Mod e as listas de remetentes.',
        'Mensagem pública: enviada a todos, então sempre fica no chat.',
      ],
    },
    authors: {
      heading: 'Para autores de Mods',
      intro:
        'Para enviar um cartão ao painel, coloque um span marcador oculto em qualquer lugar dentro do cartão:',
      points: [
        'mod agrupa seus cartões no painel. Use apenas letras, dígitos, - e _.',
        'key é opcional. Um novo cartão com o mesmo mod e key substitui o anterior, então um assistente mostra só o passo atual. Cartões sem key se acumulam.',
        'title é opcional e aparece no cabeçalho do cartão. Não pode conter |.',
        'Sem a extensão o span é invisível, porque o Roll20 mantém spans com display:none, então o chat mostra o cartão normalmente.',
        'Nunca coloque colchetes duplos (uma rolagem inline) no HTML do cartão: o Roll20 os rola, e um malformado pode travar a sandbox da API.',
        'Um par de asteriscos deixa o texto em itálico no chat. Envie &#42; para um asterisco literal.',
      ],
      apiIntro:
        'Com o ModPanel instalado, use ModPanel.tag(mod, key, title). Ele limpa mod e key, remove | do title, faz o escape e retorna o span:',
      fallbackIntro:
        'Para que seu Mod funcione mesmo sem o ModPanel, copie esta função auxiliar nele. Sem o ModPanel ela mesma escreve o span, então mantenha os valores dentro das regras acima:',
    },
    privacy: {
      heading: 'Privacidade',
      body: 'Não coloque segredos nos cartões. Um cartão no painel não é mais privado do que um sussurro no chat.',
    },
    commands: {
      heading: 'Comandos',
      intro:
        'Os jogadores só podem usar os cartões de teste, e só quando o Mestre permitir. Todos os outros comandos são para o Mestre.',
      colCommand: 'Comando',
      colDesc: 'O que faz',
    },
    settings: {
      heading: 'Configurações',
      intro: 'Altere-as com !modpanel set ou na página do Mod na tela API Scripts.',
      colKey: 'Configuração',
      colName: 'Nome',
      colDesc: 'O que faz',
    },
    languages: {
      heading: 'Idiomas',
      body: 'Os cartões e este folheto estão disponíveis em 24 idiomas.',
      switch: 'Clique em um código para mudar para esse idioma.',
      colCode: 'Código',
      colName: 'Idioma',
      colNative: 'Nome nativo',
    },
    credits: {
      heading: 'Créditos',
      maintainer: 'Escrito por',
    },
    footer: 'Digite !modpanel para abrir o menu.',
  },
};

export default TRANSLATION;
