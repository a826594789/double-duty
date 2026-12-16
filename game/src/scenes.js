// DOUBLE DUTY — scene definitions.
// Eighteen hand-tuned illustrated places. Every scene has its own colour
// identity, its own prop pool and its own layered layout: sky/hanging props
// up top, wall/shelf props in the middle, ground props anchored at the
// bottom — so a lantern market never reads like a neon alley. A difference
// is a real mutation of one prop in the CHANGED panel: recolor, vanish,
// appear, grow, flip or stripe. Counts below are the counts the title
// promises.

export const DIFF_TYPES = ['recolor', 'vanish', 'appear', 'grow', 'flip', 'stripe'];

export const SCENE_DEFS = [
  { name: 'Lantern Market',   sky: ['#14213d', '#b54434'], ground: '#4a2430', accent: '#ffb347', diffs: 12, seconds: 150, seed: 1101, motif: 'market' },
  { name: 'Harbor Dawn',      sky: ['#ffd29d', '#ff8c69'], ground: '#14666b', accent: '#fff3b0', diffs: 12, seconds: 145, seed: 2202, motif: 'harbor' },
  { name: 'Pine Village',     sky: ['#bfe3dd', '#f4f1de'], ground: '#2f6b3a', accent: '#bc4749', diffs: 12, seconds: 145, seed: 3303, motif: 'village' },
  { name: 'Rooftop Cats',     sky: ['#4a3f5c', '#8d6e8c'], ground: '#33272e', accent: '#f2e9e4', diffs: 12, seconds: 140, seed: 4404, motif: 'rooftop' },
  { name: 'Candy Fair',       sky: ['#ffc2d9', '#ffe5ec'], ground: '#9c6644', accent: '#ffffff', diffs: 12, seconds: 140, seed: 5505, motif: 'fair' },
  { name: 'Desert Caravan',   sky: ['#ffe29a', '#f7c873'], ground: '#d99a4e', accent: '#606c38', diffs: 12, seconds: 135, seed: 6606, motif: 'desert' },
  { name: 'Rainy Arcade',     sky: ['#33566e', '#7fb3b0'], ground: '#22303c', accent: '#f9c74f', diffs: 12, seconds: 135, seed: 7707, motif: 'arcade' },
  { name: 'Snowy Station',    sky: ['#a9d6e5', '#ffffff'], ground: '#eef4f6', accent: '#d00000', diffs: 12, seconds: 130, seed: 8808, motif: 'station' },
  { name: 'Jungle Ruins',     sky: ['#74a57f', '#d8e8c8'], ground: '#24513a', accent: '#ffd60a', diffs: 12, seconds: 130, seed: 9909, motif: 'jungle' },
  { name: 'Neon Alley',       sky: ['#0b0620', '#2a0a4a'], ground: '#171233', accent: '#ff2e9a', diffs: 12, seconds: 125, seed: 10110, motif: 'neon' },
  { name: 'Autumn Orchard',   sky: ['#f2cc8f', '#e07a5f'], ground: '#6b7f3e', accent: '#9d0208', diffs: 12, seconds: 120, seed: 11111, motif: 'orchard' },
  { name: 'Star Observatory', sky: ['#050a2e', '#123a7a'], ground: '#0a1a2f', accent: '#caf0f8', diffs: 12, seconds: 120, seed: 12112, motif: 'observatory' },
  { name: 'Sakura Shrine',    sky: ['#ffe5ec', '#ffc2d9'], ground: '#7f5539', accent: '#d00000', diffs: 12, seconds: 120, seed: 13113, motif: 'shrine' },
  { name: 'Coral Reef',       sky: ['#48cae4', '#0077b6'], ground: '#023e8a', accent: '#ffb703', diffs: 12, seconds: 120, seed: 14114, motif: 'reef' },
  { name: 'Volcano Camp',     sky: ['#370617', '#9d0208'], ground: '#2b2d42', accent: '#faa307', diffs: 12, seconds: 118, seed: 15115, motif: 'volcano' },
  { name: 'Aurora Lake',      sky: ['#03045e', '#007f5f'], ground: '#caf0f8', accent: '#80ffdb', diffs: 12, seconds: 118, seed: 16116, motif: 'aurora' },
  { name: 'Bookshop Lane',    sky: ['#f4e3c2', '#e0a458'], ground: '#5c374c', accent: '#386641', diffs: 12, seconds: 115, seed: 17117, motif: 'bookshop' },
  { name: 'Clockwork Works',  sky: ['#22223b', '#4a4e69'], ground: '#3a2e39', accent: '#f2cc8f', diffs: 12, seconds: 115, seed: 18118, motif: 'workshop' },
];

