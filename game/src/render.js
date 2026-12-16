// DOUBLE DUTY — all drawing. Panels are 560x420 of dense illustrated props;
// the same prop list is drawn twice, with difference mutations applied to
// the CHANGED panel only, so what differs is exactly what the data says.

import { makeRng } from './scenes.js';

export const PANEL_W = 560;
export const PANEL_H = 420;

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSkyline(ctx, def, seed) {
  const rng = makeRng(seed + 77);
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = '#000000';
  for (let x = -10; x < PANEL_W + 20; x += 34) {
    const h = 40 + rng() * 90;
    ctx.fillRect(x, 168 - h, 30, h + 60);
    if (rng() > 0.5) {
      ctx.beginPath();
      ctx.moveTo(x - 3, 168 - h);
      ctx.lineTo(x + 15, 138 - h);
      ctx.lineTo(x + 33, 168 - h);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
  // Moon / sun disc and scattered sky detail.
  ctx.save();
  ctx.fillStyle = def.accent;
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.arc(492, 52, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = '#ffffff';
  const rng2 = makeRng(seed + 99);
  for (let i = 0; i < 46; i++) {
    const sx = rng2() * PANEL_W;
    const sy = rng2() * 150;
    ctx.fillRect(sx, sy, 2.4, 2.4);
  }
  ctx.restore();
}

function drawGround(ctx, def, seed) {
  ctx.fillStyle = def.ground;
  ctx.fillRect(0, 300, PANEL_W, PANEL_H - 300);
  ctx.save();
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = '#ffffff';
  const rng = makeRng(seed + 55);
  for (let i = 0; i < 60; i++) {
    ctx.beginPath();
    ctx.ellipse(rng() * PANEL_W, 306 + rng() * 104, 8 + rng() * 22, 3 + rng() * 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // String of bunting across the top — instant festival density.
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 2;
  for (let strand = 0; strand < 2; strand++) {
    const yBase = 18 + strand * 26;
    ctx.beginPath();
    ctx.moveTo(0, yBase);
    ctx.quadraticCurveTo(PANEL_W / 2, yBase + 34, PANEL_W, yBase);
    ctx.stroke();
    const colors = ['#e63946', '#f4a261', '#e9c46a', '#2a9d8f', '#457b9d', '#f15bb5'];
    for (let i = 0; i < 14; i++) {
      const t = (i + 0.5) / 14;
      const x = t * PANEL_W;
      const y = yBase + 34 * 2 * t * (1 - t) + 2;
      ctx.fillStyle = colors[(i + strand * 3) % colors.length];
      ctx.beginPath();
      ctx.moveTo(x - 9, y);
      ctx.lineTo(x + 9, y);
      ctx.lineTo(x, y + 17);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawProp(ctx, prop, variant) {
  // variant: null (original) or {type, altColor} for the changed panel.
  if (variant && variant.type === 'vanish') return;
  const scale = variant && variant.type === 'grow' ? 1.55 : 1;
  const flip = (variant && variant.type === 'flip' ? -1 : 1) * prop.flip;
  const color = variant && variant.type === 'recolor' ? variant.altColor : prop.color;
  const s = prop.size * scale;
  ctx.save();
  ctx.translate(prop.x, prop.y);
  ctx.scale(flip, 1);
  ctx.lineWidth = Math.max(2, s * 0.06);
  ctx.strokeStyle = 'rgba(20,16,40,0.55)';
  const u = s / 2;
  switch (prop.kind) {
    case 'house': {
      ctx.fillStyle = color;
      ctx.fillRect(-u, -u * 0.2, s, u * 1.2);
      ctx.strokeRect(-u, -u * 0.2, s, u * 1.2);
      ctx.fillStyle = prop.color2;
      ctx.beginPath();
      ctx.moveTo(-u * 1.25, -u * 0.2);
      ctx.lineTo(0, -u * 1.35);
      ctx.lineTo(u * 1.25, -u * 0.2);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff3b0';
      ctx.fillRect(-u * 0.62, u * 0.12, u * 0.42, u * 0.42);
      ctx.fillRect(u * 0.22, u * 0.12, u * 0.42, u * 0.42);
      ctx.fillStyle = '#5a3a2a';
      ctx.fillRect(-u * 0.16, u * 0.35, u * 0.34, u * 0.65);
      break;
    }
    case 'tree': {
      ctx.fillStyle = '#6f4e37';
      ctx.fillRect(-u * 0.14, 0, u * 0.28, u);
      ctx.fillStyle = color;
      for (const [ox, oy, r] of [[0, -u * 0.85, u * 0.78], [-u * 0.55, -u * 0.35, u * 0.55], [u * 0.55, -u * 0.35, u * 0.55]]) {
        ctx.beginPath(); ctx.arc(ox, oy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = prop.color2;
      const rng = makeRng(prop.seed);
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.arc((rng() - 0.5) * s * 1.1, -u * 0.9 + rng() * u, Math.max(2.5, u * 0.11), 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'lamp': {
      ctx.strokeStyle = '#2b2d42';
      ctx.lineWidth = Math.max(3, s * 0.09);
      ctx.beginPath(); ctx.moveTo(0, u); ctx.lineTo(0, -u * 0.55); ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(0, -u * 0.78, u * 0.42, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(20,16,40,0.55)';
      ctx.lineWidth = Math.max(2, s * 0.06);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,220,0.85)';
      ctx.beginPath(); ctx.arc(-u * 0.13, -u * 0.92, u * 0.15, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'sign': {
      ctx.fillStyle = '#6f4e37';
      ctx.fillRect(-u * 0.09, -u * 0.1, u * 0.18, u * 1.1);
      ctx.fillStyle = color;
      roundedRect(ctx, -u * 0.95, -u * 1.05, s * 0.95, u * 0.95, 5);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-u * 0.55, -u * 0.72);
      ctx.lineTo(u * 0.25, -u * 0.72);
      ctx.lineTo(u * 0.25, -u * 0.92);
      ctx.lineTo(u * 0.68, -u * 0.58);
      ctx.lineTo(u * 0.25, -u * 0.24);
      ctx.lineTo(u * 0.25, -u * 0.44);
      ctx.lineTo(-u * 0.55, -u * 0.44);
      ctx.closePath(); ctx.fill();
      break;
    }
    case 'crate': {
      ctx.fillStyle = color;
      ctx.fillRect(-u * 0.85, -u * 0.55, s * 0.85, u * 1.5);
      ctx.strokeRect(-u * 0.85, -u * 0.55, s * 0.85, u * 1.5);
      ctx.beginPath();
      ctx.moveTo(-u * 0.85, -u * 0.55); ctx.lineTo(u * 0.85, u * 0.95);
      ctx.moveTo(u * 0.85, -u * 0.55); ctx.lineTo(-u * 0.85, u * 0.95);
      ctx.stroke();
      break;
    }
    case 'balloon': {
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, u * 0.25);
      ctx.quadraticCurveTo(u * 0.3, u * 0.7, 0, u * 1.15);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.ellipse(0, -u * 0.45, u * 0.62, u * 0.78, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath(); ctx.ellipse(-u * 0.22, -u * 0.75, u * 0.16, u * 0.3, -0.4, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'tower': {
      ctx.fillStyle = color;
      ctx.fillRect(-u * 0.5, -u * 1.1, u, u * 2.1);
      ctx.strokeRect(-u * 0.5, -u * 1.1, u, u * 2.1);
      ctx.fillStyle = prop.color2;
      ctx.beginPath();
      ctx.moveTo(-u * 0.72, -u * 1.1); ctx.lineTo(0, -u * 1.85); ctx.lineTo(u * 0.72, -u * 1.1);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath(); ctx.arc(0, -u * 0.55, u * 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillRect(-u * 0.2, u * 0.25, u * 0.4, u * 0.5);
      break;
    }
    case 'flower': {
      ctx.strokeStyle = '#2d6a4f';
      ctx.lineWidth = Math.max(2, s * 0.08);
      ctx.beginPath(); ctx.moveTo(0, u); ctx.lineTo(0, -u * 0.1); ctx.stroke();
      ctx.fillStyle = color;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * u * 0.42, -u * 0.42 + Math.sin(a) * u * 0.42, u * 0.34, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffe66d';
      ctx.beginPath(); ctx.arc(0, -u * 0.42, u * 0.3, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'boat': {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-u, u * 0.25); ctx.lineTo(u, u * 0.25); ctx.lineTo(u * 0.62, u * 0.9); ctx.lineTo(-u * 0.62, u * 0.9);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#5a3a2a';
      ctx.lineWidth = Math.max(2.5, s * 0.07);
      ctx.beginPath(); ctx.moveTo(0, u * 0.25); ctx.lineTo(0, -u * 1.25); ctx.stroke();
      ctx.fillStyle = prop.color2;
      ctx.beginPath();
      ctx.moveTo(u * 0.08, -u * 1.25); ctx.lineTo(u * 0.85, u * 0.15); ctx.lineTo(u * 0.08, u * 0.15);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-u * 0.08, -u * 1.05); ctx.lineTo(-u * 0.68, u * 0.15); ctx.lineTo(-u * 0.08, u * 0.15);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      break;
    }
    case 'stall': {
      ctx.fillStyle = '#8a5a44';
      ctx.fillRect(-u * 0.9, u * 0.05, s * 0.9, u * 0.95);
      ctx.strokeRect(-u * 0.9, u * 0.05, s * 0.9, u * 0.95);
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = i % 2 ? '#ffffff' : color;
        ctx.beginPath();
        ctx.moveTo(-u * 1.05 + i * u * 0.42, -u * 0.15);
        ctx.lineTo(-u * 0.84 + i * u * 0.42, -u * 0.95);
        ctx.lineTo(-u * 0.42 + i * u * 0.42, -u * 0.95);
        ctx.lineTo(-u * 0.63 + i * u * 0.42, -u * 0.15);
        ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = prop.color2;
      const rng = makeRng(prop.seed + 3);
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.arc(-u * 0.7 + rng() * s * 0.75, u * 0.32 + rng() * u * 0.4, Math.max(3, u * 0.14), 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'cat': {
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.ellipse(0, u * 0.35, u * 0.72, u * 0.55, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(-u * 0.35, -u * 0.35, u * 0.48, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      for (const ex of [-u * 0.68, -u * 0.08]) {
        ctx.beginPath();
        ctx.moveTo(ex, -u * 0.68); ctx.lineTo(ex + u * 0.14, -u * 1.08); ctx.lineTo(ex + u * 0.34, -u * 0.66);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(3, s * 0.1);
      ctx.beginPath();
      ctx.moveTo(u * 0.65, u * 0.5);
      ctx.quadraticCurveTo(u * 1.25, u * 0.1, u * 1.05, -u * 0.65);
      ctx.stroke();
      ctx.fillStyle = '#14102a';
      ctx.beginPath(); ctx.arc(-u * 0.5, -u * 0.4, Math.max(2, u * 0.07), 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(-u * 0.2, -u * 0.4, Math.max(2, u * 0.07), 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'star': {
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 ? u * 0.45 : u * 0.95;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      break;
    }
    case 'cloud': {
      ctx.fillStyle = color === '#fee440' ? '#ffffff' : color;
      ctx.globalAlpha = 0.92;
      for (const [ox, oy, r] of [[-u * 0.5, u * 0.12, u * 0.5], [0, -u * 0.22, u * 0.66], [u * 0.52, u * 0.12, u * 0.5]]) {
        ctx.beginPath(); ctx.arc(ox, oy, r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      break;
    }
    case 'barrel': {
      ctx.fillStyle = color;
      roundedRect(ctx, -u * 0.62, -u * 0.8, u * 1.24, u * 1.8, u * 0.3);
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(20,16,40,0.6)';
      for (const ly of [-u * 0.35, u * 0.35]) {
        ctx.beginPath(); ctx.moveTo(-u * 0.62, ly); ctx.lineTo(u * 0.62, ly); ctx.stroke();
      }
      break;
    }
    case 'flag': {
      ctx.strokeStyle = '#3a3a4a';
      ctx.lineWidth = Math.max(3, s * 0.08);
      ctx.beginPath(); ctx.moveTo(-u * 0.55, u); ctx.lineTo(-u * 0.55, -u * 1.15); ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-u * 0.55, -u * 1.15);
      ctx.quadraticCurveTo(u * 0.25, -u * 0.95, u * 0.85, -u * 1.2);
      ctx.quadraticCurveTo(u * 0.25, -u * 0.55, -u * 0.55, -u * 0.42);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(u * 0.05, -u * 0.82, u * 0.17, 0, Math.PI * 2); ctx.fill();
      break;
    }
    default: { // window
      ctx.fillStyle = color;
      roundedRect(ctx, -u * 0.7, -u * 0.95, u * 1.4, u * 1.9, 6);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff3b0';
      ctx.fillRect(-u * 0.52, -u * 0.78, u * 0.46, u * 0.72);
      ctx.fillRect(u * 0.08, -u * 0.78, u * 0.46, u * 0.72);
      ctx.fillRect(-u * 0.52, u * 0.08, u * 0.46, u * 0.72);
      ctx.fillRect(u * 0.08, u * 0.08, u * 0.46, u * 0.72);
      break;
    }
  }
  if (variant && variant.type === 'stripe') {
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = '#ffffff';
    for (let i = -2; i <= 2; i++) {
      ctx.fillRect(-u * 1.05, i * u * 0.42 - u * 0.09, s * 1.05, u * 0.18);
    }
    ctx.restore();
  }
  ctx.restore();
}

export function drawPanel(ctx, scene, originX, originY, changed, foundIds, revealQuadrant, pulse) {
  ctx.save();
  ctx.translate(originX, originY);
  roundedRect(ctx, 0, 0, PANEL_W, PANEL_H, 14);
  ctx.clip();
  const grad = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  grad.addColorStop(0, scene.def.sky[0]);
  grad.addColorStop(1, scene.def.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  drawSkyline(ctx, scene.def, scene.def.seed);
  drawGround(ctx, scene.def, scene.def.seed);

  const diffByProp = new Map(scene.diffs.map((d) => [d.propId, d]));
  for (const prop of scene.props) {
    const diff = diffByProp.get(prop.id);
    if (!changed) {
      if (diff && diff.type === 'appear') continue; // only exists in CHANGED
      drawProp(ctx, prop, null);
    } else if (diff) {
      drawProp(ctx, prop, { type: diff.type, altColor: diff.altColor });
    } else {
      drawProp(ctx, prop, null);
    }
  }

  if (revealQuadrant) {
    const qx = revealQuadrant.includes('right') ? PANEL_W / 2 : 0;
    const qy = revealQuadrant.includes('bottom') ? PANEL_H / 2 : 0;
    ctx.save();
    ctx.strokeStyle = `rgba(0,245,212,${0.55 + 0.35 * Math.sin(pulse * 6)})`;
    ctx.lineWidth = 5;
    ctx.setLineDash([16, 10]);
    ctx.strokeRect(qx + 8, qy + 8, PANEL_W / 2 - 16, PANEL_H / 2 - 16);
    ctx.restore();
  }

  // Found markers: bold rings on BOTH panels so progress reads at a glance.
  for (const diff of scene.diffs) {
    if (!foundIds.includes(diff.id)) continue;
    ctx.save();
    ctx.strokeStyle = '#00f5d4';
    ctx.lineWidth = 5;
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, diff.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, diff.radius + 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#00f5d4';
    ctx.beginPath();
    ctx.arc(diff.x + diff.radius * 0.72, diff.y - diff.radius * 0.72, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#06281f';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✓', diff.x + diff.radius * 0.72, diff.y - diff.radius * 0.72 + 1);
    ctx.restore();
  }
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 3;
  roundedRect(ctx, originX, originY, PANEL_W, PANEL_H, 14);
  ctx.stroke();
  ctx.restore();
}

export { roundedRect };
