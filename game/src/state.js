// Match state machine: title, duel turns, Rival execution queue, win/loss stats, and pause.

import { BASE_EMBER, GAME_WIDTH, LAYOUT, MAX_HAND_SIZE, MAX_WICK, PALETTE, SUITS } from './config.js';
import { createRng } from './rng.js';
import { createFullDeck, drawFromPile, shuffleCards } from './deck.js';
import { emberCapForTurn, isResonancePlay, resolveCardEffect } from './rules.js';
import { chooseRivalIntent } from './ai.js';
import {
  addCardPlayAnim,
  createEffects,
  showBannerFlash,
  spawnCelebration,
  spawnFloatingText,
  spawnSuitBurst,
  triggerShake,
  updateEffects,
} from './effects.js';

function createFighter(ownerTag) {
  return {
    wick: MAX_WICK,
    ward: 0,
    ember: BASE_EMBER,
    emberCap: BASE_EMBER,
    deck: [],
    hand: [],
    discard: [],
    suitsPlayedThisTurn: [],
  };
}

export function createGameState(seed = 1) {
  return {
    screen: 'title', // 'title' | 'table' | 'win' | 'lose'
    paused: false,
    seed,
    rng: createRng(seed),
    turn: 1,
    phase: 'player', // 'player' | 'rival' | 'over'
    elapsed: 0,
    rivalTimer: 0,
    rivalQueue: [],
    player: createFighter('p'),
    rival: createFighter('r'),
    rivalIntent: null,
    tableCards: [], // { card, owner: 'player'|'rival', resonance }
    hoverCardIndex: -1,
    hoverButton: null,
    lastStatusLine: 'Welcome to LANTERN ROW.',
    fx: createEffects(),
    stats: {
      damageDealt: 0,
      wardBuilt: 0,
      resonances: 0,
      cardsPlayed: 0,
      bestTurnDamage: 0,
      turnDamage: 0,
    },
  };
}

export function startNewMatch(state, audio, seedOverride = null) {
  const nextSeed = seedOverride !== null ? seedOverride : (state.seed + 1);
  state.seed = nextSeed;
  state.rng = createRng(nextSeed);
  state.screen = 'table';
  state.paused = false;
  state.turn = 1;
  state.phase = 'player';
  state.elapsed = 0;
  state.rivalTimer = 0;
  state.rivalQueue = [];
  state.tableCards = [];
  state.hoverCardIndex = -1;
  state.fx = createEffects();
  state.stats = {
    damageDealt: 0,
    wardBuilt: 0,
    resonances: 0,
    cardsPlayed: 0,
    bestTurnDamage: 0,
    turnDamage: 0,
  };

  state.player = createFighter('p');
  state.rival = createFighter('r');
  state.player.deck = shuffleCards(createFullDeck('p'), state.rng);
  state.rival.deck = shuffleCards(createFullDeck('r'), state.rng);

  drawFromPile(state.player, MAX_HAND_SIZE, state.rng);
  drawFromPile(state.rival, MAX_HAND_SIZE, state.rng);

  state.player.emberCap = emberCapForTurn(1);
  state.player.ember = state.player.emberCap;
  state.rivalIntent = chooseRivalIntent(state.rival, state.player, 1);
  state.lastStatusLine = `Turn 1 begins. Rival intends ${state.rivalIntent.headline}.`;
  if (audio) audio.playDeal();
}

export function getHandCardRects(handLength) {
  const w = LAYOUT.cardWidth;
  const h = LAYOUT.cardHeight;
  const gap = handLength > 5 ? Math.max(114, 780 / handLength) : 158;
  const totalSpan = (handLength - 1) * gap;
  const startX = LAYOUT.handCenter.x - totalSpan / 2;
  const rects = [];
  for (let i = 0; i < handLength; i += 1) {
    const offsetNorm = handLength > 1 ? (i / (handLength - 1)) * 2 - 1 : 0;
    const cx = startX + i * gap;
    const cy = LAYOUT.handCenter.y + Math.abs(offsetNorm) * 10;
    rects.push({ x: cx - w / 2, y: cy - h / 2, w, h, cx, cy, angle: offsetNorm * 0.035 });
  }
  return rects;
}

