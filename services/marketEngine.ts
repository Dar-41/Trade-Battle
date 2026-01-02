
import { MarketScenario } from '../types';

/**
 * Simulates real-time price ticks based on scenarios.
 * Uses a blend of Random Walk and Drift.
 */
export const generateNextTick = (currentPrice: number, scenario: MarketScenario): number => {
  const volatility = 0.002; // Base volatility (0.2%)
  const noise = (Math.random() - 0.5) * 2;
  
  let drift = 0;
  let multiplier = 1;

  switch (scenario) {
    case MarketScenario.BULLISH:
      drift = 0.0005; // Upward bias
      break;
    case MarketScenario.BEARISH:
      drift = -0.0005; // Downward bias
      break;
    case MarketScenario.VOLATILE:
      multiplier = 3; // 3x noise
      break;
    case MarketScenario.RANGE_BOUND:
      // Pull back to mean if moving too far
      const target = currentPrice * 0.999 + (Math.random() * 2 - 1);
      drift = (target - currentPrice) / currentPrice;
      break;
    case MarketScenario.CRASH:
      drift = -0.01; // Sudden 1% drop
      break;
    case MarketScenario.MOON:
      drift = 0.015; // To the moon!
      break;
  }

  const change = currentPrice * (drift + (noise * volatility * multiplier));
  return Math.max(1, currentPrice + change);
};
