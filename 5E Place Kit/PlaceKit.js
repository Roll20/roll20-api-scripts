// Place Kit — village, town, city and kingdom names for Roll20, turned into journal handouts and map labels
// Paste into any game's Mod Scripts, then type in chat (GM):  !place install
// Creates a GM macro "Places". Two clicks at the table: pick a size, pick one of 5 names → a handout is made
// (what players may see in Notes, a rumour, secret and trouble in the GM notes), hidden until you show it.
// Version 1.0.0
//
// Your own content: in another script of the same game, at its top level (not inside on('ready')), set
//   var KitHooks = KitHooks || {}; KitHooks.placeData = { compound: { grim: { first: [...], end: [...] } }, old: { melodic: { end: [...] } },
//     known: { small: [...], town: [...], city: [...] }, rumours: [[text, true|false], ...], secrets: [...], troubles: [...], block: [...] };
// Every list is added to the kit's own list with the same path.
//
// This work includes material from the System Reference Document 5.2 ("SRD 5.2") by Wizards of
// the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2 is licensed under the
// Creative Commons Attribution 4.0 International License, available at
// https://creativecommons.org/licenses/by/4.0/legalcode.
// All names, word lists and tables in this kit are the kit's own.

var KitHooks = KitHooks || {}; // shared by the kits
on('ready', function () {
  'use strict';
  // ---------------- Helpers ----------------
  function st() {
    state.PlaceKit = state.PlaceKit || {};
    var s = state.PlaceKit;
    s.opts = s.opts || { tone: 'any', region: '', letter: '' };
    s.places = s.places || {};
    s.last = s.last || 'village';
    return s;
  }
  function d(n) { return randomInteger(n); }
  function pick(a) { return a[d(a.length) - 1]; }
  function between(a, b) { return a + d(b - a + 1) - 1; }
  function chance(p) { return d(1000) <= Math.round(p * 1000); }
  function cap(s) { return String(s).charAt(0).toUpperCase() + String(s).slice(1); }
  function clean(s) { return String(s === undefined ? '' : s).replace(/[{}()[\]<>|]/g, '').replace(/\s+/g, ' ').trim(); }
  function q(s) { return String(s).replace(/,/g, '&#44;').replace(/\|/g, '&#124;').replace(/\}/g, '&#125;').replace(/[()]/g, ''); }
  function card(title, fields) { return '&{template:default} {{name=' + title + '}} ' + fields.map(function (f) { return '{{' + f[0] + '=' + f[1] + '}}'; }).join(' '); }
  function gm(text) { sendChat('Place Kit', '/w gm ' + text, null, { noarchive: true }); }
  function num(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function addAll(base, extra) { // lists in extra are added to the lists at the same path in base
    Object.keys(extra || {}).forEach(function (k) {
      if (Array.isArray(extra[k])) base[k] = (base[k] || []).concat(extra[k]);
      else if (extra[k] && typeof extra[k] === 'object') { base[k] = base[k] || {}; addAll(base[k], extra[k]); }
    });
    return base;
  }

  // ---------------- Name rules (the kit's own) ----------------
  var SIZES = ['hamlet', 'village', 'town', 'city', 'capital', 'kingdom', 'region', 'landmark'];
  var SIZE_ICON = { hamlet: '🛖', village: '🏡', town: '🏘️', city: '🏙️', capital: '🏰', kingdom: '👑', region: '🗺️', landmark: '🗿' };
  var TONES = ['plain', 'melodic', 'harsh', 'grim', 'whimsical'];
  var D = addAll({
    compound: {
      plain: { first: ['Ash', 'Oak', 'Mill', 'Brook', 'Stone', 'Green', 'Elm', 'Hay', 'Barley', 'Wheat', 'Fox', 'Hart', 'Kings', 'Marsh', 'Red', 'Black', 'White', 'Long', 'Broad', 'Holly', 'Willow', 'Thorn', 'Bram', 'Haw', 'Ox', 'Cross', 'Bell', 'Ferry', 'Wool', 'Beck', 'Alder', 'Cold', 'Kestrel', 'Rye', 'Combe', 'Hazel'],
        end: ['ford', 'field', 'ton', 'bury', 'wick', 'stead', 'ham', 'ley', 'bridge', 'well', 'brook', 'dale', 'by', 'thorpe', 'cote', 'worth', 'mere', 'hurst', 'ridge', 'gate'] },
      melodic: { first: ['Silver', 'Moon', 'Star', 'Dawn', 'Rose', 'Lily', 'Swan', 'Bright', 'Fair', 'Glimmer', 'Amber', 'Mist', 'Willow', 'Lark', 'Clear', 'Sun', 'Pearl', 'Dove', 'Briar', 'Gold'],
        end: ['mere', 'glen', 'vale', 'dell', 'haven', 'water', 'shore', 'brook', 'lea', 'light', 'song', 'fall', 'wood', 'bloom', 'meadow', 'brae'] },
      harsh: { first: ['Iron', 'Flint', 'Crag', 'Grit', 'Storm', 'Brand', 'Hard', 'Rock', 'Skarn', 'Hammer', 'Frost', 'Steel', 'Granite', 'Anvil', 'Brack', 'Wolf', 'Spear', 'Axe', 'Scar', 'Slag'],
        end: ['hold', 'crag', 'fast', 'gard', 'helm', 'rock', 'peak', 'gate', 'keep', 'spire', 'garth', 'forge', 'wall', 'tor'] },
      grim: { first: ['Raven', 'Crow', 'Grim', 'Black', 'Dread', 'Gallows', 'Cinder', 'Bone', 'Hollow', 'Mourn', 'Wither', 'Gloom', 'Shade', 'Blight', 'Murk', 'Grave', 'Wolf', 'Ash', 'Weep', 'Thorn'],
        end: ['moor', 'fen', 'hollow', 'mire', 'barrow', 'scar', 'gate', 'reach', 'watch', 'holt', 'crag', 'pit', 'cross', 'march', 'mere'] },
      whimsical: { first: ['Puddle', 'Bumble', 'Muddle', 'Tumble', 'Pickle', 'Honey', 'Button', 'Thistle', 'Clover', 'Toad', 'Gooseberry', 'Nettle', 'Snail', 'Hobble', 'Wobble', 'Pudding', 'Teapot', 'Dimple', 'Biscuit', 'Turnip'],
        end: ['bottom', 'burrow', 'dip', 'wick', 'nook', 'end', 'bury', 'combe', 'hump', 'hollow', 'patch', 'tuck', 'worth', 'dale'] }
    },
    old: { // onset + vowel + coda syllables, then an ending
      plain: { on: ['b', 'd', 'g', 'k', 'l', 'm', 'n', 'r', 's', 't', 'v', 'br', 'st', 'tr', 'gr', 'h', 'c', 'f'], vo: ['a', 'e', 'i', 'o', 'u', 'a', 'e'], co: ['', '', 'n', 'r', 'l', 's', 'm', 'd', 'st'],
        end: ['ia', 'oria', 'or', 'an', 'ar', 'en', 'mar', 'ston', 'dor', 'ath', 'esse', 'ane', 'ory', 'ell'] },
      melodic: { on: ['l', 'm', 'n', 's', 'v', 'f', 'y', 'c', 'el', 'ar', 'sil', 'th', 'al', 'ir'], vo: ['a', 'e', 'i', 'ia', 'ae', 'ei', 'o', 'y'], co: ['', '', 'l', 'n', 'r', 's', 'th'],
        end: ['ara', 'elle', 'ria', 'wyn', 'ndel', 'esse', 'iel', 'anor', 'aleth', 'ora', 'ynne', 'issa', 'avel', 'enne'] },
      harsh: { on: ['k', 'kr', 'gr', 'dr', 'z', 'th', 'vr', 'g', 'br', 'sk', 't', 'kh', 'h'], vo: ['a', 'o', 'u', 'a', 'e'], co: ['k', 'r', 'g', 'z', 'x', 'rk', 'sh', 'd', 'n'],
        end: ['grad', 'gard', 'heim', 'rak', 'ok', 'uz', 'mar', 'dun', 'gor', 'vok', 'ask', 'hold', 'eth'] },
      grim: { on: ['m', 'n', 'v', 'd', 's', 'dr', 'gh', 'th', 'b', 'k', 'z', 'ul'], vo: ['o', 'u', 'a', 'y', 'e'], co: ['r', 'th', 'n', 'l', 'm', 's', 'rn', ''],
        end: ['oth', 'ul', 'mor', 'ath', 'urn', 'ax', 'esh', 'goth', 'var', 'orn', 'ix', 'ugh'] },
      whimsical: { on: ['b', 'p', 't', 'w', 'f', 'm', 'g', 'n', 'd', 'sn', 'bl', 'pl', 'h'], vo: ['i', 'o', 'u', 'a', 'e'], co: ['', 'b', 'p', 'l', 'm', 'k', 'nk', 'g', 'dd'],
        end: ['bury', 'wick', 'ington', 'ingham', 'bottom', 'sby', 'pip', 'kin', 'ly', 'swold'] }
    },
    regionEnd: ['march', 'mark', 'moors', 'wold', 'dales', 'reach', 'lands', 'fells', 'downs', 'weald', 'coast', 'marches'],
    lmAdj: { plain: ['Old', 'Broken', 'Lonely', 'Crooked', 'High', 'Grey', 'Long', 'Standing'], melodic: ['Silver', 'Singing', 'Whispering', 'Golden', 'Moonlit', 'Pale', 'Shining'],
      harsh: ['Shattered', 'Iron', 'Burning', 'Howling', 'Red', 'Cloven', 'Black'], grim: ['Weeping', 'Sunken', 'Drowned', 'Silent', 'Hollow', 'Dead', 'Hanged'],
      whimsical: ['Wonky', 'Giggling', 'Tipsy', 'Grumpy', 'Lopsided', 'Sleepy', 'Muddy'] },
    lmNoun: ['Oak', 'Tower', 'Stones', 'Pass', 'Keep', 'Wood', 'Tor', 'Spire', 'Falls', 'Gate', 'Bridge', 'Barrow', 'Abbey', 'Lake', 'Mire', 'Cairn', 'Mill', 'Chapel', 'Hill', 'Caves'],
    // Famous real and published fantasy places the kit must never offer.
    block: ['waterdeep', 'neverwinter', 'baldur', 'menzoberranzan', 'candlekeep', 'silverymoon', 'luskan', 'mithral', 'greyhawk', 'ravenloft', 'barovia', 'sigil', 'phandalin', 'daggerford',
      'elturel', 'calimport', 'cormyr', 'thay', 'sembia', 'mulmaster', 'amn', 'tethyr', 'faerun', 'krynn', 'palanthas', 'solace', 'oerth', 'athas', 'sharn', 'eberron', 'ravnica',
      'rivendell', 'mordor', 'gondor', 'rohan', 'hobbiton', 'bree', 'isengard', 'lothlorien', 'winterfell', 'riverrun', 'braavos', 'meereen', 'qarth', 'valyria', 'whiterun', 'riften',
      'solitude', 'markarth', 'windhelm', 'novigrad', 'oxenfurt', 'lankhmar', 'narnia', 'camelot', 'avalon', 'atlantis', 'stormwind', 'ironforge', 'orgrimmar', 'dalaran', 'tristram',
      'hyrule', 'kakariko', 'midgar', 'zanarkand', 'london', 'paris', 'rome', 'york', 'oxford', 'cambridge', 'bristol', 'bath', 'dover', 'ely', 'ashford', 'bradford', 'bedford',
      'milford', 'stratford', 'whitby', 'grimsby', 'derby', 'brighton', 'kingston', 'preston', 'milton', 'sheffield', 'wakefield', 'mansfield', 'liverpool', 'blackpool', 'hereford']
  }, KitHooks.placeData);

  // Chance of a compound name (Ravenford) rather than an old one (Valdoria), by size.
  var COMPOUND = { hamlet: 0.95, village: 0.9, town: 0.75, city: 0.45, capital: 0.25, kingdom: 0.15, region: 0.4, landmark: 0.6 };

  function tidy(w) { // join parts without ugly letter runs
    return cap(w.toLowerCase().replace(/([a-z])\1\1+/g, '$1$1').replace(/([aeiouy])([aeiouy])([aeiouy])/g, '$1$3'));
  }
  function join(a, b) {
    if (/[aeiouy]$/i.test(a) && /^[aeiouy]/i.test(b)) a = a.slice(0, -1);
    return tidy(a + b);
  }
  function compound(size, tone, region, letter) {
    var C = D.compound[tone], firsts = letter ? C.first.filter(function (f) { return f.charAt(0).toUpperCase() === letter; }) : C.first;
    if (!firsts.length) return '';
    var first = pick(firsts);
    if (size === 'region') return (chance(0.4) ? 'The ' : '') + join(first, region || pick(D.regionEnd));
    var n = join(first, region || pick(C.end));
    if ((size === 'hamlet' || size === 'village' || size === 'town') && chance(0.12)) n = pick(size === 'town' ? ['Old', 'North', 'South', 'East', 'West', 'Great'] : ['Upper', 'Lower', 'Little', 'Old', 'Nether']) + ' ' + n;
    else if (!region && (size === 'village' || size === 'town') && chance(0.05)) n += '-on-' + pick(['Wold', 'Mere', 'Sea', 'Hill', 'Marsh', 'Water']);
    return n;
  }
  function old(tone, region, letter) {
    var O = D.old[tone], s = '', n = between(1, 2);
    for (var i = 0; i < n; i++) s += (i === 0 && letter ? letter.toLowerCase() : pick(O.on)) + pick(O.vo) + (i < n - 1 ? pick(O.co) : '');
    return join(s, region || pick(O.end));
  }
  function landmark(tone, region, letter) {
    if (chance(0.5) && !letter && !region) return 'The ' + pick(D.lmAdj[tone]) + ' ' + pick(D.lmNoun);
    var base = chance(0.5) ? compound('village', tone, region, letter) : old(tone, region, letter);
    return base ? base + ' ' + pick(D.lmNoun) : '';
  }
  function blocked(n) {
    var low = n.toLowerCase().replace(/[^a-z ]/g, '');
    if (/rape|nazi|anus|anal|penis|fuck|shit|cunt|cock|dick|twat|turd|fart|slut|whore|bitch|piss/.test(low.replace(/ /g, '')) || /^(navel|bum|butt|poo|tit|tits|sex|cum|wee|ass|arse|nob|knob|pube|boob)$/.test(low)) return true;
    return D.block.some(function (b) { var w = b.toLowerCase(); return low === w || low.split(' ').indexOf(w) !== -1 || (w.length > 5 && low.indexOf(w) !== -1); });
  }
  function usedNames() { var P = st().places; return Object.keys(P).map(function (k) { return String(P[k].name || '').toLowerCase(); }); }
  // One name. opts: { tone: 'any'|tone, region: 'oth', letter: 'K', used: [lower-case names to skip] }
  function makeName(size, opts) {
    opts = opts || {};
    var used = opts.used || [], letter = opts.letter ? String(opts.letter).charAt(0).toUpperCase() : '', region = String(opts.region || '').toLowerCase().replace(/[^a-z]/g, '');
    for (var i = 0; i < 80; i++) {
      var big = ['city', 'capital', 'kingdom', 'region'].indexOf(size) !== -1, tone = TONES.indexOf(opts.tone) !== -1 ? opts.tone : pick(big ? TONES.slice(0, 4) : TONES), n;
      if (size === 'landmark') n = landmark(tone, region, letter);
      else n = chance(COMPOUND[size] || 0.5) ? compound(size, tone, region, letter) : old(tone, region, letter);
      if (!n || n.length < 4 || blocked(n) || used.indexOf(n.toLowerCase()) !== -1 || n.split(' ').some(function (w) { return w.length > 13; })) continue;
      if (letter && n.replace(/^(The|Upper|Lower|Little|Old|Nether|North|South|East|West|Great) /, '').charAt(0) !== letter) continue;
      return n;
    }
    return old(TONES.indexOf(opts.tone) !== -1 ? opts.tone : 'plain', region, letter || '') + (size === 'landmark' ? ' ' + pick(D.lmNoun) : '');
  }
  function makeNames(size, opts, count) {
    var out = [], o = JSON.parse(JSON.stringify(opts || {}));
    o.used = (o.used || []).slice();
    for (var i = 0; i < (count || 5); i++) { var n = makeName(size, o); out.push(n); o.used.push(n.toLowerCase()); }
    return out;
  }

  // ---------------- Place details (the kit's own) ----------------
  var T = addAll({
    pop: { hamlet: [20, 80], village: [80, 900], town: [1000, 6000], city: [8000, 25000], capital: [25000, 90000], kingdom: [300000, 3000000], region: [2000, 60000] },
    known: {
      small: ['its cider orchards', 'sheep and fine wool', 'a ferry over the river', 'a shrine to a forgotten saint', 'peat cutting', 'the best smoked eel for miles', 'a hedge witch who sells cures',
        'a standing stone nobody will touch', 'its honey and mead', 'a ruined watchtower on the hill', 'a yearly horse fair', 'salt pans', 'a mill everyone says is haunted', 'its stubborn mules', 'a spring said to heal'],
      town: ['its weekly market', 'a river port and toll bridge', 'silver mines in the hills', 'a famous brewery', 'dyers and weavers', 'a temple that draws pilgrims', 'a shipyard',
        'a mercenary company that winters here', 'a library of old maps', 'glassblowers', 'a fighting pit', 'its walls, never breached', 'a guild of bellfounders', 'a bridge of nine arches', 'spice merchants from the south'],
      city: ['a great harbour', 'the royal mint', 'a college of mages', 'a grand cathedral', 'its canals', 'the largest market in the realm', 'a famous arena', 'an ancient palace',
        'a thieves’ guild everyone pretends isn’t real', 'the high court of the realm', 'the towers of rival noble houses', 'a lighthouse older than the kingdom'],
      land: ['its horses', 'its wine', 'its knights', 'its scholars', 'its stubborn independence', 'its iron mines', 'its fleet', 'its ancient forests', 'its mages', 'its holy sites', 'its fierce winters', 'its wealth'],
      legend: ['locals say it was built in a single night', 'a ghost walks here at midsummer', 'treasure is said to lie beneath it', 'it marks an old battlefield', 'druids still meet here at the solstice',
        'no bird sings near it', 'travellers leave a coin here for luck', 'a dragon once slept here', 'whoever sleeps here dreams of the future', 'it was a temple to a god nobody remembers']
    },
    look: {
      small: ['thatched cottages around a muddy green', 'stone houses huddled against the wind', 'a ring of huts behind a wooden palisade', 'cottages on stilts above the marsh',
        'farmsteads scattered along one long lane', 'whitewashed houses on a hillside', 'a cluster of homes around an old well', 'log houses in a forest clearing'],
      town: ['timber-framed houses leaning over narrow streets', 'a walled town with a squat stone keep', 'red-roofed houses around a busy square', 'a river town of wharves and warehouses',
        'a hill town climbing to a castle', 'crooked streets and smoking chimneys'],
      city: ['tall towers above a maze of streets', 'white walls and copper domes', 'a harbour city of bridges and canals', 'a sprawl of districts behind three rings of walls',
        'a mountain city cut into the rock', 'smoke, noise and a thousand bells'],
      land: ['rolling farmland and old forests', 'cold highlands and deep lakes', 'a long coast of cliffs and harbours', 'river valleys rich with vineyards', 'dry hills and walled cities',
        'dark pine forests and snowy passes', 'marshes, fens and a hundred islands'],
      landmark: ['moss-covered and half fallen', 'strangely untouched by time', 'overgrown with thorns', 'cold even in summer', 'visible for miles around', 'hidden until you are almost on it']
    },
    innAdj: ['Rusty', 'Drunken', 'Sleeping', 'Golden', 'Laughing', 'Crooked', 'Salty', 'Wandering', 'Jolly', 'Black', 'Silver', 'Three', 'Lonely', 'Merry', 'Fat', 'Blind', 'Howling', 'Painted', 'Muddy', 'Last'],
    innNoun: ['Goose', 'Anchor', 'Lantern', 'Boar', 'Kettle', 'Stag', 'Barrel', 'Fiddler', 'Crown', 'Mermaid', 'Owl', 'Pig', 'Hound', 'Tankard', 'Wheel', 'Bell', 'Ferret', 'Badger', 'Griffon', 'Candle'],
    innBit: ['a stew that never runs out', 'strong cider', 'a fiddler every night', 'cheap rooms over the stables', 'a shady back room', 'a landlord who remembers every face', 'beds without fleas, which is rare',
      'a fire that is never allowed to go out', 'a parrot that swears', 'card games that end in fights', 'its pies'],
    landmarks: {
      small: ['the old mill', 'a standing stone', 'a hanging tree', 'the village well', 'a broken bridge', 'a tiny shrine', 'an ancient oak', 'the green with its stocks'],
      town: ['the toll bridge', 'the bell tower', 'the guildhall', 'the old keep', 'the market cross', 'a statue of the founder', 'the town gaol'],
      city: ['the palace', 'the grand temple', 'the arena', 'the harbour lighthouse', 'the hall of records', 'the hanging gardens', 'the great library', 'the old city walls']
    },
    title: {
      hamlet: ['Elder', 'Headman/Headwoman', 'Old'], village: ['Reeve', 'Elder', 'Lord/Lady', 'Father/Mother'], town: ['Mayor', 'Burgomaster', 'Lord/Lady', 'Castellan', 'Guildmaster'],
      city: ['Lord Mayor/Lady Mayor', 'Duke/Duchess', 'Count/Countess', 'High Priest/High Priestess', 'Speaker'], capital: ['King/Queen', 'High King/High Queen', 'Prince/Princess', 'Regent'],
      kingdom: ['King/Queen', 'High King/High Queen', 'Emperor/Empress', 'Regent'], region: ['Margrave/Margravine', 'Earl/Countess', 'Warden', 'Clan Chief', 'Archduke/Archduchess'], landmark: ['claimed by']
    },
    rulerBit: ['fair but stern', 'young and untested', 'old and failing', 'loved by the common folk', 'greedy', 'a former adventurer', 'seldom seen', 'in debt to everyone', 'pious', 'suspicious of everyone',
      'clever and ambitious', 'kind but weak'],
    goods: ['wool', 'pottery', 'horses', 'spices', 'weapons', 'fish', 'cheese', 'furs', 'books', 'gems', 'timber', 'wine', 'grain', 'iron', 'silver', 'salt', 'ships', 'glass', 'paper', 'cloth'],
    days: ['first day', 'second day', 'third day', 'fourth day', 'fifth day', 'sixth day', 'rest day'],
    colours: ['red', 'blue', 'green', 'black', 'white', 'gold', 'silver', 'purple'],
    charges: ['a lion', 'a tower', 'a stag', 'a rose', 'three stars', 'a crowned eagle', 'a ship', 'a sun', 'a wolf’s head', 'crossed swords', 'a key', 'a dragon', 'a bell', 'a tree', 'a boar', 'a crescent moon'],
    neighbours: ['at peace, uneasily', 'at war with a neighbour over a border', 'paying tribute to a larger power', 'allied by marriage to its neighbour', 'just lost a border war', 'courted by two rival empires',
      'feared by everyone around it', 'cut off by mountains and happy that way'],
    rumours: [['the mill’s new owner pays in old coins from a sunken kingdom', true], ['a wolf as big as a horse has been seen in the woods', false], ['the lord’s heir is missing, and it is being hushed up', true],
      ['the well water turns red on moonless nights', false], ['smugglers use the old crypt', true], ['the priest can’t read the holy book', false], ['a dragon’s egg was sold at the last market', false],
      ['the bridge toll goes straight to a bandit chief', true], ['someone in town is a shapechanger', false], ['the founder’s tomb is empty', true], ['a merchant is buying up all the iron', true],
      ['strangers who ask about the hill tend to vanish', false], ['the old ruins are full of gold', false], ['the healer’s apprentice talks to the dead', true]],
    secrets: ['the ruler is being blackmailed', 'the place was founded on a pact with a fey lord, and payment is due', 'half the guards are paid by a thieves’ guild', 'the temple hides a relic stolen from another faith',
      'the innkeeper is a retired assassin', 'the beloved healer is slowly poisoning a rival', 'the old ruins are still inhabited', 'the harvest failed and the stores are empty, and nobody will admit it',
      'a cult meets beneath the market', 'the ruler is an impostor', 'the river spirit is angry and one family knows why', 'the founder’s treasure was never found because it is under the inn'],
    troubles: {
      small: ['raiders took three children and the elders want them back quietly', 'giant rats in every cellar', 'two families are one insult from a blood feud', 'the bridge is out and trade has stopped',
        'a tax collector is squeezing everyone', 'something has been taking sheep', 'travellers keep vanishing on the road north', 'a sickness spreads and the healer is missing', 'the well has gone dry'],
      town: ['the mine flooded and miners are trapped', 'the guild is on strike', 'a noble’s wedding is planned and someone wants to stop it', 'a string of burglaries nobody can explain',
        'a monster in the sewers', 'a duel at dawn between two hotheads that will start a feud', 'bandits are blockading the road', 'the watch captain was found dead'],
      land: ['a succession dispute', 'a border war', 'a famine in the north', 'a rebellion brewing', 'a dragon demands tribute', 'a plague', 'an attempt on the ruler’s life', 'a missing royal heir']
    },
    strangers: ['friendly and curious', 'polite but watchful', 'suspicious of outsiders', 'eager to sell them anything', 'hostile, strangers were trouble last time', 'fearful, they keep their doors barred'],
    firstM: ['Aldo', 'Cadric', 'Edwyn', 'Gorran', 'Ivo', 'Kerrin', 'Merrit', 'Noll', 'Perrin', 'Rudd', 'Tam', 'Vesk', 'Wilm'],
    firstW: ['Berra', 'Dunya', 'Fenna', 'Hesta', 'Jassa', 'Lusa', 'Orla', 'Quenna', 'Sabeth', 'Ulla', 'Yara', 'Maud', 'Ilse'],
    last: ['Ashgrove', 'Barrow', 'Cobb', 'Dimmock', 'Fallow', 'Gale', 'Hask', 'Kettle', 'Lomax', 'Mott', 'Pellow', 'Reed', 'Sorrel', 'Tull', 'Varrow', 'Wick']
  }, KitHooks.placeData);
  function band(size) { return size === 'hamlet' || size === 'village' ? 'small' : size === 'town' ? 'town' : size === 'city' || size === 'capital' ? 'city' : size === 'landmark' ? 'landmark' : 'land'; }
  function person(g) { g = g || pick(['man', 'woman']); return typeof KitHooks.npcName === 'function' ? KitHooks.npcName(null, g) : pick(g === 'man' ? T.firstM : T.firstW) + ' ' + pick(T.last); }
  function roundPop(n) { var p = Math.pow(10, Math.max(0, String(n).length - 2)); return Math.round(n / p) * p; }
  function details(size, name, opts) {
    var b = band(size), x = { size: size, name: name };
    var o = JSON.parse(JSON.stringify(opts || {})); o.used = (o.used || []).concat([String(name).toLowerCase()]);
    if (T.pop[size]) x.pop = roundPop(between(T.pop[size][0], T.pop[size][1]));
    x.look = pick(T.look[b]);
    x.known = b === 'landmark' ? pick(T.known.legend) : pick(T.known[b === 'land' ? 'land' : b]);
    if (b === 'small' || b === 'town' || b === 'city') {
      x.innkeeper = person();
      x.inn = 'The ' + pick(T.innAdj) + ' ' + pick(T.innNoun);
      x.innBit = pick(T.innBit);
      if (size === 'hamlet' && chance(0.5)) { x.inn = ''; x.innBit = 'no inn; travellers sleep in the barn of ' + x.innkeeper; }
      x.landmark = pick(T.landmarks[b]);
    }
    var tt = pick(T.title[size] || T.title.town).split('/'), rg = tt.length > 1 ? pick(['man', 'woman']) : null;
    x.rulerTitle = rg === 'woman' ? tt[1] : tt[0];
    x.rulerName = size === 'landmark' && chance(0.5) ? '' : person(rg);
    x.rulerBit = pick(T.rulerBit);
    if (b === 'town' || b === 'city') x.market = 'busy on the ' + pick(T.days) + ' of the week, best for ' + pick(T.goods);
    if (size === 'capital') x.realm = makeName('kingdom', o);
    if (size === 'kingdom' || size === 'region') {
      x.capital = makeName(size === 'kingdom' ? 'capital' : 'town', o);
      x.neighbours = pick(T.neighbours);
      var g = T.goods.slice(), e1 = g.splice(d(g.length) - 1, 1)[0]; x.exports = e1 + ' and ' + pick(g);
    }
    if (size === 'kingdom' || size === 'region' || size === 'capital') {
      var c = T.colours.slice(), c1 = c.splice(d(c.length) - 1, 1)[0]; x.banner = pick(T.charges) + ' in ' + c1 + ' on ' + pick(c);
    }
    if (size === 'landmark') x.near = makeName('village', o);
    var r = pick(T.rumours); x.rumour = r[0]; x.rumourTrue = !!r[1];
    x.secret = pick(T.secrets);
    x.trouble = pick(T.troubles[b === 'city' ? 'town' : b === 'landmark' ? 'small' : b]);
    x.strangers = pick(T.strangers);
    return x;
  }
  function sizeLine(x) { return cap(x.size) + (x.pop ? ' · about ' + num(x.pop) + (x.size === 'kingdom' || x.size === 'region' ? ' people' : ' people') : ''); }
  function notesHtml(x) {
    var rows = [['Looks', cap(x.look)], [x.size === 'landmark' ? 'Legend' : 'Known for', cap(x.known)]];
    if (x.realm) rows.push(['Capital of', x.realm]);
    if (x.capital) rows.push([x.size === 'kingdom' ? 'Capital' : 'Chief town', x.capital]);
    if (x.inn !== undefined) rows.push(['Inn', x.inn ? x.inn + ', kept by ' + x.innkeeper + ', known for ' + x.innBit : cap(x.innBit)]);
    if (x.landmark) rows.push(['Landmark', cap(x.landmark)]);
    if (x.market) rows.push(['Market', cap(x.market)]);
    rows.push([x.size === 'landmark' ? 'Owner' : 'Ruled by', x.rulerName ? (x.rulerTitle === 'claimed by' ? 'Claimed by ' + x.rulerName : x.rulerTitle + ' ' + x.rulerName) + ', ' + x.rulerBit : 'No one']);
    if (x.banner) rows.push(['Banner', cap(x.banner)]);
    if (x.neighbours) rows.push(['Neighbours', cap(x.neighbours)]);
    if (x.exports) rows.push(['Exports', cap(x.exports)]);
    if (x.near) rows.push(['Nearest village', x.near]);
    return '<h3>' + x.name + '</h3><p><i>' + sizeLine(x) + '</i></p>' + rows.map(function (r) { return '<p><b>' + r[0] + ':</b> ' + r[1] + '</p>'; }).join('');
  }
  function gmHtml(x) {
    return '<p><b>Rumour (' + (x.rumourTrue ? 'true' : 'false') + '):</b> ' + cap(x.rumour) + '</p><p><b>Secret:</b> ' + cap(x.secret) + '</p><p><b>Trouble now:</b> ' + cap(x.trouble) +
      '</p><p><b>To strangers:</b> ' + cap(x.strangers) + '</p>';
  }
  KitHooks.placeGen = { name: makeName, names: makeNames, details: details, notesHtml: notesHtml, gmHtml: gmHtml, sizes: SIZES, tones: TONES };

  // ---------------- Cards ----------------
  function opts() { var o = st().opts; return { tone: o.tone, region: o.region, letter: o.letter, used: usedNames() }; }
  function optLine() {
    var o = st().opts;
    return 'Tone ' + (o.tone === 'any' ? 'any' : o.tone) + (o.region ? ' · ending -' + o.region : '') + (o.letter ? ' · starts with ' + o.letter : '') + ' [⚙️ Options](!place options)';
  }
  function sizeButtons() { return SIZES.map(function (s) { return '[' + SIZE_ICON[s] + ' ' + cap(s) + '](!place ' + s + ')'; }).join(' '); }
  function menuCard() {
    var P = st().places, recent = Object.keys(P).filter(function (k) { return getObj('handout', k); }).slice(-5);
    var f = [['New', sizeButtons()], ['Options', optLine()]];
    if (recent.length) f.push(['Recent', recent.map(function (k) { return '[' + q(P[k].name) + '](!place card ' + k + ')'; }).join(' ')]);
    gm(card('🏘️ Places', f));
  }
  function namesCard(size) {
    st().last = size;
    var names = makeNames(size, opts(), 5);
    gm(card(SIZE_ICON[size] + ' ' + cap(size) + ' names', [
      ['Pick', names.map(function (n) { return '[' + q(n) + '](!place make ' + size + ' ' + q(n) + ')'; }).join(' ')],
      ['More', '[🔄 5 more](!place ' + size + ') [✏️ My own name](!place make ' + size + ' &#63;{Name of the ' + size + '&#125;)'],
      ['Options', optLine()]
    ]));
  }
  function optionsCard() {
    gm(card('⚙️ Place options', [['Now', optLine().replace(/ \[⚙️.*$/, '')],
      ['Tone', ['any'].concat(TONES).map(function (t) { return '[' + t + '](!place tone ' + t + ')'; }).join(' ')],
      ['Region', '[✏️ Shared ending](!place ending &#63;{Ending shared by this region like oth - empty clears&#125;) [✖ Clear](!place ending clear)'],
      ['Letter', '[✏️ First letter](!place letter &#63;{First letter - empty clears&#125;) [✖ Clear](!place letter clear)'],
      ['Back', '[🏘️ Places](!place)']]));
  }
  function resultCard(hid) {
    var h = getObj('handout', hid), P = st().places[hid];
    if (!h || !P) { gm('That place no longer exists.'); return; }
    var x = P.d, shown = !!h.get('inplayerjournals'), npc = typeof KitHooks.npcMenu === 'function', name = q(P.name);
    var f = [['Made', sizeLine(x) + ' · ' + (shown ? '👁️ players can see it' : '🔒 GM only')], [x.size === 'landmark' ? 'Legend' : 'Known for', cap(x.known)]];
    if (x.inn) f.push(['Inn', x.inn + ' · ' + x.innkeeper]);
    if (x.rulerName) f.push(['Ruler', (x.rulerTitle === 'claimed by' ? '' : x.rulerTitle + ' ') + x.rulerName]);
    f.push(['Secret', '<i>rumour, secret and trouble in the GM notes</i>']);
    f.push(['Do', '[📜 Open handout](http://journal.roll20.net/handout/' + hid + ') [📍 Label on map](!place label ' + hid + ') ' +
      (shown ? '[🙈 Hide from players](!place hide ' + hid + ')' : '[👁️ Show to players](!place show ' + hid + ')') +
      ' [🔁 New details](!place details ' + hid + ') [🗑️ Delete](!place delete ' + hid + ' &#63;{Delete ' + name + ' and its label for good?&#124;No&#124;Yes&#125;)']);
    var w = [];
    if (npc && x.inn) w.push('[🧑 The innkeeper](!npc quick innkeeper ' + q(clean(x.innkeeper)) + ')');
    if (npc && x.rulerName) w.push('[👑 The ruler](!npc quick ' + (x.size === 'hamlet' || x.size === 'village' ? 'commoner ' : 'noble ') + q(clean(x.rulerName)) + ')');
    if (KitHooks.gmKit && ['hamlet', 'village', 'town', 'city', 'capital'].indexOf(x.size) !== -1) w.push('[💰 Shop loot](!gmkit loot tier ' + ({ hamlet: 'common', village: 'common', town: 'uncommon', city: 'rare', capital: 'rare' }[x.size] || 'uncommon') + ')');
    if (w.length) f.push(['With', w.join(' ')]);
    f.push(['Next', '[' + SIZE_ICON[x.size] + ' Another ' + x.size + '](!place ' + x.size + ') [🏘️ Places](!place)']);
    gm(card(SIZE_ICON[x.size] + ' ' + clean(P.name), f));
  }

  // ---------------- Handouts and labels ----------------
  function writeHandout(h, x) { h.set('notes', notesHtml(x)); h.set('gmnotes', gmHtml(x)); }
  function make(size, name) {
    name = clean(name).slice(0, 60) || makeName(size, opts());
    var x = details(size, name, opts());
    var h = createObj('handout', { name: name, inplayerjournals: '', controlledby: '', archived: false });
    writeHandout(h, x);
    st().places[h.id] = { name: name, size: size, label: '', d: x };
    resultCard(h.id);
  }
  var FONT = { hamlet: 14, village: 16, town: 20, city: 26, capital: 32, kingdom: 40, region: 32, landmark: 14 };
  function label(hid, msg) {
    var P = st().places[hid];
    if (!P || !getObj('handout', hid)) { gm('That place no longer exists.'); return; }
    var sel = (msg.selected || []).map(function (s) { return getObj(s._type, s._id); }).filter(Boolean)[0];
    var page = sel ? sel.get('pageid') : Campaign().get('playerpageid');
    var pg = getObj('page', page) || findObjs({ _type: 'page' })[0];
    if (!pg) { gm('No page to put the label on.'); return; }
    var old = P.label && getObj('text', P.label);
    if (old) old.remove();
    var left = sel ? sel.get('left') : 70 * (pg.get('width') || 20) / 2, top = sel ? sel.get('top') - (sel.get('height') || 70) / 2 - 20 : 70 * (pg.get('height') || 20) / 2;
    var t = createObj('text', { pageid: pg.id, layer: 'map', text: P.name, font_size: FONT[P.size] || 20, color: 'rgb(40, 30, 20)', left: left, top: top });
    P.label = t ? t.id : '';
    gm('📍 ' + clean(P.name) + ' labelled on the map layer' + (sel ? ' above the selected token.' : ' in the middle of the page.') + ' Switch to the map layer to move or resize it.');
  }
  function remove(hid) {
    var P = st().places[hid], h = getObj('handout', hid);
    var name = (P && P.name) || (h && h.get('name'));
    if (!P && !h) { gm('Already gone.'); return; }
    if (P && P.label) { var t = getObj('text', P.label); if (t) t.remove(); }
    if (h) h.remove();
    delete st().places[hid];
    gm('🗑️ ' + clean(name) + ' deleted.');
  }

  // ---------------- Install and commands ----------------
  function install(playerid) {
    var ex = findObjs({ _type: 'macro', name: 'Places' })[0], done;
    if (ex) { ex.set({ action: '!place', istokenaction: false }); done = 'Places (updated)'; }
    else { createObj('macro', { playerid: playerid, name: 'Places', action: '!place', istokenaction: false, visibleto: '' }); done = 'Places'; }
    gm(card('🏘️ Place Kit installed', [['Macro', done + ' — GM only'], ['Open', '[🏘️ Places](!place)']]));
  }
  KitHooks.placeMenu = function () { return '[🏘️ Places](!place) [🏡 Village](!place village) [🏘️ Town](!place town) [🏙️ City](!place city)'; };

  // Registers this kit for !kits (see the shared block below).
  var KIT_KEY = 'place';
  KitHooks.kits = KitHooks.kits || {};
  KitHooks.kits[KIT_KEY] = { install: install };
  // ==== Kits shared block (identical in every kit; answers !kits, !kits install and welcomes a new GM) ====
  // Every kit registers itself in KitHooks.kits; the first present kit in KITS_ALL order answers, so the GM gets one reply.
  var KITS_ALL = [
    ['fx', 'Effects Kit', 'EffectsKit.js', 'attacks and spells play on the map, with sound', 'Effects', ''],
    ['core', 'Core Kit', 'CoreKit.js', 'attacks, actions, gear, conditions, rests and token buttons for every character', '', 'Attacks → ⚙️ Setup: add your weapons'],
    ['class', 'Class Kits', 'ClassKit.js', 'feature cards for all 12 classes, with the class resource on bar 3', '', 'Class-Kits → your class → 🔧 Setup → Fill bar 3'],
    ['spell', 'Spell Kit', 'SpellKit.js', 'spell cards with upcasting, and a Spellbook for each caster', '', 'Spellbook → ✏️ Add: your spells'],
    ['gm', 'GM Kit', 'GMKit.js', 'monster action buttons, group saves, party status, XP, loot and the GM Tools menu', 'GM-Tools', ''],
    ['npc', 'NPC Kit', 'NPCKit.js', 'complete NPC character sheets in one card', 'NPC', ''],
    ['place', 'Place Kit', 'PlaceKit.js', 'names for villages, towns, cities and kingdoms, as journal handouts', 'Places', ''],
    ['th', 'Table Helper', 'TableHelper.js', 'turn order help, dots cleared each turn, concentration checks and session notes', 'Turns', '']
  ];
  function kitsLeader() {
    for (var i = 0; i < KITS_ALL.length; i++) if (KitHooks.kits[KITS_ALL[i][0]]) return KITS_ALL[i][0] === KIT_KEY;
    return false;
  }
  function kitsSend(body) { sendChat('Macro Kits', '/w gm &{template:default} ' + body); }
  function kitsNext() {
    var k = KitHooks.kits, bar = [], pl = [];
    KITS_ALL.forEach(function (r) { if (k[r[0]] && r[4]) bar.push(r[4]); if (k[r[0]] && r[5]) pl.push(r[5]); });
    return (bar.length ? ' {{Macro bar=Put ' + bar.join(' · ') + ' on your macro bar}}' : '') +
      (pl.length ? ' {{Players=Each player selects their token, then:<br>' + pl.join('<br>') + '}}' : '') +
      ' {{Guide=GUIDE.md has every step, with short GIFs. Type !kits to see this card again.}}';
  }
  function kitsCard() {
    var k = KitHooks.kits, rows = KITS_ALL.map(function (r) {
      return k[r[0]] ? '✅ ' + r[1] + ' — ' + r[3] : '⬜ ' + r[1] + ' — not installed. Add ' + r[2] + ': ' + r[3];
    });
    return '{{name=🎲 Macro Kits — welcome}} {{Kits=' + rows.join('<br>') + '}}' +
      (typeof TokenMod === 'undefined' ? ' {{⚠️ TokenMod=Missing. Add TokenMod from the Mod library, or the dots, bars, light and HP buttons do nothing.}}' : '') +
      ' {{Start=[📦 Install all](!kits install)}}' + kitsNext();
  }
  function kitsInstallAll(pid) {
    var k = KitHooks.kits, done = [], bad = [];
    KITS_ALL.forEach(function (r) {
      if (!k[r[0]]) return;
      try { k[r[0]].install(pid); done.push(r[1]); } catch (e) { bad.push(r[1] + ': ' + (e && e.message ? e.message : e)); }
    });
    kitsSend('{{name=🎲 Macro Kits installed}} {{Done=' + (done.join(', ') || 'none') + '}}' + (bad.length ? ' {{Failed=' + bad.join('<br>') + '}}' : '') + kitsNext());
  }
  function kitsWelcome() {
    var s = state.Kits = state.Kits || {};
    // Welcomes again whenever the set of kits changes (a GM pasting scripts one by one sees each new kit).
    var have = KITS_ALL.filter(function (r) { return KitHooks.kits[r[0]]; }).map(function (r) { return r[0]; }).join(',');
    if (s.welcomed === have || !kitsLeader()) return;
    var gmOn = findObjs({ _type: 'player' }).some(function (p) { return p.get('_online') && playerIsGM(p.id); });
    if (!gmOn) return;
    s.welcomed = have;
    kitsSend(kitsCard());
  }
  setTimeout(kitsWelcome, 3000);
  on('change:player:_online', function (p) { if (p.get('_online') && playerIsGM(p.id)) setTimeout(kitsWelcome, 2000); });
  on('chat:message', function (msg) {
    if (msg.type !== 'api' || !/^!kits(\s|$)/i.test(msg.content) || !kitsLeader() || !playerIsGM(msg.playerid)) return;
    if (/^!kits\s+install\b/i.test(msg.content)) kitsInstallAll(msg.playerid); else kitsSend(kitsCard());
  });
  // ==== end Kits shared block

  on('chat:message', function (msg) {
    if (msg.type !== 'api' || !/^!place(\s|$)/.test(msg.content) || !playerIsGM(msg.playerid)) return;
    var p = msg.content.trim().split(/\s+/), sub = (p[1] || '').toLowerCase(), o = st().opts, rest = p.slice(3).join(' ');
    if (!sub) menuCard();
    else if (SIZES.indexOf(sub) !== -1) namesCard(sub);
    else if (sub === 'more') namesCard(st().last);
    else if (sub === 'make') { var sz = SIZES.indexOf((p[2] || '').toLowerCase()) !== -1 ? p[2].toLowerCase() : st().last; make(sz, rest); }
    else if (sub === 'card') resultCard(p[2]);
    else if (sub === 'label') label(p[2], msg);
    else if (sub === 'show' || sub === 'hide') {
      var h = getObj('handout', p[2]);
      if (!h) { gm('That place no longer exists.'); return; }
      h.set('inplayerjournals', sub === 'show' ? 'all' : '');
      if (st().places[p[2]]) resultCard(p[2]); else gm(clean(h.get('name')) + (sub === 'show' ? ' is now in the players’ journals.' : ' is hidden from players.'));
    }
    else if (sub === 'details') {
      var P = st().places[p[2]], h2 = getObj('handout', p[2]);
      if (!P || !h2) { gm('That place wasn’t made by this kit (or was deleted).'); return; }
      P.d = details(P.size, P.name, opts()); writeHandout(h2, P.d); resultCard(p[2]);
    }
    else if (sub === 'delete') { if (p[3] === 'Yes') remove(p[2]); }
    else if (sub === 'options') optionsCard();
    else if (sub === 'tone') { o.tone = TONES.indexOf(p[2]) !== -1 ? p[2] : 'any'; optionsCard(); }
    else if (sub === 'ending') { var r = (p[2] || '').toLowerCase().replace(/[^a-z]/g, ''); o.region = r === 'clear' ? '' : r.slice(0, 8); optionsCard(); }
    else if (sub === 'letter') { var l = (p[2] || '').replace(/[^A-Za-z]/g, '').charAt(0).toUpperCase(); o.letter = (p[2] || '').toLowerCase() === 'clear' ? '' : l; optionsCard(); }
    else if (sub === 'install') install(msg.playerid);
    else gm('Place Kit: <b>!place</b> opens the menu, <b>!place village</b> shows 5 names, <b>!place install</b> creates the macro.');
  });

  log('Place Kit ready. Type !place install');
});
