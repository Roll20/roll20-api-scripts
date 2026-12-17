// Tests for row templates: placeholders, making a row from a master, the
// wizard's buttons, re-applying a changed master, deleting, and turning an
// existing row into a master.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createAdopter, renderValue, scanValues } from '../src/template.js';
import { ROWS, attr, createDeck, deckHtml, start } from './helpers.mjs';

const MASTER = '-PMasterBombRow00001';
const SECOND_BOMB = '-P-SbnGXnZsSHj6QiZWq';
const TRAITS = '}} {{info10_name=Traits}} {{info10=@{repeating_bombs_$0_traits}';
const OTHER =
  '[[[[ceil(@{repeating_conditions_$0_conditionvalue}/100)]]d1>1]] @{Actions mule|20 feet}';

// The master as a GM would type it: Roll20 codes beside placeholders.
const MASTER_FIELDS = {
  weapon: 'Master Bomb',
  weapon_traits: '}} {{info10_name=Traits}} {{info10=@{repeating_bombs_%%pick:bombs%%_traits}',
  weapon_other:
    '[[[[ceil(@{repeating_conditions_$0_conditionvalue}/100)]]d1>1]] @{Actions mule|%%ask:Range|20 feet|60 feet%%}',
  weapon_notes:
    '%%name%% }} {{roll01misc=[ATTACK #2](~%%character%%|repeating_ranged-strikes_%%row%%_ATTACK-DAMAGE2)',
  damage_effects: '%NEWLINE% & 100%%%pick:bombs|name%% %%nonsense%%',
  weapon_group: 'Bomb',
  // Fields the sheet works out for itself.
  weapon_roll: '{{roll01_name=^{attack}}} stale text from the master',
  weapon_display: 'stale',
};

/**
 * Starts a game with a master bomb attack on the Actions mule, and that
 * character chosen as the holder of masters.
 *
 * @returns {object} Sandbox controls.
 */
function startWithMaster() {
  const api = start();
  for (const [field, current] of Object.entries(MASTER_FIELDS)) {
    api.add('attribute', {
      _characterid: 'mule',
      name: `repeating_ranged-strikes_${MASTER}_${field}`,
      current,
      max: field === 'weapon_group' ? 'max %%row%%' : '',
    });
  }
  api.command('!actiondeck template character Actions mule');
  api.chat.length = 0;
  return api;
}

/** Returns the rows of Kon's ranged strikes that a master made, as field maps. */
function madeRows(api) {
  const rows = new Map();
  for (const a of api.ofType('attribute')) {
    const m = /^repeating_ranged-strikes_(-[A-Za-z0-9-]{19})_(.+)$/.exec(a.get('name'));
    if (m && a.get('_characterid') === 'kon') {
      if (!rows.has(m[1])) {
        rows.set(m[1], {});
      }
      rows.get(m[1])[m[2]] = a;
    }
  }
  return [...rows].filter(([, fields]) => fields.rowforge).map(([id, fields]) => ({ id, fields }));
}

/** Sets a field of Kon's sheet, adding it when the fixture does not have it. */
function put(api, name, current) {
  const found = attr(api, name);
  if (found) {
    found.set('current', current);
  } else {
    api.add('attribute', { _characterid: 'kon', name, current, max: '' });
  }
}

const CREATE = `!actiondeck template create --master Actions mule|ranged-strikes|Master Bomb --to Kon --name ◆ Test bomb 2 --a Range|60 feet --p bombs|${SECOND_BOMB}`;

