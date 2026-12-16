// DOUBLE DUTY — the chain-choice engine.
// Every difference you find does two jobs: it is points AND a tool.
// After each find you must choose, and the FORECAST panel computes the
// exact consequence of both choices from live game state before you pick:
//
//   SPEND IT ON REVEAL — the find rings the quadrant of the nearest
//     remaining difference, your chain grows by 1, and the pot stays
//     at risk (a misclick halves it). Next find pays more.
//   BANK IT — the whole pot locks into your score, chain resets to 0,
//     and you gain +8 seconds. Safe, but the multiplier dies.
//
// All numbers shown to the player come from computeForecast() below.

export const BASE_FIND_POINTS = 200;
export const HINT_COST_POINTS = 300;
export const HINT_COST_SECONDS = 10;
export const MISCICK_SECONDS = 5;
export const BANK_TIME_BONUS = 8;
export const REVEAL_SECONDS = 20;

export function multiplierForChain(chain) {
  return 1 + chain * 0.5;
}

export function findValue(chain) {
  return Math.round(BASE_FIND_POINTS * multiplierForChain(chain));
}

export function createRunState(scene) {
  return {
    sceneIndex: scene.index,
    foundIds: [],
    score: 0,          // locked, banked points
    pot: 0,            // unbanked points at risk
    chain: 0,          // consecutive reveals
    misclicks: 0,
    hintsUsed: 0,
    revealsUsed: 0,
    banksUsed: 0,
    secondsLeft: scene.def.seconds,
    pendingChoice: false,
    revealQuadrant: null,
    revealUntil: 0,
    finished: false,
    message: 'Find a difference — then decide what it does.',
  };
}

export function remainingDiffs(scene, state) {
  return scene.diffs.filter((d) => !state.foundIds.includes(d.id));
}

export function nearestRemaining(scene, state, fromX = 280, fromY = 210) {
  const left = remainingDiffs(scene, state);
  if (!left.length) return null;
  return left.reduce((best, d) =>
    Math.hypot(d.x - fromX, d.y - fromY) < Math.hypot(best.x - fromX, best.y - fromY) ? d : best);
}

// The heart of the game: price both futures, in real numbers, before choosing.
export function computeForecast(scene, state, quadrantOf) {
  const left = remainingDiffs(scene, state).length;
  const nextChain = state.chain + 1;
  const nextFindValue = findValue(nextChain);
  const potAfterRevealFind = state.pot + nextFindValue;
  const chainAfterReveal = nextChain;
  const multiplierAfterReveal = multiplierForChain(chainAfterReveal);
  const revealTarget = nearestRemaining(scene, state);
  const bankedTotal = state.score + state.pot;
  const misclickLoss = Math.floor(state.pot / 2);
  return {
    left,
    reveal: {
      quadrant: revealTarget ? quadrantOf(revealTarget.x, revealTarget.y) : '—',
      chainAfter: chainAfterReveal,
      multiplierAfter: multiplierAfterReveal,
      nextFindValue,
      potIfNextFound: potAfterRevealFind,
      totalIfNextFoundThenBanked: state.score + potAfterRevealFind,
      misclickLoss,
      revealSeconds: REVEAL_SECONDS,
    },
    bank: {
      lockedNow: state.pot,
      scoreAfter: bankedTotal,
      chainAfter: 0,
      multiplierAfter: 1,
      nextFindValue: findValue(0),
      timeBonus: BANK_TIME_BONUS,
      secondsAfter: state.secondsLeft + BANK_TIME_BONUS,
    },
  };
}

export function registerFind(scene, state, diff, nowSeconds) {
  const value = findValue(state.chain);
  state.foundIds.push(diff.id);
  state.pot += value;
  state.pendingChoice = true;
  state.message = `Found: ${diff.label} (+${value} to the pot). Now choose its second job.`;
  if (remainingDiffs(scene, state).length === 0) {
    state.pendingChoice = false;
    state.score += state.pot;
    state.pot = 0;
    state.finished = true;
    state.message = 'Scene cleared — pot auto-banked.';
  }
  return value;
}

export function applyRevealChoice(scene, state, quadrantOf, nowSeconds) {
  const target = nearestRemaining(scene, state);
  state.chain += 1;
  state.revealsUsed += 1;
  state.pendingChoice = false;
  state.revealQuadrant = target ? quadrantOf(target.x, target.y) : null;
  state.revealUntil = nowSeconds + REVEAL_SECONDS;
  state.message = `REVEAL spent: next difference is ${state.revealQuadrant}. Chain x${multiplierForChain(state.chain)}.`;
  return state.revealQuadrant;
}

export function applyBankChoice(scene, state) {
  const locked = state.pot;
  state.score += locked;
  state.pot = 0;
  state.chain = 0;
  state.banksUsed += 1;
  state.pendingChoice = false;
  state.secondsLeft += BANK_TIME_BONUS;
  state.message = `BANKED ${locked} points and +${BANK_TIME_BONUS}s. Chain reset.`;
  return locked;
}

export function applyMisclick(state) {
  state.misclicks += 1;
  const loss = Math.floor(state.pot / 2);
  state.pot -= loss;
  state.secondsLeft = Math.max(0, state.secondsLeft - MISCICK_SECONDS);
  state.message = `Misclick: -${MISCICK_SECONDS}s and the pot lost ${loss}.`;
  return loss;
}

export function applyHint(scene, state, quadrantOf, nowSeconds) {
  const target = nearestRemaining(scene, state);
  if (!target) return null;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - HINT_COST_POINTS);
  state.secondsLeft = Math.max(0, state.secondsLeft - HINT_COST_SECONDS);
  state.revealQuadrant = quadrantOf(target.x, target.y);
  state.revealUntil = nowSeconds + REVEAL_SECONDS;
  state.message = `Hint (-${HINT_COST_POINTS} pts, -${HINT_COST_SECONDS}s): look ${state.revealQuadrant}.`;
  return target;
}

export function timeBonusFor(state) {
  return Math.round(state.secondsLeft) * 10;
}

export function finalSceneScore(state) {
  return state.score + state.pot + timeBonusFor(state);
}
