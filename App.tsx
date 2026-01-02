
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  TrendingUp, 
  Users, 
  Trophy, 
  Settings, 
  Play, 
  X, 
  IndianRupee, 
  ArrowUpRight, 
  ArrowDownRight,
  Zap,
  Timer,
  LayoutDashboard,
  LogOut,
  QrCode
} from 'lucide-react';
import { MarketScenario, Player, GameState, INITIAL_BALANCE, STOCKS, Candle } from './types';
import MarketChart from './components/MarketChart';
import TradePanel from './components/TradePanel';
import AdminPanel from './components/AdminPanel';
import Leaderboard from './components/Leaderboard';
import { generateNextTick } from './services/marketEngine';

const App: React.FC = () => {
  // Authentication / Role
  const [isAdmin, setIsAdmin] = useState(false);
  const [userPlayerId, setUserPlayerId] = useState<string | null>(null);
  const [userName, setUserName] = useState('');
  
  // App State
  const [gameState, setGameState] = useState<GameState>({
    roomCode: 'NIFTY-88',
    status: 'LOBBY',
    startTime: null,
    duration: 300,
    timeLeft: 300,
    scenario: MarketScenario.RANGE_BOUND,
    selectedStock: STOCKS[0].symbol,
    players: [],
    currentPrice: STOCKS[0].basePrice,
    history: []
  });

  // Refs for real-time consistency
  const gameStateRef = useRef(gameState);
  useEffect(() => { gameStateRef.current = gameState; }, [gameState]);

  // --- ACTIONS ---

  const handleJoinGame = () => {
    if (!userName.trim()) return;
    const id = Math.random().toString(36).substr(2, 9);
    const newPlayer: Player = {
      id,
      name: userName,
      balance: INITIAL_BALANCE,
      positions: [],
      tradesCount: 0,
      isReady: true,
      totalPnl: 0
    };
    setUserPlayerId(id);
    setGameState(prev => ({
      ...prev,
      players: [...prev.players, newPlayer]
    }));
  };

  const handleAdminStart = () => {
    // Generate initial history
    const base = STOCKS.find(s => s.symbol === gameState.selectedStock)?.basePrice || 1000;
    const initialHistory: Candle[] = [];
    let lastClose = base;
    const now = Math.floor(Date.now() / 1000);
    
    for (let i = 100; i >= 0; i--) {
      const tick = generateNextTick(lastClose, MarketScenario.RANGE_BOUND);
      initialHistory.push({
        time: now - (i * 1),
        open: lastClose,
        high: Math.max(lastClose, tick),
        low: Math.min(lastClose, tick),
        close: tick
      });
      lastClose = tick;
    }

    setGameState(prev => ({
      ...prev,
      status: 'TRADING',
      startTime: now,
      timeLeft: prev.duration,
      history: initialHistory,
      currentPrice: lastClose
    }));
  };

  const handleAdminReset = () => {
    setGameState(prev => ({
      ...prev,
      status: 'LOBBY',
      startTime: null,
      timeLeft: prev.duration,
      players: prev.players.map(p => ({
        ...p,
        balance: INITIAL_BALANCE,
        positions: [],
        tradesCount: 0,
        totalPnl: 0
      }))
    }));
  };

  const handleAdminScenarioChange = (scenario: MarketScenario) => {
    setGameState(prev => ({ ...prev, scenario }));
  };

  const handleAdminStockChange = (symbol: string) => {
    const stock = STOCKS.find(s => s.symbol === symbol);
    setGameState(prev => ({ 
      ...prev, 
      selectedStock: symbol,
      currentPrice: stock?.basePrice || 1000 
    }));
  };

  // --- TRADING LOGIC ---
  const handleTrade = (type: 'BUY' | 'SELL', quantity: number) => {
    if (!userPlayerId || gameState.status !== 'TRADING') return;
    
    setGameState(prev => {
      const players = [...prev.players];
      const idx = players.findIndex(p => p.id === userPlayerId);
      if (idx === -1) return prev;
      
      const player = { ...players[idx] };
      const cost = prev.currentPrice * quantity;

      if (type === 'BUY') {
        if (player.balance < cost) return prev; // Not enough margin
        player.balance -= cost;
        player.positions.push({
          symbol: prev.selectedStock,
          type: 'BUY',
          avgPrice: prev.currentPrice,
          quantity
        });
      } else {
        // Simple Short-Selling allowed: sell first, buy later
        // Or if player has positions, square off
        const existingPosIdx = player.positions.findIndex(p => p.type === 'BUY' && p.quantity >= quantity);
        if (existingPosIdx !== -1) {
          // Closing a long
          const pos = player.positions[existingPosIdx];
          const profit = (prev.currentPrice - pos.avgPrice) * quantity;
          player.balance += (pos.avgPrice * quantity) + profit;
          pos.quantity -= quantity;
          if (pos.quantity === 0) player.positions.splice(existingPosIdx, 1);
        } else {
          // New Short position
          player.balance += cost; // Credit from selling
          player.positions.push({
            symbol: prev.selectedStock,
            type: 'SELL',
            avgPrice: prev.currentPrice,
            quantity
          });
        }
      }
      
      player.tradesCount += 1;
      players[idx] = player;
      return { ...prev, players };
    });
  };

  // --- GAME LOOP ---
  useEffect(() => {
    // Fix: Using any for interval to avoid NodeJS.Timeout vs Browser number mismatch errors in TypeScript
    let interval: any;
    if (gameState.status === 'TRADING') {
      interval = setInterval(() => {
        setGameState(prev => {
          if (prev.timeLeft <= 0) {
            clearInterval(interval);
            return { ...prev, status: 'ENDED', timeLeft: 0 };
          }

          const nextPrice = generateNextTick(prev.currentPrice, prev.scenario);
          const lastCandle = prev.history[prev.history.length - 1];
          const now = Math.floor(Date.now() / 1000);
          
          let updatedHistory = [...prev.history];
          
          // Create a new candle every second for fast feedback, or update last one?
          // For a 5-min game, we use 1-second ticks as candle points.
          const newCandle: Candle = {
            time: now,
            open: prev.currentPrice,
            high: Math.max(prev.currentPrice, nextPrice),
            low: Math.min(prev.currentPrice, nextPrice),
            close: nextPrice
          };

          // Update players P&L
          const players = prev.players.map(p => {
            let pnl = 0;
            p.positions.forEach(pos => {
              if (pos.type === 'BUY') {
                pnl += (nextPrice - pos.avgPrice) * pos.quantity;
              } else {
                pnl += (pos.avgPrice - nextPrice) * pos.quantity;
              }
            });
            return { ...p, totalPnl: pnl };
          });

          return {
            ...prev,
            timeLeft: prev.timeLeft - 1,
            currentPrice: nextPrice,
            history: [...updatedHistory.slice(-200), newCandle],
            players
          };
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [gameState.status]);

  // --- RENDERERS ---

  if (gameState.status === 'ENDED') {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center p-6">
        <div className="max-w-4xl w-full bg-zinc-900/50 border border-zinc-800 rounded-3xl p-8 backdrop-blur-xl">
          <div className="flex flex-col items-center mb-8">
            <div className="w-20 h-20 bg-yellow-500/20 rounded-full flex items-center justify-center mb-4">
              <Trophy className="w-10 h-10 text-yellow-500" />
            </div>
            <h1 className="text-4xl font-extrabold text-white mb-2">Market Closed</h1>
            <p className="text-zinc-400">Final Leaderboard for {gameState.selectedStock}</p>
          </div>
          
          <Leaderboard players={gameState.players} />

          <div className="mt-8 flex gap-4 justify-center">
            <button 
              onClick={handleAdminReset}
              className="px-8 py-3 bg-white text-black font-bold rounded-xl hover:bg-zinc-200 transition-colors"
            >
              Restart Game
            </button>
            <button 
              onClick={() => { setUserPlayerId(null); setGameState(prev => ({...prev, status: 'LOBBY', players: []})); }}
              className="px-8 py-3 bg-zinc-800 text-white font-bold rounded-xl hover:bg-zinc-700 transition-colors"
            >
              Back to Lobby
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!userPlayerId && !isAdmin) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center p-6 relative overflow-hidden">
        {/* Decorative Background */}
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-green-500 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-red-500 rounded-full blur-[120px]"></div>
        </div>

        <div className="max-w-md w-full relative z-10">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full mb-4">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              <span className="text-xs font-bold text-green-500 tracking-widest uppercase">Live Demo Mode</span>
            </div>
            <h1 className="text-5xl font-black text-white mb-3 tracking-tighter">NIFTY NINJAZ</h1>
            <p className="text-zinc-500 text-lg">Multiplayer Trading Game</p>
          </div>

          <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-8 backdrop-blur-md">
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase mb-2 tracking-widest">Your Trader Name</label>
                <input 
                  type="text"
                  placeholder="e.g. BullRider99"
                  className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-4 text-white placeholder-zinc-700 focus:outline-none focus:border-green-500 transition-colors"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                />
              </div>

              <div className="pt-2">
                <button 
                  onClick={handleJoinGame}
                  className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-green-900/20 transition-all active:scale-95"
                >
                  Join Trading Floor
                </button>
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-zinc-800"></div></div>
                <div className="relative flex justify-center text-xs uppercase"><span className="bg-zinc-900/50 px-2 text-zinc-600">OR</span></div>
              </div>

              <button 
                onClick={() => setIsAdmin(true)}
                className="w-full flex items-center justify-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold py-3 rounded-xl transition-all"
              >
                <Settings className="w-4 h-4" />
                Launch as Room Admin
              </button>
            </div>
          </div>
          
          <p className="text-center mt-8 text-zinc-600 text-xs">
            Simulation only • No real money involved • Live Data from NIFTY-88 Engine
          </p>
        </div>
      </div>
    );
  }

  if (isAdmin) {
    return (
      <AdminPanel 
        gameState={gameState} 
        onStart={handleAdminStart}
        onReset={handleAdminReset}
        onScenarioChange={handleAdminScenarioChange}
        onStockChange={handleAdminStockChange}
        onExit={() => setIsAdmin(false)}
      />
    );
  }

  const currentPlayer = gameState.players.find(p => p.id === userPlayerId);

  return (
    <div className="h-screen flex flex-col bg-black text-white font-inter">
      {/* Header */}
      <header className="h-16 border-b border-zinc-800 flex items-center justify-between px-6 bg-zinc-900/30 backdrop-blur-md flex-shrink-0">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-black" />
            </div>
            <span className="font-black text-xl tracking-tighter">NINJA<span className="text-green-500">TRADER</span></span>
          </div>
          <div className="h-8 w-px bg-zinc-800"></div>
          <div className="flex flex-col">
            <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Active Stock</span>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold">{gameState.selectedStock}</span>
              <span className={`text-xs font-mono px-1.5 py-0.5 rounded ${gameState.currentPrice > (STOCKS.find(s => s.symbol === gameState.selectedStock)?.basePrice || 0) ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                ₹{gameState.currentPrice.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-8">
          <div className="flex items-center gap-3">
            <Timer className={`w-5 h-5 ${gameState.timeLeft < 60 ? 'text-red-500 animate-pulse' : 'text-zinc-500'}`} />
            <div className="flex flex-col items-end">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Time Remaining</span>
              <span className={`text-xl font-mono font-bold ${gameState.timeLeft < 60 ? 'text-red-500' : 'text-white'}`}>
                {Math.floor(gameState.timeLeft / 60)}:{(gameState.timeLeft % 60).toString().padStart(2, '0')}
              </span>
            </div>
          </div>
          
          <button 
            onClick={() => setUserPlayerId(null)}
            className="flex items-center gap-2 text-zinc-500 hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-wider">Leave</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden">
        {/* Left Side: Chart & Trading */}
        <div className="flex-1 flex flex-col min-w-0 border-r border-zinc-800">
          {/* Chart Section */}
          <div className="flex-1 relative bg-zinc-950">
            {gameState.status === 'LOBBY' ? (
              <div className="absolute inset-0 flex items-center justify-center bg-zinc-900/50 backdrop-blur-sm z-10">
                <div className="text-center p-8 bg-black border border-zinc-800 rounded-3xl max-w-sm">
                  <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Users className="w-8 h-8 text-blue-500" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">Waiting for Admin</h3>
                  <p className="text-zinc-500 text-sm mb-6">The market floor is currently closed. Please wait for the organizer to start the 5-minute session.</p>
                  <div className="flex items-center justify-center gap-3 text-sm font-mono bg-zinc-900 p-3 rounded-xl border border-zinc-800">
                    <span className="text-zinc-500">Room:</span>
                    <span className="text-white font-bold">{gameState.roomCode}</span>
                  </div>
                </div>
              </div>
            ) : null}
            <MarketChart data={gameState.history} />
          </div>

          {/* Player Stats Bar */}
          <div className="h-24 bg-zinc-900/80 border-t border-zinc-800 flex items-center justify-between px-8 flex-shrink-0">
            <div className="flex gap-12">
              <div>
                <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">Available Funds</span>
                <span className="text-2xl font-black text-white">₹{currentPlayer?.balance.toLocaleString('en-IN') || '0'}</span>
              </div>
              <div>
                <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">Total P&L</span>
                <div className="flex items-center gap-2">
                  <span className={`text-2xl font-black ${(currentPlayer?.totalPnl || 0) >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {(currentPlayer?.totalPnl || 0) >= 0 ? '+' : ''}₹{currentPlayer?.totalPnl.toLocaleString('en-IN') || '0'}
                  </span>
                  {(currentPlayer?.totalPnl || 0) !== 0 && (
                     <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${(currentPlayer?.totalPnl || 0) >= 0 ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                      {((currentPlayer?.totalPnl || 0) / INITIAL_BALANCE * 100).toFixed(2)}%
                    </span>
                  )}
                </div>
              </div>
              <div>
                <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">Open Positions</span>
                <span className="text-2xl font-black text-white">{currentPlayer?.positions.length || 0}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">Trader</span>
                <span className="text-sm font-bold text-white uppercase tracking-tight">{currentPlayer?.name || 'Guest'}</span>
              </div>
              <div className="w-10 h-10 bg-zinc-800 rounded-full flex items-center justify-center">
                <Users className="w-5 h-5 text-zinc-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Order Panel & Positions */}
        <div className="w-96 flex flex-col bg-zinc-900/50 flex-shrink-0 overflow-y-auto">
          <TradePanel 
            currentPrice={gameState.currentPrice} 
            onTrade={handleTrade}
            disabled={gameState.status !== 'TRADING'}
          />
          
          <div className="flex-1 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Current Portfolio</h3>
              <span className="text-[10px] font-bold bg-zinc-800 px-2 py-0.5 rounded text-zinc-400">MARKET PRICE</span>
            </div>
            
            <div className="space-y-3">
              {currentPlayer?.positions.length === 0 ? (
                <div className="py-12 border-2 border-dashed border-zinc-800 rounded-2xl flex flex-col items-center justify-center text-center px-6">
                  <LayoutDashboard className="w-8 h-8 text-zinc-800 mb-3" />
                  <p className="text-zinc-600 text-sm">No active positions. Use the trade panel to start trading.</p>
                </div>
              ) : (
                currentPlayer?.positions.map((pos, i) => (
                  <div key={i} className="bg-zinc-800/50 border border-zinc-700/50 p-4 rounded-xl">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex flex-col">
                        <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-md inline-block mb-1 w-fit ${pos.type === 'BUY' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                          {pos.type === 'BUY' ? 'Long' : 'Short'}
                        </span>
                        <span className="font-bold text-sm tracking-tight">{pos.symbol}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-zinc-500 font-bold block mb-1">UNREALIZED P&L</span>
                        <span className={`text-sm font-black ${pos.type === 'BUY' ? (gameState.currentPrice >= pos.avgPrice ? 'text-green-500' : 'text-red-500') : (gameState.currentPrice <= pos.avgPrice ? 'text-green-500' : 'text-red-500')}`}>
                          {pos.type === 'BUY' 
                            ? (gameState.currentPrice >= pos.avgPrice ? '+' : '') 
                            : (gameState.currentPrice <= pos.avgPrice ? '+' : '')}
                          ₹{((pos.type === 'BUY' ? (gameState.currentPrice - pos.avgPrice) : (pos.avgPrice - gameState.currentPrice)) * pos.quantity).toFixed(0)}
                        </span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 mt-4 pt-3 border-t border-zinc-700/50">
                      <div>
                        <span className="text-[10px] text-zinc-500 font-bold block">Avg Price</span>
                        <span className="text-xs font-mono">₹{pos.avgPrice.toFixed(1)}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-zinc-500 font-bold block">Qty</span>
                        <span className="text-xs font-mono">{pos.quantity}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