test('placeholders are replaced and Roll20 codes are left exactly as typed', () => {
  const ctx = {
    row: '-ROW',
    name: 'Fire',
    character: 'Kon',
    characterId: 'kon',
    ask: { Range: '20 feet' },
    pick: { bombs: '-BOMB' },
    readField: (section, rowId, field) => `${section}/${rowId}/${field}`,
  };
  assert.equal(renderValue(TRAITS, ctx), TRAITS, 'a value with no placeholder is untouched');
  assert.equal(renderValue(OTHER, ctx), OTHER);
  assert.equal(
    renderValue(MASTER_FIELDS.weapon_traits, ctx),
    '}} {{info10_name=Traits}} {{info10=@{repeating_bombs_-BOMB_traits}'
  );
  assert.equal(renderValue(MASTER_FIELDS.weapon_other, ctx), OTHER);
  assert.equal(
    renderValue('%NEWLINE%%%ROW%% %%Name%% %%characterid%% %%pick:bombs|name%%', ctx),
    '%NEWLINE%-ROW Fire kon bombs/-BOMB/name'
  );
  const missing = new Set();
  assert.equal(
    renderValue('%%ask:Size%% %%pick:bombs#2%%', ctx, missing),
    '%%ask:Size%% %%pick:bombs#2%%'
  );
  assert.deepEqual([...missing], ['ask:Size', 'pick:bombs#2']);
  // An answer that looks like a placeholder is not read again.
  assert.equal(renderValue('%%ask:Range%%', { ...ctx, ask: { Range: '%%row%%' } }), '%%row%%');
});

test('a master is scanned for what it asks, once per label', () => {
  const needs = scanValues([
    '%%ask:Range%% %%pick:bombs%%',
    '%%ask:Range|20 feet|60 feet%% %%pick:Bombs|name%% %%pick:bombs#2%% %%ask:Bonus|1%%',
    '%%nonsense%% %%ask:%% 50%',
  ]);
  assert.deepEqual(needs.asks, [
    { label: 'Range', options: ['20 feet', '60 feet'] },
    { label: 'Bonus', options: ['1'] },
  ]);
  assert.deepEqual(
    needs.picks.map((p) => p.key),
    ['bombs', 'bombs#2']
  );
  assert.deepEqual(needs.unknown, ['%%nonsense%%', '%%ask:%%']);
});

test('references by position become placeholders when a row is adopted', () => {
  const adopter = createAdopter({
    section: 'ranged-strikes',
    rowId: '-OWNROWID',
    index: 1,
    name: 'Acid Flask',
    links: [{ section: 'bombs', rowIds: ['-B0', '-B1', '-B2'] }],
  });
  assert.equal(
    adopter.swap(
      '@{repeating_bombs_$1_traits} @{repeating_bombs_-B1_name} @{repeating_bombs_$2_x}'
    ),
    '@{repeating_bombs_%%pick:bombs%%_traits} @{repeating_bombs_%%pick:bombs%%_name} @{repeating_bombs_%%pick:bombs#2%%_x}'
  );
  assert.equal(
    adopter.swap(
      '(~@{character_name}|repeating_ranged-strikes_$1_ATTACK-DAMAGE2) -OWNROWID Acid Flask'
    ),
    '(~@{character_name}|repeating_ranged-strikes_%%row%%_ATTACK-DAMAGE2) %%row%% %%name%%'
  );
  assert.equal(adopter.swap(OTHER), OTHER, 'a section that was not linked is left alone');
  assert.deepEqual(adopter.report().left, ['repeating_conditions_$0_']);
});

