
import React from 'react';
import { 
  Play, 
  RotateCcw, 
  Settings, 
  ArrowLeft, 
  TrendingUp, 
  Users, 
  Flame, 
  Waves, 
  TrendingDown,
  LayoutGrid,
  Zap,
  QrCode
} from 'lucide-react';
import { GameState, MarketScenario, STOCKS } from '../types';

interface AdminPanelProps {
  gameState: GameState;
  onStart: () => void;
  onReset: () => void;
  onScenarioChange: (s: MarketScenario) => void;
  onStockChange: (symbol: string) => void;
  onExit: () => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ 
  gameState, onStart, onReset, onScenarioChange, onStockChange, onExit 
}) => {
  return (
    <div className="h-screen bg-[#050505] text-white flex overflow-hidden">
      {/* Sidebar */}
      <div className="w-72 border-r border-zinc-800 bg-zinc-900/20 p-6 flex flex-col">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-900/20">
            <Settings className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-lg tracking-tight leading-none">Control Tower</h2>
            <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Room Manager</span>
          </div>
        </div>

        <nav className="space-y-2 flex-1">
          <button className="w-full flex items-center gap-3 px-4 py-3 bg-zinc-800 rounded-xl text-sm font-bold border border-zinc-700">
            <LayoutGrid className="w-4 h-4 text-indigo-400" /> Game Dashboard
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 hover:bg-zinc-800/50 rounded-xl text-sm font-bold text-zinc-400 transition-all">
            <Users className="w-4 h-4" /> Players ({gameState.players.length})
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 hover:bg-zinc-800/50 rounded-xl text-sm font-bold text-zinc-400 transition-all">
            <Zap className="w-4 h-4" /> Real-time Ticks
          </button>
        </nav>

        <button 
          onClick={onExit}
          className="mt-auto flex items-center gap-2 text-zinc-500 hover:text-red-400 font-bold text-xs uppercase tracking-widest py-4 border-t border-zinc-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Exit Admin Mode
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-12">
        <div className="max-w-5xl mx-auto">
          <header className="flex justify-between items-start mb-12">
            <div>
              <h1 className="text-4xl font-black mb-2 tracking-tighter">Event Room: {gameState.roomCode}</h1>
              <p className="text-zinc-500 font-medium">Configure market conditions and manage live participants.</p>
            </div>
            
            <div className="flex gap-4">
              {gameState.status === 'LOBBY' ? (
                <button 
                  onClick={onStart}
                  className="flex items-center gap-2 px-8 py-4 bg-green-600 hover:bg-green-500 text-white font-black rounded-2xl shadow-xl shadow-green-900/20 transition-all active:scale-95"
                >
                  <Play className="w-5 h-5 fill-white" />
                  START SESSION
                </button>
              ) : (
                <button 
                  onClick={onReset}
                  className="flex items-center gap-2 px-8 py-4 bg-red-600 hover:bg-red-500 text-white font-black rounded-2xl shadow-xl shadow-red-900/20 transition-all"
                >
                  <RotateCcw className="w-5 h-5" />
                  FORCE END GAME
                </button>
              )}
            </div>
          </header>

          <div className="grid grid-cols-3 gap-8">
            {/* Scenario Selector */}
            <div className="col-span-2 space-y-8">
              <section>
                <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4">Market Scenario Engine</h3>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { id: MarketScenario.BULLISH, label: 'Bull Trend', icon: <TrendingUp className="text-green-500" />, desc: 'Consistent growth with small pullbacks' },
                    { id: MarketScenario.BEARISH, label: 'Bear Market', icon: <TrendingDown className="text-red-500" />, desc: 'Downward pressure and selling spikes' },
                    { id: MarketScenario.VOLATILE, label: 'Volatility', icon: <Flame className="text-orange-500" />, desc: 'Wild swings and fake breakouts' },
                    { id: MarketScenario.RANGE_BOUND, label: 'Range-bound', icon: <Waves className="text-blue-500" />, desc: 'Flat movement within tight levels' },
                    { id: MarketScenario.CRASH, label: 'Black Swan', icon: <Zap className="text-red-400" />, desc: 'Instant heavy drop for stop-hunts' },
                    { id: MarketScenario.MOON, label: 'Moon Mission', icon: <TrendingUp className="text-green-300" />, desc: 'Unstoppable rally for high fomo' }
                  ].map(scenario => (
                    <button
                      key={scenario.id}
                      onClick={() => onScenarioChange(scenario.id)}
                      className={`p-5 rounded-3xl border text-left transition-all ${gameState.scenario === scenario.id ? 'bg-zinc-800 border-indigo-500 ring-2 ring-indigo-500/20 shadow-lg' : 'bg-zinc-900/50 border-zinc-800 hover:border-zinc-700'}`}
                    >
                      <div className="flex items-center gap-2 mb-3">
                        {scenario.icon}
                        <span className="font-bold text-sm">{scenario.label}</span>
                      </div>
                      <p className="text-[10px] text-zinc-500 leading-tight">{scenario.desc}</p>
                    </button>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4">Underlying Asset</h3>
                <div className="grid grid-cols-2 gap-4">
                  {STOCKS.map(stock => (
                    <button
                      key={stock.symbol}
                      onClick={() => onStockChange(stock.symbol)}
                      disabled={gameState.status !== 'LOBBY'}
                      className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${gameState.selectedStock === stock.symbol ? 'bg-zinc-800 border-zinc-500' : 'bg-zinc-900/30 border-zinc-800 hover:border-zinc-700'} ${gameState.status !== 'LOBBY' ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <div className="flex flex-col text-left">
                        <span className="text-xs font-bold">{stock.symbol}</span>
                        <span className="text-[10px] text-zinc-500">{stock.name}</span>
                      </div>
                      <span className="font-mono text-xs text-zinc-400">₹{stock.basePrice}</span>
                    </button>
                  ))}
                </div>
              </section>
            </div>

            {/* Room Info / Stats */}
            <div className="space-y-6">
              <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-6">
                <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-6 text-center">Join QR Code</h3>
                <div className="w-full aspect-square bg-white rounded-2xl flex items-center justify-center p-4 mb-4">
                  <QrCode className="w-full h-full text-black" />
                </div>
                <div className="text-center font-mono text-2xl font-black text-indigo-400">
                  {gameState.roomCode}
                </div>
                <p className="text-[10px] text-zinc-500 text-center mt-2">Display this on the projector</p>
              </div>

              <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xs font-bold text-white tracking-tight">Active Players</h3>
                  <span className="bg-zinc-800 text-zinc-400 text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-widest">{gameState.players.length}/10</span>
                </div>
                <div className="space-y-3">
                  {gameState.players.length === 0 ? (
                    <p className="text-xs text-zinc-600 italic">No players joined yet...</p>
                  ) : (
                    gameState.players.map(player => (
                      <div key={player.id} className="flex items-center justify-between py-2 border-b border-zinc-800/50">
                        <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                          <span className="text-xs font-medium text-zinc-300">{player.name}</span>
                        </div>
                        <span className={`text-[10px] font-mono ${player.totalPnl >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                          {player.totalPnl >= 0 ? '+' : ''}₹{player.totalPnl.toFixed(0)}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
