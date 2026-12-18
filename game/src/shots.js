// Deterministic screenshot states for ?shot=table|title|win|lose&seed=1.

import { createCard } from './deck.js';
import { createEffects, spawnCelebration, spawnFloatingText, spawnSuitBurst } from './effects.js';
import { createGameState } from './state.js';

export function buildShotState(shotName, seed = 1) {
  const state = createGameState(seed);

  if (shotName === 'title') {
    state.screen = 'title';
    state.elapsed = 0.6;
    return state;
  }

  if (shotName === 'win') {
    state.screen = 'win';
    state.phase = 'over';
    state.turn = 6;
    state.player.wick = 12;
    state.rival.wick = 0;
    state.stats = {
      damageDealt: 27,
      wardBuilt: 11,
      resonances: 3,
      cardsPlayed: 11,
      bestTurnDamage: 12,
      turnDamage: 0,
    };
    state.fx = createEffects();
    spawnCelebration(state.fx, true);
    state.elapsed = 0.4;
    return state;
  }

  if (shotName === 'lose') {
    state.screen = 'lose';
    state.phase = 'over';
    state.turn = 7;
    state.player.wick = 0;
    state.rival.wick = 4;
    state.stats = {
      damageDealt: 18,
      wardBuilt: 9,
      resonances: 2,
      cardsPlayed: 12,
      bestTurnDamage: 8,
      turnDamage: 0,
    };
    state.fx = createEffects();
    spawnCelebration(state.fx, false);
    state.elapsed = 0.4;
    return state;
  }

  // Default: rich mid-game table shot
  state.screen = 'table';
  state.phase = 'player';
  state.turn = 4;
  state.elapsed = 0.5;

  state.player.wick = 14;
  state.player.ward = 4;
  state.player.emberCap = 4;
  state.player.ember = 3;
  state.player.suitsPlayedThisTurn = ['sun'];
  state.player.hand = [
    createCard('sun', 6, 'p'),
    createCard('moon', 5, 'p'),
    createCard('thorn', 4, 'p'),
    createCard('tide', 3, 'p'),
    createCard('sun', 8, 'p'),
  ];
  state.player.deck = new Array(19).fill(null);
  state.player.discard = [createCard('moon', 3, 'p'), createCard('sun', 5, 'p')];

  state.rival.wick = 9;
  state.rival.ward = 3;
  state.rival.emberCap = 4;
  state.rival.ember = 4;
  state.rival.hand = [
    createCard('sun', 6, 'r'),
    createCard('moon', 4, 'r'),
    createCard('thorn', 5, 'r'),
    createCard('tide', 2, 'r'),
    createCard('sun', 3, 'r'),
  ];
  state.rival.deck = new Array(18).fill(null);
  state.rival.discard = [createCard('moon', 4, 'r')];

  state.rivalIntent = {
    cardUids: ['r-sun-6'],
    cards: [{ uid: 'r-sun-6', suit: 'sun', value: 6, cost: 2 }],
    suit: 'sun',
    totalAttack: 6,
    totalWard: 0,
    headline: 'STRIKE 6',
  };

  state.tableCards = [
    { card: createCard('moon', 4, 'r'), owner: 'rival', resonance: false },
    { card: createCard('sun', 5, 'p'), owner: 'player', resonance: false },
  ];

  state.fx = createEffects();
  spawnSuitBurst(state.fx, 704, 322, 'sun', 14);
  spawnFloatingText(state.fx, 278, 56, '-5', '#ef5b65', 28);
  state.hoverCardIndex = 0;

  return state;
}