test('a master makes a new row through the sheet workers, codes intact', () => {
  const api = startWithMaster();
  api.command(CREATE);
  const [row] = madeRows(api);
  assert.ok(row, 'a row was made on Kon');
  assert.match(row.id, /^-[A-Za-z0-9-]{19}$/, 'the row ID has no underscore');
  const value = (field) => row.fields[field].get('current');
  assert.equal(value('weapon'), '◆ Test bomb 2');
  assert.equal(
    value('weapon_traits'),
    `}} {{info10_name=Traits}} {{info10=@{repeating_bombs_${SECOND_BOMB}_traits}`
  );
  assert.equal(
    value('weapon_other'),
    '[[[[ceil(@{repeating_conditions_$0_conditionvalue}/100)]]d1>1]] @{Actions mule|60 feet}'
  );
  assert.equal(
    value('weapon_notes'),
    `◆ Test bomb 2 }} {{roll01misc=[ATTACK #2](~Kon|repeating_ranged-strikes_${row.id}_ATTACK-DAMAGE2)`
  );
  assert.equal(value('damage_effects'), '%NEWLINE% & 100%Test bomb 2 %%nonsense%%');
  assert.equal(row.fields.weapon_group.get('max'), `max ${row.id}`);
  // Fields the sheet computes are not copied, so the sheet writes its own.
  assert.equal(row.fields.weapon_roll, undefined);
  assert.equal(row.fields.weapon_display, undefined);
  // Every copied field is set so that the sheet's workers run.
  for (const field of ['weapon', 'weapon_traits', 'weapon_other', 'weapon_notes', 'weapon_group']) {
    assert.equal(row.fields[field].workerSets, 1, `${field} was set with setWithWorker`);
  }
  assert.equal(row.fields.rowforge.workerSets, undefined, 'the tracking record is set quietly');
  const tracking = JSON.parse(value('rowforge'));
  assert.equal(tracking.v, 1);
  assert.match(tracking.by, /^ActionDeck \d/);
  assert.deepEqual(tracking.master, {
    character: 'Actions mule',
    characterId: 'mule',
    section: 'ranged-strikes',
    row: MASTER,
    name: 'Master Bomb',
  });
  assert.equal(tracking.name, '◆ Test bomb 2');
  assert.deepEqual(tracking.ask, { Range: '60 feet' });
  assert.deepEqual(tracking.pick, { bombs: SECOND_BOMB });
  assert.equal(tracking.attached, false);
  assert.match(tracking.applied.weapon_traits, /^q[0-9a-z]+$/);
  assert.ok(tracking.applied['weapon_group|max']);
  assert.match(api.allChat(), /Test bomb 2<\/b> was added to Kon from Master Bomb/);
  assert.match(api.allChat(), /Left as written[^<]*<\/div>|&#37;&#37;nonsense&#37;&#37;/);
  // The master itself is unchanged.
  assert.equal(
    attr(api, `repeating_ranged-strikes_${MASTER}_weapon_traits`).get('current'),
    MASTER_FIELDS.weapon_traits
  );
});

test('making and re-applying a row reads the attributes of the game once, not once per field', () => {
  // Roll20 looks at every object in the game for each read. One read per field
  // written was slow enough in a large game for Roll20 to stop the sandbox
  // with "Possible infinite loop detected" inside the chat command.
  const api = startWithMaster();
  // With a deck, each new attribute is checked against what the deck shows.
  createDeck(api);
  for (let i = 0; i < 40; i += 1) {
    api.add('attribute', {
      _characterid: 'mule',
      name: `repeating_ranged-strikes_${MASTER}_extra${i}`,
      current: `%%name%% ${i}`,
      max: '',
    });
  }
  let reads = 0;
  const find = api.sandbox.findObjs;
  api.sandbox.findObjs = (filter) => {
    if (filter._type === 'attribute' && filter._characterid) {
      reads += 1;
    }
    return find(filter);
  };
  const perCommand = (command) => {
    // Past the moment attributes are remembered for, so each command starts cold.
    api.advance(5000);
    reads = 0;
    api.command(command);
    return reads;
  };
  const making = perCommand(CREATE);
  const [row] = madeRows(api);
  assert.ok(Object.keys(row.fields).length > 40, 'the row has more than forty fields');
  assert.ok(making <= 3, `making the row read attributes ${making} times`);
  attr(api, `repeating_ranged-strikes_${MASTER}_extra1`).set('current', 'changed %%name%%');
  const again = perCommand(
    '!actiondeck template reapply --master Actions mule|ranged-strikes|Master Bomb'
  );
  assert.ok(again <= 4, `re-applying read attributes ${again} times`);
});

test('a row is not made until everything the master asks is answered', () => {
  const api = startWithMaster();
  api.command(
    '!actiondeck template create --master Actions mule|ranged-strikes|Master Bomb --to Kon --name X'
  );
  assert.equal(madeRows(api).length, 0);
  assert.match(api.allChat(), /Still needed: --p bombs, --a Range/);
  api.chat.length = 0;
  api.command(`${CREATE.replace(SECOND_BOMB, '-P-NotARowOnKon00000')}`);
  assert.equal(madeRows(api).length, 0);
  assert.match(api.allChat(), /The row chosen for bombs is not on Kon/);
  api.chat.length = 0;
  // With no --name the master's own naming is used: ask for one.
  api.command(CREATE.replace(' --name ◆ Test bomb 2', ''));
  assert.match(api.allChat(), /Still needed: --a Name/);
  api.command(`${CREATE.replace(' --name ◆ Test bomb 2', '')} --a Name|Asked Name`);
  assert.equal(madeRows(api)[0].fields.weapon.get('current'), 'Asked Name');
  // A row to pair with can be chosen by its name; its ID is what is used and kept.
  api.command(CREATE.replace(SECOND_BOMB, 'test BOMB 2').replace('◆ Test bomb 2', 'By name'));
  const byName = madeRows(api).find((r) => r.fields.weapon.get('current') === 'By name');
  assert.match(byName.fields.weapon_traits.get('current'), new RegExp(`bombs_${SECOND_BOMB}_`));
  assert.equal(JSON.parse(byName.fields.rowforge.get('current')).pick.bombs, SECOND_BOMB);
});

test('the wizard lists masters with a Create button that prompts', () => {
  const api = startWithMaster();
  const deck = createDeck(api);
  api.command('!actiondeck deck kon');
  assert.match(
    api.lastChat(),
    /href="!actiondeck templates kon"[^>]*>New sheet row from a master</
  );
  api.command('!actiondeck add kon');
  assert.match(api.lastChat(), /href="!actiondeck templates kon"/);
  api.command('!actiondeck templates kon');
  const menu = api.lastChat();
  assert.match(menu, /New row on Kon/);
  assert.match(menu, /Master Bomb \(ranged-strikes\)/);
  const href = /href="(!actiondeck template create [^"]*)"/.exec(menu)[1].replaceAll('&amp;', '&');
  assert.match(href, new RegExp(`--master mule\\|ranged-strikes\\|${MASTER} --to kon`));
  assert.match(href, /--a Name\|\?\{Name\}/);
  assert.match(href, /--a Range\|\?\{Range\|20 feet\|60 feet\}/);
  assert.match(href, /--p bombs\|\?\{Which bombs row\|Test bomb 1,-P-SbiSZQ2IpdwNO9OH8\|/);
  assert.match(href, /--deck \?\{Add a button to the deck\|Yes,yes\|No,no\}$/);

  // Pressing the button, with the prompts answered as Roll20 would.
  const before = deck.entries.length;
  api.command(
    href
      .replace(/\?\{Name\}/, 'Wizard Bomb')
      .replace(/\?\{Range[^}]*\}/, '20 feet')
      .replace(/\?\{Which bombs row[^}]*\}/, SECOND_BOMB)
      .replace(/\?\{Add a button[^}]*\}/, 'yes')
  );
  const [row] = madeRows(api);
  assert.equal(row.fields.weapon.get('current'), 'Wizard Bomb');
  assert.equal(deck.entries.length, before + 1);
  assert.equal(deck.byRow(row.id).section, 'ranged-strikes');
  assert.match(deckHtml(api), /Wizard Bomb/);
  assert.match(api.allChat(), /It has a button on the deck of Kon/);

  // Answering No makes the row and leaves the deck alone.
  api.command(`${CREATE} --deck no`);
  assert.equal(madeRows(api).length, 2);
  assert.equal(deck.entries.length, before + 1);
});

