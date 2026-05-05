/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Point {
  x: number;
  y: number;
}

export interface Platform {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'normal' | 'boost' | 'moving';
  dx?: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}

export interface GameState {
  player: {
    x: number;
    y: number;
    vy: number;
    vx: number;
    radius: number;
  };
  platforms: Platform[];
  particles: Particle[];
  score: number;
  highScore: number;
  gameOver: boolean;
  gameStarted: boolean;
  cameraY: number;
  difficulty: number;
}
