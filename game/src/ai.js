// Rival AI intent planning (telegraphed & counterable) and turn execution.

import { emberCapForTurn } from './rules.js';

function scorePlaySequence(cards, rival, player) {
  let total = 0;
  const seenSuits = new Set();
  for (const card of cards) {
    const res = seenSuits.has(card.suit);
    seenSuits.add(card.suit);
    if (card.suit === 'sun') {
      const dmg = card.value + (res ? 2 : 0);
      total += dmg * (player.wick <= dmg ? 2.4 : 1.15);
    } else if (card.suit === 'thorn') {
      const dmg = card.value + (player.ward > 0 ? 2 : 0) + (res ? 1 : 0);
      total += dmg * (player.wick <= dmg ? 2.4 : 1.2) + (res ? 1.5 : 0);
    } else if (card.suit === 'moon') {
      const needWard = rival.wick <= 10 ? 1.4 : 0.9;
      total += (card.value + (res ? 2 : 0)) * needWard;
    } else if (card.suit === 'tide') {
      total += Math.floor(card.value / 2) + 2.2 + (res ? 1.4 : 0);
    }
  }
  return total;
}

export function chooseRivalIntent(rival, player, turn) {
  const budget = emberCapForTurn(turn);
  rival.emberCap = budget;
  rival.ember = budget;

  const hand = rival.hand;
  let bestSeq = [];
  let bestScore = -1;

  for (let i = 0; i < hand.length; i += 1) {
    const c1 = hand[i];
    if (c1.cost > budget) continue;
    const singleScore = scorePlaySequence([c1], rival, player);
    if (singleScore > bestScore) {
      bestScore = singleScore;
      bestSeq = [c1];
    }
    const remBudget = budget - c1.cost + (c1.suit === 'tide' ? 1 : 0);
    for (let j = 0; j < hand.length; j += 1) {
      if (i === j) continue;
      const c2 = hand[j];
      if (c2.cost > remBudget) continue;
      const pairScore = scorePlaySequence([c1, c2], rival, player);
      if (pairScore > bestScore) {
        bestScore = pairScore;
        bestSeq = [c1, c2];
      }
    }
  }

  return buildIntentSummary(bestSeq);
}

export function buildIntentSummary(cards) {
  if (!cards.length) {
    return {
      cardUids: [],
      cards: [],
      suit: 'moon',
      totalAttack: 0,
      totalWard: 0,
      headline: 'HOLD & RECOVER',
    };
  }

  let totalAttack = 0;
  let totalWard = 0;
  const parts = [];
  const seen = new Set();

  for (const c of cards) {
    const res = seen.has(c.suit);
    seen.add(c.suit);
    if (c.suit === 'sun') {
      const dmg = c.value + (res ? 2 : 0);
      totalAttack += dmg;
      parts.push(`STRIKE ${dmg}`);
    } else if (c.suit === 'thorn') {
      const dmg = c.value + (res ? 1 : 0);
      totalAttack += dmg;
      parts.push(`LASH ${dmg}`);
    } else if (c.suit === 'moon') {
      const w = c.value + (res ? 2 : 0);
      totalWard += w;
      parts.push(`WARD ${w}`);
    } else if (c.suit === 'tide') {
      const splash = Math.floor(c.value / 2);
      totalAttack += splash;
      parts.push(splash > 0 ? `SURGE ${splash}` : 'SURGE');
    }
  }

  return {
    cardUids: cards.map((c) => c.uid),
    cards: cards.map((c) => ({ uid: c.uid, suit: c.suit, value: c.value, cost: c.cost })),
    suit: cards[0].suit,
    totalAttack,
    totalWard,
    headline: parts.join(' + '),
  };
}
