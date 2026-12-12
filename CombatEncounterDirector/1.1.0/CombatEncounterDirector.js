/**
 * NOTE: GENERATED FILE - DO NOT EDIT DIRECTLY.
 * NOTE: Source files live under src/ and are bundled with `npm run build`.
 * ------------------------------------------------
 * Name: Combat Encounter Director
 * Script: CombatEncounterDirector.js
 * Version: 1.1.0
 * Built: 2026-12-12T03:26:47.217Z
 */
const CombatEncounterDirectorMod = (() => {
  'use strict';

  // Build-time placeholders replaced by rollup.config.js inject-build-metadata plugin.
  const SCRIPT_NAME = 'Combat Encounter Director';
  const SCRIPT_VERSION = '1.1.0';
  const SCRIPT_LAST_UPDATED = '2026-12-12T03:26:47.217Z';

  const DEFAULT_LOCALE$1 = 'en-US';

  const STATE_KEY = 'CombatEncounterDirector';
  const COMMAND = '!ced';

  // Legacy command from v1.0.0 — kept for backward compatibility.
  // If the Director script (community mod) is also installed its state key will
  // be present; we use that to detect a conflict and only whisper a notice
  // rather than silently processing the command under the old name.
  const LEGACY_COMMAND = '!director';
  const DIRECTOR_CONFLICT_STATE_KEY = 'DIRECTOR_STATE';

  const JOURNAL_PANEL_NAME = 'Combat Encounter Director - Command Deck';
  const JOURNAL_STATUS_NAME = 'Combat Encounter Director - Status';
  // Journal icon (the handouts' avatar): the plain Combat Encounter Director icon in Roll20's
  // file store. Roll20 keeps it as `.../max.webp?<number>`, so an icon is matched
  // on its image path. Only the webp files exist (thumb.png is a 404).
  const HANDOUT_ICON_PATH = '/images/506991602/k1ynPiMicjKXHx2gBPq6Dg/';
  const HANDOUT_ICON = `https://files.d20.io${HANDOUT_ICON_PATH}thumb.webp`;
  // Command Deck views
  const DECK_VIEW_KEYS = ['all', 'scaling', 'positioning', 'admin'];
  const DEFAULT_DECK_VIEW = 'all';
  const DECK_VIEWS = {
    all: { label: 'All' },
    scaling: { label: 'Scaling' },
    positioning: { label: 'Positioning' },
    admin: { label: 'Admin' },
  };

  // Token bars
  const VALID_HP_BARS = ['bar1', 'bar2', 'bar3'];
  const VALID_AC_BARS = ['bar1', 'bar2', 'bar3', 'none'];
  const DEFAULT_HP_BAR = 'bar1';
  const DEFAULT_AC_BAR = 'bar2';

  // What a page reset, a full reset or a loaded encounter does about blood laid
  // by the Blood and Honor Mod: offer a button, clear it, or leave it.
  const VALID_CLEAR_BLOOD = ['ask', 'always', 'off'];
  const DEFAULT_CLEAR_BLOOD = 'ask';

  // Roll20 layer identifiers
  const LAYER_TOKEN = 'objects';
  const LAYER_GM = 'gmlayer';
  const LAYER_MAP = 'map';
  const VALID_LAYERS = new Set([LAYER_TOKEN, LAYER_GM, LAYER_MAP]);

  /**
   * Party-size scaling presets. Their names are in the translations, under presets.
   *
   * hp is a percentage of the base value.
   * ac is a flat modifier added to base AC.
   */
  const PARTY_PRESETS = {
    solo: { key: 'solo', partySize: 1, hp: 25, ac: -2 },
    duo: { key: 'duo', partySize: 2, hp: 50, ac: -1 },
    small: { key: 'small', partySize: 3, hp: 75, ac: 0 },
    standard: { key: 'standard', partySize: 4, hp: 100, ac: 0 },
    large: { key: 'large', partySize: 6, hp: 140, ac: 1 },
    convention: { key: 'convention', partySize: 10, hp: 200, ac: 2 },
    massive: { key: 'massive', partySize: 20, hp: 300, ac: 3 },
  };

  /**
   * Boss-type presets. Their names are in the translations, under presets.
   *
   * For 'set' hpMode the hp value replaces the token's HP directly.
   * For 'percent' hpMode the hp value is a percentage of original max HP.
   * ac is a flat modifier added to original AC.
   */
  const BOSS_PRESETS = {
    minion: { key: 'minion', hpMode: 'set', hp: 1, ac: -2 },
    elite: { key: 'elite', hpMode: 'percent', hp: 150, ac: 1 },
    boss: { key: 'boss', hpMode: 'percent', hp: 300, ac: 2 },
    legendary: { key: 'legendary', hpMode: 'percent', hp: 500, ac: 3 },
  };

  const VALID_BOSS_PRESETS = new Set(Object.keys(BOSS_PRESETS));
  const VALID_PARTY_PRESETS = new Set(Object.keys(PARTY_PRESETS));

  // Duplicate counts offered in the journal panel
  const DUPLICATE_OPTIONS = [2, 3, 5, 10];

  // Maximum total tokens created in a single duplicate operation across all selected tokens
  const MAX_TOTAL_DUPLICATES = 100;

  // Encounter name constraints: letters, digits, spaces, hyphens, underscores; max 64 chars
  const ENCOUNTER_NAME_RE = /^[a-zA-Z0-9 _-]{1,64}$/;

  // Colour palette: the house layout shared by MidNiteShadow7's Mods (dark slate
  // card, header and text) with Combat Encounter Director's own red accent.
  const COLOR_HEADER_BG = '#1e2733';
  const COLOR_HEADER_TEXT = '#eef3f8';
  const COLOR_CARD_BG_TOP = '#33414f';
  const COLOR_CARD_BG_BOTTOM = '#19212b';
  const COLOR_BORDER = '#4f6276';
  const COLOR_TEXT = '#e7edf3';
  const COLOR_MUTED = '#a7b5c3';
  const COLOR_ACCENT = '#e94560';
  const COLOR_BUTTON_BG = '#e94560';
  const COLOR_BUTTON_TEXT = '#ffffff';
  const COLOR_BUTTON_ALT_BG = '#26303c';
  const COLOR_BUTTON_ALT_BORDER = '#5d7186';
  const COLOR_CHANGED = '#f59e0b';
  const COLOR_WARNING_BG = '#fef3c7';
  const COLOR_WARNING_BORDER = '#92400e';
  const COLOR_WARNING_TEXT = '#92400e';
  const COLOR_ERROR_BG = '#fee2e2';
  const COLOR_ERROR_BORDER = '#991b1b';
  const COLOR_ERROR_TEXT = '#991b1b';

  // Works with the Blood and Honor Mod (1.0 or later) when it is installed, so a
  // reset or a loaded encounter can start with a clean floor. Blood and Honor is
  // not needed: without it every function here does nothing.

  /**
   * Finds Blood and Honor. Mods are top-level constants in the sandbox, not
   * properties of globalThis, so it is looked up by name.
   *
   * @returns {object|null} The BloodAndHonor object, or null when not installed.
   */
  function bloodMod() {
    try {
      /* global BloodAndHonor */
      if (
        typeof BloodAndHonor !== 'undefined' &&
        BloodAndHonor &&
        typeof BloodAndHonor.clear === 'function' &&
        typeof BloodAndHonor.count === 'function'
      ) {
        return BloodAndHonor;
      }
    } catch (e) {
      // Not installed.
    }
    return null;
  }

  /**
   * Says whether Blood and Honor is installed.
   *
   * @returns {boolean} True when it can be asked to clear blood.
   */
  function bloodInstalled() {
    return bloodMod() !== null;
  }

  /**
   * Counts the blood on a page, or on every page.
   *
   * @param {string} [pageId] Page ID; every page when left out.
   * @returns {number} How many blood graphics there are.
   */
  function countBlood(pageId) {
    const mod = bloodMod();
    if (!mod) {
      return 0;
    }
    const pages = pageId ? [pageId] : findObjs({ _type: 'page' }).map((p) => p.id);
    return pages.reduce((sum, id) => sum + (Number(mod.count(id)) || 0), 0);
  }

  /**
   * Removes the blood on a page, or on every page.
   *
   * @param {string} [pageId] Page ID; every page when left out.
   * @returns {number} How many blood graphics were removed.
   */
  function clearBlood(pageId) {
    const mod = bloodMod();
    if (!mod) {
      return 0;
    }
    return Number(mod.clear(pageId ? { pageId } : { all: true })) || 0;
  }

  const TRANSLATION$n = {
    titles: {
      scalingApplied: 'Skaal toegepas',
      scalingPresetReady: 'Skaal-voorafinstelling gereed',
      hpUpdated: 'LP-skaal opgedateer',
      acUpdated: 'PK-skaal opgedateer',
      bossPreset: 'Baas-voorafinstelling: {preset}',
      partySize: 'Groepgrootte: {size}',
      reinforcementsCreated: 'Versterkings Geskep',
      tokensNumbered: 'Tokens genommer',
      layerChanged: 'Laag Verander',
      tokensHidden: 'Tokens versteek',
      tokensRevealed: 'Tokens onthul',
      positionsSaved: 'Posisies gestoor',
      positionsRestored: 'Posisies herstel',
      encounterSaved: 'Ontmoeting gestoor',
      encounterLoaded: 'Ontmoeting gelaai',
      encounterDeleted: 'Ontmoeting uitgevee',
      savedEncounters: 'Gestoorde ontmoetings',
      tokensReset: 'Tokens teruggestel',
      pageReset: 'Bladsy teruggestel',
      allReset: 'Alle tokens teruggestel',
      reportUpdated: 'Verslag opgedateer',
      reportCleared: 'Verslag uitgevee',
      journalsRebuilt: 'Joernale herbou',
      deckUpdated: 'Command Deck opgedateer',
      configUpdated: 'Konfigurasie opgedateer',
      currentConfig: 'Huidige konfigurasie',
      help: '{name} — Hulp',
      bloodCleared: 'Bloed verwyder',
    },
    errors: {
      invalidOnOff: '"{value}" is nie on of off nie.',
      invalidOnOffHint: 'Gebruik on of off, byvoorbeeld {command}.',
      unknownCommand: 'Onbekende opdrag: "{sub}".',
      unknownCommandHint: "Tik !ced help vir 'n lys opdragte.",
      noTokensSelected: 'Geen tokens gekies nie. Kies eers tokens op die kaart.',
      unknownScaleAction: 'Onbekende skaalhandeling: "{action}".',
      scaleActionHint: 'Geldige aksies: preset, party, hp, ac, apply',
      unknownPartyPreset: 'Onbekende groep-voorafinstelling: "{preset}".',
      partyPresetHint: 'Geldige voorafinstellings: {presets}',
      missingBossPreset: 'Naam van baas-voorafinstelling ontbreek.',
      missingBossPresetHint: 'Geldige voorafinstellings: {presets}',
      unknownBossPreset: 'Onbekende baas-voorafinstelling: "{preset}".',
      unknownBossPresetHint: 'Geldige voorafinstellings: {presets}',
      unknownReinforceAction: 'Onbekende versterkingsaksie: "{action}".',
      reinforceActionHint: 'Geldige handelinge: duplicate, enumerate, show',
      noReinforcementsToReveal: 'Geen onlangse versterkings om te onthul nie.',
      noReinforcementsToRevealHint: 'Gebruik eers !ced reinforce duplicate.',
      unknownLayer: 'Onbekende laag: "{layer}".',
      layerHint: 'Geldige lae: token, gm, map',
      unknownPositionAction: 'Onbekende posisie-handeling: "{action}".',
      positionActionHint: 'Geldige aksies: save, restore',
      unknownEncounterAction: 'Onbekende ontmoetingshandeling: "{action}".',
      encounterActionHint: 'Geldige aksies: save, load, delete, list',
      encounterNameRequired: 'Naam van ontmoeting vereis.',
      encounterNameRequiredHint: 'Voorbeeld: !ced encounter save goblin-ambush',
      encounterNotFound: 'Ontmoeting "{name}" nie gevind nie.',
      encounterNotFoundHint: 'Gebruik !ced encounter list om gestoorde ontmoetings te sien.',
      unknownResetScope: 'Onbekende terugstelomvang: "{scope}".',
      resetScopeHint: 'Geldige omvang: selected, page, all',
      unknownReportAction: 'Onbekende verslaghandeling: "{action}".',
      reportActionHint: 'Geldige handelinge: refresh, selected, changed, clear',
      unknownJournalAction: 'Onbekende joernaalhandeling: "{action}".',
      journalActionHint: 'Geldige aksies: rebuild',
      unknownDeckView: 'Onbekende Command Deck-aansig: "{view}".',
      deckViewHint: 'Geldige aansigte: all, scaling, positioning, admin',
      unknownConfigKey: 'Onbekende konfigurasiesleutel: "{key}".',
      configKeyHint: 'Geldige instellings: hp-bar, ac-bar, clear-blood, language, ready-message',
      invalidHpBar: 'Ongeldige LP-balk: "{value}".',
      invalidHpBarHint: 'Geldige opsies: {options}',
      invalidAcBar: 'Ongeldige PK-balk: "{value}".',
      invalidAcBarHint: 'Geldige opsies: {options}',
      invalidLanguage: 'Ongeldige taal: "{value}".',
      invalidLanguageHint: 'Ondersteun: {locales}',
      invalidPartySize: 'Groepgrootte moet \'n getal tussen 1 en 30 wees ("{value}" gekry).',
      invalidHpPercent:
        'LP-persentasie moet tussen 1 en 1000 wees ("{value}" gekry). Voorbeeld: 150',
      invalidAcModifier: 'PK-wysiger moet tussen -10 en +10 wees ("{value}" gekry). Voorbeeld: +2',
      damageScalingRemoved:
        "Skadeskaal is in weergawe 1.0.2 verwyder omdat dit nooit iets op die token verander het nie. Voorafinstellings skaal nou slegs LP en PK; pas skadegooie self aan as jy wil hê dat 'n wese harder moet slaan.",
      invalidDuplicateCount:
        'Aantal kopieë moet tussen 1 en 50 wees ("{value}" gekry). Voorbeeld: 3',
      invalidEncounterName:
        'Ongeldige ontmoetingsnaam: "{name}". Name mag letters, syfers, spasies, koppeltekens en onderstrepings bevat (maksimum 64 karakters).',
      invalidEncounterNameHint: 'Voorbeeld: !ced encounter save goblin-ambush',
      duplicateBurstLimit:
        "Dit sal {requested} tokens skep, wat die limiet van {limit} oorskry. Kies minder tokens of gebruik 'n kleiner aantal.",
      unexpectedError: "'n Onverwagte fout het voorgekom: {message}",
      unexpectedErrorHint: 'Gaan die API-konsole na vir besonderhede.',
      unknownBloodAction: 'Onbekende bloedaksie: "{action}".',
      bloodActionHint: 'Geldige aksies: clear page, clear all',
      bloodNotInstalled: 'Die Blood and Honor-Mod is nie geïnstalleer nie.',
      invalidClearBlood: 'Ongeldige bloedinstelling: "{value}".',
      invalidClearBloodHint: 'Geldige opsies: {options}',
      directorConflict:
        "'n Ander Mod gebruik ook {legacy}, dus reageer Combat Encounter Director nie meer daarop nie. Verander jou makro's om {command} te gebruik.",
    },
    confirm: {
      scalingPresetPending: 'Kies tokens en klik dan op Pas skaal toe op geselekteerde.',
      journalsRebuilt: 'Die Command Deck en statusjoernaal is geregenereer.',
      deckUpdated: 'Die Command Deck is met die {view}-aansig geregenereer.',
      reportCleared: 'Verslag uitgevee.',
      scriptReadyHint: 'Maak die joernaal {handout} oop vir die kontrolepaneel.',
      langSet: 'Taal gestel op {locale}.',
    },
    labels: {
      showReadyMessage: 'Wys die gereed-boodskap by laai',
      preset: 'Voorafinstelling',
      nearestPreset: 'Naaste voorafinstelling',
      hp: 'LP',
      ac: 'PK',
      acModifier: 'PK-wysiger',
      appliedTo: 'Toegepas op',
      copiesPerToken: 'Kopieë per token',
      totalCreated: 'Totaal geskep',
      renamed: 'Hernoem',
      layer: 'Laag',
      moved: 'Geskuif',
      hidden: 'Versteek',
      revealed: 'Onthul',
      saved: 'Gestoor',
      restored: 'Herstel',
      noSavedPosition: 'Geen gestoorde posisie nie',
      tokensCaptured: 'Vasgelegde tokens',
      loaded: 'Gelaai',
      missingTokens: 'Ontbrekende tokens',
      reset: 'Teruggestel',
      notTracked: 'Nie nagespoor nie',
      tokensInReport: 'Tokens in verslag',
      selectedTokensInReport: 'Geselekteerde tokens in verslag',
      changedTokensInReport: 'Veranderde tokens in verslag',
      hpBar: 'LP-balk',
      acBar: 'PK-balk',
      language: 'Taal',
      noEncountersSaved: 'Geen ontmoetings is nog gestoor nie.',
      name: 'Naam',
      deleted: 'Uitgevee',
      duplicateFailed: 'Nie gedupliseer nie',
      duplicateFailedHint:
        'Prent is nie in die Roll20-biblioteek nie — voeg dit by jou biblioteek of stel die tokenprent self.',
      bloodRemoved: 'Bloed verwyder',
      clearBlood: 'Verwyder bloed',
      hpSetTo: 'Gestel op {hp}',
    },
    ui: {
      menu: 'Kieslys',
      settings: 'Instellings',
      hideReady: 'Versteek by laai',
      on: 'Aan',
      off: 'Af',
      showReadyMessageDesc:
        "Fluister vir die GM 'n kort kaart met Kieslys-, Hulp- en Instellings-knoppies elke keer as die API-sandput begin.",
      languageSwitch: "Klik op 'n kode om na daardie taal oor te skakel.",
      applyScalingButton: 'Pas skaal toe op geselekteerde',
      partyScaling: 'Groepskaal',
      customScaling: 'Pasgemaakte skaal',
      bossTools: 'Baas-gereedskap',
      bossPresetHint: 'Pas voorafinstelling toe op geselekteerde tokens',
      reinforcements: 'Versterkings',
      duplicateSelected: 'Dupliseer geselekteerde:',
      customDuplicate: 'Ander aantal…',
      autoNumber: 'Nommer geselekteerde',
      layerVisibility: 'Laag en sigbaarheid',
      moveToLayer: 'Skuif na laag:',
      tokenLayer: 'Tokenlaag',
      gmLayer: 'GM-laag',
      mapLayer: 'Kaartlaag',
      hideSelected: 'Versteek geselekteerde',
      revealSelected: 'Onthul geselekteerde',
      revealReinforcements: 'Onthul op tokenlaag',
      positionSaving: 'Stoor van posisies',
      savePositions: 'Stoor posisies',
      restorePositions: 'Herstel posisies',
      encounterTemplates: 'Ontmoetingsjablone',
      saveEncounter: 'Stoor ontmoeting…',
      loadEncounter: 'Laai ontmoeting…',
      deleteEncounter: 'Vee ontmoeting uit…',
      listEncounters: 'Lys ontmoetings',
      resetRecovery: 'Terugstel en herstel',
      resetSelected: 'Stel geselekteerde terug',
      resetPage: 'Stel bladsy terug',
      resetAll: 'Stel alles terug',
      reporting: 'Verslag',
      refreshReport: 'Verfris verslag',
      selectedReport: 'Geselekteerde',
      changedReport: 'Veranderde',
      clearReport: 'Vee uit',
      help: 'Hulp',
      rebuildJournals: 'Herbou joernale',
      commandDeck: 'Command Deck',
      deckViewAll: 'Almal',
      deckViewScaling: 'Skaal',
      deckViewPositioning: 'Posisionering',
      deckViewAdmin: 'Bestuur',
      deckViewLabel: 'Aansig:',
      languageCode: 'Kode',
      languageName: 'Taal',
      languageNative: 'Naam in eie taal',
      partySizeLabel: 'Groepgrootte:',
      hpPercentLabel: 'LP %:',
      acModLabel: 'PK-wysiger:',
      load: 'Laai',
      delete: 'Vee uit',
      quickActions: 'Vinnige aksies',
      config: 'Konfigurasie',
      quickActionsDesc:
        'Vinnige toegang tot die mees gebruikte groep-voorafinstellings en baastipes.',
      partyScalingDesc:
        "Pas skaal dadelik toe op geselekteerde tokens. Sonder 'n keuse word die waardes gereed gehou vir Pas skaal toe op geselekteerde.",
      customScalingDesc:
        'Geld dadelik vir geselekteerde tokens. As geen tokens gekies is nie, word die waardes gereed gehou; gebruik dan Pas skaal toe op geselekteerde.',
      bossToolsDesc:
        'Pas rol-voorafinstellings toe op geselekteerde tokens — Handlanger verlaag waardes, Baas en Legendaries verhoog hulle.',
      reinforcementsDesc:
        'Dupliseer geselekteerde tokens op die kaart en nommer herhaalde tokenname outomaties.',
      layerVisibilityDesc:
        'Skuif geselekteerde tokens tussen lae of wissel hul sigbaarheid vir spelers.',
      positionSavingDesc: 'Stoor tokenposisies op die huidige bladsy en herstel hulle enige tyd.',
      encounterTemplatesDesc:
        "Stoor die huidige toestand van die bladsy as 'n benoemde sjabloon en herstel dit in toekomstige sessies.",
      resetRecoveryDesc:
        'Herstel nagespoorde tokens na hul oorspronklike waardes en verwyder hul spoordata.',
      reportingDesc:
        "Verfris die statusjoernaal met 'n opsomming van nagespoorde tokens en toegepaste veranderinge.",
      configDesc: 'Stel watter tokenbalke LP en PK wys, en kies die koppelvlaktaal.',
      helpDesc: 'Bekyk al die opdragte of herbou die Command Deck en statusjoernaal.',
      setHpBar1: 'Stel LP-balk 1',
      setHpBar2: 'Stel LP-balk 2',
      setAcBar2: 'Stel PK-balk 2',
      disableAc: 'Deaktiveer PK',
      presetReference: 'Voorafinstelling-verwysing',
      presetReferenceDesc:
        "Wat elke voorafinstelling verander. Die voorbeelde is vir 'n monster met {hp} LP en PK {ac}. LP word tot die naaste heelgetal afgerond, en 'n gewonde monster behou dieselfde deel van sy LP.",
      partyPresets: 'Groep-voorafinstellings',
      bossPresets: 'Baas-voorafinstellings',
      presetPlayers: 'Spelers',
      presetChanges: 'Veranderinge',
      presetExample: 'Voorbeeld',
      presetHpSet: 'gestel op {hp}',
      clearBloodCount: 'Verwyder bloed ({count})',
      clearBlood_ask: 'Vra',
      clearBlood_always: 'Altyd',
      clearBlood_off: 'Nooit',
      clearBloodDesc:
        'Ná ’n bladsyterugstelling, ’n volle terugstelling of ’n gelaaide ontmoeting: bied aan om bloed van Blood and Honor te verwyder, verwyder dit altyd, of los dit.',
    },
    ready: {
      body: 'Combat Encounter Director {version} is gereed.',
      welcome:
        'Dankie dat jy Combat Encounter Director geïnstalleer het. Maak die joernaal Command Deck oop vir al die knoppies, of tik {command} vir die vinnige kieslys.',
      hint: 'Skakel "{setting}" in Instellings aan om elke keer as die API-sandput begin \'n kort gereed-kaart te sien.',
    },
    report: {
      summary: 'Opsomming',
      generated: 'Gegenereer',
      tokensOnPage: 'Tokens op bladsy',
      trackedTokens: 'Nagespoorde tokens',
      changed: 'Verander',
      hiddenGm: 'Versteek (GM-laag)',
      bossesLegendary: 'Base / Legendariese',
      minions: 'Handlangers',
      noTrackedTokens: 'Geen nagespoorde tokens nie.',
      tokenCol: 'Token',
      layerCol: 'Laag',
      hpCol: 'LP',
      acCol: 'PK',
      presetCol: 'Voorafinstelling',
      deleted: '[uitgevee]',
      placeholder: 'Voer {command} uit om hierdie verslag te vul.',
      statusHandout: 'Status',
    },
    presets: {
      solo: 'Solo',
      duo: 'Duo',
      small: 'Klein groep',
      standard: 'Standaardgroep',
      large: 'Groot groep',
      convention: 'Konvensietafel',
      massive: 'Reusagtige tafel',
      minion: 'Handlanger',
      elite: 'Elite',
      boss: 'Baas',
      legendary: 'Legendaries',
    },
    chat: {
      error: 'Fout:',
      example: 'Voorbeeld: {command}',
    },
    help: {
      scaleByPreset: 'Skaal volgens voorafinstelling',
      scaleByPartySize: 'Skaal volgens groepgrootte',
      setHp: 'Stel LP-%',
      setAcModifier: 'Stel PK-wysiger',
      applyPendingScaling: 'Pas wagtende skaal toe',
      bossPreset: 'Baas-voorafinstelling',
      eliteMinion: 'Elite / Handlanger',
      legendary: 'Legendaries',
      duplicateTokens: 'Dupliseer tokens',
      autonumberTokens: 'Nommer tokens outomaties',
      moveToGmLayer: 'Skuif na die GM-laag',
      moveToTokenLayer: 'Skuif na die tokenlaag',
      hideSelected: 'Versteek geselekteerde',
      revealSelected: 'Onthul geselekteerde',
      revealById: 'Onthul volgens ID (ook uit Mods)',
      savePositions: 'Stoor posisies',
      restorePositions: 'Herstel posisies',
      saveEncounter: 'Stoor ontmoeting',
      loadEncounter: 'Laai ontmoeting',
      listEncounters: 'Lys ontmoetings',
      resetSelected: 'Stel geselekteerde terug',
      resetPage: 'Stel bladsy terug',
      resetAll: 'Stel alles terug',
      clearBlood: 'Verwyder bloed (Blood and Honor)',
      clearBloodSetting: 'Instelling vir bloedverwydering',
      reportRefresh: 'Verfris verslag',
      reportChanged: 'Verslag oor veranderde tokens',
      config: 'Instellings',
      setLanguage: 'Stel taal',
      readyMessageAtLoad: 'Gereed-boodskap by laai',
      rebuildJournals: 'Herbou joernale',
    },
  };

  const TRANSLATION$m = {
    titles: {
      scalingApplied: 'Escalat aplicat',
      scalingPresetReady: "Preajust d'escalat a punt",
      hpUpdated: 'Escalat de PC actualitzat',
      acUpdated: 'Escalat de CA actualitzat',
      bossPreset: 'Preajust de boss: {preset}',
      partySize: 'Mida del grup: {size}',
      reinforcementsCreated: 'Reforços creats',
      tokensNumbered: 'Fitxes numerades',
      layerChanged: 'Capa canviada',
      tokensHidden: 'Fitxes ocultes',
      tokensRevealed: 'Fitxes revelades',
      positionsSaved: 'Posicions desades',
      positionsRestored: 'Posicions restaurades',
      encounterSaved: 'Trobada desada',
      encounterLoaded: 'Trobada carregada',
      encounterDeleted: 'Trobada suprimida',
      savedEncounters: 'Trobades desades',
      tokensReset: 'Fitxes restablertes',
      pageReset: 'Pàgina restablerta',
      allReset: 'Totes les fitxes restablertes',
      reportUpdated: 'Informe actualitzat',
      reportCleared: 'Informe esborrat',
      journalsRebuilt: 'Diaris reconstruïts',
      deckUpdated: 'Command Deck actualitzat',
      configUpdated: 'Configuració actualitzada',
      currentConfig: 'Configuració actual',
      help: '{name} — Ajuda',
      bloodCleared: 'Sang eliminada',
    },
    errors: {
      invalidOnOff: '«{value}» no és on ni off.',
      invalidOnOffHint: 'Fes servir on o off, per exemple {command}.',
      unknownCommand: 'Ordre desconeguda: "{sub}".',
      unknownCommandHint: "Escriviu !ced help per obtenir una llista d'ordres.",
      noTokensSelected: "No s'han seleccionat fitxes. Seleccioneu primer les fitxes al mapa.",
      unknownScaleAction: 'Acció d\'escalat desconeguda: "{action}".',
      scaleActionHint: 'Accions vàlides: preset, party, hp, ac, apply',
      unknownPartyPreset: 'Preajust de grup desconegut: "{preset}".',
      partyPresetHint: 'Preajustos vàlids: {presets}',
      missingBossPreset: 'Falta el nom del preajust de boss.',
      missingBossPresetHint: 'Preajustos vàlids: {presets}',
      unknownBossPreset: 'Preajust de boss desconegut: "{preset}".',
      unknownBossPresetHint: 'Preajustos vàlids: {presets}',
      unknownReinforceAction: 'Acció de reforços desconeguda: "{action}".',
      reinforceActionHint: 'Accions vàlides: duplicate, enumerate, show',
      noReinforcementsToReveal: 'No hi ha reforços recents per revelar.',
      noReinforcementsToRevealHint: 'Utilitzeu primer !ced reinforce duplicate.',
      unknownLayer: 'Capa desconeguda: "{layer}".',
      layerHint: 'Capes vàlides: token, gm, map',
      unknownPositionAction: 'Acció de posició desconeguda: "{action}".',
      positionActionHint: 'Accions vàlides: save, restore',
      unknownEncounterAction: 'Acció de trobada desconeguda: "{action}".',
      encounterActionHint: 'Accions vàlides: save, load, delete, list',
      encounterNameRequired: 'Nom de trobada obligatori.',
      encounterNameRequiredHint: 'Exemple: !ced encounter save goblin-ambush',
      encounterNotFound: 'No s\'ha trobat cap trobada amb el nom "{name}".',
      encounterNotFoundHint: 'Utilitzeu !ced encounter list per veure les trobades desades.',
      unknownResetScope: 'Àmbit de restabliment desconegut: "{scope}".',
      resetScopeHint: 'Àmbits vàlids: selected, page, all',
      unknownReportAction: 'Acció d\'informe desconeguda: "{action}".',
      reportActionHint: 'Accions vàlides: refresh, selected, changed, clear',
      unknownJournalAction: 'Acció de diari desconeguda: "{action}".',
      journalActionHint: 'Accions vàlides: rebuild',
      unknownDeckView: 'Vista del Command Deck desconeguda: "{view}".',
      deckViewHint: 'Visualitzacions vàlides: all, scaling, positioning, admin',
      unknownConfigKey: 'Clau de configuració desconeguda: "{key}".',
      configKeyHint: 'Opcions vàlides: hp-bar, ac-bar, clear-blood, language, ready-message',
      invalidHpBar: 'Barra de PC no vàlida: "{value}".',
      invalidHpBarHint: 'Opcions vàlides: {options}',
      invalidAcBar: 'Barra de CA no vàlida: "{value}".',
      invalidAcBarHint: 'Opcions vàlides: {options}',
      invalidLanguage: 'Idioma no vàlid: "{value}".',
      invalidLanguageHint: 'Admesos: {locales}',
      invalidPartySize:
        'La mida del grup ha de ser un número entre 1 i 30 (valor rebut: "{value}").',
      invalidHpPercent:
        'El percentatge de PC ha d\'estar entre 1 i 1000 (valor rebut: "{value}"). Exemple: 150',
      invalidAcModifier:
        'El modificador de CA ha d\'estar entre -10 i +10 (valor rebut: "{value}"). Exemple: +2',
      damageScalingRemoved:
        "L'escalat de dany es va eliminar a la versió 1.0.2 perquè mai no canviava res a la fitxa. Els preajustos ara només escalen els PC i la CA; ajusta tu mateix les tirades de dany si vols que una criatura colpegi més fort.",
      invalidDuplicateCount:
        'El nombre de còpies ha d\'estar entre 1 i 50 (valor rebut: "{value}"). Exemple: 3',
      invalidEncounterName:
        'Nom de trobada no vàlid: "{name}". Els noms poden contenir lletres, dígits, espais, guions i guions baixos (màxim 64 caràcters).',
      invalidEncounterNameHint: 'Exemple: !ced encounter save goblin-ambush',
      duplicateBurstLimit:
        "L'operació crearia {requested} fitxes i superaria el límit de {limit}. Seleccioneu menys fitxes o utilitzeu un nombre més petit.",
      unexpectedError: "S'ha produït un error inesperat: {message}",
      unexpectedErrorHint: "Consulteu la consola de l'API per obtenir més informació.",
      unknownBloodAction: 'Acció de sang desconeguda: "{action}".',
      bloodActionHint: 'Accions vàlides: clear page, clear all',
      bloodNotInstalled: 'El Mod Blood and Honor no està instal·lat.',
      invalidClearBlood: 'Opció de sang no vàlida: "{value}".',
      invalidClearBloodHint: 'Opcions vàlides: {options}',
      directorConflict:
        'Un altre Mod també fa servir {legacy}, així que Combat Encounter Director ja no hi respon. Canvieu les macros perquè facin servir {command}.',
    },
    confirm: {
      scalingPresetPending: "Seleccioneu fitxes i feu clic a Aplica l'escalat a la selecció.",
      journalsRebuilt: "El Command Deck i el diari d'estat s'han regenerat.",
      deckUpdated: "El Command Deck s'ha regenerat amb la vista {view}.",
      reportCleared: "S'ha esborrat l'informe.",
      scriptReadyHint: 'Obriu el diari {handout} per al tauler de control.',
      langSet: "S'ha definit l'idioma a {locale}.",
    },
    labels: {
      showReadyMessage: 'Mostra el missatge de preparat en carregar',
      preset: 'Preajust',
      nearestPreset: 'Preajust més proper',
      hp: 'PC',
      ac: 'CA',
      acModifier: 'Modificador de CA',
      appliedTo: 'Aplicat a',
      copiesPerToken: 'Còpies per fitxa',
      totalCreated: 'Total creat',
      renamed: 'Reanomenades',
      layer: 'Capa',
      moved: 'Mogudes',
      hidden: 'Ocultes',
      revealed: 'Revelades',
      saved: 'Desades',
      restored: 'Restaurades',
      noSavedPosition: 'Sense posició desada',
      tokensCaptured: 'Fitxes registrades',
      loaded: 'Carregada',
      missingTokens: 'Fitxes que falten',
      reset: 'Restablertes',
      notTracked: 'Sense seguiment',
      tokensInReport: "Fitxes a l'informe",
      selectedTokensInReport: "Fitxes seleccionades a l'informe",
      changedTokensInReport: "Fitxes modificades a l'informe",
      hpBar: 'Barra de PC',
      acBar: 'Barra de CA',
      language: 'Llengua',
      noEncountersSaved: "Encara no s'ha desat cap trobada.",
      name: 'Nom',
      deleted: 'Suprimida',
      duplicateFailed: 'No duplicades',
      duplicateFailedHint:
        'La imatge no és a la biblioteca de Roll20: afegiu-la a la vostra biblioteca o definiu la imatge de la fitxa manualment.',
      bloodRemoved: 'Sang eliminada',
      clearBlood: 'Elimina la sang',
      hpSetTo: 'Fixats a {hp}',
    },
    ui: {
      menu: 'Menú',
      settings: 'Configuració',
      hideReady: 'Amaga en carregar',
      on: 'Activat',
      off: 'Desactivat',
      showReadyMessageDesc:
        "Xiuxiueja al DJ una targeta breu amb els botons Menú, Ajuda i Configuració cada vegada que s'inicia el sandbox de l'API.",
      languageSwitch: 'Fes clic en un codi per canviar a aquella llengua.',
      applyScalingButton: "Aplica l'escalat a la selecció",
      partyScaling: 'Escalat del grup',
      customScaling: 'Escalat personalitzat',
      bossTools: 'Eines de boss',
      bossPresetHint: 'Aplica el preajust a les fitxes seleccionades',
      reinforcements: 'Reforços',
      duplicateSelected: 'Duplica la selecció:',
      customDuplicate: 'Un altre nombre…',
      autoNumber: 'Numera la selecció',
      layerVisibility: 'Capa i visibilitat',
      moveToLayer: 'Mou a la capa:',
      tokenLayer: 'Capa de fitxes',
      gmLayer: 'Capa del DJ',
      mapLayer: 'Capa del mapa',
      hideSelected: 'Amaga la selecció',
      revealSelected: 'Revela la selecció',
      revealReinforcements: 'Revela a la capa de fitxes',
      positionSaving: 'Desament de posicions',
      savePositions: 'Desa les posicions',
      restorePositions: 'Restaura les posicions',
      encounterTemplates: 'Plantilles de trobada',
      saveEncounter: 'Desa la trobada…',
      loadEncounter: 'Carrega la trobada…',
      deleteEncounter: 'Suprimeix la trobada…',
      listEncounters: 'Llista de trobades',
      resetRecovery: 'Restabliment i recuperació',
      resetSelected: 'Restableix la selecció',
      resetPage: 'Restableix la pàgina',
      resetAll: 'Restableix tot',
      reporting: 'Informes',
      refreshReport: "Actualitza l'informe",
      selectedReport: 'Seleccionades',
      changedReport: 'Modificades',
      clearReport: 'Esborra',
      help: 'Ajuda',
      rebuildJournals: 'Reconstrueix els diaris',
      commandDeck: 'Command Deck',
      deckViewAll: 'Tot',
      deckViewScaling: 'Escalat',
      deckViewPositioning: 'Posicionament',
      deckViewAdmin: 'Administració',
      deckViewLabel: 'Vista:',
      languageCode: 'Codi',
      languageName: 'Llengua',
      languageNative: 'Nom nadiu',
      partySizeLabel: 'Mida del grup:',
      hpPercentLabel: 'PC %:',
      acModLabel: 'Modificador de CA:',
      load: 'Carrega',
      delete: 'Suprimeix',
      quickActions: 'Accions ràpides',
      config: 'Configuració',
      quickActionsDesc: 'Accés ràpid als preajustos de grup i als tipus de boss més utilitzats.',
      partyScalingDesc:
        "Aplica l'escalat immediatament a les fitxes seleccionades. Sense cap selecció, deixa els valors preparats per a Aplica l'escalat a la selecció.",
      customScalingDesc:
        "S'aplica immediatament a les fitxes seleccionades. Si no n'hi ha cap, els valors queden preparats; després utilitzeu Aplica l'escalat a la selecció.",
      bossToolsDesc:
        'Apliqueu els preajustos de rol a les fitxes seleccionades: Esbirro redueix les estadístiques, Boss i Llegendari les augmenten.',
      reinforcementsDesc:
        'Duplica les fitxes seleccionades al mapa i numera automàticament els noms repetits.',
      layerVisibilityDesc:
        'Mou les fitxes seleccionades entre capes o canvia la seva visibilitat per als jugadors.',
      positionSavingDesc:
        'Registra les posicions de les fitxes a la pàgina actual i restaura-les en qualsevol moment.',
      encounterTemplatesDesc:
        "Deseu l'estat actual de la pàgina com a plantilla amb nom i restaureu-lo en sessions futures.",
      resetRecoveryDesc:
        'Torna les fitxes en seguiment a les seves estadístiques originals i elimina els seus registres de seguiment.',
      reportingDesc:
        "Actualitzeu el diari d'estat amb un resum de les fitxes en seguiment i dels canvis aplicats.",
      configDesc:
        "Estableix quines barres de fitxa mostren els PC i la CA i tria l'idioma de la interfície.",
      helpDesc:
        "Consulteu la referència completa d'ordres o reconstruïu el Command Deck i el diari d'estat.",
      setHpBar1: 'Estableix la barra de PC 1',
      setHpBar2: 'Estableix la barra de PC 2',
      setAcBar2: 'Estableix la barra de CA 2',
      disableAc: 'Desactiva la CA',
      presetReference: 'Referència de preajustos',
      presetReferenceDesc:
        "Què canvia cada preajust. Els exemples són per a un monstre amb {hp} PC i CA {ac}. Els PC s'arrodoneixen al nombre enter més proper i un monstre ferit conserva la mateixa part dels seus PC.",
      partyPresets: 'Preajustos de grup',
      bossPresets: 'Preajustos de boss',
      presetPlayers: 'Jugadors',
      presetChanges: 'Canvis',
      presetExample: 'Exemple',
      presetHpSet: 'fixat a {hp}',
      clearBloodCount: 'Elimina la sang ({count})',
      clearBlood_ask: 'Pregunta',
      clearBlood_always: 'Sempre',
      clearBlood_off: 'Mai',
      clearBloodDesc:
        'Després de restablir una pàgina, restablir-ho tot o carregar una trobada: ofereix eliminar la sang de Blood and Honor, elimina-la sempre o deixa-la.',
    },
    ready: {
      body: 'Combat Encounter Director {version} està a punt.',
      welcome:
        'Gràcies per instal·lar Combat Encounter Director. Obre el diari Command Deck per a tots els controls, o escriu {command} per al menú ràpid.',
      hint: "Per veure una targeta breu cada vegada que s'inicia el sandbox de l'API, activa «{setting}» a Configuració.",
    },
    report: {
      summary: 'Resum',
      generated: 'Generat',
      tokensOnPage: 'Fitxes a la pàgina',
      trackedTokens: 'Fitxes en seguiment',
      changed: 'Modificades',
      hiddenGm: 'Ocultes (capa del DJ)',
      bossesLegendary: 'Bosses / Llegendaris',
      minions: 'Esbirros',
      noTrackedTokens: 'No hi ha fitxes en seguiment.',
      tokenCol: 'Fitxa',
      layerCol: 'Capa',
      hpCol: 'PC',
      acCol: 'CA',
      presetCol: 'Preajust',
      deleted: '[suprimit]',
      placeholder: 'Executeu {command} per omplir aquest informe.',
      statusHandout: 'Estat',
    },
    presets: {
      solo: 'Solo',
      duo: 'Duo',
      small: 'Grup petit',
      standard: 'Grup estàndard',
      large: 'Grup gran',
      convention: 'Taula de jornades',
      massive: 'Taula enorme',
      minion: 'Esbirro',
      elite: 'Elit',
      boss: 'Boss',
      legendary: 'Llegendari',
    },
    chat: {
      error: 'Error:',
      example: 'Exemple: {command}',
    },
    help: {
      scaleByPreset: 'Escala amb un preajust',
      scaleByPartySize: 'Escala segons la mida del grup',
      setHp: 'Fixa el % de PC',
      setAcModifier: 'Fixa el modificador de CA',
      applyPendingScaling: "Aplica l'escalat pendent",
      bossPreset: 'Preajust de boss',
      eliteMinion: 'Elit / Esbirro',
      legendary: 'Llegendari',
      duplicateTokens: 'Duplica fitxes',
      autonumberTokens: 'Numera fitxes',
      moveToGmLayer: 'Mou a la capa del DJ',
      moveToTokenLayer: 'Mou a la capa de fitxes',
      hideSelected: 'Amaga la selecció',
      revealSelected: 'Revela la selecció',
      revealById: "Revela per ID (també des d'altres Mods)",
      savePositions: 'Desa les posicions',
      restorePositions: 'Restaura les posicions',
      saveEncounter: 'Desa una trobada',
      loadEncounter: 'Carrega una trobada',
      listEncounters: 'Llista de trobades',
      resetSelected: 'Restableix la selecció',
      resetPage: 'Restableix la pàgina',
      resetAll: 'Restableix tot',
      clearBlood: 'Elimina la sang (Blood and Honor)',
      clearBloodSetting: "Opció d'eliminar la sang",
      reportRefresh: "Actualitza l'informe",
      reportChanged: 'Informe de fitxes canviades',
      config: 'Configuració',
      setLanguage: 'Canvia la llengua',
      readyMessageAtLoad: 'Missatge de preparat en carregar',
      rebuildJournals: 'Reconstrueix els diaris',
    },
  };

  const TRANSLATION$l = {
    titles: {
      scalingApplied: '已套用縮放',
      scalingPresetReady: '縮放預設就緒',
      hpUpdated: 'HP 縮放已更新',
      acUpdated: 'AC 縮放已更新',
      bossPreset: '首領預設：{preset}',
      partySize: '隊伍人數：{size}',
      reinforcementsCreated: '增援已建立',
      tokensNumbered: '標記已編號',
      layerChanged: '圖層已變更',
      tokensHidden: '標記已隱藏',
      tokensRevealed: '標記已顯示',
      positionsSaved: '位置已儲存',
      positionsRestored: '位置已恢復',
      encounterSaved: '遭遇已儲存',
      encounterLoaded: '遭遇已載入',
      encounterDeleted: '遭遇已刪除',
      savedEncounters: '已儲存的遭遇',
      tokensReset: '標記已重設',
      pageReset: '頁面已重設',
      allReset: '所有標記已重設',
      reportUpdated: '報告已更新',
      reportCleared: '報告已清除',
      journalsRebuilt: '日誌已重建',
      deckUpdated: 'Command Deck 已更新',
      configUpdated: '設定已更新',
      currentConfig: '目前設定',
      help: '{name} — 說明',
      bloodCleared: '血跡已清除',
    },
    errors: {
      invalidOnOff: '「{value}」不是 on 也不是 off。',
      invalidOnOffHint: '請使用 on 或 off，例如 {command}。',
      unknownCommand: '未知指令：「{sub}」。',
      unknownCommandHint: '輸入 !ced help 以取得指令清單。',
      noTokensSelected: '未選取任何標記。請先在地圖上選取標記。',
      unknownScaleAction: '未知的縮放操作：「{action}」。',
      scaleActionHint: '有效動作：preset, party, hp, ac, apply',
      unknownPartyPreset: '未知的隊伍預設：「{preset}」。',
      partyPresetHint: '有效預設：{presets}',
      missingBossPreset: '缺少首領預設名稱。',
      missingBossPresetHint: '有效預設：{presets}',
      unknownBossPreset: '未知的首領預設：「{preset}」。',
      unknownBossPresetHint: '有效預設：{presets}',
      unknownReinforceAction: '未知的增援操作：「{action}」。',
      reinforceActionHint: '有效操作：duplicate, enumerate, show',
      noReinforcementsToReveal: '沒有最近建立的增援可以顯示。',
      noReinforcementsToRevealHint: '請先使用 !ced reinforce duplicate。',
      unknownLayer: '未知圖層：「{layer}」。',
      layerHint: '有效層：token, gm, map',
      unknownPositionAction: '未知位置操作：「{action}」。',
      positionActionHint: '有效操作：save, restore',
      unknownEncounterAction: '未知的遭遇操作：「{action}」。',
      encounterActionHint: '有效操作：save, load, delete, list',
      encounterNameRequired: '需要遭遇名稱。',
      encounterNameRequiredHint: '例：!ced encounter save goblin-ambush',
      encounterNotFound: '找不到遭遇「{name}」。',
      encounterNotFoundHint: '使用 !ced encounter list 查看已儲存的遭遇。',
      unknownResetScope: '未知的重設範圍：「{scope}」。',
      resetScopeHint: '有效範圍：selected, page, all',
      unknownReportAction: '未知的報告操作：「{action}」。',
      reportActionHint: '有效操作：refresh, selected, changed, clear',
      unknownJournalAction: '未知的日誌操作：「{action}」。',
      journalActionHint: '有效動作：rebuild',
      unknownDeckView: '未知的 Command Deck 檢視：「{view}」。',
      deckViewHint: '有效視圖：all, scaling, positioning, admin',
      unknownConfigKey: '未知的設定項目：「{key}」。',
      configKeyHint: '有效設定: hp-bar, ac-bar, clear-blood, language, ready-message',
      invalidHpBar: 'HP 條無效：「{value}」。',
      invalidHpBarHint: '有效選項：{options}',
      invalidAcBar: 'AC 條無效：「{value}」。',
      invalidAcBarHint: '有效選項：{options}',
      invalidLanguage: '語言無效：「{value}」。',
      invalidLanguageHint: '支援：{locales}',
      invalidPartySize: '隊伍人數必須是 1 到 30 之間的數字（輸入：「{value}」）。',
      invalidHpPercent: 'HP 百分比必須介於 1 到 1000 之間（輸入：「{value}」）。範例：150',
      invalidAcModifier: 'AC 調整值必須介於 -10 和 +10 之間（輸入：「{value}」）。範例：+2',
      damageScalingRemoved:
        '傷害縮放已在 1.0.2 版中移除，因為它從未改變標記上的任何內容。預設現在只縮放 HP 和 AC；如果您希望生物打得更痛，請自行調整傷害擲骰。',
      invalidDuplicateCount: '複製數量必須介於 1 到 50 之間（輸入：「{value}」）。範例：3',
      invalidEncounterName:
        '遭遇名稱無效：「{name}」。名稱可以包含字母、數字、空格、連字符和底線（最多 64 個字元）。',
      invalidEncounterNameHint: '例：!ced encounter save goblin-ambush',
      duplicateBurstLimit:
        '此操作會建立 {requested} 個標記，超出 {limit} 個的上限。請選取較少的標記或使用較小的數量。',
      unexpectedError: '發生意外錯誤：{message}',
      unexpectedErrorHint: '詳情請查看 API 主控台。',
      unknownBloodAction: '未知的血跡操作：「{action}」。',
      bloodActionHint: '有效動作：clear page, clear all',
      bloodNotInstalled: '尚未安裝 Blood and Honor Mod。',
      invalidClearBlood: '無效的血跡設定：「{value}」。',
      invalidClearBloodHint: '有效選項：{options}',
      directorConflict:
        '另一個 Mod 也使用 {legacy}，因此 Combat Encounter Director 不再回應該指令。請將巨集改為使用 {command}。',
    },
    confirm: {
      scalingPresetPending: '選取標記，然後點選「將縮放套用到所選標記」。',
      journalsRebuilt: 'Command Deck 和狀態日誌已重新產生。',
      deckUpdated: 'Command Deck 已使用「{view}」檢視重新產生。',
      reportCleared: '報告已清除。',
      scriptReadyHint: '開啟 {handout} 日誌即可使用控制面板。',
      langSet: '語言已設為 {locale}。',
    },
    labels: {
      showReadyMessage: '載入時顯示就緒訊息',
      preset: '預設',
      nearestPreset: '最近的預設',
      hp: 'HP',
      ac: 'AC',
      acModifier: 'AC 調整值',
      appliedTo: '套用標記數',
      copiesPerToken: '每個標記的複製數',
      totalCreated: '建立總數',
      renamed: '已重新命名',
      layer: '圖層',
      moved: '已移動',
      hidden: '已隱藏',
      revealed: '已顯示',
      saved: '已儲存',
      restored: '已恢復',
      noSavedPosition: '沒有已儲存的位置',
      tokensCaptured: '已記錄的標記',
      loaded: '已載入',
      missingTokens: '缺少的標記',
      reset: '已重設',
      notTracked: '未追蹤',
      tokensInReport: '報告中的標記',
      selectedTokensInReport: '報告中所選的標記',
      changedTokensInReport: '報告中已變更的標記',
      hpBar: 'HP 條',
      acBar: 'AC 條',
      language: '語言',
      noEncountersSaved: '尚未儲存任何遭遇。',
      name: '名稱',
      deleted: '已刪除',
      duplicateFailed: '未複製',
      duplicateFailedHint: '圖片不在 Roll20 圖庫中 — 請將其加入您的圖庫，或手動設定標記圖片。',
      bloodRemoved: '血跡已清除',
      clearBlood: '清除血跡',
      hpSetTo: '設為 {hp}',
    },
    ui: {
      menu: '選單',
      settings: '設定',
      hideReady: '載入時隱藏',
      on: '開',
      off: '關',
      showReadyMessageDesc:
        '每次 API 沙盒啟動時，向 GM 密語一張附有選單、說明和設定按鈕的簡短卡片。',
      languageSwitch: '點選代碼即可切換到該語言。',
      applyScalingButton: '將縮放套用到所選標記',
      partyScaling: '隊伍縮放',
      customScaling: '自訂縮放',
      bossTools: '首領工具',
      bossPresetHint: '將預設套用到所選標記',
      reinforcements: '增援',
      duplicateSelected: '複製所選標記：',
      customDuplicate: '其他數量…',
      autoNumber: '為所選標記編號',
      layerVisibility: '圖層與可見性',
      moveToLayer: '移動到圖層：',
      tokenLayer: '標記圖層',
      gmLayer: 'GM 圖層',
      mapLayer: '地圖圖層',
      hideSelected: '隱藏所選標記',
      revealSelected: '顯示所選標記',
      revealReinforcements: '在標記圖層上顯示',
      positionSaving: '儲存位置',
      savePositions: '儲存位置',
      restorePositions: '恢復位置',
      encounterTemplates: '遭遇範本',
      saveEncounter: '儲存遭遇…',
      loadEncounter: '載入遭遇…',
      deleteEncounter: '刪除遭遇…',
      listEncounters: '列出遭遇',
      resetRecovery: '重設與恢復',
      resetSelected: '重設所選標記',
      resetPage: '重設頁面',
      resetAll: '全部重設',
      reporting: '報告',
      refreshReport: '重新整理報告',
      selectedReport: '所選標記',
      changedReport: '已變更標記',
      clearReport: '清除',
      help: '說明',
      rebuildJournals: '重建日誌',
      commandDeck: 'Command Deck',
      deckViewAll: '全部',
      deckViewScaling: '縮放',
      deckViewPositioning: '位置',
      deckViewAdmin: '管理',
      deckViewLabel: '檢視：',
      languageCode: '代碼',
      languageName: '語言',
      languageNative: '本地名稱',
      partySizeLabel: '隊伍人數：',
      hpPercentLabel: 'HP %：',
      acModLabel: 'AC 調整值：',
      load: '載入',
      delete: '刪除',
      quickActions: '快速操作',
      config: '設定',
      quickActionsDesc: '快速使用最常用的隊伍預設和首領類型。',
      partyScalingDesc:
        '立即將縮放套用到所選標記。若未選取標記，則先保留數值，供「將縮放套用到所選標記」使用。',
      customScalingDesc:
        '立即套用到所選標記。若未選取標記，則先保留數值，之後再使用「將縮放套用到所選標記」。',
      bossToolsDesc: '將角色預設套用到所選標記 — 嘍囉會降低數值，首領和傳奇會提高數值。',
      reinforcementsDesc: '在地圖上複製所選標記，並自動為重複的名稱編號。',
      layerVisibilityDesc: '在圖層之間移動所選標記，或切換玩家是否看得到它們。',
      positionSavingDesc: '記錄目前頁面上的標記位置，並可隨時恢復。',
      encounterTemplatesDesc: '將目前頁面的狀態儲存為具名範本，並在之後的遊戲中恢復。',
      resetRecoveryDesc: '將追蹤中的標記恢復為原始數值，並移除其追蹤記錄。',
      reportingDesc: '以追蹤中的標記和已套用變更的摘要更新狀態日誌。',
      configDesc: '設定哪些標記條顯示 HP 和 AC，並選擇介面語言。',
      helpDesc: '查看完整指令說明，或重建 Command Deck 和狀態日誌。',
      setHpBar1: '設定 HP 條 1',
      setHpBar2: '設定 HP 條 2',
      setAcBar2: '設定 AC 條 2',
      disableAc: '停用 AC',
      presetReference: '預設一覽',
      presetReferenceDesc:
        '每個預設會改變什麼。範例以一隻擁有 {hp} HP、AC {ac} 的怪物為準。HP 會四捨五入至最接近的整數，受傷的怪物會保留相同比例的 HP。',
      partyPresets: '隊伍預設',
      bossPresets: '首領預設',
      presetPlayers: '玩家',
      presetChanges: '變化',
      presetExample: '範例',
      presetHpSet: '設為 {hp}',
      clearBloodCount: '清除血跡 ({count})',
      clearBlood_ask: '詢問',
      clearBlood_always: '一律',
      clearBlood_off: '永不',
      clearBloodDesc:
        '重設頁面、全部重設或載入遭遇之後：詢問是否清除 Blood and Honor 的血跡、一律清除，或保留不動。',
    },
    ready: {
      body: 'Combat Encounter Director {version} 已就緒。',
      welcome:
        '感謝您安裝 Combat Encounter Director。開啟 Command Deck 日誌即可使用所有控制項，或輸入 {command} 開啟快速選單。',
      hint: '若要在每次 API 沙盒啟動時看到簡短的就緒卡片，請在設定中開啟「{setting}」。',
    },
    report: {
      summary: '摘要',
      generated: '產生時間',
      tokensOnPage: '頁面上的標記',
      trackedTokens: '追蹤中的標記',
      changed: '已變更',
      hiddenGm: '已隱藏（GM 圖層）',
      bossesLegendary: '首領／傳奇',
      minions: '嘍囉',
      noTrackedTokens: '沒有追蹤中的標記。',
      tokenCol: '標記',
      layerCol: '圖層',
      hpCol: 'HP',
      acCol: 'AC',
      presetCol: '預設',
      deleted: '[已刪除]',
      placeholder: '執行 {command} 即可填入此報告。',
      statusHandout: '狀態',
    },
    presets: {
      solo: '單人',
      duo: '雙人',
      small: '小隊伍',
      standard: '標準隊伍',
      large: '大隊伍',
      convention: '展會桌',
      massive: '超大桌',
      minion: '嘍囉',
      elite: '精英',
      boss: '首領',
      legendary: '傳奇',
    },
    chat: {
      error: '錯誤：',
      example: '例：{command}',
    },
    help: {
      scaleByPreset: '依預設縮放',
      scaleByPartySize: '依隊伍人數縮放',
      setHp: '設定 HP %',
      setAcModifier: '設定 AC 調整值',
      applyPendingScaling: '套用待定的縮放',
      bossPreset: '首領預設',
      eliteMinion: '精英 / 嘍囉',
      legendary: '傳奇',
      duplicateTokens: '複製標記',
      autonumberTokens: '為標記編號',
      moveToGmLayer: '移到 GM 圖層',
      moveToTokenLayer: '移到標記圖層',
      hideSelected: '隱藏所選標記',
      revealSelected: '顯示所選標記',
      revealById: '依 ID 顯示（也可從其他 Mod 呼叫）',
      savePositions: '儲存位置',
      restorePositions: '恢復位置',
      saveEncounter: '儲存遭遇',
      loadEncounter: '載入遭遇',
      listEncounters: '列出遭遇',
      resetSelected: '重設所選標記',
      resetPage: '重設頁面',
      resetAll: '全部重設',
      clearBlood: '清除血跡（Blood and Honor）',
      clearBloodSetting: '清除血跡設定',
      reportRefresh: '重新整理報告',
      reportChanged: '已變更標記的報告',
      config: '設定',
      setLanguage: '設定語言',
      readyMessageAtLoad: '載入時的就緒訊息',
      rebuildJournals: '重建日誌',
    },
  };

  const TRANSLATION$k = {
    titles: {
      scalingApplied: 'Škálování použito',
      scalingPresetReady: 'Předvolba škálování připravena',
      hpUpdated: 'Škálování životů aktualizováno',
      acUpdated: 'Škálování OČ aktualizováno',
      bossPreset: 'Předvolba bosse: {preset}',
      partySize: 'Velikost družiny: {size}',
      reinforcementsCreated: 'Posily vytvořeny',
      tokensNumbered: 'Tokeny očíslovány',
      layerChanged: 'Vrstva změněna',
      tokensHidden: 'Tokeny skryty',
      tokensRevealed: 'Tokeny odhaleny',
      positionsSaved: 'Pozice uloženy',
      positionsRestored: 'Pozice obnoveny',
      encounterSaved: 'Střetnutí uloženo',
      encounterLoaded: 'Střetnutí načteno',
      encounterDeleted: 'Střetnutí smazáno',
      savedEncounters: 'Uložená střetnutí',
      tokensReset: 'Tokeny resetovány',
      pageReset: 'Stránka resetována',
      allReset: 'Všechny tokeny resetovány',
      reportUpdated: 'Přehled aktualizován',
      reportCleared: 'Přehled vymazán',
      journalsRebuilt: 'Deníky znovu vytvořeny',
      deckUpdated: 'Command Deck aktualizován',
      configUpdated: 'Konfigurace aktualizována',
      currentConfig: 'Aktuální konfigurace',
      help: '{name} — Nápověda',
      bloodCleared: 'Krev odstraněna',
    },
    errors: {
      invalidOnOff: '„{value}“ není on ani off.',
      invalidOnOffHint: 'Použijte on nebo off, například {command}.',
      unknownCommand: 'Neznámý příkaz: "{sub}".',
      unknownCommandHint: 'Pro seznam příkazů napište !ced help.',
      noTokensSelected: 'Nejsou vybrány žádné tokeny. Nejprve vyberte tokeny na mapě.',
      unknownScaleAction: 'Neznámá akce škálování: „{action}“.',
      scaleActionHint: 'Platné akce: preset, party, hp, ac, apply',
      unknownPartyPreset: 'Neznámá předvolba družiny: „{preset}“.',
      partyPresetHint: 'Platné předvolby: {presets}',
      missingBossPreset: 'Chybí název předvolby bosse.',
      missingBossPresetHint: 'Platné předvolby: {presets}',
      unknownBossPreset: 'Neznámá předvolba bosse: „{preset}“.',
      unknownBossPresetHint: 'Platné předvolby: {presets}',
      unknownReinforceAction: 'Neznámá akce posil: „{action}“.',
      reinforceActionHint: 'Platné akce: duplicate, enumerate, show',
      noReinforcementsToReveal: 'Žádné nedávno vytvořené posily k odhalení.',
      noReinforcementsToRevealHint: 'Nejprve použijte !ced reinforce duplicate.',
      unknownLayer: 'Neznámá vrstva: "{layer}".',
      layerHint: 'Platné vrstvy: token, gm, map',
      unknownPositionAction: 'Neznámá akce pozice: "{action}".',
      positionActionHint: 'Platné akce: save, restore',
      unknownEncounterAction: 'Neznámá akce střetnutí: „{action}“.',
      encounterActionHint: 'Platné akce: save, load, delete, list',
      encounterNameRequired: 'Je vyžadován název střetnutí.',
      encounterNameRequiredHint: 'Příklad: !ced encounter save goblin-ambush',
      encounterNotFound: 'Střetnutí „{name}“ nebylo nalezeno.',
      encounterNotFoundHint: 'Uložená střetnutí zobrazíte pomocí !ced encounter list.',
      unknownResetScope: 'Neznámý rozsah resetování: "{scope}".',
      resetScopeHint: 'Platné rozsahy: selected, page, all',
      unknownReportAction: 'Neznámá akce přehledu: „{action}“.',
      reportActionHint: 'Platné akce: refresh, selected, changed, clear',
      unknownJournalAction: 'Neznámá akce deníku: "{action}".',
      journalActionHint: 'Platné akce: rebuild',
      unknownDeckView: 'Neznámý pohled Command Decku: „{view}“.',
      deckViewHint: 'Platná zobrazení: all, scaling, positioning, admin',
      unknownConfigKey: 'Neznámý konfigurační klíč: "{key}".',
      configKeyHint: 'Platná nastavení: hp-bar, ac-bar, clear-blood, language, ready-message',
      invalidHpBar: 'Neplatný ukazatel životů: „{value}“.',
      invalidHpBarHint: 'Platné možnosti: {options}',
      invalidAcBar: 'Neplatný ukazatel OČ: „{value}“.',
      invalidAcBarHint: 'Platné možnosti: {options}',
      invalidLanguage: 'Neplatný jazyk: "{value}".',
      invalidLanguageHint: 'Podporováno: {locales}',
      invalidPartySize: 'Velikost družiny musí být číslo mezi 1 a 30 (zadáno „{value}“).',
      invalidHpPercent: 'Procento životů musí být mezi 1 a 1000 (zadáno „{value}“). Příklad: 150',
      invalidAcModifier: 'Modifikátor OČ musí být mezi -10 a +10 (zadáno „{value}“). Příklad: +2',
      damageScalingRemoved:
        'Škálování poškození bylo ve verzi 1.0.2 odstraněno, protože na tokenu nikdy nic nezměnilo. Předvolby nyní škálují pouze životy a OČ; pokud chcete, aby tvor zasahoval silněji, upravte si hody na poškození sami.',
      invalidDuplicateCount: 'Počet kopií musí být mezi 1 a 50 (zadáno „{value}“). Příklad: 3',
      invalidEncounterName:
        'Neplatný název střetnutí: „{name}“. Názvy mohou obsahovat písmena, číslice, mezery, pomlčky a podtržítka (max. 64 znaků).',
      invalidEncounterNameHint: 'Příklad: !ced encounter save goblin-ambush',
      duplicateBurstLimit:
        'Tím by vzniklo {requested} tokenů, což překračuje limit {limit}. Vyberte méně tokenů nebo použijte menší počet.',
      unexpectedError: 'Došlo k neočekávané chybě: {message}',
      unexpectedErrorHint: 'Podrobnosti najdete v konzole API.',
      unknownBloodAction: 'Neznámá akce pro krev: "{action}".',
      bloodActionHint: 'Platné akce: clear page, clear all',
      bloodNotInstalled: 'Mod Blood and Honor není nainstalován.',
      invalidClearBlood: 'Neplatné nastavení krve: "{value}".',
      invalidClearBloodHint: 'Platné možnosti: {options}',
      directorConflict:
        'Jiný Mod také používá {legacy}, takže na něj Combat Encounter Director už nereaguje. Upravte svá makra na {command}.',
    },
    confirm: {
      scalingPresetPending: 'Vyberte tokeny a poté klikněte na Použít škálování na vybrané.',
      journalsRebuilt: 'Command Deck a stavový deník byly znovu vytvořeny.',
      deckUpdated: 'Command Deck byl znovu vytvořen s pohledem {view}.',
      reportCleared: 'Přehled vymazán.',
      scriptReadyHint: 'Ovládací panel najdete v deníku {handout}.',
      langSet: 'Jazyk nastaven na {locale}.',
    },
    labels: {
      showReadyMessage: 'Zobrazit zprávu o připravenosti při načtení',
      preset: 'Předvolba',
      nearestPreset: 'Nejbližší předvolba',
      hp: 'Životy',
      ac: 'OČ',
      acModifier: 'Modifikátor OČ',
      appliedTo: 'Aplikováno na',
      copiesPerToken: 'Počet kopií na token',
      totalCreated: 'Celkem vytvořeno',
      renamed: 'Přejmenováno',
      layer: 'Vrstva',
      moved: 'Přesunuto',
      hidden: 'Skryto',
      revealed: 'Odhaleno',
      saved: 'Uloženo',
      restored: 'Obnoveno',
      noSavedPosition: 'Žádná uložená pozice',
      tokensCaptured: 'Zaznamenané tokeny',
      loaded: 'Načteno',
      missingTokens: 'Chybějící tokeny',
      reset: 'Resetováno',
      notTracked: 'Nesledováno',
      tokensInReport: 'Tokeny v přehledu',
      selectedTokensInReport: 'Vybrané tokeny v přehledu',
      changedTokensInReport: 'Změněné tokeny v přehledu',
      hpBar: 'Ukazatel životů',
      acBar: 'Ukazatel OČ',
      language: 'Jazyk',
      noEncountersSaved: 'Zatím nejsou uložena žádná střetnutí.',
      name: 'Název',
      deleted: 'Smazáno',
      duplicateFailed: 'Nezkopírováno',
      duplicateFailedHint:
        'Obrázek není v knihovně Roll20 – přidejte ho do své knihovny nebo nastavte obrázek tokenu ručně.',
      bloodRemoved: 'Krev odstraněna',
      clearBlood: 'Odstranit krev',
      hpSetTo: 'Nastaveny na {hp}',
    },
    ui: {
      menu: 'Nabídka',
      settings: 'Nastavení',
      hideReady: 'Skrýt při načtení',
      on: 'Zapnuto',
      off: 'Vypnuto',
      showReadyMessageDesc:
        'Při každém spuštění sandboxu API pošle PJ šeptem krátkou kartu s tlačítky Nabídka, Nápověda a Nastavení.',
      languageSwitch: 'Kliknutím na kód přepnete na daný jazyk.',
      applyScalingButton: 'Použít škálování na vybrané',
      partyScaling: 'Škálování pro družinu',
      customScaling: 'Vlastní škálování',
      bossTools: 'Nástroje pro bosse',
      bossPresetHint: 'Použít předvolbu na vybrané tokeny',
      reinforcements: 'Posily',
      duplicateSelected: 'Kopírovat vybrané:',
      customDuplicate: 'Jiný počet…',
      autoNumber: 'Očíslovat vybrané',
      layerVisibility: 'Vrstva a viditelnost',
      moveToLayer: 'Přesunout do vrstvy:',
      tokenLayer: 'Vrstva tokenů',
      gmLayer: 'Vrstva PJ',
      mapLayer: 'Vrstva mapy',
      hideSelected: 'Skrýt vybrané',
      revealSelected: 'Odhalit vybrané',
      revealReinforcements: 'Odhalit na vrstvě tokenů',
      positionSaving: 'Ukládání pozic',
      savePositions: 'Uložit pozice',
      restorePositions: 'Obnovit pozice',
      encounterTemplates: 'Šablony střetnutí',
      saveEncounter: 'Uložit střetnutí…',
      loadEncounter: 'Načíst střetnutí…',
      deleteEncounter: 'Smazat střetnutí…',
      listEncounters: 'Zobrazit střetnutí',
      resetRecovery: 'Reset a obnovení',
      resetSelected: 'Resetovat vybrané',
      resetPage: 'Resetovat stránku',
      resetAll: 'Resetovat vše',
      reporting: 'Přehled',
      refreshReport: 'Aktualizovat přehled',
      selectedReport: 'Vybrané',
      changedReport: 'Změněné',
      clearReport: 'Vymazat',
      help: 'Nápověda',
      rebuildJournals: 'Znovu vytvořit deníky',
      commandDeck: 'Command Deck',
      deckViewAll: 'Vše',
      deckViewScaling: 'Škálování',
      deckViewPositioning: 'Pozice',
      deckViewAdmin: 'Správa',
      deckViewLabel: 'Pohled:',
      languageCode: 'Kód',
      languageName: 'Jazyk',
      languageNative: 'Vlastní název',
      partySizeLabel: 'Velikost družiny:',
      hpPercentLabel: 'Životy %:',
      acModLabel: 'Modifikátor OČ:',
      load: 'Načíst',
      delete: 'Smazat',
      quickActions: 'Rychlé akce',
      config: 'Konfigurace',
      quickActionsDesc: 'Rychlý přístup k nejpoužívanějším předvolbám družiny a typům bossů.',
      partyScalingDesc:
        'Okamžitě použije škálování na vybrané tokeny. Bez výběru si hodnoty připraví pro Použít škálování na vybrané.',
      customScalingDesc:
        'Platí okamžitě pro vybrané tokeny. Nejsou-li žádné vybrány, hodnoty se připraví; pak klikněte na Použít škálování na vybrané.',
      bossToolsDesc:
        'Použijte předvolby rolí na vybrané tokeny – Přisluhovač snižuje statistiky, Boss a Legendární je zvyšují.',
      reinforcementsDesc:
        'Zkopíruje vybrané tokeny na mapě a automaticky očísluje opakované názvy.',
      layerVisibilityDesc:
        'Přesouvejte vybrané tokeny mezi vrstvami nebo přepínejte jejich viditelnost pro hráče.',
      positionSavingDesc: 'Uložte si pozice tokenů na aktuální stránce a kdykoli je obnovte.',
      encounterTemplatesDesc:
        'Uložte aktuální stav stránky jako pojmenovanou šablonu a obnovte ji v příštích sezeních.',
      resetRecoveryDesc: 'Vraťte sledovaným tokenům původní statistiky a odstraňte jejich záznamy.',
      reportingDesc: 'Aktualizujte stavový deník souhrnem sledovaných tokenů a použitých změn.',
      configDesc: 'Nastavte, které ukazatele tokenu sledují životy a OČ, a vyberte jazyk rozhraní.',
      helpDesc:
        'Prohlédněte si úplný přehled příkazů nebo znovu vytvořte Command Deck a stavový deník.',
      setHpBar1: 'Životy: ukazatel 1',
      setHpBar2: 'Životy: ukazatel 2',
      setAcBar2: 'OČ: ukazatel 2',
      disableAc: 'Vypnout OČ',
      presetReference: 'Přehled předvoleb',
      presetReferenceDesc:
        'Co každá předvolba mění. Příklady jsou pro nestvůru s {hp} životy a OČ {ac}. Životy se zaokrouhlují na nejbližší celé číslo a zraněná nestvůra si ponechá stejný podíl svých životů.',
      partyPresets: 'Předvolby družiny',
      bossPresets: 'Předvolby bossů',
      presetPlayers: 'Hráči',
      presetChanges: 'Změny',
      presetExample: 'Příklad',
      presetHpSet: 'nastaveny na {hp}',
      clearBloodCount: 'Odstranit krev ({count})',
      clearBlood_ask: 'Zeptat se',
      clearBlood_always: 'Vždy',
      clearBlood_off: 'Nikdy',
      clearBloodDesc:
        'Po resetu stránky, úplném resetu nebo načtení střetnutí: nabídnout odstranění krve z Blood and Honor, vždy ji odstranit, nebo ji ponechat.',
    },
    ready: {
      body: 'Combat Encounter Director {version} je připraven.',
      welcome:
        'Děkujeme za instalaci Combat Encounter Director. Všechny ovládací prvky najdete v deníku Command Deck, nebo napište {command} pro rychlou nabídku.',
      hint: 'Chcete-li při každém spuštění sandboxu API vidět krátkou kartu připravenosti, zapněte v Nastavení „{setting}“.',
    },
    report: {
      summary: 'Shrnutí',
      generated: 'Vytvořeno',
      tokensOnPage: 'Tokeny na stránce',
      trackedTokens: 'Sledované tokeny',
      changed: 'Změněno',
      hiddenGm: 'Skryto (vrstva PJ)',
      bossesLegendary: 'Bossové / Legendární',
      minions: 'Přisluhovači',
      noTrackedTokens: 'Žádné sledované tokeny.',
      tokenCol: 'Token',
      layerCol: 'Vrstva',
      hpCol: 'Životy',
      acCol: 'OČ',
      presetCol: 'Předvolba',
      deleted: '[smazáno]',
      placeholder: 'Spusťte {command} a přehled se vyplní.',
      statusHandout: 'Stav',
    },
    presets: {
      solo: 'Sólo',
      duo: 'Duo',
      small: 'Malá družina',
      standard: 'Běžná družina',
      large: 'Velká družina',
      convention: 'Stůl na conu',
      massive: 'Obří stůl',
      minion: 'Přisluhovač',
      elite: 'Elita',
      boss: 'Boss',
      legendary: 'Legendární',
    },
    chat: {
      error: 'Chyba:',
      example: 'Příklad: {command}',
    },
    help: {
      scaleByPreset: 'Škálovat podle předvolby',
      scaleByPartySize: 'Škálovat podle velikosti družiny',
      setHp: 'Nastavit životy v %',
      setAcModifier: 'Nastavit modifikátor OČ',
      applyPendingScaling: 'Použít čekající škálování',
      bossPreset: 'Předvolba bosse',
      eliteMinion: 'Elita / Přisluhovač',
      legendary: 'Legendární',
      duplicateTokens: 'Duplikovat tokeny',
      autonumberTokens: 'Očíslovat tokeny',
      moveToGmLayer: 'Přesunout do vrstvy PJ',
      moveToTokenLayer: 'Přesunout do vrstvy tokenů',
      hideSelected: 'Skrýt vybrané',
      revealSelected: 'Odhalit vybrané',
      revealById: 'Odhalit podle ID (i z jiných Modů)',
      savePositions: 'Uložit pozice',
      restorePositions: 'Obnovit pozice',
      saveEncounter: 'Uložit střetnutí',
      loadEncounter: 'Načíst střetnutí',
      listEncounters: 'Zobrazit střetnutí',
      resetSelected: 'Resetovat vybrané',
      resetPage: 'Resetovat stránku',
      resetAll: 'Resetovat vše',
      clearBlood: 'Odstranit krev (Blood and Honor)',
      clearBloodSetting: 'Nastavení odstranění krve',
      reportRefresh: 'Aktualizovat přehled',
      reportChanged: 'Přehled změněných tokenů',
      config: 'Nastavení',
      setLanguage: 'Nastavit jazyk',
      readyMessageAtLoad: 'Zpráva o připravenosti při načtení',
      rebuildJournals: 'Znovu vytvořit deníky',
    },
  };

  const TRANSLATION$j = {
    titles: {
      scalingApplied: 'Skalering anvendt',
      scalingPresetReady: 'Skaleringsforudindstilling klar',
      hpUpdated: 'LP-skalering opdateret',
      acUpdated: 'RK-skalering opdateret',
      bossPreset: 'Boss-forudindstilling: {preset}',
      partySize: 'Gruppestørrelse: {size}',
      reinforcementsCreated: 'Forstærkninger oprettet',
      tokensNumbered: 'Tokens nummereret',
      layerChanged: 'Lag ændret',
      tokensHidden: 'Tokens skjult',
      tokensRevealed: 'Tokens afsløret',
      positionsSaved: 'Positioner gemt',
      positionsRestored: 'Positioner gendannet',
      encounterSaved: 'Encounter gemt',
      encounterLoaded: 'Encounter indlæst',
      encounterDeleted: 'Encounter slettet',
      savedEncounters: 'Gemte encounters',
      tokensReset: 'Tokens nulstillet',
      pageReset: 'Side nulstillet',
      allReset: 'Alle tokens nulstillet',
      reportUpdated: 'Rapport opdateret',
      reportCleared: 'Rapport ryddet',
      journalsRebuilt: 'Journaler genopbygget',
      deckUpdated: 'Command Deck opdateret',
      configUpdated: 'Konfiguration opdateret',
      currentConfig: 'Aktuel konfiguration',
      help: '{name} — Hjælp',
      bloodCleared: 'Blod fjernet',
    },
    errors: {
      invalidOnOff: '"{value}" er hverken on eller off.',
      invalidOnOffHint: 'Brug on eller off, for eksempel {command}.',
      unknownCommand: 'Ukendt kommando: "{sub}".',
      unknownCommandHint: 'Skriv !ced help for at få en liste over kommandoer.',
      noTokensSelected: 'Ingen tokens valgt. Vælg tokens på kortet først.',
      unknownScaleAction: 'Ukendt skaleringshandling: "{action}".',
      scaleActionHint: 'Gyldige handlinger: preset, party, hp, ac, apply',
      unknownPartyPreset: 'Ukendt gruppe-forudindstilling: "{preset}".',
      partyPresetHint: 'Gyldige forudindstillinger: {presets}',
      missingBossPreset: 'Navnet på boss-forudindstillingen mangler.',
      missingBossPresetHint: 'Gyldige forudindstillinger: {presets}',
      unknownBossPreset: 'Ukendt boss-forudindstilling: "{preset}".',
      unknownBossPresetHint: 'Gyldige forudindstillinger: {presets}',
      unknownReinforceAction: 'Ukendt forstærkningshandling: "{action}".',
      reinforceActionHint: 'Gyldige handlinger: duplicate, enumerate, show',
      noReinforcementsToReveal: 'Ingen nylige forstærkninger at afsløre.',
      noReinforcementsToRevealHint: 'Brug !ced reinforce duplicate først.',
      unknownLayer: 'Ukendt lag: "{layer}".',
      layerHint: 'Gyldige lag: token, gm, map',
      unknownPositionAction: 'Ukendt positionshandling: "{action}".',
      positionActionHint: 'Gyldige handlinger: save, restore',
      unknownEncounterAction: 'Ukendt encounterhandling: "{action}".',
      encounterActionHint: 'Gyldige handlinger: save, load, delete, list',
      encounterNameRequired: 'Navn på encounteren påkrævet.',
      encounterNameRequiredHint: 'Eksempel: !ced encounter save goblin-ambush',
      encounterNotFound: 'Encounteren "{name}" blev ikke fundet.',
      encounterNotFoundHint: 'Brug !ced encounter list for at se gemte encounters.',
      unknownResetScope: 'Ukendt nulstillingsomfang: "{scope}".',
      resetScopeHint: 'Gyldige områder: selected, page, all',
      unknownReportAction: 'Ukendt rapporthandling: "{action}".',
      reportActionHint: 'Gyldige handlinger: refresh, selected, changed, clear',
      unknownJournalAction: 'Ukendt journalhandling: "{action}".',
      journalActionHint: 'Gyldige handlinger: rebuild',
      unknownDeckView: 'Ukendt Command Deck-visning: "{view}".',
      deckViewHint: 'Gyldige visninger: all, scaling, positioning, admin',
      unknownConfigKey: 'Ukendt konfigurationsnøgle: "{key}".',
      configKeyHint: 'Gyldige indstillinger: hp-bar, ac-bar, clear-blood, language, ready-message',
      invalidHpBar: 'Ugyldig LP-bjælke: "{value}".',
      invalidHpBarHint: 'Gyldige muligheder: {options}',
      invalidAcBar: 'Ugyldig RK-bjælke: "{value}".',
      invalidAcBarHint: 'Gyldige muligheder: {options}',
      invalidLanguage: 'Ugyldigt sprog: "{value}".',
      invalidLanguageHint: 'Understøttet: {locales}',
      invalidPartySize: 'Gruppestørrelsen skal være et tal mellem 1 og 30 (fik "{value}").',
      invalidHpPercent: 'LP-procenten skal være mellem 1 og 1000 (fik "{value}"). Eksempel: 150',
      invalidAcModifier: 'RK-modifikator skal være mellem -10 og +10 (fik "{value}"). Eksempel: +2',
      damageScalingRemoved:
        'Skadeskalering blev fjernet i version 1.0.2, fordi den aldrig ændrede noget på tokenet. Forudindstillinger skalerer nu kun LP og RK; juster selv skadeslag, hvis du vil have et væsen til at slå hårdere.',
      invalidDuplicateCount:
        'Antallet af kopier skal være mellem 1 og 50 (fik "{value}"). Eksempel: 3',
      invalidEncounterName:
        'Ugyldigt encounternavn: "{name}". Navne kan indeholde bogstaver, cifre, mellemrum, bindestreger og understregninger (maks. 64 tegn).',
      invalidEncounterNameHint: 'Eksempel: !ced encounter save goblin-ambush',
      duplicateBurstLimit:
        'Handlingen ville oprette {requested} tokens og overskride grænsen på {limit}. Vælg færre tokens, eller brug et mindre antal.',
      unexpectedError: 'Der opstod en uventet fejl: {message}',
      unexpectedErrorHint: 'Se detaljer i API-konsollen.',
      unknownBloodAction: 'Ukendt blodhandling: "{action}".',
      bloodActionHint: 'Gyldige handlinger: clear page, clear all',
      bloodNotInstalled: 'Blood and Honor-modden er ikke installeret.',
      invalidClearBlood: 'Ugyldig blodindstilling: "{value}".',
      invalidClearBloodHint: 'Gyldige muligheder: {options}',
      directorConflict:
        'En anden Mod bruger også {legacy}, så Combat Encounter Director svarer ikke længere på den. Ret dine makroer til {command}.',
    },
    confirm: {
      scalingPresetPending: 'Vælg tokens, og klik derefter på Anvend skalering på valgte.',
      journalsRebuilt: 'Command Deck og statusjournalen er blevet gendannet.',
      deckUpdated: 'Command Deck er blevet gendannet med visningen {view}.',
      reportCleared: 'Rapport ryddet.',
      scriptReadyHint: 'Åbn journalen {handout} for at få kontrolpanelet.',
      langSet: 'Sproget er indstillet til {locale}.',
    },
    labels: {
      showReadyMessage: 'Vis klar-beskeden ved indlæsning',
      preset: 'Forudindstilling',
      nearestPreset: 'Nærmeste forudindstilling',
      hp: 'LP',
      ac: 'RK',
      acModifier: 'RK-modifikator',
      appliedTo: 'Anvendt på',
      copiesPerToken: 'Kopier pr. token',
      totalCreated: 'Oprettet i alt',
      renamed: 'Omdøbt',
      layer: 'Lag',
      moved: 'Flyttet',
      hidden: 'Skjult',
      revealed: 'Afsløret',
      saved: 'Gemt',
      restored: 'Gendannet',
      noSavedPosition: 'Ingen gemt position',
      tokensCaptured: 'Registrerede tokens',
      loaded: 'Indlæst',
      missingTokens: 'Manglende tokens',
      reset: 'Nulstillet',
      notTracked: 'Ikke sporet',
      tokensInReport: 'Tokens i rapporten',
      selectedTokensInReport: 'Valgte tokens i rapporten',
      changedTokensInReport: 'Ændrede tokens i rapporten',
      hpBar: 'LP-bjælke',
      acBar: 'RK-bjælke',
      language: 'Sprog',
      noEncountersSaved: 'Ingen encounters gemt endnu.',
      name: 'Navn',
      deleted: 'Slettet',
      duplicateFailed: 'Ikke duplikeret',
      duplicateFailedHint:
        'Billedet findes ikke i Roll20-biblioteket — føj det til dit bibliotek, eller vælg tokenbilledet manuelt.',
      bloodRemoved: 'Blod fjernet',
      clearBlood: 'Fjern blod',
      hpSetTo: 'Sat til {hp}',
    },
    ui: {
      menu: 'Menu',
      settings: 'Indstillinger',
      hideReady: 'Skjul ved indlæsning',
      on: 'Til',
      off: 'Fra',
      showReadyMessageDesc:
        'Hvisker et lille kort med knapperne Menu, Hjælp og Indstillinger til GM, hver gang API-sandkassen starter.',
      languageSwitch: 'Klik på en kode for at skifte til det sprog.',
      applyScalingButton: 'Anvend skalering på valgte',
      partyScaling: 'Gruppeskalering',
      customScaling: 'Tilpasset skalering',
      bossTools: 'Boss-værktøjer',
      bossPresetHint: 'Anvend forudindstilling på valgte tokens',
      reinforcements: 'Forstærkninger',
      duplicateSelected: 'Dupliker valgte:',
      customDuplicate: 'Andet antal…',
      autoNumber: 'Nummerér valgte',
      layerVisibility: 'Lag og synlighed',
      moveToLayer: 'Flyt til lag:',
      tokenLayer: 'Tokenlag',
      gmLayer: 'GM-lag',
      mapLayer: 'Kortlag',
      hideSelected: 'Skjul valgte',
      revealSelected: 'Afslør valgte',
      revealReinforcements: 'Afslør på tokenlaget',
      positionSaving: 'Gem positioner',
      savePositions: 'Gem positioner',
      restorePositions: 'Gendan positioner',
      encounterTemplates: 'Encounterskabeloner',
      saveEncounter: 'Gem encounter…',
      loadEncounter: 'Indlæs encounter…',
      deleteEncounter: 'Slet encounter…',
      listEncounters: 'Vis encounters',
      resetRecovery: 'Nulstilling og gendannelse',
      resetSelected: 'Nulstil valgte',
      resetPage: 'Nulstil side',
      resetAll: 'Nulstil alle',
      reporting: 'Rapport',
      refreshReport: 'Opdater rapport',
      selectedReport: 'Valgte',
      changedReport: 'Ændrede',
      clearReport: 'Ryd',
      help: 'Hjælp',
      rebuildJournals: 'Genopbyg journaler',
      commandDeck: 'Command Deck',
      deckViewAll: 'Alle',
      deckViewScaling: 'Skalering',
      deckViewPositioning: 'Positionering',
      deckViewAdmin: 'Administration',
      deckViewLabel: 'Visning:',
      languageCode: 'Kode',
      languageName: 'Sprog',
      languageNative: 'Eget navn',
      partySizeLabel: 'Gruppestørrelse:',
      hpPercentLabel: 'LP %:',
      acModLabel: 'RK-modifikator:',
      load: 'Indlæs',
      delete: 'Slet',
      quickActions: 'Hurtige handlinger',
      config: 'Konfiguration',
      quickActionsDesc: 'Hurtig adgang til de mest brugte gruppe-forudindstillinger og bosstyper.',
      partyScalingDesc:
        'Anvender straks skalering på valgte tokens. Uden valg gøres værdierne klar til Anvend skalering på valgte.',
      customScalingDesc:
        'Anvendes straks på valgte tokens. Er ingen tokens valgt, gøres værdierne klar; brug derefter Anvend skalering på valgte.',
      bossToolsDesc:
        'Anvend rolleforudindstillinger på valgte tokens — Minion sænker værdierne, Boss og Legendarisk øger dem.',
      reinforcementsDesc:
        'Dupliker valgte tokens på kortet, og nummerér gentagne tokennavne automatisk.',
      layerVisibilityDesc:
        'Flyt valgte tokens mellem lag, eller skift deres synlighed for spillere.',
      positionSavingDesc: 'Gem tokenpositioner på den aktuelle side, og gendan dem når som helst.',
      encounterTemplatesDesc:
        'Gem sidens aktuelle tilstand som en navngivet skabelon, og gendan den i senere sessioner.',
      resetRecoveryDesc:
        'Gendan sporede tokens til deres oprindelige værdier, og fjern deres sporingsdata.',
      reportingDesc:
        'Opdater statusjournalen med en oversigt over sporede tokens og anvendte ændringer.',
      configDesc: 'Vælg, hvilke tokenbjælker der viser LP og RK, og vælg sproget i brugerfladen.',
      helpDesc: 'Se hele kommandooversigten, eller genopbyg Command Deck og statusjournalen.',
      setHpBar1: 'Indstil LP-bjælke 1',
      setHpBar2: 'Indstil LP-bjælke 2',
      setAcBar2: 'Indstil RK-bjælke 2',
      disableAc: 'Deaktiver RK',
      presetReference: 'Oversigt over forudindstillinger',
      presetReferenceDesc:
        'Hvad hver forudindstilling ændrer. Eksemplerne er for et monster med {hp} LP og RK {ac}. LP afrundes til nærmeste hele tal, og et såret monster beholder den samme andel af sine LP.',
      partyPresets: 'Gruppe-forudindstillinger',
      bossPresets: 'Boss-forudindstillinger',
      presetPlayers: 'Spillere',
      presetChanges: 'Ændringer',
      presetExample: 'Eksempel',
      presetHpSet: 'sat til {hp}',
      clearBloodCount: 'Fjern blod ({count})',
      clearBlood_ask: 'Spørg',
      clearBlood_always: 'Altid',
      clearBlood_off: 'Aldrig',
      clearBloodDesc:
        'Efter nulstilling af en side, fuld nulstilling eller indlæsning af en encounter: tilbyd at fjerne blod fra Blood and Honor, fjern det altid, eller lad det være.',
    },
    ready: {
      body: 'Combat Encounter Director {version} er klar.',
      welcome:
        'Tak, fordi du installerede Combat Encounter Director. Åbn journalen Command Deck for at få alle knapper, eller skriv {command} for hurtigmenuen.',
      hint: 'Slå "{setting}" til under Indstillinger for at se et kort klar-kort, hver gang API-sandkassen starter.',
    },
    report: {
      summary: 'Oversigt',
      generated: 'Genereret',
      tokensOnPage: 'Tokens på siden',
      trackedTokens: 'Sporede tokens',
      changed: 'Ændret',
      hiddenGm: 'Skjult (GM-lag)',
      bossesLegendary: 'Bosser / Legendariske',
      minions: 'Minions',
      noTrackedTokens: 'Ingen sporede tokens.',
      tokenCol: 'Token',
      layerCol: 'Lag',
      hpCol: 'LP',
      acCol: 'RK',
      presetCol: 'Forudindstilling',
      deleted: '[slettet]',
      placeholder: 'Kør {command} for at udfylde rapporten.',
      statusHandout: 'Status',
    },
    presets: {
      solo: 'Solo',
      duo: 'Duo',
      small: 'Lille gruppe',
      standard: 'Standardgruppe',
      large: 'Stor gruppe',
      convention: 'Conventionbord',
      massive: 'Kæmpebord',
      minion: 'Minion',
      elite: 'Elite',
      boss: 'Boss',
      legendary: 'Legendarisk',
    },
    chat: {
      error: 'Fejl:',
      example: 'Eksempel: {command}',
    },
    help: {
      scaleByPreset: 'Skalér efter forudindstilling',
      scaleByPartySize: 'Skalér efter gruppestørrelse',
      setHp: 'Angiv LP i %',
      setAcModifier: 'Angiv RK-modifikator',
      applyPendingScaling: 'Anvend ventende skalering',
      bossPreset: 'Bossforudindstilling',
      eliteMinion: 'Elite / Minion',
      legendary: 'Legendarisk',
      duplicateTokens: 'Duplikér tokens',
      autonumberTokens: 'Nummerér tokens',
      moveToGmLayer: 'Flyt til GM-laget',
      moveToTokenLayer: 'Flyt til tokenlaget',
      hideSelected: 'Skjul valgte',
      revealSelected: 'Afslør valgte',
      revealById: 'Afslør via ID (også fra Mods)',
      savePositions: 'Gem positioner',
      restorePositions: 'Gendan positioner',
      saveEncounter: 'Gem encounter',
      loadEncounter: 'Indlæs encounter',
      listEncounters: 'Vis encounters',
      resetSelected: 'Nulstil valgte',
      resetPage: 'Nulstil side',
      resetAll: 'Nulstil alle',
      clearBlood: 'Fjern blod (Blood and Honor)',
      clearBloodSetting: 'Indstilling for at fjerne blod',
      reportRefresh: 'Opdater rapport',
      reportChanged: 'Rapport over ændrede tokens',
      config: 'Indstillinger',
      setLanguage: 'Angiv sprog',
      readyMessageAtLoad: 'Klar-besked ved indlæsning',
      rebuildJournals: 'Genopbyg journaler',
    },
  };

  const TRANSLATION$i = {
    titles: {
      scalingApplied: 'Schaling toegepast',
      scalingPresetReady: 'Schalingsvoorinstelling gereed',
      hpUpdated: 'LP-schaling bijgewerkt',
      acUpdated: 'PK-schaling bijgewerkt',
      bossPreset: 'Boss-voorinstelling: {preset}',
      partySize: 'Groepsgrootte: {size}',
      reinforcementsCreated: 'Versterkingen gemaakt',
      tokensNumbered: 'Tokens genummerd',
      layerChanged: 'Laag gewijzigd',
      tokensHidden: 'Tokens verborgen',
      tokensRevealed: 'Tokens onthuld',
      positionsSaved: 'Posities opgeslagen',
      positionsRestored: 'Posities hersteld',
      encounterSaved: 'Encounter opgeslagen',
      encounterLoaded: 'Encounter geladen',
      encounterDeleted: 'Encounter verwijderd',
      savedEncounters: 'Opgeslagen encounters',
      tokensReset: 'Tokens teruggezet',
      pageReset: 'Pagina teruggezet',
      allReset: 'Alle tokens teruggezet',
      reportUpdated: 'Rapport bijgewerkt',
      reportCleared: 'Rapport gewist',
      journalsRebuilt: 'Handouts opnieuw opgebouwd',
      deckUpdated: 'Command Deck bijgewerkt',
      configUpdated: 'Configuratie bijgewerkt',
      currentConfig: 'Huidige configuratie',
      help: '{name} — Hulp',
      bloodCleared: 'Bloed verwijderd',
    },
    errors: {
      invalidOnOff: '"{value}" is geen on of off.',
      invalidOnOffHint: 'Gebruik on of off, bijvoorbeeld {command}.',
      unknownCommand: 'Onbekend commando: "{sub}".',
      unknownCommandHint: "Typ !ced help voor een lijst met commando's.",
      noTokensSelected: 'Geen tokens geselecteerd. Selecteer eerst tokens op de kaart.',
      unknownScaleAction: 'Onbekende schaalactie: "{action}".',
      scaleActionHint: 'Geldige acties: preset, party, hp, ac, apply',
      unknownPartyPreset: 'Onbekende groepsvoorinstelling: "{preset}".',
      partyPresetHint: 'Geldige voorinstellingen: {presets}',
      missingBossPreset: 'Naam van de boss-voorinstelling ontbreekt.',
      missingBossPresetHint: 'Geldige voorinstellingen: {presets}',
      unknownBossPreset: 'Onbekende boss-voorinstelling: "{preset}".',
      unknownBossPresetHint: 'Geldige voorinstellingen: {presets}',
      unknownReinforceAction: 'Onbekende versterkingsactie: "{action}".',
      reinforceActionHint: 'Geldige acties: duplicate, enumerate, show',
      noReinforcementsToReveal: 'Geen recente versterkingen te onthullen.',
      noReinforcementsToRevealHint: 'Gebruik eerst !ced reinforce duplicate.',
      unknownLayer: 'Onbekende laag: "{layer}".',
      layerHint: 'Geldige lagen: token, gm, map',
      unknownPositionAction: 'Onbekende positieactie: "{action}".',
      positionActionHint: 'Geldige acties: save, restore',
      unknownEncounterAction: 'Onbekende encounteractie: "{action}".',
      encounterActionHint: 'Geldige acties: save, load, delete, list',
      encounterNameRequired: 'Naam van de encounter vereist.',
      encounterNameRequiredHint: 'Voorbeeld: !ced encounter save goblin-ambush',
      encounterNotFound: 'Encounter "{name}" niet gevonden.',
      encounterNotFoundHint: 'Gebruik !ced encounter list om opgeslagen encounters te bekijken.',
      unknownResetScope: 'Onbekend terugzetbereik: "{scope}".',
      resetScopeHint: 'Geldige bereiken: selected, page, all',
      unknownReportAction: 'Onbekende rapportactie: "{action}".',
      reportActionHint: 'Geldige acties: refresh, selected, changed, clear',
      unknownJournalAction: 'Onbekende handoutactie: "{action}".',
      journalActionHint: 'Geldige acties: rebuild',
      unknownDeckView: 'Onbekende deckweergave: "{view}".',
      deckViewHint: 'Geldige weergaven: all, scaling, positioning, admin',
      unknownConfigKey: 'Onbekende configuratiesleutel: "{key}".',
      configKeyHint: 'Geldige instellingen: hp-bar, ac-bar, clear-blood, language, ready-message',
      invalidHpBar: 'Ongeldige LP-balk: "{value}".',
      invalidHpBarHint: 'Geldige opties: {options}',
      invalidAcBar: 'Ongeldige PK-balk: "{value}".',
      invalidAcBarHint: 'Geldige opties: {options}',
      invalidLanguage: 'Ongeldige taal: "{value}".',
      invalidLanguageHint: 'Ondersteund: {locales}',
      invalidPartySize:
        'De groepsgrootte moet een getal tussen 1 en 30 zijn (ingevoerd: "{value}").',
      invalidHpPercent:
        'Het LP-percentage moet tussen 1 en 1000 liggen (ingevoerd: "{value}"). Voorbeeld: 150',
      invalidAcModifier:
        'De PK-modificator moet tussen -10 en +10 liggen (ingevoerd: "{value}"). Voorbeeld: +2',
      damageScalingRemoved:
        'Schaling van schade is in versie 1.0.2 verwijderd omdat het nooit iets aan het token veranderde. Voorinstellingen schalen nu alleen LP en PK; pas de schadeworpen zelf aan als je wilt dat een wezen harder slaat.',
      invalidDuplicateCount:
        'Het aantal kopieën moet tussen 1 en 50 liggen (ingevoerd: "{value}"). Voorbeeld: 3',
      invalidEncounterName:
        'Ongeldige encounternaam: "{name}". Namen mogen letters, cijfers, spaties, koppeltekens en onderstrepingstekens bevatten (max. 64 tekens).',
      invalidEncounterNameHint: 'Voorbeeld: !ced encounter save goblin-ambush',
      duplicateBurstLimit:
        'Deze actie zou {requested} tokens maken, meer dan de limiet van {limit}. Selecteer minder tokens of gebruik een kleiner aantal.',
      unexpectedError: 'Er is een onverwachte fout opgetreden: {message}',
      unexpectedErrorHint: 'Controleer de API-console voor meer informatie.',
      unknownBloodAction: 'Onbekende bloedactie: "{action}".',
      bloodActionHint: 'Geldige acties: clear page, clear all',
      bloodNotInstalled: 'De Mod Blood and Honor is niet geïnstalleerd.',
      invalidClearBlood: 'Ongeldige bloedinstelling: "{value}".',
      invalidClearBloodHint: 'Geldige opties: {options}',
      directorConflict:
        "Een andere Mod gebruikt ook {legacy}, dus Combat Encounter Director reageert daar niet meer op. Pas je macro's aan naar {command}.",
    },
    confirm: {
      scalingPresetPending:
        'Selecteer tokens en klik vervolgens op Schaling toepassen op selectie.',
      journalsRebuilt: 'Het Command Deck en de statushandout zijn opnieuw gegenereerd.',
      deckUpdated: 'Het Command Deck is opnieuw gegenereerd met de weergave {view}.',
      reportCleared: 'Rapport gewist.',
      scriptReadyHint: 'Open de handout {handout} voor het bedieningspaneel.',
      langSet: 'Taal ingesteld op {locale}.',
    },
    labels: {
      showReadyMessage: 'Klaar-bericht tonen bij laden',
      preset: 'Voorinstelling',
      nearestPreset: 'Dichtstbijzijnde voorinstelling',
      hp: 'LP',
      ac: 'PK',
      acModifier: 'PK-modificator',
      appliedTo: 'Toegepast op',
      copiesPerToken: 'Kopieën per token',
      totalCreated: 'Totaal gemaakt',
      renamed: 'Hernoemd',
      layer: 'Laag',
      moved: 'Verplaatst',
      hidden: 'Verborgen',
      revealed: 'Onthuld',
      saved: 'Opgeslagen',
      restored: 'Hersteld',
      noSavedPosition: 'Geen opgeslagen positie',
      tokensCaptured: 'Vastgelegde tokens',
      loaded: 'Geladen',
      missingTokens: 'Ontbrekende tokens',
      reset: 'Teruggezet',
      notTracked: 'Niet bijgehouden',
      tokensInReport: 'Tokens in rapport',
      selectedTokensInReport: 'Geselecteerde tokens in rapport',
      changedTokensInReport: 'Gewijzigde tokens in rapport',
      hpBar: 'LP-balk',
      acBar: 'PK-balk',
      language: 'Taal',
      noEncountersSaved: 'Nog geen encounters opgeslagen.',
      name: 'Naam',
      deleted: 'Verwijderd',
      duplicateFailed: 'Niet gedupliceerd',
      duplicateFailedHint:
        'Afbeelding niet in de Roll20-bibliotheek: voeg deze toe aan je bibliotheek of stel de tokenafbeelding handmatig in.',
      bloodRemoved: 'Bloed verwijderd',
      clearBlood: 'Bloed verwijderen',
      hpSetTo: 'Ingesteld op {hp}',
    },
    ui: {
      menu: 'Menu',
      settings: 'Instellingen',
      hideReady: 'Verbergen bij laden',
      on: 'Aan',
      off: 'Uit',
      showReadyMessageDesc:
        'Fluistert de GM elke keer dat de API-sandbox start een korte kaart met de knoppen Menu, Hulp en Instellingen.',
      languageSwitch: 'Klik op een code om naar die taal over te schakelen.',
      applyScalingButton: 'Schaling toepassen op selectie',
      partyScaling: 'Groepsschaling',
      customScaling: 'Aangepaste schaling',
      bossTools: 'Boss-hulpmiddelen',
      bossPresetHint: 'Voorinstelling toepassen op geselecteerde tokens',
      reinforcements: 'Versterkingen',
      duplicateSelected: 'Selectie dupliceren:',
      customDuplicate: 'Aangepast…',
      autoNumber: 'Selectie automatisch nummeren',
      layerVisibility: 'Laag en zichtbaarheid',
      moveToLayer: 'Verplaatsen naar laag:',
      tokenLayer: 'Tokenlaag',
      gmLayer: 'GM-laag',
      mapLayer: 'Kaartlaag',
      hideSelected: 'Selectie verbergen',
      revealSelected: 'Selectie onthullen',
      revealReinforcements: 'Onthullen op tokenlaag',
      positionSaving: 'Posities opslaan',
      savePositions: 'Posities opslaan',
      restorePositions: 'Posities herstellen',
      encounterTemplates: 'Encountersjablonen',
      saveEncounter: 'Encounter opslaan…',
      loadEncounter: 'Encounter laden…',
      deleteEncounter: 'Encounter verwijderen…',
      listEncounters: 'Encounters tonen',
      resetRecovery: 'Terugzetten en herstellen',
      resetSelected: 'Selectie terugzetten',
      resetPage: 'Pagina terugzetten',
      resetAll: 'Alles terugzetten',
      reporting: 'Rapportage',
      refreshReport: 'Rapport vernieuwen',
      selectedReport: 'Geselecteerd',
      changedReport: 'Gewijzigd',
      clearReport: 'Wissen',
      help: 'Hulp',
      rebuildJournals: 'Handouts opnieuw opbouwen',
      commandDeck: 'Command Deck',
      deckViewAll: 'Alle',
      deckViewScaling: 'Schaling',
      deckViewPositioning: 'Positionering',
      deckViewAdmin: 'Beheer',
      deckViewLabel: 'Weergave:',
      languageCode: 'Code',
      languageName: 'Taal',
      languageNative: 'Eigen naam',
      partySizeLabel: 'Groepsgrootte:',
      hpPercentLabel: 'LP %:',
      acModLabel: 'PK-modificator:',
      load: 'Laden',
      delete: 'Verwijderen',
      quickActions: 'Snelle acties',
      config: 'Configuratie',
      quickActionsDesc:
        'Snelle toegang tot de meest gebruikte groepsvoorinstellingen en boss-types.',
      partyScalingDesc:
        'Past schaling onmiddellijk toe op geselecteerde tokens. Zonder selectie worden de waarden klaargezet voor Schaling toepassen op selectie.',
      customScalingDesc:
        'Geldt onmiddellijk voor geselecteerde tokens. Zijn er geen tokens geselecteerd, dan worden de waarden klaargezet; gebruik daarna Schaling toepassen op selectie.',
      bossToolsDesc:
        'Pas rolvoorinstellingen toe op geselecteerde tokens – Minion verlaagt de waarden, Boss en Legendarisch verhogen ze.',
      reinforcementsDesc:
        'Dupliceer geselecteerde tokens op de kaart en nummer herhaalde tokennamen automatisch.',
      layerVisibilityDesc:
        'Verplaats geselecteerde tokens tussen lagen of schakel hun zichtbaarheid voor spelers om.',
      positionSavingDesc:
        'Leg de tokenposities op de huidige pagina vast en herstel ze op elk gewenst moment.',
      encounterTemplatesDesc:
        'Sla de huidige toestand van de pagina op als sjabloon met een naam en herstel die in latere sessies.',
      resetRecoveryDesc:
        'Zet bijgehouden tokens terug naar hun oorspronkelijke waarden en verwijder hun gegevens.',
      reportingDesc:
        'Vernieuw de statushandout met een samenvatting van bijgehouden tokens en toegepaste wijzigingen.',
      configDesc: 'Stel in welke tokenbalken LP en PK bijhouden en kies de taal van de interface.',
      helpDesc:
        'Bekijk het volledige commando-overzicht of bouw het Command Deck en de statushandout opnieuw op.',
      setHpBar1: 'LP-balk 1 instellen',
      setHpBar2: 'LP-balk 2 instellen',
      setAcBar2: 'PK-balk 2 instellen',
      disableAc: 'PK uitschakelen',
      presetReference: 'Overzicht van voorinstellingen',
      presetReferenceDesc:
        'Wat elke voorinstelling verandert. De voorbeelden zijn voor een monster met {hp} LP en PK {ac}. LP worden afgerond op het dichtstbijzijnde gehele getal, en een gewond monster behoudt hetzelfde deel van zijn LP.',
      partyPresets: 'Groepsvoorinstellingen',
      bossPresets: 'Boss-voorinstellingen',
      presetPlayers: 'Spelers',
      presetChanges: 'Veranderingen',
      presetExample: 'Voorbeeld',
      presetHpSet: 'ingesteld op {hp}',
      clearBloodCount: 'Bloed verwijderen ({count})',
      clearBlood_ask: 'Vragen',
      clearBlood_always: 'Altijd',
      clearBlood_off: 'Nooit',
      clearBloodDesc:
        'Na het terugzetten van een pagina, alles terugzetten of het laden van een encounter: bied aan het bloed van Blood and Honor te verwijderen, verwijder het altijd, of laat het staan.',
    },
    ready: {
      body: 'Combat Encounter Director {version} is klaar.',
      welcome:
        'Bedankt voor het installeren van Combat Encounter Director. Open de handout Command Deck voor alle bediening, of typ {command} voor het snelmenu.',
      hint: 'Zet "{setting}" aan bij Instellingen om elke keer dat de API-sandbox start een korte klaar-kaart te zien.',
    },
    report: {
      summary: 'Samenvatting',
      generated: 'Gegenereerd',
      tokensOnPage: 'Tokens op pagina',
      trackedTokens: 'Bijgehouden tokens',
      changed: 'Gewijzigd',
      hiddenGm: 'Verborgen (GM-laag)',
      bossesLegendary: 'Bosses / Legendarische',
      minions: 'Minions',
      noTrackedTokens: 'Geen bijgehouden tokens.',
      tokenCol: 'Token',
      layerCol: 'Laag',
      hpCol: 'LP',
      acCol: 'PK',
      presetCol: 'Voorinstelling',
      deleted: '[verwijderd]',
      placeholder: 'Voer {command} uit om dit rapport te vullen.',
      statusHandout: 'Status',
    },
    presets: {
      solo: 'Solo',
      duo: 'Duo',
      small: 'Kleine groep',
      standard: 'Standaardgroep',
      large: 'Grote groep',
      convention: 'Conventietafel',
      massive: 'Enorme tafel',
      minion: 'Minion',
      elite: 'Elite',
      boss: 'Boss',
      legendary: 'Legendarisch',
    },
    chat: {
      error: 'Fout:',
      example: 'Voorbeeld: {command}',
    },
    help: {
      scaleByPreset: 'Schalen met een voorinstelling',
      scaleByPartySize: 'Schalen naar groepsgrootte',
      setHp: 'LP-% instellen',
      setAcModifier: 'PK-modificator instellen',
      applyPendingScaling: 'Klaargezette schaling toepassen',
      bossPreset: 'Bossvoorinstelling',
      eliteMinion: 'Elite / Minion',
      legendary: 'Legendarisch',
      duplicateTokens: 'Tokens dupliceren',
      autonumberTokens: 'Tokens automatisch nummeren',
      moveToGmLayer: 'Naar de GM-laag verplaatsen',
      moveToTokenLayer: 'Naar de tokenlaag verplaatsen',
      hideSelected: 'Selectie verbergen',
      revealSelected: 'Selectie onthullen',
      revealById: 'Onthullen op ID (ook vanuit Mods)',
      savePositions: 'Posities opslaan',
      restorePositions: 'Posities herstellen',
      saveEncounter: 'Encounter opslaan',
      loadEncounter: 'Encounter laden',
      listEncounters: 'Encounters tonen',
      resetSelected: 'Selectie terugzetten',
      resetPage: 'Pagina terugzetten',
      resetAll: 'Alles terugzetten',
      clearBlood: 'Bloed verwijderen (Blood and Honor)',
      clearBloodSetting: 'Instelling voor bloed verwijderen',
      reportRefresh: 'Rapport vernieuwen',
      reportChanged: 'Rapport van gewijzigde tokens',
      config: 'Instellingen',
      setLanguage: 'Taal instellen',
      readyMessageAtLoad: 'Klaar-bericht bij laden',
      rebuildJournals: 'Handouts opnieuw opbouwen',
    },
  };

  const TRANSLATION$h = {
    titles: {
      scalingApplied: 'Scaling Applied',
      scalingPresetReady: 'Scaling Preset Ready',
      hpUpdated: 'HP Scaling Updated',
      acUpdated: 'AC Scaling Updated',
      bossPreset: 'Boss Preset: {preset}',
      partySize: 'Party Size: {size}',
      reinforcementsCreated: 'Reinforcements Created',
      tokensNumbered: 'Tokens Numbered',
      layerChanged: 'Layer Changed',
      tokensHidden: 'Tokens Hidden',
      tokensRevealed: 'Tokens Revealed',
      positionsSaved: 'Positions Saved',
      positionsRestored: 'Positions Restored',
      encounterSaved: 'Encounter Saved',
      encounterLoaded: 'Encounter Loaded',
      encounterDeleted: 'Encounter Deleted',
      savedEncounters: 'Saved Encounters',
      tokensReset: 'Tokens Reset',
      pageReset: 'Page Reset',
      allReset: 'All Tokens Reset',
      reportUpdated: 'Report Updated',
      reportCleared: 'Report Cleared',
      journalsRebuilt: 'Journals Rebuilt',
      deckUpdated: 'Command Deck Updated',
      configUpdated: 'Config Updated',
      currentConfig: 'Current Config',
      help: '{name} — Help',
      bloodCleared: 'Blood Cleared',
    },
    errors: {
      invalidOnOff: '"{value}" is not on or off.',
      invalidOnOffHint: 'Use on or off, for example {command}.',
      unknownCommand: 'Unknown command: "{sub}".',
      unknownCommandHint: 'Type !ced help for a list of commands.',
      noTokensSelected: 'No tokens selected. Select tokens on the map first.',
      unknownScaleAction: 'Unknown scale action: "{action}".',
      scaleActionHint: 'Valid actions: preset, party, hp, ac, apply',
      unknownPartyPreset: 'Unknown party preset: "{preset}".',
      partyPresetHint: 'Valid presets: {presets}',
      missingBossPreset: 'Missing boss preset name.',
      missingBossPresetHint: 'Valid presets: {presets}',
      unknownBossPreset: 'Unknown boss preset: "{preset}".',
      unknownBossPresetHint: 'Valid presets: {presets}',
      unknownReinforceAction: 'Unknown reinforce action: "{action}".',
      reinforceActionHint: 'Valid actions: duplicate, enumerate, show',
      noReinforcementsToReveal: 'No recent reinforcements to reveal.',
      noReinforcementsToRevealHint: 'Use !ced reinforce duplicate first.',
      unknownLayer: 'Unknown layer: "{layer}".',
      layerHint: 'Valid layers: token, gm, map',
      unknownPositionAction: 'Unknown position action: "{action}".',
      positionActionHint: 'Valid actions: save, restore',
      unknownEncounterAction: 'Unknown encounter action: "{action}".',
      encounterActionHint: 'Valid actions: save, load, delete, list',
      encounterNameRequired: 'Encounter name required.',
      encounterNameRequiredHint: 'Example: !ced encounter save goblin-ambush',
      encounterNotFound: 'Encounter "{name}" not found.',
      encounterNotFoundHint: 'Use !ced encounter list to see saved encounters.',
      unknownResetScope: 'Unknown reset scope: "{scope}".',
      resetScopeHint: 'Valid scopes: selected, page, all',
      unknownReportAction: 'Unknown report action: "{action}".',
      reportActionHint: 'Valid actions: refresh, selected, changed, clear',
      unknownJournalAction: 'Unknown journal action: "{action}".',
      journalActionHint: 'Valid actions: rebuild',
      unknownDeckView: 'Unknown deck view: "{view}".',
      deckViewHint: 'Valid views: all, scaling, positioning, admin',
      unknownConfigKey: 'Unknown config key: "{key}".',
      configKeyHint: 'Valid settings: hp-bar, ac-bar, clear-blood, language, ready-message',
      invalidHpBar: 'Invalid HP bar: "{value}".',
      invalidHpBarHint: 'Valid options: {options}',
      invalidAcBar: 'Invalid AC bar: "{value}".',
      invalidAcBarHint: 'Valid options: {options}',
      invalidLanguage: 'Invalid language: "{value}".',
      invalidLanguageHint: 'Supported: {locales}',
      invalidPartySize: 'Party size must be a number between 1 and 30 (got "{value}").',
      invalidHpPercent: 'HP percentage must be between 1 and 1000 (got "{value}"). Example: 150',
      invalidAcModifier: 'AC modifier must be between -10 and +10 (got "{value}"). Example: +2',
      damageScalingRemoved:
        'Damage scaling was removed in version 1.0.2 because it never changed anything on the token. Presets now scale HP and AC only; adjust damage rolls yourself if you want a creature to hit harder.',
      invalidDuplicateCount: 'Duplicate count must be between 1 and 50 (got "{value}"). Example: 3',
      invalidEncounterName:
        'Invalid encounter name: "{name}". Names may contain letters, digits, spaces, hyphens and underscores (max 64 characters).',
      invalidEncounterNameHint: 'Example: !ced encounter save goblin-ambush',
      duplicateBurstLimit:
        'Operation would create {requested} tokens, exceeding the limit of {limit}. Select fewer tokens or use a smaller count.',
      unexpectedError: 'An unexpected error occurred: {message}',
      unexpectedErrorHint: 'Check the API console for details.',
      unknownBloodAction: 'Unknown blood action: "{action}".',
      bloodActionHint: 'Valid actions: clear page, clear all',
      bloodNotInstalled: 'The Blood and Honor Mod is not installed.',
      invalidClearBlood: 'Invalid clear blood setting: "{value}".',
      invalidClearBloodHint: 'Valid options: {options}',
      directorConflict:
        'Another Mod also uses {legacy}, so Combat Encounter Director no longer answers it. Change your macros to use {command}.',
    },
    confirm: {
      scalingPresetPending: 'Select tokens then click Apply Scaling.',
      journalsRebuilt: 'Command Deck and status journal have been regenerated.',
      deckUpdated: 'The Command Deck has been regenerated using the {view} view.',
      reportCleared: 'Report cleared.',
      scriptReadyHint: 'Open the {handout} handout for the control panel.',
      langSet: 'Language set to {locale}.',
    },
    labels: {
      showReadyMessage: 'Show the ready message at load',
      preset: 'Preset',
      nearestPreset: 'Nearest preset',
      hp: 'HP',
      ac: 'AC',
      acModifier: 'AC modifier',
      appliedTo: 'Applied to',
      copiesPerToken: 'Copies per token',
      totalCreated: 'Total created',
      renamed: 'Renamed',
      layer: 'Layer',
      moved: 'Moved',
      hidden: 'Hidden',
      revealed: 'Revealed',
      saved: 'Saved',
      restored: 'Restored',
      noSavedPosition: 'No saved position',
      tokensCaptured: 'Tokens captured',
      loaded: 'Loaded',
      missingTokens: 'Missing tokens',
      reset: 'Reset',
      notTracked: 'Not tracked',
      tokensInReport: 'Tokens in report',
      selectedTokensInReport: 'Selected tokens in report',
      changedTokensInReport: 'Changed tokens in report',
      hpBar: 'HP bar',
      acBar: 'AC bar',
      language: 'Language',
      noEncountersSaved: 'No encounters saved yet.',
      name: 'Name',
      deleted: 'Deleted',
      duplicateFailed: 'Not duplicated',
      duplicateFailedHint:
        'Image not in Roll20 Library — add to your library or set the token image manually.',
      bloodRemoved: 'Blood removed',
      clearBlood: 'Clear blood',
      hpSetTo: 'Set to {hp}',
    },
    ui: {
      menu: 'Menu',
      settings: 'Settings',
      hideReady: 'Hide at load',
      on: 'On',
      off: 'Off',
      showReadyMessageDesc:
        'Whisper the GM a short card with Menu, Help and Settings buttons each time the API sandbox starts.',
      languageSwitch: 'Click a code to switch to that language.',
      applyScalingButton: 'Apply Scaling to Selected',
      partyScaling: 'Party Scaling',
      customScaling: 'Custom Scaling',
      bossTools: 'Boss Tools',
      bossPresetHint: 'Apply preset to selected tokens',
      reinforcements: 'Reinforcements',
      duplicateSelected: 'Duplicate selected:',
      customDuplicate: 'Custom…',
      autoNumber: 'Auto-number Selected',
      layerVisibility: 'Layer & Visibility',
      moveToLayer: 'Move to layer:',
      tokenLayer: 'Token Layer',
      gmLayer: 'GM Layer',
      mapLayer: 'Map Layer',
      hideSelected: 'Hide Selected',
      revealSelected: 'Reveal Selected',
      revealReinforcements: 'Reveal on Token Layer',
      positionSaving: 'Position Saving',
      savePositions: 'Save Positions',
      restorePositions: 'Restore Positions',
      encounterTemplates: 'Encounter Templates',
      saveEncounter: 'Save Encounter…',
      loadEncounter: 'Load Encounter…',
      deleteEncounter: 'Delete Encounter…',
      listEncounters: 'List Encounters',
      resetRecovery: 'Reset & Recovery',
      resetSelected: 'Reset Selected',
      resetPage: 'Reset Page',
      resetAll: 'Reset All',
      reporting: 'Reporting',
      refreshReport: 'Refresh Report',
      selectedReport: 'Selected',
      changedReport: 'Changed',
      clearReport: 'Clear',
      help: 'Help',
      rebuildJournals: 'Rebuild Journals',
      commandDeck: 'Command Deck',
      deckViewAll: 'All',
      deckViewScaling: 'Scaling',
      deckViewPositioning: 'Positioning',
      deckViewAdmin: 'Admin',
      deckViewLabel: 'View:',
      languageCode: 'Code',
      languageName: 'Language',
      languageNative: 'Native name',
      partySizeLabel: 'Party size:',
      hpPercentLabel: 'HP %:',
      acModLabel: 'AC modifier:',
      load: 'Load',
      delete: 'Delete',
      quickActions: 'Quick Actions',
      config: 'Config',
      quickActionsDesc: 'Quick access to the most-used party scaling presets and boss types.',
      partyScalingDesc:
        'Applies scaling immediately to selected tokens. With no selection, stages the values for Apply Scaling.',
      customScalingDesc:
        'Applies immediately to selected tokens. Stage individual values first, then use Apply Scaling when no tokens are selected.',
      bossToolsDesc:
        'Apply role presets to selected tokens — Minion reduces stats, Boss and Legendary boost them.',
      reinforcementsDesc:
        'Duplicate selected tokens on the map and auto-number repeated token names.',
      layerVisibilityDesc:
        'Move selected tokens between layers or toggle their visibility for players.',
      positionSavingDesc:
        'Snapshot token positions on the current page and restore them at any time.',
      encounterTemplatesDesc:
        'Save the current page state as a named template and restore it in future sessions.',
      resetRecoveryDesc:
        'Restore tracked tokens to their original stats and remove their tracking records.',
      reportingDesc:
        'Refresh the status journal with a summary of tracked tokens and applied changes.',
      configDesc: 'Set which token bars track HP and AC, and choose the interface language.',
      helpDesc: 'View the full command reference or rebuild the Command Deck and status journals.',
      setHpBar1: 'Set HP bar 1',
      setHpBar2: 'Set HP bar 2',
      setAcBar2: 'Set AC bar 2',
      disableAc: 'Disable AC',
      presetReference: 'Preset Reference',
      presetReferenceDesc:
        'What each preset changes. The examples are for a monster with {hp} HP and AC {ac}. HP is rounded to the nearest whole number, and a wounded monster keeps the same share of its HP.',
      partyPresets: 'Party presets',
      bossPresets: 'Boss presets',
      presetPlayers: 'Players',
      presetChanges: 'Changes',
      presetExample: 'Example',
      presetHpSet: 'set to {hp}',
      clearBloodCount: 'Clear blood ({count})',
      clearBlood_ask: 'Ask',
      clearBlood_always: 'Always',
      clearBlood_off: 'Never',
      clearBloodDesc:
        'After a page reset, a full reset or a loaded encounter: offer to clear blood laid by Blood and Honor, always clear it, or leave it.',
    },
    ready: {
      body: 'Combat Encounter Director {version} is ready.',
      welcome:
        'Thank you for installing Combat Encounter Director. Open the Command Deck handout for every control, or type {command} for the quick menu.',
      hint: 'To see a short ready card each time the API sandbox starts, turn on "{setting}" in Settings.',
    },
    report: {
      summary: 'Summary',
      generated: 'Generated',
      tokensOnPage: 'Tokens on page',
      trackedTokens: 'Tracked tokens',
      changed: 'Changed',
      hiddenGm: 'Hidden (GM layer)',
      bossesLegendary: 'Bosses / Legendary',
      minions: 'Minions',
      noTrackedTokens: 'No tracked tokens.',
      tokenCol: 'Token',
      layerCol: 'Layer',
      hpCol: 'HP',
      acCol: 'AC',
      presetCol: 'Preset',
      deleted: '[deleted]',
      placeholder: 'Run {command} to fill in this report.',
      statusHandout: 'Status',
    },
    presets: {
      solo: 'Solo',
      duo: 'Duo',
      small: 'Small Party',
      standard: 'Standard Party',
      large: 'Large Party',
      convention: 'Convention Table',
      massive: 'Massive Table',
      minion: 'Minion',
      elite: 'Elite',
      boss: 'Boss',
      legendary: 'Legendary',
    },
    chat: {
      error: 'Error:',
      example: 'Example: {command}',
    },
    help: {
      scaleByPreset: 'Scale by preset',
      scaleByPartySize: 'Scale by party size',
      setHp: 'Set HP %',
      setAcModifier: 'Set AC modifier',
      applyPendingScaling: 'Apply staged scaling',
      bossPreset: 'Boss preset',
      eliteMinion: 'Elite / Minion',
      legendary: 'Legendary',
      duplicateTokens: 'Duplicate tokens',
      autonumberTokens: 'Auto-number tokens',
      moveToGmLayer: 'Move to GM layer',
      moveToTokenLayer: 'Move to token layer',
      hideSelected: 'Hide selected',
      revealSelected: 'Reveal selected',
      revealById: 'Reveal by ID (also from Mods)',
      savePositions: 'Save positions',
      restorePositions: 'Restore positions',
      saveEncounter: 'Save encounter',
      loadEncounter: 'Load encounter',
      listEncounters: 'List encounters',
      resetSelected: 'Reset selected',
      resetPage: 'Reset page',
      resetAll: 'Reset all',
      clearBlood: 'Clear blood (Blood and Honor)',
      clearBloodSetting: 'Clear blood setting',
      reportRefresh: 'Refresh report',
      reportChanged: 'Report changed tokens',
      config: 'Settings',
      setLanguage: 'Set language',
      readyMessageAtLoad: 'Ready message at load',
      rebuildJournals: 'Rebuild journals',
    },
  };

  const TRANSLATION$g = {
    titles: {
      scalingApplied: 'Skaalaus otettu käyttöön',
      scalingPresetReady: 'Skaalauksen esiasetus valmiina',
      hpUpdated: 'OP-skaalaus päivitetty',
      acUpdated: 'PL-skaalaus päivitetty',
      bossPreset: 'Pomon esiasetus: {preset}',
      partySize: 'Seurueen koko: {size}',
      reinforcementsCreated: 'Vahvistukset luotu',
      tokensNumbered: 'Tokenit numeroitu',
      layerChanged: 'Taso vaihdettu',
      tokensHidden: 'Tokenit piilotettu',
      tokensRevealed: 'Tokenit paljastettu',
      positionsSaved: 'Sijainnit tallennettu',
      positionsRestored: 'Sijainnit palautettu',
      encounterSaved: 'Kohtaaminen tallennettu',
      encounterLoaded: 'Kohtaaminen ladattu',
      encounterDeleted: 'Kohtaaminen poistettu',
      savedEncounters: 'Tallennetut kohtaamiset',
      tokensReset: 'Tokenit nollattu',
      pageReset: 'Sivu nollattu',
      allReset: 'Kaikki tokenit nollattu',
      reportUpdated: 'Raportti päivitetty',
      reportCleared: 'Raportti tyhjennetty',
      journalsRebuilt: 'Päiväkirjat luotu uudelleen',
      deckUpdated: 'Command Deck päivitetty',
      configUpdated: 'Määritykset päivitetty',
      currentConfig: 'Nykyiset määritykset',
      help: '{name} — Ohje',
      bloodCleared: 'Veri poistettu',
    },
    errors: {
      invalidOnOff: '”{value}” ei ole on eikä off.',
      invalidOnOffHint: 'Käytä on tai off, esimerkiksi {command}.',
      unknownCommand: 'Tuntematon komento: "{sub}".',
      unknownCommandHint: 'Komentoluettelon saat kirjoittamalla !ced help.',
      noTokensSelected: 'Tokeneita ei ole valittu. Valitse ensin tokenit kartalta.',
      unknownScaleAction: 'Tuntematon skaalaustoiminto: "{action}".',
      scaleActionHint: 'Kelvolliset toiminnot: preset, party, hp, ac, apply',
      unknownPartyPreset: 'Tuntematon seurueen esiasetus: "{preset}".',
      partyPresetHint: 'Kelvolliset esiasetukset: {presets}',
      missingBossPreset: 'Pomon esiasetuksen nimi puuttuu.',
      missingBossPresetHint: 'Kelvolliset esiasetukset: {presets}',
      unknownBossPreset: 'Tuntematon pomon esiasetus: "{preset}".',
      unknownBossPresetHint: 'Kelvolliset esiasetukset: {presets}',
      unknownReinforceAction: 'Tuntematon vahvistustoiminto: "{action}".',
      reinforceActionHint: 'Kelvolliset toiminnot: duplicate, enumerate, show',
      noReinforcementsToReveal: 'Ei äskettäin luotuja vahvistuksia paljastettavana.',
      noReinforcementsToRevealHint: 'Käytä ensin komentoa !ced reinforce duplicate.',
      unknownLayer: 'Tuntematon taso: "{layer}".',
      layerHint: 'Kelvolliset tasot: token, gm, map',
      unknownPositionAction: 'Tuntematon sijaintitoiminto: "{action}".',
      positionActionHint: 'Kelvolliset toimet: save, restore',
      unknownEncounterAction: 'Tuntematon kohtaamistoiminto: "{action}".',
      encounterActionHint: 'Kelvolliset toiminnot: save, load, delete, list',
      encounterNameRequired: 'Kohtaamisen nimi vaaditaan.',
      encounterNameRequiredHint: 'Esimerkki: !ced encounter save goblin-ambush',
      encounterNotFound: 'Kohtaamista "{name}" ei löytynyt.',
      encounterNotFoundHint: 'Näet tallennetut kohtaamiset komennolla !ced encounter list.',
      unknownResetScope: 'Tuntematon nollausalue: "{scope}".',
      resetScopeHint: 'Kelvolliset laajuudet: selected, page, all',
      unknownReportAction: 'Tuntematon raporttitoiminto: "{action}".',
      reportActionHint: 'Kelvolliset toiminnot: refresh, selected, changed, clear',
      unknownJournalAction: 'Tuntematon päiväkirjatoiminto: "{action}".',
      journalActionHint: 'Kelvolliset toimenpiteet: rebuild',
      unknownDeckView: 'Tuntematon Command Deck -näkymä: "{view}".',
      deckViewHint: 'Kelvolliset näkymät: all, scaling, positioning, admin',
      unknownConfigKey: 'Tuntematon määritysavain: "{key}".',
      configKeyHint: 'Kelvolliset asetukset: hp-bar, ac-bar, clear-blood, language, ready-message',
      invalidHpBar: 'Virheellinen OP-palkki: "{value}".',
      invalidHpBarHint: 'Kelvolliset vaihtoehdot: {options}',
      invalidAcBar: 'Virheellinen PL-palkki: "{value}".',
      invalidAcBarHint: 'Kelvolliset vaihtoehdot: {options}',
      invalidLanguage: 'Virheellinen kieli: "{value}".',
      invalidLanguageHint: 'Tuettu: {locales}',
      invalidPartySize: 'Seurueen koon on oltava luku väliltä 1–30 (annettu: "{value}").',
      invalidHpPercent:
        'OP-prosentin on oltava välillä 1–1000 (annettu: "{value}"). Esimerkki: 150',
      invalidAcModifier:
        'PL-muuntimen on oltava välillä -10 – +10 (annettu: "{value}"). Esimerkki: +2',
      damageScalingRemoved:
        'Vahingon skaalaus poistettiin versiossa 1.0.2, koska se ei koskaan muuttanut tokenissa mitään. Esiasetukset skaalaavat nyt vain OP:t ja PL:n; säädä vahinkoheitot itse, jos haluat olennon iskevän kovempaa.',
      invalidDuplicateCount: 'Kopioiden määrän on oltava 1–50 (annettu: "{value}"). Esimerkki: 3',
      invalidEncounterName:
        'Virheellinen kohtaamisen nimi: "{name}". Nimet voivat sisältää kirjaimia, numeroita, välilyöntejä, yhdysmerkkejä ja alaviivoja (enintään 64 merkkiä).',
      invalidEncounterNameHint: 'Esimerkki: !ced encounter save goblin-ambush',
      duplicateBurstLimit:
        'Toiminto loisi {requested} tokenia, mikä ylittää rajan {limit}. Valitse vähemmän tokeneita tai käytä pienempää määrää.',
      unexpectedError: 'Tapahtui odottamaton virhe: {message}',
      unexpectedErrorHint: 'Katso lisätietoja API-konsolista.',
      unknownBloodAction: 'Tuntematon veritoiminto: "{action}".',
      bloodActionHint: 'Kelvolliset toiminnot: clear page, clear all',
      bloodNotInstalled: 'Blood and Honor -modia ei ole asennettu.',
      invalidClearBlood: 'Virheellinen veriasetus: "{value}".',
      invalidClearBloodHint: 'Kelvolliset vaihtoehdot: {options}',
      directorConflict:
        'Toinen Mod käyttää myös komentoa {legacy}, joten Combat Encounter Director ei enää vastaa siihen. Vaihda makrosi käyttämään komentoa {command}.',
    },
    confirm: {
      scalingPresetPending: 'Valitse tokenit ja napsauta sitten Käytä skaalausta valittuihin.',
      journalsRebuilt: 'Command Deck ja tilapäiväkirja on luotu uudelleen.',
      deckUpdated: 'Command Deck on luotu uudelleen näkymällä {view}.',
      reportCleared: 'Raportti tyhjennetty.',
      scriptReadyHint: 'Avaa ohjauspaneeli päiväkirjasta {handout}.',
      langSet: 'Kieleksi on asetettu {locale}.',
    },
    labels: {
      showReadyMessage: 'Näytä valmis-viesti latauksessa',
      preset: 'Esiasetus',
      nearestPreset: 'Lähin esiasetus',
      hp: 'OP',
      ac: 'PL',
      acModifier: 'PL-muunnin',
      appliedTo: 'Käytetty tokeneihin',
      copiesPerToken: 'Kopioita tokenia kohti',
      totalCreated: 'Luotu yhteensä',
      renamed: 'Nimetty uudelleen',
      layer: 'Taso',
      moved: 'Siirretty',
      hidden: 'Piilotettu',
      revealed: 'Paljastettu',
      saved: 'Tallennettu',
      restored: 'Palautettu',
      noSavedPosition: 'Ei tallennettua sijaintia',
      tokensCaptured: 'Tallennetut tokenit',
      loaded: 'Ladattu',
      missingTokens: 'Puuttuvat tokenit',
      reset: 'Nollattu',
      notTracked: 'Ei seurannassa',
      tokensInReport: 'Tokenit raportissa',
      selectedTokensInReport: 'Valitut tokenit raportissa',
      changedTokensInReport: 'Muuttuneet tokenit raportissa',
      hpBar: 'OP-palkki',
      acBar: 'PL-palkki',
      language: 'Kieli',
      noEncountersSaved: 'Kohtaamisia ei ole vielä tallennettu.',
      name: 'Nimi',
      deleted: 'Poistettu',
      duplicateFailed: 'Ei monistettu',
      duplicateFailedHint:
        'Kuva ei ole Roll20-kirjastossa — lisää se kirjastoosi tai aseta tokenin kuva käsin.',
      bloodRemoved: 'Veri poistettu',
      clearBlood: 'Poista veri',
      hpSetTo: 'Asetetaan arvoon {hp}',
    },
    ui: {
      menu: 'Valikko',
      settings: 'Asetukset',
      hideReady: 'Piilota latauksessa',
      on: 'Päällä',
      off: 'Pois',
      showReadyMessageDesc:
        'Kuiskaa pelinjohtajalle lyhyen kortin Valikko-, Ohje- ja Asetukset-painikkeineen aina, kun API-hiekkalaatikko käynnistyy.',
      languageSwitch: 'Napsauta koodia vaihtaaksesi siihen kieleen.',
      applyScalingButton: 'Käytä skaalausta valittuihin',
      partyScaling: 'Seurueen skaalaus',
      customScaling: 'Mukautettu skaalaus',
      bossTools: 'Pomotyökalut',
      bossPresetHint: 'Käytä esiasetusta valittuihin tokeneihin',
      reinforcements: 'Vahvistukset',
      duplicateSelected: 'Monista valitut:',
      customDuplicate: 'Muu määrä…',
      autoNumber: 'Numeroi valitut',
      layerVisibility: 'Taso ja näkyvyys',
      moveToLayer: 'Siirrä tasolle:',
      tokenLayer: 'Token-taso',
      gmLayer: 'GM-taso',
      mapLayer: 'Karttataso',
      hideSelected: 'Piilota valitut',
      revealSelected: 'Paljasta valitut',
      revealReinforcements: 'Paljasta token-tasolla',
      positionSaving: 'Sijaintien tallennus',
      savePositions: 'Tallenna sijainnit',
      restorePositions: 'Palauta sijainnit',
      encounterTemplates: 'Kohtaamismallit',
      saveEncounter: 'Tallenna kohtaaminen…',
      loadEncounter: 'Lataa kohtaaminen…',
      deleteEncounter: 'Poista kohtaaminen…',
      listEncounters: 'Näytä kohtaamiset',
      resetRecovery: 'Nollaus ja palautus',
      resetSelected: 'Nollaa valitut',
      resetPage: 'Nollaa sivu',
      resetAll: 'Nollaa kaikki',
      reporting: 'Raportointi',
      refreshReport: 'Päivitä raportti',
      selectedReport: 'Valitut',
      changedReport: 'Muuttuneet',
      clearReport: 'Tyhjennä',
      help: 'Ohje',
      rebuildJournals: 'Luo päiväkirjat uudelleen',
      commandDeck: 'Command Deck',
      deckViewAll: 'Kaikki',
      deckViewScaling: 'Skaalaus',
      deckViewPositioning: 'Sijainnit',
      deckViewAdmin: 'Hallinta',
      deckViewLabel: 'Näkymä:',
      languageCode: 'Koodi',
      languageName: 'Kieli',
      languageNative: 'Omakielinen nimi',
      partySizeLabel: 'Seurueen koko:',
      hpPercentLabel: 'OP %:',
      acModLabel: 'PL-muunnin:',
      load: 'Lataa',
      delete: 'Poista',
      quickActions: 'Pikatoiminnot',
      config: 'Määritykset',
      quickActionsDesc: 'Nopea pääsy eniten käytettyihin seurueen esiasetuksiin ja pomotyyppeihin.',
      partyScalingDesc:
        'Skaalaa valitut tokenit heti. Jos mitään ei ole valittu, arvot jäävät odottamaan painiketta Käytä skaalausta valittuihin.',
      customScalingDesc:
        'Vaikuttaa heti valittuihin tokeneihin. Jos tokeneita ei ole valittu, arvot jäävät odottamaan; paina sitten Käytä skaalausta valittuihin.',
      bossToolsDesc:
        'Käytä roolien esiasetuksia valittuihin tokeneihin – Kätyri pienentää arvoja, Pomo ja Legendaarinen kasvattavat niitä.',
      reinforcementsDesc:
        'Monista valitut tokenit kartalla ja numeroi toistuvat nimet automaattisesti.',
      layerVisibilityDesc:
        'Siirrä valittuja tokeneita tasojen välillä tai vaihda niiden näkyvyyttä pelaajille.',
      positionSavingDesc:
        'Tallenna tokenien sijainnit nykyisellä sivulla ja palauta ne milloin tahansa.',
      encounterTemplatesDesc:
        'Tallenna sivun nykyinen tila nimettynä mallina ja palauta se tulevissa peli-istunnoissa.',
      resetRecoveryDesc:
        'Palauta seurattujen tokenien alkuperäiset arvot ja poista niiden seurantatiedot.',
      reportingDesc:
        'Päivitä tilapäiväkirja yhteenvedolla seuratuista tokeneista ja tehdyistä muutoksista.',
      configDesc:
        'Määritä, mitkä tokenin palkit näyttävät OP:t ja PL:n, ja valitse käyttöliittymän kieli.',
      helpDesc: 'Katso kaikki komennot tai luo Command Deck ja tilapäiväkirja uudelleen.',
      setHpBar1: 'Aseta OP-palkki 1',
      setHpBar2: 'Aseta OP-palkki 2',
      setAcBar2: 'Aseta PL-palkki 2',
      disableAc: 'Poista PL käytöstä',
      presetReference: 'Esiasetusten yleiskatsaus',
      presetReferenceDesc:
        'Mitä kukin esiasetus muuttaa. Esimerkit koskevat hirviötä, jolla on {hp} OP ja PL {ac}. OP:t pyöristetään lähimpään kokonaislukuun, ja haavoittunut hirviö säilyttää saman osuuden OP:istaan.',
      partyPresets: 'Seurueen esiasetukset',
      bossPresets: 'Pomojen esiasetukset',
      presetPlayers: 'Pelaajat',
      presetChanges: 'Muutokset',
      presetExample: 'Esimerkki',
      presetHpSet: 'asetetaan arvoon {hp}',
      clearBloodCount: 'Poista veri ({count})',
      clearBlood_ask: 'Kysy',
      clearBlood_always: 'Aina',
      clearBlood_off: 'Ei koskaan',
      clearBloodDesc:
        'Sivun nollauksen, täyden nollauksen tai kohtaamisen latauksen jälkeen: tarjoa Blood and Honorin veren poistoa, poista se aina tai jätä se.',
    },
    ready: {
      body: 'Combat Encounter Director {version} on valmis.',
      welcome:
        'Kiitos, että asensit Combat Encounter Directorin. Kaikki painikkeet löytyvät päiväkirjasta Command Deck, tai kirjoita {command}, niin saat pikavalikon.',
      hint: 'Jos haluat nähdä lyhyen valmis-kortin aina, kun API-hiekkalaatikko käynnistyy, ota asetus ”{setting}” käyttöön Asetuksissa.',
    },
    report: {
      summary: 'Yhteenveto',
      generated: 'Luotu',
      tokensOnPage: 'Tokenit sivulla',
      trackedTokens: 'Seuratut tokenit',
      changed: 'Muuttuneet',
      hiddenGm: 'Piilotettu (GM-taso)',
      bossesLegendary: 'Pomot / Legendaariset',
      minions: 'Kätyrit',
      noTrackedTokens: 'Ei seurattuja tokeneita.',
      tokenCol: 'Token',
      layerCol: 'Taso',
      hpCol: 'OP',
      acCol: 'PL',
      presetCol: 'Esiasetus',
      deleted: '[poistettu]',
      placeholder: 'Täytä tämä raportti komennolla {command}.',
      statusHandout: 'Tila',
    },
    presets: {
      solo: 'Soolo',
      duo: 'Duo',
      small: 'Pieni seurue',
      standard: 'Tavallinen seurue',
      large: 'Suuri seurue',
      convention: 'Tapahtumapöytä',
      massive: 'Valtava pöytä',
      minion: 'Kätyri',
      elite: 'Eliitti',
      boss: 'Pomo',
      legendary: 'Legendaarinen',
    },
    chat: {
      error: 'Virhe:',
      example: 'Esimerkki: {command}',
    },
    help: {
      scaleByPreset: 'Skaalaa esiasetuksella',
      scaleByPartySize: 'Skaalaa seurueen koon mukaan',
      setHp: 'Aseta OP-%',
      setAcModifier: 'Aseta PL-muunnin',
      applyPendingScaling: 'Käytä odottavaa skaalausta',
      bossPreset: 'Pomon esiasetus',
      eliteMinion: 'Eliitti / Kätyri',
      legendary: 'Legendaarinen',
      duplicateTokens: 'Monista tokenit',
      autonumberTokens: 'Numeroi tokenit',
      moveToGmLayer: 'Siirrä GM-tasolle',
      moveToTokenLayer: 'Siirrä token-tasolle',
      hideSelected: 'Piilota valitut',
      revealSelected: 'Paljasta valitut',
      revealById: 'Paljasta tunnisteen perusteella (myös modeista)',
      savePositions: 'Tallenna sijainnit',
      restorePositions: 'Palauta sijainnit',
      saveEncounter: 'Tallenna kohtaaminen',
      loadEncounter: 'Lataa kohtaaminen',
      listEncounters: 'Näytä kohtaamiset',
      resetSelected: 'Nollaa valitut',
      resetPage: 'Nollaa sivu',
      resetAll: 'Nollaa kaikki',
      clearBlood: 'Poista veri (Blood and Honor)',
      clearBloodSetting: 'Veren poiston asetus',
      reportRefresh: 'Päivitä raportti',
      reportChanged: 'Raportti muuttuneista tokeneista',
      config: 'Asetukset',
      setLanguage: 'Vaihda kieli',
      readyMessageAtLoad: 'Valmis-viesti latauksessa',
      rebuildJournals: 'Luo päiväkirjat uudelleen',
    },
  };

  const TRANSLATION$f = {
    titles: {
      scalingApplied: "Mise à l'échelle appliquée",
      scalingPresetReady: "Préréglage de mise à l'échelle prêt",
      hpUpdated: "Mise à l'échelle des PV actualisée",
      acUpdated: "Mise à l'échelle de la CA actualisée",
      bossPreset: 'Préréglage de boss : {preset}',
      partySize: 'Taille du groupe : {size}',
      reinforcementsCreated: 'Renforts créés',
      tokensNumbered: 'Jetons numérotés',
      layerChanged: 'Calque modifié',
      tokensHidden: 'Jetons cachés',
      tokensRevealed: 'Jetons révélés',
      positionsSaved: 'Positions enregistrées',
      positionsRestored: 'Positions restaurées',
      encounterSaved: 'Rencontre enregistrée',
      encounterLoaded: 'Rencontre chargée',
      encounterDeleted: 'Rencontre supprimée',
      savedEncounters: 'Rencontres enregistrées',
      tokensReset: 'Jetons réinitialisés',
      pageReset: 'Page réinitialisée',
      allReset: 'Tous les jetons réinitialisés',
      reportUpdated: 'Rapport mis à jour',
      reportCleared: 'Rapport effacé',
      journalsRebuilt: 'Journaux reconstruits',
      deckUpdated: 'Command Deck mis à jour',
      configUpdated: 'Configuration mise à jour',
      currentConfig: 'Configuration actuelle',
      help: '{name} — Aide',
      bloodCleared: 'Sang effacé',
    },
    errors: {
      invalidOnOff: "« {value} » n'est ni on ni off.",
      invalidOnOffHint: 'Utilisez on ou off, par exemple {command}.',
      unknownCommand: 'Commande inconnue : « {sub} ».',
      unknownCommandHint: 'Tapez !ced help pour une liste de commandes.',
      noTokensSelected: 'Aucun jeton sélectionné. Sélectionnez d’abord les jetons sur la carte.',
      unknownScaleAction: "Action de mise à l'échelle inconnue : « {action} ».",
      scaleActionHint: 'Actions valides : preset, party, hp, ac, apply',
      unknownPartyPreset: 'Préréglage de groupe inconnu : « {preset} ».',
      partyPresetHint: 'Préréglages valides : {presets}',
      missingBossPreset: 'Nom du préréglage de boss manquant.',
      missingBossPresetHint: 'Préréglages valides : {presets}',
      unknownBossPreset: 'Préréglage de boss inconnu : "{preset}".',
      unknownBossPresetHint: 'Préréglages valides : {presets}',
      unknownReinforceAction: 'Action de renforts inconnue : « {action} ».',
      reinforceActionHint: 'Actions valides : duplicate, enumerate, show',
      noReinforcementsToReveal: 'Aucun renfort récent à révéler.',
      noReinforcementsToRevealHint: "Utilisez d'abord !ced reinforce duplicate.",
      unknownLayer: 'Calque inconnu : « {layer} ».',
      layerHint: 'Couches valides : token, gm, map',
      unknownPositionAction: 'Action de position inconnue : "{action}".',
      positionActionHint: 'Actions valides : save, restore',
      unknownEncounterAction: 'Action de rencontre inconnue : "{action}".',
      encounterActionHint: 'Actions valides : save, load, delete, list',
      encounterNameRequired: 'Nom de la rencontre requis.',
      encounterNameRequiredHint: 'Exemple : !ced encounter save goblin-ambush',
      encounterNotFound: 'Rencontre "{name}" introuvable.',
      encounterNotFoundHint: 'Utilisez !ced encounter list pour voir les rencontres enregistrées.',
      unknownResetScope: 'Portée de réinitialisation inconnue : "{scope}".',
      resetScopeHint: 'Portées valides : selected, page, all',
      unknownReportAction: 'Action de rapport inconnue : "{action}".',
      reportActionHint: 'Actions valides : refresh, selected, changed, clear',
      unknownJournalAction: 'Action de journal inconnue : "{action}".',
      journalActionHint: 'Actions valides : rebuild',
      unknownDeckView: 'Vue du Command Deck inconnue : « {view} ».',
      deckViewHint: 'Vues valides : all, scaling, positioning, admin',
      unknownConfigKey: 'Clé de configuration inconnue : "{key}".',
      configKeyHint: 'Réglages valides: hp-bar, ac-bar, clear-blood, language, ready-message',
      invalidHpBar: 'Barre de PV invalide : « {value} ».',
      invalidHpBarHint: 'Options valides : {options}',
      invalidAcBar: 'Barre de CA invalide : « {value} ».',
      invalidAcBarHint: 'Options valides : {options}',
      invalidLanguage: 'Langue invalide : "{value}".',
      invalidLanguageHint: 'Pris en charge : {locales}',
      invalidPartySize:
        'La taille du groupe doit être un nombre compris entre 1 et 30 (saisi : « {value} »).',
      invalidHpPercent:
        'Le pourcentage de PV doit être compris entre 1 et 1000 (saisi : « {value} »). Exemple : 150',
      invalidAcModifier:
        'Le modificateur de CA doit être compris entre -10 et +10 (saisi : « {value} »). Exemple : +2',
      damageScalingRemoved:
        "La mise à l'échelle des dégâts a été supprimée dans la version 1.0.2 car elle n'a jamais rien changé sur le jeton. Les préréglages n'ajustent désormais que les PV et la CA ; modifiez vous-même les jets de dégâts si vous voulez qu'une créature frappe plus fort.",
      invalidDuplicateCount:
        'Le nombre de copies doit être compris entre 1 et 50 (saisi : « {value} »). Exemple : 3',
      invalidEncounterName:
        'Nom de rencontre non valide : "{name}". Les noms peuvent contenir des lettres, des chiffres, des espaces, des traits d\'union et des traits de soulignement (maximum 64 caractères).',
      invalidEncounterNameHint: 'Exemple : !ced encounter save goblin-ambush',
      duplicateBurstLimit:
        "L'opération créerait {requested} jetons, dépassant la limite de {limit}. Sélectionnez moins de jetons ou utilisez un nombre plus petit.",
      unexpectedError: "Une erreur inattendue s'est produite : {message}",
      unexpectedErrorHint: 'Consultez la console API pour plus de détails.',
      unknownBloodAction: 'Action de sang inconnue : "{action}".',
      bloodActionHint: 'Actions valides : clear page, clear all',
      bloodNotInstalled: "Le Mod Blood and Honor n'est pas installé.",
      invalidClearBlood: 'Réglage du sang non valide : "{value}".',
      invalidClearBloodHint: 'Options valides : {options}',
      directorConflict:
        "Un autre Mod utilise aussi {legacy} : Combat Encounter Director n'y répond donc plus. Modifiez vos macros pour utiliser {command}.",
    },
    confirm: {
      scalingPresetPending:
        "Sélectionnez des jetons, puis cliquez sur « Appliquer la mise à l'échelle à la sélection ».",
      journalsRebuilt: 'Le Command Deck et le journal d’état ont été régénérés.',
      deckUpdated: "Le Command Deck a été régénéré à l'aide de la vue {view}.",
      reportCleared: 'Rapport effacé.',
      scriptReadyHint: 'Ouvrez le journal {handout} pour le panneau de contrôle.',
      langSet: 'Langue définie sur {locale}.',
    },
    labels: {
      showReadyMessage: 'Afficher le message « prêt » au chargement',
      preset: 'Préréglage',
      nearestPreset: 'Préréglage le plus proche',
      hp: 'PV',
      ac: 'CA',
      acModifier: 'Modificateur de CA',
      appliedTo: 'Appliqué à',
      copiesPerToken: 'Copies par jeton',
      totalCreated: 'Total créé',
      renamed: 'Renommés',
      layer: 'Calque',
      moved: 'Déplacés',
      hidden: 'Cachés',
      revealed: 'Révélés',
      saved: 'Enregistrées',
      restored: 'Restaurés',
      noSavedPosition: 'Aucune position enregistrée',
      tokensCaptured: 'Jetons mémorisés',
      loaded: 'Chargée',
      missingTokens: 'Jetons manquants',
      reset: 'Réinitialisés',
      notTracked: 'Non suivis',
      tokensInReport: 'Jetons dans le rapport',
      selectedTokensInReport: 'Jetons sélectionnés dans le rapport',
      changedTokensInReport: 'Jetons modifiés dans le rapport',
      hpBar: 'Barre de PV',
      acBar: 'Barre de CA',
      language: 'Langue',
      noEncountersSaved: "Aucune rencontre enregistrée pour l'instant.",
      name: 'Nom',
      deleted: 'Supprimée',
      duplicateFailed: 'Non dupliqués',
      duplicateFailedHint:
        "Image absente de la bibliothèque Roll20 : ajoutez-la à votre bibliothèque ou définissez l'image du jeton manuellement.",
      bloodRemoved: 'Sang effacé',
      clearBlood: 'Effacer le sang',
      hpSetTo: 'Fixés à {hp}',
    },
    ui: {
      menu: 'Menu',
      settings: 'Réglages',
      hideReady: 'Masquer au chargement',
      on: 'Activé',
      off: 'Désactivé',
      showReadyMessageDesc:
        "Chuchote au MJ une courte carte avec les boutons Menu, Aide et Réglages à chaque démarrage du bac à sable de l'API.",
      languageSwitch: 'Cliquez sur un code pour passer à cette langue.',
      applyScalingButton: "Appliquer la mise à l'échelle à la sélection",
      partyScaling: "Mise à l'échelle du groupe",
      customScaling: "Mise à l'échelle personnalisée",
      bossTools: 'Outils de boss',
      bossPresetHint: 'Appliquer le préréglage aux jetons sélectionnés',
      reinforcements: 'Renforts',
      duplicateSelected: 'Dupliquer la sélection :',
      customDuplicate: 'Autre nombre…',
      autoNumber: 'Numéroter la sélection',
      layerVisibility: 'Calque et visibilité',
      moveToLayer: 'Déplacer vers le calque :',
      tokenLayer: 'Calque des jetons',
      gmLayer: 'Calque MJ',
      mapLayer: 'Calque de la carte',
      hideSelected: 'Cacher la sélection',
      revealSelected: 'Révéler la sélection',
      revealReinforcements: 'Révéler sur le calque des jetons',
      positionSaving: 'Sauvegarde des positions',
      savePositions: 'Enregistrer les positions',
      restorePositions: 'Restaurer les positions',
      encounterTemplates: 'Modèles de rencontre',
      saveEncounter: 'Enregistrer la rencontre…',
      loadEncounter: 'Charger la rencontre…',
      deleteEncounter: 'Supprimer la rencontre…',
      listEncounters: 'Liste des rencontres',
      resetRecovery: 'Réinitialisation et récupération',
      resetSelected: 'Réinitialiser la sélection',
      resetPage: 'Réinitialiser la page',
      resetAll: 'Tout réinitialiser',
      reporting: 'Rapports',
      refreshReport: 'Actualiser le rapport',
      selectedReport: 'Sélectionnés',
      changedReport: 'Modifiés',
      clearReport: 'Effacer',
      help: 'Aide',
      rebuildJournals: 'Reconstruire les journaux',
      commandDeck: 'Command Deck',
      deckViewAll: 'Tout',
      deckViewScaling: "Mise à l'échelle",
      deckViewPositioning: 'Positionnement',
      deckViewAdmin: 'Administration',
      deckViewLabel: 'Vue :',
      languageCode: 'Code',
      languageName: 'Langue',
      languageNative: 'Nom natif',
      partySizeLabel: 'Taille du groupe :',
      hpPercentLabel: 'PV % :',
      acModLabel: 'Modificateur de CA :',
      load: 'Charger',
      delete: 'Supprimer',
      quickActions: 'Actions rapides',
      config: 'Configuration',
      quickActionsDesc:
        "Accès rapide aux préréglages de mise à l'échelle du groupe et aux types de boss les plus utilisés.",
      partyScalingDesc:
        "Applique immédiatement la mise à l'échelle aux jetons sélectionnés. Sans sélection, garde les valeurs en attente pour « Appliquer la mise à l'échelle à la sélection ».",
      customScalingDesc:
        "S'applique immédiatement aux jetons sélectionnés. Sans sélection, les valeurs sont gardées en attente : utilisez ensuite « Appliquer la mise à l'échelle à la sélection ».",
      bossToolsDesc:
        'Appliquez des préréglages de rôle aux jetons sélectionnés : Sbire réduit les statistiques, Boss et Légendaire les augmentent.',
      reinforcementsDesc:
        'Dupliquez les jetons sélectionnés sur la carte et numérotez automatiquement les noms de jetons répétés.',
      layerVisibilityDesc:
        'Déplacez les jetons sélectionnés entre les calques ou changez leur visibilité pour les joueurs.',
      positionSavingDesc:
        'Mémorisez les positions des jetons sur la page actuelle et restaurez-les à tout moment.',
      encounterTemplatesDesc:
        "Enregistrez l'état actuel de la page en tant que modèle nommé et restaurez-le lors des sessions futures.",
      resetRecoveryDesc:
        "Rendez aux jetons suivis leurs statistiques d'origine et supprimez leurs données de suivi.",
      reportingDesc:
        "Actualisez le journal d'état avec un résumé des jetons suivis et des modifications appliquées.",
      configDesc:
        "Définissez les barres de jeton qui suivent les PV et la CA et choisissez la langue de l'interface.",
      helpDesc:
        'Consultez la référence complète des commandes ou reconstruisez le Command Deck et le journal d’état.',
      setHpBar1: 'Définir la barre de PV 1',
      setHpBar2: 'Définir la barre de PV 2',
      setAcBar2: 'Définir la barre de CA 2',
      disableAc: 'Désactiver la CA',
      presetReference: 'Référence des préréglages',
      presetReferenceDesc:
        "Ce que chaque préréglage change. Les exemples concernent un monstre avec {hp} PV et une CA de {ac}. Les PV sont arrondis à l'entier le plus proche, et un monstre blessé conserve la même part de ses PV.",
      partyPresets: 'Préréglages de groupe',
      bossPresets: 'Préréglages de boss',
      presetPlayers: 'Joueurs',
      presetChanges: 'Changements',
      presetExample: 'Exemple',
      presetHpSet: 'fixés à {hp}',
      clearBloodCount: 'Effacer le sang ({count})',
      clearBlood_ask: 'Demander',
      clearBlood_always: 'Toujours',
      clearBlood_off: 'Jamais',
      clearBloodDesc:
        "Après la réinitialisation d'une page, une réinitialisation complète ou le chargement d'une rencontre : proposer d'effacer le sang de Blood and Honor, toujours l'effacer, ou le laisser.",
    },
    ready: {
      body: 'Combat Encounter Director {version} est prêt.',
      welcome:
        "Merci d'avoir installé Combat Encounter Director. Ouvrez le journal Command Deck pour toutes les commandes, ou tapez {command} pour le menu rapide.",
      hint: "Pour voir une courte carte « prêt » à chaque démarrage du bac à sable de l'API, activez « {setting} » dans les Réglages.",
    },
    report: {
      summary: 'Résumé',
      generated: 'Généré le',
      tokensOnPage: 'Jetons sur la page',
      trackedTokens: 'Jetons suivis',
      changed: 'Modifiés',
      hiddenGm: 'Cachés (calque MJ)',
      bossesLegendary: 'Boss / Légendaires',
      minions: 'Sbires',
      noTrackedTokens: 'Aucun jeton suivi.',
      tokenCol: 'Jeton',
      layerCol: 'Calque',
      hpCol: 'PV',
      acCol: 'CA',
      presetCol: 'Préréglage',
      deleted: '[supprimé]',
      placeholder: 'Lancez {command} pour remplir ce rapport.',
      statusHandout: 'État',
    },
    presets: {
      solo: 'Solo',
      duo: 'Duo',
      small: 'Petit groupe',
      standard: 'Groupe standard',
      large: 'Grand groupe',
      convention: 'Table de convention',
      massive: 'Table géante',
      minion: 'Sbire',
      elite: 'Élite',
      boss: 'Boss',
      legendary: 'Légendaire',
    },
    chat: {
      error: 'Erreur :',
      example: 'Exemple : {command}',
    },
    help: {
      scaleByPreset: "Mettre à l'échelle avec un préréglage",
      scaleByPartySize: "Mettre à l'échelle selon la taille du groupe",
      setHp: 'Fixer le % de PV',
      setAcModifier: 'Fixer le modificateur de CA',
      applyPendingScaling: "Appliquer la mise à l'échelle en attente",
      bossPreset: 'Préréglage de boss',
      eliteMinion: 'Élite / Sbire',
      legendary: 'Légendaire',
      duplicateTokens: 'Dupliquer les jetons',
      autonumberTokens: 'Numéroter les jetons',
      moveToGmLayer: 'Déplacer vers le calque MJ',
      moveToTokenLayer: 'Déplacer vers le calque des jetons',
      hideSelected: 'Cacher la sélection',
      revealSelected: 'Révéler la sélection',
      revealById: 'Révéler par ID (aussi depuis les Mods)',
      savePositions: 'Enregistrer les positions',
      restorePositions: 'Restaurer les positions',
      saveEncounter: 'Enregistrer une rencontre',
      loadEncounter: 'Charger une rencontre',
      listEncounters: 'Liste des rencontres',
      resetSelected: 'Réinitialiser la sélection',
      resetPage: 'Réinitialiser la page',
      resetAll: 'Tout réinitialiser',
      clearBlood: 'Effacer le sang (Blood and Honor)',
      clearBloodSetting: "Réglage d'effacement du sang",
      reportRefresh: 'Actualiser le rapport',
      reportChanged: 'Rapport des jetons modifiés',
      config: 'Réglages',
      setLanguage: 'Changer de langue',
      readyMessageAtLoad: 'Message « prêt » au chargement',
      rebuildJournals: 'Reconstruire les journaux',
    },
  };

  const TRANSLATION$e = {
    titles: {
      scalingApplied: 'Skalierung angewendet',
      scalingPresetReady: 'Skalierungsvoreinstellung bereit',
      hpUpdated: 'TP-Skalierung aktualisiert',
      acUpdated: 'RK-Skalierung aktualisiert',
      bossPreset: 'Boss-Voreinstellung: {preset}',
      partySize: 'Gruppengröße: {size}',
      reinforcementsCreated: 'Verstärkungen erstellt',
      tokensNumbered: 'Token nummeriert',
      layerChanged: 'Ebene geändert',
      tokensHidden: 'Token versteckt',
      tokensRevealed: 'Token aufgedeckt',
      positionsSaved: 'Positionen gespeichert',
      positionsRestored: 'Positionen wiederhergestellt',
      encounterSaved: 'Begegnung gespeichert',
      encounterLoaded: 'Begegnung geladen',
      encounterDeleted: 'Begegnung gelöscht',
      savedEncounters: 'Gespeicherte Begegnungen',
      tokensReset: 'Token zurückgesetzt',
      pageReset: 'Seite zurückgesetzt',
      allReset: 'Alle Token zurückgesetzt',
      reportUpdated: 'Bericht aktualisiert',
      reportCleared: 'Bericht gelöscht',
      journalsRebuilt: 'Journale neu erstellt',
      deckUpdated: 'Command Deck aktualisiert',
      configUpdated: 'Konfiguration aktualisiert',
      currentConfig: 'Aktuelle Konfiguration',
      help: '{name} – Hilfe',
      bloodCleared: 'Blut entfernt',
    },
    errors: {
      invalidOnOff: '„{value}“ ist weder on noch off.',
      invalidOnOffHint: 'Verwenden Sie on oder off, zum Beispiel {command}.',
      unknownCommand: 'Unbekannter Befehl: „{sub}“.',
      unknownCommandHint: 'Geben Sie !ced help ein, um eine Liste mit Befehlen anzuzeigen.',
      noTokensSelected: 'Keine Token ausgewählt. Wählen Sie zuerst Token auf der Karte aus.',
      unknownScaleAction: 'Unbekannte Skalierungsaktion: „{action}“.',
      scaleActionHint: 'Gültige Aktionen: preset, party, hp, ac, apply',
      unknownPartyPreset: 'Unbekannte Gruppen-Voreinstellung: „{preset}“.',
      partyPresetHint: 'Gültige Voreinstellungen: {presets}',
      missingBossPreset: 'Der Name der Boss-Voreinstellung fehlt.',
      missingBossPresetHint: 'Gültige Voreinstellungen: {presets}',
      unknownBossPreset: 'Unbekannte Boss-Voreinstellung: „{preset}“.',
      unknownBossPresetHint: 'Gültige Voreinstellungen: {presets}',
      unknownReinforceAction: 'Unbekannte Verstärkungsaktion: „{action}“.',
      reinforceActionHint: 'Gültige Aktionen: duplicate, enumerate, show',
      noReinforcementsToReveal: 'Keine kürzlich erstellten Verstärkungen zum Aufdecken.',
      noReinforcementsToRevealHint: 'Verwenden Sie zuerst !ced reinforce duplicate.',
      unknownLayer: 'Unbekannte Ebene: „{layer}“.',
      layerHint: 'Gültige Layer: token, gm, map',
      unknownPositionAction: 'Unbekannte Positionsaktion: „{action}“.',
      positionActionHint: 'Gültige Aktionen: save, restore',
      unknownEncounterAction: 'Unbekannte Begegnungsaktion: „{action}“.',
      encounterActionHint: 'Gültige Aktionen: save, load, delete, list',
      encounterNameRequired: 'Begegnungsname erforderlich.',
      encounterNameRequiredHint: 'Beispiel: !ced encounter save goblin-ambush',
      encounterNotFound: 'Begegnung „{name}“ nicht gefunden.',
      encounterNotFoundHint:
        'Verwenden Sie !ced encounter list, um gespeicherte Begegnungen anzuzeigen.',
      unknownResetScope: 'Unbekannter Zurücksetzungsbereich: „{scope}“.',
      resetScopeHint: 'Gültige Bereiche: selected, page, all',
      unknownReportAction: 'Unbekannte Berichtsaktion: „{action}“.',
      reportActionHint: 'Gültige Aktionen: refresh, selected, changed, clear',
      unknownJournalAction: 'Unbekannte Journalaktion: „{action}“.',
      journalActionHint: 'Gültige Aktionen: rebuild',
      unknownDeckView: 'Unbekannte Deck-Ansicht: „{view}“.',
      deckViewHint: 'Gültige Ansichten: all, scaling, positioning, admin',
      unknownConfigKey: 'Unbekannter Konfigurationsschlüssel: „{key}“.',
      configKeyHint: 'Gültige Einstellungen: hp-bar, ac-bar, clear-blood, language, ready-message',
      invalidHpBar: 'Ungültige TP-Leiste: „{value}“.',
      invalidHpBarHint: 'Gültige Optionen: {options}',
      invalidAcBar: 'Ungültige RK-Leiste: „{value}“.',
      invalidAcBarHint: 'Gültige Optionen: {options}',
      invalidLanguage: 'Ungültige Sprache: „{value}“.',
      invalidLanguageHint: 'Unterstützt: {locales}',
      invalidPartySize:
        'Die Gruppengröße muss eine Zahl zwischen 1 und 30 sein (eingegeben: „{value}“).',
      invalidHpPercent:
        'Der TP-Prozentsatz muss zwischen 1 und 1000 liegen (eingegeben: „{value}“). Beispiel: 150',
      invalidAcModifier:
        'Der RK-Modifikator muss zwischen -10 und +10 liegen (eingegeben: „{value}“). Beispiel: +2',
      damageScalingRemoved:
        'Die Schadensskalierung wurde in Version 1.0.2 entfernt, da dadurch nie etwas am Token geändert wurde. Voreinstellungen skalieren jetzt nur TP und RK; passen Sie die Schadenswürfe selbst an, wenn Sie möchten, dass eine Kreatur härter zuschlägt.',
      invalidDuplicateCount:
        'Die Anzahl der Kopien muss zwischen 1 und 50 liegen (eingegeben: „{value}“). Beispiel: 3',
      invalidEncounterName:
        'Ungültiger Begegnungsname: „{name}“. Namen können Buchstaben, Ziffern, Leerzeichen, Bindestriche und Unterstriche enthalten (maximal 64 Zeichen).',
      invalidEncounterNameHint: 'Beispiel: !ced encounter save goblin-ambush',
      duplicateBurstLimit:
        'Der Vorgang würde {requested} Token erstellen und damit den Grenzwert von {limit} überschreiten. Wählen Sie weniger Token aus oder verwenden Sie eine kleinere Anzahl.',
      unexpectedError: 'Es ist ein unerwarteter Fehler aufgetreten: {message}',
      unexpectedErrorHint: 'Weitere Informationen finden Sie in der API-Konsole.',
      unknownBloodAction: 'Unbekannte Blut-Aktion: „{action}“.',
      bloodActionHint: 'Gültige Aktionen: clear page, clear all',
      bloodNotInstalled: 'Der Mod Blood and Honor ist nicht installiert.',
      invalidClearBlood: 'Ungültige Blut-Einstellung: „{value}“.',
      invalidClearBloodHint: 'Gültige Optionen: {options}',
      directorConflict:
        'Ein anderer Mod verwendet ebenfalls {legacy}, daher reagiert Combat Encounter Director nicht mehr darauf. Stellen Sie Ihre Makros auf {command} um.',
    },
    confirm: {
      scalingPresetPending:
        'Wählen Sie Token aus und klicken Sie dann auf „Skalierung auf Auswahl anwenden“.',
      journalsRebuilt: 'Command Deck und Statusjournal wurden neu generiert.',
      deckUpdated: 'Das Command Deck wurde mit der Ansicht {view} neu generiert.',
      reportCleared: 'Bericht gelöscht.',
      scriptReadyHint: 'Öffnen Sie das Journal „{handout}“ für das Bedienfeld.',
      langSet: 'Die Sprache ist auf {locale} eingestellt.',
    },
    labels: {
      showReadyMessage: 'Bereit-Meldung beim Laden zeigen',
      preset: 'Voreinstellung',
      nearestPreset: 'Nächste Voreinstellung',
      hp: 'TP',
      ac: 'RK',
      acModifier: 'RK-Modifikator',
      appliedTo: 'Angewendet auf',
      copiesPerToken: 'Kopien pro Token',
      totalCreated: 'Insgesamt erstellt',
      renamed: 'Umbenannt',
      layer: 'Ebene',
      moved: 'Verschoben',
      hidden: 'Versteckt',
      revealed: 'Aufgedeckt',
      saved: 'Gespeichert',
      restored: 'Wiederhergestellt',
      noSavedPosition: 'Keine gespeicherte Position',
      tokensCaptured: 'Erfasste Token',
      loaded: 'Geladen',
      missingTokens: 'Fehlende Token',
      reset: 'Zurückgesetzt',
      notTracked: 'Nicht verfolgt',
      tokensInReport: 'Token im Bericht',
      selectedTokensInReport: 'Ausgewählte Token im Bericht',
      changedTokensInReport: 'Geänderte Token im Bericht',
      hpBar: 'TP-Leiste',
      acBar: 'RK-Leiste',
      language: 'Sprache',
      noEncountersSaved: 'Noch keine Begegnungen gespeichert.',
      name: 'Name',
      deleted: 'Gelöscht',
      duplicateFailed: 'Nicht dupliziert',
      duplicateFailedHint:
        'Bild nicht in der Roll20-Bibliothek – fügen Sie es Ihrer Bibliothek hinzu oder legen Sie das Token-Bild manuell fest.',
      bloodRemoved: 'Blut entfernt',
      clearBlood: 'Blut entfernen',
      hpSetTo: 'Auf {hp} gesetzt',
    },
    ui: {
      menu: 'Menü',
      settings: 'Einstellungen',
      hideReady: 'Beim Laden ausblenden',
      on: 'Ein',
      off: 'Aus',
      showReadyMessageDesc:
        'Flüstert der SL bei jedem Start der API-Sandbox eine kurze Karte mit den Schaltflächen Menü, Hilfe und Einstellungen.',
      languageSwitch: 'Klicken Sie auf einen Code, um zu dieser Sprache zu wechseln.',
      applyScalingButton: 'Skalierung auf Auswahl anwenden',
      partyScaling: 'Gruppen-Skalierung',
      customScaling: 'Eigene Skalierung',
      bossTools: 'Boss-Werkzeuge',
      bossPresetHint: 'Voreinstellung auf ausgewählte Token anwenden',
      reinforcements: 'Verstärkungen',
      duplicateSelected: 'Auswahl duplizieren:',
      customDuplicate: 'Andere Anzahl…',
      autoNumber: 'Auswahl automatisch nummerieren',
      layerVisibility: 'Ebene und Sichtbarkeit',
      moveToLayer: 'Zur Ebene verschieben:',
      tokenLayer: 'Token-Ebene',
      gmLayer: 'SL-Ebene',
      mapLayer: 'Kartenebene',
      hideSelected: 'Auswahl verstecken',
      revealSelected: 'Auswahl aufdecken',
      revealReinforcements: 'Auf Token-Ebene aufdecken',
      positionSaving: 'Positionen sichern',
      savePositions: 'Positionen speichern',
      restorePositions: 'Positionen wiederherstellen',
      encounterTemplates: 'Begegnungsvorlagen',
      saveEncounter: 'Begegnung speichern…',
      loadEncounter: 'Begegnung laden…',
      deleteEncounter: 'Begegnung löschen…',
      listEncounters: 'Begegnungen auflisten',
      resetRecovery: 'Zurücksetzen und Wiederherstellen',
      resetSelected: 'Auswahl zurücksetzen',
      resetPage: 'Seite zurücksetzen',
      resetAll: 'Alle zurücksetzen',
      reporting: 'Bericht',
      refreshReport: 'Bericht aktualisieren',
      selectedReport: 'Ausgewählte',
      changedReport: 'Geänderte',
      clearReport: 'Leeren',
      help: 'Hilfe',
      rebuildJournals: 'Journale neu erstellen',
      commandDeck: 'Command Deck',
      deckViewAll: 'Alle',
      deckViewScaling: 'Skalierung',
      deckViewPositioning: 'Positionierung',
      deckViewAdmin: 'Verwaltung',
      deckViewLabel: 'Ansicht:',
      languageCode: 'Code',
      languageName: 'Sprache',
      languageNative: 'Eigenbezeichnung',
      partySizeLabel: 'Gruppengröße:',
      hpPercentLabel: 'TP %:',
      acModLabel: 'RK-Modifikator:',
      load: 'Laden',
      delete: 'Löschen',
      quickActions: 'Schnellaktionen',
      config: 'Konfiguration',
      quickActionsDesc:
        'Schneller Zugriff auf die am häufigsten verwendeten Gruppen-Voreinstellungen und Boss-Typen.',
      partyScalingDesc:
        'Wendet die Skalierung sofort auf ausgewählte Token an. Ohne Auswahl werden die Werte für „Skalierung auf Auswahl anwenden“ vorgemerkt.',
      customScalingDesc:
        'Gilt sofort für ausgewählte Token. Sind keine Token ausgewählt, werden die Werte vorgemerkt; wenden Sie sie dann mit „Skalierung auf Auswahl anwenden“ an.',
      bossToolsDesc:
        'Wenden Sie Rollen-Voreinstellungen auf ausgewählte Token an – Scherge senkt die Werte, Boss und Legendär erhöhen sie.',
      reinforcementsDesc:
        'Duplizieren Sie ausgewählte Token auf der Karte und nummerieren Sie wiederholte Token-Namen automatisch.',
      layerVisibilityDesc:
        'Verschieben Sie ausgewählte Token zwischen Ebenen oder schalten Sie ihre Sichtbarkeit für Spieler um.',
      positionSavingDesc:
        'Merken Sie sich die Token-Positionen auf der aktuellen Seite und stellen Sie sie jederzeit wieder her.',
      encounterTemplatesDesc:
        'Speichern Sie den aktuellen Zustand der Seite als benannte Vorlage und stellen Sie ihn in späteren Sitzungen wieder her.',
      resetRecoveryDesc:
        'Stellen Sie die ursprünglichen Werte der verfolgten Token wieder her und entfernen Sie ihre Aufzeichnungen.',
      reportingDesc:
        'Aktualisieren Sie das Statusjournal mit einer Zusammenfassung der verfolgten Token und angewendeten Änderungen.',
      configDesc:
        'Legen Sie fest, welche Token-Leisten TP und RK anzeigen, und wählen Sie die Sprache der Benutzeroberfläche aus.',
      helpDesc:
        'Sehen Sie sich die vollständige Befehlsübersicht an oder erstellen Sie das Command Deck und das Statusjournal neu.',
      setHpBar1: 'TP-Leiste 1 festlegen',
      setHpBar2: 'TP-Leiste 2 festlegen',
      setAcBar2: 'RK-Leiste 2 festlegen',
      disableAc: 'RK deaktivieren',
      presetReference: 'Voreinstellungen im Überblick',
      presetReferenceDesc:
        'Was jede Voreinstellung ändert. Die Beispiele gelten für ein Monster mit {hp} TP und RK {ac}. Die TP werden auf die nächste ganze Zahl gerundet und ein verwundetes Monster behält den gleichen Anteil seiner TP.',
      partyPresets: 'Gruppen-Voreinstellungen',
      bossPresets: 'Boss-Voreinstellungen',
      presetPlayers: 'Spieler',
      presetChanges: 'Änderungen',
      presetExample: 'Beispiel',
      presetHpSet: 'auf {hp} gesetzt',
      clearBloodCount: 'Blut entfernen ({count})',
      clearBlood_ask: 'Fragen',
      clearBlood_always: 'Immer',
      clearBlood_off: 'Nie',
      clearBloodDesc:
        'Nach dem Zurücksetzen einer Seite oder aller Token oder nach dem Laden einer Begegnung: fragen, ob das Blut von Blood and Honor entfernt werden soll, es immer entfernen oder liegen lassen.',
    },
    ready: {
      body: 'Combat Encounter Director {version} ist bereit.',
      welcome:
        'Danke, dass Sie Combat Encounter Director installiert haben. Öffnen Sie das Handout Command Deck für alle Steuerelemente oder tippen Sie {command} für das Schnellmenü.',
      hint: 'Um bei jedem Start der API-Sandbox eine kurze Bereit-Karte zu sehen, schalten Sie „{setting}“ in den Einstellungen ein.',
    },
    report: {
      summary: 'Zusammenfassung',
      generated: 'Erstellt',
      tokensOnPage: 'Token auf der Seite',
      trackedTokens: 'Verfolgte Token',
      changed: 'Geändert',
      hiddenGm: 'Versteckt (SL-Ebene)',
      bossesLegendary: 'Bosse / Legendäre',
      minions: 'Schergen',
      noTrackedTokens: 'Keine verfolgten Token.',
      tokenCol: 'Token',
      layerCol: 'Ebene',
      hpCol: 'TP',
      acCol: 'RK',
      presetCol: 'Voreinstellung',
      deleted: '[gelöscht]',
      placeholder: 'Führen Sie {command} aus, um diesen Bericht zu füllen.',
      statusHandout: 'Status',
    },
    presets: {
      solo: 'Solo',
      duo: 'Duo',
      small: 'Kleine Gruppe',
      standard: 'Normale Gruppe',
      large: 'Große Gruppe',
      convention: 'Convention-Tisch',
      massive: 'Riesiger Tisch',
      minion: 'Scherge',
      elite: 'Elite',
      boss: 'Boss',
      legendary: 'Legendär',
    },
    chat: {
      error: 'Fehler:',
      example: 'Beispiel: {command}',
    },
    help: {
      scaleByPreset: 'Nach Voreinstellung skalieren',
      scaleByPartySize: 'Nach Gruppengröße skalieren',
      setHp: 'TP in % festlegen',
      setAcModifier: 'RK-Modifikator festlegen',
      applyPendingScaling: 'Vorgemerkte Skalierung anwenden',
      bossPreset: 'Boss-Voreinstellung',
      eliteMinion: 'Elite / Scherge',
      legendary: 'Legendär',
      duplicateTokens: 'Token duplizieren',
      autonumberTokens: 'Token automatisch nummerieren',
      moveToGmLayer: 'Auf die SL-Ebene verschieben',
      moveToTokenLayer: 'Auf die Token-Ebene verschieben',
      hideSelected: 'Auswahl verstecken',
      revealSelected: 'Auswahl aufdecken',
      revealById: 'Nach ID aufdecken (auch aus Mods)',
      savePositions: 'Positionen speichern',
      restorePositions: 'Positionen wiederherstellen',
      saveEncounter: 'Begegnung speichern',
      loadEncounter: 'Begegnung laden',
      listEncounters: 'Begegnungen auflisten',
      resetSelected: 'Auswahl zurücksetzen',
      resetPage: 'Seite zurücksetzen',
      resetAll: 'Alle zurücksetzen',
      clearBlood: 'Blut entfernen (Blood and Honor)',
      clearBloodSetting: 'Einstellung zum Blutentfernen',
      reportRefresh: 'Bericht aktualisieren',
      reportChanged: 'Bericht über geänderte Token',
      config: 'Einstellungen',
      setLanguage: 'Sprache festlegen',
      readyMessageAtLoad: 'Bereit-Meldung beim Laden',
      rebuildJournals: 'Journale neu erstellen',
    },
  };

  const TRANSLATION$d = {
    titles: {
      scalingApplied: 'Η κλιμάκωση εφαρμόστηκε',
      scalingPresetReady: 'Η προεπιλογή κλιμάκωσης είναι έτοιμη',
      hpUpdated: 'Η κλιμάκωση ΠΖ ενημερώθηκε',
      acUpdated: 'Η κλιμάκωση ΚΘ ενημερώθηκε',
      bossPreset: 'Προεπιλογή boss: {preset}',
      partySize: 'Μέγεθος ομάδας: {size}',
      reinforcementsCreated: 'Δημιουργήθηκαν ενισχύσεις',
      tokensNumbered: 'Τα token αριθμήθηκαν',
      layerChanged: 'Άλλαξε το επίπεδο',
      tokensHidden: 'Τα token κρύφτηκαν',
      tokensRevealed: 'Τα token αποκαλύφθηκαν',
      positionsSaved: 'Οι θέσεις αποθηκεύτηκαν',
      positionsRestored: 'Οι θέσεις αποκαταστάθηκαν',
      encounterSaved: 'Η συνάντηση αποθηκεύτηκε',
      encounterLoaded: 'Η συνάντηση φορτώθηκε',
      encounterDeleted: 'Η συνάντηση διαγράφηκε',
      savedEncounters: 'Αποθηκευμένες συναντήσεις',
      tokensReset: 'Τα token επαναφέρθηκαν',
      pageReset: 'Η σελίδα επαναφέρθηκε',
      allReset: 'Όλα τα token επαναφέρθηκαν',
      reportUpdated: 'Η αναφορά ενημερώθηκε',
      reportCleared: 'Η αναφορά εκκαθαρίστηκε',
      journalsRebuilt: 'Τα ημερολόγια ανακατασκευάστηκαν',
      deckUpdated: 'Ενημερώθηκε το Command Deck',
      configUpdated: 'Η διαμόρφωση ενημερώθηκε',
      currentConfig: 'Τρέχουσα διαμόρφωση',
      help: '{name} — Βοήθεια',
      bloodCleared: 'Το αίμα αφαιρέθηκε',
    },
    errors: {
      invalidOnOff: 'Το «{value}» δεν είναι ούτε on ούτε off.',
      invalidOnOffHint: 'Χρησιμοποιήστε on ή off, για παράδειγμα {command}.',
      unknownCommand: 'Άγνωστη εντολή: "{sub}".',
      unknownCommandHint: 'Πληκτρολογήστε !ced help για μια λίστα εντολών.',
      noTokensSelected: 'Δεν έχουν επιλεγεί token. Επιλέξτε πρώτα token στον χάρτη.',
      unknownScaleAction: 'Άγνωστη ενέργεια κλιμάκωσης: "{action}".',
      scaleActionHint: 'Έγκυρες ενέργειες: preset, party, hp, ac, apply',
      unknownPartyPreset: 'Άγνωστη προεπιλογή ομάδας: "{preset}".',
      partyPresetHint: 'Έγκυρες προεπιλογές: {presets}',
      missingBossPreset: 'Λείπει το όνομα της προεπιλογής boss.',
      missingBossPresetHint: 'Έγκυρες προεπιλογές: {presets}',
      unknownBossPreset: 'Άγνωστη προεπιλογή boss: "{preset}".',
      unknownBossPresetHint: 'Έγκυρες προεπιλογές: {presets}',
      unknownReinforceAction: 'Άγνωστη ενέργεια ενισχύσεων: "{action}".',
      reinforceActionHint: 'Έγκυρες ενέργειες: duplicate, enumerate, show',
      noReinforcementsToReveal: 'Δεν υπάρχουν πρόσφατες ενισχύσεις προς αποκάλυψη.',
      noReinforcementsToRevealHint: 'Χρησιμοποιήστε πρώτα το !ced reinforce duplicate.',
      unknownLayer: 'Άγνωστο επίπεδο: "{layer}".',
      layerHint: 'Έγκυρα επίπεδα: token, gm, map',
      unknownPositionAction: 'Άγνωστη ενέργεια θέσης: "{action}".',
      positionActionHint: 'Έγκυρες ενέργειες: save, restore',
      unknownEncounterAction: 'Άγνωστη ενέργεια συνάντησης: "{action}".',
      encounterActionHint: 'Έγκυρες ενέργειες: save, load, delete, list',
      encounterNameRequired: 'Απαιτείται όνομα συνάντησης.',
      encounterNameRequiredHint: 'Παράδειγμα: !ced encounter save goblin-ambush',
      encounterNotFound: 'Η συνάντηση "{name}" δεν βρέθηκε.',
      encounterNotFoundHint:
        'Χρησιμοποιήστε το !ced encounter list για να δείτε τις αποθηκευμένες συναντήσεις.',
      unknownResetScope: 'Άγνωστο εύρος επαναφοράς: "{scope}".',
      resetScopeHint: 'Έγκυρα πεδία: selected, page, all',
      unknownReportAction: 'Άγνωστη ενέργεια αναφοράς: "{action}".',
      reportActionHint: 'Έγκυρες ενέργειες: refresh, selected, changed, clear',
      unknownJournalAction: 'Άγνωστη ενέργεια ημερολογίου: "{action}".',
      journalActionHint: 'Έγκυρες ενέργειες: rebuild',
      unknownDeckView: 'Άγνωστη προβολή Command Deck: "{view}".',
      deckViewHint: 'Έγκυρες προβολές: all, scaling, positioning, admin',
      unknownConfigKey: 'Άγνωστο κλειδί διαμόρφωσης: "{key}".',
      configKeyHint: 'Έγκυρες ρυθμίσεις: hp-bar, ac-bar, clear-blood, language, ready-message',
      invalidHpBar: 'Μη έγκυρη μπάρα ΠΖ: "{value}".',
      invalidHpBarHint: 'Έγκυρες επιλογές: {options}',
      invalidAcBar: 'Μη έγκυρη μπάρα ΚΘ: "{value}".',
      invalidAcBarHint: 'Έγκυρες επιλογές: {options}',
      invalidLanguage: 'Μη έγκυρη γλώσσα: "{value}".',
      invalidLanguageHint: 'Υποστηρίζεται: {locales}',
      invalidPartySize:
        'Το μέγεθος της ομάδας πρέπει να είναι αριθμός μεταξύ 1 και 30 (δόθηκε "{value}").',
      invalidHpPercent:
        'Το ποσοστό ΠΖ πρέπει να είναι μεταξύ 1 και 1000 (δόθηκε "{value}"). Παράδειγμα: 150',
      invalidAcModifier:
        'Ο τροποποιητής ΚΘ πρέπει να είναι μεταξύ -10 και +10 (δόθηκε "{value}"). Παράδειγμα: +2',
      damageScalingRemoved:
        'Η κλιμάκωση ζημιάς καταργήθηκε στην έκδοση 1.0.2 επειδή δεν άλλαζε ποτέ τίποτα στο token. Οι προεπιλογές κλιμακώνουν πλέον μόνο ΠΖ και ΚΘ· αν θέλετε ένα πλάσμα να χτυπά πιο δυνατά, αλλάξτε μόνοι σας τις ρίψεις ζημιάς.',
      invalidDuplicateCount:
        'Ο αριθμός αντιγράφων πρέπει να είναι μεταξύ 1 και 50 (δόθηκε "{value}"). Παράδειγμα: 3',
      invalidEncounterName:
        'Μη έγκυρο όνομα συνάντησης: "{name}". Τα ονόματα μπορεί να περιέχουν γράμματα, ψηφία, κενά, παύλες και κάτω παύλες (έως 64 χαρακτήρες).',
      invalidEncounterNameHint: 'Παράδειγμα: !ced encounter save goblin-ambush',
      duplicateBurstLimit:
        'Η λειτουργία θα δημιουργούσε {requested} token, πάνω από το όριο των {limit}. Επιλέξτε λιγότερα token ή χρησιμοποιήστε μικρότερο αριθμό.',
      unexpectedError: 'Παρουσιάστηκε ένα μη αναμενόμενο σφάλμα: {message}',
      unexpectedErrorHint: 'Ελέγξτε την κονσόλα API για λεπτομέρειες.',
      unknownBloodAction: 'Άγνωστη ενέργεια αίματος: "{action}".',
      bloodActionHint: 'Έγκυρες ενέργειες: clear page, clear all',
      bloodNotInstalled: 'Το Mod Blood and Honor δεν είναι εγκατεστημένο.',
      invalidClearBlood: 'Μη έγκυρη ρύθμιση αίματος: "{value}".',
      invalidClearBloodHint: 'Έγκυρες επιλογές: {options}',
      directorConflict:
        'Ένα άλλο Mod χρησιμοποιεί επίσης το {legacy}, οπότε το Combat Encounter Director δεν απαντά πλέον σε αυτό. Αλλάξτε τις μακροεντολές σας ώστε να χρησιμοποιούν το {command}.',
    },
    confirm: {
      scalingPresetPending:
        'Επιλέξτε token και κάντε κλικ στο «Εφαρμογή κλιμάκωσης στα επιλεγμένα».',
      journalsRebuilt: 'Το Command Deck και το ημερολόγιο κατάστασης δημιουργήθηκαν ξανά.',
      deckUpdated: 'Το Command Deck δημιουργήθηκε ξανά με την προβολή {view}.',
      reportCleared: 'Η αναφορά εκκαθαρίστηκε.',
      scriptReadyHint: 'Ανοίξτε το ημερολόγιο {handout} για τον πίνακα ελέγχου.',
      langSet: 'Η γλώσσα ορίστηκε σε {locale}.',
    },
    labels: {
      showReadyMessage: 'Εμφάνιση μηνύματος ετοιμότητας κατά τη φόρτωση',
      preset: 'Προεπιλογή',
      nearestPreset: 'Πλησιέστερη προεπιλογή',
      hp: 'ΠΖ',
      ac: 'ΚΘ',
      acModifier: 'Τροποποιητής ΚΘ',
      appliedTo: 'Εφαρμόστηκε σε',
      copiesPerToken: 'Αντίγραφα ανά token',
      totalCreated: 'Σύνολο που δημιουργήθηκε',
      renamed: 'Μετονομάστηκαν',
      layer: 'Επίπεδο',
      moved: 'Μετακινήθηκαν',
      hidden: 'Κρύφτηκαν',
      revealed: 'Αποκαλύφθηκαν',
      saved: 'Αποθηκεύτηκαν',
      restored: 'Αποκαταστάθηκαν',
      noSavedPosition: 'Δεν υπάρχει αποθηκευμένη θέση',
      tokensCaptured: 'Token που καταγράφηκαν',
      loaded: 'Φορτώθηκε',
      missingTokens: 'Token που λείπουν',
      reset: 'Επαναφέρθηκαν',
      notTracked: 'Δεν παρακολουθούνται',
      tokensInReport: 'Token στην αναφορά',
      selectedTokensInReport: 'Επιλεγμένα token στην αναφορά',
      changedTokensInReport: 'Αλλαγμένα token στην αναφορά',
      hpBar: 'Μπάρα ΠΖ',
      acBar: 'Μπάρα ΚΘ',
      language: 'Γλώσσα',
      noEncountersSaved: 'Δεν έχουν αποθηκευτεί ακόμη συναντήσεις.',
      name: 'Όνομα',
      deleted: 'Διαγράφηκε',
      duplicateFailed: 'Δεν αντιγράφηκαν',
      duplicateFailedHint:
        'Η εικόνα δεν βρίσκεται στη βιβλιοθήκη Roll20 — προσθέστε τη στη βιβλιοθήκη σας ή ορίστε την εικόνα του token χειροκίνητα.',
      bloodRemoved: 'Το αίμα αφαιρέθηκε',
      clearBlood: 'Αφαίρεση αίματος',
      hpSetTo: 'Ορίζονται σε {hp}',
    },
    ui: {
      menu: 'Μενού',
      settings: 'Ρυθμίσεις',
      hideReady: 'Απόκρυψη κατά τη φόρτωση',
      on: 'Ενεργό',
      off: 'Ανενεργό',
      showReadyMessageDesc:
        'Ψιθυρίζει στον ΑΠ μια σύντομη κάρτα με τα κουμπιά Μενού, Βοήθεια και Ρυθμίσεις κάθε φορά που ξεκινά το sandbox του API.',
      languageSwitch: 'Κάντε κλικ σε έναν κωδικό για να αλλάξετε σε εκείνη τη γλώσσα.',
      applyScalingButton: 'Εφαρμογή κλιμάκωσης στα επιλεγμένα',
      partyScaling: 'Κλιμάκωση ομάδας',
      customScaling: 'Προσαρμοσμένη κλιμάκωση',
      bossTools: 'Εργαλεία boss',
      bossPresetHint: 'Εφαρμογή προεπιλογής στα επιλεγμένα token',
      reinforcements: 'Ενισχύσεις',
      duplicateSelected: 'Αντιγραφή επιλεγμένων:',
      customDuplicate: 'Άλλος αριθμός…',
      autoNumber: 'Αρίθμηση επιλεγμένων',
      layerVisibility: 'Επίπεδο & Ορατότητα',
      moveToLayer: 'Μετακίνηση στο επίπεδο:',
      tokenLayer: 'Επίπεδο token',
      gmLayer: 'Επίπεδο ΑΠ',
      mapLayer: 'Επίπεδο χάρτη',
      hideSelected: 'Απόκρυψη επιλεγμένων',
      revealSelected: 'Αποκάλυψη επιλεγμένων',
      revealReinforcements: 'Αποκάλυψη στο επίπεδο token',
      positionSaving: 'Αποθήκευση θέσεων',
      savePositions: 'Αποθήκευση θέσεων',
      restorePositions: 'Επαναφορά θέσεων',
      encounterTemplates: 'Πρότυπα συνάντησης',
      saveEncounter: 'Αποθήκευση συνάντησης…',
      loadEncounter: 'Φόρτωση συνάντησης…',
      deleteEncounter: 'Διαγραφή συνάντησης…',
      listEncounters: 'Λίστα συναντήσεων',
      resetRecovery: 'Επαναφορά & ανάκτηση',
      resetSelected: 'Επαναφορά επιλεγμένων',
      resetPage: 'Επαναφορά σελίδας',
      resetAll: 'Επαναφορά όλων',
      reporting: 'Αναφορά',
      refreshReport: 'Ανανέωση αναφοράς',
      selectedReport: 'Επιλεγμένα',
      changedReport: 'Αλλαγμένα',
      clearReport: 'Εκκαθάριση',
      help: 'Βοήθεια',
      rebuildJournals: 'Ανακατασκευή ημερολογίων',
      commandDeck: 'Command Deck',
      deckViewAll: 'Όλα',
      deckViewScaling: 'Κλιμάκωση',
      deckViewPositioning: 'Θέσεις',
      deckViewAdmin: 'Διαχείριση',
      deckViewLabel: 'Προβολή:',
      languageCode: 'Κωδικός',
      languageName: 'Γλώσσα',
      languageNative: 'Τοπικό όνομα',
      partySizeLabel: 'Μέγεθος ομάδας:',
      hpPercentLabel: 'ΠΖ %:',
      acModLabel: 'Τροποποιητής ΚΘ:',
      load: 'Φόρτωση',
      delete: 'Διαγραφή',
      quickActions: 'Γρήγορες ενέργειες',
      config: 'Διαμόρφωση',
      quickActionsDesc:
        'Γρήγορη πρόσβαση στις πιο χρησιμοποιούμενες προεπιλογές ομάδας και τύπους boss.',
      partyScalingDesc:
        'Εφαρμόζει αμέσως την κλιμάκωση στα επιλεγμένα token. Χωρίς επιλογή, κρατά τις τιμές για το «Εφαρμογή κλιμάκωσης στα επιλεγμένα».',
      customScalingDesc:
        'Εφαρμόζεται αμέσως στα επιλεγμένα token. Αν δεν έχουν επιλεγεί token, οι τιμές κρατούνται· έπειτα πατήστε «Εφαρμογή κλιμάκωσης στα επιλεγμένα».',
      bossToolsDesc:
        'Εφαρμόστε προεπιλογές ρόλων στα επιλεγμένα token — το Τσιράκι μειώνει τα στατιστικά, ενώ ο Boss και ο Θρυλικός τα αυξάνουν.',
      reinforcementsDesc:
        'Αντιγράψτε τα επιλεγμένα token στον χάρτη και αριθμήστε αυτόματα τα ονόματα που επαναλαμβάνονται.',
      layerVisibilityDesc:
        'Μετακινήστε τα επιλεγμένα token μεταξύ επιπέδων ή αλλάξτε την ορατότητά τους για τους παίκτες.',
      positionSavingDesc:
        'Αποθηκεύστε τις θέσεις των token στην τρέχουσα σελίδα και επαναφέρετέ τις ανά πάσα στιγμή.',
      encounterTemplatesDesc:
        'Αποθηκεύστε την τρέχουσα κατάσταση της σελίδας ως πρότυπο με όνομα και επαναφέρετέ την σε μελλοντικές συνεδρίες.',
      resetRecoveryDesc:
        'Επαναφέρετε τα token που παρακολουθούνται στα αρχικά τους στατιστικά και αφαιρέστε τα δεδομένα παρακολούθησης.',
      reportingDesc:
        'Ανανεώστε το ημερολόγιο κατάστασης με μια σύνοψη των token που παρακολουθούνται και των αλλαγών που εφαρμόστηκαν.',
      configDesc:
        'Ορίστε ποιες μπάρες token δείχνουν ΠΖ και ΚΘ και επιλέξτε τη γλώσσα της διεπαφής.',
      helpDesc:
        'Δείτε όλες τις εντολές ή δημιουργήστε ξανά το Command Deck και το ημερολόγιο κατάστασης.',
      setHpBar1: 'Ορισμός μπάρας ΠΖ 1',
      setHpBar2: 'Ορισμός μπάρας ΠΖ 2',
      setAcBar2: 'Ορισμός μπάρας ΚΘ 2',
      disableAc: 'Απενεργοποίηση ΚΘ',
      presetReference: 'Επισκόπηση προεπιλογών',
      presetReferenceDesc:
        'Τι αλλάζει κάθε προεπιλογή. Τα παραδείγματα αφορούν ένα τέρας με {hp} ΠΖ και ΚΘ {ac}. Οι ΠΖ στρογγυλοποιούνται στον πλησιέστερο ακέραιο και ένα πληγωμένο τέρας διατηρεί το ίδιο ποσοστό των ΠΖ του.',
      partyPresets: 'Προεπιλογές ομάδας',
      bossPresets: 'Προεπιλογές boss',
      presetPlayers: 'Παίκτες',
      presetChanges: 'Αλλαγές',
      presetExample: 'Παράδειγμα',
      presetHpSet: 'ορίζονται σε {hp}',
      clearBloodCount: 'Αφαίρεση αίματος ({count})',
      clearBlood_ask: 'Ερώτηση',
      clearBlood_always: 'Πάντα',
      clearBlood_off: 'Ποτέ',
      clearBloodDesc:
        'Μετά από επαναφορά σελίδας, πλήρη επαναφορά ή φόρτωση συνάντησης: ρωτά αν θα αφαιρεθεί το αίμα του Blood and Honor, το αφαιρεί πάντα ή το αφήνει.',
    },
    ready: {
      body: 'Το Combat Encounter Director {version} είναι έτοιμο.',
      welcome:
        'Ευχαριστούμε που εγκαταστήσατε το Combat Encounter Director. Ανοίξτε το ημερολόγιο Command Deck για όλα τα κουμπιά ή πληκτρολογήστε {command} για το γρήγορο μενού.',
      hint: 'Για να βλέπετε μια σύντομη κάρτα ετοιμότητας κάθε φορά που ξεκινά το sandbox του API, ενεργοποιήστε το «{setting}» στις Ρυθμίσεις.',
    },
    report: {
      summary: 'Περίληψη',
      generated: 'Δημιουργήθηκε',
      tokensOnPage: 'Token στη σελίδα',
      trackedTokens: 'Token υπό παρακολούθηση',
      changed: 'Αλλαγμένα',
      hiddenGm: 'Κρυμμένα (επίπεδο ΑΠ)',
      bossesLegendary: 'Boss / Θρυλικά',
      minions: 'Τσιράκια',
      noTrackedTokens: 'Δεν υπάρχουν token υπό παρακολούθηση.',
      tokenCol: 'Token',
      layerCol: 'Επίπεδο',
      hpCol: 'ΠΖ',
      acCol: 'ΚΘ',
      presetCol: 'Προεπιλογή',
      deleted: '[διαγράφηκε]',
      placeholder: 'Εκτελέστε {command} για να συμπληρωθεί αυτή η αναφορά.',
      statusHandout: 'Κατάσταση',
    },
    presets: {
      solo: 'Σόλο',
      duo: 'Ντουέτο',
      small: 'Μικρή ομάδα',
      standard: 'Κανονική ομάδα',
      large: 'Μεγάλη ομάδα',
      convention: 'Τραπέζι εκδήλωσης',
      massive: 'Τεράστιο τραπέζι',
      minion: 'Τσιράκι',
      elite: 'Επίλεκτος',
      boss: 'Boss',
      legendary: 'Θρυλικός',
    },
    chat: {
      error: 'Σφάλμα:',
      example: 'Παράδειγμα: {command}',
    },
    help: {
      scaleByPreset: 'Κλιμάκωση με προεπιλογή',
      scaleByPartySize: 'Κλιμάκωση κατά μέγεθος ομάδας',
      setHp: 'Ορισμός ΠΖ σε %',
      setAcModifier: 'Ορισμός τροποποιητή ΚΘ',
      applyPendingScaling: 'Εφαρμογή εκκρεμούς κλιμάκωσης',
      bossPreset: 'Προεπιλογή Boss',
      eliteMinion: 'Επίλεκτος / Τσιράκι',
      legendary: 'Θρυλικός',
      duplicateTokens: 'Αντιγραφή token',
      autonumberTokens: 'Αρίθμηση token',
      moveToGmLayer: 'Μετακίνηση στο επίπεδο ΑΠ',
      moveToTokenLayer: 'Μετακίνηση στο επίπεδο token',
      hideSelected: 'Απόκρυψη επιλεγμένων',
      revealSelected: 'Αποκάλυψη επιλεγμένων',
      revealById: 'Αποκάλυψη με ID (και από άλλα Mods)',
      savePositions: 'Αποθήκευση θέσεων',
      restorePositions: 'Επαναφορά θέσεων',
      saveEncounter: 'Αποθήκευση συνάντησης',
      loadEncounter: 'Φόρτωση συνάντησης',
      listEncounters: 'Λίστα συναντήσεων',
      resetSelected: 'Επαναφορά επιλεγμένων',
      resetPage: 'Επαναφορά σελίδας',
      resetAll: 'Επαναφορά όλων',
      clearBlood: 'Αφαίρεση αίματος (Blood and Honor)',
      clearBloodSetting: 'Ρύθμιση αφαίρεσης αίματος',
      reportRefresh: 'Ανανέωση αναφοράς',
      reportChanged: 'Αναφορά αλλαγμένων token',
      config: 'Ρυθμίσεις',
      setLanguage: 'Ορισμός γλώσσας',
      readyMessageAtLoad: 'Μήνυμα ετοιμότητας κατά τη φόρτωση',
      rebuildJournals: 'Ανακατασκευή ημερολογίων',
    },
  };

  const TRANSLATION$c = {
    titles: {
      scalingApplied: 'ההתאמה הוחלה',
      scalingPresetReady: 'ההגדרה מראש מוכנה להחלה',
      hpUpdated: 'התאמת הנ״פ עודכנה',
      acUpdated: 'התאמת הד״ש עודכנה',
      bossPreset: 'הגדרת בוס: {preset}',
      partySize: 'גודל הקבוצה: {size}',
      reinforcementsCreated: 'התגבורת נוצרה',
      tokensNumbered: 'האסימונים מוספרו',
      layerChanged: 'השכבה שונתה',
      tokensHidden: 'האסימונים הוסתרו',
      tokensRevealed: 'האסימונים נחשפו',
      positionsSaved: 'המיקומים נשמרו',
      positionsRestored: 'המיקומים שוחזרו',
      encounterSaved: 'המפגש נשמר',
      encounterLoaded: 'המפגש נטען',
      encounterDeleted: 'המפגש נמחק',
      savedEncounters: 'מפגשים שמורים',
      tokensReset: 'האסימונים אופסו',
      pageReset: 'הדף אופס',
      allReset: 'כל האסימונים אופסו',
      reportUpdated: 'הדוח עודכן',
      reportCleared: 'הדוח נמחק',
      journalsRebuilt: 'היומנים נבנו מחדש',
      deckUpdated: 'ה-Command Deck עודכן',
      configUpdated: 'התצורה עודכנה',
      currentConfig: 'התצורה הנוכחית',
      help: '{name} — עזרה',
      bloodCleared: 'הדם נוקה',
    },
    errors: {
      invalidOnOff: '"{value}" אינו on או off.',
      invalidOnOffHint: 'השתמשו ב-on או ב-off, למשל {command}.',
      unknownCommand: 'פקודה לא ידועה: "{sub}".',
      unknownCommandHint: 'הקלידו !ced help לקבלת רשימת הפקודות.',
      noTokensSelected: 'לא נבחרו אסימונים. בחרו תחילה אסימונים במפה.',
      unknownScaleAction: 'פעולת התאמה לא ידועה: "{action}".',
      scaleActionHint: 'פעולות חוקיות: preset, party, hp, ac, apply',
      unknownPartyPreset: 'הגדרת קבוצה לא ידועה: "{preset}".',
      partyPresetHint: 'הגדרות מראש תקפות: {presets}',
      missingBossPreset: 'חסר שם של הגדרת בוס.',
      missingBossPresetHint: 'הגדרות מראש תקפות: {presets}',
      unknownBossPreset: 'הגדרת בוס לא ידועה: "{preset}".',
      unknownBossPresetHint: 'הגדרות מראש תקפות: {presets}',
      unknownReinforceAction: 'פעולת תגבורת לא ידועה: "{action}".',
      reinforceActionHint: 'פעולות חוקיות: duplicate, enumerate, show',
      noReinforcementsToReveal: 'אין תגבורת שנוצרה לאחרונה לחשיפה.',
      noReinforcementsToRevealHint: 'השתמשו תחילה ב-!ced reinforce duplicate.',
      unknownLayer: 'שכבה לא ידועה: "{layer}".',
      layerHint: 'שכבות תקפות: token, gm, map',
      unknownPositionAction: 'פעולת מיקום לא ידועה: "{action}".',
      positionActionHint: 'פעולות חוקיות: save, restore',
      unknownEncounterAction: 'פעולת מפגש לא ידועה: "{action}".',
      encounterActionHint: 'פעולות חוקיות: save, load, delete, list',
      encounterNameRequired: 'נדרש שם מפגש.',
      encounterNameRequiredHint: 'דוגמה: !ced encounter save goblin-ambush',
      encounterNotFound: 'המפגש "{name}" לא נמצא.',
      encounterNotFoundHint: 'השתמשו ב-!ced encounter list כדי לראות מפגשים שמורים.',
      unknownResetScope: 'היקף איפוס לא ידוע: "{scope}".',
      resetScopeHint: 'היקפים תקפים: selected, page, all',
      unknownReportAction: 'פעולת דוח לא ידועה: "{action}".',
      reportActionHint: 'פעולות חוקיות: refresh, selected, changed, clear',
      unknownJournalAction: 'פעולת יומן לא ידועה: "{action}".',
      journalActionHint: 'פעולות תקפות: rebuild',
      unknownDeckView: 'תצוגת Command Deck לא ידועה: "{view}".',
      deckViewHint: 'תצוגות תקפות: all, scaling, positioning, admin',
      unknownConfigKey: 'מפתח תצורה לא ידוע: "{key}".',
      configKeyHint: 'הגדרות תקפות: hp-bar, ac-bar, clear-blood, language, ready-message',
      invalidHpBar: 'פס נ״פ לא תקף: "{value}".',
      invalidHpBarHint: 'אפשרויות חוקיות: {options}',
      invalidAcBar: 'פס ד״ש לא תקף: "{value}".',
      invalidAcBarHint: 'אפשרויות חוקיות: {options}',
      invalidLanguage: 'שפה לא חוקית: "{value}".',
      invalidLanguageHint: 'נתמך: {locales}',
      invalidPartySize: 'גודל הקבוצה חייב להיות מספר בין 1 ל-30 (הוזן "{value}").',
      invalidHpPercent: 'אחוז הנ״פ חייב להיות בין 1 ל-1000 (הוזן "{value}"). דוגמה: 150',
      invalidAcModifier: 'משנה הד״ש חייב להיות בין -10 ל-+10 (הוזן "{value}"). דוגמה: +2',
      damageScalingRemoved:
        'התאמת הנזק הוסרה בגרסה 1.0.2 מפני שמעולם לא שינתה דבר באסימון. ההגדרות מראש משנות כעת רק נ״פ וד״ש; אם תרצו שיצור יפגע חזק יותר, שנו את הטלות הנזק בעצמכם.',
      invalidDuplicateCount: 'מספר העותקים חייב להיות בין 1 ל-50 (הוזן "{value}"). דוגמה: 3',
      invalidEncounterName:
        'שם מפגש לא חוקי: "{name}". שמות עשויים להכיל אותיות, ספרות, רווחים, מקפים וקווים תחתונים (מקסימום 64 תווים).',
      invalidEncounterNameHint: 'דוגמה: !ced encounter save goblin-ambush',
      duplicateBurstLimit:
        'הפעולה תיצור {requested} אסימונים ותחרוג מהמגבלה של {limit}. בחרו פחות אסימונים או השתמשו במספר קטן יותר.',
      unexpectedError: 'אירעה שגיאה בלתי צפויה: {message}',
      unexpectedErrorHint: 'בדקו את מסוף ה-API לפרטים.',
      unknownBloodAction: 'פעולת דם לא מוכרת: "{action}".',
      bloodActionHint: 'פעולות תקפות: clear page, clear all',
      bloodNotInstalled: 'המוד Blood and Honor אינו מותקן.',
      invalidClearBlood: 'הגדרת דם לא תקפה: "{value}".',
      invalidClearBloodHint: 'אפשרויות חוקיות: {options}',
      directorConflict:
        'Mod אחר משתמש גם ב-{legacy}, ולכן Combat Encounter Director כבר לא מגיב לו. עדכנו את המאקרו שלכם כך שישתמשו ב-{command}.',
    },
    confirm: {
      scalingPresetPending: 'בחרו אסימונים ולחצו על "החל התאמה על הנבחרים".',
      journalsRebuilt: 'ה-Command Deck ויומן המצב נוצרו מחדש.',
      deckUpdated: 'ה-Command Deck נוצר מחדש בתצוגת {view}.',
      reportCleared: 'הדוח נמחק.',
      scriptReadyHint: 'לוח הבקרה נמצא ביומן {handout}.',
      langSet: 'השפה מוגדרת ל-{locale}.',
    },
    labels: {
      showReadyMessage: 'הצג את הודעת המוכנות בטעינה',
      preset: 'הגדרה מראש',
      nearestPreset: 'ההגדרה הקרובה ביותר',
      hp: 'נ״פ',
      ac: 'ד״ש',
      acModifier: 'משנה ד״ש',
      appliedTo: 'הוחל על',
      copiesPerToken: 'עותקים לכל אסימון',
      totalCreated: 'סך הכול נוצרו',
      renamed: 'שמות שונו',
      layer: 'שכבה',
      moved: 'הועברו',
      hidden: 'הוסתרו',
      revealed: 'נחשפו',
      saved: 'נשמרו',
      restored: 'שוחזרו',
      noSavedPosition: 'אין מיקום שמור',
      tokensCaptured: 'אסימונים שנשמרו',
      loaded: 'נטען',
      missingTokens: 'אסימונים חסרים',
      reset: 'אופסו',
      notTracked: 'לא במעקב',
      tokensInReport: 'אסימונים בדוח',
      selectedTokensInReport: 'אסימונים נבחרים בדוח',
      changedTokensInReport: 'אסימונים ששונו בדוח',
      hpBar: 'פס נ״פ',
      acBar: 'פס ד״ש',
      language: 'שפה',
      noEncountersSaved: 'עדיין לא נשמרו מפגשים.',
      name: 'שם',
      deleted: 'נמחק',
      duplicateFailed: 'לא שוכפלו',
      duplicateFailedHint:
        'התמונה אינה בספריית Roll20 - הוסיפו אותה לספרייה שלכם או הגדירו את תמונת האסימון ידנית.',
      bloodRemoved: 'הדם נוקה',
      clearBlood: 'ניקוי דם',
      hpSetTo: 'נקבעות ל-{hp}',
    },
    ui: {
      menu: 'תפריט',
      settings: 'הגדרות',
      hideReady: 'הסתר בטעינה',
      on: 'פעיל',
      off: 'כבוי',
      showReadyMessageDesc:
        'לוחש למנחה כרטיס קצר עם הכפתורים תפריט, עזרה והגדרות בכל הפעלה של ארגז החול של ה-API.',
      languageSwitch: 'לחצו על קוד כדי לעבור לשפה זו.',
      applyScalingButton: 'החל התאמה על הנבחרים',
      partyScaling: 'התאמה לגודל הקבוצה',
      customScaling: 'התאמה אישית',
      bossTools: 'כלי בוס',
      bossPresetHint: 'החל הגדרה מראש על האסימונים הנבחרים',
      reinforcements: 'תגבורת',
      duplicateSelected: 'שכפל את הנבחרים:',
      customDuplicate: 'מספר אחר…',
      autoNumber: 'מספר את הנבחרים',
      layerVisibility: 'שכבה ונראות',
      moveToLayer: 'העבר לשכבה:',
      tokenLayer: 'שכבת האסימונים',
      gmLayer: 'שכבת המנחה',
      mapLayer: 'שכבת המפה',
      hideSelected: 'הסתר את הנבחרים',
      revealSelected: 'חשוף את הנבחרים',
      revealReinforcements: 'חשוף בשכבת האסימונים',
      positionSaving: 'שמירת מיקומים',
      savePositions: 'שמור מיקומים',
      restorePositions: 'שחזר מיקומים',
      encounterTemplates: 'תבניות מפגש',
      saveEncounter: 'שמור מפגש…',
      loadEncounter: 'טען מפגש…',
      deleteEncounter: 'מחק מפגש…',
      listEncounters: 'רשימת מפגשים',
      resetRecovery: 'איפוס ושחזור',
      resetSelected: 'אפס את הנבחרים',
      resetPage: 'אפס דף',
      resetAll: 'אפס הכול',
      reporting: 'דוח',
      refreshReport: 'רענן דוח',
      selectedReport: 'נבחרים',
      changedReport: 'ששונו',
      clearReport: 'נקה',
      help: 'עזרה',
      rebuildJournals: 'בנה יומנים מחדש',
      commandDeck: 'Command Deck',
      deckViewAll: 'הכול',
      deckViewScaling: 'התאמה',
      deckViewPositioning: 'מיקומים',
      deckViewAdmin: 'ניהול',
      deckViewLabel: 'תצוגה:',
      languageCode: 'קוד',
      languageName: 'שפה',
      languageNative: 'שם בשפת המקור',
      partySizeLabel: 'גודל הקבוצה:',
      hpPercentLabel: 'נ״פ %:',
      acModLabel: 'משנה ד״ש:',
      load: 'טען',
      delete: 'מחק',
      quickActions: 'פעולות מהירות',
      config: 'תצורה',
      quickActionsDesc: 'גישה מהירה להגדרות הקבוצה ולסוגי הבוסים הנפוצים ביותר.',
      partyScalingDesc:
        'מחיל את ההתאמה מיד על האסימונים הנבחרים. ללא בחירה, הערכים נשמרים עבור "החל התאמה על הנבחרים".',
      customScalingDesc:
        'חל מיד על האסימונים הנבחרים. אם לא נבחרו אסימונים, הערכים נשמרים; לאחר מכן לחצו על "החל התאמה על הנבחרים".',
      bossToolsDesc:
        'החילו הגדרות תפקיד על האסימונים הנבחרים - משרת מוריד את הנתונים, בוס ואגדי מעלים אותם.',
      reinforcementsDesc: 'שכפלו אסימונים נבחרים במפה ומספרו אוטומטית שמות חוזרים.',
      layerVisibilityDesc: 'העבירו אסימונים נבחרים בין שכבות או שנו את הנראות שלהם לשחקנים.',
      positionSavingDesc: 'שמרו את מיקומי האסימונים בדף הנוכחי ושחזרו אותם בכל עת.',
      encounterTemplatesDesc:
        'שמרו את מצב הדף הנוכחי כתבנית עם שם ושחזרו אותו במפגשי משחק עתידיים.',
      resetRecoveryDesc: 'החזירו אסימונים במעקב לנתונים המקוריים שלהם והסירו את רשומות המעקב.',
      reportingDesc: 'רעננו את יומן המצב בסיכום של האסימונים במעקב והשינויים שהוחלו.',
      configDesc: 'הגדירו אילו פסים של האסימון מציגים נ״פ וד״ש, ובחרו את שפת הממשק.',
      helpDesc: 'הציגו את רשימת הפקודות המלאה או בנו מחדש את ה-Command Deck ואת יומן המצב.',
      setHpBar1: 'הגדר פס נ״פ 1',
      setHpBar2: 'הגדר פס נ״פ 2',
      setAcBar2: 'הגדר פס ד״ש 2',
      disableAc: 'השבת ד״ש',
      presetReference: 'מדריך הגדרות מראש',
      presetReferenceDesc:
        'מה כל הגדרה מראש משנה. הדוגמאות מיועדות למפלצת עם {hp} נ״פ וד״ש {ac}. הנ״פ מעוגלות למספר השלם הקרוב ביותר, ומפלצת פצועה שומרת על אותו חלק מהנ״פ שלה.',
      partyPresets: 'הגדרות מראש לקבוצה',
      bossPresets: 'הגדרות מראש לבוס',
      presetPlayers: 'שחקנים',
      presetChanges: 'שינויים',
      presetExample: 'דוגמה',
      presetHpSet: 'נקבעות ל-{hp}',
      clearBloodCount: 'ניקוי דם ({count})',
      clearBlood_ask: 'שאל',
      clearBlood_always: 'תמיד',
      clearBlood_off: 'אף פעם',
      clearBloodDesc:
        'לאחר איפוס דף, איפוס מלא או טעינת מפגש: להציע לנקות את הדם של Blood and Honor, לנקות תמיד, או להשאיר אותו.',
    },
    ready: {
      body: 'Combat Encounter Director {version} מוכן.',
      welcome:
        'תודה שהתקנתם את Combat Encounter Director. פתחו את היומן Command Deck לכל הפקדים, או הקלידו {command} לתפריט המהיר.',
      hint: 'כדי לראות כרטיס "מוכן" קצר בכל הפעלה של ארגז החול של ה-API, הפעילו את "{setting}" בהגדרות.',
    },
    report: {
      summary: 'סיכום',
      generated: 'נוצר',
      tokensOnPage: 'אסימונים בדף',
      trackedTokens: 'אסימונים במעקב',
      changed: 'שונו',
      hiddenGm: 'מוסתרים (שכבת המנחה)',
      bossesLegendary: 'בוסים / אגדיים',
      minions: 'משרתים',
      noTrackedTokens: 'אין אסימונים במעקב.',
      tokenCol: 'אסימון',
      layerCol: 'שכבה',
      hpCol: 'נ״פ',
      acCol: 'ד״ש',
      presetCol: 'הגדרה מראש',
      deleted: '[נמחק]',
      placeholder: 'הריצו {command} כדי למלא את הדוח.',
      statusHandout: 'מצב',
    },
    presets: {
      solo: 'סולו',
      duo: 'זוג',
      small: 'קבוצה קטנה',
      standard: 'קבוצה רגילה',
      large: 'קבוצה גדולה',
      convention: 'שולחן כנס',
      massive: 'שולחן ענק',
      minion: 'משרת',
      elite: 'עילית',
      boss: 'בוס',
      legendary: 'אגדי',
    },
    chat: {
      error: 'שגיאה:',
      example: 'דוגמה: {command}',
    },
    help: {
      scaleByPreset: 'התאמה לפי הגדרה מראש',
      scaleByPartySize: 'התאמה לפי גודל הקבוצה',
      setHp: 'קביעת נ״פ באחוזים',
      setAcModifier: 'קביעת משנה ד״ש',
      applyPendingScaling: 'החלת ההתאמה הממתינה',
      bossPreset: 'הגדרת בוס',
      eliteMinion: 'עילית / משרת',
      legendary: 'אגדי',
      duplicateTokens: 'שכפול אסימונים',
      autonumberTokens: 'מספור אסימונים',
      moveToGmLayer: 'העברה לשכבת המנחה',
      moveToTokenLayer: 'העברה לשכבת האסימונים',
      hideSelected: 'הסתר את הנבחרים',
      revealSelected: 'חשוף את הנבחרים',
      revealById: 'חשיפה לפי מזהה (גם מ-Mods אחרים)',
      savePositions: 'שמור מיקומים',
      restorePositions: 'שחזר מיקומים',
      saveEncounter: 'שמירת מפגש',
      loadEncounter: 'טעינת מפגש',
      listEncounters: 'רשימת מפגשים',
      resetSelected: 'אפס את הנבחרים',
      resetPage: 'אפס דף',
      resetAll: 'אפס הכול',
      clearBlood: 'ניקוי דם (Blood and Honor)',
      clearBloodSetting: 'הגדרת ניקוי דם',
      reportRefresh: 'רענן דוח',
      reportChanged: 'דוח האסימונים ששונו',
      config: 'הגדרות',
      setLanguage: 'בחירת שפה',
      readyMessageAtLoad: 'הודעת מוכנות בטעינה',
      rebuildJournals: 'בנה יומנים מחדש',
    },
  };

  const TRANSLATION$b = {
    titles: {
      scalingApplied: 'Méretezés alkalmazva',
      scalingPresetReady: 'Méretezési előbeállítás kész',
      hpUpdated: 'ÉP-méretezés frissítve',
      acUpdated: 'VO-méretezés frissítve',
      bossPreset: 'Boss-előbeállítás: {preset}',
      partySize: 'Csapatméret: {size}',
      reinforcementsCreated: 'Erősítések létrehozva',
      tokensNumbered: 'Tokenek megszámozva',
      layerChanged: 'Réteg módosítva',
      tokensHidden: 'Tokenek elrejtve',
      tokensRevealed: 'Tokenek felfedve',
      positionsSaved: 'Pozíciók mentve',
      positionsRestored: 'Pozíciók visszaállítva',
      encounterSaved: 'Találkozás mentve',
      encounterLoaded: 'Találkozás betöltve',
      encounterDeleted: 'Találkozás törölve',
      savedEncounters: 'Mentett találkozások',
      tokensReset: 'Tokenek visszaállítva',
      pageReset: 'Oldal visszaállítva',
      allReset: 'Minden token visszaállítva',
      reportUpdated: 'Jelentés frissítve',
      reportCleared: 'Jelentés törölve',
      journalsRebuilt: 'Naplók újraépítve',
      deckUpdated: 'Command Deck frissítve',
      configUpdated: 'Konfiguráció frissítve',
      currentConfig: 'Aktuális konfiguráció',
      help: '{name} — Súgó',
      bloodCleared: 'Vér eltávolítva',
    },
    errors: {
      invalidOnOff: '„{value}” nem on és nem off.',
      invalidOnOffHint: 'Használd az on vagy off értéket, például: {command}.',
      unknownCommand: 'Ismeretlen parancs: "{sub}".',
      unknownCommandHint: 'A parancsok listájához írd be: !ced help.',
      noTokensSelected: 'Nincs kijelölt token. Először jelölj ki tokeneket a térképen.',
      unknownScaleAction: 'Ismeretlen méretezési művelet: "{action}".',
      scaleActionHint: 'Érvényes műveletek: preset, party, hp, ac, apply',
      unknownPartyPreset: 'Ismeretlen csapat-előbeállítás: "{preset}".',
      partyPresetHint: 'Érvényes előbeállítások: {presets}',
      missingBossPreset: 'Hiányzik a boss-előbeállítás neve.',
      missingBossPresetHint: 'Érvényes előbeállítások: {presets}',
      unknownBossPreset: 'Ismeretlen boss-előbeállítás: "{preset}".',
      unknownBossPresetHint: 'Érvényes előbeállítások: {presets}',
      unknownReinforceAction: 'Ismeretlen erősítési művelet: "{action}".',
      reinforceActionHint: 'Érvényes műveletek: duplicate, enumerate, show',
      noReinforcementsToReveal: 'Nincs nemrég létrehozott, felfedhető erősítés.',
      noReinforcementsToRevealHint: 'Először használd a !ced reinforce duplicate parancsot.',
      unknownLayer: 'Ismeretlen réteg: "{layer}".',
      layerHint: 'Érvényes rétegek: token, gm, map',
      unknownPositionAction: 'Ismeretlen pozícióművelet: "{action}".',
      positionActionHint: 'Érvényes műveletek: save, restore',
      unknownEncounterAction: 'Ismeretlen találkozási művelet: "{action}".',
      encounterActionHint: 'Érvényes műveletek: save, load, delete, list',
      encounterNameRequired: 'Meg kell adni a találkozás nevét.',
      encounterNameRequiredHint: 'Példa: !ced encounter save goblin-ambush',
      encounterNotFound: 'A „{name}” találkozás nem található.',
      encounterNotFoundHint: 'A mentett találkozásokat a !ced encounter list parancs mutatja.',
      unknownResetScope: 'Ismeretlen visszaállítási hatókör: "{scope}".',
      resetScopeHint: 'Érvényes hatókör: selected, page, all',
      unknownReportAction: 'Ismeretlen jelentésművelet: "{action}".',
      reportActionHint: 'Érvényes műveletek: refresh, selected, changed, clear',
      unknownJournalAction: 'Ismeretlen naplóművelet: "{action}".',
      journalActionHint: 'Érvényes műveletek: rebuild',
      unknownDeckView: 'Ismeretlen Command Deck-nézet: "{view}".',
      deckViewHint: 'Érvényes nézetek: all, scaling, positioning, admin',
      unknownConfigKey: 'Ismeretlen konfigurációs kulcs: "{key}".',
      configKeyHint: 'Érvényes beállítások: hp-bar, ac-bar, clear-blood, language, ready-message',
      invalidHpBar: 'Érvénytelen ÉP-sáv: "{value}".',
      invalidHpBarHint: 'Érvényes lehetőségek: {options}',
      invalidAcBar: 'Érvénytelen VO-sáv: "{value}".',
      invalidAcBarHint: 'Érvényes lehetőségek: {options}',
      invalidLanguage: 'Érvénytelen nyelv: "{value}".',
      invalidLanguageHint: 'Támogatott: {locales}',
      invalidPartySize:
        'A csapatméretnek 1 és 30 közötti számnak kell lennie (megadva: "{value}").',
      invalidHpPercent:
        'Az ÉP-százaléknak 1 és 1000 között kell lennie (megadva: "{value}"). Példa: 150',
      invalidAcModifier:
        'A VO-módosítónak -10 és +10 között kell lennie (megadva: "{value}"). Példa: +2',
      damageScalingRemoved:
        'A sebzésméretezés az 1.0.2-es verzióban kikerült, mert soha nem változtatott semmit a tokenen. Az előbeállítások már csak az ÉP-t és a VO-t méretezik; ha azt szeretnéd, hogy egy lény nagyobbat üssön, módosítsd magad a sebzésdobásokat.',
      invalidDuplicateCount:
        'A másolatok számának 1 és 50 között kell lennie (megadva: "{value}"). Példa: 3',
      invalidEncounterName:
        'Érvénytelen találkozásnév: "{name}". A nevek tartalmazhatnak betűket, számjegyeket, szóközöket, kötőjeleket és aláhúzásjeleket (max. 64 karakter).',
      invalidEncounterNameHint: 'Példa: !ced encounter save goblin-ambush',
      duplicateBurstLimit:
        'A művelet {requested} tokent hozna létre, ami több a megengedett {limit} tokennél. Jelölj ki kevesebb tokent, vagy adj meg kisebb számot.',
      unexpectedError: 'Váratlan hiba történt: {message}',
      unexpectedErrorHint: 'A részletekért nézd meg az API-konzolt.',
      unknownBloodAction: 'Ismeretlen vérművelet: "{action}".',
      bloodActionHint: 'Érvényes műveletek: clear page, clear all',
      bloodNotInstalled: 'A Blood and Honor mod nincs telepítve.',
      invalidClearBlood: 'Érvénytelen vérbeállítás: "{value}".',
      invalidClearBloodHint: 'Érvényes lehetőségek: {options}',
      directorConflict:
        'Egy másik Mod is a(z) {legacy} parancsot használja, ezért a Combat Encounter Director már nem válaszol rá. Írd át a makróidat erre: {command}.',
    },
    confirm: {
      scalingPresetPending:
        'Jelölj ki tokeneket, majd kattints a „Méretezés alkalmazása a kijelöltekre” gombra.',
      journalsRebuilt: 'A Command Deck és az állapotnapló újraépült.',
      deckUpdated: 'A Command Deck a(z) {view} nézettel újraépült.',
      reportCleared: 'Jelentés törölve.',
      scriptReadyHint: 'A vezérlőpulthoz nyisd meg a {handout} naplót.',
      langSet: 'A nyelv mostantól: {locale}.',
    },
    labels: {
      showReadyMessage: 'Kész üzenet megjelenítése betöltéskor',
      preset: 'Előbeállítás',
      nearestPreset: 'Legközelebbi előbeállítás',
      hp: 'ÉP',
      ac: 'VO',
      acModifier: 'VO-módosító',
      appliedTo: 'Alkalmazva ennyi tokenre',
      copiesPerToken: 'Példányok tokenenként',
      totalCreated: 'Összesen létrehozva',
      renamed: 'Átnevezve',
      layer: 'Réteg',
      moved: 'Áthelyezve',
      hidden: 'Elrejtve',
      revealed: 'Felfedve',
      saved: 'Mentve',
      restored: 'Visszaállítva',
      noSavedPosition: 'Nincs mentett pozíció',
      tokensCaptured: 'Rögzített tokenek',
      loaded: 'Betöltve',
      missingTokens: 'Hiányzó tokenek',
      reset: 'Alaphelyzetbe állítva',
      notTracked: 'Nincs nyomon követve',
      tokensInReport: 'Tokenek a jelentésben',
      selectedTokensInReport: 'Kijelölt tokenek a jelentésben',
      changedTokensInReport: 'Módosított tokenek a jelentésben',
      hpBar: 'ÉP-sáv',
      acBar: 'VO-sáv',
      language: 'Nyelv',
      noEncountersSaved: 'Még nincs mentett találkozás.',
      name: 'Név',
      deleted: 'Törölve',
      duplicateFailed: 'Nem másolható',
      duplicateFailedHint:
        'A kép nincs a Roll20-könyvtárban – add hozzá a könyvtáradhoz, vagy állítsd be kézzel a token képét.',
      bloodRemoved: 'Vér eltávolítva',
      clearBlood: 'Vér eltávolítása',
      hpSetTo: 'Beállítva: {hp}',
    },
    ui: {
      menu: 'Menü',
      settings: 'Beállítások',
      hideReady: 'Elrejtés betöltéskor',
      on: 'Be',
      off: 'Ki',
      showReadyMessageDesc:
        'Az API-homokozó minden indulásakor rövid kártyát suttog a KM-nek a Menü, Súgó és Beállítások gombokkal.',
      languageSwitch: 'Kattints egy kódra az adott nyelvre váltáshoz.',
      applyScalingButton: 'Méretezés alkalmazása a kijelöltekre',
      partyScaling: 'Csapatméretezés',
      customScaling: 'Egyedi méretezés',
      bossTools: 'Bosseszközök',
      bossPresetHint: 'Előbeállítás alkalmazása a kijelölt tokenekre',
      reinforcements: 'Erősítések',
      duplicateSelected: 'Kijelöltek másolása:',
      customDuplicate: 'Más szám…',
      autoNumber: 'Kijelöltek számozása',
      layerVisibility: 'Réteg és láthatóság',
      moveToLayer: 'Áthelyezés ide:',
      tokenLayer: 'Tokenréteg',
      gmLayer: 'KM-réteg',
      mapLayer: 'Térképréteg',
      hideSelected: 'Kijelöltek elrejtése',
      revealSelected: 'Kijelöltek felfedése',
      revealReinforcements: 'Felfedés a tokenrétegen',
      positionSaving: 'Pozíciók mentése',
      savePositions: 'Pozíciók mentése',
      restorePositions: 'Pozíciók visszaállítása',
      encounterTemplates: 'Találkozássablonok',
      saveEncounter: 'Találkozás mentése…',
      loadEncounter: 'Találkozás betöltése…',
      deleteEncounter: 'Találkozás törlése…',
      listEncounters: 'Találkozások listája',
      resetRecovery: 'Visszaállítás és helyreállítás',
      resetSelected: 'Kijelöltek visszaállítása',
      resetPage: 'Oldal visszaállítása',
      resetAll: 'Összes visszaállítása',
      reporting: 'Jelentés',
      refreshReport: 'Jelentés frissítése',
      selectedReport: 'Kijelöltek',
      changedReport: 'Módosítottak',
      clearReport: 'Törlés',
      help: 'Súgó',
      rebuildJournals: 'Naplók újraépítése',
      commandDeck: 'Command Deck',
      deckViewAll: 'Minden',
      deckViewScaling: 'Méretezés',
      deckViewPositioning: 'Elhelyezés',
      deckViewAdmin: 'Kezelés',
      deckViewLabel: 'Nézet:',
      languageCode: 'Kód',
      languageName: 'Nyelv',
      languageNative: 'Saját név',
      partySizeLabel: 'Csapatméret:',
      hpPercentLabel: 'ÉP %:',
      acModLabel: 'VO-módosító:',
      load: 'Betöltés',
      delete: 'Törlés',
      quickActions: 'Gyors műveletek',
      config: 'Konfiguráció',
      quickActionsDesc:
        'Gyors hozzáférés a leggyakrabban használt csapat-előbeállításokhoz és bosstípusokhoz.',
      partyScalingDesc:
        'Azonnal alkalmazza a méretezést a kijelölt tokenekre. Kijelölés nélkül eltárolja az értékeket a „Méretezés alkalmazása a kijelöltekre” gombhoz.',
      customScalingDesc:
        'Azonnal érvényes a kijelölt tokenekre. Ha nincs kijelölt token, az értékek eltárolódnak; utána kattints a „Méretezés alkalmazása a kijelöltekre” gombra.',
      bossToolsDesc:
        'Szerep-előbeállítások a kijelölt tokenekre – a Csatlós csökkenti, a Boss és a Legendás növeli az értékeket.',
      reinforcementsDesc:
        'Kijelölt tokenek másolása a térképen, az ismétlődő nevek automatikus számozásával.',
      layerVisibilityDesc:
        'Helyezd át a kijelölt tokeneket a rétegek között, vagy állítsd be, hogy látják-e őket a játékosok.',
      positionSavingDesc:
        'Mentsd el a tokenek pozícióit az aktuális oldalon, és állítsd vissza őket bármikor.',
      encounterTemplatesDesc:
        'Mentsd el az oldal jelenlegi állapotát elnevezett sablonként, és állítsd vissza későbbi játékalkalmakkor.',
      resetRecoveryDesc:
        'Állítsd vissza a nyomon követett tokenek eredeti értékeit, és töröld a nyomkövetési adataikat.',
      reportingDesc:
        'Frissítsd az állapotnaplót a nyomon követett tokenek és az alkalmazott változtatások összegzésével.',
      configDesc:
        'Állítsd be, melyik tokensáv mutatja az ÉP-t és a VO-t, és válaszd ki a felület nyelvét.',
      helpDesc:
        'Nézd meg a teljes parancslistát, vagy építsd újra a Command Decket és az állapotnaplót.',
      setHpBar1: 'ÉP-sáv: 1',
      setHpBar2: 'ÉP-sáv: 2',
      setAcBar2: 'VO-sáv: 2',
      disableAc: 'VO kikapcsolása',
      presetReference: 'Előbeállítások áttekintése',
      presetReferenceDesc:
        'Mit változtatnak az egyes előbeállítások. A példák egy {hp} ÉP-vel és {ac} VO-val rendelkező szörnyre vonatkoznak. Az ÉP-t a legközelebbi egész számra kerekítjük, és a sebesült szörny az ÉP-je ugyanakkora hányadát tartja meg.',
      partyPresets: 'Csapat-előbeállítások',
      bossPresets: 'Boss-előbeállítások',
      presetPlayers: 'Játékosok',
      presetChanges: 'Változások',
      presetExample: 'Példa',
      presetHpSet: 'beállítva: {hp}',
      clearBloodCount: 'Vér eltávolítása ({count})',
      clearBlood_ask: 'Kérdés',
      clearBlood_always: 'Mindig',
      clearBlood_off: 'Soha',
      clearBloodDesc:
        'Oldal visszaállítása, teljes visszaállítás vagy találkozás betöltése után: felajánlja a Blood and Honor vérének eltávolítását, mindig eltávolítja, vagy meghagyja.',
    },
    ready: {
      body: 'A Combat Encounter Director {version} készen áll.',
      welcome:
        'Köszönjük, hogy telepítetted a Combat Encounter Directort. Nyisd meg a Command Deck naplót az összes vezérlőért, vagy írd be a gyorsmenühöz: {command}.',
      hint: 'Ha az API-homokozó minden indulásakor látni szeretnél egy rövid kész-kártyát, kapcsold be a Beállításokban ezt: „{setting}”.',
    },
    report: {
      summary: 'Összegzés',
      generated: 'Készült',
      tokensOnPage: 'Tokenek az oldalon',
      trackedTokens: 'Nyomon követett tokenek',
      changed: 'Módosított',
      hiddenGm: 'Elrejtve (KM-réteg)',
      bossesLegendary: 'Bossok / Legendásak',
      minions: 'Csatlósok',
      noTrackedTokens: 'Nincsenek nyomon követett tokenek.',
      tokenCol: 'Token',
      layerCol: 'Réteg',
      hpCol: 'ÉP',
      acCol: 'VO',
      presetCol: 'Előbeállítás',
      deleted: '[törölve]',
      placeholder: 'A jelentés kitöltéséhez futtasd ezt: {command}.',
      statusHandout: 'Állapot',
    },
    presets: {
      solo: 'Szóló',
      duo: 'Duó',
      small: 'Kis csapat',
      standard: 'Átlagos csapat',
      large: 'Nagy csapat',
      convention: 'Rendezvényasztal',
      massive: 'Óriási asztal',
      minion: 'Csatlós',
      elite: 'Elit',
      boss: 'Boss',
      legendary: 'Legendás',
    },
    chat: {
      error: 'Hiba:',
      example: 'Példa: {command}',
    },
    help: {
      scaleByPreset: 'Méretezés előbeállítással',
      scaleByPartySize: 'Méretezés csapatméret szerint',
      setHp: 'ÉP % beállítása',
      setAcModifier: 'VO-módosító beállítása',
      applyPendingScaling: 'Függő méretezés alkalmazása',
      bossPreset: 'Boss-előbeállítás',
      eliteMinion: 'Elit / Csatlós',
      legendary: 'Legendás',
      duplicateTokens: 'Tokenek másolása',
      autonumberTokens: 'Tokenek számozása',
      moveToGmLayer: 'Áthelyezés a KM-rétegre',
      moveToTokenLayer: 'Áthelyezés a tokenrétegre',
      hideSelected: 'Kijelöltek elrejtése',
      revealSelected: 'Kijelöltek felfedése',
      revealById: 'Felfedés azonosító alapján (más Modokból is)',
      savePositions: 'Pozíciók mentése',
      restorePositions: 'Pozíciók visszaállítása',
      saveEncounter: 'Találkozás mentése',
      loadEncounter: 'Találkozás betöltése',
      listEncounters: 'Találkozások listája',
      resetSelected: 'Kijelöltek visszaállítása',
      resetPage: 'Oldal visszaállítása',
      resetAll: 'Összes visszaállítása',
      clearBlood: 'Vér eltávolítása (Blood and Honor)',
      clearBloodSetting: 'Vér eltávolításának beállítása',
      reportRefresh: 'Jelentés frissítése',
      reportChanged: 'Jelentés a módosított tokenekről',
      config: 'Beállítások',
      setLanguage: 'Nyelv beállítása',
      readyMessageAtLoad: 'Kész üzenet betöltéskor',
      rebuildJournals: 'Naplók újraépítése',
    },
  };

  const TRANSLATION$a = {
    titles: {
      scalingApplied: 'Scalatura applicata',
      scalingPresetReady: 'Preset di scalatura pronto',
      hpUpdated: 'Scalatura dei PF aggiornata',
      acUpdated: 'Scalatura della CA aggiornata',
      bossPreset: 'Preset boss: {preset}',
      partySize: 'Dimensione del gruppo: {size}',
      reinforcementsCreated: 'Rinforzi creati',
      tokensNumbered: 'Token numerati',
      layerChanged: 'Livello modificato',
      tokensHidden: 'Token nascosti',
      tokensRevealed: 'Token rivelati',
      positionsSaved: 'Posizioni salvate',
      positionsRestored: 'Posizioni ripristinate',
      encounterSaved: 'Incontro salvato',
      encounterLoaded: 'Incontro caricato',
      encounterDeleted: 'Incontro eliminato',
      savedEncounters: 'Incontri salvati',
      tokensReset: 'Token reimpostati',
      pageReset: 'Pagina reimpostata',
      allReset: 'Tutti i token reimpostati',
      reportUpdated: 'Rapporto aggiornato',
      reportCleared: 'Rapporto cancellato',
      journalsRebuilt: 'Diari ricostruiti',
      deckUpdated: 'Command Deck aggiornato',
      configUpdated: 'Configurazione aggiornata',
      currentConfig: 'Configurazione corrente',
      help: '{name} — Aiuto',
      bloodCleared: 'Sangue rimosso',
    },
    errors: {
      invalidOnOff: '«{value}» non è né on né off.',
      invalidOnOffHint: 'Usa on o off, per esempio {command}.',
      unknownCommand: 'Comando sconosciuto: "{sub}".',
      unknownCommandHint: 'Digita !ced help per un elenco di comandi.',
      noTokensSelected: 'Nessun token selezionato. Seleziona prima i token sulla mappa.',
      unknownScaleAction: 'Azione di scalatura sconosciuta: "{action}".',
      scaleActionHint: 'Azioni valide: preset, party, hp, ac, apply',
      unknownPartyPreset: 'Preset del gruppo sconosciuto: "{preset}".',
      partyPresetHint: 'Preset validi: {presets}',
      missingBossPreset: 'Nome del preset boss mancante.',
      missingBossPresetHint: 'Preset validi: {presets}',
      unknownBossPreset: 'Preset boss sconosciuto: "{preset}".',
      unknownBossPresetHint: 'Preset validi: {presets}',
      unknownReinforceAction: 'Azione dei rinforzi sconosciuta: "{action}".',
      reinforceActionHint: 'Azioni valide: duplicate, enumerate, show',
      noReinforcementsToReveal: 'Nessun rinforzo recente da rivelare.',
      noReinforcementsToRevealHint: 'Usa prima !ced reinforce duplicate.',
      unknownLayer: 'Livello sconosciuto: "{layer}".',
      layerHint: 'Livelli validi: token, gm, map',
      unknownPositionAction: 'Azione di posizione sconosciuta: "{action}".',
      positionActionHint: 'Azioni valide: save, restore',
      unknownEncounterAction: 'Azione incontro sconosciuta: "{action}".',
      encounterActionHint: 'Azioni valide: save, load, delete, list',
      encounterNameRequired: "Nome dell'incontro obbligatorio.",
      encounterNameRequiredHint: 'Esempio: !ced encounter save goblin-ambush',
      encounterNotFound: 'Incontro "{name}" non trovato.',
      encounterNotFoundHint: 'Usa !ced encounter list per vedere gli incontri salvati.',
      unknownResetScope: 'Ambito di reimpostazione sconosciuto: "{scope}".',
      resetScopeHint: 'Ambiti validi: selected, page, all',
      unknownReportAction: 'Azione del rapporto sconosciuta: "{action}".',
      reportActionHint: 'Azioni valide: refresh, selected, changed, clear',
      unknownJournalAction: 'Azione del diario sconosciuta: "{action}".',
      journalActionHint: 'Azioni valide: rebuild',
      unknownDeckView: 'Vista del Command Deck sconosciuta: "{view}".',
      deckViewHint: 'Visualizzazioni valide: all, scaling, positioning, admin',
      unknownConfigKey: 'Chiave di configurazione sconosciuta: "{key}".',
      configKeyHint: 'Impostazioni valide: hp-bar, ac-bar, clear-blood, language, ready-message',
      invalidHpBar: 'Barra dei PF non valida: "{value}".',
      invalidHpBarHint: 'Opzioni valide: {options}',
      invalidAcBar: 'Barra della CA non valida: "{value}".',
      invalidAcBarHint: 'Opzioni valide: {options}',
      invalidLanguage: 'Lingua non valida: "{value}".',
      invalidLanguageHint: 'Supportato: {locales}',
      invalidPartySize:
        'La dimensione del gruppo deve essere un numero compreso tra 1 e 30 (inserito: "{value}").',
      invalidHpPercent:
        'La percentuale di PF deve essere compresa tra 1 e 1000 (inserito: "{value}"). Esempio: 150',
      invalidAcModifier:
        'Il modificatore di CA deve essere compreso tra -10 e +10 (inserito: "{value}"). Esempio: +2',
      damageScalingRemoved:
        'La scalatura dei danni è stata rimossa nella versione 1.0.2 perché non ha mai cambiato nulla sul token. I preset ora scalano solo PF e CA; modifica tu stesso i tiri per i danni se vuoi che una creatura colpisca più duramente.',
      invalidDuplicateCount:
        'Il numero di copie deve essere compreso tra 1 e 50 (inserito: "{value}"). Esempio: 3',
      invalidEncounterName:
        'Nome incontro non valido: "{name}". I nomi possono contenere lettere, cifre, spazi, trattini e trattini bassi (max 64 caratteri).',
      invalidEncounterNameHint: 'Esempio: !ced encounter save goblin-ambush',
      duplicateBurstLimit:
        "L'operazione creerebbe {requested} token, superando il limite di {limit}. Seleziona meno token o usa un numero più basso.",
      unexpectedError: 'Si è verificato un errore imprevisto: {message}',
      unexpectedErrorHint: 'Controlla la console API per i dettagli.',
      unknownBloodAction: 'Azione sangue sconosciuta: "{action}".',
      bloodActionHint: 'Azioni valide: clear page, clear all',
      bloodNotInstalled: 'Il Mod Blood and Honor non è installato.',
      invalidClearBlood: 'Impostazione sangue non valida: "{value}".',
      invalidClearBloodHint: 'Opzioni valide: {options}',
      directorConflict:
        "Un'altra Mod usa anche {legacy}, quindi Combat Encounter Director non risponde più a quel comando. Modifica le tue macro per usare {command}.",
    },
    confirm: {
      scalingPresetPending:
        'Seleziona i token, quindi fai clic su Applica scalatura alla selezione.',
      journalsRebuilt: 'Il Command Deck e il diario di stato sono stati rigenerati.',
      deckUpdated: 'Il Command Deck è stato rigenerato con la vista {view}.',
      reportCleared: 'Rapporto cancellato.',
      scriptReadyHint: 'Apri il diario {handout} per il pannello di controllo.',
      langSet: 'Lingua impostata su {locale}.',
    },
    labels: {
      showReadyMessage: 'Mostra il messaggio di pronto al caricamento',
      preset: 'Preset',
      nearestPreset: 'Preset più vicino',
      hp: 'PF',
      ac: 'CA',
      acModifier: 'Modificatore di CA',
      appliedTo: 'Applicato a',
      copiesPerToken: 'Copie per token',
      totalCreated: 'Totale creato',
      renamed: 'Rinominati',
      layer: 'Livello',
      moved: 'Spostati',
      hidden: 'Nascosti',
      revealed: 'Rivelati',
      saved: 'Salvate',
      restored: 'Ripristinati',
      noSavedPosition: 'Nessuna posizione salvata',
      tokensCaptured: 'Token registrati',
      loaded: 'Caricato',
      missingTokens: 'Token mancanti',
      reset: 'Reimpostati',
      notTracked: 'Non tracciati',
      tokensInReport: 'Token nel rapporto',
      selectedTokensInReport: 'Token selezionati nel rapporto',
      changedTokensInReport: 'Token modificati nel rapporto',
      hpBar: 'Barra dei PF',
      acBar: 'Barra della CA',
      language: 'Lingua',
      noEncountersSaved: 'Nessun incontro ancora salvato.',
      name: 'Nome',
      deleted: 'Eliminato',
      duplicateFailed: 'Non duplicati',
      duplicateFailedHint:
        "Immagine non presente nella libreria Roll20: aggiungila alla tua libreria o imposta manualmente l'immagine del token.",
      bloodRemoved: 'Sangue rimosso',
      clearBlood: 'Rimuovi sangue',
      hpSetTo: 'Impostati a {hp}',
    },
    ui: {
      menu: 'Menu',
      settings: 'Impostazioni',
      hideReady: 'Nascondi al caricamento',
      on: 'Attivo',
      off: 'Disattivo',
      showReadyMessageDesc:
        "Sussurra al GM una breve scheda con i pulsanti Menu, Aiuto e Impostazioni ogni volta che parte la sandbox dell'API.",
      languageSwitch: 'Fai clic su un codice per passare a quella lingua.',
      applyScalingButton: 'Applica scalatura alla selezione',
      partyScaling: 'Scalatura del gruppo',
      customScaling: 'Scalatura personalizzata',
      bossTools: 'Strumenti per i boss',
      bossPresetHint: 'Applica il preset ai token selezionati',
      reinforcements: 'Rinforzi',
      duplicateSelected: 'Duplica la selezione:',
      customDuplicate: 'Altro numero…',
      autoNumber: 'Numera la selezione',
      layerVisibility: 'Livello e visibilità',
      moveToLayer: 'Sposta sul livello:',
      tokenLayer: 'Livello token',
      gmLayer: 'Livello GM',
      mapLayer: 'Livello mappa',
      hideSelected: 'Nascondi la selezione',
      revealSelected: 'Rivela la selezione',
      revealReinforcements: 'Rivela sul livello token',
      positionSaving: 'Salvataggio delle posizioni',
      savePositions: 'Salva posizioni',
      restorePositions: 'Ripristina posizioni',
      encounterTemplates: 'Modelli di incontro',
      saveEncounter: 'Salva incontro…',
      loadEncounter: 'Carica incontro…',
      deleteEncounter: 'Elimina incontro…',
      listEncounters: 'Elenca gli incontri',
      resetRecovery: 'Reimpostazione e ripristino',
      resetSelected: 'Reimposta la selezione',
      resetPage: 'Reimposta pagina',
      resetAll: 'Reimposta tutto',
      reporting: 'Rapporti',
      refreshReport: 'Aggiorna rapporto',
      selectedReport: 'Selezionati',
      changedReport: 'Modificati',
      clearReport: 'Cancella',
      help: 'Aiuto',
      rebuildJournals: 'Ricostruisci i diari',
      commandDeck: 'Command Deck',
      deckViewAll: 'Tutto',
      deckViewScaling: 'Scalatura',
      deckViewPositioning: 'Posizionamento',
      deckViewAdmin: 'Amministrazione',
      deckViewLabel: 'Vista:',
      languageCode: 'Codice',
      languageName: 'Lingua',
      languageNative: 'Nome nativo',
      partySizeLabel: 'Dimensione del gruppo:',
      hpPercentLabel: 'PF %:',
      acModLabel: 'Modificatore di CA:',
      load: 'Carica',
      delete: 'Elimina',
      quickActions: 'Azioni rapide',
      config: 'Configurazione',
      quickActionsDesc: 'Accesso rapido ai preset del gruppo e ai tipi di boss più utilizzati.',
      partyScalingDesc:
        'Applica subito la scalatura ai token selezionati. Senza selezione, tiene pronti i valori per Applica scalatura alla selezione.',
      customScalingDesc:
        'Si applica subito ai token selezionati. Se non ce ne sono, i valori restano pronti: usa poi Applica scalatura alla selezione.',
      bossToolsDesc:
        'Applica i preset di ruolo ai token selezionati: Scagnozzo riduce le statistiche, Boss e Leggendario le aumentano.',
      reinforcementsDesc:
        'Duplica i token selezionati sulla mappa e numera automaticamente i nomi ripetuti.',
      layerVisibilityDesc:
        'Sposta i token selezionati tra i livelli o cambia la loro visibilità per i giocatori.',
      positionSavingDesc:
        'Registra le posizioni dei token sulla pagina corrente e ripristinale in qualsiasi momento.',
      encounterTemplatesDesc:
        'Salva lo stato corrente della pagina come modello con nome e ripristinalo nelle sessioni future.',
      resetRecoveryDesc:
        'Riporta i token tracciati alle statistiche originali e rimuovi i loro dati di tracciamento.',
      reportingDesc:
        'Aggiorna il diario di stato con un riepilogo dei token tracciati e delle modifiche applicate.',
      configDesc:
        "Imposta quali barre dei token mostrano PF e CA e scegli la lingua dell'interfaccia.",
      helpDesc:
        'Visualizza il riferimento completo ai comandi o ricostruisci il Command Deck e il diario di stato.',
      setHpBar1: 'Imposta la barra dei PF 1',
      setHpBar2: 'Imposta la barra dei PF 2',
      setAcBar2: 'Imposta la barra della CA 2',
      disableAc: 'Disattiva CA',
      presetReference: 'Riepilogo dei preset',
      presetReferenceDesc:
        'Che cosa cambia ogni preset. Gli esempi sono per un mostro con {hp} PF e CA {ac}. I PF vengono arrotondati al numero intero più vicino e un mostro ferito mantiene la stessa quota dei suoi PF.',
      partyPresets: 'Preset per il gruppo',
      bossPresets: 'Preset per i boss',
      presetPlayers: 'Giocatori',
      presetChanges: 'Cambiamenti',
      presetExample: 'Esempio',
      presetHpSet: 'impostati a {hp}',
      clearBloodCount: 'Rimuovi sangue ({count})',
      clearBlood_ask: 'Chiedi',
      clearBlood_always: 'Sempre',
      clearBlood_off: 'Mai',
      clearBloodDesc:
        'Dopo la reimpostazione di una pagina, una reimpostazione completa o il caricamento di un incontro: proponi di rimuovere il sangue di Blood and Honor, rimuovilo sempre oppure lascialo.',
    },
    ready: {
      body: 'Combat Encounter Director {version} è pronto.',
      welcome:
        'Grazie per aver installato Combat Encounter Director. Apri il diario Command Deck per tutti i comandi, oppure digita {command} per il menu rapido.',
      hint: "Per vedere una breve scheda di avvio ogni volta che parte la sandbox dell'API, attiva «{setting}» nelle Impostazioni.",
    },
    report: {
      summary: 'Riepilogo',
      generated: 'Generato',
      tokensOnPage: 'Token nella pagina',
      trackedTokens: 'Token tracciati',
      changed: 'Modificati',
      hiddenGm: 'Nascosti (livello GM)',
      bossesLegendary: 'Boss / Leggendari',
      minions: 'Scagnozzi',
      noTrackedTokens: 'Nessun token tracciato.',
      tokenCol: 'Token',
      layerCol: 'Livello',
      hpCol: 'PF',
      acCol: 'CA',
      presetCol: 'Preset',
      deleted: '[eliminato]',
      placeholder: 'Esegui {command} per compilare questo rapporto.',
      statusHandout: 'Stato',
    },
    presets: {
      solo: 'Solo',
      duo: 'Duo',
      small: 'Gruppo piccolo',
      standard: 'Gruppo standard',
      large: 'Gruppo numeroso',
      convention: 'Tavolo da convention',
      massive: 'Tavolo enorme',
      minion: 'Scagnozzo',
      elite: 'Élite',
      boss: 'Boss',
      legendary: 'Leggendario',
    },
    chat: {
      error: 'Errore:',
      example: 'Esempio: {command}',
    },
    help: {
      scaleByPreset: 'Scala con un preset',
      scaleByPartySize: 'Scala in base al gruppo',
      setHp: 'Imposta la % di PF',
      setAcModifier: 'Imposta il modificatore di CA',
      applyPendingScaling: 'Applica la scalatura in sospeso',
      bossPreset: 'Preset boss',
      eliteMinion: 'Élite / Scagnozzo',
      legendary: 'Leggendario',
      duplicateTokens: 'Duplica i token',
      autonumberTokens: 'Numera i token',
      moveToGmLayer: 'Sposta al livello GM',
      moveToTokenLayer: 'Sposta al livello token',
      hideSelected: 'Nascondi la selezione',
      revealSelected: 'Rivela la selezione',
      revealById: 'Rivela per ID (anche da altre Mod)',
      savePositions: 'Salva posizioni',
      restorePositions: 'Ripristina posizioni',
      saveEncounter: 'Salva incontro',
      loadEncounter: 'Carica incontro',
      listEncounters: 'Elenca gli incontri',
      resetSelected: 'Reimposta la selezione',
      resetPage: 'Reimposta pagina',
      resetAll: 'Reimposta tutto',
      clearBlood: 'Rimuovi sangue (Blood and Honor)',
      clearBloodSetting: 'Impostazione di rimozione del sangue',
      reportRefresh: 'Aggiorna rapporto',
      reportChanged: 'Rapporto dei token modificati',
      config: 'Impostazioni',
      setLanguage: 'Imposta la lingua',
      readyMessageAtLoad: 'Messaggio di pronto al caricamento',
      rebuildJournals: 'Ricostruisci i diari',
    },
  };

  const TRANSLATION$9 = {
    titles: {
      scalingApplied: 'スケーリングを適用しました',
      scalingPresetReady: 'スケーリングプリセットの準備完了',
      hpUpdated: 'HPスケーリングを更新しました',
      acUpdated: 'ACスケーリングを更新しました',
      bossPreset: 'ボスプリセット: {preset}',
      partySize: 'パーティー人数: {size}',
      reinforcementsCreated: '増援を作成しました',
      tokensNumbered: 'トークンに番号を付けました',
      layerChanged: 'レイヤーを変更しました',
      tokensHidden: 'トークンを隠しました',
      tokensRevealed: 'トークンを公開しました',
      positionsSaved: '位置を保存しました',
      positionsRestored: '位置を復元しました',
      encounterSaved: '遭遇を保存しました',
      encounterLoaded: '遭遇を読み込みました',
      encounterDeleted: '遭遇を削除しました',
      savedEncounters: '保存した遭遇',
      tokensReset: 'トークンをリセットしました',
      pageReset: 'ページをリセットしました',
      allReset: 'すべてのトークンをリセットしました',
      reportUpdated: 'レポートを更新しました',
      reportCleared: 'レポートをクリアしました',
      journalsRebuilt: 'ジャーナルを再構築しました',
      deckUpdated: 'Command Deck を更新しました',
      configUpdated: '設定を更新しました',
      currentConfig: '現在の設定',
      help: '{name} — ヘルプ',
      bloodCleared: '血痕を消去しました',
    },
    errors: {
      invalidOnOff: '「{value}」は on でも off でもありません。',
      invalidOnOffHint: 'on または off を使ってください。例: {command}',
      unknownCommand: '不明なコマンド:「{sub}」。',
      unknownCommandHint: 'コマンドの一覧を見るには !ced help と入力してください。',
      noTokensSelected: 'トークンが選択されていません。先にマップ上でトークンを選択してください。',
      unknownScaleAction: '不明なスケーリング アクション:「{action}」。',
      scaleActionHint: '有効なアクション: preset, party, hp, ac, apply',
      unknownPartyPreset: '不明なパーティープリセット:「{preset}」。',
      partyPresetHint: '有効なプリセット: {presets}',
      missingBossPreset: 'ボスのプリセット名がありません。',
      missingBossPresetHint: '有効なプリセット: {presets}',
      unknownBossPreset: '不明なボスプリセット:「{preset}」。',
      unknownBossPresetHint: '有効なプリセット: {presets}',
      unknownReinforceAction: '不明な増援アクション:「{action}」。',
      reinforceActionHint: '有効なアクション: duplicate, enumerate, show',
      noReinforcementsToReveal: '公開できる最近の増援はありません。',
      noReinforcementsToRevealHint: '先に !ced reinforce duplicate を使用してください。',
      unknownLayer: '不明なレイヤー:「{layer}」。',
      layerHint: '有効なレイヤー: token, gm, map',
      unknownPositionAction: '不明な位置アクション:「{action}」。',
      positionActionHint: '有効なアクション: save, restore',
      unknownEncounterAction: '不明な遭遇アクション:「{action}」。',
      encounterActionHint: '有効なアクション: save, load, delete, list',
      encounterNameRequired: '遭遇の名前が必要です。',
      encounterNameRequiredHint: '例: !ced encounter save goblin-ambush',
      encounterNotFound: '遭遇「{name}」が見つかりません。',
      encounterNotFoundHint: '保存した遭遇を見るには !ced encounter list を使用してください。',
      unknownResetScope: '不明なリセット範囲:「{scope}」。',
      resetScopeHint: '有効なスコープ: selected, page, all',
      unknownReportAction: '不明なレポート アクション:「{action}」。',
      reportActionHint: '有効なアクション: refresh, selected, changed, clear',
      unknownJournalAction: '不明なジャーナル アクション: "{action}"。',
      journalActionHint: '有効なアクション: rebuild',
      unknownDeckView: '不明な Command Deck の表示:「{view}」。',
      deckViewHint: '有効なビュー: all, scaling, positioning, admin',
      unknownConfigKey: '不明な設定キー:「{key}」。',
      configKeyHint: '有効な設定: hp-bar, ac-bar, clear-blood, language, ready-message',
      invalidHpBar: '無効な HP バー:「{value}」。',
      invalidHpBarHint: '有効なオプション: {options}',
      invalidAcBar: '無効な AC バー:「{value}」。',
      invalidAcBarHint: '有効なオプション: {options}',
      invalidLanguage: '無効な言語:「{value}」。',
      invalidLanguageHint: 'サポートされている: {locales}',
      invalidPartySize: 'パーティー人数は 1 ～ 30 の数値にしてください (入力:「{value}」)。',
      invalidHpPercent: 'HP のパーセントは 1 ～ 1000 にしてください (入力:「{value}」)。例: 150',
      invalidAcModifier: 'AC 修正値は -10 ～ +10 にしてください (入力:「{value}」)。例: +2',
      damageScalingRemoved:
        'ダメージのスケーリングはトークンを何も変えていなかったため、バージョン 1.0.2 で削除しました。プリセットで変わるのは HP と AC だけです。クリーチャーの攻撃を強くしたい場合は、ダメージロールをご自分で調整してください。',
      invalidDuplicateCount: '複製数は 1 ～ 50 にしてください (入力:「{value}」)。例: 3',
      invalidEncounterName:
        '無効な遭遇名:「{name}」。名前に使えるのは文字、数字、スペース、ハイフン、アンダースコアです (最大 64 文字)。',
      invalidEncounterNameHint: '例: !ced encounter save goblin-ambush',
      duplicateBurstLimit:
        'この操作では {requested} 個のトークンが作成され、上限の {limit} 個を超えます。選択するトークンを減らすか、小さい数を使ってください。',
      unexpectedError: '予期しないエラーが発生しました: {message}',
      unexpectedErrorHint: '詳細については API コンソールを確認してください。',
      unknownBloodAction: '不明な血痕アクション: "{action}"。',
      bloodActionHint: '有効なアクション: clear page, clear all',
      bloodNotInstalled: 'Blood and Honor Mod がインストールされていません。',
      invalidClearBlood: '無効な血痕設定: "{value}"。',
      invalidClearBloodHint: '有効なオプション: {options}',
      directorConflict:
        '別の Mod も {legacy} を使っているため、Combat Encounter Director はこのコマンドに応答しなくなりました。マクロを {command} に変更してください。',
    },
    confirm: {
      scalingPresetPending:
        'トークンを選択してから「選択中にスケーリングを適用」をクリックしてください。',
      journalsRebuilt: 'Command Deck とステータスジャーナルを再生成しました。',
      deckUpdated: 'Command Deck を「{view}」表示で再生成しました。',
      reportCleared: 'レポートをクリアしました。',
      scriptReadyHint: '操作パネルは {handout} ジャーナルを開いてください。',
      langSet: '言語を {locale} に設定しました。',
    },
    labels: {
      showReadyMessage: '読み込み時に準備完了メッセージを表示',
      preset: 'プリセット',
      nearestPreset: '最も近いプリセット',
      hp: 'HP',
      ac: 'AC',
      acModifier: 'AC修正値',
      appliedTo: '適用対象',
      copiesPerToken: 'トークンごとの複製数',
      totalCreated: '作成した合計',
      renamed: '名前を変更',
      layer: 'レイヤー',
      moved: '移動済み',
      hidden: '非表示',
      revealed: '公開済み',
      saved: '保存済み',
      restored: '復元済み',
      noSavedPosition: '保存した位置なし',
      tokensCaptured: '記録したトークン',
      loaded: '読み込み済み',
      missingTokens: '不足しているトークン',
      reset: 'リセット済み',
      notTracked: '追跡なし',
      tokensInReport: 'レポート内のトークン',
      selectedTokensInReport: 'レポート内の選択したトークン',
      changedTokensInReport: 'レポート内の変更したトークン',
      hpBar: 'HPバー',
      acBar: 'ACバー',
      language: '言語',
      noEncountersSaved: '保存した遭遇はまだありません。',
      name: '名前',
      deleted: '削除済み',
      duplicateFailed: '複製できず',
      duplicateFailedHint:
        '画像が Roll20 ライブラリにありません — ライブラリに追加するか、トークン画像を手動で設定してください。',
      bloodRemoved: '血痕を消去しました',
      clearBlood: '血痕を消去',
      hpSetTo: '{hp} に固定',
    },
    ui: {
      menu: 'メニュー',
      settings: '設定',
      hideReady: '読み込み時に隠す',
      on: 'オン',
      off: 'オフ',
      showReadyMessageDesc:
        'API サンドボックスが起動するたびに、メニュー・ヘルプ・設定ボタン付きの短いカードを GM にささやきます。',
      languageSwitch: 'コードをクリックするとその言語に切り替わります。',
      applyScalingButton: '選択中にスケーリングを適用',
      partyScaling: 'パーティースケーリング',
      customScaling: 'カスタムスケーリング',
      bossTools: 'ボスツール',
      bossPresetHint: '選択したトークンにプリセットを適用',
      reinforcements: '増援',
      duplicateSelected: '選択中を複製:',
      customDuplicate: 'その他の数…',
      autoNumber: '選択中に番号を付ける',
      layerVisibility: 'レイヤーと表示',
      moveToLayer: 'レイヤーに移動:',
      tokenLayer: 'トークンレイヤー',
      gmLayer: 'GMレイヤー',
      mapLayer: 'マップレイヤー',
      hideSelected: '選択中を隠す',
      revealSelected: '選択中を公開',
      revealReinforcements: 'トークンレイヤーで公開',
      positionSaving: '位置の保存',
      savePositions: '位置を保存',
      restorePositions: '位置を復元',
      encounterTemplates: '遭遇テンプレート',
      saveEncounter: '遭遇を保存…',
      loadEncounter: '遭遇を読み込む…',
      deleteEncounter: '遭遇を削除…',
      listEncounters: '遭遇の一覧',
      resetRecovery: 'リセットと復元',
      resetSelected: '選択中をリセット',
      resetPage: 'ページをリセット',
      resetAll: 'すべてリセット',
      reporting: 'レポート',
      refreshReport: 'レポートを更新',
      selectedReport: '選択中',
      changedReport: '変更あり',
      clearReport: 'クリア',
      help: 'ヘルプ',
      rebuildJournals: 'ジャーナルを再構築',
      commandDeck: 'Command Deck',
      deckViewAll: 'すべて',
      deckViewScaling: 'スケーリング',
      deckViewPositioning: '位置',
      deckViewAdmin: '管理',
      deckViewLabel: '表示:',
      languageCode: 'コード',
      languageName: '言語',
      languageNative: 'その言語での名前',
      partySizeLabel: 'パーティー人数:',
      hpPercentLabel: 'HP %:',
      acModLabel: 'AC修正値:',
      load: '読み込む',
      delete: '削除',
      quickActions: 'クイックアクション',
      config: '設定',
      quickActionsDesc: 'よく使うパーティープリセットとボスの種類にすばやくアクセスできます。',
      partyScalingDesc:
        '選択したトークンにすぐスケーリングを適用します。何も選択していない場合は、「選択中にスケーリングを適用」用に値を保持します。',
      customScalingDesc:
        '選択したトークンにすぐ適用します。トークンを選択していない場合は値を保持するので、その後「選択中にスケーリングを適用」を使ってください。',
      bossToolsDesc:
        '選択したトークンに役割のプリセットを適用します。ミニオンは能力値を下げ、ボスとレジェンダリーは上げます。',
      reinforcementsDesc:
        '選択したトークンをマップ上で複製し、重複する名前に自動で番号を付けます。',
      layerVisibilityDesc:
        '選択したトークンをレイヤー間で移動したり、プレイヤーへの表示を切り替えたりします。',
      positionSavingDesc: '現在のページのトークンの位置を保存し、いつでも復元できます。',
      encounterTemplatesDesc:
        '現在のページの状態を名前付きテンプレートとして保存し、今後のセッションで復元します。',
      resetRecoveryDesc: '追跡中のトークンを元の数値に戻し、追跡記録を削除します。',
      reportingDesc: '追跡中のトークンと適用した変更の概要でステータスジャーナルを更新します。',
      configDesc: 'トークンのどのバーを HP と AC に使うかを設定し、表示言語を選択します。',
      helpDesc: 'すべてのコマンドを見るか、Command Deck とステータスジャーナルを再構築します。',
      setHpBar1: 'HPバー1を設定',
      setHpBar2: 'HPバー2を設定',
      setAcBar2: 'ACバー2を設定',
      disableAc: 'ACを無効化',
      presetReference: 'プリセット一覧',
      presetReferenceDesc:
        '各プリセットで変わる内容です。例は HP {hp}、AC {ac} のモンスターの場合です。HP は最も近い整数に丸められ、負傷したモンスターは HP の同じ割合を維持します。',
      partyPresets: 'パーティープリセット',
      bossPresets: 'ボスプリセット',
      presetPlayers: 'プレイヤー数',
      presetChanges: '変更点',
      presetExample: '例',
      presetHpSet: '{hp} に固定',
      clearBloodCount: '血痕を消去 ({count})',
      clearBlood_ask: '確認する',
      clearBlood_always: '常に',
      clearBlood_off: 'しない',
      clearBloodDesc:
        'ページのリセット、全体のリセット、遭遇の読み込みの後: Blood and Honor の血痕を消去するか確認する、常に消去する、またはそのままにする。',
    },
    ready: {
      body: 'Combat Encounter Director {version} の準備ができました。',
      welcome:
        'Combat Encounter Director をインストールしていただきありがとうございます。すべての操作は Command Deck ジャーナルから行えます。クイックメニューは {command} と入力してください。',
      hint: 'API サンドボックスが起動するたびに短い準備完了カードを表示するには、設定で「{setting}」をオンにしてください。',
    },
    report: {
      summary: '概要',
      generated: '作成日時',
      tokensOnPage: 'ページ上のトークン',
      trackedTokens: '追跡中のトークン',
      changed: '変更あり',
      hiddenGm: '非表示 (GM レイヤー)',
      bossesLegendary: 'ボス / レジェンダリー',
      minions: 'ミニオン',
      noTrackedTokens: '追跡中のトークンはありません。',
      tokenCol: 'トークン',
      layerCol: 'レイヤー',
      hpCol: 'HP',
      acCol: 'AC',
      presetCol: 'プリセット',
      deleted: '[削除済み]',
      placeholder: '{command} を実行すると、このレポートに内容が入ります。',
      statusHandout: 'ステータス',
    },
    presets: {
      solo: 'ソロ',
      duo: 'デュオ',
      small: '少人数パーティー',
      standard: '標準パーティー',
      large: '大人数パーティー',
      convention: 'コンベンション卓',
      massive: '超大人数卓',
      minion: 'ミニオン',
      elite: 'エリート',
      boss: 'ボス',
      legendary: 'レジェンダリー',
    },
    chat: {
      error: 'エラー:',
      example: '例: {command}',
    },
    help: {
      scaleByPreset: 'プリセットでスケーリング',
      scaleByPartySize: 'パーティー人数でスケーリング',
      setHp: 'HP を % で設定',
      setAcModifier: 'AC修正値を設定',
      applyPendingScaling: '保留中のスケーリングを適用',
      bossPreset: 'ボスのプリセット',
      eliteMinion: 'エリート / ミニオン',
      legendary: 'レジェンダリー',
      duplicateTokens: 'トークンを複製',
      autonumberTokens: 'トークンに番号を付ける',
      moveToGmLayer: 'GMレイヤーへ移動',
      moveToTokenLayer: 'トークンレイヤーへ移動',
      hideSelected: '選択中を隠す',
      revealSelected: '選択中を公開',
      revealById: 'ID で公開（他の Mod からも可）',
      savePositions: '位置を保存',
      restorePositions: '位置を復元',
      saveEncounter: '遭遇を保存',
      loadEncounter: '遭遇を読み込む',
      listEncounters: '遭遇の一覧',
      resetSelected: '選択中をリセット',
      resetPage: 'ページをリセット',
      resetAll: 'すべてリセット',
      clearBlood: '血痕を消去（Blood and Honor）',
      clearBloodSetting: '血痕消去の設定',
      reportRefresh: 'レポートを更新',
      reportChanged: '変更したトークンのレポート',
      config: '設定',
      setLanguage: '言語を設定',
      readyMessageAtLoad: '読み込み時の準備完了メッセージ',
      rebuildJournals: 'ジャーナルを再構築',
    },
  };

  const TRANSLATION$8 = {
    titles: {
      scalingApplied: '스케일링 적용됨',
      scalingPresetReady: '스케일링 프리셋 준비됨',
      hpUpdated: 'HP 스케일링 업데이트됨',
      acUpdated: 'AC 스케일링 업데이트됨',
      bossPreset: '보스 프리셋: {preset}',
      partySize: '파티 인원: {size}',
      reinforcementsCreated: '지원군 생성됨',
      tokensNumbered: '토큰에 번호를 매김',
      layerChanged: '레이어 변경됨',
      tokensHidden: '토큰 숨김',
      tokensRevealed: '토큰 공개됨',
      positionsSaved: '위치 저장됨',
      positionsRestored: '위치 복원됨',
      encounterSaved: '조우 저장됨',
      encounterLoaded: '조우 불러옴',
      encounterDeleted: '조우 삭제됨',
      savedEncounters: '저장된 조우',
      tokensReset: '토큰 초기화됨',
      pageReset: '페이지 초기화됨',
      allReset: '모든 토큰 초기화됨',
      reportUpdated: '보고서 업데이트됨',
      reportCleared: '보고서 비움',
      journalsRebuilt: '저널 다시 만듦',
      deckUpdated: 'Command Deck 업데이트됨',
      configUpdated: '설정 업데이트됨',
      currentConfig: '현재 설정',
      help: '{name} — 도움말',
      bloodCleared: '혈흔 제거됨',
    },
    errors: {
      invalidOnOff: '"{value}"은(는) on 또는 off가 아닙니다.',
      invalidOnOffHint: 'on 또는 off를 사용하세요. 예: {command}',
      unknownCommand: '알 수 없는 명령: "{sub}".',
      unknownCommandHint: '명령 목록을 보려면 !ced help를 입력하세요.',
      noTokensSelected: '선택된 토큰이 없습니다. 먼저 지도에서 토큰을 선택하세요.',
      unknownScaleAction: '알 수 없는 스케일링 작업: "{action}".',
      scaleActionHint: '유효한 작업: preset, party, hp, ac, apply',
      unknownPartyPreset: '알 수 없는 파티 프리셋: "{preset}".',
      partyPresetHint: '유효한 프리셋: {presets}',
      missingBossPreset: '보스 프리셋 이름이 없습니다.',
      missingBossPresetHint: '유효한 프리셋: {presets}',
      unknownBossPreset: '알 수 없는 보스 프리셋: "{preset}".',
      unknownBossPresetHint: '유효한 프리셋: {presets}',
      unknownReinforceAction: '알 수 없는 지원군 작업: "{action}".',
      reinforceActionHint: '유효한 작업: duplicate, enumerate, show',
      noReinforcementsToReveal: '최근에 만든, 공개할 지원군이 없습니다.',
      noReinforcementsToRevealHint: '먼저 !ced reinforce duplicate 명령을 사용하세요.',
      unknownLayer: '알 수 없는 레이어: "{layer}".',
      layerHint: '유효한 레이어: token, gm, map',
      unknownPositionAction: '알 수 없는 위치 작업: "{action}".',
      positionActionHint: '유효한 작업: save, restore',
      unknownEncounterAction: '알 수 없는 조우 작업: "{action}".',
      encounterActionHint: '유효한 작업: save, load, delete, list',
      encounterNameRequired: '조우 이름이 필요합니다.',
      encounterNameRequiredHint: '예: !ced encounter save goblin-ambush',
      encounterNotFound: '조우 "{name}"을(를) 찾을 수 없습니다.',
      encounterNotFoundHint: '저장된 조우를 보려면 !ced encounter list 명령을 사용하세요.',
      unknownResetScope: '알 수 없는 초기화 범위: "{scope}".',
      resetScopeHint: '유효한 범위: selected, page, all',
      unknownReportAction: '알 수 없는 보고서 작업: "{action}".',
      reportActionHint: '유효한 작업: refresh, selected, changed, clear',
      unknownJournalAction: '알 수 없는 저널 작업: "{action}".',
      journalActionHint: '유효한 조치: rebuild',
      unknownDeckView: '알 수 없는 Command Deck 보기: "{view}".',
      deckViewHint: '유효한 보기: all, scaling, positioning, admin',
      unknownConfigKey: '알 수 없는 설정 키: "{key}".',
      configKeyHint: '유효한 설정: hp-bar, ac-bar, clear-blood, language, ready-message',
      invalidHpBar: '잘못된 HP 바: "{value}".',
      invalidHpBarHint: '유효한 옵션: {options}',
      invalidAcBar: '잘못된 AC 바: "{value}".',
      invalidAcBarHint: '유효한 옵션: {options}',
      invalidLanguage: '잘못된 언어: "{value}".',
      invalidLanguageHint: '지원됨: {locales}',
      invalidPartySize: '파티 인원은 1에서 30 사이의 숫자여야 합니다(입력: "{value}").',
      invalidHpPercent: 'HP 비율은 1에서 1000 사이여야 합니다(입력: "{value}"). 예: 150',
      invalidAcModifier: 'AC 수정치는 -10에서 +10 사이여야 합니다(입력: "{value}"). 예: +2',
      damageScalingRemoved:
        '피해 스케일링은 토큰의 어떤 것도 바꾸지 않았기 때문에 버전 1.0.2에서 제거되었습니다. 이제 프리셋은 HP와 AC만 조정합니다. 생물이 더 세게 공격하게 하려면 피해 굴림을 직접 조정하세요.',
      invalidDuplicateCount: '복제 수는 1에서 50 사이여야 합니다(입력: "{value}"). 예: 3',
      invalidEncounterName:
        '잘못된 조우 이름: "{name}". 이름에는 문자, 숫자, 공백, 하이픈, 밑줄(최대 64자)이 포함될 수 있습니다.',
      invalidEncounterNameHint: '예: !ced encounter save goblin-ambush',
      duplicateBurstLimit:
        '이 작업은 토큰 {requested}개를 만들어 한도인 {limit}개를 넘습니다. 토큰을 더 적게 선택하거나 더 작은 수를 사용하세요.',
      unexpectedError: '예상치 못한 오류가 발생했습니다: {message}',
      unexpectedErrorHint: '자세한 내용은 API 콘솔을 확인하세요.',
      unknownBloodAction: '알 수 없는 혈흔 동작: "{action}".',
      bloodActionHint: '사용 가능한 동작: clear page, clear all',
      bloodNotInstalled: 'Blood and Honor Mod가 설치되어 있지 않습니다.',
      invalidClearBlood: '잘못된 혈흔 설정: "{value}".',
      invalidClearBloodHint: '유효한 옵션: {options}',
      directorConflict:
        '다른 Mod도 {legacy}을(를) 사용하므로 Combat Encounter Director는 더 이상 이 명령에 응답하지 않습니다. 매크로를 {command}(으)로 바꾸세요.',
    },
    confirm: {
      scalingPresetPending: '토큰을 선택한 후 "선택 항목에 스케일링 적용"을 클릭하세요.',
      journalsRebuilt: 'Command Deck과 상태 저널을 다시 만들었습니다.',
      deckUpdated: '{view} 보기로 Command Deck을 다시 만들었습니다.',
      reportCleared: '보고서를 비웠습니다.',
      scriptReadyHint: '제어판을 보려면 {handout} 저널을 여세요.',
      langSet: '언어가 {locale}(으)로 설정되었습니다.',
    },
    labels: {
      showReadyMessage: '불러올 때 준비 메시지 표시',
      preset: '프리셋',
      nearestPreset: '가장 가까운 프리셋',
      hp: 'HP',
      ac: 'AC',
      acModifier: 'AC 수정치',
      appliedTo: '적용한 토큰',
      copiesPerToken: '토큰당 복제 수',
      totalCreated: '총 생성 수',
      renamed: '이름이 변경됨',
      layer: '레이어',
      moved: '이동됨',
      hidden: '숨김',
      revealed: '공개됨',
      saved: '저장됨',
      restored: '복원됨',
      noSavedPosition: '저장된 위치 없음',
      tokensCaptured: '기록된 토큰',
      loaded: '불러옴',
      missingTokens: '누락된 토큰',
      reset: '초기화됨',
      notTracked: '추적 안 함',
      tokensInReport: '보고서의 토큰',
      selectedTokensInReport: '보고서의 선택한 토큰',
      changedTokensInReport: '보고서의 변경된 토큰',
      hpBar: 'HP 바',
      acBar: 'AC 바',
      language: '언어',
      noEncountersSaved: '아직 저장된 조우가 없습니다.',
      name: '이름',
      deleted: '삭제됨',
      duplicateFailed: '복제되지 않음',
      duplicateFailedHint:
        '이미지가 Roll20 라이브러리에 없습니다. 라이브러리에 추가하거나 토큰 이미지를 직접 설정하세요.',
      bloodRemoved: '혈흔 제거됨',
      clearBlood: '혈흔 제거',
      hpSetTo: '{hp}(으)로 고정',
    },
    ui: {
      menu: '메뉴',
      settings: '설정',
      hideReady: '불러올 때 숨기기',
      on: '켜짐',
      off: '꺼짐',
      showReadyMessageDesc:
        'API 샌드박스가 시작될 때마다 메뉴, 도움말, 설정 버튼이 있는 짧은 카드를 GM에게 귓속말로 보냅니다.',
      languageSwitch: '코드를 클릭하면 그 언어로 바뀝니다.',
      applyScalingButton: '선택 항목에 스케일링 적용',
      partyScaling: '파티 스케일링',
      customScaling: '사용자 지정 스케일링',
      bossTools: '보스 도구',
      bossPresetHint: '선택한 토큰에 프리셋 적용',
      reinforcements: '지원군',
      duplicateSelected: '선택 항목 복제:',
      customDuplicate: '다른 수…',
      autoNumber: '선택 항목에 번호 매기기',
      layerVisibility: '레이어 및 표시',
      moveToLayer: '레이어로 옮기기:',
      tokenLayer: '토큰 레이어',
      gmLayer: 'GM 레이어',
      mapLayer: '지도 레이어',
      hideSelected: '선택 항목 숨기기',
      revealSelected: '선택 항목 공개',
      revealReinforcements: '토큰 레이어에 공개',
      positionSaving: '위치 저장',
      savePositions: '위치 저장',
      restorePositions: '위치 복원',
      encounterTemplates: '조우 템플릿',
      saveEncounter: '조우 저장…',
      loadEncounter: '조우 불러오기…',
      deleteEncounter: '조우 삭제…',
      listEncounters: '조우 목록',
      resetRecovery: '초기화 및 복구',
      resetSelected: '선택 항목 초기화',
      resetPage: '페이지 초기화',
      resetAll: '모두 초기화',
      reporting: '보고서',
      refreshReport: '보고서 새로 고침',
      selectedReport: '선택한 토큰',
      changedReport: '변경된 토큰',
      clearReport: '비우기',
      help: '도움말',
      rebuildJournals: '저널 다시 만들기',
      commandDeck: 'Command Deck',
      deckViewAll: '모두',
      deckViewScaling: '스케일링',
      deckViewPositioning: '위치',
      deckViewAdmin: '관리',
      deckViewLabel: '보기:',
      languageCode: '코드',
      languageName: '언어',
      languageNative: '해당 언어 이름',
      partySizeLabel: '파티 인원:',
      hpPercentLabel: 'HP %:',
      acModLabel: 'AC 수정치:',
      load: '불러오기',
      delete: '삭제',
      quickActions: '빠른 작업',
      config: '설정',
      quickActionsDesc: '가장 많이 쓰는 파티 프리셋과 보스 유형을 빠르게 사용합니다.',
      partyScalingDesc:
        '선택한 토큰에 즉시 스케일링을 적용합니다. 선택한 토큰이 없으면 "선택 항목에 스케일링 적용"에 쓸 값을 보관합니다.',
      customScalingDesc:
        '선택한 토큰에 즉시 적용됩니다. 선택한 토큰이 없으면 값을 보관하므로, 이후 "선택 항목에 스케일링 적용"을 사용하세요.',
      bossToolsDesc:
        '선택한 토큰에 역할 프리셋을 적용합니다. 미니언은 수치를 낮추고 보스와 전설은 높입니다.',
      reinforcementsDesc:
        '지도에서 선택한 토큰을 복제하고 반복되는 이름에 자동으로 번호를 매깁니다.',
      layerVisibilityDesc: '선택한 토큰을 레이어 간에 옮기거나 플레이어에게 보일지 전환합니다.',
      positionSavingDesc: '현재 페이지의 토큰 위치를 저장하고 언제든지 복원합니다.',
      encounterTemplatesDesc:
        '현재 페이지 상태를 이름 있는 템플릿으로 저장하고 이후 세션에서 복원합니다.',
      resetRecoveryDesc: '추적 중인 토큰을 원래 수치로 되돌리고 추적 기록을 제거합니다.',
      reportingDesc: '추적 중인 토큰과 적용된 변경 사항의 요약으로 상태 저널을 새로 고칩니다.',
      configDesc: 'HP와 AC에 쓸 토큰 바를 정하고 인터페이스 언어를 선택합니다.',
      helpDesc: '전체 명령 설명을 보거나 Command Deck과 상태 저널을 다시 만듭니다.',
      setHpBar1: 'HP 바 1 설정',
      setHpBar2: 'HP 바 2 설정',
      setAcBar2: 'AC 바 2 설정',
      disableAc: 'AC 비활성화',
      presetReference: '프리셋 안내',
      presetReferenceDesc:
        '각 프리셋이 바꾸는 내용입니다. 예시는 HP {hp}, AC {ac}인 몬스터 기준입니다. HP는 가장 가까운 정수로 반올림되며, 부상당한 몬스터는 HP의 같은 비율을 유지합니다.',
      partyPresets: '파티 프리셋',
      bossPresets: '보스 프리셋',
      presetPlayers: '플레이어',
      presetChanges: '변경 사항',
      presetExample: '예시',
      presetHpSet: '{hp}(으)로 고정',
      clearBloodCount: '혈흔 제거 ({count})',
      clearBlood_ask: '묻기',
      clearBlood_always: '항상',
      clearBlood_off: '안 함',
      clearBloodDesc:
        '페이지 초기화, 전체 초기화 또는 조우 불러오기 후: Blood and Honor의 혈흔 제거를 묻거나, 항상 제거하거나, 그대로 둡니다.',
    },
    ready: {
      body: 'Combat Encounter Director {version} 준비 완료.',
      welcome:
        'Combat Encounter Director를 설치해 주셔서 감사합니다. 모든 컨트롤은 Command Deck 저널에 있으며, 빠른 메뉴는 {command}를 입력하세요.',
      hint: 'API 샌드박스가 시작될 때마다 짧은 준비 카드를 보려면 설정에서 "{setting}"을(를) 켜세요.',
    },
    report: {
      summary: '요약',
      generated: '생성됨',
      tokensOnPage: '페이지의 토큰',
      trackedTokens: '추적 중인 토큰',
      changed: '변경됨',
      hiddenGm: '숨김(GM 레이어)',
      bossesLegendary: '보스 / 전설',
      minions: '미니언',
      noTrackedTokens: '추적 중인 토큰이 없습니다.',
      tokenCol: '토큰',
      layerCol: '레이어',
      hpCol: 'HP',
      acCol: 'AC',
      presetCol: '프리셋',
      deleted: '[삭제됨]',
      placeholder: '{command}을(를) 실행하면 이 보고서가 채워집니다.',
      statusHandout: '상태',
    },
    presets: {
      solo: '솔로',
      duo: '2인',
      small: '소규모 파티',
      standard: '표준 파티',
      large: '대규모 파티',
      convention: '컨벤션 테이블',
      massive: '초대형 테이블',
      minion: '미니언',
      elite: '엘리트',
      boss: '보스',
      legendary: '전설',
    },
    chat: {
      error: '오류:',
      example: '예: {command}',
    },
    help: {
      scaleByPreset: '프리셋으로 스케일링',
      scaleByPartySize: '파티 인원으로 스케일링',
      setHp: 'HP % 설정',
      setAcModifier: 'AC 수정치 설정',
      applyPendingScaling: '대기 중인 스케일링 적용',
      bossPreset: '보스 프리셋',
      eliteMinion: '엘리트 / 미니언',
      legendary: '전설',
      duplicateTokens: '토큰 복제',
      autonumberTokens: '토큰에 번호 매기기',
      moveToGmLayer: 'GM 레이어로 이동',
      moveToTokenLayer: '토큰 레이어로 이동',
      hideSelected: '선택 항목 숨기기',
      revealSelected: '선택 항목 공개',
      revealById: 'ID로 공개 (다른 Mod에서도 가능)',
      savePositions: '위치 저장',
      restorePositions: '위치 복원',
      saveEncounter: '조우 저장',
      loadEncounter: '조우 불러오기',
      listEncounters: '조우 목록',
      resetSelected: '선택 항목 초기화',
      resetPage: '페이지 초기화',
      resetAll: '모두 초기화',
      clearBlood: '혈흔 제거 (Blood and Honor)',
      clearBloodSetting: '혈흔 제거 설정',
      reportRefresh: '보고서 새로 고침',
      reportChanged: '변경된 토큰 보고서',
      config: '설정',
      setLanguage: '언어 설정',
      readyMessageAtLoad: '불러올 때 준비 메시지',
      rebuildJournals: '저널 다시 만들기',
    },
  };

  const TRANSLATION$7 = {
    titles: {
      scalingApplied: 'Zastosowano skalowanie',
      scalingPresetReady: 'Ustawienie skalowania gotowe',
      hpUpdated: 'Skalowanie PW zaktualizowane',
      acUpdated: 'Skalowanie KP zaktualizowane',
      bossPreset: 'Ustawienie bossa: {preset}',
      partySize: 'Wielkość drużyny: {size}',
      reinforcementsCreated: 'Posiłki utworzone',
      tokensNumbered: 'Tokeny ponumerowane',
      layerChanged: 'Warstwa zmieniona',
      tokensHidden: 'Tokeny ukryte',
      tokensRevealed: 'Tokeny ujawnione',
      positionsSaved: 'Pozycje zapisane',
      positionsRestored: 'Pozycje przywrócone',
      encounterSaved: 'Spotkanie zapisane',
      encounterLoaded: 'Spotkanie wczytane',
      encounterDeleted: 'Spotkanie usunięte',
      savedEncounters: 'Zapisane spotkania',
      tokensReset: 'Tokeny zresetowane',
      pageReset: 'Strona zresetowana',
      allReset: 'Wszystkie tokeny zresetowane',
      reportUpdated: 'Raport zaktualizowany',
      reportCleared: 'Raport wyczyszczony',
      journalsRebuilt: 'Dzienniki odbudowane',
      deckUpdated: 'Command Deck zaktualizowany',
      configUpdated: 'Konfiguracja zaktualizowana',
      currentConfig: 'Bieżąca konfiguracja',
      help: '{name} — Pomoc',
      bloodCleared: 'Krew usunięta',
    },
    errors: {
      invalidOnOff: '„{value}” to ani on, ani off.',
      invalidOnOffHint: 'Użyj on lub off, na przykład {command}.',
      unknownCommand: 'Nieznane polecenie: „{sub}”.',
      unknownCommandHint: 'Wpisz !ced help, aby wyświetlić listę poleceń.',
      noTokensSelected: 'Nie wybrano tokenów. Najpierw wybierz tokeny na mapie.',
      unknownScaleAction: 'Nieznana akcja skalowania: „{action}”.',
      scaleActionHint: 'Prawidłowe akcje: preset, party, hp, ac, apply',
      unknownPartyPreset: 'Nieznane ustawienie drużyny: „{preset}”.',
      partyPresetHint: 'Prawidłowe ustawienia: {presets}',
      missingBossPreset: 'Brakuje nazwy ustawienia bossa.',
      missingBossPresetHint: 'Prawidłowe ustawienia: {presets}',
      unknownBossPreset: 'Nieznane ustawienie bossa: „{preset}”.',
      unknownBossPresetHint: 'Prawidłowe ustawienia: {presets}',
      unknownReinforceAction: 'Nieznana akcja posiłków: „{action}”.',
      reinforceActionHint: 'Prawidłowe akcje: duplicate, enumerate, show',
      noReinforcementsToReveal: 'Brak niedawno utworzonych posiłków do ujawnienia.',
      noReinforcementsToRevealHint: 'Najpierw użyj !ced reinforce duplicate.',
      unknownLayer: 'Nieznana warstwa: „{layer}”.',
      layerHint: 'Prawidłowe warstwy: token, gm, map',
      unknownPositionAction: 'Nieznana akcja dotycząca pozycji: „{action}”.',
      positionActionHint: 'Prawidłowe działania: save, restore',
      unknownEncounterAction: 'Nieznana akcja spotkania: „{action}”.',
      encounterActionHint: 'Prawidłowe działania: save, load, delete, list',
      encounterNameRequired: 'Wymagana nazwa spotkania.',
      encounterNameRequiredHint: 'Przykład: !ced encounter save goblin-ambush',
      encounterNotFound: 'Nie znaleziono spotkania „{name}”.',
      encounterNotFoundHint: 'Użyj !ced encounter list, aby zobaczyć zapisane spotkania.',
      unknownResetScope: 'Nieznany zakres resetowania: „{scope}”.',
      resetScopeHint: 'Prawidłowe zakresy: selected, page, all',
      unknownReportAction: 'Nieznana akcja raportu: „{action}”.',
      reportActionHint: 'Prawidłowe akcje: refresh, selected, changed, clear',
      unknownJournalAction: 'Nieznana akcja dziennika: „{action}”.',
      journalActionHint: 'Prawidłowe działania: rebuild',
      unknownDeckView: 'Nieznany widok Command Deck: „{view}”.',
      deckViewHint: 'Prawidłowe widoki: all, scaling, positioning, admin',
      unknownConfigKey: 'Nieznany klucz konfiguracyjny: „{key}”.',
      configKeyHint: 'Prawidłowe ustawienia: hp-bar, ac-bar, clear-blood, language, ready-message',
      invalidHpBar: 'Nieprawidłowy pasek PW: „{value}”.',
      invalidHpBarHint: 'Prawidłowe opcje: {options}',
      invalidAcBar: 'Nieprawidłowy pasek KP: „{value}”.',
      invalidAcBarHint: 'Prawidłowe opcje: {options}',
      invalidLanguage: 'Nieprawidłowy język: „{value}”.',
      invalidLanguageHint: 'Obsługiwane: {locales}',
      invalidPartySize: 'Wielkość drużyny musi być liczbą od 1 do 30 (podano „{value}”).',
      invalidHpPercent:
        'Procent PW musi mieścić się w przedziale od 1 do 1000 (podano „{value}”). Przykład: 150',
      invalidAcModifier:
        'Modyfikator KP musi mieścić się w przedziale od -10 do +10 (podano „{value}”). Przykład: +2',
      damageScalingRemoved:
        'Skalowanie obrażeń zostało usunięte w wersji 1.0.2, ponieważ nigdy nie zmieniało niczego na tokenie. Ustawienia skalują teraz tylko PW i KP; samodzielnie dostosuj rzuty na obrażenia, jeśli chcesz, aby stworzenie uderzało mocniej.',
      invalidDuplicateCount:
        'Liczba kopii musi mieścić się w przedziale od 1 do 50 (podano „{value}”). Przykład: 3',
      invalidEncounterName:
        'Nieprawidłowa nazwa spotkania: „{name}”. Nazwy mogą zawierać litery, cyfry, spacje, łączniki i podkreślenia (maks. 64 znaki).',
      invalidEncounterNameHint: 'Przykład: !ced encounter save goblin-ambush',
      duplicateBurstLimit:
        'Ta operacja utworzyłaby {requested} tokenów i przekroczyła limit {limit}. Wybierz mniej tokenów lub użyj mniejszej liczby.',
      unexpectedError: 'Wystąpił nieoczekiwany błąd: {message}',
      unexpectedErrorHint: 'Aby uzyskać szczegółowe informacje, sprawdź konsolę API.',
      unknownBloodAction: 'Nieznana akcja krwi: „{action}”.',
      bloodActionHint: 'Prawidłowe akcje: clear page, clear all',
      bloodNotInstalled: 'Mod Blood and Honor nie jest zainstalowany.',
      invalidClearBlood: 'Nieprawidłowe ustawienie krwi: „{value}”.',
      invalidClearBloodHint: 'Prawidłowe opcje: {options}',
      directorConflict:
        'Inny Mod też używa {legacy}, więc Combat Encounter Director już na nie nie odpowiada. Zmień swoje makra na {command}.',
    },
    confirm: {
      scalingPresetPending:
        'Wybierz tokeny, a następnie kliknij „Zastosuj skalowanie do wybranych”.',
      journalsRebuilt: 'Command Deck i dziennik stanu zostały odtworzone.',
      deckUpdated: 'Command Deck został odtworzony w widoku {view}.',
      reportCleared: 'Raport wyczyszczony.',
      scriptReadyHint: 'Panel sterowania znajdziesz w dzienniku {handout}.',
      langSet: 'Język ustawiony na {locale}.',
    },
    labels: {
      showReadyMessage: 'Pokazuj komunikat gotowości przy wczytaniu',
      preset: 'Ustawienie',
      nearestPreset: 'Najbliższe ustawienie',
      hp: 'PW',
      ac: 'KP',
      acModifier: 'Modyfikator KP',
      appliedTo: 'Zastosowano do',
      copiesPerToken: 'Kopie na token',
      totalCreated: 'Razem utworzono',
      renamed: 'Zmieniono nazwę',
      layer: 'Warstwa',
      moved: 'Przeniesiono',
      hidden: 'Ukryto',
      revealed: 'Ujawniono',
      saved: 'Zapisano',
      restored: 'Przywrócono',
      noSavedPosition: 'Brak zapisanej pozycji',
      tokensCaptured: 'Zapisane tokeny',
      loaded: 'Wczytano',
      missingTokens: 'Brakujące tokeny',
      reset: 'Zresetowano',
      notTracked: 'Nieśledzone',
      tokensInReport: 'Tokeny w raporcie',
      selectedTokensInReport: 'Wybrane tokeny w raporcie',
      changedTokensInReport: 'Zmienione tokeny w raporcie',
      hpBar: 'Pasek PW',
      acBar: 'Pasek KP',
      language: 'Język',
      noEncountersSaved: 'Nie zapisano jeszcze żadnych spotkań.',
      name: 'Nazwa',
      deleted: 'Usunięto',
      duplicateFailed: 'Nie zduplikowano',
      duplicateFailedHint:
        'Obrazu nie ma w bibliotece Roll20 — dodaj go do swojej biblioteki lub ustaw obraz tokena ręcznie.',
      bloodRemoved: 'Krew usunięta',
      clearBlood: 'Usuń krew',
      hpSetTo: 'Ustawione na {hp}',
    },
    ui: {
      menu: 'Menu',
      settings: 'Ustawienia',
      hideReady: 'Ukryj przy wczytaniu',
      on: 'Wł.',
      off: 'Wył.',
      showReadyMessageDesc:
        'Przy każdym uruchomieniu piaskownicy API szepcze MG krótką kartę z przyciskami Menu, Pomoc i Ustawienia.',
      languageSwitch: 'Kliknij kod, aby przełączyć na ten język.',
      applyScalingButton: 'Zastosuj skalowanie do wybranych',
      partyScaling: 'Skalowanie drużyny',
      customScaling: 'Własne skalowanie',
      bossTools: 'Narzędzia bossa',
      bossPresetHint: 'Zastosuj ustawienie do wybranych tokenów',
      reinforcements: 'Posiłki',
      duplicateSelected: 'Duplikuj wybrane:',
      customDuplicate: 'Inna liczba…',
      autoNumber: 'Ponumeruj wybrane',
      layerVisibility: 'Warstwa i widoczność',
      moveToLayer: 'Przenieś na warstwę:',
      tokenLayer: 'Warstwa tokenów',
      gmLayer: 'Warstwa MG',
      mapLayer: 'Warstwa mapy',
      hideSelected: 'Ukryj wybrane',
      revealSelected: 'Ujawnij wybrane',
      revealReinforcements: 'Ujawnij na warstwie tokenów',
      positionSaving: 'Zapisywanie pozycji',
      savePositions: 'Zapisz pozycje',
      restorePositions: 'Przywróć pozycje',
      encounterTemplates: 'Szablony spotkań',
      saveEncounter: 'Zapisz spotkanie…',
      loadEncounter: 'Wczytaj spotkanie…',
      deleteEncounter: 'Usuń spotkanie…',
      listEncounters: 'Pokaż spotkania',
      resetRecovery: 'Reset i przywracanie',
      resetSelected: 'Zresetuj wybrane',
      resetPage: 'Zresetuj stronę',
      resetAll: 'Zresetuj wszystko',
      reporting: 'Raport',
      refreshReport: 'Odśwież raport',
      selectedReport: 'Wybrane',
      changedReport: 'Zmienione',
      clearReport: 'Wyczyść',
      help: 'Pomoc',
      rebuildJournals: 'Odbuduj dzienniki',
      commandDeck: 'Command Deck',
      deckViewAll: 'Wszystko',
      deckViewScaling: 'Skalowanie',
      deckViewPositioning: 'Pozycje',
      deckViewAdmin: 'Administracja',
      deckViewLabel: 'Widok:',
      languageCode: 'Kod',
      languageName: 'Język',
      languageNative: 'Nazwa w tym języku',
      partySizeLabel: 'Wielkość drużyny:',
      hpPercentLabel: 'PW %:',
      acModLabel: 'Modyfikator KP:',
      load: 'Wczytaj',
      delete: 'Usuń',
      quickActions: 'Szybkie akcje',
      config: 'Konfiguracja',
      quickActionsDesc: 'Szybki dostęp do najczęściej używanych ustawień drużyny i typów bossów.',
      partyScalingDesc:
        'Natychmiast stosuje skalowanie do wybranych tokenów. Gdy nic nie wybrano, przygotowuje wartości dla „Zastosuj skalowanie do wybranych”.',
      customScalingDesc:
        'Działa natychmiast na wybrane tokeny. Gdy żadnych nie wybrano, wartości są przygotowywane; potem użyj „Zastosuj skalowanie do wybranych”.',
      bossToolsDesc:
        'Zastosuj ustawienia ról do wybranych tokenów — Sługus obniża statystyki, Boss i Legendarny je podnoszą.',
      reinforcementsDesc:
        'Duplikuj wybrane tokeny na mapie i automatycznie numeruj powtarzające się nazwy.',
      layerVisibilityDesc:
        'Przenoś wybrane tokeny między warstwami lub przełączaj ich widoczność dla graczy.',
      positionSavingDesc:
        'Zapisz pozycje tokenów na bieżącej stronie i przywróć je w dowolnym momencie.',
      encounterTemplatesDesc:
        'Zapisz bieżący stan strony jako nazwany szablon i przywróć go w przyszłych sesjach.',
      resetRecoveryDesc:
        'Przywróć śledzonym tokenom oryginalne statystyki i usuń ich zapisy śledzenia.',
      reportingDesc:
        'Odśwież dziennik stanu, dodając podsumowanie śledzonych tokenów i zastosowanych zmian.',
      configDesc: 'Ustaw, które paski tokenów pokazują PW i KP, i wybierz język interfejsu.',
      helpDesc: 'Wyświetl pełną listę poleceń lub odbuduj Command Deck i dziennik stanu.',
      setHpBar1: 'Ustaw pasek PW 1',
      setHpBar2: 'Ustaw pasek PW 2',
      setAcBar2: 'Ustaw pasek KP 2',
      disableAc: 'Wyłącz KP',
      presetReference: 'Przegląd ustawień',
      presetReferenceDesc:
        'Co zmienia każde ustawienie. Przykłady dotyczą potwora z {hp} PW i KP {ac}. PW są zaokrąglane do najbliższej liczby całkowitej, a ranny potwór zachowuje tę samą część swoich PW.',
      partyPresets: 'Ustawienia dla drużyny',
      bossPresets: 'Ustawienia dla bossów',
      presetPlayers: 'Gracze',
      presetChanges: 'Zmiany',
      presetExample: 'Przykład',
      presetHpSet: 'ustawione na {hp}',
      clearBloodCount: 'Usuń krew ({count})',
      clearBlood_ask: 'Pytaj',
      clearBlood_always: 'Zawsze',
      clearBlood_off: 'Nigdy',
      clearBloodDesc:
        'Po zresetowaniu strony, pełnym resecie lub wczytaniu spotkania: zaproponuj usunięcie krwi z Blood and Honor, zawsze ją usuwaj albo zostaw.',
    },
    ready: {
      body: 'Combat Encounter Director {version} jest gotowy.',
      welcome:
        'Dziękujemy za zainstalowanie Combat Encounter Director. Wszystkie przyciski znajdziesz w dzienniku Command Deck; wpisz {command}, aby otworzyć szybkie menu.',
      hint: 'Aby przy każdym uruchomieniu piaskownicy API widzieć krótką kartę gotowości, włącz „{setting}” w Ustawieniach.',
    },
    report: {
      summary: 'Podsumowanie',
      generated: 'Wygenerowano',
      tokensOnPage: 'Tokeny na stronie',
      trackedTokens: 'Śledzone tokeny',
      changed: 'Zmienione',
      hiddenGm: 'Ukryte (warstwa MG)',
      bossesLegendary: 'Bossowie / Legendarni',
      minions: 'Sługusy',
      noTrackedTokens: 'Brak śledzonych tokenów.',
      tokenCol: 'Token',
      layerCol: 'Warstwa',
      hpCol: 'PW',
      acCol: 'KP',
      presetCol: 'Ustawienie',
      deleted: '[usunięto]',
      placeholder: 'Uruchom {command}, aby wypełnić ten raport.',
      statusHandout: 'Stan',
    },
    presets: {
      solo: 'Solo',
      duo: 'Duet',
      small: 'Mała drużyna',
      standard: 'Standardowa drużyna',
      large: 'Duża drużyna',
      convention: 'Stół konwentowy',
      massive: 'Ogromny stół',
      minion: 'Sługus',
      elite: 'Elita',
      boss: 'Boss',
      legendary: 'Legendarny',
    },
    chat: {
      error: 'Błąd:',
      example: 'Przykład: {command}',
    },
    help: {
      scaleByPreset: 'Skaluj według ustawienia',
      scaleByPartySize: 'Skaluj według wielkości drużyny',
      setHp: 'Ustaw % PW',
      setAcModifier: 'Ustaw modyfikator KP',
      applyPendingScaling: 'Zastosuj oczekujące skalowanie',
      bossPreset: 'Ustawienie bossa',
      eliteMinion: 'Elita / Sługus',
      legendary: 'Legendarny',
      duplicateTokens: 'Powiel tokeny',
      autonumberTokens: 'Ponumeruj tokeny',
      moveToGmLayer: 'Przenieś na warstwę MG',
      moveToTokenLayer: 'Przenieś na warstwę tokenów',
      hideSelected: 'Ukryj wybrane',
      revealSelected: 'Ujawnij wybrane',
      revealById: 'Ujawnij po ID (także z innych Modów)',
      savePositions: 'Zapisz pozycje',
      restorePositions: 'Przywróć pozycje',
      saveEncounter: 'Zapisz spotkanie',
      loadEncounter: 'Wczytaj spotkanie',
      listEncounters: 'Pokaż spotkania',
      resetSelected: 'Zresetuj wybrane',
      resetPage: 'Zresetuj stronę',
      resetAll: 'Zresetuj wszystko',
      clearBlood: 'Usuń krew (Blood and Honor)',
      clearBloodSetting: 'Ustawienie usuwania krwi',
      reportRefresh: 'Odśwież raport',
      reportChanged: 'Raport zmienionych tokenów',
      config: 'Ustawienia',
      setLanguage: 'Ustaw język',
      readyMessageAtLoad: 'Komunikat gotowości przy wczytaniu',
      rebuildJournals: 'Odbuduj dzienniki',
    },
  };

  const TRANSLATION$6 = {
    titles: {
      scalingApplied: 'Escala aplicada',
      scalingPresetReady: 'Predefinição de escala pronta',
      hpUpdated: 'Escala de PV atualizada',
      acUpdated: 'Escala de CA atualizada',
      bossPreset: 'Predefinição de chefe: {preset}',
      partySize: 'Tamanho do grupo: {size}',
      reinforcementsCreated: 'Reforços criados',
      tokensNumbered: 'Tokens numerados',
      layerChanged: 'Camada alterada',
      tokensHidden: 'Tokens ocultos',
      tokensRevealed: 'Tokens revelados',
      positionsSaved: 'Posições guardadas',
      positionsRestored: 'Posições restauradas',
      encounterSaved: 'Encontro guardado',
      encounterLoaded: 'Encontro carregado',
      encounterDeleted: 'Encontro eliminado',
      savedEncounters: 'Encontros guardados',
      tokensReset: 'Tokens repostos',
      pageReset: 'Página reposta',
      allReset: 'Todos os tokens repostos',
      reportUpdated: 'Relatório atualizado',
      reportCleared: 'Relatório apagado',
      journalsRebuilt: 'Diários reconstruídos',
      deckUpdated: 'Command Deck atualizado',
      configUpdated: 'Configuração atualizada',
      currentConfig: 'Configuração atual',
      help: '{name} — Ajuda',
      bloodCleared: 'Sangue removido',
    },
    errors: {
      invalidOnOff: '"{value}" não é on nem off.',
      invalidOnOffHint: 'Use on ou off, por exemplo {command}.',
      unknownCommand: 'Comando desconhecido: "{sub}".',
      unknownCommandHint: 'Escreva !ced help para obter uma lista de comandos.',
      noTokensSelected: 'Nenhum token selecionado. Selecione primeiro os tokens no mapa.',
      unknownScaleAction: 'Ação de escala desconhecida: "{action}".',
      scaleActionHint: 'Ações válidas: preset, party, hp, ac, apply',
      unknownPartyPreset: 'Predefinição de grupo desconhecida: "{preset}".',
      partyPresetHint: 'Predefinições válidas: {presets}',
      missingBossPreset: 'Falta o nome da predefinição de chefe.',
      missingBossPresetHint: 'Predefinições válidas: {presets}',
      unknownBossPreset: 'Predefinição de chefe desconhecida: "{preset}".',
      unknownBossPresetHint: 'Predefinições válidas: {presets}',
      unknownReinforceAction: 'Ação de reforços desconhecida: "{action}".',
      reinforceActionHint: 'Ações válidas: duplicate, enumerate, show',
      noReinforcementsToReveal: 'Sem reforços recentes para revelar.',
      noReinforcementsToRevealHint: 'Utilize primeiro !ced reinforce duplicate.',
      unknownLayer: 'Camada desconhecida: "{layer}".',
      layerHint: 'Camadas válidas: token, gm, map',
      unknownPositionAction: 'Ação de posição desconhecida: "{action}".',
      positionActionHint: 'Ações válidas: save, restore',
      unknownEncounterAction: 'Ação de encontro desconhecida: "{action}".',
      encounterActionHint: 'Ações válidas: save, load, delete, list',
      encounterNameRequired: 'Nome do encontro obrigatório.',
      encounterNameRequiredHint: 'Exemplo: !ced encounter save goblin-ambush',
      encounterNotFound: 'Encontro "{name}" não encontrado.',
      encounterNotFoundHint: 'Utilize !ced encounter list para ver os encontros guardados.',
      unknownResetScope: 'Âmbito de reposição desconhecido: "{scope}".',
      resetScopeHint: 'Escopos válidos: selected, page, all',
      unknownReportAction: 'Ação de relatório desconhecida: "{action}".',
      reportActionHint: 'Ações válidas: refresh, selected, changed, clear',
      unknownJournalAction: 'Ação de diário desconhecida: "{action}".',
      journalActionHint: 'Ações válidas: rebuild',
      unknownDeckView: 'Vista do Command Deck desconhecida: "{view}".',
      deckViewHint: 'Visualizações válidas: all, scaling, positioning, admin',
      unknownConfigKey: 'Chave de configuração desconhecida: "{key}".',
      configKeyHint: 'Definições válidas: hp-bar, ac-bar, clear-blood, language, ready-message',
      invalidHpBar: 'Barra de PV inválida: "{value}".',
      invalidHpBarHint: 'Opções válidas: {options}',
      invalidAcBar: 'Barra de CA inválida: "{value}".',
      invalidAcBarHint: 'Opções válidas: {options}',
      invalidLanguage: 'Idioma inválido: "{value}".',
      invalidLanguageHint: 'Compatível: {locales}',
      invalidPartySize: 'O tamanho do grupo deve ser um número entre 1 e 30 (recebido: "{value}").',
      invalidHpPercent:
        'A percentagem de PV deve estar entre 1 e 1000 (recebido: "{value}"). Exemplo: 150',
      invalidAcModifier:
        'O modificador de CA deve estar entre -10 e +10 (recebido: "{value}"). Exemplo: +2',
      damageScalingRemoved:
        'A escala de dano foi removida na versão 1.0.2 porque nunca mudou nada no token. As predefinições agora ajustam apenas os PV e a CA; ajuste você mesmo as jogadas de dano se quiser que uma criatura bata com mais força.',
      invalidDuplicateCount:
        'O número de cópias deve estar entre 1 e 50 (recebido: "{value}"). Exemplo: 3',
      invalidEncounterName:
        'Nome de encontro inválido: "{name}". Os nomes podem conter letras, dígitos, espaços, hífens e sublinhados (máximo de 64 caracteres).',
      invalidEncounterNameHint: 'Exemplo: !ced encounter save goblin-ambush',
      duplicateBurstLimit:
        'A operação criaria {requested} tokens, excedendo o limite de {limit}. Selecione menos tokens ou utilize um número menor.',
      unexpectedError: 'Ocorreu um erro inesperado: {message}',
      unexpectedErrorHint: 'Verifique a consola da API para obter detalhes.',
      unknownBloodAction: 'Ação de sangue desconhecida: "{action}".',
      bloodActionHint: 'Ações válidas: clear page, clear all',
      bloodNotInstalled: 'O Mod Blood and Honor não está instalado.',
      invalidClearBlood: 'Definição de sangue inválida: "{value}".',
      invalidClearBloodHint: 'Opções válidas: {options}',
      directorConflict:
        'Outro Mod também usa {legacy}, por isso o Combat Encounter Director deixou de lhe responder. Altere as suas macros para usar {command}.',
    },
    confirm: {
      scalingPresetPending: 'Selecione tokens e clique em Aplicar escala à seleção.',
      journalsRebuilt: 'O Command Deck e o diário de estado foram regenerados.',
      deckUpdated: 'O Command Deck foi regenerado com a vista {view}.',
      reportCleared: 'Relatório apagado.',
      scriptReadyHint: 'Abra o diário {handout} para o painel de controlo.',
      langSet: 'Idioma definido como {locale}.',
    },
    labels: {
      showReadyMessage: 'Mostrar a mensagem de pronto ao carregar',
      preset: 'Predefinição',
      nearestPreset: 'Predefinição mais próxima',
      hp: 'PV',
      ac: 'CA',
      acModifier: 'Modificador de CA',
      appliedTo: 'Aplicado a',
      copiesPerToken: 'Cópias por token',
      totalCreated: 'Total criado',
      renamed: 'Renomeados',
      layer: 'Camada',
      moved: 'Movidos',
      hidden: 'Ocultos',
      revealed: 'Revelados',
      saved: 'Guardadas',
      restored: 'Restaurados',
      noSavedPosition: 'Nenhuma posição guardada',
      tokensCaptured: 'Tokens registados',
      loaded: 'Carregado',
      missingTokens: 'Tokens em falta',
      reset: 'Repostos',
      notTracked: 'Não rastreados',
      tokensInReport: 'Tokens no relatório',
      selectedTokensInReport: 'Tokens selecionados no relatório',
      changedTokensInReport: 'Tokens alterados no relatório',
      hpBar: 'Barra de PV',
      acBar: 'Barra de CA',
      language: 'Idioma',
      noEncountersSaved: 'Nenhum encontro guardado ainda.',
      name: 'Nome',
      deleted: 'Eliminado',
      duplicateFailed: 'Não duplicados',
      duplicateFailedHint:
        'A imagem não está na biblioteca do Roll20 – adicione-a à sua biblioteca ou defina a imagem do token manualmente.',
      bloodRemoved: 'Sangue removido',
      clearBlood: 'Remover sangue',
      hpSetTo: 'Definidos como {hp}',
    },
    ui: {
      menu: 'Menu',
      settings: 'Definições',
      hideReady: 'Ocultar ao carregar',
      on: 'Ligado',
      off: 'Desligado',
      showReadyMessageDesc:
        'Sussurra ao mestre um cartão curto com os botões Menu, Ajuda e Definições sempre que a sandbox da API arranca.',
      languageSwitch: 'Clique num código para mudar para esse idioma.',
      applyScalingButton: 'Aplicar escala à seleção',
      partyScaling: 'Escala de grupo',
      customScaling: 'Escala personalizada',
      bossTools: 'Ferramentas de chefe',
      bossPresetHint: 'Aplicar predefinição aos tokens selecionados',
      reinforcements: 'Reforços',
      duplicateSelected: 'Duplicar a seleção:',
      customDuplicate: 'Outro número…',
      autoNumber: 'Numerar a seleção',
      layerVisibility: 'Camada e visibilidade',
      moveToLayer: 'Mover para a camada:',
      tokenLayer: 'Camada de tokens',
      gmLayer: 'Camada do Mestre',
      mapLayer: 'Camada do mapa',
      hideSelected: 'Ocultar a seleção',
      revealSelected: 'Revelar a seleção',
      revealReinforcements: 'Revelar na camada de tokens',
      positionSaving: 'Posições guardadas',
      savePositions: 'Guardar posições',
      restorePositions: 'Restaurar posições',
      encounterTemplates: 'Modelos de encontro',
      saveEncounter: 'Guardar encontro…',
      loadEncounter: 'Carregar encontro…',
      deleteEncounter: 'Eliminar encontro…',
      listEncounters: 'Listar encontros',
      resetRecovery: 'Repor e recuperar',
      resetSelected: 'Repor a seleção',
      resetPage: 'Repor página',
      resetAll: 'Repor tudo',
      reporting: 'Relatórios',
      refreshReport: 'Atualizar relatório',
      selectedReport: 'Selecionados',
      changedReport: 'Alterados',
      clearReport: 'Apagar',
      help: 'Ajuda',
      rebuildJournals: 'Reconstruir diários',
      commandDeck: 'Command Deck',
      deckViewAll: 'Tudo',
      deckViewScaling: 'Escala',
      deckViewPositioning: 'Posicionamento',
      deckViewAdmin: 'Administração',
      deckViewLabel: 'Vista:',
      languageCode: 'Código',
      languageName: 'Idioma',
      languageNative: 'Nome nativo',
      partySizeLabel: 'Tamanho do grupo:',
      hpPercentLabel: 'PV %:',
      acModLabel: 'Modificador de CA:',
      load: 'Carregar',
      delete: 'Eliminar',
      quickActions: 'Ações rápidas',
      config: 'Configuração',
      quickActionsDesc:
        'Acesso rápido às predefinições de grupo e aos tipos de chefe mais utilizados.',
      partyScalingDesc:
        'Aplica a escala imediatamente aos tokens selecionados. Sem seleção, deixa os valores prontos para Aplicar escala à seleção.',
      customScalingDesc:
        'Aplica-se imediatamente aos tokens selecionados. Se não houver nenhum, os valores ficam prontos; depois utilize Aplicar escala à seleção.',
      bossToolsDesc:
        'Aplique predefinições de função aos tokens selecionados – Lacaio reduz as estatísticas, Chefe e Lendário aumentam-nas.',
      reinforcementsDesc:
        'Duplique os tokens selecionados no mapa e numere automaticamente os nomes repetidos.',
      layerVisibilityDesc:
        'Mova os tokens selecionados entre camadas ou alterne a sua visibilidade para os jogadores.',
      positionSavingDesc:
        'Registe as posições dos tokens na página atual e restaure-as a qualquer momento.',
      encounterTemplatesDesc:
        'Guarde o estado atual da página como um modelo nomeado e restaure-o em sessões futuras.',
      resetRecoveryDesc:
        'Restaure os tokens rastreados às suas estatísticas originais e remova os seus registos de rastreio.',
      reportingDesc:
        'Atualize o diário de estado com um resumo dos tokens rastreados e das alterações aplicadas.',
      configDesc:
        'Defina que barras de token mostram os PV e a CA e escolha o idioma da interface.',
      helpDesc:
        'Consulte a referência completa de comandos ou reconstrua o Command Deck e o diário de estado.',
      setHpBar1: 'Definir barra de PV 1',
      setHpBar2: 'Definir barra de PV 2',
      setAcBar2: 'Definir barra de CA 2',
      disableAc: 'Desativar CA',
      presetReference: 'Referência de predefinições',
      presetReferenceDesc:
        'O que cada predefinição muda. Os exemplos são para um monstro com {hp} PV e CA {ac}. Os PV são arredondados para o número inteiro mais próximo, e um monstro ferido mantém a mesma parte dos seus PV.',
      partyPresets: 'Predefinições de grupo',
      bossPresets: 'Predefinições de chefe',
      presetPlayers: 'Jogadores',
      presetChanges: 'Mudanças',
      presetExample: 'Exemplo',
      presetHpSet: 'definido como {hp}',
      clearBloodCount: 'Remover sangue ({count})',
      clearBlood_ask: 'Perguntar',
      clearBlood_always: 'Sempre',
      clearBlood_off: 'Nunca',
      clearBloodDesc:
        'Depois de repor uma página, repor tudo ou carregar um encontro: propor a remoção do sangue do Blood and Honor, removê-lo sempre ou deixá-lo.',
    },
    ready: {
      body: 'Combat Encounter Director {version} está pronto.',
      welcome:
        'Obrigado por instalar o Combat Encounter Director. Abra o diário Command Deck para todos os controlos, ou escreva {command} para o menu rápido.',
      hint: 'Para ver um cartão curto de pronto sempre que a sandbox da API arrancar, ative "{setting}" nas Definições.',
    },
    report: {
      summary: 'Resumo',
      generated: 'Gerado',
      tokensOnPage: 'Tokens na página',
      trackedTokens: 'Tokens rastreados',
      changed: 'Alterados',
      hiddenGm: 'Ocultos (camada do Mestre)',
      bossesLegendary: 'Chefes / Lendários',
      minions: 'Lacaios',
      noTrackedTokens: 'Nenhum token rastreado.',
      tokenCol: 'Token',
      layerCol: 'Camada',
      hpCol: 'PV',
      acCol: 'CA',
      presetCol: 'Predefinição',
      deleted: '[eliminado]',
      placeholder: 'Execute {command} para preencher este relatório.',
      statusHandout: 'Estado',
    },
    presets: {
      solo: 'Solo',
      duo: 'Dupla',
      small: 'Grupo pequeno',
      standard: 'Grupo padrão',
      large: 'Grupo grande',
      convention: 'Mesa de evento',
      massive: 'Mesa enorme',
      minion: 'Lacaio',
      elite: 'Elite',
      boss: 'Chefe',
      legendary: 'Lendário',
    },
    chat: {
      error: 'Erro:',
      example: 'Exemplo: {command}',
    },
    help: {
      scaleByPreset: 'Escalar por predefinição',
      scaleByPartySize: 'Escalar pelo tamanho do grupo',
      setHp: 'Definir % de PV',
      setAcModifier: 'Definir modificador de CA',
      applyPendingScaling: 'Aplicar a escala pendente',
      bossPreset: 'Predefinição de chefe',
      eliteMinion: 'Elite / Lacaio',
      legendary: 'Lendário',
      duplicateTokens: 'Duplicar tokens',
      autonumberTokens: 'Numerar tokens',
      moveToGmLayer: 'Mover para a camada do Mestre',
      moveToTokenLayer: 'Mover para a camada de tokens',
      hideSelected: 'Ocultar a seleção',
      revealSelected: 'Revelar a seleção',
      revealById: 'Revelar por ID (também de outros Mods)',
      savePositions: 'Guardar posições',
      restorePositions: 'Restaurar posições',
      saveEncounter: 'Guardar encontro',
      loadEncounter: 'Carregar encontro',
      listEncounters: 'Listar encontros',
      resetSelected: 'Repor a seleção',
      resetPage: 'Repor página',
      resetAll: 'Repor tudo',
      clearBlood: 'Remover sangue (Blood and Honor)',
      clearBloodSetting: 'Opção de remover sangue',
      reportRefresh: 'Atualizar relatório',
      reportChanged: 'Relatório dos tokens alterados',
      config: 'Definições',
      setLanguage: 'Definir idioma',
      readyMessageAtLoad: 'Mensagem de pronto ao carregar',
      rebuildJournals: 'Reconstruir diários',
    },
  };

  const TRANSLATION$5 = {
    titles: {
      scalingApplied: 'Escala aplicada',
      scalingPresetReady: 'Predefinição de escala pronta',
      hpUpdated: 'Escala de PV atualizada',
      acUpdated: 'Escala de CA atualizada',
      bossPreset: 'Predefinição de chefe: {preset}',
      partySize: 'Tamanho do grupo: {size}',
      reinforcementsCreated: 'Reforços criados',
      tokensNumbered: 'Tokens numerados',
      layerChanged: 'Camada alterada',
      tokensHidden: 'Tokens ocultos',
      tokensRevealed: 'Tokens revelados',
      positionsSaved: 'Posições salvas',
      positionsRestored: 'Posições restauradas',
      encounterSaved: 'Encontro salvo',
      encounterLoaded: 'Encontro carregado',
      encounterDeleted: 'Encontro excluído',
      savedEncounters: 'Encontros salvos',
      tokensReset: 'Tokens redefinidos',
      pageReset: 'Página redefinida',
      allReset: 'Todos os tokens redefinidos',
      reportUpdated: 'Relatório atualizado',
      reportCleared: 'Relatório apagado',
      journalsRebuilt: 'Diários reconstruídos',
      deckUpdated: 'Command Deck atualizado',
      configUpdated: 'Configuração atualizada',
      currentConfig: 'Configuração atual',
      help: '{name} — Ajuda',
      bloodCleared: 'Sangue removido',
    },
    errors: {
      invalidOnOff: '"{value}" não é on nem off.',
      invalidOnOffHint: 'Use on ou off, por exemplo {command}.',
      unknownCommand: 'Comando desconhecido: "{sub}".',
      unknownCommandHint: 'Digite !ced help para obter uma lista de comandos.',
      noTokensSelected: 'Nenhum token selecionado. Selecione os tokens no mapa primeiro.',
      unknownScaleAction: 'Ação de escala desconhecida: "{action}".',
      scaleActionHint: 'Ações válidas: preset, party, hp, ac, apply',
      unknownPartyPreset: 'Predefinição de grupo desconhecida: "{preset}".',
      partyPresetHint: 'Predefinições válidas: {presets}',
      missingBossPreset: 'Falta o nome da predefinição de chefe.',
      missingBossPresetHint: 'Predefinições válidas: {presets}',
      unknownBossPreset: 'Predefinição de chefe desconhecida: "{preset}".',
      unknownBossPresetHint: 'Predefinições válidas: {presets}',
      unknownReinforceAction: 'Ação de reforços desconhecida: "{action}".',
      reinforceActionHint: 'Ações válidas: duplicate, enumerate, show',
      noReinforcementsToReveal: 'Nenhum reforço recente para revelar.',
      noReinforcementsToRevealHint: 'Use !ced reinforce duplicate primeiro.',
      unknownLayer: 'Camada desconhecida: "{layer}".',
      layerHint: 'Camadas válidas: token, gm, map',
      unknownPositionAction: 'Ação de posição desconhecida: "{action}".',
      positionActionHint: 'Ações válidas: save, restore',
      unknownEncounterAction: 'Ação de encontro desconhecida: "{action}".',
      encounterActionHint: 'Ações válidas: save, load, delete, list',
      encounterNameRequired: 'Nome do encontro obrigatório.',
      encounterNameRequiredHint: 'Exemplo: !ced encounter save goblin-ambush',
      encounterNotFound: 'Encontro "{name}" não encontrado.',
      encounterNotFoundHint: 'Use !ced encounter list para ver os encontros salvos.',
      unknownResetScope: 'Escopo de redefinição desconhecido: "{scope}".',
      resetScopeHint: 'Escopos válidos: selected, page, all',
      unknownReportAction: 'Ação de relatório desconhecida: "{action}".',
      reportActionHint: 'Ações válidas: refresh, selected, changed, clear',
      unknownJournalAction: 'Ação de diário desconhecida: "{action}".',
      journalActionHint: 'Ações válidas: rebuild',
      unknownDeckView: 'Visualização do Command Deck desconhecida: "{view}".',
      deckViewHint: 'Visualizações válidas: all, scaling, positioning, admin',
      unknownConfigKey: 'Chave de configuração desconhecida: "{key}".',
      configKeyHint: 'Configurações válidas: hp-bar, ac-bar, clear-blood, language, ready-message',
      invalidHpBar: 'Barra de PV inválida: "{value}".',
      invalidHpBarHint: 'Opções válidas: {options}',
      invalidAcBar: 'Barra de CA inválida: "{value}".',
      invalidAcBarHint: 'Opções válidas: {options}',
      invalidLanguage: 'Idioma inválido: "{value}".',
      invalidLanguageHint: 'Compatível: {locales}',
      invalidPartySize: 'O tamanho do grupo deve ser um número entre 1 e 30 (recebido: "{value}").',
      invalidHpPercent:
        'A porcentagem de PV deve estar entre 1 e 1000 (recebido: "{value}"). Exemplo: 150',
      invalidAcModifier:
        'O modificador de CA deve estar entre -10 e +10 (recebido: "{value}"). Exemplo: +2',
      damageScalingRemoved:
        'A escala de dano foi removida na versão 1.0.2 porque nunca mudou nada no token. As predefinições agora ajustam apenas os PV e a CA; ajuste você mesmo as jogadas de dano se quiser que uma criatura bata mais forte.',
      invalidDuplicateCount:
        'O número de cópias deve estar entre 1 e 50 (recebido: "{value}"). Exemplo: 3',
      invalidEncounterName:
        'Nome de encontro inválido: "{name}". Os nomes podem conter letras, dígitos, espaços, hífens e sublinhados (máximo de 64 caracteres).',
      invalidEncounterNameHint: 'Exemplo: !ced encounter save goblin-ambush',
      duplicateBurstLimit:
        'A operação criaria {requested} tokens, excedendo o limite de {limit}. Selecione menos tokens ou use um número menor.',
      unexpectedError: 'Ocorreu um erro inesperado: {message}',
      unexpectedErrorHint: 'Verifique o console da API para obter detalhes.',
      unknownBloodAction: 'Ação de sangue desconhecida: "{action}".',
      bloodActionHint: 'Ações válidas: clear page, clear all',
      bloodNotInstalled: 'O Mod Blood and Honor não está instalado.',
      invalidClearBlood: 'Configuração de sangue inválida: "{value}".',
      invalidClearBloodHint: 'Opções válidas: {options}',
      directorConflict:
        'Outro Mod também usa {legacy}, então o Combat Encounter Director não responde mais a ele. Altere suas macros para usar {command}.',
    },
    confirm: {
      scalingPresetPending: 'Selecione tokens e clique em Aplicar escala à seleção.',
      journalsRebuilt: 'O Command Deck e o diário de status foram regenerados.',
      deckUpdated: 'O Command Deck foi regenerado com a visualização {view}.',
      reportCleared: 'Relatório apagado.',
      scriptReadyHint: 'Abra o diário {handout} para o painel de controle.',
      langSet: 'Idioma definido como {locale}.',
    },
    labels: {
      showReadyMessage: 'Mostrar a mensagem de pronto ao carregar',
      preset: 'Predefinição',
      nearestPreset: 'Predefinição mais próxima',
      hp: 'PV',
      ac: 'CA',
      acModifier: 'Modificador de CA',
      appliedTo: 'Aplicado a',
      copiesPerToken: 'Cópias por token',
      totalCreated: 'Total criado',
      renamed: 'Renomeados',
      layer: 'Camada',
      moved: 'Movidos',
      hidden: 'Ocultos',
      revealed: 'Revelados',
      saved: 'Salvas',
      restored: 'Restaurados',
      noSavedPosition: 'Nenhuma posição salva',
      tokensCaptured: 'Tokens registrados',
      loaded: 'Carregado',
      missingTokens: 'Tokens ausentes',
      reset: 'Redefinidos',
      notTracked: 'Não rastreados',
      tokensInReport: 'Tokens no relatório',
      selectedTokensInReport: 'Tokens selecionados no relatório',
      changedTokensInReport: 'Tokens alterados no relatório',
      hpBar: 'Barra de PV',
      acBar: 'Barra de CA',
      language: 'Idioma',
      noEncountersSaved: 'Nenhum encontro salvo ainda.',
      name: 'Nome',
      deleted: 'Excluído',
      duplicateFailed: 'Não duplicados',
      duplicateFailedHint:
        'A imagem não está na biblioteca do Roll20 – adicione-a à sua biblioteca ou defina a imagem do token manualmente.',
      bloodRemoved: 'Sangue removido',
      clearBlood: 'Remover sangue',
      hpSetTo: 'Definidos como {hp}',
    },
    ui: {
      menu: 'Menu',
      settings: 'Configurações',
      hideReady: 'Ocultar ao carregar',
      on: 'Ligado',
      off: 'Desligado',
      showReadyMessageDesc:
        'Sussurra ao mestre um cartão curto com os botões Menu, Ajuda e Configurações sempre que o sandbox da API inicia.',
      languageSwitch: 'Clique em um código para mudar para esse idioma.',
      applyScalingButton: 'Aplicar escala à seleção',
      partyScaling: 'Escala de grupo',
      customScaling: 'Escala personalizada',
      bossTools: 'Ferramentas de chefe',
      bossPresetHint: 'Aplicar predefinição aos tokens selecionados',
      reinforcements: 'Reforços',
      duplicateSelected: 'Duplicar a seleção:',
      customDuplicate: 'Outro número…',
      autoNumber: 'Numerar a seleção',
      layerVisibility: 'Camada e visibilidade',
      moveToLayer: 'Mover para a camada:',
      tokenLayer: 'Camada de tokens',
      gmLayer: 'Camada do Mestre',
      mapLayer: 'Camada do mapa',
      hideSelected: 'Ocultar a seleção',
      revealSelected: 'Revelar a seleção',
      revealReinforcements: 'Revelar na camada de tokens',
      positionSaving: 'Posições salvas',
      savePositions: 'Salvar posições',
      restorePositions: 'Restaurar posições',
      encounterTemplates: 'Modelos de encontro',
      saveEncounter: 'Salvar encontro…',
      loadEncounter: 'Carregar encontro…',
      deleteEncounter: 'Excluir encontro…',
      listEncounters: 'Listar encontros',
      resetRecovery: 'Redefinir e recuperar',
      resetSelected: 'Redefinir a seleção',
      resetPage: 'Redefinir página',
      resetAll: 'Redefinir tudo',
      reporting: 'Relatórios',
      refreshReport: 'Atualizar relatório',
      selectedReport: 'Selecionados',
      changedReport: 'Alterados',
      clearReport: 'Apagar',
      help: 'Ajuda',
      rebuildJournals: 'Reconstruir diários',
      commandDeck: 'Command Deck',
      deckViewAll: 'Tudo',
      deckViewScaling: 'Escala',
      deckViewPositioning: 'Posicionamento',
      deckViewAdmin: 'Administração',
      deckViewLabel: 'Visualização:',
      languageCode: 'Código',
      languageName: 'Idioma',
      languageNative: 'Nome nativo',
      partySizeLabel: 'Tamanho do grupo:',
      hpPercentLabel: 'PV %:',
      acModLabel: 'Modificador de CA:',
      load: 'Carregar',
      delete: 'Excluir',
      quickActions: 'Ações rápidas',
      config: 'Configuração',
      quickActionsDesc: 'Acesso rápido às predefinições de grupo e aos tipos de chefe mais usados.',
      partyScalingDesc:
        'Aplica a escala imediatamente aos tokens selecionados. Sem seleção, deixa os valores prontos para Aplicar escala à seleção.',
      customScalingDesc:
        'Aplica-se imediatamente aos tokens selecionados. Se não houver nenhum, os valores ficam prontos; depois use Aplicar escala à seleção.',
      bossToolsDesc:
        'Aplique predefinições de função aos tokens selecionados – Lacaio reduz as estatísticas, Chefe e Lendário as aumentam.',
      reinforcementsDesc:
        'Duplique os tokens selecionados no mapa e numere automaticamente os nomes repetidos.',
      layerVisibilityDesc:
        'Mova os tokens selecionados entre as camadas ou alterne sua visibilidade para os jogadores.',
      positionSavingDesc:
        'Registre as posições dos tokens na página atual e restaure-as a qualquer momento.',
      encounterTemplatesDesc:
        'Salve o estado atual da página como um modelo nomeado e restaure-o em sessões futuras.',
      resetRecoveryDesc:
        'Restaure os tokens rastreados às suas estatísticas originais e remova seus registros de rastreamento.',
      reportingDesc:
        'Atualize o diário de status com um resumo dos tokens rastreados e das alterações aplicadas.',
      configDesc:
        'Defina quais barras de token mostram os PV e a CA e escolha o idioma da interface.',
      helpDesc:
        'Veja a referência completa de comandos ou reconstrua o Command Deck e o diário de status.',
      setHpBar1: 'Definir barra de PV 1',
      setHpBar2: 'Definir barra de PV 2',
      setAcBar2: 'Definir barra de CA 2',
      disableAc: 'Desativar CA',
      presetReference: 'Referência de predefinições',
      presetReferenceDesc:
        'O que cada predefinição muda. Os exemplos são para um monstro com {hp} PV e CA {ac}. Os PV são arredondados para o número inteiro mais próximo, e um monstro ferido mantém a mesma parcela de seus PV.',
      partyPresets: 'Predefinições de grupo',
      bossPresets: 'Predefinições de chefe',
      presetPlayers: 'Jogadores',
      presetChanges: 'Mudanças',
      presetExample: 'Exemplo',
      presetHpSet: 'definido como {hp}',
      clearBloodCount: 'Remover sangue ({count})',
      clearBlood_ask: 'Perguntar',
      clearBlood_always: 'Sempre',
      clearBlood_off: 'Nunca',
      clearBloodDesc:
        'Após redefinir uma página, redefinir tudo ou carregar um encontro: oferecer a remoção do sangue do Blood and Honor, removê-lo sempre ou deixá-lo.',
    },
    ready: {
      body: 'Combat Encounter Director {version} está pronto.',
      welcome:
        'Obrigado por instalar o Combat Encounter Director. Abra o diário Command Deck para todos os controles, ou digite {command} para o menu rápido.',
      hint: 'Para ver um cartão curto de pronto sempre que o sandbox da API iniciar, ative "{setting}" em Configurações.',
    },
    report: {
      summary: 'Resumo',
      generated: 'Gerado',
      tokensOnPage: 'Tokens na página',
      trackedTokens: 'Tokens rastreados',
      changed: 'Alterados',
      hiddenGm: 'Ocultos (camada do Mestre)',
      bossesLegendary: 'Chefes / Lendários',
      minions: 'Lacaios',
      noTrackedTokens: 'Nenhum token rastreado.',
      tokenCol: 'Token',
      layerCol: 'Camada',
      hpCol: 'PV',
      acCol: 'CA',
      presetCol: 'Predefinição',
      deleted: '[excluído]',
      placeholder: 'Execute {command} para preencher este relatório.',
      statusHandout: 'Status',
    },
    presets: {
      solo: 'Solo',
      duo: 'Dupla',
      small: 'Grupo pequeno',
      standard: 'Grupo padrão',
      large: 'Grupo grande',
      convention: 'Mesa de evento',
      massive: 'Mesa enorme',
      minion: 'Lacaio',
      elite: 'Elite',
      boss: 'Chefe',
      legendary: 'Lendário',
    },
    chat: {
      error: 'Erro:',
      example: 'Exemplo: {command}',
    },
    help: {
      scaleByPreset: 'Escalar por predefinição',
      scaleByPartySize: 'Escalar pelo tamanho do grupo',
      setHp: 'Definir % de PV',
      setAcModifier: 'Definir modificador de CA',
      applyPendingScaling: 'Aplicar a escala pendente',
      bossPreset: 'Predefinição de chefe',
      eliteMinion: 'Elite / Lacaio',
      legendary: 'Lendário',
      duplicateTokens: 'Duplicar tokens',
      autonumberTokens: 'Numerar tokens',
      moveToGmLayer: 'Mover para a camada do Mestre',
      moveToTokenLayer: 'Mover para a camada de tokens',
      hideSelected: 'Ocultar a seleção',
      revealSelected: 'Revelar a seleção',
      revealById: 'Revelar por ID (também de outros Mods)',
      savePositions: 'Salvar posições',
      restorePositions: 'Restaurar posições',
      saveEncounter: 'Salvar encontro',
      loadEncounter: 'Carregar encontro',
      listEncounters: 'Listar encontros',
      resetSelected: 'Redefinir a seleção',
      resetPage: 'Redefinir página',
      resetAll: 'Redefinir tudo',
      clearBlood: 'Remover sangue (Blood and Honor)',
      clearBloodSetting: 'Opção de remover sangue',
      reportRefresh: 'Atualizar relatório',
      reportChanged: 'Relatório dos tokens alterados',
      config: 'Configurações',
      setLanguage: 'Definir idioma',
      readyMessageAtLoad: 'Mensagem de pronto ao carregar',
      rebuildJournals: 'Reconstruir diários',
    },
  };

  const TRANSLATION$4 = {
    titles: {
      scalingApplied: 'Масштабирование применено',
      scalingPresetReady: 'Пресет масштабирования готов',
      hpUpdated: 'Масштабирование хитов обновлено',
      acUpdated: 'Масштабирование КБ обновлено',
      bossPreset: 'Пресет босса: {preset}',
      partySize: 'Размер группы: {size}',
      reinforcementsCreated: 'Подкрепление создано',
      tokensNumbered: 'Токены пронумерованы',
      layerChanged: 'Слой изменен',
      tokensHidden: 'Токены скрыты',
      tokensRevealed: 'Токены раскрыты',
      positionsSaved: 'Позиции сохранены',
      positionsRestored: 'Позиции восстановлены',
      encounterSaved: 'Столкновение сохранено',
      encounterLoaded: 'Столкновение загружено',
      encounterDeleted: 'Столкновение удалено',
      savedEncounters: 'Сохраненные столкновения',
      tokensReset: 'Токены сброшены',
      pageReset: 'Страница сброшена',
      allReset: 'Все токены сброшены',
      reportUpdated: 'Отчет обновлен',
      reportCleared: 'Отчет очищен',
      journalsRebuilt: 'Журналы пересозданы',
      deckUpdated: 'Command Deck обновлен',
      configUpdated: 'Конфигурация обновлена',
      currentConfig: 'Текущая конфигурация',
      help: '{name} — Справка',
      bloodCleared: 'Кровь убрана',
    },
    errors: {
      invalidOnOff: '«{value}» — это не on и не off.',
      invalidOnOffHint: 'Используйте on или off, например {command}.',
      unknownCommand: 'Неизвестная команда: «{sub}».',
      unknownCommandHint: 'Введите !ced help для получения списка команд.',
      noTokensSelected: 'Токены не выбраны. Сначала выберите токены на карте.',
      unknownScaleAction: 'Неизвестное действие масштабирования: «{action}».',
      scaleActionHint: 'Допустимые действия: preset, party, hp, ac, apply',
      unknownPartyPreset: 'Неизвестный пресет группы: «{preset}».',
      partyPresetHint: 'Допустимые пресеты: {presets}',
      missingBossPreset: 'Не указано имя пресета босса.',
      missingBossPresetHint: 'Допустимые пресеты: {presets}',
      unknownBossPreset: 'Неизвестный пресет босса: «{preset}».',
      unknownBossPresetHint: 'Допустимые пресеты: {presets}',
      unknownReinforceAction: 'Неизвестное действие с подкреплением: «{action}».',
      reinforceActionHint: 'Допустимые действия: duplicate, enumerate, show',
      noReinforcementsToReveal: 'Нет недавно созданного подкрепления, которое можно раскрыть.',
      noReinforcementsToRevealHint: 'Сначала используйте !ced reinforce duplicate.',
      unknownLayer: 'Неизвестный слой: «{layer}».',
      layerHint: 'Допустимые слои: token, gm, map',
      unknownPositionAction: 'Неизвестное действие с позициями: «{action}».',
      positionActionHint: 'Допустимые действия: save, restore',
      unknownEncounterAction: 'Неизвестное действие со столкновением: «{action}».',
      encounterActionHint: 'Допустимые действия: save, load, delete, list',
      encounterNameRequired: 'Требуется название столкновения.',
      encounterNameRequiredHint: 'Пример: !ced encounter save goblin-ambush',
      encounterNotFound: 'Столкновение «{name}» не найдено.',
      encounterNotFoundHint:
        'Используйте !ced encounter list, чтобы просмотреть сохраненные столкновения.',
      unknownResetScope: 'Неизвестная область сброса: «{scope}».',
      resetScopeHint: 'Допустимые области: selected, page, all',
      unknownReportAction: 'Неизвестное действие с отчетом: «{action}».',
      reportActionHint: 'Допустимые действия: refresh, selected, changed, clear',
      unknownJournalAction: 'Неизвестное действие с журналом: «{action}».',
      journalActionHint: 'Допустимые действия: rebuild',
      unknownDeckView: 'Неизвестный вид Command Deck: «{view}».',
      deckViewHint: 'Допустимые виды: all, scaling, positioning, admin',
      unknownConfigKey: 'Неизвестный ключ конфигурации: «{key}».',
      configKeyHint: 'Допустимые настройки: hp-bar, ac-bar, clear-blood, language, ready-message',
      invalidHpBar: 'Неверная полоса хитов: «{value}».',
      invalidHpBarHint: 'Допустимые параметры: {options}.',
      invalidAcBar: 'Неверная полоса КБ: «{value}».',
      invalidAcBarHint: 'Допустимые параметры: {options}.',
      invalidLanguage: 'Неверный язык: «{value}».',
      invalidLanguageHint: 'Поддерживается: {locales}',
      invalidPartySize: 'Размер группы должен быть числом от 1 до 30 (получено «{value}»).',
      invalidHpPercent: 'Процент хитов должен быть от 1 до 1000 (получено «{value}»). Пример: 150',
      invalidAcModifier:
        'Модификатор КБ должен быть от -10 до +10 (получено «{value}»). Пример: +2',
      damageScalingRemoved:
        'Масштабирование урона было удалено в версии 1.0.2, поскольку оно никогда ничего не меняло в токене. Пресеты теперь масштабируют только хиты и КБ; если хотите, чтобы существо било сильнее, измените броски урона сами.',
      invalidDuplicateCount: 'Число копий должно быть от 1 до 50 (получено «{value}»). Пример: 3',
      invalidEncounterName:
        'Недопустимое название столкновения: «{name}». Названия могут содержать буквы, цифры, пробелы, дефисы и подчеркивания (максимум 64 символа).',
      invalidEncounterNameHint: 'Пример: !ced encounter save goblin-ambush',
      duplicateBurstLimit:
        'Будет создано токенов: {requested}, что превышает ограничение в {limit}. Выберите меньше токенов или укажите меньшее число.',
      unexpectedError: 'Произошла непредвиденная ошибка: {message}',
      unexpectedErrorHint: 'Подробности смотрите в консоли API.',
      unknownBloodAction: 'Неизвестное действие с кровью: «{action}».',
      bloodActionHint: 'Допустимые действия: clear page, clear all',
      bloodNotInstalled: 'Мод Blood and Honor не установлен.',
      invalidClearBlood: 'Недопустимая настройка крови: «{value}».',
      invalidClearBloodHint: 'Допустимые параметры: {options}.',
      directorConflict:
        'Другой Mod тоже использует {legacy}, поэтому Combat Encounter Director больше на него не отвечает. Измените макросы на {command}.',
    },
    confirm: {
      scalingPresetPending: 'Выберите токены и нажмите «Применить масштабирование к выбранному».',
      journalsRebuilt: 'Command Deck и журнал состояния пересозданы.',
      deckUpdated: 'Command Deck пересоздан с видом {view}.',
      reportCleared: 'Отчет очищен.',
      scriptReadyHint: 'Панель управления находится в журнале {handout}.',
      langSet: 'Язык установлен на {locale}.',
    },
    labels: {
      showReadyMessage: 'Показывать сообщение о готовности при загрузке',
      preset: 'Пресет',
      nearestPreset: 'Ближайший пресет',
      hp: 'Хиты',
      ac: 'КБ',
      acModifier: 'Модификатор КБ',
      appliedTo: 'Применено к токенам',
      copiesPerToken: 'Копий на токен',
      totalCreated: 'Всего создано',
      renamed: 'Переименовано',
      layer: 'Слой',
      moved: 'Перемещено',
      hidden: 'Скрыто',
      revealed: 'Раскрыто',
      saved: 'Сохранено',
      restored: 'Восстановлено',
      noSavedPosition: 'Нет сохраненной позиции',
      tokensCaptured: 'Сохранено токенов',
      loaded: 'Загружено',
      missingTokens: 'Отсутствующие токены',
      reset: 'Сброшено',
      notTracked: 'Не отслеживается',
      tokensInReport: 'Токены в отчете',
      selectedTokensInReport: 'Выбранные токены в отчете',
      changedTokensInReport: 'Измененные токены в отчете',
      hpBar: 'Полоса хитов',
      acBar: 'Полоса КБ',
      language: 'Язык',
      noEncountersSaved: 'Пока не сохранено ни одного столкновения.',
      name: 'Название',
      deleted: 'Удалено',
      duplicateFailed: 'Не скопировано',
      duplicateFailedHint:
        'Изображения нет в библиотеке Roll20 — добавьте его в свою библиотеку или задайте изображение токена вручную.',
      bloodRemoved: 'Кровь убрана',
      clearBlood: 'Убрать кровь',
      hpSetTo: 'Установлены на {hp}',
    },
    ui: {
      menu: 'Меню',
      settings: 'Настройки',
      hideReady: 'Скрыть при загрузке',
      on: 'Вкл.',
      off: 'Выкл.',
      showReadyMessageDesc:
        'При каждом запуске песочницы API шепчет ведущему короткую карточку с кнопками Меню, Справка и Настройки.',
      languageSwitch: 'Нажмите на код, чтобы переключиться на этот язык.',
      applyScalingButton: 'Применить масштабирование к выбранному',
      partyScaling: 'Масштабирование под группу',
      customScaling: 'Свое масштабирование',
      bossTools: 'Инструменты боссов',
      bossPresetHint: 'Применить пресет к выбранным токенам',
      reinforcements: 'Подкрепление',
      duplicateSelected: 'Копировать выбранное:',
      customDuplicate: 'Другое число…',
      autoNumber: 'Пронумеровать выбранное',
      layerVisibility: 'Слой и видимость',
      moveToLayer: 'Переместить на слой:',
      tokenLayer: 'Слой токенов',
      gmLayer: 'Слой ведущего',
      mapLayer: 'Слой карты',
      hideSelected: 'Скрыть выбранное',
      revealSelected: 'Раскрыть выбранное',
      revealReinforcements: 'Раскрыть на слое токенов',
      positionSaving: 'Сохранение позиций',
      savePositions: 'Сохранить позиции',
      restorePositions: 'Восстановить позиции',
      encounterTemplates: 'Шаблоны столкновений',
      saveEncounter: 'Сохранить столкновение…',
      loadEncounter: 'Загрузить столкновение…',
      deleteEncounter: 'Удалить столкновение…',
      listEncounters: 'Список столкновений',
      resetRecovery: 'Сброс и восстановление',
      resetSelected: 'Сбросить выбранное',
      resetPage: 'Сбросить страницу',
      resetAll: 'Сбросить всё',
      reporting: 'Отчет',
      refreshReport: 'Обновить отчет',
      selectedReport: 'Выбранные',
      changedReport: 'Измененные',
      clearReport: 'Очистить',
      help: 'Справка',
      rebuildJournals: 'Пересоздать журналы',
      commandDeck: 'Command Deck',
      deckViewAll: 'Всё',
      deckViewScaling: 'Масштаб',
      deckViewPositioning: 'Позиции',
      deckViewAdmin: 'Управление',
      deckViewLabel: 'Вид:',
      languageCode: 'Код',
      languageName: 'Язык',
      languageNative: 'Самоназвание',
      partySizeLabel: 'Размер группы:',
      hpPercentLabel: 'Хиты %:',
      acModLabel: 'Модификатор КБ:',
      load: 'Загрузить',
      delete: 'Удалить',
      quickActions: 'Быстрые действия',
      config: 'Конфигурация',
      quickActionsDesc: 'Быстрый доступ к самым используемым пресетам группы и типам боссов.',
      partyScalingDesc:
        'Сразу применяет масштабирование к выбранным токенам. Если ничего не выбрано, сохраняет значения для «Применить масштабирование к выбранному».',
      customScalingDesc:
        'Сразу применяется к выбранным токенам. Если токены не выбраны, значения сохраняются; затем нажмите «Применить масштабирование к выбранному».',
      bossToolsDesc:
        'Примените пресеты ролей к выбранным токенам — Приспешник снижает характеристики, Босс и Легендарный повышают их.',
      reinforcementsDesc:
        'Копируйте выбранные токены на карте и автоматически нумеруйте повторяющиеся имена.',
      layerVisibilityDesc:
        'Перемещайте выбранные токены между слоями или переключайте их видимость для игроков.',
      positionSavingDesc:
        'Сохраните позиции токенов на текущей странице и восстанавливайте их в любое время.',
      encounterTemplatesDesc:
        'Сохраните текущее состояние страницы как именованный шаблон и восстановите его на будущих сессиях.',
      resetRecoveryDesc:
        'Верните отслеживаемым токенам исходные характеристики и удалите записи об их отслеживании.',
      reportingDesc:
        'Обновите журнал состояния сводкой отслеживаемых токенов и примененных изменений.',
      configDesc: 'Выберите, какие полосы токенов показывают хиты и КБ, и язык интерфейса.',
      helpDesc:
        'Просмотрите полный справочник команд или пересоздайте Command Deck и журнал состояния.',
      setHpBar1: 'Полоса хитов: 1',
      setHpBar2: 'Полоса хитов: 2',
      setAcBar2: 'Полоса КБ: 2',
      disableAc: 'Отключить КБ',
      presetReference: 'Справка по пресетам',
      presetReferenceDesc:
        'Что меняет каждый пресет. Примеры приведены для монстра с {hp} хитами и КБ {ac}. Хиты округляются до ближайшего целого числа, и раненый монстр сохраняет ту же долю своих хитов.',
      partyPresets: 'Пресеты для группы',
      bossPresets: 'Пресеты боссов',
      presetPlayers: 'Игроки',
      presetChanges: 'Изменения',
      presetExample: 'Пример',
      presetHpSet: 'равны {hp}',
      clearBloodCount: 'Убрать кровь ({count})',
      clearBlood_ask: 'Спрашивать',
      clearBlood_always: 'Всегда',
      clearBlood_off: 'Никогда',
      clearBloodDesc:
        'После сброса страницы, полного сброса или загрузки столкновения: предложить убрать кровь Blood and Honor, всегда убирать её или оставить.',
    },
    ready: {
      body: 'Combat Encounter Director {version} готов.',
      welcome:
        'Спасибо за установку Combat Encounter Director. Откройте журнал Command Deck, чтобы увидеть все кнопки, или введите {command} для быстрого меню.',
      hint: 'Чтобы при каждом запуске песочницы API видеть короткую карточку готовности, включите «{setting}» в Настройках.',
    },
    report: {
      summary: 'Сводка',
      generated: 'Создано',
      tokensOnPage: 'Токены на странице',
      trackedTokens: 'Отслеживаемые токены',
      changed: 'Измененные',
      hiddenGm: 'Скрытые (слой ведущего)',
      bossesLegendary: 'Боссы / Легендарные',
      minions: 'Приспешники',
      noTrackedTokens: 'Нет отслеживаемых токенов.',
      tokenCol: 'Токен',
      layerCol: 'Слой',
      hpCol: 'Хиты',
      acCol: 'КБ',
      presetCol: 'Пресет',
      deleted: '[удалено]',
      placeholder: 'Выполните {command}, чтобы заполнить этот отчет.',
      statusHandout: 'Состояние',
    },
    presets: {
      solo: 'Соло',
      duo: 'Дуэт',
      small: 'Малая группа',
      standard: 'Обычная группа',
      large: 'Большая группа',
      convention: 'Стол на конвенте',
      massive: 'Огромный стол',
      minion: 'Приспешник',
      elite: 'Элита',
      boss: 'Босс',
      legendary: 'Легендарный',
    },
    chat: {
      error: 'Ошибка:',
      example: 'Пример: {command}',
    },
    help: {
      scaleByPreset: 'Масштабировать по пресету',
      scaleByPartySize: 'Масштабировать по размеру группы',
      setHp: 'Задать хиты в %',
      setAcModifier: 'Задать модификатор КБ',
      applyPendingScaling: 'Применить отложенное масштабирование',
      bossPreset: 'Пресет босса',
      eliteMinion: 'Элита / Приспешник',
      legendary: 'Легендарный',
      duplicateTokens: 'Дублировать токены',
      autonumberTokens: 'Пронумеровать токены',
      moveToGmLayer: 'Переместить на слой ведущего',
      moveToTokenLayer: 'Переместить на слой токенов',
      hideSelected: 'Скрыть выбранное',
      revealSelected: 'Раскрыть выбранное',
      revealById: 'Раскрыть по ID (и из других Mod)',
      savePositions: 'Сохранить позиции',
      restorePositions: 'Восстановить позиции',
      saveEncounter: 'Сохранить столкновение',
      loadEncounter: 'Загрузить столкновение',
      listEncounters: 'Список столкновений',
      resetSelected: 'Сбросить выбранное',
      resetPage: 'Сбросить страницу',
      resetAll: 'Сбросить всё',
      clearBlood: 'Убрать кровь (Blood and Honor)',
      clearBloodSetting: 'Настройка уборки крови',
      reportRefresh: 'Обновить отчет',
      reportChanged: 'Отчет об измененных токенах',
      config: 'Настройки',
      setLanguage: 'Задать язык',
      readyMessageAtLoad: 'Сообщение о готовности при загрузке',
      rebuildJournals: 'Пересоздать журналы',
    },
  };

  const TRANSLATION$3 = {
    titles: {
      scalingApplied: 'Escalado aplicado',
      scalingPresetReady: 'Preajuste de escalado listo',
      hpUpdated: 'Escalado de PG actualizado',
      acUpdated: 'Escalado de CA actualizado',
      bossPreset: 'Preajuste de jefe: {preset}',
      partySize: 'Tamaño del grupo: {size}',
      reinforcementsCreated: 'Refuerzos creados',
      tokensNumbered: 'Fichas numeradas',
      layerChanged: 'Capa cambiada',
      tokensHidden: 'Fichas ocultas',
      tokensRevealed: 'Fichas reveladas',
      positionsSaved: 'Posiciones guardadas',
      positionsRestored: 'Posiciones restauradas',
      encounterSaved: 'Encuentro guardado',
      encounterLoaded: 'Encuentro cargado',
      encounterDeleted: 'Encuentro eliminado',
      savedEncounters: 'Encuentros guardados',
      tokensReset: 'Fichas restablecidas',
      pageReset: 'Página restablecida',
      allReset: 'Todas las fichas restablecidas',
      reportUpdated: 'Informe actualizado',
      reportCleared: 'Informe borrado',
      journalsRebuilt: 'Diarios reconstruidos',
      deckUpdated: 'Command Deck actualizado',
      configUpdated: 'Configuración actualizada',
      currentConfig: 'Configuración actual',
      help: '{name} — Ayuda',
      bloodCleared: 'Sangre eliminada',
    },
    errors: {
      invalidOnOff: '«{value}» no es on ni off.',
      invalidOnOffHint: 'Usa on u off, por ejemplo {command}.',
      unknownCommand: 'Comando desconocido: "{sub}".',
      unknownCommandHint: 'Escribe !ced help para obtener una lista de comandos.',
      noTokensSelected: 'No hay fichas seleccionadas. Primero selecciona fichas en el mapa.',
      unknownScaleAction: 'Acción de escalado desconocida: "{action}".',
      scaleActionHint: 'Acciones válidas: preset, party, hp, ac, apply',
      unknownPartyPreset: 'Preajuste de grupo desconocido: "{preset}".',
      partyPresetHint: 'Preajustes válidos: {presets}',
      missingBossPreset: 'Falta el nombre del preajuste de jefe.',
      missingBossPresetHint: 'Preajustes válidos: {presets}',
      unknownBossPreset: 'Preajuste de jefe desconocido: "{preset}".',
      unknownBossPresetHint: 'Preajustes válidos: {presets}',
      unknownReinforceAction: 'Acción de refuerzos desconocida: "{action}".',
      reinforceActionHint: 'Acciones válidas: duplicate, enumerate, show',
      noReinforcementsToReveal: 'No hay refuerzos recientes que revelar.',
      noReinforcementsToRevealHint: 'Usa primero !ced reinforce duplicate.',
      unknownLayer: 'Capa desconocida: "{layer}".',
      layerHint: 'Capas válidas: token, gm, map',
      unknownPositionAction: 'Acción de posición desconocida: "{action}".',
      positionActionHint: 'Acciones válidas: save, restore',
      unknownEncounterAction: 'Acción de encuentro desconocida: "{action}".',
      encounterActionHint: 'Acciones válidas: save, load, delete, list',
      encounterNameRequired: 'Se requiere el nombre del encuentro.',
      encounterNameRequiredHint: 'Ejemplo: !ced encounter save goblin-ambush',
      encounterNotFound: 'No se encontró el encuentro "{name}".',
      encounterNotFoundHint: 'Usa !ced encounter list para ver los encuentros guardados.',
      unknownResetScope: 'Alcance de restablecimiento desconocido: "{scope}".',
      resetScopeHint: 'Ámbitos válidos: selected, page, all',
      unknownReportAction: 'Acción de informe desconocida: "{action}".',
      reportActionHint: 'Acciones válidas: refresh, selected, changed, clear',
      unknownJournalAction: 'Acción de diario desconocida: "{action}".',
      journalActionHint: 'Acciones válidas: rebuild',
      unknownDeckView: 'Vista del Command Deck desconocida: "{view}".',
      deckViewHint: 'Vistas válidas: all, scaling, positioning, admin',
      unknownConfigKey: 'Clave de configuración desconocida: "{key}".',
      configKeyHint: 'Ajustes válidos: hp-bar, ac-bar, clear-blood, language, ready-message',
      invalidHpBar: 'Barra de PG no válida: "{value}".',
      invalidHpBarHint: 'Opciones válidas: {options}',
      invalidAcBar: 'Barra de CA no válida: "{value}".',
      invalidAcBarHint: 'Opciones válidas: {options}',
      invalidLanguage: 'Idioma no válido: "{value}".',
      invalidLanguageHint: 'Compatible: {locales}',
      invalidPartySize:
        'El tamaño del grupo debe ser un número entre 1 y 30 (valor recibido: "{value}").',
      invalidHpPercent:
        'El porcentaje de PG debe estar entre 1 y 1000 (valor recibido: "{value}"). Ejemplo: 150',
      invalidAcModifier:
        'El modificador de CA debe estar entre -10 y +10 (valor recibido: "{value}"). Ejemplo: +2',
      damageScalingRemoved:
        'El escalado de daño se eliminó en la versión 1.0.2 porque nunca cambió nada en la ficha. Los preajustes ahora solo escalan los PG y la CA; ajusta tú mismo las tiradas de daño si quieres que una criatura golpee más fuerte.',
      invalidDuplicateCount:
        'El número de copias debe estar entre 1 y 50 (valor recibido: "{value}"). Ejemplo: 3',
      invalidEncounterName:
        'Nombre de encuentro no válido: "{name}". Los nombres pueden contener letras, dígitos, espacios, guiones y guiones bajos (máximo 64 caracteres).',
      invalidEncounterNameHint: 'Ejemplo: !ced encounter save goblin-ambush',
      duplicateBurstLimit:
        'La operación crearía {requested} fichas y superaría el límite de {limit}. Selecciona menos fichas o usa un número menor.',
      unexpectedError: 'Se produjo un error inesperado: {message}',
      unexpectedErrorHint: 'Consulta la consola de la API para obtener más detalles.',
      unknownBloodAction: 'Acción de sangre desconocida: "{action}".',
      bloodActionHint: 'Acciones válidas: clear page, clear all',
      bloodNotInstalled: 'El Mod Blood and Honor no está instalado.',
      invalidClearBlood: 'Ajuste de sangre no válido: "{value}".',
      invalidClearBloodHint: 'Opciones válidas: {options}',
      directorConflict:
        'Otro Mod también usa {legacy}, así que Combat Encounter Director ya no responde a ese comando. Cambia tus macros para usar {command}.',
    },
    confirm: {
      scalingPresetPending:
        'Selecciona fichas y luego haz clic en Aplicar escalado a la selección.',
      journalsRebuilt: 'Se han regenerado el Command Deck y el diario de estado.',
      deckUpdated: 'El Command Deck se ha regenerado con la vista {view}.',
      reportCleared: 'Informe borrado.',
      scriptReadyHint: 'Abre el diario {handout} para ver el panel de control.',
      langSet: 'Idioma establecido en {locale}.',
    },
    labels: {
      showReadyMessage: 'Mostrar el mensaje de listo al cargar',
      preset: 'Preajuste',
      nearestPreset: 'Preajuste más cercano',
      hp: 'PG',
      ac: 'CA',
      acModifier: 'Modificador de CA',
      appliedTo: 'Aplicado a',
      copiesPerToken: 'Copias por ficha',
      totalCreated: 'Total creado',
      renamed: 'Renombradas',
      layer: 'Capa',
      moved: 'Movidas',
      hidden: 'Ocultas',
      revealed: 'Reveladas',
      saved: 'Guardadas',
      restored: 'Restauradas',
      noSavedPosition: 'Ninguna posición guardada',
      tokensCaptured: 'Fichas registradas',
      loaded: 'Cargado',
      missingTokens: 'Fichas que faltan',
      reset: 'Restablecidas',
      notTracked: 'Sin seguimiento',
      tokensInReport: 'Fichas en el informe',
      selectedTokensInReport: 'Fichas seleccionadas en el informe',
      changedTokensInReport: 'Fichas modificadas en el informe',
      hpBar: 'Barra de PG',
      acBar: 'Barra de CA',
      language: 'Idioma',
      noEncountersSaved: 'Aún no se han guardado encuentros.',
      name: 'Nombre',
      deleted: 'Eliminado',
      duplicateFailed: 'No duplicadas',
      duplicateFailedHint:
        'La imagen no está en la biblioteca de Roll20: añádela a tu biblioteca o cambia la imagen de la ficha manualmente.',
      bloodRemoved: 'Sangre eliminada',
      clearBlood: 'Eliminar sangre',
      hpSetTo: 'Fijados en {hp}',
    },
    ui: {
      menu: 'Menú',
      settings: 'Ajustes',
      hideReady: 'Ocultar al cargar',
      on: 'Activado',
      off: 'Desactivado',
      showReadyMessageDesc:
        'Susurra al DJ una tarjeta breve con los botones Menú, Ayuda y Ajustes cada vez que se inicia el sandbox de la API.',
      languageSwitch: 'Haz clic en un código para cambiar a ese idioma.',
      applyScalingButton: 'Aplicar escalado a la selección',
      partyScaling: 'Escalado de grupo',
      customScaling: 'Escalado personalizado',
      bossTools: 'Herramientas de jefe',
      bossPresetHint: 'Aplicar el preajuste a las fichas seleccionadas',
      reinforcements: 'Refuerzos',
      duplicateSelected: 'Duplicar la selección:',
      customDuplicate: 'Otro número…',
      autoNumber: 'Numerar la selección',
      layerVisibility: 'Capa y visibilidad',
      moveToLayer: 'Mover a la capa:',
      tokenLayer: 'Capa de fichas',
      gmLayer: 'Capa del DJ',
      mapLayer: 'Capa del mapa',
      hideSelected: 'Ocultar la selección',
      revealSelected: 'Revelar la selección',
      revealReinforcements: 'Revelar en la capa de fichas',
      positionSaving: 'Guardado de posiciones',
      savePositions: 'Guardar posiciones',
      restorePositions: 'Restaurar posiciones',
      encounterTemplates: 'Plantillas de encuentro',
      saveEncounter: 'Guardar encuentro…',
      loadEncounter: 'Cargar encuentro…',
      deleteEncounter: 'Eliminar encuentro…',
      listEncounters: 'Ver encuentros',
      resetRecovery: 'Restablecimiento y recuperación',
      resetSelected: 'Restablecer la selección',
      resetPage: 'Restablecer página',
      resetAll: 'Restablecer todo',
      reporting: 'Informes',
      refreshReport: 'Actualizar informe',
      selectedReport: 'Seleccionadas',
      changedReport: 'Modificadas',
      clearReport: 'Borrar',
      help: 'Ayuda',
      rebuildJournals: 'Reconstruir diarios',
      commandDeck: 'Command Deck',
      deckViewAll: 'Todo',
      deckViewScaling: 'Escalado',
      deckViewPositioning: 'Posicionamiento',
      deckViewAdmin: 'Administración',
      deckViewLabel: 'Vista:',
      languageCode: 'Código',
      languageName: 'Idioma',
      languageNative: 'Nombre nativo',
      partySizeLabel: 'Tamaño del grupo:',
      hpPercentLabel: 'PG %:',
      acModLabel: 'Modificador de CA:',
      load: 'Cargar',
      delete: 'Eliminar',
      quickActions: 'Acciones rápidas',
      config: 'Configuración',
      quickActionsDesc:
        'Acceso rápido a los preajustes de grupo y los tipos de jefe más utilizados.',
      partyScalingDesc:
        'Aplica el escalado de inmediato a las fichas seleccionadas. Sin selección, deja los valores preparados para Aplicar escalado a la selección.',
      customScalingDesc:
        'Se aplica de inmediato a las fichas seleccionadas. Si no hay ninguna, los valores quedan preparados; después usa Aplicar escalado a la selección.',
      bossToolsDesc:
        'Aplica preajustes de rol a las fichas seleccionadas: Esbirro reduce las estadísticas; Jefe y Legendario las aumentan.',
      reinforcementsDesc:
        'Duplica las fichas seleccionadas en el mapa y numera automáticamente los nombres repetidos.',
      layerVisibilityDesc:
        'Mueve las fichas seleccionadas entre capas o cambia su visibilidad para los jugadores.',
      positionSavingDesc:
        'Registra las posiciones de las fichas en la página actual y restáuralas en cualquier momento.',
      encounterTemplatesDesc:
        'Guarda el estado actual de la página como plantilla con nombre y restáuralo en sesiones futuras.',
      resetRecoveryDesc:
        'Devuelve a las fichas en seguimiento sus estadísticas originales y elimina sus registros.',
      reportingDesc:
        'Actualiza el diario de estado con un resumen de las fichas en seguimiento y los cambios aplicados.',
      configDesc: 'Elige qué barras de ficha muestran los PG y la CA, y el idioma de la interfaz.',
      helpDesc:
        'Consulta la referencia completa de comandos o reconstruye el Command Deck y el diario de estado.',
      setHpBar1: 'Establecer barra de PG 1',
      setHpBar2: 'Establecer barra de PG 2',
      setAcBar2: 'Establecer barra de CA 2',
      disableAc: 'Desactivar CA',
      presetReference: 'Referencia de preajustes',
      presetReferenceDesc:
        'Qué cambia cada preajuste. Los ejemplos son para un monstruo con {hp} PG y CA {ac}. Los PG se redondean al número entero más cercano y un monstruo herido conserva la misma proporción de sus PG.',
      partyPresets: 'Preajustes de grupo',
      bossPresets: 'Preajustes de jefe',
      presetPlayers: 'Jugadores',
      presetChanges: 'Cambios',
      presetExample: 'Ejemplo',
      presetHpSet: 'fijado en {hp}',
      clearBloodCount: 'Eliminar sangre ({count})',
      clearBlood_ask: 'Preguntar',
      clearBlood_always: 'Siempre',
      clearBlood_off: 'Nunca',
      clearBloodDesc:
        'Tras restablecer una página, restablecer todo o cargar un encuentro: ofrecer eliminar la sangre de Blood and Honor, eliminarla siempre o dejarla.',
    },
    ready: {
      body: 'Combat Encounter Director {version} está listo.',
      welcome:
        'Gracias por instalar Combat Encounter Director. Abre el diario Command Deck para todos los controles, o escribe {command} para el menú rápido.',
      hint: 'Para ver una tarjeta breve cada vez que se inicie el sandbox de la API, activa «{setting}» en Ajustes.',
    },
    report: {
      summary: 'Resumen',
      generated: 'Generado',
      tokensOnPage: 'Fichas en la página',
      trackedTokens: 'Fichas en seguimiento',
      changed: 'Modificadas',
      hiddenGm: 'Ocultas (capa del DJ)',
      bossesLegendary: 'Jefes / Legendarios',
      minions: 'Esbirros',
      noTrackedTokens: 'No hay fichas en seguimiento.',
      tokenCol: 'Ficha',
      layerCol: 'Capa',
      hpCol: 'PG',
      acCol: 'CA',
      presetCol: 'Preajuste',
      deleted: '[eliminado]',
      placeholder: 'Ejecuta {command} para rellenar este informe.',
      statusHandout: 'Estado',
    },
    presets: {
      solo: 'Solo',
      duo: 'Dúo',
      small: 'Grupo pequeño',
      standard: 'Grupo estándar',
      large: 'Grupo grande',
      convention: 'Mesa de jornadas',
      massive: 'Mesa enorme',
      minion: 'Esbirro',
      elite: 'Élite',
      boss: 'Jefe',
      legendary: 'Legendario',
    },
    chat: {
      error: 'Error:',
      example: 'Ejemplo: {command}',
    },
    help: {
      scaleByPreset: 'Escalar con un preajuste',
      scaleByPartySize: 'Escalar según el tamaño del grupo',
      setHp: 'Fijar el % de PG',
      setAcModifier: 'Fijar el modificador de CA',
      applyPendingScaling: 'Aplicar el escalado pendiente',
      bossPreset: 'Preajuste de jefe',
      eliteMinion: 'Élite / Esbirro',
      legendary: 'Legendario',
      duplicateTokens: 'Duplicar fichas',
      autonumberTokens: 'Numerar fichas',
      moveToGmLayer: 'Mover a la capa del DJ',
      moveToTokenLayer: 'Mover a la capa de fichas',
      hideSelected: 'Ocultar la selección',
      revealSelected: 'Revelar la selección',
      revealById: 'Revelar por ID (también desde Mods)',
      savePositions: 'Guardar posiciones',
      restorePositions: 'Restaurar posiciones',
      saveEncounter: 'Guardar encuentro',
      loadEncounter: 'Cargar encuentro',
      listEncounters: 'Ver encuentros',
      resetSelected: 'Restablecer la selección',
      resetPage: 'Restablecer página',
      resetAll: 'Restablecer todo',
      clearBlood: 'Eliminar sangre (Blood and Honor)',
      clearBloodSetting: 'Ajuste de eliminar sangre',
      reportRefresh: 'Actualizar informe',
      reportChanged: 'Informe de fichas cambiadas',
      config: 'Ajustes',
      setLanguage: 'Cambiar idioma',
      readyMessageAtLoad: 'Mensaje de listo al cargar',
      rebuildJournals: 'Reconstruir diarios',
    },
  };

  const TRANSLATION$2 = {
    titles: {
      scalingApplied: 'Skalning tillämpad',
      scalingPresetReady: 'Skalningsförinställning redo',
      hpUpdated: 'KP-skalning uppdaterad',
      acUpdated: 'RK-skalning uppdaterad',
      bossPreset: 'Bossförinställning: {preset}',
      partySize: 'Gruppstorlek: {size}',
      reinforcementsCreated: 'Förstärkningar skapade',
      tokensNumbered: 'Tokens numrerade',
      layerChanged: 'Lager ändrat',
      tokensHidden: 'Tokens dolda',
      tokensRevealed: 'Tokens avslöjade',
      positionsSaved: 'Positioner sparade',
      positionsRestored: 'Positioner återställda',
      encounterSaved: 'Encounter sparad',
      encounterLoaded: 'Encounter inläst',
      encounterDeleted: 'Encounter raderad',
      savedEncounters: 'Sparade encounters',
      tokensReset: 'Tokens återställda',
      pageReset: 'Sida återställd',
      allReset: 'Alla tokens återställda',
      reportUpdated: 'Rapport uppdaterad',
      reportCleared: 'Rapport rensad',
      journalsRebuilt: 'Journaler ombyggda',
      deckUpdated: 'Command Deck uppdaterad',
      configUpdated: 'Konfiguration uppdaterad',
      currentConfig: 'Aktuell konfiguration',
      help: '{name} — Hjälp',
      bloodCleared: 'Blod borttaget',
    },
    errors: {
      invalidOnOff: '"{value}" är varken on eller off.',
      invalidOnOffHint: 'Använd on eller off, till exempel {command}.',
      unknownCommand: 'Okänt kommando: "{sub}".',
      unknownCommandHint: 'Skriv !ced help för en lista med kommandon.',
      noTokensSelected: 'Inga tokens har valts. Välj tokens på kartan först.',
      unknownScaleAction: 'Okänd skalningsåtgärd: "{action}".',
      scaleActionHint: 'Giltiga åtgärder: preset, party, hp, ac, apply',
      unknownPartyPreset: 'Okänd gruppförinställning: "{preset}".',
      partyPresetHint: 'Giltiga förinställningar: {presets}',
      missingBossPreset: 'Namnet på bossförinställningen saknas.',
      missingBossPresetHint: 'Giltiga förinställningar: {presets}',
      unknownBossPreset: 'Okänd bossförinställning: "{preset}".',
      unknownBossPresetHint: 'Giltiga förinställningar: {presets}',
      unknownReinforceAction: 'Okänd förstärkningsåtgärd: "{action}".',
      reinforceActionHint: 'Giltiga åtgärder: duplicate, enumerate, show',
      noReinforcementsToReveal: 'Inga nyligen skapade förstärkningar att avslöja.',
      noReinforcementsToRevealHint: 'Använd !ced reinforce duplicate först.',
      unknownLayer: 'Okänt lager: "{layer}".',
      layerHint: 'Giltiga lager: token, gm, map',
      unknownPositionAction: 'Okänd positionsåtgärd: "{action}".',
      positionActionHint: 'Giltiga åtgärder: save, restore',
      unknownEncounterAction: 'Okänd encounteråtgärd: "{action}".',
      encounterActionHint: 'Giltiga åtgärder: save, load, delete, list',
      encounterNameRequired: 'Namn på encountern krävs.',
      encounterNameRequiredHint: 'Exempel: !ced encounter save goblin-ambush',
      encounterNotFound: 'Encountern "{name}" hittades inte.',
      encounterNotFoundHint: 'Använd !ced encounter list för att se sparade encounters.',
      unknownResetScope: 'Okänt återställningsomfång: "{scope}".',
      resetScopeHint: 'Giltiga omfång: selected, page, all',
      unknownReportAction: 'Okänd rapportåtgärd: "{action}".',
      reportActionHint: 'Giltiga åtgärder: refresh, selected, changed, clear',
      unknownJournalAction: 'Okänd journalåtgärd: "{action}".',
      journalActionHint: 'Giltiga åtgärder: rebuild',
      unknownDeckView: 'Okänd Command Deck-vy: "{view}".',
      deckViewHint: 'Giltiga vyer: all, scaling, positioning, admin',
      unknownConfigKey: 'Okänd konfigurationsnyckel: "{key}".',
      configKeyHint: 'Giltiga inställningar: hp-bar, ac-bar, clear-blood, language, ready-message',
      invalidHpBar: 'Ogiltig KP-stapel: "{value}".',
      invalidHpBarHint: 'Giltiga alternativ: {options}',
      invalidAcBar: 'Ogiltig RK-stapel: "{value}".',
      invalidAcBarHint: 'Giltiga alternativ: {options}',
      invalidLanguage: 'Ogiltigt språk: "{value}".',
      invalidLanguageHint: 'Stöds: {locales}',
      invalidPartySize: 'Gruppstorleken måste vara ett tal mellan 1 och 30 (fick "{value}").',
      invalidHpPercent: 'KP-procenten måste vara mellan 1 och 1000 (fick "{value}"). Exempel: 150',
      invalidAcModifier:
        'RK-modifieraren måste vara mellan -10 och +10 (fick "{value}"). Exempel: +2',
      damageScalingRemoved:
        'Skadeskalningen togs bort i version 1.0.2 eftersom den aldrig ändrade något på token. Förinställningarna skalar nu bara KP och RK; justera skadeslag själv om du vill att en varelse ska slå hårdare.',
      invalidDuplicateCount:
        'Antalet kopior måste vara mellan 1 och 50 (fick "{value}"). Exempel: 3',
      invalidEncounterName:
        'Ogiltigt encounternamn: "{name}". Namn kan innehålla bokstäver, siffror, mellanslag, bindestreck och understreck (max 64 tecken).',
      invalidEncounterNameHint: 'Exempel: !ced encounter save goblin-ambush',
      duplicateBurstLimit:
        'Åtgärden skulle skapa {requested} tokens, vilket överskrider gränsen på {limit}. Välj färre tokens eller använd ett mindre antal.',
      unexpectedError: 'Ett oväntat fel inträffade: {message}',
      unexpectedErrorHint: 'Kontrollera API-konsolen för detaljer.',
      unknownBloodAction: 'Okänd blodåtgärd: "{action}".',
      bloodActionHint: 'Giltiga åtgärder: clear page, clear all',
      bloodNotInstalled: 'Modden Blood and Honor är inte installerad.',
      invalidClearBlood: 'Ogiltig blodinställning: "{value}".',
      invalidClearBloodHint: 'Giltiga alternativ: {options}',
      directorConflict:
        'En annan Mod använder också {legacy}, så Combat Encounter Director svarar inte längre på det. Ändra dina makron till {command}.',
    },
    confirm: {
      scalingPresetPending: 'Välj tokens och klicka sedan på Tillämpa skalning på valda.',
      journalsRebuilt: 'Command Deck och statusjournalen har återskapats.',
      deckUpdated: 'Command Deck har återskapats med vyn {view}.',
      reportCleared: 'Rapport rensad.',
      scriptReadyHint: 'Öppna journalen {handout} för kontrollpanelen.',
      langSet: 'Språket är inställt på {locale}.',
    },
    labels: {
      showReadyMessage: 'Visa klar-meddelandet vid laddning',
      preset: 'Förinställning',
      nearestPreset: 'Närmaste förinställning',
      hp: 'KP',
      ac: 'RK',
      acModifier: 'RK-modifierare',
      appliedTo: 'Tillämpat på',
      copiesPerToken: 'Kopior per token',
      totalCreated: 'Totalt skapat',
      renamed: 'Omdöpta',
      layer: 'Lager',
      moved: 'Flyttade',
      hidden: 'Dolda',
      revealed: 'Avslöjade',
      saved: 'Sparade',
      restored: 'Återställda',
      noSavedPosition: 'Ingen sparad position',
      tokensCaptured: 'Registrerade tokens',
      loaded: 'Inläst',
      missingTokens: 'Saknade tokens',
      reset: 'Återställda',
      notTracked: 'Ej spårade',
      tokensInReport: 'Tokens i rapporten',
      selectedTokensInReport: 'Valda tokens i rapporten',
      changedTokensInReport: 'Ändrade tokens i rapporten',
      hpBar: 'KP-stapel',
      acBar: 'RK-stapel',
      language: 'Språk',
      noEncountersSaved: 'Inga encounters sparade ännu.',
      name: 'Namn',
      deleted: 'Raderad',
      duplicateFailed: 'Ej duplicerade',
      duplicateFailedHint:
        'Bilden finns inte i Roll20-biblioteket — lägg till den i ditt bibliotek eller ange tokenbilden manuellt.',
      bloodRemoved: 'Blod borttaget',
      clearBlood: 'Ta bort blod',
      hpSetTo: 'Satt till {hp}',
    },
    ui: {
      menu: 'Meny',
      settings: 'Inställningar',
      hideReady: 'Dölj vid laddning',
      on: 'På',
      off: 'Av',
      showReadyMessageDesc:
        'Viskar ett litet kort med knapparna Meny, Hjälp och Inställningar till GM varje gång API-sandlådan startar.',
      languageSwitch: 'Klicka på en kod för att byta till det språket.',
      applyScalingButton: 'Tillämpa skalning på valda',
      partyScaling: 'Gruppskalning',
      customScaling: 'Anpassad skalning',
      bossTools: 'Bossverktyg',
      bossPresetHint: 'Använd förinställning på valda tokens',
      reinforcements: 'Förstärkningar',
      duplicateSelected: 'Duplicera valda:',
      customDuplicate: 'Annat antal…',
      autoNumber: 'Numrera valda',
      layerVisibility: 'Lager och synlighet',
      moveToLayer: 'Flytta till lager:',
      tokenLayer: 'Tokenlager',
      gmLayer: 'GM-lager',
      mapLayer: 'Kartlager',
      hideSelected: 'Dölj valda',
      revealSelected: 'Avslöja valda',
      revealReinforcements: 'Avslöja på tokenlagret',
      positionSaving: 'Spara positioner',
      savePositions: 'Spara positioner',
      restorePositions: 'Återställ positioner',
      encounterTemplates: 'Encountermallar',
      saveEncounter: 'Spara encounter…',
      loadEncounter: 'Läs in encounter…',
      deleteEncounter: 'Radera encounter…',
      listEncounters: 'Visa encounters',
      resetRecovery: 'Återställning',
      resetSelected: 'Återställ valda',
      resetPage: 'Återställ sida',
      resetAll: 'Återställ alla',
      reporting: 'Rapportering',
      refreshReport: 'Uppdatera rapport',
      selectedReport: 'Valda',
      changedReport: 'Ändrade',
      clearReport: 'Rensa',
      help: 'Hjälp',
      rebuildJournals: 'Bygg om journaler',
      commandDeck: 'Command Deck',
      deckViewAll: 'Alla',
      deckViewScaling: 'Skalning',
      deckViewPositioning: 'Positionering',
      deckViewAdmin: 'Administration',
      deckViewLabel: 'Vy:',
      languageCode: 'Kod',
      languageName: 'Språk',
      languageNative: 'Eget namn',
      partySizeLabel: 'Gruppstorlek:',
      hpPercentLabel: 'KP %:',
      acModLabel: 'RK-modifierare:',
      load: 'Läs in',
      delete: 'Radera',
      quickActions: 'Snabbåtgärder',
      config: 'Konfiguration',
      quickActionsDesc:
        'Snabb åtkomst till de mest använda gruppförinställningarna och bosstyperna.',
      partyScalingDesc:
        'Tillämpar skalning direkt på valda tokens. Utan val förbereds värdena för Tillämpa skalning på valda.',
      customScalingDesc:
        'Tillämpas direkt på valda tokens. Om inga tokens är valda förbereds värdena; använd sedan Tillämpa skalning på valda.',
      bossToolsDesc:
        'Tillämpa rollförinställningar på valda tokens — Minion sänker värdena, Boss och Legendarisk höjer dem.',
      reinforcementsDesc:
        'Duplicera valda tokens på kartan och numrera upprepade tokennamn automatiskt.',
      layerVisibilityDesc:
        'Flytta valda tokens mellan lager eller växla deras synlighet för spelare.',
      positionSavingDesc:
        'Spara tokenpositioner på den aktuella sidan och återställ dem när som helst.',
      encounterTemplatesDesc:
        'Spara sidans aktuella tillstånd som en namngiven mall och återställ det i framtida sessioner.',
      resetRecoveryDesc:
        'Återställ spårade tokens till deras ursprungliga värden och ta bort deras spårningsdata.',
      reportingDesc:
        'Uppdatera statusjournalen med en sammanfattning av spårade tokens och tillämpade ändringar.',
      configDesc: 'Välj vilka tokenstaplar som visar KP och RK och välj gränssnittsspråk.',
      helpDesc: 'Se hela kommandoreferensen eller bygg om Command Deck och statusjournalen.',
      setHpBar1: 'Ställ in KP-stapel 1',
      setHpBar2: 'Ställ in KP-stapel 2',
      setAcBar2: 'Ställ in RK-stapel 2',
      disableAc: 'Inaktivera RK',
      presetReference: 'Översikt över förinställningar',
      presetReferenceDesc:
        'Vad varje förinställning ändrar. Exemplen är för ett monster med {hp} KP och RK {ac}. KP avrundas till närmaste heltal, och ett skadat monster behåller samma andel av sina KP.',
      partyPresets: 'Gruppförinställningar',
      bossPresets: 'Bossförinställningar',
      presetPlayers: 'Spelare',
      presetChanges: 'Ändringar',
      presetExample: 'Exempel',
      presetHpSet: 'sätts till {hp}',
      clearBloodCount: 'Ta bort blod ({count})',
      clearBlood_ask: 'Fråga',
      clearBlood_always: 'Alltid',
      clearBlood_off: 'Aldrig',
      clearBloodDesc:
        'Efter att en sida återställts, allt återställts eller en encounter lästs in: erbjud att ta bort blodet från Blood and Honor, ta alltid bort det eller låt det vara.',
    },
    ready: {
      body: 'Combat Encounter Director {version} är redo.',
      welcome:
        'Tack för att du installerade Combat Encounter Director. Öppna journalen Command Deck för alla kontroller, eller skriv {command} för snabbmenyn.',
      hint: 'Slå på "{setting}" under Inställningar för att se ett kort klar-kort varje gång API-sandlådan startar.',
    },
    report: {
      summary: 'Sammanfattning',
      generated: 'Skapad',
      tokensOnPage: 'Tokens på sidan',
      trackedTokens: 'Spårade tokens',
      changed: 'Ändrade',
      hiddenGm: 'Dolda (GM-lager)',
      bossesLegendary: 'Bossar / Legendariska',
      minions: 'Minions',
      noTrackedTokens: 'Inga spårade tokens.',
      tokenCol: 'Token',
      layerCol: 'Lager',
      hpCol: 'KP',
      acCol: 'RK',
      presetCol: 'Förinställning',
      deleted: '[raderad]',
      placeholder: 'Kör {command} för att fylla i rapporten.',
      statusHandout: 'Status',
    },
    presets: {
      solo: 'Solo',
      duo: 'Duo',
      small: 'Liten grupp',
      standard: 'Standardgrupp',
      large: 'Stor grupp',
      convention: 'Konventsbord',
      massive: 'Jättebord',
      minion: 'Minion',
      elite: 'Elit',
      boss: 'Boss',
      legendary: 'Legendarisk',
    },
    chat: {
      error: 'Fel:',
      example: 'Exempel: {command}',
    },
    help: {
      scaleByPreset: 'Skala med förinställning',
      scaleByPartySize: 'Skala efter gruppstorlek',
      setHp: 'Ange KP i %',
      setAcModifier: 'Ange RK-modifierare',
      applyPendingScaling: 'Tillämpa väntande skalning',
      bossPreset: 'Bossförinställning',
      eliteMinion: 'Elit / Minion',
      legendary: 'Legendarisk',
      duplicateTokens: 'Duplicera tokens',
      autonumberTokens: 'Numrera tokens',
      moveToGmLayer: 'Flytta till GM-lagret',
      moveToTokenLayer: 'Flytta till tokenlagret',
      hideSelected: 'Dölj valda',
      revealSelected: 'Avslöja valda',
      revealById: 'Avslöja via ID (även från Mods)',
      savePositions: 'Spara positioner',
      restorePositions: 'Återställ positioner',
      saveEncounter: 'Spara encounter',
      loadEncounter: 'Läs in encounter',
      listEncounters: 'Visa encounters',
      resetSelected: 'Återställ valda',
      resetPage: 'Återställ sida',
      resetAll: 'Återställ alla',
      clearBlood: 'Ta bort blod (Blood and Honor)',
      clearBloodSetting: 'Inställning för att ta bort blod',
      reportRefresh: 'Uppdatera rapport',
      reportChanged: 'Rapport över ändrade tokens',
      config: 'Inställningar',
      setLanguage: 'Ange språk',
      readyMessageAtLoad: 'Klar-meddelande vid laddning',
      rebuildJournals: 'Bygg om journaler',
    },
  };

  const TRANSLATION$1 = {
    titles: {
      scalingApplied: 'Ölçeklendirme Uygulandı',
      scalingPresetReady: 'Ölçeklendirme Ön Ayarı Hazır',
      hpUpdated: 'CP Ölçeklendirme Güncellendi',
      acUpdated: 'ZS Ölçeklendirme Güncellendi',
      bossPreset: 'Boss Ön Ayarı: {preset}',
      partySize: 'Grup Boyutu: {size}',
      reinforcementsCreated: 'Takviyeler Oluşturuldu',
      tokensNumbered: 'Jetonlar Numaralandırıldı',
      layerChanged: 'Katman Değiştirildi',
      tokensHidden: 'Jetonlar Gizlendi',
      tokensRevealed: 'Jetonlar Gösterildi',
      positionsSaved: 'Konumlar Kaydedildi',
      positionsRestored: 'Konumlar Geri Yüklendi',
      encounterSaved: 'Karşılaşma Kaydedildi',
      encounterLoaded: 'Karşılaşma Yüklendi',
      encounterDeleted: 'Karşılaşma Silindi',
      savedEncounters: 'Kayıtlı Karşılaşmalar',
      tokensReset: 'Jetonlar Sıfırlandı',
      pageReset: 'Sayfa Sıfırlandı',
      allReset: 'Tüm Jetonlar Sıfırlandı',
      reportUpdated: 'Rapor Güncellendi',
      reportCleared: 'Rapor Temizlendi',
      journalsRebuilt: 'Günlükler Yeniden Oluşturuldu',
      deckUpdated: 'Command Deck Güncellendi',
      configUpdated: 'Yapılandırma Güncellendi',
      currentConfig: 'Geçerli Yapılandırma',
      help: '{name} — Yardım',
      bloodCleared: 'Kan temizlendi',
    },
    errors: {
      invalidOnOff: '"{value}" on ya da off değil.',
      invalidOnOffHint: 'on veya off kullanın, örneğin {command}.',
      unknownCommand: 'Bilinmeyen komut: "{sub}".',
      unknownCommandHint: 'Komutların listesi için !ced help yazın.',
      noTokensSelected: 'Hiçbir jeton seçilmedi. Önce haritada jetonları seçin.',
      unknownScaleAction: 'Bilinmeyen ölçeklendirme eylemi: "{action}".',
      scaleActionHint: 'Geçerli eylemler: preset, party, hp, ac, apply',
      unknownPartyPreset: 'Bilinmeyen grup ön ayarı: "{preset}".',
      partyPresetHint: 'Geçerli ön ayarlar: {presets}',
      missingBossPreset: 'Boss ön ayarının adı eksik.',
      missingBossPresetHint: 'Geçerli ön ayarlar: {presets}',
      unknownBossPreset: 'Bilinmeyen boss ön ayarı: "{preset}".',
      unknownBossPresetHint: 'Geçerli ön ayarlar: {presets}',
      unknownReinforceAction: 'Bilinmeyen takviye eylemi: "{action}".',
      reinforceActionHint: 'Geçerli eylemler: duplicate, enumerate, show',
      noReinforcementsToReveal: 'Gösterilecek yeni takviye yok.',
      noReinforcementsToRevealHint: 'Önce !ced reinforce duplicate komutunu kullanın.',
      unknownLayer: 'Bilinmeyen katman: "{layer}".',
      layerHint: 'Geçerli katmanlar: token, gm, map',
      unknownPositionAction: 'Bilinmeyen konum eylemi: "{action}".',
      positionActionHint: 'Geçerli eylemler: save, restore',
      unknownEncounterAction: 'Bilinmeyen karşılaşma eylemi: "{action}".',
      encounterActionHint: 'Geçerli eylemler: save, load, delete, list',
      encounterNameRequired: 'Karşılaşma adı gerekli.',
      encounterNameRequiredHint: 'Örnek: !ced encounter save goblin-ambush',
      encounterNotFound: '"{name}" karşılaşması bulunamadı.',
      encounterNotFoundHint:
        'Kaydedilen karşılaşmaları görmek için !ced encounter list komutunu kullanın.',
      unknownResetScope: 'Bilinmeyen sıfırlama kapsamı: "{scope}".',
      resetScopeHint: 'Geçerli kapsamlar: selected, page, all',
      unknownReportAction: 'Bilinmeyen rapor eylemi: "{action}".',
      reportActionHint: 'Geçerli eylemler: refresh, selected, changed, clear',
      unknownJournalAction: 'Bilinmeyen günlük eylemi: "{action}".',
      journalActionHint: 'Geçerli eylemler: rebuild',
      unknownDeckView: 'Bilinmeyen Command Deck görünümü: "{view}".',
      deckViewHint: 'Geçerli görünümler: all, scaling, positioning, admin',
      unknownConfigKey: 'Bilinmeyen yapılandırma anahtarı: "{key}".',
      configKeyHint: 'Geçerli ayarlar: hp-bar, ac-bar, clear-blood, language, ready-message',
      invalidHpBar: 'Geçersiz CP çubuğu: "{value}".',
      invalidHpBarHint: 'Geçerli seçenekler: {options}',
      invalidAcBar: 'Geçersiz ZS çubuğu: "{value}".',
      invalidAcBarHint: 'Geçerli seçenekler: {options}',
      invalidLanguage: 'Geçersiz dil: "{value}".',
      invalidLanguageHint: 'Desteklenen: {locales}',
      invalidPartySize: 'Grup boyutu 1 ile 30 arasında bir sayı olmalıdır (girilen: "{value}").',
      invalidHpPercent: 'CP yüzdesi 1 ile 1000 arasında olmalıdır (girilen: "{value}"). Örnek: 150',
      invalidAcModifier:
        'ZS değiştiricisi -10 ile +10 arasında olmalıdır (girilen: "{value}"). Örnek: +2',
      damageScalingRemoved:
        'Hasar ölçeklendirmesi, jeton üzerinde hiçbir şeyi değiştirmediği için 1.0.2 sürümünde kaldırıldı. Ön ayarlar artık yalnızca CP ve ZS değerlerini ölçeklendirir; bir yaratığın daha sert vurmasını istiyorsanız hasar zarlarını kendiniz ayarlayın.',
      invalidDuplicateCount:
        'Kopya sayısı 1 ile 50 arasında olmalıdır (girilen: "{value}"). Örnek: 3',
      invalidEncounterName:
        'Geçersiz karşılaşma adı: "{name}". İsimler harf, rakam, boşluk, tire ve alt çizgi içerebilir (en fazla 64 karakter).',
      invalidEncounterNameHint: 'Örnek: !ced encounter save goblin-ambush',
      duplicateBurstLimit:
        'Bu işlem {requested} jeton oluşturur ve {limit} sınırını aşar. Daha az jeton seçin veya daha küçük bir sayı kullanın.',
      unexpectedError: 'Beklenmeyen bir hata oluştu: {message}',
      unexpectedErrorHint: 'Ayrıntılar için API konsolunu kontrol edin.',
      unknownBloodAction: 'Bilinmeyen kan eylemi: "{action}".',
      bloodActionHint: 'Geçerli işlemler: clear page, clear all',
      bloodNotInstalled: 'Blood and Honor Modu yüklü değil.',
      invalidClearBlood: 'Geçersiz kan ayarı: "{value}".',
      invalidClearBloodHint: 'Geçerli seçenekler: {options}',
      directorConflict:
        'Başka bir Mod da {legacy} komutunu kullanıyor, bu yüzden Combat Encounter Director artık ona yanıt vermiyor. Makrolarınızı {command} kullanacak şekilde değiştirin.',
    },
    confirm: {
      scalingPresetPending:
        'Jetonları seçin ve ardından "Seçilenlere Ölçeklendirme Uygula" düğmesine tıklayın.',
      journalsRebuilt: 'Command Deck ve durum günlüğü yeniden oluşturuldu.',
      deckUpdated: 'Command Deck, {view} görünümüyle yeniden oluşturuldu.',
      reportCleared: 'Rapor temizlendi.',
      scriptReadyHint: 'Kontrol paneli için {handout} günlüğünü açın.',
      langSet: 'Dil {locale} olarak ayarlandı.',
    },
    labels: {
      showReadyMessage: 'Yüklemede hazır mesajını göster',
      preset: 'Ön ayar',
      nearestPreset: 'En yakın ön ayar',
      hp: 'CP',
      ac: 'ZS',
      acModifier: 'ZS değiştiricisi',
      appliedTo: 'Uygulanan jeton',
      copiesPerToken: 'Jeton başına kopya',
      totalCreated: 'Toplam oluşturulan',
      renamed: 'Yeniden adlandırıldı',
      layer: 'Katman',
      moved: 'Taşındı',
      hidden: 'Gizlendi',
      revealed: 'Gösterildi',
      saved: 'Kaydedildi',
      restored: 'Geri yüklendi',
      noSavedPosition: 'Kayıtlı konum yok',
      tokensCaptured: 'Kaydedilen jetonlar',
      loaded: 'Yüklendi',
      missingTokens: 'Eksik jetonlar',
      reset: 'Sıfırlandı',
      notTracked: 'Takip edilmiyor',
      tokensInReport: 'Rapordaki jetonlar',
      selectedTokensInReport: 'Rapordaki seçili jetonlar',
      changedTokensInReport: 'Rapordaki değiştirilmiş jetonlar',
      hpBar: 'CP çubuğu',
      acBar: 'ZS çubuğu',
      language: 'Dil',
      noEncountersSaved: 'Henüz kaydedilen karşılaşma yok.',
      name: 'Ad',
      deleted: 'Silindi',
      duplicateFailed: 'Kopyalanmadı',
      duplicateFailedHint:
        'Resim Roll20 Kitaplığında değil — kitaplığınıza ekleyin veya jeton resmini elle ayarlayın.',
      bloodRemoved: 'Kan temizlendi',
      clearBlood: 'Kanı temizle',
      hpSetTo: '{hp} olarak ayarlanır',
    },
    ui: {
      menu: 'Menü',
      settings: 'Ayarlar',
      hideReady: 'Yüklemede gizle',
      on: 'Açık',
      off: 'Kapalı',
      showReadyMessageDesc:
        "API korumalı alanı her başladığında GM'ye Menü, Yardım ve Ayarlar düğmeli kısa bir kart fısıldar.",
      languageSwitch: 'O dile geçmek için bir koda tıklayın.',
      applyScalingButton: 'Seçilenlere Ölçeklendirme Uygula',
      partyScaling: 'Grup Ölçeklendirmesi',
      customScaling: 'Özel Ölçeklendirme',
      bossTools: 'Boss Araçları',
      bossPresetHint: 'Seçilen jetonlara ön ayarı uygula',
      reinforcements: 'Takviyeler',
      duplicateSelected: 'Seçilenleri kopyala:',
      customDuplicate: 'Başka sayı…',
      autoNumber: 'Seçilenleri Numaralandır',
      layerVisibility: 'Katman ve Görünürlük',
      moveToLayer: 'Katmana taşı:',
      tokenLayer: 'Jeton Katmanı',
      gmLayer: 'GM Katmanı',
      mapLayer: 'Harita Katmanı',
      hideSelected: 'Seçilenleri Gizle',
      revealSelected: 'Seçilenleri Göster',
      revealReinforcements: 'Jeton Katmanında Göster',
      positionSaving: 'Konum Kaydetme',
      savePositions: 'Konumları Kaydet',
      restorePositions: 'Konumları Geri Yükle',
      encounterTemplates: 'Karşılaşma Şablonları',
      saveEncounter: 'Karşılaşmayı Kaydet…',
      loadEncounter: 'Karşılaşmayı Yükle…',
      deleteEncounter: 'Karşılaşmayı Sil…',
      listEncounters: 'Karşılaşmaları Listele',
      resetRecovery: 'Sıfırlama ve Kurtarma',
      resetSelected: 'Seçilenleri Sıfırla',
      resetPage: 'Sayfayı Sıfırla',
      resetAll: 'Tümünü Sıfırla',
      reporting: 'Raporlama',
      refreshReport: 'Raporu Yenile',
      selectedReport: 'Seçilenler',
      changedReport: 'Değiştirilenler',
      clearReport: 'Temizle',
      help: 'Yardım',
      rebuildJournals: 'Günlükleri Yeniden Oluştur',
      commandDeck: 'Command Deck',
      deckViewAll: 'Tümü',
      deckViewScaling: 'Ölçeklendirme',
      deckViewPositioning: 'Konumlandırma',
      deckViewAdmin: 'Yönetim',
      deckViewLabel: 'Görünüm:',
      languageCode: 'Kod',
      languageName: 'Dil',
      languageNative: 'Kendi dilindeki adı',
      partySizeLabel: 'Grup boyutu:',
      hpPercentLabel: 'CP %:',
      acModLabel: 'ZS değiştiricisi:',
      load: 'Yükle',
      delete: 'Sil',
      quickActions: 'Hızlı Eylemler',
      config: 'Yapılandırma',
      quickActionsDesc: 'En çok kullanılan grup ön ayarlarına ve boss türlerine hızlı erişim.',
      partyScalingDesc:
        'Ölçeklendirmeyi seçilen jetonlara hemen uygular. Seçim yoksa değerleri "Seçilenlere Ölçeklendirme Uygula" için hazırlar.',
      customScalingDesc:
        'Seçilen jetonlara hemen uygulanır. Jeton seçili değilse değerler hazırda bekler; ardından "Seçilenlere Ölçeklendirme Uygula" düğmesini kullanın.',
      bossToolsDesc:
        'Seçilen jetonlara rol ön ayarları uygulayın — Minyon değerleri düşürür, Boss ve Efsanevi yükseltir.',
      reinforcementsDesc:
        'Seçilen jetonları haritada çoğaltın ve tekrarlanan jeton adlarını otomatik olarak numaralandırın.',
      layerVisibilityDesc:
        'Seçilen jetonları katmanlar arasında taşıyın veya oyuncular için görünürlüğünü değiştirin.',
      positionSavingDesc:
        'Jetonların geçerli sayfadaki konumlarını kaydedin ve istediğiniz zaman geri yükleyin.',
      encounterTemplatesDesc:
        'Sayfanın o anki durumunu adlandırılmış bir şablon olarak kaydedin ve sonraki oturumlarda geri yükleyin.',
      resetRecoveryDesc:
        'Takip edilen jetonları özgün değerlerine döndürün ve takip kayıtlarını kaldırın.',
      reportingDesc:
        'Durum günlüğünü takip edilen jetonların ve uygulanan değişikliklerin özetiyle yenileyin.',
      configDesc:
        'CP ve ZS için hangi jeton çubuklarının kullanılacağını ayarlayın ve arayüz dilini seçin.',
      helpDesc:
        'Tüm komutları görüntüleyin veya Command Deck ile durum günlüğünü yeniden oluşturun.',
      setHpBar1: "CP çubuğu 1'i ayarla",
      setHpBar2: "CP çubuğu 2'yi ayarla",
      setAcBar2: "ZS çubuğu 2'yi ayarla",
      disableAc: "ZS'yi devre dışı bırak",
      presetReference: 'Ön Ayarlara Genel Bakış',
      presetReferenceDesc:
        "Her ön ayarın neyi değiştirdiği. Örnekler {hp} CP ve ZS {ac} olan bir canavar içindir. CP en yakın tam sayıya yuvarlanır ve yaralı bir canavar CP'sinin aynı oranını korur.",
      partyPresets: 'Grup ön ayarları',
      bossPresets: 'Boss ön ayarları',
      presetPlayers: 'Oyuncular',
      presetChanges: 'Değişiklikler',
      presetExample: 'Örnek',
      presetHpSet: '{hp} olarak ayarlanır',
      clearBloodCount: 'Kanı temizle ({count})',
      clearBlood_ask: 'Sor',
      clearBlood_always: 'Her zaman',
      clearBlood_off: 'Asla',
      clearBloodDesc:
        'Sayfa sıfırlandıktan, her şey sıfırlandıktan veya bir karşılaşma yüklendikten sonra: Blood and Honor kanını temizlemeyi sorar, her zaman temizler ya da olduğu gibi bırakır.',
    },
    ready: {
      body: 'Combat Encounter Director {version} hazır.',
      welcome:
        "Combat Encounter Director'ı yüklediğiniz için teşekkürler. Tüm denetimler için Command Deck günlüğünü açın veya hızlı menü için {command} yazın.",
      hint: 'API korumalı alanı her başladığında kısa bir hazır kartı görmek için Ayarlar\'da "{setting}" seçeneğini açın.',
    },
    report: {
      summary: 'Özet',
      generated: 'Oluşturuldu',
      tokensOnPage: 'Sayfadaki jetonlar',
      trackedTokens: 'Takip edilen jetonlar',
      changed: 'Değiştirildi',
      hiddenGm: 'Gizli (GM katmanı)',
      bossesLegendary: 'Bosslar / Efsaneviler',
      minions: 'Minyonlar',
      noTrackedTokens: 'Takip edilen jeton yok.',
      tokenCol: 'Jeton',
      layerCol: 'Katman',
      hpCol: 'CP',
      acCol: 'ZS',
      presetCol: 'Ön ayar',
      deleted: '[silindi]',
      placeholder: 'Bu raporu doldurmak için {command} komutunu çalıştırın.',
      statusHandout: 'Durum',
    },
    presets: {
      solo: 'Solo',
      duo: 'İkili',
      small: 'Küçük Grup',
      standard: 'Standart Grup',
      large: 'Büyük Grup',
      convention: 'Etkinlik Masası',
      massive: 'Dev Masa',
      minion: 'Minyon',
      elite: 'Seçkin',
      boss: 'Boss',
      legendary: 'Efsanevi',
    },
    chat: {
      error: 'Hata:',
      example: 'Örnek: {command}',
    },
    help: {
      scaleByPreset: 'Ön ayara göre ölçeklendir',
      scaleByPartySize: 'Grup büyüklüğüne göre ölçeklendir',
      setHp: 'CP yüzdesini ayarla',
      setAcModifier: 'ZS değiştiricisini ayarla',
      applyPendingScaling: 'Bekleyen ölçeklendirmeyi uygula',
      bossPreset: 'Boss ön ayarı',
      eliteMinion: 'Seçkin / Minyon',
      legendary: 'Efsanevi',
      duplicateTokens: 'Jetonları çoğalt',
      autonumberTokens: 'Jetonları numaralandır',
      moveToGmLayer: 'GM katmanına taşı',
      moveToTokenLayer: 'Jeton katmanına taşı',
      hideSelected: 'Seçilenleri gizle',
      revealSelected: 'Seçilenleri göster',
      revealById: "Kimliğe göre göster (başka Mod'lardan da)",
      savePositions: 'Konumları kaydet',
      restorePositions: 'Konumları geri yükle',
      saveEncounter: 'Karşılaşmayı kaydet',
      loadEncounter: 'Karşılaşmayı yükle',
      listEncounters: 'Karşılaşmaları listele',
      resetSelected: 'Seçilenleri sıfırla',
      resetPage: 'Sayfayı sıfırla',
      resetAll: 'Tümünü sıfırla',
      clearBlood: 'Kanı temizle (Blood and Honor)',
      clearBloodSetting: 'Kan temizleme ayarı',
      reportRefresh: 'Raporu yenile',
      reportChanged: 'Değişen jetonların raporu',
      config: 'Ayarlar',
      setLanguage: 'Dili ayarla',
      readyMessageAtLoad: 'Yüklemede hazır mesajı',
      rebuildJournals: 'Günlükleri yeniden oluştur',
    },
  };

  const TRANSLATION = {
    titles: {
      scalingApplied: 'Масштабування застосовано',
      scalingPresetReady: 'Пресет масштабування готовий',
      hpUpdated: 'Масштабування ОЗ оновлено',
      acUpdated: 'Масштабування КБ оновлено',
      bossPreset: 'Пресет боса: {preset}',
      partySize: 'Розмір групи: {size}',
      reinforcementsCreated: 'Підкріплення створено',
      tokensNumbered: 'Токени пронумеровано',
      layerChanged: 'Шар змінено',
      tokensHidden: 'Токени приховано',
      tokensRevealed: 'Токени розкрито',
      positionsSaved: 'Позиції збережено',
      positionsRestored: 'Позиції відновлено',
      encounterSaved: 'Сутичку збережено',
      encounterLoaded: 'Сутичку завантажено',
      encounterDeleted: 'Сутичку видалено',
      savedEncounters: 'Збережені сутички',
      tokensReset: 'Токени скинуто',
      pageReset: 'Сторінку скинуто',
      allReset: 'Усі токени скинуто',
      reportUpdated: 'Звіт оновлено',
      reportCleared: 'Звіт очищено',
      journalsRebuilt: 'Журнали перебудовано',
      deckUpdated: 'Command Deck оновлено',
      configUpdated: 'Конфігурацію оновлено',
      currentConfig: 'Поточна конфігурація',
      help: '{name} — Довідка',
      bloodCleared: 'Кров прибрано',
    },
    errors: {
      invalidOnOff: '«{value}» — це не on і не off.',
      invalidOnOffHint: 'Використовуйте on або off, наприклад {command}.',
      unknownCommand: 'Невідома команда: "{sub}".',
      unknownCommandHint: 'Введіть !ced help, щоб отримати список команд.',
      noTokensSelected: 'Токени не вибрано. Спочатку виберіть токени на карті.',
      unknownScaleAction: 'Невідома дія масштабування: "{action}".',
      scaleActionHint: 'Допустимі дії: preset, party, hp, ac, apply',
      unknownPartyPreset: 'Невідомий пресет групи: "{preset}".',
      partyPresetHint: 'Дійсні пресети: {presets}',
      missingBossPreset: 'Не вказано назву пресета боса.',
      missingBossPresetHint: 'Дійсні пресети: {presets}',
      unknownBossPreset: 'Невідомий пресет боса: "{preset}".',
      unknownBossPresetHint: 'Дійсні пресети: {presets}',
      unknownReinforceAction: 'Невідома дія з підкріпленням: "{action}".',
      reinforceActionHint: 'Допустимі дії: duplicate, enumerate, show',
      noReinforcementsToReveal: 'Немає нещодавно створеного підкріплення, яке можна розкрити.',
      noReinforcementsToRevealHint: 'Спочатку використовуйте !ced reinforce duplicate.',
      unknownLayer: 'Невідомий шар: "{layer}".',
      layerHint: 'Дійсні шари: token, gm, map',
      unknownPositionAction: 'Невідома дія з позиціями: "{action}".',
      positionActionHint: 'Допустимі дії: save, restore',
      unknownEncounterAction: 'Невідома дія із сутичкою: "{action}".',
      encounterActionHint: 'Допустимі дії: save, load, delete, list',
      encounterNameRequired: 'Потрібна назва сутички.',
      encounterNameRequiredHint: 'Приклад: !ced encounter save goblin-ambush',
      encounterNotFound: 'Сутичку "{name}" не знайдено.',
      encounterNotFoundHint:
        'Використовуйте !ced encounter list, щоб переглянути збережені сутички.',
      unknownResetScope: 'Невідомий діапазон скидання: "{scope}".',
      resetScopeHint: 'Дійсні області: selected, page, all',
      unknownReportAction: 'Невідома дія зі звітом: "{action}".',
      reportActionHint: 'Допустимі дії: refresh, selected, changed, clear',
      unknownJournalAction: 'Невідома дія журналу: "{action}".',
      journalActionHint: 'Допустимі дії: rebuild',
      unknownDeckView: 'Невідомий вигляд Command Deck: "{view}".',
      deckViewHint: 'Дійсні перегляди: all, scaling, positioning, admin',
      unknownConfigKey: 'Невідомий ключ конфігурації: "{key}".',
      configKeyHint: 'Дійсні налаштування: hp-bar, ac-bar, clear-blood, language, ready-message',
      invalidHpBar: 'Недійсна смуга ОЗ: "{value}".',
      invalidHpBarHint: 'Дійсні варіанти: {options}',
      invalidAcBar: 'Недійсна смуга КБ: "{value}".',
      invalidAcBarHint: 'Дійсні варіанти: {options}',
      invalidLanguage: 'Недійсна мова: "{value}".',
      invalidLanguageHint: 'Підтримується: {locales}',
      invalidPartySize: 'Розмір групи має бути числом від 1 до 30 (отримано "{value}").',
      invalidHpPercent: 'Відсоток ОЗ має бути від 1 до 1000 (отримано "{value}"). Приклад: 150',
      invalidAcModifier: 'Модифікатор КБ має бути від -10 до +10 (отримано "{value}"). Приклад: +2',
      damageScalingRemoved:
        'Масштабування шкоди було видалено у версії 1.0.2, оскільки воно ніколи нічого не змінювало на токені. Пресети тепер масштабують лише ОЗ і КБ; якщо хочете, щоб істота била сильніше, змініть кидки шкоди самостійно.',
      invalidDuplicateCount:
        'Кількість копій має бути від 1 до 50 (отримано "{value}"). Приклад: 3',
      invalidEncounterName:
        'Недійсна назва сутички: "{name}". Назви можуть містити літери, цифри, пробіли, дефіси та підкреслення (максимум 64 символи).',
      invalidEncounterNameHint: 'Приклад: !ced encounter save goblin-ambush',
      duplicateBurstLimit:
        'Буде створено токенів: {requested}, що перевищує ліміт у {limit}. Виберіть менше токенів або вкажіть меншу кількість.',
      unexpectedError: 'Сталася неочікувана помилка: {message}',
      unexpectedErrorHint: 'Перевірте консоль API для отримання деталей.',
      unknownBloodAction: 'Невідома дія з кров’ю: "{action}".',
      bloodActionHint: 'Допустимі дії: clear page, clear all',
      bloodNotInstalled: 'Мод Blood and Honor не встановлено.',
      invalidClearBlood: 'Недопустиме налаштування крові: "{value}".',
      invalidClearBloodHint: 'Дійсні варіанти: {options}',
      directorConflict:
        'Інший Mod теж використовує {legacy}, тому Combat Encounter Director більше на нього не відповідає. Змініть макроси на {command}.',
    },
    confirm: {
      scalingPresetPending:
        'Виберіть токени, а потім натисніть «Застосувати масштабування до вибраного».',
      journalsRebuilt: 'Command Deck і журнал стану перебудовано.',
      deckUpdated: 'Command Deck перебудовано з виглядом {view}.',
      reportCleared: 'Звіт очищено.',
      scriptReadyHint: 'Панель керування — у журналі {handout}.',
      langSet: 'Вибрано мову {locale}.',
    },
    labels: {
      showReadyMessage: 'Показувати повідомлення про готовність під час завантаження',
      preset: 'Пресет',
      nearestPreset: 'Найближчий пресет',
      hp: 'ОЗ',
      ac: 'КБ',
      acModifier: 'Модифікатор КБ',
      appliedTo: 'Застосовано до токенів',
      copiesPerToken: 'Копій на токен',
      totalCreated: 'Усього створено',
      renamed: 'Перейменовано',
      layer: 'Шар',
      moved: 'Переміщено',
      hidden: 'Приховано',
      revealed: 'Розкрито',
      saved: 'Збережено',
      restored: 'Відновлено',
      noSavedPosition: 'Немає збереженої позиції',
      tokensCaptured: 'Збережено токенів',
      loaded: 'Завантажено',
      missingTokens: 'Відсутні токени',
      reset: 'Скинуто',
      notTracked: 'Не відстежується',
      tokensInReport: 'Токени у звіті',
      selectedTokensInReport: 'Вибрані токени у звіті',
      changedTokensInReport: 'Змінені токени у звіті',
      hpBar: 'Смуга ОЗ',
      acBar: 'Смуга КБ',
      language: 'Мова',
      noEncountersSaved: 'Ще немає збережених сутичок.',
      name: 'Назва',
      deleted: 'Видалено',
      duplicateFailed: 'Не скопійовано',
      duplicateFailedHint:
        'Зображення немає в бібліотеці Roll20 — додайте його до своєї бібліотеки або задайте зображення токена вручну.',
      bloodRemoved: 'Кров прибрано',
      clearBlood: 'Прибрати кров',
      hpSetTo: 'Встановлено на {hp}',
    },
    ui: {
      menu: 'Меню',
      settings: 'Налаштування',
      hideReady: 'Сховати під час завантаження',
      on: 'Увімк.',
      off: 'Вимк.',
      showReadyMessageDesc:
        'Під час кожного запуску пісочниці API шепоче ведучому коротку картку з кнопками Меню, Довідка та Налаштування.',
      languageSwitch: 'Натисніть код, щоб перейти на цю мову.',
      applyScalingButton: 'Застосувати масштабування до вибраного',
      partyScaling: 'Масштабування під групу',
      customScaling: 'Власне масштабування',
      bossTools: 'Інструменти босів',
      bossPresetHint: 'Застосувати пресет до вибраних токенів',
      reinforcements: 'Підкріплення',
      duplicateSelected: 'Копіювати вибране:',
      customDuplicate: 'Інша кількість…',
      autoNumber: 'Пронумерувати вибране',
      layerVisibility: 'Шар і видимість',
      moveToLayer: 'Перемістити на шар:',
      tokenLayer: 'Шар токенів',
      gmLayer: 'Шар ведучого',
      mapLayer: 'Шар карти',
      hideSelected: 'Приховати вибране',
      revealSelected: 'Розкрити вибране',
      revealReinforcements: 'Розкрити на шарі токенів',
      positionSaving: 'Збереження позицій',
      savePositions: 'Зберегти позиції',
      restorePositions: 'Відновити позиції',
      encounterTemplates: 'Шаблони сутичок',
      saveEncounter: 'Зберегти сутичку…',
      loadEncounter: 'Завантажити сутичку…',
      deleteEncounter: 'Видалити сутичку…',
      listEncounters: 'Список сутичок',
      resetRecovery: 'Скидання та відновлення',
      resetSelected: 'Скинути вибране',
      resetPage: 'Скинути сторінку',
      resetAll: 'Скинути все',
      reporting: 'Звіт',
      refreshReport: 'Оновити звіт',
      selectedReport: 'Вибрані',
      changedReport: 'Змінені',
      clearReport: 'Очистити',
      help: 'Довідка',
      rebuildJournals: 'Перебудувати журнали',
      commandDeck: 'Command Deck',
      deckViewAll: 'Усе',
      deckViewScaling: 'Масштабування',
      deckViewPositioning: 'Позиції',
      deckViewAdmin: 'Керування',
      deckViewLabel: 'Вигляд:',
      languageCode: 'Код',
      languageName: 'Мова',
      languageNative: 'Самоназва',
      partySizeLabel: 'Розмір групи:',
      hpPercentLabel: 'ОЗ %:',
      acModLabel: 'Модифікатор КБ:',
      load: 'Завантажити',
      delete: 'Видалити',
      quickActions: 'Швидкі дії',
      config: 'Конфігурація',
      quickActionsDesc: 'Швидкий доступ до найуживаніших пресетів групи й типів босів.',
      partyScalingDesc:
        'Одразу застосовує масштабування до вибраних токенів. Якщо нічого не вибрано, зберігає значення для «Застосувати масштабування до вибраного».',
      customScalingDesc:
        'Одразу застосовується до вибраних токенів. Якщо токени не вибрано, значення зберігаються; потім натисніть «Застосувати масштабування до вибраного».',
      bossToolsDesc:
        'Застосуйте пресети ролей до вибраних токенів — Посіпака зменшує характеристики, Бос і Легендарний підвищують їх.',
      reinforcementsDesc:
        'Копіюйте вибрані токени на карті та автоматично нумеруйте повторювані назви.',
      layerVisibilityDesc:
        'Переміщуйте вибрані токени між шарами або перемикайте їхню видимість для гравців.',
      positionSavingDesc:
        'Збережіть позиції токенів на поточній сторінці та відновлюйте їх у будь-який час.',
      encounterTemplatesDesc:
        'Збережіть поточний стан сторінки як іменований шаблон і відновіть його в наступних сесіях.',
      resetRecoveryDesc:
        'Поверніть відстежуваним токенам початкові характеристики та видаліть записи про їх відстеження.',
      reportingDesc: 'Оновіть журнал стану підсумком відстежуваних токенів і застосованих змін.',
      configDesc: 'Виберіть, які смуги токенів показують ОЗ і КБ, та мову інтерфейсу.',
      helpDesc:
        'Перегляньте повну довідку про команди або перебудуйте Command Deck і журнал стану.',
      setHpBar1: 'Смуга ОЗ: 1',
      setHpBar2: 'Смуга ОЗ: 2',
      setAcBar2: 'Смуга КБ: 2',
      disableAc: 'Вимкнути КБ',
      presetReference: 'Довідка з пресетів',
      presetReferenceDesc:
        'Що змінює кожен пресет. Приклади для монстра з {hp} ОЗ і КБ {ac}. ОЗ округлюються до найближчого цілого числа, і поранений монстр зберігає ту саму частку своїх ОЗ.',
      partyPresets: 'Пресети для групи',
      bossPresets: 'Пресети босів',
      presetPlayers: 'Гравці',
      presetChanges: 'Зміни',
      presetExample: 'Приклад',
      presetHpSet: 'дорівнюють {hp}',
      clearBloodCount: 'Прибрати кров ({count})',
      clearBlood_ask: 'Питати',
      clearBlood_always: 'Завжди',
      clearBlood_off: 'Ніколи',
      clearBloodDesc:
        'Після скидання сторінки, повного скидання або завантаження сутички: запропонувати прибрати кров Blood and Honor, завжди прибирати її або залишити.',
    },
    ready: {
      body: 'Combat Encounter Director {version} готовий.',
      welcome:
        'Дякуємо, що встановили Combat Encounter Director. Відкрийте журнал Command Deck, щоб побачити всі кнопки, або введіть {command} для швидкого меню.',
      hint: 'Щоб бачити коротку картку готовності під час кожного запуску пісочниці API, увімкніть «{setting}» у Налаштуваннях.',
    },
    report: {
      summary: 'Підсумок',
      generated: 'Створено',
      tokensOnPage: 'Токени на сторінці',
      trackedTokens: 'Відстежувані токени',
      changed: 'Змінені',
      hiddenGm: 'Приховані (шар ведучого)',
      bossesLegendary: 'Боси / Легендарні',
      minions: 'Посіпаки',
      noTrackedTokens: 'Немає відстежуваних токенів.',
      tokenCol: 'Токен',
      layerCol: 'Шар',
      hpCol: 'ОЗ',
      acCol: 'КБ',
      presetCol: 'Пресет',
      deleted: '[видалено]',
      placeholder: 'Виконайте {command}, щоб заповнити цей звіт.',
      statusHandout: 'Стан',
    },
    presets: {
      solo: 'Соло',
      duo: 'Дует',
      small: 'Мала група',
      standard: 'Звичайна група',
      large: 'Велика група',
      convention: 'Стіл на конвенті',
      massive: 'Величезний стіл',
      minion: 'Посіпака',
      elite: 'Еліта',
      boss: 'Бос',
      legendary: 'Легендарний',
    },
    chat: {
      error: 'Помилка:',
      example: 'Приклад: {command}',
    },
    help: {
      scaleByPreset: 'Масштабувати за пресетом',
      scaleByPartySize: 'Масштабувати за розміром групи',
      setHp: 'Задати ОЗ у %',
      setAcModifier: 'Задати модифікатор КБ',
      applyPendingScaling: 'Застосувати відкладене масштабування',
      bossPreset: 'Пресет боса',
      eliteMinion: 'Еліта / Посіпака',
      legendary: 'Легендарний',
      duplicateTokens: 'Дублювати токени',
      autonumberTokens: 'Пронумерувати токени',
      moveToGmLayer: 'Перемістити на шар ведучого',
      moveToTokenLayer: 'Перемістити на шар токенів',
      hideSelected: 'Приховати вибране',
      revealSelected: 'Розкрити вибране',
      revealById: 'Розкрити за ID (і з інших Mod)',
      savePositions: 'Зберегти позиції',
      restorePositions: 'Відновити позиції',
      saveEncounter: 'Зберегти сутичку',
      loadEncounter: 'Завантажити сутичку',
      listEncounters: 'Список сутичок',
      resetSelected: 'Скинути вибране',
      resetPage: 'Скинути сторінку',
      resetAll: 'Скинути все',
      clearBlood: 'Прибрати кров (Blood and Honor)',
      clearBloodSetting: 'Налаштування прибирання крові',
      reportRefresh: 'Оновити звіт',
      reportChanged: 'Звіт про змінені токени',
      config: 'Налаштування',
      setLanguage: 'Задати мову',
      readyMessageAtLoad: 'Повідомлення про готовність під час завантаження',
      rebuildJournals: 'Перебудувати журнали',
    },
  };

  const DEFAULT_LOCALE = 'en-US';

  const LOCALE_DEFINITIONS = Object.freeze([
    {
      code: 'af',
      name: 'Afrikaans',
      direction: 'ltr',
      translationFile: 'locale/af.js',
      flag: '🇿🇦',
      flagLabel: 'Flag of South Africa',
    },
    {
      code: 'ca',
      name: 'Catalan',
      nativeName: 'Català',
      direction: 'ltr',
      translationFile: 'locale/ca.js',
      flag: '🇪🇸',
      flagLabel: 'Flag of Spain',
    },
    {
      code: 'zh-TW',
      name: 'Chinese (Traditional)',
      nativeName: '正體中文',
      direction: 'ltr',
      translationFile: 'locale/zh-TW.js',
      aliases: ['zh'],
      flag: '🇹🇼',
      flagLabel: 'Flag of Taiwan',
    },
    {
      code: 'cs',
      name: 'Czech',
      nativeName: 'Čeština',
      direction: 'ltr',
      translationFile: 'locale/cs.js',
      flag: '🇨🇿',
      flagLabel: 'Flag of Czechia',
    },
    {
      code: 'da',
      name: 'Danish',
      nativeName: 'Dansk',
      direction: 'ltr',
      translationFile: 'locale/da.js',
      flag: '🇩🇰',
      flagLabel: 'Flag of Denmark',
    },
    {
      code: 'nl',
      name: 'Dutch',
      nativeName: 'Nederlands',
      direction: 'ltr',
      translationFile: 'locale/nl.js',
      flag: '🇳🇱',
      flagLabel: 'Flag of the Netherlands',
    },
    {
      code: 'en-US',
      name: 'English',
      nativeName: 'English',
      direction: 'ltr',
      translationFile: 'locale/en-US.js',
      aliases: ['en'],
      flag: '🇺🇸',
      flagLabel: 'Flag of the United States',
    },
    {
      code: 'fi',
      name: 'Finnish',
      nativeName: 'Suomeksi',
      direction: 'ltr',
      translationFile: 'locale/fi.js',
      flag: '🇫🇮',
      flagLabel: 'Flag of Finland',
    },
    {
      code: 'fr',
      name: 'French',
      nativeName: 'Français',
      direction: 'ltr',
      translationFile: 'locale/fr.js',
      flag: '🇫🇷',
      flagLabel: 'Flag of France',
    },
    {
      code: 'de',
      name: 'German',
      nativeName: 'Deutsch',
      direction: 'ltr',
      translationFile: 'locale/de.js',
      flag: '🇩🇪',
      flagLabel: 'Flag of Germany',
    },
    {
      code: 'el',
      name: 'Greek',
      nativeName: 'Ελληνικά',
      direction: 'ltr',
      translationFile: 'locale/el.js',
      flag: '🇬🇷',
      flagLabel: 'Flag of Greece',
    },
    {
      code: 'he',
      name: 'Hebrew',
      nativeName: 'עברית',
      direction: 'rtl',
      translationFile: 'locale/he.js',
      flag: '🇮🇱',
      flagLabel: 'Flag of Israel',
    },
    {
      code: 'hu',
      name: 'Hungarian',
      nativeName: 'Magyar',
      direction: 'ltr',
      translationFile: 'locale/hu.js',
      flag: '🇭🇺',
      flagLabel: 'Flag of Hungary',
    },
    {
      code: 'it',
      name: 'Italian',
      nativeName: 'Italiano',
      direction: 'ltr',
      translationFile: 'locale/it.js',
      flag: '🇮🇹',
      flagLabel: 'Flag of Italy',
    },
    {
      code: 'ja',
      name: 'Japanese',
      nativeName: '日本語',
      direction: 'ltr',
      translationFile: 'locale/ja.js',
      flag: '🇯🇵',
      flagLabel: 'Flag of Japan',
    },
    {
      code: 'ko',
      name: 'Korean',
      nativeName: '한국어',
      direction: 'ltr',
      translationFile: 'locale/ko.js',
      flag: '🇰🇷',
      flagLabel: 'Flag of South Korea',
    },
    {
      code: 'pl',
      name: 'Polish',
      nativeName: 'Polski',
      direction: 'ltr',
      translationFile: 'locale/pl.js',
      flag: '🇵🇱',
      flagLabel: 'Flag of Poland',
    },
    {
      code: 'pt-PT',
      name: 'Portuguese (Portugal)',
      nativeName: 'Português - Portugal',
      direction: 'ltr',
      translationFile: 'locale/pt-PT.js',
      aliases: ['pt'],
      flag: '🇵🇹',
      flagLabel: 'Flag of Portugal',
    },
    {
      code: 'pt-BR',
      name: 'Portuguese (Brazil)',
      nativeName: 'Português - Brasil',
      direction: 'ltr',
      translationFile: 'locale/pt-BR.js',
      flag: '🇧🇷',
      flagLabel: 'Flag of Brazil',
    },
    {
      code: 'ru',
      name: 'Russian',
      nativeName: 'Русский',
      direction: 'ltr',
      translationFile: 'locale/ru.js',
      flag: '🇷🇺',
      flagLabel: 'Flag of Russia',
    },
    {
      code: 'es',
      name: 'Spanish',
      nativeName: 'Español',
      direction: 'ltr',
      translationFile: 'locale/es.js',
      flag: '🇪🇸',
      flagLabel: 'Flag of Spain',
    },
    {
      code: 'sv',
      name: 'Swedish',
      nativeName: 'Svenska',
      direction: 'ltr',
      translationFile: 'locale/sv.js',
      flag: '🇸🇪',
      flagLabel: 'Flag of Sweden',
    },
    {
      code: 'tr',
      name: 'Turkish',
      nativeName: 'Türkçe',
      direction: 'ltr',
      translationFile: 'locale/tr.js',
      flag: '🇹🇷',
      flagLabel: 'Flag of Turkey',
    },
    {
      code: 'uk',
      name: 'Ukrainian',
      nativeName: 'Українська',
      direction: 'ltr',
      translationFile: 'locale/uk.js',
      flag: '🇺🇦',
      flagLabel: 'Flag of Ukraine',
    },
  ]);

  const SUPPORTED_LOCALES = Object.freeze(LOCALE_DEFINITIONS.map(({ code }) => code));
  const VALID_LOCALES = new Set(SUPPORTED_LOCALES);
  const LOCALE_ALIASES = Object.freeze(
    LOCALE_DEFINITIONS.reduce((aliases, locale) => {
      for (const alias of locale.aliases || []) {
        aliases[alias] = locale.code;
      }
      return aliases;
    }, {})
  );
  const LOCALE_LABELS = Object.freeze(
    LOCALE_DEFINITIONS.reduce((labels, locale) => {
      const displayName = locale.nativeName
        ? `${locale.code} - ${locale.name} (${locale.nativeName})`
        : `${locale.code} - ${locale.name}`;
      labels[locale.code] = displayName;
      return labels;
    }, {})
  );
  const SUPPORTED_LOCALE_LIST = SUPPORTED_LOCALES.map((code) => LOCALE_LABELS[code]).join(' / ');

  const TRANSLATIONS = {
    af: TRANSLATION$n,
    ca: TRANSLATION$m,
    'zh-TW': TRANSLATION$l,
    cs: TRANSLATION$k,
    da: TRANSLATION$j,
    nl: TRANSLATION$i,
    'en-US': TRANSLATION$h,
    fi: TRANSLATION$g,
    fr: TRANSLATION$f,
    de: TRANSLATION$e,
    el: TRANSLATION$d,
    he: TRANSLATION$c,
    hu: TRANSLATION$b,
    it: TRANSLATION$a,
    ja: TRANSLATION$9,
    ko: TRANSLATION$8,
    pl: TRANSLATION$7,
    'pt-PT': TRANSLATION$6,
    'pt-BR': TRANSLATION$5,
    ru: TRANSLATION$4,
    es: TRANSLATION$3,
    sv: TRANSLATION$2,
    tr: TRANSLATION$1,
    uk: TRANSLATION,
  };

  /**
   * Returns the canonical locale for a supported locale string or alias.
   * Matching is case-insensitive after exact matches are checked.
   *
   * @param {string} lang Locale string or alias (e.g. 'en', 'fr', 'zh-TW').
   * @returns {string} Canonical locale code, or an empty string when unsupported.
   */
  function normalizeLocale(lang) {
    const s = typeof lang === 'string' ? lang.trim() : '';
    if (VALID_LOCALES.has(s)) {
      return s;
    }
    if (Object.hasOwn(LOCALE_ALIASES, s)) {
      return LOCALE_ALIASES[s];
    }
    const normalized = s.toLowerCase();
    const found = Array.from(VALID_LOCALES).find((locale) => locale.toLowerCase() === normalized);
    return (
      found ||
      Object.entries(LOCALE_ALIASES).find(([alias]) => alias.toLowerCase() === normalized)?.[1] ||
      ''
    );
  }

  /**
   * Returns a valid canonical locale, falling back to the default when unsupported.
   *
   * @param {string} lang Locale string to validate.
   * @returns {string} Validated canonical locale.
   */
  function getLocale(lang) {
    return normalizeLocale(lang) || DEFAULT_LOCALE;
  }

  /**
   * Navigates a nested object following dot-separated key path segments.
   *
   * @param {object} obj Root object.
   * @param {string[]} parts Key path segments.
   * @returns {*} Value at the path, or undefined.
   */
  function getNestedValue(obj, parts) {
    let current = obj;
    for (const part of parts) {
      if (current == null || typeof current !== 'object') {
        return undefined;
      }
      current = current[part];
    }
    return current;
  }

  /**
   * Returns the translated string for a dot-separated key, interpolating {placeholder} vars.
   * Falls back to en-US when the key is missing in the requested locale.
   * No HTML escaping is performed — callers must pre-escape HTML-unsafe values.
   *
   * @param {string} key Dot-separated translation key (e.g. 'errors.noTokensSelected').
   * @param {string} locale Locale code.
   * @param {object} [vars] Interpolation variables mapped to {placeholder} names.
   * @returns {string} Translated and interpolated string. Returns the key when not found.
   */
  function t(key, locale, vars = {}) {
    const lang = getLocale(locale);
    const parts = key.split('.');
    let value = getNestedValue(TRANSLATIONS[lang], parts);

    if (value === undefined && lang !== DEFAULT_LOCALE) {
      value = getNestedValue(TRANSLATIONS[DEFAULT_LOCALE], parts);
    }

    if (typeof value !== 'string') {
      return key;
    }

    return value.replaceAll(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
  }

  /**
   * Names a party or boss preset in a language.
   *
   * @param {{key: string}} preset Preset from PARTY_PRESETS or BOSS_PRESETS.
   * @param {string} locale Locale code.
   * @returns {string} Preset name.
   */
  function presetName(preset, locale) {
    return t(`presets.${preset.key}`, locale);
  }

  /**
   * Says whether a locale is written from right to left.
   *
   * @param {string} locale Locale code.
   * @returns {boolean} True for a right-to-left locale.
   */
  function isRtl(locale) {
    const lang = getLocale(locale);
    return LOCALE_DEFINITIONS.find((d) => d.code === lang)?.direction === 'rtl';
  }

  /**
   * Returns the text direction CSS for a locale.
   *
   * @param {string} locale Locale code.
   * @returns {string} CSS declarations, empty for left-to-right locales.
   */
  function getDirectionStyle(locale) {
    return isRtl(locale) ? 'direction:rtl;text-align:right;' : '';
  }

  // Keeps text left to right inside right-to-left text.
  const LTR_STYLE = 'direction:ltr;text-align:left;unicode-bidi:embed;display:inline-block;';

  // A chat command with the plain words, numbers and options after it. The group
  // keeps the command when text is split on it.
  const COMMAND_IN_TEXT = /(![a-z][\w-]*(?: [+-]{0,2}\w[\w-]*)*)/gi;

  // An option such as --dry-run or a number such as +2 (not a hyphen inside a word).
  const OPTION_IN_TEXT = /(?<![\p{L}\p{N}])[+-]{1,2}[a-z\d][\w-]*/giu;

  // Hebrew and Arabic letters.
  const RTL_LETTER = /[֐-ࣿ]/;

  /**
   * Wraps HTML so that it reads from left to right.
   *
   * @param {string} html Trusted HTML.
   * @returns {string} HTML.
   */
  function ltr(html) {
    return `<span style="${LTR_STYLE}">${html}</span>`;
  }

  /**
   * Returns the CSS that keeps code left to right in a right-to-left locale.
   *
   * @param {string} locale Locale code.
   * @returns {string} CSS declarations, empty for left-to-right locales.
   */
  function getCodeDirectionStyle(locale) {
    return isRtl(locale) ? LTR_STYLE : '';
  }

  /**
   * Says whether text has to be kept left to right: it has no right-to-left
   * letters, such as a name, a number or English, but the locale around it is
   * right to left. Without this "+2" reads "2+" and "(x3)" loses a bracket.
   *
   * @param {string} text Text.
   * @param {string} locale Locale code.
   * @returns {boolean} True when the text needs its own direction.
   */
  function needsLtr(text, locale) {
    return isRtl(locale) && !RTL_LETTER.test(text);
  }

  /**
   * Keeps a name, a number or English text left to right in a right-to-left
   * locale. Anything else is returned unchanged.
   *
   * @param {string} html Trusted HTML.
   * @param {string} locale Locale code.
   * @returns {string} HTML.
   */
  function keepLtr(html, locale) {
    return needsLtr(html, locale) ? ltr(html) : html;
  }

  /**
   * Keeps the chat commands, options and signed numbers shown in a message or
   * handout left to right, so a right-to-left language does not move a command's
   * "!" to its far end. Other languages get the HTML back unchanged.
   *
   * @param {string} html Trusted HTML.
   * @param {string} locale Locale code.
   * @returns {string} HTML.
   */
  function keepCodeLtr(html, locale) {
    if (!isRtl(locale)) {
      return html;
    }
    const spans = (text) =>
      text
        .split(COMMAND_IN_TEXT)
        .map((part, i) => (i % 2 ? ltr(part) : part.replaceAll(OPTION_IN_TEXT, ltr)))
        .join('');
    // Only text is searched: a tag holds the commands of links
    const [start, ...rest] = html.split('<');
    const parts = rest.map((part) => {
      const end = part.indexOf('>') + 1;
      // Code sets its own direction
      const inCode = part.startsWith('code');
      return `<${part.slice(0, end)}${inCode ? part.slice(end) : spans(part.slice(end))}`;
    });
    return spans(start) + parts.join('');
  }

  /**
   * Returns true when the value is a non-null plain object.
   *
   * @param {*} value Value to test.
   * @returns {boolean} True when value is a plain object.
   */
  function isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }

  /**
   * Coerces a Roll20 attribute value to a string.
   *
   * @param {*} value Raw Roll20 value.
   * @returns {string} String representation.
   */
  function toText(value) {
    if (value === undefined || value === null) {
      return '';
    }
    return String(value);
  }

  /**
   * Escapes HTML special characters to prevent XSS in chat/handout output.
   *
   * @param {string} text Raw text.
   * @returns {string} Escaped text.
   */
  function escapeHtml(text) {
    return String(text)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }

  /**
   * Returns a Roll20 Graphic token object by ID, or null when not found.
   *
   * @param {string} tokenId Roll20 graphic ID.
   * @returns {Graphic|null} Token object or null.
   */
  function getGraphicToken(tokenId) {
    if (!tokenId) {
      return null;
    }
    return getObj('graphic', tokenId) || null;
  }

  /**
   * Returns the display name of a token, falling back to 'Unknown Token'.
   *
   * @param {Graphic} token Roll20 Graphic object.
   * @returns {string} Token name.
   */
  function getTokenName(token) {
    return toText(token?.get('name')) || 'Unknown Token';
  }

  /**
   * Returns all GM player IDs currently in the campaign.
   *
   * @returns {string[]} Array of GM player IDs.
   */
  function getGmPlayerIds() {
    return findObjs({ type: 'player' })
      .filter((player) => playerIsGM(player.id))
      .map((player) => player.id);
  }

  /**
   * Safely reads a Roll20 token bar value, distinguishing blank/absent from zero.
   *
   * Roll20 returns an empty string ("") when a bar has never been set. This is
   * fundamentally different from a bar explicitly set to 0. Writing any value
   * (including 0) to a previously-blank bar activates it and makes it visible in
   * the token HUD — so callers must check `valid` before writing.
   *
   * @param {*} raw Raw bar value from token.get().
   * @returns {{ valid: boolean, value: number }}
   *   valid = false → bar is blank or unparseable; do NOT write to the bar.
   *   valid = true  → bar has an explicit numeric value (may be 0).
   */
  function readBarSafe(raw) {
    const s = toText(raw).trim();
    if (s === '') {
      return { valid: false, value: 0 };
    }
    const n = Number.parseInt(s, 10);
    return Number.isFinite(n) ? { valid: true, value: n } : { valid: false, value: 0 };
  }

  /**
   * Strictly parses an integer from a string, rejecting partial matches like "150abc" or "6players".
   * Only strings that consist entirely of an optional sign followed by digits are accepted.
   *
   * @param {*} raw Raw value to parse.
   * @returns {number} Parsed integer, or NaN when the input is not a strict integer string.
   */
  function parseStrictInt(raw) {
    const s = String(raw === undefined || raw === null ? '' : raw).trim();
    if (!/^[+-]?\d+$/.test(s)) {
      return Number.NaN;
    }
    return Number.parseInt(s, 10);
  }

  /**
   * Rounds a number to the nearest integer, with a minimum of 1.
   *
   * @param {number} value Value to round.
   * @returns {number} Rounded value, at least 1.
   */
  function roundAtLeastOne(value) {
    return Math.max(1, Math.round(value));
  }

  /**
   * Returns the page ID for a given token.
   *
   * @param {Graphic} token Roll20 Graphic object.
   * @returns {string} Page ID.
   */
  function getTokenPageId(token) {
    return toText(token?.get('_pageid'));
  }

  /**
   * Returns the current page ID viewed by a specific player.
   * Falls back to the first GM's page when no player ID is supplied.
   *
   * Use this instead of getCurrentPageId() when the calling command has access
   * to the GM's player ID — it avoids targeting the wrong page in multi-GM games.
   *
   * @param {string} [playerId] Roll20 player ID.
   * @returns {string} Current page ID.
   */
  function getPlayerPageId(playerId) {
    if (playerId) {
      const player = getObj('player', playerId);
      if (player) {
        return toText(player.get('lastpage')) || toText(Campaign().get('playerpageid'));
      }
    }
    return getCurrentPageId();
  }

  /**
   * Returns the current page ID viewed by the GM.
   * Prefer getPlayerPageId(playerId) when a player ID is available.
   *
   * @returns {string} Current page ID.
   */
  function getCurrentPageId() {
    const player = findObjs({ type: 'player' }).find((p) => playerIsGM(p.id));
    if (!player) {
      return '';
    }
    return toText(player.get('lastpage')) || toText(Campaign().get('playerpageid'));
  }

  /**
   * Returns all graphic tokens on the given page (all layers).
   *
   * @param {string} pageId Roll20 page ID.
   * @returns {Graphic[]} Token objects.
   */
  function getTokensOnPage(pageId) {
    if (!pageId) {
      return [];
    }
    return findObjs({ type: 'graphic', _pageid: pageId, subtype: 'token' });
  }

  // Where Roll20 keeps uploaded images, and the size word in an image's file name.
  const IMAGES_PATH = '/images/';
  const IMAGE_SIZE_RE = /(thumb|med|original|max)\./;

  /**
   * Converts a Roll20 image URL to the thumb-sized format required by createObj.
   *
   * Roll20's API rejects imgsrc values that are not thumb-sized URLs from the
   * user's library. token.get('imgsrc') often returns a 'med' or 'max' variant;
   * this converts it to 'thumb' so createObj accepts it.
   *
   * If the URL does not match the expected Roll20 image path pattern, the
   * original string is returned unchanged.
   *
   * @param {string} imgsrc Raw imgsrc value from token.get('imgsrc').
   * @returns {string} Thumb-format URL, or the original string when not matched.
   */
  function getCleanImgsrc(imgsrc) {
    if (!imgsrc) {
      return '';
    }
    // Found with indexOf rather than one large regular expression, so a long
    // address cannot make the match slow.
    const queryAt = imgsrc.indexOf('?');
    const base = queryAt === -1 ? imgsrc : imgsrc.slice(0, queryAt);
    const query = queryAt === -1 ? '' : imgsrc.slice(queryAt);
    const imagesAt = base.lastIndexOf(IMAGES_PATH);
    if (imagesAt === -1) {
      return imgsrc;
    }
    const from = imagesAt + IMAGES_PATH.length;
    const size = IMAGE_SIZE_RE.exec(base.slice(from));
    if (!size) {
      return imgsrc;
    }
    const at = from + size.index;
    return base.slice(0, at) + 'thumb' + base.slice(at + size[1].length) + query;
  }

  /**
   * Returns the text inside the first pair of brackets that holds something,
   * as in "12:00:00 GMT+0000 (Coordinated Universal Time)".
   *
   * @param {string} text Text to search.
   * @returns {string} The bracketed text, or an empty string.
   */
  function parenthesised(text) {
    let open = text.indexOf('(');
    while (open !== -1) {
      const close = text.indexOf(')', open + 1);
      if (close === -1) {
        return '';
      }
      if (close > open + 1) {
        return text.slice(open + 1, close);
      }
      open = text.indexOf('(', close + 1);
    }
    return '';
  }

  /**
   * Formats a timestamp as "DD MMM YYYY, HH:MM:SS TZ".
   *
   * The timezone abbreviation is resolved via Intl.DateTimeFormat (e.g. "BST",
   * "EST", "UTC"). If Intl is unavailable the abbreviated name is derived from
   * the parenthesised full name in toTimeString() by taking the first letter of
   * each word (e.g. "British Summer Time" → "BST"). Note: the time reflects the
   * Roll20 server's local timezone, not the GM's browser timezone.
   *
   * @param {number} timestamp Unix timestamp in milliseconds.
   * @returns {string} Formatted date-time string, or 'Never' for falsy input.
   */
  function formatTimestamp(timestamp) {
    if (!timestamp) {
      return 'Never';
    }

    const d = new Date(timestamp);
    const MONTHS = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];

    const day = String(d.getDate()).padStart(2, '0');
    const month = MONTHS[d.getMonth()];
    const year = d.getFullYear();
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    const ss = String(d.getSeconds()).padStart(2, '0');

    // Resolve timezone abbreviation.
    // Prefer Intl.DateTimeFormat which returns named abbreviations (BST, EST…).
    // Fall back to parsing the parenthesised name in toTimeString().
    let tz = '';
    if (typeof Intl !== 'undefined' && typeof Intl.DateTimeFormat === 'function') {
      const parts = new Intl.DateTimeFormat('en-US', { timeZoneName: 'short' }).formatToParts(d);
      const tzPart = parts.find((p) => p.type === 'timeZoneName');
      if (tzPart) {
        tz = tzPart.value;
      }
    }

    if (!tz) {
      const name = parenthesised(d.toTimeString());
      // The one name whose first letters are not its abbreviation.
      tz =
        !name || name === 'Coordinated Universal Time'
          ? 'UTC'
          : name
              .split(' ')
              .filter(Boolean)
              .map((w) => w[0])
              .join('')
              .toUpperCase();
    }

    return `${day} ${month} ${year}, ${hh}:${mm}:${ss} ${tz}`;
  }

  /**
   * Converts a percentage modifier to a display string.
   *
   * @param {number} pct Percentage value (100 = no change).
   * @returns {string} e.g. '150%', '100% (base)'
   */
  function formatPct(pct) {
    if (pct === 100) {
      return '100% (base)';
    }
    return `${pct}%`;
  }

  /**
   * Converts a flat modifier to a signed display string.
   *
   * @param {number} mod Modifier value.
   * @returns {string} e.g. '+2', '0', '-1'
   */
  function formatMod(mod) {
    if (mod === 0) {
      return '0';
    }
    return mod > 0 ? `+${mod}` : String(mod);
  }

  /**
   * Gives a handout the Combat Encounter Director journal icon unless it already has it. Roll20
   * stores the icon as `.../max.webp?<number>`, so it is matched on its path.
   *
   * @param {object|null} handout Handout.
   * @returns {object|null} The same handout.
   */
  function ensureHandoutIcon(handout) {
    if (handout && !String(handout.get('avatar') || '').includes(HANDOUT_ICON_PATH)) {
      handout.set('avatar', HANDOUT_ICON);
    }
    return handout;
  }

  /**
   * Creates a fresh default deck state object.
   *
   * @returns {object} Default deck state.
   */
  function createDefaultDeck() {
    return { view: DEFAULT_DECK_VIEW };
  }

  /**
   * Merges a possibly incomplete deck state with defaults, preserving valid values.
   *
   * @param {object} deck Existing deck state to merge.
   * @returns {object} Complete deck state object.
   */
  function mergeDeckState(deck) {
    const d = isRecord(deck) ? deck : {};
    return {
      view: DECK_VIEW_KEYS.includes(d.view) ? d.view : DEFAULT_DECK_VIEW,
    };
  }

  /**
   * Creates a fresh default configuration object.
   *
   * @returns {object} Default configuration.
   */
  function createDefaultConfig() {
    return {
      hpBar: DEFAULT_HP_BAR,
      acBar: DEFAULT_AC_BAR,
      clearBlood: DEFAULT_CLEAR_BLOOD,
      language: DEFAULT_LOCALE$1,
      // Off by default (house style): the GM sees the welcome card once, at install.
      showReadyMessage: false,
    };
  }

  /**
   * Ensures the persistent Roll20 state exists and has all required fields.
   *
   * @returns {object} The CombatEncounterDirector state branch.
   */
  function ensureState() {
    if (!isRecord(state[STATE_KEY])) {
      state[STATE_KEY] = {};
    }

    const s = state[STATE_KEY];
    // A game that already has settings was set up by an earlier version, so it
    // gets no welcome card on upgrade.
    const upgrading = isRecord(s.config);

    if (!isRecord(s.notices)) {
      s.notices = { installed: upgrading };
    }

    if (isRecord(s.config)) {
      s.config = mergeConfig(s.config);
    } else {
      s.config = createDefaultConfig();
    }

    if (!isRecord(s.tokens)) {
      s.tokens = {};
    }

    if (!isRecord(s.encounters)) {
      s.encounters = {};
    }

    if (isRecord(s.deck)) {
      s.deck = mergeDeckState(s.deck);
    } else {
      s.deck = createDefaultDeck();
    }

    if (!Array.isArray(s.lastReinforcementIds)) {
      s.lastReinforcementIds = [];
    }

    s.version = SCRIPT_VERSION;

    return s;
  }

  /**
   * Removes the damageModifier field that earlier versions stored on token
   * records and saved encounter snapshots. Damage scaling never changed anything
   * on the token, so it was removed; old values are simply discarded. Called once at
   * start-up, not from ensureState(), which runs on every command.
   *
   * @returns {void}
   */
  function dropLegacyDamageModifiers() {
    const s = ensureState();
    for (const record of Object.values(s.tokens)) {
      if (isRecord(record)) delete record.damageModifier;
    }
    for (const encounter of Object.values(s.encounters)) {
      if (!isRecord(encounter) || !Array.isArray(encounter.tokens)) continue;
      for (const snapshot of encounter.tokens) {
        if (isRecord(snapshot)) delete snapshot.damageModifier;
      }
    }
  }

  /**
   * Merges a possibly incomplete config with defaults, preserving valid values.
   *
   * @param {object} config Existing config to merge.
   * @returns {object} Complete config object.
   */
  function mergeConfig(config) {
    const c = isRecord(config) ? config : {};
    const defaults = createDefaultConfig();

    return {
      hpBar: VALID_HP_BARS.includes(c.hpBar) ? c.hpBar : defaults.hpBar,
      acBar: VALID_AC_BARS.includes(c.acBar) ? c.acBar : defaults.acBar,
      clearBlood: VALID_CLEAR_BLOOD.includes(c.clearBlood) ? c.clearBlood : defaults.clearBlood,
      language: normalizeLocale(c.language) || defaults.language,
      showReadyMessage:
        typeof c.showReadyMessage === 'boolean' ? c.showReadyMessage : defaults.showReadyMessage,
    };
  }

  /**
   * Reads an on/off value: a boolean, or text such as 'on', 'true' or 'yes'.
   * Roll20 sends an unticked One-Click checkbox as an empty string, which is off.
   *
   * @param {*} raw Value to read.
   * @returns {boolean|null} The value, or null when it is not on or off.
   */
  function parseOnOff(raw) {
    if (typeof raw === 'boolean') {
      return raw;
    }
    const text = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
    if (['on', 'true', 'yes', '1'].includes(text)) {
      return true;
    }
    if (['off', 'false', 'no', '0', ''].includes(text)) {
      return false;
    }
    return null;
  }

  /**
   * Returns the current configuration.
   *
   * @returns {object} Current configuration.
   */
  function getConfig() {
    return ensureState().config;
  }

  /**
   * Replaces the current configuration with merged values.
   *
   * @param {object} config Partial or full config to apply.
   * @returns {object} The saved configuration.
   */
  function setConfig(config) {
    const s = ensureState();
    s.config = mergeConfig({ ...s.config, ...config });
    return s.config;
  }

  // The One-Click options in script.json.
  const USEROPTION_KEYS = new Set(['hpBar', 'acBar', 'clearBlood', 'language', 'showReadyMessage']);

  /**
   * Turns the One-Click useroptions into config updates, skipping values that
   * are not valid.
   *
   * @param {object} options Useroptions, by name.
   * @returns {object} Config updates.
   */
  function useroptionUpdates(options) {
    const updates = {};
    if (VALID_HP_BARS.includes(options.hpBar)) {
      updates.hpBar = options.hpBar;
    }
    if (VALID_AC_BARS.includes(options.acBar)) {
      updates.acBar = options.acBar;
    }
    if (VALID_CLEAR_BLOOD.includes(options.clearBlood)) {
      updates.clearBlood = options.clearBlood;
    }
    const lang = normalizeLocale(options.language);
    if (lang) {
      updates.language = lang;
    }
    if ('showReadyMessage' in options) {
      const on = parseOnOff(options.showReadyMessage);
      if (on !== null) {
        updates.showReadyMessage = on;
      }
    }
    return updates;
  }

  /**
   * Imports Roll20 One-Click useroptions into persisted config when available.
   * Only an option whose One-Click value changed since it was last applied is
   * applied, so a setting the GM changed in chat is not undone at every restart.
   *
   * @returns {object} The saved configuration.
   */
  function applyGlobalConfig() {
    if (!isRecord(globalconfig)) {
      return getConfig();
    }

    const branch =
      globalconfig[STATE_KEY.toLowerCase()] ||
      globalconfig['combatencounterdirector'] ||
      globalconfig[STATE_KEY];

    if (!isRecord(branch)) {
      return getConfig();
    }

    const options = isRecord(branch.useroptions) ? branch.useroptions : branch;
    const s = ensureState();
    const applied = isRecord(s.notices.useroptions) ? s.notices.useroptions : {};
    const changed = {};
    for (const [key, value] of Object.entries(options)) {
      if (USEROPTION_KEYS.has(key) && value !== applied[key]) {
        changed[key] = value;
        applied[key] = value;
      }
    }
    s.notices.useroptions = applied;

    return setConfig(useroptionUpdates(changed));
  }

  /**
   * Returns the currently stored Command Deck view key.
   *
   * @returns {string} Deck view key.
   */
  function getDeckView() {
    return ensureState().deck.view;
  }

  /**
   * Saves the active Command Deck view key.
   *
   * @param {string} view Deck view key to persist.
   * @returns {string} The saved view key.
   */
  function setDeckView(view) {
    const s = ensureState();
    s.deck.view = DECK_VIEW_KEYS.includes(view) ? view : DEFAULT_DECK_VIEW;
    return s.deck.view;
  }

  // ---------------------------------------------------------------------------
  // Reinforcement tracking
  // ---------------------------------------------------------------------------

  /**
   * Returns the Roll20 IDs of tokens created by the most recent duplicate operation.
   * Used by the 'reinforce show' command to move that batch to the token layer.
   *
   * @returns {string[]} Array of token IDs.
   */
  function getLastReinforcementIds() {
    return ensureState().lastReinforcementIds;
  }

  /**
   * Persists the IDs of a newly created reinforcement batch.
   *
   * @param {string[]} ids Roll20 token IDs to store.
   */
  function setLastReinforcementIds(ids) {
    ensureState().lastReinforcementIds = Array.isArray(ids) ? [...ids] : [];
  }

  // ---------------------------------------------------------------------------
  // Token state
  // ---------------------------------------------------------------------------

  /**
   * Returns the tracked state record for a token, or null when not tracked.
   *
   * @param {string} tokenId Roll20 graphic ID.
   * @returns {object|null} Token record or null.
   */
  function getTokenRecord(tokenId) {
    const tokens = ensureState().tokens;
    return isRecord(tokens[tokenId]) ? tokens[tokenId] : null;
  }

  /**
   * Returns all tracked token records as an array.
   *
   * @returns {object[]} Array of token records.
   */
  function getAllTokenRecords() {
    return Object.values(ensureState().tokens).filter(isRecord);
  }

  /**
   * Returns tracked token records filtered by a predicate.
   *
   * @param {(record: object) => boolean} predicate Filter function.
   * @returns {object[]} Matching token records.
   */
  function filterTokenRecords(predicate) {
    return getAllTokenRecords().filter(predicate);
  }

  /**
   * Saves or updates a token record in state.
   *
   * @param {string} tokenId Roll20 graphic ID.
   * @param {object} record Token record to save.
   * @returns {object} The saved record.
   */
  function setTokenRecord(tokenId, record) {
    const s = ensureState();
    s.tokens[tokenId] = record;
    return record;
  }

  /**
   * Removes a token record from state.
   *
   * @param {string} tokenId Roll20 graphic ID.
   * @returns {object|null} The removed record, or null.
   */
  function removeTokenRecord(tokenId) {
    const s = ensureState();
    const record = s.tokens[tokenId] || null;
    delete s.tokens[tokenId];
    return record;
  }

  /**
   * Creates a new token record capturing original values.
   *
   * @param {string} tokenId Roll20 graphic ID.
   * @param {object} original Snapshot of original token values.
   * @param {string} pageId Page the token belongs to.
   * @returns {object} New token record.
   */
  function createTokenRecord(tokenId, original, pageId) {
    return {
      tokenId,
      pageId,
      original,
      hpModifier: 100,
      acModifier: 0,
      preset: null,
      lastModified: Date.now(),
      lastOperation: '',
    };
  }

  // ---------------------------------------------------------------------------
  // Encounter templates
  // ---------------------------------------------------------------------------

  /**
   * Returns a named encounter template, or null when not found.
   *
   * @param {string} name Encounter template name.
   * @returns {object|null} Encounter template or null.
   */
  function getEncounter(name) {
    const encounters = ensureState().encounters;
    return isRecord(encounters[name]) ? encounters[name] : null;
  }

  /**
   * Returns all saved encounter templates.
   *
   * @returns {object[]} Array of encounter template objects.
   */
  function getAllEncounters() {
    return Object.values(ensureState().encounters).filter(isRecord);
  }

  /**
   * Saves an encounter template under a given name.
   *
   * @param {string} name Template name.
   * @param {object} template Encounter template to save.
   * @returns {object} The saved template.
   */
  function setEncounter(name, template) {
    const s = ensureState();
    s.encounters[name] = template;
    return template;
  }

  /**
   * Deletes a named encounter template.
   *
   * @param {string} name Template name.
   * @returns {boolean} True when the template existed and was deleted.
   */
  function deleteEncounter(name) {
    const s = ensureState();
    if (!isRecord(s.encounters[name])) {
      return false;
    }
    delete s.encounters[name];
    return true;
  }

  // ---------------------------------------------------------------------------
  // Bar read/write — configured bars only
  // ---------------------------------------------------------------------------

  /**
   * Reads the current HP values from a token using the configured HP bar.
   *
   * Returns null for a bar field when the bar has never been set (blank string).
   * Callers must check for null before using the value — writing null back would
   * activate a previously-blank bar and make it visible in the token HUD.
   *
   * @param {Graphic} token Roll20 Graphic object.
   * @returns {{ hp: number|null, maxHp: number|null }}
   *   null = bar is blank; number = bar has an explicit value (may be 0).
   */
  function readTokenHp(token) {
    const { hpBar } = getConfig();
    const hp = readBarSafe(token.get(`${hpBar}_value`));
    const maxHp = readBarSafe(token.get(`${hpBar}_max`));
    return {
      hp: hp.valid ? hp.value : null,
      maxHp: maxHp.valid ? maxHp.value : null,
    };
  }

  /**
   * Reads the current AC value from a token using the configured AC bar.
   *
   * Returns null when AC bar is 'none' or the bar is blank.
   * A null return means the caller must not write an AC value to the token.
   *
   * @param {Graphic} token Roll20 Graphic object.
   * @returns {number|null} AC value, or null when unavailable.
   */
  function readTokenAc(token) {
    const { acBar } = getConfig();
    if (acBar === 'none') {
      return null;
    }
    const result = readBarSafe(token.get(`${acBar}_value`));
    return result.valid ? result.value : null;
  }

  /**
   * Writes HP values to a token using the configured HP bar.
   *
   * No-op when either hp or maxHp is null — a null value means the bar was
   * blank before tracking began and must not be activated by a write.
   *
   * @param {Graphic} token Roll20 Graphic object.
   * @param {number|null} hp Current HP value to set.
   * @param {number|null} maxHp Max HP value to set.
   * @returns {boolean} True when the write occurred.
   */
  function writeTokenHp(token, hp, maxHp) {
    if (hp === null || maxHp === null) {
      return false;
    }
    const { hpBar } = getConfig();
    token.set(`${hpBar}_value`, hp);
    token.set(`${hpBar}_max`, maxHp);
    return true;
  }

  /**
   * Writes an AC value to a token using the configured AC bar.
   *
   * No-op when AC bar is 'none' or ac is null.
   * A null ac means the bar was blank before tracking began.
   *
   * @param {Graphic} token Roll20 Graphic object.
   * @param {number|null} ac AC value to set.
   * @returns {boolean} True when the write occurred.
   */
  function writeTokenAc(token, ac) {
    if (ac === null) {
      return false;
    }
    const { acBar } = getConfig();
    if (acBar === 'none') {
      return false;
    }
    token.set(`${acBar}_value`, ac);
    return true;
  }

  // ---------------------------------------------------------------------------
  // Token record helpers
  // ---------------------------------------------------------------------------

  /**
   * Captures a snapshot of a token's original values for recovery.
   *
   * HP and AC are stored as null when the configured bar is blank — this signals
   * to all restore/scale paths that the bar must not be written to.
   *
   * Only the configured HP and AC bars are read. bar3 (or any unconfigured bar)
   * is intentionally ignored to prevent accidental activation.
   *
   * @param {Graphic} token Roll20 Graphic object.
   * @returns {object} Original value snapshot.
   */
  function captureOriginalValues(token) {
    const { hp, maxHp } = readTokenHp(token);
    return {
      name: token.get('name') || '',
      hp, // null = HP bar was blank when first tracked
      maxHp, // null = HP bar max was blank when first tracked
      ac: readTokenAc(token), // null = AC bar blank or acBar is 'none'
      layer: token.get('layer') || 'objects',
      left: token.get('left') || 0,
      top: token.get('top') || 0,
      width: token.get('width') || 70,
      height: token.get('height') || 70,
    };
  }

  /**
   * Ensures a token has a state record, creating one from current values when absent.
   *
   * @param {Graphic} token Roll20 Graphic object.
   * @returns {object} Existing or newly created token record.
   */
  function ensureTokenRecord(token) {
    const tokenId = token.id;
    const existing = getTokenRecord(tokenId);
    if (existing) {
      return existing;
    }
    const original = captureOriginalValues(token);
    const pageId = getTokenPageId(token);
    const record = createTokenRecord(tokenId, original, pageId);
    setTokenRecord(tokenId, record);
    return record;
  }

  /**
   * Applies HP scaling to a token based on the stored record's modifiers.
   *
   * Skipped when:
   *   - original.maxHp is null (HP bar was blank when captured)
   *   - original.maxHp <= 0 (can't derive a sensible scaled value from zero or negative max)
   *
   * New HP = round(originalMaxHp × (hpModifier / 100)), min 1.
   * Current HP is scaled proportionally to preserve the damage state.
   *
   * @param {Graphic} token Roll20 Graphic object.
   * @param {object} record Token state record.
   * @returns {boolean} True when the write occurred.
   */
  function applyHpToToken(token, record) {
    const { hpModifier, original } = record;

    // Guard: blank bar or zero/negative max HP — do not activate an unused bar.
    if (original.maxHp === null || original.maxHp <= 0) {
      return false;
    }

    const newMax = roundAtLeastOne((original.maxHp * hpModifier) / 100);

    // Preserve the damage ratio: if the token was at 50% HP, keep it at 50%.
    const hpRatio = original.hp !== null && original.hp > 0 ? original.hp / original.maxHp : 1;
    const newHp = roundAtLeastOne(newMax * hpRatio);

    writeTokenHp(token, Math.min(newHp, newMax), newMax);
    return true;
  }

  /**
   * Applies AC scaling to a token based on the stored record's AC modifier.
   *
   * Skipped when original.ac is null (AC bar was blank or acBar is 'none').
   *
   * @param {Graphic} token Roll20 Graphic object.
   * @param {object} record Token state record.
   * @returns {boolean} True when the write occurred.
   */
  function applyAcToToken(token, record) {
    const { acModifier, original } = record;
    if (original.ac === null) {
      return false;
    }
    writeTokenAc(token, original.ac + acModifier);
    return true;
  }

  /**
   * Restores all original values to a token from its state record.
   *
   * Only writes to bars that had explicit values when the record was created.
   * Null values are skipped — they indicate the bar was blank before tracking
   * began, and restoring null would activate the bar unnecessarily.
   *
   * @param {Graphic} token Roll20 Graphic object.
   * @param {object} record Token state record.
   * @returns {void}
   */
  function restoreTokenFromRecord(token, record) {
    const { original } = record;
    writeTokenHp(token, original.hp, original.maxHp);
    writeTokenAc(token, original.ac);
    token.set('name', original.name);
    token.set('layer', original.layer);
    token.set('left', original.left);
    token.set('top', original.top);
  }

  /**
   * Extracts selected token objects from a chat message.
   * Returns an empty array when no tokens are selected.
   *
   * @param {object} msg Roll20 chat message object.
   * @returns {Graphic[]} Array of selected token objects.
   */
  function getSelectedTokens(msg) {
    if (!Array.isArray(msg.selected) || msg.selected.length === 0) {
      return [];
    }
    return msg.selected
      .map((sel) => getGraphicToken(sel._id))
      .filter((token) => token !== null && token.get('subtype') === 'token');
  }

  /**
   * Moves selected tokens to the specified Roll20 layer.
   *
   * @param {object} msg Roll20 chat message.
   * @param {string} layer Target layer ('objects', 'gmlayer', or 'map').
   * @returns {{ moved: string[], invalid: boolean }} Result summary.
   */
  function moveSelectedToLayer(msg, layer) {
    if (!VALID_LAYERS.has(layer)) {
      return { moved: [], invalid: true };
    }

    const tokens = getSelectedTokens(msg);
    const moved = [];

    for (const token of tokens) {
      token.set('layer', layer);
      moved.push(getTokenName(token));
    }

    return { moved, invalid: false };
  }

  /**
   * Hides selected tokens by moving them to the GM layer.
   * Saves the current layer in the token record so it can be restored.
   *
   * @param {object} msg Roll20 chat message.
   * @returns {{ hidden: string[] }} Result summary.
   */
  function hideSelectedTokens(msg) {
    const tokens = getSelectedTokens(msg);
    const hidden = [];

    for (const token of tokens) {
      const record = ensureTokenRecord(token);
      // Only update the record if the token is not already on the GM layer
      if (token.get('layer') !== LAYER_GM) {
        record.lastOperation = 'hide';
        record.lastModified = Date.now();
        setTokenRecord(token.id, record);
        token.set('layer', LAYER_GM);
      }
      hidden.push(getTokenName(token));
    }

    return { hidden };
  }

  /**
   * Reveals selected tokens by moving them back to the token layer.
   *
   * @param {object} msg Roll20 chat message.
   * @returns {{ revealed: string[] }} Result summary.
   */
  function revealSelectedTokens(msg) {
    const tokens = getSelectedTokens(msg);
    const revealed = [];

    for (const token of tokens) {
      token.set('layer', LAYER_TOKEN);
      const record = getTokenRecord(token.id);
      if (record) {
        record.lastOperation = 'reveal';
        record.lastModified = Date.now();
        setTokenRecord(token.id, record);
      }
      revealed.push(getTokenName(token));
    }

    return { revealed };
  }

  /**
   * Saves the current positions of selected tokens into their state records.
   *
   * @param {object} msg Roll20 chat message.
   * @returns {{ saved: string[] }} Result summary.
   */
  function saveSelectedPositions(msg) {
    const tokens = getSelectedTokens(msg);
    const saved = [];

    for (const token of tokens) {
      const record = ensureTokenRecord(token);
      record.savedPosition = {
        left: token.get('left'),
        top: token.get('top'),
        layer: token.get('layer'),
      };
      record.lastOperation = 'position:save';
      record.lastModified = Date.now();
      setTokenRecord(token.id, record);
      saved.push(getTokenName(token));
    }

    return { saved };
  }

  /**
   * Restores the saved positions of selected tokens from their state records.
   *
   * @param {object} msg Roll20 chat message.
   * @returns {{ restored: string[], noSave: string[] }} Result summary.
   */
  function restoreSelectedPositions(msg) {
    const tokens = getSelectedTokens(msg);
    const restored = [];
    const noSave = [];

    for (const token of tokens) {
      const record = getTokenRecord(token.id);
      if (!record?.savedPosition) {
        noSave.push(getTokenName(token));
        continue;
      }
      token.set('left', record.savedPosition.left);
      token.set('top', record.savedPosition.top);
      token.set('layer', record.savedPosition.layer || LAYER_TOKEN);
      record.lastOperation = 'position:restore';
      record.lastModified = Date.now();
      setTokenRecord(token.id, record);
      restored.push(getTokenName(token));
    }

    return { restored, noSave };
  }

  /**
   * Applies the HP portion of a boss preset to a token record.
   *
   * @param {Graphic} token Roll20 Graphic object.
   * @param {object} record Token state record.
   * @param {object} preset Boss preset config.
   * @returns {void}
   */
  function applyBossHp(token, record, preset) {
    if (preset.hpMode === 'set') {
      // Minion: force HP to a fixed value — only when the HP bar was present.
      if (record.original.maxHp !== null) {
        writeTokenHp(token, preset.hp, preset.hp);
        record.hpModifier = preset.hp === 1 ? -999 : preset.hp; // flag for report display
      }
      return;
    }

    // percent mode: scale from original max HP.
    // Guard: blank bar (null) or zero/negative max means we cannot derive a value.
    const hasScalableMaxHp = record.original.maxHp !== null && record.original.maxHp > 0;
    if (!hasScalableMaxHp) {
      return;
    }

    const newMax = roundAtLeastOne((record.original.maxHp * preset.hp) / 100);
    const hpRatio =
      record.original.hp !== null && record.original.hp > 0
        ? record.original.hp / record.original.maxHp
        : 1;
    const newHp = roundAtLeastOne(newMax * hpRatio);
    writeTokenHp(token, Math.min(newHp, newMax), newMax);
    record.hpModifier = preset.hp;
  }

  /**
   * Returns the boss preset configuration for a given key.
   *
   * @param {string} presetKey Preset key (e.g. 'boss', 'elite').
   * @returns {object|null} Preset config or null when not found.
   */
  function resolveBossPreset(presetKey) {
    return BOSS_PRESETS[presetKey] || null;
  }

  /**
   * Returns true when the given key is a valid boss preset identifier.
   *
   * @param {string} key Key to test.
   * @returns {boolean} True when valid.
   */
  function isValidBossPreset(key) {
    return VALID_BOSS_PRESETS.has(key);
  }

  /**
   * Applies a boss preset to a single token.
   *
   * - 'set' hpMode: overrides HP to a fixed value (e.g. Minion → 1 HP).
   *   Skipped when the token's HP bar was blank when first tracked.
   * - 'percent' hpMode: scales HP/maxHP from the original max HP.
   *   Skipped when original.maxHp is null (blank bar) or <= 0.
   * AC is adjusted by the preset's flat modifier.
   *   Skipped when original.ac is null (blank bar or acBar is 'none').
   *
   * @param {Graphic} token Roll20 Graphic object.
   * @param {object} preset Boss preset config.
   * @param {string} presetKey Boss preset key for record tagging.
   * @returns {object} Updated token record.
   */
  function applyBossPresetToToken(token, preset, presetKey) {
    const record = ensureTokenRecord(token);
    applyBossHp(token, record, preset);

    // Apply AC modifier — skipped when original.ac is null (blank bar or 'none').
    if (record.original.ac !== null) {
      const newAc = record.original.ac + preset.ac;
      const { acBar } = getConfig();
      if (acBar !== 'none') {
        token.set(`${acBar}_value`, newAc);
      }
      record.acModifier = preset.ac;
    }

    record.preset = presetKey;
    record.lastModified = Date.now();
    record.lastOperation = `boss:${presetKey}`;

    setTokenRecord(token.id, record);
    return record;
  }

  /**
   * Applies a boss preset to all selected tokens.
   *
   * @param {object} msg Roll20 chat message.
   * @param {string} presetKey Boss preset key.
   * @returns {{ applied: string[], preset: object|null }} Result summary.
   */
  function applyBossPresetToSelected(msg, presetKey) {
    const preset = resolveBossPreset(presetKey);
    if (!preset) {
      return { applied: [], preset: null };
    }

    const tokens = getSelectedTokens(msg);
    const applied = [];
    for (const token of tokens) {
      applyBossPresetToToken(token, preset, presetKey);
      applied.push(getTokenName(token));
    }

    return { applied, preset };
  }

  const CHAT_CARD_STYLE = [
    'width:100%',
    'border-radius:4px',
    'box-shadow:1px 1px 3px rgba(0,0,0,0.4)',
    'text-align:left',
    'margin:2px auto',
    `border:1px solid ${COLOR_BORDER}`,
    `color:${COLOR_TEXT}`,
    `background-image:-webkit-linear-gradient(135deg,${COLOR_CARD_BG_TOP} 0%,${COLOR_CARD_BG_BOTTOM} 100%)`,
    `background-color:${COLOR_CARD_BG_BOTTOM}`,
    'overflow:hidden',
  ].join(';');

  const CHAT_HEADER_STYLE = [
    `background:${COLOR_HEADER_BG}`,
    `color:${COLOR_HEADER_TEXT}`,
    'padding:4px 8px',
    `border-bottom:2px solid ${COLOR_ACCENT}`,
    'font-variant:small-caps',
    'font-weight:bold',
    'font-size:1.05em',
    'text-align:center',
    'letter-spacing:0.05em',
  ].join(';');

  const CHAT_CONTENT_STYLE = 'padding:5px 8px;line-height:1.5';

  // The Mod's icon at the left of every chat card's header (house style).
  // Handouts show it as their Journal avatar instead, so their cards have none.
  const CHAT_ICON_STYLE =
    'width:18px;height:18px;vertical-align:middle;margin:-2px 6px 0 0;border:none;border-radius:3px';

  // Small print under an item or at the foot of a card.
  const NOTE_STYLE = `color:${COLOR_MUTED};font-size:0.85em;line-height:1.35;margin:2px 0`;

  // How a button sits in a line of text, and how it fills a cell of a button grid.
  const BUTTON_INLINE_LAYOUT = 'display:inline-block;margin:1px 2px';

  const BUTTON_STYLE = [
    `background:${COLOR_BUTTON_BG}`,
    `color:${COLOR_BUTTON_TEXT}`,
    // Same width of border as the secondary button, so both are the same height.
    `border:1px solid ${COLOR_BUTTON_BG}`,
    'padding:2px 7px',
    'border-radius:3px',
    'text-decoration:none',
    'font-size:0.9em',
    BUTTON_INLINE_LAYOUT,
  ].join(';');

  const BUTTON_SECONDARY_STYLE = [
    `background:${COLOR_BUTTON_ALT_BG}`,
    `color:${COLOR_TEXT}`,
    `border:1px solid ${COLOR_BUTTON_ALT_BORDER}`,
    'padding:2px 7px',
    'border-radius:3px',
    'text-decoration:none',
    'font-size:0.9em',
    BUTTON_INLINE_LAYOUT,
  ].join(';');

  const SECTION_LABEL_STYLE = [
    `color:${COLOR_MUTED}`,
    'font-size:0.8em',
    'text-transform:uppercase',
    'letter-spacing:0.08em',
    'margin-top:4px',
    'margin-bottom:2px',
  ].join(';');

  const DIVIDER_STYLE = `border:none;border-top:1px solid ${COLOR_BORDER};margin:4px 0`;

  // Tables in handouts. Roll20's handout stylesheet gives tables borders and a white background,
  // so every table part sets its own border and background to keep the chat card's look.
  const TABLE_RESET = 'border:none;background:transparent';
  const TABLE_STYLE = `width:100%;border-collapse:collapse;${TABLE_RESET};margin:0;font-size:0.9em`;
  const TH_STYLE = [
    TABLE_RESET,
    `border-bottom:1px solid ${COLOR_ACCENT}`,
    `color:${COLOR_MUTED}`,
    'padding:2px 5px',
    'text-align:left',
    'font-weight:normal',
    'font-size:0.8em',
    'text-transform:uppercase',
    'letter-spacing:0.08em',
  ].join(';');
  const TD_BASE_STYLE = `${TABLE_RESET};border-bottom:1px solid ${COLOR_BORDER};padding:3px 5px`;

  /**
   * Adds the text direction of the language in use to a box's style. It goes
   * last, because it has to win over a card's own text-align.
   *
   * @param {string} style CSS declarations.
   * @returns {string} The same CSS, with the direction for a right-to-left language.
   */
  function directed(style) {
    const direction = getDirectionStyle(getConfig().language);
    return direction ? `${style};${direction}` : style;
  }

  /**
   * Returns the side a line ends on in the language in use, for a value that
   * sits at the far edge from its label.
   *
   * @returns {'left'|'right'} CSS text-align value.
   */
  function endSide() {
    return isRtl(getConfig().language) ? 'left' : 'right';
  }

  /**
   * Returns the style of a table heading, which lines up with its column.
   *
   * @returns {string} CSS declarations.
   */
  function headingStyle() {
    return isRtl(getConfig().language)
      ? TH_STYLE.replace('text-align:left', 'text-align:right')
      : TH_STYLE;
  }

  /**
   * Escapes text for a card, keeping a name, a number or English left to right
   * in a right-to-left language.
   *
   * @param {string} text Plain text.
   * @returns {string} HTML.
   */
  function textHtml(text) {
    return keepLtr(escapeHtml(text), getConfig().language);
  }

  /**
   * Sends a whisper to a specific player.
   *
   * @param {string} playerId Roll20 player ID.
   * @param {string} title Card header text.
   * @param {string|string[]} content HTML body content or array of HTML strings.
   * @returns {void}
   */
  function whisper(playerId, title, content) {
    const body = Array.isArray(content) ? content.join('') : content;
    const html = buildCard(title, body);
    sendChat(SCRIPT_NAME, `/w ${whisperTarget(playerId)} ${html}`, null, {
      noarchive: true,
    });
  }

  /**
   * Sends a warning card whispered to a player.
   *
   * @param {string} playerId Roll20 player ID.
   * @param {string} message Warning message.
   * @returns {void}
   */
  function whisperWarning(playerId, message) {
    const style = [
      `background:${COLOR_WARNING_BG}`,
      `color:${COLOR_WARNING_TEXT}`,
      `border:1px solid ${COLOR_WARNING_BORDER}`,
      'padding:4px 8px',
      'border-radius:4px',
      'font-size:0.95em',
    ].join(';');
    const html = keepCodeLtr(
      `<div style="${directed(style)}"><strong>Warning:</strong> ${textHtml(message)}</div>`,
      getConfig().language
    );
    sendChat(SCRIPT_NAME, `/w ${whisperTarget(playerId)} ${html}`, null, {
      noarchive: true,
    });
  }

  /**
   * Sends an error card whispered to a player.
   *
   * @param {string} playerId Roll20 player ID.
   * @param {string} message Error description.
   * @param {string} [hint] Optional hint explaining how to fix the error.
   * @returns {void}
   */
  function whisperError(playerId, message, hint) {
    const style = [
      `background:${COLOR_ERROR_BG}`,
      `color:${COLOR_ERROR_TEXT}`,
      `border:1px solid ${COLOR_ERROR_BORDER}`,
      'padding:4px 8px',
      'border-radius:4px',
      'font-size:0.95em',
    ].join(';');
    const hintHtml = hint
      ? `<div style="margin-top:3px;font-size:0.9em">${textHtml(hint)}</div>`
      : '';
    const lang = getConfig().language;
    const html = keepCodeLtr(
      `<div style="${directed(style)}"><strong>${textHtml(t('chat.error', lang))}</strong> ${textHtml(message)}${hintHtml}</div>`,
      lang
    );
    sendChat(SCRIPT_NAME, `/w ${whisperTarget(playerId)} ${html}`, null, {
      noarchive: true,
    });
  }

  /**
   * Builds a styled chat card with a header and body.
   *
   * @param {string} title Header text.
   * @param {string} body HTML body content.
   * @returns {string} HTML string.
   */
  function buildCard(title, body) {
    const icon = HANDOUT_ICON
      ? `<img src="${HANDOUT_ICON}" alt="" style="${CHAT_ICON_STYLE}">`
      : '';
    return cardHtml(icon + escapeHtml(title), body);
  }

  /**
   * Builds the same card for a handout: no icon in the header, because Roll20
   * already shows the handout's avatar above its notes.
   *
   * @param {string} title Header text.
   * @param {string} body HTML body content.
   * @returns {string} HTML string.
   */
  function buildHandoutCard(title, body) {
    return cardHtml(escapeHtml(title), body);
  }

  /**
   * Wraps a header and a body in the card frame.
   *
   * @param {string} headerHtml Trusted header HTML.
   * @param {string} body Trusted body HTML.
   * @returns {string} HTML string.
   */
  function cardHtml(headerHtml, body) {
    const html = [
      `<div style="${directed(CHAT_CARD_STYLE)}">`,
      `<div style="${CHAT_HEADER_STYLE}">${headerHtml}</div>`,
      `<div style="${CHAT_CONTENT_STYLE}">${body}</div>`,
      '</div>',
    ].join('');
    return keepCodeLtr(html, getConfig().language);
  }

  /**
   * Builds a line of small print.
   *
   * @param {string} text Text (escaped).
   * @returns {string} HTML string.
   */
  function buildNote(text) {
    return `<div style="${NOTE_STYLE}">${escapeHtml(text)}</div>`;
  }

  // Aligned buttons (house rule, 2026-12-09; Blood and Honor's method): every
  // button in a grid or a column of rows has the same width and height and
  // lines up with its neighbours. Each button is a one-cell table with a set
  // height, inside a cell of a fixed width: labels wrap inside the button
  // instead of widening it (never cut short), the height is set from the
  // longest label, once per grid, so a wrapped label does not leave the other
  // buttons shorter, and a row made taller by its label does not stretch the
  // button.

  // Usable width of a chat card's body; the usual character width at the
  // buttons' font size (lower-case letters and digits, measured in Roll20,
  // rounded up); and the border and padding around a button's text. Used to
  // guess how many lines a label needs.
  const CHAT_BODY_PX = 250;
  // Usable width of the Command Deck handout's body.
  const HANDOUT_BODY_PX = 460;
  const CHAR_PX = 7.2;
  const BUTTON_TEXT_INSET_PX = 12;
  const BUTTON_LINE_EM = 1.35;
  const BUTTON_CELL_PAD_EM = 0.45;

  // The width of a button column in rows of a label and buttons.
  const VALUE_BUTTON_PX = 120;

  // Rows and grids use the same spacing, so their buttons share a right-hand
  // edge. border:none stops Roll20's handout styles framing every table and cell.
  const BUTTON_TABLE_STYLE =
    'width:100%;border-collapse:separate;border-spacing:3px;table-layout:fixed;margin:0;border:none';
  const INNER_TABLE_STYLE =
    'width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;margin:0;border:none';

  /**
   * Describes a button for buildButtonGrid and buildButtonRows.
   *
   * @param {string} label Button label (escaped when drawn).
   * @param {string} command Chat command or link the button runs.
   * @param {{primary?: boolean, prefixHtml?: string}} [options] Main colour, and trusted HTML before the label.
   * @returns {{label: string, command: string, primary: boolean, prefixHtml: string}} Button.
   */
  function button(label, command, options = {}) {
    return {
      label: String(label),
      command,
      primary: Boolean(options.primary),
      prefixHtml: options.prefixHtml || '',
    };
  }

  /**
   * Guesses a character's width in pixels in a chat button (Roll20's Proxima
   * Nova at 12.3 px, measured in the browser; rounded up a little).
   *
   * @param {string} c One character.
   * @returns {number} Width in pixels.
   */
  function charWidth(c) {
    if (/[\u2E80-\u9FFF\uAC00-\uD7AF\uF900-\uFAFF\uFF00-\uFFEF]/.test(c)) {
      return 12.5;
    }
    if (/[ijlI.,:;'!|]/.test(c)) {
      return 3;
    }
    if (/[\sftr()[\]\-1]/.test(c)) {
      return 4.2;
    }
    if (/[mwMWOQ%≤✕@]/.test(c)) {
      return 10.5;
    }
    if (/[A-Z]/.test(c)) {
      return 8.8;
    }
    return CHAR_PX;
  }

  /**
   * Guesses how many lines a label takes in a button whose text area is
   * `room` pixels wide, wrapping between words as the browser does (and inside
   * a word that is longer than a line).
   *
   * @param {string} text Label.
   * @param {number} room Text width in pixels.
   * @returns {number} Lines, at least 1.
   */
  function textLines(text, room) {
    const space = charWidth(' ');
    let lines = 1;
    let used = 0;
    for (const word of text.split(/\s+/).filter(Boolean)) {
      const width = Array.from(word).reduce((sum, c) => sum + charWidth(c), 0);
      const needed = used ? used + space + width : width;
      if (needed <= room) {
        used = needed;
      } else if (width <= room) {
        lines += used ? 1 : 0;
        used = width;
      } else {
        lines += (used ? 1 : 0) + Math.ceil(width / room) - 1;
        used = width % room;
      }
    }
    return lines;
  }

  /**
   * Guesses how many lines the longest label needs in a button of a given width.
   *
   * @param {Array<object|null|undefined>} buttons Buttons from button(); empty items are skipped.
   * @param {number} widthPx Button width in pixels.
   * @returns {number} Lines, at least 1.
   */
  function buttonLines(buttons, widthPx) {
    const room = Math.max(20, widthPx - BUTTON_TEXT_INSET_PX);
    const lines = buttons
      .filter(Boolean)
      .map((b) => textLines(b.label, b.prefixHtml ? room - 14 : room));
    return Math.max(1, ...lines);
  }

  /**
   * Draws one button as a table cell.
   *
   * @param {object} b Button from button().
   * @param {{lines: number, width?: string, colspan?: number}} layout Height in lines, width and span.
   * @returns {string} HTML table cell.
   */
  function buttonCell(b, { lines, width = '', colspan = 1 }) {
    const height = (lines * BUTTON_LINE_EM * 0.9 + BUTTON_CELL_PAD_EM).toFixed(2);
    const cell = [
      `background:${b.primary ? COLOR_BUTTON_BG : COLOR_BUTTON_ALT_BG}`,
      `border:1px solid ${b.primary ? COLOR_BUTTON_BG : COLOR_BUTTON_ALT_BORDER}`,
      'border-radius:3px',
      'padding:0',
      'text-align:center',
      'vertical-align:middle',
      `height:${height}em`,
    ].join(';');
    const anchor = [
      `color:${b.primary ? COLOR_BUTTON_TEXT : COLOR_TEXT}`,
      'background:transparent',
      'border:none',
      'display:block',
      'padding:1px 4px',
      'text-decoration:none',
      'font-size:0.9em',
      `line-height:${BUTTON_LINE_EM}`,
      'white-space:normal',
      'overflow-wrap:anywhere',
      needsLtr(b.label, getConfig().language) ? 'direction:ltr' : '',
    ]
      .filter(Boolean)
      .join(';');
    const span = colspan > 1 ? ` colspan="${colspan}"` : '';
    const outer = [
      'padding:0',
      'border:none',
      'vertical-align:middle',
      width ? `width:${width}` : '',
    ]
      .filter(Boolean)
      .join(';');
    // The button is a one-cell table of its own, so a row made taller by a
    // wrapped label does not stretch it.
    return [
      `<td${span} style="${outer}">`,
      `<table style="${INNER_TABLE_STYLE}"><tr>`,
      `<td style="${cell}"><a href="${escapeHtml(b.command)}" style="${anchor}">${b.prefixHtml}${escapeHtml(b.label)}</a></td>`,
      '</tr></table></td>',
    ].join('');
  }

  /**
   * Lays buttons out in equal columns, every button the same size. A single
   * button left over on the last row takes the whole row; other short rows
   * keep the column widths.
   *
   * @param {Array<object|null|undefined>} buttons Buttons from button(); empty items are skipped.
   * @param {number} [columns=2] Buttons per row.
   * @param {number} [widthPx=CHAT_BODY_PX] Width the grid has, to work out the height.
   * @returns {string} HTML table, or an empty string when there are no buttons.
   */
  function buildButtonGrid(buttons, columns = 2, widthPx = CHAT_BODY_PX) {
    const list = buttons.filter(Boolean);
    if (list.length === 0) {
      return '';
    }
    const lines = buttonLines(list, widthPx / columns);
    const width = `${(100 / columns).toFixed(2)}%`;
    const rows = [];
    for (let i = 0; i < list.length; i += columns) {
      const row = list.slice(i, i + columns);
      if (row.length === 1 && columns > 1) {
        rows.push(`<tr>${buttonCell(row[0], { lines, colspan: columns })}</tr>`);
        continue;
      }
      const cells = row.map((b) => buttonCell(b, { lines, width }));
      while (cells.length < columns) {
        cells.push(`<td style="width:${width};border:none"></td>`);
      }
      rows.push(`<tr>${cells.join('')}</tr>`);
    }
    return `<table style="${BUTTON_TABLE_STYLE}">${rows.join('')}</table>`;
  }

  /**
   * Builds rows of a label with buttons in fixed-width columns at the
   * right-hand edge, so the buttons of every row form straight columns of one
   * width and height. A row may leave a column empty.
   *
   * @param {Array<{label: string, labelHtml?: string, buttons?: Array<object|null|undefined>}>} rows
   *   Rows: label text (escaped), or trusted labelHtml; buttons from button().
   * @param {{widths?: number[], lines?: number}} [layout] Button column widths in pixels, and a
   *   height in lines (worked out from the labels when left out).
   * @returns {string} HTML table.
   */
  function buildButtonRows(rows, layout = {}) {
    const widths = layout.widths || [VALUE_BUTTON_PX];
    const lines =
      layout.lines ||
      Math.max(
        1,
        ...widths.map((w, i) =>
          buttonLines(
            rows.map((r) => (r.buttons || [])[i]),
            w
          )
        )
      );
    const body = rows.map((row) => {
      const label = row.labelHtml ?? escapeHtml(row.label);
      const cells = [
        `<td style="color:${COLOR_TEXT};font-size:0.9em;vertical-align:middle;padding-right:4px;overflow-wrap:anywhere;border:none">${label}</td>`,
      ];
      widths.forEach((w, i) => {
        const b = (row.buttons || [])[i];
        cells.push(
          b
            ? buttonCell(b, { lines, width: `${w}px` })
            : `<td style="width:${w}px;padding:0;border:none"></td>`
        );
      });
      return `<tr>${cells.join('')}</tr>`;
    });
    return `<table style="${BUTTON_TABLE_STYLE}">${body.join('')}</table>`;
  }

  /**
   * Builds a section label (small caps, muted).
   *
   * @param {string} text Section label text.
   * @returns {string} HTML string.
   */
  function buildSectionLabel(text) {
    return `<div style="${SECTION_LABEL_STYLE}">${escapeHtml(text)}</div>`;
  }

  /**
   * Builds a table styled like the chat cards, safe inside a handout.
   *
   * @param {string[]} headings Column headings (plain text — will be escaped).
   * @param {string[][]} rows Cells of each row (trusted HTML).
   * @param {string[]} [widths=[]] CSS widths of the first columns, such as a button column.
   * @returns {string} HTML table string.
   */
  function buildTable(headings, rows, widths = []) {
    const head = headings
      .map((h, i) => {
        const width = widths[i] ? `;width:${widths[i]}` : '';
        return `<th style="${headingStyle()}${width}">${escapeHtml(h)}</th>`;
      })
      .join('');
    const cellOpen = `<td style="${TD_BASE_STYLE};color:${COLOR_TEXT}">`;
    const body = rows
      .map(
        (cells) =>
          `<tr style="${TABLE_RESET}">${cells.map((c) => cellOpen + c + '</td>').join('')}</tr>`
      )
      .join('');
    return `<table style="${TABLE_STYLE}"><thead><tr style="${TABLE_RESET}">${head}</tr></thead><tbody>${body}</tbody></table>`;
  }

  /**
   * Builds a horizontal divider.
   *
   * @returns {string} HTML hr string.
   */
  function buildDivider() {
    return `<hr style="${DIVIDER_STYLE}">`;
  }

  /**
   * Builds an inline key-value row for status display.
   * Both label and value are HTML-escaped. Use buildRowHtml() when the value
   * is already trusted HTML that must not be double-escaped.
   *
   * @param {string} label Label text.
   * @param {string} value Value text (plain text — will be escaped).
   * @param {string} [valueColor] Optional color for the value.
   * @returns {string} HTML string.
   */
  function buildRow(label, value, valueColor) {
    const valueStyle = `font-weight:bold;text-align:${endSide()}`;
    return [
      '<table style="width:100%;border-collapse:collapse;margin:1px 0"><tr>',
      `<td style="color:${COLOR_MUTED};width:55%">${escapeHtml(label)}</td>`,
      `<td style="${valueStyle};width:45%">${textHtml(String(value))}</td>`,
      '</tr></table>',
    ].join('');
  }

  /**
   * Returns the whisper target for a player: their quoted display name, or
   * `gm` when no player is given (a message for every GM).
   *
   * Double quotes are stripped so the name is safe inside /w "name".
   *
   * @param {string|null} playerId Roll20 player ID.
   * @returns {string} Whisper target text.
   */
  function whisperTarget(playerId) {
    if (!playerId) {
      return 'gm';
    }
    const player = getObj('player', playerId);
    const raw = player ? player.get('displayname') || playerId : playerId;
    return `"${String(raw).replaceAll('"', '')}"`;
  }

  /**
   * Returns true when a snapshot value is neither null nor undefined.
   *
   * @param {*} value Snapshot value.
   * @returns {boolean} True when value is present.
   */
  function isDefined(value) {
    return value !== null && value !== undefined;
  }

  /**
   * Restores token name, layer, and coordinates from a snapshot.
   *
   * @param {Graphic} token Roll20 Graphic object.
   * @param {object} snapshot Encounter token snapshot.
   * @returns {void}
   */
  function restoreTokenPlacement(token, snapshot) {
    token.set('name', snapshot.name);
    token.set('layer', snapshot.layer);
    token.set('left', snapshot.left);
    token.set('top', snapshot.top);
  }

  /**
   * Restores HP bar value/max from a snapshot when bar mappings match.
   *
   * @param {Graphic} token Roll20 Graphic object.
   * @param {object} snapshot Encounter token snapshot.
   * @param {string} savedHpBar HP bar key recorded in the snapshot.
   * @param {string} currentHpBar Currently configured HP bar key.
   * @returns {void}
   */
  function restoreHpBar(token, snapshot, savedHpBar, currentHpBar) {
    if (savedHpBar !== currentHpBar) {
      return;
    }

    const hpValue = snapshot[`${savedHpBar}_value`];
    const hpMax = snapshot[`${savedHpBar}_max`];
    if (!isDefined(hpValue) || !isDefined(hpMax)) {
      return;
    }

    token.set(`${savedHpBar}_value`, hpValue);
    token.set(`${savedHpBar}_max`, hpMax);
  }

  /**
   * Restores AC bar value from a snapshot when bar mappings match.
   *
   * @param {Graphic} token Roll20 Graphic object.
   * @param {object} snapshot Encounter token snapshot.
   * @param {string} savedAcBar AC bar key recorded in the snapshot.
   * @param {string} currentAcBar Currently configured AC bar key.
   * @returns {void}
   */
  function restoreAcBar(token, snapshot, savedAcBar, currentAcBar) {
    if (savedAcBar === 'none' || savedAcBar !== currentAcBar) {
      return;
    }

    const acValue = snapshot[`${savedAcBar}_value`];
    if (!isDefined(acValue)) {
      return;
    }

    token.set(`${savedAcBar}_value`, acValue);
  }

  // ---------------------------------------------------------------------------
  // Bar snapshot helpers
  //
  // Encounters save/restore only the bars this mod manages (configured HP bar
  // and configured AC bar). Writing to an unmanaged bar — even writing 0 —
  // activates it in the Roll20 token HUD. To prevent that:
  //
  //   • snapshots store null for blank/absent bar values
  //   • loadEncounter skips writing any null or undefined snapshot value
  //   • loadEncounter only touches configured bars, never bar3 (or whichever
  //     bar is not assigned to HP or AC in the current config)
  // ---------------------------------------------------------------------------

  /**
   * Reads a token bar value for snapshotting.
   * Returns null when the bar is blank so that loadEncounter can skip the write.
   *
   * @param {Graphic} token Roll20 Graphic object.
   * @param {string} barName e.g. 'bar1'.
   * @param {string} field 'value' or 'max'.
   * @returns {number|null}
   */
  function snapshotBar(token, barName, field) {
    const result = readBarSafe(token.get(`${barName}_${field}`));
    return result.valid ? result.value : null;
  }

  /**
   * Saves the current state of all tokens on the given page as an encounter template.
   *
   * Only the configured HP bar and AC bar are snapshotted. Unmanaged bars are not
   * stored, so they are never restored on load and therefore never activated.
   *
   * @param {string} name Encounter template name.
   * @param {string} [pageId] Page to snapshot. Defaults to the first GM's current page.
   * @returns {{ saved: boolean, tokenCount: number, name: string }} Result summary.
   */
  function saveEncounter(name, pageId) {
    const resolvedPageId = pageId || getCurrentPageId();
    const allTokens = getTokensOnPage(resolvedPageId);
    const { hpBar, acBar } = getConfig();

    const tokenSnapshots = allTokens.map((token) => {
      const record = getTokenRecord(token.id);

      // Only snapshot the bars this mod manages. null = bar was blank.
      const snapshot = {
        tokenId: token.id,
        name: token.get('name') || '',
        layer: token.get('layer') || 'objects',
        left: token.get('left') || 0,
        top: token.get('top') || 0,
        imgsrc: token.get('imgsrc') || '',
        hpBar,
        acBar,
        [`${hpBar}_value`]: snapshotBar(token, hpBar, 'value'),
        [`${hpBar}_max`]: snapshotBar(token, hpBar, 'max'),
        hpModifier: record?.hpModifier ?? 100,
        acModifier: record?.acModifier ?? 0,
        preset: record?.preset ?? null,
        original: record?.original ?? captureOriginalValues(token),
      };

      if (acBar !== 'none') {
        snapshot[`${acBar}_value`] = snapshotBar(token, acBar, 'value');
      }

      return snapshot;
    });

    const template = {
      name,
      pageId: resolvedPageId,
      savedAt: Date.now(),
      tokens: tokenSnapshots,
    };

    setEncounter(name, template);
    return { saved: true, tokenCount: tokenSnapshots.length, name };
  }

  /**
   * Loads a named encounter template, restoring token positions, layers, and stats.
   *
   * Only tokens that still exist on the page by their original Roll20 ID are restored.
   * Missing tokens are counted in the result but are NOT recreated — encounter load is
   * a state-restore operation, not a token-creation operation.
   *
   * Bar restoration rules:
   *   - Only the bars configured as HP and AC at save time are ever touched.
   *   - Null values (bars that were blank when saved) are not written — writing null
   *     or 0 to a blank bar would activate it and make it visible in the token HUD.
   *   - For snapshots saved with the old format (flat bar1/2/3 keys), only the
   *     configured bars from the current config are restored; others are skipped.
   *
   * @param {string} name Encounter template name.
   * @returns {{ loaded: boolean, restored: number, missing: number, notFound: boolean }} Result summary.
   */
  function loadEncounter(name) {
    const template = getEncounter(name);
    if (!template) {
      return { loaded: false, restored: 0, missing: 0, notFound: true };
    }

    const { hpBar: currentHpBar, acBar: currentAcBar } = getConfig();

    let restored = 0;
    let missing = 0;

    for (const snapshot of template.tokens) {
      const token = getGraphicToken(snapshot.tokenId);
      if (!token) {
        missing++;
        continue;
      }

      // Restore position and layer — these are safe, no bar activation risk.
      restoreTokenPlacement(token, snapshot);

      // Determine which bar names were used as HP/AC at save time.
      // Fall back to current config for snapshots saved before hpBar/acBar were recorded.
      const savedHpBar = snapshot.hpBar || currentHpBar;
      const savedAcBar = snapshot.acBar || currentAcBar;

      // Restore HP bar — value and max are written as an atomic pair.
      // Writing _max without _value (or vice versa) is enough to activate a
      // previously-blank bar in the Roll20 token HUD. Both must be non-null to
      // write either. Only restores when the snapshot used the current HP bar.
      restoreHpBar(token, snapshot, savedHpBar, currentHpBar);

      // Restore AC bar (value only — AC bars have no meaningful max).
      // Skipped when the AC value was null (bar was blank when saved).
      restoreAcBar(token, snapshot, savedAcBar, currentAcBar);

      // Restore the state record.
      const tokenPageId = getTokenPageId(token);
      const record = createTokenRecord(snapshot.tokenId, snapshot.original, tokenPageId);
      record.hpModifier = snapshot.hpModifier;
      record.acModifier = snapshot.acModifier;
      record.preset = snapshot.preset;
      record.lastOperation = `encounter:load:${name}`;
      record.lastModified = Date.now();
      setTokenRecord(snapshot.tokenId, record);

      restored++;
    }

    return { loaded: true, restored, missing, notFound: false, pageId: template.pageId || '' };
  }

  /**
   * Deletes a named encounter template.
   *
   * @param {string} name Encounter template name.
   * @returns {{ deleted: boolean, name: string }} Result summary.
   */
  function deleteEncounterTemplate(name) {
    const deleted = deleteEncounter(name);
    return { deleted, name };
  }

  /**
   * Returns all saved encounter template names.
   *
   * @returns {string[]} Template names sorted alphabetically.
   */
  function listEncounterNames() {
    return getAllEncounters()
      .map((e) => e.name)
      .sort((a, b) => a.localeCompare(b));
  }

  // The Mod's two handouts: the word after the Mod's name, and the English name
  // they had before they were translated.
  const HANDOUTS = {
    panel: { key: 'ui.commandDeck', english: JOURNAL_PANEL_NAME },
    status: { key: 'report.statusHandout', english: JOURNAL_STATUS_NAME },
  };

  // Before version 1.0.2 the Command Deck was called after the Mod alone.
  const OLD_PANEL_NAME = 'Combat Encounter Director';

  /**
   * Names one of the Mod's handouts in a language.
   *
   * @param {'panel'|'status'} kind Which handout.
   * @param {string} [lang] Locale code; the GM's language when left out.
   * @returns {string} Handout name.
   */
  function handoutName(kind, lang = getConfig().language) {
    return `${SCRIPT_NAME} - ${t(HANDOUTS[kind].key, lang)}`;
  }

  /**
   * Lists every name the handout may have: in each language, in English and,
   * for the Command Deck, its name from before version 1.0.2.
   *
   * @param {'panel'|'status'} kind Which handout.
   * @returns {Set<string>} Names.
   */
  function knownNames(kind) {
    const names = new Set([HANDOUTS[kind].english]);
    for (const code of Object.keys(TRANSLATIONS)) {
      names.add(handoutName(kind, code));
    }
    if (kind === 'panel') {
      names.add(OLD_PANEL_NAME);
    }
    return names;
  }

  /**
   * Finds one of the Mod's handouts by its name in the GM's language, or by any
   * name it had before (another language, or English).
   *
   * @param {'panel'|'status'} kind Which handout.
   * @returns {object|undefined} Roll20 handout.
   */
  function findHandout(kind) {
    const current = findObjs({ type: 'handout', name: handoutName(kind) })[0];
    if (current) {
      return current;
    }
    const names = knownNames(kind);
    return findObjs({ type: 'handout' }).find((h) => names.has(h.get('name')));
  }

  /**
   * Gives a handout its name in the GM's language.
   *
   * @param {object} handout Roll20 handout.
   * @param {'panel'|'status'} kind Which handout.
   * @returns {void}
   */
  function nameHandout(handout, kind) {
    const name = handoutName(kind);
    if (handout.get('name') !== name) {
      handout.set('name', name);
    }
  }

  /**
   * Gives the Status handout its name in the GM's language, when it exists.
   *
   * @returns {void}
   */
  function renameStatusHandout() {
    const handout = findHandout('status');
    if (handout) {
      nameHandout(handout, 'status');
    }
  }

  /**
   * Resolves a named party preset to a scaling object.
   *
   * @param {string} presetKey Preset key (e.g. 'standard', 'large').
   * @returns {object|null} Preset object or null when not found.
   */
  function resolvePartyPreset(presetKey) {
    return PARTY_PRESETS[presetKey] || null;
  }

  /**
   * Returns the party preset whose size is nearest to the given party size.
   *
   * @param {number} partySize Number of players.
   * @returns {object} Nearest preset.
   */
  function resolvePartyPresetBySize(partySize) {
    const presets = Object.values(PARTY_PRESETS);
    if (presets.length === 0) {
      return null;
    }

    return presets.reduce((best, preset) => {
      const bestDelta = Math.abs(best.partySize - partySize);
      const thisDelta = Math.abs(preset.partySize - partySize);
      return thisDelta < bestDelta ? preset : best;
    }, presets[0]);
  }

  /**
   * Applies a scaling profile to one token, updating its state record and token bars.
   *
   * @param {Graphic} token Roll20 Graphic object.
   * @param {{ hp: number, ac: number }} profile Scaling values.
   * @param {string} [operation] Description of the operation for the audit log.
   * @returns {object} Updated token record.
   */
  function applyScalingToToken(token, profile, operation) {
    const record = ensureTokenRecord(token);

    record.hpModifier = profile.hp;
    record.acModifier = profile.ac;
    record.lastModified = Date.now();
    record.lastOperation = operation;

    applyHpToToken(token, record);
    applyAcToToken(token, record);

    setTokenRecord(token.id, record);
    return record;
  }

  /**
   * Applies a scaling profile to all selected tokens.
   *
   * @param {object} msg Roll20 chat message.
   * @param {{ hp: number, ac: number }} profile Scaling values.
   * @param {string} [label] Human-readable label for feedback messages.
   * @returns {{ applied: string[], skipped: number }} Result summary.
   */
  function applyScalingToSelected(msg, profile, label) {
    const tokens = getSelectedTokens(msg);
    if (tokens.length === 0) {
      return { applied: [], skipped: 0 };
    }

    const applied = [];
    for (const token of tokens) {
      applyScalingToToken(token, profile, label || 'scale');
      applied.push(getTokenName(token));
    }

    return { applied, skipped: 0 };
  }

  /**
   * Parses and validates a party size integer from a string argument.
   * Rejects partial matches such as "6players".
   *
   * @param {string} raw Raw argument value.
   * @returns {{ valid: boolean, value?: number, message?: string }} Parsed result.
   */
  function parsePartySize(raw) {
    const n = parseStrictInt(raw);
    if (!Number.isFinite(n) || n < 1 || n > 30) {
      return {
        valid: false,
        message: `Party size must be a number between 1 and 30 (got "${raw}").`,
      };
    }
    return { valid: true, value: n };
  }

  /**
   * Parses and validates an HP percentage from a string argument.
   * A trailing '%' is stripped before parsing. Rejects partial matches.
   *
   * @param {string} raw Raw argument value (e.g. '150' or '150%').
   * @returns {{ valid: boolean, value?: number, message?: string }} Parsed result.
   */
  function parseHpPercent(raw) {
    const cleaned = String(raw)
      .replace(/^(\d+)%$/, '$1')
      .trim();
    const n = parseStrictInt(cleaned);
    if (!Number.isFinite(n) || n < 1 || n > 1000) {
      return {
        valid: false,
        message: `HP percentage must be between 1 and 1000 (got "${raw}"). Example: 150`,
      };
    }
    return { valid: true, value: n };
  }

  /**
   * Parses and validates an AC modifier from a string argument.
   * A leading '+' is stripped before parsing. Rejects partial matches.
   *
   * @param {string} raw Raw argument value (e.g. '+2', '-1', '0').
   * @returns {{ valid: boolean, value?: number, message?: string }} Parsed result.
   */
  function parseAcModifier(raw) {
    const cleaned = String(raw).replace(/^\+/, '').trim();
    const n = parseStrictInt(cleaned);
    if (!Number.isFinite(n) || n < -10 || n > 10) {
      return {
        valid: false,
        message: `AC modifier must be between -10 and +10 (got "${raw}"). Example: +2`,
      };
    }
    return { valid: true, value: n };
  }

  /**
   * Returns true when the given string is a valid party preset key.
   *
   * @param {string} key Preset key to test.
   * @returns {boolean} True when valid.
   */
  function isValidPartyPreset(key) {
    return VALID_PARTY_PRESETS.has(key);
  }

  // ---------------------------------------------------------------------------
  // Style constants shared across journal sections
  // ---------------------------------------------------------------------------

  // Every language-code button in the Config section has one width, so the
  // buttons form a straight column (Blood and Honor's Help handout pattern).
  const LOCALE_BUTTON_LAYOUT =
    'display:block;width:6em;box-sizing:border-box;text-align:center;margin:0;white-space:nowrap';

  /**
   * Lays Command Deck buttons out in equal columns, sized for the handout's width.
   *
   * @param {Array<object|null|undefined>} buttons Buttons from button().
   * @param {number} [columns=2] Buttons per row.
   * @returns {string} HTML table.
   */
  function deckGrid(buttons, columns = 2) {
    return buildButtonGrid(buttons, columns, HANDOUT_BODY_PX);
  }

  // Each section is headed like a chat card's title bar
  const SECTION_HEADER = [
    `background:${COLOR_HEADER_BG}`,
    `color:${COLOR_HEADER_TEXT}`,
    'padding:3px 8px',
    `border-bottom:2px solid ${COLOR_ACCENT}`,
    'font-variant:small-caps',
    'font-weight:bold',
    'text-align:center',
    'letter-spacing:0.05em',
    'margin:8px 0 3px 0',
  ].join(';');

  const SECTION_BODY = 'padding:2px 4px 4px 4px';

  // The Languages table's Code column: one width, so every code button is the same size.
  const LANGUAGE_CODE_WIDTH = '6em';

  const SECTION_DESC_STYLE = [
    `color:${COLOR_MUTED}`,
    'font-size:0.8em',
    'padding:1px 6px 5px 6px',
    'line-height:1.4',
  ].join(';');

  const DIVIDER = `<hr style="border:none;border-top:1px solid ${COLOR_BORDER};margin:4px 0">`;

  /**
   * Builds the small muted label above a group of buttons.
   *
   * @param {string} text Label text (escaped).
   * @returns {string} HTML div string.
   */
  function groupLabel(text) {
    return `<div style="color:${COLOR_MUTED};font-size:0.8em;margin-top:3px">${escapeHtml(text)}</div>`;
  }

  /**
   * Builds a section header div.
   *
   * @param {string} title Section title.
   * @returns {string} HTML div string.
   */
  function section(title) {
    return `<div style="${SECTION_HEADER}">${escapeHtml(title)}</div>`;
  }

  /**
   * Builds a section description paragraph — shown directly beneath the section
   * heading and above the first row of buttons.
   *
   * @param {string} text Description text (plain, will be escaped).
   * @returns {string} HTML div string.
   */
  function desc(text) {
    return `<div style="${SECTION_DESC_STYLE}">${escapeHtml(text)}</div>`;
  }

  // ---------------------------------------------------------------------------
  // Deck tab bar
  // ---------------------------------------------------------------------------

  /**
   * Returns the i18n label for a deck view key.
   *
   * @param {string} key Deck view key.
   * @param {string} lang Locale code.
   * @returns {string} Translated label.
   */
  function deckViewLabel(key, lang) {
    const map = {
      all: t('ui.deckViewAll', lang),
      scaling: t('ui.deckViewScaling', lang),
      positioning: t('ui.deckViewPositioning', lang),
      admin: t('ui.deckViewAdmin', lang),
    };
    return map[key] || DECK_VIEWS[key]?.label || key;
  }

  /**
   * Builds the pseudo-tab row shown at the top of every Command Deck view.
   * The active tab has the primary colour; every tab is the same size.
   *
   * @param {string} activeView Currently active deck view key.
   * @param {string} lang Locale code.
   * @returns {string} HTML string.
   */
  function buildDeckTabs(activeView, lang) {
    const tabs = DECK_VIEW_KEYS.map((key) => {
      const label = deckViewLabel(key, lang);
      return button(label, `${COMMAND} deck ${key}`, { primary: key === activeView });
    });
    return `<div style="padding:4px 4px 2px 4px">${deckGrid(tabs, tabs.length)}</div>`;
  }

  // ---------------------------------------------------------------------------
  // Section renderers
  // ---------------------------------------------------------------------------

  /**
   * Builds the quick-actions section with preset scaling and boss buttons.
   *
   * @param {string} lang Locale code.
   * @returns {string} HTML string.
   */
  function buildQuickActionsSection(lang) {
    const partyPresetButtons = Object.entries(PARTY_PRESETS).map(([key, preset]) =>
      button(presetName(preset, lang), `${COMMAND} scale preset ${key}`, { primary: true })
    );
    const bossPresetButtons = Object.entries(BOSS_PRESETS).map(([key, preset]) =>
      button(presetName(preset, lang), `${COMMAND} boss ${key}`, { primary: true })
    );

    return [
      section(t('ui.quickActions', lang)),
      desc(t('ui.quickActionsDesc', lang)),
      `<div style="${SECTION_BODY}">`,
      deckGrid(partyPresetButtons, 2),
      deckGrid(bossPresetButtons, 4),
      '</div>',
    ].join('');
  }

  /**
   * Builds the party scaling section with preset and party-size controls.
   *
   * @param {string} lang Locale code.
   * @returns {string} HTML string.
   */
  function buildPartyScalingSection(lang) {
    const presetButtons = Object.entries(PARTY_PRESETS).map(([key, preset]) =>
      button(presetName(preset, lang), `${COMMAND} scale preset ${key}`, { primary: true })
    );
    const sizeButtons = [1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20].map((size) =>
      button(String(size), `${COMMAND} scale party ${size}`)
    );

    return [
      section(t('ui.partyScaling', lang)),
      desc(t('ui.partyScalingDesc', lang)),
      `<div style="${SECTION_BODY}">`,
      deckGrid(presetButtons, 2),
      groupLabel(t('ui.partySizeLabel', lang)),
      deckGrid(sizeButtons, 6),
      '</div>',
    ].join('');
  }

  /**
   * Builds the custom scaling section for HP/AC adjustments.
   *
   * @param {string} lang Locale code.
   * @returns {string} HTML string.
   */
  function buildCustomScalingSection(lang) {
    const hpButtons = [25, 50, 75, 100, 125, 150, 175, 200, 300].map((pct) =>
      button(`${pct}%`, `${COMMAND} scale hp ${pct}`, { primary: pct !== 100 })
    );
    const acButtons = [-3, -2, -1, 0, 1, 2, 3, 4, 5].map((mod) => {
      const label = mod >= 0 ? `+${mod}` : String(mod);
      return button(label, `${COMMAND} scale ac ${mod}`, { primary: mod !== 0 });
    });

    return [
      section(t('ui.customScaling', lang)),
      desc(t('ui.customScalingDesc', lang)),
      `<div style="${SECTION_BODY}">`,
      groupLabel(t('ui.hpPercentLabel', lang)),
      deckGrid(hpButtons, 3),
      groupLabel(t('ui.acModLabel', lang)),
      deckGrid(acButtons, 3),
      '</div>',
    ].join('');
  }

  /**
   * Builds the boss tools section.
   *
   * @param {string} lang Locale code.
   * @returns {string} HTML string.
   */
  function buildBossToolsSection(lang) {
    const bossButtons = Object.entries(BOSS_PRESETS).map(([key, preset]) =>
      button(presetName(preset, lang), `${COMMAND} boss ${key}`, { primary: true })
    );

    return [
      section(t('ui.bossTools', lang)),
      desc(t('ui.bossToolsDesc', lang)),
      `<div style="${SECTION_BODY}">`,
      deckGrid(bossButtons, 4),
      `<div style="color:${COLOR_MUTED};font-size:0.75em;margin-top:2px">${escapeHtml(t('ui.bossPresetHint', lang))}</div>`,
      '</div>',
    ].join('');
  }

  /**
   * Builds reinforcement controls for duplication and numbering.
   *
   * @param {string} lang Locale code.
   * @returns {string} HTML string.
   */
  function buildReinforcementsSection(lang) {
    const duplicateButtons = DUPLICATE_OPTIONS.map((count) =>
      button(`×${count}`, `${COMMAND} reinforce duplicate ${count}`, { primary: true })
    );
    const customDuplicateButton = button(
      t('ui.customDuplicate', lang),
      `${COMMAND} reinforce duplicate ?{Copies|3}`,
      { primary: true }
    );
    const autoNumberButton = button(t('ui.autoNumber', lang), `${COMMAND} reinforce enumerate`);

    return [
      section(t('ui.reinforcements', lang)),
      desc(t('ui.reinforcementsDesc', lang)),
      `<div style="${SECTION_BODY}">`,
      groupLabel(t('ui.duplicateSelected', lang)),
      deckGrid(duplicateButtons, 4),
      deckGrid([customDuplicateButton, autoNumberButton], 2),
      '</div>',
    ].join('');
  }

  /**
   * Builds layer and visibility controls.
   *
   * @param {string} lang Locale code.
   * @returns {string} HTML string.
   */
  function buildLayerVisibilitySection(lang) {
    const layerButtons = [
      button(t('ui.tokenLayer', lang), `${COMMAND} layer token`, { primary: true }),
      button(t('ui.gmLayer', lang), `${COMMAND} layer gm`, { primary: true }),
      button(t('ui.mapLayer', lang), `${COMMAND} layer map`, { primary: true }),
    ];
    const visibilityButtons = [
      button(t('ui.hideSelected', lang), `${COMMAND} hide`, { primary: true }),
      button(t('ui.revealSelected', lang), `${COMMAND} reveal`, { primary: true }),
    ];

    return [
      section(t('ui.layerVisibility', lang)),
      desc(t('ui.layerVisibilityDesc', lang)),
      `<div style="${SECTION_BODY}">`,
      groupLabel(t('ui.moveToLayer', lang)),
      deckGrid(layerButtons, 3),
      deckGrid(visibilityButtons, 2),
      '</div>',
    ].join('');
  }

  /**
   * Builds position save/restore controls.
   *
   * @param {string} lang Locale code.
   * @returns {string} HTML string.
   */
  function buildPositionSavingSection(lang) {
    return [
      section(t('ui.positionSaving', lang)),
      desc(t('ui.positionSavingDesc', lang)),
      `<div style="${SECTION_BODY}">`,
      deckGrid([
        button(t('ui.savePositions', lang), `${COMMAND} position save`),
        button(t('ui.restorePositions', lang), `${COMMAND} position restore`),
      ]),
      '</div>',
    ].join('');
  }

  /**
   * Builds encounter template controls.
   *
   * @param {string} lang Locale code.
   * @returns {string} HTML string.
   */
  function buildEncounterTemplatesSection(lang) {
    return [
      section(t('ui.encounterTemplates', lang)),
      desc(t('ui.encounterTemplatesDesc', lang)),
      `<div style="${SECTION_BODY}">`,
      deckGrid([
        button(
          t('ui.saveEncounter', lang),
          `${COMMAND} encounter save ?{${t('ui.encounterTemplates', lang)}|my-encounter}`,
          { primary: true }
        ),
        button(
          t('ui.loadEncounter', lang),
          `${COMMAND} encounter load ?{${t('ui.encounterTemplates', lang)}}`,
          { primary: true }
        ),
        button(
          t('ui.deleteEncounter', lang),
          `${COMMAND} encounter delete ?{${t('ui.encounterTemplates', lang)}}`
        ),
        button(t('ui.listEncounters', lang), `${COMMAND} encounter list`),
      ]),
      '</div>',
    ].join('');
  }

  /**
   * Builds reset and recovery controls.
   *
   * @param {string} lang Locale code.
   * @returns {string} HTML string.
   */
  function buildResetRecoverySection(lang) {
    return [
      section(t('ui.resetRecovery', lang)),
      desc(t('ui.resetRecoveryDesc', lang)),
      `<div style="${SECTION_BODY}">`,
      deckGrid([
        button(t('ui.resetSelected', lang), `${COMMAND} reset selected`, { primary: true }),
        button(t('ui.resetPage', lang), `${COMMAND} reset page`, { primary: true }),
        button(t('ui.resetAll', lang), `${COMMAND} reset all`, { primary: true }),
        // Shown only when the Blood and Honor Mod is installed
        bloodInstalled() ? button(t('labels.clearBlood', lang), `${COMMAND} blood clear page`) : '',
      ]),
      '</div>',
    ].join('');
  }

  /**
   * Builds reporting controls.
   *
   * @param {string} lang Locale code.
   * @returns {string} HTML string.
   */
  function buildReportingSection(lang) {
    return [
      section(t('ui.reporting', lang)),
      desc(t('ui.reportingDesc', lang)),
      `<div style="${SECTION_BODY}">`,
      deckGrid([
        button(t('ui.refreshReport', lang), `${COMMAND} report refresh`, { primary: true }),
        button(t('ui.selectedReport', lang), `${COMMAND} report selected`),
        button(t('ui.changedReport', lang), `${COMMAND} report changed`),
        button(t('ui.clearReport', lang), `${COMMAND} report clear`),
      ]),
      '</div>',
    ].join('');
  }

  /**
   * Builds configuration controls for HP/AC bars.
   *
   * @param {string} lang Locale code.
   * @returns {string} HTML string.
   */
  function buildConfigSection(lang) {
    const hpBarButtons = [
      button('Bar 1', `${COMMAND} config hp-bar bar1`),
      button('Bar 2', `${COMMAND} config hp-bar bar2`),
      button('Bar 3', `${COMMAND} config hp-bar bar3`),
    ];
    const acBarButtons = [
      button('Bar 1', `${COMMAND} config ac-bar bar1`),
      button('Bar 2', `${COMMAND} config ac-bar bar2`),
      button('Bar 3', `${COMMAND} config ac-bar bar3`),
      button(t('ui.disableAc', lang), `${COMMAND} config ac-bar none`),
    ];
    // One button opens a drop-down of every language; the list below it shows what is available
    const languageQuery = LOCALE_DEFINITIONS.map((l) => `${l.nativeName || l.name},${l.code}`).join(
      '|'
    );
    // The same table as the other MidNite Shadow mods: Code (flag and code), Language, Native
    // name. The code is a button that switches to that language; the one in use is bold and
    // has the primary button colour.
    const languageTable = buildTable(
      [t('ui.languageCode', lang), t('ui.languageName', lang), t('ui.languageNative', lang)],
      LOCALE_DEFINITIONS.map((l) => {
        const bold = (html) => (l.code === lang ? `<b>${html}</b>` : html);
        return [
          buildLocaleButton(l, lang),
          bold(textHtml(l.name)),
          bold(textHtml(l.nativeName || l.name)),
        ];
      }),
      [LANGUAGE_CODE_WIDTH]
    );
    const ready = getConfig().showReadyMessage;

    return [
      section(t('ui.config', lang)),
      desc(t('ui.configDesc', lang)),
      `<div style="${SECTION_BODY}">`,
      groupLabel(t('labels.hpBar', lang)),
      deckGrid(hpBarButtons, 4),
      groupLabel(t('labels.acBar', lang)),
      deckGrid(acBarButtons, 4),
      groupLabel(t('labels.language', lang)),
      deckGrid(
        [
          button(
            `${t('labels.language', lang)} (${LOCALE_DEFINITIONS.length})`,
            `${COMMAND} config language ?{${t('labels.language', lang)}|${languageQuery}}`
          ),
        ],
        1
      ),
      ...(bloodInstalled()
        ? [
            `<div style="color:${COLOR_MUTED};font-size:0.8em;margin-top:3px">${escapeHtml(t('labels.clearBlood', lang))}: <b>${escapeHtml(t('ui.clearBlood_' + getConfig().clearBlood, lang))}</b></div>`,
            deckGrid(
              VALID_CLEAR_BLOOD.map((mode) =>
                button(t('ui.clearBlood_' + mode, lang), `${COMMAND} config clear-blood ${mode}`)
              ),
              3
            ),
            `<div style="font-size:0.8em">${escapeHtml(t('ui.clearBloodDesc', lang))}</div>`,
          ]
        : []),
      `<div style="color:${COLOR_MUTED};font-size:0.8em;margin-top:3px">${escapeHtml(t('labels.showReadyMessage', lang))}: <b>${escapeHtml(ready ? t('ui.on', lang) : t('ui.off', lang))}</b></div>`,
      deckGrid([
        button(t('ui.on', lang), `${COMMAND} config ready-message on`, { primary: !ready }),
        button(t('ui.off', lang), `${COMMAND} config ready-message off`, { primary: ready }),
      ]),
      `<div style="font-size:0.8em">${escapeHtml(t('ui.showReadyMessageDesc', lang))}</div>`,
      `<div style="font-size:0.8em;margin-top:4px">${escapeHtml(t('ui.languageSwitch', lang))}</div>`,
      `<div style="margin-top:2px">${languageTable}</div>`,
      '</div>',
    ].join('');
  }

  /**
   * Builds the first cell of a Languages-table row: the flag and code as a
   * button that switches to that language (house pattern). The language in use
   * has the primary style, the others the secondary one.
   *
   * @param {object} locale Locale metadata.
   * @param {string} current Locale in use.
   * @returns {string} HTML anchor.
   */
  function buildLocaleButton(locale, current) {
    const style = locale.code === current ? BUTTON_STYLE : BUTTON_SECONDARY_STYLE;
    const command = `${COMMAND} config language ${locale.code}`;
    const layout = style.replace(BUTTON_INLINE_LAYOUT, LOCALE_BUTTON_LAYOUT);
    // The flag comes before the code, or it would cover it in right-to-left text
    const direction = isRtl(current) ? ';direction:ltr' : '';
    return `<a href="${escapeHtml(command)}" style="${layout}${direction}">${buildLocaleFlag(locale)}${escapeHtml(locale.code)}</a>`;
  }

  /**
   * Builds a Twemoji asset URL for a locale flag.
   *
   * @param {string} flag Unicode regional-indicator flag.
   * @returns {string} SVG asset URL or an empty string.
   */
  function flagAssetUrl(flag) {
    const codepoints = Array.from(String(flag || '').trim())
      .map((character) => character.codePointAt(0).toString(16))
      .join('-');
    return codepoints
      ? `https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/${codepoints}.svg`
      : '';
  }

  /**
   * Builds a flag image for a locale. An image is used because Roll20 on Windows
   * shows emoji flags as letter pairs.
   *
   * @param {object} locale Locale metadata.
   * @returns {string} Trusted locale flag HTML.
   */
  function buildLocaleFlag(locale) {
    const label = escapeHtml(locale.flagLabel || locale.name);
    const url = flagAssetUrl(locale.flag);
    if (!url) {
      return '';
    }
    return `<img src="${escapeHtml(url)}" alt="${label}" title="${label}" style="width:1.1em;height:1.1em;vertical-align:-0.15em;margin-right:4px;" />`;
  }

  /**
   * Builds help and journal-maintenance controls.
   *
   * @param {string} lang Locale code.
   * @returns {string} HTML string.
   */
  function buildHelpSection(lang) {
    return [
      section(t('ui.help', lang)),
      desc(t('ui.helpDesc', lang)),
      `<div style="${SECTION_BODY}">`,
      deckGrid([
        button(t('ui.help', lang), `${COMMAND} help`),
        button(t('ui.rebuildJournals', lang), `${COMMAND} journal rebuild`),
      ]),
      '</div>',
    ].join('');
  }

  // ---------------------------------------------------------------------------
  // Preset reference
  // ---------------------------------------------------------------------------

  // The example monster in the preset tables. Every result below is a whole number,
  // so the tables show exactly what the presets write to a token.
  const EXAMPLE_HP = 40;
  const EXAMPLE_AC = 15;

  /**
   * Formats an AC modifier with its sign, using a true minus sign.
   *
   * @param {number} mod AC modifier.
   * @returns {string} Signed modifier, e.g. '+2', '0' or '−1'.
   */
  function signed(mod) {
    if (mod > 0) return `+${mod}`;
    if (mod < 0) return `−${Math.abs(mod)}`;
    return '0';
  }

  /**
   * Returns the party sizes that `!ced scale party <size>` maps to each party preset.
   *
   * @returns {Map<object, string>} Preset → size range, e.g. '6–8'.
   */
  function partySizeRanges() {
    const sizes = new Map();
    for (let size = 1; size <= 30; size += 1) {
      const preset = resolvePartyPresetBySize(size);
      const range = sizes.get(preset) || [size, size];
      range[1] = size;
      sizes.set(preset, range);
    }
    return new Map(
      [...sizes].map(([preset, [from, to]]) => [preset, from === to ? `${from}` : `${from}–${to}`])
    );
  }

  /**
   * Builds the Changes and Example cells for one preset. HP follows the same rounding as
   * scaling (nearest whole number, at least 1).
   *
   * @param {object} preset Party or boss preset.
   * @param {string} lang Locale code.
   * @returns {string[]} The two cells, as trusted HTML.
   */
  function presetCells(preset, lang) {
    const hpLabel = escapeHtml(t('labels.hp', lang));
    const acLabel = escapeHtml(t('labels.ac', lang));
    const setHp = preset.hpMode === 'set';
    const hpChange = setHp
      ? escapeHtml(t('ui.presetHpSet', lang, { hp: preset.hp }))
      : `${preset.hp}%`;
    const newHp = setHp ? preset.hp : roundAtLeastOne((EXAMPLE_HP * preset.hp) / 100);
    const lines = (rows) => rows.join('<br>');
    const change = (from, to) => textHtml(`${from} → ${to}`);
    return [
      lines([`${hpLabel} ${hpChange}`, `${acLabel} ${textHtml(signed(preset.ac))}`]),
      lines([
        `${hpLabel} ${change(EXAMPLE_HP, newHp)}`,
        `${acLabel} ${change(EXAMPLE_AC, EXAMPLE_AC + preset.ac)}`,
      ]),
    ];
  }

  /**
   * Builds the reference tables of every party and boss preset, with worked examples.
   *
   * @param {string} lang Locale code.
   * @returns {string} HTML string.
   */
  function buildPresetReferenceSection(lang) {
    const sizes = partySizeRanges();
    const subheading = (text) =>
      `<div style="color:${COLOR_MUTED};font-size:0.8em;margin:4px 0 2px 0">${escapeHtml(text)}</div>`;
    const partyTable = buildTable(
      [
        t('labels.preset', lang),
        t('ui.presetPlayers', lang),
        t('ui.presetChanges', lang),
        t('ui.presetExample', lang),
      ],
      Object.values(PARTY_PRESETS).map((preset) => [
        textHtml(presetName(preset, lang)),
        textHtml(sizes.get(preset) || ''),
        ...presetCells(preset, lang),
      ])
    );
    const bossTable = buildTable(
      [t('labels.preset', lang), t('ui.presetChanges', lang), t('ui.presetExample', lang)],
      Object.values(BOSS_PRESETS).map((preset) => [
        textHtml(presetName(preset, lang)),
        ...presetCells(preset, lang),
      ])
    );

    return [
      section(t('ui.presetReference', lang)),
      desc(t('ui.presetReferenceDesc', lang, { hp: EXAMPLE_HP, ac: EXAMPLE_AC })),
      `<div style="${SECTION_BODY}">`,
      subheading(t('ui.partyPresets', lang)),
      partyTable,
      subheading(t('ui.bossPresets', lang)),
      bossTable,
      '</div>',
    ].join('');
  }

  // ---------------------------------------------------------------------------
  // Section registry — maps section keys to renderer functions
  // ---------------------------------------------------------------------------

  const SECTION_RENDERERS = {
    quickActions: buildQuickActionsSection,
    partyScaling: buildPartyScalingSection,
    customScaling: buildCustomScalingSection,
    bossTools: buildBossToolsSection,
    reinforcements: buildReinforcementsSection,
    layerVisibility: buildLayerVisibilitySection,
    positionSaving: buildPositionSavingSection,
    encounterTemplates: buildEncounterTemplatesSection,
    resetRecovery: buildResetRecoverySection,
    reporting: buildReportingSection,
    config: buildConfigSection,
    help: buildHelpSection,
    presetReference: buildPresetReferenceSection,
  };

  const DECK_VIEW_SECTIONS = {
    all: [
      'quickActions',
      'partyScaling',
      'customScaling',
      'bossTools',
      'reinforcements',
      'layerVisibility',
      'positionSaving',
      'encounterTemplates',
      'resetRecovery',
      'reporting',
      'config',
      'help',
      'presetReference',
    ],
    scaling: ['quickActions', 'partyScaling', 'customScaling', 'bossTools', 'presetReference'],
    positioning: ['reinforcements', 'layerVisibility', 'positionSaving', 'encounterTemplates'],
    admin: ['resetRecovery', 'reporting', 'config', 'help'],
  };

  // ---------------------------------------------------------------------------
  // Command Deck builder
  // ---------------------------------------------------------------------------

  /**
   * Builds the header block for the Command Deck.
   *
   * @param {string} activeView Currently active deck view key.
   * @param {string} lang Locale code.
   * @returns {string} HTML string.
   */
  function buildDeckHeader(activeView, lang) {
    const viewLabel = deckViewLabel(activeView, lang);
    return [
      `<div style="font-size:0.75em;color:${COLOR_MUTED};text-align:${endSide()}">`,
      `${escapeHtml(t('ui.deckViewLabel', lang))} ${escapeHtml(viewLabel)}`,
      '</div>',
    ].join('');
  }

  /**
   * Builds the full HTML for the Command Deck journal in the given view.
   *
   * @param {string} [view] Deck view key. Defaults to DEFAULT_DECK_VIEW.
   * @returns {string} HTML string.
   */
  function buildCommandDeck(view = DEFAULT_DECK_VIEW) {
    const lang = getConfig().language;
    const activeView = DECK_VIEW_KEYS.includes(view) ? view : DEFAULT_DECK_VIEW;
    const sectionKeys = DECK_VIEW_SECTIONS[activeView];

    const sectionHtml = sectionKeys
      .map((key, i) => {
        const renderer = SECTION_RENDERERS[key];
        if (!renderer) return '';
        const html = renderer(lang);
        // Add a divider between sections (not after the last one)
        return i < sectionKeys.length - 1 ? html + DIVIDER : html;
      })
      .join('');

    // The deck is one chat card: the same frame, title bar and buttons as CED's chat replies
    return buildHandoutCard(
      `${SCRIPT_NAME} v${SCRIPT_VERSION}`,
      [buildDeckHeader(activeView, lang), buildDeckTabs(activeView, lang), sectionHtml].join('')
    );
  }

  // ---------------------------------------------------------------------------
  // Journal installation
  // ---------------------------------------------------------------------------

  /**
   * Creates or updates the Command Deck handout, named in the GM's language.
   * Finds it under any name it had before: English, another language or the
   * Mod's name alone.
   *
   * @param {string} [view] Deck view to render. Defaults to DEFAULT_DECK_VIEW.
   * @returns {void}
   */
  function installControlPanelHandout(view = DEFAULT_DECK_VIEW) {
    const html = buildCommandDeck(view);
    const existing = findHandout('panel');
    if (existing) {
      nameHandout(existing, 'panel');
      existing.set('notes', html);
      ensureHandoutIcon(existing);
    } else {
      createObj('handout', { name: handoutName('panel'), notes: html, avatar: HANDOUT_ICON });
    }
  }

  /**
   * Creates or clears the status journal handout with placeholder content.
   *
   * @returns {void}
   */
  function installStatusHandout() {
    const lang = getConfig().language;
    const command = `<strong>${COMMAND} report refresh</strong>`;
    const placeholder = buildHandoutCard(
      t('report.summary', lang),
      `<div style="color:${COLOR_MUTED};font-style:italic">${keepLtr(escapeHtml(t('report.placeholder', lang)).replace('{command}', command), lang)}</div>`
    );
    const existing = findHandout('status');
    if (existing) {
      nameHandout(existing, 'status');
      ensureHandoutIcon(existing);
    } else {
      createObj('handout', {
        name: handoutName('status'),
        notes: placeholder,
        avatar: HANDOUT_ICON,
      });
    }
  }

  // ---------------------------------------------------------------------------
  // HTML builders for the status journal
  // ---------------------------------------------------------------------------

  // The report is built from the same cards and tables as the chat replies (chat.js)
  const RESET = TABLE_RESET;
  const TR_STYLE = RESET;
  const SUMMARY_TD_LABEL_STYLE = `${RESET};padding:1px 0;color:${COLOR_MUTED}`;
  const SUMMARY_TD_VALUE_STYLE = `${RESET};padding:1px 0;color:${COLOR_TEXT};font-weight:bold`;
  const TD_BASE = TD_BASE_STYLE;
  const TD_STYLE = `${TD_BASE};color:${COLOR_TEXT};font-weight:bold`;
  const TD_CHANGED_STYLE = `${TD_BASE};color:${COLOR_CHANGED};font-weight:bold`;
  const TD_MUTED_STYLE = `${TD_BASE};color:${COLOR_MUTED}`;
  const CARD_GAP = '<div style="height:8px"></div>';

  /**
   * Returns a human-readable layer name using the active locale.
   *
   * @param {string} layer Roll20 layer identifier.
   * @param {string} lang Locale code.
   * @returns {string} Display name.
   */
  function layerLabel(layer, lang) {
    switch (layer) {
      case LAYER_TOKEN:
        return t('ui.tokenLayer', lang);
      case LAYER_GM:
        return t('ui.gmLayer', lang);
      case LAYER_MAP:
        return t('ui.mapLayer', lang);
      default:
        return layer || '—';
    }
  }

  /**
   * Names a token's boss preset in the GM's language. A record saved under a
   * preset this version doesn't know shows its stored word.
   *
   * @param {string} key Preset key saved on the token's record.
   * @param {string} lang Locale code.
   * @returns {string} Preset name.
   */
  function bossPresetLabel(key, lang) {
    return Object.hasOwn(BOSS_PRESETS, key) ? presetName(BOSS_PRESETS[key], lang) : key;
  }

  /**
   * Builds an HTML table row for a single tracked token.
   *
   * @param {object} record Token state record.
   * @param {Graphic|null} token Live token object (or null if deleted).
   * @param {string} lang Locale code.
   * @returns {string} HTML tr string.
   */
  function buildTokenRow(record, token, lang) {
    const name = token ? textHtml(getTokenName(token)) : `<em style="color:${COLOR_MUTED}">—</em>`;
    const layer = token
      ? layerLabel(token.get('layer'), lang)
      : `<em style="color:${COLOR_MUTED}">${textHtml(t('report.deleted', lang))}</em>`;

    const hpChanged = record.hpModifier !== 100;
    const acChanged = record.acModifier !== 0;

    // Minions are flagged with -999: their hit points are set to 1, not scaled
    const hpText = record.hpModifier === -999 ? '= 1' : formatPct(record.hpModifier);
    const hpCell = hpChanged
      ? `<td style="${TD_CHANGED_STYLE}">${textHtml(hpText)}</td>`
      : `<td style="${TD_MUTED_STYLE}">—</td>`;

    const acCell = acChanged
      ? `<td style="${TD_CHANGED_STYLE}">${textHtml(formatMod(record.acModifier))}</td>`
      : `<td style="${TD_MUTED_STYLE}">—</td>`;

    const presetCell = record.preset
      ? `<td style="${TD_CHANGED_STYLE}">${textHtml(bossPresetLabel(record.preset, lang))}</td>`
      : `<td style="${TD_MUTED_STYLE}">—</td>`;

    return [
      `<tr style="${TR_STYLE}">`,
      `<td style="${TD_STYLE}">${name}</td>`,
      `<td style="${TD_MUTED_STYLE}">${token ? escapeHtml(layer) : layer}</td>`,
      hpCell,
      acCell,
      presetCell,
      '</tr>',
    ].join('');
  }

  /**
   * Builds the full HTML content for the status journal handout.
   *
   * @param {object[]} records Token records to include in the report.
   * @param {{ pageId: string, generatedAt: number, totalOnPage: number }} meta Report metadata.
   * @returns {string} HTML string suitable for a Roll20 handout.
   */
  function buildStatusReportHtml(records, meta) {
    const lang = getConfig().language;

    const trackedCount = records.length;
    const changedCount = records.filter(
      (r) => r.hpModifier !== 100 || r.acModifier !== 0 || r.preset
    ).length;
    const hiddenCount = records.filter((r) => {
      const token = getGraphicToken(r.tokenId);
      return token?.get('layer') === LAYER_GM;
    }).length;
    const bossCount = records.filter((r) => ['boss', 'legendary'].includes(r.preset)).length;
    const minionCount = records.filter((r) => r.preset === 'minion').length;

    const summaryHtml = buildHandoutCard(
      t('report.summary', lang),
      [
        `<table style="${TABLE_STYLE}">`,
        buildSummaryRow(t('report.generated', lang), formatTimestamp(meta.generatedAt)),
        buildSummaryRow(t('report.tokensOnPage', lang), String(meta.totalOnPage)),
        buildSummaryRow(t('report.trackedTokens', lang), String(trackedCount)),
        buildSummaryRow(t('report.changed', lang), String(changedCount), COLOR_CHANGED),
        buildSummaryRow(t('report.hiddenGm', lang), String(hiddenCount)),
        buildSummaryRow(t('report.bossesLegendary', lang), String(bossCount)),
        buildSummaryRow(t('report.minions', lang), String(minionCount)),
        '</table>',
      ].join('')
    );

    if (records.length === 0) {
      return (
        summaryHtml +
        CARD_GAP +
        buildHandoutCard(
          t('report.trackedTokens', lang),
          `<div style="color:${COLOR_MUTED};font-style:italic">${escapeHtml(t('report.noTrackedTokens', lang))}</div>`
        )
      );
    }

    const tableHtml = [
      `<table style="${TABLE_STYLE}">`,
      `<thead><tr style="${TR_STYLE}">`,
      `<th style="${headingStyle()}">${escapeHtml(t('report.tokenCol', lang))}</th>`,
      `<th style="${headingStyle()}">${escapeHtml(t('report.layerCol', lang))}</th>`,
      `<th style="${headingStyle()}">${escapeHtml(t('report.hpCol', lang))}</th>`,
      `<th style="${headingStyle()}">${escapeHtml(t('report.acCol', lang))}</th>`,
      `<th style="${headingStyle()}">${escapeHtml(t('report.presetCol', lang))}</th>`,
      '</tr></thead>',
      '<tbody>',
      ...records.map((record) => buildTokenRow(record, getGraphicToken(record.tokenId), lang)),
      '</tbody>',
      '</table>',
    ].join('');

    return summaryHtml + CARD_GAP + buildHandoutCard(t('report.trackedTokens', lang), tableHtml);
  }

  /**
   * Builds a summary key-value row.
   *
   * @param {string} label Key label.
   * @param {string} value Value string.
   * @param {string} [valueColor] Optional color override for the value.
   * @returns {string} HTML string.
   */
  function buildSummaryRow(label, value, valueColor) {
    const style = `${SUMMARY_TD_VALUE_STYLE};text-align:${endSide()}`;
    const valStyle = valueColor ? `${style};color:${valueColor}` : style;
    return [
      `<tr style="${TR_STYLE}">`,
      `<td style="${SUMMARY_TD_LABEL_STYLE}">${escapeHtml(label)}</td>`,
      `<td style="${valStyle}">${textHtml(value)}</td>`,
      '</tr>',
    ].join('');
  }

  /**
   * Writes or updates the Combat Encounter Director Status handout.
   *
   * @param {string} content HTML content to write into the handout notes.
   * @returns {void}
   */
  function updateStatusHandout(content) {
    const existing = findHandout('status');
    if (existing) {
      nameHandout(existing, 'status');
      existing.set('notes', content);
      ensureHandoutIcon(existing);
    } else {
      createObj('handout', {
        name: handoutName('status'),
        notes: content,
        avatar: HANDOUT_ICON,
      });
    }
  }

  /**
   * Generates and writes a status report for all tracked tokens on a page.
   *
   * @param {string} [pageId] Page to report on. Pass the commanding GM's page ID
   *   (via getPlayerPageId) to avoid the wrong-GM-page issue in multi-GM games.
   *   Defaults to the first GM's current page.
   * @returns {{ tokenCount: number }} Result summary.
   */
  function refreshStatusReport(pageId) {
    const resolvedPageId = pageId || getCurrentPageId();
    const allPageTokens = getTokensOnPage(resolvedPageId);
    const records = filterTokenRecords((r) => r.pageId === resolvedPageId);

    const html = buildStatusReportHtml(records, {
      generatedAt: Date.now(),
      totalOnPage: allPageTokens.length,
    });

    updateStatusHandout(html);
    return { tokenCount: records.length };
  }

  /**
   * Generates and writes a status report for a specific set of token records.
   *
   * @param {object[]} records Token records to report on.
   * @param {string} [pageId] Page ID for the "tokens on page" summary count.
   *   Defaults to the first GM's current page.
   * @returns {void}
   */
  function writeFilteredReport(records, pageId) {
    const resolvedPageId = pageId || getCurrentPageId();
    const allPageTokens = getTokensOnPage(resolvedPageId);

    const html = buildStatusReportHtml(records, {
      generatedAt: Date.now(),
      totalOnPage: allPageTokens.length,
    });

    updateStatusHandout(html);
  }

  /**
   * Generates a status report limited to currently selected tokens.
   *
   * @param {object} msg Roll20 chat message.
   * @param {string} [pageId] Page ID for the summary count.
   * @returns {{ tokenCount: number }} Result summary.
   */
  function reportSelectedTokens(msg, pageId) {
    const tokens = getSelectedTokens(msg);
    const records = tokens.map((tok) => getTokenRecord(tok.id)).filter(Boolean);

    writeFilteredReport(records, pageId);
    return { tokenCount: records.length };
  }

  /**
   * Generates a status report for all tokens that have been modified.
   *
   * @param {string} [pageId] Page ID for the summary count.
   * @returns {{ tokenCount: number }} Result summary.
   */
  function reportChangedTokens(pageId) {
    const records = filterTokenRecords(
      (r) => r.hpModifier !== 100 || r.acModifier !== 0 || r.preset
    );
    writeFilteredReport(records, pageId);
    return { tokenCount: records.length };
  }

  /**
   * Clears the status journal content.
   *
   * @returns {void}
   */
  function clearStatusReport() {
    const lang = getConfig().language;
    const emptyHtml = buildHandoutCard(
      t('report.summary', lang),
      `<div style="color:${COLOR_MUTED};font-style:italic">${escapeHtml(t('confirm.reportCleared', lang))}</div>`
    );
    updateStatusHandout(emptyHtml);
  }

  /**
   * Duplicates a single token N times, placing copies offset from the original.
   *
   * Each copy is placed 70px (one grid square) to the right of the previous,
   * wrapping after 5 copies to avoid running off screen.
   *
   * @param {Graphic} token Roll20 Graphic object to duplicate.
   * @param {number} count Number of copies to create.
   * @param {number} [startIndex=1] Index offset for enumerating names.
   * @returns {Graphic[]} Newly created token objects (may be fewer than count when
   *   Roll20 rejects the imgsrc for non-library images).
   */
  function duplicateToken(token, count, startIndex) {
    const copies = [];
    const baseName = stripEnumeration(token.get('name') || 'Token');
    const baseLeft = token.get('left') || 0;
    const baseTop = token.get('top') || 0;
    const width = token.get('width') || 70;
    const pageId = getTokenPageId(token);

    // Collect the properties we want to copy.
    // imgsrc is included so that tokens backed by the user's own Roll20 Library
    // get their image copied. Roll20 requires imgsrc to be present and valid for
    // createObj to succeed — omitting it causes creation to fail for all tokens.
    // For non-library images (marketplace, compendium) Roll20 logs a console error
    // and createObj returns undefined; these are counted as failures by the caller.
    const copyProps = [
      'imgsrc',
      'layer',
      'width',
      'height',
      'bar1_value',
      'bar1_max',
      'bar2_value',
      'bar2_max',
      'bar3_value',
      'bar3_max',
      'represents',
      'statusmarkers',
      'tint_color',
      'aura1_radius',
      'aura1_color',
      'aura1_square',
      'aura2_radius',
      'aura2_color',
      'aura2_square',
      'showname',
      'showplayers_name',
      'showplayers_bar1',
      'showplayers_bar2',
      'showplayers_bar3',
      'light_radius',
      'light_dimradius',
      'light_hassight',
      'light_angle',
      'light_losangle',
      'light_multiplier',
    ];

    const tokenProps = {};
    for (const prop of copyProps) {
      tokenProps[prop] = token.get(prop);
    }

    // Convert the imgsrc to the thumb format Roll20's createObj requires.
    if (tokenProps.imgsrc) {
      tokenProps.imgsrc = getCleanImgsrc(tokenProps.imgsrc);
    }

    // Reinforcement duplicates are placed on the GM layer so the GM can review
    // and position them before revealing to players. Use the 'Reveal on Token Layer'
    // button in the confirmation whisper to move them when ready.
    tokenProps.layer = 'gmlayer';

    const idx = 1;

    for (let i = 0; i < count; i++) {
      const copyNumber = idx + i;
      const colOffset = copyNumber % 5;
      const rowOffset = Math.floor(copyNumber / 5);

      const newToken = createObj('graphic', {
        ...tokenProps,
        _pageid: pageId,
        subtype: 'token',
        name: `${baseName} ${copyNumber + 1}`,
        left: baseLeft + (colOffset + 1) * width,
        top: baseTop + rowOffset * width,
      });

      if (newToken) {
        const original = captureOriginalValues(newToken);
        const record = createTokenRecord(newToken.id, original, pageId);
        record.lastOperation = `reinforce:duplicate`;
        setTokenRecord(newToken.id, record);
        copies.push(newToken);
      }
    }

    return copies;
  }

  /**
   * Duplicates each selected token N times.
   *
   * The total number of new tokens is capped at MAX_TOTAL_DUPLICATES to prevent
   * accidental bursts when many tokens are selected.
   *
   * @param {object} msg Roll20 chat message.
   * @param {number} count Number of copies per selected token.
   * @returns {{ created: number, createdIds: string[], names: string[], failedNames: string[], failedCount: number, limitHit: boolean }}
   *   created     — total tokens actually placed on the map.
   *   createdIds  — Roll20 IDs of every successfully created token, used by the
   *                 caller to store a reference for the "Reveal on Token Layer" command.
   *   names       — display strings for tokens that were duplicated successfully.
   *   failedNames — display strings (with copy count) for tokens that produced
   *                 zero copies (Roll20 rejected the imgsrc — image not in the
   *                 user's library).
   *   failedCount — total number of copies that were attempted but not created.
   */
  function duplicateSelectedTokens(msg, count) {
    const tokens = getSelectedTokens(msg);
    if (tokens.length === 0) {
      return {
        created: 0,
        createdIds: [],
        names: [],
        failedNames: [],
        failedCount: 0,
        limitHit: false,
      };
    }

    const totalRequested = tokens.length * count;
    if (totalRequested > MAX_TOTAL_DUPLICATES) {
      return {
        created: 0,
        createdIds: [],
        names: [],
        failedNames: [],
        failedCount: 0,
        limitHit: true,
        limit: MAX_TOTAL_DUPLICATES,
        requested: totalRequested,
      };
    }

    const names = [];
    const failedNames = [];
    const createdIds = [];
    let totalCreated = 0;
    let totalFailed = 0;

    for (const token of tokens) {
      const copies = duplicateToken(token, count);
      const baseName = stripEnumeration(token.get('name') || 'Token');
      if (copies.length > 0) {
        totalCreated += copies.length;
        for (const copy of copies) {
          createdIds.push(copy.id);
        }
        names.push(`${baseName} (×${copies.length})`);
      } else {
        // createObj returned undefined for every attempt — Roll20 rejected the
        // imgsrc (not in the user's library). No tokens were placed on the map.
        totalFailed += count;
        failedNames.push(`${baseName} (×${count})`);
      }
    }

    return {
      created: totalCreated,
      createdIds,
      names,
      failedNames,
      failedCount: totalFailed,
      limitHit: false,
    };
  }

  /**
   * Auto-numbers all selected tokens using a shared base name.
   *
   * Strips any existing trailing number from each token name, then renames
   * all selected tokens as "Name 1", "Name 2", etc., using the name of the
   * first selected token as the base.
   *
   * @param {object} msg Roll20 chat message.
   * @returns {{ renamed: string[] }} Result summary.
   */
  function enumerateSelectedTokens(msg) {
    const tokens = getSelectedTokens(msg);
    if (tokens.length === 0) {
      return { renamed: [] };
    }

    const baseName = stripEnumeration(tokens[0].get('name') || 'Token');
    const renamed = [];

    for (let i = 0; i < tokens.length; i++) {
      const newName = `${baseName} ${i + 1}`;
      tokens[i].set('name', newName);
      renamed.push(newName);
    }

    return { renamed };
  }

  /**
   * Strips trailing enumeration from a token name: CED's own numbers, and the "(1)" that
   * Roll20's Advanced Transform > Enumerate Tokens adds to duplicate names.
   *
   * Example: "Goblin 3" → "Goblin", "Orc Warrior 12" → "Orc Warrior", "Goblin 3 (1)" → "Goblin"
   *
   * @param {string} name Token name.
   * @returns {string} Base name without trailing number.
   */
  function stripEnumeration(name) {
    return stripTrailingNumber(stripTrailingCopyNumber(name)).trim();
  }

  /**
   * Tells whether a one-character string is an ASCII digit.
   *
   * @param {string} ch One character.
   * @returns {boolean} True for 0–9.
   */
  function isDigit(ch) {
    return ch >= '0' && ch <= '9';
  }

  /**
   * Returns the index where a run of digits ending at `end` starts.
   *
   * @param {string} text Text to scan.
   * @param {number} end Index just after the last character to look at.
   * @returns {number} Start of the digit run (equal to `end` when there is none).
   */
  function digitRunStart(text, end) {
    let i = end;
    while (i > 0 && isDigit(text[i - 1])) {
      i--;
    }
    return i;
  }

  /**
   * Removes a "(1)" that Roll20's Enumerate Tokens adds at the end of a name,
   * with any white space before it. Scans by hand, so a long name costs one pass.
   *
   * @param {string} name Token name.
   * @returns {string} Name without the trailing "(n)".
   */
  function stripTrailingCopyNumber(name) {
    if (!name.endsWith(')')) {
      return name;
    }
    const close = name.length - 1;
    const start = digitRunStart(name, close);
    if (start === close || start === 0 || name[start - 1] !== '(') {
      return name;
    }
    return name.slice(0, start - 1).trimEnd();
  }

  /**
   * Removes a trailing " 3" (white space, then digits) from a name.
   *
   * @param {string} name Token name.
   * @returns {string} Name without the trailing number.
   */
  function stripTrailingNumber(name) {
    const start = digitRunStart(name, name.length);
    if (start === name.length || start === 0 || !/\s/.test(name[start - 1])) {
      return name;
    }
    return name.slice(0, start).trimEnd();
  }

  /**
   * Parses and validates a duplication count from a string argument.
   * Rejects partial matches such as "3copies".
   *
   * @param {string} raw Raw argument value.
   * @returns {{ valid: boolean, value?: number, message?: string }} Parsed result.
   */
  function parseDuplicateCount(raw) {
    const n = parseStrictInt(raw);
    if (!Number.isFinite(n) || n < 1 || n > 50) {
      return {
        valid: false,
        message: `Duplicate count must be between 1 and 50 (got "${raw}"). Example: 3`,
      };
    }
    return { valid: true, value: n };
  }

  /**
   * Resets selected tokens to their original values and removes their state records.
   *
   * @param {object} msg Roll20 chat message.
   * @returns {{ reset: string[], notTracked: string[] }} Result summary.
   */
  function resetSelectedTokens(msg) {
    const tokens = getSelectedTokens(msg);
    const reset = [];
    const notTracked = [];

    for (const token of tokens) {
      const record = removeTokenRecord(token.id);
      if (!record) {
        notTracked.push(getTokenName(token));
        continue;
      }
      restoreTokenFromRecord(token, record);
      reset.push(getTokenName(token));
    }

    return { reset, notTracked };
  }

  /**
   * Resets all tracked tokens across all pages.
   *
   * @returns {{ reset: number, missing: number }} Result summary.
   */
  function resetAllTokens() {
    const records = getAllTokenRecords();
    let reset = 0;
    let missing = 0;

    for (const record of records) {
      const token = getGraphicToken(record.tokenId);
      removeTokenRecord(record.tokenId);
      if (!token) {
        missing++;
        continue;
      }
      restoreTokenFromRecord(token, record);
      reset++;
    }

    return { reset, missing };
  }

  /**
   * Resets all tracked tokens on a page.
   *
   * @param {string} [pageId] Page to reset. Pass the commanding GM's page ID
   *   (via getPlayerPageId) to avoid the wrong-GM-page issue in multi-GM games.
   *   Defaults to the first GM's current page.
   * @returns {{ reset: number, missing: number }} Result summary.
   */
  function resetCurrentPageTokens(pageId) {
    const resolvedPageId = pageId || getCurrentPageId();
    const records = filterTokenRecords((r) => r.pageId === resolvedPageId);

    let reset = 0;
    let missing = 0;

    for (const record of records) {
      const token = getGraphicToken(record.tokenId);
      removeTokenRecord(record.tokenId);
      if (!token) {
        missing++;
        continue;
      }
      restoreTokenFromRecord(token, record);
      reset++;
    }

    return { reset, missing };
  }

  // ---------------------------------------------------------------------------
  // Pending scaling state (per-player session state — not persisted)
  // ---------------------------------------------------------------------------

  /** @type {Map<string, { hp: number, ac: number }>} */
  const pendingScaling = new Map();

  /**
   * Returns the pending scaling profile for a player, defaulting to 100/0.
   *
   * @param {string} playerId Player ID.
   * @returns {{ hp: number, ac: number }} Pending scaling.
   */
  function getPendingScaling(playerId) {
    return pendingScaling.get(playerId) || { hp: 100, ac: 0 };
  }

  /**
   * Updates one or more fields in the pending scaling profile for a player.
   *
   * @param {string} playerId Player ID.
   * @param {object} updates Partial update ({ hp, ac }).
   * @returns {{ hp: number, ac: number }} Updated pending scaling.
   */
  function updatePendingScaling(playerId, updates) {
    const current = getPendingScaling(playerId);
    const next = { ...current, ...updates };
    pendingScaling.set(playerId, next);
    return next;
  }

  /**
   * Returns the current locale for a player, from the persisted config.
   *
   * @returns {string} Locale code.
   */
  function locale() {
    return getConfig().language;
  }

  // ---------------------------------------------------------------------------
  // Entry point
  // ---------------------------------------------------------------------------

  // The player ID Roll20 gives chat messages sent by other Mods.
  const API_PLAYER_ID = 'API';

  // Commands other Mods (traps, tasks, cards) may send. They change tokens the
  // Mod names with --ids; settings, handouts and menus stay with the GM.
  const MOD_COMMANDS = new Set([
    'scale',
    'boss',
    'reinforce',
    'layer',
    'hide',
    'reveal',
    'position',
    'encounter',
    'reset',
    'blood',
  ]);

  /**
   * Tells whether a chat message is a command, as a whole word: `!cedhide` is
   * not `!ced`, and may belong to another Mod.
   *
   * @param {string} content Chat message.
   * @param {string} command Command word.
   * @returns {boolean} True when the message is that command.
   */
  function isCommand(content, command) {
    return content.split(/\s/, 1)[0] === command;
  }

  /**
   * Takes `--ids id1,id2` (or `--ids id1 id2`) out of the arguments.
   *
   * @param {string[]} args Command arguments.
   * @returns {{args: string[], ids: string[]|null}} The other arguments, and the IDs when given.
   */
  function takeIds(args) {
    const at = args.indexOf('--ids');
    if (at === -1) {
      return { args, ids: null };
    }
    let end = at + 1;
    while (end < args.length && !args[end].startsWith('--')) {
      end++;
    }
    const ids = args
      .slice(at + 1, end)
      .flatMap((a) => a.split(','))
      .map((a) => a.trim())
      .filter(Boolean);
    return { args: [...args.slice(0, at), ...args.slice(end)], ids };
  }

  /**
   * Checks who sent a command and works out what to run.
   *
   * A GM may send any command. Another Mod (Roll20 gives its messages the
   * player ID "API") may send the token commands in MOD_COMMANDS; their replies
   * are whispered to the first GM. `--ids` names the tokens in place of the
   * selection, so a Mod (which has no selection) can say which tokens to change.
   *
   * @param {object} msg Roll20 chat message.
   * @param {string} prefix The command word that was used.
   * @returns {{msg: object, args: string[], playerId: string}|null} What to run, or null to ignore it.
   */
  function prepareCommand(msg, prefix) {
    const fromMod = msg.playerid === API_PLAYER_ID;
    if (!fromMod && !playerIsGM(msg.playerid)) {
      return null;
    }
    const words = (msg.content || '').slice(prefix.length).trim().split(/\s+/).filter(Boolean);
    const { args, ids } = takeIds(words);
    if (fromMod && !MOD_COMMANDS.has(args[0])) {
      log(
        `[${SCRIPT_NAME}] Ignored "${prefix} ${args[0] || ''}" from a Mod: only token commands are accepted from Mods.`
      );
      return null;
    }
    const playerId = fromMod ? getGmPlayerIds()[0] || msg.playerid : msg.playerid;
    const routed = ids
      ? { ...msg, selected: ids.map((id) => ({ _id: id, _type: 'graphic' })) }
      : msg;
    return { msg: routed, args, playerId };
  }

  /**
   * Handles incoming chat messages, routing !ced commands to sub-handlers.
   *
   * @param {object} msg Roll20 chat message object.
   * @returns {void}
   */
  function handleInput(msg) {
    if (msg.type !== 'api') {
      return;
    }

    const rawContent = msg.content || '';
    if (!isCommand(rawContent, COMMAND)) {
      return;
    }

    const prepared = prepareCommand(msg, COMMAND);
    if (!prepared) {
      return;
    }
    const { args, playerId } = prepared;

    try {
      routeCommand(prepared.msg, args, playerId);
    } catch (error) {
      log(`[${SCRIPT_NAME}] Command error: ${error.message}`);
      whisperError(
        playerId,
        t('errors.unexpectedError', locale(), { message: error.message }),
        t('errors.unexpectedErrorHint', locale())
      );
    }
  }

  /**
   * Handles the legacy `!director` command for backward compatibility with v1.0.0.
   *
   * If the Director script (the community mod that also uses `!director`) is
   * detected via its state key, only a deprecation whisper is sent and the
   * command is NOT processed — the other mod will handle it.
   *
   * If the Director script is NOT installed, the command is forwarded to the
   * normal router so existing v1.0.0 macros continue to work.
   *
   * @param {object} msg Roll20 chat message object.
   * @returns {void}
   */
  function handleLegacyInput(msg) {
    if (msg.type !== 'api') {
      return;
    }

    const rawContent = msg.content || '';
    if (!isCommand(rawContent, LEGACY_COMMAND)) {
      return;
    }

    const prepared = prepareCommand(msg, LEGACY_COMMAND);
    if (!prepared) {
      return;
    }
    const { args, playerId } = prepared;

    // Detect whether the Director community mod is also loaded by checking its
    // known state namespace.  We intentionally access the global `state` object
    // directly here because there is no Roll20 API to introspect other scripts.
    const directorConflict = globalThis.state?.[DIRECTOR_CONFLICT_STATE_KEY] !== undefined;

    if (directorConflict) {
      // Another mod owns !director — just notify the GM and bail out.
      whisperWarning(
        playerId,
        t('errors.directorConflict', locale(), { legacy: LEGACY_COMMAND, command: COMMAND })
      );
      return;
    }

    // No conflict — forward to the normal router as a transparent alias.
    try {
      routeCommand(prepared.msg, args, playerId);
    } catch (error) {
      log(`[${SCRIPT_NAME}] Legacy command error: ${error.message}`);
      whisperError(
        playerId,
        t('errors.unexpectedError', locale(), { message: error.message }),
        t('errors.unexpectedErrorHint', locale())
      );
    }
  }

  /**
   * Routes a parsed command to the appropriate handler.
   *
   * @param {object} msg Roll20 chat message.
   * @param {string[]} args Command arguments (subcommands and parameters).
   * @param {string} playerId GM player ID.
   * @returns {void}
   */
  function routeCommand(msg, args, playerId) {
    const [sub, ...rest] = args;

    if (!sub) {
      showMainMenu(playerId);
      return;
    }

    switch (sub) {
      case 'scale':
        handleScale(msg, rest, playerId);
        break;
      case 'boss':
        handleBoss(msg, rest, playerId);
        break;
      case 'reinforce':
        handleReinforce(msg, rest, playerId);
        break;
      case 'layer':
        handleLayer(msg, rest, playerId);
        break;
      case 'hide':
        handleHide(msg, playerId);
        break;
      case 'reveal':
        handleReveal(msg, playerId);
        break;
      case 'position':
        handlePosition(msg, rest, playerId);
        break;
      case 'encounter':
        handleEncounter(msg, rest, playerId);
        break;
      case 'reset':
        handleReset(msg, rest, playerId);
        break;
      case 'blood':
        handleBlood(rest, playerId);
        break;
      case 'report':
        handleReport(msg, rest, playerId);
        break;
      case 'deck':
        handleDeck(rest, playerId);
        break;
      case 'journal':
        handleJournal(rest, playerId);
        break;
      case 'config':
        handleConfig(rest, playerId);
        break;
      case 'help':
        showHelp(playerId);
        break;
      default:
        whisperError(
          playerId,
          t('errors.unknownCommand', locale(), { sub }),
          t('errors.unknownCommandHint', locale())
        );
    }
  }

  // ---------------------------------------------------------------------------
  // Sub-handlers
  // ---------------------------------------------------------------------------

  /**
   * Handles !ced scale ... commands.
   *
   * @param {object} msg Roll20 chat message.
   * @param {string[]} args Remaining arguments after 'scale'.
   * @param {string} playerId GM player ID.
   * @returns {void}
   */
  function handleScale(msg, args, playerId) {
    const [action, value] = args;
    const lang = locale();
    const handlers = {
      preset: () => handleScalePreset(msg, playerId, lang, value),
      party: () => handleScaleParty(msg, playerId, lang, value),
      hp: () => handleScaleHp(msg, playerId, lang, value),
      ac: () => handleScaleAc(msg, playerId, lang, value),
      // Damage scaling was removed in 1.0.2; explain rather than report an unknown action.
      damage: () => whisperWarning(playerId, t('errors.damageScalingRemoved', lang)),
      apply: () => handleScaleApply(msg, playerId, lang),
    };

    if (Object.hasOwn(handlers, action)) {
      handlers[action]();
      return;
    }

    whisperError(
      playerId,
      t('errors.unknownScaleAction', lang, { action }),
      t('errors.scaleActionHint', lang)
    );
  }

  /**
   * Applies a named scaling preset to pending state and selected tokens.
   *
   * @param {object} msg Roll20 chat message.
   * @param {string} playerId GM player ID.
   * @param {string} lang Locale code.
   * @param {string} presetKey Party preset key.
   * @returns {void}
   */
  function handleScalePreset(msg, playerId, lang, presetKey) {
    if (!isValidPartyPreset(presetKey)) {
      whisperError(
        playerId,
        t('errors.unknownPartyPreset', lang, { preset: presetKey }),
        t('errors.partyPresetHint', lang, { presets: Object.keys(PARTY_PRESETS).join(', ') })
      );
      return;
    }

    const preset = resolvePartyPreset(presetKey);
    updatePendingScaling(playerId, { hp: preset.hp, ac: preset.ac });
    const tokens = getSelectedTokens(msg);

    if (tokens.length > 0) {
      const result = applyScalingToSelected(msg, preset, `preset:${presetKey}`);
      whisper(
        playerId,
        t('titles.scalingApplied', lang),
        [
          buildRow(t('labels.preset', lang), presetName(preset, lang)),
          buildRow(t('labels.hp', lang), `${preset.hp}%`),
          buildRow(t('labels.ac', lang), formatMod(preset.ac)),
          buildDivider(),
          buildRow(t('labels.appliedTo', lang), `${result.applied.length}`),
        ].join('')
      );
      return;
    }

    whisper(
      playerId,
      t('titles.scalingPresetReady', lang),
      [
        buildRow(t('labels.hp', lang), `${preset.hp}%`),
        buildRow(t('labels.ac', lang), formatMod(preset.ac)),
        buildDivider(),
        `<div style="font-size:0.85em">${escapeHtml(t('confirm.scalingPresetPending', lang))}</div>`,
        buildButtonGrid(
          [button(t('ui.applyScalingButton', lang), `${COMMAND} scale apply`, { primary: true })],
          1
        ),
      ].join('')
    );
  }

  /**
   * Resolves nearest preset by party size and applies/queues it.
   *
   * @param {object} msg Roll20 chat message.
   * @param {string} playerId GM player ID.
   * @param {string} lang Locale code.
   * @param {string} partySizeRaw Raw party-size argument.
   * @returns {void}
   */
  function handleScaleParty(msg, playerId, lang, partySizeRaw) {
    const parsed = parsePartySize(partySizeRaw);
    if (!parsed.valid) {
      whisperError(
        playerId,
        t('errors.invalidPartySize', lang, { value: partySizeRaw }),
        t('chat.example', lang, { command: `${COMMAND} scale party 6` })
      );
      return;
    }

    const preset = resolvePartyPresetBySize(parsed.value);
    updatePendingScaling(playerId, { hp: preset.hp, ac: preset.ac });
    const tokens = getSelectedTokens(msg);

    if (tokens.length > 0) {
      const result = applyScalingToSelected(msg, preset, `party:${parsed.value}`);
      whisper(
        playerId,
        t('titles.scalingApplied', lang),
        [
          buildRow(t('labels.nearestPreset', lang), presetName(preset, lang)),
          buildRow(t('labels.hp', lang), `${preset.hp}%`),
          buildRow(t('labels.ac', lang), formatMod(preset.ac)),
          buildDivider(),
          buildRow(t('labels.appliedTo', lang), `${result.applied.length}`),
        ].join('')
      );
      return;
    }

    whisper(
      playerId,
      t('titles.partySize', lang, { size: parsed.value }),
      [
        buildRow(t('labels.nearestPreset', lang), presetName(preset, lang)),
        buildRow(t('labels.hp', lang), `${preset.hp}%`),
        buildRow(t('labels.ac', lang), formatMod(preset.ac)),
        buildDivider(),
        `<div style="font-size:0.85em">${escapeHtml(t('confirm.scalingPresetPending', lang))}</div>`,
        buildButtonGrid(
          [button(t('ui.applyScalingButton', lang), `${COMMAND} scale apply`, { primary: true })],
          1
        ),
      ].join('')
    );
  }

  /**
   * Updates pending HP percentage and applies/queues scaling.
   *
   * @param {object} msg Roll20 chat message.
   * @param {string} playerId GM player ID.
   * @param {string} lang Locale code.
   * @param {string} hpRaw Raw HP percentage argument.
   * @returns {void}
   */
  function handleScaleHp(msg, playerId, lang, hpRaw) {
    const parsed = parseHpPercent(hpRaw);
    if (!parsed.valid) {
      whisperError(
        playerId,
        t('errors.invalidHpPercent', lang, { value: hpRaw }),
        t('chat.example', lang, { command: `${COMMAND} scale hp 150` })
      );
      return;
    }

    const next = updatePendingScaling(playerId, { hp: parsed.value });
    reportScaleProfileUpdate(msg, playerId, lang, next, t('titles.hpUpdated', lang), 'scale:hp');
  }

  /**
   * Updates pending AC modifier and applies/queues scaling.
   *
   * @param {object} msg Roll20 chat message.
   * @param {string} playerId GM player ID.
   * @param {string} lang Locale code.
   * @param {string} acRaw Raw AC modifier argument.
   * @returns {void}
   */
  function handleScaleAc(msg, playerId, lang, acRaw) {
    const parsed = parseAcModifier(acRaw);
    if (!parsed.valid) {
      whisperError(
        playerId,
        t('errors.invalidAcModifier', lang, { value: acRaw }),
        t('chat.example', lang, { command: `${COMMAND} scale ac +2` })
      );
      return;
    }

    const next = updatePendingScaling(playerId, { ac: parsed.value });
    reportScaleProfileUpdate(msg, playerId, lang, next, t('titles.acUpdated', lang), 'scale:ac');
  }

  /**
   * Applies the player's pending scaling profile to selected tokens.
   *
   * @param {object} msg Roll20 chat message.
   * @param {string} playerId GM player ID.
   * @param {string} lang Locale code.
   * @returns {void}
   */
  function handleScaleApply(msg, playerId, lang) {
    const tokens = getSelectedTokens(msg);
    if (tokens.length === 0) {
      whisperWarning(playerId, t('errors.noTokensSelected', lang));
      return;
    }

    const profile = getPendingScaling(playerId);
    const result = applyScalingToSelected(msg, profile, 'scale:apply');
    whisper(
      playerId,
      t('titles.scalingApplied', lang),
      [
        buildRow(t('labels.hp', lang), `${profile.hp}%`),
        buildRow(t('labels.ac', lang), formatMod(profile.ac)),
        buildDivider(),
        buildRow(t('labels.appliedTo', lang), `${result.applied.length}`),
      ].join('')
    );
  }

  /**
   * Applies scaling immediately when tokens are selected, otherwise queues
   * the values and shows the pending profile card.
   *
   * @param {object} msg Roll20 chat message.
   * @param {string} playerId GM player ID.
   * @param {string} lang Locale code.
   * @param {{ hp: number, ac: number }} profile Scaling profile.
   * @param {string} pendingTitle Card title used when no tokens are selected.
   * @param {string} operation Operation label stored in token records.
   * @returns {void}
   */
  function reportScaleProfileUpdate(msg, playerId, lang, profile, pendingTitle, operation) {
    const tokens = getSelectedTokens(msg);
    if (tokens.length > 0) {
      const result = applyScalingToSelected(msg, profile, operation);
      whisper(
        playerId,
        t('titles.scalingApplied', lang),
        [
          buildRow(t('labels.hp', lang), `${profile.hp}%`),
          buildRow(t('labels.ac', lang), formatMod(profile.ac)),
          buildDivider(),
          buildRow(t('labels.appliedTo', lang), `${result.applied.length}`),
        ].join('')
      );
      return;
    }

    whisper(
      playerId,
      pendingTitle,
      [
        buildRow(t('labels.hp', lang), `${profile.hp}%`),
        buildRow(t('labels.ac', lang), formatMod(profile.ac)),
        buildDivider(),
        buildButtonGrid(
          [button(t('ui.applyScalingButton', lang), `${COMMAND} scale apply`, { primary: true })],
          1
        ),
      ].join('')
    );
  }

  /**
   * Handles !ced boss ... commands.
   *
   * @param {object} msg Roll20 chat message.
   * @param {string[]} args Remaining arguments after 'boss'.
   * @param {string} playerId GM player ID.
   * @returns {void}
   */
  function handleBoss(msg, args, playerId) {
    const [presetKey] = args;
    const lang = locale();

    if (!presetKey) {
      whisperError(
        playerId,
        t('errors.missingBossPreset', lang),
        t('errors.missingBossPresetHint', lang, { presets: Object.keys(BOSS_PRESETS).join(', ') })
      );
      return;
    }

    if (!isValidBossPreset(presetKey)) {
      whisperError(
        playerId,
        t('errors.unknownBossPreset', lang, { preset: presetKey }),
        t('errors.unknownBossPresetHint', lang, { presets: Object.keys(BOSS_PRESETS).join(', ') })
      );
      return;
    }

    const tokens = getSelectedTokens(msg);
    if (tokens.length === 0) {
      whisperWarning(playerId, t('errors.noTokensSelected', lang));
      return;
    }

    const result = applyBossPresetToSelected(msg, presetKey);
    const preset = resolveBossPreset(presetKey);

    whisper(
      playerId,
      t('titles.bossPreset', lang, { preset: presetName(preset, lang) }),
      [
        buildRow(
          t('labels.hp', lang),
          preset.hpMode === 'set' ? t('labels.hpSetTo', lang, { hp: preset.hp }) : `${preset.hp}%`
        ),
        buildRow(
          t('labels.acModifier', lang),
          preset.ac >= 0 ? `+${preset.ac}` : String(preset.ac)
        ),
        buildDivider(),
        buildRow(t('labels.appliedTo', lang), `${result.applied.length}`),
      ].join('')
    );
  }

  /**
   * Handles !ced reinforce ... commands.
   *
   * @param {object} msg Roll20 chat message.
   * @param {string[]} args Remaining arguments after 'reinforce'.
   * @param {string} playerId GM player ID.
   * @returns {void}
   */
  function handleReinforce(msg, args, playerId) {
    const [action, value] = args;
    const lang = locale();
    const handlers = {
      duplicate: () => handleReinforceDuplicate(msg, playerId, lang, value),
      show: () => handleReinforceShow(playerId, lang),
      enumerate: () => handleReinforceEnumerate(msg, playerId, lang),
    };

    if (Object.hasOwn(handlers, action)) {
      handlers[action]();
      return;
    }

    whisperError(
      playerId,
      t('errors.unknownReinforceAction', lang, { action }),
      t('errors.reinforceActionHint', lang)
    );
  }

  /**
   * Handles token duplication workflow for reinforce command.
   *
   * @param {object} msg Roll20 chat message.
   * @param {string} playerId GM player ID.
   * @param {string} lang Locale code.
   * @param {string} countRaw Raw duplicate count argument.
   * @returns {void}
   */
  function handleReinforceDuplicate(msg, playerId, lang, countRaw) {
    const parsed = parseDuplicateCount(countRaw);
    if (!parsed.valid) {
      whisperError(
        playerId,
        t('errors.invalidDuplicateCount', lang, { value: countRaw }),
        t('chat.example', lang, { command: `${COMMAND} reinforce duplicate 3` })
      );
      return;
    }

    const tokens = getSelectedTokens(msg);
    if (tokens.length === 0) {
      whisperWarning(playerId, t('errors.noTokensSelected', lang));
      return;
    }

    const result = duplicateSelectedTokens(msg, parsed.value);
    if (result.limitHit) {
      whisperError(
        playerId,
        t('errors.duplicateBurstLimit', lang, {
          requested: result.requested,
          limit: result.limit,
        })
      );
      return;
    }

    setLastReinforcementIds(result.createdIds);
    whisper(
      playerId,
      t('titles.reinforcementsCreated', lang),
      [
        buildRow(t('labels.copiesPerToken', lang), String(parsed.value)),
        buildRow(t('labels.totalCreated', lang), String(result.created)),
        buildDivider(),
        ...result.names.map((n) => `<div style="font-size:0.85em">• ${textHtml(n)}</div>`),
        result.created > 0
          ? buildButtonGrid(
              [
                button(t('ui.revealReinforcements', lang), `${COMMAND} reinforce show`, {
                  primary: true,
                }),
              ],
              1
            )
          : '',
        result.failedNames.length > 0
          ? [
              buildDivider(),
              buildRow(t('labels.duplicateFailed', lang), String(result.failedCount)),
              ...result.failedNames.map(
                (n) => `<div style="font-size:0.85em">• ${textHtml(n)}</div>`
              ),
              `<div style="font-size:0.8em;margin-top:4px;opacity:0.75">${escapeHtml(t('labels.duplicateFailedHint', lang))}</div>`,
            ].join('')
          : '',
      ].join('')
    );
  }

  /**
   * Reveals the most recently created reinforcement tokens.
   *
   * @param {string} playerId GM player ID.
   * @param {string} lang Locale code.
   * @returns {void}
   */
  function handleReinforceShow(playerId, lang) {
    const ids = getLastReinforcementIds();
    if (!ids.length) {
      whisperError(
        playerId,
        t('errors.noReinforcementsToReveal', lang),
        t('errors.noReinforcementsToRevealHint', lang)
      );
      return;
    }

    let moved = 0;
    for (const id of ids) {
      const token = getGraphicToken(id);
      if (token) {
        token.set('layer', 'objects');
        moved++;
      }
    }

    whisper(
      playerId,
      t('titles.tokensRevealed', lang),
      buildRow(t('labels.moved', lang), String(moved))
    );
  }

  /**
   * Enumerates selected token names for reinforcement numbering.
   *
   * @param {object} msg Roll20 chat message.
   * @param {string} playerId GM player ID.
   * @param {string} lang Locale code.
   * @returns {void}
   */
  function handleReinforceEnumerate(msg, playerId, lang) {
    const tokens = getSelectedTokens(msg);
    if (tokens.length === 0) {
      whisperWarning(playerId, t('errors.noTokensSelected', lang));
      return;
    }

    const result = enumerateSelectedTokens(msg);
    whisper(
      playerId,
      t('titles.tokensNumbered', lang),
      [
        buildRow(t('labels.renamed', lang), String(result.renamed.length)),
        buildDivider(),
        ...result.renamed.map((n) => `<div style="font-size:0.85em">• ${textHtml(n)}</div>`),
      ].join('')
    );
  }

  /**
   * Handles !ced layer ... commands.
   *
   * @param {object} msg Roll20 chat message.
   * @param {string[]} args Remaining arguments after 'layer'.
   * @param {string} playerId GM player ID.
   * @returns {void}
   */
  function handleLayer(msg, args, playerId) {
    const [layerArg] = args;
    const lang = locale();
    const layerMap = { token: LAYER_TOKEN, gm: LAYER_GM, map: LAYER_MAP };

    if (!Object.hasOwn(layerMap, layerArg)) {
      whisperError(
        playerId,
        t('errors.unknownLayer', lang, { layer: layerArg }),
        t('errors.layerHint', lang)
      );
      return;
    }

    const tokens = getSelectedTokens(msg);
    if (tokens.length === 0) {
      whisperWarning(playerId, t('errors.noTokensSelected', lang));
      return;
    }

    const result = moveSelectedToLayer(msg, layerMap[layerArg]);
    whisper(
      playerId,
      t('titles.layerChanged', lang),
      [
        buildRow(t('labels.layer', lang), layerArg),
        buildRow(t('labels.moved', lang), String(result.moved.length)),
      ].join('')
    );
  }

  /**
   * Handles !ced hide command.
   *
   * @param {object} msg Roll20 chat message.
   * @param {string} playerId GM player ID.
   * @returns {void}
   */
  function handleHide(msg, playerId) {
    const lang = locale();
    const tokens = getSelectedTokens(msg);
    if (tokens.length === 0) {
      whisperWarning(playerId, t('errors.noTokensSelected', lang));
      return;
    }
    const result = hideSelectedTokens(msg);
    whisper(
      playerId,
      t('titles.tokensHidden', lang),
      buildRow(t('labels.hidden', lang), String(result.hidden.length))
    );
  }

  /**
   * Handles !ced reveal command.
   *
   * @param {object} msg Roll20 chat message.
   * @param {string} playerId GM player ID.
   * @returns {void}
   */
  function handleReveal(msg, playerId) {
    const lang = locale();
    const tokens = getSelectedTokens(msg);
    if (tokens.length === 0) {
      whisperWarning(playerId, t('errors.noTokensSelected', lang));
      return;
    }
    const result = revealSelectedTokens(msg);
    whisper(
      playerId,
      t('titles.tokensRevealed', lang),
      buildRow(t('labels.revealed', lang), String(result.revealed.length))
    );
  }

  /**
   * Handles !ced position ... commands.
   *
   * @param {object} msg Roll20 chat message.
   * @param {string[]} args Remaining arguments after 'position'.
   * @param {string} playerId GM player ID.
   * @returns {void}
   */
  function handlePosition(msg, args, playerId) {
    const [action] = args;
    const lang = locale();

    switch (action) {
      case 'save': {
        const tokens = getSelectedTokens(msg);
        if (tokens.length === 0) {
          whisperWarning(playerId, t('errors.noTokensSelected', lang));
          return;
        }
        const result = saveSelectedPositions(msg);
        whisper(
          playerId,
          t('titles.positionsSaved', lang),
          buildRow(t('labels.saved', lang), String(result.saved.length))
        );
        break;
      }

      case 'restore': {
        const tokens = getSelectedTokens(msg);
        if (tokens.length === 0) {
          whisperWarning(playerId, t('errors.noTokensSelected', lang));
          return;
        }
        const result = restoreSelectedPositions(msg);
        const parts = [buildRow(t('labels.restored', lang), String(result.restored.length))];
        if (result.noSave.length > 0) {
          parts.push(buildRow(t('labels.noSavedPosition', lang), String(result.noSave.length)));
        }
        whisper(playerId, t('titles.positionsRestored', lang), parts.join(''));
        break;
      }

      default:
        whisperError(
          playerId,
          t('errors.unknownPositionAction', lang, { action }),
          t('errors.positionActionHint', lang)
        );
    }
  }

  /**
   * Handles !ced encounter ... commands.
   *
   * @param {object} msg Roll20 chat message.
   * @param {string[]} args Remaining arguments after 'encounter'.
   * @param {string} playerId GM player ID.
   * @returns {void}
   */
  function handleEncounter(msg, args, playerId) {
    const [action, ...nameParts] = args;
    // Multi-word names (e.g. "My Encounter") are intentionally joined back from
    // the split args. Buttons in the encounter list emit the full name as trailing
    // arguments, and the command router splits on whitespace — joining here is the
    // correct inverse. ENCOUNTER_NAME_RE prevents characters that could cause
    // ambiguous splits or injection.
    const name = nameParts.join(' ');
    const lang = locale();

    // Validate name for operations that require one
    const nameRequired = action === 'save' || action === 'load' || action === 'delete';
    if (nameRequired) {
      if (!name) {
        whisperError(
          playerId,
          t('errors.encounterNameRequired', lang),
          t('errors.encounterNameRequiredHint', lang)
        );
        return;
      }
      // JavaScript would take a template called __proto__ for the object's prototype
      if (!ENCOUNTER_NAME_RE.test(name) || name === '__proto__') {
        whisperError(
          playerId,
          t('errors.invalidEncounterName', lang, { name }),
          t('errors.invalidEncounterNameHint', lang)
        );
        return;
      }
    }

    switch (action) {
      case 'save': {
        const pageId = getPlayerPageId(playerId);
        const result = saveEncounter(name, pageId);
        whisper(
          playerId,
          t('titles.encounterSaved', lang),
          [
            buildRow(t('labels.name', lang), result.name),
            buildRow(t('labels.tokensCaptured', lang), String(result.tokenCount)),
          ].join('')
        );
        break;
      }

      case 'load': {
        const result = loadEncounter(name);
        if (result.notFound) {
          whisperError(
            playerId,
            t('errors.encounterNotFound', lang, { name }),
            t('errors.encounterNotFoundHint', lang)
          );
          return;
        }
        const parts = [
          buildRow(t('labels.loaded', lang), name),
          buildRow(t('labels.restored', lang), String(result.restored)),
        ];
        if (result.missing > 0) {
          parts.push(buildRow(t('labels.missingTokens', lang), String(result.missing)));
        }
        // The fight starts again on the page the encounter was saved on.
        parts.push(...bloodFollowUp(result.pageId || getPlayerPageId(playerId), lang));
        whisper(playerId, t('titles.encounterLoaded', lang), parts.join(''));
        break;
      }

      case 'delete': {
        const result = deleteEncounterTemplate(name);
        if (!result.deleted) {
          whisperError(
            playerId,
            t('errors.encounterNotFound', lang, { name }),
            t('errors.encounterNotFoundHint', lang)
          );
          return;
        }
        whisper(
          playerId,
          t('titles.encounterDeleted', lang),
          buildRow(t('labels.deleted', lang), result.name)
        );
        break;
      }

      case 'list': {
        const names = listEncounterNames();
        if (names.length === 0) {
          whisper(
            playerId,
            t('titles.savedEncounters', lang),
            `<div style="font-style:italic">${escapeHtml(t('labels.noEncountersSaved', lang))}</div>`
          );
          return;
        }
        // Name on the left, Load and Delete in two fixed-width columns on the right
        const rows = names.map((n) => ({
          label: n,
          buttons: [
            button(t('ui.load', lang), `${COMMAND} encounter load ${n}`),
            button(t('ui.delete', lang), `${COMMAND} encounter delete ${n}`),
          ],
        }));
        whisper(
          playerId,
          t('titles.savedEncounters', lang),
          buildButtonRows(rows, { widths: ENCOUNTER_BUTTON_PX })
        );
        break;
      }

      default:
        whisperError(
          playerId,
          t('errors.unknownEncounterAction', lang, { action }),
          t('errors.encounterActionHint', lang)
        );
    }
  }

  /**
   * Deals with blood laid by the Blood and Honor Mod after a page reset, a full
   * reset or a loaded encounter, as the Clear blood setting says: clears it and
   * reports the count, offers a button, or leaves it alone.
   *
   * @param {string} pageId Page ID, or '' for every page.
   * @param {string} lang Locale code.
   * @returns {string[]} HTML parts to add to the card (none when there is nothing to say).
   */
  function bloodFollowUp(pageId, lang) {
    if (!bloodInstalled()) {
      return [];
    }
    const mode = getConfig().clearBlood;
    if (mode === 'off') {
      return [];
    }
    if (mode === 'always') {
      const removed = clearBlood(pageId);
      return removed > 0 ? [buildRow(t('labels.bloodRemoved', lang), String(removed))] : [];
    }
    const count = countBlood(pageId);
    if (count === 0) {
      return [];
    }
    const scope = pageId ? `page ${pageId}` : 'all';
    return [
      buildDivider(),
      buildButtonGrid(
        [button(t('ui.clearBloodCount', lang, { count }), `${COMMAND} blood clear ${scope}`)],
        1
      ),
    ];
  }

  /**
   * Handles !ced blood clear [page [pageId] | all]: removes blood laid by the
   * Blood and Honor Mod.
   *
   * @param {string[]} args Remaining arguments after 'blood'.
   * @param {string} playerId GM player ID.
   * @returns {void}
   */
  function handleBlood(args, playerId) {
    const [action, scope = 'page', wantedPage] = args;
    const lang = locale();
    if (action !== 'clear' || (scope !== 'page' && scope !== 'all')) {
      whisperError(
        playerId,
        t('errors.unknownBloodAction', lang, {
          action: [action, args[1]].filter(Boolean).join(' '),
        }),
        t('errors.bloodActionHint', lang)
      );
      return;
    }
    if (!bloodInstalled()) {
      whisperWarning(playerId, t('errors.bloodNotInstalled', lang));
      return;
    }
    let pageId = '';
    if (scope === 'page') {
      pageId = wantedPage && getObj('page', wantedPage) ? wantedPage : getPlayerPageId(playerId);
    }
    const removed = clearBlood(pageId);
    whisper(
      playerId,
      t('titles.bloodCleared', lang),
      buildRow(t('labels.bloodRemoved', lang), String(removed))
    );
  }

  /**
   * Handles !ced reset ... commands.
   *
   * @param {object} msg Roll20 chat message.
   * @param {string[]} args Remaining arguments after 'reset'.
   * @param {string} playerId GM player ID.
   * @returns {void}
   */
  function handleReset(msg, args, playerId) {
    const [scope] = args;
    const lang = locale();

    switch (scope) {
      case 'selected': {
        const tokens = getSelectedTokens(msg);
        if (tokens.length === 0) {
          whisperWarning(playerId, t('errors.noTokensSelected', lang));
          return;
        }
        const result = resetSelectedTokens(msg);
        const parts = [buildRow(t('labels.reset', lang), String(result.reset.length))];
        if (result.notTracked.length > 0) {
          parts.push(buildRow(t('labels.notTracked', lang), String(result.notTracked.length)));
        }
        whisper(playerId, t('titles.tokensReset', lang), parts.join(''));
        break;
      }

      case 'page': {
        const pageId = getPlayerPageId(playerId);
        const result = resetCurrentPageTokens(pageId);
        const parts = [buildRow(t('labels.reset', lang), String(result.reset))];
        if (result.missing > 0) {
          parts.push(buildRow(t('labels.missingTokens', lang), String(result.missing)));
        }
        parts.push(...bloodFollowUp(pageId, lang));
        whisper(playerId, t('titles.pageReset', lang), parts.join(''));
        break;
      }

      case 'all': {
        const result = resetAllTokens();
        const parts = [buildRow(t('labels.reset', lang), String(result.reset))];
        if (result.missing > 0) {
          parts.push(buildRow(t('labels.missingTokens', lang), String(result.missing)));
        }
        parts.push(...bloodFollowUp('', lang));
        whisper(playerId, t('titles.allReset', lang), parts.join(''));
        break;
      }

      default:
        whisperError(
          playerId,
          t('errors.unknownResetScope', lang, { scope }),
          t('errors.resetScopeHint', lang)
        );
    }
  }

  /**
   * Handles !ced report ... commands.
   *
   * @param {object} msg Roll20 chat message.
   * @param {string[]} args Remaining arguments after 'report'.
   * @param {string} playerId GM player ID.
   * @returns {void}
   */
  function handleReport(msg, args, playerId) {
    const [action] = args;
    const lang = locale();

    switch (action) {
      case 'refresh': {
        const result = refreshStatusReport(getPlayerPageId(playerId));
        whisper(
          playerId,
          t('titles.reportUpdated', lang),
          buildRow(t('labels.tokensInReport', lang), String(result.tokenCount))
        );
        break;
      }

      case 'selected': {
        const result = reportSelectedTokens(msg, getPlayerPageId(playerId));
        whisper(
          playerId,
          t('titles.reportUpdated', lang),
          buildRow(t('labels.selectedTokensInReport', lang), String(result.tokenCount))
        );
        break;
      }

      case 'changed': {
        const result = reportChangedTokens(getPlayerPageId(playerId));
        whisper(
          playerId,
          t('titles.reportUpdated', lang),
          buildRow(t('labels.changedTokensInReport', lang), String(result.tokenCount))
        );
        break;
      }

      case 'clear': {
        clearStatusReport();
        whisper(
          playerId,
          t('titles.reportCleared', lang),
          escapeHtml(t('confirm.reportCleared', lang))
        );
        break;
      }

      default:
        whisperError(
          playerId,
          t('errors.unknownReportAction', lang, { action }),
          t('errors.reportActionHint', lang)
        );
    }
  }

  /**
   * Handles !ced deck [view] commands.
   * Rebuilds the Command Deck journal in the specified or stored view.
   *
   * @param {string[]} args Remaining arguments after 'deck'.
   * @param {string} playerId GM player ID.
   * @returns {void}
   */
  function handleDeck(args, playerId) {
    const [viewArg] = args;
    const lang = locale();

    let view;
    if (!viewArg) {
      // No argument: use the stored view (falls back to default via getDeckView).
      view = getDeckView();
    } else if (DECK_VIEW_KEYS.includes(viewArg)) {
      view = viewArg;
    } else {
      whisperError(
        playerId,
        t('errors.unknownDeckView', lang, { view: viewArg }),
        t('errors.deckViewHint', lang)
      );
      return;
    }

    setDeckView(view);
    installControlPanelHandout(view);
    whisper(
      playerId,
      t('titles.deckUpdated', lang),
      escapeHtml(t('confirm.deckUpdated', lang, { view }))
    );
  }

  /**
   * Handles !ced journal ... commands.
   *
   * @param {string[]} args Remaining arguments after 'journal'.
   * @param {string} playerId GM player ID.
   * @returns {void}
   */
  function handleJournal(args, playerId) {
    const [action] = args;
    const lang = locale();

    if (action === 'rebuild') {
      installControlPanelHandout(getDeckView());
      installStatusHandout();
      whisper(
        playerId,
        t('titles.journalsRebuilt', lang),
        escapeHtml(t('confirm.journalsRebuilt', lang))
      );
    } else {
      whisperError(
        playerId,
        t('errors.unknownJournalAction', lang, { action }),
        t('errors.journalActionHint', lang)
      );
    }
  }

  /**
   * Handles !ced config ... commands.
   *
   * @param {string[]} args Remaining arguments after 'config'.
   * @param {string} playerId GM player ID.
   * @returns {void}
   */
  function handleConfig(args, playerId) {
    const [key, value] = args;
    const lang = locale();

    switch (key) {
      case 'hp-bar': {
        if (!VALID_HP_BARS.includes(value)) {
          whisperError(
            playerId,
            t('errors.invalidHpBar', lang, { value }),
            t('errors.invalidHpBarHint', lang, { options: VALID_HP_BARS.join(', ') })
          );
          return;
        }
        setConfig({ hpBar: value });
        whisper(
          playerId,
          t('titles.configUpdated', lang),
          buildRow(t('labels.hpBar', lang), value)
        );
        break;
      }

      case 'ac-bar': {
        if (!VALID_AC_BARS.includes(value)) {
          whisperError(
            playerId,
            t('errors.invalidAcBar', lang, { value }),
            t('errors.invalidAcBarHint', lang, { options: VALID_AC_BARS.join(', ') })
          );
          return;
        }
        setConfig({ acBar: value });
        whisper(
          playerId,
          t('titles.configUpdated', lang),
          buildRow(t('labels.acBar', lang), value)
        );
        break;
      }

      case 'clear-blood': {
        if (!VALID_CLEAR_BLOOD.includes(value)) {
          whisperError(
            playerId,
            t('errors.invalidClearBlood', lang, { value }),
            t('errors.invalidClearBloodHint', lang, { options: VALID_CLEAR_BLOOD.join(', ') })
          );
          return;
        }
        setConfig({ clearBlood: value });
        // The Command Deck shows the setting, so write it again
        installControlPanelHandout(getDeckView());
        whisper(
          playerId,
          t('titles.configUpdated', lang),
          buildRow(t('labels.clearBlood', lang), t(`ui.clearBlood_${value}`, lang))
        );
        break;
      }

      case 'ready-message':
      case 'showReadyMessage':
        setReadyMessage(value, playerId, lang);
        break;

      case 'language': {
        const normalized = normalizeLocale(value);
        if (!normalized) {
          whisperError(
            playerId,
            t('errors.invalidLanguage', lang, { value }),
            t('errors.invalidLanguageHint', lang, { locales: SUPPORTED_LOCALE_LIST })
          );
          return;
        }
        setConfig({ language: normalized });
        // Rewrite the Command Deck in the new language, on the view the GM was using
        installControlPanelHandout(getDeckView());
        renameStatusHandout();
        // Use the NEW language for the confirmation so the GM sees it's working.
        whisper(
          playerId,
          t('titles.configUpdated', normalized),
          buildRow(t('labels.language', normalized), normalized)
        );
        break;
      }

      case undefined:
      case '':
        showConfig(playerId, lang);
        break;

      default:
        whisperError(
          playerId,
          t('errors.unknownConfigKey', lang, { key }),
          t('errors.configKeyHint', lang)
        );
    }
  }

  /**
   * Whispers the current configuration with buttons to change it.
   *
   * @param {string} playerId GM player ID.
   * @param {string} lang Locale code.
   * @returns {void}
   */
  function showConfig(playerId, lang) {
    const config = getConfig();
    // The blood setting only means something with Blood and Honor installed
    const withBlood = bloodInstalled();
    whisper(
      playerId,
      t('titles.currentConfig', lang),
      [
        buildRow(t('labels.hpBar', lang), config.hpBar),
        buildRow(t('labels.acBar', lang), config.acBar),
        buildRow(t('labels.language', lang), config.language),
        withBlood
          ? buildRow(t('labels.clearBlood', lang), t(`ui.clearBlood_${config.clearBlood}`, lang))
          : '',
        buildRow(
          t('labels.showReadyMessage', lang),
          t(config.showReadyMessage ? 'ui.on' : 'ui.off', lang)
        ),
        buildDivider(),
        buildButtonGrid([
          button(t('ui.setHpBar1', lang), `${COMMAND} config hp-bar bar1`),
          button(t('ui.setHpBar2', lang), `${COMMAND} config hp-bar bar2`),
          button(t('ui.setAcBar2', lang), `${COMMAND} config ac-bar bar2`),
          button(t('ui.disableAc', lang), `${COMMAND} config ac-bar none`),
        ]),
        withBlood
          ? buildButtonGrid(
              VALID_CLEAR_BLOOD.map((mode) =>
                button(
                  `${t('labels.clearBlood', lang)}: ${t('ui.clearBlood_' + mode, lang)}`,
                  `${COMMAND} config clear-blood ${mode}`
                )
              ),
              3
            )
          : '',
        buildButtonGrid(
          [
            button(
              `${t('labels.showReadyMessage', lang)}: ${t(config.showReadyMessage ? 'ui.off' : 'ui.on', lang)}`,
              `${COMMAND} config ready-message ${config.showReadyMessage ? 'off' : 'on'}`
            ),
          ],
          1
        ),
      ].join('')
    );
  }

  /**
   * Turns the ready message at sandbox load on or off.
   *
   * @param {string} value 'on' or 'off'.
   * @param {string} playerId GM player ID.
   * @param {string} lang Locale code.
   * @returns {void}
   */
  function setReadyMessage(value, playerId, lang) {
    const on = parseOnOff(value ?? '-');
    if (on === null) {
      whisperError(
        playerId,
        t('errors.invalidOnOff', lang, { value }),
        t('errors.invalidOnOffHint', lang, { command: `${COMMAND} config ready-message on` })
      );
      return;
    }
    setConfig({ showReadyMessage: on });
    // The Command Deck shows the setting, so write it again
    installControlPanelHandout(getDeckView());
    whisper(
      playerId,
      t('titles.configUpdated', lang),
      buildRow(t('labels.showReadyMessage', lang), t(on ? 'ui.on' : 'ui.off', lang))
    );
  }

  // ---------------------------------------------------------------------------
  // Menus
  // ---------------------------------------------------------------------------

  // Load and Delete columns of the saved-encounter list.
  const ENCOUNTER_BUTTON_PX = [64, 64];

  /**
   * Whispers the main quick-action menu to a GM player.
   *
   * @param {string} playerId GM player ID.
   * @returns {void}
   */
  function showMainMenu(playerId) {
    const lang = locale();
    whisper(
      playerId,
      SCRIPT_NAME,
      [
        `<div style="font-size:0.85em;margin-bottom:4px">v${escapeHtml(SCRIPT_VERSION)} — ${escapeHtml(t('confirm.scriptReadyHint', lang, { handout: handoutName('panel', lang) }))}</div>`,
        buildDivider(),
        buildSectionLabel(t('ui.quickActions', lang)),
        buildButtonGrid([
          button('Standard Party (4)', `${COMMAND} scale preset standard`, { primary: true }),
          button('Boss', `${COMMAND} boss boss`, { primary: true }),
          button('Elite', `${COMMAND} boss elite`, { primary: true }),
          button('Minion', `${COMMAND} boss minion`, { primary: true }),
        ]),
        buildDivider(),
        buildButtonGrid([
          button(t('ui.resetSelected', lang), `${COMMAND} reset selected`, { primary: true }),
          button(t('ui.refreshReport', lang), `${COMMAND} report refresh`, { primary: true }),
        ]),
        buildDivider(),
        buildButtonGrid([
          button(t('ui.help', lang), `${COMMAND} help`),
          button(t('ui.config', lang), `${COMMAND} config`),
        ]),
      ].join('')
    );
  }

  /**
   * Whispers the help reference card to a GM player.
   *
   * @param {string} playerId GM player ID.
   * @returns {void}
   */
  function showHelp(playerId) {
    const lang = locale();
    const cmds = [
      [t('help.scaleByPreset', lang), `${COMMAND} scale preset standard`],
      [t('help.scaleByPartySize', lang), `${COMMAND} scale party 6`],
      [t('help.setHp', lang), `${COMMAND} scale hp 150`],
      [t('help.setAcModifier', lang), `${COMMAND} scale ac +2`],
      [t('help.applyPendingScaling', lang), `${COMMAND} scale apply`],
      [t('help.bossPreset', lang), `${COMMAND} boss boss`],
      [t('help.eliteMinion', lang), `${COMMAND} boss elite`],
      [t('help.legendary', lang), `${COMMAND} boss legendary`],
      [t('help.duplicateTokens', lang), `${COMMAND} reinforce duplicate 3`],
      [t('help.autonumberTokens', lang), `${COMMAND} reinforce enumerate`],
      [t('help.moveToGmLayer', lang), `${COMMAND} layer gm`],
      [t('help.moveToTokenLayer', lang), `${COMMAND} layer token`],
      [t('help.hideSelected', lang), `${COMMAND} hide`],
      [t('help.revealSelected', lang), `${COMMAND} reveal`],
      [t('help.revealById', lang), `${COMMAND} reveal --ids id1,id2`],
      [t('help.savePositions', lang), `${COMMAND} position save`],
      [t('help.restorePositions', lang), `${COMMAND} position restore`],
      [t('help.saveEncounter', lang), `${COMMAND} encounter save name`],
      [t('help.loadEncounter', lang), `${COMMAND} encounter load name`],
      [t('help.listEncounters', lang), `${COMMAND} encounter list`],
      [t('help.resetSelected', lang), `${COMMAND} reset selected`],
      [t('help.resetPage', lang), `${COMMAND} reset page`],
      [t('help.resetAll', lang), `${COMMAND} reset all`],
      [t('help.clearBlood', lang), `${COMMAND} blood clear page`],
      [t('help.clearBloodSetting', lang), `${COMMAND} config clear-blood ask`],
      [t('help.reportRefresh', lang), `${COMMAND} report refresh`],
      [t('help.reportChanged', lang), `${COMMAND} report changed`],
      [t('help.config', lang), `${COMMAND} config`],
      [t('help.setLanguage', lang), `${COMMAND} config language fr`],
      [t('help.readyMessageAtLoad', lang), `${COMMAND} config ready-message on`],
      [t('help.rebuildJournals', lang), `${COMMAND} journal rebuild`],
    ];

    const direction = getCodeDirectionStyle(lang);
    const codeStyle = direction && `;${direction}`;
    const rows = cmds.map(
      ([label, cmd]) =>
        `<div style="display:flex;justify-content:space-between;padding:1px 0;font-size:0.8em">` +
        `<span>${textHtml(label)}</span>` +
        `<code style="font-size:0.9em;color:${COLOR_ACCENT};background:transparent;border:none${codeStyle}">${escapeHtml(cmd)}</code>` +
        `</div>`
    );

    whisper(playerId, t('titles.help', lang, { name: SCRIPT_NAME }), rows.join(''));
  }

  // The welcome card (first install) and the ready card (each sandbox start,
  // when the GM turns on "Show the ready message at load"). House pattern shared
  // by MidNiteShadow7's Mods: off by default; Menu, Help, Settings and
  // Hide-at-load buttons. CED has no Help handout: its Command Deck handout is
  // the full reference, so the cards open that, and Help shows the command list.

  /**
   * Returns a button that opens the Command Deck handout, or rebuilds the
   * handouts when it is missing.
   *
   * @param {string} lang Locale code.
   * @returns {string} HTML anchor.
   */
  function commandDeckButton(lang) {
    const handout = findHandout('panel');
    const target = handout
      ? `http://journal.roll20.net/handout/${handout.id}`
      : `${COMMAND} journal rebuild`;
    return button(t('ui.commandDeck', lang), target, { primary: true });
  }

  /**
   * Builds the bold first line of a start card.
   *
   * @param {string} key Translation key.
   * @param {string} lang Locale code.
   * @returns {string} HTML.
   */
  function headline(key, lang) {
    return `<div><strong>${escapeHtml(t(key, lang, { version: SCRIPT_VERSION }))}</strong></div>`;
  }

  /**
   * Builds the ready card's body.
   *
   * @returns {string[]} HTML parts.
   */
  function buildReadyBody() {
    const lang = getConfig().language;
    return [
      headline('ready.body', lang),
      buildButtonGrid(
        [
          button(t('ui.menu', lang), COMMAND, { primary: true }),
          commandDeckButton(lang),
          button(t('ui.help', lang), `${COMMAND} help`),
          button(t('ui.settings', lang), `${COMMAND} config`),
          button(t('ui.hideReady', lang), `${COMMAND} config showReadyMessage off`),
        ],
        2
      ),
    ];
  }

  /**
   * Builds the welcome card's body (first install only).
   *
   * @returns {string[]} HTML parts.
   */
  function buildWelcomeBody() {
    const lang = getConfig().language;
    return [
      headline('ready.body', lang),
      `<div style="margin:3px 0">${escapeHtml(t('ready.welcome', lang, { command: COMMAND }))}</div>`,
      buildButtonGrid(
        [
          button(t('ui.menu', lang), COMMAND, { primary: true }),
          commandDeckButton(lang),
          button(t('ui.help', lang), `${COMMAND} help`),
          button(t('ui.settings', lang), `${COMMAND} config`),
        ],
        2
      ),
      buildNote(t('ready.hint', lang, { setting: t('labels.showReadyMessage', lang) })),
    ];
  }

  /**
   * Whispers the GM the welcome card on first install, or the ready card when
   * the setting is on. Call once from the ready handler, after the handouts
   * are made (so the Command Deck button can open the handout).
   *
   * @returns {'welcome'|'ready'|''} Which card was sent.
   */
  function sendStartMessage() {
    const s = ensureState();
    if (!s.notices.installed) {
      s.notices.installed = true;
      whisper(null, SCRIPT_NAME, buildWelcomeBody());
      return 'welcome';
    }
    if (getConfig().showReadyMessage) {
      whisper(null, SCRIPT_NAME, buildReadyBody());
      return 'ready';
    }
    return '';
  }

  /**
   * Initializes state and journals, then greets the GM: a welcome card on first
   * install, or the ready card when that setting is on.
   *
   * @returns {void}
   */
  function checkInstall() {
    log(`${SCRIPT_NAME}: Starting up.`);

    ensureState();
    dropLegacyDamageModifiers();
    applyGlobalConfig();
    installControlPanelHandout(getDeckView());
    installStatusHandout();

    log(`-=> ${SCRIPT_NAME} v${SCRIPT_VERSION} [Updated: ${SCRIPT_LAST_UPDATED}] <=-`);

    sendStartMessage();
  }

  /**
   * Registers all Roll20 event handlers.
   *
   * @returns {void}
   */
  function registerEventHandlers() {
    on('ready', checkInstall);
    on('chat:message', handleInput);
    on('chat:message', handleLegacyInput);
  }

  registerEventHandlers();
})();
