
import React from 'react';
import { Player } from '../types';
import { Medal } from 'lucide-react';

interface LeaderboardProps {
  players: Player[];
}

const Leaderboard: React.FC<LeaderboardProps> = ({ players }) => {
  const sortedPlayers = [...players].sort((a, b) => b.totalPnl - a.totalPnl);

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/30">
      <table className="w-full text-left">
        <thead>
          <tr className="bg-zinc-800/50">
            <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Rank</th>
            <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Trader</th>
            <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Trades</th>
            <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest text-right">Net P&L</th>
            <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest text-right">ROI (%)</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800/50">
          {sortedPlayers.length === 0 ? (
             <tr><td colSpan={5} className="px-6 py-12 text-center text-zinc-600 italic">No traders in this session</td></tr>
          ) : (
            sortedPlayers.map((player, index) => (
              <tr key={player.id} className="hover:bg-zinc-800/30 transition-colors group">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-zinc-500 text-sm">#{index + 1}</span>
                    {index === 0 && <Medal className="w-4 h-4 text-yellow-500" />}
                    {index === 1 && <Medal className="w-4 h-4 text-zinc-400" />}
                    {index === 2 && <Medal className="w-4 h-4 text-amber-700" />}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="font-bold text-white uppercase tracking-tight">{player.name}</span>
                </td>
                <td className="px-6 py-4">
                  <span className="text-zinc-400 font-mono text-sm">{player.tradesCount}</span>
                </td>
                <td className="px-6 py-4 text-right">
                  <span className={`font-mono font-bold ${player.totalPnl >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {player.totalPnl >= 0 ? '+' : ''}₹{player.totalPnl.toLocaleString('en-IN')}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <span className={`text-xs font-bold px-2 py-1 rounded-lg ${player.totalPnl >= 0 ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                    {(player.totalPnl / 5000).toFixed(2)}%
                  </span>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Leaderboard;