export function playPlayerCard(state, handIndex, audio) {
  if (state.screen !== 'table' || state.paused || state.phase !== 'player') return false;
  const card = state.player.hand[handIndex];
  if (!card || card.cost > state.player.ember) return false;

  const rects = getHandCardRects(state.player.hand.length);
  const srcRect = rects[handIndex] || { cx: 640, cy: 580 };

  state.player.ember -= card.cost;
  state.player.hand.splice(handIndex, 1);
  state.player.discard.push(card);

  const willResonate = isResonancePlay(state.player, card.suit);
  const outcome = resolveCardEffect(state.player, state.rival, card, state.rng);

  state.stats.cardsPlayed += 1;
  if (outcome.resonance) state.stats.resonances += 1;
  const totalHit = outcome.damageDealt + outcome.wardBlocked;
  state.stats.damageDealt += outcome.damageDealt;
  state.stats.turnDamage += outcome.damageDealt;
  state.stats.bestTurnDamage = Math.max(state.stats.bestTurnDamage, state.stats.turnDamage);
  state.stats.wardBuilt += outcome.wardGained;

  state.tableCards.push({ card, owner: 'player', resonance: outcome.resonance });
  if (state.tableCards.length > 4) state.tableCards.shift();

  const slotX = 560 + Math.min(2, state.tableCards.length - 1) * 76;
  const slotY = 324;
  addCardPlayAnim(state.fx, card, srcRect.cx, srcRect.cy, slotX, slotY, false);

  const suitInfo = SUITS[card.suit];
  spawnSuitBurst(state.fx, slotX, slotY, card.suit, willResonate ? 22 : 12);

  if (totalHit > 0) {
    spawnFloatingText(state.fx, 168, 92, `-${totalHit}`, PALETTE.danger, 28);
    if (totalHit >= 6) triggerShake(state.fx, 7, 0.2);
  }
  if (outcome.wardGained > 0) {
    spawnFloatingText(state.fx, 114, 290, `+${outcome.wardGained} WARD`, SUITS.moon.accent, 22);
  }
  if (outcome.healed > 0) {
    spawnFloatingText(state.fx, 114, 250, `+${outcome.healed} WICK`, '#9cff9c', 22);
  }
  if (outcome.emberGained > 0) {
    spawnFloatingText(state.fx, 114, 385, `+1 EMBER`, PALETTE.emberGlow, 21);
  }
  if (outcome.resonance) {
    showBannerFlash(state.fx, `RESONANCE! ${suitInfo.name} · ${suitInfo.resonanceText}`, suitInfo.accent);
    spawnFloatingText(state.fx, slotX, 240, 'RESONANCE!', suitInfo.accent, 26);
  }

  state.lastStatusLine = `Played ${card.suit.toUpperCase()} ${card.value}: ${outcome.summary}.`;
  if (audio) audio.playCard(card.suit, outcome.resonance);

  checkMatchOutcome(state, audio);
  return true;
}

export function endPlayerTurn(state, audio) {
  if (state.screen !== 'table' || state.paused || state.phase !== 'player') return false;
  state.phase = 'rival';
  state.rivalQueue = [...(state.rivalIntent?.cardUids ?? [])];
  state.rivalTimer = 0.35;
  state.stats.turnDamage = 0;
  state.lastStatusLine = 'Rival acts on its telegraphed intent.';
  if (audio) audio.playEndTurn();
  return true;
}

