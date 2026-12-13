// GM Kit — D&D 5e (2024 rules) GM tools for Roll20
// Paste into any game's Mod Scripts, then type in chat (GM):  !gmkit install
// Creates two GM-only macros, "GM-Tools" (one menu for everything) and "Monster" (a token button), and "My-Sheet",
// a token button for players: the same card for their own character, with public attack rolls.
// Monster cards are built from the 2024 character sheet's own stat block (read only, nothing is written to sheets):
// one button per Action, Bonus Action, Reaction and Legendary Action. Attacks roll against the target's AC,
// say Hit / Miss / Critical, roll the damage and offer a Deduct HP button.
// Also: group saves and checks for selected monsters, party status, XP split, and your own macros pinned by category.
// Loot generator (!gmkit loot): loot by monster CR and battle difficulty, hoards, Common…Legendary presets, custom budgets,
// reroll per line, a Party Stash handout, coin splitting, and treasure chests on the map that players can open.
// Version 1.2.0
//
// This work includes material from the System Reference Document 5.2 ("SRD 5.2") by Wizards of
// the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2 is licensed under the
// Creative Commons Attribution 4.0 International License, available at
// https://creativecommons.org/licenses/by/4.0/legalcode.

var KitHooks = KitHooks || {}; // shared by the kits
on('ready', function () {
  'use strict';
  KitHooks.gmKit = true; // lets other kits offer GM Kit buttons
  var ABS = ['Strength', 'Dexterity', 'Constitution', 'Intelligence', 'Wisdom', 'Charisma'];
  var SHORT = { Strength: 'STR', Dexterity: 'DEX', Constitution: 'CON', Intelligence: 'INT', Wisdom: 'WIS', Charisma: 'CHA' };
  var SKILL_AB = { Athletics: 'Strength', Acrobatics: 'Dexterity', 'Sleight of Hand': 'Dexterity', Stealth: 'Dexterity', Arcana: 'Intelligence', History: 'Intelligence',
    Investigation: 'Intelligence', Nature: 'Intelligence', Religion: 'Intelligence', 'Animal Handling': 'Wisdom', Insight: 'Wisdom', Medicine: 'Wisdom',
    Perception: 'Wisdom', Survival: 'Wisdom', Deception: 'Charisma', Intimidation: 'Charisma', Performance: 'Charisma', Persuasion: 'Charisma' };
  var XP = { '0': 10, '1/8': 25, '1/4': 50, '1/2': 100, '1': 200, '2': 450, '3': 700, '4': 1100, '5': 1800, '6': 2300, '7': 2900, '8': 3900, '9': 5000, '10': 5900,
    '11': 7200, '12': 8400, '13': 10000, '14': 11500, '15': 13000, '16': 15000, '17': 18000, '18': 20000, '19': 22000, '20': 25000, '21': 33000, '22': 41000,
    '23': 50000, '24': 62000, '25': 75000, '26': 90000, '27': 105000, '28': 120000, '29': 135000, '30': 155000 };
  var ORDER = ['Action', 'Bonus Action', 'Reaction', 'Legendary Action', 'Mythic Action', 'Lair Action'];
  var ICON = { Action: '🔵', 'Bonus Action': '🟤', Reaction: '🟣', 'Legendary Action': '🌟', 'Mythic Action': '🌟', 'Lair Action': '🏰' };
  var MARK = { Action: 'blue', 'Bonus Action': 'brown', Reaction: 'purple' };
  var DOTS = ['blue', 'brown', 'purple', 'yellow'];
  // Default pins: campaign macros shown in GM Tools, by category, when a macro of that name exists.
  var PIN_DEFAULTS = {
    'Combat': ['Combat-Manager', 'Next-Turn', 'Group-Initiative', 'Initiative-Sort', 'Group-Initiative-Clear'],
    'Session': ['Session-Start', 'Session-End'],
    'Tables': ['1-Menu-Macro', 'Weather'],
    'Setup': ['CreateACharacter']
  };

  var PIN_LABEL = { 'Combat-Manager': '⚔️ Combat Manager', 'Next-Turn': '⏭️ Next turn', 'Group-Initiative': '🎲 Roll initiative (selected)', 'Initiative-Sort': '🔃 Sort tracker', 'Group-Initiative-Clear': '🧹 Clear tracker',
    'Session-Start': '▶️ Start session', 'Session-End': '⏹️ End session', '1-Menu-Macro': '📜 Table menu', 'Weather': '🌦️ Weather', 'CreateACharacter': '🧙 Create a character' };
  function st() { state.GMKit = state.GMKit || {}; state.GMKit.pins = state.GMKit.pins || null; return state.GMKit; }
  function esc(s) { return String(s).replace(/[{}|()\[\]@?*]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function clean(s) { return String(s || '').replace(/[{}]/g, '').replace(/\|/g, '/').replace(/\r?\n/g, '<br>'); }
  function card(title, fields) { return '&{template:default} {{name=' + title + '}} ' + fields.map(function (f) { return '{{' + f[0] + '=' + f[1] + '}}'; }).join(' '); }
  function gm(text) { sendChat('GM Kit', '/w gm ' + text, null, { noarchive: true }); }
  function mod(score) { return Math.floor((score - 10) / 2); }
  function sign(n) { return n >= 0 ? '+' + n : String(n); }
  function d(n) { return randomInteger(n); }

  // ---------------- Reading a 2024-sheet creature ----------------
  function storeOf(cid) {
    var a = findObjs({ _type: 'attribute', _characterid: cid, name: 'store' })[0];
    if (!a) return null;
    var s = a.get('current');
    if (typeof s === 'string') { try { s = JSON.parse(s); } catch (e) { return null; } }
    return s && s.integrants && s.integrants.integrants ? s : null;
  }
  function crText(s) {
    var c = s.npc && s.npc.challengeRating;
    if (c === undefined || c === null || c === '') return '';
    var n = Number(c);
    if (!isNaN(n)) return n === 0.125 ? '1/8' : n === 0.25 ? '1/4' : n === 0.5 ? '1/2' : String(n);
    return String(c);
  }
  function crNum(t) { if (/^\d+\/\d+$/.test(t)) { var p = t.split('/'); return +p[0] / +p[1]; } return +t || 0; }
  function pbFor(t) { var c = crNum(t); return c < 5 ? 2 : Math.min(9, 2 + Math.ceil((c - 4) / 4)); }
  function creature(tok) {
    var cid = tok.get('represents'), ch = cid && getObj('character', cid), s = ch && storeOf(cid);
    if (!s) return { tok: tok, ch: ch, ok: false };
    var E = s.integrants.integrants, list = Object.keys(E).map(function (k) { return E[k]; }).filter(function (e) { return e && e._enabled !== false; });
    var scores = {};
    ABS.forEach(function (a) { scores[a] = 10; });
    list.filter(function (e) { return e.type === 'Ability Score' && scores[e.ability] !== undefined; }).forEach(function (e) {
      var v = e.valueFormula && e.valueFormula.flatValue;
      if (typeof v !== 'number') return;
      if (/^Set/.test(e.calculation || '')) scores[e.ability] = v; else scores[e.ability] += v;
    });
    // Player characters on the 2024 sheet have no CR: one named 'Class Level' entry per level gives PB by level.
    var lvls = list.filter(function (e) { return e.type === 'Class Level' && e.name && Number(e.level) > 0; }).length;
    var cr = crText(s), pb = (cr === '' && lvls) ? 2 + Math.floor((lvls - 1) / 4) : pbFor(cr), profs = list.filter(function (e) { return e.type === 'Proficiency'; });
    var ac = list.filter(function (e) { return e.type === 'Armor Class' && /Base/.test(e.calculation || '') && e.valueFormula && typeof e.valueFormula.flatValue === 'number'; })[0];
    var hp = list.filter(function (e) { return e.type === 'Hit Points' && e.hitpointType === 'Maximum'; })[0];
    // Base speeds only: condition entries (Restrained, Grappled…) use speed "All" with "Set Value" 0.
    var speeds = list.filter(function (e) { return e.type === 'Speed' && e.speed !== 'All' && /Base/.test(e.calculation || ''); })
      .sort(function (a, b) { return (a.speed === 'Walk' ? 0 : 1) - (b.speed === 'Walk' ? 0 : 1); })
      .map(function (e) { var v = e.valueFormula && e.valueFormula.flatValue; return (e.speed || e.name) + (typeof v === 'number' ? ' ' + v + ' ft' : ''); });
    return { tok: tok, ch: ch, ok: true, s: s, E: E, list: list, scores: scores, cr: cr, pb: pb, profs: profs, level: lvls,
      ac: ac ? ac.valueFormula.flatValue : (parseInt(tok.get('bar2_value'), 10) || ''),
      hpMax: hp && hp.valueFormula ? hp.valueFormula.flatValue : '', speeds: speeds };
  }
  function abMod(c, ab) { return mod(c.scores[ab] || 10); }
  function profBonus(c, category, name) {
    var p = c.profs.filter(function (e) { return new RegExp(category, 'i').test(e.category || '') && String(e.proficiency || '').toLowerCase() === name.toLowerCase(); })[0];
    if (!p) return 0;
    return /expert/i.test(p.proficiencyLevel || '') ? 2 * c.pb : (/half/i.test(p.proficiencyLevel || '') ? Math.floor(c.pb / 2) : c.pb);
  }
  function saveBonus(c, ab) { return abMod(c, ab) + profBonus(c, 'sav', ab); }
  function skillBonus(c, sk) { return abMod(c, SKILL_AB[sk]) + profBonus(c, 'skill', sk); }
  function entries(c) { return c.list.filter(function (e) { return e.type === 'Attack' || e.type === 'Action'; }); }
  function attackAbility(c, e) {
    var a = e.attack || {};
    if (a.ability && c.scores[a.ability] !== undefined) return a.ability;
    if (/spell/i.test(a.type || '')) {   // spell attacks use the spellcasting ability (class first)
      var sc = c.list.filter(function (x) { return x.type === 'Spellcasting' && c.scores[x.ability] !== undefined; })
        .sort(function (x, y) { return (x.source === 'Class' ? 0 : 1) - (y.source === 'Class' ? 0 : 1); })[0];
      if (sc) return sc.ability;
    }
    return /ranged/i.test(a.type || '') ? 'Dexterity' : 'Strength';
  }
  function toHit(c, e) {
    var a = e.attack || {};
    return (/proficient|expert/i.test(a.proficiencyLevel || 'Proficient') ? c.pb : 0) + abMod(c, attackAbility(c, e)) + (Number(a.bonus) || 0);
  }
  function damages(c, e) {
    var kids = e.childIDs;
    if (typeof kids === 'string') { try { kids = JSON.parse(kids); } catch (x) { kids = []; } }
    return (kids || []).map(function (id) { return c.E[id]; }).filter(function (k) { return k && k.type === 'Damage' && k._enabled !== false; }).map(function (k) {
      var size = parseInt(String(k.diceSize || '').replace(/\D/g, ''), 10) || 0, n = Number(k._diceCount) || 0;
      var bonus = (Number(k._bonus) || 0) + (k.ability && k.ability !== 'none' && c.scores[k.ability] !== undefined ? abMod(c, k.ability) : 0);
      return { n: n, size: size, bonus: bonus, type: k.damageType || '' };
    });
  }
  function dmgText(x) { return (x.n && x.size ? x.n + 'd' + x.size : '') + (x.bonus ? (x.n && x.size ? (x.bonus > 0 ? ' + ' : ' − ') + Math.abs(x.bonus) : String(x.bonus)) : '') + ' ' + x.type; }
  function rollDamage(x, crit) {
    var rolls = [], n = x.n * (crit ? 2 : 1);
    for (var i = 0; i < n; i++) rolls.push(d(x.size));
    var total = Math.max(0, rolls.reduce(function (a, b) { return a + b; }, 0) + x.bonus);
    return { total: total, text: total + ' ' + x.type + ' <i>(' + (rolls.length ? '[' + rolls.join(', ') + ']' : '') + (x.bonus ? (x.bonus > 0 ? ' + ' : ' − ') + Math.abs(x.bonus) : '') + ')</i>' };
  }

  // ---------------- Tokens ----------------
  function selTokens(msg) {
    return (msg.selected || []).map(function (s) { return getObj('graphic', s._id); }).filter(function (t) { return t && t.get('subtype') === 'token'; });
  }
  function setMarker(tok, m, on) {
    var cur = (tok.get('statusmarkers') || '').split(',').filter(function (x) { return x && x.split('@')[0] !== m; });
    if (on) cur.push(m);
    tok.set('statusmarkers', cur.join(','));
  }
  function partyTokens() {
    var page = Campaign().get('playerpageid');
    var seen = {};
    return findObjs({ _type: 'graphic', _subtype: 'token', _pageid: page }).filter(function (t) {
      var ch = t.get('represents') && getObj('character', t.get('represents'));
      if (!ch || seen[ch.id]) return false;
      var cb = ch.get('controlledby') || '';
      if (!cb || cb === 'all') return false;
      seen[ch.id] = true;
      return true;
    });
  }

  // ---------------- Cards ----------------
  // to: undefined for the GM's Monster card; a player's whisper name for that player's My Sheet card (no monster-only rows).
  function monsterCard(tok, to) {
    var c = creature(tok), name = tok.get('name') || (c.ch && c.ch.get('name')) || 'Token';
    var send = to ? function (t) { sendChat('GM Kit', '/w ' + to + ' ' + t, null, { noarchive: true }); } : gm;
    if (!c.ok) { send(card((to ? '🧙 ' : '👹 ') + name, [['Sheet', 'Not found. This card reads the 2024 D&D character sheet. Link this token to a character using that sheet.']])); return; }
    var groups = {}, multi = '', traits = [];
    entries(c).forEach(function (e) {
      if (/^multiattack$/i.test(e.name || '')) { multi = clean(e.description); return; }
      var g = e.actionType || 'Action';
      (groups[g] = groups[g] || []).push(e.type === 'Attack' ? entryBtn(c, tok, e) : '[' + clean(e.name) + '](!gmkit use ' + tok.id + ' ' + e._id + ')');
    });
    c.list.filter(function (e) { return e.type === 'Features' && e.name; }).forEach(function (e) { traits.push('[' + clean(e.name) + '](!gmkit use ' + tok.id + ' ' + e._id + ')'); });
    var f = [['AC / HP', '🛡️ ' + c.ac + ' · ❤️ ' + (tok.get('bar1_value') || '?') + ' / ' + (tok.get('bar1_max') || c.hpMax || '?')],
      ['Speed', c.speeds.join(', ') || '—'], to ? ['Level', (c.level || '?') + ' · PB +' + c.pb] : ['CR', (c.cr || '?') + ' · PB +' + c.pb + ' · XP ' + (XP[c.cr] || '?')]];
    if (multi) f.push(['Multiattack', multi]);
    Object.keys(groups).sort(function (a, b) { var x = ORDER.indexOf(a), y = ORDER.indexOf(b); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y); })
      .forEach(function (g) { f.push([(ICON[g] || '•') + ' ' + g + 's', groups[g].join(' ')]); });
    if (to) {
      if (traits.length) f.push(['📖 Features', traits.join(' ')]);
      send(card('🧙 ' + clean(name), f)); return;
    }
    if (c.s.npc && c.s.npc.legendaryActionSummary) f.push(['🌟 Legendary', clean(c.s.npc.legendaryActionSummary)]);
    if (traits.length) f.push(['📖 Traits', traits.join(' ')]);
    f.push(['Rolls', '[🎲 Save](!gmkit save ' + tok.id + ' &#63;{Save&#124;' + ABS.join('&#124;') + '&#125;) [🎯 Check](!gmkit check ' + tok.id + ' &#63;{Check&#124;' + ABS.concat(Object.keys(SKILL_AB).sort()).join('&#124;') + '&#125;)']);
    f.push(['Token', '[⏹️ End turn](!gmkit endturn ' + tok.id + ') [💀 Defeated](!gmkit defeat ' + tok.id + ')']);
    gm(card('👹 ' + clean(name), f));
  }

  // Sheet "Attack" entries of save type (Spell Save, Attack Save) ask the target for a save instead of rolling against AC.
  function isSave(e) { return !!(e.save && e.save.saveAbility) || /save/i.test((e.attack || {}).type || ''); }
  function saveDC(c, e) {
    var sf = e.save && e.save.saveFormula;
    if (sf && typeof sf.flatValue === 'number') return sf.flatValue + (sf.ability && sf.ability.add ? abMod(c, sf.ability.ability) : 0) + (sf.proficiency && sf.proficiency.add ? c.pb : 0);
    return 8 + c.pb + abMod(c, attackAbility(c, e));
  }
  function entryBtn(c, tok, e) {
    if (!isSave(e)) return atkBtn(c, tok, e);
    var ab = e.save && e.save.saveAbility;
    return '[🎯 ' + clean(e.name) + ' (DC ' + saveDC(c, e) + (ab ? ' ' + (SHORT[ab] || ab) : '') + ')](!gmkit sv ' + tok.id + ' ' + e._id + ' &#64;{target|token_id})';
  }

  // 🎯 save entry against one target: rolls the target's save (its 2024 sheet's bonus, else +0), then damage:
  // full on a failed save, half on a success when the entry says so, none otherwise.
  function saveVs(tokId, eid, tgtId, pub) {
    var tok = getObj('graphic', tokId), c = tok && creature(tok), e = c && c.ok && c.E[eid], post = poster(tok, pub);
    if (!e) { post('That character or entry is no longer there.'); return; }
    var tgt = getObj('graphic', tgtId);
    if (!tgt) { post('Pick a target token.'); return; }
    var ab = (e.save && e.save.saveAbility) || '', dc = saveDC(c, e), tc = creature(tgt);
    if (typeof KitHooks.resolve === 'function') {
      var sv0 = e.save || {}, g1 = e.actionType || 'Action';
      if (MARK[g1]) setMarker(tok, MARK[g1], true);
      KitHooks.resolve({ kind: 'save', from: tok, to: tgt, title: '🎯 ' + clean(tok.get('name')) + ': ' + clean(e.name), dc: dc, ab: ab,
        half: halfOnSave(sv0, e), onFail: sv0.onFail, onSave: sv0.onSuccess,
        dmg: damages(c, e).filter(function (x) { return x.n && x.size; }).map(function (x) { return { total: rollDamage(x, false).total, type: x.type }; }),
        rows: [['Next', '[🎯 Another target](!gmkit sv ' + tok.id + ' ' + e._id + ' &#64;{target|token_id})']], dot: MARK[g1], gm: !pub });
      return;
    }
    var bonus = tc.ok && ab ? saveBonus(tc, ab) : 0, r = d(20), total = r + bonus, saved = total >= dc;   // 2024 rules: no automatic success or failure on saving throws
    var f = [['Target', clean(tgt.get('name'))], ['Save', 'DC ' + dc + (ab ? ' ' + (SHORT[ab] || ab) : '')],
      ['Roll', r + ' ' + sign(bonus) + ' = <b>' + total + '</b>' + (tc.ok ? '' : ' <i>(no 2024 sheet: +0 used)</i>')],
      ['Result', saved ? '✅ <b>Saved</b>' : '❌ <b>Failed</b>']];
    var sv = e.save || {}, txt = saved ? sv.onSuccess : sv.onFail;
    if (txt) f.push([saved ? 'On a success' : 'On a failed save', clean(txt)]);
    var half = halfOnSave(sv, e), ds = damages(c, e).filter(function (x) { return x.n && x.size; });
    if (ds.length) {
      if (saved && !half) f.push(['Damage', 'No damage.']);
      else {
        var parts = ds.map(function (x) { return rollDamage(x, false); }), full = parts.reduce(function (s, p) { return s + p.total; }, 0), sum = saved ? Math.floor(full / 2) : full;
        f.push(['Damage', parts.map(function (p) { return p.text; }).join('<br>') + '<br><b>' + (saved ? 'Half: ' + sum + ' (of ' + full + ')' : 'Total ' + sum) + '</b>']);
        f.push(['Apply', '[💥 Deduct ' + sum + '](!gmkit hurt ' + tgt.id + ' ' + sum + ' &#63;{Modifier&#124;Normal,1&#124;Resistance,0.5&#124;Vulnerability,2&#124;Immunity,0&#125;)']);
      }
    }
    f.push(['Next', '[🎯 Another target](!gmkit sv ' + tok.id + ' ' + e._id + ' &#64;{target|token_id})']);
    var g = e.actionType || 'Action';
    if (MARK[g]) { setMarker(tok, MARK[g], true); f.push(['⏱️ Used', ICON[g] + ' ' + g]); }
    post(card('🎯 ' + clean(tok.get('name')) + ': ' + clean(e.name), f));
  }
  function atkBtn(c, tok, e) {
    return '[⚔️ ' + clean(e.name) + ' ' + sign(toHit(c, e)) + '](!gmkit atk ' + tok.id + ' ' + e._id + ' &#63;{Roll&#124;Normal,n&#124;Advantage,a&#124;Disadvantage,d&#125; &#64;{target|token_id} &#64;{target|ac})';
  }

  // Cards from a player's click go to everyone, spoken by their character; the GM's stay whispered.
  function poster(tok, pub) {
    var cid = pub && tok && tok.get('represents');
    return pub ? function (t) { grant(t); sendChat(cid ? 'character|' + cid : 'GM Kit', t); } : gm;
  }

  function attack(tokId, eid, mode, tgtId, tgtAc, pub) {
    var tok = getObj('graphic', tokId), c = tok && creature(tok), e = c && c.ok && c.E[eid], post = poster(tok, pub);
    if (!e) { post('That character or attack is no longer there.'); return; }
    var tgt = getObj('graphic', tgtId), ac = parseInt(tgtAc, 10);
    if (isNaN(ac) && tgt) ac = parseInt(tgt.get('bar2_value'), 10);
    var r1 = d(20), r2 = d(20), nat = mode === 'a' ? Math.max(r1, r2) : mode === 'd' ? Math.min(r1, r2) : r1;
    var hit = toHit(c, e), total = nat + hit, crit = nat === 20, miss = nat === 1 || (!crit && !isNaN(ac) && total < ac);
    var rollTxt = (mode === 'n' ? nat : '[' + r1 + ', ' + r2 + '] → ' + nat) + ' ' + sign(hit) + ' = <b>' + total + '</b>' + (mode === 'a' ? ' (Advantage)' : mode === 'd' ? ' (Disadvantage)' : '');
    // With the Core Kit: the shared resolver posts the card (same look as every kit's cards, the Core Kit's Deduct button).
    if (typeof KitHooks.resolve === 'function' && tgt) {
      var rds = damages(c, e), a0 = e.attack || {}, g0 = e.actionType || 'Action';
      var rows = [['Type', (a0.type || '') + (e._reachText ? ' · ' + clean(e._reachText) : '') + (e.range ? ' · ' + clean(e.range) : '')]];
      if (e.description) rows.push(['Notes', clean(e.description)]);
      if (MARK[g0]) setMarker(tok, MARK[g0], true);
      var rr = KitHooks.resolve({ kind: 'atk', from: tok, to: tgt, title: '⚔️ ' + clean(tok.get('name')) + ': ' + clean(e.name), atk: { nat: nat, total: total, text: rollTxt },
        dmg: rds.map(function (x) { return { total: rollDamage(x, false).total, type: x.type }; }),
        crit: rds.map(function (x) { return { total: rollDamage({ n: x.n, size: x.size, bonus: 0, type: x.type }, false).total, type: x.type }; }),
        rows: rows, dot: MARK[g0], gm: !pub, ac: tgtAc });
      if (typeof KitHooks.fx === 'function') KitHooks.fx({ from: tok, to: tgt, delivery: /ranged/i.test(a0.type || '') && !/melee/i.test(a0.type || '') ? 'missile' : 'melee', type: (rds[0] && rds[0].type) || '', range: parseInt(String(e.range || '').replace(/[^0-9/]/g, ''), 10) || 0, hit: rr.hit, crit: rr.crit });
      return;
    }
    var verdict = crit ? '💥 <b>CRITICAL HIT</b>' : nat === 1 ? '❌ Miss (natural 1)' : isNaN(ac) ? '❔ Compare with the target’s AC' : (miss ? '❌ Miss' : '✅ <b>Hit</b>');
    var f = [['Target', (tgt ? clean(tgt.get('name')) : '?') + (isNaN(ac) ? '' : ' · AC ' + ac)], ['Attack', rollTxt], ['Result', verdict]];
    var a = e.attack || {};
    f.push(['Type', (a.type || '') + (e._reachText ? ' · ' + clean(e._reachText) : '') + (e.range ? ' · ' + clean(e.range) : '')]);
    var ds = damages(c, e);
    if (!miss && ds.length) {
      var parts = ds.map(function (x) { return rollDamage(x, crit); }), sum = parts.reduce(function (s, p) { return s + p.total; }, 0);
      f.push(['Damage', parts.map(function (p) { return p.text; }).join('<br>') + '<br><b>Total ' + sum + '</b>' + (crit ? ' (dice doubled)' : '')]);
      if (tgt) f.push(['Apply', '[💥 Deduct ' + sum + '](!gmkit hurt ' + tgt.id + ' ' + sum + ' &#63;{Modifier&#124;Normal,1&#124;Resistance,0.5&#124;Vulnerability,2&#124;Immunity,0&#125;)']);
    } else if (ds.length) f.push(['Damage', ds.map(dmgText).join(' + ') + ' <i>(on a hit)</i>']);
    if (e.description) f.push(['Notes', clean(e.description)]);
    var g = e.actionType || 'Action';
    if (MARK[g]) setMarker(tok, MARK[g], true);
    f.push(['⏱️ Used', (ICON[g] || '') + ' ' + g]);
    if (typeof KitHooks.fx === 'function' && tgt) KitHooks.fx({ from: tok, to: tgt, delivery: /ranged/i.test(a.type || '') && !/melee/i.test(a.type || '') ? 'missile' : 'melee', type: (ds[0] && ds[0].type) || '', range: parseInt(String(e.range || '').replace(/[^0-9/]/g, ''), 10) || 0, hit: !miss, crit: crit });
    post(card('⚔️ ' + clean(tok.get('name')) + ': ' + clean(e.name), f));
  }

  function useEntry(tokId, eid, pub) {
    var tok = getObj('graphic', tokId), c = tok && creature(tok), e = c && c.ok && c.E[eid], post = poster(tok, pub);
    if (!e) { post('That character or entry is no longer there.'); return; }
    var desc = String(e.description || ''), f = [['Effect', clean(desc) || '—']];
    var sv = desc.match(/(Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) Saving Throw:\s*DC (\d+)/i) || desc.match(/DC (\d+) (Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma)/i);
    if (sv) { var dc = /^\d+$/.test(sv[1]) ? sv[1] : sv[2], ab = /^\d+$/.test(sv[1]) ? sv[2] : sv[1]; f.unshift(['Save', '<b>DC ' + dc + ' ' + ab + '</b>']); }
    var dm = [], re = /\((\d+d\d+(?:\s*[+−-]\s*\d+)?)\)\s*([A-Za-z]+) damage/g, m;
    while ((m = re.exec(desc))) dm.push('[[' + m[1].replace(/−/g, '-').replace(/\s+/g, '') + ']] ' + m[2]);
    if (isSave(e)) {   // sheet save entry: DC from the sheet, its fail/success text, its damage dice
      var sab = (e.save && e.save.saveAbility) || '';
      if (!desc) f.shift();
      f.unshift(['Save', '<b>DC ' + saveDC(c, e) + (sab ? ' ' + sab : '') + '</b>']);
      if (e.save && e.save.onFail) f.push(['On a failed save', clean(e.save.onFail)]);
      if (e.save && e.save.onSuccess) f.push(['On a success', clean(e.save.onSuccess)]);
      if (e.range) f.push(['Range', clean(e.range)]);
      if (!dm.length) damages(c, e).forEach(function (x) { if (x.n && x.size) dm.push('[[' + x.n + 'd' + x.size + (x.bonus ? (x.bonus > 0 ? '+' : '') + x.bonus : '') + ']] ' + x.type); });
    }
    if (dm.length) f.push(['Roll damage', dm.join(' · ')]);
    if (dm.length) f.push(['Apply', '[💥 Deduct HP](!gmkit hurt &#64;{target|token_id} &#63;{Damage&#124;0&#125; &#63;{Modifier&#124;Normal,1&#124;Half — saved,0.5&#124;Resistance,0.5&#124;Vulnerability,2&#124;Immunity,0&#125;)']);
    // A "<Spell> - <part>" entry (e.g. a spell's "Evoke Again" bonus action): offer that spell's attack right on this card.
    var base = String(e.name || '').split(' - ')[0];
    if (base !== e.name) {
      var rel = entries(c).filter(function (x) { return x.type === 'Attack' && (x.name === base || String(x.name || '').indexOf(base + ' (') === 0); });
      if (rel.length) f.push(['⚔️ Attack', rel.map(function (x) { return entryBtn(c, tok, x); }).join(' ')]);
    }
    var g = e.actionType;
    if (e.type !== 'Features' && MARK[g]) { setMarker(tok, MARK[g], true); f.push(['⏱️ Used', ICON[g] + ' ' + g]); }
    post(card((e.type === 'Features' ? '📖 ' : '✨ ') + clean(tok.get('name')) + ': ' + clean(e.name), f));
  }

  function groupRoll(toks, kind, what) {
    var rows = [];
    toks.forEach(function (t) {
      var c = creature(t);
      if (!c.ok) { rows.push([clean(t.get('name')), 'no 2024 stat block']); return; }
      var b = kind === 'save' ? saveBonus(c, what) : (SKILL_AB[what] ? skillBonus(c, what) : abMod(c, what)), r = d(20);
      rows.push([clean(t.get('name')), '<b>' + (r + b) + '</b> <i>(' + r + ' ' + sign(b) + ')</i>' + (r === 20 ? ' 🎉' : r === 1 ? ' 💀' : '')]);
    });
    if (!rows.length) { gm('Select one or more monster tokens first.'); return; }
    var label = kind === 'save' ? (SHORT[what] || what) + ' save' : what + (SKILL_AB[what] ? ' (' + SHORT[SKILL_AB[what]] + ')' : ' check');
    gm(card('🎲 ' + label, rows));
  }

  function partyCard() {
    var rows = partyTokens().map(function (t) {
      var hp = t.get('bar1_value'), mx = t.get('bar1_max'), ac = t.get('bar2_value');
      var pct = mx ? Math.round(100 * hp / mx) : null, h = pct === null ? '' : pct <= 25 ? ' 🟥' : pct <= 50 ? ' 🟧' : ' 🟩';
      return [clean(t.get('name')), '❤️ ' + (hp || '?') + (mx ? ' / ' + mx : '') + h + ' · 🛡️ ' + (ac || '?')];
    });
    if (!rows.length) rows.push(['Party', 'No player-controlled tokens on the players’ page.']);
    rows.push(['Note', 'Read from the token bars (bar 1 HP, bar 2 AC).']);
    gm(card('🧑‍🤝‍🧑 Party status', rows));
  }

  function xpCard(toks, size) {
    var total = 0, names = {};
    toks.forEach(function (t) {
      var c = creature(t), x = 0, n = clean(t.get('name'));
      if (c.ok) x = Number(c.s.npc && c.s.npc.customXP) || XP[c.cr] || 0;
      total += x; names[n] = names[n] || { n: 0, x: x }; names[n].n++;
    });
    if (!toks.length) { gm('Select the defeated monster tokens first.'); return; }
    var n = Math.max(1, parseInt(size, 10) || partyTokens().length || 1), each = Math.floor(total / n);
    var list = Object.keys(names).map(function (k) { return k + (names[k].n > 1 ? ' ×' + names[k].n : '') + ' (' + names[k].x + ')'; }).join(', ');
    sendChat('GM Kit', card('🏆 Experience', [['Defeated', list], ['Total', total + ' XP'], ['Each', '<b>' + each + ' XP</b> for each of ' + n + ' characters'], ['Do', 'Add it to your character sheet.']]));
  }

  // Player Deduct buttons: a player may press one only if a public card posted it, and each works once.
  function permits() { var s = st(); s.permits = s.permits || []; return s.permits; }
  function grant(text) {
    var re = /!gmkit hurt (\S+) (\S+)/g, m, ps = permits(), now = Date.now();
    while ((m = re.exec(String(text)))) ps.push({ t: m[1].charAt(0) === '&' ? '*' : m[1], n: /^\d+$/.test(m[2]) ? +m[2] : '*', at: now });
    while (ps.length > 200) ps.shift();
  }
  function usePermit(t, n) {
    var ps = permits(), now = Date.now();
    for (var i = 0; i < ps.length; i++) {
      if ((ps[i].t === '*' || ps[i].t === t) && (ps[i].n === '*' || ps[i].n === n) && now - ps[i].at < 3600000) { ps.splice(i, 1); return true; }
    }
    return false;
  }
  // A save entry deals half damage on a success only when its success text says so, or its description talks about half the damage.
  function halfOnSave(sv, e) {
    if (sv && sv.onSuccess) return /half/i.test(String(sv.onSuccess));
    return /half (as much |the |that |its )?damage|damage is halved|halves? (the )?damage/i.test(String((e && e.description) || ''));
  }
  // byPlayer: everyone sees the damage dealt; only the GM sees the HP numbers.
  function hurt(tokId, amount, mult, byPlayer) {
    var t = getObj('graphic', tokId);
    if (!t) { gm('Target not found.'); return; }
    var mu = isNaN(parseFloat(mult)) ? 1 : Math.min(2, Math.max(0, parseFloat(mult))), dmg = Math.floor(Math.max(0, parseInt(amount, 10) || 0) * mu), cur = parseInt(t.get('bar1_value'), 10) || 0;
    var linked = t.get('bar1_link');
    t.set('bar1_value', Math.max(0, cur - dmg));
    if (byPlayer) sendChat('GM Kit', '💥 ' + clean(t.get('name')) + ' takes <b>' + dmg + '</b> damage.');
    gm('💥 ' + clean(t.get('name')) + ' takes <b>' + dmg + '</b> (HP ' + cur + ' → ' + Math.max(0, cur - dmg) + ')' + (linked ? ' <i>(sheet-linked bar: check the sheet too)</i>' : '') + (cur - dmg <= 0 ? ' — down! [💀 Defeated](!gmkit defeat ' + t.id + ')' : ''));
    if (dmg > 0 && typeof KitHooks.hpChanged === 'function') KitHooks.hpChanged(t, cur);
  }

  // ---------------- My Sheet (players) ----------------
  // Players may use the card, its attacks and entries, and its Deduct button only for tokens whose character they control.
  function controls(playerid, tok) {
    var ch = tok && tok.get('represents') && getObj('character', tok.get('represents'));
    if (!ch) return false;
    var cb = ((ch.get('controlledby') || '') + ',' + (tok.get('controlledby') || '')).split(',');
    return cb.indexOf('all') !== -1 || cb.indexOf(playerid) !== -1;
  }
  function playerCommand(msg, sub, p) {
    var pl = getObj('player', msg.playerid), to = '"' + String((pl && pl.get('_displayname')) || msg.who || '').replace(/"/g, '') + '"';
    var tell = function (t) { sendChat('GM Kit', '/w ' + to + ' ' + t, null, { noarchive: true }); };
    if (sub === 'sheet') {
      var ts = selTokens(msg);
      if (!ts.length) { tell('Select your character’s token first, then click My-Sheet.'); return; }
      ts.forEach(function (t) { if (controls(msg.playerid, t)) monsterCard(t, to); else tell('You can only open My Sheet for characters you control (' + clean(t.get('name')) + ').'); });
    } else if (sub === 'atk' || sub === 'use' || sub === 'sv') {
      var tok = getObj('graphic', p[2]);
      if (!controls(msg.playerid, tok)) { tell('You can only use attacks of characters you control.'); return; }
      if (sub === 'atk') attack(p[2], p[3], p[4], p[5], p[6], true); else if (sub === 'sv') saveVs(p[2], p[3], p[4], true); else useEntry(p[2], p[3], true);
    } else if (sub === 'hurt') {
      if (usePermit(p[2], parseInt(p[3], 10))) hurt(p[2], p[3], p[4], true); else tell('Use the Deduct button on the card (each one works once).');
    }
  }

  function pins() {
    var p = st().pins;
    if (!p) {
      p = {};
      Object.keys(PIN_DEFAULTS).forEach(function (cat) { p[cat] = PIN_DEFAULTS[cat].filter(function (n) { return findObjs({ _type: 'macro', name: n }).length; }); });
      st().pins = p;
    }
    return p;
  }
  function toolsCard() {
    var p = pins(), f = [
      ['👹 Monsters', '[👹 Monster card](!gmkit monster) [🎲 Group save](!gmkit save sel &#63;{Save&#124;' + ABS.join('&#124;') + '&#125;) [🎯 Group check](!gmkit check sel &#63;{Check&#124;' + ABS.concat(Object.keys(SKILL_AB).sort()).join('&#124;') + '&#125;) [⏹️ End turn](!gmkit endturn sel) [💀 Defeated](!gmkit defeat sel)'],
      ['💥 HP', '[💥 Damage a target](!gmkit hurt &#64;{target|token_id} &#63;{Damage&#124;0&#125; 1) [💚 Heal a target](!gmkit heal &#64;{target|token_id} &#63;{Healing&#124;0&#125;)'],
      ['🧑‍🤝‍🧑 Party', '[🧑‍🤝‍🧑 Party status](!gmkit party) [🏆 XP for selected](!gmkit xp &#63;{Characters sharing the XP&#124;' + (partyTokens().length || 4) + '&#125;)'],
      ['💰 Loot', '[💰 Loot generator](!gmkit loot) [🎒 Party stash](!gmkit stash)']
    ].concat(typeof KitHooks.npcMenu === 'function' ? [['🧑 NPCs', KitHooks.npcMenu()]] : []).concat(typeof KitHooks.placeMenu === 'function' ? [['🏘️ Places', KitHooks.placeMenu()]] : []).concat(typeof KitHooks.fxMenu === 'function' ? [['✨ Effects', KitHooks.fxMenu()]] : []);
    var icons = { Combat: '⚔️', Session: '🕒', Tables: '📜', Setup: '🛠️' };
    Object.keys(p).forEach(function (cat) {
      var b = p[cat].filter(function (n) { return findObjs({ _type: 'macro', name: n }).length; }).map(function (n) { return '[' + (PIN_LABEL[n] || n) + '](!&#13;#' + n + ')'; });
      if (b.length) f.push([(icons[cat] || '📌') + ' ' + cat, b.join(' ')]);
    });
    f.push(['Tip', 'Select monster tokens first for the Monster row. Pin your own macros: <b>!gmkit pin Category Macro-Name …</b> (or <b>!gmkit unpin Macro-Name</b>).']);
    gm(card('🧰 GM Tools', f));
  }

  // ---------------- Loot data (SRD 5.2 magic items; coin, gem and art formulas are the kit's own) ----------------
  // Item rows: "Name|category|short description". Categories: W weapon, A armor, P potion, S scroll, R ring, D wand/rod/staff, O wondrous.
  // "#W" becomes a random weapon, "#A" a random armor.
  var RARITY = ['Common', 'Uncommon', 'Rare', 'Very rare', 'Legendary'];
  var RICON = ['⚪', '🟢', '🔵', '🟣', '🟠'];
  var RVALUE = [100, 400, 4000, 40000, 200000];
  var WEAPONS = ['Longsword', 'Shortsword', 'Dagger', 'Rapier', 'Battleaxe', 'Warhammer', 'Longbow', 'Shortbow', 'Light Crossbow', 'Heavy Crossbow', 'Mace', 'Greataxe', 'Greatsword', 'Spear', 'Handaxe', 'Scimitar', 'Quarterstaff', 'Javelin', 'Morningstar', 'Glaive'];
  var ARMORS = ['Leather', 'Studded Leather', 'Chain Shirt', 'Scale Mail', 'Breastplate', 'Half Plate', 'Chain Mail', 'Splint', 'Plate'];
  var ITEM_ROWS = [
    [ // Common
      'Potion of Healing|P|Drink it to regain 2d4 + 2 HP.',
      'Potion of Climbing|P|A Climb Speed equal to your Speed for 1 hour.',
      'Spell Scroll (Cantrip)|S|Holds one cantrip; reading it casts the spell.',
      'Spell Scroll (Level 1)|S|Holds one level 1 spell; reading it casts the spell.'
    ],
    [ // Uncommon
      '+1 #W|W|+1 to attack and damage rolls.',
      '+1 Ammunition (10)|W|+1 to attack and damage rolls with this ammunition.',
      'Javelin of Lightning|W|Hurl it to become a line of lightning.',
      'Trident of Fish Command|W|Charm sea beasts with a word.',
      'Adamantine #A|A|Critical Hits against you become normal hits.',
      'Mithral #A|A|No Strength requirement and no Stealth Disadvantage.',
      "Mariner's #A|A|Swim Speed, and you float to the surface if you fall unconscious.",
      '+1 Shield|A|+1 to AC on top of the shield’s normal bonus.',
      'Sentinel Shield|A|Advantage on Initiative and Perception checks.',
      'Potion of Greater Healing|P|Drink it to regain 4d4 + 4 HP.',
      'Potion of Fire Breath|P|Breathe fire as a Bonus Action, up to three times.',
      'Potion of Hill Giant Strength|P|Strength becomes 21 for 1 hour.',
      'Potion of Growth|P|You grow one size larger for 1d4 hours.',
      'Potion of Resistance|P|Resistance to one damage type for 1 hour.',
      'Potion of Water Breathing|P|Breathe underwater for 24 hours.',
      'Spell Scroll (Level 2)|S|Holds one level 2 spell.',
      'Spell Scroll (Level 3)|S|Holds one level 3 spell.',
      'Ring of Jumping|R|Cast Jump on yourself at will.',
      'Ring of Mind Shielding|R|Your thoughts can’t be read; you know when someone tries.',
      'Ring of Warmth|R|Resistance to Cold damage; comfortable in deep cold.',
      'Ring of Water Walking|R|Walk on liquid as if it were solid ground.',
      'Immovable Rod|D|Press the button and it stays fixed in place.',
      'Wand of Magic Detection|D|Cast Detect Magic from the wand.',
      'Wand of Magic Missiles|D|Fire Magic Missile from its charges.',
      'Wand of Secrets|D|Points toward the nearest secret door or trap.',
      'Wand of Web|D|Cast Web from the wand.',
      '+1 Wand of the War Mage|D|+1 to spell attack rolls; ignores Half Cover.',
      'Staff of the Python|D|Throw it down and it becomes a giant constrictor snake.',
      'Bag of Holding|O|Holds far more than its size: 500 pounds of gear.',
      'Bag of Tricks|O|Pull out a fuzzy ball that becomes a random beast.',
      'Boots of Elvenkind|O|Your steps make no sound.',
      'Boots of Striding and Springing|O|Speed of at least 30 feet, and you jump three times as far.',
      'Bracers of Archery|O|Proficiency with bows and +2 damage with them.',
      'Brooch of Shielding|O|Resistance to Force damage; immune to Magic Missile.',
      'Broom of Flying|O|Speak the command word and ride it through the air.',
      'Cap of Water Breathing|O|Breathe underwater inside a bubble of air.',
      'Circlet of Blasting|O|Cast Scorching Ray once per day.',
      'Cloak of Elvenkind|O|Advantage on Stealth checks; hard to spot.',
      'Cloak of Protection|O|+1 to AC and saving throws.',
      'Cloak of the Manta Ray|O|Breathe underwater and swim fast.',
      'Decanter of Endless Water|O|Pours out water on command, from a trickle to a geyser.',
      'Driftglobe|O|A floating globe of light that follows you.',
      'Dust of Disappearance|O|Throw it in the air to turn everyone nearby Invisible.',
      'Elemental Gem|O|Break it to summon an elemental.',
      'Eyes of the Eagle|O|Advantage on sight-based Perception checks.',
      'Gauntlets of Ogre Power|O|Strength becomes 19.',
      'Gloves of Swimming and Climbing|O|Climb and Swim Speeds; bonus to Athletics.',
      'Goggles of Night|O|Darkvision out to 60 feet.',
      'Hat of Disguise|O|Cast Disguise Self at will.',
      'Headband of Intellect|O|Intelligence becomes 19.',
      'Helm of Comprehending Languages|O|Cast Comprehend Languages at will.',
      'Helm of Telepathy|O|Read surface thoughts and talk mind to mind.',
      'Lantern of Revealing|O|Its light shows Invisible creatures and objects.',
      'Medallion of Thoughts|O|Cast Detect Thoughts from its charges.',
      'Necklace of Adaptation|O|Breathe in any environment; Advantage against harmful gases.',
      'Pearl of Power|O|Regain one expended spell slot once per day.',
      'Periapt of Health|O|Immune to contracting any disease.',
      'Periapt of Wound Closure|O|You stabilize automatically and heal more from Hit Dice.',
      'Pipes of Haunting|O|Play them to frighten nearby creatures.',
      'Robe of Useful Items|O|Covered in patches you can pull off as real items.',
      'Rope of Climbing|O|A rope that moves and knots itself on command.',
      'Sending Stones|O|A pair; cast Sending to whoever holds the other.',
      'Slippers of Spider Climbing|O|Walk up walls and across ceilings.',
      'Stone of Good Luck|O|+1 to ability checks and saving throws.',
      'Wind Fan|O|Cast Gust of Wind from the fan.',
      'Winged Boots|O|A Fly Speed for up to 4 hours a day.'
    ],
    [ // Rare
      '+2 #W|W|+2 to attack and damage rolls.',
      'Flame Tongue (#W)|W|Speak the word and the blade bursts into flame (+2d6 Fire).',
      'Dagger of Venom|W|Coat the blade in poison once per day.',
      'Giant Slayer (#W)|W|Extra damage to Giants, and it can knock them Prone.',
      'Dragon Slayer (#W)|W|Extra damage to Dragons.',
      'Mace of Disruption|W|Extra Radiant damage to Fiends and Undead; may destroy them.',
      'Mace of Smiting|W|+1, and extra damage against Constructs.',
      'Sun Blade|W|A hilt that grows a blade of pure sunlight.',
      'Sword of Wounding|W|Wounds it deals keep bleeding.',
      'Vicious #W|W|Critical Hits deal 7 extra damage.',
      'Berserker Axe|W|+1 and extra HP, but it drives you into a battle rage.',
      '+1 #A|A|+1 to AC.',
      '#A of Resistance|A|Resistance to one damage type.',
      'Elven Chain|A|Light, fine chain mail anyone can wear.',
      'Glamoured Studded Leather|A|+1, and it can look like any clothing.',
      'Arrow-Catching Shield|A|+2 AC against ranged attacks; redirect them to you.',
      '+2 Shield|A|+2 to AC on top of the shield’s normal bonus.',
      'Potion of Superior Healing|P|Drink it to regain 8d4 + 8 HP.',
      'Potion of Clairvoyance|P|Cast Clairvoyance when you drink it.',
      'Potion of Diminution|P|Shrink one size smaller for 1d4 hours.',
      'Potion of Gaseous Form|P|Become a cloud of mist for 1 hour.',
      'Potion of Heroism|P|10 Temporary HP and the Bless effect for 1 hour.',
      'Potion of Invulnerability|P|Resistance to all damage for 1 minute.',
      'Potion of Mind Reading|P|Cast Detect Thoughts when you drink it.',
      'Potion of Frost Giant Strength|P|Strength becomes 23 for 1 hour.',
      'Spell Scroll (Level 4)|S|Holds one level 4 spell.',
      'Spell Scroll (Level 5)|S|Holds one level 5 spell.',
      'Ring of Animal Influence|R|Cast animal-charming spells from its charges.',
      'Ring of Evasion|R|Turn a failed Dexterity save into a success.',
      'Ring of Feather Falling|R|You fall gently, like Feather Fall.',
      'Ring of Free Action|R|Difficult Terrain and magical slowing don’t affect you.',
      'Ring of Protection|R|+1 to AC and saving throws.',
      'Ring of Resistance|R|Resistance to one damage type, set by its gem.',
      'Ring of Spell Storing|R|Store spells in it to cast later.',
      'Ring of the Ram|R|Blast a creature with a ram of force.',
      'Ring of X-ray Vision|R|See through solid matter.',
      'Rod of Rulership|D|Command the obedience of creatures around you.',
      '+2 Rod of the Pact Keeper|D|+2 to spell attacks and save DCs for Warlocks.',
      'Staff of Charming|D|Cast charm spells from its charges.',
      'Staff of Healing|D|Cast healing spells from its charges.',
      'Staff of Swarming Insects|D|Release a cloud of biting insects.',
      'Staff of the Woodlands|D|+2 for Druids; speaks with plants and animals.',
      'Wand of Binding|D|Cast Hold Monster and Hold Person.',
      'Wand of Fear|D|Make creatures flee in terror.',
      'Wand of Fireballs|D|Cast Fireball from its charges.',
      'Wand of Lightning Bolts|D|Cast Lightning Bolt from its charges.',
      'Wand of Paralysis|D|A ray that Paralyzes the target.',
      'Wand of Wonder|D|Random and unpredictable magic with each use.',
      'Amulet of Health|O|Constitution becomes 19.',
      'Bead of Force|O|Throw it to trap creatures in a sphere of force.',
      'Belt of Hill Giant Strength|O|Strength becomes 21.',
      'Boots of Levitation|O|Cast Levitate on yourself at will.',
      'Boots of Speed|O|Click the heels to double your Speed.',
      'Bracers of Defense|O|+2 AC while you wear no armor or shield.',
      'Cape of the Mountebank|O|Teleport away in a puff of smoke.',
      'Cloak of Displacement|O|You seem to stand nearby; attacks have Disadvantage.',
      'Cloak of the Bat|O|Fly in darkness, or turn into a bat.',
      'Cube of Force|O|Raise a barrier of force around you.',
      'Dimensional Shackles|O|Shackles that block teleportation.',
      'Folding Boat|O|A small box that unfolds into a boat.',
      'Gem of Seeing|O|Truesight through the gem.',
      'Helm of Teleportation|O|Cast Teleport from the helm.',
      'Horn of Blasting|O|A blast of sound that deafens and damages.',
      'Horseshoes of Speed|O|The horse’s Speed rises by 30 feet.',
      'Instant Fortress|O|A tiny cube that grows into a stone tower.',
      'Ioun Stone of Protection|O|+1 to AC while it orbits your head.',
      'Ioun Stone of Awareness|O|You can’t be surprised.',
      'Mantle of Spell Resistance|O|Advantage on saves against spells.',
      'Necklace of Fireballs|O|Beads you throw to cast Fireball.',
      'Periapt of Proof against Poison|O|Immune to Poison damage and the Poisoned condition.',
      'Portable Hole|O|A black cloth circle that opens into an extradimensional hole.',
      'Robe of Eyes|O|See in all directions, and see Invisible creatures.',
      'Rope of Entanglement|O|A rope that ties up a creature on command.',
      'Wings of Flying|O|A cloak that becomes bat or bird wings.'
    ],
    [ // Very rare
      '+3 #W|W|+3 to attack and damage rolls.',
      'Dancing Sword (#W)|W|Toss it and it fights on its own.',
      'Dwarven Thrower|W|A warhammer that flies back to your hand.',
      'Frost Brand (#W)|W|+1d6 Cold, Fire Resistance, and it puts out fires.',
      'Nine Lives Stealer (#W)|W|Can slay a creature outright on a Critical Hit.',
      'Oathbow|W|Swear an oath against a foe for extra damage.',
      'Scimitar of Speed|W|+2, and an extra attack as a Bonus Action.',
      'Sword of Sharpness (#W)|W|Cuts through anything; may sever limbs.',
      'Oil of Sharpness|W|Coat a weapon to make it +3 for an hour.',
      '+2 #A|A|+2 to AC.',
      'Animated Shield|A|The shield floats and protects you hands-free.',
      'Demon Armor|A|Plate with claws; +1 AC and unarmed strikes.',
      'Dragon Scale Mail|A|+1 AC and Resistance to one dragon’s damage type.',
      'Dwarven Plate|A|+2 AC; you resist being pushed.',
      '+3 Shield|A|+3 to AC on top of the shield’s normal bonus.',
      'Spellguard Shield|A|Advantage on saves against spells.',
      'Potion of Flying|P|A Fly Speed for 1 hour.',
      'Potion of Invisibility|P|You turn Invisible for 1 hour.',
      'Potion of Longevity|P|You grow 1d6 + 6 years younger.',
      'Potion of Speed|P|The Haste effect for 1 minute.',
      'Potion of Supreme Healing|P|Drink it to regain 10d4 + 20 HP.',
      'Potion of Vitality|P|Removes exhaustion and cures disease and poison.',
      'Potion of Cloud Giant Strength|P|Strength becomes 27 for 1 hour.',
      'Spell Scroll (Level 6)|S|Holds one level 6 spell.',
      'Spell Scroll (Level 7)|S|Holds one level 7 spell.',
      'Spell Scroll (Level 8)|S|Holds one level 8 spell.',
      'Ring of Regeneration|R|Regain HP over time and regrow lost limbs.',
      'Ring of Shooting Stars|R|Call down balls of lightning and shooting stars.',
      'Ring of Telekinesis|R|Cast Telekinesis at will.',
      'Rod of Absorption|D|Absorb spells aimed at you and reuse the energy.',
      'Rod of Alertness|D|Advantage on Perception and Initiative; detect anything.',
      'Rod of Security|D|Pull everyone into a safe paradise for days.',
      'Staff of Fire|D|Cast fire spells from its charges.',
      'Staff of Frost|D|Cast cold spells from its charges.',
      'Staff of Striking|D|+3, and spend charges for extra Force damage.',
      'Staff of Thunder and Lightning|D|Thunder and lightning powers.',
      'Wand of Polymorph|D|Cast Polymorph from its charges.',
      'Amulet of the Planes|O|Cast Plane Shift, with some risk.',
      'Belt of Fire Giant Strength|O|Strength becomes 25.',
      'Candle of Invocation|O|Its light empowers the faithful of one alignment.',
      'Carpet of Flying|O|A rug that flies on command.',
      'Cloak of Arachnida|O|Climb like a spider and cast Web.',
      'Crystal Ball|O|Cast Scrying through the ball.',
      'Efreeti Bottle|O|Release an efreeti who may serve, or attack.',
      'Horseshoes of a Zephyr|O|The horse glides above the ground.',
      'Ioun Stone of Absorption|O|Absorbs low-level spells aimed at you.',
      'Manual of Bodily Health|O|Study it to raise Constitution by 2.',
      'Manual of Gainful Exercise|O|Study it to raise Strength by 2.',
      'Manual of Quickness of Action|O|Study it to raise Dexterity by 2.',
      'Mirror of Life Trapping|O|Traps creatures that see their reflection.',
      'Robe of Scintillating Colors|O|Dazzling colors that Stun onlookers.',
      'Robe of Stars|O|Shoot Magic Missiles and step into the Astral Plane.',
      'Tome of Clear Thought|O|Study it to raise Intelligence by 2.',
      'Tome of Leadership and Influence|O|Study it to raise Charisma by 2.',
      'Tome of Understanding|O|Study it to raise Wisdom by 2.'
    ],
    [ // Legendary
      'Defender (#W)|W|+3; move its bonus to your AC.',
      'Hammer of Thunderbolts|W|+1; slays Giants, deals thunder damage.',
      'Holy Avenger (#W)|W|+3 and radiant damage; an aura against spells.',
      'Luck Blade (#W)|W|+1 and luck, and it may hold a Wish.',
      'Sword of Answering|W|Strike back at anyone who hits you.',
      'Vorpal Sword|W|+3; can cut off heads.',
      '+3 #A|A|+3 to AC.',
      'Armor of Invulnerability|A|Resistance to nonmagical damage; can become immune.',
      'Efreeti Chain|A|+3 chain mail; immune to Fire.',
      'Plate Armor of Etherealness|A|+1 plate; step into the Ethereal Plane.',
      'Potion of Storm Giant Strength|P|Strength becomes 29 for 1 hour.',
      'Spell Scroll (Level 9)|S|Holds one level 9 spell.',
      'Ring of Djinni Summoning|R|Summon a djinni to serve you.',
      'Ring of Elemental Command|R|Command one kind of elemental.',
      'Ring of Invisibility|R|Turn Invisible at will.',
      'Ring of Spell Turning|R|Advantage against spells; turn some back on the caster.',
      'Ring of Three Wishes|R|Holds three Wish spells.',
      'Rod of Lordly Might|D|A rod that becomes many weapons and tools.',
      'Rod of Resurrection|D|Cast Heal and Resurrection.',
      'Staff of the Magi|D|A mighty staff of many spells; absorbs magic.',
      'Belt of Storm Giant Strength|O|Strength becomes 29.',
      'Cloak of Invisibility|O|Become Invisible while wearing the hood.',
      'Cubic Gate|O|A cube that opens doors to other planes.',
      'Deck of Many Things|O|Draw a card and change your fate.',
      'Ioun Stone of Mastery|O|+1 Proficiency Bonus.',
      'Iron Flask|O|Trap a creature from another plane inside.',
      'Robe of the Archmagi|O|+2 AC, Advantage against spells, stronger spells.',
      'Scarab of Protection|O|Advantage against spells; shields against necromancy.',
      'Sovereign Glue|O|A glue that bonds anything permanently.',
      'Sphere of Annihilation|O|A sphere of nothing that destroys all it touches.',
      'Talisman of Pure Good|O|A holy talisman that can strike down the wicked.',
      'Talisman of the Sphere|O|Control a Sphere of Annihilation.',
      'Universal Solvent|O|Dissolves any glue, even Sovereign Glue.',
      'Well of Many Worlds|O|A cloth that opens a portal to another world.'
    ]
  ];
  var GEAR = ['Rope (50 feet)|1', 'Hooded Lantern|5', "Healer's Kit|5", "Climber's Kit|25", 'Crowbar|2', 'Tinderbox|0.5', 'Torches (10)|0.1', 'Rations (5 days)|2.5',
    'Manacles|2', 'Spyglass|1000', 'Antitoxin|50', "Alchemist's Fire|50", 'Holy Water|25', 'Acid (vial)|25', 'Oil (3 flasks)|0.3', 'Caltrops|1', 'Ball Bearings|1',
    "Thieves' Tools|25", 'Hunting Trap|5', 'Lock and key|10', 'Magnifying Glass|100', 'Steel Mirror|5', 'Perfume|5', 'Fine Clothes|15', 'Signet Ring|5', 'Ink and pen|10',
    'Book|25', 'Map|1', 'Silvered Dagger|102', 'Shortsword|10', 'Longsword|15', 'Rapier|25', 'Light Crossbow|25', 'Longbow|50', 'Arrows (20)|1', 'Leather Armor|10',
    'Chain Shirt|50', 'Shield|10', 'Breastplate|400', 'Chain Mail|75', 'Half Plate Armor|750', 'Potion bottle set (empty)|1', 'Tent|2', 'Bedroll|1', 'Chest with lock|5'];
  var TRINKETS = ['a tin whistle that only dogs seem to hear', 'a glass eye', 'a pressed flower in a locket', 'a wooden toy knight with a chipped sword',
    'a vial of sand that is always warm', 'a pebble that is always cold', 'a deck of cards with no queens', 'a tiny portrait of a stern grandmother',
    'a broken hourglass', 'a button carved from a dragon scale', 'a sealed jar of something pickled', 'a love letter never sent', 'a dried seahorse on a string',
    'a bell with no clapper', 'a stone with a hole through it', 'a key to an unknown lock', 'a carved wooden owl', 'a bent silver spoon'];
  var GEMS = { 10: ['azurite', 'banded agate', 'blue quartz', 'hematite', 'lapis lazuli', 'malachite', 'obsidian', 'tiger eye', 'turquoise', 'rose quartz'],
    50: ['bloodstone', 'carnelian', 'chalcedony', 'citrine', 'jasper', 'moonstone', 'onyx', 'smoky quartz', 'zircon', 'sardonyx'],
    100: ['amber', 'amethyst', 'coral', 'garnet', 'jade', 'jet', 'pearl', 'spinel', 'tourmaline', 'chrysoberyl'],
    500: ['alexandrite', 'aquamarine', 'black pearl', 'peridot', 'topaz', 'blue spinel'],
    1000: ['black opal', 'emerald', 'fire opal', 'blue sapphire', 'star ruby', 'yellow sapphire'],
    5000: ['diamond', 'ruby', 'black sapphire', 'jacinth', 'star sapphire'] };
  var GEM_CUT = ['a rough-cut', 'a polished', 'a faceted', 'a teardrop', 'a rose-cut', 'an oval', 'a cabochon', 'a square-cut'];
  var GEM_NOTE = ['set in a tarnished ring', 'wrapped in oilcloth', 'with a hairline flaw', 'that glows faintly in moonlight', 'on a leather cord',
    'carved with a tiny rune', 'still in a thief’s pouch', 'pried from an idol’s eye', 'in a velvet box', 'warm to the touch'];
  var ART_MAT = { 25: ['carved bone', 'painted wood', 'copper', 'brass', 'embroidered silk'], 250: ['silver', 'gilded wood', 'ivory', 'fine porcelain'],
    750: ['silver and gold', 'jade', 'electrum', 'enamelled gold'], 2500: ['gold', 'platinum filigree', 'jewelled silver'], 7500: ['jewelled gold', 'platinum', 'star-metal'] };
  var ART_OBJ = ['statuette', 'chalice', 'hand mirror', 'comb', 'music box', 'reliquary', 'mask', 'goblet', 'pendant', 'brooch', 'scroll case',
    'dice set', 'crown', 'idol', 'circlet', 'drinking horn', 'locket', 'candlestick', 'game board', 'bowl'];
  var ART_NOTE = ['engraved with hunting scenes', 'bearing a forgotten coat of arms', 'set with tiny garnets', 'showing a sea serpent', 'inscribed with a love poem',
    'marked with a temple’s seal', 'with one piece missing', 'signed by a famous artisan', 'decorated with dancing figures', 'shaped like a coiled dragon'];
  var HOOKS = ['A torn map scrap showing a tower marked with a red X.', 'A sealed letter addressed to someone the party knows.',
    'A key with a crest no one in town recognises.', 'A coin from a kingdom that fell centuries ago.', 'A diary whose last entry describes this very fight.',
    'A wanted poster showing a face one of you knows.', 'A ring that whispers a name at midnight.', 'A bounty contract with half the reward still unpaid.',
    'A ledger of secret payments to a city official.', 'A child’s drawing of a dragon, dated next week.', 'An invitation to a masked ball, the name left blank.',
    'A compass that points to something other than north.', 'A deed to a ruined manor two days’ ride away.', 'A mirror shard that shows a different room.',
    'A guild token that opens a door in the city’s sewers.', 'A prayer bead from a temple that burned down last winter.'];
  var UNIQUE_A = ['Ember', 'Storm', 'Dusk', 'Frost', 'Oath', 'Grave', 'Sun', 'Thorn', 'Star', 'Iron', 'Silver', 'Raven', 'Moon', 'Ash', 'Dawn'];
  var UNIQUE_B = ['heart', 'fall', 'song', 'bane', 'whisper', 'call', 'keeper', 'fang', 'ward', 'light', 'breaker', 'mourn'];
  var UNIQUE_T = ['the Last Oath', 'Bane of Kings', 'the Unbroken', 'the Lantern of the Deep', 'Promise of the Forgotten', 'the Ninth Seal', 'Crown-Breaker', 'the Quiet End'];
  var UNIQUE_O = ['once carried by a queen who vanished at sea', 'forged to slay a creature that still lives', 'last seen in a dragon’s hoard',
    'sought by a secret order', 'said to choose its bearer', 'buried with a hero whose tomb now stands empty'];

  // ---------------- Loot engine ----------------
  // Private content can be added in your own game with KitHooks.lootData = { items: [[common rows], [uncommon rows], …], gear: ['Name|gp', …],
  // individual: function (band, diff) { return gp; }, hoard: function (band, diff) { return { gp: n, items: n, gems: n }; },
  // gems: { 10: ['name', …], … } (replaces the gem list for that gp value only), art: { 25: ['description', …], … } (replaces the made-up art for that value only) }.
  var DIFF = ['Low', 'Moderate', 'High', 'Deadly'], DIFF_MULT = [0.5, 1, 1.5, 2.5], DIFF_ICON = ['🟢', '🟡', '🟠', '🔴'];
  var BAND = ['CR 0–4', 'CR 5–10', 'CR 11–16', 'CR 17+'];
  var TIERS = {
    common: { label: 'Common', coins: [4, 6, 3], items: [1, 2, 0], lo: 0, hi: 0, gear: [1, 3, 0], gems: [1, 2, -1], gv: [10, 25], hook: 0.1 },
    uncommon: { label: 'Uncommon', coins: [4, 6, 20], items: [1, 3, 0], lo: 0, hi: 1, gear: [1, 2, 0], gems: [1, 3, 0], gv: [25, 50, 100], hook: 0.15 },
    rare: { label: 'Rare', coins: [4, 6, 100], items: [1, 3, 1], lo: 1, hi: 2, gear: [1, 2, -1], gems: [1, 4, 0], gv: [100, 250, 500], hook: 0.25 },
    epic: { label: 'Epic', coins: [4, 6, 800], items: [1, 3, 1], lo: 2, hi: 3, gear: [0, 0, 0], gems: [1, 4, 1], gv: [500, 750, 1000, 2500], hook: 0.35 },
    legendary: { label: 'Legendary / Unique', coins: [6, 6, 2500], items: [1, 3, 1], lo: 3, hi: 4, gear: [0, 0, 0], gems: [1, 6, 1], gv: [2500, 5000, 7500], hook: 1, unique: true }
  };
  var ITEMS = ITEM_ROWS.map(function (rows, r) { return rows.concat(((KitHooks.lootData || {}).items || [])[r] || []).map(function (s) { var p = s.split('|'); return { name: p[0], c: p[1], desc: p[2] || '', r: r }; }); });
  var LD = KitHooks.lootData || {}, ART_FIX = LD.art || {};
  Object.keys(LD.gems || {}).forEach(function (v) { if (LD.gems[v] && LD.gems[v].length) GEMS[v] = LD.gems[v]; });
  var GEARS = GEAR.concat((KitHooks.lootData || {}).gear || []).map(function (s) { var p = s.split('|'); return { name: p[0], gp: parseFloat(p[1]) || 0 }; });

  function ls() {
    var s = st();
    s.loot = s.loot || { n: 0, order: [], rolls: {}, level: null, chestImg: '', chests: {} };
    s.stash = s.stash || { coins: { cp: 0, sp: 0, gp: 0, pp: 0 }, items: [], claimed: [], hid: '' };
    return s.loot;
  }
  function dice(n, s) { var t = 0; for (var i = 0; i < n; i++) t += d(s); return t; }
  function dspec(a) { return a[0] ? Math.max(0, dice(a[0], a[1]) + (a[2] || 0)) : 0; }
  function pick(a) { return a[d(a.length) - 1]; }
  function chance(p) { return d(1000) <= Math.round(p * 1000); }
  function diffIdx(x) { var i = DIFF.map(function (v) { return v.toLowerCase(); }).indexOf(String(x || '').toLowerCase()); return i < 0 ? 1 : i; }
  function bandOf(cr) { return cr < 5 ? 0 : cr < 11 ? 1 : cr < 17 ? 2 : 3; }
  var CAT_NAME = { W: 'weapons', A: 'armor', P: 'potions', S: 'scrolls', R: 'rings', D: 'wands, rods and staffs', O: 'wondrous items' };
  function money(gp) { return !gp ? '0 gp' : gp >= 1 ? (Math.round(gp * 100) / 100).toLocaleString('en-US') + ' gp' : gp >= 0.1 ? Math.round(gp * 10) + ' sp' : Math.round(gp * 100) + ' cp'; }

  // Character level: the 2024 sheet keeps one "Class Level" entry per level gained in each class (its totalLevel field isn't reliable).
  function charLevel(cid) {
    var s = storeOf(cid), top = {}, sum = 0;
    if (s && s.integrants && s.integrants.integrants) {
      var E = s.integrants.integrants;
      Object.keys(E).forEach(function (k) { var e = E[k]; if (e && e.type === 'Class Level' && String(e._enabled) !== 'false' && e.name) top[e.name] = Math.max(top[e.name] || 0, parseInt(e.level, 10) || 0); });
      Object.keys(top).forEach(function (n) { sum += top[n]; });
    }
    return sum || parseInt(getAttrByName(cid, 'level'), 10) || 0;
  }
  function partyLevel() {
    var o = ls().level;
    if (o) return { lv: o, how: 'set by GM' };
    var lv = partyTokens().map(function (t) { return charLevel(t.get('represents')); }).filter(function (n) { return n > 0; });
    if (!lv.length) return { lv: 1, how: 'no party found, using 1' };
    return { lv: Math.round(lv.reduce(function (a, b) { return a + b; }, 0) / lv.length), how: 'average of ' + lv.length + ' characters' };
  }
  // Magic item rarity: weights by party level, then a nudge for battle difficulty.
  var RW = [[55, 38, 7, 0, 0], [15, 45, 32, 8, 0], [0, 20, 45, 28, 7], [0, 0, 30, 45, 25]];
  function rollRarity(level, di, lo, hi) {
    var w = RW[level < 5 ? 0 : level < 11 ? 1 : level < 17 ? 2 : 3], tot = w.reduce(function (a, b) { return a + b; }, 0), x = d(tot), r = 0;
    while (x > w[r]) { x -= w[r]; r++; }
    if (di === 0 && chance(0.4)) r--;
    if (di === 2 && chance(0.35)) r++;
    if (di === 3 && chance(0.6)) r++;
    return Math.max(lo === undefined ? 0 : lo, Math.min(hi === undefined ? 4 : hi, r));
  }
  function toCoins(gp, band) {
    var cp = Math.max(0, Math.round(gp * 100)), c = { cp: 0, sp: 0, gp: 0, pp: 0 };
    if (band >= 2) { c.pp = Math.floor(cp * 0.3 / 1000); cp -= c.pp * 1000; }
    if (band === 0) { c.cp = Math.min(Math.round(cp * 0.1), 200); cp -= c.cp; c.sp = Math.min(Math.floor(cp * 0.25 / 10), 300); cp -= c.sp * 10; }
    if (band === 1) { c.sp = Math.min(Math.floor(cp * 0.1 / 10), 200); cp -= c.sp * 10; }
    c.gp = Math.floor(cp / 100); cp -= c.gp * 100; c.sp += Math.floor(cp / 10); c.cp += cp % 10;
    return c;
  }
  function coinGp(c) { return (c.cp || 0) / 100 + (c.sp || 0) / 10 + (c.gp || 0) + (c.pp || 0) * 10; }
  function coinText(c) {
    var t = ['pp', 'gp', 'sp', 'cp'].filter(function (k) { return c[k]; }).map(function (k) { return (c[k]).toLocaleString('en-US') + ' ' + k; });
    return t.length ? t.join(', ') : 'none';
  }
  function addCoins(a, b) { ['cp', 'sp', 'gp', 'pp'].forEach(function (k) { a[k] = (a[k] || 0) + (b[k] || 0); }); return a; }

  // A loot line: { k: kind, p: what is needed to reroll it, t: text, gp: value }
  function makeLine(k, p) {
    var L = { k: k, p: p };
    if (k === 'coins') {
      var gp = p.fixed !== undefined ? p.fixed : Math.round(p.list.reduce(function (s, x) { return s + dice(x[0], x[1]) * x[2]; }, 0) * (p.mult || 1));
      L.c = toCoins(gp, p.band || 0); L.gp = coinGp(L.c); L.t = '🪙 ' + coinText(L.c);
    } else if (k === 'item' || k === 'unique') {
      var r = k === 'unique' ? 4 : p.r, pool = ITEMS[r].filter(function (i) { return !p.cat || p.cat === 'any' || i.c === p.cat; });
      if (!pool.length) pool = ITEMS[r];
      var it = pick(pool), nm = it.name.replace('#W', pick(WEAPONS)).replace('#A', pick(ARMORS));
      L.gp = 0; L.r = r; L.name = nm;
      if (k === 'unique') L.t = '✨ <b>' + pick(UNIQUE_A) + pick(UNIQUE_B) + ', ' + pick(UNIQUE_T) + '</b> (' + nm + ', ' + RARITY[r] + ') — ' + it.desc + ' <i>Unique: ' + pick(UNIQUE_O) + '.</i>';
      else L.t = RICON[r] + ' <b>' + nm + '</b> · ' + RARITY[r] + ' — ' + it.desc;
    } else if (k === 'gem') {
      L.gp = p.v; L.t = '💎 ' + pick(GEM_CUT) + ' ' + pick(GEMS[p.v]) + ' ' + pick(GEM_NOTE) + ' (' + money(p.v) + ')';
    } else if (k === 'art') {
      L.gp = p.v; L.t = '🖼️ ' + (ART_FIX[p.v] && ART_FIX[p.v].length ? pick(ART_FIX[p.v]) : pick(ART_MAT[p.v]) + ' ' + pick(ART_OBJ) + ' ' + pick(ART_NOTE)) + ' (' + money(p.v) + ')';
    } else if (k === 'gear') {
      var pool2 = GEARS.filter(function (g) { return g.gp <= (p.max || 1e9); }), g = pick(pool2.length ? pool2 : GEARS);
      L.gp = g.gp; L.t = '🎒 ' + g.name + ' (' + money(g.gp) + ')';
    } else if (k === 'trinket') { L.gp = 0; L.t = '🎲 ' + pick(TRINKETS).replace(/^./, function (c) { return c.toUpperCase(); }); }
    else if (k === 'hook') { L.gp = 0; L.t = '📜 ' + pick(HOOKS); }
    return L;
  }
  function gemOrArt(values) {
    var v = pick(values);
    var art = ART_MAT[v] || (ART_FIX[v] && ART_FIX[v].length);
    return GEMS[v] && (!art || chance(0.6)) ? makeLine('gem', { v: v }) : art ? makeLine('art', { v: v }) : makeLine('gem', { v: 10 });
  }
  var BAND_GV = [[10, 25, 50], [50, 100, 250], [250, 500, 750, 1000], [1000, 2500, 5000, 7500]];

  // mode: ind {crs, diff} · hoard {band, diff} · tier {tier} · custom {budget, n, lo, hi, cat, coins}
  function genLoot(mode, a, id) {
    var H = KitHooks.lootData || {}, lines = [], pl = partyLevel(), lv = pl.lv, title = '', sub = '', di = a.diff || 0;
    if (mode === 'ind') {
      var crs = a.crs.length ? a.crs : [0], list = [];
      title = '👤 Loot for ' + a.names;
      sub = DIFF_ICON[di] + ' ' + DIFF[di] + ' fight · ' + crs.length + ' creature' + (crs.length > 1 ? 's' : '');
      var IND = [[4, 4, 1], [3, 10, 5], [4, 6, 25], [3, 8, 200]];
      crs.forEach(function (cr) { var b = bandOf(cr); list.push(H.individual ? [1, 1, H.individual(b, di)] : IND[b]); });
      var top = Math.max.apply(null, crs.map(bandOf));
      lines.push(makeLine('coins', { list: list, mult: DIFF_MULT[di], band: top }));
      var nItems = 0, maxItems = Math.ceil(crs.length / 2), pItem = [0, 0.1, 0.2, 0.35][di];
      crs.forEach(function (cr) {
        if (nItems < maxItems && chance(pItem)) { nItems++; lines.push(makeLine('item', { r: rollRarity(lv, di, 0, Math.min(4, bandOf(cr) + 1)) })); }
        if (chance(0.3)) lines.push(chance(0.5) ? makeLine('trinket', {}) : makeLine('gear', { max: [25, 100, 1000, 1000][bandOf(cr)] }));
        if (bandOf(cr) >= 1 && chance(0.25)) lines.push(gemOrArt(BAND_GV[bandOf(cr)].slice(0, 2)));
      });
      if (chance(di === 3 ? 0.25 : 0.05)) lines.push(makeLine('hook', {}));
    } else if (mode === 'hoard') {
      var b2 = a.band;
      title = '💰 Hoard · ' + BAND[b2];
      sub = DIFF_ICON[di] + ' ' + DIFF[di] + ' fight';
      var plan = H.hoard ? H.hoard(b2, di) : null;
      var HC = [[6, 6, 10], [6, 6, 100], [6, 6, 1000], [6, 6, 6000]];
      lines.push(makeLine('coins', plan ? { fixed: plan.gp, band: b2 } : { list: [HC[b2]], mult: DIFF_MULT[di], band: b2 }));
      var cnt = plan ? plan.items : Math.max(0, dspec([[1, 3, 0], [1, 4, 0], [1, 4, 1], [1, 4, 2]][b2]) + [-1, 0, 1, 2][di]);
      for (var i = 0; i < cnt; i++) lines.push(makeLine('item', { r: rollRarity(lv, di) }));
      var gems = plan ? plan.gems : dice(1, 4) + b2;
      for (var j = 0; j < gems; j++) lines.push(gemOrArt(BAND_GV[b2]));
      if (b2 === 0) for (var k = dice(1, 3); k > 0; k--) lines.push(chance(0.3) ? makeLine('trinket', {}) : makeLine('gear', { max: 100 }));
      if (chance(0.2 + (di === 3 ? 0.2 : 0))) lines.push(makeLine('hook', {}));
    } else if (mode === 'tier') {
      var T = TIERS[a.tier] || TIERS.common;
      title = '🎚️ ' + T.label + ' loot';
      sub = 'Preset';
      lines.push(makeLine('coins', { list: [T.coins], band: T.lo >= 2 ? 2 : T.lo }));
      for (var m = dspec(T.items); m > 0; m--) lines.push(makeLine('item', { r: T.lo + d(T.hi - T.lo + 1) - 1 }));
      if (T.unique) lines.push(makeLine('unique', {}));
      for (var g2 = dspec(T.gems); g2 > 0; g2--) lines.push(gemOrArt(T.gv));
      for (var q = dspec(T.gear); q > 0; q--) lines.push(chance(0.4) ? makeLine('trinket', {}) : makeLine('gear', { max: T.lo ? 1000 : 50 }));
      if (chance(T.hook)) lines.push(makeLine('hook', {}));
    } else if (mode === 'custom') {
      var left = a.budget, lo = Math.min(a.lo, a.hi), hi = Math.max(a.lo, a.hi), got = 0, short = false;
      title = '🛠️ Custom loot';
      sub = money(a.budget) + ' budget · ' + RARITY[lo] + (hi > lo ? '–' + RARITY[hi] : '') + (a.cat !== 'any' ? ' · ' + CAT_NAME[a.cat] : '');
      for (var n = 0; n < a.n; n++) {
        var r2 = rollRarity(lv, 1, lo, hi);
        while (r2 > lo && RVALUE[r2] > left) r2--;
        if (RVALUE[r2] > left) { short = true; break; }
        left -= RVALUE[r2]; got++;
        lines.push(makeLine('item', { r: r2, cat: a.cat }));
      }
      if (a.coins && left > 0) lines.push(makeLine('coins', { fixed: left, band: left > 5000 ? 2 : left > 200 ? 1 : 0 }));
      if (short) lines.push({ k: 'note', p: {}, gp: 0, t: '⚠️ The budget ran out after ' + got + ' item' + (got === 1 ? '' : 's') + ' (' + RARITY[lo] + ' items are worth about ' + money(RVALUE[lo]) + ').' });
    }
    var L = ls();
    if (!id) { L.n++; id = 'L' + L.n; L.order.push(id); while (L.order.length > 30) delete L.rolls[L.order.shift()]; }
    var loot = { id: id, mode: mode, a: a, title: title, sub: sub, lines: lines, lv: lv, how: pl.how, at: a.at || null };
    L.rolls[id] = loot;
    return loot;
  }

  var GROUPS = [['🪙 Coins', ['coins']], ['💎 Gems & art', ['gem', 'art']], ['✨ Magic items', ['item', 'unique', 'note']], ['🎒 Gear & trinkets', ['gear', 'trinket']], ['📜 Hook', ['hook']]];
  function lootFields(loot, buttons) {
    var f = [['Fight', loot.sub]];
    GROUPS.forEach(function (g) {
      var rows = [];
      loot.lines.forEach(function (l, i) { if (g[1].indexOf(l.k) !== -1) rows.push(l.t + (l.k === 'coins' && loot.split ? ' <i>(already shared out)</i>' : '') + (buttons && l.k !== 'note' ? ' [🔁](!gmkit loot re ' + loot.id + ' ' + i + ')' : '')); });
      if (rows.length) f.push([g[0], rows.join('<br>')]);
    });
    return f;
  }
  function lootValue(loot) { return loot.lines.reduce(function (s, l) { return s + (l.gp || 0); }, 0); }
  function lootCard(loot) {
    var f = lootFields(loot, true), mi = loot.lines.filter(function (l) { return l.k === 'item' || l.k === 'unique'; }).length;
    f.push(['Value', '≈ ' + money(lootValue(loot)) + (mi ? ' + ' + mi + ' magic item' + (mi > 1 ? 's' : '') : '') + ' · party level ' + loot.lv + ' (' + loot.how + ')']);
    f.push(['Do', '[🔁 Reroll all](!gmkit loot reall ' + loot.id + ') [📣 Show players](!gmkit loot show ' + loot.id + ') [➕ Add to stash](!gmkit loot stash ' + loot.id + ') [⚖️ Split coins](!gmkit loot split ' + loot.id + ') [🧰 Chest on map](!gmkit loot chest ' + loot.id + ')']);
    gm(card(loot.title + ' (' + loot.id + ')', f));
  }
  function showLoot(loot, by) {
    var f = lootFields(loot, false).slice(1);
    if (!f.length) f.push(['Loot', 'Nothing but dust.']);
    if (by) f.unshift(['Opened by', clean(by)]);
    sendChat('GM Kit', card(loot.title, f));
  }
  function getLoot(id) { var l = ls().rolls[id]; if (!l) gm('That loot roll is no longer stored (the kit keeps the last 30).'); return l; }

  function lootMenu() {
    var pl = partyLevel(), DQ = '&#63;{Battle difficulty&#124;Moderate&#124;Low&#124;High&#124;Deadly&#125;';
    var RQ = function (label, first) { var o = RARITY.map(function (r, i) { return r + '&#44;' + i; }); o.unshift(o.splice(first, 1)[0]); return '&#63;{' + label + '&#124;' + o.join('&#124;') + '&#125;'; };
    gm(card('💰 Loot generator', [
      ['👤 Creatures', '[👤 Loot for selected monsters](!gmkit loot ind ' + DQ + ') <i>(uses each one’s CR)</i>'],
      ['💰 Hoard', '[💰 Treasure hoard](!gmkit loot hoard &#63;{Strongest monster&#124;CR 0–4&#44;0&#124;CR 5–10&#44;1&#124;CR 11–16&#44;2&#124;CR 17+&#44;3&#125; ' + DQ + ')'],
      ['🎚️ Presets', Object.keys(TIERS).map(function (k) { return '[' + TIERS[k].label + '](!gmkit loot tier ' + k + ')'; }).join(' ')],
      ['🛠️ Custom', '[🛠️ Custom loot](!gmkit loot custom &#63;{Budget in gp&#124;500&#125; &#63;{How many magic items&#124;2&#125; ' + RQ('Lowest rarity', 0) + ' ' + RQ('Highest rarity', 1) +
        ' &#63;{Category&#124;Any&#44;any&#124;Weapons&#44;W&#124;Armor&#44;A&#124;Potions&#44;P&#124;Scrolls&#44;S&#124;Rings&#44;R&#124;Wands/rods/staffs&#44;D&#124;Wondrous&#44;O&#125; &#63;{Add the rest as coins&#124;Yes&#44;1&#124;No&#44;0&#125;)'],
      ['🎒 Party', '[🎒 Party stash](!gmkit stash) [⚖️ Split stash coins](!gmkit stash split)'],
      ['⚙️ Settings', 'Party level <b>' + pl.lv + '</b> (' + pl.how + ') [Change](!gmkit loot level &#63;{Party level 1-20, or auto to read the sheets&#124;auto&#125;) · Chest picture: ' + (ls().chestImg ? '✅' : 'text marker') + ' [Set from selected token](!gmkit loot chestimg)'],
      ['Tip', 'Harder fights give more coins and push item rarity up. Every line has 🔁 to reroll it.']
    ]));
  }

  // ---------------- Party stash, coin split, chests on the map ----------------
  function stash() { ls(); return st().stash; }
  function plain(t) { return String(t || '').replace(/<[^>]+>/g, ''); }
  function stashHandout() {
    var S = stash(), h = S.hid && getObj('handout', S.hid);
    if (!h) h = findObjs({ _type: 'handout', name: 'Party Stash' })[0];
    if (!h) h = createObj('handout', { name: 'Party Stash', inplayerjournals: 'all', archived: false });
    S.hid = h.id;
    return h;
  }
  function renderStash() {
    var S = stash(), h = stashHandout();
    var html = '<h3>🎒 Party Stash</h3><p><b>🪙 Coins:</b> ' + coinText(S.coins) + '</p><h4>Items</h4>' +
      (S.items.length ? '<ul>' + S.items.map(function (it) { return '<li>' + it.t + ' <i>(' + plain(it.from) + ')</i></li>'; }).join('') + '</ul>' : '<p><i>Empty.</i></p>') +
      (S.claimed.length ? '<h4>Claimed</h4><ul>' + S.claimed.map(function (it) { return '<li>' + plain(it.t) + ' → <b>' + plain(it.who) + '</b></li>'; }).join('') + '</ul>' : '') +
      '<p><i>Kept up to date by the GM Kit. Add claimed items to your own character sheet.</i></p>';
    h.set('notes', html);
    return h;
  }
  function handoutLink() { return '[📜 Open the Party Stash handout](http://journal.roll20.net/handout/' + stashHandout().id + ')'; }
  function stashAdd(loot, force) {
    if (loot.stashed && !force) { gm('This loot is already in the stash. [➕ Add it again](!gmkit loot stash ' + loot.id + ' force)'); return; }
    var S = stash(), n = 0;
    loot.lines.forEach(function (l) {
      if (l.k === 'coins') { if (!loot.split) addCoins(S.coins, l.c); }
      else if (l.k !== 'note') { S.items.push({ t: l.t, from: loot.title }); n++; }
    });
    loot.stashed = true;
    renderStash();
    gm(card('🎒 Added to the Party Stash', [['Added', n + ' item' + (n === 1 ? '' : 's') + (loot.split ? '' : ' and the coins')], ['Coins now', coinText(S.coins)], ['Open', handoutLink() + ' [🎒 Manage stash](!gmkit stash)']]));
  }
  function stashCard() {
    var S = stash(), names = partyTokens().map(function (t) { return clean(t.get('name')).replace(/,/g, '&#44;'); });
    var who = '&#63;{Claimed by&#124;' + names.concat(['Someone else']).join('&#124;') + '&#125;';
    var rows = S.items.map(function (it, i) { return it.t + ' [✋](!gmkit stash claim ' + i + ' ' + who + ') [🗑️](!gmkit stash drop ' + i + ')'; });
    gm(card('🎒 Party Stash', [['🪙 Coins', coinText(S.coins) + ' [⚖️ Split](!gmkit stash split)'], ['Items', rows.length ? rows.join('<br>') : '<i>Empty.</i>'],
      ['Open', handoutLink()], ['Tidy', '[🧹 Empty the stash](!gmkit stash clear &#63;{Empty the whole stash?&#124;No&#124;Yes&#125;)'], ['Tip', '✋ gives an item to a character (noted in the handout), 🗑️ removes it.']]));
  }
  function splitCoins(c, n) {
    var each = {}, rem = {};
    ['pp', 'gp', 'sp', 'cp'].forEach(function (k) { each[k] = Math.floor((c[k] || 0) / n); rem[k] = (c[k] || 0) - each[k] * n; });
    // Break leftovers into smaller coins so they share out further.
    var ex = { pp: ['gp', 10], gp: ['sp', 10], sp: ['cp', 10] };
    ['pp', 'gp', 'sp'].forEach(function (k) {
      var small = ex[k][0], pool = rem[k] * ex[k][1] + rem[small], e = Math.floor(pool / n);
      if (e > 0) { each[small] += e; rem[k] = 0; rem[small] = pool - e * n; }
    });
    return { each: each, rem: rem };
  }
  function shareOut(c, from, nArg) {
    var names = partyTokens().map(function (t) { return clean(t.get('name')); }), n = parseInt(nArg, 10) || names.length;
    if (!n) { gm('No player tokens on the players’ page. Use <b>!gmkit stash split 4</b> (number of characters).'); return null; }
    if (!coinGp(c)) { gm('There are no coins to split.'); return null; }
    var r = splitCoins(c, n);
    sendChat('GM Kit', card('⚖️ Coin split', [['From', from], ['Each', '<b>' + coinText(r.each) + '</b> for each of ' + n + (names.length && !nArg ? ': ' + names.join(', ') : ' characters')],
      ['Leftover', coinGp(r.rem) ? coinText(r.rem) + ' → Party Stash' : 'none'], ['Do', 'Add your share to your character sheet.']]));
    return r;
  }

  function cleanImg(src) {
    var m = String(src || '').match(/(.*\/images\/.*)(thumb|med|original|max)([^?]*)(\?[^?]+)?$/);
    return m ? m[1] + 'thumb' + m[3] + (m[4] || '?' + Math.round(Math.random() * 9999999)) : '';
  }
  function chestObj(oid) { return getObj('graphic', oid) || getObj('text', oid); }
  function placeChest(loot, msg) {
    var t = selTokens(msg)[0], at = t ? { page: t.get('pageid'), left: t.get('left'), top: t.get('top') } : loot.at;
    if (!at) { gm('Select a token where the chest should go (for example the defeated monster), then click 🧰 again.'); return; }
    var L = ls(), o = null, img = L.chestImg;
    if (img) o = createObj('graphic', { subtype: 'token', pageid: at.page, imgsrc: img, left: at.left, top: at.top, width: 70, height: 70, layer: 'gmlayer', name: '💰 Loot', showname: false });
    if (!o) o = createObj('text', { pageid: at.page, left: at.left, top: at.top, text: '💰', font_size: 56, color: 'rgb(255, 215, 0)', layer: 'gmlayer' });
    L.chests[o.id] = { loot: loot.id, found: false, opened: false };
    gm(card('🧰 Chest placed', [['Where', 'On the GM layer, hidden from players' + (img ? '' : ' (a 💰 marker: set a chest picture in the Loot menu)')],
      ['Do', '[👁️ Reveal to players](!gmkit loot reveal ' + o.id + ') [🗝️ Open now](!gmkit open ' + o.id + ') [🗑️ Remove](!gmkit loot rmchest ' + o.id + ')'],
      ['How', 'When a player token moves next to the revealed chest, chat offers them an Open button.']]));
  }
  function openChest(oid, who, isGM) {
    var c = ls().chests[oid], o = chestObj(oid);
    if (!c || !o) { if (isGM) gm('That chest is gone.'); return; }
    if (!isGM && o.get('layer') !== 'objects') return;
    if (c.opened && isGM) { gm('📭 This chest was already opened. [➕ Add to stash](!gmkit loot stash ' + c.loot + ') [🗑️ Remove chest](!gmkit loot rmchest ' + oid + ')'); return; }
    if (c.opened) { sendChat('GM Kit', '/w "' + plain(who).replace(/"/g, '') + '" 📭 This chest is already empty.'); return; }
    var loot = getLoot(c.loot);
    if (!loot) return;
    c.opened = true;
    if (o.get('type') === 'text') o.set('text', '📭'); else o.set('tint_color', '#666666');
    showLoot(loot, who);
    gm(card('🗝️ Chest opened', [['By', clean(who)], ['Do', '[➕ Add to stash](!gmkit loot stash ' + loot.id + ') [⚖️ Split coins](!gmkit loot split ' + loot.id + ') [🗑️ Remove chest](!gmkit loot rmchest ' + oid + ')']]));
  }
  function isPartyToken(t) {
    var ch = t.get('represents') && getObj('character', t.get('represents')), cb = (ch && ch.get('controlledby')) || t.get('controlledby') || '';
    return !!cb && cb !== 'all';
  }
  on('change:graphic', function (obj, prev) {
    if (obj.get('layer') !== 'objects' || (prev.left === obj.get('left') && prev.top === obj.get('top')) || !isPartyToken(obj)) return;
    var C = ls().chests;
    Object.keys(C).forEach(function (oid) {
      var c = C[oid], o = chestObj(oid);
      if (!o) { delete C[oid]; return; }
      if (c.found || o.get('layer') !== 'objects' || o.get('pageid') !== obj.get('pageid')) return;
      var dx = o.get('left') - obj.get('left'), dy = o.get('top') - obj.get('top');
      if (Math.sqrt(dx * dx + dy * dy) <= 110) {
        c.found = true;
        sendChat('GM Kit', card('🧰 Treasure!', [['Found by', clean(obj.get('name')) || 'Someone'], ['Open', '[🗝️ Open the chest](!gmkit open ' + oid + ')']]));
      }
    });
  });

  function lootCmd(msg, p) {
    var s = (p[2] || '').toLowerCase(), loot;
    if (!s) lootMenu();
    else if (s === 'ind') {
      var ids = p.slice(4), toks = ids.length ? ids.map(function (x) { return getObj('graphic', x); }).filter(Boolean) : selTokens(msg);
      if (!toks.length) { gm('Select the defeated monster tokens first.'); return; }
      var crs = toks.map(function (t) { var c = creature(t); return c.ok ? crNum(c.cr) : parseFloat(t.get('represents') && getAttrByName(t.get('represents'), 'npc_challenge')) || 0; });
      var nm = {}; toks.forEach(function (t) { var n = clean(t.get('name')) || 'Creature'; nm[n] = (nm[n] || 0) + 1; });
      var names = Object.keys(nm).map(function (n) { return n + (nm[n] > 1 ? ' ×' + nm[n] : ''); }).join(', ');
      lootCard(genLoot('ind', { crs: crs, names: names, diff: diffIdx(p[3]), at: { page: toks[0].get('pageid'), left: toks[0].get('left'), top: toks[0].get('top') } }));
    }
    else if (s === 'hoard') lootCard(genLoot('hoard', { band: Math.max(0, Math.min(3, parseInt(p[3], 10) || 0)), diff: diffIdx(p[4]) }));
    else if (s === 'tier') lootCard(genLoot('tier', { tier: TIERS[p[3]] ? p[3] : 'common' }));
    else if (s === 'custom') {
      var cl = function (x) { return Math.max(0, Math.min(4, parseInt(x, 10) || 0)); };
      lootCard(genLoot('custom', { budget: Math.max(0, parseFloat(p[3]) || 0), n: Math.min(20, Math.max(0, parseInt(p[4], 10) || 0)), lo: cl(p[5]), hi: cl(p[6]), cat: /^(W|A|P|S|R|D|O)$/.test(p[7]) ? p[7] : 'any', coins: p[8] !== '0' }));
    }
    else if (s === 'level') { var lv = parseInt(p[3], 10); ls().level = lv > 0 && lv <= 20 ? lv : null; lootMenu(); }
    else if (s === 'chestimg') {
      var t = selTokens(msg)[0], src = t && cleanImg(t.get('imgsrc'));
      if (!src) gm('Select a token that shows your chest picture first (the picture must be in your own art library).');
      else if (/marketplace/.test(src)) gm('That picture comes from the marketplace; scripts can only use pictures uploaded to your own library.');
      else { ls().chestImg = src; gm('🧰 Chest picture saved.'); }
    }
    else if (s === 'reveal') { var o = chestObj(p[3]); if (o) { o.set('layer', 'objects'); gm('👁️ The chest is visible to players now.'); } else gm('That chest is gone.'); }
    else if (s === 'rmchest') { var o2 = chestObj(p[3]); if (o2) o2.remove(); delete ls().chests[p[3]]; gm('🗑️ Chest removed.'); }
    else if ((loot = getLoot(p[3]))) {
      if (s === 're') { var i = parseInt(p[4], 10), l = loot.lines[i]; if (l) loot.lines[i] = makeLine(l.k, l.p); lootCard(loot); }
      else if (s === 'reall') lootCard(genLoot(loot.mode, loot.a, loot.id));
      else if (s === 'show') showLoot(loot);
      else if (s === 'stash') stashAdd(loot, p[4] === 'force');
      else if (s === 'chest') placeChest(loot, msg);
      else if (s === 'split') {
        if (loot.split) { gm('These coins were already split.'); return; }
        var c = loot.lines.filter(function (x) { return x.k === 'coins'; }).reduce(function (a, x) { return addCoins(a, x.c); }, {});
        var r = shareOut(c, loot.title, p[4]);
        if (r) { loot.split = true; addCoins(stash().coins, r.rem); renderStash(); }
      }
    }
  }
  function stashCmd(msg, p) {
    var S = stash(), s = (p[2] || '').toLowerCase(), i = parseInt(p[3], 10);
    if (!s) stashCard();
    else if (s === 'claim' && S.items[i]) {
      var it = S.items.splice(i, 1)[0], who = p.slice(4).join(' ') || 'someone';
      S.claimed.unshift({ t: it.t, who: who }); S.claimed = S.claimed.slice(0, 25);
      renderStash(); sendChat('GM Kit', '/desc ' + plain(who) + ' takes ' + plain(it.t).replace(/^\S+\s/, '').replace(/ — .*$/, '') + ' from the Party Stash.'); stashCard();
    }
    else if (s === 'drop' && S.items[i]) { S.items.splice(i, 1); renderStash(); stashCard(); }
    else if (s === 'split') { var r = shareOut(S.coins, 'the Party Stash', p[3]); if (r) { S.coins = r.rem; renderStash(); } }
    else if (s === 'clear') { if (p[3] === 'Yes') { S.coins = { cp: 0, sp: 0, gp: 0, pp: 0 }; S.items = []; S.claimed = []; renderStash(); gm('🧹 Party Stash emptied.'); } }
    else stashCard();
  }

  // ---------------- Install ----------------
  function install(playerid) {
    var made = [];
    [['GM-Tools', '!gmkit', false, ''], ['Monster', '!gmkit monster', true, ''], ['My-Sheet', '!gmkit sheet', true, 'all']].forEach(function (m) {
      var ex = findObjs({ _type: 'macro', name: m[0] })[0];
      if (ex) { ex.set({ action: m[1], istokenaction: m[2], visibleto: m[3] }); made.push(m[0] + ' (updated)'); }
      else { createObj('macro', { playerid: playerid, name: m[0], action: m[1], istokenaction: m[2], visibleto: m[3] }); made.push(m[0]); }
    });
    st().pins = null; pins();
    gm(card('🧰 GM Kit installed', [['Macros', made.join(', ') + ' — GM-Tools and Monster are GM only; My-Sheet is for everyone'], ['Open', '[🧰 GM Tools](!gmkit)'], ['Monster', 'Select a monster token and click its Monster button.'], ['My-Sheet', 'Players: select your token and click My-Sheet for every attack and action on your sheet.']]));
  }

  // Registers this kit for !kits (see the shared block below).
  var KIT_KEY = 'gm';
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
    if (msg.type !== 'api' || !/^!gmkit(\s|$)/.test(msg.content)) return;
    var p = msg.content.trim().split(/\s+/), sub = (p[1] || '').toLowerCase();
    if (sub === 'open') { openChest(p[2], msg.who, playerIsGM(msg.playerid)); return; } // players open revealed chests
    if (!playerIsGM(msg.playerid)) { playerCommand(msg, sub, p); return; }
    var toksArg = function (x) { return x === 'sel' || !x ? selTokens(msg) : [getObj('graphic', x)].filter(Boolean); };
    if (!sub) toolsCard();
    else if (sub === 'install') install(msg.playerid);
    else if (sub === 'monster') { var ts = selTokens(msg); if (!ts.length) gm('Select one or more monster tokens first.'); ts.forEach(function (t) { monsterCard(t); }); }
    else if (sub === 'sheet') { var ss = selTokens(msg); if (!ss.length) gm('Select a character token first.'); ss.forEach(function (t) { monsterCard(t, 'gm'); }); }
    else if (sub === 'atk') attack(p[2], p[3], p[4], p[5], p[6]);
    else if (sub === 'sv') saveVs(p[2], p[3], p[4]);
    else if (sub === 'use') useEntry(p[2], p[3]);
    else if (sub === 'save' || sub === 'check') groupRoll(toksArg(p[2]), sub, p.slice(3).join(' '));
    else if (sub === 'endturn') toksArg(p[2]).forEach(function (t) { DOTS.forEach(function (m) { setMarker(t, m, false); }); gm('⏹️ ' + clean(t.get('name')) + ': action dots cleared.'); });
    else if (sub === 'defeat') toksArg(p[2]).forEach(function (t) { t.set('bar1_value', 0); setMarker(t, 'dead', true); sendChat('GM Kit', '/desc ' + clean(t.get('name')) + ' is defeated! 💀'); gm('💰 ' + clean(t.get('name')) + ': [Roll its loot](!gmkit loot ind &#63;{Battle difficulty&#124;Moderate&#124;Low&#124;High&#124;Deadly&#125; ' + t.id + ')'); });
    else if (sub === 'hurt') hurt(p[2], p[3], p[4]);
    else if (sub === 'heal') { var t = getObj('graphic', p[2]); if (t) { var cur = parseInt(t.get('bar1_value'), 10) || 0, mx = parseInt(t.get('bar1_max'), 10), nv = cur + Math.max(0, parseInt(p[3], 10) || 0); if (!isNaN(mx)) nv = Math.min(mx, nv); t.set('bar1_value', nv); gm('💚 ' + clean(t.get('name')) + ': HP ' + cur + ' → ' + nv); } }
    else if (sub === 'loot') lootCmd(msg, p);
    else if (sub === 'stash') stashCmd(msg, p);
    else if (sub === 'party') partyCard();
    else if (sub === 'xp') xpCard(selTokens(msg), p[2]);
    else if (sub === 'pin' && p.length > 3) { var pp = pins(), cat = p[2]; pp[cat] = (pp[cat] || []).concat(p.slice(3).filter(function (n) { return (pp[cat] || []).indexOf(n) === -1; })); toolsCard(); }
    else if (sub === 'unpin' && p[2]) { var q = pins(); Object.keys(q).forEach(function (k) { q[k] = q[k].filter(function (n) { return p.slice(2).indexOf(n) === -1; }); if (!q[k].length) delete q[k]; }); toolsCard(); }
    else gm('GM Kit: <b>!gmkit</b> opens GM Tools. <b>!gmkit install</b> creates the GM-Tools and Monster macros.');
  });

  log('GM Kit ready. Type !gmkit install');
});
