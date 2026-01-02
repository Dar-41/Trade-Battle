
export enum MarketScenario {
  BULLISH = 'BULLISH',
  BEARISH = 'BEARISH',
  VOLATILE = 'VOLATILE',
  RANGE_BOUND = 'RANGE_BOUND',
  CRASH = 'CRASH',
  MOON = 'MOON'
}

export interface Candle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface Position {
  symbol: string;
  type: 'BUY' | 'SELL';
  avgPrice: number;
  quantity: number;
}

export interface Player {
  id: string;
  name: string;
  balance: number;
  positions: Position[];
  tradesCount: number;
  isReady: boolean;
  totalPnl: number;
}

export interface GameState {
  roomCode: string;
  status: 'LOBBY' | 'TRADING' | 'ENDED';
  startTime: number | null;
  duration: number; // in seconds
  timeLeft: number;
  scenario: MarketScenario;
  selectedStock: string;
  players: Player[];
  currentPrice: number;
  history: Candle[];
}

export const INITIAL_BALANCE = 500000;
export const STOCKS = [
  { symbol: 'RELIANCE', name: 'Reliance Industries', basePrice: 2450 },
  { symbol: 'HDFCBANK', name: 'HDFC Bank Ltd', basePrice: 1520 },
  { symbol: 'TCS', name: 'Tata Consultancy Services', basePrice: 3890 },
  { symbol: 'NIFTY50', name: 'Nifty 50 Index', basePrice: 22000 }
];
