/* ============================================================
   THE SYSTEM — offline life RPG
   All data lives on-device (localStorage). No network calls.
   ============================================================ */
(function () {
  'use strict';
  const A = window.ART;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

  /* ---------------- constants ---------------- */
  const KEY = 'the-system.v1';
  const STATS = ['STR', 'AGI', 'VIT', 'INT', 'WIL'];
  const STAT_NAMES = { STR: 'Strength', AGI: 'Agility', VIT: 'Vitality', INT: 'Intellect', WIL: 'Willpower' };
  const STAT_C = { STR: '#ff6b4a', AGI: '#42f5c8', VIT: '#ff5c8a', INT: '#5ab8ff', WIL: '#b48cff' };
  const DIFF = { 1: { n: 'Easy', xp: 15, gold: 5, sx: 20 }, 2: { n: 'Normal', xp: 25, gold: 8, sx: 30 }, 3: { n: 'Hard', xp: 40, gold: 14, sx: 45 } };
  const RANKS = ['E', 'D', 'C', 'B', 'A', 'S'];
  const RANK_LV = { E: 1, D: 10, C: 20, B: 35, A: 50, S: 70 };
  const GATE = {
    E: { xp: 30, gold: 15, ess: 1, sx: 30, hint: 'A quick task — minutes' },
    D: { xp: 60, gold: 30, ess: 1, sx: 50, hint: 'About half an hour' },
    C: { xp: 100, gold: 50, ess: 2, sx: 80, hint: 'An hour or two of focus' },
    B: { xp: 160, gold: 80, ess: 2, sx: 120, hint: 'Takes most of a day' },
    A: { xp: 250, gold: 130, ess: 3, sx: 180, hint: 'Several days of work' },
    S: { xp: 400, gold: 220, ess: 3, sx: 260, hint: 'A major life milestone' },
  };
  const ESS_NEED = 3;
  const DOW = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  const PATHS = {
    body: { n: 'Body', d: 'Strength & movement', stat: 'STR', q: [['Workout session', 'STR', 3], ['50 push-ups', 'STR', 2], ['Walk 8,000 steps', 'AGI', 2], ['Stretch 10 min', 'AGI', 1]] },
    mind: { n: 'Mind', d: 'Learning & study', stat: 'INT', q: [['Read 20 pages', 'INT', 2], ['Study 45 min', 'INT', 3], ['Learn 10 new words', 'INT', 1], ['Watch a lecture', 'INT', 2]] },
    discipline: { n: 'Discipline', d: 'Habits & self-control', stat: 'WIL', q: [['No phone first hour', 'WIL', 2], ['Make the bed', 'WIL', 1], ['Journal 5 min', 'WIL', 1], ['No junk food', 'WIL', 2]] },
    craft: { n: 'Craft', d: 'Build & create', stat: 'INT', q: [['Code for 1 hour', 'INT', 3], ['Practice instrument 20 min', 'AGI', 2], ['Create something 30 min', 'INT', 2]] },
    wellness: { n: 'Wellness', d: 'Recovery & health', stat: 'VIT', q: [['Drink 2L of water', 'VIT', 1], ['Sleep before midnight', 'VIT', 2], ['Meditate 10 min', 'WIL', 1], ['Cook a real meal', 'VIT', 2]] },
    social: { n: 'Social', d: 'Connection & presence', stat: 'VIT', q: [['Message a friend', 'VIT', 1], ['Call family', 'VIT', 2], ['Tidy shared space', 'WIL', 1]] },
  };
  const STARTER_REWARDS = [['Watch an episode', 40], ['1 hour of gaming', 60], ['Favorite snack', 50], ['Takeout night', 200], ['Buy a new game', 1200]];

  const TITLES = [
    { id: 'Awakened', d: 'Accept the System', t: () => true },
    { id: 'First Step', d: 'Complete your first quest', t: () => S.stats.questsDone >= 1 },
    { id: 'Gate Crasher', d: 'Clear your first gate', t: () => S.stats.gatesCleared >= 1 },
    { id: 'Shade Caller', d: 'Bind your first shade', t: () => S.shades.length >= 1 },
    { id: 'Unbroken', d: '7-day perfect streak', t: () => perfectStreak() >= 7 },
    { id: 'Ascendant', d: 'Reach D-Rank', t: () => rankIdx() >= 1 },
    { id: 'Centurion', d: 'Complete 100 quests', t: () => S.stats.questsDone >= 100 },
    { id: 'Gatebreaker', d: 'Clear 10 gates', t: () => S.stats.gatesCleared >= 10 },
    { id: 'Iron Will', d: '30-day perfect streak', t: () => perfectStreak() >= 30 },
    { id: 'Legion', d: 'Bind 12 shades', t: () => S.shades.length >= 12 },
    { id: 'Collector', d: 'Claim 10 rewards', t: () => S.stats.purchases >= 10 },
    { id: 'Vanguard', d: 'Reach B-Rank', t: () => rankIdx() >= 3 },
    { id: "Calamity's End", d: 'Clear an S-rank gate', t: () => S.stats.sCleared >= 1 },
    { id: 'Paragon', d: 'Reach S-Rank', t: () => rankIdx() >= 5 },
    { id: 'Lantern-Touched', d: 'Finish the Prologue', t: () => S.story.done.includes('P') },
    { id: 'Hollow-Walker', d: 'Survive the Hollow Hour', t: () => !!S.story.flags.survivedHollow },
    { id: 'Duelist', d: 'Win 5 story fights', t: () => (S.story.wins || 0) >= 5 },
    { id: 'Oathkeeper', d: 'Free Teo from the Warden', t: () => !!S.story.flags.freedTeo },
    { id: 'Ashen Heir', d: 'Bind the Warden of Ash', t: () => !!S.story.flags.boundWarden },
    { id: 'Twelfth Light', d: 'Complete Act I', t: () => !!S.story.flags.actOneDone },
  ];

  /* ---------------- dates ---------------- */
  const dk = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const pd = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (k, n) => { const d = pd(k); d.setDate(d.getDate() + n); return dk(d); };
  const dow = (k) => pd(k).getDay();
  const today = () => dk();
  const daysBetween = (a, b) => Math.round((pd(b) - pd(a)) / 86400000);
  const fmtDate = (k) => { const d = pd(k); return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); };

  /* ---------------- state ---------------- */
  function fresh() {
    const z = () => Object.fromEntries(STATS.map((s) => [s, 0]));
    return {
      v: 1, created: today(), lastDay: today(), awakened: false,
      player: { name: '', title: 'Awakened', totalXp: 0, peak: 1, gold: 0, sxp: z(), titles: ['Awakened'] },
      inv: [], equip: { weapon: null, armor: null, acc: null }, bagNew: false,
      quests: [], gates: [], shades: [], pending: [], rewards: [], log: [],
      essence: 0, clears: {},
      stats: { questsDone: 0, gatesCleared: 0, sCleared: 0, purchases: 0 },
      settings: { sound: true, haptics: true },
      story: freshStory(),
    };
  }
  function freshStory() { return { node: 'p1', resolve: 6, dread: 0, aff: { ines: 0, kaito: 0, oye: 0 }, met: {}, flags: {}, journal: [], done: [], applied: {}, paid: null, ret: null, lastFight: null, wins: 0 }; }
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || fresh(); } catch (e) { S = fresh(); }
  S = Object.assign(fresh(), S);
  S.story = Object.assign(freshStory(), S.story || {});
  // v3 migration: old point-based stats -> per-stat XP
  if (!S.player.sxp) {
    S.player.sxp = {};
    for (const s of STATS) {
      const old = Math.floor(((S.player.prog || {})[s] || 0) / 4) + ((S.player.alloc || {})[s] || 0);
      S.player.sxp[s] = old * 100;
    }
    S.migratedPts = S.player.pts || 0;
    delete S.player.prog; delete S.player.alloc; delete S.player.pts;
  }
  S.inv = S.inv || []; S.equip = S.equip || { weapon: null, armor: null, acc: null };
  S.dev = Object.assign({ on: false, infRes: false, noLock: false, god: false, instant: false }, S.dev || {});
  const DEV = () => S.dev.on ? S.dev : {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Storage full — export a backup', 'red'); } };
  function log(text) { S.log.unshift({ t: Date.now(), text }); S.log.length = Math.min(S.log.length, 60); }

  /* ---------------- progression math ---------------- */
  const need = (L) => Math.round(60 + 25 * L + 1.5 * L * L);
  function levelInfo(total = S.player.totalXp) {
    let L = 1, acc = 0;
    while (total >= acc + need(L)) { acc += need(L); L++; }
    return { L, into: total - acc, need: need(L) };
  }
  const rankOf = (L) => { let r = 'E'; for (const k of RANKS) if (L >= RANK_LV[k]) r = k; return r; };
  const rankIdx = () => RANKS.indexOf(rankOf(levelInfo().L));
  /* ---- per-stat levels: 100 stat XP = +1 level, base 10 ---- */
  const statLevel = (s) => 10 + Math.floor((S.player.sxp[s] || 0) / 100);
  const statProg = (s) => (S.player.sxp[s] || 0) % 100;
  const gearBonus = (s) => equipped().reduce((a, it) => a + ((it.stats || {})[s] || 0), 0);
  const statVal = (s) => statLevel(s) + gearBonus(s);
  const gearPerks = () => equipped().map((it) => it.perk).filter(Boolean);

  /* ---- items ---- */
  const RAR = window.ART.RARITY;
  const SLOT_NAME = { weapon: 'Weapon', armor: 'Armor', acc: 'Accessory', cons: 'Consumable', key: 'Gate Key', quest: 'Quest Item' };
  const PERKS = {
    crit: { n: 'Keen', d: '15% chance to land a critical hit (×1.7)' },
    leech: { n: 'Hungry', d: 'Heal 20% of damage you deal' },
    ward: { n: 'Warded', d: 'Take 15% less damage' },
    swift: { n: 'Swift', d: '+12% evade chance' },
  };
  const BASE_ITEMS = {
    heal: { n: 'Healing Draught', slot: 'cons', r: 0, icon: 'flask', use: 'heal', v: 35, price: 60, desc: 'Use in a fight to restore 35 HP.' },
    tonic: { n: 'Focus Tonic', slot: 'cons', r: 1, icon: 'flask', use: 'focus', price: 90, desc: 'Use in a fight: instantly Focus and reveal the next 3 enemy moves.' },
    shard: { n: 'Resolve Shard', slot: 'cons', r: 1, icon: 'shard', use: 'resolve', v: 2, price: 150, desc: '+2 Resolve to continue the story.' },
    crystal: { n: 'Attribute Crystal', slot: 'cons', r: 2, icon: 'crystal', use: 'statxp', v: 100, price: 600, desc: '+100 XP to a stat of your choice (one full level).' },
    key: { n: 'Gate Key', slot: 'key', r: 1, icon: 'key', desc: 'Use on an open gate of equal or lower rank: rewards ×1.5, +1 shade essence and guaranteed loot.' },
  };
  const ITEMDB = Object.assign({}, BASE_ITEMS, (window.STORY && window.STORY.ITEMS) || {});
  const STACK = ['cons', 'key', 'quest'];
  const def = (it) => (it.k ? Object.assign({}, ITEMDB[it.k] || { n: it.k, slot: 'quest', r: 0, icon: 'crate' }, it.k === 'key' ? { n: `${it.rank}-Rank Gate Key`, r: [0, 1, 1, 2, 3, 4][RANKS.indexOf(it.rank)] } : {}, { id: it.id, qty: it.qty, rank: it.rank }) : it);
  const equipped = () => ['weapon', 'armor', 'acc'].map((sl) => S.equip && S.equip[sl]).filter(Boolean).map((id) => (S.inv || []).find((x) => x.id === id)).filter(Boolean).map(def);
  const has = (k) => (S.inv || []).some((x) => x.k === k && (x.qty || 1) > 0);
  function addItem(k, qty = 1, extra = {}) {
    const d0 = ITEMDB[k] || {};
    let it = STACK.includes(d0.slot) ? S.inv.find((x) => x.k === k && (x.rank || null) === (extra.rank || null)) : null;
    if (it) it.qty = (it.qty || 1) + qty;
    else { it = { id: rid(), k, qty, ...extra, isNew: 1 }; S.inv.push(it); }
    S.bagNew = true;
    return def(it);
  }
  function takeItem(k, qty = 1) {
    const it = S.inv.find((x) => x.k === k); if (!it) return false;
    it.qty = (it.qty || 1) - qty;
    if (it.qty <= 0) { S.inv = S.inv.filter((x) => x !== it); for (const sl in S.equip) if (S.equip[sl] === it.id) S.equip[sl] = null; }
    return true;
  }
  const GEAR = {
    weapon: [['Blade', 'sword', ['STR', 'AGI']], ['Dagger', 'dagger', ['AGI']], ['Spear', 'spear', ['STR', 'AGI']], ['Hatchet', 'axe', ['STR']], ['Knuckles', 'fist', ['STR', 'VIT']], ['Staff', 'staff', ['INT', 'WIL']]],
    armor: [['Coat', 'coat', ['VIT', 'AGI']], ['Plate', 'plate', ['VIT', 'STR']], ['Hood', 'hood', ['WIL', 'INT']], ['Vest', 'vest', ['VIT', 'WIL']]],
    acc: [['Ring', 'ring', ['STR', 'AGI', 'VIT', 'INT', 'WIL']], ['Amulet', 'amulet', ['WIL', 'INT']], ['Charm', 'charm', ['AGI', 'INT']]],
  };
  const PREFIX = [['Worn', 'Salvaged', 'Patched', 'Plain'], ['Tempered', 'Runed', 'Gatesteel', 'Bright'], ['Ashen', 'Hollow-forged', 'Stormcut', 'Nightglass'], ['Lanternlit', 'Warden-touched', 'Skyfall', 'Oathbound'], ['Eleventh', 'Starless', 'First Light']];
  const SUFFIX = ['of the Rail Yard', 'of Quiet Steel', 'of Embers', 'of the Long Night', 'of Monday Mornings', 'of the Twelfth', 'of Broken Stars', 'of the Bridge'];
  function rollRarity(rank, min = 0) {
    const ri = RANKS.indexOf(rank);
    const w = [0.62 - ri * 0.09, 0.28, 0.07 + ri * 0.04, 0.025 + ri * 0.035, 0.005 + ri * 0.012];
    let r = Math.random() * w.reduce((x, y) => x + y), i = 0;
    for (; i < 4; i++) { if ((r -= w[i]) <= 0) break; }
    return Math.max(min, i);
  }
  function genGear(rank = 'E', minR = 0, slot) {
    slot = slot || ['weapon', 'armor', 'acc'][Math.floor(Math.random() * 3)];
    const [base, icon, pool] = GEAR[slot][Math.floor(Math.random() * GEAR[slot].length)];
    const r = rollRarity(rank, minR), ri = RANKS.indexOf(rank);
    let pts = 1 + r + Math.floor(ri * 0.7);
    const stats = {};
    const main = pool[Math.floor(Math.random() * pool.length)];
    stats[main] = Math.ceil(pts * 0.65); pts -= stats[main];
    if (pts > 0) { const o = STATS[Math.floor(Math.random() * 5)]; stats[o] = (stats[o] || 0) + pts; }
    const perk = r >= 2 ? Object.keys(PERKS)[Math.floor(Math.random() * 4)] : null;
    const pre = PREFIX[r][Math.floor(Math.random() * PREFIX[r].length)];
    const name = `${pre} ${base}${r >= 2 ? ' ' + SUFFIX[Math.floor(Math.random() * SUFFIX.length)] : ''}`;
    const it = { id: rid(), n: name, slot, r, icon, stats, perk, rank, isNew: 1, desc: `Gate-forged ${base.toLowerCase()} recovered from a ${rank}-Rank gate.` };
    S.inv.push(it); S.bagNew = true;
    return it;
  }
  const itemValue = (d) => d.price ? Math.round(d.price * 0.4) : [15, 45, 120, 300, 800][d.r || 0] * (1 + RANKS.indexOf(d.rank || 'E') * 0.25) | 0;
  const statLine = (d) => Object.entries(d.stats || {}).map(([k, v]) => `<span style="color:${STAT_C[k]}">${k} +${v}</span>`).join(' · ');
  const lootRow = (d) => [`<span style="color:${RAR[d.r || 0].c}">◆ ${esc(d.n)}</span>`, `<span style="color:${RAR[d.r || 0].c}">${RAR[d.r || 0].n}</span>`];

  const isSched = (q, k) => q.days.includes(dow(k)) && q.created <= k;
  const todayQuests = () => S.quests.filter((q) => isSched(q, today()));
  function streakOf(q) {
    let s = 0, k = today();
    if (!q.done[k]) k = addDays(k, -1);
    for (let i = 0; i < 1500 && k >= q.created; i++, k = addDays(k, -1)) {
      if (!isSched(q, k)) continue;
      if (q.done[k]) s++; else break;
    }
    return s;
  }
  function perfectStreak() {
    let s = 0, k = today();
    if (!S.clears[k]) k = addDays(k, -1);
    for (let i = 0; i < 1500 && k >= S.created; i++, k = addDays(k, -1)) {
      if (!S.quests.some((q) => isSched(q, k))) continue;
      if (S.clears[k]) s++; else break;
    }
    return s;
  }

  /* ---------------- audio ---------------- */
  let AC = null, master = null;
  function ac() {
    if (!S.settings.sound) return null;
    if (!AC) {
      try {
        AC = new (window.AudioContext || window.webkitAudioContext)();
        master = AC.createGain(); master.gain.value = 0.5;
        const comp = AC.createDynamicsCompressor();
        master.connect(comp); comp.connect(AC.destination);
      } catch (e) { return null; }
    }
    if (AC.state === 'suspended') AC.resume();
    return AC;
  }
  function tone(f, t0, dur, type = 'sine', g = 0.2, f2 = null) {
    const c = ac(); if (!c) return;
    const o = c.createOscillator(), v = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, c.currentTime + t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, c.currentTime + t0 + dur);
    v.gain.setValueAtTime(0.0001, c.currentTime + t0);
    v.gain.exponentialRampToValueAtTime(g, c.currentTime + t0 + 0.01);
    v.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t0 + dur);
    o.connect(v); v.connect(master); o.start(c.currentTime + t0); o.stop(c.currentTime + t0 + dur + 0.05);
  }
  function noise(t0, dur, g = 0.2, freq = 800, q = 1, type = 'lowpass') {
    const c = ac(); if (!c) return;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource(); src.buffer = buf;
    const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = freq; fl.Q.value = q;
    const v = c.createGain(); v.gain.value = g;
    src.connect(fl); fl.connect(v); v.connect(master); src.start(c.currentTime + t0);
  }
  const sfx = {
    tap: () => tone(1800, 0, 0.04, 'square', 0.03),
    open: () => { noise(0, 0.25, 0.08, 2400, 0.7, 'bandpass'); tone(880, 0, 0.12, 'sine', 0.05, 1320); },
    check: () => { [784, 1047, 1568].forEach((f, i) => tone(f, i * 0.06, 0.22, 'triangle', 0.14)); tone(3136, 0.18, 0.25, 'sine', 0.04); },
    uncheck: () => tone(520, 0, 0.18, 'sine', 0.1, 300),
    stat: () => { tone(1319, 0, 0.12, 'sine', 0.08); tone(1760, 0.08, 0.2, 'sine', 0.08); },
    level: () => {
      noise(0, 1.2, 0.18, 300, 0.8); tone(110, 0, 1.2, 'sawtooth', 0.08, 440);
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35 + i * 0.09, 1.1, 'triangle', 0.12));
      tone(2093, 0.75, 1.3, 'sine', 0.06);
    },
    clear: () => { noise(0, 0.9, 0.35, 180, 1); tone(65, 0, 0.8, 'sine', 0.35, 40); [392, 523, 659].forEach((f, i) => tone(f, 0.2 + i * 0.07, 0.7, 'triangle', 0.1)); },
    bindFinish: () => { noise(0, 1.4, 0.3, 600, 0.6, 'bandpass'); tone(55, 0, 1.5, 'sawtooth', 0.12, 110); [220, 277, 330, 440].forEach((f, i) => tone(f, 0.1 + i * 0.05, 1.4, 'sine', 0.1)); },
    warn: () => { tone(220, 0, 0.22, 'square', 0.1); tone(220, 0.3, 0.22, 'square', 0.1); tone(165, 0.6, 0.5, 'square', 0.1); },
    coin: () => { tone(1568, 0, 0.08, 'square', 0.06); tone(2093, 0.07, 0.25, 'square', 0.06); },
    title: () => [659, 784, 988, 1319].forEach((f, i) => tone(f, i * 0.1, 0.5, 'triangle', 0.1)),
  };
  let holdOsc = null;
  function holdStart() {
    const c = ac(); if (!c) return;
    const o = c.createOscillator(), v = c.createGain(), o2 = c.createOscillator();
    o.type = 'sawtooth'; o2.type = 'sine';
    o.frequency.setValueAtTime(60, c.currentTime); o.frequency.exponentialRampToValueAtTime(240, c.currentTime + 1.5);
    o2.frequency.setValueAtTime(120, c.currentTime); o2.frequency.exponentialRampToValueAtTime(960, c.currentTime + 1.5);
    const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 900;
    v.gain.setValueAtTime(0.0001, c.currentTime); v.gain.exponentialRampToValueAtTime(0.12, c.currentTime + 0.2);
    o.connect(fl); o2.connect(fl); fl.connect(v); v.connect(master); o.start(); o2.start();
    holdOsc = { o, o2, v };
  }
  function holdStop() {
    if (!holdOsc || !AC) return;
    const { o, o2, v } = holdOsc; holdOsc = null;
    v.gain.cancelScheduledValues(AC.currentTime); v.gain.setTargetAtTime(0.0001, AC.currentTime, 0.05);
    o.stop(AC.currentTime + 0.3); o2.stop(AC.currentTime + 0.3);
  }

  /* ---------------- haptics ---------------- */
  // iOS 18+ Safari fires a haptic tick when a <input switch> label is clicked.
  const haptEl = $('#hapt');
  function haptic(n = 1) {
    if (!S.settings.haptics) return;
    if (navigator.vibrate) { navigator.vibrate(n > 1 ? [12, 40, 12, 40, 20] : 12); return; }
    for (let i = 0; i < n; i++) setTimeout(() => haptEl.click(), i * 90);
  }

  /* ---------------- background mana field ---------------- */
  const mana = $('#mana'), mctx = mana.getContext('2d');
  let MW = 0, MH = 0, DPR = Math.min(2, window.devicePixelRatio || 1), manaHue = 195, manaHueTarget = 195;
  const sprite = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 32;
    const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.2, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 32, 32); return c;
  })();
  let motes = [];
  function sizeCanvases() {
    MW = innerWidth; MH = innerHeight;
    // ambient particles are soft blobs: 1x resolution is indistinguishable and ~9x cheaper on a 3x phone
    mana.width = MW; mana.height = MH; mana.style.width = MW + 'px'; mana.style.height = MH + 'px';
    fxC.width = MW * DPR; fxC.height = MH * DPR; fxC.style.width = MW + 'px'; fxC.style.height = MH + 'px';
    fctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    motes = Array.from({ length: Math.round(MW * MH / 16000) }, () => mote(true));
  }
  function mote(init) {
    return { x: Math.random() * MW, y: init ? Math.random() * MH : MH + 10, r: 0.6 + Math.random() * 2.2, vy: 0.15 + Math.random() * 0.45, ph: Math.random() * 6.28, a: 0.15 + Math.random() * 0.5 };
  }
  let manaOn = true;
  let manaLast = 0, manaRaf = 0;
  const manaActive = () => manaOn && !S.settings.saver && !document.hidden;
  function wakeMana() { if (!manaRaf && manaActive()) manaRaf = requestAnimationFrame(manaLoop); }
  function manaLoop(t) {
    manaRaf = 0;
    if (!manaActive()) { mctx.clearRect(0, 0, MW, MH); return; }   // sleep: no frames scheduled at all
    manaRaf = requestAnimationFrame(manaLoop);
    if (t - manaLast < 33) return;                                    // cap at ~30fps
    const dt = Math.min(3, (t - manaLast) / 16.7); manaLast = t;
    {
      manaHue += (manaHueTarget - manaHue) * 0.03;
      mctx.clearRect(0, 0, MW, MH);
      mctx.globalCompositeOperation = 'lighter';
      mctx.filter = 'none';
      for (const m of motes) {
        m.y -= m.vy * dt; m.x += Math.sin(t / 1600 + m.ph) * 0.25 * dt;
        if (m.y < -10) Object.assign(m, mote(false));
        const a = m.a * (0.6 + 0.4 * Math.sin(t / 700 + m.ph));
        mctx.globalAlpha = a;
        const s = m.r * 6;
        mctx.drawImage(tinted(Math.round(manaHue / 5) * 5), m.x - s / 2, m.y - s / 2, s, s);
      }
      mctx.globalAlpha = 1; mctx.globalCompositeOperation = 'source-over';
    }
  }
  const tintCache = {};
  function tinted(h) {
    if (tintCache[h]) return tintCache[h];
    const c = document.createElement('canvas'); c.width = c.height = 32;
    const x = c.getContext('2d'); x.drawImage(sprite, 0, 0);
    x.globalCompositeOperation = 'source-in'; x.fillStyle = `hsl(${h},100%,70%)`; x.fillRect(0, 0, 32, 32);
    return (tintCache[h] = c);
  }
  document.addEventListener('visibilitychange', () => { manaOn = !document.hidden; if (!document.hidden) { rollover(); renderAll(); wakeMana(); } });

  /* ---------------- FX particles ---------------- */
  const fxC = $('#fx'), fctx = fxC.getContext('2d');
  let parts = [], fxRunning = false;
  function burst(x, y, color = '#4fd8ff', count = 28, power = 1) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, sp = (1.5 + Math.random() * 5) * power;
      parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.5, life: 1, decay: 0.012 + Math.random() * 0.02, len: 3 + Math.random() * 8, color, w: 1 + Math.random() * 2 });
    }
    if (!fxRunning) { fxRunning = true; requestAnimationFrame(fxLoop); }
  }
  function fxLoop() {
    fctx.clearRect(0, 0, MW, MH);
    fctx.globalCompositeOperation = 'lighter';
    parts = parts.filter((p) => p.life > 0);
    for (const p of parts) {
      p.x += p.vx; p.y += p.vy; p.vx *= 0.95; p.vy = p.vy * 0.95 + 0.06; p.life -= p.decay;
      fctx.strokeStyle = p.color; fctx.globalAlpha = Math.max(0, p.life); fctx.lineWidth = p.w;
      fctx.shadowBlur = 8; fctx.shadowColor = p.color;
      fctx.beginPath(); fctx.moveTo(p.x, p.y); fctx.lineTo(p.x - p.vx * p.len * 0.4, p.y - p.vy * p.len * 0.4); fctx.stroke();
    }
    fctx.globalAlpha = 1; fctx.shadowBlur = 0;
    if (parts.length) requestAnimationFrame(fxLoop); else { fxRunning = false; fctx.clearRect(0, 0, MW, MH); }
  }
  function floatText(x, y, text, color) {
    const el = document.createElement('div'); el.className = 'float-txt'; el.textContent = text;
    el.style.left = x + 'px'; el.style.top = y + 'px'; if (color) el.style.color = color;
    document.body.appendChild(el); setTimeout(() => el.remove(), 1300);
  }
  function flash(cls = '') { const f = document.createElement('div'); f.className = 'flash ' + cls; document.body.appendChild(f); setTimeout(() => f.remove(), 800); }
  function shake(el = $('#app')) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
  const centerOf = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

  /* ---------------- toast ---------------- */
  let toastT;
  function toast(msg, cls = '') {
    const t = $('#toast');
    t.innerHTML = `<div class="sys ${cls}"><div style="display:flex;gap:10px;align-items:center"><span class="sys-head" style="margin:0"><span class="ic">!</span></span><span>${msg}</span></div></div>`;
    t.onclick = null; t.style.pointerEvents = 'none'; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600);
  }

  /* ---------------- ceremony queue ---------------- */
  const Q = []; let qBusy = false;
  function enqueue(fn) { Q.push(fn); if (!qBusy) nextCeremony(); }
  function nextCeremony() {
    const fn = Q.shift();
    if (!fn) { qBusy = false; afterCeremonies(); return; }
    qBusy = true;
    fn(() => { closeOverlay(); setTimeout(nextCeremony, 320); });
  }
  function afterCeremonies() { updateDots(); }
  const ov = $('#overlay');
  function openOverlay(html, cls = '') {
    ov.innerHTML = `<div class="sys sys-in ${cls}">${html}</div>`;
    ov.classList.add('on');
    sfx.open();
    return ov;
  }
  function closeOverlay() { ov.classList.remove('on'); $$('.burst').forEach((b) => b.remove()); }
  function addBurst(color) {
    const b = document.createElement('div'); b.className = 'burst';
    b.innerHTML = `<div class="ray" style="${color ? `background:repeating-conic-gradient(from 0deg, ${color}33 0 4deg, transparent 4deg 14deg)` : ''}"></div><div class="shock" style="${color ? `border-color:${color};box-shadow:0 0 30px ${color}` : ''}"></div><div class="shock b" style="${color ? `border-color:${color}` : ''}"></div>`;
    document.body.appendChild(b);
  }
  const rows = (list) => `<div class="ov-rows">${list.map(([k, v], i) => `<div style="animation-delay:${0.35 + i * 0.12}s"><span>${k}</span><b>${v}</b></div>`).join('')}</div>`;
  const head = (t, r = '', ic = '!') => `<div class="sys-head"><span class="ic">${ic}</span><span class="glitch go">${t}</span>${r ? `<span class="r">${r}</span>` : ''}</div>`;

  function levelCeremony(from, to) {
    enqueue((done) => {
      addBurst(); flash('cyan'); sfx.level(); haptic(3);
      setTimeout(() => burst(MW / 2, MH / 2, '#4fd8ff', 80, 1.8), 100);
      openOverlay(`${head('NOTIFICATION')}
        <div class="ov-body"><div class="ov-big glitch go">LEVEL UP!</div>
        <div class="mono" style="font-size:18px;color:var(--dim)">Lv. ${from} <span style="color:var(--cyan)">▸▸</span> <span style="color:#fff">Lv. ${to}</span></div>
        ${rows([['Supply crate', `+${(lastCrate && lastCrate.gold) || 0}G`], ...((lastCrate && lastCrate.crate) || []).map(lootRow), ['Current rank', `${rankOf(to)}-Rank`], ['Next level', `${need(to)} XP`]])}
        <button class="btn block" data-ov="ok">Confirm</button></div>`);
      ov.querySelector('[data-ov=ok]').onclick = done;
    });
  }
  function rankCeremony(r, g) {
    enqueue((done) => {
      flash(); shake(); sfx.clear(); haptic(3);
      const c = A.RANK_COLORS[r];
      addBurst(c);
      openOverlay(`${head('REASSESSMENT')}
        <div class="ov-body"><div class="ov-sigil">${A.rankSigil(r, 150)}</div>
        <div class="ov-big" style="font-size:28px;text-shadow:0 0 20px ${c}">${r}-RANK</div>
        <div class="ov-sub">Your mana signature has changed.<br>The System has reclassified you as a <b style="color:${c}">${r}-Rank Player</b>.</div>
        ${g ? rows([['Reassessment gift', ''], lootRow(g)]) : ''}
        <button class="btn block" data-ov="ok">Confirm</button></div>`);
      ov.querySelector('[data-ov=ok]').onclick = done;
    });
  }
  function titleCeremony(t) {
    // non-blocking: a gold banner you can tap to equip, so quest-checking flow is never interrupted
    const show = () => {
      if (qBusy) { setTimeout(show, 900); return; }
      sfx.title(); haptic(2);
      const el = $('#toast');
      el.innerHTML = `<div class="sys gold sys-in" style="margin:0;padding:10px 14px"><div class="sys-head" style="margin:0 0 4px"><span class="ic">★</span><span>TITLE ACQUIRED</span></div>
        <div style="display:flex;align-items:center;gap:10px"><b style="color:var(--gold);font-size:17px;text-shadow:0 0 10px rgba(255,204,77,.6)">「${esc(t.id)}」</b><span class="mono dim" style="font-size:11px;margin-left:auto">TAP TO EQUIP</span></div></div>`;
      el.classList.add('on'); el.style.pointerEvents = 'auto';
      el.onclick = () => { S.player.title = t.id; save(); renderAll(); el.classList.remove('on'); el.onclick = null; haptic(); sfx.tap(); };
      clearTimeout(toastT); toastT = setTimeout(() => { el.classList.remove('on'); el.onclick = null; }, 4200);
    };
    setTimeout(show, 900);
  }
  function checkTitles() {
    for (const t of TITLES) {
      if (!S.player.titles.includes(t.id) && t.t()) {
        S.player.titles.push(t.id); log(`Title acquired: <b>${esc(t.id)}</b>`); titleCeremony(t);
      }
    }
  }

  /* ---------------- gain / lose ---------------- */
  function gain(xp, gold, stat, at, sx) {
    const p = S.player;
    const before = levelInfo().L, bRank = rankOf(before), bStat = stat ? statLevel(stat) : 0;
    p.totalXp += xp; p.gold += gold; if (stat) p.sxp[stat] = (p.sxp[stat] || 0) + (sx || 0);
    const after = levelInfo().L;
    if (at) {
      const [x, y] = at;
      floatText(x, y - 10, `+${xp} XP`);
      if (gold) setTimeout(() => floatText(x + 50, y - 4, `+${gold}G`, '#ffcc4d'), 120);
    }
    if (stat && sx && at) setTimeout(() => floatText(at[0] - 56, at[1] - 4, `+${sx} ${stat}`, STAT_C[stat]), 200);
    if (stat && statLevel(stat) > bStat) statUp(stat);
    if (after > p.peak) {
      const from = p.peak;
      const crate = []; let cg = 0;
      for (let L = p.peak + 1; L <= after; L++) {
        p.gold += 15 * L; cg += 15 * L;
        crate.push(Math.random() < 0.55 ? genGear(rankOf(L)) : def(addItem(Math.random() < 0.5 ? 'heal' : Math.random() < 0.5 ? 'tonic' : 'shard')));
      }
      p.peak = after; lastCrate = { crate, gold: cg };
      log(`Level up! <b>Lv.${after}</b>`);
      levelCeremony(from, after);
      const aRank = rankOf(after);
      if (aRank !== bRank && RANKS.indexOf(aRank) > RANKS.indexOf(bRank)) { log(`Reassessed as <b>${aRank}-Rank</b>`); const g = genGear(aRank, 1); rankCeremony(aRank, g); }
    }
  }
  function lose(xp, gold, stat, sx) {
    const p = S.player;
    p.totalXp = Math.max(0, p.totalXp - xp); p.gold = Math.max(0, p.gold - gold);
    if (stat) p.sxp[stat] = Math.max(0, (p.sxp[stat] || 0) - (sx || 0));
  }
  let lastCrate = null;
  /* ---- non-blocking banners (stat level-ups, loot) ---- */
  const bannerQ = []; let bannerOn = false;
  function banner(html, cls = '', onTap) {
    bannerQ.push({ html, cls, onTap }); if (!bannerOn) nextBanner();
  }
  function nextBanner() {
    const b = bannerQ.shift(); if (!b) { bannerOn = false; return; }
    if (qBusy) { bannerQ.unshift(b); setTimeout(nextBanner, 900); return; }
    bannerOn = true;
    const el = $('#toast');
    el.innerHTML = `<div class="sys sys-in ${b.cls}" style="margin:0;padding:10px 14px">${b.html}</div>`;
    el.classList.add('on'); el.style.pointerEvents = b.onTap ? 'auto' : 'none';
    el.onclick = b.onTap ? () => { b.onTap(); el.classList.remove('on'); } : null;
    clearTimeout(toastT);
    toastT = setTimeout(() => { el.classList.remove('on'); el.onclick = null; setTimeout(nextBanner, 450); }, 2600);
  }
  function statUp(s) {
    const L = statLevel(s);
    log(`${STAT_NAMES[s]} reached <b>Lv ${L}</b>`);
    setTimeout(() => { sfx.stat(); haptic(2); }, 350);
    banner(`<div style="display:flex;align-items:center;gap:12px"><span style="color:${STAT_C[s]};filter:drop-shadow(0 0 6px ${STAT_C[s]})">${A.glyph(s, 28)}</span>
      <div><div class="label" style="color:${STAT_C[s]}">${STAT_NAMES[s]} increased</div><div style="font-size:22px;font-weight:700;color:#fff">${s} <span style="color:${STAT_C[s]}">LV ${L}</span></div></div></div>`);
  }
  function lootBanner(d) {
    banner(`<div style="display:flex;align-items:center;gap:12px">${A.itemIcon(d.icon, d.r, 40)}<div><div class="label" style="color:${RAR[d.r || 0].c}">Item acquired · ${RAR[d.r || 0].n}</div><div style="font-weight:700">${esc(d.n)}</div></div></div>`, '', () => go('shop'));
  }

  /* ---------------- quests ---------------- */
  function toggleQuest(id, el) {
    const q = S.quests.find((x) => x.id === id); if (!q) return;
    const k = today();
    if (!isSched(q, k)) { toast('Not scheduled today'); return; }
    if (q.done[k]) {
      const a = q.award[k] || { xp: 0, gold: 0 };
      delete q.done[k]; delete q.award[k];
      lose(a.xp, a.gold, q.stat, a.sx ?? DIFF[q.diff].sx); S.stats.questsDone = Math.max(0, S.stats.questsDone - 1); addResolve(-1);
      sfx.uncheck(); haptic();
      el && el.classList.remove('done');
    } else {
      const st = streakOf(q) + 1;
      const mult = 1 + Math.min(st - 1, 20) * 0.025;
      const xp = Math.round(DIFF[q.diff].xp * mult), gold = DIFF[q.diff].gold;
      const sx = DIFF[q.diff].sx;
      q.done[k] = 1; q.award[k] = { xp, gold, sx };
      S.stats.questsDone++; addResolve(1);
      if (el) {
        el.classList.add('done', 'sweeping'); setTimeout(() => el.classList.remove('sweeping'), 650);
        const box = el.querySelector('.box'); const c = centerOf(box);
        burst(c[0], c[1], STAT_C[q.stat], 26);
        gain(xp, gold, q.stat, c, sx);
      } else gain(xp, gold, q.stat, null, sx);
      q.drop = q.drop || {};
      if (!q.drop[k]) { q.drop[k] = 1; if (Math.random() < 0.08) { const d = addItem(Math.random() < 0.7 ? 'heal' : 'tonic'); lootBanner(d); } }
      sfx.check(); haptic();
      log(`Quest complete: <b>${esc(q.name)}</b>`);
      checkDailyClear();
    }
    save(); checkTitles();
    updateQuestHeader(); renderStatus(); renderShop(); updateDots();
    if (el) { const s = el.querySelector('.streak'); if (s) { const v = streakOf(q); s.textContent = v ? `🔥${v}` : ''; } }
  }
  function checkDailyClear() {
    const k = today(), tq = todayQuests();
    if (!tq.length || S.clears[k] || !tq.every((q) => q.done[k])) return;
    S.clears[k] = 1;
    const sum = tq.reduce((a, q) => a + (q.award[k]?.xp || 0), 0);
    const bx = Math.round(sum * 0.2) + 10, bg = 25;
    const ps = perfectStreak();
    setTimeout(() => {
      enqueue((done) => {
        addBurst('#4fd8ff'); sfx.level(); haptic(2);
        openOverlay(`${head('QUEST INFO', fmtDate(k))}
          <div class="ov-body"><div class="ov-big" style="font-size:26px">DAILY QUESTS<br>COMPLETE</div>
          <div class="ov-sub">Every assigned quest has been cleared.</div>
          ${rows([['Quests cleared', `${tq.length}/${tq.length}`], ['Clear bonus', `+${bx} XP`], ['Gold', `+${bg}G`], ['Story resolve', '+2'], ['Supply crate', '1 item'], ...(S.story.dread ? [['Dread', '−1']] : []), ['Perfect streak', `${ps} day${ps === 1 ? '' : 's'}`]])}
          <button class="btn block" data-ov="ok">Claim rewards</button></div>`);
        ov.querySelector('[data-ov=ok]').onclick = () => {
          const c = centerOf(ov.querySelector('[data-ov=ok]'));
          burst(c[0], c[1], '#ffcc4d', 40); sfx.coin();
          gain(bx, bg, null, c); log(`Daily clear bonus <b>+${bx} XP</b>`);
          const loot = Math.random() < 0.3 ? def(addItem('key', 1, { rank: rankOf(levelInfo().L) })) : genGear(rankOf(levelInfo().L));
          lootBanner(loot);
          addResolve(2); if (S.story.dread > 0) { S.story.dread--; log('Dread eased by a perfect day'); }
          if (ps > 0 && ps % 7 === 0) {
            S.pending.push({ seed: (Math.random() * 2 ** 31) | 0, rank: rankOf(levelInfo().L), source: `${ps}-day perfect streak` });
            bindCeremony();
          }
          save(); checkTitles(); renderAll(); done();
        };
      });
    }, 700);
  }

  /* ---------------- day rollover / penalties ---------------- */
  function rollover() {
    const t = today();
    if (S.lastDay >= t) return;
    let failed = [], failedDays = new Set();
    const start = daysBetween(S.lastDay, t) > 14 ? addDays(t, -14) : S.lastDay;
    for (let k = start; k < t; k = addDays(k, 1)) {
      for (const q of S.quests) if (isSched(q, k) && !q.done[k]) { failed.push([q.name, k]); failedDays.add(k); }
    }
    S.lastDay = t;
    if (failed.length && S.awakened) {
      const pen = Math.min(S.player.gold, failed.length * 10);
      S.player.gold -= pen;
      log(`<b style="color:var(--red)">Penalty</b>: ${failed.length} quest${failed.length > 1 ? 's' : ''} failed, -${pen}G`);
      const st = S.story, storyRows = [];
      const dd = Math.min(failedDays.size, 5 - st.dread);
      if (dd > 0) { st.dread += dd; storyRows.push(['Dread', `<span style="color:var(--red)">+${dd} (${st.dread}/5)</span>`]); }
      const WAIT = { ines: 'Ines waited at the clinic. You never came.', kaito: 'Kaito trained alone. He noticed.', oye: 'Oye held a job for you. He gave it away.' };
      for (const k of failedDays) {
        const met = BOND_KEYS.filter((b) => st.met[b]);
        if (!met.length) break;
        const b = met[Math.floor(Math.random() * met.length)];
        st.aff[b] = clamp(st.aff[b] - 1, -5, 10);
        storyRows.push([WAIT[b], `<span style="color:var(--red)">${ST.CAST[b].n.split(' ')[0]} −1</span>`]);
        journal(`${fmtDate(k)}: ${WAIT[b]}`);
      }
      if (st.dread >= 3) storyRows.push(['The Hollow Hour', '<span style="color:var(--red)">is open</span>']);
      enqueue((done) => {
        flash('red'); shake(); sfx.warn(); haptic(3);
        const shown = failed.slice(0, 5).map(([n, k]) => [esc(n), `<span style="color:var(--red)">FAILED · ${fmtDate(k)}</span>`]);
        if (failed.length > 5) shown.push([`+${failed.length - 5} more`, '']);
        openOverlay(`${head('WARNING', '', '!')}
          <div class="ov-body"><div class="ov-big" style="font-size:30px;color:#fff;text-shadow:0 0 20px var(--red)">PENALTY</div>
          <div class="ov-sub">Assigned daily quests were left incomplete.<br>The System has applied a penalty.</div>
          ${rows([...shown, ['Gold confiscated', `-${pen}G`], ['Quest streaks', 'reset'], ...storyRows])}
          <button class="btn danger block" data-ov="ok">Acknowledge</button></div>`, 'red');
        ov.querySelector('[data-ov=ok]').onclick = done;
      });
    }
    save();
  }

  /* ---------------- gates ---------------- */
  function clearGate(id) {
    const g = S.gates.find((x) => x.id === id); if (!g || g.cleared) return;
    g.cleared = today();
    S.stats.gatesCleared++; if (g.rank === 'S') S.stats.sCleared++;
    addResolve(GATE[g.rank].ess + 1);
    const R0 = GATE[g.rank], km = g.keyed ? 1.5 : 1;
    const R = { xp: Math.round(R0.xp * km), gold: Math.round(R0.gold * km), ess: R0.ess + (g.keyed ? 1 : 0), sx: Math.round(R0.sx * km) };
    const loot = [];
    if (g.keyed || Math.random() < 0.5) loot.push(genGear(g.rank, g.keyed ? 1 : 0));
    if (Math.random() < 0.22) loot.push(def(addItem('key', 1, { rank: g.rank })));
    if (Math.random() < 0.3) loot.push(def(addItem('heal')));
    closeSheet();
    log(`Gate cleared: <b>${esc(g.name)}</b> [${g.rank}]`);
    enqueue((done) => {
      flash(); shake(); sfx.clear(); haptic(3);
      addBurst(A.RANK_COLORS[g.rank]);
      setTimeout(() => burst(MW / 2, MH * 0.35, A.RANK_COLORS[g.rank], 90, 2), 80);
      openOverlay(`${head('DUNGEON CLEAR', `${g.rank}-RANK`)}
        <div class="ov-body"><div style="width:160px;height:160px;margin:0 auto;filter:saturate(.3) brightness(.7)">${A.gatePortal(g.seed, g.rank)}</div>
        <div class="ov-big" style="font-size:28px">GATE CLOSED</div>
        <div class="ov-sub">${esc(g.name)}</div>
        ${rows([['Experience', `+${R.xp} XP`], ['Gold', `+${R.gold}G`], [STAT_NAMES[g.stat], `+${R.sx} ${g.stat} XP`], ['Shade essence', `+${R.ess}`], ['Story resolve', `+${R0.ess + 1}`], ...loot.map(lootRow)])}
        <button class="btn block" data-ov="ok">Collect</button></div>`);
      ov.querySelector('[data-ov=ok]').onclick = () => {
        const c = centerOf(ov.querySelector('[data-ov=ok]'));
        gain(R.xp, R.gold, g.stat, c, R.sx);
        S.essence += R.ess;
        while (S.essence >= ESS_NEED) {
          S.essence -= ESS_NEED;
          S.pending.push({ seed: (Math.random() * 2 ** 31) | 0, rank: g.rank, source: g.name });
        }
        save(); renderAll(); checkTitles();
        done();
        if (S.pending.length) bindCeremony();
      };
    });
  }

  /* ---------------- shade binding ---------------- */
  function bindCeremony() {
    enqueue((done) => {
      const p = S.pending[0];
      if (!p) { done(); return; }
      const art = A.shadeSVG(p.seed, p.rank, { dark: true });
      openOverlay(`${head('SHADE DETECTED', `${p.rank}-RANK`, '◆')}
        <div class="ov-body">
          <div class="ov-sub" style="margin-bottom:4px">Essence has gathered into a form.<br>It waits at the edge of the dark.</div>
          <div class="bind-stage">${art.svg}</div>
          <div class="ov-name" style="opacity:0">${esc(art.name)}</div>
          <div class="ov-epi" style="opacity:0">${esc(art.epithet)} · ${art.cls}</div>
          <div style="height:14px"></div>
          <button class="hold" data-hold><div class="fill"></div><span>HOLD TO BIND</span></button>
        </div>`, 'violet');
      manaHueTarget = 265;
      const btn = ov.querySelector('[data-hold]'), fill = btn.querySelector('.fill'), stage = ov.querySelector('.bind-stage svg');
      let t0 = 0, raf = 0, prog = 0, finished = false;
      const DUR = 1400;
      const tick = (t) => {
        if (!t0) t0 = t;
        prog = clamp((t - t0) / DUR, 0, 1);
        fill.style.width = prog * 100 + '%';
        stage.style.filter = `brightness(${1 + prog * 1.4}) drop-shadow(0 0 ${prog * 20}px ${art.color})`;
        if (Math.random() < 0.3) { const c = centerOf(stage); burst(c[0] + (Math.random() - 0.5) * 160, c[1] + 80, art.color, 2, 0.5); }
        if (prog >= 1) return finish();
        raf = requestAnimationFrame(tick);
      };
      const start = (e) => { e.preventDefault(); if (finished) return; btn.classList.add('holding'); t0 = 0; holdStart(); haptic(); raf = requestAnimationFrame(tick); };
      const stop = () => {
        if (finished) return; cancelAnimationFrame(raf); holdStop(); btn.classList.remove('holding');
        fill.style.transition = 'width .3s'; fill.style.width = '0'; stage.style.filter = ''; setTimeout(() => (fill.style.transition = ''), 300);
      };
      const finish = () => {
        finished = true; holdStop(); btn.classList.remove('holding');
        flash('violet'); shake(); sfx.bindFinish(); haptic(3);
        const c = centerOf(stage); burst(c[0], c[1], art.color, 90, 2);
        stage.classList.remove('unbound'); stage.style.filter = `drop-shadow(0 0 14px ${art.color})`;
        ov.querySelector('.ov-name').style.cssText = 'opacity:1;transition:opacity .6s .3s';
        ov.querySelector('.ov-epi').style.cssText = 'opacity:1;transition:opacity .6s .6s';
        S.pending.shift();
        S.shades.unshift({ id: rid(), seed: p.seed, rank: p.rank, source: p.source, born: today() });
        log(`Shade bound: <b>${esc(art.name)}</b> [${p.rank}]`);
        save(); renderAll(); checkTitles();
        btn.outerHTML = `<button class="btn violet block" data-ov="ok">Join the army</button>`;
        ov.querySelector('[data-ov=ok]').onclick = () => { manaHueTarget = currentTab === 'army' ? 265 : 195; done(); if (S.pending.length) bindCeremony(); };
      };
      btn.addEventListener('pointerdown', start);
      btn.addEventListener('pointerup', stop); btn.addEventListener('pointerleave', stop); btn.addEventListener('pointercancel', stop);
    });
  }

  /* ---------------- rendering ---------------- */
  let currentTab = 'status';
  const scr = (n) => $('#s-' + n);

  function renderStatus() {
    const p = S.player, li = levelInfo(), r = rankOf(li.L);
    const tq = todayQuests(), dn = tq.filter((q) => q.done[today()]).length;
    const ps = perfectStreak();
    const day = daysBetween(S.created, today()) + 1;
    const C = 2 * Math.PI * 36, frac = tq.length ? dn / tq.length : 0;
    scr('status').innerHTML = `
      <div class="vista">${A.vista(today())}<div class="stamp">DAY ${day} · ${today().replace(/-/g, '.')}</div>
        ${S.dev.on ? '<button class="devchip" data-act="dev">DEV</button>' : ''}
        <button class="gear" data-act="settings" aria-label="Settings"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg></button></div>
      <div class="hero">
        <div class="sys">
          <div class="hero-top">
            <div class="lvl"><div class="num">${li.L}</div><div class="lab">LEVEL</div></div>
            <div class="who"><div class="name">${esc(p.name || 'Player')}</div><div class="title">${esc(p.title)}</div>
              <div class="mono dim" style="font-size:12px;margin-top:4px">CLASS: ${esc(classOf())}</div></div>
            ${A.rankSigil(r, 66)}
          </div>
          <div class="bar" id="xpbar"><i style="width:${(li.into / li.need) * 100}%"></i></div>
          <div class="bar-meta"><span>EXP</span><span><b>${li.into}</b> / ${li.need}</span></div>
          <div class="chips">
            <span class="chip gold">◈ ${p.gold}G</span>
            <span class="chip fire">🔥 ${ps} day${ps === 1 ? '' : 's'}</span>
            <span class="chip vio">◆ ${S.shades.length} shade${S.shades.length === 1 ? '' : 's'}</span>
          </div>
        </div>
        <div class="sys">
          ${head('STATUS', `PWR ${STATS.reduce((a, s) => a + statVal(s), 0)}`)}
          <div class="stats2">
            ${STATS.map((s) => { const gb = gearBonus(s); return `<div class="stat2" style="--c:${STAT_C[s]}"><span class="g">${A.glyph(s, 18)}</span>
              <div class="sb"><div class="sr"><span class="k">${s}</span><span class="nm">${STAT_NAMES[s]}</span><span class="v">LV ${statLevel(s)}${gb ? `<i>+${gb}</i>` : ''}</span></div>
              <div class="sbar"><i style="width:${statProg(s)}%"></i></div><div class="sp mono">${statProg(s)}/100</div></div></div>`; }).join('')}
          </div>
          <div class="eqrow">${['weapon', 'armor', 'acc'].map((sl) => { const it = equipped().find((x) => x.slot === sl); return `<button class="eqs" data-act="bag">${it ? A.itemIcon(it.icon, it.r, 36) : `<span class="mono dim">${SLOT_NAME[sl].slice(0, 3).toUpperCase()}</span>`}</button>`; }).join('')}<span class="mono dim" style="font-size:11px;margin-left:auto;align-self:center">${gearPerks().map((k) => PERKS[k].n).join(' · ') || 'Equipment'}</span></div>
        </div>
        <div class="sys">
          ${head('TODAY', `<span class="timer" data-timer></span>`)}
          <div class="ring-wrap">
            <svg class="ring" viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - frac)}"/><text x="42" y="49" text-anchor="middle">${dn}/${tq.length}</text></svg>
            <div style="flex:1">
              <div style="font-weight:600;font-size:16px">${!tq.length ? 'No quests today' : dn === tq.length ? 'All daily quests cleared' : `${tq.length - dn} quest${tq.length - dn > 1 ? 's' : ''} remaining`}</div>
              <div class="dim" style="font-size:13px;margin:4px 0 10px">${dn === tq.length && tq.length ? 'The System acknowledges your effort.' : 'Failure to complete will result in a penalty.'}</div>
              <button class="btn" style="padding:9px 14px;font-size:12px" data-act="tab" data-tab="quests">Open quests</button>
            </div>
          </div>
        </div>
        <div class="sys">
          ${head('SYSTEM LOG')}
          <div class="log">${S.log.slice(0, 7).map((l) => `<div><span style="opacity:.5">[${new Date(l.t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}]</span> ${l.text}</div>`).join('') || '<div>Awaiting activity…</div>'}</div>
        </div>
      </div>`;
    tickTimers();
  }
  function classOf() {
    const top = STATS.map((s) => [s, statLevel(s)]).sort((a, b) => b[1] - a[1]);
    if (top[0][1] - top[4][1] < 2) return 'Unawakened Talent';
    const m = { STR: 'Vanguard', AGI: 'Phantom', VIT: 'Warden', INT: 'Sage', WIL: 'Ascetic' };
    const m2 = { STR: 'Berserker', AGI: 'Duelist', VIT: 'Paladin', INT: 'Archmage', WIL: 'Monk' };
    return top[0][1] - top[1][1] >= 4 ? m2[top[0][0]] : m[top[0][0]];
  }

  function questCard(q, active) {
    const k = today(), done = !!q.done[k], st = streakOf(q);
    const xp = Math.round(DIFF[q.diff].xp * (1 + Math.min(done ? st - 1 : st, 20) * 0.025));
    return `<div class="quest ${done ? 'done' : ''} ${active ? '' : 'off'}" style="--c:${STAT_C[q.stat]}" data-act="${active ? 'toggle' : ''}" data-id="${q.id}">
      <div class="sweep"></div>
      <div class="box"><svg viewBox="0 0 24 24"><path d="M5 12.5 L10 17.5 L19 7"/></svg></div>
      <div class="qb"><div class="qn">${esc(q.name)}</div>
        <div class="qm"><span class="g">${A.glyph(q.stat, 13)}${q.stat}</span><span class="diff">${'◆'.repeat(q.diff)}${'◇'.repeat(3 - q.diff)}</span><span>${active ? `+${xp}XP · +${DIFF[q.diff].sx} ${q.stat}` : q.days.length === 7 ? 'daily' : q.days.map((d) => DOW[d]).join('')}</span><span class="streak">${st ? '🔥' + st : ''}</span></div></div>
      <button class="more" data-act="editq" data-id="${q.id}" aria-label="Edit"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg></button>
    </div>`;
  }
  function renderQuests() {
    const tq = todayQuests(), other = S.quests.filter((q) => !isSched(q, today()));
    const dn = tq.filter((q) => q.done[today()]).length;
    scr('quests').innerHTML = `
      <div class="h1"><span class="glitch">Daily Quests</span><small class="timer" data-timer></small></div>
      <div class="sys">
        ${head('QUEST INFO', fmtDate(today()).toUpperCase())}
        <div class="daily-head"><div class="daily-goal">GOAL <b data-qcount>${dn}/${tq.length}</b></div><div class="mono dim" style="font-size:12px">Clear all → bonus</div></div>
        ${tq.length ? tq.map((q) => questCard(q, true)).join('') : `<div class="empty">No quests assigned for today.<br>Tap <b style="color:var(--cyan)">◆+</b> to add one.</div>`}
      </div>
      ${other.length ? `<div class="label section-t">Not scheduled today</div>${other.map((q) => questCard(q, false)).join('')}` : ''}
      <div class="mono dim" style="font-size:12px;text-align:center;margin-top:14px;line-height:1.6">Streaks multiply XP (up to +50%).<br>Missed quests cost gold at midnight.</div>`;
    tickTimers();
  }
  function updateQuestHeader() {
    const tq = todayQuests(), dn = tq.filter((q) => q.done[today()]).length;
    const el = $('[data-qcount]'); if (el) el.textContent = `${dn}/${tq.length}`;
  }

  function renderGates() {
    const open = S.gates.filter((g) => !g.cleared).sort((a, b) => (a.due || '9999') .localeCompare(b.due || '9999') || RANKS.indexOf(b.rank) - RANKS.indexOf(a.rank));
    const cleared = S.gates.filter((g) => g.cleared).sort((a, b) => b.cleared.localeCompare(a.cleared)).slice(0, 12);
    const t = today();
    scr('gates').innerHTML = `
      <div class="h1"><span>Gates</span><small>${open.length} OPEN</small></div>
      <div class="sys violet">
        ${head('SHADE ESSENCE', `${S.essence}/${ESS_NEED}`, '◆')}
        <div class="essence"><div class="pips">${Array.from({ length: ESS_NEED }, (_, i) => `<i class="${i < S.essence ? 'on' : ''}"></i>`).join('')}</div>
        <div class="dim" style="font-size:13px;line-height:1.4">Clearing gates gathers essence. At ${ESS_NEED}, a shade rises to be bound.</div></div>
      </div>
      ${open.length ? `<div class="gate-list">${open.map((g) => {
        const od = g.due && g.due < t;
        return `<button class="gate ${od ? 'overdue' : ''}" style="--rc:${A.RANK_COLORS[g.rank]}" data-act="gate" data-id="${g.id}">
          <div class="art">${A.gatePortal(g.seed, g.rank)}</div><span class="rk">${g.rank}</span>${g.keyed ? '<span class="keyed">🗝</span>' : ''}
          <div class="gn">${esc(g.name)}</div>
          <div class="gm"><span style="color:${STAT_C[g.stat]}">${g.stat}</span><span class="due">${g.due ? (od ? 'OVERDUE' : g.due === t ? 'TODAY' : fmtDate(g.due)) : '—'}</span></div></button>`;
      }).join('')}</div>` : `<div class="empty"><div style="width:150px;height:150px;margin:0 auto;opacity:.6">${A.gatePortal(7, 'E')}</div>No open gates.<br>Gates are one-time tasks and goals — bigger ones are higher rank.<br>Tap <b style="color:var(--cyan)">◆+</b> to open one.</div>`}
      ${cleared.length ? `<div class="label section-t">Recently cleared</div>${cleared.map((g) => `<div class="reward" style="border-color:var(--line-dim)"><span class="rk" style="color:${A.RANK_COLORS[g.rank]};font-weight:700;width:18px">${g.rank}</span><span class="rn dim" style="text-decoration:line-through">${esc(g.name)}</span><span class="mono dim" style="font-size:12px">${fmtDate(g.cleared)}</span><button class="more" style="color:var(--dim);width:30px" data-act="delgate" data-id="${g.id}">✕</button></div>`).join('')}` : ''}`;
  }

  function renderArmy() {
    const w = { E: 1, D: 2, C: 4, B: 7, A: 11, S: 16 };
    const power = S.shades.reduce((a, s) => a + w[s.rank], 0);
    scr('army').innerHTML = `
      <div class="h1"><span>Shadow Army</span><small>${S.shades.length} BOUND</small></div>
      <div class="sys violet">
        ${head('LEGION', `PWR ${power}`, '◆')}
        <div class="row" style="text-align:center">${RANKS.map((r) => `<div><div style="font-weight:700;color:${A.RANK_COLORS[r]};text-shadow:0 0 8px ${A.RANK_COLORS[r]}">${r}</div><div class="mono" style="font-size:15px">${S.shades.filter((s) => s.rank === r).length}</div></div>`).join('')}</div>
      </div>
      ${S.shades.length ? `<div class="army">${S.shades.map((s) => {
        const a = A.shadeSVG(s.seed, s.rank);
        return `<button class="shade" style="--rc:${A.RANK_COLORS[s.rank]}" data-act="shade" data-id="${s.id}"><div class="art">${a.svg}</div><span class="rk">${s.rank}</span><div class="sn">${esc(a.name)}</div><div class="sc">${a.cls}</div></button>`;
      }).join('')}</div>` : `<div class="empty"><div class="art">${A.shadeSVG(424242, 'B', { dark: true }).svg}</div>Your army is empty.<br>Clear gates to gather essence, or hold a 7-day perfect streak — shades answer to discipline.</div>`}
      ${S.pending.length ? `<button class="btn violet block" style="margin-top:14px" data-act="bindpending">${S.pending.length} shade${S.pending.length > 1 ? 's' : ''} waiting — bind now</button>` : ''}`;
  }

  let bagTab = 'inv', bagFilter = 'all';
  const STORE = [['heal', 60], ['tonic', 90], ['shard', 150], ['crystal', 600]];
  function renderShop() {
    const p = S.player, el = scr('shop');
    const tabs = `<div class="seg bagtabs">${[['inv', 'Inventory'], ['shop', 'Shop'], ['titles', 'Titles']].map(([k, l]) => `<button class="${bagTab === k ? 'on' : ''}" data-act="bagtab" data-t="${k}">${l}</button>`).join('')}</div>`;
    let body = '';
    if (bagTab === 'inv') {
      const items = S.inv.map((x) => ({ x, d: def(x) }));
      const F = { all: () => true, gear: (d) => ['weapon', 'armor', 'acc'].includes(d.slot), cons: (d) => d.slot === 'cons', key: (d) => d.slot === 'key', quest: (d) => d.slot === 'quest' };
      const shown = items.filter(({ d }) => F[bagFilter](d)).sort((a, b) => (b.d.r || 0) - (a.d.r || 0));
      const eqIds = Object.values(S.equip);
      body = `
        <div class="sys">${head('EQUIPMENT', gearPerks().length ? gearPerks().map((k) => PERKS[k].n).join(' · ') : '')}
          <div class="eqslots">${['weapon', 'armor', 'acc'].map((sl) => { const it = equipped().find((x) => x.slot === sl); return `<button class="eqslot" ${it ? `data-act="item" data-id="${it.id}"` : `data-act="bagfilter" data-f="gear"`} style="${it ? `--rc:${RAR[it.r].c}` : ''}">${it ? A.itemIcon(it.icon, it.r, 54) : '<span class="plus">+</span>'}<div class="eqn">${it ? esc(it.n) : SLOT_NAME[sl]}</div></button>`; }).join('')}</div>
          <div class="gearsum">${STATS.filter((s) => gearBonus(s)).map((s) => `<span style="color:${STAT_C[s]}">${s} +${gearBonus(s)}</span>`).join(' · ') || '<span class="dim">No bonuses yet. Clear gates for gear.</span>'}</div>
        </div>
        <div class="seg bagf">${[['all', 'All'], ['gear', 'Gear'], ['cons', 'Use'], ['key', 'Keys'], ['quest', 'Quest']].map(([k, l]) => `<button class="${bagFilter === k ? 'on' : ''}" data-act="bagfilter" data-f="${k}">${l}</button>`).join('')}</div>
        ${shown.length ? `<div class="invgrid">${shown.map(({ x, d }) => `<button class="cell ${x.isNew ? 'new' : ''}" style="--rc:${RAR[d.r || 0].c}" data-act="item" data-id="${x.id}">${A.itemIcon(d.icon, d.r, 52)}${(x.qty || 1) > 1 ? `<b class="qty">×${x.qty}</b>` : ''}${eqIds.includes(x.id) ? '<b class="eq">E</b>' : ''}${d.rank && d.slot !== 'quest' ? `<b class="rk2">${d.rank}</b>` : ''}</button>`).join('')}</div>`
          : `<div class="empty">Nothing here yet.<br>Gates drop gear and keys. Level-ups give supply crates.</div>`}`;
      if (S.bagNew) { S.bagNew = false; setTimeout(() => { S.inv.forEach((x) => delete x.isNew); save(); updateDots(); }, 4000); }
    } else if (bagTab === 'shop') {
      body = `
        <div class="sys gold">${head('REWARDS', '', '◈')}
          ${S.rewards.length ? S.rewards.map((r) => `<div class="reward"><span class="rn">${esc(r.name)}</span><button class="more" style="color:var(--dim);width:30px" data-act="editr" data-id="${r.id}"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg></button><button class="buy" data-act="buy" data-id="${r.id}" ${p.gold < r.cost ? 'disabled' : ''}>${r.cost}G</button></div>`).join('') : `<div class="empty">Set real-life rewards and spend the gold you earn on them.<br>Tap <b style="color:var(--gold)">◆+</b> to add one.</div>`}
        </div>
        <div class="sys">${head('SYSTEM STORE', '', '◆')}
          ${STORE.map(([k, price]) => { const d = ITEMDB[k]; return `<div class="reward store"><span class="ic">${A.itemIcon(d.icon, d.r, 40)}</span><span class="rn">${esc(d.n)}<small>${esc(d.desc)}</small></span><button class="buy" data-act="storebuy" data-k="${k}" ${p.gold < price ? 'disabled' : ''}>${price}G</button></div>`; }).join('')}
        </div>`;
    } else {
      body = `<div class="sys gold">
        ${head('TITLES', `${p.titles.length}/${TITLES.length}`, '★')}
        <div class="titles">${TITLES.map((t) => { const hs = p.titles.includes(t.id); return `<button class="ttl ${hs ? '' : 'lock'}" ${hs ? `data-act="equip" data-t="${esc(t.id)}"` : `data-act="titlehint" data-t="${esc(t.d)}"`} style="${p.title === t.id ? 'background:rgba(255,204,77,.15);box-shadow:0 0 10px rgba(255,204,77,.3)' : ''}">${hs ? esc(t.id) : '???'}</button>`; }).join('')}</div>
        <div class="mono dim" style="font-size:12px;margin-top:10px">Tap an unlocked title to equip it.</div>
      </div>`;
    }
    el.innerHTML = `<div class="h1"><span>Bag</span><small style="color:var(--gold);font-size:16px">◈ ${p.gold}G</small></div>${tabs}${body}`;
  }
  function updFab() { $('#fab').classList.toggle('hide', !(['quests', 'gates'].includes(currentTab) || (currentTab === 'shop' && bagTab === 'shop'))); }
  function storeBuy(k, btn) {
    const price = (STORE.find((x) => x[0] === k) || [])[1];
    if (S.player.gold < price) { toast('Not enough gold', 'red'); return; }
    S.player.gold -= price; const d = addItem(k); S.bagNew = false;
    const c = centerOf(btn); burst(c[0], c[1], '#ffcc4d', 24); floatText(c[0], c[1] - 18, `-${price}G`, '#ffcc4d');
    sfx.coin(); haptic(); save(); renderShop(); renderStatus(); toast(`Bought ${esc(d.n)}`);
  }
  function itemSheet(id) {
    const x = S.inv.find((i) => i.id === id); if (!x) return;
    const d = def(x), rc = RAR[d.r || 0].c, isGear = ['weapon', 'armor', 'acc'].includes(d.slot), isEq = S.equip[d.slot] === x.id;
    const cur = isGear && !isEq ? equipped().find((e) => e.slot === d.slot) : null;
    const cmp = cur ? `<div class="cmp">Replacing <b style="color:${RAR[cur.r].c}">${esc(cur.n)}</b><br>${STATS.map((s) => { const dv = ((d.stats || {})[s] || 0) - ((cur.stats || {})[s] || 0); return dv ? `<span style="color:${dv > 0 ? '#42f5c8' : 'var(--red)'}">${s} ${dv > 0 ? '+' : ''}${dv}</span>` : ''; }).filter(Boolean).join(' · ') || 'Same stats'}</div>` : '';
    openSheet(`<div class="sys" style="margin:0;--line:${rc}88">
      <div class="itemhead">${A.itemIcon(d.icon, d.r, 84)}<div><div class="label" style="color:${rc}">${RAR[d.r || 0].n} ${SLOT_NAME[d.slot]}${d.rank ? ` · ${d.rank}-Rank` : ''}</div>
        <div class="itn">${esc(d.n)}</div>${(x.qty || 1) > 1 ? `<div class="mono dim">Owned: ${x.qty}</div>` : ''}</div></div>
      ${d.stats ? `<div class="itstats">${statLine(d)}</div>` : ''}
      ${d.perk ? `<div class="itperk"><b>${PERKS[d.perk].n}</b> — ${PERKS[d.perk].d}</div>` : ''}
      <div class="itdesc">${esc(d.desc || '')}</div>
      ${cmp}
      <div class="itbtns">
        ${isGear ? `<button class="btn block" id="it-eq">${isEq ? 'Unequip' : 'Equip'}</button>` : ''}
        ${d.use && ['resolve', 'statxp'].includes(d.use) ? `<button class="btn block" id="it-use">Use</button>` : ''}
        ${d.use === 'heal' || d.use === 'focus' ? `<div class="mono dim" style="font-size:12px;text-align:center">Usable during story fights.</div>` : ''}
        ${d.slot === 'key' ? `<div class="mono dim" style="font-size:12px;text-align:center">Open a gate's details to use this key.</div>` : ''}
        ${d.slot !== 'quest' && !isEq ? `<button class="btn ghost block" id="it-sell">Salvage for ${itemValue(d)}G</button>` : ''}
        ${d.slot === 'quest' ? `<div class="mono dim" style="font-size:12px;text-align:center">Quest item — kept for the story.</div>` : ''}
      </div></div>`);
    const eqb = $('#it-eq'); if (eqb) eqb.onclick = () => { S.equip[d.slot] = isEq ? null : x.id; save(); sfx.stat(); haptic(); closeSheet(); renderAll(); toast(isEq ? 'Unequipped' : `Equipped ${esc(d.n)}`); };
    const sb = $('#it-sell'); if (sb) sb.onclick = () => { const v = itemValue(d); x.qty = (x.qty || 1) - 1; if (x.qty <= 0 || !STACK.includes(d.slot)) S.inv = S.inv.filter((i) => i !== x); S.player.gold += v; save(); sfx.coin(); closeSheet(); renderAll(); toast(`Salvaged for ${v}G`, 'gold'); };
    const ub = $('#it-use'); if (ub) ub.onclick = () => {
      if (d.use === 'resolve') { addResolve(d.v); takeItem(x.k); save(); closeSheet(); renderAll(); toast(`+${d.v} Resolve`); sfx.check(); }
      else if (d.use === 'statxp') {
        closeSheet();
        setTimeout(() => {
          openSheet(`<div class="sys" style="margin:0">${head('ATTRIBUTE CRYSTAL')}<div class="ov-sub" style="text-align:left">Choose a stat to receive +${d.v} XP.</div>${statSeg('STR')}<div style="height:14px"></div><button class="btn block" id="cr-ok">Absorb</button></div>`);
          bindSegs(sheet);
          $('#cr-ok').onclick = () => { const s = segVal(sheet, 'stat'); takeItem('crystal'); gain(0, 0, s, [MW / 2, MH / 2], d.v); save(); closeSheet(); renderAll(); flash('cyan'); };
        }, 320);
      }
    };
  }

  function renderAll() { renderStatus(); renderQuests(); renderGates(); renderArmy(); renderShop(); renderStory(); updateDots(); }
  function updateDots() {
    const tq = todayQuests();
    $('#qdot').classList.toggle('show', S.awakened && tq.some((q) => !q.done[today()]));
    $('#sdot').classList.toggle('show', false);
    $('#bdot').classList.toggle('show', !!S.bagNew);
    $('#adot').classList.toggle('show', S.pending.length > 0);
    $('#stdot').classList.toggle('show', S.awakened && !storyLock() && S.story.node !== 'END');
  }

  function tickTimers() {
    const now = new Date(), mid = new Date(now); mid.setHours(24, 0, 0, 0);
    const s = Math.floor((mid - now) / 1000);
    const t = `⏱ ${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    $$('[data-timer]').forEach((el) => (el.textContent = t));
  }
  setInterval(() => {
    if (!document.hidden && $$('.screen.on [data-timer]').length) tickTimers();
    if (S.awakened && S.lastDay < today()) { rollover(); renderAll(); }
  }, 1000);

  /* ---------------- navigation ---------------- */
  function go(tab) {
    currentTab = tab;
    $$('.screen').forEach((s) => s.classList.toggle('on', s.id === 's-' + tab));
    $$('.tab').forEach((t) => t.classList.toggle('on', t.dataset.tab === tab));
    const fab = $('#fab');
    updFab();
    manaHueTarget = tab === 'army' ? 265 : tab === 'shop' ? 45 : tab === 'gates' ? 215 : tab === 'story' ? 330 : 195;
    if (tab === 'quests') setTimeout(() => $$('#s-quests .glitch').forEach((g) => { g.classList.remove('go'); void g.offsetWidth; g.classList.add('go'); }), 50);
    if (tab === 'status') {
      const bar = $('#xpbar'); if (bar) { bar.classList.remove('shine'); void bar.offsetWidth; bar.classList.add('shine'); }
    }
  }

  /* ---------------- sheets ---------------- */
  const sheet = $('#sheet'), scrim = $('#scrim');
  function openSheet(html) { sheet.innerHTML = `<div class="grab"></div>${html}`; sheet.scrollTop = 0; sheet.classList.add('on'); scrim.classList.add('on'); sfx.open(); }
  function closeSheet() { sheet.classList.remove('on'); scrim.classList.remove('on'); }
  scrim.addEventListener('click', closeSheet);
  // swipe down to close
  let sy = null;
  sheet.addEventListener('touchstart', (e) => { if (sheet.scrollTop <= 0) sy = e.touches[0].clientY; }, { passive: true });
  sheet.addEventListener('touchmove', (e) => { if (sy !== null && e.touches[0].clientY - sy > 90) { sy = null; closeSheet(); } }, { passive: true });
  sheet.addEventListener('touchend', () => (sy = null));

  const statSeg = (sel) => `<div class="seg" data-seg="stat">${STATS.map((s) => `<button type="button" class="${s === sel ? 'on' : ''}" data-v="${s}" style="--c:${STAT_C[s]}"><span class="g">${A.glyph(s, 15)}</span>${s}</button>`).join('')}</div>`;
  function bindSegs(root) {
    $$('[data-seg]', root).forEach((seg) => {
      const multi = seg.dataset.multi === '1';
      seg.addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b || !b.dataset.v) return;
        sfx.tap(); haptic();
        if (multi) b.classList.toggle('on');
        else { $$('button', seg).forEach((x) => x.classList.remove('on')); b.classList.add('on'); }
        seg.dispatchEvent(new CustomEvent('segchange'));
      });
    });
  }
  const segVal = (root, name) => $(`[data-seg=${name}] button.on`, root)?.dataset.v;
  const segVals = (root, name) => $$(`[data-seg=${name}] button.on`, root).map((b) => b.dataset.v);

  function questSheet(q) {
    const e = q || { name: '', stat: 'WIL', diff: 2, days: [0, 1, 2, 3, 4, 5, 6] };
    openSheet(`<div class="sys" style="margin:0">
      ${head(q ? 'EDIT QUEST' : 'NEW DAILY QUEST')}
      <div class="field"><span class="label">Quest</span><input class="inp" id="f-name" maxlength="60" placeholder="e.g. 50 push-ups" value="${esc(e.name)}"></div>
      <div class="field"><span class="label">Trains</span>${statSeg(e.stat)}<div class="hint" id="f-stathint">${STAT_NAMES[e.stat]}</div></div>
      <div class="field"><span class="label">Difficulty</span><div class="seg" data-seg="diff">${[1, 2, 3].map((d) => `<button type="button" class="${d === e.diff ? 'on' : ''}" data-v="${d}">${'◆'.repeat(d)} ${DIFF[d].n}</button>`).join('')}</div><div class="hint" id="f-diffhint"></div></div>
      <div class="field"><span class="label">Repeats on</span><div class="seg days" data-seg="days" data-multi="1">${DOW.map((d, i) => `<button type="button" class="${e.days.includes(i) ? 'on' : ''}" data-v="${i}">${d}</button>`).join('')}</div>
        <div class="seg" style="margin-top:8px"><button type="button" data-quick="all">Every day</button><button type="button" data-quick="wk">Weekdays</button><button type="button" data-quick="we">Weekends</button></div></div>
      <button class="btn block" id="f-save">${q ? 'Save changes' : 'Register quest'}</button>
      ${q ? `<div class="row" style="margin-top:10px"><button class="btn ghost" id="f-del" style="color:var(--red)">Delete quest</button></div>` : ''}
    </div>`);
    bindSegs(sheet);
    const upd = () => {
      const d = +segVal(sheet, 'diff'); $('#f-diffhint').textContent = `+${DIFF[d].xp} XP · +${DIFF[d].gold}G · +${DIFF[d].sx} stat XP per clear`;
      $('#f-stathint').textContent = STAT_NAMES[segVal(sheet, 'stat')];
    };
    upd(); $$('[data-seg]', sheet).forEach((s) => s.addEventListener('segchange', upd));
    $$('[data-quick]', sheet).forEach((b) => b.onclick = () => {
      const set = { all: [0, 1, 2, 3, 4, 5, 6], wk: [1, 2, 3, 4, 5], we: [0, 6] }[b.dataset.quick];
      $$('[data-seg=days] button', sheet).forEach((x) => x.classList.toggle('on', set.includes(+x.dataset.v))); sfx.tap(); haptic();
    });
    $('#f-save').onclick = () => {
      const name = $('#f-name').value.trim(); const days = segVals(sheet, 'days').map(Number).sort();
      if (!name) { shake($('#f-name')); toast('Name the quest', 'red'); return; }
      if (!days.length) { toast('Pick at least one day', 'red'); return; }
      if (q) Object.assign(q, { name, stat: segVal(sheet, 'stat'), diff: +segVal(sheet, 'diff'), days });
      else { S.quests.push({ id: rid(), name, stat: segVal(sheet, 'stat'), diff: +segVal(sheet, 'diff'), days, created: today(), done: {}, award: {} }); log(`Quest registered: <b>${esc(name)}</b>`); }
      save(); closeSheet(); renderAll(); sfx.check(); toast(q ? 'Quest updated' : 'Quest registered');
    };
    if (q) $('#f-del').onclick = () => confirmSheet(`Delete “${esc(q.name)}”? Its history and streak will be lost.`, () => { S.quests = S.quests.filter((x) => x.id !== q.id); save(); renderAll(); });
  }

  function gateSheet(g) {
    const e = g || { name: '', rank: 'D', stat: 'INT', due: '' };
    openSheet(`<div class="sys" style="margin:0">
      ${head(g ? 'EDIT GATE' : 'OPEN A GATE')}
      <div class="field"><span class="label">Objective</span><input class="inp" id="f-name" maxlength="70" placeholder="e.g. Finish the IN252 project" value="${esc(e.name)}"></div>
      <div class="field"><span class="label">Gate rank (size of the task)</span><div class="seg ranks" data-seg="rank">${RANKS.map((r) => `<button type="button" class="${r === e.rank ? 'on' : ''}" data-v="${r}" style="--c:${A.RANK_COLORS[r]};color:${A.RANK_COLORS[r]}">${r}</button>`).join('')}</div><div class="hint" id="f-rankhint"></div></div>
      <div class="field"><span class="label">Trains</span>${statSeg(e.stat)}</div>
      <div class="field"><span class="label">Deadline (optional)</span><input class="inp" type="date" id="f-due" value="${e.due || ''}"></div>
      <button class="btn block" id="f-save">${g ? 'Save changes' : 'Open gate'}</button>
      ${g ? `<div class="row" style="margin-top:10px"><button class="btn ghost" id="f-del" style="color:var(--red)">Delete gate</button></div>` : ''}
    </div>`);
    bindSegs(sheet);
    const upd = () => { const r = segVal(sheet, 'rank'); const R = GATE[r]; $('#f-rankhint').innerHTML = `${R.hint} · <span style="color:var(--cyan)">+${R.xp} XP</span> · +${R.sx} stat XP · <span style="color:var(--gold)">+${R.gold}G</span> · <span style="color:var(--violet)">+${R.ess} essence</span>`; };
    upd(); $('[data-seg=rank]', sheet).addEventListener('segchange', upd);
    $('#f-save').onclick = () => {
      const name = $('#f-name').value.trim();
      if (!name) { shake($('#f-name')); toast('Name the gate', 'red'); return; }
      const vals = { name, rank: segVal(sheet, 'rank'), stat: segVal(sheet, 'stat'), due: $('#f-due').value || null };
      if (g) Object.assign(g, vals);
      else {
        S.gates.push({ id: rid(), ...vals, created: today(), cleared: null, seed: (Math.random() * 2 ** 31) | 0 });
        log(`A <b>${vals.rank}-Rank</b> gate has opened`);
      }
      save(); closeSheet(); renderGates();
      if (!g) { flash('cyan'); sfx.open(); haptic(2); toast(`A ${vals.rank}-Rank gate has appeared`); }
    };
    if (g) $('#f-del').onclick = () => confirmSheet(`Delete gate “${esc(g.name)}”?`, () => { S.gates = S.gates.filter((x) => x.id !== g.id); save(); renderGates(); });
  }

  const keyFor = (g) => S.inv.filter((x) => x.k === 'key' && RANKS.indexOf(x.rank) >= RANKS.indexOf(g.rank)).sort((a, b) => RANKS.indexOf(a.rank) - RANKS.indexOf(b.rank))[0];
  function gateDetail(g) {
    const R = GATE[g.rank], c = A.RANK_COLORS[g.rank], t = today();
    openSheet(`<div class="sys" style="margin:0;--line:${c}88">
      ${head(`${g.rank}-RANK GATE`, g.due ? (g.due < t ? '<span style="color:var(--red)">OVERDUE</span>' : g.due === t ? 'DUE TODAY' : 'DUE ' + fmtDate(g.due).toUpperCase()) : '')}
      <div style="width:220px;height:220px;margin:-6px auto 0">${A.gatePortal(g.seed, g.rank, { live: true })}</div>
      <div style="text-align:center;font-size:20px;font-weight:700;margin:4px 0 2px">${esc(g.name)}</div>
      <div class="mono dim" style="text-align:center;font-size:12px">Opened ${fmtDate(g.created)} · trains <span style="color:${STAT_C[g.stat]}">${STAT_NAMES[g.stat]}</span></div>
      ${rows([['Clear reward', `+${Math.round(R.xp * (g.keyed ? 1.5 : 1))} XP · +${Math.round(R.gold * (g.keyed ? 1.5 : 1))}G`], ['Stat training', `+${Math.round(R.sx * (g.keyed ? 1.5 : 1))} ${g.stat} XP`], ['Shade essence', `+${R.ess + (g.keyed ? 1 : 0)}`], ...(g.keyed ? [['Gate Key', '<span style="color:var(--gold)">USED · loot guaranteed</span>']] : [])])}
      ${!g.keyed && keyFor(g) ? `<button class="btn gold block" id="f-key" style="margin-bottom:10px">Use ${keyFor(g).rank}-Rank Gate Key</button>` : ''}
      <button class="btn block" id="f-clear" style="border-color:${c};box-shadow:0 0 18px ${c}66">Clear gate</button>
      <div class="row" style="margin-top:10px"><button class="btn ghost" id="f-edit">Edit</button></div>
    </div>`);
    $('#f-clear').onclick = () => clearGate(g.id);
    const kb = $('#f-key'); if (kb) kb.onclick = () => { const k = keyFor(g); k.qty--; if (k.qty <= 0) S.inv = S.inv.filter((x) => x !== k); g.keyed = 1; save(); sfx.coin(); flash('cyan'); haptic(2); toast('Gate key used — rewards boosted'); gateDetail(g); renderGates(); };
    $('#f-edit').onclick = () => { closeSheet(); setTimeout(() => gateSheet(g), 300); };
  }

  function rewardSheet(r) {
    const e = r || { name: '', cost: 100 };
    openSheet(`<div class="sys gold" style="margin:0">
      ${head(r ? 'EDIT REWARD' : 'NEW REWARD', '', '◈')}
      <div class="field"><span class="label">Reward</span><input class="inp" id="f-name" maxlength="60" placeholder="e.g. Movie night" value="${esc(e.name)}"></div>
      <div class="field"><span class="label">Cost (gold)</span><input class="inp" id="f-cost" type="number" inputmode="numeric" min="1" value="${e.cost}">
        <div class="seg" style="margin-top:8px">${[50, 100, 250, 500, 1000].map((v) => `<button type="button" data-c="${v}">${v}</button>`).join('')}</div>
        <div class="hint">A normal daily quest pays ~8G. A full day pays ~60G.</div></div>
      <button class="btn gold block" id="f-save">${r ? 'Save' : 'Add reward'}</button>
      ${r ? `<div class="row" style="margin-top:10px"><button class="btn ghost" id="f-del" style="color:var(--red)">Delete reward</button></div>` : ''}
    </div>`);
    $$('[data-c]', sheet).forEach((b) => b.onclick = () => { $('#f-cost').value = b.dataset.c; sfx.tap(); haptic(); });
    $('#f-save').onclick = () => {
      const name = $('#f-name').value.trim(), cost = Math.max(1, parseInt($('#f-cost').value, 10) || 0);
      if (!name) { shake($('#f-name')); return; }
      if (r) Object.assign(r, { name, cost }); else S.rewards.push({ id: rid(), name, cost });
      save(); closeSheet(); renderShop();
    };
    if (r) $('#f-del').onclick = () => { S.rewards = S.rewards.filter((x) => x.id !== r.id); save(); closeSheet(); renderShop(); };
  }

  function confirmSheet(msg, yes) {
    closeSheet();
    setTimeout(() => {
      openSheet(`<div class="sys red" style="margin:0">${head('CONFIRM')}<div style="margin-bottom:16px;line-height:1.5">${msg}</div>
        <div class="row"><button class="btn ghost" id="c-no">Cancel</button><button class="btn danger" id="c-yes">Delete</button></div></div>`);
      $('#c-no').onclick = closeSheet;
      $('#c-yes').onclick = () => { yes(); closeSheet(); sfx.uncheck(); };
    }, 300);
  }

  function settingsSheet() {
    openSheet(`<div class="sys" style="margin:0">
      ${head('SETTINGS')}
      <div class="field"><span class="label">Player name</span><input class="inp" id="f-name" maxlength="24" value="${esc(S.player.name)}"></div>
      <div class="field"><span class="label">Feedback</span><div class="seg" data-seg="fb" data-multi="1">
        <button type="button" data-v="sound" class="${S.settings.sound ? 'on' : ''}">♪ Sound</button>
        <button type="button" data-v="haptics" class="${S.settings.haptics ? 'on' : ''}">≋ Haptics</button>
        <button type="button" data-v="saver" class="${S.settings.saver ? 'on' : ''}">⚡ Battery saver</button></div>
        <div class="hint">Haptics need iOS 18+. Battery saver turns off background particles and idle animations.</div></div>
      <div class="field"><span class="label">Developer</span><div class="seg" data-seg="dv" data-multi="1">
        <button type="button" data-v="dev" class="${S.dev.on ? 'on' : ''}" style="--c:#ff5ad8">⌘ Developer mode</button></div>
        ${S.dev.on ? `<button class="btn block" id="f-devtools" style="margin-top:10px;border-color:#ff5ad8;box-shadow:0 0 14px rgba(255,90,216,.35)">Open dev tools</button>` : `<div class="hint">Testing tools: infinite Resolve, skip level locks, god mode, grant items…</div>`}</div>
      <div class="field"><span class="label">Your data (stored only on this device)</span>
        <div class="row"><button class="btn ghost" id="f-exp">Export backup</button><button class="btn ghost" id="f-imp">Import</button></div></div>
      <button class="btn block" id="f-save">Save</button>
      <div style="height:22px"></div>
      <button class="hold" id="f-reset" style="border-color:var(--red);box-shadow:0 0 12px rgba(255,59,92,.3);font-size:12px;letter-spacing:.25em"><div class="fill" style="background:rgba(255,59,92,.6)"></div><span>HOLD TO ERASE EVERYTHING</span></button>
      <div class="mono dim" style="font-size:11px;text-align:center;margin-top:14px">THE SYSTEM · offline · v4</div>
    </div>`);
    bindSegs(sheet);
    $('#f-save').onclick = () => {
      S.player.name = $('#f-name').value.trim() || S.player.name;
      const fb = segVals(sheet, 'fb'); S.settings.sound = fb.includes('sound'); S.settings.haptics = fb.includes('haptics'); S.settings.saver = fb.includes('saver');
      S.dev.on = segVals(sheet, 'dv').includes('dev');
      applySaver(); save(); closeSheet(); renderAll();
    };
    $('#f-exp').onclick = exportData;
    const dvb = $('#f-devtools'); if (dvb) dvb.onclick = () => { closeSheet(); setTimeout(devSheet, 300); };
    $('#f-imp').onclick = () => $('#importer').click();
    const rb = $('#f-reset'), fill = rb.querySelector('.fill'); let t0, raf;
    const tk = (t) => { if (!t0) t0 = t; const p = (t - t0) / 2200; fill.style.width = Math.min(1, p) * 100 + '%'; if (p >= 1) { localStorage.removeItem(KEY); location.reload(); return; } raf = requestAnimationFrame(tk); };
    rb.addEventListener('pointerdown', (e) => { e.preventDefault(); t0 = 0; raf = requestAnimationFrame(tk); haptic(); });
    const st = () => { cancelAnimationFrame(raf); fill.style.width = 0; };
    rb.addEventListener('pointerup', st); rb.addEventListener('pointerleave', st); rb.addEventListener('pointercancel', st);
  }
  function applySaver() { document.body.classList.toggle('saver', !!S.settings.saver); wakeMana(); }
  function devSheet() {
    const st = S.story, L = levelInfo().L;
    const chOpts = ST.CHAPTERS.map((c) => `<button type="button" data-ch="${c.id}">${c.id === 'P' ? 'Pro' : c.id === 'E' ? 'Epi' : 'Ch' + c.id}</button>`).join('');
    openSheet(`<div class="sys" style="margin:0;--line:rgba(255,90,216,.6);--cyan:#ff5ad8">
      ${head('DEV TOOLS', `LV ${L} · ${S.player.gold}G`, '⌘')}
      <div class="field"><span class="label">Cheats</span><div class="seg" data-seg="dt" data-multi="1">
        <button type="button" data-v="infRes" class="${S.dev.infRes ? 'on' : ''}">∞ Resolve</button>
        <button type="button" data-v="noLock" class="${S.dev.noLock ? 'on' : ''}">Skip level locks</button>
        <button type="button" data-v="god" class="${S.dev.god ? 'on' : ''}">God mode</button>
        <button type="button" data-v="instant" class="${S.dev.instant ? 'on' : ''}">Instant text</button></div>
        <div class="hint">God mode: you take no damage and deal ×5.</div></div>
      <div class="field"><span class="label">Progress</span><div class="devgrid">
        <button data-d="lv1">+1 level</button><button data-d="lv5">+5 levels</button><button data-d="gold">+1000 gold</button>
        <button data-d="stats">+100 all stats</button><button data-d="resolve">+10 Resolve</button><button data-d="quests">Clear today's quests</button></div></div>
      <div class="field"><span class="label">Items</span><div class="devgrid">
        <button data-d="gear">Random gear</button><button data-d="legend">Legendary gear</button><button data-d="cons">Consumables ×3</button>
        <button data-d="keys">Gate keys E–S</button><button data-d="storyitems">All story items</button><button data-d="clearbag">Empty bag</button></div></div>
      <div class="field"><span class="label">Gates & army</span><div class="devgrid">
        <button data-d="gates">Spawn E–S gates</button><button data-d="shade">Bind a shade now</button><button data-d="essence">+2 essence</button></div></div>
      <div class="field"><span class="label">Story</span>
        <div class="seg" id="dv-ch">${chOpts}</div>
        <div class="devgrid" style="margin-top:8px">
          <button data-d="dread+">Dread +1 (${st.dread})</button><button data-d="dread-">Dread −1</button><button data-d="hollow">Trigger Hollow Hour</button>
          <button data-d="bond+">All bonds +2</button><button data-d="bond-">All bonds −2</button><button data-d="storyreset">Reset story</button></div></div>
      <div class="field"><span class="label">Time</span><div class="devgrid">
        <button data-d="missday">Simulate missed day</button><button data-d="perfect">Simulate perfect day</button><button data-d="reawaken">Replay onboarding</button></div>
        <div class="hint">Missed day rolls back the calendar one day so tonight's penalty runs now.</div></div>
      <button class="btn block" id="dv-done" style="border-color:#ff5ad8">Done</button>
    </div>`);
    bindSegs(sheet);
    $('[data-seg=dt]', sheet).addEventListener('segchange', () => { const v = segVals(sheet, 'dt'); for (const k of ['infRes', 'noLock', 'god', 'instant']) S.dev[k] = v.includes(k); save(); renderStory(); updateDots(); });
    $('#dv-done').onclick = () => { closeSheet(); renderAll(); };
    $$('#dv-ch [data-ch]', sheet).forEach((b) => b.onclick = () => {
      const i = ST.CHAPTERS.findIndex((c) => c.id === b.dataset.ch);
      st.done = ST.CHAPTERS.slice(0, i).map((c) => c.id); st.node = ST.CHAPTERS[i].start; st.paid = null; st.applied = {};
      save(); renderAll(); toast(`Story → ${ST.CHAPTERS[i].n}`); haptic();
    });
    sheet.querySelectorAll('[data-d]').forEach((b) => b.onclick = () => {
      const d = b.dataset.d, at = centerOf(b); sfx.tap(); haptic();
      const lvTo = (n) => { let x = 0; for (let k = 1; k < n; k++) x += need(k); return x; };
      if (d === 'lv1' || d === 'lv5') { const tgt = levelInfo().L + (d === 'lv1' ? 1 : 5); gain(lvTo(tgt) - S.player.totalXp, 0, null, at); }
      if (d === 'gold') { S.player.gold += 1000; floatText(at[0], at[1], '+1000G', '#ffcc4d'); }
      if (d === 'stats') STATS.forEach((s) => gain(0, 0, s, null, 100));
      if (d === 'resolve') addResolve(10);
      if (d === 'quests') todayQuests().filter((q) => !q.done[today()]).forEach((q) => toggleQuest(q.id, null));
      if (d === 'gear') lootBanner(genGear(rankOf(levelInfo().L)));
      if (d === 'legend') lootBanner(genGear(rankOf(levelInfo().L), 3));
      if (d === 'cons') ['heal', 'tonic', 'shard', 'crystal'].forEach((k) => addItem(k, 3));
      if (d === 'keys') RANKS.forEach((r) => addItem('key', 1, { rank: r }));
      if (d === 'storyitems') Object.keys(ST.ITEMS || {}).forEach((k) => { if (!has(k)) addItem(k, 1); });
      if (d === 'clearbag') { S.inv = []; S.equip = { weapon: null, armor: null, acc: null }; }
      if (d === 'gates') RANKS.forEach((r) => S.gates.push({ id: rid(), name: `Test ${r}-gate`, rank: r, stat: STATS[RANKS.indexOf(r) % 5], due: null, created: today(), cleared: null, seed: (Math.random() * 2 ** 31) | 0 }));
      if (d === 'shade') { S.pending.push({ seed: (Math.random() * 2 ** 31) | 0, rank: RANKS[Math.floor(Math.random() * 6)], source: 'Dev tools' }); closeSheet(); setTimeout(bindCeremony, 300); }
      if (d === 'essence') { S.essence += 2; while (S.essence >= ESS_NEED) { S.essence -= ESS_NEED; S.pending.push({ seed: (Math.random() * 2 ** 31) | 0, rank: 'C', source: 'Dev tools' }); } }
      if (d === 'dread+') st.dread = Math.min(5, st.dread + 1);
      if (d === 'dread-') st.dread = Math.max(0, st.dread - 1);
      if (d === 'hollow') { st.dread = 3; closeSheet(); setTimeout(() => { go('story'); openStory(); }, 300); }
      if (d === 'bond+' || d === 'bond-') BOND_KEYS.forEach((k) => { st.met[k] = 1; st.aff[k] = clamp((st.aff[k] || 0) + (d === 'bond+' ? 2 : -2), -5, 10); });
      if (d === 'storyreset') S.story = freshStory();
      if (d === 'missday') { S.lastDay = addDays(today(), -1); S.quests.forEach((q) => { if (q.created >= today()) q.created = addDays(today(), -1); delete q.done[addDays(today(), -1)]; }); closeSheet(); setTimeout(() => { rollover(); renderAll(); }, 300); }
      if (d === 'perfect') { todayQuests().filter((q) => !q.done[today()]).forEach((q) => toggleQuest(q.id, null)); }
      if (d === 'reawaken') { S.awakened = false; save(); location.reload(); return; }
      save(); renderAll();
      if (sheet.classList.contains('on') && !['shade', 'hollow', 'missday'].includes(d)) { const y = sheet.scrollTop; devSheet(); sheet.scrollTop = y; }
    });
  }
  async function exportData() {
    const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
    const name = `system-backup-${today()}.json`;
    try {
      const file = new File([blob], name, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'System backup' }); return; }
    } catch (e) { if (e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  $('#importer').addEventListener('change', async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const d = JSON.parse(await f.text());
      if (!d || !d.player || !Array.isArray(d.quests)) throw new Error('bad');
      S = Object.assign(fresh(), d); S.story = Object.assign(freshStory(), S.story || {}); save(); closeSheet(); renderAll(); toast('Backup restored');
    } catch (err) { toast('That file is not a System backup', 'red'); }
    e.target.value = '';
  });

  function shadeDetail(s) {
    const a = A.shadeSVG(s.seed, s.rank);
    manaHueTarget = 265;
    openOverlay(`${head('SHADE', `${s.rank}-RANK`, '◆')}
      <div class="ov-body"><div class="bind-stage" style="filter:drop-shadow(0 0 14px ${a.color})">${a.svg}</div>
      <div class="ov-name">${esc(a.name)}</div><div class="ov-epi">${esc(a.epithet)}</div>
      ${rows([['Class', a.cls], ['Rank', s.rank], ['Bound', fmtDate(s.born)], ['Origin', esc(s.source).slice(0, 26)]])}
      <button class="btn violet block" data-ov="ok">Dismiss</button></div>`, 'violet');
    ov.querySelector('[data-ov=ok]').onclick = closeOverlay;
  }

  /* ---------------- global input ---------------- */
  document.addEventListener('pointerdown', () => ac(), { once: true });
  document.addEventListener('click', (e) => {
    const tabBtn = e.target.closest('.tab');
    if (tabBtn) { if (tabBtn.dataset.tab !== currentTab) { sfx.tap(); haptic(); go(tabBtn.dataset.tab); } return; }
    const t = e.target.closest('[data-act]'); if (!t || !t.dataset.act) return;
    const id = t.dataset.id, act = t.dataset.act;
    if (act === 'toggle') { if (e.target.closest('.more')) return; toggleQuest(id, t); return; }
    sfx.tap();
    if (act === 'editq') { e.stopPropagation(); questSheet(S.quests.find((q) => q.id === id)); }
    else if (act === 'gate') gateDetail(S.gates.find((g) => g.id === id));
    else if (act === 'delgate') confirmSheet('Remove this cleared gate from the record?', () => { S.gates = S.gates.filter((g) => g.id !== id); save(); renderGates(); });
    else if (act === 'shade') shadeDetail(S.shades.find((s) => s.id === id));
    else if (act === 'bindpending') bindCeremony();
    else if (act === 'editr') rewardSheet(S.rewards.find((r) => r.id === id));
    else if (act === 'buy') buy(id, t);
    else if (act === 'equip') { S.player.title = t.dataset.t; save(); renderAll(); toast(`Title equipped: ${esc(t.dataset.t)}`, 'gold'); haptic(); }
    else if (act === 'titlehint') toast(`Locked — ${esc(t.dataset.t)}`);
    else if (act === 'settings') settingsSheet();
    else if (act === 'dev') devSheet();
    else if (act === 'tab') go(t.dataset.tab);
    else if (act === 'bag') { go('shop'); }
    else if (act === 'item') itemSheet(t.dataset.id);
    else if (act === 'bagtab') { bagTab = t.dataset.t; renderShop(); updFab(); }
    else if (act === 'bagfilter') { bagFilter = t.dataset.f; renderShop(); }
    else if (act === 'storebuy') storeBuy(t.dataset.k, t);
    else if (act === 'readstory') openStory();
  });
  $('#fab').addEventListener('click', () => {
    sfx.tap(); haptic();
    if (currentTab === 'quests') questSheet(); else if (currentTab === 'gates') gateSheet(); else if (currentTab === 'shop' && bagTab === 'shop') rewardSheet();
  });

  function buy(id, btn) {
    const r = S.rewards.find((x) => x.id === id); if (!r) return;
    if (S.player.gold < r.cost) { toast('Not enough gold', 'red'); return; }
    S.player.gold -= r.cost; S.stats.purchases++;
    log(`Reward claimed: <b>${esc(r.name)}</b> (-${r.cost}G)`);
    const c = centerOf(btn); burst(c[0], c[1], '#ffcc4d', 36); floatText(c[0], c[1] - 18, `-${r.cost}G`, '#ffcc4d');
    sfx.coin(); haptic(2); save(); checkTitles();
    setTimeout(() => {
      openOverlay(`${head('PURCHASE COMPLETE', '', '◈')}<div class="ov-body"><div class="ov-big" style="font-size:24px;color:var(--gold);text-shadow:0 0 18px rgba(255,204,77,.6)">${esc(r.name)}</div><div class="ov-sub">You earned this. Go enjoy it.</div><button class="btn gold block" data-ov="ok">Confirm</button></div>`, 'gold');
      ov.querySelector('[data-ov=ok]').onclick = closeOverlay;
    }, 250);
    renderShop(); renderStatus();
  }

  /* ---------------- awakening (onboarding) ---------------- */
  function awaken() {
    const aw = $('#awaken'); aw.classList.remove('hide'); document.body.classList.add('awakening');
    let paths = new Set(), picks = new Map(), rewards = new Set([0, 1, 3]);
    aw.innerHTML = `
      <div class="step on" data-step="0"><div class="boot" id="boot"></div><div id="notice"></div></div>
      <div class="step" data-step="1"><div class="sys sys-in">${head('REGISTRATION')}
        <div class="ov-sub" style="text-align:left">State your designation, Player.</div>
        <div class="field"><input class="inp" id="a-name" maxlength="24" placeholder="Your name" autocomplete="off"></div>
        <button class="btn block" data-next="2">Confirm</button></div></div>
      <div class="step" data-step="2"><div class="sys sys-in">${head('SELECT YOUR PATHS', 'PICK 1+')}
        <div class="ov-sub" style="text-align:left">Where do you want to grow? The System will propose quests for each path.</div>
        <div class="pathgrid">${Object.entries(PATHS).map(([k, p]) => `<button class="path" data-path="${k}" style="--c:${STAT_C[p.stat]}"><div class="pt"><span class="g">${A.glyph(p.stat, 16)}</span>${p.n}</div><div class="pd">${p.d}</div></button>`).join('')}</div>
        <div style="height:14px"></div><button class="btn block" data-next="3">Continue</button></div></div>
      <div class="step" data-step="3"><div class="sys sys-in">${head('DAILY QUESTS', '<span id="a-qc"></span>')}
        <div class="ov-sub" style="text-align:left">These repeat every day. Start small — 3 to 5 is ideal. You can change them anytime.</div>
        <div id="a-quests"></div>
        <div style="height:6px"></div><button class="btn block" data-next="4">Continue</button></div></div>
      <div class="step" data-step="4"><div class="sys sys-in gold">${head('REWARDS', '', '◈')}
        <div class="ov-sub" style="text-align:left">Quests earn gold. Spend it on real rewards. Pick a few to start:</div>
        <div id="a-rewards">${STARTER_REWARDS.map(([n, c], i) => `<button class="pick ${rewards.has(i) ? 'on' : ''}" data-rw="${i}" style="--c:var(--gold)"><span class="ck"></span><span class="pn">${n}</span><span class="pm">${c}G</span></button>`).join('')}</div>
        <div style="height:6px"></div><button class="btn gold block" data-next="5">Awaken</button></div></div>
      <div class="steps-dots" id="a-dots">${[1, 2, 3, 4].map((i) => `<i data-d="${i}"></i>`).join('')}</div>`;

    const boot = $('#boot');
    const lines = ['> establishing link…', '> scanning host…… compatible', '> mana signature: dormant', '> potential: <span style="color:#fff">unmeasured</span>', '> conditions met.'];
    let li = 0;
    const typeLine = () => {
      if (li >= lines.length) { setTimeout(showNotice, 300); return; }
      boot.innerHTML = lines.slice(0, li + 1).join('<br>') + ' <span class="caret"></span>';
      if (AC) tone(1200 + li * 120, 0, 0.03, 'square', 0.02); li++;
      setTimeout(typeLine, 380 + Math.random() * 260);
    };
    setTimeout(typeLine, 500);
    function showNotice() {
      $('#notice').innerHTML = `<div class="sys sys-in" style="margin-top:18px">${head('NOTICE')}
        <div style="line-height:1.6;margin-bottom:16px">You have been selected as a <b style="color:var(--cyan)">Player</b>.<br><br>The System will assign daily quests, open gates for your goals, and reward every step of growth. Neglect will be penalized.<br><br>Do you accept?</div>
        <div class="row"><button class="btn ghost" id="a-no">Decline</button><button class="btn" id="a-yes">Accept</button></div></div>`;
      sfx.open(); haptic();
      $('#a-yes').onclick = () => { ac(); sfx.check(); haptic(); step(1); setTimeout(() => $('#a-name').focus(), 400); };
      $('#a-no').onclick = () => { ac(); sfx.warn(); haptic(3); shake($('#notice')); const n = $('#a-no'); n.textContent = 'Not an option'; n.style.color = 'var(--red)'; };
    }
    function step(n) {
      $$('.step', aw).forEach((s) => s.classList.toggle('on', +s.dataset.step === n));
      $$('#a-dots i').forEach((d) => d.classList.toggle('on', +d.dataset.d <= n));
      aw.scrollTop = 0;
      if (n === 3) buildPicks();
    }
    function buildPicks() {
      const list = [...paths].flatMap((p) => PATHS[p].q.map((q, i) => ({ key: p + i, q, def: i < 2 })));
      if (![...picks.keys()].some((k) => list.find((l) => l.key === k))) list.forEach((l) => l.def && picks.set(l.key, l.q));
      $('#a-quests').innerHTML = list.map((l) => `<button class="pick ${picks.has(l.key) ? 'on' : ''}" data-pk="${l.key}" style="--c:${STAT_C[l.q[1]]}"><span class="ck"></span><span class="pn">${l.q[0]}</span><span class="pm">${l.q[1]} ${'◆'.repeat(l.q[2])}</span></button>`).join('');
      $$('[data-pk]', aw).forEach((b) => b.onclick = () => {
        const l = list.find((x) => x.key === b.dataset.pk);
        if (picks.has(l.key)) picks.delete(l.key); else picks.set(l.key, l.q);
        b.classList.toggle('on'); sfx.tap(); haptic(); cnt();
      });
      const cnt = () => ($('#a-qc').textContent = `${picks.size} SELECTED`); cnt();
    }
    aw.addEventListener('click', (e) => {
      const p = e.target.closest('[data-path]');
      if (p) { const k = p.dataset.path; paths.has(k) ? paths.delete(k) : paths.add(k); p.classList.toggle('on'); sfx.tap(); haptic(); return; }
      const rw = e.target.closest('[data-rw]');
      if (rw) { const i = +rw.dataset.rw; rewards.has(i) ? rewards.delete(i) : rewards.add(i); rw.classList.toggle('on'); sfx.tap(); haptic(); return; }
      const nx = e.target.closest('[data-next]'); if (!nx) return;
      const n = +nx.dataset.next;
      if (n === 2 && !$('#a-name').value.trim()) { shake($('#a-name')); sfx.warn(); return; }
      if (n === 3 && !paths.size) { toast('Choose at least one path', 'red'); sfx.warn(); return; }
      if (n === 4 && !picks.size) { toast('Pick at least one quest', 'red'); sfx.warn(); return; }
      sfx.check(); haptic();
      if (n === 5) return finishAwaken();
      step(n);
    });
    function finishAwaken() {
      const t = today();
      S.player.name = $('#a-name').value.trim();
      S.quests = [...picks.values()].map(([name, stat, diff]) => ({ id: rid(), name, stat, diff, days: [0, 1, 2, 3, 4, 5, 6], created: t, done: {}, award: {} }));
      S.rewards = [...rewards].map((i) => ({ id: rid(), name: STARTER_REWARDS[i][0], cost: STARTER_REWARDS[i][1] }));
      S.gates = [{ id: rid(), name: 'Write down 3 goals for this month', rank: 'E', stat: 'WIL', due: t, created: t, cleared: null, seed: (Math.random() * 2 ** 31) | 0 }];
      S.awakened = true; S.created = t; S.lastDay = t;
      log(`Player <b>${esc(S.player.name)}</b> has awakened`);
      save();
      const pil = document.createElement('div'); pil.className = 'pillar'; pil.innerHTML = '<i></i>'; document.body.appendChild(pil);
      sfx.level(); haptic(3);
      setTimeout(() => { flash(); aw.classList.add('hide'); document.body.classList.remove('awakening'); renderAll(); go('status'); burst(MW / 2, MH / 2, '#4fd8ff', 120, 2.2); }, 900);
      setTimeout(() => { pil.remove(); rankCeremony('E'); }, 1700);
    }
  }

  /* ============================================================
     STORY ENGINE
     ============================================================ */
  const ST = window.STORY;
  const SCENE_COST = 1;
  const BOND_KEYS = ['ines', 'kaito', 'oye'];
  const ALLY_FX = {
    ines: { n: 'Ines', d: 'Heals you every 3rd turn', c: '#3fe0c5' },
    kaito: { n: 'Kaito', d: 'Strikes alongside you', c: '#ffc24d' },
    oye: { n: 'Oye', d: 'Reveals every enemy move', c: '#ff8a3d' },
  };
  const bondLabel = (v) => v <= -3 ? 'Hostile' : v <= -1 ? 'Wary' : v <= 1 ? 'Neutral' : v <= 4 ? 'Friendly' : v <= 7 ? 'Trusted' : 'Devoted';
  const pname = () => S.player.name || 'Player';
  const fillName = (t) => String(t).replace(/\{name\}/g, esc(pname()));

  function sceneArt(spec) {
    const [kind, a, b] = String(spec || 'vista:x').split(':');
    if (kind === 'char') return A.portrait(ST.CAST[a]);
    if (kind === 'lantern') return A.lantern();
    if (kind === 'gate') return `<div class="rd-gate">${A.gatePortal(+b || 1, a || 'C', { live: true })}</div>`;
    if (kind === 'hollow') return `<div class="rd-gate" style="background:#000">${A.enemy('hollow')}</div>`;
    return A.vista('story-' + (a || 'x'));
  }
  const enemyPortraitDef = { enforcer: { seed: 2203, color: '#ff5c5c', hair: 'short', acc: 'scar' } };
  function enemyArt(e) {
    if (e.who) return A.portrait(ST.CAST[e.who] || enemyPortraitDef[e.who], { hostile: true, key: e.who });
    const key = Object.keys(ST.ENEMIES).find((k) => ST.ENEMIES[k] === e.base) || e.key;
    return A.enemy(key) || A.shadeSVG(e.seed || 1, e.rank).svg;
  }

  const chapterOf = (node) => ST.CHAPTERS.find((c) => c.id === (ST.SCENES[node] || {}).ch);
  function storyLock() {
    const st = S.story;
    if (st.node === 'END') return { done: true };
    const ch = chapterOf(st.node);
    if (ch && levelInfo().L < ch.minLv && !DEV().noLock) return { why: `Reach Lv ${ch.minLv} to continue`, lv: ch.minLv };
    if (st.paid !== st.node && st.resolve < SCENE_COST && !DEV().infRes) return { why: `Need ${SCENE_COST - st.resolve} more Resolve — complete quests or gates` };
    return null;
  }
  function addResolve(n) { S.story.resolve = Math.max(0, S.story.resolve + n); }
  function journal(t) { S.story.journal.unshift({ t: Date.now(), text: t }); S.story.journal.length = Math.min(S.story.journal.length, 40); }

  function applyEff(eff, at) {
    if (!eff) return;
    const st = S.story;
    if (eff.met && !st.met[eff.met]) { st.met[eff.met] = 1; if (BOND_KEYS.includes(eff.met)) toast(`New bond: ${esc(ST.CAST[eff.met].n)}`, 'gold'); }
    if (eff.set) eff.set.forEach((f) => (st.flags[f] = 1));
    if (eff.aff) for (const [k, v] of Object.entries(eff.aff)) {
      if (!st.met[k]) st.met[k] = 1;
      st.aff[k] = clamp((st.aff[k] || 0) + v, -5, 10);
      const [x, y] = at || [MW / 2, MH * 0.4];
      floatText(x, y - 30 * Object.keys(eff.aff).indexOf(k), `${ST.CAST[k].n.split(' ')[0]} ${v > 0 ? '♥ +' + v : '♥ ' + v}`, v > 0 ? ST.CAST[k].color : '#ff3b5c');
      if (v < 0) haptic(2);
    }
    if (eff.gold) { S.player.gold = Math.max(0, S.player.gold + eff.gold); floatText(MW / 2, MH * 0.5, `${eff.gold > 0 ? '+' : ''}${eff.gold}G`, '#ffcc4d'); }
    if (eff.goldPct) { const g = Math.round(S.player.gold * -eff.goldPct); S.player.gold -= g; }
    if (eff.xp) gain(eff.xp, 0, null, at || [MW / 2, MH * 0.45]);
    if (eff.dread) st.dread = clamp(st.dread + eff.dread, 0, 5);
    if (eff.dreadSet !== undefined) st.dread = eff.dreadSet;
    if (eff.affRandom) { const met = BOND_KEYS.filter((k) => st.met[k]); if (met.length) { const k = met[Math.floor(Math.random() * met.length)]; st.aff[k] = clamp(st.aff[k] + eff.affRandom, -5, 10); journal(`${ST.CAST[k].n} drifted away (−1 bond)`); } }
    if (eff.shade) S.pending.push({ seed: eff.shade.seed, rank: eff.shade.rank, source: eff.shade.source });
    if (eff.item) for (const [k, q] of eff.item) { const d = addItem(k, q || 1); lootBanner(d); journal(`Received: ${d.n}`); }
    if (eff.gear) { const g = genGear(eff.gear, 1); lootBanner(g); journal(`Received: ${g.n}`); }
    if (eff.take) { takeItem(eff.take); journal(`Used: ${(ITEMDB[eff.take] || {}).n || eff.take}`); }
    if (eff.sx) for (const [s, v] of Object.entries(eff.sx)) gain(0, 0, s, at || [MW / 2, MH * 0.45], v);
  }

  function applyOnce(id, eff) {
    const st = S.story; st.applied = st.applied || {};
    if (st.applied[id]) return; st.applied[id] = 1; applyEff(eff);
  }
  function markDone(chId) {
    const st = S.story, i = ST.CHAPTERS.findIndex((c) => c.id === chId);
    if (i < 0 || st.done.includes(chId)) return;
    st.done.push(chId);
    journal(`${ST.CHAPTERS[i].n} complete`);
    log(`Story: <b>${esc(ST.CHAPTERS[i].n)}</b> complete`);
    gain(40 + i * 30, 20 + i * 15, null, [MW / 2, MH / 2]);
    if (chId !== 'E') { const g = genGear(rankOf(levelInfo().L), 1); lootBanner(g); journal(`Chapter reward: ${g.n}`); }
  }

  /* ---------------- reader ---------------- */
  const rd = document.createElement('div'); rd.id = 'reader'; document.body.appendChild(rd);
  let rdState = null;
  function openStory() {
    const st = S.story;
    if (st.node !== 'hollow' && st.dread >= 3 && !ST.SCENES[st.node].back) { st.ret = st.node; st.node = 'hollow'; }
    const lock = storyLock();
    if (lock) { toast(lock.why || 'Act I complete'); return; }
    if (st.paid !== st.node) { if (!DEV().infRes) st.resolve -= SCENE_COST; st.paid = st.node; }
    save();
    rd.classList.add('on'); manaOn = false; document.body.classList.add('immersed');
    playScene(st.node);
  }
  function closeStory() {
    rd.classList.remove('on'); manaOn = !document.hidden; rdState = null; document.body.classList.remove('immersed'); wakeMana();
    save(); renderAll();
    if (S.pending.length) bindCeremony();
  }
  function playScene(id) {
    const sc = ST.SCENES[id], st = S.story;
    st.node = id; save();
    const ch = ST.CHAPTERS.find((c) => c.id === sc.ch);
    const lines = sc.text.map((t) => (typeof t === 'string' ? t : t.if(st) ? t.t : null)).filter(Boolean).map(fillName);
    rd.innerHTML = `<div class="rd-art">${sceneArt(sc.art)}</div>
      <button class="rd-x" aria-label="Close">✕</button>
      <div class="rd-body"><div class="rd-ch">${sc.ch === 'H' ? '<span style="color:var(--red)">PENALTY</span>' : `${ch.n.toUpperCase()} · ${esc(ch.t)}`}</div>
      <div class="rd-title glitch go">${esc(sc.title)}</div>
      <div class="rd-text"></div><div class="rd-actions"></div><div class="rd-hint">TAP TO CONTINUE</div></div>`;
    rd.querySelector('.rd-x').onclick = (e) => { e.stopPropagation(); closeStory(); };
    rd.scrollTop = 0;
    rdState = { id, lines, i: 0, typing: null };
    sfx.open();
    if (sc.eff && !sc.fight) applyOnce(id, sc.eff);
    nextLine();
  }
  function lineHTML(t) {
    const m = t.match(/^\[(NOTICE|SYSTEM|WARNING|DAILY QUESTS ASSIGNED)\]\s*(.*)$/);
    if (m) return { sys: m[1], body: m[2] };
    return null;
  }
  function nextLine() {
    const s = rdState; if (!s) return;
    const box = rd.querySelector('.rd-text');
    if (s.typing) { clearInterval(s.typing.iv); s.typing.el.innerHTML = s.typing.full; s.typing = null; maybeActions(); return; }
    if (s.i >= s.lines.length) return;
    const t = s.lines[s.i++];
    const sys = lineHTML(t);
    const p = document.createElement('div');
    if (sys) {
      p.className = 'rd-sys' + (sys.sys === 'WARNING' ? ' warn' : '');
      p.innerHTML = `<b>[${sys.sys}]</b> ${sys.body}`;
      box.appendChild(p); sfx.open(); haptic();
      maybeActions();
    } else {
      p.className = 'rd-p'; box.appendChild(p);
      const full = t; let k = 0;
      const plain = full.replace(/<[^>]+>/g, '');
      const iv = setInterval(() => {
        k += 3; p.textContent = plain.slice(0, k);
        if (k >= plain.length) { clearInterval(iv); p.innerHTML = full; s.typing = null; maybeActions(); }
      }, 16);
      s.typing = { iv, el: p, full };
      if (DEV().instant) { clearInterval(iv); p.innerHTML = full; s.typing = null; maybeActions(); }
    }
    requestAnimationFrame(() => p.scrollIntoView({ block: 'end', behavior: 'smooth' }));
  }
  function maybeActions() {
    const s = rdState; if (!s || s.i < s.lines.length || s.typing) return;
    const sc = ST.SCENES[s.id], st = S.story, act = rd.querySelector('.rd-actions');
    rd.querySelector('.rd-hint').style.opacity = 0;
    if (act.childElementCount) return;
    if (sc.fight) {
      const e = ST.ENEMIES[sc.fight.enemy];
      act.innerHTML = `<button class="btn danger block" data-r="fight">⚔ Engage: ${esc(fillName(e.n))}</button>`;
    } else if (sc.choices) {
      act.innerHTML = sc.choices.map((c, i) => {
        const ok = !c.req || c.req(st, S.player, has);
        let tag = '';
        if (c.check) {
          const v = statVal(c.check.stat), p = checkChance(c.check);
          tag = `<span class="ck" style="color:${STAT_C[c.check.stat]}">${A.glyph(c.check.stat, 12)} ${c.check.stat} ${v}/${c.check.dc} · ${Math.round(p * 100)}%</span>`;
        }
        if (!ok) tag = `<span class="ck" style="color:var(--red)">🔒 ${esc(c.reqLabel || 'Locked')}</span>`;
        return `<button class="choice" data-c="${i}" ${ok ? '' : 'disabled'}><span class="ct">${fillName(esc(c.t))}</span>${tag}</button>`;
      }).join('');
    } else if (sc.end) {
      const ch = ST.CHAPTERS.find((c) => c.id === sc.end);
      act.innerHTML = `<div class="rd-chapter"><div class="label">${ch.id === 'E' ? 'ACT I' : esc(ch.n)}</div><div class="ov-big" style="font-size:24px">COMPLETE</div></div>
        <button class="btn block" data-r="endch">Close</button>`;
      sfx.title(); haptic(2); addBurst();
      setTimeout(() => $$('.burst').forEach((b) => b.remove()), 1600);
    } else {
      act.innerHTML = nextBtn();
    }
    act.querySelectorAll('button').forEach((b, i) => { b.style.animationDelay = i * 0.08 + 's'; });
  }
  function nextBtn() {
    const lock = storyLock();
    if (lock && !lock.done && !lock.lv) return `<div class="rd-out">Your Resolve is spent. Complete quests and gates to continue.</div><button class="btn ghost block" data-r="close">Close</button>`;
    return `<button class="btn block" data-r="next">Continue <span class="mono" style="opacity:.6;font-size:11px;letter-spacing:.05em">−${SCENE_COST} RESOLVE</span></button>`;
  }
  const checkChance = (c) => clamp(0.5 + (statVal(c.stat) - c.dc) * 0.1, 0.05, 0.95);

  rd.addEventListener('click', (e) => {
    if (!rdState) return;
    const r = e.target.closest('[data-r]'), c = e.target.closest('[data-c]');
    const sc = ST.SCENES[rdState.id], st = S.story;
    if (c && !c.disabled) {
      const ch = sc.choices[+c.dataset.c]; sfx.tap(); haptic();
      rd.querySelectorAll('.choice').forEach((b) => { b.disabled = true; if (b !== c) b.classList.add('dim-out'); });
      c.classList.add('picked');
      const at = centerOf(c);
      if (ch.check) {
        const p = checkChance(ch.check), ok = Math.random() < p;
        const res = document.createElement('div');
        res.className = 'rd-check ' + (ok ? 'ok' : 'bad');
        res.innerHTML = `<span>${ch.check.stat} CHECK</span><b>${ok ? 'SUCCESS' : 'FAILED'}</b>`;
        c.after(res);
        setTimeout(() => { ok ? (sfx.check(), burst(at[0], at[1], STAT_C[ch.check.stat], 30)) : (sfx.warn(), shake(rd)); haptic(ok ? 1 : 3); }, 350);
        journal(`${sc.title}: ${ch.t.replace(/\s*\(.*\)$/, '')} — ${ch.check.stat} check ${ok ? 'passed' : 'failed'}`);
        setTimeout(() => { applyEff(ok ? ch.eff : ch.failEff, at); if (ok) gain(0, 0, ch.check.stat, at, 10); save(); advance(ok ? ch.to : ch.fail || ch.to); }, 1400);
      } else {
        journal(`${sc.title}: ${ch.t.replace(/\s*\(.*\)$/, '')}`);
        applyEff(ch.eff, at);
        setTimeout(() => advance(ch.to), 700);
      }
      save(); return;
    }
    if (r) {
      sfx.tap(); haptic();
      const k = r.dataset.r;
      if (k === 'fight') startFight(sc.fight);
      else if (k === 'next') advance(typeof sc.next === 'function' ? sc.next(st) : sc.next);
      else if (k === 'endch') { finishChapter(sc); closeStory(); }
      else if (k === 'close') closeStory();
      return;
    }
    nextLine();
  });

  function advance(to, free) {
    const st = S.story, cur = ST.SCENES[st.node];
    if (!to) { if (cur && cur.back) { st.node = st.ret || 'p1'; st.ret = null; ['hollow', 'hollowwin', 'hollowlose'].forEach((k) => delete (st.applied || {})[k]); } closeStory(); return; }
    const nx = ST.SCENES[to];
    if (cur && cur.ch !== nx.ch && cur.ch !== 'H' && nx.ch !== 'H') markDone(cur.ch);
    st.node = to; save();
    const ch = chapterOf(to), actions = rd.querySelector('.rd-actions');
    if (ch && levelInfo().L < ch.minLv && !DEV().noLock) {
      actions.innerHTML = `<div class="rd-out">To be continued… ${esc(ch.n)} unlocks at Lv ${ch.minLv}.</div><button class="btn ghost block" data-r="close">Close</button>`;
      return;
    }
    if (!free && st.paid !== to && !DEV().infRes) {
      if (st.resolve < SCENE_COST) {
        actions.innerHTML = `<div class="rd-out">To be continued… Your Resolve is spent. Complete quests and gates to read on.</div><button class="btn ghost block" data-r="close">Close</button>`;
        return;
      }
      st.resolve -= SCENE_COST;
    }
    st.paid = to; save();
    rd.classList.add('flip'); setTimeout(() => rd.classList.remove('flip'), 500);
    setTimeout(() => playScene(to), 180);
  }
  function finishChapter(sc) {
    const st = S.story, i = ST.CHAPTERS.findIndex((c) => c.id === sc.end);
    markDone(sc.end);
    const nxt = ST.CHAPTERS[i + 1];
    st.node = nxt ? nxt.start : 'END';
    save(); checkTitles();
  }

  /* ---------------- fights ---------------- */
  const fx = document.createElement('div'); fx.id = 'fight'; document.body.appendChild(fx);
  let F = null;
  const INTENT = { attack: ['⚔', 'Attack'], heavy: ['☄', 'Heavy blow'], guard: ['⛨', 'Guard'], special: ['✶', 'Special'] };
  function startFight(def) {
    const base = ST.ENEMIES[def.enemy];
    const e = { ...base, n: fillName(base.n), base, key: def.enemy };
    if (e.mirror) {
      const pwr = STATS.reduce((a, s) => a + statVal(s), 0);
      e.hp = Math.round(30 + pwr * 0.7); e.atk = Math.round(5 + levelInfo().L * 0.45);
    }
    const allies = (typeof def.allies === 'function' ? def.allies(S.story) : def.allies) || [];
    if (def.mod) { const m = def.mod(S.story); if (m.hp) e.hp = Math.max(40, e.hp + m.hp); }
    const maxHp = 30 + statVal('VIT') * 3 + (allies.includes('ines') ? 15 : 0);
    F = { def, e, ehp: e.hp, hp: maxHp, maxHp, round: 0, focus: 0, reveal: 0, summoned: false, allies, intent: null, done: false, perks: gearPerks(), used: { STR: 0, AGI: 0, INT: 0, WIL: 0 } };
    rollIntent();
    fx.innerHTML = `
      <div class="ft-enemy"><div class="ft-art">${enemyArt(e)}</div>
        <div class="ft-name"><span class="rk" style="color:${A.RANK_COLORS[e.rank]}">${e.rank}</span> ${esc(e.n)}</div>
        <div class="bar ft-ebar"><i></i></div>
        <div class="ft-intent"></div></div>
      <div class="ft-log"><div>${esc(fillName(e.intro || ''))}</div></div>
      ${allies.length ? `<div class="ft-allies">${allies.map((a) => `<span class="chip" style="color:${ALLY_FX[a].c};border-color:${ALLY_FX[a].c}55">${ALLY_FX[a].n}: ${ALLY_FX[a].d}</span>`).join('')}</div>` : ''}
      <div class="ft-me"><div class="bar-meta"><span>${esc(pname())}</span><span class="ft-hpt"></span></div><div class="bar ft-pbar"><i></i></div></div>
      <div class="ft-actions">
        ${[['strike', 'STR', 'Strike'], ['evade', 'AGI', 'Evade'], ['focus', 'INT', 'Focus'], ['endure', 'WIL', 'Endure']].map(([k, s, l]) => `<button class="ft-act" data-a="${k}" style="--c:${STAT_C[s]}"><span class="g">${A.glyph(s, 18)}</span><b>${l}</b><small>${s} ${statVal(s)}</small></button>`).join('')}
        <button class="ft-act summon" data-a="summon" ${S.shades.length ? '' : 'disabled'}><b>${S.shades.length ? '◆ Summon' : '◆ No shades'}</b><small>${S.shades.length ? 'Once per fight' : 'Bind shades first'}</small></button>
        <button class="ft-act itm" data-a="item"><b>✚ Item</b><small class="itc"></small></button>
      </div>`;
    fx.classList.add('on'); fx.classList.remove('won', 'lost');
    flash('red'); sfx.warn(); haptic(2);
    updFight();
    fx.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => (b.dataset.a === 'item' ? itemPicker() : act(b.dataset.a))));
  }
  function rollIntent() {
    const w = F.e.w; let r = Math.random(), k = 'attack';
    for (const [key, v] of Object.entries(w)) { if ((r -= v) <= 0) { k = key; break; } }
    F.intent = k;
    const seeChance = 0.35 + (statVal('INT') - 10) * 0.03;
    F.seen = F.reveal > 0 || F.allies.includes('oye') || Math.random() < seeChance;
    if (F.reveal > 0) F.reveal--;
  }
  function updFight() {
    fx.querySelector('.ft-ebar i').style.width = Math.max(0, (F.ehp / F.e.hp) * 100) + '%';
    fx.querySelector('.ft-pbar i').style.width = Math.max(0, (F.hp / F.maxHp) * 100) + '%';
    fx.querySelector('.ft-hpt').innerHTML = `<b>${Math.max(0, Math.round(F.hp))}</b> / ${F.maxHp} HP`;
    const [ic, nm] = INTENT[F.intent];
    const spName = F.e.special === 'drain' ? 'Drain' : F.e.special === 'storm' ? 'Ash Storm' : nm;
    fx.querySelector('.ft-intent').innerHTML = F.seen
      ? `NEXT: <b class="it-${F.intent}">${ic} ${F.intent === 'special' ? spName : nm}</b>${F.focus ? ' · <span style="color:var(--INT)">FOCUSED</span>' : ''}`
      : `NEXT: <b>? ? ?</b>${F.focus ? ' · <span style="color:var(--INT)">FOCUSED</span>' : ''}`;
    fx.querySelector('[data-a=summon]').disabled = !S.shades.length || F.summoned;
    const cons = S.inv.filter((x) => ['heal', 'tonic', 'clinic_kit'].includes(x.k));
    const n = cons.reduce((a2, x) => a2 + (x.qty || 1), 0);
    fx.querySelector('[data-a=item]').disabled = !n;
    fx.querySelector('.itc').textContent = n ? `${n} usable` : 'None';
  }
  function flog(t, cls = '') {
    const l = fx.querySelector('.ft-log'); const d = document.createElement('div'); d.className = cls; d.innerHTML = t;
    l.appendChild(d); while (l.children.length > 4) l.firstChild.remove();
  }
  const rnd = (a, b) => a + Math.random() * (b - a);
  function hitEnemy(dmg, color = '#fff') {
    if (DEV().god) dmg *= 5;
    dmg = Math.max(1, Math.round(dmg)); F.ehp -= dmg;
    const art = fx.querySelector('.ft-art'); art.classList.remove('hit'); void art.offsetWidth; art.classList.add('hit');
    const [x, y] = centerOf(art); floatText(x + rnd(-30, 30), y, `-${dmg}`, color); burst(x, y, color, 14);
    noise(0, 0.12, 0.25, 1600, 1); tone(180, 0, 0.12, 'square', 0.08, 90);
    return dmg;
  }
  function hurtMe(dmg) {
    if (DEV().god) dmg = 0;
    dmg = Math.max(0, Math.round(dmg)); if (!dmg) return 0;
    F.hp -= dmg; shake(fx);
    const v = document.createElement('div'); v.className = 'vignette'; fx.appendChild(v); setTimeout(() => v.remove(), 500);
    const [x, y] = centerOf(fx.querySelector('.ft-pbar')); floatText(x, y - 20, `-${dmg}`, '#ff3b5c');
    noise(0, 0.25, 0.3, 300, 1); haptic(2);
    return dmg;
  }
  function itemPicker() {
    if (!F || F.done || F.busy) return;
    const cons = S.inv.filter((x) => ['heal', 'tonic', 'clinic_kit'].includes(x.k));
    const pk = document.createElement('div'); pk.className = 'ft-picker';
    pk.innerHTML = cons.map((x) => { const d = def(x); return `<button data-k="${x.k}">${A.itemIcon(d.icon, d.r, 34)}<span>${esc(d.n)}<small>${esc(d.desc)}</small></span><b>×${x.qty || 1}</b></button>`; }).join('') + '<button data-k="" class="cancel">Cancel</button>';
    fx.appendChild(pk);
    pk.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; pk.remove(); if (b.dataset.k) act('item:' + b.dataset.k); };
  }
  function act(a) {
    if (!F || F.done || F.busy) return;
    F.busy = true; F.round++;
    const STR = statVal('STR'), AGI = statVal('AGI'), INT = statVal('INT'), WIL = statVal('WIL');
    const strikeBase = () => (4 + STR * 0.6) * rnd(0.85, 1.15);
    const P = F.perks, statOf = { strike: 'STR', evade: 'AGI', focus: 'INT', endure: 'WIL' };
    if (statOf[a]) F.used[statOf[a]]++;
    const it = F.intent, atk = F.e.atk;
    let incoming = it === 'attack' ? atk * rnd(0.85, 1.15) : it === 'heavy' ? atk * 1.8 : it === 'special' ? (F.e.special === 'storm' ? atk * 1.3 : atk * 0.8) : 0;
    const guarded = it === 'guard';
    if (a === 'strike') {
      if (Math.random() < 0.9) {
        let d = strikeBase() * (F.focus ? 1.8 : 1);
        if (P.includes('crit') && Math.random() < 0.15) { d *= 1.7; flog('<b style="color:#ffcc4d">CRITICAL!</b>'); }
        if (guarded && !F.focus) { d *= 0.35; flog(`Your strike glances off its guard.`); } else flog(F.focus ? `<b style="color:var(--STR)">Precise strike!</b> You hit the opening.` : `You strike.`);
        const dealt = hitEnemy(d, F.focus ? '#ffcc4d' : STAT_C.STR);
        if (P.includes('leech')) { const h = Math.round(dealt * 0.2); F.hp = Math.min(F.maxHp, F.hp + h); }
      } else flog(`You swing wide and miss.`);
      F.focus = 0;
    } else if (a === 'evade') {
      let ch = clamp(0.35 + (AGI - 10) * 0.035, 0.3, 0.85) + (it === 'heavy' ? 0.2 : 0) + (P.includes('swift') ? 0.12 : 0);
      if (it === 'special' && F.e.special === 'storm') { incoming *= 0.5; flog(`The storm is everywhere. You only half dodge it.`); ch = 0; }
      if (incoming && Math.random() < ch) { incoming = 0; flog(`<b style="color:var(--AGI)">Evaded!</b> You slip past and counter.`); hitEnemy(strikeBase() * 0.55, STAT_C.AGI); }
      else if (incoming && ch) flog(`Too slow — it catches you.`);
      else if (!incoming) { flog(`You circle, looking for an opening.`); F.focus = Math.max(F.focus, 0); }
    } else if (a === 'focus') {
      F.focus = 1; F.reveal = 2; incoming *= clamp(0.9 - (INT - 10) * 0.03, 0.5, 0.9);
      flog(`<b style="color:var(--INT)">You read its rhythm.</b> Next strike is empowered; its moves are revealed.`);
    } else if (a === 'endure') {
      incoming *= clamp(0.4 - (WIL - 10) * 0.012, 0.15, 0.4);
      const h = Math.round(3 + WIL * 0.35); F.hp = Math.min(F.maxHp, F.hp + h);
      const [x, y] = centerOf(fx.querySelector('.ft-pbar')); floatText(x, y - 40, `+${h}`, '#42f5c8');
      flog(`<b style="color:var(--WIL)">You brace and breathe.</b> +${h} HP.`);
    } else if (a.startsWith('item:')) {
      const k = a.slice(5), d = ITEMDB[k];
      takeItem(k);
      if (d.use === 'heal') { F.hp = Math.min(F.maxHp, F.hp + d.v); const [x, y] = centerOf(fx.querySelector('.ft-pbar')); floatText(x, y - 40, `+${d.v}`, '#42f5c8'); flog(`<b style="color:#42f5c8">${esc(d.n)}.</b> +${d.v} HP.`); }
      if (d.use === 'focus') { F.focus = 1; F.reveal = 3; flog(`<b style="color:var(--INT)">${esc(d.n)}.</b> Everything slows down.`); }
      sfx.check(); save();
    } else if (a === 'summon') {
      F.summoned = true;
      const w = { E: 1, D: 2, C: 4, B: 7, A: 11, S: 16 };
      const best = [...S.shades].sort((x, y) => w[y.rank] - w[x.rank])[0];
      const nm = A.shadeIdentity(best.seed).name;
      const d = 10 + Math.min(55, S.shades.reduce((s, x) => s + w[x.rank], 0) * 2);
      flash('violet'); sfx.bindFinish();
      flog(`<b style="color:var(--violet)">${esc(nm)}</b> rises from your shadow and tears into it!`);
      hitEnemy(d, '#b98cff');
      F.focus = 0;
    }
    // allies
    if (F.allies.includes('kaito') && F.ehp > 0) setTimeout(() => { if (F && !F.done) { hitEnemy(6 + Math.random() * 4, '#ffc24d'); flog(`<span style="color:#ffc24d">Kaito</span> cuts in from the side.`); updFight(); } }, 350);
    if (F.allies.includes('ines') && F.round % 3 === 0) { F.hp = Math.min(F.maxHp, F.hp + 10); flog(`<span style="color:#3fe0c5">Ines</span> patches you up. +10 HP.`); }
    // enemy turn
    setTimeout(() => {
      if (!F) return;
      if (F.ehp <= 0) return endFight(true);
      if (guarded) flog(`${esc(F.e.n)} braces behind its guard.`, 'en');
      else if (incoming) {
        const d = hurtMe(incoming * (F.perks.includes('ward') ? 0.85 : 1));
        const verb = it === 'heavy' ? 'lands a crushing blow' : it === 'special' ? (F.e.special === 'drain' ? 'drains your strength' : 'unleashes an ash storm') : 'hits you';
        flog(`${esc(F.e.n)} ${verb}. <b style="color:var(--red)">-${d}</b>`, 'en');
        if (it === 'special' && F.e.special === 'drain') { F.ehp = Math.min(F.e.hp, F.ehp + 8); flog(`It heals 8.`, 'en'); }
      } else if (it !== 'guard') flog(`${esc(F.e.n)}'s attack whiffs.`, 'en');
      if (F.hp <= 0) return endFight(false);
      rollIntent(); updFight(); F.busy = false;
    }, 650);
    updFight();
  }
  function endFight(won) {
    F.done = true; updFight();
    const res = F.def[won ? 'win' : 'lose'];
    const topStat = Object.entries(F.used).sort((x, y) => y[1] - x[1])[0][0];
    gain(0, 0, topStat, null, won ? 25 : 10); gain(0, 0, 'VIT', null, won ? 15 : 5);
    S.story.lastFight = won ? 'win' : 'lose';
    if (won) { S.story.wins = (S.story.wins || 0) + 1; fx.classList.add('won'); flash(); sfx.clear(); haptic(3); const [x, y] = centerOf(fx.querySelector('.ft-art')); burst(x, y, '#4fd8ff', 90, 2); }
    else { fx.classList.add('lost'); flash('red'); sfx.warn(); haptic(3); }
    journal(`${ST.SCENES[S.story.node].title}: ${won ? 'defeated' : 'lost to'} ${F.e.n}`);
    const sc = ST.SCENES[S.story.node];
    if (sc.eff) applyOnce(S.story.node, sc.eff);
    const banner = document.createElement('div'); banner.className = 'ft-banner';
    banner.innerHTML = `<div class="ov-big" style="${won ? '' : 'color:#fff;text-shadow:0 0 20px var(--red)'}">${won ? 'VICTORY' : 'DEFEATED'}</div>
      <div class="ov-sub">${won ? `${esc(F.e.n)} has fallen.` : 'The story continues — but not the way you wanted.'}</div>
      <div class="mono" style="font-size:13px;margin-bottom:14px"><span style="color:${STAT_C[topStat]}">+${won ? 25 : 10} ${topStat}</span> · <span style="color:${STAT_C.VIT}">+${won ? 15 : 5} VIT</span> <span class="dim">(stat XP from fighting)</span></div>
      <button class="btn ${won ? '' : 'danger'} block">Continue</button>`;
    fx.appendChild(banner);
    banner.querySelector('button').onclick = () => {
      fx.classList.remove('on'); F = null; save();
      // the outcome of a fight is free: no extra Resolve
      advance(res, true);
    };
    save(); checkTitles();
  }

  /* ---------------- Story tab ---------------- */
  function renderStory() {
    const st = S.story, el = scr('story');
    if (!el) return;
    const done = st.node === 'END';
    const sc = ST.SCENES[st.node], ch = done ? null : chapterOf(st.node);
    const lock = storyLock();
    const dreadTxt = ['', 'The Lantern is restless.', 'Something watches you sleep. Bonds are fraying.', 'The Hollow Hour opens the next time you read on.', 'The Hollow Hour is waiting.', 'The Hollow Hour is waiting.'][st.dread];
    el.innerHTML = `
      <div class="h1"><span>Story</span><small>ACT I · THE LAST LANTERN</small></div>
      <div class="sys story-card">
        <div class="sc-art">${done ? A.lantern() : sceneArt(st.dread >= 3 ? 'hollow' : sc.art)}</div>
        <div class="sc-body">
          <div class="label">${done ? 'ACT I COMPLETE' : st.dread >= 3 ? '<span style="color:var(--red)">PENALTY INTERLUDE</span>' : `${esc(ch.n)} · ${esc(ch.t)}`}</div>
          <div class="sc-title">${done ? 'To be continued in Act II' : st.dread >= 3 ? 'The Hollow Hour' : esc(sc.title)}</div>
          <div class="resolve"><span class="label">Resolve</span><div class="pips">${Array.from({ length: 10 }, (_, i) => `<i class="${i < st.resolve ? 'on' : ''}"></i>`).join('')}</div><b class="mono">${DEV().infRes ? '∞' : st.resolve}</b></div>
          ${done ? '' : lock ? `<div class="sc-lock">🔒 ${esc(lock.why)}</div>` : `<button class="btn block" data-act="readstory">${st.dread >= 3 ? 'Face it' : 'Continue story'} <span class="mono" style="opacity:.6;font-size:11px">−${SCENE_COST}</span></button>`}
          <div class="mono dim" style="font-size:11px;margin-top:8px">Each scene costs 1 · +1 per quest · +2–4 per gate · +2 full daily clear</div>
        </div>
      </div>
      ${st.dread ? `<div class="sys red">${head('DREAD', `${st.dread}/5`, '!')}<div class="dread"><div class="pips">${Array.from({ length: 5 }, (_, i) => `<i class="${i < st.dread ? 'on' : ''}"></i>`).join('')}</div><div style="font-size:13px;line-height:1.4">${dreadTxt}</div></div><div class="mono dim" style="font-size:11px;margin-top:8px">Missed days raise Dread and hurt bonds. Perfect days lower it.</div></div>` : ''}
      <div class="sys">${head('BONDS', '', '♥')}
        ${BOND_KEYS.map((k) => {
          const c = ST.CAST[k], met = st.met[k], v = st.aff[k] || 0;
          return `<div class="bond ${met ? '' : 'unknown'}"><div class="bp">${met ? A.portrait(c) : ''}</div>
            <div class="bb"><div class="bn">${met ? esc(c.n) : '???'}</div><div class="br">${met ? esc(c.role) : 'Not yet met'}</div>
            ${met ? `<div class="bbar"><i style="left:${((Math.min(v, 0) + 5) / 15) * 100}%;width:${(Math.abs(v) / 15) * 100}%;background:${v < 0 ? 'var(--red)' : c.color}"></i><span class="zero"></span></div>` : ''}</div>
            <div class="bl" style="color:${met ? (v < 0 ? 'var(--red)' : c.color) : 'var(--dim)'}">${met ? bondLabel(v) : ''}</div></div>`;
        }).join('')}
      </div>
      <div class="sys">${head('CHAPTERS')}
        ${ST.CHAPTERS.map((c) => {
          const isDone = st.done.includes(c.id), cur = !done && ch && ch.id === c.id, lockLv = levelInfo().L < c.minLv;
          return `<div class="chap ${isDone ? 'done' : cur ? 'cur' : 'lock'}"><span class="ci">${isDone ? '✓' : cur ? '▶' : '·'}</span><span class="cn"><b>${esc(c.n)}</b> ${isDone || cur ? esc(c.t) : '— ? ? ?'}</span><span class="mono dim" style="font-size:11px">${lockLv && !isDone ? 'LV ' + c.minLv : ''}</span></div>`;
        }).join('')}
      </div>
      ${st.journal.length ? `<div class="sys">${head('JOURNAL')}<div class="log">${st.journal.slice(0, 8).map((j) => `<div>· ${esc(fillName(j.text))}</div>`).join('')}</div></div>` : ''}`;
  }

  /* ---------------- boot ---------------- */
  sizeCanvases();
  addEventListener('resize', sizeCanvases);
  document.body.classList.toggle('saver', !!S.settings.saver);
  wakeMana();
  if (!S.awakened) { renderAll(); go('status'); awaken(); }
  else {
    if (S.migratedPts) { addItem('crystal', S.migratedPts); toast(`Stats upgraded: unspent points became ${S.migratedPts} Attribute Crystal${S.migratedPts > 1 ? 's' : ''}`, 'gold'); S.migratedPts = 0; save(); }
    rollover(); renderAll(); go('status');
    if (S.pending.length) bindCeremony();
    checkTitles();
  }
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.__NO_SW__) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  // debug hook for testing
  window.__SYS__ = { get S() { return S; }, save, renderAll, gain, go };
})();
