/* ============================================================
   THE SYSTEM — illustrated portraits + bespoke enemy art (v4)
   Noir-manhwa lighting: deep shadow, one colored rim light, glowing eyes.
   Replaces ART.portrait; adds ART.enemy(key).
   ============================================================ */
(function () {
  'use strict';
  const A = window.ART;
  let _id = 0;
  const uid = (p) => `${p}${(++_id).toString(36)}x`;
  const n = (v) => Math.round(v * 10) / 10;

  /* ---------- character configs ---------- */
  const LOOKS = {
    ines: { skin: '#c49a78', hair: 'bob', hairC: '#1b1513', outfit: 'hoodie', cloth: '#1d2c33', eye: '#3fe0c5', brow: 'soft', mouth: 'flat', acc: ['scarL', 'stetho'], fw: 0.95 },
    kaito: { skin: '#e2c0a0', hair: 'spiky', hairC: '#111118', outfit: 'highcollar', cloth: '#161c33', trim: '#ffc24d', eye: '#ffc24d', brow: 'stern', mouth: 'smirk', acc: ['earring', 'crest'], fw: 0.98 },
    oye: { skin: '#6a422e', hair: 'locs', hairC: '#16100c', outfit: 'shirtvest', cloth: '#2a2420', shirt: '#cdbf9f', eye: '#ff8a3d', brow: 'arched', mouth: 'smile', acc: ['glasses', 'stubble', 'copper'], fw: 1.02 },
    seraphine: { skin: '#ecd6c8', hair: 'long', hairC: '#c9cbd6', outfit: 'suit', cloth: '#6a0f1f', eye: '#ff3b5c', brow: 'arched', mouth: 'thin', acc: ['pin', 'lips'], fw: 0.92 },
    teo: { skin: '#c39672', hair: 'messy', hairC: '#1b1513', outfit: 'hoodie', cloth: '#2a2c33', eye: '#8fd0ff', brow: 'soft', mouth: 'flat', acc: ['scarR', 'tired'], fw: 0.95 },
    dmitri: { skin: '#d6a88c', hair: 'buzz', hairC: '#8a8a92', outfit: 'work', cloth: '#3a2a1a', eye: '#9fb4d4', brow: 'heavy', mouth: 'flat', acc: ['beard', 'scarNeck'], fw: 1.08 },
    mendez: { skin: '#b88b66', hair: 'long', hairC: '#16151a', streak: '#b9bcc8', outfit: 'blazer', cloth: '#1c2330', eye: '#5ab8ff', brow: 'arched', mouth: 'flat', acc: ['rectglasses', 'lanyard'], fw: 0.93 },
    enforcer: { skin: '#8a5a3e', hair: 'shaved', hairC: '#2a1a12', outfit: 'suit', cloth: '#3a3d44', eye: '#ff5c5c', brow: 'heavy', mouth: 'grin', acc: ['keypin', 'scarL'], fw: 1.1 },
  };

  function shade(hex, amt) {
    const v = parseInt(hex.slice(1), 16);
    let r = (v >> 16) & 255, g = (v >> 8) & 255, b = v & 255;
    const f = (c) => Math.max(0, Math.min(255, Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt)));
    return '#' + ((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1);
  }

  function portrait(c, opts = {}) {
    const key = Object.keys(LOOKS).find((k) => window.STORY && window.STORY.CAST[k] === c) || opts.key || (c && c.key) || 'ines';
    const L = LOOKS[key] || LOOKS.ines;
    const rim = opts.hostile ? '#ff3b5c' : (c && c.color) || L.eye;
    const eye = opts.hostile ? '#ff3b5c' : L.eye;
    const id = uid('p');
    const fw = L.fw || 1;
    const X = (x) => n(100 + (x - 100) * fw);
    const skinD = shade(L.skin, -0.55), skinM = shade(L.skin, -0.25);
    const hairD = shade(L.hairC, -0.4), hairL = shade(L.hairC, 0.25);
    const clothD = shade(L.cloth, -0.5), clothL = shade(L.cloth, 0.18);

    // face outline (front, slightly angular)
    const face = `M ${X(72)} 86 Q ${X(72)} 56 100 52 Q ${X(128)} 56 ${X(128)} 86 Q ${X(129)} 108 ${X(118)} 122 Q ${X(108)} 134 100 135 Q ${X(92)} 134 ${X(82)} 122 Q ${X(71)} 108 ${X(72)} 86 Z`;
    const jawShadow = `M ${X(73)} 96 Q ${X(76)} 116 ${X(86)} 126 Q ${X(95)} 134 100 135 L 100 128 Q ${X(88)} 122 ${X(82)} 108 Z`;

    /* ----- hair (back + front) ----- */
    const H = {
      bob: { back: `M ${X(66)} 84 Q ${X(62)} 40 100 38 Q ${X(138)} 40 ${X(134)} 84 L ${X(136)} 128 Q ${X(124)} 132 ${X(120)} 120 L ${X(80)} 120 Q ${X(76)} 132 ${X(64)} 128 Z`,
        front: `M ${X(68)} 92 Q ${X(64)} 44 100 42 Q ${X(136)} 44 ${X(132)} 92 Q ${X(128)} 70 ${X(116)} 62 Q ${X(104)} 72 ${X(86)} 66 Q ${X(76)} 74 ${X(72)} 96 Z`,
        strands: [`M ${X(84)} 48 Q ${X(78)} 70 ${X(72)} 94`, `M ${X(104)} 46 Q ${X(112)} 58 ${X(118)} 64`, `M ${X(122)} 52 Q ${X(130)} 70 ${X(132)} 90`] },
      spiky: { back: `M ${X(70)} 80 L ${X(60)} 64 L ${X(74)} 62 L ${X(66)} 40 L ${X(86)} 48 L ${X(88)} 26 L ${X(102)} 42 L ${X(114)} 22 L ${X(118)} 44 L ${X(138)} 32 L ${X(132)} 56 L ${X(146)} 60 L ${X(130)} 80 Z`,
        front: `M ${X(72)} 82 L ${X(76)} 60 L ${X(84)} 70 L ${X(90)} 52 L ${X(98)} 68 L ${X(108)} 50 L ${X(112)} 66 L ${X(124)} 54 L ${X(122)} 72 L ${X(130)} 70 L ${X(128)} 86 Q ${X(112)} 66 100 70 Q ${X(86)} 66 ${X(72)} 82 Z`,
        strands: [`M ${X(90)} 52 L ${X(94)} 66`, `M ${X(108)} 50 L ${X(106)} 64`] },
      locs: { back: `M ${X(64)} 80 Q ${X(60)} 38 100 36 Q ${X(140)} 38 ${X(136)} 80 L ${X(146)} 168 L ${X(54)} 168 Z`,
        front: `M ${X(70)} 84 Q ${X(66)} 44 100 42 Q ${X(134)} 44 ${X(130)} 84 Q ${X(120)} 60 100 60 Q ${X(80)} 60 ${X(70)} 84 Z`,
        strands: [] },
      long: { back: `M ${X(64)} 84 Q ${X(60)} 38 100 36 Q ${X(140)} 38 ${X(136)} 84 L ${X(144)} 200 Q ${X(130)} 210 ${X(122)} 196 L ${X(78)} 196 Q ${X(70)} 210 ${X(56)} 200 Z`,
        front: `M ${X(70)} 100 Q ${X(64)} 44 100 40 Q ${X(136)} 44 ${X(130)} 100 Q ${X(126)} 66 ${X(102)} 56 Q ${X(84)} 62 ${X(76)} 78 Z`,
        strands: [`M ${X(76)} 80 Q ${X(70)} 130 ${X(66)} 190`, `M ${X(126)} 76 Q ${X(132)} 130 ${X(136)} 190`, `M ${X(100)} 44 Q ${X(116)} 50 ${X(124)} 70`] },
      messy: { back: `M ${X(68)} 82 Q ${X(62)} 42 100 38 Q ${X(138)} 42 ${X(132)} 82 Z`,
        front: `M ${X(70)} 86 Q ${X(66)} 46 100 42 Q ${X(134)} 46 ${X(130)} 86 L ${X(124)} 72 L ${X(118)} 80 L ${X(112)} 66 L ${X(104)} 76 L ${X(96)} 64 L ${X(88)} 76 L ${X(82)} 66 L ${X(76)} 80 Z`,
        strands: [`M ${X(92)} 46 Q ${X(98)} 56 ${X(96)} 64`] },
      buzz: { back: '', front: `M ${X(72)} 80 Q ${X(70)} 50 100 48 Q ${X(130)} 50 ${X(128)} 80 Q ${X(116)} 62 100 62 Q ${X(84)} 62 ${X(72)} 80 Z`, strands: [] },
      shaved: { back: '', front: `M ${X(73)} 78 Q ${X(72)} 52 100 50 Q ${X(128)} 52 ${X(127)} 78 Q ${X(114)} 60 100 60 Q ${X(86)} 60 ${X(73)} 78 Z`, strands: [], thin: true },
    }[L.hair];

    let locs = '';
    if (L.hair === 'locs') {
      for (let i = 0; i < 9; i++) {
        const x = 70 + i * 7.5, len = 150 + ((i * 37) % 30);
        locs += `<path d="M ${X(x)} 58 Q ${X(x - 5)} ${n(110)} ${X(x + (i < 4 ? -8 : 8))} ${len}" stroke="url(#${id}hr)" stroke-width="6.5" stroke-linecap="round" fill="none"/>`;
        if (L.acc.includes('copper') && i % 3 === 1) locs += `<rect x="${X(x) - 4}" y="${n(100 + i * 3)}" width="8" height="3" rx="1" fill="#d8894a" opacity=".9"/>`;
      }
    }

    /* ----- outfits ----- */
    const torso = `M 14 240 Q 22 176 66 160 L 86 152 Q 100 162 114 152 L 134 160 Q 178 176 186 240 Z`;
    L.shirt = L.shirt || '#cdbf9f'; L.trim = L.trim || L.eye;
    const O = {
      hoodie: `<path d="M 60 166 Q 70 150 100 158 Q 130 150 140 166 Q 126 176 100 178 Q 74 176 60 166 Z" fill="${clothD}"/>
        <path d="M 92 178 L 92 206 M 108 178 L 108 210" stroke="${clothL}" stroke-width="1.6"/><circle cx="92" cy="208" r="2" fill="${clothL}"/><circle cx="108" cy="212" r="2" fill="${clothL}"/>`,
      highcollar: `<path d="M 74 150 L 82 128 L 100 140 L 118 128 L 126 150 L 114 158 L 100 148 L 86 158 Z" fill="${clothD}" stroke="${L.trim}" stroke-width="1.4"/>
        <path d="M 100 148 L 100 240" stroke="${L.trim}" stroke-width="1.6"/><path d="M 40 196 Q 70 182 92 186" stroke="${L.trim}" stroke-opacity=".5" fill="none"/>`,
      shirtvest: `<path d="M 80 154 L 100 186 L 120 154 L 128 160 L 100 240 L 72 160 Z" fill="${L.shirt}"/>
        <path d="M 80 154 L 92 150 L 100 168 L 108 150 L 120 154 L 104 176 L 96 176 Z" fill="${shade(L.shirt, 0.1)}"/>
        <path d="M 64 164 L 92 200 L 92 240 L 30 240 Q 34 190 64 164 Z M 136 164 L 108 200 L 108 240 L 170 240 Q 166 190 136 164 Z" fill="${clothD}"/>
        <circle cx="98" cy="214" r="1.8" fill="#c9a86a"/><circle cx="98" cy="228" r="1.8" fill="#c9a86a"/>`,
      suit: `<path d="M 84 152 L 100 196 L 116 152 L 124 156 L 100 240 L 76 156 Z" fill="#0c0c10"/>
        <path d="M 66 162 L 84 152 L 96 200 L 78 186 L 86 176 Z M 134 162 L 116 152 L 104 200 L 122 186 L 114 176 Z" fill="${clothL}"/>`,
      work: `<path d="M 72 156 L 100 172 L 128 156 L 132 164 L 100 182 L 68 164 Z" fill="${clothD}"/>
        <path d="M 22 214 L 178 214 L 180 226 L 20 226 Z" fill="#ff8a2a" opacity=".85"/><path d="M 22 218 L 178 218" stroke="#e6e6e6" stroke-width="2" opacity=".8"/>`,
      blazer: `<path d="M 86 152 L 100 176 L 114 152 L 120 158 L 100 240 L 80 158 Z" fill="#d9dde6"/>
        <path d="M 66 162 L 86 152 L 98 210 L 80 194 L 88 180 Z M 134 162 L 114 152 L 102 210 L 120 194 L 112 180 Z" fill="${clothL}"/>`,
    }[L.outfit] || '';

    /* ----- face details ----- */
    const brows = {
      soft: [`M ${X(80)} 82 Q ${X(88)} 78 ${X(95)} 81`, `M ${X(105)} 81 Q ${X(112)} 78 ${X(120)} 82`],
      stern: [`M ${X(79)} 80 L ${X(95)} 84`, `M ${X(105)} 84 L ${X(121)} 80`],
      arched: [`M ${X(79)} 83 Q ${X(87)} 75 ${X(95)} 80`, `M ${X(105)} 80 Q ${X(113)} 75 ${X(121)} 83`],
      heavy: [`M ${X(78)} 81 L ${X(95)} 83`, `M ${X(105)} 83 L ${X(122)} 81`],
    }[L.brow];
    const mouth = {
      flat: `M ${X(92)} 119 Q 100 120 ${X(108)} 119`,
      smirk: `M ${X(92)} 120 Q 100 120 ${X(109)} 116`,
      smile: `M ${X(90)} 117 Q 100 124 ${X(110)} 117`,
      thin: `M ${X(93)} 119 Q 100 121 ${X(107)} 118`,
      grin: `M ${X(88)} 117 Q 100 126 ${X(112)} 117 Q 100 121 ${X(88)} 117 Z`,
    }[L.mouth];
    const eyeY = 92, ex = [X(88), X(112)];
    const eyeW = L.acc.includes('tired') ? 6 : 7;
    let eyes = '';
    ex.forEach((x) => {
      eyes += `<path d="M ${n(x - eyeW)} ${eyeY} Q ${x} ${eyeY - 4.5} ${n(x + eyeW)} ${eyeY} Q ${x} ${eyeY + 3} ${n(x - eyeW)} ${eyeY} Z" fill="#0b0d14"/>
        <circle cx="${x}" cy="${eyeY - 0.3}" r="3.1" fill="${eye}" filter="url(#${id}g)"/>
        <circle cx="${x}" cy="${eyeY - 0.3}" r="1.3" fill="#05060a"/><circle cx="${n(x + 1.2)}" cy="${eyeY - 1.6}" r=".8" fill="#fff"/>
        <path d="M ${n(x - eyeW - 1)} ${eyeY - 0.5} Q ${x} ${eyeY - 5.5} ${n(x + eyeW + 1)} ${eyeY - 0.5}" stroke="#06070c" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
      if (L.acc.includes('tired')) eyes += `<path d="M ${n(x - 6)} ${eyeY + 4} Q ${x} ${eyeY + 6.5} ${n(x + 6)} ${eyeY + 4}" stroke="${skinD}" stroke-width="1.2" fill="none"/>`;
    });

    let acc = '';
    if (L.acc.includes('scarL')) acc += `<path d="M ${X(84)} 74 L ${X(90)} 98" stroke="#f2d8cc" stroke-width="1.3" opacity=".75"/>`;
    if (L.acc.includes('scarR')) acc += `<path d="M ${X(116)} 74 L ${X(110)} 98" stroke="#f2d8cc" stroke-width="1.3" opacity=".75"/>`;
    if (L.acc.includes('scarNeck')) acc += `<path d="M ${X(118)} 112 Q ${X(124)} 140 ${X(116)} 156" stroke="#f2d8cc" stroke-width="1.6" opacity=".6" fill="none"/>`;
    if (L.acc.includes('earring')) acc += `<circle cx="${X(129)}" cy="104" r="2.3" fill="${L.trim || '#ffc24d'}" filter="url(#${id}g)"/>`;
    if (L.acc.includes('glasses')) acc += `<g fill="${rim}" fill-opacity=".08" stroke="#d8b278" stroke-width="1.4"><circle cx="${ex[0]}" cy="${eyeY}" r="9"/><circle cx="${ex[1]}" cy="${eyeY}" r="9"/><path d="M ${n(ex[0] + 9)} ${eyeY} Q 100 ${eyeY - 3} ${n(ex[1] - 9)} ${eyeY}" fill="none"/></g>`;
    if (L.acc.includes('rectglasses')) acc += `<g fill="${rim}" fill-opacity=".08" stroke="#c9ced8" stroke-width="1.2"><rect x="${n(ex[0] - 9)}" y="${eyeY - 6}" width="18" height="11" rx="2"/><rect x="${n(ex[1] - 9)}" y="${eyeY - 6}" width="18" height="11" rx="2"/><path d="M ${n(ex[0] + 9)} ${eyeY - 1} L ${n(ex[1] - 9)} ${eyeY - 1}"/></g>`;
    if (L.acc.includes('stubble')) acc += `<path d="M ${X(80)} 112 Q ${X(86)} 132 100 135 Q ${X(114)} 132 ${X(120)} 112 Q ${X(112)} 124 100 126 Q ${X(88)} 124 ${X(80)} 112 Z" fill="#0b0705" opacity=".45"/>`;
    if (L.acc.includes('beard')) acc += `<path d="M ${X(76)} 104 Q ${X(78)} 138 100 142 Q ${X(122)} 138 ${X(124)} 104 Q ${X(116)} 124 100 124 Q ${X(84)} 124 ${X(76)} 104 Z" fill="${L.hairC}"/><path d="M ${X(88)} 116 Q 100 112 ${X(112)} 116" stroke="${L.hairC}" stroke-width="3" fill="none"/>`;
    if (L.acc.includes('lips')) acc += `<path d="${mouth}" stroke="#a3142c" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    if (L.acc.includes('pin')) acc += `<path d="M ${X(122)} 56 L ${X(134)} 48" stroke="#ff3b5c" stroke-width="2.6" stroke-linecap="round" filter="url(#${id}g)"/>`;
    if (L.acc.includes('stetho')) acc += `<path d="M 74 166 Q 70 200 88 214 Q 100 222 112 214 Q 130 200 126 166" stroke="#9aa6b4" stroke-width="2.4" fill="none"/><circle cx="100" cy="220" r="5" fill="#c9d2dc"/><circle cx="100" cy="220" r="2.4" fill="#7d8896"/>`;
    if (L.acc.includes('crest')) acc += `<path d="M 54 196 L 60 186 L 66 196 L 60 204 Z" fill="${L.trim}" filter="url(#${id}g)"/>`;
    if (L.acc.includes('lanyard')) acc += `<path d="M 86 156 L 96 200 M 114 156 L 104 200" stroke="#2a7bff" stroke-width="2.2"/><rect x="92" y="200" width="16" height="22" rx="2" fill="#e9eef5"/><rect x="95" y="204" width="10" height="5" fill="#2a7bff"/>`;
    if (L.acc.includes('keypin')) acc += `<g transform="translate(52 190)" filter="url(#${id}g)"><circle r="4" fill="none" stroke="#d9b25a" stroke-width="1.6"/><path d="M 3 3 L 10 10 M 8 8 L 10 6" stroke="#d9b25a" stroke-width="1.6"/></g>`;

    const streak = L.streak ? `<path d="M ${X(86)} 44 Q ${X(70)} 80 ${X(66)} 190" stroke="${L.streak}" stroke-width="3" fill="none" opacity=".75"/>` : '';

    return `<svg class="portrait v2" viewBox="18 22 164 218" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="${id}bg" cx=".62" cy=".32" r=".9"><stop offset="0" stop-color="${rim}" stop-opacity=".42"/><stop offset=".45" stop-color="${rim}" stop-opacity=".08"/><stop offset="1" stop-color="#020309"/></radialGradient>
        <linearGradient id="${id}sk" x1="1" y1="0" x2="0" y2=".2"><stop offset="0" stop-color="${L.skin}"/><stop offset=".55" stop-color="${skinM}"/><stop offset="1" stop-color="${skinD}"/></linearGradient>
        <linearGradient id="${id}hr" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hairL}"/><stop offset=".5" stop-color="${L.hairC}"/><stop offset="1" stop-color="${hairD}"/></linearGradient>
        <linearGradient id="${id}cl" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${clothL}"/><stop offset=".6" stop-color="${L.cloth}"/><stop offset="1" stop-color="${clothD}"/></linearGradient>
        <linearGradient id="${id}nk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${skinD}"/><stop offset="1" stop-color="${skinM}"/></linearGradient>
        <filter id="${id}g" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="1.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="${id}rb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>
      </defs>
      <rect width="200" height="240" fill="url(#${id}bg)"/>
      <g opacity=".35" stroke="${rim}" stroke-width=".6">${[0, 1, 2, 3, 4].map((i) => `<path d="M ${150 + i * 14} 0 L ${60 + i * 22} 240" stroke-opacity="${0.15 + i * 0.05}"/>`).join('')}</g>
      ${H && H.back ? `<path d="${H.back}" fill="url(#${id}hr)"/>` : ''}
      ${locs}
      ${streak}
      <path d="M ${X(88)} 118 L ${X(87)} 156 L ${X(113)} 156 L ${X(112)} 118 Z" fill="url(#${id}nk)"/>
      <path d="${torso}" fill="url(#${id}cl)"/>
      ${O}
      <path d="M 186 240 Q 178 176 134 160" stroke="${rim}" stroke-width="2.2" fill="none" filter="url(#${id}rb)" opacity=".9"/>
      <path d="M 186 240 Q 178 176 134 160" stroke="${rim}" stroke-width=".9" fill="none"/>
      <ellipse cx="${X(71)}" cy="96" rx="4" ry="8" fill="${skinD}"/><ellipse cx="${X(129)}" cy="96" rx="4" ry="8" fill="${skinM}"/>
      <path d="${face}" fill="url(#${id}sk)"/>
      <path d="${jawShadow}" fill="#000" opacity=".28"/>
      <path d="M ${X(100)} 96 Q ${X(97)} 106 ${X(97)} 110 Q 100 113 ${X(104)} 110" stroke="${skinD}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
      <path d="M ${X(101)} 98 L ${X(103)} 108" stroke="${shade(L.skin, 0.25)}" stroke-width="1" opacity=".6"/>
      ${eyes}
      <g stroke="${L.hair === 'shaved' ? '#1a110c' : L.hairC}" stroke-width="2.6" stroke-linecap="round" fill="none">${brows.map((d) => `<path d="${d}"/>`).join('')}</g>
      ${L.acc.includes('lips') ? '' : `<path d="${mouth}" stroke="${shade(L.skin, -0.6)}" stroke-width="1.6" fill="${L.mouth === 'grin' ? '#e9e2da' : 'none'}" stroke-linecap="round"/>`}
      ${acc}
      ${H ? `<path d="${H.front}" fill="url(#${id}hr)" ${H.thin ? 'opacity=".55"' : ''}/>` : ''}
      ${H ? H.strands.map((d) => `<path d="${d}" stroke="${hairL}" stroke-width=".9" fill="none" opacity=".7"/>`).join('') : ''}
      <path d="${face}" fill="none" stroke="${rim}" stroke-width="1.1" stroke-dasharray="0 60 140 400" opacity=".95"/>
      <path d="${face}" fill="none" stroke="${rim}" stroke-width="3" stroke-dasharray="0 60 140 400" opacity=".5" filter="url(#${id}rb)"/>
      ${H && H.back ? `<path d="${H.back}" fill="none" stroke="${rim}" stroke-width="1" stroke-dasharray="0 120 90 600" opacity=".7"/>` : ''}
      <rect width="200" height="240" fill="url(#${id}bg)" opacity=".18" style="mix-blend-mode:screen"/>
    </svg>`;
  }

  /* ============================================================
     ENEMIES — one illustration each
     ============================================================ */
  const frame = (id, glow, inner, bg = '#05030a') => `<svg class="enemy-art" viewBox="0 0 240 240" preserveAspectRatio="xMidYMid meet">
    <defs>
      <radialGradient id="${id}bg" cy=".55"><stop offset="0" stop-color="${glow}" stop-opacity=".38"/><stop offset=".55" stop-color="${glow}" stop-opacity=".06"/><stop offset="1" stop-color="${bg}" stop-opacity="0"/></radialGradient>
      <filter id="${id}g" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <filter id="${id}s" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
      <linearGradient id="${id}d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2238"/><stop offset=".6" stop-color="#0e0b16"/><stop offset="1" stop-color="#030208"/></linearGradient>
    </defs>
    <circle cx="120" cy="128" r="118" fill="url(#${id}bg)"/>
    <ellipse cx="120" cy="226" rx="90" ry="9" fill="#000" opacity=".8"/>
    ${inner}
  </svg>`;
  const R = (seed) => A.rng(seed);

  const ENEMY = {
    ashmites(id) {
      const r = R(311); let mites = '';
      for (let i = 0; i < 34; i++) {
        const x = 30 + r() * 180, y = 120 + r() * 100 - (Math.abs(x - 120) / 120) * 40, s = 6 + r() * 9, a = r() * 40 - 20;
        mites += `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)}) scale(${n(s / 10)})">
          <path d="M -9 2 Q -10 -8 0 -9 Q 10 -8 10 2 Q 8 8 0 8 Q -8 8 -9 2 Z" fill="#3a3640" stroke="#77707f" stroke-width=".8"/>
          <path d="M -6 6 L -11 12 M -2 7 L -4 13 M 3 7 L 5 13 M 7 6 L 11 12 M -8 -2 L -14 -6 M 8 -2 L 14 -6" stroke="#5a5560" stroke-width="1.2"/>
          <circle cx="-3" cy="-2" r="1.6" fill="#ff4060" filter="url(#${id}g)"/><circle cx="3" cy="-2" r="1.6" fill="#ff4060" filter="url(#${id}g)"/></g>`;
      }
      return frame(id, '#ff4060', `<g filter="url(#${id}s)" opacity=".5"><ellipse cx="120" cy="200" rx="100" ry="26" fill="#5a5060"/></g>${mites}`);
    },
    gutterhound(id) {
      return frame(id, '#7dffb0', `
        <circle cx="120" cy="120" r="96" fill="#0c1418" stroke="#4a5a60" stroke-width="10"/><circle cx="120" cy="120" r="96" fill="none" stroke="#9fb4c0" stroke-width="2" opacity=".5"/>
        <circle cx="120" cy="120" r="80" fill="#060a0c"/>
        <g class="breathe">
          <path d="M 40 210 Q 60 150 92 140 Q 118 132 150 140 Q 178 150 196 210 L 176 214 Q 166 176 150 168 L 148 214 L 134 214 L 132 172 L 104 172 L 100 214 L 86 214 L 86 170 Q 70 178 62 214 Z" fill="url(#${id}d)" stroke="#5a7a72" stroke-width="1"/>
          <g stroke="#9fd9c0" stroke-opacity=".55" stroke-width="2" fill="none">${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M ${96 + i * 9} 146 Q ${100 + i * 9} 160 ${94 + i * 9} 172"/>`).join('')}</g>
          <path d="M 78 150 Q 62 112 76 84 L 66 64 L 86 76 Q 104 70 120 80 L 132 60 L 136 84 Q 154 98 146 118 Q 140 132 124 134 L 112 150 Z" fill="#141c1c" stroke="#5a7a72"/>
          <path d="M 100 120 L 146 116 L 144 124 L 102 130 Z" fill="#050606"/>
          <path d="M 104 120 L 106 126 L 110 120 L 113 127 L 117 120 L 120 127 L 124 120 L 127 126 L 131 119 L 134 125 L 138 118" stroke="#e8e8e0" stroke-width="1.4" fill="none"/>
          <circle cx="118" cy="98" r="3.4" fill="#7dffb0" filter="url(#${id}g)"/><circle cx="134" cy="96" r="2.6" fill="#7dffb0" filter="url(#${id}g)"/>
        </g>
        <g fill="#c8e0ff" opacity=".55">${[0, 1, 2, 3, 4, 5, 6].map((i) => `<circle cx="${40 + i * 27}" cy="${30 + (i % 3) * 12}" r="${2 + (i % 3)}"/>`).join('')}</g>`);
    },
    wraiths(id) {
      const fig = (x, h, s) => `<g transform="translate(${x} 0) scale(${s})" opacity=".85">
        <path d="M 0 ${226 - h} Q -16 ${230 - h} -18 ${250 - h} L -22 226 Q -10 218 0 226 Q 10 218 22 226 L 18 ${250 - h} Q 16 ${230 - h} 0 ${226 - h} Z" fill="#cfd6ff" fill-opacity=".14" stroke="#e6ebff" stroke-opacity=".35"/>
        <circle cx="0" cy="${212 - h}" r="11" fill="#cfd6ff" fill-opacity=".16" stroke="#e6ebff" stroke-opacity=".4"/>
        <path d="M 14 ${262 - h} L 22 ${262 - h} L 21 ${276 - h} L 15 ${276 - h} Z" fill="#e6ebff" opacity=".5"/>
        <path d="M 16 ${258 - h} Q 18 ${250 - h} 20 ${258 - h}" stroke="#fff" stroke-opacity=".5" fill="none"/></g>`;
      return frame(id, '#b9c4ff', `<g filter="url(#${id}s)">${fig(60, 120, 1)}${fig(180, 110, 1)}</g>
        ${fig(70, 120, 1)}${fig(120, 140, 1.1)}${fig(172, 112, 1)}
        <g fill="#ff3b5c">${[0, 1, 2, 3, 4].map((i) => `<rect x="${40 + i * 34}" y="20" width="26" height="12" rx="1" opacity=".25"/>`).join('')}</g>
        <text x="120" y="30" text-anchor="middle" fill="#ff8ea2" font-family="Share Tech Mono, monospace" font-size="9" letter-spacing="2">NOW BOARDING: NOBODY</text>`);
    },
    matron(id) {
      return frame(id, '#b98cff', `
        <path d="M 120 16 L 90 40 L 150 40 Z" fill="#1a1426" stroke="#b98cff" stroke-opacity=".6"/><rect x="88" y="38" width="64" height="8" fill="#241c34"/>
        <rect x="112" y="27" width="16" height="7" fill="#d9b25a"/>
        <path d="M 96 46 Q 96 82 120 88 Q 144 82 144 46 Z" fill="#e6e0f0"/>
        <circle cx="110" cy="62" r="5" fill="#05030a"/><circle cx="130" cy="62" r="5" fill="#05030a"/>
        <circle cx="110" cy="62" r="2" fill="#b98cff" filter="url(#${id}g)"/><circle cx="130" cy="62" r="2" fill="#b98cff" filter="url(#${id}g)"/>
        <path d="M 112 76 L 128 76" stroke="#05030a" stroke-width="2"/>
        <path d="M 70 96 Q 92 86 120 92 Q 148 86 170 96 L 184 226 L 136 226 L 132 120 L 108 120 L 104 226 L 56 226 Z" fill="url(#${id}d)" stroke="#6b5a8a"/>
        <g stroke="#e6e0f0" stroke-opacity=".7" stroke-width="2.2" fill="none">${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M 108 ${104 + i * 14} Q 120 ${110 + i * 14} 132 ${104 + i * 14}"/>`).join('')}</g>
        <path d="M 120 98 L 120 210" stroke="#e6e0f0" stroke-opacity=".6" stroke-width="3"/>
        <g fill="#d9b25a">${[0, 1, 2, 3].map((i) => `<circle cx="102" cy="${110 + i * 24}" r="2.4"/><circle cx="138" cy="${110 + i * 24}" r="2.4"/>`).join('')}</g>
        <path d="M 66 100 Q 38 140 30 186 L 24 210 M 30 186 L 18 204 M 30 186 L 34 210" stroke="#cfc6e0" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M 174 100 Q 200 136 208 176 L 214 200 M 208 176 L 222 192 M 208 176 L 204 202" stroke="#cfc6e0" stroke-width="5" fill="none" stroke-linecap="round"/>
        <g class="sway" fill="#f2e6c8">${[0, 1, 2, 3, 4].map((i) => `<rect x="${44 + i * 38}" y="${150 + (i % 2) * 30}" width="12" height="7" transform="rotate(${-20 + i * 11} ${50 + i * 38} ${154 + (i % 2) * 30})" opacity=".55"/>`).join('')}</g>`);
    },
    mirefang(id) {
      return frame(id, '#9cff6a', `
        <path d="M 20 226 Q 22 140 70 112 Q 120 84 170 112 Q 218 140 220 226 Z" fill="#14200f" stroke="#4e6a32"/>
        <g fill="#2c4418">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<ellipse cx="${40 + i * 23}" cy="${130 + (i % 3) * 14 - (i > 2 && i < 6 ? 18 : 0)}" rx="${14 + (i % 3) * 4}" ry="9" opacity=".85"/>`).join('')}</g>
        <path d="M 50 168 Q 120 130 190 168 L 186 176 Q 120 148 54 176 Z" fill="#050805"/>
        <path d="M 54 176 Q 120 230 186 176 Q 120 214 54 176 Z" fill="#050805"/>
        <path d="M 58 170 L 64 186 L 72 168 L 80 190 L 90 164 L 100 194 L 110 162 L 120 196 L 130 162 L 140 194 L 150 164 L 160 190 L 168 168 L 176 186 L 182 170" stroke="#e8e0c8" stroke-width="2" fill="#d8d0b8" fill-opacity=".85" stroke-linejoin="bevel"/>
        <circle cx="92" cy="128" r="7" fill="#9cff6a" filter="url(#${id}g)"/><circle cx="148" cy="128" r="7" fill="#9cff6a" filter="url(#${id}g)"/>
        <circle cx="92" cy="128" r="2.6" fill="#0a1405"/><circle cx="148" cy="128" r="2.6" fill="#0a1405"/>
        <g stroke="#3a5a24" stroke-width="3" stroke-linecap="round">${[0, 1, 2, 3, 4].map((i) => `<path d="M ${70 + i * 25} 200 L ${70 + i * 25} ${216 + (i % 2) * 8}"/>`).join('')}</g>
        <ellipse cx="120" cy="96" rx="10" ry="6" fill="#4fd8ff" opacity=".7" filter="url(#${id}g)"/>`);
    },
    sentinel(id) {
      const facets = [[120, 20, 150, 60, 120, 70, 90, 60], [90, 60, 120, 70, 110, 130, 70, 118], [150, 60, 170, 118, 130, 130, 120, 70], [70, 118, 110, 130, 100, 222, 64, 222], [130, 130, 170, 118, 176, 222, 140, 222], [110, 130, 130, 130, 128, 200, 112, 200]];
      return frame(id, '#9fe6ff', `
        <defs><linearGradient id="${id}m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8f6ff"/><stop offset=".35" stop-color="#6a8aa8"/><stop offset=".6" stop-color="#1a2840"/><stop offset="1" stop-color="#9fe6ff"/></linearGradient></defs>
        ${facets.map((f, i) => `<polygon points="${f.join(' ')}" fill="url(#${id}m)" fill-opacity="${0.55 + (i % 3) * 0.15}" stroke="#e8f6ff" stroke-width="1.2"/>`).join('')}
        <path d="M 70 118 L 26 150 L 20 210 M 170 118 L 214 150 L 222 210" stroke="#cfeaff" stroke-width="6" stroke-linecap="round" fill="none"/>
        <path d="M 210 120 L 236 60 L 228 132 Z" fill="#e8f6ff" opacity=".8"/>
        <path d="M 100 46 L 140 46" stroke="#ff3b5c" stroke-width="3" filter="url(#${id}g)"/>
        <g stroke="#fff" stroke-opacity=".6">${[0, 1, 2].map((i) => `<path d="M ${84 + i * 30} ${80 + i * 20} L ${96 + i * 30} ${74 + i * 20}"/>`).join('')}</g>`);
    },
    ashspawn(id) {
      return frame(id, '#ffa23d', `
        <rect x="76" y="40" width="88" height="70" rx="12" fill="#3a2418" stroke="#8a5a34"/>
        <path d="M 82 52 Q 120 40 158 52 L 156 102 Q 120 110 84 102 Z" fill="#5a3a24"/>
        <path d="M 92 76 L 148 76" stroke="#0a0604" stroke-width="10"/><circle cx="108" cy="76" r="3" fill="#ffa23d" filter="url(#${id}g)"/><circle cx="132" cy="76" r="3" fill="#ffa23d" filter="url(#${id}g)"/>
        <path d="M 120 18 L 108 40 L 132 40 Z" fill="#c9b18a" opacity=".85"/><path d="M 116 18 Q 120 8 124 18" stroke="#ffe0a0" fill="none"/>
        <path d="M 50 112 Q 120 96 190 112 L 196 180 Q 120 196 44 180 Z" fill="#6a2a2a" stroke="#a0503a"/>
        <g stroke="#3a1414" stroke-width="2">${[0, 1, 2, 3].map((i) => `<path d="M ${66 + i * 36} 108 L ${62 + i * 36} 184"/>`).join('')}</g>
        <circle cx="120" cy="146" r="12" fill="#e6e0d0" stroke="#8a7a5a" stroke-width="2"/><circle cx="120" cy="146" r="6" fill="#ffa23d" filter="url(#${id}g)" class="pulse"/>
        <rect x="70" y="180" width="30" height="46" fill="#2a1a10" stroke="#6a4a2a"/><rect x="140" y="180" width="30" height="46" fill="#2a1a10" stroke="#6a4a2a"/>
        <path d="M 50 116 L 20 170 L 30 196 M 190 116 L 220 160" stroke="#4a2a1a" stroke-width="14" stroke-linecap="round" fill="none"/>
        <path d="M 212 150 L 236 20 L 222 154 Z" fill="#c9c2b8" opacity=".85"/>
        <g fill="#ffa23d" opacity=".75">${[0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${40 + i * 32}" cy="${206 - (i % 3) * 30}" r="1.6" class="flt"/>`).join('')}</g>`);
    },
    warden(id) {
      let ash = ''; const r = R(999);
      for (let i = 0; i < 40; i++) ash += `<rect x="${n(r() * 240)}" y="${n(r() * 240)}" width="${n(1 + r() * 2.5)}" height="${n(1 + r() * 2.5)}" fill="#c9b8d8" opacity="${n(0.2 + r() * 0.5)}" transform="rotate(${n(r() * 90)} 120 120)"/>`;
      return frame(id, '#a050ff', `
        <g filter="url(#${id}s)" opacity=".7"><path d="M 40 226 Q 50 120 120 60 Q 190 120 200 226 Z" fill="#3a2a4a"/></g>
        <path d="M 60 226 Q 64 150 92 118 L 100 78 Q 120 64 140 78 L 148 118 Q 176 150 180 226 L 160 214 L 150 226 L 136 210 L 120 226 L 104 210 L 90 226 L 80 214 Z" fill="url(#${id}d)" stroke="#c08aff" stroke-opacity=".9" stroke-width="1.4"/>
        <path d="M 102 50 Q 100 28 120 26 Q 140 28 138 50 Q 140 74 120 80 Q 100 74 102 50 Z" fill="#1a1424" stroke="#c9b8d8" stroke-opacity=".5"/>
        <path d="M 114 40 L 110 58" stroke="#e6dcef" stroke-width="1.2" opacity=".7"/>
        <circle cx="112" cy="50" r="2.6" fill="#ff5ad8" filter="url(#${id}g)"/><circle cx="128" cy="50" r="2.6" fill="#ff5ad8" filter="url(#${id}g)"/>
        <path d="M 150 120 Q 172 140 176 160" stroke="#2a2036" stroke-width="10" stroke-linecap="round" fill="none"/>
        <g transform="translate(176 160)">
          <path d="M -10 0 L 10 0 L 12 6 L -12 6 Z" fill="#2a2a36"/><path d="M -11 6 L -9 34 L 9 34 L 11 6" fill="#a050ff" fill-opacity=".22" stroke="#3a3a4a" stroke-width="2"/>
          <ellipse cx="0" cy="20" rx="8" ry="12" fill="#a050ff" filter="url(#${id}g)" class="pulse"/><ellipse cx="0" cy="21" rx="3" ry="6" fill="#ffd0ff"/>
          <path d="M -12 34 L 12 34 L 9 38 L -9 38 Z" fill="#2a2a36"/></g>
        <circle cx="176" cy="180" r="40" fill="#a050ff" opacity=".12" filter="url(#${id}s)"/>
        <g class="drift">${ash}</g>`);
    },
    hollow(id) {
      return frame(id, '#8a94a8', `
        <g opacity=".9">
          <path d="M 44 226 Q 50 160 92 146 L 104 136 L 136 136 L 148 146 Q 190 160 196 226 Z" fill="#2a2e36" stroke="#5a6272"/>
          <path d="M 98 108 L 98 140 L 142 140 L 142 108 Z" fill="#3a3e46"/>
          <path d="M 90 76 Q 90 42 120 40 Q 150 42 150 76 Q 150 106 136 118 Q 126 126 120 126 Q 114 126 104 118 Q 90 106 90 76 Z" fill="#4a505a" stroke="#6a7282"/>
          <path d="M 88 74 Q 86 34 120 32 Q 154 34 152 74 Q 140 50 120 52 Q 100 50 88 74 Z" fill="#30343c"/>
          <ellipse cx="108" cy="82" rx="7" ry="3.4" fill="#c9cfd8" opacity=".75"/><ellipse cx="132" cy="82" rx="7" ry="3.4" fill="#c9cfd8" opacity=".75"/>
          <path d="M 110 106 Q 120 103 130 106" stroke="#2a2e36" stroke-width="2" fill="none"/>
        </g>
        <g opacity=".5">${[0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${0}" y="${40 + i * 26}" width="240" height="${2 + (i % 3)}" fill="#8a94a8" transform="translate(${(i % 2 ? 6 : -6)} 0)"/>`).join('')}</g>
        <g fill="#f0e070" opacity=".65">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${24 + (i % 4) * 54}" y="${150 + Math.floor(i / 4) * 34}" width="20" height="20" transform="rotate(${-12 + i * 5} ${34 + (i % 4) * 54} ${160 + Math.floor(i / 4) * 34})"/>`).join('')}</g>`);
    },
  };

  function enemy(key) {
    const f = ENEMY[key];
    return f ? f(uid('e')) : null;
  }

  A.portraitV1 = A.portrait;
  A.portrait = portrait;
  A.enemy = enemy;
  A.LOOKS = LOOKS;
})();
