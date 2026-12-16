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

// Themed backdrop: one large, unmistakable structure per scene (market
// stall awnings + lantern strings, neon alley walls + vertical signs,
// harbour sea + lighthouse, ferris wheel, observatory dome...) drawn
// behind the props in muted tones so differences stay fair and readable.
// Sky / mid-wall / ground are always three distinct horizontal layers.
function drawBackdrop(ctx, def) {
  const rng = makeRng(def.seed + 77);
  // Ground layer with a lit horizon edge.
  ctx.fillStyle = def.ground;
  ctx.fillRect(0, 300, PANEL_W, PANEL_H - 300);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(0, 298, PANEL_W, 3);
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 34; i++) {
    ctx.beginPath();
    ctx.ellipse(rng() * PANEL_W, 312 + rng() * 96, 10 + rng() * 26, 3 + rng() * 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  const dark = 'rgba(12,10,32,0.45)';
  ctx.save();
  switch (def.motif) {
    case 'market': {
      // Back wall of shopfronts, three big striped stall awnings,
      // two strings of glowing lanterns overhead.
      ctx.fillStyle = 'rgba(58,31,51,0.75)';
      ctx.fillRect(0, 128, PANEL_W, 172);
      for (const cx of [96, 280, 464]) {
        for (let i = 0; i < 6; i++) {
          ctx.fillStyle = i % 2 ? '#f4e3c2' : '#b54434';
          ctx.beginPath();
          ctx.moveTo(cx - 84 + i * 28, 196);
          ctx.lineTo(cx - 70 + i * 28, 148);
          ctx.lineTo(cx - 42 + i * 28, 148);
          ctx.lineTo(cx - 56 + i * 28, 196);
          ctx.closePath(); ctx.fill();
        }
        ctx.fillStyle = 'rgba(40,22,26,0.9)';
        ctx.fillRect(cx - 80, 196, 8, 108);
        ctx.fillRect(cx + 72, 196, 8, 108);
        ctx.fillRect(cx - 84, 282, 168, 22);
      }
      for (let strand = 0; strand < 2; strand++) {
        const yBase = 16 + strand * 44;
        ctx.strokeStyle = 'rgba(255,220,170,0.7)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-6, yBase);
        ctx.quadraticCurveTo(PANEL_W / 2, yBase + 46, PANEL_W + 6, yBase);
        ctx.stroke();
        for (let i = 0; i < 9; i++) {
          const t = (i + 0.5) / 9;
          const x = t * PANEL_W;
          const y = yBase + 46 * 2 * t * (1 - t) + 14;
          const glow = ctx.createRadialGradient(x, y, 2, x, y, 26);
          glow.addColorStop(0, 'rgba(255,183,71,0.55)');
          glow.addColorStop(1, 'rgba(255,183,71,0)');
          ctx.fillStyle = glow;
          ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = i % 2 ? '#ffb347' : '#e63946';
          ctx.beginPath(); ctx.ellipse(x, y, 11, 14, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = 'rgba(90,30,20,0.6)';
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
      }
      break;
    }
    case 'neon': {
      // Alley walls converging to a dark doorway, tall vertical neon
      // signs, wet-ground reflections. No lanterns, no awnings.
      ctx.fillStyle = '#1b1440';
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(196, 0); ctx.lineTo(236, 300); ctx.lineTo(0, 300);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(PANEL_W, 0); ctx.lineTo(364, 0); ctx.lineTo(324, 300); ctx.lineTo(PANEL_W, 300);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#07041a';
      ctx.fillRect(236, 96, 88, 204);
      ctx.strokeStyle = '#ff2e9a';
      ctx.lineWidth = 3;
      ctx.strokeRect(236, 96, 88, 204);
      const signCols = ['#00f5d4', '#ff2e9a', '#fee440', '#00bbf9'];
      [38, 128, 392, 486].forEach((x, i) => {
        const col = signCols[i % 4];
        ctx.save();
        ctx.shadowColor = col;
        ctx.shadowBlur = 18;
        ctx.strokeStyle = col;
        ctx.lineWidth = 3.5;
        roundedRect(ctx, x, 44 + (i % 2) * 36, 44, 168, 8);
        ctx.stroke();
        ctx.fillStyle = col;
        for (let b = 0; b < 4; b++) ctx.fillRect(x + 10, 66 + (i % 2) * 36 + b * 38, 24, 9);
        ctx.restore();
        ctx.save();
        ctx.globalAlpha = 0.28;
        ctx.fillStyle = col;
        ctx.fillRect(x + 6, 306, 32, 92);
        ctx.restore();
      });
      break;
    }
    case 'harbor': {
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath(); ctx.arc(96, 92, 40, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(20,102,107,0.85)';
      ctx.fillRect(0, 208, PANEL_W, 96);
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 12; i++) {
        const y = 226 + (i % 4) * 20;
        const x = (i * 97) % 520;
        ctx.beginPath(); ctx.arc(x, y, 16, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      }
      // Lighthouse on the right rocks.
      ctx.fillStyle = '#f1faee';
      ctx.beginPath();
      ctx.moveTo(486, 300); ctx.lineTo(498, 128); ctx.lineTo(526, 128); ctx.lineTo(538, 300);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#d00000';
      ctx.fillRect(494, 168, 36, 26);
      ctx.fillRect(490, 232, 44, 26);
      ctx.fillRect(494, 104, 36, 26);
      ctx.fillStyle = 'rgba(255,243,176,0.5)';
      ctx.beginPath();
      ctx.moveTo(494, 117); ctx.lineTo(360, 76); ctx.lineTo(360, 150);
      ctx.closePath(); ctx.fill();
      break;
    }
    case 'village': {
      ctx.fillStyle = 'rgba(56,102,65,0.55)';
      ctx.beginPath(); ctx.ellipse(120, 316, 260, 120, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(460, 322, 280, 140, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(27,67,50,0.8)';
      for (let x = 6; x < PANEL_W; x += 42) {
        const h = 64 + rng() * 54;
        ctx.beginPath();
        ctx.moveTo(x, 300); ctx.lineTo(x + 17, 300 - h); ctx.lineTo(x + 34, 300);
        ctx.closePath(); ctx.fill();
      }
      break;
    }
    case 'rooftop': {
      ctx.fillStyle = '#f2e9e4';
      ctx.beginPath(); ctx.arc(470, 70, 36, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = def.sky[0];
      ctx.beginPath(); ctx.arc(452, 60, 30, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = dark;
      let x = -8;
      while (x < PANEL_W) {
        const w = 92 + rng() * 70;
        const top = 196 + rng() * 52;
        ctx.beginPath();
        ctx.moveTo(x, 302); ctx.lineTo(x, top + 26); ctx.lineTo(x + w / 2, top);
        ctx.lineTo(x + w, top + 26); ctx.lineTo(x + w, 302);
        ctx.closePath(); ctx.fill();
        ctx.fillRect(x + w * 0.68, top - 20, 15, 34); // chimney
        x += w + 4;
      }
      break;
    }
    case 'fair': {
      // Ferris wheel behind the stalls.
      ctx.strokeStyle = 'rgba(106,76,147,0.75)';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(150, 158, 118, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 3;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(150, 158);
        ctx.lineTo(150 + Math.cos(a) * 118, 158 + Math.sin(a) * 118);
        ctx.stroke();
        ctx.fillStyle = ['#ff5d8f', '#ffca3a', '#8ac926', '#6a4c93'][i % 4];
        ctx.beginPath();
        ctx.arc(150 + Math.cos(a) * 118, 158 + Math.sin(a) * 118, 13, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(106,76,147,0.9)';
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(150, 158); ctx.lineTo(96, 302); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(150, 158); ctx.lineTo(204, 302); ctx.stroke();
      for (const cx of [360, 492]) {
        ctx.fillStyle = 'rgba(255,93,143,0.8)';
        ctx.beginPath();
        ctx.moveTo(cx - 66, 302); ctx.lineTo(cx, 196); ctx.lineTo(cx + 66, 302);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath();
        ctx.moveTo(cx - 24, 302); ctx.lineTo(cx, 196); ctx.lineTo(cx + 24, 302);
        ctx.closePath(); ctx.fill();
      }
      break;
    }
    case 'desert': {
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath(); ctx.arc(478, 74, 38, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(188,108,37,0.65)';
      ctx.beginPath();
      ctx.moveTo(330, 300); ctx.lineTo(438, 158); ctx.lineTo(546, 300);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(157,96,32,0.55)';
      ctx.beginPath();
      ctx.moveTo(196, 300); ctx.lineTo(286, 196); ctx.lineTo(376, 300);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(221,161,94,0.8)';
      ctx.beginPath(); ctx.ellipse(110, 322, 280, 74, 0, Math.PI, Math.PI * 2); ctx.fill();
      break;
    }
    case 'arcade': {
      // Colonnade of arches + rain.
      ctx.fillStyle = 'rgba(28,37,65,0.72)';
      ctx.fillRect(0, 84, PANEL_W, 218);
      for (let i = 0; i < 5; i++) {
        const x = 22 + i * 110;
        ctx.fillStyle = 'rgba(127,179,176,0.5)';
        ctx.beginPath();
        ctx.moveTo(x, 300); ctx.lineTo(x, 168);
        ctx.arc(x + 42, 168, 42, Math.PI, 0);
        ctx.lineTo(x + 84, 300);
        ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 60; i++) {
        const x = rng() * PANEL_W;
        const y = rng() * 290;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 22); ctx.stroke();
      }
      break;
    }
    case 'station': {
      ctx.fillStyle = 'rgba(69,123,157,0.55)';
      ctx.fillRect(0, 108, PANEL_W, 140);
      ctx.fillStyle = '#d00000';
      ctx.beginPath();
      ctx.moveTo(-6, 112); ctx.lineTo(280, 58); ctx.lineTo(566, 112);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(280, 158, 34, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#1d3557'; ctx.lineWidth = 4; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(280, 158); ctx.lineTo(280, 134); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(280, 158); ctx.lineTo(298, 166); ctx.stroke();
      // Train along the platform.
      ctx.fillStyle = 'rgba(29,53,87,0.92)';
      roundedRect(ctx, 18, 248, 524, 54, 10); ctx.fill();
      ctx.fillStyle = '#ffd166';
      for (let i = 0; i < 10; i++) ctx.fillRect(40 + i * 52, 262, 34, 24);
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      for (let i = 0; i < 70; i++) {
        ctx.beginPath(); ctx.arc(rng() * PANEL_W, rng() * 280, 2.4, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'jungle': {
      // Temple steps in the middle, canopy crowding the top corners.
      ctx.fillStyle = 'rgba(64,81,59,0.85)';
      for (let i = 0; i < 4; i++) ctx.fillRect(196 + i * 22, 300 - (i + 1) * 34, 168 - i * 44, 34);
      ctx.fillRect(252, 128, 56, 42);
      ctx.fillStyle = 'rgba(27,67,50,0.85)';
      for (const [cx, cy] of [[30, 26], [110, 8], [530, 26], [452, 6], [280, -26]]) {
        for (let i = 0; i < 7; i++) {
          ctx.beginPath();
          ctx.arc(cx + (rng() - 0.5) * 130, cy + rng() * 56, 26 + rng() * 30, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.strokeStyle = 'rgba(27,67,50,0.7)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 9; i++) {
        const x = 30 + i * 62 + rng() * 22;
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.quadraticCurveTo(x + 12, 70, x - 6, 128 + rng() * 50); ctx.stroke();
      }
      break;
    }
    case 'orchard': {
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath(); ctx.arc(84, 76, 34, 0, Math.PI * 2); ctx.fill();
      for (const cx of [90, 224, 360, 492]) {
        ctx.fillStyle = 'rgba(90,58,42,0.9)';
        ctx.fillRect(cx - 7, 208, 14, 94);
        ctx.fillStyle = 'rgba(96,108,56,0.85)';
        for (const [ox, oy, r] of [[0, -66, 56], [-44, -34, 40], [44, -34, 40]]) {
          ctx.beginPath(); ctx.arc(cx + ox, 208 + oy, r, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#9d0208';
        for (let i = 0; i < 9; i++) {
          ctx.beginPath();
          ctx.arc(cx + (rng() - 0.5) * 110, 130 + rng() * 78, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.strokeStyle = 'rgba(90,58,42,0.85)';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, 318); ctx.lineTo(PANEL_W, 318); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 340); ctx.lineTo(PANEL_W, 340); ctx.stroke();
      break;
    }
    case 'observatory': {
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 110; i++) {
        ctx.globalAlpha = 0.35 + rng() * 0.65;
        ctx.fillRect(rng() * PANEL_W, rng() * 240, 2.4, 2.4);
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#caf0f8';
      ctx.beginPath(); ctx.arc(84, 64, 26, 0, Math.PI * 2); ctx.fill();
      // Dome + telescope silhouette.
      ctx.fillStyle = 'rgba(18,58,122,0.95)';
      ctx.beginPath(); ctx.arc(400, 300, 118, Math.PI, 0); ctx.fill();
      ctx.fillRect(282, 292, 236, 12);
      ctx.save();
      ctx.translate(400, 238);
      ctx.rotate(-0.62);
      ctx.fillStyle = '#0a1a2f';
      ctx.fillRect(-14, -128, 28, 140);
      ctx.fillStyle = '#90e0ef';
      ctx.fillRect(-14, -128, 28, 16);
      ctx.restore();
      ctx.fillStyle = 'rgba(10,26,47,0.9)';
      ctx.beginPath(); ctx.ellipse(140, 330, 240, 66, 0, Math.PI, Math.PI * 2); ctx.fill();
      break;
    }
    case 'shrine': {
      // Vermilion torii gate + sakura canopy.
      ctx.fillStyle = 'rgba(208,0,0,0.9)';
      ctx.fillRect(150, 108, 260, 22);
      ctx.fillRect(176, 152, 208, 16);
      ctx.fillRect(196, 108, 26, 194);
      ctx.fillRect(338, 108, 26, 194);
      ctx.fillStyle = 'rgba(255,143,171,0.85)';
      for (const [cx, cy] of [[70, 70], [500, 64], [280, 30]]) {
        for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.arc(cx + (rng() - 0.5) * 150, cy + rng() * 60, 24 + rng() * 26, 0, Math.PI * 2); ctx.fill(); }
      }
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      for (let i = 0; i < 70; i++) { ctx.beginPath(); ctx.arc(rng() * PANEL_W, rng() * 290, 2.6, 0, Math.PI * 2); ctx.fill(); }
      break;
    }
    case 'reef': {
      // Sun rays through water, coral fans along the seabed, bubbles.
      ctx.fillStyle = 'rgba(255,255,255,0.20)';
      for (const x of [70, 210, 350, 480]) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 54, 0); ctx.lineTo(x + 130, 300); ctx.lineTo(x + 20, 300); ctx.closePath(); ctx.fill(); }
      for (let x = 10; x < PANEL_W; x += 52) {
        const h = 46 + rng() * 66;
        ctx.strokeStyle = ['rgba(255,93,143,0.9)', 'rgba(251,133,0,0.9)', 'rgba(255,183,3,0.9)'][Math.floor(rng() * 3)];
        ctx.lineWidth = 7; ctx.lineCap = 'round';
        for (let b = -2; b <= 2; b++) { ctx.beginPath(); ctx.moveTo(x + 20, 302); ctx.quadraticCurveTo(x + 20 + b * 14, 302 - h * 0.6, x + 20 + b * 22, 302 - h); ctx.stroke(); }
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2;
      for (let i = 0; i < 60; i++) { ctx.beginPath(); ctx.arc(rng() * PANEL_W, rng() * 292, 2 + rng() * 5, 0, Math.PI * 2); ctx.stroke(); }
      break;
    }
    case 'volcano': {
      // Smoking cone with lava seams, ember sky.
      ctx.fillStyle = 'rgba(43,45,66,0.95)';
      ctx.beginPath(); ctx.moveTo(130, 302); ctx.lineTo(252, 112); ctx.lineTo(318, 112); ctx.lineTo(442, 302); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#faa307';
      ctx.beginPath(); ctx.ellipse(285, 112, 34, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(232,93,4,0.95)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      for (const dx of [-46, -12, 26, 58]) { ctx.beginPath(); ctx.moveTo(285 + dx * 0.3, 118); ctx.quadraticCurveTo(285 + dx, 200, 285 + dx * 1.5, 300); ctx.stroke(); }
      ctx.fillStyle = 'rgba(255,209,102,0.9)';
      for (let i = 0; i < 80; i++) { ctx.beginPath(); ctx.arc(rng() * PANEL_W, rng() * 280, 1.8 + rng() * 2.2, 0, Math.PI * 2); ctx.fill(); }
      break;
    }
    case 'aurora': {
      // Aurora ribbons over a frozen lake and pine shore.
      for (let band = 0; band < 3; band++) {
        ctx.fillStyle = ['rgba(128,255,219,0.34)', 'rgba(72,202,228,0.28)', 'rgba(255,143,171,0.22)'][band];
        ctx.beginPath(); ctx.moveTo(-10, 66 + band * 34);
        for (let x = 0; x <= PANEL_W; x += 56) ctx.lineTo(x, 66 + band * 34 + Math.sin(x / 88 + band) * 30);
        for (let x = PANEL_W; x >= 0; x -= 56) ctx.lineTo(x, 118 + band * 34 + Math.sin(x / 88 + band) * 30);
        ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 90; i++) ctx.fillRect(rng() * PANEL_W, rng() * 210, 2.2, 2.2);
      ctx.fillStyle = 'rgba(3,40,60,0.9)';
      for (let x = 4; x < PANEL_W; x += 40) { const h = 52 + rng() * 48; ctx.beginPath(); ctx.moveTo(x, 302); ctx.lineTo(x + 16, 302 - h); ctx.lineTo(x + 32, 302); ctx.closePath(); ctx.fill(); }
      break;
    }
    case 'bookshop': {
      // Row of shopfronts with striped awnings and lit windows.
      for (let i = 0; i < 4; i++) {
        const x = 8 + i * 140;
        ctx.fillStyle = ['rgba(92,55,76,0.9)', 'rgba(56,102,65,0.9)', 'rgba(69,123,157,0.9)', 'rgba(188,71,73,0.9)'][i];
        ctx.fillRect(x, 120, 128, 182);
        ctx.fillStyle = 'rgba(255,209,102,0.95)';
        ctx.fillRect(x + 16, 146, 42, 58); ctx.fillRect(x + 70, 146, 42, 58);
        for (let sIdx = 0; sIdx < 6; sIdx++) { ctx.fillStyle = sIdx % 2 ? '#f4e3c2' : '#bc4749'; ctx.beginPath(); ctx.moveTo(x + sIdx * 22, 252); ctx.lineTo(x + 10 + sIdx * 22, 222); ctx.lineTo(x + 32 + sIdx * 22, 222); ctx.lineTo(x + 22 + sIdx * 22, 252); ctx.closePath(); ctx.fill(); }
      }
      break;
    }
    case 'workshop': {
      // Giant brass gears turning behind the benches.
      for (const [cx, cy, rad] of [[130, 150, 96], [330, 110, 70], [470, 190, 86]]) {
        ctx.save(); ctx.translate(cx, cy);
        ctx.fillStyle = 'rgba(242,204,143,0.55)';
        for (let i = 0; i < 10; i++) { ctx.save(); ctx.rotate((i / 10) * Math.PI * 2); ctx.fillRect(-11, -rad - 16, 22, 30); ctx.restore(); }
        ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(34,34,59,0.9)';
        ctx.beginPath(); ctx.arc(0, 0, rad * 0.62, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(242,204,143,0.8)';
        ctx.beginPath(); ctx.arc(0, 0, rad * 0.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      break;
    }
    default: {
      ctx.fillStyle = dark;
      ctx.fillRect(0, 210, PANEL_W, 92);
    }
  }
  ctx.restore();
}

// Decor layer (v3): dense themed dressing behind the props — bunting
// swags, drifting particles, cobbled ground, foreground tufts — so no
// panel has large empty dark zones. Deterministic from the scene seed
// and drawn identically on both panels: decor can never fake a
// difference, and it sits behind props/rings so it never occludes them.
const DECOR_COLORS = {
  market: ['#ffb347', '#e63946', '#ffd166', '#2a9d8f'],
  harbor: ['#ffd166', '#06d6a0', '#ef476f', '#ffffff'],
  village: ['#f2cc8f', '#bc4749', '#6a994e', '#ffffff'],
  rooftop: ['#f2e9e4', '#f4a261', '#c9ada7', '#e0afa0'],
  fair: ['#ff5d8f', '#ffca3a', '#8ac926', '#ffffff'],
  desert: ['#dda15e', '#9d0208', '#606c38', '#fefae0'],
  arcade: ['#f9c74f', '#43aa8b', '#f3722c', '#ffffff'],
  station: ['#d00000', '#ffb703', '#457b9d', '#ffffff'],
  jungle: ['#95d5b2', '#ffd60a', '#e07a5f', '#40916c'],
  neon: ['#00f5d4', '#ff2e9a', '#fee440', '#00bbf9'],
  orchard: ['#e07a5f', '#f2cc8f', '#9d0208', '#ffd166'],
  observatory: ['#caf0f8', '#ffd166', '#90e0ef', '#ffffff'],
  shrine: ['#ff8fab', '#d00000', '#ffffff', '#ffb703'],
  reef: ['#ffb703', '#ff5d8f', '#80ffdb', '#ffffff'],
  volcano: ['#faa307', '#e85d04', '#ffd166', '#ffffff'],
  aurora: ['#80ffdb', '#caf0f8', '#ff8fab', '#ffffff'],
  bookshop: ['#f2cc8f', '#bc4749', '#386641', '#ffffff'],
  workshop: ['#f2cc8f', '#90e0ef', '#e07a5f', '#ffffff'],
};

function drawDecor(ctx, def) {
  const rng = makeRng(def.seed + 913);
  const cols = DECOR_COLORS[def.motif] || [def.accent, '#ffffff'];
  ctx.save();
  // Bunting swags across the upper-mid band.
  for (let swag = 0; swag < 2; swag++) {
    const yBase = 118 + swag * 62;
    const sag = 30 + swag * 8;
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-8, yBase);
    ctx.quadraticCurveTo(PANEL_W / 2, yBase + sag * 2, PANEL_W + 8, yBase);
    ctx.stroke();
    for (let i = 0; i < 13; i++) {
      const t = (i + 0.5) / 13;
      const x = t * PANEL_W;
      const y = yBase + sag * 2 * t * (1 - t) * 2 - sag * 0.0 + (1 - Math.abs(t - 0.5) * 2) * 0;
      const yy = yBase + 2 * sag * 2 * t * (1 - t) / 2 + 2;
      ctx.fillStyle = cols[i % cols.length];
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.moveTo(x - 9, yy);
      ctx.lineTo(x + 9, yy);
      ctx.lineTo(x, yy + 17);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // Drifting particles through sky and mid band (fireflies / petals / snow).
  for (let i = 0; i < 80; i++) {
    const x = rng() * PANEL_W;
    const y = 12 + rng() * 288;
    const r = 1.4 + rng() * 2.6;
    ctx.globalAlpha = 0.25 + rng() * 0.55;
    ctx.fillStyle = cols[Math.floor(rng() * cols.length)];
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Cobbled ground: perspective rows of stones + scattered ground detail.
  for (let row = 0; row < 4; row++) {
    const y = 322 + row * 26;
    const w = 34 + row * 12;
    const off = (row % 2) * (w / 2);
    for (let x = -w + off; x < PANEL_W + w; x += w) {
      ctx.globalAlpha = 0.13 + row * 0.035;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y, w * 0.44, 8 + row * 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.2;
      ctx.strokeStyle = 'rgba(10,8,28,0.8)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 46; i++) {
    const x = rng() * PANEL_W;
    const y = 306 + rng() * 106;
    ctx.globalAlpha = 0.5 + rng() * 0.5;
    ctx.fillStyle = cols[Math.floor(rng() * cols.length)];
    ctx.beginPath();
    ctx.arc(x, y, 1.8 + rng() * 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Foreground silhouette tufts along the bottom edge for depth.
  ctx.fillStyle = 'rgba(10,8,28,0.5)';
  for (let x = 4; x < PANEL_W; x += 22) {
    const h = 12 + rng() * 20;
    ctx.beginPath();
    ctx.moveTo(x, PANEL_H);
    ctx.quadraticCurveTo(x + 5, PANEL_H - h, x + 10, PANEL_H);
    ctx.quadraticCurveTo(x + 14, PANEL_H - h * 0.7, x + 19, PANEL_H);
    ctx.closePath();
    ctx.fill();
  }
  // Soft vignette to seat the scene.
  const vig = ctx.createRadialGradient(PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.42, PANEL_W / 2, PANEL_H / 2, PANEL_W * 0.72);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(6,4,24,0.34)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  ctx.restore();
}

export function drawProp(ctx, prop, variant, motif) {
  // variant: null (original) or {type, altColor} for the changed panel.
  if (variant && variant.type === 'vanish') return;
  const scale = variant && variant.type === 'grow' ? 1.55 : 1;
  const flip = (variant && variant.type === 'flip' ? -1 : 1) * prop.flip;
  const color = variant && variant.type === 'recolor' ? variant.altColor : prop.color;
  const s = prop.size * scale;
  // Ground shadow anchors ground-layer props to the floor.
  if (prop.band >= 3) {
    ctx.save();
    ctx.fillStyle = 'rgba(8,6,24,0.32)';
    ctx.beginPath();
    ctx.ellipse(prop.x, prop.y + s * 0.52, s * 0.52, s * 0.13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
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
    case 'lantern': {
      // Hanging paper lantern: string, caps, ribbed glowing body, tassel.
      ctx.strokeStyle = 'rgba(255,220,170,0.85)';
      ctx.lineWidth = Math.max(1.6, s * 0.045);
      ctx.beginPath(); ctx.moveTo(0, -u * 1.5); ctx.lineTo(0, -u * 0.82); ctx.stroke();
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, u * 1.5);
      glow.addColorStop(0, 'rgba(255,200,110,0.5)');
      glow.addColorStop(1, 'rgba(255,200,110,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(0, 0, u * 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.ellipse(0, 0, u * 0.78, u * 0.92, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(90,30,20,0.45)';
      ctx.lineWidth = Math.max(1.4, s * 0.04);
      for (const fx of [-0.5, -0.25, 0, 0.25, 0.5]) {
        ctx.beginPath();
        ctx.ellipse(fx * u * 0.4, 0, Math.abs(fx) * u * 1.15 + 1.5, u * 0.92, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = '#8a5a2a';
      ctx.fillRect(-u * 0.3, -u * 1.02, u * 0.6, u * 0.2);
      ctx.fillRect(-u * 0.3, u * 0.82, u * 0.6, u * 0.2);
      ctx.strokeStyle = '#e63946';
      ctx.lineWidth = Math.max(2, s * 0.06);
      ctx.beginPath(); ctx.moveTo(0, u * 1.02); ctx.lineTo(0, u * 1.42); ctx.stroke();
      break;
    }
    case 'sign': {
      ctx.fillStyle = '#6f4e37';
      ctx.fillRect(-u * 0.09, -u * 0.1, u * 0.18, u * 1.1);
      if (motif === 'neon') {
        ctx.save();
        ctx.shadowColor = color;
        ctx.shadowBlur = 16;
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(3, s * 0.09);
        roundedRect(ctx, -u * 0.95, -u * 1.05, s * 0.95, u * 0.95, 5);
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = 'rgba(10,6,32,0.88)';
        roundedRect(ctx, -u * 0.95, -u * 1.05, s * 0.95, u * 0.95, 5);
        ctx.fill();
      } else {
        ctx.fillStyle = color;
        roundedRect(ctx, -u * 0.95, -u * 1.05, s * 0.95, u * 0.95, 5);
        ctx.fill(); ctx.stroke();
      }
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
  drawBackdrop(ctx, scene.def);
  drawDecor(ctx, scene.def);

  const diffByProp = new Map(scene.diffs.map((d) => [d.propId, d]));
  for (const prop of scene.props) {
    const diff = diffByProp.get(prop.id);
    if (!changed) {
      if (diff && diff.type === 'appear') continue; // only exists in CHANGED
      drawProp(ctx, prop, null, scene.def.motif);
    } else if (diff) {
      drawProp(ctx, prop, { type: diff.type, altColor: diff.altColor }, scene.def.motif);
    } else {
      drawProp(ctx, prop, null, scene.def.motif);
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

  // Found markers: a thin ring hugging the prop plus a small check badge
  // on BOTH panels — progress reads at a glance without covering the art
  // or neighbouring differences.
  for (const diff of scene.diffs) {
    if (!foundIds.includes(diff.id)) continue;
    const r = Math.max(19, Math.min(33, (diff.size || 44) * 0.62));
    ctx.save();
    ctx.strokeStyle = 'rgba(6,24,20,0.75)';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#00f5d4';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
    ctx.stroke();
    const bx = diff.x + r * 0.74;
    const by = diff.y - r * 0.74;
    ctx.fillStyle = '#00f5d4';
    ctx.strokeStyle = 'rgba(6,24,20,0.8)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(bx, by, 8.5, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#06281f';
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✓', bx, by + 0.5);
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

export { roundedRect, drawBackdrop };
