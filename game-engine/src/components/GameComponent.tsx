"use client";

import { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import { gameConfig } from '../game/config';
import Link from 'next/link';

export default function GameComponent() {
  const gameRef = useRef<HTMLDivElement>(null);
  const phaserGameRef = useRef<Phaser.Game | null>(null);
  const [isGameLoaded, setIsGameLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Only initialize game on client side
    if (typeof window === 'undefined') return;

    const initGame = () => {
      try {
        if (gameRef.current && !phaserGameRef.current) {
          // Update config to use the game container
          const config = {
            ...gameConfig,
            parent: gameRef.current
          };

          phaserGameRef.current = new Phaser.Game(config);
          setIsGameLoaded(true);
        }
      } catch (err) {
        console.error('Failed to initialize game:', err);
        setError('Failed to load game. Please refresh the page.');
      }
    };

    // Small delay to ensure DOM is ready
    const timer = setTimeout(initGame, 100);

    return () => {
      clearTimeout(timer);
      // Clean up Phaser game on unmount
      if (phaserGameRef.current) {
        phaserGameRef.current.destroy(true);
        phaserGameRef.current = null;
      }
    };
  }, []);

  if (error) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-white text-2xl mb-4">Game Loading Error</h2>
          <p className="text-gray-300 mb-8">{error}</p>
          <div className="space-x-4">
            <button
              onClick={() => window.location.reload()}
              className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded"
            >
              Refresh Page
            </button>
            <Link
              href="/"
              className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded inline-block"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 relative">
      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-10 bg-slate-800/80 backdrop-blur-sm border-b border-slate-700">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <Link href="/" className="text-white hover:text-blue-400 transition-colors">
            ← Back to Home
          </Link>
          <h1 className="text-white font-bold text-xl">Subnet Saga</h1>
          <div className="text-gray-400 text-sm">
            Use WASD to move, SPACE to interact
          </div>
        </div>
      </header>

      {/* Game Container */}
      <div className="pt-16 flex items-center justify-center min-h-screen">
        <div className="bg-slate-800 rounded-lg p-4 shadow-2xl">
          <div
            ref={gameRef}
            id="game-container"
            className="rounded-lg overflow-hidden"
            style={{
              width: '1000px',
              height: '600px',
              background: '#2c3e50'
            }}
          />

          {!isGameLoaded && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-900/80 rounded-lg">
              <div className="text-center">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto mb-4"></div>
                <p className="text-white">Initializing game...</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Game Info Panel */}
      <div className="absolute bottom-4 left-4 bg-slate-800/90 backdrop-blur-sm rounded-lg p-4 max-w-sm">
        <h3 className="text-white font-bold mb-2">Current Objectives</h3>
        <ul className="text-gray-300 text-sm space-y-1">
          <li>• Explore different subnets via portals</li>
          <li>• Mine ore blocks in Mining subnet</li>
          <li>• Craft weapons in Forge subnet</li>
          <li>• Battle enemies in Combat subnet</li>
          <li>• Survive the Victory subnet</li>
        </ul>
      </div>

      {/* Controls Info */}
      <div className="absolute bottom-4 right-4 bg-slate-800/90 backdrop-blur-sm rounded-lg p-4">
        <h3 className="text-white font-bold mb-2">Controls</h3>
        <div className="text-gray-300 text-sm space-y-1">
          <div><span className="text-white font-mono bg-slate-700 px-1 rounded">WASD</span> Move</div>
          <div><span className="text-white font-mono bg-slate-700 px-1 rounded">SPACE</span> Interact</div>
          <div><span className="text-white">Portals</span> Travel</div>
        </div>
      </div>
    </div>
  );
}