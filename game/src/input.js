// Pointer hit-testing and keyboard shortcuts for LANTERN ROW.

import { GAME_HEIGHT, GAME_WIDTH, LAYOUT } from './config.js';
import { endPlayerTurn, getHandCardRects, playPlayerCard, startNewMatch } from './state.js';

function hitRect(px, py, rect) {
  return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}

function toLogicalCoords(canvas, clientX, clientY) {
  const box = canvas.getBoundingClientRect();
  if (!box.width || !box.height) return { x: 0, y: 0 };
  return {
    x: ((clientX - box.left) / box.width) * GAME_WIDTH,
    y: ((clientY - box.top) / box.height) * GAME_HEIGHT,
  };
}

function findHoveredCard(px, py, handLength) {
  const rects = getHandCardRects(handLength);
  for (let i = rects.length - 1; i >= 0; i -= 1) {
    const r = rects[i];
    if (px >= r.x && px <= r.x + r.w && py >= r.y - 24 && py <= r.y + r.h) {
      return i;
    }
  }
  return -1;
}

function detectHoverButton(state, px, py) {
  if (state.screen === 'title') {
    return hitRect(px, py, LAYOUT.titlePlayBtn) ? 'titlePlay' : null;
  }
  if (state.screen === 'win' || state.screen === 'lose') {
    return hitRect(px, py, LAYOUT.endRematchBtn) ? 'endRematch' : null;
  }
  if (hitRect(px, py, LAYOUT.endTurnBtn)) return 'endTurn';
  if (hitRect(px, py, LAYOUT.muteBtn)) return 'mute';
  if (hitRect(px, py, LAYOUT.restartBtn)) return 'restart';
  if (hitRect(px, py, LAYOUT.helpBtn)) return 'help';
  return null;
}

export function bindInput(canvas, state, audio, announce) {
  function handleMove(event) {
    const { x, y } = toLogicalCoords(canvas, event.clientX, event.clientY);
    state.hoverButton = detectHoverButton(state, x, y);
    if (state.screen === 'table' && !state.paused && state.phase === 'player') {
      state.hoverCardIndex = findHoveredCard(x, y, state.player.hand.length);
    } else {
      state.hoverCardIndex = -1;
    }
    const interactive = state.hoverButton !== null || state.hoverCardIndex !== -1;
    canvas.style.cursor = interactive ? 'pointer' : 'default';
  }

  function handleClick(event) {
    const { x, y } = toLogicalCoords(canvas, event.clientX, event.clientY);
    if (state.screen === 'title') {
      if (hitRect(x, y, LAYOUT.titlePlayBtn)) {
        startNewMatch(state, audio);
        announce(state.lastStatusLine);
      }
      return;
    }
    if (state.screen === 'win' || state.screen === 'lose') {
      if (hitRect(x, y, LAYOUT.endRematchBtn)) {
        startNewMatch(state, audio);
        announce(state.lastStatusLine);
      }
      return;
    }
    if (state.paused) {
      state.paused = false;
      announce('Resumed duel.');
      return;
    }
    if (hitRect(x, y, LAYOUT.muteBtn)) {
      const m = audio.toggleMute();
      announce(m ? 'Sound muted.' : 'Sound enabled.');
      return;
    }
    if (hitRect(x, y, LAYOUT.restartBtn)) {
      startNewMatch(state, audio);
      announce(state.lastStatusLine);
      return;
    }
    if (hitRect(x, y, LAYOUT.helpBtn)) {
      state.paused = !state.paused;
      announce(state.paused ? 'Duel paused.' : 'Duel resumed.');
      return;
    }
    if (state.phase === 'player' && hitRect(x, y, LAYOUT.endTurnBtn)) {
      endPlayerTurn(state, audio);
      announce(state.lastStatusLine);
      return;
    }
    if (state.phase === 'player') {
      const cardIdx = findHoveredCard(x, y, state.player.hand.length);
      if (cardIdx !== -1 && playPlayerCard(state, cardIdx, audio)) {
        state.hoverCardIndex = -1;
        announce(state.lastStatusLine);
      }
    }
  }

  function handleKeyDown(event) {
    const key = event.key.toLowerCase();
    if (key === 'm') {
      const m = audio.toggleMute();
      announce(m ? 'Sound muted.' : 'Sound enabled.');
      return;
    }
    if (key === 'r' && state.screen !== 'title') {
      startNewMatch(state, audio);
      announce(state.lastStatusLine);
      return;
    }
    if (key === 'escape' && state.screen === 'table') {
      state.paused = !state.paused;
      announce(state.paused ? 'Duel paused.' : 'Duel resumed.');
      return;
    }
    if (key === 'enter' || key === ' ') {
      if (state.screen === 'title' || state.screen === 'win' || state.screen === 'lose') {
        event.preventDefault();
        startNewMatch(state, audio);
        announce(state.lastStatusLine);
        return;
      }
    }
    if (state.screen === 'table' && !state.paused && state.phase === 'player') {
      if (key === 'e' || key === 'enter') {
        event.preventDefault();
        endPlayerTurn(state, audio);
        announce(state.lastStatusLine);
        return;
      }
      const num = Number(key);
      if (Number.isInteger(num) && num >= 1 && num <= 9) {
        if (playPlayerCard(state, num - 1, audio)) {
          announce(state.lastStatusLine);
        }
      }
    }
  }

  canvas.addEventListener('pointermove', handleMove);
  canvas.addEventListener('pointerdown', handleClick);
  window.addEventListener('keydown', handleKeyDown);

  return () => {
    canvas.removeEventListener('pointermove', handleMove);
    canvas.removeEventListener('pointerdown', handleClick);
    window.removeEventListener('keydown', handleKeyDown);
  };
}
