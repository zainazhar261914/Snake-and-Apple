/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { 
  CANVAS_WIDTH, 
  CANVAS_HEIGHT, 
  GRAVITY, 
  JUMP_FORCE, 
  PLAYER_SPEED, 
  MAX_VX, 
  PLATFORM_WIDTH, 
  PLATFORM_HEIGHT, 
  PLATFORM_SPACING,
  COLORS 
} from '../constants';
import { GameState, Platform, Particle } from '../types';

interface GameCanvasProps {
  onGameOver: (score: number) => void;
  onScoreUpdate: (score: number) => void;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ onGameOver, onScoreUpdate }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(NaN);
  const stateRef = useRef<GameState>({
    player: {
      x: CANVAS_WIDTH / 2,
      y: CANVAS_HEIGHT - 100,
      vy: JUMP_FORCE,
      vx: 0,
      radius: 10,
    },
    platforms: [],
    particles: [],
    score: 0,
    highScore: 0,
    gameOver: false,
    gameStarted: false,
    cameraY: 0,
    difficulty: 1,
  });

  const mouseX = useRef(CANVAS_WIDTH / 2);

  const initPlatforms = () => {
    const platforms: Platform[] = [];
    // Initial starting platform
    platforms.push({
      id: 'start',
      x: CANVAS_WIDTH / 2 - PLATFORM_WIDTH / 2,
      y: CANVAS_HEIGHT - 50,
      width: PLATFORM_WIDTH,
      height: PLATFORM_HEIGHT,
      type: 'normal',
    });

    for (let i = 1; i < 15; i++) {
        platforms.push(generatePlatform(CANVAS_HEIGHT - 50 - i * PLATFORM_SPACING));
    }
    stateRef.current.platforms = platforms;
  };

  const generatePlatform = (y: number): Platform => {
    const typeRand = Math.random();
    let type: Platform['type'] = 'normal';
    if (typeRand > 0.9) type = 'boost';
    else if (typeRand > 0.7) type = 'moving';

    return {
      id: Math.random().toString(36).substr(2, 9),
      x: Math.random() * (CANVAS_WIDTH - PLATFORM_WIDTH),
      y,
      width: PLATFORM_WIDTH,
      height: PLATFORM_HEIGHT,
      type,
      dx: type === 'moving' ? (Math.random() - 0.5) * 4 : 0,
    };
  };

  const spawnParticles = (x: number, y: number, color: string, count = 10) => {
    for (let i = 0; i < count; i++) {
      stateRef.current.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 6,
        vy: (Math.random() - 0.5) * 6,
        life: 1.0,
        color,
        size: Math.random() * 3 + 1,
      });
    }
  };

  const update = () => {
    const state = stateRef.current;
    if (state.gameOver || !state.gameStarted) return;

    const { player, platforms, particles } = state;

    // Player horizontal movement
    const targetX = mouseX.current;
    const dx = targetX - player.x;
    player.vx += dx * PLAYER_SPEED * 0.1;
    player.vx *= 0.85; // Friction
    if (Math.abs(player.vx) > MAX_VX) player.vx = Math.sign(player.vx) * MAX_VX;
    player.x += player.vx;

    // Bounds checking
    if (player.x < player.radius) {
      player.x = player.radius;
      player.vx *= -0.5;
    }
    if (player.x > CANVAS_WIDTH - player.radius) {
      player.x = CANVAS_WIDTH - player.radius;
      player.vx *= -0.5;
    }

    // Player vertical movement
    player.vy += GRAVITY;
    player.y += player.vy;

    // Camera following (smoother)
    const targetCameraY = player.y - CANVAS_HEIGHT / 2;
    if (targetCameraY < state.cameraY) {
      state.cameraY = targetCameraY;
    }

    // Platforms logic
    platforms.forEach(p => {
      // Moving platforms
      if (p.type === 'moving' && p.dx !== undefined) {
        p.x += p.dx;
        if (p.x < 0 || p.x > CANVAS_WIDTH - p.width) {
          p.dx *= -1;
        }
      }

      // Collision detection (only when falling)
      if (player.vy > 0 && 
          player.x > p.x && 
          player.x < p.x + p.width && 
          player.y + player.radius > p.y && 
          player.y + player.radius < p.y + p.height + player.vy) {
        
        player.y = p.y - player.radius;
        player.vy = p.type === 'boost' ? JUMP_FORCE * 1.8 : JUMP_FORCE;
        
        spawnParticles(player.x, player.y + player.radius, p.type === 'boost' ? COLORS.PLATFORM_BOOST : COLORS.PLATFORM);
        
        // Update score
        const newScore = Math.floor(Math.abs(Math.min(0, state.cameraY)) / 10);
        if (newScore > state.score) {
          state.score = newScore;
          onScoreUpdate(state.score);
        }
      }
    });

    // Recycle platforms
    if (platforms[0].y - state.cameraY > CANVAS_HEIGHT) {
      platforms.shift();
      const lastPlatform = platforms[platforms.length - 1];
      platforms.push(generatePlatform(lastPlatform.y - PLATFORM_SPACING));
    }

    // Particles logic
    stateRef.current.particles = particles.filter(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.02;
      return p.life > 0;
    });

    // Game Over check
    if (player.y - state.cameraY > CANVAS_HEIGHT + 100) {
      state.gameOver = true;
      onGameOver(state.score);
    }
  };

  const draw = (ctx: CanvasRenderingContext2D) => {
    const state = stateRef.current;
    const { player, platforms, particles, cameraY } = state;

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw Background Gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    gradient.addColorStop(0, COLORS.BG_TOP);
    gradient.addColorStop(1, COLORS.BG_BOTTOM);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw Slide Walls (Atmospheric)
    ctx.fillStyle = COLORS.SLIDE_WALL;
    ctx.fillRect(0, 0, 40, CANVAS_HEIGHT);
    ctx.fillRect(CANVAS_WIDTH - 40, 0, 40, CANVAS_HEIGHT);

    // Moving Wall Highlights
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    const spacing = 100;
    const offset = (-cameraY * 0.5) % spacing;
    for (let y = -spacing; y < CANVAS_HEIGHT + spacing; y += spacing) {
      const lineY = y + offset;
      ctx.beginPath();
      ctx.moveTo(0, lineY);
      ctx.lineTo(40, lineY);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(CANVAS_WIDTH - 40, lineY);
      ctx.lineTo(CANVAS_WIDTH, lineY);
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(0, -cameraY);

    // Draw Platforms
    platforms.forEach(p => {
      ctx.fillStyle = p.type === 'boost' ? COLORS.PLATFORM_BOOST : COLORS.PLATFORM;
      ctx.shadowBlur = 10;
      ctx.shadowColor = ctx.fillStyle;
      
      // Draw rounded platform
      const radius = 6;
      ctx.beginPath();
      ctx.moveTo(p.x + radius, p.y);
      ctx.lineTo(p.x + p.width - radius, p.y);
      ctx.quadraticCurveTo(p.x + p.width, p.y, p.x + p.width, p.y + radius);
      ctx.lineTo(p.x + p.width, p.y + p.height - radius);
      ctx.quadraticCurveTo(p.x + p.width, p.y + p.height, p.x + p.width - radius, p.y + p.height);
      ctx.lineTo(p.x + radius, p.y + p.height);
      ctx.quadraticCurveTo(p.x, p.y + p.height, p.x, p.y + p.height - radius);
      ctx.lineTo(p.x, p.y + radius);
      ctx.quadraticCurveTo(p.x, p.y, p.x + radius, p.y);
      ctx.fill();
      
      ctx.shadowBlur = 0;
    });

    // Draw Particles
    particles.forEach(p => {
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1.0;

    // Draw Player
    ctx.fillStyle = COLORS.PLAYER;
    ctx.shadowBlur = 15;
    ctx.shadowColor = COLORS.PLAYER;
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Simple trail
    ctx.fillStyle = COLORS.PLAYER_TRAIL;
    ctx.beginPath();
    ctx.arc(player.x - player.vx * 2, player.y - player.vy * 2, player.radius * 0.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  const loop = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    update();
    draw(ctx);
    requestRef.current = requestAnimationFrame(loop);
  };

  useEffect(() => {
    initPlatforms();
    requestRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(requestRef.current);
  }, []);

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!stateRef.current.gameStarted) {
        stateRef.current.gameStarted = true;
    }
    
    let clientX: number;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
    } else {
      clientX = e.clientX;
    }

    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      mouseX.current = clientX - rect.left;
    }
  };

  return (
    <div className="relative flex flex-col items-center justify-center h-full w-full bg-slate-950 overflow-hidden">
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        onMouseMove={handleMouseMove}
        onTouchMove={handleMouseMove}
        className="max-h-full max-w-full rounded-lg shadow-2xl cursor-none border border-slate-800"
      />
      {!stateRef.current.gameStarted && !stateRef.current.gameOver && (
          <div className="absolute inset-x-0 bottom-1/4 flex flex-col items-center pointer-events-none animate-pulse">
              <span className="text-white/60 font-mono text-sm uppercase tracking-widest">Move to Start</span>
              <div className="w-10 h-1 bg-white/20 mt-2 rounded-full overflow-hidden">
                  <div className="h-full bg-white/60 animate-shimmer w-1/2"></div>
              </div>
          </div>
      )}
    </div>
  );
};

export default GameCanvas;
