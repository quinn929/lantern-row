// Visual effects: card play arcs, floating combat popups, resonance rings, and victory confetti.

import { GAME_WIDTH, PALETTE, SUITS } from './config.js';

export function createEffects() {
  return {
    popups: [],
    rings: [],
    particles: [],
    playedAnims: [],
    shakeTime: 0,
    shakePower: 0,
    bannerFlash: null,
  };
}

export function spawnFloatingText(fx, x, y, text, color = PALETTE.winGold, size = 24) {
  fx.popups.push({
    x,
    y,
    vy: -42,
    text,
    color,
    size,
    age: 0,
    life: 1.25,
  });
}

export function spawnSuitBurst(fx, x, y, suit, count = 16) {
  const info = SUITS[suit] || SUITS.sun;
  fx.rings.push({
    x,
    y,
    r: 18,
    maxR: 118,
    color: info.accent,
    age: 0,
    life: 0.55,
  });
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count + (i % 3) * 0.14;
    const speed = 70 + (i % 5) * 32;
    fx.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 20,
      size: 3 + (i % 3) * 1.5,
      color: i % 2 === 0 ? info.accent : info.color,
      age: 0,
      life: 0.65 + (i % 4) * 0.12,
      gravity: 130,
      confetti: false,
    });
  }
}

export function spawnCelebration(fx, isWin) {
  const colors = isWin
    ? ['#ffd36b', '#ff9b36', '#7bf0df', '#9bd2ff', '#ff96a1']
    : ['#5b6f84', '#394654', '#8ba0b5', '#2a333d'];
  const count = isWin ? 54 : 28;
  for (let i = 0; i < count; i += 1) {
    const x = ((i + 0.5) / count) * GAME_WIDTH;
    const y = isWin ? 36 + ((i * 73) % 620) : 70 + ((i * 89) % 560);
    fx.particles.push({
      x,
      y,
      vx: ((i % 7) - 3) * 22,
      vy: isWin ? 38 + (i % 4) * 20 : 18 + (i % 3) * 14,
      size: isWin ? 6 + (i % 3) * 2 : 4 + (i % 2) * 2,
      color: colors[i % colors.length],
      age: 0,
      life: 3.4,
      gravity: isWin ? 14 : 8,
      confetti: isWin,
      rot: i * 0.7,
    });
  }
}

export function triggerShake(fx, power = 7, duration = 0.22) {
  fx.shakePower = Math.max(fx.shakePower, power);
  fx.shakeTime = Math.max(fx.shakeTime, duration);
}

export function showBannerFlash(fx, text, color = PALETTE.winGold) {
  fx.bannerFlash = {
    text,
    color,
    age: 0,
    life: 1.4,
  };
}

export function addCardPlayAnim(fx, card, fromX, fromY, toX, toY, fromBack = false) {
  fx.playedAnims.push({
    card,
    fromX,
    fromY,
    toX,
    toY,
    fromBack,
    age: 0,
    duration: 0.28,
  });
}

export function updateEffects(fx, dt) {
  if (fx.shakeTime > 0) {
    fx.shakeTime = Math.max(0, fx.shakeTime - dt);
    if (fx.shakeTime === 0) fx.shakePower = 0;
  }

  for (let i = fx.popups.length - 1; i >= 0; i -= 1) {
    const p = fx.popups[i];
    p.age += dt;
    p.y += p.vy * dt;
    p.vy *= 0.96;
    if (p.age >= p.life) fx.popups.splice(i, 1);
  }

  for (let i = fx.rings.length - 1; i >= 0; i -= 1) {
    const r = fx.rings[i];
    r.age += dt;
    if (r.age >= r.life) fx.rings.splice(i, 1);
  }

  for (let i = fx.particles.length - 1; i >= 0; i -= 1) {
    const pt = fx.particles[i];
    pt.age += dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += pt.gravity * dt;
    if (pt.confetti) {
      pt.rot += dt * 3.5;
      if (pt.y > 730) pt.y = -10;
    }
    if (pt.age >= pt.life) fx.particles.splice(i, 1);
  }

  for (let i = fx.playedAnims.length - 1; i >= 0; i -= 1) {
    const a = fx.playedAnims[i];
    a.age += dt;
    if (a.age >= a.duration) fx.playedAnims.splice(i, 1);
  }

  if (fx.bannerFlash) {
    fx.bannerFlash.age += dt;
    if (fx.bannerFlash.age >= fx.bannerFlash.life) {
      fx.bannerFlash = null;
    }
  }
}
