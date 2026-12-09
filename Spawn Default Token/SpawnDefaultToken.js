/*
    Select an existing token, then call !Spawn --name|<CharToSpawn> --optionalArgs

    Description of syntax:
    !Spawn {{
      --name|        < charName >    //(REQUIRED) name of the character whose default token we want to spawn
      --ids|         < tokenID,tokenID... >          //GM or Mods only. Use these token IDs in place of the selected token(s), e.g. when another Mod (It's a Trap!, a macro Mod) sends the command. Commas or spaces between IDs
      --targets|     < #, optional text >           //Destination override. Instead of using selected token(s) as origin, use target token(s). If commas are to be included in Text, use replacement value %comma%
      --qty|         < # >           //How many tokens to spawn at each origin point. DEFAULT = 1
      --offset|      < #,# >         //X,Y pos or neg shift in position of the spawn origin point(s) relative to the origin token(s), in number of SQUARES
                                            //DEFAULT = 0,0  // (NOTE: a POSITIVE Y offset means LOWER on the map)
      --placement|   < option >      //How to arrange the tokens relative to the origin point (+ offset)
                                            //'stack'      : (DEFAULT) All tokens will be stacked on top of each other
                                            //'row'        : A horizontal row of tokens
                                            //'column,col' : A vertical column of tokens
                                            //'surround'   : A clockwise spiral placement around origin token, starting at top  (NOTE: any supplied offset will be ignored)
                                            //'grid #'     : A square grid with "#" tokens per row. Raster left to right
                                            //'burst #'    : An expanding diagonal distribution of tokens starting "#" squares from the 4 origin token corners. Large qty will form an "X" pattern
                                            //'cross #'    : "evenly" distributed vert/horiz qty, starting directly above origin by # squares. Large qty will form a "+" pattern
                                            //'random,rand #' : randomly populates tokens within a (# by #) square grid
      --size|        < #,# >                //DEFAULT = the default token's own size (1,1 if it has none) - How many SQUARES wide and tall are the spawned tokens? Use --size|1 for the old 1x1 behaviour
      --side|        < # or rand>           //DEFAULT = 1. Sets the side of a rollable table token.
                                                    // #              : Sets the side of all spawned tokens to "#"
                                                    // 'rand,random'  : Each spawned token will be set to a random side
      --order|       < option >             //The z-order of the token. (NOTE: a recent Roll20 "feature" will always put character tokens with sight above those without, so YMMV.)
                                                    // toFront,front,top,above  : Spawn token moved to front
                                                    // toBack,back,bottom,below : Spawn token moved to back
      --light|       < #,# >                //Set light radius that all players can see.
                                                    //For Legacy Dynamic Lighting (LDL):
                                                        //First # is the total radius of the light (light_radius)
                                                        //Second # is the start of dim light (light_dimradius) (so: 10,5 will be 10 ft of total light, with dim radius starting at 5ft)
                                                    //For Updated Dynamic Lighting (UDL):
                                                        //First # is the radius of bright light (bright_light_distance)
                                                        //Second # is the additional radius of dim light (so: 10,5 will be 10ft of bright light + 5ft of dim light)
      --mook|        < yes/true/1/no/false/0 >      //DEFAULT = false (the "represents" characteristic of the token is removed so changes to one linked attribute, e.g. hp, will not propagate to other associated tokens.
                                                        //If set to true, linked attributes will affect all tokens associated with that sheet
      --force|       < yes/true/1/no/false/0 >      //DEFAULT = false. The origin point is by default relative to the geometric center of the origin token
                                                        //Origin tokens of larger than 1x1 may spawn tokens in between squares, which may be strange depending on the specific case
                                                        //Set to true in order to force the token to spawn in a full square
      --sheet|       < charName2 >          //DEFAULT = selected character. The character sheet in which to look for the supplied ability
                                                    //useful if the ability exists on a "macro mule" or simply another character sheet
      --ability|     < abilityName >        //The ability to trigger after spawning occurs. With caveats s described below
      --fx|          < type-color >         //Trigger FX at each origin point.
                                                    //Supported types are: bomb,bubbling,burn,burst,explode,glow,missile,nova,splatter
                                                    //Supported colors are: acid,blood,charm,death,fire,frost,holy,magic,slime,smoke,water
      --bar1|        < currentVal/optionalMax optional "KeepLink">            //overrides the token's bar1 current and max values. Max is optional. Default is to remove bar1_link. If "KeepLink" is appended, the bar1_link will be preserved
      --bar2|        < currentVal/optionalMax optional "KeepLink">            //overrides the token's bar2 current and max values. Max is optional. Default is to remove bar2_link. If "KeepLink" is appended, the bar2_link will be preserved
      --bar3|        < currentVal/optionalMax optional "KeepLink">            //overrides the token's bar3 current and max values. Max is optional. Default is to remove bar3_link. If "KeepLink" is appended, the bar3_link will be preserved
      --expand|      < #frames, delay, optional yes/true/1 >         //DEFAULT = 0,0,false. Animates the token during spawn. Expands from size = 0 to max size. If third param =true, will delete spawned token after animation completes
                                                        //#frames: how many frames the expansion animation will use. Start with something like 20
                                                        //delay: how many milliseconds between triggering each frame? Start with something like 50. Any less than 30 may appear instant
      --deleteSource|  < yes/true/1/no/false/0 >    //DEFAULT = false. Deletes the selected token(s) upon spawn
      --deleteTarget|  < yes/true/1/no/false/0 >    //DEFAULT = false. Deletes the target token(s) upon spawn
      --resizeSource|  < #,# <optional #frames, #delay> >    //DEFAULT = n/a. Animates the selected token(s) during spawn.
                                                        //#,#: the new size of the selected token(s). If any dimension is set to 0, it will delete the token after animation
                                                        //#frames: DEFAULT = 20. how many frames the animation will use.
                                                        //delay: DEFAULT = 50. how many milliseconds between triggering each frame? Anything less than 30 may appear instant
      --resizeTarget|  < #,# <optional #frames, #delay> >    //DEFAULT = n/a. Animates the target token(s) during spawn.
                                                        //#,#: the new size of the target token(s). If any dimension is set to 0, it will delete the token after animation
                                                        //#frames: DEFAULT = 20. how many frames the animation will use.
                                                        //delay: DEFAULT = 50. how many milliseconds between triggering each frame? Anything less than 30 may appear instant
      --rotation|    < # or rand/random >               //DEFAULT = 0. Rotation of the spawned tokens in degrees
      --layer| < object/token/map/gm >                  //DEFAULT = token(s) spawn on the same layer as the selected token(s). May explicitly set to spawn on a different layer.
      --isDrawing| < yes/true/1/no/false/0 >            //DEFAULT = false. Spawn the tokens as drawings
      --tokenName| < some name >                        //optional override for the token name - allows token name to be different than the character name
      --tooltip| < some text >                          //optional tooltip for the spawned tokens
      --controlledby| <optional +> <comma-delimited list of playerIDs or displayNames>   //adds or replaces the  controlledby property of the CHARACTER SHEET defined by the --name command
      --tokenProps|<prop1:val1,prop2:val2...>           //sets various token properties. Use %comma% for a comma inside a value; values may contain colons.
                                                        //On/off properties (showname, showplayers_*, fliph...) take true/yes/1 or false/no/0. Valid properties include:
                                                            name,statusmarkers,bar1_value,bar1_max,bar2_value,bar2_max,bar3_value,bar3_max,top,left,
                                                            width,height,rotation,layer,aura1_radius,aura1_color,aura2_radius,aura2_color,aura1_square,
                                                            aura2_square,tint_color,light_radius,light_dimradius,light_angle,light_losangle,light_multiplier,
                                                            light_otherplayers,light_hassight,flipv,fliph,bar1_link,bar2_link,bar3_link,represents,layer,
                                                            isdrawing,name,gmnotes,showname,showplayers_name,showplayers_bar1,showplayers_bar2,showplayers_bar3,
                                                            showplayers_aura1,showplayers_aura2,playersedit_name,playersedit_bar1,playersedit_bar2,
                                                            playersedit_bar3,playersedit_aura1,playersedit_aura2,lastmove,tooltip,show_tooltip,
                                                            adv_fow_view_distance,has_bright_light_vision,has_night_vision,night_vision_distance,
                                                            emits_bright_light,bright_light_distance,emits_low_light,low_light_distance,has_limit_field_of_vision,
                                                            limit_field_of_vision_center,limit_field_of_vision_total,has_limit_field_of_night_vision,
                                                            limit_field_of_night_vision_center,limit_field_of_night_vision_total,has_directional_bright_light,
                                                            directional_bright_light_center,directional_bright_light_total,has_directional_dim_light,
                                                            directional_dim_light_center,directional_dim_light_total,bar_location,compact_bar,
                                                            light_sensitivity_multiplier,night_vision_effect,lightColor
    }}
*/
// API_Meta: the line offset other Mods use to report the right line in errors. Every Mod shares
// this one global object, so it has to stay a top-level var.
var API_Meta = API_Meta || {};
API_Meta.Spawn = { offset: Number.MAX_SAFE_INTEGER, lineCount: -1 };
try {
  throw new Error('API_Meta offset');
} catch (e) {
  API_Meta.Spawn.offset =
    Number.parseInt(e.stack.split(/\n/)[1].replace(/^.*:(\d+):.*$/, '$1'), 10) - 91;
}

