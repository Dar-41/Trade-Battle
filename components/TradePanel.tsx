
import React, { useState } from 'react';
import { Zap, Plus, Minus, ArrowUp, ArrowDown } from 'lucide-react';

interface TradePanelProps {
  currentPrice: number;
  onTrade: (type: 'BUY' | 'SELL', quantity: number) => void;
  disabled?: boolean;
}

const TradePanel: React.FC<TradePanelProps> = ({ currentPrice, onTrade, disabled }) => {
  const [qty, setQty] = useState(100);

  const adjustQty = (amount: number) => {
    setQty(prev => Math.max(1, prev + amount));
  };

  return (
    <div className="p-6 border-b border-zinc-800">
      <div className="flex items-center gap-2 mb-6">
        <Zap className="w-4 h-4 text-yellow-500 fill-yellow-500" />
        <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Execute Trade</h3>
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-2">Order Quantity</label>
          <div className="flex items-center bg-black border border-zinc-800 rounded-xl overflow-hidden p-1">
            <button 
              onClick={() => adjustQty(-10)}
              className="w-10 h-10 flex items-center justify-center hover:bg-zinc-900 rounded-lg transition-colors"
            >
              <Minus className="w-4 h-4 text-zinc-400" />
            </button>
            <input 
              type="number"
              value={qty}
              onChange={(e) => setQty(Math.max(1, parseInt(e.target.value) || 1))}
              className="flex-1 bg-transparent text-center font-mono font-bold text-lg focus:outline-none"
            />
            <button 
              onClick={() => adjustQty(10)}
              className="w-10 h-10 flex items-center justify-center hover:bg-zinc-900 rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4 text-zinc-400" />
            </button>
          </div>
          <div className="flex gap-2 mt-2">
            {[10, 50, 100, 500].map(v => (
              <button 
                key={v}
                onClick={() => setQty(v)}
                className={`text-[10px] font-bold px-2 py-1 rounded border ${qty === v ? 'bg-zinc-100 text-black border-zinc-100' : 'bg-transparent text-zinc-500 border-zinc-800 hover:border-zinc-700'}`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button 
            disabled={disabled}
            onClick={() => onTrade('BUY', qty)}
            className="group relative flex flex-col items-center justify-center py-4 bg-green-600 hover:bg-green-500 rounded-2xl transition-all disabled:opacity-30 disabled:hover:bg-green-600"
          >
            <ArrowUp className="w-5 h-5 mb-1 group-active:-translate-y-1 transition-transform" />
            <span className="font-bold text-sm">MARKET BUY</span>
            <span className="text-[10px] text-green-200 mt-1 opacity-60">₹{(qty * currentPrice).toLocaleString()}</span>
          </button>
          
          <button 
            disabled={disabled}
            onClick={() => onTrade('SELL', qty)}
            className="group relative flex flex-col items-center justify-center py-4 bg-red-600 hover:bg-red-500 rounded-2xl transition-all disabled:opacity-30 disabled:hover:bg-red-600"
          >
            <ArrowDown className="w-5 h-5 mb-1 group-active:translate-y-1 transition-transform" />
            <span className="font-bold text-sm">MARKET SELL</span>
            <span className="text-[10px] text-red-200 mt-1 opacity-60">₹{(qty * currentPrice).toLocaleString()}</span>
          </button>
        </div>

        <p className="text-[10px] text-zinc-600 text-center px-4">
          Market orders execute at the current tick price. Total Margin required: ₹{(qty * currentPrice).toFixed(0)}.
        </p>
      </div>
    </div>
  );
};

export default TradePanel;
