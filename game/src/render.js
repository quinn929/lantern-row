// Full Canvas 2D renderer: candlelit duel table, HUD, Rival intent, hand fan, title & end screens.

import { GAME_HEIGHT, GAME_WIDTH, LAYOUT, MAX_WICK, PALETTE, SUIT_ORDER, SUITS } from './config.js';
import { drawCardBack, drawCardFace, drawSuitIcon, roundRectPath } from './cards.js';
import { isResonancePlay } from './rules.js';
import { getHandCardRects } from './state.js';

function drawTableAtmosphere(ctx, elapsed) {
  ctx.fillStyle = PALETTE.woodOuter;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  roundRectPath(ctx, 12, 10, GAME_WIDTH - 24, GAME_HEIGHT - 20, 22);
  ctx.fillStyle = PALETTE.woodInner;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.brassDim;
  ctx.stroke();

  // Inner felt duel surface
  const grad = ctx.createRadialGradient(640, 340, 80, 640, 340, 660);
  grad.addColorStop(0, PALETTE.feltCenter);
  grad.addColorStop(1, PALETTE.feltEdge);
  roundRectPath(ctx, 20, 16, GAME_WIDTH - 40, GAME_HEIGHT - 32, 18);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.brass;
  ctx.stroke();

  // Warm pulsing corner lantern glow
  const flicker = 0.09 + Math.sin(elapsed * 3.2) * 0.02;
  for (const [lx, ly] of [[42, 42], [1238, 42], [42, 678], [1238, 678]]) {
    const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 150);
    glow.addColorStop(0, `rgba(255, 178, 72, ${flicker * 2.2})`);
    glow.addColorStop(1, 'rgba(255, 178, 72, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, ly, 150, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawLanternIcon(ctx, cx, cy, lit = true, elapsed = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  if (lit) {
    const pulse = 1 + Math.sin(elapsed * 6) * 0.08;
    ctx.beginPath();
    ctx.arc(0, -2, 16 * pulse, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 190, 79, 0.25)';
    ctx.fill();
  }
  ctx.strokeStyle = lit ? PALETTE.brass : '#5d6c7a';
  ctx.lineWidth = 2;
  roundRectPath(ctx, -9, -11, 18, 22, 4);
  ctx.fillStyle = lit ? '#2d1c10' : '#181e24';
  ctx.fill();
  ctx.stroke();

  if (lit) {
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.quadraticCurveTo(6, 0, 0, 7);
    ctx.quadraticCurveTo(-6, 0, 0, -8);
    ctx.fillStyle = PALETTE.wickFlame;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 2, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.wickCore;
    ctx.fill();
  }
  ctx.restore();
}

function drawPanelBox(ctx, box, border = PALETTE.panelBorder) {
  roundRectPath(ctx, box.x, box.y, box.w, box.h, 12);
  ctx.fillStyle = PALETTE.panelBg;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = border;
  ctx.stroke();
}