function executeNextRivalCard(state, audio) {
  const uid = state.rivalQueue.shift();
  const idx = state.rival.hand.findIndex((c) => c.uid === uid);
  if (idx === -1) return;

  const card = state.rival.hand[idx];
  if (card.cost > state.rival.ember) return;
  state.rival.ember -= card.cost;
  state.rival.hand.splice(idx, 1);
  state.rival.discard.push(card);

  const outcome = resolveCardEffect(state.rival, state.player, card, state.rng);
  state.tableCards.push({ card, owner: 'rival', resonance: outcome.resonance });
  if (state.tableCards.length > 4) state.tableCards.shift();

  addCardPlayAnim(state.fx, card, 640, 68, 430, 324, true);
  spawnSuitBurst(state.fx, 430, 324, card.suit, 14);

  const totalHit = outcome.damageDealt + outcome.wardBlocked;
  if (totalHit > 0) {
    spawnFloatingText(state.fx, 114, 240, `-${totalHit}`, PALETTE.danger, 28);
    if (totalHit >= 5) triggerShake(state.fx, 7, 0.22);
  }
  if (outcome.wardGained > 0) {
    spawnFloatingText(state.fx, 170, 108, `+${outcome.wardGained} WARD`, SUITS.moon.accent, 22);
  }
  if (outcome.resonance) {
    showBannerFlash(state.fx, `RIVAL RESONANCE · ${SUITS[card.suit].name}!`, SUITS[card.suit].accent);
  }

  state.lastStatusLine = `Rival plays ${card.suit.toUpperCase()} ${card.value}: ${outcome.summary}.`;
  if (audio) audio.playCard(card.suit, outcome.resonance);
  checkMatchOutcome(state, audio);
}

function beginNextPlayerTurn(state, audio) {
  state.turn += 1;
  state.phase = 'player';
  state.player.suitsPlayedThisTurn = [];
  state.rival.suitsPlayedThisTurn = [];

  const cap = emberCapForTurn(state.turn);
  state.player.emberCap = cap;
  state.player.ember = cap;
  state.rival.emberCap = cap;
  state.rival.ember = cap;

  const pNeed = Math.max(0, MAX_HAND_SIZE - state.player.hand.length);
  if (pNeed > 0) drawFromPile(state.player, pNeed, state.rng);
  const rNeed = Math.max(0, MAX_HAND_SIZE - state.rival.hand.length);
  if (rNeed > 0) drawFromPile(state.rival, rNeed, state.rng);

  state.rivalIntent = chooseRivalIntent(state.rival, state.player, state.turn);
  state.lastStatusLine = `Turn ${state.turn}. Rival intends ${state.rivalIntent.headline}.`;
  if (audio) audio.playDeal();
}

export function checkMatchOutcome(state, audio) {
  if (state.rival.wick <= 0) {
    state.phase = 'over';
    state.screen = 'win';
    spawnCelebration(state.fx, true);
    state.lastStatusLine = `Victory in ${state.turn} turns!`;
    if (audio) audio.playWin();
    return true;
  }
  if (state.player.wick <= 0) {
    state.phase = 'over';
    state.screen = 'lose';
    spawnCelebration(state.fx, false);
    state.lastStatusLine = `Defeated on turn ${state.turn}.`;
    if (audio) audio.playLose();
    return true;
  }
  return false;
}

export function updateGameState(state, dt, audio) {
  if (state.paused) return;
  state.elapsed += dt;
  updateEffects(state.fx, dt);

  if (state.screen === 'table' && state.phase === 'rival') {
    state.rivalTimer -= dt;
    if (state.rivalTimer <= 0) {
      if (state.rivalQueue.length > 0) {
        executeNextRivalCard(state, audio);
        state.rivalTimer = 0.45;
      } else {
        beginNextPlayerTurn(state, audio);
      }
    }
  }
}

export function getScreenScaleFit(canvas) {
  const cw = canvas.width || GAME_WIDTH;
  const ch = canvas.height || 720;
  return { scaleX: cw / GAME_WIDTH, scaleY: ch / 720 };
}