const SpawnDefaultToken = (() => {
  const scriptName = 'SpawnDefaultToken';
  const version = '0.28';

  const UNIT = 70; //pixels in one Roll20 unit (one square when the page grid is 1)
  const NOT_SET = -999; //marks an option the user did not give
  const SPEAKER = 'SpawnAPI';

  const TRUE_WORDS = new Set(['true', 'yes', '1']);
  const FALSE_WORDS = new Set(['false', 'no', '0']);
  const FX_TYPES = [
    'bomb',
    'bubbling',
    'burn',
    'burst',
    'explode',
    'glow',
    'missile',
    'nova',
    'splatter',
  ];
  const FX_COLOURS = [
    'acid',
    'blood',
    'charm',
    'death',
    'fire',
    'frost',
    'holy',
    'magic',
    'slime',
    'smoke',
    'water',
  ];
  const VALID_ARGS =
    'help, settings, name, ids, targets, qty, offset, placement, force, size, side, order, light, mook, sheet, ability, fx, bar1, bar2, bar3, expand, deleteSource, deleteTarget, resizeSource, resizeTarget, rotation, layer, isDrawing, tokenName, tooltip, tokenProps, controlledby';
  const VALID_PLACEMENTS = 'stack, row, col/column, surround, grid #, burst #, cross #, random #';
  const SIMPLE_PLACEMENTS = {
    stack: 'stack',
    row: 'row',
    col: 'column',
    column: 'column',
    surround: 'surround',
  };
  const COUNTED_PLACEMENTS = [
    {
      pattern: /grid/i,
      name: 'grid',
      field: 'gridCols',
      error: 'Invalid grid row length supplied ("%s"). Format is --placement|grid #',
    },
    {
      pattern: /burst/i,
      name: 'burst',
      field: 'burstRad',
      error: 'Invalid burst radius supplied ("%s"). Format is --placement|burst #',
    },
    {
      pattern: /cross/i,
      name: 'cross',
      field: 'crossRad',
      error: 'Invalid cross radius supplied ("%s"). Format is --placement|cross #',
    },
    {
      pattern: /rand/i,
      name: 'random',
      field: 'gridCols',
      error: 'Invalid random grid row length supplied ("%s"). Format is --placement|random #',
    },
  ];

  //token properties which may be set for spawned tokens with --tokenProps
  const TOKEN_ATTRIBUTES = new Set([
    'name',
    'statusmarkers',
    'bar1_value',
    'bar1_max',
    'bar2_value',
    'bar2_max',
    'bar3_value',
    'bar3_max',
    'top',
    'left',
    'width',
    'height',
    'rotation',
    'layer',
    'aura1_radius',
    'aura1_color',
    'aura2_radius',
    'aura2_color',
    'aura1_square',
    'aura2_square',
    'tint_color',
    'light_radius',
    'light_dimradius',
    'light_angle',
    'light_losangle',
    'light_multiplier',
    'light_otherplayers',
    'light_hassight',
    'flipv',
    'fliph',
    'bar1_link',
    'bar2_link',
    'bar3_link',
    'represents',
    'isdrawing',
    'gmnotes',
    'showname',
    'showplayers_name',
    'showplayers_bar1',
    'showplayers_bar2',
    'showplayers_bar3',
    'showplayers_aura1',
    'showplayers_aura2',
    'playersedit_name',
    'playersedit_bar1',
    'playersedit_bar2',
    'playersedit_bar3',
    'playersedit_aura1',
    'playersedit_aura2',
    'lastmove',
    'tooltip',
    'show_tooltip',
    'adv_fow_view_distance',
    'has_bright_light_vision',
    'has_night_vision',
    'night_vision_distance',
    'emits_bright_light',
    'bright_light_distance',
    'emits_low_light',
    'low_light_distance',
    'has_limit_field_of_vision',
    'limit_field_of_vision_center',
    'limit_field_of_vision_total',
    'has_limit_field_of_night_vision',
    'limit_field_of_night_vision_center',
    'limit_field_of_night_vision_total',
    'has_directional_bright_light',
    'directional_bright_light_center',
    'directional_bright_light_total',
    'has_directional_dim_light',
    'directional_dim_light_center',
    'directional_dim_light_total',
    'bar_location',
    'compact_bar',
    'light_sensitivity_multiplier',
    'night_vision_effect',
    'lightColor',
  ]);
  //token properties that are true/false. Values such as "0", "false" or "no" must turn these off
  const BOOLEAN_ATTRIBUTES = new Set([
    'aura1_square',
    'aura2_square',
    'light_otherplayers',
    'light_hassight',
    'flipv',
    'fliph',
    'isdrawing',
    'showname',
    'showplayers_name',
    'showplayers_bar1',
    'showplayers_bar2',
    'showplayers_bar3',
    'showplayers_aura1',
    'showplayers_aura2',
    'playersedit_name',
    'playersedit_bar1',
    'playersedit_bar2',
    'playersedit_bar3',
    'playersedit_aura1',
    'playersedit_aura2',
    'show_tooltip',
    'has_bright_light_vision',
    'has_night_vision',
    'emits_bright_light',
    'emits_low_light',
    'has_limit_field_of_vision',
    'has_limit_field_of_night_vision',
    'has_directional_bright_light',
    'has_directional_dim_light',
    'compact_bar',
  ]);
  //Updated Dynamic Lighting switches that are turned off and on again after a spawn, so Roll20 draws the light and vision
  const UDL_SWITCHES = [
    'emits_bright_light',
    'emits_low_light',
    'has_bright_light_vision',
    'has_night_vision',
    'has_directional_bright_light',
    'has_directional_dim_light',
  ];
  const UDL_REFRESH_DELAY = 100;

  //With --force, extra shifts (in half squares) for an even- or odd-sized origin token, by the signs of the X and Y offset.
  //  EE = even width and even height, EO = even width and odd height, OE = odd width and even height. Odd and odd needs none.
  const FORCE_SHIFTS = {
    '0,0': { EE: [1, 1], EO: [1, 0], OE: [0, 1] },
    '0,1': { EE: [1, 0], EO: [1, -1], OE: [0, 1] },
    '0,-1': { EE: [1, 0], EO: [1, 1], OE: [0, -1] },
    '1,0': { EE: [0, 1], EO: [0, 0], OE: [0, 1] },
    '-1,0': { EE: [0, 1], EO: [0, 0], OE: [0, 1] },
    '1,1': { EE: [0, 0], EO: [0, -1], OE: [0, 1] },
    '-1,1': { EE: [0, 0], EO: [0, -1], OE: [0, 1] },
    '1,-1': { EE: [0, 0], EO: [0, 1], OE: [0, -1] },
    '-1,-1': { EE: [0, 0], EO: [0, 1], OE: [0, -1] },
  };

  const point = (x, y) => ({ x, y });
  const isTrue = (text) => TRUE_WORDS.has(String(text).trim().toLowerCase());
  const isFalse = (text) => FALSE_WORDS.has(String(text).trim().toLowerCase());
  const notNumeric = (value) => value === null || Number.isNaN(Number(value));
  const isNumber = (value) => typeof value === 'number' && Number.isFinite(value);
  const firstNumber = (text) => {
    const found = /\d+/.exec(text);
    return found ? Number(found[0]) : undefined;
  };
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const range = (n) => Array.from({ length: n }, (unused, i) => i + 1);

  ///////////////////////////////////////////////////////////////////////////////////////////////////
  //  Chat cards and messages, in the house style of MidNiteShadow7's other Mods (from GMEyesOnly).
  //  Every message has its own background and text colours, so it reads the same in Roll20's light and dark themes.
  ///////////////////////////////////////////////////////////////////////////////////////////////////
  const TITLE = 'Spawn Default Token';
  const ICON = 'https://files.d20.io/images/509884257/W-Wia6ok5JtIhVkHzo4_vQ/thumb.webp'; //the Mod's icon (100 px journal copy) at the left of card headers
  const README_URL =
    'https://github.com/Roll20/roll20-api-scripts/blob/master/Spawn%20Default%20Token/README.md';
  const FORUM_URL =
    'https://app.roll20.net/forum/post/9649899/script-spawn-default-token-thread-2/?pageforid=9649899#post-9649899';
  const READY_SETTING_LABEL = 'Show the ready message at load';
  const COLOURS = {
    headerBg: '#1e2733',
    headerText: '#eef3f8',
    cardTop: '#33414f',
    cardBottom: '#19212b',
    border: '#4f6276',
    text: '#e7edf3',
    muted: '#a7b5c3',
    accent: '#c4a6ff',
    buttonBg: '#6a4fb3',
    buttonText: '#ffffff',
    buttonAltBg: '#26303c',
    buttonAltBorder: '#5d7186',
    warningBg: '#fef3c7',
    warningText: '#92400e',
    errorBg: '#fee2e2',
    errorText: '#991b1b',
  };
  //Aligned buttons (house rule, as Blood and Honor's buildButtonGrid after its live check): every button in a grid
  //  has the same width and height and lines up with its neighbours. Each button is a one-cell table of a set height
  //  inside a cell of a fixed width: labels wrap instead of widening a button, the height is set once per grid from
  //  the longest label so a wrapped label doesn't leave the other buttons shorter, and a row made taller by its
  //  label doesn't stretch the button. border:none everywhere, as Roll20's handout styles frame every table.
  //Usable width of a chat card's body; the usual character width at the buttons' font size (measured in Roll20,
  //  rounded up); and the border and padding round a button's text. Used to guess how many lines a label needs.
  const CHAT_BODY_PX = 250;
  const CHAR_PX = 7.2;
  const BUTTON_TEXT_INSET_PX = 12;
  const BUTTON_LINE_EM = 1.35;
  const BUTTON_CELL_PAD_EM = 0.45;
  const BUTTON_TABLE_STYLE =
    'width:100%;border-collapse:separate;border-spacing:3px;table-layout:fixed;margin:2px 0 0 0;border:none';
  const INNER_TABLE_STYLE =
    'width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;margin:0;border:none';
  const STYLES = {
    card: [
      'width:100%',
      'border-radius:4px',
      'box-shadow:1px 1px 3px rgba(0,0,0,0.4)',
      'text-align:left',
      'margin:2px auto',
      `border:1px solid ${COLOURS.border}`,
      `color:${COLOURS.text}`,
      `background-image:-webkit-linear-gradient(135deg,${COLOURS.cardTop} 0%,${COLOURS.cardBottom} 100%)`,
      `background-color:${COLOURS.cardBottom}`,
      'overflow:hidden',
    ].join(';'),
    header: [
      `background:${COLOURS.headerBg}`,
      `color:${COLOURS.headerText}`,
      'padding:4px 8px',
      `border-bottom:2px solid ${COLOURS.accent}`,
      'font-variant:small-caps',
      'font-weight:bold',
      'font-size:1.05em',
      'text-align:center',
      'letter-spacing:0.05em',
    ].join(';'),
    icon: 'width:18px;height:18px;vertical-align:middle;margin:-2px 6px 0 0;border:none;border-radius:3px',
    content: 'padding:5px 8px;line-height:1.5',
    section: [
      `background:${COLOURS.headerBg}`,
      `color:${COLOURS.accent}`,
      `border-left:3px solid ${COLOURS.accent}`,
      'padding:2px 8px',
      'font-variant:small-caps',
      'font-weight:bold',
      'letter-spacing:0.05em',
      'margin:8px 0 3px 0',
    ].join(';'),
    code: `background:${COLOURS.headerBg};color:${COLOURS.text};padding:0 3px;border-radius:2px;font-family:monospace`,
    note: `color:${COLOURS.muted};font-size:0.85em;line-height:1.35;margin:4px 0 2px 0`,
    link: `color:${COLOURS.accent}`,
    warning: `background:${COLOURS.warningBg};color:${COLOURS.warningText};border:1px solid ${COLOURS.warningText};padding:4px 8px;border-radius:4px;font-size:0.95em`,
    error: `background:${COLOURS.errorBg};color:${COLOURS.errorText};border:1px solid ${COLOURS.errorText};padding:4px 8px;border-radius:4px;font-size:0.95em`,
  };

  const escapeHtml = (text) =>
    String(text)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  const whisperHtml = (who, html) =>
    sendChat(SPEAKER, `/w "${String(who).replaceAll('"', '')}" ${html}`, null, { noarchive: true });
  //an error: what went wrong, whispered to whoever ran the command (the GM for other Mods)
  const whisper = (who, text) =>
    whisperHtml(who, `<div style="${STYLES.error}">${escapeHtml(text)}</div>`);
  const warn = (who, text) =>
    whisperHtml(who, `<div style="${STYLES.warning}">${escapeHtml(text)}</div>`);
  const code = (text) => `<span style="${STYLES.code}">${escapeHtml(text)}</span>`;
  const link = (label, url) =>
    `<a href="${escapeHtml(url)}" style="${STYLES.link}">${escapeHtml(label)}</a>`;
  const section = (label) => `<div style="${STYLES.section}">${escapeHtml(label)}</div>`;
  const note = (html) => `<div style="${STYLES.note}">${html}</div>`;
  //A button for buildButtonGrid: the main colour unless secondary
  const button = (label, command, secondary = false) => ({
    label: String(label),
    command,
    primary: !secondary,
  });
  //A character's width in pixels in a chat button (Roll20's Proxima Nova at 12.3 px, measured; rounded up a little)
  const charWidth = (c) => {
    if (/[\u2E80-\u9FFF\uAC00-\uD7AF\uF900-\uFAFF\uFF00-\uFFEF]/.test(c)) {
      return 12.5;
    }
    if (/[ijlI.,:;'!|]/.test(c)) {
      return 3;
    }
    if (/[\sftr()[\]\-1]/.test(c)) {
      return 4.2;
    }
    if (/[mwMWOQ%@]/.test(c)) {
      return 10.5;
    }
    if (/[A-Z]/.test(c)) {
      return 8.8;
    }
    return CHAR_PX;
  };
  //How many lines a label takes in a text area `room` pixels wide, wrapping between words as the browser does
  //  (and inside a word longer than a line)
  const textLines = (text, room) => {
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
  };
  //How many lines the longest label needs in a button of this width (at least 1)
  const buttonLines = (buttons, widthPx) => {
    const room = Math.max(20, widthPx - BUTTON_TEXT_INSET_PX);
    return Math.max(1, ...buttons.map((b) => textLines(b.label, room)));
  };
  //One button: a one-cell table of a set height, so a row made taller by a wrapped label doesn't stretch it
  const buttonCell = (b, { lines, width = '', colspan = 1 }) => {
    const height = (lines * BUTTON_LINE_EM * 0.9 + BUTTON_CELL_PAD_EM).toFixed(2);
    const cell = [
      `background:${b.primary ? COLOURS.buttonBg : COLOURS.buttonAltBg}`,
      `border:1px solid ${b.primary ? COLOURS.buttonBg : COLOURS.buttonAltBorder}`,
      'border-radius:3px',
      'padding:0',
      'text-align:center',
      'vertical-align:middle',
      `height:${height}em`,
    ].join(';');
    const anchor = [
      `color:${b.primary ? COLOURS.buttonText : COLOURS.text}`,
      'background:transparent',
      'border:none',
      'display:block',
      'padding:1px 4px',
      'text-decoration:none',
      'font-size:0.9em',
      `line-height:${BUTTON_LINE_EM}`,
      'white-space:normal',
      'overflow-wrap:anywhere',
    ].join(';');
    const span = colspan > 1 ? ` colspan="${colspan}"` : '';
    const outer = [
      'padding:0',
      'border:none',
      'vertical-align:middle',
      width ? `width:${width}` : '',
    ]
      .filter(Boolean)
      .join(';');
    return [
      `<td${span} style="${outer}">`,
      `<table style="${INNER_TABLE_STYLE}"><tr>`,
      `<td style="${cell}"><a href="${escapeHtml(b.command)}" style="${anchor}">${escapeHtml(b.label)}</a></td>`,
      '</tr></table></td>',
    ].join('');
  };
  //Buttons in equal columns, every button the same size; one left over on the last row takes the whole row
  const buildButtonGrid = (buttons, columns = 2) => {
    const lines = buttonLines(buttons, CHAT_BODY_PX / columns);
    const width = `${(100 / columns).toFixed(2)}%`;
    const rows = [];
    for (let i = 0; i < buttons.length; i += columns) {
      const row = buttons.slice(i, i + columns);
      if (row.length === 1 && columns > 1) {
        rows.push(`<tr>${buttonCell(row[0], { lines, colspan: columns })}</tr>`);
      } else {
        const cells = row.map((b) => buttonCell(b, { lines, width }));
        while (cells.length < columns) {
          cells.push(`<td style="width:${width};border:none"></td>`);
        }
        rows.push(`<tr>${cells.join('')}</tr>`);
      }
    }
    return `<table style="${BUTTON_TABLE_STYLE}">${rows.join('')}</table>`;
  };
  const buildCard = (body) => {
    const icon = ICON ? `<img src="${ICON}" alt="" style="${STYLES.icon}">` : '';
    return `<div style="${STYLES.card}"><div style="${STYLES.header}">${icon}${escapeHtml(TITLE)}</div><div style="${STYLES.content}">${body}</div></div>`;
  };
  const whisperCard = (who, parts) => whisperHtml(who, buildCard(parts.join('')));

  ///////////////////////////////////////////////////////////////////////////////////////////////////
  //  Help, settings and the ready message. The one setting is kept in state.SpawnDefaultToken
  ///////////////////////////////////////////////////////////////////////////////////////////////////
  const getState = () => {
    if (!state.SpawnDefaultToken || typeof state.SpawnDefaultToken !== 'object') {
      state.SpawnDefaultToken = {};
    }
    const s = state.SpawnDefaultToken;
    if (typeof s.showReadyMessage !== 'boolean') {
      s.showReadyMessage = false;
    }
    return s;
  };

  const HELP_OPTIONS = [
    ['--name|character', 'the character whose default token is spawned (required)'],
    ['--qty|#', 'how many at each token (inline rolls work)'],
    ['--placement|row', 'stack, row, column, surround, grid #, burst #, cross #, random #'],
    ['--offset|x,y', 'move the spawn point, in squares'],
    ['--size|w,h', "size in squares (default: the default token's size)"],
    ['--targets|#', 'spawn at target tokens, picked with a button'],
    ['--ids|id,id', 'spawn at these tokens (GM and other Mods)'],
    ['--fx|nova-fire', 'play an effect at each spawn point'],
    ['--mook|true', 'unlink the bars so each token has its own hit points'],
  ];

  const sendHelp = (who, isGm) => {
    const options = HELP_OPTIONS.map(
      ([option, text]) => `<div>${code(option)} ${escapeHtml(text)}</div>`
    );
    whisperCard(who, [
      `<div>Places copies of a character's <strong>default token</strong> at the selected tokens.</div>`,
      section('Quick start'),
      `<div>Give the character a default token, select a token on the map and type ${code('!Spawn --name|Goblin')}</div>`,
      section('Common options'),
      ...options,
      note(
        `Every option, with examples: ${link('README', README_URL)} and the ${link('forum thread', FORUM_URL)}.`
      ),
      isGm ? buildButtonGrid([button('Settings', '!Spawn --settings', true)]) : '',
    ]);
  };

  const sendSettings = (who) => {
    const on = getState().showReadyMessage;
    whisperCard(who, [
      section('Settings'),
      `<div><strong>${escapeHtml(READY_SETTING_LABEL)}:</strong> ${on ? 'On' : 'Off'}</div>`,
      note(
        'Whisper the GM a short card with Help and Settings buttons each time the API sandbox starts.'
      ),
      buildButtonGrid([
        on
          ? button('Turn off', '!Spawn --settings|showReadyMessage off', true)
          : button('Turn on', '!Spawn --settings|showReadyMessage on'),
        button('Help', '!Spawn --help', true),
      ]),
    ]);
  };

  //--settings shows the settings; --settings|showReadyMessage on|off changes one. GM (or another Mod) only
  const runSettings = (who, isGm, param) => {
    if (!isGm) {
      whisper(who, "Only the GM may change Spawn Default Token's settings");
      return;
    }
    const [key, value] = (param || '').trim().split(/\s+/);
    if (key) {
      if (
        key.toLowerCase() !== 'showreadymessage' ||
        !(isTrue(value) || isFalse(value) || /^(on|off)$/i.test(value || ''))
      ) {
        whisper(
          who,
          'Unknown setting. Use --settings|showReadyMessage on or --settings|showReadyMessage off'
        );
        return;
      }
      getState().showReadyMessage = isTrue(value) || /^on$/i.test(value);
    }
    sendSettings(who);
  };

  const readyButtons = () => [
    button('Help', '!Spawn --help'),
    button('Settings', '!Spawn --settings', true),
  ];

  //On the first start after installing (or upgrading from 0.27 or earlier), a welcome card; after that a ready card
  //  only when the GM has turned the setting on
  const sendStartMessage = () => {
    const s = getState();
    if (!s.installed) {
      s.installed = true;
      whisperCard('gm', [
        `<div><strong>${escapeHtml(TITLE)} ${version}</strong> is ready. Select a token and type ${code('!Spawn --name|Character')} to spawn that character's default token.</div>`,
        buildButtonGrid(readyButtons()),
        note(
          `To see a short ready card each time the API sandbox starts, turn on "${escapeHtml(READY_SETTING_LABEL)}" in Settings.`
        ),
      ]);
      return 'welcome';
    }
    if (s.showReadyMessage) {
      whisperCard('gm', [
        `<div><strong>${escapeHtml(TITLE)} ${version}</strong> is ready.</div>`,
        buildButtonGrid([
          ...readyButtons(),
          button('Hide at load', '!Spawn --settings|showReadyMessage off', true),
        ]),
      ]);
      return 'ready';
    }
    return '';
  };

  //Splits "prop:value" at the FIRST colon only, so values may contain colons (URLs, custom status markers "name::id", times)
  //  and converts true/false properties to booleans
  const parseTokenProp = (pair) => {
    const i = pair.indexOf(':');
    const prop = pair.substring(0, i).trim();
    let val = pair.substring(i + 1);
    if (BOOLEAN_ATTRIBUTES.has(prop)) {
      const v = val.trim().toLowerCase();
      val = !(v === '' || v === 'off' || FALSE_WORDS.has(v));
    }
    return { prop, val };
  };

  ///////////////////////////////////////////////////////////////////////////////////////////////////////////////
  //Due to a bug in the API, if a @{target|...} is supplied, the API does not acknowledge msg.selected anymore
  //This code block helps enable the user to pass both selected and target info into the script
  //---The initial api call will create a chat button that stores the original msg.content & selected tokenID as a "memento"...
  //...clicking this button will trigger a second api call that will prompt for a number of targets.
  //"--qty" number of tokens will spawn for EACH origin token (determined by selected or targeted)
  //Trick developed by TheAaron.
  //Forum thread here : https://app.roll20.net/forum/post/8998098/can-you-pass-both-a-selected-and-target-tokenid-to-an-api-script/?pageforid=8998098#post-8998098
  //----------------------------------------------------------------------------
  const mementos = {};
  let mementoCount = 0;
  const store = (msg) => {
    mementoCount += 1;
    mementos[mementoCount] = msg;
    return mementoCount;
  };
  const retrieve = (mid) => {
    const m = mementos[mid];
    delete mementos[mid];
    return m;
  };
  //----------------------------------------------------------------------------

  const checkInstall = () => {
    log(`${scriptName} v${version} initialized.`);
    log(`Spawn Offset: ${API_Meta.Spawn.offset}`);
  };

  //The text an inline roll stands for: the items picked from rollable tables, or else the total
  const inlineRollValue = (roll) => {
    const tableItems = (roll.results.rolls || [])
      .filter((r) => Object.hasOwn(r, 'table'))
      .map((r) => r.results.map((result) => result.tableItem.name).join(', '))
      .join(', ');
    return (tableItems.length && tableItems) || roll.results.total || 0;
  };

  //Replaces $[[0]], $[[1]]... with the inline roll results, e.g. --qty|[[1d4]] or --name|[[1t[tableName]]]
  const processInlinerolls = (msg) => {
    if (!msg.inlinerolls) {
      return msg.content;
    }
    return msg.inlinerolls.reduce((content, roll, index) => {
      const value = String(inlineRollValue(roll));
      return content.replace(`$[[${index}]]`, () => value);
    }, msg.content);
  };

  //Rollable table sides are stored URL-encoded
  const decodeSide = (side) => {
    try {
      return decodeURIComponent(side);
    } catch (e) {
      return side;
    }
  };

  //The thumb version of a Roll20 library image, which is the only size the API may use. Undefined for other images
  const getCleanImgsrc = (imgsrc) => {
    if (typeof imgsrc !== 'string') {
      return undefined;
    }
    const q = imgsrc.lastIndexOf('?');
    const path = q === -1 ? imgsrc : imgsrc.slice(0, q);
    const query = q === -1 ? '' : imgsrc.slice(q);
    const imagesAt = path.indexOf('/images/');
    if (query === '?' || imagesAt === -1) {
      return undefined;
    }
    const from = imagesAt + '/images/'.length;
    const sizeAt = ['thumb', 'med', 'original', 'max']
      .map((size) => ({ size, at: path.lastIndexOf(size) }))
      .filter((found) => found.at >= from)
      .sort((a, b) => b.at - a.at)[0];
    if (!sizeAt) {
      return undefined;
    }
    const cacheBuster = query || `?${Math.round(Math.random() * 9999999)}`;
    return (
      path.slice(0, sizeAt.at) + 'thumb' + path.slice(sizeAt.at + sizeAt.size.length) + cacheBuster
    );
  };

  const stepTowards = (value, start, end, increment) =>
    start > end ? Math.max(value - increment, end) : Math.min(value + increment, end);

  //Animates a token from one size to another. A size of 0 (or destroyWhenDone) removes the token at the end
  async function resizeToken(tok, resize) {
    const { from, to, delay, destroyWhenDone } = resize;
    const iterations = resize.iterations > 0 ? resize.iterations : 1;
    const incrementX = Math.abs(from.w - to.w) / iterations;
    const incrementY = Math.abs(from.h - to.h) / iterations;
    let w = from.w;
    let h = from.h;
    while (w !== to.w || h !== to.h) {
      await sleep(delay);
      w = stepTowards(w, from.w, to.w, incrementX);
      h = stepTowards(h, from.h, to.h, incrementY);
      tok.set({ width: w, height: h });
    }
    if (w <= 0 || h <= 0 || destroyWhenDone) {
      tok.remove();
    }
  }

  //Turns the UDL light and vision switches of a new token off and on again: Roll20 does not always draw
  //  the light of a token made by a Mod until one of them changes
  const refreshUdl = (tokenId) => {
    const tok = getObj('graphic', tokenId);
    const on = tok
      ? UDL_SWITCHES.filter((key) => tok.get(key) === true || tok.get(key) === 'true')
      : [];
    if (on.length === 0) {
      return;
    }
    const setAll = (value) => {
      const current = getObj('graphic', tokenId);
      if (current) {
        current.set(Object.fromEntries(on.map((key) => [key, value])));
      }
    };
    setTimeout(() => {
      setAll(false);
      setTimeout(() => setAll(true), UDL_REFRESH_DELAY);
    }, UDL_REFRESH_DELAY);
  };

  const applyBars = (baseObj, data) => {
    if (data.mook === true) {
      baseObj.bar1_link = '';
      baseObj.bar2_link = '';
      baseObj.bar3_link = '';
    }
    [1, 2, 3].forEach((n) => {
      const bar = data.bars[n];
      if (bar.val !== '') {
        baseObj[`bar${n}_value`] = bar.val;
        if (bar.link === false) {
          baseObj[`bar${n}_link`] = '';
        }
      }
      if (bar.max !== '') {
        baseObj[`bar${n}_max`] = bar.max;
      }
    });
  };

  const applyLight = (baseObj, data) => {
    const { lightRad, lightDim } = data;
    if (lightRad === NOT_SET) {
      return;
    }
    if (!data.UDL) {
      //Legacy Dynamic Lighting
      baseObj.light_radius = lightRad;
      baseObj.light_dimradius = lightDim;
      baseObj.light_otherplayers = true;
      return;
    }
    //Updated Dynamic Lighting
    const bright = Number.parseInt(lightRad, 10);
    const dim = Number.parseInt(lightDim, 10);
    if (bright === 0) {
      baseObj.emits_bright_light = false;
    }
    if (dim === 0) {
      baseObj.emits_low_light = false;
    }
    if (lightRad !== '' && bright > 0) {
      baseObj.emits_bright_light = true;
      baseObj.bright_light_distance = lightRad;
    }
    if (lightDim !== '' && dim > 0) {
      baseObj.emits_low_light = true;
      baseObj.low_light_distance = (bright + dim).toString();
    }
  };

  //Sets the side of a rollable table token. Returns an error message, or '' when all is well
  const applySide = (baseObj, data) => {
    if (!Object.hasOwn(baseObj, 'sides') || data.currentSide === NOT_SET) {
      return '';
    }
    const sides = String(baseObj.sides).split('|');
    if (sides[0] === '') {
      return '';
    }
    const side = Number.isNaN(Number(data.currentSide))
      ? randomInteger(sides.length) - 1 //random side. currentSide is 1-based for the user
      : Number.parseInt(data.currentSide, 10) - 1;
    if (side < 0 || side >= sides.length) {
      return `Error: there is no side ${data.currentSide} on this rollable table token (it has ${sides.length})`;
    }
    const img = getCleanImgsrc(decodeSide(sides[side]));
    if (img === undefined) {
      return `Unable to use the image of side ${side + 1}. You must use an image file that has been uploaded to your Roll20 Library.`;
    }
    baseObj.currentSide = side;
    baseObj.imgsrc = img;
    return '';
  };

  const applyTokenProps = (baseObj, pairs) => {
    (pairs || []).forEach((pair) => {
      if (pair.includes(':')) {
        const pv = parseTokenProp(pair);
        if (TOKEN_ATTRIBUTES.has(pv.prop)) {
          baseObj[pv.prop] = pv.val;
        }
      }
    });
  };

  //Support for TokenNameNumber by TheAaron: v0.5.12 or later renames tokens whose name contains %%NUMBERED%%
  const notifyTokenNameNumber = (spawnObj, name) => {
    if (
      name?.includes('%%NUMBERED%%') &&
      'undefined' !== typeof TokenNameNumber &&
      TokenNameNumber.NotifyOfCreatedToken
    ) {
      TokenNameNumber.NotifyOfCreatedToken(spawnObj);
    }
  };

  //Builds the properties of one spawned token from the default token. Returns { baseObj } or { error }
  const buildToken = (defaultToken, spot, data) => {
    const baseObj = JSON.parse(defaultToken);
    const expanding = data.expandIterations > 0;
    Object.assign(baseObj, {
      pageid: data.spawnPageID,
      layer: data.spawnLayer,
      left: spot.x,
      top: spot.y,
      width: expanding ? 0 : data.spawnW, //an expanding token starts at size 0
      height: expanding ? 0 : data.spawnH,
      rotation: data.angle,
      isdrawing: data.isDrawing,
    });
    if (data.tokenName !== '') {
      baseObj.name = data.tokenName;
    }
    baseObj.imgsrc = getCleanImgsrc(baseObj.imgsrc);
    //image must exist in the personal Roll20 image library
    if (baseObj.imgsrc === undefined) {
      return {
        error: `Unable to find imgsrc for default token of (${baseObj.name}). You must use an image file that has been uploaded to your Roll20 Library.`,
      };
    }
    applyBars(baseObj, data);
    applyLight(baseObj, data);
    const sideError = applySide(baseObj, data);
    if (sideError) {
      return { error: sideError };
    }
    if (data.tooltip) {
      baseObj.tooltip = data.tooltip;
      baseObj.show_tooltip = true;
    }
    applyTokenProps(baseObj, data.tokenPropValPairs);
    return { baseObj };
  };

  //Spawns one token. Errors are whispered; the other tokens still spawn
  const spawnToken = (defaultToken, spot, data) => {
    try {
      const built = buildToken(defaultToken, spot, data);
      if (built.error) {
        whisper(data.who, built.error);
        return;
      }
      const spawnObj = createObj('graphic', built.baseObj);
      notifyTokenNameNumber(spawnObj, built.baseObj.name);
      if (data.zOrder === 'toBack') {
        toBack(spawnObj);
      } else {
        toFront(spawnObj);
      }
      if (data.UDL) {
        refreshUdl(spawnObj.id);
      }
      if (data.expandIterations > 0) {
        resizeToken(spawnObj, {
          iterations: data.expandIterations,
          delay: data.expandDelay,
          from: { w: 0, h: 0 },
          to: { w: data.spawnW, h: data.spawnH },
          destroyWhenDone: data.destroySpawnWhenDone,
        });
      }
    } catch (err) {
      whisper(data.who, 'Unhandled exception: ' + err.message);
    }
  };

  //returns every character with the given name (case-insensitive). If none match exactly,
  //  ignores spaces at either end of the journal names (e.g. "Goblin " in the journal)
  const getCharactersByName = (charName) => {
    const chars = findObjs({ _type: 'character', name: charName }, { caseInsensitive: true });
    if (chars.length > 0) {
      return chars;
    }
    const want = charName.trim().toLowerCase();
    return findObjs({ _type: 'character' }).filter(
      (c) => (c.get('name') || '').trim().toLowerCase() === want
    );
  };

  const getCharacterFromName = (charName) => getCharactersByName(charName)[0];

  const getAbilityFromName = (charID, abilityName) =>
    findObjs(
      { _type: 'ability', _characterid: charID, name: abilityName },
      { caseInsensitive: true }
    )[0];

  //Returns an array of x,y coordinates for the squares surrounding the origin token.
  //Based on size of token. Spirals clockwise a number of squares = qty
  //starts one square to the right of upper left corner (so, directly above a 1x1 token, left top of larger token), and spirals clockwise
  //Examples:   1x1 token         2x2 token
  //  9--> etc.       13  14--> etc.
  //  8   1   2       12  1   2   3
  //  7   --  3       11  --  --  4
  //  6   5   4       10  --  --  5
  //                  9   8   7   6
  const getSurroundingSquares = (qty, tok, grid) => {
    const pts = [];
    const originX = tok.get('left');
    const originY = tok.get('top');
    let w = Number.parseFloat(tok.get('width'));
    let h = Number.parseFloat(tok.get('height'));
    const pos = {
      x: (w / grid) % 2 === 0 ? originX - w / 2 + grid / 2 : originX,
      y: originY - h / 2 - grid / 2,
    };
    const walk = (dx, dy, keepGoing) => {
      while (pts.length < qty && keepGoing()) {
        pts.push(point(pos.x, pos.y));
        pos.x += dx;
        pos.y += dy;
      }
    };
    while (pts.length < qty) {
      walk(grid, 0, () => pos.x < originX + w / 2 + grid / 2); //across right until the upper right corner
      walk(0, grid, () => pos.y < originY + h / 2 + grid / 2); //down until the lower right corner
      walk(-grid, 0, () => pos.x > originX - w / 2 - grid / 2); //across left until the lower left corner
      walk(0, -grid, () => pos.y > originY - h / 2 - grid * 1.5); //up until just past the upper left corner
      //all the way round the token: carry on spiralling with a larger radius
      w += grid * 2;
      h += grid * 2;
    }
    return pts;
  };

  //A rastering grid of coordinates with numCols tokens per row
  const getGridSquares = (qty, startX, startY, numCols, grid) =>
    Array.from({ length: qty }, (unused, i) =>
      point(startX + (i % numCols) * grid, startY + Math.floor(i / numCols) * grid)
    );

  //Places tokens in random squares within a (numCols x numCols) grid
  const getRandomSquares = (qty, startX, startY, numCols, grid) => {
    const free = getGridSquares(numCols * numCols, startX, startY, numCols, grid);
    const pts = [];
    for (let i = 0; i < qty; i++) {
      const idx = randomInteger(free.length) - 1;
      pts.push(free[idx]);
      free.splice(idx, 1);
    }
    return pts;
  };

  //Coordinates "evenly" distributed at a burst radius from the outer corner squares of the origin token
  //  (NOTE: when adjusted for offset, retains the "size" of origin token)
  //  5           8
  //    1       4
  //       Tok
  //    3       2
  //  7           6
  const getBurstSquares = (qty, tok, rad, offset, grid) => {
    const pts = [];
    const w = Number.parseFloat(tok.get('width'));
    const h = Number.parseFloat(tok.get('height'));
    let xSpacing = 2 * rad * grid + w - grid;
    let ySpacing = 2 * rad * grid + h - grid;
    let x = tok.get('left') + offset.x - w / 2 - grid / 2 - (rad - 1) * grid;
    let y = tok.get('top') + offset.y - h / 2 - grid / 2 - (rad - 1) * grid;
    while (pts.length < qty) {
      pts.push(
        point(x, y),
        point(x + xSpacing, y + ySpacing),
        point(x, y + ySpacing),
        point(x + xSpacing, y)
      );
      xSpacing += grid * 2;
      ySpacing += grid * 2;
      x -= grid;
      y -= grid;
    }
    return pts.slice(0, qty);
  };

  //Coordinates "evenly" distributed in a "plus" pattern at a radius from the origin token
  //  (NOTE: when adjusted for offset, retains the "size" of origin token)
  //         5
  //         1
  //    7 3 Tok 4 8
  //         2
  //         6
  const getCrossSquares = (qty, origin, rad, force, grid) => {
    const { left, top, width, height } = origin;
    const pts = [];
    const halfSquare = force ? grid : grid / 2;
    let xSpacing = 2 * rad * grid + width - grid;
    let ySpacing = 2 * rad * grid + height - grid;
    let y =
      (height / grid) % 2 === 0
        ? top - halfSquare - Math.floor(height / 2) - (rad - 1) * grid
        : top - height / 2 - grid / 2 - (rad - 1) * grid;
    let leftX;
    if ((width / grid) % 2 !== 0) {
      leftX = left - grid / 2 - Math.floor(width / 2) - (rad - 1) * grid;
    } else if (force) {
      leftX = left - grid - Math.floor(width / 2) - (rad - 1) * grid;
    } else {
      leftX = left - width / 2 - grid / 2 - (rad - 1) * grid;
    }
    while (pts.length < qty) {
      pts.push(
        point(left, y),
        point(left, y + ySpacing),
        point(leftX, top),
        point(leftX + xSpacing, top)
      );
      xSpacing += grid * 2;
      ySpacing += grid * 2;
      y -= grid;
      leftX -= grid;
    }
    return pts.slice(0, qty);
  };

  //For origin tokens larger than 1x1, moves the spawn point so that an offset does not spawn on top of the origin token
  const sizeCorrection = (w, h, data, grid) => {
    const signX = Math.sign(data.offsetX);
    const signY = Math.sign(data.offsetY);
    const correction = { x: (signX * (w - grid)) / 2, y: (signY * (h - grid)) / 2 };
    if (data.forceToSquare) {
      //an even-sized origin token would otherwise spawn halfway between squares
      const wEven = (w / grid) % 2 === 0;
      const hEven = (h / grid) % 2 === 0;
      let parity = '';
      if (wEven) {
        parity = hEven ? 'EE' : 'EO';
      } else if (hEven) {
        parity = 'OE';
      }
      const shift = FORCE_SHIFTS[`${signX},${signY}`][parity] || [0, 0];
      correction.x += (shift[0] * grid) / 2;
      correction.y += (shift[1] * grid) / 2;
    }
    return correction;
  };

  //All the spawn coordinates for one origin token
  const placeAroundOrigin = (tok, data, grid) => {
    const qty = data.qty;
    const w = Number.parseFloat(tok.get('width'));
    const h = Number.parseFloat(tok.get('height'));
    const correction = sizeCorrection(w, h, data, grid);
    const x = tok.get('left') + data.offsetX + correction.x;
    const y = tok.get('top') + data.offsetY + correction.y;
    switch (data.placement) {
      case 'row':
        return range(qty).map((n) => point(x + (n - 1) * grid, y));
      case 'column':
        return range(qty).map((n) => point(x, y + (n - 1) * grid));
      case 'surround':
        //ignores offset. Starts above the token and spirals clockwise
        return getSurroundingSquares(qty, tok, grid);
      case 'grid':
        return getGridSquares(qty, x, y, data.gridCols, grid);
      case 'burst':
        return getBurstSquares(qty, tok, data.burstRad, { x: data.offsetX, y: data.offsetY }, grid);
      case 'cross':
        return getCrossSquares(
          qty,
          { left: x, top: y, width: w, height: h },
          data.crossRad,
          data.forceToSquare,
          grid
        );
      case 'random':
        return getRandomSquares(qty, x, y, data.gridCols, grid);
      default: //stack
        return range(qty).map(() => point(x, y));
    }
  };

  ///////////////////////////////////////////////////////////////////////////////////////////////////
  //  Reading the options. Each parser stores its option in data and returns an error message, or nothing
  ///////////////////////////////////////////////////////////////////////////////////////////////////
  const readOnOff = (field) => (data, param) => {
    if (isTrue(param)) {
      data[field] = true;
    }
  };

  const readBar = (n) => (data, param) => {
    let text = param;
    const link = text.toLowerCase().includes('keeplink');
    if (link) {
      text = text.replace(/keeplink/i, '').trim();
    }
    const parts = text.split('/');
    const val = parts[0].trim();
    data.bars[n] = { val, max: parts.length > 1 ? parts[1].trim() : val, link };
  };

  const readResize = (prefix) => (data, param) => {
    const parts = param.split(',');
    data[`${prefix}X`] = Number.parseFloat(parts[0]); //will convert to pixels later
    data[`${prefix}Y`] = Number.parseFloat(parts[1]);
    if (parts.length > 2) {
      data[`${prefix}Iterations`] = Number.parseInt(parts[2], 10);
    }
    if (parts.length > 3) {
      data[`${prefix}Delay`] = Number.parseInt(parts[3], 10);
    }
  };

  const findPlayerId = (players, item) => {
    const player =
      players.find((p) => p.get('_id') === item) ||
      players.find((p) => p.get('_displayname') === item);
    return player ? player.get('_id') : undefined;
  };

  const readControlledBy = (data, param) => {
    let list = param;
    if (list.charAt(0) === '+') {
      data.appendControlledBy = true;
      list = list.substring(1);
    }
    const players = findObjs({ _type: 'player' });
    const errors = [];
    list
      .split(',')
      .map((e) => e.trim())
      .forEach((item) => {
        if (item.toLowerCase() === 'all') {
          data.charControlledBy.push('all');
          return;
        }
        const playerID = findPlayerId(players, item);
        if (playerID) {
          data.charControlledBy.push(playerID);
        } else {
          errors.push(`Invalid playerID or displayname (${item}) in --controlledby statement.`);
        }
      });
    return errors;
  };

  const OPTION_READERS = {
    memento: () => 'Cannot re-use the api chat button',
    targs: () => 'Cannot re-use the api chat button',
    targets: () => undefined, //already handled in handleInput
    ids: () => undefined, //already handled in handleInput
    name: (data, param) => {
      data.spawnName = param;
    },
    qty: (data, param) => {
      data.qty = Number.parseInt(param, 10) || 1;
    },
    placement: (data, param) => {
      data.placement = param;
    },
    force: (data, param) => {
      if (isTrue(param)) {
        data.forceToSquare = true;
      } else if (isFalse(param)) {
        data.forceToSquare = false;
      } else {
        return `Invalid force to square argument ("${param}"). Choose from: true, false`;
      }
      return undefined;
    },
    offset: (data, param) => {
      const parts = param.split(',');
      data.offsetX = Number.parseFloat(parts[0]); //will convert to pixels later
      data.offsetY = Number.parseFloat(parts[1]);
    },
    sheet: (data, param) => {
      data.sheetName = param;
    },
    ability: (data, param) => {
      data.abilityName = param;
    },
    side: (data, param) => {
      data.currentSide = Number.parseInt(param, 10) || param;
    }, //a number, or any text for a random side
    size: (data, param) => {
      const sizes = param.split(',');
      data.userSize = true;
      data.sizeX = Number.parseFloat(sizes[0]); //will convert to pixels later
      data.sizeY = sizes.length > 1 ? Number.parseFloat(sizes[1]) : data.sizeX;
    },
    order: (data, param) => {
      const order = param.toLowerCase();
      if (['tofront', 'front', 'top', 'above'].includes(order)) {
        data.zOrder = 'toFront';
      }
      if (['toback', 'back', 'bottom', 'below'].includes(order)) {
        data.zOrder = 'toBack';
      }
    },
    light: (data, param) => {
      const lights = param.split(',');
      data.lightRad = lights[0];
      data.lightDim = lights[1];
    },
    mook: readOnOff('mook'),
    bar1: readBar(1),
    bar2: readBar(2),
    bar3: readBar(3),
    fx: (data, param) => {
      data.fx = param;
    },
    expand: (data, param) => {
      const p = param.split(',').map((e) => e.trim());
      data.expandIterations = Number.parseInt(p[0], 10);
      if (p.length > 1) {
        data.expandDelay = Number.parseInt(p[1], 10);
      }
      if (p.length > 2 && isTrue(p[2])) {
        data.destroySpawnWhenDone = true;
      }
    },
    deletesource: readOnOff('deleteSource'),
    deletetarget: readOnOff('deleteTarget'),
    resizesource: readResize('resizeSource'),
    resizetarget: readResize('resizeTarget'),
    rotation: (data, param) => {
      //a number, or random/rand
      const angle = Number.parseInt(param, 10);
      data.angle = Number.isNaN(angle) ? param : angle;
    },
    layer: (data, param) => {
      data.spawnLayer = param;
      data.userSpecifiedLayer = true;
    },
    isdrawing: readOnOff('isDrawing'),
    tokenname: (data, param) => {
      data.tokenName = param;
    },
    tooltip: (data, param) => {
      data.tooltip = param;
    },
    tokenprops: (data, param) => {
      data.tokenPropValPairs = param.split(',').map((s) => s.replaceAll('%comma%', ',')); //every %comma%, not just the first
      return data.tokenPropValPairs
        .map((pair) => pair.split(':')[0].trim())
        .filter((prop) => !TOKEN_ATTRIBUTES.has(prop))
        .map((prop) => `Invalid token attribute requested (${prop})`);
    },
    controlledby: readControlledBy,
  };
  OPTION_READERS.tokenprop = OPTION_READERS.tokenprops;

  const readOptions = (data, args) => {
    const errors = [];
    args.forEach((arg) => {
      const option = arg.cmd.toLowerCase().trim();
      const param = (arg.params || '').trim();
      const reader = Object.hasOwn(OPTION_READERS, option) ? OPTION_READERS[option] : undefined;
      const result = reader
        ? reader(data, param)
        : `Unexpected argument identifier (${option}). Choose from: (${VALID_ARGS})`;
      errors.push(...[result || []].flat());
    });
    return errors;
  };

  ///////////////////////////////////////////////////////////////////////////////////////////////////
  //  Checking the options. Each check returns a list of error messages
  ///////////////////////////////////////////////////////////////////////////////////////////////////
  const checkPlacement = (data) => {
    const asked = data.placement.toLowerCase();
    if (SIMPLE_PLACEMENTS[asked]) {
      data.placement = SIMPLE_PLACEMENTS[asked];
      return [];
    }
    const counted = COUNTED_PLACEMENTS.find((c) => c.pattern.test(data.placement));
    if (!counted) {
      return [
        `Invalid placement argument ("${data.placement}"). Choose from: (${VALID_PLACEMENTS})`,
      ];
    }
    const n = firstNumber(data.placement);
    if (n === undefined) {
      return [counted.error.replace('%s', data.placement)];
    }
    if (n === 0 && (counted.name === 'grid' || counted.name === 'random')) {
      return [counted.error.replace('%s', data.placement)];
    }
    if (counted.name === 'random' && data.qty > n * n) {
      return [
        `Input qty ("${data.qty}") exceeds the number of available grid squares("${n * n}"). Consider increasing the grid size or reducing qty.`,
      ];
    }
    data[counted.field] = n;
    data.placement = counted.name;
    return [];
  };

  const checkNumbers = (data) => {
    const errors = [];
    if (Number.isNaN(data.offsetX) || Number.isNaN(data.offsetY)) {
      errors.push('Non-numeric offset detected. Format is "--offset|#,#" in Squares');
    } else if (Math.abs(data.offsetX) > 50 * UNIT || Math.abs(data.offsetY) > 50 * UNIT) {
      //In case the offset was entered in pixels
      errors.push('Offset out of range. Format is "--offset|#,#" in Squares (Max 50)');
    }
    if (notNumeric(data.sizeX) || notNumeric(data.sizeY)) {
      errors.push('Non-numeric size detected. Format is "--size|#,#"');
    }
    if (notNumeric(data.lightRad) || notNumeric(data.lightDim)) {
      errors.push('Non-numeric light radius detected. Format is "--light|#,#" (bright, dim)');
    }
    if (data.expandIterations !== 0) {
      if (Number.isNaN(data.expandIterations)) {
        errors.push(
          'Non-numeric animation iterations detected. Format is "--expand|#,#" (iterations, delay)'
        );
      }
      if (Number.isNaN(data.expandDelay)) {
        errors.push(
          'Non-numeric animation delay detected. Format is "--expand|#,#" (iterations, delay)'
        );
      }
    }
    ['resizeSource', 'resizeTarget'].forEach((prefix) => {
      if (
        notNumeric(data[`${prefix}X`]) ||
        notNumeric(data[`${prefix}Y`]) ||
        notNumeric(data[`${prefix}Iterations`]) ||
        notNumeric(data[`${prefix}Delay`])
      ) {
        errors.push(
          `Non-numeric size or animation detected. Format is "--${prefix}|#,#,frames,delay"`
        );
      }
    });
    return errors;
  };

  const checkFx = (data) => {
    if (data.fx === '') {
      return [];
    }
    const fx = data.fx.split('-');
    if (fx.length !== 2) {
      return ['Invalid FX format. Format is --fx|type-color'];
    }
    if (!FX_TYPES.includes(fx[0])) {
      return ['Invalid FX type requested. Supported types are ' + FX_TYPES.join(',')];
    }
    if (!FX_COLOURS.includes(fx[1])) {
      return ['Invalid FX color requested. Supported colors are ' + FX_COLOURS.join(',')];
    }
    return [];
  };

  const checkRotation = (data) => {
    if (isNumber(data.angle)) {
      data.angle %= 360; //normalise excess degrees
      return [];
    }
    if (['random', 'rand'].includes(String(data.angle).toLowerCase())) {
      data.angle = randomInteger(360) - 1; //0 to 359deg
      return [];
    }
    return ['Invalid rotation detected. Format is "--rotation|# or rand/random"'];
  };

  const checkLayer = (data) => {
    if (!data.userSpecifiedLayer) {
      return [];
    }
    const layer = data.spawnLayer;
    if (/obj|tok/i.test(layer)) {
      data.spawnLayer = 'objects';
    } else if (/gm/i.test(layer)) {
      data.spawnLayer = 'gmlayer';
    } else if (/map/i.test(layer)) {
      data.spawnLayer = 'map';
    } else {
      return ['Invalid layer requested. Valid layers are "object(s)", "token", "tok", "gm","map"'];
    }
    return [];
  };

  const checkOptions = (data) => {
    const errors = [];
    if (data.spawnName === '') {
      errors.push('No spawn target identified. Argument "--name|characterName" required');
    }
    return errors.concat(
      checkPlacement(data),
      checkNumbers(data),
      checkFx(data),
      checkRotation(data),
      checkLayer(data)
    );
  };

  //The size of one grid square in pixels. A page without a grid (snapping increment 0) uses one Roll20 unit
  const gridSizeOf = (page) => {
    const increment = Number.parseFloat(page.get('snapping_increment'));
    return increment > 0 ? UNIT * increment : UNIT;
  };

  //Converts the sizes and offsets given in squares to pixels
  const toPixels = (data, grid) => {
    ['offsetX', 'offsetY', 'sizeX', 'sizeY'].forEach((key) => {
      data[key] *= grid;
    });
    ['resizeSourceX', 'resizeSourceY', 'resizeTargetX', 'resizeTargetY'].forEach((key) => {
      if (data[key] !== NOT_SET) {
        data[key] *= grid;
      }
    });
  };

  const updateControlledBy = (character, data) => {
    if (data.charControlledBy.length === 0) {
      return;
    }
    let cbList = data.charControlledBy.join(',');
    const current = character.get('controlledby');
    if (data.appendControlledBy && current !== '') {
      const added = data.charControlledBy.filter((pid) => !current.includes(pid));
      cbList = added.length > 0 ? `${current},${added.join(',')}` : current;
    }
    character.set('controlledby', cbList);
  };

  //Without --size, spawn at the size saved in the default token (as dragging it from the journal would)
  const setSpawnSize = (data, defaultToken) => {
    data.spawnW = data.sizeX;
    data.spawnH = data.sizeY;
    if (data.userSize) {
      return;
    }
    const dt = JSON.parse(defaultToken);
    if (Number.parseFloat(dt.width) > 0 && Number.parseFloat(dt.height) > 0) {
      data.spawnW = Number.parseFloat(dt.width);
      data.spawnH = Number.parseFloat(dt.height);
    }
  };

  const isOnPage = (spot, page) => {
    const maxX = Number.parseFloat(page.get('width')) * UNIT;
    const maxY = Number.parseFloat(page.get('height')) * UNIT;
    return spot.x > 0 && spot.x < maxX && spot.y > 0 && spot.y < maxY;
  };

  const spawnAll = (data, page, spots, defaultToken) => {
    if (!defaultToken) {
      whisper(
        data.who,
        `Character "${data.spawnName}" has no default token. Give it one in the character's Edit dialog.`
      );
      return;
    }
    try {
      setSpawnSize(data, defaultToken);
    } catch (e) {
      whisper(data.who, `The default token of "${data.spawnName}" could not be read: ${e.message}`);
      return;
    }
    let offMap = 0;
    spots.forEach((spot) => {
      if (!isOnPage(spot, page)) {
        offMap += 1;
        return;
      }
      if (data.fx !== '') {
        spawnFx(spot.x, spot.y, data.fx, data.spawnPageID);
      }
      spawnToken(defaultToken, spot, data);
    });
    if (offMap > 0) {
      warn(
        data.who,
        `${offMap} of ${spots.length} tokens would be off the page and were not spawned.`
      );
    }
  };

  const resizeAll = (toks, prefix, data) => {
    if (data[`${prefix}X`] === NOT_SET || data[`${prefix}Y`] === NOT_SET) {
      return;
    }
    toks.forEach((tok) =>
      resizeToken(tok, {
        iterations: data[`${prefix}Iterations`],
        delay: data[`${prefix}Delay`],
        from: { w: tok.get('width'), h: tok.get('height') },
        to: { w: data[`${prefix}X`], h: data[`${prefix}Y`] },
        destroyWhenDone: false,
      })
    );
  };

  //Optional automatic trigger of a supplied ability "macro" when spawn is complete.
  //  Default sheet is from the selected token, but --sheet|charName may name another character (e.g. a "macro mule")
  const runAbility = (data) => {
    if (data.abilityName === '') {
      return [];
    }
    let sheetChar;
    if (data.sheetName !== '') {
      sheetChar = getCharacterFromName(data.sheetName);
      if (!sheetChar) {
        return [`character "${data.sheetName}" not found`];
      }
    } else {
      const tok = data.selectedToks[0];
      if (!tok) {
        return ['No selected token to take the ability from. Name a character with --sheet|name'];
      }
      sheetChar = getObj('character', tok.get('represents'));
      if (!sheetChar) {
        return [`character "${tok.get('name')}" not found`];
      }
    }
    const ability = getAbilityFromName(sheetChar.get('id'), data.abilityName);
    if (!ability) {
      return [`ability "${data.abilityName}" not found`];
    }
    //a command sent by another Mod has no player to speak as
    sendChat(data.fromAPI ? SPEAKER : data.who, ability.get('action'));
    return [];
  };

  //The selected and origin tokens. Origins are the targets when there are any, else the selected tokens
  const collectTokens = (data) => {
    const tokens = (ids) => ids.map((id) => getObj('graphic', id)).filter(Boolean);
    data.selectedToks = tokens(data.selectedIDs);
    data.originToks =
      data.originIDs.length === 0 ? data.selectedToks.slice() : tokens(data.originIDs);
  };

  //The primary worker function. Returns a list of error messages to whisper
  const processCommands = (data, args) => {
    args.shift(); //get rid of the api call !Spawn
    if (args.length === 0) {
      return ['No arguments supplied. Format is "!Spawn --Command|Value"'];
    }
    const optionErrors = readOptions(data, args);
    if (optionErrors.length > 0) {
      return optionErrors;
    }
    const checkErrors = checkOptions(data);
    if (checkErrors.length > 0) {
      return checkErrors;
    }

    collectTokens(data);
    if (data.originToks.length === 0) {
      return ['None of the tokens to spawn at could be found'];
    }
    data.spawnPageID = data.originToks[0].get('pageid');
    const page = getObj('page', data.spawnPageID);
    if (!page) {
      return ['Error: Unable to find the page of the origin token'];
    }
    const grid = gridSizeOf(page);
    toPixels(data, grid);

    //All tokens spawn on the same layer as the origin token(s) unless the user named one
    if (!data.userSpecifiedLayer) {
      data.spawnLayer = data.originToks[0].get('layer');
    }
    const spots = data.originToks.flatMap((tok) => placeAroundOrigin(tok, data, grid));
    data.UDL = page.get('dynamic_lighting_enabled');

    const character = getCharacterFromName(data.spawnName);
    if (!character) {
      return [`character "${data.spawnName}" not found`];
    }
    const sameName = getCharactersByName(data.spawnName).length;
    if (sameName > 1) {
      warn(
        data.who,
        `Warning: ${sameName} characters are named "${data.spawnName}". Spawning from one of them; rename the others to choose.`
      );
    }
    updateControlledBy(character, data);

    //the default token arrives asynchronously, so spawning happens in the callback
    character.get('_defaulttoken', (defaultToken) => spawnAll(data, page, spots, defaultToken));

    resizeAll(data.selectedToks, 'resizeSource', data);
    resizeAll(data.originToks, 'resizeTarget', data);
    if (data.deleteSource === true) {
      data.selectedToks.forEach((tok) => tok.remove());
    }
    if (data.deleteTarget === true) {
      data.originToks.forEach((tok) => tok.remove());
    }
    return runAbility(data);
  };

  //Splits the command at each " --": the first part is "!Spawn", the rest are "option|value"
  const splitOptions = (content) => {
    const parts = [];
    let start = 0;
    for (let i = 1; i < content.length - 1; i++) {
      if (content[i] === '-' && content[i + 1] === '-' && /\s/.test(content[i - 1])) {
        parts.push(content.slice(start, i).trimEnd());
        start = i + 2;
        i += 1;
      }
    }
    parts.push(content.slice(start));
    return parts;
  };

  const parseArgs = (msg) => {
    //commands may be split over lines inside {{ }}
    msg.content = msg.content
      .replaceAll('<br/>\n', ' ')
      .replaceAll('{{', ' ')
      .replaceAll('}}', ' ');
    //Check for inline rolls for spawn qty e.g. [[1d4]] or [[ 1t[tableName] ]]
    return splitOptions(processInlinerolls(msg)).map((arg) => {
      const cmds = arg.split('|');
      return { cmd: cmds.shift().toLowerCase().trim(), params: cmds[0] };
    });
  };

  const newData = (who, fromAPI) => ({
    who, //who called the script
    fromAPI, //was the command sent by another Mod?
    spawnName: '', //name of the character to spawn
    qty: 1, //how many tokens to spawn at each origin
    originToks: [], //tokens used as reference point(s) for spawn location(s): the selected tokens, or the targets
    originIDs: [],
    selectedToks: [],
    selectedIDs: [],
    spawnPageID: '',
    offsetX: 0, //offset from origin token. (input in SQUARES and converted to pixels)
    offsetY: 0,
    forceToSquare: false, //forces spawn to occur in a full square
    placement: 'stack',
    burstRad: 0,
    crossRad: 0,
    gridCols: 3,
    currentSide: NOT_SET, //the side of a rollable table token
    sizeX: 1, //size of the token in squares (converted to pixels)
    sizeY: 1,
    userSize: false, //true when --size was given. Otherwise the default token's own size is used (1x1 if it has none)
    zOrder: 'toFront',
    lightRad: NOT_SET,
    lightDim: NOT_SET,
    mook: false, //unlink the bars so each token has its own values
    bars: {
      1: { val: '', max: '', link: false },
      2: { val: '', max: '', link: false },
      3: { val: '', max: '', link: false },
    },
    UDL: false,
    sheetName: '', //the char sheet in which to look for the ability, defaults to the first selected token's
    abilityName: '',
    fx: '',
    expandIterations: 0,
    expandDelay: 50,
    deleteSource: false,
    deleteTarget: false,
    resizeSourceX: NOT_SET,
    resizeSourceY: NOT_SET,
    resizeTargetX: NOT_SET,
    resizeTargetY: NOT_SET,
    resizeSourceIterations: 20,
    resizeSourceDelay: 50,
    resizeTargetIterations: 20,
    resizeTargetDelay: 50,
    destroySpawnWhenDone: false,
    angle: 0,
    userSpecifiedLayer: false,
    spawnLayer: 'objects',
    isDrawing: false,
    tokenName: '',
    tooltip: '',
    tokenPropValPairs: [],
    charControlledBy: [],
    appendControlledBy: false,
  });

  //Reads --ids|id,id: tokens used in place of the selected token(s). GM or Mods only, since it reaches any token.
  //  Returns the token IDs, or undefined after whispering why they cannot be used
  const readIds = (msg, fromAPI, who) => {
    const idsArg = parseArgs({ content: msg.content }).find((c) => 'ids' === c.cmd);
    if (!idsArg) {
      return [];
    }
    if (!fromAPI && !playerIsGM(msg.playerid)) {
      whisper(who, 'Only the GM or another Mod may use --ids');
      return undefined;
    }
    const ids = (idsArg.params || '').split(/[\s,]+/).filter((id) => id && getObj('graphic', id));
    if (ids.length === 0) {
      whisper(who, 'No tokens found for --ids|' + (idsArg.params || '').trim());
      return undefined;
    }
    return ids;
  };

  //--targets: whisper a button that asks for the targets, and keep the message until it is clicked
  const askForTargets = (msg, targ, idList, who) => {
    msg.spawnIds = idList; //keep any --ids for when the button is clicked
    const mid = store(msg);
    const splits = (targ.params || '').split(',');
    const userText = splits.length > 1 ? splits[1].replaceAll('%comma%', ',').trim() : '';
    const num = Number.parseInt(splits[0], 10) || 1;
    const picks = range(num)
      .map((n) => `&commat;{target|Pick ${n}|token_id}`)
      .join(',');
    sendChat(
      '',
      `/w "${who}" [Select Targets](!Spawn --memento|${mid} --targs|${picks}) ${userText}`
    );
  };

  //The button from --targets was clicked: use the original message, with the targets as origins
  const recallTargets = (data, args, marg) => {
    const oldMsg = retrieve(Number.parseInt(marg.params, 10));
    if (!oldMsg) {
      return args; //already used: processCommands reports it
    }
    const tsarg = args.find((c) => 'targs' === c.cmd);
    data.originIDs.push(...(tsarg?.params || '').split(',').filter(Boolean));
    (oldMsg.selected || []).forEach((sel) => data.selectedIDs.push(sel._id));
    (oldMsg.spawnIds || []).forEach((id) => data.selectedIDs.push(id));
    return parseArgs(oldMsg);
  };

  //--help and --settings work without a selected token
  const runMenuCommand = (msg, who, fromAPI) => {
    const args = parseArgs({ content: msg.content });
    const isGm = fromAPI || playerIsGM(msg.playerid);
    if (args.some((c) => c.cmd === 'help')) {
      sendHelp(who, isGm);
      return true;
    }
    const settings = args.find((c) => c.cmd === 'settings');
    if (settings) {
      runSettings(who, isGm, settings.params);
      return true;
    }
    return false;
  };

  const runCommand = (msg, who, fromAPI) => {
    if (runMenuCommand(msg, who, fromAPI)) {
      return;
    }
    const idList = readIds(msg, fromAPI, who);
    if (!idList) {
      return;
    }
    //only a valid call if token(s) have been selected or passed with --ids, or if the api was called from the script-generated chat button
    if (msg.selected === undefined && idList.length === 0 && !msg.content.includes('memento')) {
      whisper(who, 'You must select a token to proceed');
      return;
    }
    const data = newData(who, fromAPI);
    let args = parseArgs(msg);

    const targ = args.find((c) => 'targets' === c.cmd);
    if (targ) {
      askForTargets(msg, targ, idList, who);
      return;
    }
    const marg = args.find((c) => 'memento' === c.cmd);
    if (marg) {
      args = recallTargets(data, args, marg);
    } else if (idList.length > 0) {
      data.selectedIDs.push(...idList);
    } else {
      msg.selected.forEach((sel) => data.selectedIDs.push(sel._id));
    }
    const errors = [...new Set(processCommands(data, args))];
    errors.forEach((errMsg) => whisper(who, errMsg));
  };

  ////////////////////////////////////////////////////////////////////////////////////////
  //          PRIMARY MESSAGE HANDLER
  ////////////////////////////////////////////////////////////////////////////////////////
  const handleInput = (msg) => {
    if (msg.type !== 'api' || !/^!Spawn\b/.test(msg.content)) {
      return;
    }
    let who = 'gm'; //who to whisper replies to. The GM until we know the caller
    try {
      //Commands sent by another Mod (e.g. It's a Trap!) have playerid 'API' and no player object. Reply to the GM instead
      const fromAPI = msg.playerid === 'API';
      const player = fromAPI ? undefined : getObj('player', msg.playerid);
      who = player ? player.get('_displayname') : 'gm';
      runCommand(msg, who, fromAPI);
    } catch (err) {
      whisper(who, 'Unhandled exception: ' + err.message);
    }
  };

  on('ready', () => {
    checkInstall();
    on('chat:message', handleInput);
    sendStartMessage();
  });

  return { version };
})();
// The line count is taken on the last line of the file, so this must stay on one line.
// prettier-ignore
try { throw new Error('API_Meta line count'); } catch (e) { API_Meta.Spawn.lineCount = Number.parseInt(e.stack.split(/\n/)[1].replace(/^.*:(\d+):.*$/, '$1'), 10) - API_Meta.Spawn.offset; }
