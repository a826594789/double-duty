// DOUBLE DUTY — scene definitions.
// Twelve hand-tuned illustrated places. Every scene is built from ~70 drawn
// props (houses, lamps, crates, balloons, signs...). A difference is a real
// mutation of one prop in the CHANGED panel: recolor, vanish, appear, grow,
// flip or stripe. Counts below are the counts the title promises.

export const DIFF_TYPES = ['recolor', 'vanish', 'appear', 'grow', 'flip', 'stripe'];

export const SCENE_DEFS = [
  { name: 'Lantern Market',   sky: ['#1d2a5e', '#7a3b69'], ground: '#2e1f3d', accent: '#ffb347', diffs: 10, seconds: 150, seed: 1101, motif: 'market' },
  { name: 'Harbor Dawn',      sky: ['#f7b267', '#f4845f'], ground: '#274156', accent: '#ffe8c2', diffs: 10, seconds: 145, seed: 2202, motif: 'harbor' },
  { name: 'Pine Village',     sky: ['#a8dadc', '#f1faee'], ground: '#386641', accent: '#bc4749', diffs: 11, seconds: 145, seed: 3303, motif: 'village' },
  { name: 'Rooftop Cats',     sky: ['#22223b', '#4a4e69'], ground: '#1a1a2e', accent: '#f2e9e4', diffs: 11, seconds: 140, seed: 4404, motif: 'rooftop' },
  { name: 'Candy Fair',       sky: ['#ffafcc', '#ffc8dd'], ground: '#7f5539', accent: '#ffffff', diffs: 11, seconds: 140, seed: 5505, motif: 'fair' },
  { name: 'Desert Caravan',   sky: ['#fcbf49', '#eae2b7'], ground: '#bc6c25', accent: '#606c38', diffs: 11, seconds: 135, seed: 6606, motif: 'desert' },
  { name: 'Rainy Arcade',     sky: ['#3a506b', '#5bc0be'], ground: '#1c2541', accent: '#f9c74f', diffs: 12, seconds: 135, seed: 7707, motif: 'arcade' },
  { name: 'Snowy Station',    sky: ['#caf0f8', '#ffffff'], ground: '#e9ecef', accent: '#d00000', diffs: 12, seconds: 130, seed: 8808, motif: 'station' },
  { name: 'Jungle Ruins',     sky: ['#2d6a4f', '#95d5b2'], ground: '#1b4332', accent: '#ffd60a', diffs: 12, seconds: 130, seed: 9909, motif: 'jungle' },
  { name: 'Neon Alley',       sky: ['#10002b', '#3c096c'], ground: '#240046', accent: '#00f5d4', diffs: 12, seconds: 125, seed: 10110, motif: 'neon' },
  { name: 'Autumn Orchard',   sky: ['#f4a261', '#e9c46a'], ground: '#606c38', accent: '#9d0208', diffs: 12, seconds: 120, seed: 11111, motif: 'orchard' },
  { name: 'Star Observatory', sky: ['#03045e', '#023e8a'], ground: '#001219', accent: '#caf0f8', diffs: 12, seconds: 120, seed: 12112, motif: 'observatory' },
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

const PROP_KINDS = [
  'house', 'tree', 'lamp', 'sign', 'crate', 'balloon', 'tower', 'flower',
  'boat', 'stall', 'cat', 'star', 'cloud', 'barrel', 'flag', 'window',
];

const PROP_COLORS = [
  '#e63946', '#f4a261', '#e9c46a', '#2a9d8f', '#457b9d', '#9b5de5',
  '#f15bb5', '#00bbf9', '#fee440', '#06d6a0', '#ef476f', '#ffd166',
];

// Build one scene: a dense grid of props in panel-local coordinates
// (panel is 560x420). Rows get bigger toward the front for fake depth.
export function buildScene(index) {
  const def = SCENE_DEFS[index];
  const rng = makeRng(def.seed);
  const props = [];
  const rows = [
    { y: 78,  size: 26, count: 9 },
    { y: 138, size: 34, count: 9 },
    { y: 208, size: 44, count: 8 },
    { y: 288, size: 56, count: 8 },
    { y: 372, size: 68, count: 7 },
  ];
  let id = 0;
  for (const row of rows) {
    for (let i = 0; i < row.count; i++) {
      const slotW = 560 / row.count;
      const x = slotW * i + slotW / 2 + (rng() - 0.5) * 22;
      const kind = PROP_KINDS[Math.floor(rng() * PROP_KINDS.length)];
      props.push({
        id: id++,
        kind,
        x: Math.round(x),
        y: row.y + Math.round((rng() - 0.5) * 14),
        size: row.size + Math.round((rng() - 0.5) * 8),
        color: PROP_COLORS[Math.floor(rng() * PROP_COLORS.length)],
        color2: PROP_COLORS[Math.floor(rng() * PROP_COLORS.length)],
        flip: rng() > 0.5 ? 1 : -1,
        seed: Math.floor(rng() * 100000),
      });
    }
  }
  // Scatter small filler detail so panels never look sparse.
  for (let i = 0; i < 34; i++) {
    props.push({
      id: id++,
      kind: ['flower', 'star', 'crate', 'barrel'][Math.floor(rng() * 4)],
      x: Math.round(16 + rng() * 528),
      y: Math.round(46 + rng() * 356),
      size: 12 + Math.round(rng() * 10),
      color: PROP_COLORS[Math.floor(rng() * PROP_COLORS.length)],
      color2: PROP_COLORS[Math.floor(rng() * PROP_COLORS.length)],
      flip: 1,
      seed: Math.floor(rng() * 100000),
      filler: true,
    });
  }

  // Pick difference targets spread across the panel, one per type in rotation.
  const candidates = props.filter((p) => !p.filler);
  const diffs = [];
  const used = new Set();
  let guard = 0;
  while (diffs.length < def.diffs && guard++ < 4000) {
    const prop = candidates[Math.floor(rng() * candidates.length)];
    if (used.has(prop.id)) continue;
    const tooClose = diffs.some((d) => Math.hypot(d.x - prop.x, d.y - prop.y) < 78);
    if (tooClose) continue;
    used.add(prop.id);
    const type = DIFF_TYPES[diffs.length % DIFF_TYPES.length];
    diffs.push({
      id: diffs.length,
      propId: prop.id,
      type,
      x: prop.x,
      y: prop.y,
      radius: Math.max(30, prop.size * 0.78),
      altColor: PROP_COLORS[(PROP_COLORS.indexOf(prop.color) + 5) % PROP_COLORS.length],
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
