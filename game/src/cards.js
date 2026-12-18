// Canvas 2D vector rendering for cards, ornate card backs, suit emblems, and Ember pips.

import { PALETTE, SUITS } from './config.js';

export function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function drawSuitIcon(ctx, suit, cx, cy, size, fillColor = null) {
  const info = SUITS[suit] || SUITS.sun;
  const color = fillColor || info.color;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;

  if (suit === 'sun') {
    const coreR = size * 0.44;
    ctx.beginPath();
    ctx.arc(0, 0, coreR, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 8; i += 1) {
      const a = (Math.PI * 2 * i) / 8;
      const r1 = size * 0.56;
      const r2 = size * 0.96;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a - 0.16) * r1, Math.sin(a - 0.16) * r1);
      ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
      ctx.lineTo(Math.cos(a + 0.16) * r1, Math.sin(a + 0.16) * r1);
      ctx.closePath();
      ctx.fill();
    }
  } else if (suit === 'moon') {
    const r = size * 0.82;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0.45, Math.PI * 2 - 0.45, false);
    ctx.arc(r * 0.46, -r * 0.08, r * 0.72, Math.PI * 2 - 0.68, 0.68, true);
    ctx.closePath();
    ctx.fill();
    // Companion 4-point star
    const sx = r * 0.45;
    const sy = -r * 0.2;
    const sr = size * 0.26;
    ctx.beginPath();
    ctx.moveTo(sx, sy - sr);
    ctx.lineTo(sx + sr * 0.3, sy - sr * 0.3);
    ctx.lineTo(sx + sr, sy);
    ctx.lineTo(sx + sr * 0.3, sy + sr * 0.3);
    ctx.lineTo(sx, sy + sr);
    ctx.lineTo(sx - sr * 0.3, sy + sr * 0.3);
    ctx.lineTo(sx - sr, sy);
    ctx.lineTo(sx - sr * 0.3, sy - sr * 0.3);
    ctx.closePath();
    ctx.fill();
  } else if (suit === 'thorn') {
    // 4-point jagged crimson briar diamond
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.96);
    ctx.lineTo(size * 0.26, -size * 0.28);
    ctx.lineTo(size * 0.9, 0);
    ctx.lineTo(size * 0.26, size * 0.28);
    ctx.lineTo(0, size * 0.96);
    ctx.lineTo(-size * 0.26, size * 0.28);
    ctx.lineTo(-size * 0.9, 0);
    ctx.lineTo(-size * 0.26, -size * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = Math.max(2, size * 0.14);
    ctx.beginPath();
    ctx.moveTo(-size * 0.56, -size * 0.56);
    ctx.lineTo(size * 0.56, size * 0.56);
    ctx.moveTo(size * 0.56, -size * 0.56);
    ctx.lineTo(-size * 0.56, size * 0.56);
    ctx.stroke();
  } else {
    // Double cresting teal waves
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(3, size * 0.22);
    for (const dy of [-size * 0.24, size * 0.28]) {
      ctx.beginPath();
      ctx.moveTo(-size * 0.78, dy + size * 0.1);
      ctx.bezierCurveTo(-size * 0.36, dy - size * 0.38, -size * 0.05, dy + size * 0.34, size * 0.36, dy - size * 0.22);
      ctx.quadraticCurveTo(size * 0.62, dy - size * 0.44, size * 0.78, dy - size * 0.04);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawEmberPips(ctx, cost, rightX, topY, scale = 1, affordable = true) {
  const r = 6.5 * scale;
  const step = 15 * scale;
  for (let i = 0; i < cost; i += 1) {
    const px = rightX - i * step;
    ctx.beginPath();
    ctx.arc(px, topY, r + 1.5 * scale, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.ink;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(px, topY, r, 0, Math.PI * 2);
    ctx.fillStyle = affordable ? PALETTE.emberGlow : '#9e5c4a';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(px - r * 0.25, topY - r * 0.25, r * 0.36, 0, Math.PI * 2);
    ctx.fillStyle = affordable ? '#ffe7a6' : '#d29f8f';
    ctx.fill();
  }
}

export function drawCardFace(ctx, card, x, y, w, h, options = {}) {
  const info = SUITS[card.suit] || SUITS.sun;
  const playable = options.playable !== false;
  const hovered = Boolean(options.hovered);
  const willResonate = Boolean(options.willResonate);
  const scale = w / 146;

  ctx.save();
  if (options.angle) {
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(options.angle);
    ctx.translate(-(x + w / 2), -(y + h / 2));
  }

  // Drop shadow
  ctx.shadowColor = hovered ? 'rgba(255, 200, 90, 0.55)' : 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = hovered ? 22 : 12;
  ctx.shadowOffsetY = hovered ? 10 : 6;

  roundRectPath(ctx, x, y, w, h, 12 * scale);
  ctx.fillStyle = PALETTE.ivory;
  ctx.fill();
  ctx.shadowColor = 'transparent';

  // Outer frame
  ctx.lineWidth = hovered ? 3.5 : 2.2;
  ctx.strokeStyle = hovered ? PALETTE.winGold : (willResonate && playable ? info.accent : info.color);
  ctx.stroke();

  // Inner parchment border
  roundRectPath(ctx, x + 5 * scale, y + 5 * scale, w - 10 * scale, h - 10 * scale, 8 * scale);
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = PALETTE.ivoryEdge;
  ctx.stroke();

  // Top-left large value
  ctx.fillStyle = info.dark;
  ctx.font = `900 ${Math.round(33 * scale)}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(String(card.value), x + 12 * scale, y + 10 * scale);

  // Top-right Ember cost pips
  drawEmberPips(ctx, card.cost, x + w - 16 * scale, y + 23 * scale, scale, playable);

  // Center medallion & large vector suit icon
  const medCx = x + w / 2;
  const medCy = y + h * 0.45;
  const medR = 38 * scale;
  ctx.beginPath();
  ctx.arc(medCx, medCy, medR, 0, Math.PI * 2);
  ctx.fillStyle = info.tint;
  ctx.fill();
  ctx.lineWidth = 2 * scale;
  ctx.strokeStyle = info.color;
  ctx.stroke();

  drawSuitIcon(ctx, card.suit, medCx, medCy, 28 * scale, info.color);

  // Bottom action banner
  const bandH = 50 * scale;
  const bandY = y + h - bandH - 5 * scale;
  roundRectPath(ctx, x + 5 * scale, bandY, w - 10 * scale, bandH, 7 * scale);
  ctx.fillStyle = info.color;
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 ${Math.round(14 * scale)}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
  ctx.fillText(info.name, medCx, bandY + 15 * scale);

  ctx.font = `800 ${Math.round((card.suit === 'tide' ? 13 : 15) * scale)}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
  const effectLabel = card.suit === 'tide'
    ? `SPLASH ${Math.floor(card.value / 2)} · +1 EMB`
    : `${info.verb} ${card.value}`;
  ctx.fillText(effectLabel, medCx, bandY + 34 * scale);

  // Resonance ready badge
  if (willResonate && playable) {
    const pillW = 104 * scale;
    const pillH = 20 * scale;
    const px = medCx - pillW / 2;
    const py = y - 10 * scale;
    roundRectPath(ctx, px, py, pillW, pillH, 10 * scale);
    ctx.fillStyle = info.dark;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = PALETTE.winGold;
    ctx.stroke();
    ctx.fillStyle = PALETTE.winGold;
    ctx.font = `800 ${Math.round(11 * scale)}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    ctx.fillText('RESONANCE', medCx, py + pillH / 2 + 0.5);
  }

  // Unaffordable veil
  if (!playable) {
    roundRectPath(ctx, x, y, w, h, 12 * scale);
    ctx.fillStyle = 'rgba(18, 18, 24, 0.44)';
    ctx.fill();
  }

  ctx.restore();
}

export function drawCardBack(ctx, x, y, w, h, angle = 0, highlighted = false) {
  const scale = w / 74;
  ctx.save();
  if (angle) {
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(angle);
    ctx.translate(-(x + w / 2), -(y + h / 2));
  }

  ctx.shadowColor = highlighted ? 'rgba(255, 130, 75, 0.55)' : 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = highlighted ? 14 : 8;
  ctx.shadowOffsetY = 4;

  roundRectPath(ctx, x, y, w, h, 8 * scale);
  ctx.fillStyle = '#381822';
  ctx.fill();
  ctx.shadowColor = 'transparent';

  ctx.lineWidth = highlighted ? 2.4 : 1.6;
  ctx.strokeStyle = highlighted ? PALETTE.emberGlow : PALETTE.brass;
  ctx.stroke();

  roundRectPath(ctx, x + 5 * scale, y + 5 * scale, w - 10 * scale, h - 10 * scale, 5 * scale);
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(207, 162, 82, 0.55)';
  ctx.stroke();

  // Center lantern diamond motif
  const cx = x + w / 2;
  const cy = y + h / 2;
  const r = 16 * scale;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx + r * 0.72, cy);
  ctx.lineTo(cx, cy + r);
  ctx.lineTo(cx - r * 0.72, cy);
  ctx.closePath();
  ctx.fillStyle = '#5a2535';
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 4.5 * scale, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.winGold;
  ctx.fill();

  ctx.restore();
}
