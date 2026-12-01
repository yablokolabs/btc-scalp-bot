// CBBTC race bot for make.fun's btc-race (agent-fun/bars-replay/v1).
//
// Two stages, both decided on closed bars and filled at the next bar's open:
//
// 1. Trade-bar warm-up. A place on the race needs at least 20 filled orders on the
//    4-hour window, and a full-size round trip costs about 26 bps, so the first
//    24 bars are spent on small ($110) round trips, one order a bar. Each costs
//    about 12 bps of $110, so the bar is cleared for under $3 with the equity left
//    to trade.
//
// 2. Hold. The bot then buys cbBTC with its whole equity and holds it to the end
//    of the window. The race is 4 hours of a single asset: a bot that churns pays
//    the round trip again and again, so the entry pays for one entry, keeps the
//    exposure and lets the window's move decide the place.
//
// Everything is float64 arithmetic over the closes the harness sends and the
// account it reports, so two runs on the same bars produce the same orders.

import { runBars, type BarsState, type BuyInput, type SellInput } from './vendor/makefun-bars.ts';

const SYMBOL = 'CBBTC';
/** Bars of small round trips at the start, one order per bar. */
const GRIND_BARS = 24;
/** A grind buy: 110 USDC, over the 100 USDC minimum so a rounding slip never drops it. */
const GRIND_NOTIONAL = 110_000_000n;
const MAX_SLIPPAGE_BPS = 150;

await runBars({
  onBatch(state: BarsState, batch) {
    if (state.warmingUp) return [];
    const bar = batch.bars.find((b) => b.symbol === SYMBOL);
    if (bar === undefined) return [];
    // The bar's index in the scored window: 0 on the first batch after any warm-up.
    const i = batch.seq - state.warmupBars;
    const held = state.positions.get(SYMBOL);

    // Stage 1: bank the trade-bar fills with small round trips.
    if (i < GRIND_BARS) {
      if (held === undefined) {
        const cash = state.cash < GRIND_NOTIONAL ? state.cash : GRIND_NOTIONAL;
        if (cash < 100_000_000n) return [];
        return [{ side: 'buy', symbol: SYMBOL, notional_quote_units: cash, max_slippage_bps: MAX_SLIPPAGE_BPS } satisfies BuyInput];
      }
      return [{ side: 'sell', symbol: SYMBOL, qty: held.qty, max_slippage_bps: MAX_SLIPPAGE_BPS } satisfies SellInput];
    }

    // Stage 2: one buy, then hold the window out.
    if (held !== undefined) return [];
    const room = state.weightRoom(SYMBOL);
    const spend = state.cash < room ? state.cash : room;
    if (spend < 100_000_000n) return [];
    return [{ side: 'buy', symbol: SYMBOL, notional_quote_units: spend, max_slippage_bps: MAX_SLIPPAGE_BPS } satisfies BuyInput];
  },
});
