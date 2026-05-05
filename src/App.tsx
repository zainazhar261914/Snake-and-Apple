/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, RefreshCcw, ArrowUp, Zap } from 'lucide-react';
import GameCanvas from './components/GameCanvas';

export default function App() {
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    const saved = localStorage.getItem('zenith_high_score');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [isGameOver, setIsGameOver] = useState(false);
  const [gameId, setGameId] = useState(0);

  const handleGameOver = (finalScore: number) => {
    setIsGameOver(true);
    if (finalScore > highScore) {
      setHighScore(finalScore);
      localStorage.setItem('zenith_high_score', finalScore.toString());
    }
  };

  const resetGame = () => {
    setScore(0);
    setIsGameOver(false);
    setGameId(prev => prev + 1);
  };

  return (
    <main className="fixed inset-0 bg-slate-950 flex flex-col items-center justify-center p-4 font-sans text-white select-none overflow-hidden">
      {/* HUD: Score & High Score */}
      <div className="absolute top-8 w-full max-w-[400px] px-6 flex justify-between items-baseline z-20">
        <div className="flex flex-col">
          <span className="text-xs uppercase tracking-widest text-slate-500 font-semibold mb-1">Elevation</span>
          <motion.span 
            key={score}
            initial={{ scale: 1.2, color: '#4ade80' }}
            animate={{ scale: 1, color: '#fff' }}
            className="text-4xl font-display leading-none"
          >
            {score}m
          </motion.span>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-xs uppercase tracking-widest text-slate-500 font-semibold mb-1">Zenith</span>
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" />
            <span className="text-xl font-display">{highScore}m</span>
          </div>
        </div>
      </div>

      {/* Game Canvas Container */}
      <div className="relative w-full h-full max-w-[400px] max-h-[700px] flex items-center justify-center">
        <GameCanvas 
          key={gameId}
          onScoreUpdate={setScore}
          onGameOver={handleGameOver}
        />

        {/* Game Over Overlay */}
        <AnimatePresence>
          {isGameOver && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-md rounded-lg border border-white/10"
            >
              <motion.div
                initial={{ y: 20 }}
                animate={{ y: 0 }}
                className="flex flex-col items-center text-center p-8"
              >
                <div className="w-16 h-16 bg-red-500/20 text-red-500 rounded-full flex items-center justify-center mb-6 border border-red-500/40">
                  <ArrowUp className="w-8 h-8 rotate-180" />
                </div>
                
                <h2 className="text-3xl font-display uppercase tracking-tight mb-2">Descent Detected</h2>
                <p className="text-slate-400 mb-8 max-w-[200px]">Your journey ended at {score} meters.</p>

                <div className="grid grid-cols-2 gap-4 w-full mb-8">
                  <div className="bg-white/5 rounded-xl p-4 border border-white/5">
                    <span className="text-[10px] uppercase tracking-wider text-slate-500 block mb-1">Score</span>
                    <span className="text-2xl font-display">{score}m</span>
                  </div>
                  <div className="bg-white/5 rounded-xl p-4 border border-white/5">
                    <span className="text-[10px] uppercase tracking-wider text-slate-500 block mb-1">Best</span>
                    <span className="text-2xl font-display">{highScore}m</span>
                  </div>
                </div>

                <button 
                  onClick={resetGame}
                  className="group relative flex items-center gap-3 px-8 py-4 bg-white text-slate-950 rounded-full font-bold uppercase tracking-widest text-sm hover:scale-105 active:scale-95 transition-all"
                >
                  <RefreshCcw className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
                  Try Again
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Decorative Branding */}
      <div className="absolute bottom-8 flex flex-col items-center opacity-20 z-10 transition-opacity hover:opacity-100 italic font-display">
        <div className="flex items-center gap-2 text-sm uppercase tracking-[0.4em]">
          <Zap className="w-4 h-4 fill-white" />
          Zenith Slide
        </div>
      </div>
    </main>
  );
}