test('row templates are for the GM, and need a template character', () => {
  const api = start();
  api.command('!actiondeck templates', [], 'p1');
  assert.match(api.lastChat(), /Only the GM can do that/);
  api.command('!actiondeck templates');
  assert.match(api.lastChat(), /Choose the character that holds your master rows/);
  api.command('!actiondeck template character Nobody');
  assert.match(api.lastChat(), /No character found/);
  api.command('!actiondeck template character selected', [api.token]);
  assert.equal(api.deckState().settings.templateCharacter, 'Kon');
  // Only rows named as masters are listed.
  assert.match(api.lastChat(), /Kon has no master rows yet/);
  api.command('!actiondeck set masterPrefix Stock');
  api.command('!actiondeck templates');
  assert.match(api.lastChat(), /Stock Shortbow \(ranged-strikes\)/);
  assert.doesNotMatch(api.lastChat(), /◆ Shortbow \(/);
});

test('a changed master is re-applied to the rows made from it', () => {
  const api = startWithMaster();
  api.command(CREATE);
  api.command(`${CREATE.replace('◆ Test bomb 2', 'Second copy')}`);
  const rows = madeRows(api);
  assert.equal(rows.length, 2);
  const [first, second] = rows;
  // The GM edits the master, and hand-edits one field of the first row.
  attr(api, `repeating_ranged-strikes_${MASTER}_weapon_traits`).set(
    'current',
    '}} {{info10_name=Traits!}} {{info10=@{repeating_bombs_%%pick:bombs%%_traits}'
  );
  attr(api, `repeating_ranged-strikes_${MASTER}_weapon_group`).set('current', 'Bombs');
  first.fields.weapon_group.set('current', 'My own group');
  api.advance(5000);
  api.chat.length = 0;

  api.command(`!actiondeck template reapply --master mule|ranged-strikes|${MASTER} --preview`);
  assert.match(api.lastChat(), /Would change 1/);
  assert.match(api.lastChat(), /Changed by hand and left alone 1/);
  assert.equal(second.fields.weapon_group.get('current'), 'Bomb', 'a preview changes nothing');

  api.advance(5000);
  api.command(`!actiondeck template reapply --master mule|ranged-strikes|${MASTER}`);
  const expected = `}} {{info10_name=Traits!}} {{info10=@{repeating_bombs_${SECOND_BOMB}_traits}`;
  assert.equal(first.fields.weapon_traits.get('current'), expected);
  assert.equal(second.fields.weapon_traits.get('current'), expected);
  assert.equal(first.fields.weapon_traits.workerSets, 2, 're-applied with setWithWorker');
  assert.equal(second.fields.weapon_group.get('current'), 'Bombs');
  assert.equal(first.fields.weapon_group.get('current'), 'My own group', 'a hand edit is kept');
  assert.equal(first.fields.weapon.get('current'), '◆ Test bomb 2', 'names are kept');
  assert.equal(first.fields.weapon_other.workerSets, 1, 'unchanged fields are not written again');
  assert.match(api.lastChat(), /Overwrite hand changes/);

  api.advance(5000);
  api.command(`!actiondeck template reapply --row kon|ranged-strikes|${first.id} --force`);
  assert.equal(first.fields.weapon_group.get('current'), 'Bombs');

  api.advance(5000);
  api.command('!actiondeck template reapply --all');
  assert.match(api.lastChat(), /Already up to date/);

  // A master that now asks something new stops, and says what is needed.
  attr(api, `repeating_ranged-strikes_${MASTER}_weapon_group`).set('current', '%%ask:Group%%');
  api.advance(5000);
  api.command('!actiondeck template reapply --all');
  assert.match(api.lastChat(), /Still needed: --a Group/);
  assert.equal(first.fields.weapon_group.get('current'), 'Bombs');

  api.command('!actiondeck template rows');
  assert.match(api.lastChat(), /Master Bomb \(Actions mule · ranged-strikes\)/);
  assert.match(api.lastChat(), /Kon: Second copy/);
});

test('a row made from a master can be deleted, with its deck button', () => {
  const api = startWithMaster();
  const deck = createDeck(api);
  api.command(`${CREATE} --deck yes`);
  const [row] = madeRows(api);
  assert.ok(deck.byRow(row.id));
  api.command(`!actiondeck template delete --row Kon|ranged-strikes|${row.id}`);
  assert.equal(madeRows(api).length, 1, 'not deleted without --confirm yes');
  api.advance(5000);
  api.command(`!actiondeck template delete --row Kon|ranged-strikes|◆ Test bomb 2 --confirm yes`);
  assert.equal(madeRows(api).length, 0);
  assert.equal(deck.byRow(row.id), undefined);
  // A row no master made is never deleted.
  api.advance(5000);
  api.command(
    `!actiondeck template delete --row Kon|ranged-strikes|${ROWS.stockShortbow} --confirm yes`
  );
  assert.match(api.lastChat(), /was not made from a master/);
  assert.ok(attr(api, `repeating_ranged-strikes_${ROWS.stockShortbow}_weapon`));
});

test('an existing row is adopted as a master and makes the same row again', () => {
  const api = startWithMaster();
  const source = `repeating_ranged-strikes_${ROWS.stockShortbow}`;
  put(api, `${source}_weapon_traits`, TRAITS.replace('$0', '$1'));
  put(api, `${source}_weapon_other`, OTHER);
  put(
    api,
    `${source}_weapon_notes`,
    '[A2](~@{character_name}|repeating_ranged-strikes_$1_ATTACK-DAMAGE2)'
  );
  api.advance(5000);
  api.command(
    `!actiondeck template adopt --row Kon|ranged-strikes|Stock Shortbow --as Master Bow --link bombs`
  );
  assert.match(api.allChat(), /Master Bow<\/b> was made on Actions mule/);
  const master = api
    .ofType('attribute')
    .filter((a) => a.get('_characterid') === 'mule' && /_weapon$/.test(a.get('name')))
    .find((a) => a.get('current') === 'Master Bow');
  const base = master.get('name').replace(/_weapon$/, '');
  assert.equal(
    attr(api, `${base}_weapon_traits`).get('current'),
    '}} {{info10_name=Traits}} {{info10=@{repeating_bombs_%%pick:bombs%%_traits}'
  );
  assert.equal(attr(api, `${base}_weapon_other`).get('current'), OTHER);
  assert.equal(
    attr(api, `${base}_weapon_notes`).get('current'),
    '[A2](~@{character_name}|repeating_ranged-strikes_%%row%%_ATTACK-DAMAGE2)'
  );
  assert.ok(attr(api, `${base}_weapon_roll`), 'on this sheet the roll formulas are copied too');
  api.advance(5000);
  api.command(
    `!actiondeck template create --master Actions mule|ranged-strikes|Master Bow --to Kon --name Bow Two --p bombs|${SECOND_BOMB}`
  );
  const [row] = madeRows(api);
  assert.equal(
    row.fields.weapon_notes.get('current'),
    `[A2](~@{character_name}|repeating_ranged-strikes_${row.id}_ATTACK-DAMAGE2)`
  );
  // How rows are named can be kept on the master.
  api.advance(5000);
  api.command(
    `!actiondeck template master --master Actions mule|ranged-strikes|Master Bow --name %%pick:bombs|name%% --skip weapon_group`
  );
  assert.deepEqual(JSON.parse(attr(api, `${base}_rowforge_master`).get('current')), {
    v: 1,
    name: '%%pick:bombs|name%%',
    skip: ['weapon_group'],
  });
  api.advance(5000);
  api.command(
    `!actiondeck template create --master Actions mule|ranged-strikes|Master Bow --to Kon --p bombs|${SECOND_BOMB}`
  );
  const named = madeRows(api).find((r) => r.id !== row.id);
  assert.equal(named.fields.weapon.get('current'), 'Test bomb 2');
  assert.equal(named.fields.weapon_group, undefined, "the master's own skip list is used");
});

test('the pack says which fields are left to the sheet', () => {
  const api = startWithMaster();
  // The mule is on no known sheet, so the format's usual list applies.
  api.command(CREATE);
  const [plain] = madeRows(api);
  assert.equal(plain.fields.weapon_roll, undefined);
  assert.equal(plain.fields.weapon_display, undefined);
  // On the Pathfinder sheet nothing is left out: that sheet does not
  // recalculate a row a Mod has written, so its roll formulas are copied too.
  api.add('attribute', { _characterid: 'mule', name: 'text_ability_modifier', current: 'x' });
  api.advance(5000);
  api.command(CREATE.replace('◆ Test bomb 2', 'On the Pathfinder sheet'));
  const row = madeRows(api).find((r) => r.id !== plain.id);
  assert.equal(row.fields.weapon_roll.get('current'), MASTER_FIELDS.weapon_roll);
  assert.equal(row.fields.weapon_display.get('current'), 'stale');
  assert.equal(row.fields.rowforge_master, undefined, 'format fields are never copied');
  // A master can still carry its own list.
  api.advance(5000);
  api.command(
    '!actiondeck template master --master Actions mule|ranged-strikes|Master Bomb --skip *_roll, weapon_display'
  );
  api.advance(5000);
  api.command(CREATE.replace('◆ Test bomb 2', 'Own list'));
  const own = madeRows(api).find((r) => r.fields.weapon.get('current') === 'Own list');
  assert.equal(own.fields.weapon_roll, undefined);
  assert.equal(own.fields.weapon_display, undefined);
  assert.ok(own.fields.weapon_traits);
});

test('the Help handout explains row templates', () => {
  const api = startWithMaster();
  const help = api
    .ofType('handout')
    .find((h) => h.get('name') === 'ActionDeck - Help')
    .get('notes');
  assert.match(help, /Row templates/);
  assert.match(help, /%%pick:section%%/);
  assert.match(help, /template reapply --master/);
  assert.match(help, /Character that holds master rows|templateCharacter/);
});

test('rows made in the same instant each get their own ID', () => {
  const api = startWithMaster();
  for (let i = 0; i < 150; i += 1) {
    api.command(CREATE);
  }
  const rows = madeRows(api);
  assert.equal(rows.length, 150);
  assert.equal(new Set(rows.map((r) => r.id.toLowerCase())).size, 150);
  assert.ok(rows.every((r) => /^-[A-Za-z0-9-]{19}$/.test(r.id)));
});

test('no chat button carries a word, a colon and a word, which Roll20 would strip', () => {
  const api = startWithMaster();
  // A label, an option and a row name that all hold such a colon.
  attr(api, `repeating_ranged-strikes_${MASTER}_weapon_group`).set(
    'current',
    '%%ask:Fuse:long|slow:1|fast:2%%'
  );
  attr(api, `repeating_bombs_${SECOND_BOMB}_name`).set('current', 'Acid:Lesser');
  api.advance(5000);
  api.command(`${CREATE} --a Fuse:long|fast:2`);
  api.command('!actiondeck templates kon');
  const create = /href="(!actiondeck template create [^"]*)"/
    .exec(api.lastChat())[1]
    .replaceAll('&amp;', '&');
  assert.match(create, /--a Fuse&#58;long\|\?\{Fuse&#58;long\|slow&#58;1\|fast&#58;2\}/);
  assert.match(create, /Acid&#58;Lesser,-P-SbnGXnZsSHj6QiZWq/);
  // Roll20 turns the entities inside a query back; the label outside it is read back by the Mod.
  api.command(
    create
      .replace(/\?\{Name\}/, 'Colon Bomb')
      .replace(/\?\{Fuse[^}]*\}/, 'slow:1')
      .replace(/\?\{Range[^}]*\}/, '20 feet')
      .replace(/\?\{Which bombs row[^}]*\}/, SECOND_BOMB)
  );
  const colon = madeRows(api).find((r) => r.fields.weapon.get('current') === 'Colon Bomb');
  assert.equal(colon.fields.weapon_group.get('current'), 'slow:1');
  assert.deepEqual(JSON.parse(colon.fields.rowforge.get('current')).ask, {
    Name: 'Colon Bomb',
    Range: '20 feet',
    'Fuse:long': 'slow:1',
  });
  api.command('!actiondeck template master --master Actions mule|ranged-strikes|Master Bomb');
  api.command('!actiondeck template rows');
  const hrefs = [...api.allChat().matchAll(/href="([^"]*)"/g)].map((m) => m[1]);
  assert.ok(hrefs.length > 10);
  assert.deepEqual(
    hrefs.filter((h) => /\w:\w/.test(h.replace(/^http:\/\//, ''))),
    []
  );
  // The naming buttons send short words, which become the pattern.
  const byPick = hrefs.find((h) => h.endsWith('--name from bombs')).replaceAll('&amp;', '&');
  api.command(byPick);
  const options = () =>
    JSON.parse(attr(api, `repeating_ranged-strikes_${MASTER}_rowforge_master`).get('current'));
  assert.equal(options().name, '%%pick:bombs|name%%');
  api.advance(5000);
  api.command(hrefs.find((h) => h.endsWith('--name ask')).replaceAll('&amp;', '&'));
  assert.equal(options().name, undefined, 'asking is the default, so nothing is stored');
});