export const TOTAL_SCENES = SCENE_DEFS.length;
export const TOTAL_DIFFS = SCENE_DEFS.reduce((sum, s) => sum + s.diffs, 0);

// Deterministic RNG so every player (and every screenshot) sees the same scene.
export function makeRng(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

// Per-motif prop pools by layer band:
//   band 0 = sky / hanging, 1 = upper wall / hanging, 2 = shelf / mid wall,
//   band 3 = back ground, 4 = front ground.
// Props only appear where they belong: lanterns hang, boats float on the
// harbour band, cats sit on roofs and shelves, crates stand on the ground.
const MOTIF_POOLS = {
  market: [
    ['lantern', 'lantern', 'flag', 'lantern', 'balloon'],
    ['lantern', 'sign', 'lantern', 'window', 'flag'],
    ['stall', 'sign', 'crate', 'lantern', 'barrel', 'cat'],
    ['stall', 'crate', 'barrel', 'lamp', 'sign', 'cat'],
    ['crate', 'barrel', 'stall', 'cat', 'flower', 'sign'],
  ],
  harbor: [
    ['cloud', 'balloon', 'flag', 'cloud', 'star'],
    ['flag', 'sign', 'cloud', 'lamp', 'balloon'],
    ['boat', 'sign', 'crate', 'lamp', 'window'],
    ['boat', 'crate', 'barrel', 'lamp', 'cat'],
    ['crate', 'barrel', 'boat', 'cat', 'flower', 'sign'],
  ],
  village: [
    ['cloud', 'balloon', 'flag', 'cloud'],
    ['tree', 'house', 'sign', 'window', 'flag'],
    ['house', 'tree', 'sign', 'lamp', 'cat'],
    ['house', 'tree', 'crate', 'lamp', 'cat'],
    ['flower', 'crate', 'tree', 'cat', 'barrel', 'sign'],
  ],
  rooftop: [
    ['star', 'cloud', 'flag', 'balloon'],
    ['window', 'cat', 'sign', 'lamp', 'flag'],
    ['cat', 'window', 'crate', 'sign', 'lamp'],
    ['cat', 'crate', 'barrel', 'lamp', 'window'],
    ['cat', 'crate', 'barrel', 'flower', 'sign'],
  ],
  fair: [
    ['balloon', 'flag', 'balloon', 'cloud', 'star'],
    ['flag', 'sign', 'balloon', 'lamp', 'stall'],
    ['stall', 'sign', 'balloon', 'crate', 'cat'],
    ['stall', 'crate', 'barrel', 'lamp', 'cat'],
    ['crate', 'barrel', 'flower', 'cat', 'sign', 'stall'],
  ],
  desert: [
    ['cloud', 'flag', 'balloon', 'star'],
    ['flag', 'sign', 'tree', 'lamp', 'cloud'],
    ['stall', 'sign', 'crate', 'tree', 'barrel'],
    ['stall', 'crate', 'barrel', 'lamp', 'cat'],
    ['crate', 'barrel', 'flower', 'cat', 'sign'],
  ],
  arcade: [
    ['lamp', 'sign', 'flag', 'window'],
    ['window', 'sign', 'lamp', 'flag', 'cat'],
    ['stall', 'sign', 'window', 'crate', 'cat'],
    ['stall', 'crate', 'barrel', 'lamp', 'sign'],
    ['crate', 'barrel', 'cat', 'flower', 'sign'],
  ],
  station: [
    ['cloud', 'flag', 'star', 'cloud'],
    ['window', 'sign', 'lamp', 'flag', 'tower'],
    ['sign', 'crate', 'window', 'lamp', 'cat'],
    ['crate', 'barrel', 'lamp', 'sign', 'cat'],
    ['crate', 'barrel', 'flower', 'cat', 'sign'],
  ],
  jungle: [
    ['cloud', 'flag', 'balloon', 'star'],
    ['tree', 'sign', 'flag', 'window', 'cat'],
    ['tree', 'tower', 'sign', 'crate', 'cat'],
    ['tree', 'crate', 'barrel', 'lamp', 'cat'],
    ['flower', 'crate', 'barrel', 'cat', 'tree', 'sign'],
  ],
  neon: [
    ['sign', 'star', 'flag', 'sign'],
    ['sign', 'window', 'lamp', 'sign', 'cat'],
    ['sign', 'window', 'crate', 'cat', 'lamp'],
    ['crate', 'barrel', 'sign', 'lamp', 'cat'],
    ['crate', 'barrel', 'cat', 'sign', 'flower'],
  ],
  orchard: [
    ['cloud', 'balloon', 'flag', 'cloud'],
    ['tree', 'sign', 'flag', 'balloon', 'lamp'],
    ['tree', 'sign', 'crate', 'cat', 'stall'],
    ['tree', 'crate', 'barrel', 'lamp', 'cat'],
    ['flower', 'crate', 'barrel', 'cat', 'sign', 'tree'],
  ],
  observatory: [
    ['star', 'cloud', 'star', 'balloon', 'flag'],
    ['tower', 'window', 'sign', 'star', 'lamp'],
    ['tower', 'sign', 'crate', 'window', 'cat'],
    ['crate', 'barrel', 'lamp', 'sign', 'cat'],
    ['crate', 'barrel', 'flower', 'cat', 'sign'],
  ],

  shrine: [
    ['lantern', 'flag', 'lantern', 'cloud'],
    ['lantern', 'sign', 'tree', 'flag', 'window'],
    ['tree', 'sign', 'lantern', 'cat', 'stall'],
    ['tree', 'crate', 'lamp', 'cat', 'sign'],
    ['flower', 'crate', 'barrel', 'cat', 'sign', 'tree'],
  ],
  reef: [
    ['star', 'balloon', 'star', 'cloud'],
    ['boat', 'star', 'flower', 'sign', 'balloon'],
    ['boat', 'flower', 'crate', 'cat', 'sign'],
    ['flower', 'crate', 'barrel', 'boat', 'cat'],
    ['flower', 'crate', 'barrel', 'cat', 'sign', 'star'],
  ],
  volcano: [
    ['star', 'cloud', 'flag', 'star'],
    ['tower', 'sign', 'lamp', 'flag', 'tree'],
    ['tree', 'sign', 'crate', 'lamp', 'cat'],
    ['crate', 'barrel', 'lamp', 'sign', 'cat'],
    ['crate', 'barrel', 'flower', 'cat', 'sign', 'tree'],
  ],
  aurora: [
    ['star', 'cloud', 'star', 'flag'],
    ['tree', 'sign', 'window', 'lamp', 'flag'],
    ['house', 'tree', 'sign', 'lamp', 'cat'],
    ['house', 'crate', 'barrel', 'lamp', 'cat'],
    ['flower', 'crate', 'barrel', 'cat', 'sign', 'tree'],
  ],
  bookshop: [
    ['flag', 'sign', 'lamp', 'window'],
    ['window', 'sign', 'lamp', 'cat', 'flag'],
    ['stall', 'sign', 'window', 'crate', 'cat'],
    ['stall', 'crate', 'barrel', 'lamp', 'sign'],
    ['crate', 'barrel', 'cat', 'flower', 'sign', 'stall'],
  ],
  workshop: [
    ['lamp', 'sign', 'star', 'flag'],
    ['window', 'sign', 'lamp', 'tower', 'cat'],
    ['tower', 'sign', 'crate', 'window', 'lamp'],
    ['crate', 'barrel', 'lamp', 'sign', 'cat'],
    ['crate', 'barrel', 'cat', 'flower', 'sign'],
  ],
};

// Per-motif prop palettes: warm lantern reds/golds vs neon cyan/magenta etc.
const MOTIF_COLORS = {
  market:      ['#e63946', '#ffb347', '#ffd166', '#2a9d8f', '#f4845f', '#fff3b0'],
  harbor:      ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#fff3b0', '#f4845f'],
  village:     ['#bc4749', '#386641', '#f2cc8f', '#457b9d', '#e07a5f', '#6a994e'],
  rooftop:     ['#f2e9e4', '#c9ada7', '#9a8c98', '#f4a261', '#5e548e', '#e0afa0'],
  fair:        ['#ff5d8f', '#ffb3c6', '#8ac926', '#ffca3a', '#6a4c93', '#ffffff'],
  desert:      ['#bc6c25', '#dda15e', '#606c38', '#9d0208', '#fefae0', '#cb997e'],
  arcade:      ['#f9c74f', '#43aa8b', '#f3722c', '#90be6d', '#f9f7f3', '#577590'],
  station:     ['#d00000', '#457b9d', '#f1faee', '#ffb703', '#2a9d8f', '#6c757d'],
  jungle:      ['#2d6a4f', '#95d5b2', '#ffd60a', '#e07a5f', '#40916c', '#f4a261'],
  neon:        ['#00f5d4', '#ff2e9a', '#fee440', '#00bbf9', '#9b5de5', '#f15bb5'],
  orchard:     ['#9d0208', '#e07a5f', '#f2cc8f', '#606c38', '#bc6c25', '#ffd166'],
  observatory: ['#caf0f8', '#90e0ef', '#ffd166', '#9b5de5', '#ffffff', '#48cae4'],

  shrine:      ['#d00000', '#ff8fab', '#ffffff', '#ffb703', '#386641', '#ffc2d9'],
  reef:        ['#ffb703', '#fb8500', '#ff5d8f', '#80ffdb', '#ffffff', '#ffd166'],
  volcano:     ['#faa307', '#e85d04', '#d00000', '#ffd166', '#6a994e', '#f4e3c2'],
  aurora:      ['#80ffdb', '#caf0f8', '#ffffff', '#ff8fab', '#ffd166', '#48cae4'],
  bookshop:    ['#386641', '#bc4749', '#f2cc8f', '#457b9d', '#e07a5f', '#ffffff'],
  workshop:    ['#f2cc8f', '#e07a5f', '#90e0ef', '#c9ada7', '#ffd166', '#ffffff'],
};

// Kinds whose flip mutation is actually visible (asymmetric silhouettes).
const FLIPPABLE = new Set(['sign', 'boat', 'cat', 'flag', 'house', 'balloon']);

// Build one scene: layered props in panel-local coordinates (panel 560x420).
// Rows get bigger toward the front for fake depth, and each row draws only
// from its layer pool so nothing floats where it does not belong.
export function buildScene(index) {
  const def = SCENE_DEFS[index];
  const rng = makeRng(def.seed);
  const pools = MOTIF_POOLS[def.motif];
  const colors = MOTIF_COLORS[def.motif];
  const props = [];
  const rows = [
    { y: 74,  size: 27, count: 9 },
    { y: 140, size: 34, count: 9 },
    { y: 212, size: 44, count: 8 },
    { y: 292, size: 54, count: 8 },
    { y: 370, size: 66, count: 7 },
  ];
  let id = 0;
  rows.forEach((row, band) => {
    const pool = pools[band];
    for (let i = 0; i < row.count; i++) {
      const slotW = 560 / row.count;
      const x = slotW * i + slotW / 2 + (rng() - 0.5) * 20;
      const kind = pool[Math.floor(rng() * pool.length)];
      props.push({
        id: id++,
        kind,
        band,
        x: Math.round(Math.max(30, Math.min(530, x))),
        y: row.y + Math.round((rng() - 0.5) * 12),
        size: row.size + Math.round((rng() - 0.5) * 8),
        color: colors[Math.floor(rng() * colors.length)],
        color2: colors[Math.floor(rng() * colors.length)],
        flip: rng() > 0.5 ? 1 : -1,
        seed: Math.floor(rng() * 100000),
      });
    }
  });
  // Filler detail, placed where it belongs: sparkles/lanterns up top,
  // small ground clutter along the bottom. Never floating mid-air.
  const skyFiller = def.motif === 'market' ? 'lantern' : 'star';
  for (let i = 0; i < 34; i++) {
    const sky = i % 2 === 0;
    const kind = sky
      ? skyFiller
      : ['flower', 'crate', 'barrel'][Math.floor(rng() * 3)];
    props.push({
      id: id++,
      kind,
      band: sky ? 0 : 4,
      x: Math.round(18 + rng() * 524),
      y: sky ? Math.round(34 + rng() * 96) : Math.round(322 + rng() * 80),
      size: 12 + Math.round(rng() * 9),
      color: colors[Math.floor(rng() * colors.length)],
      color2: colors[Math.floor(rng() * colors.length)],
      flip: 1,
      seed: Math.floor(rng() * 100000),
      filler: true,
    });
  }

  // Pick difference targets spread across the panel, one per type in
  // rotation. Flip targets must be asymmetric kinds or the mutation
  // would be invisible — an unfair difference.
  const candidates = props.filter((p) => !p.filler);
  const diffs = [];
  const used = new Set();
  let guard = 0;
  while (diffs.length < def.diffs && guard++ < 8000) {
    const type = DIFF_TYPES[diffs.length % DIFF_TYPES.length];
    const prop = candidates[Math.floor(rng() * candidates.length)];
    if (used.has(prop.id)) continue;
    if (type === 'flip' && !FLIPPABLE.has(prop.kind)) continue;
    const tooClose = diffs.some((d) => Math.hypot(d.x - prop.x, d.y - prop.y) < 78);
    if (tooClose) continue;
    used.add(prop.id);
    diffs.push({
      id: diffs.length,
      propId: prop.id,
      type,
      x: prop.x,
      y: prop.y,
      size: prop.size,
      radius: Math.max(30, prop.size * 0.78),
      altColor: colors[(colors.indexOf(prop.color) + 3) % colors.length],
      label: describeDifference(prop, type),
    });
  }
  return { index, def, props, diffs };
}

export function describeDifference(prop, type) {
  const names = {
    recolor: `the ${prop.kind} changed colour`,
    vanish: `the ${prop.kind} vanished`,
    appear: `a new ${prop.kind} appeared`,
    grow: `the ${prop.kind} grew`,
    flip: `the ${prop.kind} flipped`,
    stripe: `the ${prop.kind} gained stripes`,
  };
  return names[type] || `the ${prop.kind} changed`;
}

export function quadrantOf(x, y) {
  const horizontal = x < 280 ? 'left' : 'right';
  const vertical = y < 210 ? 'top' : 'bottom';
  return `${vertical}-${horizontal}`;
}

export function sceneSummary() {
  return SCENE_DEFS.map((def, i) => {
    const scene = buildScene(i);
    return { name: def.name, props: scene.props.length, diffs: scene.diffs.length };
  });
}
