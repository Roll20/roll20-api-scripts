// Effects Kit — visual and sound effects for attacks and spells on Roll20 maps
// Paste into any game's Mod Scripts, then type in chat (GM):  !fx install
// Ranged attacks and spells fly from the attacker to the target and explode on impact; a miss flies on and explodes
// on a wall behind the target, or fizzles at the end of its range. Melee hits burst on the target. Sounds come from
// tracks in the game's Jukebox with set names (see !fx). Works with the GM Kit (monsters), Core Kit (weapons) and
// Spell Kit (spells) through one extra line on their cards; without this kit those lines do nothing.
// The kit keeps its own particle effects as custom FX named "Effects Kit …" (made the first time each is needed).
// Version 1.0.0
//
// Your own effects: in another script of the same game, at its top level (not inside on('ready')), set
//   var KitHooks = KitHooks || {}; KitHooks.fxData = { looks: { fire: { colour: [255, 120, 0], impact: 'explode-fire', sound: 'fire' } } };
// Each look replaces or adds the kit's look with the same key.
//
// This work includes material from the System Reference Document 5.2 ("SRD 5.2") by Wizards of
// the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2 is licensed under the
// Creative Commons Attribution 4.0 International License, available at
// https://creativecommons.org/licenses/by/4.0/legalcode.
// All effect definitions in this kit are the kit's own.

