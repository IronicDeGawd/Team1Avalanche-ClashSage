import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-6xl font-bold text-white mb-6 bg-gradient-to-r from-blue-400 to-purple-600 bg-clip-text text-transparent">
            Subnet Saga
          </h1>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            A cross-chain survival game built on Avalanche subnets. Mine resources, craft weapons,
            battle enemies, and survive the shrinking zone across multiple blockchain networks.
          </p>
          <Link
            href="/game"
            className="inline-block bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-bold py-4 px-8 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-lg"
          >
            Start Playing
          </Link>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-6 border border-slate-700">
            <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center mb-4">
              <span className="text-white text-xl">⛏️</span>
            </div>
            <h3 className="text-white font-bold text-lg mb-2">Mining</h3>
            <p className="text-gray-400 text-sm">
              Collect valuable ore resources from dedicated mining subnets
            </p>
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-6 border border-slate-700">
            <div className="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center mb-4">
              <span className="text-white text-xl">🔨</span>
            </div>
            <h3 className="text-white font-bold text-lg mb-2">Crafting</h3>
            <p className="text-gray-400 text-sm">
              Forge powerful weapons and tools in specialized forge subnets
            </p>
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-6 border border-slate-700">
            <div className="w-12 h-12 bg-red-500 rounded-lg flex items-center justify-center mb-4">
              <span className="text-white text-xl">⚔️</span>
            </div>
            <h3 className="text-white font-bold text-lg mb-2">Combat</h3>
            <p className="text-gray-400 text-sm">
              Battle enemies and other players in intense PvP combat zones
            </p>
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-6 border border-slate-700">
            <div className="w-12 h-12 bg-yellow-500 rounded-lg flex items-center justify-center mb-4">
              <span className="text-white text-xl">🏆</span>
            </div>
            <h3 className="text-white font-bold text-lg mb-2">Victory</h3>
            <p className="text-gray-400 text-sm">
              Survive the shrinking zone to claim ultimate victory
            </p>
          </div>
        </div>

        {/* Game Info */}
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-8 border border-slate-700">
          <h2 className="text-3xl font-bold text-white mb-6 text-center">How to Play</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-xl font-semibold text-blue-400 mb-4">Controls</h3>
              <ul className="text-gray-300 space-y-2">
                <li><span className="text-white font-mono bg-slate-700 px-2 py-1 rounded">WASD</span> or <span className="text-white font-mono bg-slate-700 px-2 py-1 rounded">Arrow Keys</span> - Move</li>
                <li><span className="text-white font-mono bg-slate-700 px-2 py-1 rounded">SPACE</span> - Mine, Attack, or Interact</li>
                <li><span className="text-white">Walk to portals</span> - Travel between subnets</li>
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-semibold text-purple-400 mb-4">Gameplay Loop</h3>
              <ol className="text-gray-300 space-y-2 list-decimal list-inside">
                <li>Start in the safe Home subnet</li>
                <li>Mine ore in the Mining subnet</li>
                <li>Craft weapons in the Forge subnet</li>
                <li>Battle enemies in Combat subnet</li>
                <li>Survive the Victory subnet&apos;s shrinking zone</li>
              </ol>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-16 text-gray-400">
          <p>Built on Avalanche with Phaser.js • Cross-chain survival gaming</p>
        </div>
      </div>
    </div>
  );
}
