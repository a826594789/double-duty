// DOUBLE DUTY — game shell: screens, input, timer, forecast panel.
// Rule in one sentence: every difference you find does two jobs — spend it
// to reveal the next one and grow your chain, or bank it to lock the pot.

import { SCENE_DEFS, TOTAL_DIFFS, TOTAL_SCENES, buildScene, quadrantOf } from './scenes.js';
import {
  createRunState, computeForecast, registerFind, applyRevealChoice,
  applyBankChoice, applyMisclick, applyHint, remainingDiffs,
  multiplierForChain, finalSceneScore, timeBonusFor,
} from './forecast.js';
import { drawPanel, drawBackdrop, drawProp, roundedRect, PANEL_W, PANEL_H } from './render.js';
import {
  ensureAudio, toggleMute, isMuted, playFindSound, playRevealSound,
  playBankSound, playMisclickSound, playHintSound, playWinSound, playTickSound,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = 1280;
const H = 720;
const LEFT_X = 24;
const RIGHT_X = 696;
const PANEL_Y = 118;

let screen = 'play'; // play | atlas | reckoning
let scene = buildScene(0);
let state = createRunState(scene);
let totalScore = 0;
let clearedScenes = new Set();
let bestChain = 0;
let elapsed = 0;
let lastTimestamp = performance.now();
let lastWholeSecond = -1;
let flash = null; // {x,y,panel,until,good}
const staged = new URLSearchParams(location.search).get('stage');

function startScene(index, keepScore = true) {
  scene = buildScene(index);
  state = createRunState(scene);
  if (!keepScore) { totalScore = 0; clearedScenes = new Set(); bestChain = 0; }
  screen = 'play';
}

function stageForScreenshot() {
  // Deterministic staged states so screenshots are real renders of play.
  if (staged === 'cover') {
    startScene(0);
    // Four finds already ringed, fifth just found -> choice pending.
    for (const diff of scene.diffs.slice(0, 4)) {
      state.foundIds.push(diff.id);
      state.pot += 200;
    }
    state.chain = 2;
    state.pot = 1400;
    state.score = 600;
    state.secondsLeft = 104;
    state.pendingChoice = true;
    state.message = `Found: ${scene.diffs[3].label} (+400 to the pot). Now choose its second job.`;
  } else if (staged === 'hard') {
    startScene(9); // Neon Alley, 12 differences
    for (const diff of scene.diffs.slice(0, 7)) state.foundIds.push(diff.id);
    state.chain = 4;
    state.pot = 3200;
    state.score = 2100;
    state.secondsLeft = 47;
    state.pendingChoice = true;
    state.message = `Found: ${scene.diffs[6].label} (+600 to the pot). Chain is hot — bank or push?`;
  } else if (staged === 'atlas') {
    startScene(0);
    clearedScenes = new Set([0, 1, 2, 3]);
    totalScore = 18450;
    screen = 'atlas';
  } else if (staged === 'reckoning') {
    startScene(2);
    state.foundIds = scene.diffs.map((d) => d.id);
    state.score = 3900;
    state.pot = 0;
    state.chain = 5;
    state.misclicks = 2;
    state.hintsUsed = 1;
    state.revealsUsed = 7;
    state.banksUsed = 3;
    state.secondsLeft = 38;
    state.finished = true;
    bestChain = 5;
    screen = 'reckoning';
  }
}

function fmt(n) {
  return n.toLocaleString('en-US');
}

function drawBackground() {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#14102e');
  grad.addColorStop(1, '#241243');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
}

function drawHeader() {
  const left = remainingDiffs(scene, state).length;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 44px system-ui, sans-serif';
  ctx.fillText('DOUBLE DUTY', 24, 52);
  ctx.font = '600 19px system-ui, sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText('Every difference does two jobs: spend it to reveal the next, or bank it to lock the pot.', 24, 82);
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillStyle = '#cfc7ff';
  ctx.fillText(`${TOTAL_SCENES} scenes · ${TOTAL_DIFFS} differences · Scene ${scene.index + 1}: ${scene.def.name}`, 24, 106);

  // Big remaining counter + timer + pot, top right.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#00f5d4';
  ctx.font = '900 52px system-ui, sans-serif';
  ctx.fillText(`${left} LEFT`, 1256, 56);
  const secs = Math.max(0, Math.ceil(state.secondsLeft));
  ctx.fillStyle = secs <= 20 ? '#ff5964' : '#ffffff';
  ctx.font = '800 30px system-ui, sans-serif';
  ctx.fillText(`⏱ ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`, 1256, 92);
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText(`POT ${fmt(state.pot)} at risk · BANKED ${fmt(state.score + totalScore)} · CHAIN x${multiplierForChain(state.chain)}`, 1256, 114);
  ctx.textAlign = 'left';
}

function panelLabel(x, text, color) {
  ctx.fillStyle = color;
  roundedRect(ctx, x + 14, PANEL_Y + 12, 150, 34, 17);
  ctx.fill();
  ctx.fillStyle = '#14102e';
  ctx.font = '900 19px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, x + 89, PANEL_Y + 36);
  ctx.textAlign = 'left';
}

const revealButton = { x: 24, y: 618, w: 600, h: 84 };
const bankButton = { x: 656, y: 618, w: 600, h: 84 };

// FORECAST: two big-number cards, one per future, priced from live state.
// Left card is the preview chain (quadrant -> chain -> next find -> pot);
// right card is the safe lock. Numbers are the largest text on the strip.
function drawForecastPanel() {
  const forecast = computeForecast(scene, state, quadrantOf);
  const y = 546;
  const h = 64;
  if (state.pendingChoice) {
    // SPEND card (teal).
    ctx.fillStyle = 'rgba(0,245,212,0.14)';
    roundedRect(ctx, 24, y, 600, h, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,245,212,0.65)';
    ctx.lineWidth = 2;
    roundedRect(ctx, 24, y, 600, h, 12);
    ctx.stroke();
    ctx.fillStyle = '#00f5d4';
    ctx.font = '800 15px system-ui, sans-serif';
    ctx.fillText('FORECAST · SPEND → NEXT IS', 44, y + 21);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ff8fa3';
    ctx.fillText(`misclick −${fmt(forecast.reveal.misclickLoss)}`, 604, y + 21);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 31px system-ui, sans-serif';
    ctx.fillText(
      `${forecast.reveal.quadrant.toUpperCase()} → x${forecast.reveal.multiplierAfter} → +${fmt(forecast.reveal.nextFindValue)} → POT ${fmt(forecast.reveal.potIfNextFound)}`,
      44, y + 55, 562);
    // BANK card (amber).
    ctx.fillStyle = 'rgba(255,209,102,0.14)';
    roundedRect(ctx, 656, y, 600, h, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,209,102,0.65)';
    roundedRect(ctx, 656, y, 600, h, 12);
    ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.font = '800 15px system-ui, sans-serif';
    ctx.fillText('FORECAST · BANK → LOCK IT SAFE', 676, y + 21);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#cfc7ff';
    ctx.fillText('chain resets to x1', 1236, y + 21);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 31px system-ui, sans-serif';
    ctx.fillText(
      `LOCK ${fmt(forecast.bank.lockedNow)} · +${forecast.bank.timeBonus}s · SCORE ${fmt(forecast.bank.scoreAfter + totalScore)}`,
      676, y + 55, 562);
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    roundedRect(ctx, 24, y, 1232, h, 12);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 22px system-ui, sans-serif';
    ctx.fillText(state.message, 44, y + 40, 1192);
  }

  drawChoiceButton(revealButton, '#00f5d4',
    '1 · SPEND ON REVEAL',
    state.pendingChoice
      ? 'Ring the next quadrant, grow the chain, pot stays at risk'
      : 'Find a difference first — then spend it here',
    state.pendingChoice);
  drawChoiceButton(bankButton, '#ffd166',
    '2 · BANK THE POT',
    state.pendingChoice
      ? 'Lock the pot, take +8 seconds, chain resets'
      : 'Find a difference first — then bank it here',
    state.pendingChoice);
}

function drawChoiceButton(button, color, title, subtitle, active) {
  ctx.save();
  ctx.globalAlpha = active ? 1 : 0.45;
  ctx.fillStyle = color;
  roundedRect(ctx, button.x, button.y, button.w, button.h, 16);
  ctx.fill();
  ctx.fillStyle = '#14102e';
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillText(title, button.x + 28, button.y + 40);
  ctx.font = '700 19px system-ui, sans-serif';
  ctx.fillText(subtitle, button.x + 28, button.y + 70, button.w - 48);
  ctx.restore();
}

function drawPlay() {
  drawBackground();
  drawHeader();
  const reveal = elapsed < state.revealUntil ? state.revealQuadrant : null;
  drawPanel(ctx, scene, LEFT_X, PANEL_Y, false, state.foundIds, reveal, elapsed);
  drawPanel(ctx, scene, RIGHT_X, PANEL_Y, true, state.foundIds, reveal, elapsed);
  panelLabel(LEFT_X, 'ORIGINAL', '#ffffff');
  panelLabel(RIGHT_X, 'CHANGED', '#ffd166');
  if (flash && elapsed < flash.until) {
    const px = (flash.panel === 0 ? LEFT_X : RIGHT_X) + flash.x;
    ctx.strokeStyle = flash.good ? '#00f5d4' : '#ff5964';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(px, PANEL_Y + flash.y, 26 + (flash.until - elapsed) * 30, 0, Math.PI * 2);
    ctx.stroke();
  }
  drawForecastPanel();
}

const atlasScenes = SCENE_DEFS.map((_, i) => buildScene(i));

function drawAtlas() {
  drawBackground();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 48px system-ui, sans-serif';
  ctx.fillText('SCENE ATLAS', 24, 64);
  ctx.font = '600 21px system-ui, sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText(`${TOTAL_SCENES} scenes · ${TOTAL_DIFFS} differences · every find is a choice: reveal or bank.  Total banked: ${fmt(totalScore)}`, 24, 98);
  SCENE_DEFS.forEach((def, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = 24 + col * 314;
    const y = 128 + row * 186;
    const grad = ctx.createLinearGradient(x, y, x, y + 160);
    grad.addColorStop(0, def.sky[0]);
    grad.addColorStop(1, def.sky[1]);
    ctx.fillStyle = grad;
    roundedRect(ctx, x, y, 296, 164, 16);
    ctx.fill();
    // Miniature of the scene's themed backdrop so every card is
    // recognisable before you click it.
    ctx.save();
    roundedRect(ctx, x, y, 296, 164, 16);
    ctx.clip();
    ctx.translate(x, y);
    ctx.scale(296 / PANEL_W, 164 / PANEL_H);
    drawBackdrop(ctx, def);
    // Real props at miniature scale: the card is a true scene preview,
    // dense and recognisable, not a flat backdrop swatch.
    for (const prop of atlasScenes[i].props) drawProp(ctx, prop, null, def.motif);
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 2;
    roundedRect(ctx, x, y, 296, 164, 16);
    ctx.stroke();
    ctx.fillStyle = 'rgba(10,6,30,0.78)';
    roundedRect(ctx, x + 10, y + 104, 276, 52, 10);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 21px system-ui, sans-serif';
    ctx.fillText(`${i + 1}. ${def.name}`, x + 22, y + 128, 252);
    ctx.font = '700 16px system-ui, sans-serif';
    ctx.fillStyle = '#ffd166';
    ctx.fillText(`${def.diffs} differences · ${def.seconds}s`, x + 22, y + 149);
    if (clearedScenes.has(i)) {
      ctx.fillStyle = 'rgba(6,40,31,0.85)';
      roundedRect(ctx, x + 176, y + 10, 110, 30, 15);
      ctx.fill();
      ctx.fillStyle = '#00f5d4';
      ctx.font = '900 17px system-ui, sans-serif';
      ctx.fillText('✓ CLEARED', x + 190, y + 31);
    }
  });
  ctx.fillStyle = '#cfc7ff';
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.fillText('Click a scene to play it. Keys: click either panel · 1 reveal · 2 bank · H hint (-300 pts, -10s) · A atlas · M mute', 24, 702);
}

function drawReckoning() {
  drawBackground();
  drawHeader();
  const reveal = null;
  drawPanel(ctx, scene, LEFT_X, PANEL_Y, false, state.foundIds, reveal, elapsed);
  drawPanel(ctx, scene, RIGHT_X, PANEL_Y, true, state.foundIds, reveal, elapsed);
  panelLabel(LEFT_X, 'ORIGINAL', '#ffffff');
  panelLabel(RIGHT_X, 'CHANGED', '#ffd166');
  ctx.fillStyle = 'rgba(12,8,36,0.88)';
  roundedRect(ctx, 340, 150, 600, 400, 20);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  roundedRect(ctx, 340, 150, 600, 400, 20);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 42px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SCENE RECKONING', 640, 212);
  ctx.font = '700 23px system-ui, sans-serif';
  ctx.fillStyle = '#cfc7ff';
  const rows = [
    [`Differences found`, `${state.foundIds.length} / ${scene.diffs.length}`],
    [`Reveals spent / banks taken`, `${state.revealsUsed} / ${state.banksUsed}`],
    [`Best chain`, `x${multiplierForChain(bestChain)}`],
    [`Misclicks / hints`, `${state.misclicks} / ${state.hintsUsed}`],
    [`Banked points`, fmt(state.score)],
    [`Time bonus (${Math.round(state.secondsLeft)}s left)`, `+${fmt(timeBonusFor(state))}`],
  ];
  rows.forEach(([label, value], i) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#cfc7ff';
    ctx.fillText(label, 400, 268 + i * 42);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(value, 880, 268 + i * 42);
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = '#00f5d4';
  ctx.font = '900 38px system-ui, sans-serif';
  ctx.fillText(`TOTAL ${fmt(finalSceneScore(state))}`, 640, 268 + rows.length * 42 + 14);
  ctx.fillStyle = '#ffd166';
  ctx.font = '800 22px system-ui, sans-serif';
  ctx.fillText('Press N for the next scene · A for the atlas', 640, 268 + rows.length * 42 + 52);
  ctx.textAlign = 'left';
}

function finishScene() {
  clearedScenes.add(scene.index);
  bestChain = Math.max(bestChain, state.chain);
  totalScore += finalSceneScore(state);
  screen = 'reckoning';
  playWinSound();
}

function chooseReveal() {
  if (!state.pendingChoice) return;
  ensureAudio();
  applyRevealChoice(scene, state, quadrantOf, elapsed);
  bestChain = Math.max(bestChain, state.chain);
  playRevealSound();
}

function chooseBank() {
  if (!state.pendingChoice) return;
  ensureAudio();
  applyBankChoice(scene, state);
  playBankSound();
}

function useHint() {
  if (screen !== 'play' || state.pendingChoice) return;
  ensureAudio();
  if (applyHint(scene, state, quadrantOf, elapsed)) playHintSound();
}

function handlePanelClick(panel, localX, localY) {
  if (state.pendingChoice) {
    state.message = 'Choose first: press 1 to REVEAL or 2 to BANK — the find is waiting.';
    return;
  }
  const hit = remainingDiffs(scene, state).find(
    (d) => Math.hypot(d.x - localX, d.y - localY) <= d.radius + 8);
  flash = { x: localX, y: localY, panel, until: elapsed + 0.45, good: Boolean(hit) };
  ensureAudio();
  if (hit) {
    registerFind(scene, state, hit, elapsed);
    playFindSound(state.chain);
    if (state.finished) finishScene();
  } else {
    applyMisclick(state);
    playMisclickSound();
  }
}

canvas.addEventListener('pointerdown', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * W;
  const y = ((event.clientY - rect.top) / rect.height) * H;
  if (screen === 'atlas') {
    SCENE_DEFS.forEach((def, i) => {
      const cx = 24 + (i % 4) * 314;
      const cy = 128 + Math.floor(i / 4) * 186;
      if (x >= cx && x <= cx + 296 && y >= cy && y <= cy + 164) startScene(i);
    });
    return;
  }
  if (screen !== 'play') return;
  if (x >= revealButton.x && x <= revealButton.x + revealButton.w &&
      y >= revealButton.y && y <= revealButton.y + revealButton.h) { chooseReveal(); return; }
  if (x >= bankButton.x && x <= bankButton.x + bankButton.w &&
      y >= bankButton.y && y <= bankButton.y + bankButton.h) { chooseBank(); return; }
  if (y >= PANEL_Y && y <= PANEL_Y + PANEL_H) {
    if (x >= LEFT_X && x <= LEFT_X + PANEL_W) handlePanelClick(0, x - LEFT_X, y - PANEL_Y);
    else if (x >= RIGHT_X && x <= RIGHT_X + PANEL_W) handlePanelClick(1, x - RIGHT_X, y - PANEL_Y);
  }
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === '1') chooseReveal();
  else if (key === '2') chooseBank();
  else if (key === 'h') useHint();
  else if (key === 'a') screen = screen === 'atlas' ? 'play' : 'atlas';
  else if (key === 'm') { ensureAudio(); toggleMute(); }
  else if (key === 'n' && screen === 'reckoning') startScene((scene.index + 1) % TOTAL_SCENES);
  else if (key === 'r') startScene(scene.index);
});

function frame(now) {
  const dt = Math.min(0.1, (now - lastTimestamp) / 1000);
  lastTimestamp = now;
  elapsed += dt;
  if (screen === 'play' && !staged) {
    state.secondsLeft -= dt;
    const whole = Math.ceil(state.secondsLeft);
    if (whole !== lastWholeSecond) {
      lastWholeSecond = whole;
      if (whole <= 10 && whole > 0) playTickSound();
    }
    if (state.secondsLeft <= 0) {
      state.secondsLeft = 0;
      state.message = 'Time up — unbanked pot is lost.';
      state.pot = 0;
      state.finished = true;
      screen = 'reckoning';
    }
  }
  if (screen === 'play') drawPlay();
  else if (screen === 'atlas') drawAtlas();
  else drawReckoning();
  requestAnimationFrame(frame);
}

stageForScreenshot();
requestAnimationFrame(frame);