var KitHooks = KitHooks || {}; // shared by the kits
on('ready', function () {
  'use strict';
  // ---------------- Helpers ----------------
  function st() {
    state.EffectsKit = state.EffectsKit || {};
    var s = state.EffectsKit;
    if (s.on === undefined) s.on = true;
    if (s.sound === undefined) s.sound = true;
    s.speed = s.speed || 'normal';
    if (s.vol === undefined) s.vol = 60;
    return s;
  }
  function gm(text) { sendChat('Effects Kit', '/w gm ' + text, null, { noarchive: true }); }
  function card(title, fields) { return '&{template:default} {{name=' + title + '}} ' + fields.map(function (f) { return '{{' + f[0] + '=' + f[1] + '}}'; }).join(' '); }
  function later(ms, fn) { setTimeout(function () { try { fn(); } catch (e) { log('Effects Kit: ' + e); } }, Math.max(0, Math.round(ms))); }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  // ---------------- Looks (the kit's own) ----------------
  // colour: flight orb colour [r, g, b]; impact: built-in Roll20 effect or 'custom'; area: effect for big areas; sound: Jukebox track key.
  var LOOKS = {
    fire: { colour: [255, 110, 20], impact: 'explode-fire', small: 'burst-fire', breath: 'breath-fire', beam: 'beam-fire', sound: 'fire', orb: 22 },
    cold: { colour: [150, 220, 255], impact: 'burst-frost', small: 'burst-frost', breath: 'breath-frost', beam: 'beam-frost', sound: 'cold', orb: 16 },
    lightning: { colour: [200, 230, 255], impact: 'custom', small: 'custom', breath: 'beam-holy', beam: 'beam-holy', sound: 'lightning', orb: 10, zigzag: true, fast: 3 },
    thunder: { colour: [200, 200, 210], impact: 'nova-smoke', small: 'burst-smoke', breath: 'breath-smoke', beam: 'beam-smoke', sound: 'thunder', orb: 18 },
    acid: { colour: [120, 255, 60], impact: 'splatter-acid', small: 'burst-acid', breath: 'breath-acid', beam: 'beam-acid', sound: 'acid', orb: 16 },
    poison: { colour: [90, 200, 60], impact: 'bubbling-slime', small: 'burst-slime', breath: 'breath-slime', beam: 'beam-slime', sound: 'poison', orb: 16 },
    necrotic: { colour: [90, 40, 110], impact: 'burst-death', small: 'burst-death', breath: 'breath-death', beam: 'beam-death', sound: 'necrotic', orb: 18 },
    radiant: { colour: [255, 240, 170], impact: 'nova-holy', small: 'burst-holy', breath: 'breath-holy', beam: 'beam-holy', sound: 'radiant', orb: 18, pillar: true },
    force: { colour: [170, 90, 255], impact: 'burst-magic', small: 'burst-magic', breath: 'breath-magic', beam: 'beam-magic', sound: 'force', orb: 16 },
    psychic: { colour: [255, 120, 220], impact: 'burst-charm', small: 'burst-charm', breath: 'breath-charm', beam: 'beam-charm', sound: 'psychic', orb: 14 },
    piercing: { colour: [255, 225, 160], impact: 'custom', small: 'custom', sound: 'arrow', meleeSound: 'melee', orb: 6, weapon: true },
    slashing: { colour: [235, 240, 255], impact: 'custom', small: 'custom', sound: 'arrow', meleeSound: 'melee', orb: 6, weapon: true },
    bludgeoning: { colour: [255, 205, 140], impact: 'custom', small: 'custom', sound: 'arrow', meleeSound: 'melee', orb: 8, weapon: true },
    heal: { colour: [255, 220, 120], impact: 'glow-holy', small: 'glow-holy', sound: 'heal', orb: 14 }
  };
  var X = KitHooks.fxData || {};
  Object.keys(X.looks || {}).forEach(function (k) { LOOKS[k] = X.looks[k]; });
  function look(type) { var t = String(type || '').toLowerCase().replace(/[^a-z]/g, ''); return LOOKS[t] || LOOKS.force; }

  // Jukebox track names the kit plays: fx-<key>-travel while something flies, fx-<key>-hit on impact.
  var SOUNDS = ['fire', 'cold', 'lightning', 'thunder', 'acid', 'poison', 'necrotic', 'radiant', 'force', 'psychic', 'arrow', 'melee', 'heal', 'miss'];
  function trackNames() { var o = []; SOUNDS.forEach(function (k) { if (k !== 'melee' && k !== 'heal' && k !== 'thunder' && k !== 'miss') o.push('fx-' + k + '-travel'); o.push('fx-' + k + '-hit'); }); return o; }
  function track(name) { var n = name.toLowerCase(); return findObjs({ _type: 'jukeboxtrack' }).filter(function (t) { return String(t.get('title')).toLowerCase() === n; })[0]; }
  // Each track's own Jukebox slider sets its level; the kit's volume scales it (slider 80 at volume 50 plays at 40).
  // The kit remembers the slider (state lev[id]) and puts it back after the sound, so a slider the GM moves is kept.
  var RESTORE = 4000;
  function trackVol(t) {
    var s = st(), id = t.id, cur = Math.round(+t.get('volume') || 0), r;
    s.lev = s.lev || {};
    r = s.lev[id];
    if (!r || cur !== r.set) r = s.lev[id] = { base: cur, set: cur };
    r.set = Math.round(r.base * s.vol / 100);
    return r;
  }
  function sound(name) {
    if (!st().sound) return;
    var t = track(name);
    if (!t) return;
    var r = trackVol(t), v = r.set;
    t.set({ playing: false, softstop: false });
    later(30, function () { t.set({ playing: true, softstop: false, loop: false, volume: v }); });
    later(RESTORE, function () { if (Math.round(+t.get('volume')) === r.set && r.set !== r.base) { t.set('volume', r.base); r.set = r.base; } });
  }
  function stopSound(name) { var t = track(name); if (t && t.get('playing')) t.set({ playing: false, softstop: false }); }

  // ---------------- Geometry ----------------
  function pxPerFt(page) { var inc = +page.get('snapping_increment') || 1, sc = +page.get('scale_number') || 5; return 70 * inc / sc; }
  function cellPx(page) { return 70 * (+page.get('snapping_increment') || 1); }
  // Segment a-b against c-d: returns t along a-b (0..1) or null.
  function segHit(a, b, c, d) {
    var r = { x: b.x - a.x, y: b.y - a.y }, s = { x: d.x - c.x, y: d.y - c.y }, den = r.x * s.y - r.y * s.x;
    if (Math.abs(den) < 1e-9) return null;
    var t = ((c.x - a.x) * s.y - (c.y - a.y) * s.x) / den, u = ((c.x - a.x) * r.y - (c.y - a.y) * r.x) / den;
    return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? t : null;
  }
  function rot(px, py, cx, cy, deg) { if (!deg) return { x: px, y: py }; var a = deg * Math.PI / 180, dx = px - cx, dy = py - cy; return { x: cx + dx * Math.cos(a) - dy * Math.sin(a), y: cy + dx * Math.sin(a) + dy * Math.cos(a) }; }
  // Wall segments on a page, from older path walls and newer pathv2 walls.
  function wallsOn(pageid) {
    var out = [];
    findObjs({ _type: 'path', _pageid: pageid, layer: 'walls' }).forEach(function (p) {
      var path; try { path = JSON.parse(p.get('path')); } catch (e) { return; }
      var w = +p.get('width') || 0, h = +p.get('height') || 0, L = +p.get('left'), T = +p.get('top'), sx = +p.get('scaleX') || 1, sy = +p.get('scaleY') || 1, r = +p.get('rotation') || 0, prev = null;
      path.forEach(function (c) {
        if (!c || c.length < 3) return;
        var x = c[c.length - 2], y = c[c.length - 1], pt = rot(L + (x - w / 2) * sx, T + (y - h / 2) * sy, L, T, r);
        if (prev && c[0] !== 'M') out.push([prev.x, prev.y, pt.x, pt.y]);
        prev = pt;
      });
    });
    findObjs({ _type: 'pathv2', _pageid: pageid, layer: 'walls' }).forEach(function (p) {
      var pts; try { pts = p.get('points'); pts = typeof pts === 'string' ? JSON.parse(pts) : pts; } catch (e) { return; }
      if (!pts || pts.length < 2) return;
      var minx = Infinity, maxx = -Infinity, miny = Infinity, maxy = -Infinity;
      pts.forEach(function (q) { minx = Math.min(minx, q[0]); maxx = Math.max(maxx, q[0]); miny = Math.min(miny, q[1]); maxy = Math.max(maxy, q[1]); });
      var cx = +p.get('x'), cy = +p.get('y'), r = +p.get('rotation') || 0, ox = (minx + maxx) / 2, oy = (miny + maxy) / 2;
      var abs = pts.map(function (q) { return rot(cx + q[0] - ox, cy + q[1] - oy, cx, cy, r); });
      if (p.get('shape') === 'rec' && abs.length === 2) abs = [abs[0], { x: abs[1].x, y: abs[0].y }, abs[1], { x: abs[0].x, y: abs[1].y }, abs[0]];
      for (var i = 1; i < abs.length; i++) out.push([abs[i - 1].x, abs[i - 1].y, abs[i].x, abs[i].y]);
    });
    return out;
  }
  // Nearest wall point on the line from a to b (null if none).
  function firstWall(a, b, walls) {
    var best = null;
    walls.forEach(function (w) { var t = segHit(a, b, { x: w[0], y: w[1] }, { x: w[2], y: w[3] }); if (t !== null && t > 0.001 && (best === null || t < best)) best = t; });
    return best === null ? null : { x: a.x + (b.x - a.x) * best, y: a.y + (b.y - a.y) * best, t: best };
  }

  // ---------------- Reading kit cards ----------------
  // First kept d20 in an inline roll (advantage and disadvantage rolls drop one die).
  function natOf(roll) {
    var found = null;
    (function walk(rs) {
      (rs || []).forEach(function (r) {
        if (found !== null || !r) return;
        if (r.type === 'R' && +r.sides === 20) { var kept = (r.results || []).filter(function (x) { return !x.d; })[0]; if (kept) found = +kept.v; }
        else if (r.rolls) walk(r.rolls);
        if (found === null && r.results && r.results.rolls) walk(r.results.rolls);
      });
    })(roll && roll.results && roll.results.rolls);
    return found;
  }
  function attackRolls(msg) {
    var out = [], re = /(?:🎯 |Attack=|Attack )\$\[\[(\d+)\]\]/g, m, ir = msg.inlinerolls || [];
    while ((m = re.exec(msg.content || ''))) { var r = ir[+m[1]]; if (r) out.push({ total: +r.results.total, nat: natOf(r) }); }
    return out;
  }
  function dartCount(msg) {
    var m = /\(= \$\[\[(\d+)\]\]\)/.exec(msg.content || ''), ir = msg.inlinerolls || [];
    return m && ir[+m[1]] ? Math.max(1, Math.min(9, +ir[+m[1]].results.total)) : 3;
  }
  function parseLine(text) {
    var p = String(text).trim().split(/\s+/);
    if (p[0] !== '!fx' || p[1] !== 'card' || p.length < 8) return null;
    return { delivery: p[2], type: p[3] === '-' ? '' : p[3], range: parseInt(p[4], 10) || 0, shape: p[5] === '-' ? '' : p[5], from: p[6], to: p[7] };
  }
  function shapeOf(s) { var m = /^(sphere|cone|line|cube|self|cyl)(\d+)$/.exec(s || ''); return m ? { kind: m[1], ft: +m[2] } : null; }

  // ---------------- Drawing ----------------
  function rgba(c, a) { return [c[0], c[1], c[2], a]; }
  function orbDef(L, big) {
    var s = (L.orb || 14) * (big ? 1.6 : 1);
    return { maxParticles: 14, duration: 3, emissionRate: 6, size: s, sizeRandom: s / 4, lifeSpan: 7, lifeSpanRandom: 2, speed: 1, speedRandom: 1, angle: 0, angleRandom: 360,
      startColour: rgba(L.colour, 0.45), startColourRandom: [15, 15, 15, 0], endColour: rgba(L.colour, 0), endColourRandom: [0, 0, 0, 0], gravity: { x: 0, y: 0 } };
  }
  function burstDef(L, big) {
    var s = big ? 26 : 16;
    return { maxParticles: big ? 80 : 45, duration: 12, emissionRate: big ? 20 : 12, size: s, sizeRandom: s / 2, lifeSpan: 26, lifeSpanRandom: 6, speed: big ? 4 : 3, speedRandom: 1.5,
      angle: 0, angleRandom: 360, startColour: rgba(L.colour, 0.6), startColourRandom: [20, 20, 20, 0], endColour: rgba(L.colour, 0), endColourRandom: [0, 0, 0, 0], gravity: { x: 0, y: 0 } };
  }
  function pillarDef(L) {
    return { maxParticles: 150, duration: 20, emissionRate: 20, size: 20, sizeRandom: 8, lifeSpan: 25, lifeSpanRandom: 5, speed: 6, speedRandom: 1, angle: 270, angleRandom: 8,
      startColour: rgba(L.colour, 1), startColourRandom: [10, 10, 10, 0], endColour: [255, 255, 255, 0], endColourRandom: [0, 0, 0, 0], gravity: { x: 0, y: 0.05 } };
  }
  function smokeDef() {
    return { maxParticles: 30, duration: 5, emissionRate: 10, size: 14, sizeRandom: 6, lifeSpan: 16, lifeSpanRandom: 4, speed: 1.5, speedRandom: 1, angle: 270, angleRandom: 60,
      startColour: [120, 120, 120, 0.8], startColourRandom: [20, 20, 20, 0], endColour: [80, 80, 80, 0], endColourRandom: [0, 0, 0, 0], gravity: { x: 0, y: -0.02 } };
  }
  // Roll20 draws spawnFxWithDefinition particles white, so each look is kept as a custom effect (custfx) and played by id.
  // A custom effect that was just made or changed isn't on players' screens yet, so its first spawns wait a moment.
  var CFX = {}, CFX_NEW = {}, CFX_WAIT = 600;
  // The definition last written is remembered in state, so a sandbox restart doesn't rewrite unchanged effects.
  function cfx(name, def) {
    if (CFX[name] && getObj('custfx', CFX[name])) return CFX[name];
    var s = st(), want = JSON.stringify(def), o = findObjs({ _type: 'custfx', name: name })[0];
    s.defs = s.defs || {};
    if (!o) { o = createObj('custfx', { name: name, definition: def }); CFX_NEW[name] = Date.now(); }
    else if (s.defs[name] !== want) { o.set('definition', def); CFX_NEW[name] = Date.now(); }
    if (o) s.defs[name] = want;
    return (CFX[name] = o ? o.id : null);
  }
  function spawnDef(pt, def, page, name) {
    var full = 'Effects Kit ' + name, id = typeof createObj === 'function' ? cfx(full, def) : null;
    if (!id) { if (typeof spawnFxWithDefinition === 'function') spawnFxWithDefinition(pt.x, pt.y, def, page); return; }
    var wait = CFX_NEW[full] ? CFX_WAIT - (Date.now() - CFX_NEW[full]) : 0;
    if (wait > 0) later(wait, function () { spawnNamed(pt, id, page); }); else spawnNamed(pt, id, page);
  }
  function lookName(L, kind, big) { return kind + ' ' + L.colour.join('-') + (big ? ' big' : ''); }
  function spawnNamed(pt, name, page) { if (typeof spawnFx === 'function') spawnFx(pt.x, pt.y, name, page); }
  function impactAt(pt, L, page, big) {
    var name = big ? L.impact : (L.small || L.impact);
    if (name === 'custom' || !name) spawnDef(pt, burstDef(L, big), page, lookName(L, 'burst', big)); else spawnNamed(pt, name, page);
    if (L.pillar && big) spawnDef(pt, pillarDef(L), page, lookName(L, 'pillar'));
  }
  function fizzleAt(pt, page) { spawnDef(pt, smokeDef(), page, 'smoke'); }
  var SPEED = { slow: 0.6, normal: 1, fast: 1.6 };
  // Flies an orb from a to b, then calls done(). Returns the flight time in ms.
  function fly(a, b, L, page, big, done) {
    var dist = Math.hypot(b.x - a.x, b.y - a.y), pxPerMs = 1.7 * (SPEED[st().speed] || 1) * (L.fast || 1);
    var time = Math.min(1000, Math.max(120, dist / pxPerMs)), steps = Math.max(3, Math.min(25, Math.round(time / 40))), def = orbDef(L, big);
    for (var i = 0; i <= steps; i++) {
      (function (k) {
        later(time * k / steps, function () {
          var f = k / steps, j = L.zigzag && k > 0 && k < steps ? rnd(-18, 18) : 0, nx = -(b.y - a.y) / (dist || 1), ny = (b.x - a.x) / (dist || 1);
          spawnDef({ x: a.x + (b.x - a.x) * f + nx * j, y: a.y + (b.y - a.y) * f + ny * j }, def, page, lookName(L, 'orb', big));
        });
      })(i);
    }
    later(time, done);
    return time;
  }
  function tokPt(t) { return { x: +t.get('left'), y: +t.get('top') }; }

  // ---------------- Playing an event ----------------
  // ev: { from: token, to: token, delivery, type, range (ft), shape, hit, crit, darts, delay (ms) }
  function play(ev) {
    if (!st().on && !st().sound) return;
    var A = ev.from, B = ev.to;
    if (!A) return;
    var page = getObj('page', A.get('pageid'));
    if (!page || (B && B.get('pageid') !== A.get('pageid'))) return;
    var pid = page.id, a = tokPt(A), b = B ? tokPt(B) : a, L = look(ev.delivery === 'heal' ? 'heal' : ev.type), on = st().on;
    var cell = cellPx(page), ppf = pxPerFt(page), dist = Math.hypot(b.x - a.x, b.y - a.y), adjacent = dist <= cell * 1.6;
    var key = L.sound || 'force', delivery = ev.delivery;
    if (delivery === 'melee' && !adjacent && ev.range > 15) delivery = 'missile';    // a thrown weapon (reach of 5-15 ft is not a throw)
    if (delivery === 'missile' && L.weapon && adjacent && !(ev.range > 0)) delivery = 'melee';
    later(ev.delay || 0, function () {
      if (delivery === 'heal') { sound('fx-heal-hit'); if (on) impactAt(b, LOOKS.heal, pid, true); return; }
      if (delivery === 'melee') {
        if (!ev.hit) { sound('fx-miss-hit'); return; }
        sound('fx-' + (L.meleeSound || key) + '-hit');
        if (on) { impactAt(b, L, pid, ev.crit); if (ev.crit && L.weapon && typeof spawnFxBetweenPoints === 'function') spawnFxBetweenPoints(a, b, 'splatter-blood', pid); }
        return;
      }
      if (delivery === 'target') { sound('fx-' + key + '-hit'); if (on) impactAt(b, L, pid, true); return; }
      var shp = shapeOf(ev.shape);
      if (delivery === 'area' && shp) { area(a, b, shp, L, key, pid, ppf, on); return; }
      if (delivery === 'darts') {
        var n = ev.darts || 3;
        for (var i = 0; i < n; i++) (function (k) { later(k * 140, function () { shoot(a, b, L, key, pid, true, false, 0, on); }); })(i);
        return;
      }
      shoot(a, b, L, key, pid, ev.hit !== false, ev.crit, ev.range * ppf, on);
    });
  }
  // A missile from a towards b. On a miss it carries on past b to a wall or to the end of its range.
  function shoot(a, b, L, key, pid, hit, crit, rangePx, on) {
    var end = b, wallHit = null;
    if (!hit) {
      var dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, reach = Math.max(rangePx || 0, len + 140);
      var far = { x: a.x + dx / len * reach, y: a.y + dy / len * reach }, pg = getObj('page', pid);
      if (pg) { var W = +pg.get('width') * 70, H = +pg.get('height') * 70; far.x = Math.max(0, Math.min(W, far.x)); far.y = Math.max(0, Math.min(H, far.y)); }
      wallHit = firstWall(a, far, wallsOn(pid));
      end = wallHit || far;
    } else {
      var wb = firstWall(a, b, wallsOn(pid));   // never through a wall: a hit stops at a wall in between
      if (wb && wb.t < 0.97) { end = wb; wallHit = wb; hit = false; }
    }
    sound('fx-' + key + '-travel');
    var done = function () {
      stopSound('fx-' + key + '-travel');
      if (hit) { sound('fx-' + key + '-hit'); if (on) impactAt(end, L, pid, true); if (on && crit) later(150, function () { impactAt(end, L, pid, true); }); }
      else if (wallHit) { sound('fx-' + key + '-hit'); if (on) impactAt(end, L, pid, !L.weapon); }
      else { sound('fx-miss-hit'); if (on) fizzleAt(end, pid); }
    };
    if (on) fly(a, end, L, pid, false, done);
    else later(Math.min(1000, Math.hypot(end.x - a.x, end.y - a.y) / 1.7), done);
  }
  function area(a, b, shp, L, key, pid, ppf, on) {
    var r = shp.ft * ppf, dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, tip = { x: a.x + dx / len * r, y: a.y + dy / len * r };
    if (shp.kind === 'sphere' || shp.kind === 'cyl') {
      sound('fx-' + key + '-travel');
      var boom = function () {
        stopSound('fx-' + key + '-travel'); sound('fx-' + key + '-hit');
        if (!on) return;
        impactAt(b, L, pid, true);
        var ring = Math.max(4, Math.min(10, Math.round(r / 35)));
        for (var i = 0; i < ring; i++) (function (k) { later(60 + k * 30, function () { var ang = k / ring * Math.PI * 2, d2 = r * rnd(0.45, 0.9); impactAt({ x: b.x + Math.cos(ang) * d2, y: b.y + Math.sin(ang) * d2 }, L, pid, true); }); })(i);
      };
      if (on && Math.hypot(dx, dy) > 35) fly(a, b, L, pid, true, boom); else boom();
      return;
    }
    if (shp.kind === 'cone' || shp.kind === 'line') {
      sound('fx-' + key + '-hit');
      if (!on || typeof spawnFxBetweenPoints !== 'function') return;
      var nm = shp.kind === 'cone' ? L.breath : L.beam;
      if (nm) { spawnFxBetweenPoints(a, tip, nm, pid); if (shp.kind === 'line') later(120, function () { spawnFxBetweenPoints(a, tip, nm, pid); }); }
      else for (var j = 1; j <= 5; j++) (function (k) { later(k * 40, function () { impactAt({ x: a.x + (tip.x - a.x) * k / 5, y: a.y + (tip.y - a.y) * k / 5 }, L, pid, false); }); })(j);
      return;
    }
    // cube or emanation from the caster: a shockwave around them
    sound('fx-' + key + '-hit');
    if (!on) return;
    spawnNamed(a, L.weapon ? 'nova-smoke' : (/^nova|^explode/.test(L.impact) ? L.impact : 'nova-' + ({ cold: 'frost', fire: 'fire', acid: 'acid', poison: 'slime', necrotic: 'death', radiant: 'holy', force: 'magic', psychic: 'charm' }[key] || 'smoke')), pid);
    var n2 = 8;
    for (var i2 = 0; i2 < n2; i2++) (function (k) { later(80, function () { var ang = k / n2 * Math.PI * 2; impactAt({ x: a.x + Math.cos(ang) * r * 0.7, y: a.y + Math.sin(ang) * r * 0.7 }, L, pid, false); }); })(i2);
  }

  // ---------------- From the kits ----------------
  // GM Kit and other scripts: KitHooks.fx({ from: token or id, to: token or id, delivery, type, range, shape, hit, crit })
  KitHooks.fx = function (ev) {
    try {
      ev = ev || {};
      ev.from = typeof ev.from === 'string' ? getObj('graphic', ev.from) : ev.from;
      ev.to = typeof ev.to === 'string' ? getObj('graphic', ev.to) : ev.to;
      play(ev);
    } catch (e) { log('Effects Kit: ' + e); }
  };
  KitHooks.fxMenu = function () { var s = st(); return '[' + (s.on ? '✅' : '⬜') + ' Effects](!fx toggle on) [' + (s.sound ? '✅' : '⬜') + ' Sounds](!fx toggle sound) [🧪 Test](!fx)'; };
  // Player cards: the card arrives first, then its "!fx card …" line from the same player.
  var lastCard = {};
  function fromCard(msg) {
    var L = parseLine(msg.content);
    if (!L) return;
    var sel = (msg.selected || []).filter(function (s) { return s._type === 'graphic'; })[0];
    var A = getObj('graphic', L.from === 'sel' ? (sel ? sel._id : '') : L.from), B = getObj('graphic', L.to === 'sel' ? (sel ? sel._id : '') : L.to);
    if (!A) return;
    var c = lastCard[msg.playerid], cm = c && Date.now() - c.t < 6000 ? c.msg : null;
    if (c) delete lastCard[msg.playerid];
    var ev = { from: A, to: B, delivery: L.delivery, type: L.type, range: L.range, shape: L.shape };
    if (L.delivery === 'missile' || L.delivery === 'melee') {
      if (!B) return;
      var rolls = cm ? attackRolls(cm) : [], ac = parseInt(B.get('bar2_value'), 10);
      if (!rolls.length) rolls = [{ total: NaN, nat: null }];
      rolls.forEach(function (r, i) {
        var crit = r.nat === 20, hit = crit || (r.nat !== 1 && (isNaN(ac) || isNaN(r.total) || r.total >= ac));
        var e = JSON.parse(JSON.stringify({ delivery: ev.delivery, type: ev.type, range: ev.range, shape: ev.shape }));
        e.from = A; e.to = B; e.hit = hit; e.crit = crit; e.delay = i * 650;
        play(e);
      });
      return;
    }
    if (L.delivery === 'darts') { if (!B) return; ev.darts = cm ? dartCount(cm) : 3; ev.hit = true; play(ev); return; }
    if (!B && L.delivery !== 'area') ev.to = A;
    if (!ev.to) ev.to = A;
    ev.hit = true;
    play(ev);
  }

  // ---------------- Cards and commands ----------------
  function menuCard() {
    var s = st(), names = trackNames(), have = names.filter(function (n) { return track(n); });
    var T = function (k, label, extra) { return '[' + label + '](!fx test ' + k + (extra || '') + ' &#64;{target|From|token_id} &#64;{target|To|token_id})'; };
    gm(card('✨ Effects', [
      ['Now', '[' + (s.on ? '✅' : '⬜') + ' Effects](!fx toggle on) [' + (s.sound ? '✅' : '⬜') + ' Sounds](!fx toggle sound)'],
      ['Speed', ['slow', 'normal', 'fast'].map(function (k) { return '[' + (s.speed === k ? '✅ ' : '') + k + '](!fx speed ' + k + ')'; }).join(' ')],
      ['Volume', s.vol + ' [🔉 Set](!fx volume &#63;{Volume 0 to 100&#124;' + s.vol + '&#125;)'],
      ['🧪 Test', T('fire', '🔥 Fire bolt') + ' ' + T('arrow', '🏹 Arrow') + ' ' + T('lightning', '⚡ Lightning') + ' ' + T('cold', '❄️ Frost') + ' ' + T('melee', '🗡️ Melee') + ' ' + T('heal', '💚 Heal') +
        ' ' + T('fireball', '💥 Fireball') + ' ' + T('cone', '🔥 Cone') + ' ' + T('fire', '🧱 Miss', ' miss') + ' ' + T('arrow', '🏹 Arrow miss', ' miss')],
      ['Sounds', have.length + ' of ' + names.length + ' Jukebox tracks found. [📋 Track names](!fx tracks)'],
      ['Walls', '[🧱 Count walls on the players’ page](!fx walls)']
    ]));
  }
  function tracksCard() {
    var names = trackNames();
    gm(card('✨ Effects — Jukebox tracks', [['How', 'Add a sound to the Jukebox and give it exactly one of these names. Missing ones are skipped.'],
      ['Tracks', names.map(function (n) { return (track(n) ? '✅ ' : '❌ ') + n; }).join('<br>')], ['Back', '[✨ Effects](!fx)']]));
  }
  var TESTS = {
    fire: { delivery: 'missile', type: 'fire', range: 120 }, arrow: { delivery: 'missile', type: 'piercing', range: 150 }, lightning: { delivery: 'missile', type: 'lightning', range: 120 },
    cold: { delivery: 'missile', type: 'cold', range: 60 }, melee: { delivery: 'melee', type: 'slashing', range: 0 }, heal: { delivery: 'heal', type: '', range: 0 },
    fireball: { delivery: 'area', type: 'fire', range: 150, shape: 'sphere20' }, cone: { delivery: 'area', type: 'fire', range: 0, shape: 'cone15' }
  };
  function install(playerid) {
    var ex = findObjs({ _type: 'macro', name: 'Effects' })[0], done;
    if (ex) { ex.set({ action: '!fx', istokenaction: false }); done = 'Effects (updated)'; }
    else { createObj('macro', { playerid: playerid, name: 'Effects', action: '!fx', istokenaction: false, visibleto: '' }); done = 'Effects'; }
    gm(card('✨ Effects Kit installed', [['Macro', done + ' — GM only'], ['Next', 'Re-install the Core Kit and Spell Kit once (<b>!corekit install</b>, <b>!spellkit install</b>) so their cards trigger effects.'], ['Open', '[✨ Effects](!fx)']]));
  }
  KitHooks.fxGen = { segHit: segHit, wallsOn: wallsOn, firstWall: firstWall, attackRolls: attackRolls, dartCount: dartCount, parseLine: parseLine, look: look, trackNames: trackNames };

  // Registers this kit for !kits (see the shared block below).
  var KIT_KEY = 'fx';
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
    if (msg.type !== 'api') {
      if (msg.rolltemplate && msg.inlinerolls && msg.playerid && msg.playerid !== 'API') lastCard[msg.playerid] = { msg: msg, t: Date.now() };
      return;
    }
    if (!/^!fx(\s|$)/.test(msg.content)) return;
    var p = msg.content.trim().split(/\s+/), sub = (p[1] || '').toLowerCase();
    if (sub === 'card') { fromCard(msg); return; }
    if (!playerIsGM(msg.playerid)) return;
    var s = st();
    if (!sub) menuCard();
    else if (sub === 'toggle') { if (p[2] === 'sound') s.sound = !s.sound; else s.on = !s.on; menuCard(); }
    else if (sub === 'speed' && SPEED[p[2]]) { s.speed = p[2]; menuCard(); }
    else if (sub === 'volume') { var v = parseInt(p[2], 10); if (!isNaN(v)) s.vol = Math.max(0, Math.min(100, v)); menuCard(); }
    else if (sub === 'tracks') tracksCard();
    else if (sub === 'walls') { var pg = Campaign().get('playerpageid'), w = wallsOn(pg); gm('🧱 ' + w.length + ' wall segments on the players’ page.'); }
    else if (sub === 'test') {
      var miss = p[3] === 'miss', ids = p.slice(miss ? 4 : 3), t = TESTS[p[2]];
      var A = getObj('graphic', ids[0] || ''), B = getObj('graphic', ids[1] || '');
      if (!t || !A || !B) { gm('Pick two tokens: the attacker, then the target.'); return; }
      KitHooks.fx({ from: A, to: B, delivery: t.delivery, type: t.type, range: t.range, shape: t.shape, hit: !miss, crit: false });
    }
    else if (sub === 'install') install(msg.playerid);
    else gm('Effects Kit: <b>!fx</b> opens the settings and tests, <b>!fx install</b> creates the macro.');
  });

  log('Effects Kit ready. Type !fx install');
});
