// 32-card deck construction, deterministic shuffling, and hand draw helpers.

import { SUIT_ORDER, SUITS } from './config.js';

export function cardCostForValue(value) {
  if (value <= 3) return 1;
  if (value <= 6) return 2;
  return 3;
}

export function createCard(suit, value, ownerTag = 'p') {
  const info = SUITS[suit];
  return {
    uid: `${ownerTag}-${suit}-${value}`,
    suit,
    value,
    cost: cardCostForValue(value),
    label: `${info.verb} ${value}`,
  };
}

export function createFullDeck(ownerTag = 'p') {
  const cards = [];
  for (const suit of SUIT_ORDER) {
    for (let value = 1; value <= 8; value += 1) {
      cards.push(createCard(suit, value, ownerTag));
    }
  }
  return cards;
}

export function shuffleCards(cards, rng) {
  const arr = [...cards];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng.next() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function drawFromPile(fighter, count, rng) {
  const drawn = [];
  for (let i = 0; i < count; i += 1) {
    if (fighter.deck.length === 0) {
      if (fighter.discard.length === 0) break;
      fighter.deck = shuffleCards(fighter.discard, rng);
      fighter.discard = [];
    }
    const card = fighter.deck.pop();
    if (card) {
      fighter.hand.push(card);
      drawn.push(card);
    }
  }
  return drawn;
}
