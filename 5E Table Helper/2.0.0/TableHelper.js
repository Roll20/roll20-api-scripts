// Table Helper — Turn Tracker help, action dots cleared each turn, concentration checks and session notes for Roll20
// Paste into any game's Mod Scripts, then type in chat (GM):  !th install
// Creates the GM-only macro "Turns", which opens the Table Helper menu (!th).
// Never reads or writes character sheets. Works with any sheet; pairs with the Core Kit's End-Turn button (!th endturn).
// Version 2.0.0
//
// GM commands:   !th | !th install | !th start | !th add [initiative] | !th next | !th stop | !th rest short | !th rest long
//                !th session-start | !th session-end --recap <text> --notes <text> | !th recap | !th session-number N
// Anyone:        !th endturn   (advances only if a selected token is the one whose turn it is)
//                !th conc-drop <token id>   (owner or GM)
//
// Concentration checks follow the free rules in the System Reference Document 5.2 ("SRD 5.2") by Wizards of
// the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2 is licensed under the
// Creative Commons Attribution 4.0 International License, available at
// https://creativecommons.org/licenses/by/4.0/legalcode.

var KitHooks = KitHooks || {}; // shared by the kits
on('ready', function () {
  'use strict';

  var ACTION_MARKERS = ['blue', 'brown', 'purple', 'yellow'];
  var CONC = 'stopwatch';

  state.TableHelper = state.TableHelper || {};
  var S = state.TableHelper;
  S.active = !!S.active;
  S.begun = !!S.begun;
  S.round = S.round || 1;

  function getTO() {
    var raw = Campaign().get('turnorder');
    try { return raw ? JSON.parse(raw) : []; } catch (e) { return []; }
  }
  function setTO(to) { Campaign().set('turnorder', JSON.stringify(to)); }
  function keyOf(e) { return e ? (e.id + '|' + (e.custom || '')) : null; }
  function tok(id) { return (id && id !== '-1') ? getObj('graphic', id) : null; }
  function tokName(t) { return (t && t.get('name')) || 'Someone'; }
  function isHidden(t) { return !t || t.get('layer') === 'gmlayer'; }
  function pageId() { return Campaign().get('playerpageid'); }

  function markerList(t) { return (t.get('statusmarkers') || '').split(',').filter(function (s) { return s; }); }
  function baseName(m) { return m.split('@')[0]; }
  function hasMarker(t, m) { return markerList(t).some(function (x) { return baseName(x) === m; }); }
  function removeMarkers(t, names) {
    if (!t) return;
    var cur = markerList(t);
    var keep = cur.filter(function (x) { return names.indexOf(baseName(x)) === -1; });
    if (keep.length !== cur.length) t.set('statusmarkers', keep.join(','));
  }

  function say(text) { sendChat('Table Helper', text); }
  function card(title, fields, whisperTo) {
    var body = Object.keys(fields).map(function (k) { return '{{' + k + '=' + fields[k] + '}}'; }).join(' ');
    var prefix = whisperTo ? ('/w ' + whisperTo + ' ') : '';
    say(prefix + '&{template:default} {{name=' + title + '}} ' + body);
  }
  function whisperGM(title, fields) { card(title, fields, 'gm'); }

  function controllers(t) {
    var ch = t && getObj('character', t.get('represents'));
    return ((ch && ch.get('controlledby')) || t.get('controlledby') || '').split(',');
  }
  function ownersOf(t) {
    return controllers(t)
      .filter(function (id) { return id && id !== 'all'; })
      .map(function (id) { return getObj('player', id); })
      .filter(function (p) { return p; });
  }
  function canControl(playerid, t) {
    if (playerIsGM(playerid)) return true;
    var ctl = controllers(t);
    return ctl.indexOf(playerid) !== -1 || ctl.indexOf('all') !== -1;
  }

  // ---------- Turn handling ----------
  function sortDesc(to) {
    return to.slice().sort(function (a, b) { return (parseFloat(b.pr) || 0) - (parseFloat(a.pr) || 0); });
  }

  function announceTurn(to) {
    var t = tok(to[0] && to[0].id);
    if (!t) return;
    var next = null;
    for (var i = 1; i < to.length && !next; i++) next = tok(to[i].id);
    var nextName = next ? (isHidden(next) ? '???' : tokName(next)) : '—';
    var fields = { 'Up next': nextName };
    if (isHidden(t)) whisperGM('⚔️ ' + tokName(t) + "'s turn (hidden)", fields);
    else card('⚔️ ' + tokName(t) + "'s turn", fields);
  }

  // Called whenever the top of the tracker may have changed.
  function onTop(fromNext) {
    var to = getTO();
    if (!to.length) { S.lastTop = null; return; }
    var k = keyOf(to[0]);
    if (k === S.lastTop) return;
    S.lastTop = k;
    if (!S.begun) return;
    if (!fromNext && k === S.firstKey) {          // GM used the tracker's own arrow past the end
      S.round += 1;
      card('🔔 Round ' + S.round, { Round: 'starts' });
    }
    var t = tok(to[0].id);
    if (t) removeMarkers(t, ACTION_MARKERS);   // start of turn: Action, Bonus Action, Reaction come back
    announceTurn(to);
  }

  function begin() {
    var to = sortDesc(getTO());
    if (!to.length) { whisperGM('Table Helper', { Problem: 'The Turn Tracker is empty. Players roll Initiative, or select tokens and use ➕ Add selected.' }); return; }
    setTO(to);
    S.begun = true;
    S.round = 1;
    S.firstKey = keyOf(to[0]);
    S.lastTop = null;
    var names = to.map(function (e) { return tok(e.id); })
      .filter(function (t) { return t && !isHidden(t); })
      .map(tokName).join(', ');
    card('🔔 Round 1', { Order: names || '—' });
    onTop(true);
  }

  function next() {
    S.active = true;
    if (!S.begun) { begin(); return; }
    var to = getTO();
    if (!to.length) { whisperGM('Table Helper', { Problem: 'The Turn Tracker is empty.' }); return; }
    to.push(to.shift());
    setTO(to);
    if (keyOf(to[0]) === S.firstKey) {
      S.round += 1;
      card('🔔 Round ' + S.round, { Round: 'starts' });
    }
    onTop(true);
  }

  function start() {
    S.active = true;
    S.begun = false;
    S.round = 1;
    S.lastTop = null;
    Campaign().set('initiativepage', pageId());
    findObjs({ _type: 'graphic', _pageid: pageId() }).forEach(function (t) { removeMarkers(t, ACTION_MARKERS); });
    card('⚔️ Roll Initiative!', {
      Players: 'Roll Initiative from your sheet or the Initiative button.',
      GM: 'Add monsters with ➕ Add selected, then press ⏭️ Next when everyone is in the tracker.'
    });
  }

  // Adds the selected tokens (not already in the tracker) with one initiative value, then re-sorts.
  // Once combat has begun, the current turn stays on top and the rest of the round is re-sorted.
  function add(msg, value) {
    var cur = getTO(), have = {}, n = 0;
    cur.forEach(function (e) { have[e.id] = 1; });
    (msg.selected || []).forEach(function (s) {
      var t = getObj('graphic', s._id);
      if (!t || have[t.id]) return;
      cur.push({ id: t.id, pr: String(isNaN(value) ? 0 : value), custom: '', _pageid: t.get('_pageid') || pageId() });
      n++;
    });
    if (!S.begun) setTO(sortDesc(cur));
    else {
      var topKey = keyOf(cur[0]), sorted = sortDesc(cur), i = 0;
      S.firstKey = keyOf(sorted[0]);
      for (var j = 0; j < sorted.length; j++) { if (keyOf(sorted[j]) === topKey) { i = j; break; } }
      setTO(sorted.slice(i).concat(sorted.slice(0, i)));
      S.lastTop = topKey;
    }
    whisperGM('Table Helper', { Added: n ? n + ' token(s) at initiative ' + (isNaN(value) ? 0 : value) : 'Nothing: select tokens that aren’t in the tracker yet.' });
  }

  function stop() {
    var had = S.begun || S.active || getTO().length > 0;
    S.active = false;
    S.begun = false;
    S.lastTop = null;
    if (!had) { whisperGM('Table Helper', { Note: 'No combat is running.' }); return; }
    setTO([]);
    Campaign().set('initiativepage', false);
    findObjs({ _type: 'graphic', _pageid: pageId() }).forEach(function (t) { removeMarkers(t, ACTION_MARKERS); });
    card('🏁 Combat over', { Note: 'Turn Tracker cleared and all action dots removed.' });
  }

  function endTurn(msg) {
    if (!S.begun) return;                            // End-Turn outside combat: nothing to do, and no chat noise
    var to = getTO();
    var top = to[0];
    if (!top) return;
    var ids = (msg.selected || []).map(function (s) { return s._id; });
    if (ids.indexOf(top.id) === -1) return;          // not the active creature's turn — do nothing
    var t = tok(top.id);
    if (!t || !canControl(msg.playerid, t)) return;
    next();
  }

  // ---------- Rests ----------
  // Clears the action dots on the players' page (a Long Rest also ends concentration). Class resources are the Class Kits' job.
  function rest(kind) {
    var n = 0;
    findObjs({ _type: 'graphic', _pageid: pageId() }).forEach(function (t) {
      var before = markerList(t).length;
      if (kind === 'long' && hasMarker(t, CONC)) endConc(t);
      removeMarkers(t, kind === 'long' ? ACTION_MARKERS.concat([CONC]) : ACTION_MARKERS);
      if (markerList(t).length !== before) n++;
    });
    card(kind === 'long' ? '🛏️ Long Rest' : '☕ Short Rest', { Tokens: n + ' token(s) tidied: action dots cleared' + (kind === 'long' ? ', concentration ended.' : '.') });
  }

  // ---------- Concentration ----------
  function checkConcentration(t, prevValue) {
    if (!t || !hasMarker(t, CONC)) return;
    var now = parseInt(t.get('bar1_value'), 10);
    var was = parseInt(prevValue, 10);
    if (isNaN(now) || isNaN(was) || now >= was) return;
    var dmg = was - now;
    var who = ownersOf(t).map(function (p) { return '"' + p.get('displayname') + '"'; });
    function send(title, fields) {
      whisperGM(title, fields);
      who.forEach(function (w) { card(title, fields, w); });
    }
    if (now <= 0) {
      var sp0 = endConc(t);
      send('💫 ' + tokName(t) + ' loses concentration', sp0 ? { Why: 'Dropped to 0 HP.', Ends: sp0 } : { Why: 'Dropped to 0 HP.' });
      return;
    }
    var dc = Math.min(30, Math.max(10, Math.floor(dmg / 2)));
    // With the Core Kit, the CON save rolls itself from the 2024 sheet; a failure ends the spell and its markers.
    var sh = typeof KitHooks.sheet === 'function' ? KitHooks.sheet(t) : null;
    if (!sh) {
      send('🧠 Concentration check — ' + tokName(t), {
        Damage: String(dmg),
        'CON save': 'DC ' + dc,
        'If failed': '[💨 Drop concentration](!th conc-drop ' + t.id + ')'
      });
      return;
    }
    var bonus = sh.ok ? sh.save('Constitution') : 0, d = randomInteger(20), tot = d + bonus, f = {
      Damage: String(dmg),
      'CON save': 'DC ' + dc,
      Roll: d + ' ' + (bonus < 0 ? '−' + (-bonus) : '+' + bonus) + ' = <b>' + tot + '</b>' + (sh.ok ? '' : ' <i>(no 2024 sheet: +0 used)</i>')
    };
    if (tot >= dc) f.Result = '✅ Saved: keeps concentration';
    else { var sp = endConc(t); f.Result = '❌ Failed: loses concentration' + (sp ? ' (' + sp + ' ends)' : ''); }
    send('🧠 Concentration check — ' + tokName(t), f);
  }
  // Takes the marker off, and with the Core Kit also ends the spell's markers on its targets. Returns the spell's name, if known.
  function endConc(t) {
    removeMarkers(t, [CONC]);
    return typeof KitHooks.concEnd === 'function' ? KitHooks.concEnd(t.id) : '';
  }
  KitHooks.hpChanged = checkConcentration;

  on('change:graphic:bar1_value', function (obj, prev) { checkConcentration(obj, prev.bar1_value); });
  if (typeof TokenMod !== 'undefined' && TokenMod.ObserveTokenChange) {
    TokenMod.ObserveTokenChange(function (obj, prev) {
      if (prev && String(prev.bar1_value) !== String(obj.get('bar1_value'))) checkConcentration(obj, prev.bar1_value);
    });
  }

  // ---------- Sessions ----------
  S.nextSession = S.nextSession || 1;
  var LOG_NAME = 'Session Log';

  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/\{\{/g, '{ {').replace(/\}\}/g, '} }');
  }
  function today() {
    try { return new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }); }
    catch (e) { return new Date().toISOString().slice(0, 10); }
  }
  function getLog(cb) {
    var h = findObjs({ _type: 'handout', name: LOG_NAME })[0];
    if (h) { cb(h); return; }
    h = createObj('handout', { name: LOG_NAME, inplayerjournals: 'all', archived: false });
    setTimeout(function () {
      h.set('notes', '<p><i>Recaps written at Session end. Newest first.</i></p>');
      h.set('gmnotes', '<p><i>GM notes written at Session end. Newest first.</i></p>');
      setTimeout(function () { cb(h); }, 500);
    }, 300);
  }
  function prependTo(h, field, html) {
    h.get(field, function (cur) {
      cur = (cur && cur !== 'null') ? cur : '';
      var marker = cur.indexOf('</p>');
      // keep the intro line on top, newest entry right under it
      var out = marker !== -1 ? cur.slice(0, marker + 4) + html + cur.slice(marker + 4) : html + cur;
      setTimeout(function () { h.set(field, out); }, 0);
    });
  }

  function partyStatus() {
    var fields = {};
    findObjs({ _type: 'graphic', _pageid: pageId() }).forEach(function (t) {
      var ch = getObj('character', t.get('represents'));
      if (!ch || !ch.get('controlledby')) return;
      var line = 'HP ' + t.get('bar1_value') + '/' + t.get('bar1_max') + ' · AC ' + t.get('bar2_value');
      if (t.get('bar3_max')) line += ' · bar 3 ' + t.get('bar3_value') + '/' + t.get('bar3_max');
      fields[esc(tokName(t))] = line;
    });
    return fields;
  }

  function postRecap() {
    if (S.lastRecap) {
      var f = {};
      f['Session ' + (S.lastRecapSession || '?')] = esc(S.lastRecap);
      card('📖 Last time…', f);
    } else whisperGM('📖 Recap', { Note: 'No recap saved yet.' });
  }

  function sessionStart() {
    var n = S.nextSession;
    S.currentSession = n;
    var hadCombat = S.begun || getTO().length > 0;
    S.active = false; S.begun = false; S.lastTop = null;
    if (hadCombat) { setTO([]); Campaign().set('initiativepage', false); }
    var cleared = 0;
    findObjs({ _type: 'graphic', _pageid: pageId() }).forEach(function (t) {
      var before = markerList(t).length;
      if (kind === 'long' && hasMarker(t, CONC)) endConc(t);
      removeMarkers(t, ACTION_MARKERS.concat([CONC]));
      cleared += before - markerList(t).length;
    });
    var pub = {};
    if (S.lastRecap) pub['Last time'] = esc(S.lastRecap);
    else pub.Welcome = 'Welcome to the table!';
    card('📜 Session ' + n, pub);
    var gm = partyStatus();
    gm.Tidied = (hadCombat ? 'Ended leftover combat. ' : '') + cleared + ' leftover dot(s)/icon(s) removed.';
    gm.Rests = '[🛏️ They had a long rest](!th rest long) [☕ Short rest](!th rest short)';
    gm.Recap = '[📖 Post the recap again](!th recap)';
    whisperGM('🎲 Session ' + n + ' — GM checklist', gm);
  }

  function sessionEnd(content) {
    var m = content.match(/--recap\s*([\s\S]*?)\s*--notes\s*([\s\S]*)$/);
    var recap = m ? m[1].trim() : '';
    var notes = m ? m[2].trim() : '';
    var n = S.currentSession || S.nextSession;
    if (S.begun || getTO().length) stop();
    var date = today();
    getLog(function (h) {
      prependTo(h, 'notes', '<h3>Session ' + n + ' — ' + date + '</h3><p>' + (esc(recap) || '<i>No recap written.</i>') + '</p>');
      if (notes) setTimeout(function () {
        prependTo(h, 'gmnotes', '<h3>Session ' + n + ' — ' + date + '</h3><p>' + esc(notes) + '</p>');
      }, 800);
    });
    if (recap) { S.lastRecap = recap; S.lastRecapSession = n; }
    S.nextSession = n + 1;
    S.currentSession = null;
    var pub = {};
    pub.Recap = esc(recap) || 'See you next time!';
    pub['Saved in'] = 'the ' + LOG_NAME + ' handout';
    card('🏁 End of Session ' + n, pub);
    whisperGM('🏁 Session ' + n + ' saved', { 'GM notes': notes ? 'Saved (GM-only part of the handout).' : 'none', Next: 'Session start will open Session ' + (n + 1) + '.' });
  }

  // ---------- Menu and install ----------
  function menu() {
    whisperGM('⏱️ Table Helper', {
      Combat: '[⚔️ Start](!th start) [➕ Add selected](!th add &#63;{Initiative&#124;10&#125;) [⏭️ Next](!th next) [🏁 Stop](!th stop)',
      Rest: '[☕ Short Rest](!th rest short) [🛏️ Long Rest](!th rest long)',
      Session: '[📜 Session start](!th session-start) [🏁 Session end](!th session-end --recap &#63;{Recap for the players&#124;&#125; --notes &#63;{GM-only notes&#124;&#125;) [📖 Recap](!th recap)',
      Players: 'End-Turn (Core Kit) or <b>!th endturn</b> moves on when the current token’s owner clicks it.'
    });
  }
  function install(playerid) {
    var ex = findObjs({ _type: 'macro', name: 'Turns' })[0], done;
    if (ex) { ex.set({ action: '!th', istokenaction: false }); done = 'Turns (updated)'; }
    else { createObj('macro', { playerid: playerid, name: 'Turns', action: '!th', istokenaction: false, visibleto: '' }); done = 'Turns'; }
    whisperGM('⏱️ Table Helper installed', { Macro: done + ' — GM only. Put it on your macro bar.', Open: '[⏱️ Turns](!th)' });
  }

  // ---------- Events & commands ----------
  on('change:campaign:turnorder', function () { onTop(false); });

  on('chat:message', function (msg) {
    if (msg.type !== 'api' || !/^!th(\s|$)/.test(msg.content)) return;
    var args = msg.content.trim().split(/\s+/).slice(1);
    var cmd = (args[0] || '').toLowerCase();
    var gm = playerIsGM(msg.playerid);
    switch (cmd) {
      case '': if (gm) menu(); break;
      case 'install': if (gm) install(msg.playerid); break;
      case 'start': if (gm) start(); break;
      case 'add': if (gm) add(msg, parseFloat(args[1])); break;
      case 'next': if (gm) next(); break;
      case 'stop': if (gm) stop(); break;
      case 'rest': if (gm) rest((args[1] || '').toLowerCase() === 'long' ? 'long' : 'short'); break;
      case 'endturn': endTurn(msg); break;
      case 'session-start': if (gm) sessionStart(); break;
      case 'session-end': if (gm) sessionEnd(msg.content); break;
      case 'recap': if (gm) postRecap(); break;
      case 'session-number': if (gm && parseInt(args[1], 10) > 0) { S.nextSession = parseInt(args[1], 10); whisperGM('Table Helper', { 'Next session': String(S.nextSession) }); } break;
      case 'conc-drop': {
        var t = getObj('graphic', args[1]);
        if (t && canControl(msg.playerid, t)) {
          var sp = endConc(t);
          card('💨 ' + tokName(t) + ' drops concentration', { Concentration: 'ended' + (sp ? ': ' + sp : '') });
        }
        break;
      }
      default:
        if (gm) menu();
    }
  });

  // Registers this kit for !kits (see the shared block below).
  var KIT_KEY = 'th';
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

  log('Table Helper ready. Type !th install');
});
