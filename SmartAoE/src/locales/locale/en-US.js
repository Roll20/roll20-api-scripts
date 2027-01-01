// English (US) text for SmartAoE: the source for every other language. Text in `backticks` is shown as code in
// the Help handout; **bold** is bold in chat. Keep {placeholders}, `code`, --parameters and commands unchanged.
const TRANSLATION = {
  titles: {
    menu: 'SmartAoE',
    settings: 'SmartAoE Settings',
    spells: 'Spell Templates',
    spell: '{name}',
    macro: 'Spell Templates Macro',
    evasion: 'Evasion',
    removed: 'Tokens at 0 HP',
  },
  welcome: {
    body: '**SmartAoE {version}** is ready. Select a caster’s token and pick a spell template, or open the Help handout for every option.',
  },
  ready: {
    body: '**SmartAoE {version}** is ready.',
    hint: 'To see a short ready card each time the API sandbox starts, turn on "{setting}" in Settings.',
  },
  buttons: {
    menu: 'Menu',
    help: 'Help',
    settings: 'Settings',
    hideReady: 'Hide at load',
    spells: 'Spell templates',
    generator: 'Shapes menu',
    macro: 'Make macro',
    clearCache: 'Clear AoE links',
    allBooks: 'All books',
    rules2014: '2014 list',
    rules2024: '2024 list',
    applyAll: 'Apply all',
    apply: 'Apply',
    undo: 'Undo',
    undoAll: 'Undo all',
    delete: 'Delete',
    deleteAll: 'Delete all',
    bringBack: 'Bring back',
    bringAllBack: 'Bring all back',
    evasion: 'Evasion',
    giveBackSlot: 'Give back the slot',
    giveBack: 'Give back',
  },
  values: {
    on: 'On',
    off: 'Off',
    none: 'None',
  },
  menu: {
    body: 'Select the caster’s token first, then choose what to draw.',
    tools: 'Tools',
    clearConfirm: 'Type YES to forget every AoE link',
  },
  shapesMenu: {
    body: 'Select the caster’s token first, then pick a shape and size.',
    atRange: 'Cast at range',
    fromCaster: 'From the caster',
    square: 'Square / cube',
    circle: 'Circle / sphere',
    pfCircle: 'PF circle / sphere',
    line: 'Line',
    cone: 'Cone (asks the angle)',
    cone5e: '5e cone',
    conePF: 'PF cone',
    variable: 'Variable',
    size: '{size} ft',
  },
  settings: {
    language: {
      label: 'Language',
      desc: 'Language for menus, messages, chat cards and the Help handout.',
    },
    spellRules: {
      label: 'Spell rules',
      desc: 'Which Player’s Handbook the spell templates follow: the spell list, sizes that changed, and the grid rule (2024: a square counts when at least half of it is covered; 2014: that rule on circular areas only).',
      options: {
        2014: '2014 rules',
        2024: '2024 rules',
      },
    },
    spellSlots: {
      label: 'Spell slots',
      desc: 'Ask which spell slot to spend when a spell is picked from the spell templates menu, and mark it off the caster’s sheet (D&D 5e sheets). “No slot” spends nothing. A typed command spends a slot only with --slot.',
    },
    showReadyMessage: {
      label: 'Show the ready message at load',
      desc: 'Whisper the GM a short card with Menu, Help and Settings buttons each time the API sandbox starts.',
    },
    controlTokColor: {
      label: 'Control token colour',
      desc: 'Colour of SmartAoE’s own control token (the reticle), so it shows up against your maps and areas. Default keeps the AoEControlToken character’s own image.',
      options: {
        default: 'Default',
        red: 'Red',
        blue: 'Blue',
        cyan: 'Cyan',
        green: 'Green',
        yellow: 'Yellow',
        orange: 'Orange',
        purple: 'Purple',
        pink: 'Pink',
        white: 'White',
        black: 'Black',
      },
    },
    aoeLayer: {
      label: 'AoE layer',
      desc: 'Layer the areas are drawn on. Automatic is the map layer in Jumpgate games, so the squares don’t cover tokens, and the token layer in Legacy games. Foreground (Jumpgate only) is above the tokens. Roll20 fades it for anyone with their own token under it.',
      options: {
        auto: 'Automatic',
        map: 'Map',
        tokens: 'Tokens',
        foreground: 'Foreground',
      },
    },
    resultsTo: {
      label: 'Results go to',
      desc: 'Who sees the results card, with its saves, damage and Apply buttons. Choose “The GM only” to keep all of it from the players; they can’t use its buttons either. --whisperAll chooses for one AoE.',
      options: {
        everyone: 'Everyone',
        caster: 'The caster’s player',
        gm: 'The GM only',
      },
    },
    damageTo: {
      label: 'Apply damage to',
      desc: 'Whose hit points Apply all and --autoApply change, for damage and healing. With “NPCs only”, player characters still roll their saves and get their markers, but their damage waits for its own Apply button, so players can take it off themselves. --damageTo chooses for one AoE.',
      options: {
        everyone: 'Everyone',
        npcs: 'NPCs only',
      },
    },
    useTokenMod: {
      label: 'Damage through TokenMod',
      desc: 'Apply damage, healing and markers with a !token-mod command, so Mods that only listen to TokenMod see them, such as a ScriptCards change:graphic trigger. Needs the TokenMod Mod. Leave it off if you don’t need it.',
    },
    defaultParameters: {
      label: 'Default parameters',
      hint: 'type none to clear',
      desc: 'Parameters added to every spell template and every button of the shapes menu, such as --aoeLayer|map. They replace the template’s own; parameters you type in a command replace them.',
    },
  },
  spells: {
    intro:
      'Select the caster’s token, then click a spell. Spells marked ⟳ last: trigger them for a creature with Trigger-Target.',
    listFor: 'Showing: {list}.',
    lists: {
      2014: '2014 Player’s Handbook and Tasha’s',
      2024: '2024 Player’s Handbook and Tasha’s',
      all: 'every book',
    },
    extra: 'Add a save, damage and markers by putting --parameters after the name, for example: {example}',
    unknown: 'There is no spell template called "{name}". Open the spell templates menu to see the list.',
    macroMade: 'The {macro} macro is ready: it opens the spell templates menu. Tick "In Bar" on the macro to show it.',
    macroUpdated: 'The {macro} macro was updated.',
    shapes: {
      sphere: '{size}-ft radius',
      cube: '{size}-ft cube',
      cone: '{size}-ft cone',
      line: '{size}-ft line',
      wideLine: '{size}-ft line, {width} ft wide',
      emanation: '{size} ft around the caster',
    },
    books: {
      2014: 'PHB 2014',
      2024: 'PHB 2024',
      tce: 'Tasha’s',
    },
  },
  slots: {
    question: 'Spell slot for {name}',
    level: 'Level {level}',
    slots: 'Level {level} slots',
    none: 'No slot',
  },
  evasion: {
    evasion: 'Evasion',
    improved: 'Improved Evasion',
    none: 'None',
    follow: 'Same as character',
    blocked: '{name} unavailable: {condition}',
    select: 'Select one or more tokens and run this again to set their Evasion.',
    has: '{name}: {value}',
    fromToken: '{name}: {value} (this token)',
    fromCharacter: '{name}: {value} (its character)',
    fromMarker: '{name}: {value} (its marker)',
    character: 'Every token of the character',
    token: 'Only the selected tokens',
    marker: 'Token markers',
    markerNote: 'A token with one of these markers has Evasion while the marker is on it.',
    markerQuery: 'Name of the token marker',
    markerClear: 'Forget {marker}',
    rules:
      'It counts for Dexterity saves (D&D 5e) and Reflex saves (Pathfinder 1e) against an AoE that does half damage on a success.',
    noMarker: 'There is no token marker called "{marker}" in this game.',
    badCommand: 'Use the buttons of the Evasion card to set who has Evasion.',
  },
  removed: {
    body: 'These tokens reached 0 HP. They are now at the back of the map layer, and nothing is deleted until you choose.',
    all: 'All of them',
    unnamed: 'Unnamed token',
    none: 'No tokens are waiting to be deleted.',
    notWaiting: 'Those tokens are no longer waiting: they were deleted or brought back already.',
    deleted: 'Deleted: {names}',
    restored: 'Brought back: {names}',
  },
  messages: {
    noForeground: 'Only Jumpgate games have a Foreground layer, so AoEs are drawn on the map layer instead.',
    helpLink: 'Open the SmartAoE help handout',
    helpMissing: 'Could not create the help handout; see the API console.',
    cacheCleared:
      'The SmartAoE cache has been cleared and all AoEs have been unlinked. Any AoEs still on the map have to be deleted by hand.',
    characterMade: 'SmartAoE made the character {name} (a default token and abilities) to use as the control token.',
    macroMade: 'SmartAoE made the collection macro {name}. You may want to trim its options to suit your game system.',
    macroFailed: 'SmartAoE could not make the collection macro {name}.',
    damageApplied: 'Applied {amount} damage to {name}',
    healed: 'Healed {name} by {amount}',
    healedMax: 'Healed {name} by {amount} (at maximum)',
    undone: 'Undone for {name}',
    tokenGone: '{name} is no longer on the map',
    alreadyApplied: 'That has been applied already. Use Undo first to apply it again.',
    nothingToUndo: 'There is nothing left to undo there.',
    damageSet: '{name}: {amount} damage, ready to apply',
    heldDamage: '{name}: {amount} damage, not applied (player character)',
    heldHealing: '{name}: {amount} healing, not applied (player character)',
    leftOut: '{name} is left out of Apply all',
    resourceSpentUp: '{alias}: {cost} used. Now {value} of {limit} used.',
    resourceSpentDown: '{alias} reduced by {cost}. Current value = {value}',
    notTriggered: '{alias}: {cost} used for an area that was removed before it was triggered.',
    gaveBack: '{alias}: {cost} given back.',
    nothingToGiveBack: '{alias}: nothing to give back, because none is used any more.',
    coneWidth: 'Unable to work out the cone width, so a 90° cone is used.',
    coneFloat:
      'A cone starts at the caster and can’t float, so a 90° cone is used. For a D&D 5e cone, use --aoeType|5econe.',
    playerColour: 'Could not use the player colour for {key}, so the default colour is used.',
    gridlessUnits:
      'Units "u" on a gridless map: the radius is worked out in pixels and will probably be much smaller than expected.',
    moveFirst: "Move the AoE's control token to draw the area before triggering it.",
  },
  errors: {
    gmOnly: 'Only the GM can do that.',
    badSetting: '"{value}" is not a value for the setting {key}.',
    badSettingHint: 'Open Settings and pick a value from the list.',
    casterOnly: 'Only the GM and the player who cast this AoE can do that.',
    cardGone: 'That card is too old to use. SmartAoE keeps the results of the last {count} cards.',
    undoFirst: 'The damage for {name} has been applied already. Undo it before you change it.',
    damageNumber:
      '"{value}" is not a whole number. Type the damage, a minus number to heal, or x to leave the target out.',
    defaultRolls:
      'Default parameters can’t hold inline rolls, because they would be rolled only once. Write the roll as <<8d6>> instead of [[8d6]].',
    noShape: 'That is not a shape. Pick one from the shapes menu.',
    imageShape: 'Only circles and squares can show an image. Leave out --aoeImage for other shapes.',
    imageSource:
      'Roll20 can’t use that image. --aoeImage needs the address of an image in your Roll20 library, which starts with https://files.d20.io/images/.',
    saveType: 'Unknown --saveType value. Use dex, ref or other.',
    selectToken: 'Select a token or give a token id to go on.',
    selectCaster: 'Select the caster’s token, or give its id with --selectedID.',
    selectTokenToPing: 'Select a token, or give its token id, to ping it.',
    selectTokenToRotate: 'Select a token to go on.',
    selectControlToken: 'Select an AoE control token (or its caster) to trigger, or give its token id.',
    notAnAoE: 'That token is not part of a SmartAoE. Select an AoE control token (or its caster).',
    noToken: 'There is no token with the id {id}.',
    noTokenMaybeDeleted: 'There is no token with the id {id}. It may have been deleted, or the id is wrong.',
    apiNeedsIds: 'When SmartAoE is called by another Mod, it must pass both --selectedID and --playerID.',
    apiNoPlayer:
      'The AoE was not made: no player has the id "{id}" that another Mod gave as --playerID. CRL’s {sample} is empty when the roll was made by a Mod and not by a player.',
    alreadyPlaced: 'This button is no longer available: the AoE from this roll has already been placed.',
    once: '--once needs an id that is new for each roll, such as {sample} from CRL 2.4.0 or later.',
    noOrigin:
      'Could not find the caster from --selectedID. If a character id was passed, check which page the player ribbon is on.',
    manyTokens: 'There are {count} tokens of {name} on the page. Select the one that is casting, then try again.',
    saveDC:
      '--dc is blank, 0 or not a number, so the save can’t be rolled. Write a number, a sum such as 13+4, or the name of a value on the caster’s sheet, such as --dc|spell_save_dc.',
    saveDCSheet:
      'Could not read a save DC for {caster}: "{name}" is missing, blank or 0 on its character sheet. Pick a caster with that value, or write the DC as a number.',
    resourceMissing: 'Resource "{name}" was not found.',
    resourceNotNumber: 'The current value of {name} is not a number ({value}).',
    resourceLimit: 'The limit for {alias} ("{limit}") was not found or is not a number{shown}.',
    resourceWrite:
      'Could not update {alias} ("{name}") on the sheet, so the AoE was not made. The sheet may not let Mods change it.',
    giveBackWrite: 'Could not give back {alias} ("{name}"). The sheet may not let Mods change it.',
    giveBackGone: 'There is nothing to give back: it was given back already, or the message is too old.',
    slotLevel: 'Write --slot|{level} to --slot|9 for {name}, --slot|ask to be asked, or --slot|none.',
    noTokenMod:
      '“Damage through TokenMod” is on, but TokenMod isn’t installed, so SmartAoE applies damage itself. Install TokenMod, or turn the setting off.',
    tokenModSilent:
      'TokenMod didn’t answer, so SmartAoE applied the damage itself. Check that TokenMod is running, or turn off “Damage through TokenMod”.',
    tokenModLoop:
      '{name} changed more than 10 times in a minute, so a trigger may be setting itself off. SmartAoE applied the last change without TokenMod to stop it.',
    slotNotUsed: '{name} doesn’t use a spell slot here. For anything else it costs, use --resource.',
    slotGone: 'That question is too old, or its area has been placed already. Pick the spell again.',
    notEnoughUp: 'Not enough {alias}! {alias} used = {current} of {limit}, cost = {cost}',
    notEnoughDown: 'Not enough {alias}! Current {alias} = {current}, cost = {cost}',
    createFailed: 'Roll20 could not make the AoE drawing, so the AoE was not made.',
    offMap: 'The --offset given would put the control token off the map.',
    size: 'Write --size as the full width of a circle or square, for example --size|5ft. Use --radius for other shapes.',
    selfShape:
      'Only a floating circle or square with a set radius can use --controlTokName|self (for example --aoeType|circle, float with --radius|15ft).',
    controlTokColor: '--controlTokColor needs one of these colours: {colours}.',
    noControlCharacter: 'The character "{name}" must be in the journal with a default token.',
    noDefaultToken: 'The character "{name}" has no default token, so the AoE could not be made.',
    remakeCharacter:
      'The quickest fix is to delete or rename that character, then restart the API sandbox: SmartAoE makes a new one with its token and abilities.',
    setDefaultToken:
      'To give the character a default token yourself, put the token on the map and select it, then edit the character and set the selected token as its default token.',
    gmToldNoToken:
      'The AoE could not be made: the character "{name}" has no default token. The GM has been told how to fix it.',
    noControlSide: 'The control token has no side {side} (it has {count}).',
    noImage:
      'Could not find the image of the default token of {name}. The image must be uploaded to your Roll20 library.',
    unexpected: 'Something went wrong: {message}',
    rollsFailed: 'Something went wrong while processing the rolls. Roll20 said: {message}',
    jukebox: 'There is no jukebox track called {name} in this game.',
    offsetNotNumber: 'The --offset is not a number. Write it as --offset|x,y in squares.',
    offsetRange: 'The --offset is too far. Write it as --offset|x,y in squares (50 at most).',
    resourceCost: 'The --resource cost is not a number ({value}).',
    turnValue: 'The --turnorder value is not a number, so 0 is used.',
    turnFormula: 'The --turnorder formula is not a number, so it is left out.',
    blockedBy: 'Unknown --blockedBy value. Use walls, "walls, spread" or none.',
    whisperAll: 'Unknown --whisperAll value. Use gm, caster or everyone.',
    damageTo: 'Unknown --damageTo value. Use npcs or everyone.',
    layer: 'Unknown --aoeLayer value. Use objects, token, gm, map or foreground.',
    ignore: 'Write --ignore as --ignore|attributeName,value.',
    unknownParameter: 'Unknown parameter: --{name}.',
    inlineRoll:
      'Inline roll {index} has no result. Another Mod probably sent this command on without its rolls, as SelectManager’s !forselected does. Write the roll as <<formula>> instead of [[formula]], for example --damageFormula1|<<8d6>>, so SmartAoE rolls it itself.',
  },
  card: {
    target: 'Target',
    roll: 'Roll',
    passFail: 'P/F?',
    damage: 'Dam.',
    dmg: 'Dmg:',
    pass: 'P',
    fail: 'F',
    unnamed: 'Target_{n}',
    editQuery: 'Damage for {name} (x leaves it out)',
    held: 'Not applied automatically',
    editTitle: 'Change the damage, or leave this target out',
    resistance: 'resistance',
    vulnerability: 'vulnerability',
    immunity: 'immunity',
    savePassed: 'save passed',
    nothingSet:
      'This AoE has no save or damage set, so nothing was rolled. Add them with --dc, --saveFormula, --damageFormula1.',
  },
  handout: {
    versionLabel: 'Version',
    subtitle: 'Help & Reference',
    overview: {
      heading: 'Overview',
      body: 'SmartAoE draws areas of effect on gridded maps and decides consistently which squares and creatures are inside. It can roll saving throws, apply damage (with resistances, vulnerabilities and immunities), add condition markers and post a results card. This handout is GM-only and is rebuilt every time the Mod loads.',
    },
    quickStart: {
      heading: 'Quick start',
      steps: [
        'Select the caster’s token and run `!smartaoe menu`, then pick a spell template (or run a `!smartaoe` macro of your own; the `AoEGenerator` macro whispers a menu of plain shapes).',
        'Move the control token (the reticle) to aim; cones and lines run from the caster towards it.',
        'Select the control token and run `!smarttrigger` (token action Trigger-ALL). Saves are rolled and a results card is posted.',
        'With `--autoApply|true` damage and markers are applied at once; otherwise use Apply all or the buttons on the card. Click a target’s damage to change it or leave the target out, and use Undo to take a result back.',
        'Delete the control token (or use `--instant|true`) to remove the AoE.',
      ],
    },
    spells: {
      heading: 'Spell templates',
      intro:
        'Ready-made shapes for common area spells and attacks from the 2014 and 2024 Player’s Handbooks and Tasha’s Cauldron of Everything. Only the name, shape and size are given: add the save, damage and markers your game needs as extra parameters. The Spell rules setting picks the list and the grid rule.',
      usage: [
        'Menu: `!smartaoe spells` (add `2014`, `2024`, `tce` or `all` for another list), or the AoESpells macro made by `!smartaoe spells macro`.',
        'One spell: `!smartaoe spell fireball`, with your own parameters after it, for example `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire`.',
        'Spell slots: add `--slot|3` to spend a slot of that level from the caster’s sheet, or `--slot|ask` to be asked. Turn on the Spell slots setting to be asked by every spell in the menu. Cantrips, class features and Dragon’s Breath never ask. Pact Magic slots on the 2024 sheet can’t be spent with `--slot` or `--resource`: the sheet gives Mods no name for them.',
        'With nothing added, the results card shows only who is inside the area, with dashes instead of rolls.',
        'Spells marked ⟳ make an area that lasts: trigger it for a creature that enters it or starts its turn in it with Trigger-Target (`!smartquery`). The others are removed once triggered.',
        'Cubes and spheres float: move the control token to place them. Emanations move with the caster.',
      ],
      colSpell: 'Spell',
      colShape: 'Shape',
      colBooks: 'Books',
      colCommand: 'Command',
    },
    commands: {
      heading: 'Commands',
      colCommand: 'Command',
      colDesc: 'Description',
      create: 'Create an AoE for the selected token (or --selectedID). See Parameters below.',
      menu: 'Whisper the menu: spell templates, shapes, settings and help.',
      spells:
        'Whisper the spell templates menu; add 2014, 2024, tce or all for another list, or macro to make the AoESpells macro.',
      spell: 'Create the AoE of one spell template for the selected token; extra parameters are added after it.',
      set: 'Show the settings, or change one (GM only).',
      evasion: 'Set which characters, tokens or token markers have Evasion or Improved Evasion (GM only).',
      removed: 'List the tokens removed at 0 HP, to delete them or bring them back (GM only).',
      help: 'Rebuild this help handout and whisper a link to it.',
      trigger:
        'Trigger the selected control token’s AoE (or the one whose id is given) on everything inside it. Selecting one of the AoE squares also works.',
      query:
        'Trigger only the AoEs that overlap a token’s square, e.g. `!smartquery @{target|Choose a Target|token_id}` for start/end-of-turn effects.',
      rotate: 'Move a cone’s origin to the next corner or face of the caster.',
      remove: 'Remove all AoEs and control tokens linked to the selected token.',
      clearCache:
        'Forget every stored AoE link in the game (tokens and drawings stay). Use only if links are corrupted.',
      apply: 'Used by the buttons on the results card. Not normally typed by hand.',
    },
    params: {
      heading: '!smartaoe parameters',
      intro: 'Parameters are case-insensitive. Yes/no options accept true/yes/1 and false/no/0.',
      colParameter: 'Parameter',
      colValues: 'Values',
      colDefault: 'Default',
      groups: {
        shape: 'Shape and placement',
        control: 'Control token and appearance',
        saves: 'Saves, damage and markers',
        card: 'Chat card',
      },
      rows: {
        aoeType: {
          values:
            'line, square, circle, PFcircle, wall, cone[, angle], PFcone, 5econe; add ", float" to squares and circles to detach them',
          def: 'line',
        },
        radius: { values: 'number with units (30ft, 6u), bare number = pixels, or variable', def: 'variable' },
        size: {
          values: 'full width of a circle or square (5ft is one 5 ft square); --radius is half the width',
          def: 'none',
        },
        width: { values: 'wall thickness (wall only)', def: '1 square' },
        origin: { values: 'center, nearest, or "nearest, face"', def: 'center' },
        offset: { values: 'x, y offset of the origin from the caster, in grid squares', def: '0, 0' },
        forceIntersection: { values: 'snap the control token to grid intersections', def: 'auto' },
        minArea: { values: 'fraction (0–1) of a square / token that must be covered', def: '0.01' },
        instant: { values: 'delete the control token once triggered', def: 'false' },
        affectsCaster: { values: 'the caster can be affected', def: 'false' },
        blockedBy: {
          values: 'walls (stop at walls and closed doors), "walls, spread" (also flow round corners) or none',
          def: 'none',
        },
        aoeLayer: {
          values: 'objects/token, gm, map or foreground (map avoids the Jumpgate layering issue)',
          def: 'from the setting',
        },
        ids: {
          values: 'caster token id / controlling player id (for calls from other Mods)',
          def: 'selection',
        },
        once: {
          values:
            'an id that only one AoE can be made with, so when several buttons offer the same effect only the first click places it; CRL gives one for each roll',
          def: 'none',
        },
        controlTokName: { values: 'character whose default token is used, or self', def: 'AoEControlToken' },
        controlTokSize: { values: 'size in squares / side of a multi-sided token', def: '1 / default' },
        controlTokColor: {
          values:
            'colour of the AoEControlToken reticle: default, red, blue, cyan, green, yellow, orange, purple, pink, white, black',
          def: 'from the setting',
        },
        isDrawing: { values: 'control token drawing flag / tooltip text', def: 'false / none' },
        aoeColor: { values: '#RRGGBBAA fill / #RRGGBB outline, or player', def: '#ff000050 / #ff0000' },
        gridColor: { values: 'grid-line colour (alpha 00 hides) / outline without fill', def: '#000000 / false' },
        aoeImage: {
          values:
            'address of an image in your Roll20 library, shown under the creatures instead of the squares (circles and squares only)',
          def: 'none',
        },
        fx: { values: 'Roll20 effect <type>-<colour> on each affected square', def: 'none' },
        sounds: { values: 'jukebox track names', def: 'none' },
        turnorder: { values: 'name, value, formula, linked', def: 'linked' },
        dc: {
          values: 'save DC: a number, a sum such as 13+4, or a value on the caster’s sheet such as spell_save_dc',
          def: '0',
        },
        saveFormula: {
          values:
            'a named save: 5eSTR, 5eDEX, 5eCON, 5eINT, 5eWIS, 5eCHA (D&D 5e); pf1FORT, pf1REF, pf1WILL (Pathfinder by Roll20 sheet); pfcFORT, pfcREF, pfcWILL (Pathfinder Community sheet); pf2FORT, pf2REF, pf2WILL (Pathfinder Second Edition by Roll20 sheet). Or a formula of your own: <<…>> and a{…} roll for each target, but [[…]] is rolled once, so every target gets the same result',
          def: 'none',
        },
        noSave: {
          values: 'no save (assumed when there is no --saveFormula) / attrName, value to leave characters out',
          def: 'false / none',
        },
        evasion: {
          values:
            'dex, ref or other: what a --saveFormula of your own rolls / true or false: whether Evasion counts, whatever the save',
          def: 'from the save / auto',
        },
        damageFormula: {
          values: 'number or roll each, up to 10 formulas; negative heals; any of them can be used alone',
          def: 'none',
        },
        damageType: { values: 'damage type of each formula', def: 'none' },
        damageSaveRule: { values: 'operation on a successful save', def: '*0.5' },
        bar: { values: 'bar(s) to change, e.g. 3,1 / apply without the chat buttons', def: '1 / false' },
        damageTo: {
          values:
            'npcs or everyone: whose hit points Apply all and --autoApply change. With npcs, a player character’s damage waits for its own Apply button',
          def: 'from the setting',
        },
        defences: {
          values:
            'attributes listing the target’s defences; AoEs count as magical, so types resisted only from nonmagical attacks are ignored',
          def: 'npc_resistances …',
        },
        rules: { values: 'operation for resistance / vulnerability (immunity is *0)', def: '*0.5 / *2' },
        resource: {
          values:
            'attrName, cost, alias, limit: a resource (e.g. a spell slot) the caster spends. It counts down to 0, or with a limit (a number, max or an attribute) counts up to it. 2024-sheet spell slots (lvlN_slots_expended) count up to lvlN_slots_total without a limit',
          def: 'cost 1',
        },
        globalDamage: {
          values:
            'true: add the Global Damage Modifiers ticked on the caster’s D&D 5e (2014) sheet, such as Rage, each with its own damage type. Healing is left as it is. The 2024 sheet doesn’t have them',
          def: 'false',
        },
        slot: {
          values:
            'only with !smartaoe spell: the level of the spell slot to spend (3), ask to be asked, or none. If the area is removed before it is triggered, you are offered the slot back',
          def: 'none',
        },
        conditions: { values: 'marker(s) on a failed / passed save (@# adds a number)', def: 'none' },
        zeroHP: {
          values:
            'marker when the last bar reaches 0 / move the token off the board at 0 and ask the GM to delete it or bring it back',
          def: 'none / false',
        },
        casterCondition: { values: 'marker on the caster, or "marker, onFail"', def: 'none' },
        cardText: { values: 'card title, subtitles and description (%br% = line break)', def: 'SmartAoE' },
        hideNames: { values: 'show targets as Target_1, Target_2…', def: 'false' },
        whisper: {
          values:
            'who gets the whole card: gm (the GM only), true or caster (the caster’s player), false or everyone / true whispers only the results to the GM',
          def: 'from the setting / false',
        },
        styling: {
          values:
            '--titleCardBackground, --titleFontFace/Color/Size, --bodyFontFace/Size, --tableBGColor, --evenRowBackground, …',
          def: 'see README',
        },
      },
    },
    examples: {
      heading: 'Examples',
      oneTarget: 'One target, such as Inflict Wounds: an area of one square',
      cube: '20 ft cube that floats freely',
      cone: '5e cone that turns round the caster',
      fireball: 'Fireball: DEX save, half damage, 0 HP marker',
      extraDamage:
        'Extra damage from features, all in one roll: a 1d10 breath weapon with Brutal Strike, Frenzy and Rage',
      healing: 'Healing with no save',
      sheetRoll:
        'Use a damage roll made on the character sheet (needs the Customizable Roll Listener Mod): roll on the sheet, then click the button in chat. If several tokens share the character, select the caster first',
    },
    grid: {
      heading: 'Grid rules by game system',
      intro:
        'Two settings decide which squares and creatures an AoE hits: `--minGridArea` (how much of a square must be covered for it to count) and `--minTokArea` (how much of a token must be in the counted squares). Both default to `0.01`, so almost any overlap counts. Set them to match your game’s rules:',
      colRules: 'Rules',
      colSettings: 'Settings',
      rows: [
        [
          'D&D 5e 2024: an area covering at least half a square affects the whole square',
          '`--minGridArea|0.5`; cones with `--aoeType|5econe`',
        ],
        [
          'D&D 5e 2014, DMG: the half-square rule is given for circular areas (spheres, cylinders)',
          '`--minGridArea|0.5` on circles; the defaults on other shapes',
        ],
        [
          'D&D 5e 2014, Xanathar’s template method: a square counts if any part of it is under the template',
          'The defaults (`0.01` / `0.01`); cones with `5econe`',
        ],
        [
          'Pathfinder 1e, D&D 3.5, Starfinder 1e: bursts and cones start at a grid intersection, every second diagonal counts double, and a square is in the area if its far edge is',
          '`--aoeType|PFcircle, float` or `PFcone` with `--forceIntersection|1` (tests each square’s farthest corner)',
        ],
        [
          'Pathfinder 2e, Starfinder 2e: bursts start at a grid corner and are measured like movement; a creature is hit if any square of its space is in the area',
          '`PFcircle` with `--forceIntersection|1` for bursts, `PFcone` for cones, `line` for lines; keep `--minTokArea` at `0.01`. Emanations (from the sides of a creature’s space) aren’t modelled exactly: a `PFcircle` from a Medium creature’s centre is closest',
        ],
        ['Templates where any creature the template touches is affected', 'The defaults (`0.01` / `0.01`)'],
        [
          'A square counts only if its centre is in the area',
          'No exact setting; `--minGridArea|0.5` is closest for circles',
        ],
      ],
      ruling:
        '**The drawn squares are the ruling.** SmartAoE works out how much of each square the shape covers and draws only the squares that count, so there is no template edge to judge by eye, whichever rule you use.',
      size: '**Creature size.** Hits are decided by squares, not by how much of a creature the area covers. A token is hit when at least `--minTokArea` of it lies in counted squares. With the default `0.01`, a Tiny creature in a counted square is hit however small its token, and a token that straddles squares is hit if any part of it is in a counted square. Raise `--minTokArea` (e.g. `0.5`) only if your table wants most of a creature’s space to be inside.',
      note: 'SmartAoE needs a gridded page. These are guides: check your rulebook, as tables often house-rule areas of effect.',
    },
    integration: {
      heading: 'Other Mods',
      body: 'Mods can react to SmartAoE’s token changes with `SmartAoE.ObserveTokenChange(fn)`, and read the 0 HP marker tags it has used with `SmartAoE.ZeroHPMarkers()`. HealthColors uses both. For Mods that only listen to TokenMod, turn on the Damage through TokenMod setting. ScriptCards triggers also need the attribute `listen_to_tokenmod` set to `1` on the `ScriptCards_Triggers` character.',
    },
    tips: {
      heading: 'Tips and known limitations',
      rows: [
        [
          'Reduced damage',
          'Hover over a target’s damage on the results card to see what changed it, e.g. “32 fire → 16 (resistance) → 8 (save passed)”.',
        ],
        [
          'Jumpgate layering',
          'In Jumpgate the AoE squares can cover tokens (a Roll20 issue). Run `!smartaoe set aoeLayer auto`, or add `--aoeLayer|map`. The control token stays on top, so you can always move it. If an area on “Foreground” doesn’t show, the game is open in Legacy, which can’t draw that layer: choose “Map”.',
        ],
        [
          'Slow to redraw',
          'Every square is drawn again each time the control token moves. If that is slow on your computer, draw less with `--outlineOnly|true` or `--aoeImage`. To use it everywhere, put it in the Default parameters setting.',
        ],
        [
          'Attached squares and circles',
          'Fixed-radius squares and circles without `float` only fit one-square casters.',
        ],
        [
          'Line lengths',
          'Lines use true distance, so diagonals are shorter than 5e grid counting. Leave out `--radius` and place the token by hand for an exact count.',
        ],
        [
          'Called from other Mods',
          'Pass `--selectedID` and `--playerID`, or install SelectManager and run `!smconfig +playerid` once.',
        ],
        [
          '!forselected and inline rolls',
          'SelectManager’s `!forselected` drops inline rolls, so write rolls as `<<…>>` instead of `[[…]]`, e.g. `--damageFormula1|<<8d6>>`.',
        ],
        [
          '2024 (Beacon) sheets',
          'Use the Mod Script Sandbox v1.5. Saves, damage-type attributes, `--ignore` and `--resource` read the 2024 sheet; spell slots (`lvlN_slots_expended`) count up to `lvlN_slots_total`. Magic Resistance comes from a feature of that name. Damage to a bar linked to the sheet’s hit points (`hp`) changes the sheet too. If its hit points have never been changed on the sheet, Roll20 changes only the bar: change them there once.',
        ],
        [
          'Player character or NPC?',
          'With “NPCs only”, SmartAoE goes by the sheet. A D&D or Pathfinder character is an NPC when its sheet is set to NPC, and on the 2024 sheet also when it has a challenge rating. Where the sheet doesn’t say, a character that no player controls is an NPC.',
        ],
        [
          'No default token',
          'The `AoEControlToken` character needs a default token. If a message says it has none, delete or rename the character and restart the API sandbox: SmartAoE makes a new one.',
        ],
        ['Stale links', 'If AoEs stop matching the map (e.g. after copying pages), run `!smartclearcache`.'],
        [
          'Pictures in chat buttons',
          'Roll20 drops the link of a chat button when a colon comes before any `/`, `?` or `#` in its command, so clicking it does nothing. If a button with a picture does nothing, leave out the `https://`: `--aoeImage|files.d20.io/images/…`.',
        ],
      ],
    },
    settings: {
      heading: 'Settings',
      intro: 'Change these with `!smartaoe set`, or on the Mod’s page in the API Scripts screen.',
      colKey: 'Setting',
      colName: 'Name',
      colDesc: 'Description',
    },
    languages: {
      heading: 'Languages',
      body: 'SmartAoE’s menus, messages, chat cards and this handout can be shown in these languages. Spell names and --parameters stay in English.',
      switch: 'Click a code to switch to that language.',
      colCode: 'Code',
      colName: 'Language',
      colNative: 'Native name',
    },
    credits: {
      heading: 'Credits',
      original: 'Original author:',
      maintainer: 'Maintained by',
    },
    footer: 'Full documentation: wiki.roll20.net/SmartAoE',
  },
};

export default TRANSLATION;
