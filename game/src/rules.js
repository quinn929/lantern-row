// Card effect resolution, Ward absorption, Ember cap, and Resonance combo rules.

import { BASE_EMBER, MAX_EMBER_CAP, MAX_WARD, MAX_WICK, SUITS } from './config.js';
import { drawFromPile } from './deck.js';

export function emberCapForTurn(turn) {
  if (turn >= 7) return MAX_EMBER_CAP;
  if (turn >= 4) return BASE_EMBER + 1;
  return BASE_EMBER;
}

export function applyDamage(target, rawDamage) {
  const amount = Math.max(0, rawDamage);
  const blocked = Math.min(target.ward, amount);
  target.ward -= blocked;
  const hull = amount - blocked;
  target.wick = Math.max(0, target.wick - hull);
  return { total: amount, blocked, hull };
}

export function applyWard(fighter, amount) {
  const before = fighter.ward;
  fighter.ward = Math.min(MAX_WARD, fighter.ward + amount);
  return fighter.ward - before;
}

export function applyHeal(fighter, amount) {
  const before = fighter.wick;
  fighter.wick = Math.min(MAX_WICK, fighter.wick + amount);
  return fighter.wick - before;
}

export function isResonancePlay(actor, suit) {
  return actor.suitsPlayedThisTurn.includes(suit);
}

export function resolveCardEffect(actor, opponent, card, rng) {
  const resonance = isResonancePlay(actor, card.suit);
  actor.suitsPlayedThisTurn.push(card.suit);

  const outcome = {
    suit: card.suit,
    value: card.value,
    resonance,
    damageDealt: 0,
    wardBlocked: 0,
    wardGained: 0,
    healed: 0,
    drawn: [],
    emberGained: 0,
    summary: '',
  };

  if (card.suit === 'sun') {
    const dmg = card.value + (resonance ? 2 : 0);
    const hit = applyDamage(opponent, dmg);
    outcome.damageDealt = hit.hull;
    outcome.wardBlocked = hit.blocked;
    outcome.summary = resonance ? `SUN RESONANCE · ${dmg} DMG` : `STRIKE · ${dmg} DMG`;
  } else if (card.suit === 'moon') {
    const ward = card.value + (resonance ? 2 : 0);
    outcome.wardGained = applyWard(actor, ward);
    outcome.summary = resonance ? `MOON RESONANCE · +${ward} WARD` : `WARD · +${ward} SHIELD`;
  } else if (card.suit === 'thorn') {
    const pierceBonus = opponent.ward > 0 ? 2 : 0;
    const resBonus = resonance ? 1 : 0;
    const dmg = card.value + pierceBonus + resBonus;
    const hit = applyDamage(opponent, dmg);
    outcome.damageDealt = hit.hull;
    outcome.wardBlocked = hit.blocked;
    if (resonance) {
      outcome.healed = applyHeal(actor, 1);
    }
    outcome.summary = resonance ? `THORN RESONANCE · ${dmg} DMG +1 WICK` : `LASH · ${dmg} DMG`;
  } else if (card.suit === 'tide') {
    const splash = Math.floor(card.value / 2);
    if (splash > 0) {
      const hit = applyDamage(opponent, splash);
      outcome.damageDealt = hit.hull;
      outcome.wardBlocked = hit.blocked;
    }
    actor.ember = Math.min(9, actor.ember + 1);
    outcome.emberGained = 1;
    const drawCount = resonance ? 2 : 1;
    outcome.drawn = drawFromPile(actor, drawCount, rng);
    outcome.summary = resonance ? `TIDE RESONANCE · DRAW 2, +1 EMBER` : `SURGE · DRAW 1, +1 EMBER`;
  }

  return outcome;
}

export function describeSuitHint(suit) {
  const s = SUITS[suit];
  return `${s.name}: ${s.summary} (Resonance: ${s.resonanceText})`;
}
