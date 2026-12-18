// Entrypoint for LANTERN ROW: A Duel of Embers.
// Handles ?shot= deterministic views, main animation loop, and accessibility status output.

import { GAME_HEIGHT, GAME_WIDTH } from './config.js';
import { createAudio } from './audio.js';
import { bindInput } from './input.js';
import { renderGame } from './render.js';
import { buildShotState } from './shots.js';
import { createGameState, updateGameState } from './state.js';

function readQueryParams() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seedRaw = Number(params.get('seed'));
  const seed = Number.isFinite(seedRaw) && seedRaw > 0 ? Math.floor(seedRaw) : 1;
  return { shot, seed };
}

function setupCanvasResolution(canvas, ctx) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = GAME_WIDTH * dpr;
  canvas.height = GAME_HEIGHT * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function init() {
  const canvas = document.getElementById('game');
  const statusEl = document.getElementById('status');
  const ctx = canvas.getContext('2d');
  const audio = createAudio();

  function announce(msg) {
    if (statusEl) statusEl.textContent = msg;
  }

  setupCanvasResolution(canvas, ctx);
  window.addEventListener('resize', () => setupCanvasResolution(canvas, ctx));

  const { shot, seed } = readQueryParams();
  const isShotMode = shot === 'title' || shot === 'table' || shot === 'win' || shot === 'lose';
  const state = isShotMode ? buildShotState(shot, seed) : createGameState(seed);

  if (!isShotMode) {
    bindInput(canvas, state, audio, announce);
  }

  window.__LANTERN_STATE__ = state;

  let lastTs = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
    lastTs = now;
    if (!isShotMode) {
      updateGameState(state, dt, audio);
    }
    renderGame(ctx, state, audio);
    if (!isShotMode) {
      requestAnimationFrame(frame);
    }
  }

  if (isShotMode) {
    renderGame(ctx, state, audio);
  } else {
    requestAnimationFrame(frame);
  }
}

init();
