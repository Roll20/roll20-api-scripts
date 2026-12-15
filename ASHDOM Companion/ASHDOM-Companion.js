/* ASHDOM Companion 0.5.1 | Roll20 Mod | No dependencies.
 * Select one linked token. Run !ashdom for GM controls.
 * Keep sheet calculations in sync with ASHDOM_CharacterSheet 1.0.
 */
(() => {
  'use strict';
  const types = { normal: 'n', laser: 'l', fire: 'f', plasma: 'p', explosion: 'e', poison: null, true: null };
  const pending = new Map();
  const settings = () => state.ASHDOMCompanion;
  const check = (ok, message) => {
    if (!ok) throw new Error(message);
  };
  const safe = (s) => String(s).replace(/[^a-zA-Z0-9 .,:_+()\/-]/g, (c) => '&#' + c.charCodeAt(0) + ';');
  const button = (label, cmd) =>
    '<a style="background:#ffd700;color:#000;border-radius:4px;padding:3px 6px;margin:3px;font-weight:bold" href="!ashdom ' +
    cmd +
    '">' +
    label +
    '</a>';
  function card(title, text, buttons = '') {
    sendChat(
      'ASHDOM',
      '/w gm <div style="background:#050505;color:white;border:1px solid #ffd700;border-radius:6px;padding:8px"><b style="color:#ffd700">' +
        safe(title) +
        '</b><div style="margin:6px 0">' +
        safe(text) +
        '</div>' +
        buttons +
        '</div>',
      null,
      { noarchive: true },
    );
  }
  function number(value) {
    const n = Number(value);
    check(
      String(value).trim() !== '' && Number.isSafeInteger(n) && Math.abs(n) <= 1000000,
      'Expected a whole number within range.',
    );
    return n;
  }
  function token(id) {
    const t = getObj('graphic', id);
    const c = t && t.get('_subtype') === 'token' && getObj('character', t.get('represents'));
    check(c, 'Select a token linked to an ASHDOM character.');
    return c;
  }
  // Snapshot on every read. Duplicate attribute names are unsafe to edit.
  function sheet(id) {
    const c = token(id),
      attrs = new Map();
    findObjs({ _type: 'attribute', _characterid: c.id }).forEach((a) => {
      const k = a.get('name').toLowerCase();
      attrs.set(k, attrs.has(k) ? null : a);
    });
    function read(k, fallback) {
      const a = attrs.get(k);
      check(a !== null, 'Duplicate field: ' + k);
      return a ? a.get('current') : fallback;
    }
    const num = (k, fallback = 0) => number(read(k, fallback));
    const yes = (k) => ['1', 'on', 'true'].includes(String(read(k, '0')).toLowerCase());
    const type = read('ashdom_sheet_type', 'player');
    check(['player', 'bestiary', 'vehicle'].includes(type), 'Unknown sheet type.');
    const group = type === 'bestiary' && yes('ashdom_group_active');
    const mode = group ? 'Group' : type === 'bestiary' ? 'NPC' : type === 'vehicle' ? 'Vehicle' : 'Player';
    const prefix = group ? 'ashdom_group_' : 'ashdom_npc_';
    const vehicle = (k) =>
      Math.max(
        0,
        ['base', 'mod', 'bonus'].reduce((n, s) => n + num('av_' + k + '_' + s), 0),
      );
    function ap() {
      let key, max;
      if (type === 'vehicle') {
        key = 'av_ap';
        max = vehicle('ap');
      } else if (type === 'bestiary') {
        key = group ? 'ashdom_group_ap' : 'ashdom_npc_ap_current';
        max = group ? num('ashdom_group_ap_max', NaN) : num('ashdom_npc_ap', 8);
      } else {
        key = 'ap-current';
        const ref = num('reflexes_base') + num('reflexes_mod');
        max = (ref <= 5 ? 8 : ref <= 8 ? 9 : 10) + num('mod_actionpoints');
      }
      check(max >= 0, 'Check maximum AP.');
      return { key, max, current: num(key) };
    }
    function defenses(kind) {
      const letter = types[kind];
      let hpKey = 'hit_points-current',
        drKey = null,
        dt = 0;
      if (type === 'vehicle') {
        hpKey = 'av_hp';
        if (letter) dt = vehicle(letter);
      } else if (type === 'bestiary') {
        hpKey = prefix + 'hp';
        if (letter) {
          drKey = prefix + 'dr';
          dt = num(prefix + letter, group ? NaN : 0);
        }
      } else if (letter) {
        const equipped = [...attrs.keys()].filter(
          (k) => /^repeating_armors_[^_]+_equip_armor$/.test(k) && yes(k),
        );
        check(equipped.length <= 1, 'Equip only one armor set before applying damage.');
        if (equipped.length) {
          const row = equipped[0].slice(0, -'equip_armor'.length);
          drKey = row + 'dr-current';
          // Disabled Roll20 totals can be formula strings, so sum the actual row inputs.
          dt = num(row + 'damage_threshold_base-' + kind);
          for (const suffix of ['ua', '', 'pa', 'hlm', 'mod'])
            dt += num(row + 'damage_threshold_mod-' + kind + suffix);
        }
      }
      const hp = num(hpKey, NaN),
        dr = drKey ? num(drKey) : 0;
      check(hp >= 0 && dr >= 0, 'Check current HP and DR before applying damage.');
      return { hpKey, drKey, hp, dr, dt: Math.max(0, dt) };
    }
    function write(k, value) {
      const a = attrs.get(k);
      check(a !== null, 'Duplicate field: ' + k);
      if (a) a.setWithWorker({ current: String(value) });
      else createObj('attribute', { characterid: c.id, name: k, current: String(value) });
    }
    return {
      attrs,
      num,
      yes,
      read,
      prefix,
      type,
      group,
      id: c.id,
      name: c.get('name'),
      mode,
      ap,
      defenses,
      write,
    };
  }
  function reset(s, auto) {
    const a = s.ap();
    if (a.current !== a.max) s.write(a.key, a.max);
    refresh(s.id);
    if (!auto || a.current !== a.max) card(s.name + ' / ' + s.mode, 'AP ' + a.current + ' to ' + a.max);
  }
  function preview(id, args) {
    const [kind, raw, reduction = '0', hits = '1', misc = '0'] = args;
    check(
      Object.prototype.hasOwnProperty.call(types, kind) && args.length <= 5,
      'Use damage TYPE AMOUNT [DT reduction] [hits] [misc].',
    );
    const d = number(raw),
      r = number(reduction),
      h = number(hits),
      m = number(misc);
    check(
      d >= 0 && r >= 0 && h >= 1 && h <= 100 && m >= 0,
      'Use positive hit counts up to 100 and nonnegative amounts.',
    );
    const s = sheet(id),
      b = s.defenses(kind);
    const dt = Math.max(0, b.dt - r),
      damage = Math.max(0, d + m - dt) * h;
    return {
      id,
      args,
      character: s.id,
      name: s.name,
      mode: s.mode,
      b,
      dt,
      damage,
      hp: Math.max(0, b.hp - Math.max(0, damage - b.dr)),
      dr: Math.max(0, b.dr - damage),
    };
  }
  let serial = 0;
  function request(msg, id, args, source) {
    const p = preview(id, args),
      nonce = Date.now().toString(36) + '-' + ++serial;
    pending.delete(msg.playerid);
    if (p.hp !== p.b.hp || p.dr !== p.b.dr)
      pending.set(msg.playerid, { nonce, p, source, expires: Date.now() + 120000 });
    card(
      p.name + ' / ' + p.mode,
      args[0] +
        ' x ' +
        (args[3] || 1) +
        ', effective DT ' +
        p.dt +
        ' per hit. ' +
        (p.b.drKey ? 'DR ' + p.b.dr + ' to ' + p.dr + '. ' : '') +
        'HP ' +
        p.b.hp +
        ' to ' +
        p.hp +
        '.',
      pending.has(msg.playerid) ? button('Apply', 'apply ' + nonce) + button('Cancel', 'cancel ' + nonce) : '',
    );
  }
  function confirm(msg, cmd, key) {
    const q = pending.get(msg.playerid);
    check(q && q.nonce === key && q.expires > Date.now(), 'Preview unavailable. Request a new preview.');
    pending.delete(msg.playerid);
    if (cmd === 'cancel') return card('Cancelled', 'No damage applied.');
    const p = q.p;
    check(
      JSON.stringify(preview(p.id, p.args)) === JSON.stringify(p),
      'Target or defenses changed. Preview again.',
    );
    const s = sheet(p.id);
    if (q.source) {
      reserve(q.source, s.id, Number(p.args[3]), true);
    }
    if (p.dr !== p.b.dr) s.write(p.b.drKey, p.dr);
    if (p.hp !== p.b.hp) s.write(p.b.hpKey, p.hp);
    refresh(s.id);
    card(s.name, 'Applied ' + p.args[0] + '. HP ' + p.hp + (p.b.drKey ? ', DR ' + p.dr : ''));
  }
  function first(order) {
    try {
      const t = JSON.parse(order || '[]')[0];
      return t && t.id !== '-1' ? t.id : null;
    } catch (e) {
      return null;
    }
  }
  // Companion 0.5. Campaign tools. Only the GM dispatches these commands.
  function limits5(fields) {
    const tier = String(fields.action || fields.name || '')
      .trim()
      .toLowerCase()
      .match(/(?:^|[ _-])(duo|spray|shower|storm)$/);
    const k = tier ? tier[1] : ['storm', 'shower', 'spray', 'duo'].find((x) => fields[x] !== undefined);
    return { duo: 2, spray: 1, shower: 2, storm: 1 }[k] || 1;
  }
  function controls5() {
    return (
      button('Heal HP', 'heal hp ?{Amount|1}') +
      button('Repair DR', 'heal dr ?{Amount|1}') +
      button('Containers', 'bags') +
      button('Token automation', 'tokenauto') +
      button('Timers', 'timers') +
      button('Generator library', 'library')
    );
  }
  function cap5(s, b, dr) {
    if (!dr)
      return s.num(
        s.type === 'vehicle' ? 'av_hpmax' : s.type === 'player' ? 'hit_points-max' : s.prefix + 'hp_max',
        b.hp,
      );
    check(b.drKey, 'No equipped DR pool.');
    return s.type === 'bestiary'
      ? s.num(s.prefix + 'dr_max', b.dr)
      : ['base', 'ua', 'as', 'pa', 'hlm', 'mod'].reduce(
          (v, k) => v + s.num(b.drKey.slice(0, -10) + 'damage_threshold_' + k + '-dr'),
          0,
        );
  }
  function heal5(s, args) {
    const dr = args[0] === 'dr',
      n = number(args[1]),
      b = s.defenses('normal'),
      max = cap5(s, b, dr),
      old = dr ? b.dr : b.hp;
    check(n > 0 && ['hp', 'dr'].includes(args[0]) && max >= old, 'Check amount and maximum.');
    const next = Math.min(max, old + n);
    batch(({ set }) => set(s, dr ? b.drKey : b.hpKey, next));
    refresh(s.id);
    card(s.name, args[0].toUpperCase() + ' ' + old + ' to ' + next + ' / ' + max);
  }
  function all5(s) {
    if (s.type !== 'vehicle') return inventory(s);
    return [...s.attrs.keys()]
      .filter((k) => /^repeating_vcargo_[^_]+_cargo$/.test(k) && s.read(k))
      .map((k) => {
        const p = k.slice(0, -5);
        let fields = JSON.parse(s.read(p + 'ashdom_fields', '{}'));
        Object.assign(fields, {
          item_name: s.read(k),
          item_text: s.read(p + 'details', ''),
          'item_base-weight': s.read(p + 'weight', 0),
        });
        return {
          p,
          name: s.read(k),
          qty: s.num(p + 'qty', 1),
          data: Object.entries(fields).map(([key, v]) => [key, v, '']),
        };
      });
  }
  const values5 = (row) => Object.fromEntries(row.data.map(([k, v]) => [k, v]));
  const bag5 = (row) => String(values5(row).ashdom_container || '').trim();
  function equip5(s, row) {
    const p = values5(row).ashdom_link;
    if (!p || !/^repeating_(armors|weapons)_[a-z0-9-]+_$/.test(p)) return '';
    check(
      (s.read(p + 'weapon_name') || s.read(p + 'armorset_name')) === row.name,
      'Linked equipment changed. Check its name.',
    );
    check(!s.yes(p + 'equip_weapon') && !s.yes(p + 'equip_armor'), 'Unequip ' + row.name + ' first.');
    return p;
  }
  function equipment5(s, put, p, info) {
    if (!info || s.type === 'vehicle') return;
    check(
      ['weapons', 'armors'].includes(info[0]) && Object.keys(info[1]).every((k) => /^[a-zA-Z0-9_-]+$/.test(k)),
      'Invalid equipment data.',
    );
    const [section, fields] = info,
      q = rowKey(section);
    if (section === 'armors' && !Object.hasOwn(fields, 'equip_armor')) put(s.id, q + 'equip_armor', 0);
    for (const [k, v] of Object.entries(fields)) put(s.id, q + k, v);
    put(s.id, p + 'ashdom_link', q);
  }
  function equipmentData5(s, row) {
    const p = equip5(s, row);
    if (!p) return;
    const fields = {};
    for (const [k, a] of s.attrs) if (k.startsWith(p) && a) fields[a.get('name').slice(p.length)] = s.read(k);
    if (Object.keys(fields).length) return [p.split('_')[1], fields];
  }
  function cargo5(s, put, fields, n) {
    const q = rowKey('vcargo'),
      weight = Number(fields['item_base-weight'] || 0);
    check(Number.isFinite(weight) && weight >= 0, 'Invalid item weight.');
    for (const [k, v] of Object.entries({
      cargo: fields.item_name,
      weight,
      qty: n,
      subtotal: n * weight + ' lb',
      details: fields.item_text || '',
      ashdom_fields: JSON.stringify(fields),
    }))
      put(s.id, q + k, v);
  }
  function clear5(s, p) {
    if (p) for (const [k, a] of s.attrs) if (k.startsWith(p) && a) a.remove();
  }
  function move5(dst, t) {
    const src = sheet(t.id),
      rows = all5(src);
    check(src.id === t.owner && dst.id !== src.id, 'Select a different destination.');
    const moves = t.moves || [[t.row, t.n]];
    if (t.bag)
      check(JSON.stringify(pack5(rows, t.bag)) === JSON.stringify(moves), 'Container changed. Select again.');
    for (const [row, n] of moves) {
      check(
        n > 0 && n <= row.qty && JSON.stringify(rows.find((x) => x.p === row.p)) === JSON.stringify(row),
        'Source changed.',
      );
      if (n < row.qty)
        check(!equip5(src, row) && !values5(row).ashdom_stored, 'Split linked gear on the sheet first.');
    }
    batch(({ put, set }) => {
      for (const [row, n] of moves) {
        const fields = values5(row),
          gear = equipmentData5(src, row) || JSON.parse(fields.ashdom_stored || 'null');
        delete fields.ashdom_link;
        delete fields.ashdom_stored;
        fields.item_quantity = n;
        if (dst.type === 'vehicle') {
          if (gear) fields.ashdom_stored = JSON.stringify(gear);
          cargo5(dst, put, fields, n);
        } else {
          const p = rowKey('inventory');
          for (const [k, v] of Object.entries(fields)) if (/^[a-zA-Z0-9_-]+$/.test(k)) put(dst.id, p + k, v);
          equipment5(dst, put, p, gear);
        }
      }
      for (const [row, n] of moves)
        set(src, row.p + (src.type === 'vehicle' ? 'qty' : 'item_quantity'), row.qty - n);
    });
    for (const [row, n] of moves)
      if (n === row.qty) {
        clear5(src, equip5(src, row));
        clear5(src, row.p);
      }
    card('Transferred', moves.map(([row, n]) => n + ' x ' + row.name).join(', ') + ' to ' + dst.name);
  }
  function pack5(rows, name) {
    const moves = rows.filter((x) => bag5(x) === name && x.qty > 0).map((x) => [x, x.qty]);
    const bag = rows.find((x) => x.name === name && !bag5(x) && x.qty > 0);
    if (bag) moves.push([bag, 1]);
    return moves;
  }
  function bags5(s, id) {
    const rows = all5(s),
      bags = [...new Set(rows.map(bag5).filter(Boolean))];
    card(
      s.name,
      bags.length ? 'Select the destination token before clicking a container.' : 'No named containers.',
      bags
        .map((bag) =>
          button(safe(bag), 'give ' + issue({ kind: 'move', owner: s.id, id, bag, moves: pack5(rows, bag) })),
        )
        .join(''),
    );
  }
  function auto5(id) {
    const g = getObj('graphic', id);
    if (!g || !g.get('represents') || !['objects', 'gmlayer'].includes(g.get('layer'))) return;
    const s = sheet(id),
      cfg = settings(),
      opt = cfg.automatic5 || {};
    if (s.type === 'vehicle') return;
    const d = footprints[s.group ? s.read('ashdom_group_size') : s.read('character_size')];
    if (opt.size && d) {
      const page = getObj('page', g.get('_pageid')),
        v = 70 * d * (Number(page.get('snapping_increment')) || 1);
      g.set({ width: v, height: v });
    }
    const e = cfg.tokens[id];
    if (opt.radius && (!e?.radius || e.radius.auto)) {
      const perk = perks(s).sort((a, b) => b.feet - a.feet)[0];
      if (perk || e?.radius) {
        update(id, s, 'radius', perk?.p);
        if (perk) cfg.tokens[id].radius.auto = true;
      }
    }
  }
  function scan5(owner) {
    for (const g of findObjs({ _type: 'graphic', ...(owner ? { represents: owner } : {}) }))
      try {
        auto5(g.id);
      } catch (e) {
        log('Token skipped: ' + e.message);
      }
  }
  function toggle5(args) {
    const c = settings(),
      opt = c.automatic5 || (c.automatic5 = {});
    const key = args[0];
    if (['size', 'radius'].includes(key)) {
      opt[key] = args[1] === 'on';
      if (key === 'radius' && !opt.radius)
        for (const [id, v] of Object.entries(c.tokens))
          if (v.radius?.auto && getObj('graphic', id)) update(id, sheet(id), 'radius', null);
      if (opt[key]) scan5();
    }
    card(
      'Token automation',
      'Applies to linked map tokens in this game. Size changes persist. Largest perk uses free Aura 2.',
      ['size', 'radius']
        .map((k) => button(k + ' ' + (opt[k] ? 'off' : 'on'), 'tokenauto ' + k + ' ' + (opt[k] ? 'off' : 'on')))
        .join(''),
    );
  }
  function tick5(id, unit, n = 1) {
    const s = sheet(id),
      expired = [];
    batch(({ set }) => {
      for (const k of s.attrs.keys())
        if (/^repeating_effects_[^_]+_ax_unit$/.test(k) && s.read(k) === unit) {
          const p = k.slice(0, -7),
            v = Number(s.read(p + 'ax_left', 0));
          if (!Number.isSafeInteger(v)) continue;
          if (v <= 0) continue;
          set(s, p + 'ax_left', Math.max(0, v - n));
          if (v <= n) {
            set(s, p + 'ax_expiry', 'Expired');
            expired.push(s.read(p + 'effect_name-repeating', 'Effect'));
          }
        }
    });
    if (expired.length) card(s.name, 'Expired: ' + expired.join(', '));
  }
  function clock5() {
    const c = settings().clocks5 || {};
    for (const [owner, q] of Object.entries(c))
      try {
        if (!getObj('graphic', q.id) || token(q.id).id !== owner) {
          delete c[owner];
          continue;
        }
        if (q.minute) {
          const n = Math.floor((Date.now() - q.minute) / 60000);
          if (n > 0) {
            tick5(q.id, 'Minutes', n);
            q.minute += n * 60000;
          }
        }
      } catch (e) {
        log(e.message);
      }
  }
  function timers5(s, id, args) {
    const c = settings().clocks5 || (settings().clocks5 = {});
    if (args[0] === 'off') delete c[s.id];
    if (['rounds', 'both'].includes(args[0])) c[s.id] = { id, minute: args[0] === 'both' ? Date.now() : 0 };
    card(
      s.name,
      c[s.id] ? (c[s.id].minute ? 'Rounds and real minutes' : 'Rounds only') : 'Manual timers',
      button('Turn starts', 'timers rounds') +
        button('Turns + real minutes', 'timers both') +
        button('Manual', 'timers off'),
    );
  }
  function picture5(name, fallback) {
    const c = findObjs({ _type: 'character', name }),
      art = settings().pictures5?.[name] || (c.length === 1 && c[0].get('avatar'));
    return art && /\/images\//.test(art) ? art.replace(/\/(original|med|max)\./, '/thumb.') : fallback;
  }
  // Campaign records are opt-in. Keep indices stable for saved results.
  function library5(args, m) {
    const cfg = settings(),
      db = cfg.library5 || (cfg.library5 = []),
      [op, index, ...rest] = args;
    const pick = () => {
      const ids = selected(m);
      check(ids.length === 1, 'Select one linked token.');
      return sheet(ids[0]);
    };
    if (op === 'art') {
      const g = getObj('graphic', selected(m)[0]),
        name = args.slice(1).join(' ');
      check(
        g && creatures.some((c) => c.name === name) && /\/images\//.test(g.get('imgsrc')),
        'Select a library token and enter an exact Bestiary name.',
      );
      (cfg.pictures5 || (cfg.pictures5 = {}))[name] = g.get('imgsrc');
      return card(name, 'Token art assigned.');
    }
    if (op === 'sync') {
      load5();
      return card('Library', 'Campaign entries refreshed. Missing source rows are excluded.');
    }
    if (op === 'off' || op === 'on') {
      const d = db[number(index)];
      check(d, 'Unknown entry');
      d.disabled = op === 'off';
      load5();
    }
    if (op === 'item') {
      const s = pick();
      return card(
        s.name,
        'Choose a stack. Choose a matching type, location and store.',
        inventory(s)
          .map((row) =>
            button(
              safe(row.name),
              'library add ' +
                issue({ kind: 'source', owner: s.id, p: row.p }) +
                ' ?{Type|gear|consumable|ammunition|misc|weapon|armor|mod|robotPart} ?{Value|1} ?{Rarity|Common|Uncommon|Rare|Radical|Atomic} ?{Location|' +
                lists.loot[0].map((x, i) => x + ',' + i).join('|') +
                '} ?{Shop|' +
                lists.shop[0].map((x, i) => x + ',' + i).join('|') +
                '}',
            ),
          )
          .join(''),
      );
    }
    if (op === 'add' || op === 'npc') {
      const s = pick(),
        npc = op === 'npc',
        source = npc ? null : ticket(index, 'source');
      check(npc ? s.type === 'bestiary' : s.id === source.owner, 'Select the source token.');
      const row = npc ? null : inventory(s).find((x) => x.p === source.p);
      check(npc || row, 'Item missing.');
      const name = npc ? s.name : row.name;
      check(name && !['__proto__', 'prototype', 'constructor'].includes(name), 'Choose another name.');
      check(
        ![...stock, ...creatures].some((x) => x.name.toLowerCase() === name.toLowerCase()) &&
          !db.some((x) => x.name === name),
        'Choose a unique name.',
      );
      const [type, price, rarity, l, h] = rest;
      check(
        npc
          ? lists.encounter[0][number(index)]
          : ['weapon', 'armor', 'ammunition', 'mod', 'robotPart', 'gear', 'misc', 'consumable'].includes(
              type,
            ) &&
              Number.isFinite(+price) &&
              +price >= 0 &&
              loot.RARITIES.includes(rarity) &&
              lists.loot[0][number(l)] &&
              lists.shop[0][number(h)],
        'Invalid source options.',
      );
      db.push({
        name,
        npc,
        owner: s.id,
        p: row?.p,
        type,
        price: +price || 0,
        rarity,
        locations: npc ? [lists.encounter[0][index]] : [lists.loot[0][l], lists.shop[0][h]],
      });
      load5();
    }
    card(
      'Generator library',
      'Select a linked source token. Sync refreshes registered records. Keep the source sheets and stacks in your game.',
      button('Add item', 'library item') +
        button(
          'Add NPC',
          'library npc ?{Location|' + lists.encounter[0].map((x, i) => x + ',' + i).join('|') + '}',
        ) +
        button('Assign artwork', 'library art ?{Bestiary name}') +
        button('Sync', 'library sync') +
        db
          .map((x, i) =>
            button(
              safe(x.name) + (x.disabled ? ' enable' : ' disable'),
              'library ' + (x.disabled ? 'on ' : 'off ') + i,
            ),
          )
          .join(''),
    );
  }
  // Resolve sources again on startup. Disabled entries retain their saved indices.
  function load5() {
    let ni = 0, na = 0;
    localNPC5.clear();

    for (const d of settings().library5 || []) {
      const i = d.npc ? na++ : ni++,
        list = d.npc ? creatures : stock;
      try {
        const c = getObj('character', d.owner);
        check(c, 'Source unavailable');
        const attrs = findObjs({ _type: 'attribute', _characterid: d.owner }),
          fields = {};
        for (const a of attrs) fields[a.get('name').toLowerCase()] = a.get('current');
        if (d.npc) {
          const b = {},
            rows = {};
          for (const a of attrs) {
            const k = a.get('name'),
              v = a.get('current'),
              m = /^repeating_(weapons|armors|inventory|perks|augmentations)_([^_]+)_(.+)$/.exec(k);
            if (m) {
              const section = rows[m[1]] || (rows[m[1]] = {});
              (section[m[2]] || (section[m[2]] = {}))[m[3]] = v;
            } else if (
              /^(ashdom_npc_|mod-|character_size|character_body_type|ashdom_immune_rads|ashdom_sheet_type)|_base$/.test(
                k,
              )
            )
              b[k] = v;
          }
          b.ashdom_sheet_type = 'bestiary';
          b.character_size = b.character_size || 'Medium';
          b.ashdom_npc_tier = b.ashdom_npc_tier || '5<';
          b.ashdom_npc_hp_max = Number(b.ashdom_npc_hp_max || b.ashdom_npc_hp || 1);
          b.ashdom_npc_hp = b.ashdom_npc_hp_max;
          const tier = b.ashdom_npc_tier.replace(/\s/g, '');
          list[i] = {
            name: d.name,
            path: 'Campaign',
            uuid: String(i),
            campaign: true,
            disabled: d.disabled,
            customLocations: d.locations,
            system: {
              details: { size: b.character_size, level: +tier[0], defconQualifier: tier[1] },
              health: { hpMax: b.ashdom_npc_hp_max },
              perks: Object.values(rows.perks || {}).map((a) => ({ name: a['perk_name-repeating'] })),
            },
          };
          localNPC5.set(d.name, [b, Object.entries(rows).map(([k, v]) => [k, Object.values(v)])]);
        } else {
          check(fields[d.p + 'item_name'] === d.name, 'Source stack missing');
          const f = {};
          for (const [k, v] of Object.entries(fields))
            if (k.startsWith(d.p) && /^(item_|ashdom_category|ashdom_rarity)/.test(k.slice(d.p.length)))
              f[k.slice(d.p.length)] = v;
          f.ashdom_rarity = d.rarity;
          delete gear5[d.name];
          const link = String(fields[d.p + 'ashdom_link'] || '').toLowerCase();
          const section = /^repeating_(weapons|armors)_[a-z0-9-]+_$/.exec(link)?.[1];
          if (section && (fields[link + 'weapon_name'] || fields[link + 'armorset_name']) === d.name) {
            const data = {};
            for (const attr of attrs) {
              const key = attr.get('name');
              if (key.toLowerCase().startsWith(link)) data[key.slice(link.length)] = attr.get('current');
            }
            data[section === 'weapons' ? 'equip_weapon' : 'equip_armor'] = 0;
            gear5[d.name] = [section, data];
          }
          items4[i] = f;
          list[i] = {
            name: d.name,
            uuid: String(i),
            campaign: true,
            disabled: d.disabled,
            preferred: [],
            type: d.type,
            price: d.price,
            customLocations: d.locations,
            system: { category: f.ashdom_category || 'Gear', rarity: d.rarity },
          };
        }
      } catch (e) {
        list[i] = {
          ...(list[i] || { name: d.name, preferred: [], system: {}, campaign: true }),
          disabled: true,
        };
        log('Skipped ' + d.name + ' ' + e.message);
      }
    }
  }
  const localNPC5 = new Map();
  function start5() {
    if (!categories.includes('Campaign')) categories.push('Campaign');
    load5();
    for (const q of Object.values(settings().clocks5 || {})) if (q.minute) q.minute = Date.now();
    if (typeof setInterval === 'function') setInterval(clock5, 15000);
    const queue = {};
    function later(owner) {
      const o = settings().automatic5;
      if (!owner || (!o?.radius && !o?.size) || queue[owner]) return;
      queue[owner] = setTimeout(() => {
        delete queue[owner];
        scan5(owner);
      }, 500);
    }
    for (const ev of ['add:graphic', 'change:graphic:represents']) on(ev, (g) => later(g.get('represents')));
    for (const ev of ['change:attribute', 'add:attribute', 'destroy:attribute'])
      on(ev, (a) => {
        if (/character_size|group_size|group_active|ashdom_radius|appeal_|mod_personality/.test(a.get('name')))
          later(a.get('_characterid'));
      });
  }
  // Only registered campaign rows supply equipment.
  const gear5 = Object.create(null);

  function menu() {
    return (
      controls5() +
      button('Bars on', 'bars on') +
      button('Bars off', 'bars off') +
      button('Perk radius', 'radius') +
      button('Transfer', 'transfer')
    );
  }

  const schematicResult = (i, quantity = 1) => ({
    name: i.name + ' Schematic',
    quantity,
    uuid: i.uuid,
    schematic: true,
    rarity: i.system.rarity,
  });
  const loot = (() => {
    const RARITIES = ['Common', 'Uncommon', 'Rare', 'Radical', 'Atomic'];
    const AMOUNTS = { Scarce: '1d4', Low: '1d6+2', Average: '2d6+4', Plentiful: '3d6+8' };
    const TYPES = new Set(['weapon', 'consumable', 'armor', 'gear', 'misc', 'mod', 'robotPart', 'ammunition']);
    const DICE = {
      material: ['1d4', '1d6+2', '2d4+4', '2d6+8', '2d8+12'],
      ammo: ['1d10+5', '2d10+10', '3d10+20', '4d10+40', '5d10+85'],
      other: ['1d2', '1d2+1', '1d4+2', '2d4', '3d4'],
    };
    // These presets define eligible pools, not invented items or changes to compendium data.
    const LOCATIONS = {
      'Abandoned House': {
        types: ['gear', 'misc', 'literature', 'consumable'],
        exclude: ['Materials', 'Concoctions'],
      },
      'Auto Garage': {
        categories: ['Tools', 'Materials'],
        words: /battery|jerrycan|repair|fix|wrench|jack|motor|oil/i,
      },
      Bunker: {
        types: ['armor', 'ammunition'],
        categories: ['Cooked Food', 'Drinks'],
        words: /radio|geiger|flashlight|medical|gas mask|ration|water/i,
      },
      'Construction Site': {
        categories: ['Tools', 'Materials'],
        words: /helmet|rope|hammer|shovel|pickaxe|goggle|glove/i,
      },
      Farm: {
        categories: ['Tools', 'Cooked Food'],
        words: /seed|fertilizer|sickle|pitchfork|shovel|rope|saddle|hunting|shotgun/i,
      },
      'Gas Station': {
        categories: ['Drinks'],
        words: /jerrycan|lighter|matches|battery|oil|fuel|food|snack|map/i,
      },
      Hospital: {
        types: ['cybernetic', 'implant', 'literature'],
        categories: ['Chems'],
        words: /medical|syringe|bandage|brace|decon|surgical|antibiotic|first aid/i,
      },
      Junkyard: {
        types: ['robotPart', 'misc'],
        categories: ['Materials', 'Tools'],
        words: /scrap|battery|wire|cable|motor|circuit/i,
      },
      Library: { types: ['literature'], words: /paper|pen|pencil|book|magazine|map|glasses/i },
      'Military Base': {
        types: ['weapon', 'armor', 'ammunition', 'mod', 'cybernetic', 'implant', 'robotPart'],
        categories: ['Tools'],
        words: /medical|radio|binocular|canteen|ration|backpack/i,
      },
      Pharmacy: { categories: ['Chems'], words: /medical|syringe|bandage|antibiotic|first aid|medicine/i },
      'Police Station': {
        types: ['armor'],
        categories: ['Tools'],
        words: /pistol|revolver|shotgun|baton|handcuff|radio|flashlight|bullet|shell|holster|bandolier/i,
      },
      Prison: {
        types: ['armor'],
        categories: ['Cooked Food'],
        words: /baton|handcuff|knife|shank|padlock|key|uniform/i,
      },
      'Raider Camp': {
        types: ['weapon', 'armor', 'ammunition', 'mod', 'misc'],
        categories: ['Chems', 'Drinks', 'Cooked Food'],
        words: /tent|bedroll|camp|rope|backpack/i,
      },
      'Research Lab': {
        types: ['cybernetic', 'implant', 'robotPart', 'literature'],
        categories: ['Materials', 'Concoctions', 'Energy Weapons', 'Energy'],
        words: /analyzer|syringe|geiger|memory|circuit|battery/i,
      },
      School: {
        types: ['literature'],
        categories: ['Musical Instruments'],
        words: /backpack|paper|pen|pencil|scissor|glue|ruler|lunch/i,
      },
      'Subway Station': {
        categories: ['Tools'],
        words: /flashlight|lantern|battery|wire|cable|radio|map|ticket/i,
      },
      Supermarket: {
        categories: ['Drinks', 'Cooked Food'],
        words: /food|water|bottle|can opener|lighter|matches|bag|soap|clean|snack/i,
      },
      Warehouse: { types: ['gear', 'misc'], categories: ['Drinks', 'Cooked Food'] },
      Workshop: {
        types: ['mod', 'robotPart'],
        categories: ['Materials', 'Tools'],
        words: /battery|wire|cable|repair|fix|wrench|hammer|screwdriver/i,
      },
    };
    function eligible(item, maximum, location) {
      const rank = RARITIES.indexOf(item.system?.rarity),
        cap = RARITIES.indexOf(maximum),
        rule = LOCATIONS[location];
      if (!rule || cap < 0 || rank < 0 || rank > cap || !TYPES.has(item.type) || /\bcopy\b/i.test(item.name))
        return false;
      if (Array.isArray(item.customLocations)) return item.customLocations.includes(location);
      const category = item.system?.category;
      if (rule.exclude?.includes(category)) return false;
      return Boolean(
        rule.types?.includes(item.type) || rule.categories?.includes(category) || rule.words?.test(item.name),
      );
    }
    function quantityFormula(item, maximum) {
      const difference = RARITIES.indexOf(maximum) - RARITIES.indexOf(item.system?.rarity);
      if (difference < 0 || difference > 4 || !RARITIES.includes(item.system?.rarity))
        throw new Error('Invalid loot rarity');
      const category = item.system?.category;
      const kind =
        item.type === 'gear' && category === 'Materials'
          ? 'material'
          : (item.type === 'ammunition' && category !== 'Heavy') || (item.type === 'mod' && category === 'Ammo')
            ? 'ammo'
            : 'other';
      return DICE[kind][difference];
    }
    async function generateLoot(items, { rarity, amount, location, faction = '' }, roll) {
      if (!AMOUNTS[amount] || !LOCATIONS[location] || !RARITIES.includes(rarity))
        throw new Error('Choose valid loot parameters.');
      const pool = items.filter((item) => eligible(item, rarity, location));
      if (!pool.length)
        throw new Error('No eligible items at this location and rarity. Choose another combination.');
      const preferred = faction ? pool.filter((item) => item.factionPreferred) : [];
      const count = await roll(AMOUNTS[amount]);
      const results = [];
      for (let i = 0; i < count; i++) {
        const drawPool = preferred.length && (await roll('1d4')) === 1 ? preferred : pool;
        const item = drawPool[(await roll(`1d${drawPool.length}`)) - 1];
        if ((await roll('1d20')) === 1) {
          results.push(schematicResult(item));
          continue;
        }
        const formula = quantityFormula(item, rarity);
        results.push({
          uuid: item.uuid,
          name: item.name,
          img: item.img,
          rarity: item.system.rarity,
          quantity: await roll(formula),
          formula,
        });
      }
      return { results, count, poolSize: pool.length };
    }

    return { LOCATIONS, RARITIES, AMOUNTS, quantityFormula, generateLoot, eligible };
  })();
  const shops = (() => {
    const { RARITIES, AMOUNTS, quantityFormula } = loot;

    const SHOPS = {
      'Armor Merchant': { types: ['armor'], mods: ['Armor'] },
      'Caravan Trader': {
        types: ['ammunition'],
        categories: ['General', 'Drinks', 'Cooked Food', 'Melee Weapons', 'Archery'],
        words: /pistol|revolver|hunting rifle|ration/i,
      },
      'Chem Dealer': { categories: ['Chems', 'Concoctions'] },
      'Clothing & Protection Store': {
        categories: ['Under Armor', 'Helmets'],
        words: /goggle|glove|boot|rebreather|gas mask|hazmat|radiation suit/i,
      },
      'Electronics Dealer': {
        categories: ['Energy'],
        words:
          /radio|camera|film|battery|recharger|memory core|circuit|wire|cable|floppy|analyzer|geiger|electronic|sensor/i,
      },
      'Farm & Ranch Supply': {
        categories: ['Tools', 'Cooked Food'],
        words: /saddle|animal|rope|fishing|seed|fertilizer|shovel|pitchfork|sickle|water|camp/i,
      },
      'Food & Drink Vendor': {
        categories: ['Drinks', 'Cooked Food'],
        words: /canned food|ration|drinking water/i,
      },
      'General Store': {
        types: ['misc'],
        categories: ['General', 'Tools'],
        words: /food|water|bottle|matches|lighter/i,
      },
      'Guns & Ammo Shop': {
        types: ['ammunition'],
        categories: ['Guns', 'Energy Weapons'],
        mods: ['Gun', 'Energy', 'Ammo', 'Shared Mods'],
      },
      'Hardware Store': {
        categories: ['Tools', 'Materials'],
        words: /padlock|rope|lantern|flashlight|battery|repair|fix|jerrycan/i,
      },
      'Hunting & Fishing Store': {
        categories: ['Archery', 'Tools'],
        words: /hunting|fishing|trap|snare|bait|camp|rope|tent|binocular|compass|backpack|canteen|bow|shotgun/i,
      },
      'Medical Supply Store': {
        words:
          /medical|surgical|syringe|bandage|antibiotic|antidote|medicine|healing|first aid|decon|splint|painkiller|stimulant|inhaler|antivenom|herbal powder|pain relief|rad-out|rad cap|\bstim\b|^aid-/i,
      },
      'Melee & Archery Shop': {
        categories: ['Melee Weapons', 'Unarmed Weapons', 'Archery'],
        mods: ['Archery', 'Melee & Unarmed'],
      },
      'Military Surplus Store': {
        types: ['weapon', 'armor', 'ammunition'],
        words: /radio|binocular|canteen|ration|medical|backpack|parachute|holster|bandolier|gas mask/i,
      },
      'Raider Black Market': {
        types: ['weapon', 'armor', 'ammunition', 'mod'],
        categories: ['Chems', 'Concoctions'],
      },
      'Robot Parts Dealer': { types: ['robotPart'], words: /memory core|circuit|robot/i },
      'Salvage Dealer': { types: ['misc', 'robotPart'], categories: ['Materials', 'Tools'] },
      'Schematic Dealer': { schematics: true },
      'Scrap & Materials Trader': { categories: ['Materials'] },
      'Survival Outfitter': {
        categories: ['General', 'Tools'],
        words: /bow|crossbow|hunting|camp|rope|tent|backpack|canteen/i,
      },
      'Tool & Modification Shop': { types: ['mod'], categories: ['Tools'] },
    };
    const TYPES = new Set(['weapon', 'armor', 'consumable', 'gear', 'misc', 'mod', 'robotPart', 'ammunition']);
    function shopEligible(item, rarity, shop, includeFactionArmor = false) {
      if (
        !includeFactionArmor &&
        item.type === 'armor' &&
        String(item.system?.subcategory ?? '')
          .trim()
          .toLowerCase() === 'faction'
      )
        return false;
      const rule = SHOPS[shop],
        rank = RARITIES.indexOf(item.system?.rarity),
        max = RARITIES.indexOf(rarity);
      if (
        !rule ||
        rank < 0 ||
        max < rank ||
        !TYPES.has(item.type) ||
        /\bcopy\b/i.test(item.name) ||
        String(item.uuid ?? '').includes('.legendary-items.')
      )
        return false;
      if (rule.schematics) return true;
      if (Array.isArray(item.customLocations)) return item.customLocations.includes(shop);
      const category = item.system?.category;
      return Boolean(
        rule.types?.includes(item.type) ||
        (item.type === 'mod' ? rule.mods?.includes(category) : rule.categories?.includes(category)) ||
        rule.words?.test(item.name),
      );
    }
    function shopQuantityFormula(item, rarity) {
      return quantityFormula(item, rarity).replace(
        /(\d+)d(\d+)/,
        (_match, count, faces) => `${Number(count) + 1}d${faces}`,
      );
    }
    async function generateShop(
      items,
      { rarity, amount, location, includeFactionArmor = false, faction = '' },
      roll,
    ) {
      if (!RARITIES.includes(rarity) || !AMOUNTS[amount] || !SHOPS[location])
        throw Error('Choose valid shop parameters.');
      const pool = items.filter((i) =>
        shopEligible(i, rarity, location, includeFactionArmor || Boolean(faction && i.factionPreferred)),
      );
      if (!pool.length) throw Error('No matching stock for this shop and rarity.');
      const preferred = faction ? pool.filter((i) => i.factionPreferred) : [];
      const count = await roll(AMOUNTS[amount]),
        results = [];
      for (let i = 0; i < count; i++) {
        const drawPool = preferred.length && (await roll('1d4')) === 1 ? preferred : pool;
        const item = drawPool[(await roll(`1d${drawPool.length}`)) - 1],
          formula = shopQuantityFormula(item, rarity);
        const schematic = location === 'Schematic Dealer' || (await roll('1d20')) === 1;
        const quantity = schematic ? 1 : await roll(formula),
          previous = results.find((r) => r.uuid === item.uuid && Boolean(r.schematic) === schematic);
        if (previous) previous.quantity += quantity;
        else if (schematic) results.push(schematicResult(item, quantity));
        else
          results.push({
            uuid: item.uuid,
            name: item.name,
            img: item.img,
            rarity: item.system.rarity,
            quantity,
          });
      }
      return { results, count };
    }
    const SHOPPING_PENALTIES = { Uncommon: [-6, -4], Rare: [-10, -8], Radical: [-14, -12], Atomic: [-18, -16] };
    function shoppingChecks(
      items,
      { rarity, location, includeFactionArmor = false, faction = '' },
      random = Math.random,
      stockCount = 1,
    ) {
      const cap = RARITIES.indexOf(rarity);
      if (cap < 0 || !SHOPS[location]) throw Error('Choose valid shop parameters.');
      if (cap === RARITIES.length - 1) return [];
      const seen = new Set();
      const pool = items.filter((item) => {
        if (
          !shopEligible(
            item,
            RARITIES[cap + 1],
            location,
            includeFactionArmor || Boolean(faction && item.factionPreferred),
          ) ||
          RARITIES.indexOf(item.system.rarity) !== cap + 1 ||
          seen.has(item.uuid)
        )
          return false;
        seen.add(item.uuid);
        return true;
      });
      const limit = Math.min(pool.length, Math.max(1, Math.floor(stockCount / 4)));
      const results = [];
      for (let i = 0; i < limit; i++) {
        const preferred = faction ? pool.filter((item) => item.factionPreferred) : [];
        const drawPool = preferred.length && random() < 0.25 ? preferred : pool;
        const item = drawPool[Math.floor(random() * drawPool.length)];
        pool.splice(pool.indexOf(item), 1);
        const schematic = location === 'Schematic Dealer' || random() < 0.05;
        results.push({
          ...schematicResult(item),
          schematic,
          name: schematic ? `${item.name} Schematic` : item.name,
          penalty: SHOPPING_PENALTIES[item.system.rarity][0] + Math.floor(random() * 3),
        });
      }
      return results.sort((a, b) => a.name.localeCompare(b.name));
    }

    return { SHOPS, generateShop, shoppingChecks, shopEligible };
  })();
  const encounters = (() => {
    const structuredClone = (x) => JSON.parse(JSON.stringify(x));
    const GROUP_SIZES = {
      Small: { size: 'Medium', members: 5 },
      Medium: { size: 'Large', members: 4 },
      Large: { size: 'Huge', members: 3 },
    };
    function npcGroup(system) {
      const size = Object.keys(GROUP_SIZES).find(
        (key) =>
          key.toLowerCase() ===
          String(system.details?.size ?? '')
            .trim()
            .toLowerCase(),
      );
      const tier = Number(system.details?.level);
      const eligible = Boolean(size && [4, 5].includes(tier));
      const active = eligible && Boolean(system.settings?.groups);
      const spec = GROUP_SIZES[size];
      const number = (value) => Number(value) || 0;
      const multiplier = active ? spec.members - 1 : 1;
      const hpMax = number(system.health?.hpMax) * multiplier;
      const trBonus = active && number(system.health?.trMax) > 0 ? 2 : 0;
      return {
        eligible,
        active,
        members: spec?.members ?? 0,
        multiplier,
        size: active ? spec.size : system.details?.size,
        tier: active ? tier - 1 : tier,
        hpMax,
        hpCurrent: system.groupResources?.hpCurrent ?? number(system.health?.hpCurrent) * multiplier,
        trMax: number(system.health?.trMax) + trBonus,
        trCurrent: system.groupResources?.trCurrent ?? number(system.health?.trCurrent) + trBonus,
        drCurrent: system.groupResources?.drCurrent ?? number(system.armors?.[0]?.drDamage) * (active ? 2 : 1),
      };
    }

    const NPC_DEFCON_CHOICES = ['5 <', '5 -', '5 >', '4 <', '4 -', '4 >', '3', '2', '1'].map((value) => ({
      value,
      label: value,
    }));

    function npcDefconLabel(level, qualifier = '<') {
      const tier = Number(level);
      return [4, 5].includes(tier)
        ? `${tier} ${['<', '-', '>'].includes(qualifier) ? qualifier : '<'}`
        : String(tier);
    }

    const TIERS = ['5 <', '5 -', '5 >', '4 <', '4 -', '4 >', '3', '2', '1'];
    const SIZES = { Solo: '1', Small: '1d2+1', Large: '1d3+3', Huge: '1d2+6' };
    const COMPOSITIONS = ['Same creature', 'Related creatures', 'Leader with followers'];
    const LOCATIONS = Object.fromEntries(
      ['Any Location','Coast','Hospital','Military Base','Raider Camp','Research Lab','Ruined City','Settlement','Swamp','Wilderness']
        .map(name => [name, true])
    );
    function family(entry) {
      return entry.customFamily || entry.customLocations[0] || 'Campaign';
    }
    function hasBossPerk(entry) {
      const perks = [
        ...(entry.system?.perks ?? []),
        ...(Array.isArray(entry.items) ? entry.items.filter((i) => i?.type === 'perk') : []),
      ];
      return perks.some((p) => /^boss(?: perk)?$/i.test(String(p?.name ?? '').trim()));
    }
    function leaderCandidates(pool) {
      const bosses = pool.filter(hasBossPerk);
      if (bosses.length) return bosses;
      const highest = Math.max(...pool.map((e) => e.strength));
      return pool.filter((e) => e.strength === highest);
    }
    function candidate(entry, groups) {
      const system = structuredClone(entry.system);
      system.settings = { ...system.settings, groups: Boolean(groups) };
      const group = npcGroup(system);
      const tier = npcDefconLabel(group.tier, system.details?.defconQualifier);
      return {
        ...entry,
        group: group.active,
        tier,
        strength: TIERS.indexOf(tier),
        family: family(entry),
        name: group.active && !/\bGroup$/i.test(entry.name) ? entry.name + ' Group' : entry.name,
      };
    }
    function encounterPool(entries, selection) {
      const min = TIERS.indexOf(selection.weakest),
        max = TIERS.indexOf(selection.strongest);
      if (min < 0 || max < min) throw Error('Choose a strongest tier at least as strong as the weakest tier.');
      const location = LOCATIONS[selection.location];
      if (!location) throw Error('Choose a location.');
      return entries
        .filter((e) => !/unique characters|\bcopy\b/i.test(e.path + ' ' + e.name))
        .filter((e) => !selection.category || e.path === selection.category)
        .filter((e) =>
          Array.isArray(e.customLocations)
            ? selection.location === 'Any Location' || e.customLocations.includes(selection.location)
            : false,
        )
        .map((e) => candidate(e, selection.groups))
        .filter((e) => e.strength >= min && e.strength <= max);
    }
    function combineEncounterRows(rows) {
      const combined = [];
      for (const row of rows) {
        const existing = combined.find((r) => r.uuid === row.uuid && r.group === row.group);
        if (existing) {
          existing.quantity += row.quantity;
          existing.leader ||= row.leader;
        } else combined.push({ ...row });
      }
      return combined;
    }
    async function buildEncounter(entries, selection, roll) {
      const pool = encounterPool(entries, selection);
      if (!pool.length)
        throw Error('No matching Bestiary entries. Widen the tier range or change location/category.');
      if (!SIZES[selection.size] || !COMPOSITIONS.includes(selection.composition))
        throw Error('Choose a valid encounter size and composition.');
      const pick = async (list) => list[(await roll(`1d${list.length}`)) - 1];
      const count = await roll(SIZES[selection.size]);
      const anchor = await pick(
        selection.composition === 'Leader with followers' ? leaderCandidates(pool) : pool,
      );
      const related = pool.filter((e) => e.family === anchor.family);
      const rows = [];
      for (let i = 0; i < count; i++) {
        let entry = anchor;
        if (selection.composition === 'Related creatures') entry = await pick(related);
        if (selection.composition === 'Leader with followers') {
          const followers = related.filter((e) => e.uuid !== anchor.uuid && !hasBossPerk(e));
          const alternatives = related.filter((e) => e.uuid !== anchor.uuid);
          entry =
            i === 0
              ? anchor
              : await pick(followers.length ? followers : alternatives.length ? alternatives : related);
        }
        rows.push({
          ...entry,
          quantity: 1,
          leader: selection.composition === 'Leader with followers' && i === 0,
        });
      }
      return { rows: combineEncounterRows(rows), selection: { ...selection } };
    }

    return { TIERS, SIZES, COMPOSITIONS, LOCATIONS, buildEncounter, encounterPool };
  })();
  // Roll20 chat adapter. Keep all controls private, even when sharing results.
  const stock = [], creatures = [], categories = ['Any category', 'Campaign'];

  const lists = {
    loot: [Object.keys(loot.LOCATIONS), loot.RARITIES, Object.keys(loot.AMOUNTS)],
    shop: [Object.keys(shops.SHOPS), loot.RARITIES, Object.keys(loot.AMOUNTS)],
    encounter: [
      Object.keys(encounters.LOCATIONS),
      categories,
      encounters.TIERS,
      encounters.TIERS,
      Object.keys(encounters.SIZES),
      encounters.COMPOSITIONS,
      ['No', 'Yes'],
    ],
  };
  function genButton(kind) {
    const names =
      kind === 'encounter'
        ? ['Location', 'Category', 'Weakest DEFCON', 'Strongest DEFCON', 'Size', 'Composition', 'Groups']
        : [kind === 'shop' ? 'Shop type' : 'Location', 'Maximum rarity', 'Amount'];
    const q = lists[kind].map((list, i) => {
      if (list.length === 1) return '0';
      const options = list.map(
        (x, j) => x.replace(/&/g, 'and').replace(/,/g, ' ').replace('<', 'Low').replace('>', 'High') + ',' + j,
      );
      if (kind === 'encounter' && i === 3) options.reverse();
      return '?{' + names[i] + '|' + options.join('|') + '}';
    });
    return button(kind[0].toUpperCase() + kind.slice(1), kind + ' ' + q.join(' '));
  }
  function generatorMenu() {
    return (
      '<div style="margin-top:6px;border-top:1px solid #ffd700;padding-top:5px">' +
      ['loot', 'shop', 'encounter'].map(genButton).join('') +
      button('Saved', 'saved') +
      button('Pending trades', 'manage pending') +
      button('Library', 'library') +
      '</div>'
    );
  }
  function rollDice(f) {
    if (f === '1') return 1;
    const m = /^(\d+)d(\d+)(?:\+(\d+))?$/.exec(f);
    check(m && +m[2] > 0, 'Invalid generator dice.');
    let total = Number(m[3] || 0);
    for (let i = 0; i < +m[1]; i++) total += randomInteger(+m[2]);
    return total;
  }
  async function draw(kind, args) {
    const npc = kind === 'encounter';
    check((npc ? creatures : stock).some(x => !x.disabled), 'Select a linked token, then use !ashdom library and choose ' + (npc ? 'Add NPC.' : 'Add item.'));
    check(args.length === lists[kind].length, 'Choose all options.');
    const opts = lists[kind].map((list, i) => list[number(args[i])]);
    check(opts.every(Boolean), 'Choose a valid option.');
    const result = { kind, args, title: opts[0], subtitle: '', rows: [], checks: [] };
    if (kind === 'encounter') {
      const [location, cat, weakest, strongest, size, composition, g] = opts;
      const selection = {
        location,
        category: cat === categories[0] ? '' : cat,
        weakest,
        strongest,
        size,
        composition,
        groups: g === 'Yes',
      };
      const encounter = await encounters.buildEncounter(
        creatures.filter((x) => !x.disabled),
        selection,
        rollDice,
      );
      result.title = 'Encounter / ' + location;
      result.subtitle = [
        size,
        composition,
        cat,
        'DEFCON ' + weakest + ' to ' + strongest,
        g === 'Yes' ? 'Groups enabled' : '',
      ]
        .filter(Boolean)
        .join(' / ');
      for (const e of encounter.rows) {
        const size = e.system.details.size,
          members = e.group ? { Small: 5, Medium: 4, Large: 3 }[size] : 1;
        result.rows.push([
          e.quantity,
          e.name,
          (e.leader ? (e.quantity > 1 ? '1 Leader / ' : 'Leader / ') : '') +
            'DEFCON ' +
            e.tier +
            ' / ' +
            (e.group ? members + ' members / ' : '') +
            e.system.health.hpMax * (e.group ? members - 1 : 1) +
            ' HP',
          e.uuid,
        ]);
      }
    } else {
      const [location, rarity, amount] = opts;
      const sel = { location, rarity, amount };
      const pool = stock.filter((x) => !x.disabled);

      const shop = kind === 'shop';
      const batch = await (shop ? shops.generateShop : loot.generateLoot)(pool, sel, rollDice);
      result.title = (shop ? 'Shop' : 'Loot') + ' / ' + location;
      result.subtitle = [rarity, amount].join(' / ');
      for (const r of batch.results) {
        const info = stock[r.uuid],
          cost = Number(info.price);
        const tag =
          r.rarity +
          (shop && Number.isFinite(cost)
            ? ' / ' +
              cost * (r.schematic ? 0.25 : 1) +
              (cost * (r.schematic ? 0.25 : 1) === 1 ? ' coin each' : ' coins each')
            : '');
        const prior = result.rows.find((x) => x[3] === r.uuid && x[1] === r.name);
        if (prior) prior[0] += r.quantity;
        else result.rows.push([r.quantity, r.name, tag, r.uuid]);
      }
      if (shop)
        for (const r of shops.shoppingChecks(
          pool,
          sel,
          () => (randomInteger(100000) - 1) / 100000,
          batch.count,
        ))
          result.checks.push([r.penalty, r.name, stock[r.uuid].system.rarity, r.uuid]);
    }
    return result;
  }
  const items4 = [];
  function tradeRate(mode, percent = 0, profile = {}) {
    if (!['buy', 'sell'].includes(mode) || !Number.isFinite(Number(percent)) || Number(percent) < 0)
      throw Error('Enter a non-negative percentage adjustment.');
    const broken = String(profile.condition ?? 'Pristine').toLowerCase() === 'broken';
    const base = mode === 'sell' ? (broken ? 10 : 50) : profile.schematic ? 25 : broken ? 50 : 100;
    const maximum = mode === 'sell' ? (broken ? 100 : 200) : base;
    const requested = base + (mode === 'sell' ? 1 : -1) * Number(percent),
      rate = Math.max(10, Math.min(maximum, requested));
    return {
      base,
      rate,
      minimum: 10,
      maximum,
      limited: rate !== requested,
      condition: broken ? 'Broken' : 'Pristine',
      schematic: Boolean(profile.schematic),
    };
  }
  function tradePrice(value, quantity, mode, percent = 0, profile = {}) {
    if (!Number.isFinite(Number(value)) || Number(value) < 0 || !Number.isSafeInteger(quantity) || quantity < 1)
      throw Error('Enter a valid base value and positive whole quantity.');
    return Math.round(Number(value) * quantity * tradeRate(mode, percent, profile).rate) / 100;
  }

  // Result operations use temporary, versioned tickets. Never trust quantities sent by chat.
  function operations(r, key) {
    if (r.done) return '<div>Completed</div>';
    const b = (label, verb) => button(label, 'manage ' + verb + ' ' + key);
    if (r.kind === 'loot') return b('Divide loot', 'split');
    if (r.kind === 'encounter') return b('Deploy', 'place');
    const p = merchant(r);
    return (
      '<div>Funds ' +
      safe(p.funds ?? 'Unlimited') +
      ' ' +
      safe(p.currency) +
      '</div>' +
      b('Buy', 'buy') +
      b('Sell', 'sell') +
      b('Merchant', 'policy') +
      b('Open trade', 'open')
    );
  }
  function merchant(r) {
    return r.merchant || (r.merchant = { funds: null, currency: 'Coins', broken: true, types: 'all' });
  }
  function selected(m) {
    return (m.selected || []).filter((x) => x._type === 'graphic').map((x) => x._id);
  }
  function rowKey(section) {
    return (
      'repeating_' +
      section +
      '_-' +
      Array.from({ length: 19 }, () => randomInteger(36) - 1)
        .map((x) => x.toString(36))
        .join('') +
      '_'
    );
  }
  // Record inverse writes so failures can roll back partial inventory updates.
  function batch(fn) {
    const undo = [];
    const make = (type, props) => {
      const o = createObj(type, props);
      check(o, 'Could not create ' + type);
      undo.push(() => o.remove());
      return o;
    };
    function put(id, name, val, worker = false) {
      const a = make('attribute', { _characterid: id, name, current: worker ? '' : String(val) });
      if (worker) a.set({ current: String(val) });
      check(String(a.get('current')) === String(val), 'Write failed for ' + name);
      return a;
    }
    function set(s, k, v) {
      const a = s.attrs.get(k);
      check(a !== null, 'Duplicate field.');
      if (!a) return put(s.id, k, v, true);
      const old = a.get('current');
      undo.push(() => a.set({ current: old }));
      a.set({ current: String(v) });
      check(String(a.get('current')) === String(v), 'Update failed.');
    }
    function give(s, row, n) {
      const [, name, , id, condition] = row,
        i = items4[id],
        p = rowKey('inventory');
      const fields = { ...i, item_name: name, item_condition: condition || i.item_condition || 'pristine' };
      if (name !== stock[id].name)
        Object.assign(fields, {
          ashdom_category: 'Schematics',
          'item_base-weight': ((1 + loot.RARITIES.indexOf(stock[id].system.rarity)) * 5) / 100,
          item_text: 'Schematic for ' + stock[id].name + '. ' + (i.item_text || ''),
        });
      delete fields.item_quantity;
      for (const [k, v] of Object.entries(fields)) put(s.id, p + k, v);
      put(s.id, p + 'item_quantity', n, true);
      if (name === stock[id].name && Object.hasOwn(gear5, name)) equipment5(s, put, p, gear5[name]);
    }
    try {
      return fn({ make, put, set, give });
    } catch (e) {
      for (const f of undo.reverse())
        try {
          f();
        } catch (err) {
          log('ASHDOM rollback: ' + err.message);
        }
      throw e;
    }
  }
  function currentResult(t) {
    const r = t.result;
    check(
      r.rows.every((x) => !(r.kind === 'encounter' ? creatures : stock)[x[3]]?.disabled),
      'A source is disabled. Check your library.',
    );
    check(
      !r.retired && !r.done && (r.rev || 0) === (t.rev || 0),
      'Result changed or already completed. Reopen it.',
    );
    return r;
  }
  function splitView(t) {
    const r = currentResult(t),
      people = t.ids.map(sheet),
      k = issue({ ...t, kind: 'allocation' });
    let body = r.rows
      .map(
        ([q, name], i) =>
          '<div>' +
          safe(name) +
          ' x ' +
          q +
          ' ' +
          button(
            t.parts[i].join(' / '),
            'manage edit ' +
              k +
              ' ' +
              i +
              ' ?{Amounts in recipient order separated by spaces|' +
              t.parts[i].join(' ') +
              '}',
          ) +
          '</div>',
      )
      .join('');
    card(
      'Divide loot',
      people.map((x) => x.name).join(' / ') + '. Click a split to edit. Unassigned units remain.',
      body + button('Distribute', 'manage distribute ' + k),
    );
  }
  function wallet(s, p) {
    const names = [...s.attrs.keys()].filter(
      (k) =>
        /^repeating_currencies_[^_]+_currency_title$/.test(k) &&
        String(s.read(k)).trim().toLowerCase() === p.currency.toLowerCase(),
    );
    check(names.length < 2, 'Duplicate currency rows.');
    const legacy = p.currency.toLowerCase();
    const key = names.length
      ? names[0].replace(/title$/, 'amount')
      : ['coins', 'dollars'].includes(legacy) && s.attrs.has(legacy)
        ? legacy
        : null;
    const amount = Number(key ? s.read(key, 0) : 0);
    check(Number.isFinite(amount) && amount >= 0, 'Invalid currency balance.');
    return { key, amount };
  }
  function offers(s, r, mode) {
    if (mode === 'buy') return r.rows.map((row, i) => ({ row, i })).filter((x) => x.row[0] > 0);
    const p = merchant(r),
      out = [];
    for (const a of inventory(s)) {
      const id = stock.findIndex((x) => !x.disabled && (x.name === a.name || x.name + ' Schematic' === a.name));
      const condition = String(s.read(a.p + 'item_condition', 'pristine')).toLowerCase();
      if (
        id < 0 ||
        a.qty <= 0 ||
        (!p.broken && condition === 'broken') ||
        (p.types !== 'all' && !p.types.split(',').includes(stock[id].type.toLowerCase()))
      )
        continue;
      out.push({ row: [a.qty, a.name, '', id, condition], a });
    }
    return out;
  }
  function quote(s, r, mode, percent, picks) {
    const list = offers(s, r, mode),
      seen = new Set();
    return picks.map((x) => {
      const m = /^(\d+):(\d+)$/.exec(x);
      check(m, 'Use row:quantity pairs like 1:2 3:1.');
      const i = number(m[1]) - 1,
        n = number(m[2]),
        o = list[i];
      check(o && !seen.has(i) && n > 0 && n <= o.row[0], 'Invalid quantity or repeated row.');
      seen.add(i);
      if (o.a) {
        const link = equip5(s, o.a);
        check(!link || n === o.a.qty, 'Sell a linked equipment stack in full.');
      }
      const item = stock[o.row[3]],
        profile = { condition: o.row[4] || items4[o.row[3]].item_condition, schematic: item.name !== o.row[1] };
      const price = tradePrice(item.price, n, mode, percent, profile);
      return { ...o, n, price, rate: tradeRate(mode, percent, profile).rate };
    });
  }
  function total4(lines) {
    return Math.round(lines.reduce((v, x) => v + x.price, 0) * 100) / 100;
  }
  function order(m, r, id, mode, args) {
    check(['buy', 'sell'].includes(mode) && r.kind === 'shop' && !r.retired, 'Choose buy or sell.');
    const s = sheet(id),
      p = merchant(r),
      w = wallet(s, p),
      percent = Number(args[0]);
    check(
      s.type !== 'vehicle' && args.length > 1 && Number.isFinite(percent) && percent >= 0,
      'Choose an inventory, percentage and quantities.',
    );
    const lines = quote(s, r, mode, percent, args.slice(1)),
      total = total4(lines);
    const k = issue({
      kind: 'order',
      result: r,
      rev: r.rev,
      id,
      owner: s.id,
      mode,
      percent,
      picks: args.slice(1),
      lines,
      w,
      player: m.playerid,
    });
    reviewOrder(k, ticket(k, 'order'));
    receipt(
      m.playerid,
      'Awaiting GM approval',
      s.name + ' / ' + mode + ' / ' + total + ' ' + p.currency + '. No changes yet.',
    );
  }
  function receipt(pid, title, text) {
    try {
      const who = getObj('player', pid)?.get('_displayname');
      if (
        !who ||
        /["\r\n]/.test(who) ||
        findObjs({ _type: 'player' }).filter((x) => x.get('_displayname') === who).length !== 1
      )
        return;
      sendChat(
        'ASHDOM',
        '/w "' +
          who +
          '" <div style="background:#050505;color:white;padding:6px;border:1px solid gold"><b style="color:gold">' +
          safe(title) +
          '</b><div>' +
          safe(text) +
          '</div></div>',
        null,
        { noarchive: true },
      );
    } catch (e) {
      log('Private receipt unavailable');
    }
  }
  function reviewOrder(k, t) {
    const { mode, lines, result: r, w } = t,
      s = sheet(t.id),
      total = total4(lines),
      p = merchant(r);
    card(
      (mode === 'buy' ? 'Purchase' : 'Sale') + ' / ' + s.name,
      (r.label || r.title) +
        ' / ' +
        total +
        ' ' +
        p.currency +
        ' / Balance ' +
        w.amount +
        ' / Merchant ' +
        (p.funds ?? 'Unlimited'),
      lines
        .map((x) => '<div>' + safe(x.row[1]) + ' x ' + x.n + ' / ' + x.rate + '% / ' + x.price + '</div>')
        .join('') +
        button('Approve', 'manage approve ' + k) +
        button('Decline', 'manage decline ' + k),
    );
  }
  function allowed4(m, id) {
    const c = getObj('character', id),
      ids = c && String(c.get('controlledby')).split(',');
    return c && (playerIsGM(m) || ids.includes(m) || ids.includes('all'));
  }
  // Keep other approved-price requests open after a sale. Rebuild indices
  // from stable identities, never from the updated display order alone.
  function refreshOrders(r, completed) {
    for (const [k, t] of tickets) {
      if (t === completed || t.kind !== 'order' || t.result !== r || t.end < Date.now()) continue;
      try {
        const s = sheet(t.id),
          p = merchant(r),
          list = offers(s, r, t.mode);
        check(s.id === t.owner && allowed4(t.player, s.id), 'Actor changed.');
        const picks = t.lines.map((x) => {
          const i = list.findIndex((y) => (t.mode === 'sell' ? y.a.p === x.a.p : y.row === x.row));
          check(i >= 0, 'Stack removed.');
          return i + 1 + ':' + x.n;
        });
        const lines = quote(s, r, t.mode, t.percent, picks);
        check(
          lines.every(
            (x, i) =>
              x.price === t.lines[i].price && x.row[1] === t.lines[i].row[1] && x.rate === t.lines[i].rate,
          ),
          'Quote changed.',
        );
        const w = wallet(s, p);
        if (completed.owner !== s.id) check(JSON.stringify(w) === JSON.stringify(t.w), 'Wallet changed.');
        Object.assign(t, { picks, lines, w, rev: r.rev });
      } catch (e) {
        tickets.delete(k);
        receipt(t.player, 'Please resubmit', e.message);
      }
    }
  }
  function settle(t) {
    const r = currentResult(t),
      s = sheet(t.id),
      p = merchant(r),
      w = wallet(s, p),
      sell = t.mode === 'sell';
    check(s.id === t.owner && allowed4(t.player, s.id), 'Actor control changed.');
    const lines = quote(s, r, t.mode, t.percent, t.picks);
    check(
      JSON.stringify([lines, w]) === JSON.stringify([t.lines, t.w]),
      'Inventory or balance changed. Review again.',
    );
    const total = total4(lines),
      delta = sell ? total : -total,
      balance = Math.round((w.amount + delta) * 100) / 100,
      funds = p.funds === null ? null : Math.round((p.funds - delta) * 100) / 100;
    check(balance >= 0 && (funds === null || funds >= 0), 'Insufficient funds.');
    batch(({ give, put, set }) => {
      for (const x of lines)
        if (sell) set(s, x.a.p + 'item_quantity', x.a.qty - x.n);
        else give(s, x.row, x.n);
      if (w.key) set(s, w.key, balance);
      else {
        const prefix = rowKey('currencies');
        put(s.id, prefix + 'currency_title', p.currency);
        put(s.id, prefix + 'currency_amount', balance, true);
      }
    });
    p.funds = funds;
    r.rev = (r.rev || 0) + 1;
    for (const x of lines) {
      if (!sell) r.rows[x.i][0] -= x.n;
      else {
        const a = r.rows.find(
          (y) => y[3] == x.row[3] && y[1] === x.row[1] && (y[4] || 'pristine') === x.row[4],
        );
        if (a) a[0] += x.n;
        else
          r.rows.push([
            x.n,
            x.row[1],
            x.row[4] +
              ' / ' +
              tradePrice(stock[x.row[3]].price, 1, 'buy', 0, {
                condition: x.row[4],
                schematic: x.row[1] !== stock[x.row[3]].name,
              }) +
              ' each',
            String(x.row[3]),
            x.row[4],
          ]);
        if (x.n === x.a.qty) clear5(s, equip5(s, x.a));
        if (x.n === x.a.qty)
          for (const [key, attr] of s.attrs) if (key.startsWith(x.a.p) && attr) attr.remove();
      }
    }
    r.rows = r.rows.filter((x) => x[0] > 0);
    refreshOrders(r, t);
    receipt(
      t.player,
      'Trade approved',
      s.name + ' / ' + t.mode + ' / ' + total + ' ' + p.currency + ' / Balance ' + balance,
    );
    card(
      'Trade complete',
      s.name +
        ' / ' +
        t.mode +
        ' ' +
        total +
        ' / ' +
        balance +
        ' ' +
        p.currency +
        ' left. Merchant ' +
        (funds ?? 'Unlimited'),
    );
    displayGen(r, false, (settings().campaignSaves || []).find((x) => x.result === r)?.id);
  }
  // Expose only GM-opened shops. Player requests never write to a sheet.
  function market(m, [k, mode, ...args]) {
    const t = ticket(k, 'market'),
      r = t.result,
      ids = selected(m);
    check(!r.retired, 'Shop has closed.');
    check(ids.length === 1 && allowed4(m.playerid, token(ids[0]).id), 'Select one controlled token.');
    if (!args.length) return cart(m, r, ids[0], mode);
    order(m, r, ids[0], mode, args);
  }
  function cart(m, r, id, mode) {
    const s = sheet(id),
      p = merchant(r),
      w = wallet(s, p);
    check(mode === 'buy' || mode === 'sell', 'Select buy or sell.');
    const list = offers(s, r, mode);
    const text = list
      .map(
        ({ row }, i) =>
          '<div>' +
          (i + 1) +
          '. ' +
          safe(row[1]) +
          ' x ' +
          row[0] +
          ' / ' +
          tradePrice(stock[row[3]].price, 1, mode, 0, {
            condition: row[4] || items4[row[3]].item_condition,
            schematic: stock[row[3]].name !== row[1],
          }) +
          ' each</div>',
      )
      .join('');
    const k = issue({
      kind: 'cart',
      result: r,
      rev: r.rev,
      id,
      owner: s.id,
      player: m.playerid,
      mode,
      list: JSON.stringify(list),
    });
    const confirm = button(
      'Review cart',
      'market ' +
        k +
        ' ' +
        mode +
        ' ?{' +
        (mode === 'buy' ? 'Discount' : 'Selling increase') +
        ' percent|0} ?{Row:quantity separated by spaces|1:1}',
    );
    const title = s.name + ' / ' + mode + ' / ' + w.amount + ' ' + p.currency;
    if (playerIsGM(m.playerid))
      return card(
        title,
        list.length ? 'Enter row:quantity pairs such as 1:2 3:1.' : 'No eligible items.',
        text + (list.length ? confirm : ''),
      );
    const who = getObj('player', m.playerid).get('_displayname');
    check(
      who &&
        !/["\r\n]/.test(who) &&
        findObjs({ _type: 'player' }).filter((a) => a.get('_displayname') === who).length === 1,
      'Use a unique display name.',
    );
    sendChat(
      'ASHDOM',
      '/w "' +
        who +
        '" <div style="background:black;color:white;padding:6px;border:1px solid gold">' +
        safe(title) +
        (text || ' No items.') +
        (list.length ? confirm : '') +
        '</div>',
      null,
      { noarchive: true },
    );
  }
  function marketReview(m, [k, mode, ...args]) {
    if (!args.length) return market(m, [k, mode]);
    const t = ticket(k, 'cart'),
      r = currentResult(t),
      s = sheet(t.id);
    check(
      t.player === m.playerid &&
        t.mode === mode &&
        s.id === t.owner &&
        allowed4(m.playerid, s.id) &&
        t.list === JSON.stringify(offers(s, r, mode)),
      'Cart changed. Open again.',
    );
    order(m, r, t.id, mode, args);
    tickets.delete(k);
  }
  const footprints = { Small: 0.5, Medium: 1, Large: 2, Huge: 3, Gargantuan: 4 };

  function spawnPlan(r, anchor, layer) {
    const ref = getObj('graphic', anchor),
      page = ref && getObj('page', ref.get('_pageid'));
    check(page && ['gmlayer', 'objects'].includes(layer), 'Choose a map token to anchor deployment.');
    const unit = 70 * (Number(page.get('snapping_increment')) || 1),
      w = page.get('width') * 70,
      h = page.get('height') * 70;
    const occupied = findObjs({ _type: 'graphic', _pageid: page.id })
      .filter((o) => ['objects', 'gmlayer'].includes(o.get('layer')))
      .map((o) => [o.get('left'), o.get('top'), o.get('width'), o.get('height')]);
    const plan = [],
      cx = ref.get('left'),
      cy = ref.get('top');
    const img = String(ref.get('imgsrc')).replace(/\/(med|max|original)\./, '/thumb.');
    check(/\/images\//.test(img), 'Use a marker image from your Roll20 library.');
    for (const [count, title, detail, id] of r.rows) {
      const name = creatures[id].name,
        group = detail.includes(' members / '),
        b = localNPC5.get(name)?.[0];
      check(b && !creatures[id].disabled, 'NPC unavailable. Check Library and Sync.');
      const size = group
        ? { Small: 'Medium', Medium: 'Large', Large: 'Huge' }[b.character_size]
        : b.character_size;
      const d = unit * (footprints[size] || 1);
      for (let i = 0; i < count; i++) {
        let pos;
        for (let ring = 0; ring <= 32 && !pos; ring++)
          for (let a = -ring; a <= ring && !pos; a++)
            for (let j = -ring; j <= ring; j++) {
              if (Math.max(Math.abs(a), Math.abs(j)) !== ring) continue;
              const x = (Math.floor(cx / unit) + a) * unit + d / 2,
                y = (Math.floor(cy / unit) + j) * unit + d / 2;
              if (
                x < d / 2 ||
                y < d / 2 ||
                x + d / 2 > w ||
                y + d / 2 > h ||
                occupied.some(([l, t, u, v]) => Math.abs(l - x) < (d + u) / 2 && Math.abs(t - y) < (d + v) / 2)
              )
                continue;
              pos = [x, y, d, d];
              break;
            }
        check(pos, 'No clear space. Move the marker.');
        occupied.push(pos);
        plan.push({ name, title, group, size, pos, img: picture5(name, img), page: page.id, layer });
      }
    }
    return plan;
  }
  // Each placed token owns an independent sheet and HP pool.
  function deploy(plan) {
    return batch(({ make, put }) =>
      plan.map(({ name, title, group, size, pos, img, page, layer }) => {
        const local = localNPC5.get(name),
          [fields, rows] = local,
          base = { ...fields },
          c = make('character', { name: title, avatar: img });
        const b = (k) => Number(base['ashdom_npc_' + k] || 0),
          prefix = group ? 'ashdom_group_' : 'ashdom_npc_';
        if (group) {
          Object.assign(base, {
            ashdom_groups: 1,
            ashdom_group_active: 1,
            ashdom_group_original_name: name,
            ashdom_group_size: size,
            ashdom_group_tier: base.ashdom_npc_tier[0] === '5' ? '4 ' + base.ashdom_npc_tier.slice(-1) : '3',
            ashdom_group_ac: Math.ceil(b('ac') * 1.5),
          });
          for (const k of ['de', 'st', 'sq', 'wp', 'n', 'l', 'f', 'p', 'e'])
            base[prefix + k] = b(k) + (k === 'de' ? 1 : ['st', 'sq', 'wp'].includes(k) ? 2 : 5);
          for (const [k, v] of Object.entries({
            hp: b('hp_max') * { Small: 4, Medium: 3, Large: 2 }[base.character_size],
            dr: b('dr_max') * 2,
            tr: b('tr_max') ? b('tr_max') + 2 : 0,
            ap: b('ap') + 1,
          }))
            base[prefix + k] = base[prefix + k + '_max'] = v;
        }
        delete base.character_name;
        const attrs = {};
        for (const [k, v] of Object.entries(base)) attrs[k] = put(c.id, k, v);
        for (const [section, entries] of rows)
          for (const parts of entries) {
            const p = rowKey(section);
            for (const [k, v] of Object.entries(parts)) put(c.id, p + k, v);
          }
        const hp = attrs[prefix + 'hp'];
        hp.set({ max: base[prefix + 'hp_max'] });
        attrs.ashdom_sheet_type.set({ current: 'bestiary' });
        const g = make('graphic', {
          pageid: page,
          subtype: 'token',
          name: title,
          represents: c.id,
          imgsrc: img,
          layer,
          left: pos[0],
          top: pos[1],
          width: pos[2],
          height: pos[3],
          bar1_link: hp.id,
          bar1_value: base[prefix + 'hp'],
          bar1_max: base[prefix + 'hp_max'],
          showname: true,
        });
        check(g.get('represents') === c.id && g.get('imgsrc'), 'Token creation failed.');
        return [g.id, c.id];
      }),
    );
  }
  function manage(m, [verb, k, ...a]) {
    if (verb === 'pending') {
      let count = 0;
      for (const [key, order] of tickets) {
        if (order.kind !== 'order' || order.end < Date.now()) continue;
        try {
          currentResult(order);
          reviewOrder(key, order);
          count++;
        } catch (e) {
          tickets.delete(key);
        }
      }
      if (!count) card('Pending trades', 'No active requests.');
      return;
    }
    const type =
      { edit: 'allocation', distribute: 'allocation', approve: 'order', decline: 'order', deploy: 'placement' }[
        verb
      ] || 'result';
    const t = ticket(k, type),
      r = currentResult(t),
      ids = selected(m);
    if (verb === 'split' && r.kind === 'loot') {
      const people = ids.map(sheet);
      check(
        ids.length &&
          new Set(people.map((x) => x.id)).size === ids.length &&
          people.every((s) => s.type !== 'vehicle'),
        'Select different character or NPC tokens.',
      );
      let cursor = 0;
      const parts = r.rows.map(([n]) => {
        const v = ids.map(() => Math.floor(n / ids.length));
        for (let i = 0; i < n % ids.length; i++) v[cursor++ % ids.length]++;
        return v;
      });
      return splitView({ ids, owners: people.map((x) => x.id), result: r, rev: r.rev, parts });
    }
    if (verb === 'edit') {
      const i = number(a.shift()),
        v = a.map(number);
      check(
        r.rows[i] &&
          v.length === t.ids.length &&
          v.every((n) => n >= 0) &&
          v.reduce((x, y) => x + y, 0) <= r.rows[i][0],
        'Check recipient counts and total.',
      );
      tickets.delete(k);
      t.parts[i] = v;
      return splitView(t);
    }
    if (verb === 'distribute') {
      const people = t.ids.map(sheet);
      check(
        people.every((s, i) => s.id === t.owners[i]),
        'Recipient changed.',
      );
      batch(({ give }) =>
        t.parts.forEach((v, i) =>
          v.forEach((n, j) => {
            if (n) give(people[j], r.rows[i], n);
          }),
        ),
      );
      t.parts.forEach((v, i) => (r.rows[i][0] -= v.reduce((x, y) => x + y, 0)));
      r.rows = r.rows.filter((x) => x[0]);
      r.done = !r.rows.length;
      r.rev = (r.rev || 0) + 1;
      card(
        'Loot distributed',
        people.map((s, j) => s.name + ' x ' + t.parts.reduce((v, a) => v + a[j], 0)).join(' / '),
      );
      if (!r.done) displayGen(r);
      return;
    }
    if (verb === 'place' && r.kind === 'encounter') {
      check(ids.length === 1, 'Select one marker token. Its art will be used for the NPCs.');
      const layer = a[0] || 'gmlayer',
        plan = spawnPlan(r, ids[0], layer),
        key = issue({ kind: 'placement', result: r, anchor: ids[0], plan, layer });
      return card(
        'Deploy ' + plan.length + ' tokens',
        getObj('page', plan[0].page).get('name') +
          ' / ' +
          layer +
          ' / Uses marker art. Each NPC gets its own sheet.',
        button('Confirm deployment', 'manage deploy ' + key) +
          button('Change layer', 'manage place ' + k + ' ' + (layer === 'objects' ? 'gmlayer' : 'objects')),
      );
    }
    if (verb === 'deploy') {
      check(
        JSON.stringify(t.plan) === JSON.stringify(spawnPlan(r, t.anchor, t.layer)),
        'Map changed. Preview again.',
      );
      const created = deploy(t.plan);
      r.done = true;
      return card('Encounter deployed', created.length + ' NPCs / ' + t.layer);
    }
    check(r.kind === 'shop', 'Wrong generator.');
    if (verb === 'policy') {
      const p = merchant(r);
      if (!a.length)
        return card(
          'Merchant',
          'Use unlimited or an amount. Accepted types separated by commas without spaces. ' +
            Array.from(new Set(stock.map((x) => x.type))).join(', '),
          button(
            'Configure',
            'manage policy ' +
              k +
              ' ?{Funds|' +
              (p.funds ?? 'unlimited') +
              '} ?{Accept broken|Yes,yes|No,no} ?{Types|' +
              safe(p.types) +
              '} ?{Currency|' +
              safe(p.currency) +
              '}',
          ),
        );
      const funds = /^unlimited$/i.test(a[0]) ? null : Number(a[0]),
        types = a[2].toLowerCase(),
        currency = a.slice(3).join(' ');
      check(
        (funds === null || (Number.isFinite(funds) && funds >= 0)) &&
          /^[a-z0-9 ]{1,35}$/i.test(currency) &&
          (types === 'all' || types.split(',').every((x) => stock.some((y) => y.type.toLowerCase() === x))),
        'Check funds, currency and accepted types.',
      );
      Object.assign(p, {
        funds: funds === null ? null : Math.round(funds * 100) / 100,
        types,
        broken: a[1] === 'yes',
        currency,
      });
      r.rev = (r.rev || 0) + 1;
      return displayGen(r, false, (settings().campaignSaves || []).find((x) => x.result === r)?.id);
    }
    if (verb === 'open') {
      const key = issue({ kind: 'market', result: r, rev: r.rev });
      return sendChat(
        'ASHDOM',
        '<div style="background:black;color:gold;padding:6px">' +
          safe(r.label || r.title) +
          ' / Select your token. ' +
          button('Buy', 'market ' + key + ' buy') +
          button('Sell', 'market ' + key + ' sell') +
          '</div>',
      );
    }
    if (['buy', 'sell'].includes(verb)) {
      check(ids.length === 1, 'Select one linked token.');
      return cart(m, r, ids[0], verb);
    }
    if (verb === 'decline') {
      tickets.delete(k);
      receipt(t.player, 'Trade declined', (r.label || r.title) + ' / No changes made.');
      return card('Declined', 'No changes made.');
    }
    if (verb === 'approve') {
      settle(t);
      tickets.delete(k);
    }
  }

  function displayGen(result, publish = false, savedId = '') {
    const { kind, title, subtitle, rows, checks } = result;
    const line = ([qty, name, detail, id], isCheck) => {

      return (
        '<div style="border-top:1px solid #736316;padding:5px 0;line-height:1.35"><b style="color:#ffd700">' +
        (isCheck ? 'Check ' + qty : qty + ' x') +
        '</b> <strong style="color:white">' + safe(name) +
        '</strong><div style="color:#ffd700;font-size:11px">' +

        safe(detail) +
        '</div></div>'
      );
    };
    const body =
      rows.map((x) => line(x, false)).join('') +
      (checks.length
        ? '<div style="text-align:center;color:#ffd700;padding:5px"><b>SHOPPING CHECKS</b></div>' +
          checks.map((x) => line(x, true)).join('')
        : '');
    const label = result.label || title;
    if (publish)
      return sendChat(
        'ASHDOM',
        '<div style="background:#050505;color:white;border:1px solid #ffd700;border-radius:6px;padding:8px"><b style="color:#ffd700">' +
          safe(label) +
          '</b><div>' +
          safe(subtitle) +
          '</div>' +
          body +
          '</div>',
      );
    const key = issue({ kind: 'result', result, rev: result.rev });
    const controls =
      button(
        kind === 'shop' ? 'Restock' : 'Reroll',
        savedId && kind === 'shop' ? 'restore ' + savedId + ' restock' : kind + ' ' + result.args.join(' '),
      ) +
      button('Show in chat', 'show ' + key) +
      button('Save', 'save ' + key + ' ?{Name|' + kind + '}') +
      genButton(kind) +
      (savedId ? button('Remove saved', 'forget ' + savedId) : '');
    card(label, (result.label ? title + ' / ' : '') + subtitle, body + controls + operations(result, key));
  }
  async function handleGen(cmd, args) {
    const cfg = settings(),
      saved = cfg.campaignSaves || (cfg.campaignSaves = []),
      id = args[0];
    if (cmd === 'generators' || (lists[cmd] && args.length === 0))
      return card(
        'ASHDOM / Generators',
        'Choose a generator. Results stay private until you share them. Use Library to register your own items and NPCs.',
        generatorMenu(),
      );
    if (cmd === 'show') return displayGen(ticket(id, 'result').result, true);
    if (cmd === 'save') {
      const result = ticket(id, 'result').result,
        label = args.slice(1).join(' ').trim().slice(0, 55);
      check(label && saved.length < 30, 'Enter a name. Remove an older save if all 30 slots are full.');
      check(!saved.some((s) => s.result === result), 'Already saved.');
      saved.push({ id: Date.now().toString(36) + '-' + ++serial, result: Object.assign(result, { label }) });
      return card('Saved', label, button('Saved results', 'saved'));
    }
    if (cmd === 'saved')
      return card(
        'Saved generators',
        saved.length ? 'Choose a saved result.' : 'No saved results yet.',
        saved.map((x) => button(safe(x.result.label), 'restore ' + x.id)).join(''),
      );
    if (cmd === 'restore' || cmd === 'forget') {
      const i = saved.findIndex((x) => x.id === id);
      check(i >= 0, 'Save unavailable.');
      if (cmd === 'restore' && args[1] === 'restock' && saved[i].result.kind === 'shop') {
        const item = saved[i],
          next = await draw('shop', item.result.args);
        item.result.retired = true;
        item.result = { ...next, label: item.result.label, merchant: item.result.merchant };
        return displayGen(item.result, false, id);
      }
      if (cmd === 'restore') return displayGen(saved[i].result, false, id);
      saved[i].result.retired = true;
      saved.splice(i, 1);
      return card('Removed', 'Saved result removed.', button('Saved results', 'saved'));
    }
    return displayGen(
      await draw(
        cmd,
        args.map((x) => String(number(x))),
      ),
    );
  }

  // Short-lived action IDs keep sheet text out of executable chat links.
  const tickets = new Map();
  function issue(data) {
    const key = Date.now().toString(36) + '-' + ++serial;
    tickets.set(key, { ...data, end: Date.now() + 600000 });
    for (const [k, v] of tickets) if (v.end < Date.now() || tickets.size > 500) tickets.delete(k);
    return key;
  }
  function ticket(key, kind) {
    const v = tickets.get(key);
    check(v && v.end > Date.now() && v.kind === kind, 'Action expired. Open a new menu.');
    return v;
  }
  function attack(msg) {
    if (!['general', 'whisper'].includes(msg.type) || !['ashdomattack', 'default'].includes(msg.rolltemplate))
      return;
    const fields = {};
    String(msg.content).replace(/\{\{([^={}]+)=([\s\S]*?)\}\}/g, (_, k, v) => {
      fields[k.trim().toLowerCase()] = v.trim();
    });
    if (fields.dt === undefined) return;
    const raw = fields.damage || fields['damage per hit'],
      idx = /^\$\[\[(\d+)\]\]$/.exec(raw);
    if (!idx) return;
    const d = number(msg.inlinerolls[idx[1]].results.total);
    const type = (fields.damage_type || fields.type || '')
      .toLowerCase()
      .replace(/ damage$/, '')
      .trim();
    if (!Object.prototype.hasOwnProperty.call(types, type) || d < 0) return;
    const r = Math.abs(number(fields.dt || 0)),
      burst = fields['damage per hit'] || fields.damage_label === 'Damage Per Hit';
    const key = issue({ kind: 'attack', args: [type, d, r], used: {}, limit: burst ? limits5(fields) : 1 });
    card(
      fields.title || fields.name || 'Damage',
      d + ' ' + type + (burst ? ' per hit' : '') + ' / DT -' + r + '. Select the target.',
      button('Apply Damage', 'hit ' + key + (burst ? ' ?{Hits landed|1}' : ' 1') + ' ?{Extra per hit|0}'),
    );
  }
  function reserve(key, id, count, commit) {
    const t = ticket(key, 'attack'),
      used = t.used[id] || 0;
    check(count > 0 && used + count <= t.limit, 'Hit already applied or count exceeded.');
    if (commit) t.used[id] = used + count;
  }
  function inventory(s) {
    check(s.type !== 'vehicle', 'Choose a character or NPC inventory.');
    return [...s.attrs.keys()]
      .filter((k) => /^repeating_inventory_[^_]+_item_name$/.test(k) && s.read(k))
      .map((k) => {
        const p = k.slice(0, -9);
        const data = [...s.attrs]
          .filter(([key]) => key.startsWith(p))
          .map(([key, a]) => [a.get('name').slice(p.length), s.read(key), a.get('max') || ''])
          .sort((a, b) => a[0].localeCompare(b[0]));
        return { p, name: s.read(k), qty: s.num(p + 'item_quantity', 1), data };
      });
  }
  // Restore original token settings when a feature is disabled.
  function perks(s) {
    const keys = new Set();
    for (const k of s.attrs.keys())
      if (/^repeating_perks_[^_]+_ashdom_radius/.test(k)) keys.add(k.split('_').slice(0, 3).join('_') + '_');
    return [...keys]
      .map((p) => ({
        p,
        name: s.read(p + 'perk_name-repeating', 'Perk'),
        feet: s.yes(p + 'ashdom_radius_use_pl')
          ? (s.num('appeal_base') + s.num('appeal_mod')) * 10 + s.num('mod_personality')
          : s.num(p + 'ashdom_radius'),
      }))
      .filter((x) => x.feet > 0);
  }
  function update(id, s, kind, value) {
    const t = getObj('graphic', id),
      store = settings().tokens;
    const entry = store[id] || (store[id] = { owner: s.id });
    check(entry.owner === s.id, 'Linked character changed. Reconnect this token.');
    const old = entry[kind];
    if (!value) {
      if (old) {
        t.set(old.before);
        delete entry[kind];
      }
      if (!entry.bars && !entry.radius) delete store[id];
      return;
    }
    const changes = {};
    if (kind === 'bars') {
      const b = s.defenses('normal'),
        a = s.ap();
      const max = cap5(s, b, false);
      const dr = b.drKey ? cap5(s, b, true) : 0;
      [
        [b.hp, max],
        [b.dr, dr],
        [a.current, a.max],
      ].forEach(([current, limit], index) => {
        const key = 'bar' + (index + 1);
        check(!t.get(key + '_link'), 'Unlink existing token bars before enabling sync.');
        changes[key + '_value'] = index === 1 && !current && !limit ? '' : String(current);
        changes[key + '_max'] = limit > 0 ? String(limit) : '';
        changes['showplayers_' + key] = false;
        changes['playersedit_' + key] = true;
      });
    } else {
      const perk = perks(s).find((x) => x.p === value);
      if (!perk) return update(id, s, kind, null);
      const key = 'aura2';
      check(old || !Number(t.get(key + '_radius')), 'Aura 2 is occupied.');
      changes.aura2_radius = String(perk.feet);
      changes.aura2_color = '#ffd700';
      changes.aura2_square = false;
      changes.showplayers_aura2 = false;
      changes.playersedit_aura2 = true;
    }
    const before = {};
    for (const k in changes) before[k] = t.get(k);
    t.set(changes);
    entry[kind] = { value, before: old ? old.before : before };
  }
  function refresh(owner) {
    for (const [id, e] of Object.entries(settings().tokens)) {
      if (owner && owner !== e.owner) continue;
      try {
        const t = getObj('graphic', id);
        if (!t || t.get('represents') !== e.owner) {
          delete settings().tokens[id];
          continue;
        }
        const s = sheet(id);
        for (const k of ['bars', 'radius']) if (e[k]) update(id, s, k, e[k].value);
      } catch (err) {
        log('ASHDOM sync skipped ' + err.message);
      }
    }
  }
  function init() {
    settings().tokens = settings().tokens || {};
    const timers = {};
    for (const ev of ['add', 'change', 'destroy'])
      on(ev + ':attribute', (obj) => {
        const id = obj.get('_characterid');
        if (!Object.values(settings().tokens).some((x) => x.owner === id) || timers[id]) return;
        timers[id] = setTimeout(() => {
          delete timers[id];
          refresh(id);
        }, 250);
      });
    on('destroy:graphic', (t) => {
      delete settings().tokens[t.id];
    });
    on('change:graphic:represents', (t) => {
      const e = settings().tokens[t.id];
      if (!e) return;
      delete settings().tokens[t.id];
      for (const k of ['bars', 'radius']) if (e[k]) t.set(e[k].before);
    });
    refresh();
  }
  function extra(cmd, args, msg, id, s) {
    const key = args[0];
    if (cmd === 'hit') {
      const t = ticket(key, 'attack');
      reserve(key, s.id, number(args[1]), false);
      request(msg, id, [...t.args, args[1], args[2] || 0], key);
    } else if (cmd === 'bars') {
      check(['on', 'off'].includes(key), 'Use bars on or off.');
      update(id, s, cmd, key === 'on');
      card(s.name, 'HP / DR / AP bars ' + key);
    } else if (cmd === 'radius') {
      const list = perks(s);
      if (!key)
        card(
          s.name,
          list.length ? 'Choose a radius in feet.' : 'No perk radius set.',
          list.map((x) => button(safe(x.name) + ' ' + x.feet + ' ft', 'radius ' + x.p)).join('') +
            button('Off', 'radius off'),
        );
      else {
        check(key === 'off' || list.some((x) => x.p === key), 'Choose a current perk.');
        update(id, s, cmd, key === 'off' ? null : key);
        card(s.name, key === 'off' ? 'Radius off' : 'Radius ' + list.find((x) => x.p === key).feet + ' ft');
      }
    } else if (cmd === 'transfer') {
      const rows = all5(s).filter((x) => x.qty > 0);
      card(
        s.name,
        rows.length ? 'Choose a stack.' : 'No items.',
        rows
          .map((row) =>
            button(
              safe(row.name) + ' x ' + row.qty,
              'take ' + issue({ kind: 'row', owner: s.id, id, row }) + ' ?{Quantity|1}',
            ),
          )
          .join(''),
      );
    } else if (cmd === 'take') {
      const t = ticket(key, 'row'),
        n = number(args[1]);
      check(t.owner === s.id && n > 0 && n <= t.row.qty, 'Select the source and a valid quantity.');
      card(
        t.row.name + ' x ' + n,
        'Select the destination token.',
        button('Transfer here', 'give ' + issue({ ...t, kind: 'move', n })),
      );
    } else if (cmd === 'give') {
      const t = ticket(key, 'move');
      tickets.delete(key);
      move5(s, t);
    } else return false;
    return true;
  }

  on('ready', () => {
    if (!state.ASHDOMCompanion) state.ASHDOMCompanion = { auto: [] };
    on('change:campaign:turnorder', (campaign, prev) => {
      const id = first(campaign.get('turnorder'));
      if (!id || id === first(prev.turnorder) || !campaign.get('initiativepage')) return;
      const t = getObj('graphic', id);
      if (t && settings().clocks5?.[t.get('represents')]?.id === id)
        try {
          tick5(id, 'Rounds');
        } catch (e) {
          log(e.message);
        }
      if (!t || !settings().auto.includes(t.get('represents'))) return;
      try {
        reset(sheet(id), true);
      } catch (e) {
        card('AP reset skipped', e.message);
      }
    });
    init();
    start5();
    function command(msg) {
      if (msg.type !== 'api') {
        try {
          attack(msg);
        } catch (e) {
          log(e.message);
        }
        return;
      }
      if (msg.type !== 'api' || !/^!ashdom(?:\s|$)/i.test(msg.content)) return;
      try {
        const [, verb = 'help', ...args] = msg.content.trim().split(/\s+/),
          cmd = verb.toLowerCase();
        if (cmd === 'market') return marketReview(msg, args);
        if (!playerIsGM(msg.playerid)) return;
        if (cmd === 'library') return library5(args, msg);
        if (cmd === 'tokenauto') return toggle5(args);
        if (cmd === 'manage') return manage(msg, args);
        if (cmd === 'help')
          return card(
            'ASHDOM Companion 0.5.1',
            'Select one linked token. Damage uses a preview. Automatic resets start off.',
            button('Status', 'status') +
              button('Reset AP', 'reset') +
              button(
                'Damage',
                'damage ?{Type|normal|laser|fire|plasma|explosion|poison|true} ?{Damage per hit|0} ?{DT reduction|0} ?{Hits|1} ?{Extra per hit|0}',
              ) +
              button('Auto on', 'auto on') +
              button('Auto off', 'auto off') +
              menu() +
              generatorMenu(),
          );
        if (
          ['loot', 'shop', 'encounter', 'generators', 'show', 'save', 'saved', 'forget', 'restore'].includes(
            cmd,
          )
        )
          return handleGen(cmd, args).catch((e) => card('ASHDOM', e.message, generatorMenu()));
        if (cmd === 'apply' || cmd === 'cancel') return confirm(msg, cmd, args[0]);
        check(
          msg.selected && msg.selected.length === 1 && msg.selected[0]._type === 'graphic',
          'Select one linked token.',
        );
        const id = msg.selected[0]._id,
          s = sheet(id),
          cfg = settings();
        if (cmd === 'heal') return heal5(s, args);
        if (cmd === 'bags') return bags5(s, id);
        if (cmd === 'timers') return timers5(s, id, args);
        if (extra(cmd, args, msg, id, s)) return;
        if (cmd === 'damage')
          return request(
            msg,
            id,
            args.map((x) => x.toLowerCase()),
          );
        if (cmd === 'reset') return reset(s, false);
        if (cmd === 'auto') {
          check(['on', 'off'].includes(args[0]), 'Use auto on or auto off.');
          cfg.auto = cfg.auto.filter((x) => x !== s.id);
          if (args[0] === 'on') cfg.auto.push(s.id);
          return card(s.name, 'Automatic AP reset ' + args[0] + ' for this character.');
        }
        check(cmd === 'status', 'Use !ashdom for help.');
        const a = s.ap(),
          b = s.defenses('normal');
        card(
          s.name + ' / ' + s.mode,
          'HP ' +
            b.hp +
            (b.drKey ? ', DR ' + b.dr : '') +
            ', AP ' +
            a.current +
            '/' +
            a.max +
            '. Auto AP ' +
            (cfg.auto.includes(s.id) ? 'on' : 'off'),
        );
      } catch (e) {
        card('ASHDOM', e.message);
      }
    }
    on('chat:message', command);
    log('ASHDOM Companion 0.5.1 ready');
  });
})();