function drawWickBar(ctx, x, y, w, h, wick, fill) {
  roundRectPath(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = '#241b17';
  ctx.fill();
  const ratio = Math.max(0, Math.min(1, wick / MAX_WICK));
  if (ratio > 0) {
    roundRectPath(ctx, x, y, Math.max(h, w * ratio), h, h / 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.stroke();
}

function renderRivalPanel(ctx, state) {
  const b = LAYOUT.rivalPanel;
  drawPanelBox(ctx, b, 'rgba(232, 72, 85, 0.55)');
  drawLanternIcon(ctx, b.x + 28, b.y + 34, state.rival.wick > 0, state.elapsed);

  ctx.fillStyle = '#ff9ea6';
  ctx.font = '800 16px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('RIVAL', b.x + 50, b.y + 16);

  ctx.fillStyle = PALETTE.textLight;
  ctx.font = '900 32px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(`${state.rival.wick}`, b.x + 50, b.y + 36);
  ctx.fillStyle = PALETTE.textMuted;
  ctx.font = '700 16px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(`/ ${MAX_WICK} WICK`, b.x + 94, b.y + 49);

  drawWickBar(ctx, b.x + 16, b.y + 76, b.w - 32, 12, state.rival.wick, '#e25461');

  // Ward + Deck line
  ctx.font = '800 14px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillStyle = state.rival.ward > 0 ? SUITS.moon.accent : PALETTE.textMuted;
  ctx.fillText(`WARD ${state.rival.ward}`, b.x + 16, b.y + 96);

  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.textMuted;
  ctx.fillText(`HAND ${state.rival.hand.length} · DECK ${state.rival.deck.length}`, b.x + b.w - 16, b.y + 96);
}

function renderPlayerPanel(ctx, state) {
  const b = LAYOUT.playerPanel;
  drawPanelBox(ctx, b, 'rgba(255, 208, 107, 0.65)');
  drawLanternIcon(ctx, b.x + 30, b.y + 36, state.player.wick > 0, state.elapsed);

  ctx.fillStyle = PALETTE.winGold;
  ctx.font = '800 17px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('YOU', b.x + 52, b.y + 18);

  ctx.fillStyle = PALETTE.textLight;
  ctx.font = '900 34px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(`${state.player.wick}`, b.x + 52, b.y + 40);
  ctx.fillStyle = PALETTE.textMuted;
  ctx.font = '700 15px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(`/ ${MAX_WICK}`, b.x + 98, b.y + 54);

  drawWickBar(ctx, b.x + 16, b.y + 84, b.w - 32, 13, state.player.wick, '#f4a63a');

  // Ward pill
  roundRectPath(ctx, b.x + 16, b.y + 108, b.w - 32, 34, 8);
  ctx.fillStyle = state.player.ward > 0 ? 'rgba(52, 136, 216, 0.28)' : 'rgba(255,255,255,0.05)';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = state.player.ward > 0 ? SUITS.moon.accent : 'rgba(255,255,255,0.14)';
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = state.player.ward > 0 ? SUITS.moon.accent : PALETTE.textMuted;
  ctx.font = '800 16px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(`WARD ${state.player.ward}`, b.x + b.w / 2, b.y + 125);

  // Ember crystals
  ctx.fillStyle = PALETTE.emberGlow;
  ctx.font = '800 15px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(`EMBER ${state.player.ember} / ${state.player.emberCap}`, b.x + b.w / 2, b.y + 164);

  const cap = Math.max(state.player.emberCap, state.player.ember);
  const orbStep = 24;
  const startX = b.x + b.w / 2 - ((cap - 1) * orbStep) / 2;
  for (let i = 0; i < cap; i += 1) {
    const ox = startX + i * orbStep;
    const oy = b.y + 196;
    const lit = i < state.player.ember;
    ctx.beginPath();
    ctx.arc(ox, oy, 9, 0, Math.PI * 2);
    ctx.fillStyle = lit ? PALETTE.emberGlow : PALETTE.emberEmpty;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = lit ? '#ffe6a3' : '#6b5340';
    ctx.stroke();
  }
}

function renderControlsPanel(ctx, state, muted) {
  const b = LAYOUT.controlsPanel;
  drawPanelBox(ctx, b);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = PALETTE.winGold;
  ctx.font = '900 24px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(`TURN ${state.turn}`, b.x + 18, b.y + 16);

  ctx.textAlign = 'right';
  ctx.fillStyle = state.phase === 'player' ? '#9cffc9' : '#ffb899';
  ctx.font = '800 15px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(state.phase === 'player' ? 'YOUR TURN' : 'RIVAL TURN', b.x + b.w - 18, b.y + 22);

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.textMuted;
  ctx.font = '600 14px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(`Deck ${state.player.deck.length} · Discard ${state.player.discard.length}`, b.x + 18, b.y + 52);

  const buttons = [
    { rect: LAYOUT.muteBtn, id: 'mute', label: muted ? 'MUTED' : 'SFX ON' },
    { rect: LAYOUT.restartBtn, id: 'restart', label: 'NEW [R]' },
    { rect: LAYOUT.helpBtn, id: 'help', label: 'RULES' },
  ];
  for (const btn of buttons) {
    const hover = state.hoverButton === btn.id;
    roundRectPath(ctx, btn.rect.x, btn.rect.y, btn.rect.w, btn.rect.h, 7);
    ctx.fillStyle = hover ? 'rgba(207, 162, 82, 0.28)' : 'rgba(255,255,255,0.08)';
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = hover ? PALETTE.winGold : PALETTE.brassDim;
    ctx.stroke();
    ctx.fillStyle = PALETTE.textLight;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 13px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(btn.label, btn.rect.x + btn.rect.w / 2, btn.rect.y + btn.rect.h / 2);
  }
}

function renderRivalHandAndIntent(ctx, state) {
  const count = state.rival.hand.length;
  const w = LAYOUT.miniCardWidth;
  const h = LAYOUT.miniCardHeight;
  const gap = 82;
  const startX = LAYOUT.rivalHandCenter.x - ((count - 1) * gap) / 2;
  const plannedUids = new Set(state.rivalIntent?.cardUids ?? []);

  for (let i = 0; i < count; i += 1) {
    const card = state.rival.hand[i];
    const cx = startX + i * gap;
    const norm = count > 1 ? (i / (count - 1)) * 2 - 1 : 0;
    const cy = LAYOUT.rivalHandCenter.y - Math.abs(norm) * 4;
    drawCardBack(ctx, cx - w / 2, cy - h / 2, w, h, norm * 0.04, plannedUids.has(card.uid));
  }

  // Prominent Rival Intent Banner
  const ib = LAYOUT.intentBanner;
  const intent = state.rivalIntent;
  const suitInfo = SUITS[intent?.suit || 'sun'];
  roundRectPath(ctx, ib.x, ib.y, ib.w, ib.h, 20);
  ctx.fillStyle = 'rgba(29, 13, 16, 0.92)';
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = suitInfo.color;
  ctx.stroke();

  if (intent) {
    drawSuitIcon(ctx, intent.suit, ib.x + 28, ib.y + ib.h / 2, 12, suitInfo.accent);
    ctx.fillStyle = '#ffd9be';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 17px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(`RIVAL INTENT · ${intent.headline}`, ib.x + ib.w / 2 + 8, ib.y + ib.h / 2);
  }
}

function renderActionPanel(ctx, state) {
  const b = LAYOUT.actionPanel;
  drawPanelBox(ctx, b);

  // Big END TURN button
  const eb = LAYOUT.endTurnBtn;
  const enabled = state.phase === 'player' && !state.paused;
  const hover = state.hoverButton === 'endTurn' && enabled;
  roundRectPath(ctx, eb.x, eb.y, eb.w, eb.h, 10);
  ctx.fillStyle = !enabled ? '#35312e' : (hover ? '#d9483b' : '#b2342b');
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = hover ? PALETTE.winGold : PALETTE.brass;
  ctx.stroke();
  ctx.fillStyle = enabled ? '#ffffff' : '#968f88';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 17px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText('END TURN', eb.x + eb.w / 2, eb.y + 22);
  ctx.font = '700 12px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillStyle = enabled ? '#ffe3c7' : '#78716b';
  ctx.fillText('[E] or [ENTER]', eb.x + eb.w / 2, eb.y + 42);

  // Compact Suit Legend
  ctx.textAlign = 'left';
  ctx.font = '700 13px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  SUIT_ORDER.forEach((sid, idx) => {
    const info = SUITS[sid];
    const rowY = b.y + 92 + idx * 34;
    drawSuitIcon(ctx, sid, b.x + 26, rowY + 6, 9, info.accent);
    ctx.fillStyle = info.accent;
    ctx.fillText(`${info.name} · ${info.verb}`, b.x + 44, rowY + 6);
  });
}

function renderArena(ctx, state) {
  const a = LAYOUT.arena;
  roundRectPath(ctx, a.x, a.y, a.w, a.h, 16);
  ctx.fillStyle = 'rgba(10, 20, 23, 0.56)';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(207, 162, 82, 0.35)';
  ctx.stroke();

  // Resonance attunement strip
  const suits = state.player.suitsPlayedThisTurn;
  const lastSuit = suits.length ? suits[suits.length - 1] : null;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (state.fx.bannerFlash) {
    const bf = state.fx.bannerFlash;
    const alpha = Math.min(1, 1.3 - bf.age / bf.life);
    ctx.fillStyle = bf.color;
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.font = '900 18px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(bf.text, a.x + a.w / 2, a.y + 24);
    ctx.globalAlpha = 1;
  } else if (lastSuit) {
    const info = SUITS[lastSuit];
    ctx.fillStyle = info.accent;
    ctx.font = '800 15px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(`ATTUNED: ${info.name} — Play another ${info.name} for RESONANCE (${info.resonanceText})`, a.x + a.w / 2, a.y + 24);
  } else {
    ctx.fillStyle = PALETTE.textMuted;
    ctx.font = '700 15px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText('Play cards to strike, ward, or build same-suit RESONANCE combos', a.x + a.w / 2, a.y + 24);
  }

  // Cards played on the table
  const played = state.tableCards;
  const cardW = 108;
  const cardH = 152;
  const gap = 128;
  const startX = a.x + a.w / 2 - ((played.length - 1) * gap) / 2;
  played.forEach((entry, idx) => {
    const cx = startX + idx * gap;
    const cy = a.y + 136;
    drawCardFace(ctx, entry.card, cx - cardW / 2, cy - cardH / 2, cardW, cardH, {
      playable: true,
      willResonate: false,
    });
    ctx.fillStyle = entry.owner === 'rival' ? '#ff9ea6' : PALETTE.winGold;
    ctx.font = '800 12px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(entry.owner === 'rival' ? 'RIVAL PLAYED' : (entry.resonance ? 'RESONANCE!' : 'YOU PLAYED'), cx, cy + cardH / 2 + 16);
  });

  if (played.length === 0) {
    ctx.fillStyle = 'rgba(246, 239, 224, 0.25)';
    ctx.font = '700 18px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText('PLAYED CARDS APPEAR HERE', a.x + a.w / 2, a.y + a.h / 2 + 10);
  }
}

function renderPlayerHand(ctx, state) {
  const hand = state.player.hand;
  const rects = getHandCardRects(hand.length);
  for (let i = 0; i < hand.length; i += 1) {
    if (i === state.hoverCardIndex) continue;
    const card = hand[i];
    const r = rects[i];
    const playable = state.phase === 'player' && card.cost <= state.player.ember;
    drawCardFace(ctx, card, r.x, r.y, r.w, r.h, {
      playable,
      hovered: false,
      angle: r.angle,
      willResonate: isResonancePlay(state.player, card.suit),
    });
  }
  if (state.hoverCardIndex >= 0 && state.hoverCardIndex < hand.length) {
    const i = state.hoverCardIndex;
    const card = hand[i];
    const r = rects[i];
    const playable = state.phase === 'player' && card.cost <= state.player.ember;
    drawCardFace(ctx, card, r.x, r.y - 20, r.w, r.h, {
      playable,
      hovered: true,
      angle: 0,
      willResonate: isResonancePlay(state.player, card.suit),
    });
  }
}

function renderEffects(ctx, fx) {
  for (const a of fx.playedAnims) {
    const t = Math.min(1, a.age / a.duration);
    const ease = 1 - (1 - t) * (1 - t);
    const x = a.fromX + (a.toX - a.fromX) * ease;
    const y = a.fromY + (a.toY - a.fromY) * ease;
    drawCardFace(ctx, a.card, x - 54, y - 76, 108, 152, { playable: true });
  }
  for (const r of fx.rings) {
    const t = r.age / r.life;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - t);
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.r + (r.maxR - r.r) * t, 0, Math.PI * 2);
    ctx.lineWidth = 4 * (1 - t) + 1;
    ctx.strokeStyle = r.color;
    ctx.stroke();
    ctx.restore();
  }
  for (const pt of fx.particles) {
    const alpha = Math.max(0, 1 - pt.age / pt.life);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(pt.x, pt.y);
    if (pt.confetti) {
      ctx.rotate(pt.rot || 0);
      ctx.fillStyle = pt.color;
      ctx.fillRect(-pt.size, -pt.size * 0.5, pt.size * 2, pt.size);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, pt.size, 0, Math.PI * 2);
      ctx.fillStyle = pt.color;
      ctx.fill();
    }
    ctx.restore();
  }
  for (const p of fx.popups) {
    const alpha = Math.max(0, 1 - Math.pow(p.age / p.life, 1.5));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `900 ${p.size}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(10, 8, 8, 0.9)';
    ctx.strokeText(p.text, p.x, p.y);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y);
    ctx.restore();
  }
}

function renderTitleScreen(ctx, state) {
  drawTableAtmosphere(ctx, state.elapsed);

  // Decorative fan of 4 original suit cards flanking the title panel
  const showcase = [
    { suit: 'sun', value: 7, cost: 3, x: 74, y: 186, angle: -0.14 },
    { suit: 'moon', value: 6, cost: 2, x: 182, y: 294, angle: 0.06 },
    { suit: 'thorn', value: 5, cost: 2, x: 966, y: 294, angle: -0.06 },
    { suit: 'tide', value: 4, cost: 2, x: 1074, y: 186, angle: 0.14 },
  ];
  for (const s of showcase) {
    drawCardFace(ctx, s, s.x, s.y, 136, 192, { playable: true, angle: s.angle });
  }

  // Central Title Banner
  drawPanelBox(ctx, { x: 356, y: 88, w: 568, h: 436 }, PALETTE.brass);
  drawLanternIcon(ctx, 640, 144, true, state.elapsed);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.winGold;
  ctx.font = '900 52px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText('LANTERN ROW', 640, 214);

  ctx.fillStyle = '#e7dac2';
  ctx.font = '700 20px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText('A DUEL OF EMBERS', 640, 256);

  // 4-Suit Mini Guide
  const rows = [
    ['sun', 'SUN · STRIKE', 'Deal value damage (+2 on Resonance)'],
    ['moon', 'MOON · WARD', 'Gain shield blocking hits (+2 on Resonance)'],
    ['thorn', 'THORN · LASH', 'Deal damage, +2 vs Ward (+1 dmg & +1 heal Res.)'],
    ['tide', 'TIDE · SURGE', 'Splash dmg, +1 Ember & Draw 1 (Draw 2 Res.)'],
  ];
  rows.forEach(([suit, title, desc], idx) => {
    const ry = 310 + idx * 44;
    const info = SUITS[suit];
    drawSuitIcon(ctx, suit, 392, ry, 12, info.accent);
    ctx.textAlign = 'left';
    ctx.fillStyle = info.accent;
    ctx.font = '800 15px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(title, 418, ry - 7);
    ctx.fillStyle = PALETTE.textLight;
    ctx.font = '600 14px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(desc, 418, ry + 11);
  });

  // Play Button
  const pb = LAYOUT.titlePlayBtn;
  const hover = state.hoverButton === 'titlePlay';
  roundRectPath(ctx, pb.x, pb.y, pb.w, pb.h, 14);
  ctx.fillStyle = hover ? '#e59a2d' : '#c77a19';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = PALETTE.winGold;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#18100a';
  ctx.font = '900 24px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText('PLAY DUEL', pb.x + pb.w / 2, pb.y + 25);
  ctx.font = '700 13px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText('CLICK OR PRESS ENTER', pb.x + pb.w / 2, pb.y + 49);
}

function renderEndScreen(ctx, state, isWin) {
  drawTableAtmosphere(ctx, state.elapsed);
  renderEffects(ctx, state.fx);

  const box = { x: 320, y: 108, w: 640, h: 416 };
  drawPanelBox(ctx, box, isWin ? PALETTE.winGold : PALETTE.loseAsh);

  drawLanternIcon(ctx, 560, 162, isWin, state.elapsed);
  drawLanternIcon(ctx, 720, 162, !isWin, state.elapsed);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 12px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillStyle = isWin ? PALETTE.winGold : PALETTE.textMuted;
  ctx.fillText('YOU', 560, 190);
  ctx.fillStyle = !isWin ? '#ff9ea6' : PALETTE.textMuted;
  ctx.fillText('RIVAL', 720, 190);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = isWin ? PALETTE.winGold : '#b8c8d8';
  ctx.font = '900 58px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(isWin ? 'VICTORY' : 'DEFEAT', 640, 248);

  ctx.fillStyle = PALETTE.textLight;
  ctx.font = '700 20px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(
    isWin ? 'Rival lantern extinguished! Your flame endures.' : 'Your wick burned out before the Rival fell.',
    640,
    296,
  );

  // Match summary grid
  const stats = [
    ['TURNS', `${state.turn}`],
    ['DAMAGE DEALT', `${state.stats.damageDealt}`],
    ['RESONANCES', `${state.stats.resonances}`],
    [isWin ? 'WICK LEFT' : 'RIVAL WICK', isWin ? `${state.player.wick} / 20` : `${state.rival.wick} / 20`],
  ];
  stats.forEach(([label, val], idx) => {
    const sx = 374 + idx * 144;
    const sy = 356;
    roundRectPath(ctx, sx, sy, 130, 110, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = isWin ? 'rgba(255, 211, 107, 0.45)' : 'rgba(124, 147, 170, 0.4)';
    ctx.stroke();

    ctx.fillStyle = PALETTE.textMuted;
    ctx.font = '800 13px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(label, sx + 65, sy + 32);

    ctx.fillStyle = isWin ? PALETTE.winGold : '#e3ecf5';
    ctx.font = '900 30px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(val, sx + 65, sy + 72);
  });

  // Rematch Button
  const rb = LAYOUT.endRematchBtn;
  const hover = state.hoverButton === 'endRematch';
  roundRectPath(ctx, rb.x, rb.y, rb.w, rb.h, 14);
  ctx.fillStyle = isWin ? (hover ? '#e89d2f' : '#c77a19') : (hover ? '#4a6580' : '#32465a');
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = isWin ? PALETTE.winGold : '#9ab4cc';
  ctx.stroke();
  ctx.fillStyle = isWin ? '#18100a' : '#f4f8fc';
  ctx.font = '900 22px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(isWin ? 'PLAY AGAIN' : 'TRY AGAIN', rb.x + rb.w / 2, rb.y + 24);
  ctx.font = '700 13px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText('CLICK OR PRESS ENTER / R', rb.x + rb.w / 2, rb.y + 47);
}

function renderPauseOverlay(ctx) {
  ctx.fillStyle = 'rgba(8, 10, 12, 0.72)';
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  drawPanelBox(ctx, { x: 400, y: 190, w: 480, h: 310 }, PALETTE.winGold);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.winGold;
  ctx.font = '900 32px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText('DUEL PAUSED · RULES', 640, 236);

  ctx.fillStyle = PALETTE.textLight;
  ctx.font = '600 16px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText('• Play cards with Ember (1–3 cost). 2nd same suit = RESONANCE!', 640, 290);
  ctx.fillText('• Sun = Strike | Moon = Ward | Thorn = Lash | Tide = Surge', 640, 326);
  ctx.fillText('• Read RIVAL INTENT above the table and counter it!', 640, 362);
  ctx.fillText('• Keys: [1-5] Play Card  [E/Enter] End Turn  [R] Restart  [M] Mute', 640, 398);

  ctx.fillStyle = PALETTE.winGold;
  ctx.font = '800 18px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText('Click anywhere or press ESC to resume', 640, 456);
}

export function renderGame(ctx, state, audio) {
  ctx.save();
  if (state.fx.shakeTime > 0) {
    const sx = Math.sin(state.elapsed * 55) * state.fx.shakePower;
    const sy = Math.cos(state.elapsed * 48) * state.fx.shakePower * 0.6;
    ctx.translate(sx, sy);
  }

  if (state.screen === 'title') {
    renderTitleScreen(ctx, state);
  } else if (state.screen === 'win') {
    renderEndScreen(ctx, state, true);
  } else if (state.screen === 'lose') {
    renderEndScreen(ctx, state, false);
  } else {
    drawTableAtmosphere(ctx, state.elapsed);
    renderRivalPanel(ctx, state);
    renderControlsPanel(ctx, state, audio?.isMuted());
    renderRivalHandAndIntent(ctx, state);
    renderPlayerPanel(ctx, state);
    renderActionPanel(ctx, state);
    renderArena(ctx, state);
    renderPlayerHand(ctx, state);
    renderEffects(ctx, state.fx);
    if (state.paused) renderPauseOverlay(ctx);
  }
  ctx.restore();
}
