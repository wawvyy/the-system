/* ============================================================
   THE SYSTEM — procedural art
   Every gate, shade and daily vista is generated from a seed,
   so no two look the same and nothing repeats day to day.
   ============================================================ */
(function () {
  'use strict';

  let _uid = 0;
  const uid = (p) => `${p}${(++_uid).toString(36)}`;

  function rng(seed) {
    let a = (seed >>> 0) || 1;
    const f = () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    f.range = (lo, hi) => lo + f() * (hi - lo);
    f.int = (lo, hi) => Math.floor(lo + f() * (hi - lo + 1));
    f.pick = (arr) => arr[Math.floor(f() * arr.length)];
    f.chance = (p) => f() < p;
    return f;
  }
  function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  const n = (v) => Math.round(v * 10) / 10;

  const RANK_COLORS = {
    E: '#9fb4d4', D: '#4cd97b', C: '#4fb8ff', B: '#a77bff', A: '#ffa23d', S: '#ff3b5c'
  };

  /* ---------------- Rank sigil ---------------- */
  function rankSigil(rank, size = 64) {
    const c = RANK_COLORS[rank] || '#4fb8ff';
    const id = uid('rs');
    const hex = (r) => {
      const pts = [];
      for (let i = 0; i < 6; i++) {
        const a = Math.PI / 6 + i * Math.PI / 3;
        pts.push(`${n(Math.cos(a) * r)},${n(Math.sin(a) * r)}`);
      }
      return pts.join(' ');
    };
    return `<svg class="sigil" width="${size}" height="${size}" viewBox="-50 -50 100 100" aria-label="Rank ${rank}">
      <defs>
        <filter id="${id}g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <radialGradient id="${id}f"><stop offset="0" stop-color="${c}" stop-opacity=".35"/><stop offset="1" stop-color="#050a16" stop-opacity=".9"/></radialGradient>
      </defs>
      <polygon points="${hex(44)}" fill="url(#${id}f)" stroke="${c}" stroke-width="2" filter="url(#${id}g)"/>
      <polygon points="${hex(36)}" fill="none" stroke="${c}" stroke-opacity=".5" stroke-width="1" stroke-dasharray="4 3"/>
      <g class="sigil-spin"><polygon points="${hex(48)}" fill="none" stroke="${c}" stroke-opacity=".35" stroke-width=".8" stroke-dasharray="1 7"/></g>
      <text x="0" y="13" text-anchor="middle" font-family="Chakra Petch, sans-serif" font-weight="700" font-size="40" fill="#fff" filter="url(#${id}g)">${rank}</text>
    </svg>`;
  }

  /* ---------------- Gate portal ---------------- */
  function gatePortal(seed, rank, opts = {}) {
    const r = rng(seed);
    const c = RANK_COLORS[rank] || '#4fb8ff';
    const id = uid('gp');
    const live = !!opts.live;
    const squash = r.range(0.55, 0.95);
    const tilt = r.range(-18, 18);
    const rings = r.int(4, 7);
    let ringSvg = '';
    for (let i = 0; i < rings; i++) {
      const rx = 46 - i * (36 / rings) + r.range(-2, 2);
      const dash = r.chance(0.5) ? `stroke-dasharray="${n(r.range(2, 14))} ${n(r.range(2, 10))}"` : '';
      const dur = n(r.range(6, 22));
      const dir = r.chance(0.5) ? 'spin' : 'spinr';
      ringSvg += `<ellipse class="${dir}" style="animation-duration:${dur}s" cx="0" cy="0" rx="${n(rx)}" ry="${n(rx * squash)}" fill="none" stroke="${i % 2 ? '#ffffff' : c}" stroke-opacity="${n(r.range(0.25, 0.9))}" stroke-width="${n(r.range(0.6, 2.4))}" ${dash}/>`;
    }
    let shards = '';
    const shardCount = r.int(5, 12);
    for (let i = 0; i < shardCount; i++) {
      const a = r.range(0, Math.PI * 2);
      const d = r.range(48, 58);
      const x = Math.cos(a) * d, y = Math.sin(a) * d * squash;
      const s = r.range(1.5, 4);
      shards += `<polygon class="flt" style="animation-delay:-${n(r.range(0, 6))}s" points="${n(x)},${n(y - s)} ${n(x + s * .6)},${n(y)} ${n(x)},${n(y + s * 1.4)} ${n(x - s * .6)},${n(y)}" fill="${c}" opacity="${n(r.range(.4, .9))}"/>`;
    }
    const freq = n(r.range(0.02, 0.05) * 1000) / 1000;
    const turb = live
      ? `<feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="2" seed="${seed % 997}"><animate attributeName="baseFrequency" dur="9s" values="${freq};${n(freq * 1.6 * 1000) / 1000};${freq}" repeatCount="indefinite"/></feTurbulence>`
      : `<feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="2" seed="${seed % 997}"/>`;
    return `<svg class="gate-art" viewBox="-64 -64 128 128" preserveAspectRatio="xMidYMid meet">
      <defs>
        <radialGradient id="${id}c">
          <stop offset="0" stop-color="#ffffff" stop-opacity=".95"/>
          <stop offset=".25" stop-color="${c}" stop-opacity=".9"/>
          <stop offset=".7" stop-color="${c}" stop-opacity=".25"/>
          <stop offset="1" stop-color="#000" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="${id}h"><stop offset="0" stop-color="${c}" stop-opacity=".45"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>
        <filter id="${id}w" x="-30%" y="-30%" width="160%" height="160%">${turb}<feDisplacementMap in="SourceGraphic" scale="${n(r.range(6, 16))}"/></filter>
        <filter id="${id}b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter>
      </defs>
      <circle r="62" fill="url(#${id}h)"/>
      <g transform="rotate(${n(tilt)})">
        <g filter="url(#${id}w)">
          <ellipse rx="40" ry="${n(40 * squash)}" fill="url(#${id}c)" class="pulse"/>
          ${ringSvg}
        </g>
        <ellipse rx="44" ry="${n(44 * squash)}" fill="none" stroke="${c}" stroke-width="3" filter="url(#${id}b)" opacity=".8"/>
        ${shards}
      </g>
    </svg>`;
  }

  /* ---------------- Shades (bound creatures) ---------------- */
  const SYL_A = ['vor', 'kae', 'ul', 'thra', 'mor', 'zen', 'ka', 'ri', 'sae', 'gol', 'nyx', 'dra', 'esh', 'ith', 'ven', 'ruk', 'sol', 'ash', 'grim', 'ael', 'oru', 'tsu', 'bel', 'cyr', 'hal', 'jin', 'qua', 'xe'];
  const SYL_B = ['kesh', 'th', 'ros', 'mir', 'gath', 'vel', 'dun', 'rak', 'ion', 'sar', 'ul', 'eth', 'oth', 'ix', 'ra', 'zhar', 'mon', 'del', 'ryn', 'gorn'];
  const EPITHETS = ['the Silent', 'of the Ninth Gate', 'Who Waits', 'the Unlit', 'Ash-Born', 'the Hollow Crown', 'of Quiet Steel', 'Ember-Eyed', 'the Patient', 'of the Long Night', 'the Unyielding', 'Gloomwalker', 'the Last Watch', 'Rift-Touched', 'of Broken Stars', 'the Oathbound', 'Duskbringer', 'the Shrouded', 'of Cold Iron', 'Voidsworn'];

  function shadeIdentity(seed) {
    const r = rng(seed ^ 0x9e3779b9);
    let name = r.pick(SYL_A) + (r.chance(0.35) ? "'" : '') + r.pick(SYL_B);
    if (r.chance(0.3)) name += r.pick(['a', 'is', 'on', 'e']);
    name = name[0].toUpperCase() + name.slice(1);
    return { name, epithet: r.pick(EPITHETS) };
  }

  function shadeSVG(seed, rank, opts = {}) {
    const r = rng(seed);
    const id = uid('sh');
    const eyeC = { E: '#9fd0ff', D: '#5dffb0', C: '#4fd8ff', B: '#b98cff', A: '#ffb35c', S: '#ff4060' }[rank] || '#b98cff';
    const parts = [];
    const back = [];

    // head
    const headType = r.pick(['hood', 'hood', 'helm', 'skull', 'crown']);
    // weapon
    const weapon = r.pick(['sword', 'spear', 'scythe', 'orb', 'none', 'sword']);
    const wings = r.chance(0.3);

    const S = r.range(20, 32);   // shoulder half-width
    const W = r.range(34, 58);   // hem half-width
    const neckY = -38;

    // wings (behind)
    if (wings) {
      const span = r.range(70, 95), lift = r.range(70, 100);
      const scallops = r.int(3, 5);
      const wing = (sx) => {
        let d = `M ${n(sx * 14)} -30 Q ${n(sx * span * 0.6)} ${n(-lift - 10)} ${n(sx * span)} ${n(-lift)}`;
        for (let i = 1; i <= scallops; i++) {
          const t = i / scallops;
          const x = sx * (span - t * (span - 20));
          const y = -lift + t * (lift + 30);
          const cx = sx * (span - (t - 0.5 / scallops) * (span - 20)) - sx * 6;
          d += ` Q ${n(cx)} ${n(y - 18)} ${n(x)} ${n(y)}`;
        }
        return d + ' Z';
      };
      back.push(`<path d="${wing(-1)} ${wing(1)}" fill="url(#${id}f)" stroke="${eyeC}" stroke-opacity=".25" stroke-width=".8"/>`);
    }

    // scythe / spear shafts go behind body
    if (weapon === 'spear') {
      back.push(`<line x1="46" y1="-100" x2="44" y2="96" stroke="#1a1a2c" stroke-width="3.2"/>`);
      back.push(`<path d="M 46 -112 L 51 -96 L 46 -84 L 41 -96 Z" fill="#c9d6ff" opacity=".85"/>`);
    }
    if (weapon === 'scythe') {
      back.push(`<line x1="44" y1="-84" x2="38" y2="96" stroke="#1a1a2c" stroke-width="3.4"/>`);
      const reach = r.range(30, 60);
      back.push(`<path d="M 44 -84 Q ${n(10 - reach / 2)} -112 ${n(-reach)} -62 Q ${n(5 - reach / 3)} -92 44 -72 Z" fill="#cfd8ff" opacity=".85"/>`);
    }

    const bodyType = r.pick(['cloak', 'cloak', 'armored', 'hulk']);
    const dy = bodyType === 'hulk' ? r.range(8, 14) : 0;   // hulks hunch: head sits lower
    const accent = (d, w = 1.4, o = .9) => `<path d="${d}" fill="none" stroke="${eyeC}" stroke-width="${w}" stroke-opacity="${o}" filter="url(#${id}g)" stroke-linecap="round"/>`;
    const mirrorPath = (pts) => {
      const all = [...pts, ...pts.slice().reverse().map(([x, y]) => [-x, y])];
      return 'M ' + all.map(([x, y]) => `${n(x)} ${n(y)}`).join(' L ') + ' Z';
    };

    if (bodyType === 'cloak') {
      // tattered cloak (left half then mirror)
      const jags = r.int(5, 9);
      const left = [[-8, neckY], [-S, -30], [-S - r.range(2, 10), 0], [-W, 82]];
      for (let i = 1; i < jags; i++) {
        const x = -W + (W * i) / jags;
        left.push([x, i % 2 ? 82 + r.range(4, 16) : 74 - r.range(0, 8)]);
      }
      left.push([0, 80 + r.range(0, 10)]);
      parts.push(`<path d="${mirrorPath(left.slice(0, -1))}" fill="url(#${id}f)" stroke="${eyeC}" stroke-opacity=".35" stroke-width="1"/>`);
      parts.push(`<path d="M 0 -30 L ${n(r.range(-6, 6))} 78" stroke="#000" stroke-opacity=".6" stroke-width="2"/>`);
      parts.push(`<path d="M 0 -40 L 4 -35 L 0 -30 L -4 -35 Z" fill="${eyeC}" filter="url(#${id}g)"/>`);
      if (r.chance(0.5)) parts.push(accent(`M ${n(-W * .6)} 70 Q 0 ${n(60 - r.range(0, 20))} ${n(W * .6)} 70`, 1, .5));
    } else if (bodyType === 'armored') {
      const waist = S * r.range(0.55, 0.7), legW = r.range(7, 11);
      parts.push(`<path d="M ${n(-legW * 2 + 1)} 38 L ${n(-legW - 3)} 90 L -3 90 L -2 38 Z M ${n(legW * 2 - 1)} 38 L ${n(legW + 3)} 90 L 3 90 L 2 38 Z" fill="#090913" stroke="${eyeC}" stroke-opacity=".3" stroke-width=".8"/>`);
      parts.push(`<path d="${mirrorPath([[-8, neckY], [-S, -32], [-S + 2, -6], [-waist, 18], [-waist - 6, 46]])}" fill="url(#${id}f)" stroke="${eyeC}" stroke-opacity=".4" stroke-width="1"/>`);
      parts.push(`<rect x="${n(-waist - 1)}" y="16" width="${n(waist * 2 + 2)}" height="5" fill="#05050b" stroke="${eyeC}" stroke-opacity=".5" stroke-width=".6"/>`);
      const arm = (sx) => `M ${n(sx * (S - 4))} -32 L ${n(sx * (S + 6))} -26 L ${n(sx * (S + 9))} 22 L ${n(sx * (S + 1))} 26 L ${n(sx * (S - 3))} -8 Z`;
      parts.push(`<path d="${arm(-1)} ${arm(1)}" fill="#0b0b18" stroke="${eyeC}" stroke-opacity=".35" stroke-width=".8"/>`);
      const rune = r.pick(['circle', 'cross', 'v']);
      if (rune === 'circle') parts.push(`<circle cx="0" cy="-14" r="5" fill="none" stroke="${eyeC}" stroke-width="1.4" filter="url(#${id}g)"/><circle cx="0" cy="-14" r="1.6" fill="${eyeC}"/>`);
      else if (rune === 'cross') parts.push(accent('M 0 -24 L 0 -4 M -7 -14 L 7 -14'));
      else parts.push(accent('M -10 -24 L 0 -6 L 10 -24'));
    } else {
      // hulk: massive shoulders, long arms, claws
      const SS = S + r.range(10, 18), waist = S * 0.8;
      parts.push(`<path d="M ${n(-waist + 2)} 40 L ${n(-waist - 4)} 90 L -4 90 L -3 46 L 3 46 L 4 90 L ${n(waist + 4)} 90 L ${n(waist - 2)} 40 Z" fill="#08080f" stroke="${eyeC}" stroke-opacity=".3" stroke-width=".8"/>`);
      parts.push(`<path d="${mirrorPath([[-10, -40 + dy], [-SS, -30 + dy], [-SS - 4, -6], [-waist - 4, 24], [-waist, 46]])}" fill="url(#${id}f)" stroke="${eyeC}" stroke-opacity=".4" stroke-width="1"/>`);
      const reach = r.range(48, 72);
      const arm = (sx) => `M ${n(sx * (SS - 6))} ${n(-30 + dy)} Q ${n(sx * (SS + 16))} -16 ${n(sx * (SS + 10))} ${n(reach)} L ${n(sx * (SS - 2))} ${n(reach - 4)} Q ${n(sx * (SS + 2))} 0 ${n(sx * (SS - 12))} -12 Z`;
      parts.push(`<path d="${arm(-1)} ${arm(1)}" fill="#0c0b18" stroke="${eyeC}" stroke-opacity=".35" stroke-width=".8"/>`);
      let claws = '';
      for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) {
        const x = sx * (SS + 1 + i * 4);
        claws += `M ${n(x - 1.5)} ${n(reach - 3)} L ${n(x + sx * 2)} ${n(reach + 8 + r.range(0, 5))} L ${n(x + 1.5)} ${n(reach - 3)} Z `;
      }
      parts.push(`<path d="${claws}" fill="#cfd8ff" opacity=".8"/>`);
      let cracks = 'M 0 -20';
      for (let i = 0; i < 4; i++) cracks += ` L ${n(r.range(-12, 12))} ${n(-14 + i * 12)}`;
      parts.push(accent(cracks, 1.2, .8));
    }

    const headStart = parts.length;
    // head
    let headCY = -54;
    if (headType === 'hood') {
      const top = r.range(-88, -74), w = r.range(14, 19);
      parts.push(`<path d="M ${n(-w)} -36 Q ${n(-w - 3)} -66 0 ${n(top)} Q ${n(w + 3)} -66 ${n(w)} -36 Q 0 -30 ${n(-w)} -36 Z" fill="#06060d" stroke="${eyeC}" stroke-opacity=".3" stroke-width=".8"/>`);
      parts.push(`<ellipse cx="0" cy="-52" rx="${n(w * 0.62)}" ry="11" fill="#000"/>`);
    } else if (headType === 'helm') {
      parts.push(`<path d="M -12 -36 L -13 -60 Q 0 -72 13 -60 L 12 -36 Q 0 -32 -12 -36 Z" fill="#0d0d1a" stroke="${eyeC}" stroke-opacity=".35" stroke-width=".8"/>`);
      const crest = r.range(-100, -80);
      parts.push(`<path d="M -2 -68 L 0 ${n(crest)} L 2 -68 Z" fill="#0d0d1a" stroke="${eyeC}" stroke-opacity=".35" stroke-width=".6"/>`);
      parts.push(`<rect x="-10" y="-56" width="20" height="5" fill="#000"/>`);
      headCY = -53.5;
    } else if (headType === 'skull') {
      const w = r.range(15, 21);
      parts.push(`<path d="M ${n(-w)} -40 Q ${n(-w - 4)} -66 0 -70 Q ${n(w + 4)} -66 ${n(w)} -40 L 7 -28 L 0 -22 L -7 -28 Z" fill="#0a0a14" stroke="${eyeC}" stroke-opacity=".35" stroke-width=".8"/>`);
      headCY = -50;
    } else {
      parts.push(`<circle cx="0" cy="-52" r="15" fill="#08080f" stroke="${eyeC}" stroke-opacity=".3" stroke-width=".8"/>`);
      const spikes = r.int(3, 5);
      let cr = '';
      for (let i = 0; i < spikes; i++) {
        const x = -12 + (24 * i) / (spikes - 1);
        const hgt = i === Math.floor(spikes / 2) ? r.range(16, 24) : r.range(8, 14);
        cr += `M ${n(x - 3)} -63 L ${n(x)} ${n(-63 - hgt)} L ${n(x + 3)} -63 Z `;
      }
      parts.push(`<path d="${cr}" fill="${eyeC}" opacity=".7"/>`);
    }

    // horns
    if (headType !== 'crown' && r.chance(0.5)) {
      const hl = r.range(18, 40), curl = r.range(-10, 20);
      const horn = (sx) => `M ${n(sx * 13)} -58 Q ${n(sx * (24 + curl))} ${n(-74 - hl / 3)} ${n(sx * (16 + hl * 0.5))} ${n(-70 - hl)} Q ${n(sx * (10 + curl / 2))} ${n(-72 - hl / 4)} ${n(sx * 2)} -62 Z`;
      parts.push(`<path d="${horn(-1)} ${horn(1)}" fill="#14122a" stroke="${eyeC}" stroke-opacity=".55" stroke-width=".9"/>`);
    }

    if (dy) { const hp = parts.splice(headStart); parts.push(`<g transform="translate(0 ${n(dy)})">${hp.join('')}</g>`); }
    // front weapons
    if (weapon === 'sword') {
      const len = r.range(70, 96);
      parts.push(`<g transform="rotate(${n(r.range(-8, 4))} 40 0)">
        <path d="M 37 6 L 43 6 L 40 ${n(6 + len)} Z" fill="#d4ddff" opacity=".9"/>
        <rect x="31" y="1" width="18" height="4" fill="#15152a" stroke="${eyeC}" stroke-opacity=".4" stroke-width=".5"/>
        <rect x="38.5" y="-14" width="3" height="15" fill="#15152a"/>
        <circle cx="40" cy="-16" r="2.6" fill="${eyeC}"/>
      </g>`);
    } else if (weapon === 'orb') {
      parts.push(`<circle cx="${n(S + 10)}" cy="8" r="7" fill="${eyeC}" filter="url(#${id}g)" class="pulse"/>`);
      parts.push(`<circle cx="${n(S + 10)}" cy="8" r="3" fill="#fff"/>`);
    }

    // eyes
    const pairs = headType === 'skull' ? r.int(1, 3) : r.int(1, 2);
    const slant = r.range(-0.35, 0.35);
    let eyes = '';
    for (let p = 0; p < pairs; p++) {
      const ey = headCY + p * 6 - (pairs - 1) * 3;
      const ex = r.range(4.5, 7) - p * 0.8;
      const er = r.range(1.4, 2.4) - p * 0.3;
      for (const sx of [-1, 1]) {
        eyes += `<ellipse cx="${n(sx * ex)}" cy="${n(ey)}" rx="${n(er * 1.5)}" ry="${n(er * 0.75)}" transform="rotate(${n(sx * slant * 57)} ${n(sx * ex)} ${n(ey)})" fill="#fff"/>`;
      }
    }
    const eyeGroup = `<g transform="translate(0 ${n(dy)})"><g class="eyes" filter="url(#${id}g)" style="color:${eyeC}"><g fill="${eyeC}">${eyes.replace(/fill="#fff"/g, `fill="${eyeC}"`)}</g>${eyes}</g></g>`;

    // smoke
    let smoke = '';
    const puffs = r.int(6, 10);
    for (let i = 0; i < puffs; i++) {
      smoke += `<ellipse class="smk" style="animation-delay:-${n(r.range(0, 5))}s;animation-duration:${n(r.range(4, 7))}s" cx="${n(r.range(-W - 10, W + 10))}" cy="${n(r.range(80, 98))}" rx="${n(r.range(12, 26))}" ry="${n(r.range(5, 10))}" fill="${eyeC}" opacity=".18"/>`;
    }

    const hi = ['A', 'S'].includes(rank) ? 10 : ['B'].includes(rank) ? 5 : 0;
    let embers = '';
    for (let i = 0; i < hi; i++) embers += `<circle class="smk" style="animation-delay:-${n(r.range(0, 5))}s;animation-duration:${n(r.range(3, 6))}s" cx="${n(r.range(-60, 60))}" cy="${n(r.range(-60, 80))}" r="${n(r.range(.8, 2))}" fill="${eyeC}"/>`;
    const ground = `<ellipse cx="0" cy="96" rx="${n(W + 10)}" ry="7" fill="#000" opacity=".7"/>` + (hi ? `<ellipse cx="0" cy="95" rx="${n(W + 16)}" ry="8" fill="none" stroke="${eyeC}" stroke-opacity=".5" stroke-dasharray="3 5" filter="url(#${id}g)"/>` : '');
    const { name, epithet } = shadeIdentity(seed);
    let cls = { sword: 'Knight', spear: 'Lancer', scythe: 'Reaper', orb: 'Arcanist' }[weapon];
    if (!cls) cls = bodyType === 'hulk' ? 'Brute' : headType === 'skull' ? 'Beast' : wings ? 'Wraith' : bodyType === 'armored' ? 'Sentinel' : 'Stalker';
    if (bodyType === 'hulk' && weapon !== 'none') cls = { Knight: 'Warlord', Lancer: 'Impaler', Reaper: 'Harvester', Arcanist: 'Shaman' }[cls] || cls;

    const svg = `<svg class="shade-art${opts.dark ? ' unbound' : ''}" viewBox="-110 -125 220 235" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d1936"/><stop offset=".55" stop-color="#0a0a16"/><stop offset="1" stop-color="#020208"/></linearGradient>
        <radialGradient id="${id}a" cy=".45"><stop offset="0" stop-color="${eyeC}" stop-opacity=".35"/><stop offset=".6" stop-color="${eyeC}" stop-opacity=".08"/><stop offset="1" stop-color="${eyeC}" stop-opacity="0"/></radialGradient>
        <filter id="${id}g" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="${id}s" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
      </defs>
      <ellipse cx="0" cy="-10" rx="100" ry="110" fill="url(#${id}a)" class="aura"/>
      ${ground}
      <g filter="url(#${id}s)">${smoke}</g>
      <g class="embers" filter="url(#${id}g)">${embers}</g>
      <g class="figure">${back.join('')}${parts.join('')}${eyeGroup}</g>
    </svg>`;
    return { svg, name, epithet, cls, color: eyeC };
  }

  /* ---------------- Daily vista ---------------- */
  function vista(seedStr) {
    const seed = hashStr(seedStr);
    const r = rng(seed);
    const id = uid('vs');
    const palettes = [
      ['#02040c', '#0b1a3d', '#1d3f7a', '#4fb8ff'],
      ['#03030a', '#160b33', '#3b1d6e', '#a77bff'],
      ['#02060a', '#062a2e', '#0d5559', '#42f5c8'],
      ['#060208', '#2a0a1c', '#5e1533', '#ff3b5c'],
      ['#05040a', '#1e1530', '#4a2d3d', '#ffa23d'],
      ['#02040a', '#0d1a33', '#27406b', '#9fb4d4'],
    ];
    const pal = r.chance(0.12) ? palettes[3] : r.pick(palettes);
    const [c0, c1, c2, glow] = pal;
    let stars = '';
    for (let i = 0; i < 70; i++) {
      stars += `<circle cx="${n(r.range(0, 400))}" cy="${n(r.range(0, 170))}" r="${n(r.range(0.3, 1.2))}" fill="#fff" opacity="${n(r.range(0.2, 0.9))}" ${r.chance(0.2) ? `class="twk" style="animation-delay:-${n(r.range(0, 4))}s"` : ''}/>`;
    }
    const gx = r.range(90, 310), gy = r.range(45, 95), gr = r.range(38, 70), sq = r.range(0.5, 1);
    let rings = '';
    const rc = r.int(4, 7);
    for (let i = 0; i < rc; i++) {
      const rr = gr - i * (gr / rc) * 0.9;
      rings += `<ellipse class="${i % 2 ? 'spin' : 'spinr'}" style="animation-duration:${n(r.range(14, 40))}s;transform-origin:${n(gx)}px ${n(gy)}px" cx="${n(gx)}" cy="${n(gy)}" rx="${n(rr)}" ry="${n(rr * sq)}" fill="none" stroke="${i % 2 ? '#fff' : glow}" stroke-opacity="${n(r.range(.25, .8))}" stroke-width="${n(r.range(.6, 2))}" ${r.chance(.5) ? `stroke-dasharray="${n(r.range(3, 20))} ${n(r.range(2, 9))}"` : ''}/>`;
    }
    const skyline = (base, minH, maxH, fill, winP) => {
      let x = -10, s = '', w = '';
      while (x < 410) {
        const bw = r.range(10, 34), bh = r.range(minH, maxH);
        const y = base - bh;
        s += `<rect x="${n(x)}" y="${n(y)}" width="${n(bw)}" height="${n(bh + 60)}" fill="${fill}"/>`;
        if (r.chance(0.15)) s += `<rect x="${n(x + bw / 2 - 1)}" y="${n(y - r.range(6, 18))}" width="2" height="20" fill="${fill}"/>`;
        for (let wy = y + 4; wy < base - 3; wy += 6) for (let wx = x + 3; wx < x + bw - 3; wx += 5) {
          if (r.chance(winP)) w += `<rect x="${n(wx)}" y="${n(wy)}" width="2" height="2.4" fill="${r.chance(0.7) ? '#ffd98a' : glow}" opacity="${n(r.range(.4, .9))}"/>`;
        }
        x += bw + r.range(0, 4);
      }
      return s + w;
    };
    let debris = '';
    for (let i = 0; i < r.int(6, 14); i++) {
      const a = r.range(0, Math.PI * 2), d = gr * r.range(1.05, 1.5);
      const x = gx + Math.cos(a) * d, y = gy + Math.sin(a) * d * sq, s = r.range(1, 3.5);
      debris += `<polygon class="flt" style="animation-delay:-${n(r.range(0, 6))}s" points="${n(x)},${n(y - s)} ${n(x + s)},${n(y)} ${n(x)},${n(y + s * 1.5)} ${n(x - s)},${n(y)}" fill="${glow}" opacity=".8"/>`;
    }
    return `<svg class="vista-art" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c0}"/><stop offset=".55" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
        <radialGradient id="${id}g"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".3" stop-color="${glow}" stop-opacity=".8"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient>
        <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${glow}" stop-opacity=".55"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></linearGradient>
        <linearGradient id="${id}fog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c0}" stop-opacity="0"/><stop offset="1" stop-color="${c0}" stop-opacity="1"/></linearGradient>
        <filter id="${id}bl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter>
      </defs>
      <rect width="400" height="260" fill="url(#${id}s)"/>
      ${stars}
      <polygon points="${n(gx - gr * .25)},${n(gy)} ${n(gx + gr * .25)},${n(gy)} ${n(gx + gr * .9)},260 ${n(gx - gr * .9)},260" fill="url(#${id}b)" opacity=".5"/>
      <ellipse cx="${n(gx)}" cy="${n(gy)}" rx="${n(gr * 1.6)}" ry="${n(gr * sq * 1.6)}" fill="url(#${id}g)" opacity=".35"/>
      <ellipse class="pulse" style="transform-origin:${n(gx)}px ${n(gy)}px" cx="${n(gx)}" cy="${n(gy)}" rx="${n(gr * .8)}" ry="${n(gr * sq * .8)}" fill="url(#${id}g)"/>
      ${rings}
      <ellipse cx="${n(gx)}" cy="${n(gy)}" rx="${n(gr)}" ry="${n(gr * sq)}" fill="none" stroke="${glow}" stroke-width="3" filter="url(#${id}bl)"/>
      ${debris}
      <g opacity=".55">${skyline(225, 30, 90, '#0a1020', 0.04)}</g>
      ${skyline(250, 20, 70, '#03050b', 0.08)}
      <rect y="170" width="400" height="90" fill="url(#${id}fog)"/>
    </svg>`;
  }


  /* ---------------- Character portraits (bust silhouettes) ---------------- */
  function portrait(c, opts = {}) {
    const r = rng(c.seed);
    const col = opts.hostile ? '#ff3b5c' : c.color;
    const eye = opts.hostile ? '#ff3b5c' : col;
    const id = uid('pt');
    const hairs = {
      bob: 'M -21 -4 Q -24 -36 0 -35 Q 24 -36 21 -4 L 21 8 Q 15 6 15 -10 Q 2 -24 -15 -12 Q -15 6 -21 8 Z',
      short: 'M -18 -12 Q -20 -36 0 -35 Q 20 -36 18 -12 Q 12 -24 0 -25 Q -12 -24 -18 -12 Z',
      long: 'M -20 -6 Q -24 -38 0 -36 Q 24 -38 20 -6 L 24 46 L 14 46 L 15 -10 Q 0 -24 -15 -10 L -14 46 L -24 46 Z',
      spiky: (() => {
        let d = 'M -19 -8 ';
        for (let i = 0; i <= 8; i++) {
          const x = -19 + i * 4.75;
          d += `L ${n(x - 2)} ${n(-28 - r.range(0, 4))} L ${n(x)} ${n(-38 - r.range(4, 12))} `;
        }
        return d + 'L 19 -8 Q 0 -22 -19 -8 Z';
      })(),
      locs: (() => {
        let d = 'M -19 -10 Q -21 -36 0 -35 Q 21 -36 19 -10 Q 0 -24 -19 -10 Z ';
        for (let i = 0; i < 7; i++) {
          const x = -20 + i * 6.6;
          d += `M ${n(x - 2)} -22 Q ${n(x - 4)} 0 ${n(x - 1)} ${n(18 + r.range(0, 14))} L ${n(x + 2)} ${n(18 + r.range(0, 10))} Q ${n(x)} 0 ${n(x + 2)} -22 Z `;
        }
        return d;
      })(),
    };
    const hair = hairs[c.hair] || hairs.short;
    let acc = '';
    if (c.acc === 'scar') acc = `<path d="M -11 -16 L -5 -3" stroke="${col}" stroke-width="1.2" opacity=".8"/>`;
    if (c.acc === 'earring') acc = `<circle cx="17.5" cy="2" r="1.8" fill="${col}" filter="url(#${id}g)"/>`;
    if (c.acc === 'glasses') acc = `<g fill="none" stroke="${col}" stroke-width="1.1" opacity=".9"><circle cx="-7" cy="-7" r="5"/><circle cx="7" cy="-7" r="5"/><path d="M -2 -7 H 2"/></g>`;
    return `<svg class="portrait" viewBox="-60 -62 120 130" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="${id}b" cy=".45"><stop offset="0" stop-color="${col}" stop-opacity=".35"/><stop offset=".7" stop-color="${col}" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
        <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1830"/><stop offset="1" stop-color="#05050c"/></linearGradient>
        <filter id="${id}g" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect x="-60" y="-62" width="120" height="130" fill="#04050c"/>
      <circle cx="0" cy="-4" r="58" fill="url(#${id}b)"/>
      <circle cx="0" cy="-4" r="46" fill="none" stroke="${col}" stroke-opacity=".18" stroke-dasharray="2 6" class="spin" style="animation-duration:40s"/>
      <path d="M -54 70 Q -52 32 -20 22 L 20 22 Q 52 32 54 70 Z" fill="url(#${id}s)" stroke="${col}" stroke-opacity=".35"/>
      <path d="M -12 22 L 0 40 L 12 22" fill="none" stroke="${col}" stroke-opacity=".6" stroke-width="1.2"/>
      <rect x="-7" y="6" width="14" height="18" fill="#0a0a14"/>
      <ellipse cx="0" cy="-8" rx="17" ry="21" fill="#0c0c18" stroke="${col}" stroke-opacity=".45" stroke-width=".9"/>
      <path d="${hair}" fill="#090814" stroke="${col}" stroke-opacity=".5" stroke-width=".8"/>
      <g class="eyes" filter="url(#${id}g)"><ellipse cx="-7" cy="-7" rx="3" ry="1.3" fill="${eye}"/><ellipse cx="7" cy="-7" rx="3" ry="1.3" fill="${eye}"/></g>
      ${acc}
    </svg>`;
  }

  /* ---------------- The Lantern ---------------- */
  function lantern(color = '#4fd8ff') {
    const id = uid('ln');
    let runes = '';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      runes += `<rect x="${n(Math.cos(a) * 52 - 2)}" y="${n(Math.sin(a) * 52 - 4)}" width="4" height="8" fill="${color}" opacity="${i === 0 ? 1 : .35}" transform="rotate(${n(a * 57.3 + 90)} ${n(Math.cos(a) * 52)} ${n(Math.sin(a) * 52)})"/>`;
    }
    return `<svg class="lantern-art" viewBox="-70 -75 140 150" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="${id}f"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${color}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>
        <radialGradient id="${id}h"><stop offset="0" stop-color="${color}" stop-opacity=".35"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>
        <filter id="${id}g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
      </defs>
      <rect x="-70" y="-75" width="140" height="150" fill="#03040a"/>
      <circle r="70" fill="url(#${id}h)"/>
      <g class="spin" style="animation-duration:60s">${runes}</g>
      <path d="M -30 62 L 30 62 L 22 54 L -22 54 Z" fill="#0d0d18" stroke="#2a3550"/>
      <path d="M 0 -58 Q 10 -58 10 -48 L 6 -42 M 0 -58 Q -10 -58 -10 -48 L -6 -42" fill="none" stroke="#3a4560" stroke-width="2.5"/>
      <path d="M -18 -42 L 18 -42 L 22 -34 L -22 -34 Z" fill="#111220" stroke="#3a4560"/>
      <path d="M -20 -34 L -16 46 L 16 46 L 20 -34" fill="${color}" fill-opacity=".06" stroke="#3a4560" stroke-width="2"/>
      <path d="M 0 -34 L 0 46 M -18 6 L 18 6" stroke="#2a3550" stroke-width="1.2"/>
      <path d="M -22 46 L 22 46 L 18 54 L -18 54 Z" fill="#111220" stroke="#3a4560"/>
      <ellipse cx="0" cy="8" rx="12" ry="20" fill="url(#${id}f)" filter="url(#${id}g)" class="pulse"/>
      <ellipse cx="0" cy="10" rx="5" ry="10" fill="#fff" opacity=".85" class="pulse"/>
    </svg>`;
  }


  /* ---------------- Item icons ---------------- */
  const ICONS = {
    sword: '<path d="M24 4 L28 8 L27 30 L21 30 L20 8 Z" /><path d="M14 30 H34 V34 H14 Z" /><path d="M22 34 H26 V41 H22 Z" /><circle cx="24" cy="43" r="2.6" />',
    dagger: '<path d="M24 8 L28 14 L27 30 L21 30 L20 14 Z" /><path d="M16 30 H32 V33 H16 Z" /><path d="M22 33 H26 V41 H22 Z" />',
    spear: '<path d="M24 3 L29 12 L25.5 16 L25.5 44 H22.5 L22.5 16 L19 12 Z" />',
    axe: '<path d="M22 6 H26 V44 H22 Z" /><path d="M26 8 Q40 10 38 24 Q32 18 26 20 Z" />',
    fist: '<rect x="13" y="16" width="22" height="14" rx="4" /><path d="M16 16 V12 M21 16 V11 M26 16 V11 M31 16 V12" /><path d="M15 30 Q24 38 33 30" />',
    staff: '<path d="M23 12 H25 V44 H23 Z" /><circle cx="24" cy="9" r="5.5" /><path d="M17 15 L24 20 L31 15" />',
    coat: '<path d="M16 8 L24 13 L32 8 L39 14 L35 22 L33 20 V42 H15 V20 L13 22 L9 14 Z" /><path d="M24 13 V42" />',
    plate: '<path d="M12 10 Q24 4 36 10 L34 32 Q24 44 14 32 Z" /><path d="M24 8 V40 M16 18 H32" />',
    hood: '<path d="M24 5 Q38 8 37 30 L31 42 H17 L11 30 Q10 8 24 5 Z" /><path d="M17 26 Q24 14 31 26 Q24 34 17 26 Z" />',
    vest: '<path d="M15 8 L21 8 L24 14 L27 8 L33 8 L36 42 H12 Z" /><path d="M20 22 H28 M20 30 H28" />',
    ring: '<circle cx="24" cy="28" r="11" /><circle cx="24" cy="28" r="6.5" /><path d="M19 12 L24 6 L29 12 L24 17 Z" />',
    amulet: '<path d="M10 6 Q24 26 38 6" fill="none" /><path d="M24 20 L32 30 L24 42 L16 30 Z" /><circle cx="24" cy="30" r="3" />',
    charm: '<circle cx="24" cy="26" r="13" /><path d="M24 16 L27 23 L34 24 L28 29 L30 36 L24 32 L18 36 L20 29 L14 24 L21 23 Z" />',
    flask: '<path d="M20 6 H28 V16 L36 34 Q38 42 30 42 H18 Q10 42 12 34 L20 16 Z" /><path d="M15 30 H33" />',
    kit: '<rect x="9" y="14" width="30" height="24" rx="3" /><path d="M19 14 V9 H29 V14" /><path d="M24 20 V32 M18 26 H30" />',
    shard: '<path d="M24 4 L34 18 L28 44 L18 40 L14 16 Z" /><path d="M24 4 L22 24 L28 44 M14 16 L22 24 L34 18" />',
    crystal: '<path d="M24 4 L36 16 L24 44 L12 16 Z" /><path d="M12 16 H36 M24 4 L20 16 L24 44 L28 16 Z" />',
    key: '<circle cx="16" cy="16" r="8" /><circle cx="16" cy="16" r="3" /><path d="M22 22 L40 40 M33 33 L37 29 M37 37 L41 33" />',
    scroll: '<path d="M12 10 H34 Q38 10 38 14 V38 H16 Q12 38 12 34 Z" /><path d="M18 18 H32 M18 24 H32 M18 30 H28" />',
    leaf: '<path d="M10 40 Q8 12 38 8 Q40 36 10 40 Z" /><path d="M10 40 L30 16" />',
    lantern: '<path d="M18 12 H30 L32 16 H16 Z" /><path d="M17 16 L18 38 H30 L31 16" /><path d="M16 38 H32 L30 42 H18 Z" /><path d="M24 6 V12" /><ellipse cx="24" cy="27" rx="4" ry="6" />',
    crate: '<path d="M8 16 L24 8 L40 16 V34 L24 42 L8 34 Z" /><path d="M8 16 L24 24 L40 16 M24 24 V42" />',
  };
  const RARITY = [
    { n: 'Common', c: '#9fb4d4' }, { n: 'Rare', c: '#4fb8ff' }, { n: 'Epic', c: '#a77bff' }, { n: 'Legendary', c: '#ffa23d' }, { n: 'Mythic', c: '#ff3b5c' },
  ];
  function itemIcon(icon, r = 0, size = 48) {
    const c = (RARITY[r] || RARITY[0]).c, id = uid('ic');
    return `<svg class="item-icon" width="${size}" height="${size}" viewBox="0 0 48 48">
      <defs><radialGradient id="${id}b" cy=".4"><stop offset="0" stop-color="${c}" stop-opacity=".28"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>
      <filter id="${id}g" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      <rect x="1" y="1" width="46" height="46" fill="url(#${id}b)"/>
      <g fill="${c}" fill-opacity=".18" stroke="${c}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" filter="url(#${id}g)">${ICONS[icon] || ICONS.crate}</g>
    </svg>`;
  }

  /* ---------------- Stat glyphs ---------------- */
  const GLYPHS = {
    STR: '<path d="M4 20 L12 4 L20 20 Z M8 15 H16" />',
    AGI: '<path d="M4 6 L11 12 L4 18 M12 6 L19 12 L12 18" />',
    VIT: '<path d="M12 21 L3 11 Q3 4 8 4 Q11 4 12 7 Q13 4 16 4 Q21 4 21 11 Z" />',
    INT: '<path d="M2 12 Q12 2 22 12 Q12 22 2 12 Z" /><circle cx="12" cy="12" r="3.2" />',
    WIL: '<path d="M12 2 Q18 9 15 14 Q19 13 18 9 Q22 16 17 20 Q12 23 7 20 Q2 16 6 9 Q5 13 9 14 Q6 9 12 2 Z" />',
  };
  function glyph(stat, size = 18) {
    return `<svg class="glyph" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${GLYPHS[stat] || GLYPHS.WIL}</svg>`;
  }

  window.ART = { rng, hashStr, rankSigil, gatePortal, shadeSVG, shadeIdentity, vista, glyph, portrait, lantern, itemIcon, RARITY, RANK_COLORS };
})();
