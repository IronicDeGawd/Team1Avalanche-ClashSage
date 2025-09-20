"use client";

import dynamic from 'next/dynamic';

// Dynamically import the game component to avoid SSR issues
const GameComponent = dynamic(() => import('../../src/components/GameComponent'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500 mx-auto mb-4"></div>
        <p className="text-white text-xl">Loading Subnet Saga...</p>
      </div>
    </div>
  )
});

export default function GamePage() {
  return (
    <div className="min-h-screen bg-slate-900">
      <GameComponent />
    </div>
  );
}