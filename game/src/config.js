// Core constants, palette, suit definitions, and layout geometry for LANTERN ROW.

export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;

export const MAX_WICK = 20;
export const MAX_HAND_SIZE = 5;
export const MAX_WARD = 16;
export const BASE_EMBER = 3;
export const MAX_EMBER_CAP = 5;

export const SUIT_ORDER = ['sun', 'moon', 'thorn', 'tide'];

export const SUITS = {
  sun: {
    id: 'sun',
    name: 'SUN',
    verb: 'STRIKE',
    color: '#e58f24',
    accent: '#ffd06b',
    dark: '#6e3b08',
    tint: '#fff3da',
    summary: 'Deal V dmg',
    resonanceText: '+2 bonus dmg',
  },
  moon: {
    id: 'moon',
    name: 'MOON',
    verb: 'WARD',
    color: '#3488d8',
    accent: '#9bd2ff',
    dark: '#143c69',
    tint: '#e7f4ff',
    summary: 'Gain V ward',
    resonanceText: '+2 bonus ward',
  },
  thorn: {
    id: 'thorn',
    name: 'THORN',
    verb: 'LASH',
    color: '#d63b4b',
    accent: '#ff96a1',
    dark: '#5e141d',
    tint: '#ffe9ec',
    summary: 'V dmg (+2 vs Ward)',
    resonanceText: '+1 dmg, +1 wick',
  },
  tide: {
    id: 'tide',
    name: 'TIDE',
    verb: 'SURGE',
    color: '#19a896',
    accent: '#7bf0df',
    dark: '#0a4a43',
    tint: '#e3fbf7',
    summary: 'Splash + Draw +1⚡',
    resonanceText: 'Draw +1 extra',
  },
};

export const PALETTE = {
  woodOuter: '#140c09',
  woodInner: '#281710',
  brass: '#cfa252',
  brassDim: '#7f6232',
  feltCenter: '#172b2f',
  feltEdge: '#0b1619',
  ivory: '#f8f1e1',
  ivoryEdge: '#d7c8ab',
  ink: '#1d1714',
  mutedInk: '#5a4e44',
  emberGlow: '#ff9b36',
  emberEmpty: '#3a2c22',
  wickFlame: '#ffbe4f',
  wickCore: '#fff3c4',
  panelBg: 'rgba(13, 21, 24, 0.88)',
  panelBorder: 'rgba(207, 162, 82, 0.5)',
  textLight: '#f6efe0',
  textMuted: '#b7ac99',
  danger: '#ef5b65',
  winGold: '#ffd36b',
  loseAsh: '#7c93aa',
};

export const LAYOUT = {
  rivalPanel: { x: 24, y: 18, w: 288, h: 122 },
  controlsPanel: { x: 968, y: 18, w: 288, h: 122 },
  rivalHandCenter: { x: 640, y: 66 },
  intentBanner: { x: 378, y: 132, w: 524, h: 40 },
  playerPanel: { x: 24, y: 204, w: 178, h: 238 },
  actionPanel: { x: 1078, y: 204, w: 178, h: 238 },
  arena: { x: 220, y: 186, w: 840, h: 256 },
  handCenter: { x: 640, y: 586 },
  cardWidth: 146,
  cardHeight: 206,
  miniCardWidth: 74,
  miniCardHeight: 104,
  endTurnBtn: { x: 1090, y: 216, w: 154, h: 58 },
  muteBtn: { x: 984, y: 94, w: 82, h: 32 },
  restartBtn: { x: 1076, y: 94, w: 86, h: 32 },
  helpBtn: { x: 1172, y: 94, w: 68, h: 32 },
  titlePlayBtn: { x: 500, y: 562, w: 280, h: 66 },
  endRematchBtn: { x: 500, y: 556, w: 280, h: 64 },
};
