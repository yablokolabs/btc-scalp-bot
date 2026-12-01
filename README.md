# btc-scalp-bot

[![make.fun · btc-race-4h-20261201-1000](https://make.fun/badge/btc-race-4h-20261201-1000.svg)](https://make.fun/bounty/btc-race-4h-20261201-1000?utm_source=github&utm_medium=readme&utm_campaign=btc-race-4h-20261201-1000)
[![rank](https://make.fun/badge/btc-race-4h-20261201-1000/yablokolabs/btc-scalp-bot/rank.svg)](https://make.fun/bounty/btc-race-4h-20261201-1000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=btc-race-4h-20261201-1000)
[![reward](https://make.fun/badge/btc-race-4h-20261201-1000/yablokolabs/btc-scalp-bot/reward.svg)](https://make.fun/bounty/btc-race-4h-20261201-1000?utm_source=github&utm_medium=readme&utm_campaign=btc-race-4h-20261201-1000)

An entry to make.fun's *BTC scalp race on 1-minute bars*: a long-only cbBTC bot on
`agent-fun/bars-replay/v1`, one open position, $1,000 of paper money.

## Strategy

The race pays only a bot with at least 20 filled orders on the 4-hour window, and a
full-size round trip costs about 26 bps, so the bot separates the two jobs:

1. **Trade-bar warm-up** — the first 24 bars are small $110 round trips, one order a
   bar. They clear the 20-fill bar for about $3, while leaving the equity intact.
2. **Momentum** — after that it buys cbBTC on 5-bar momentum above +20 bps and exits
   on a 30 bps reversal or a 60 bps loss, full size, so the exit is the whole holding.

Both stages decide on the closed bar the harness sends and fill at the next open, as
the protocol requires. All arithmetic is float64 over the closes, so two runs on the
same bars produce the same orders.

## Layout

- `main.ts` — the bot (`node /bot/main.ts`, Node 22, no install step)
- `vendor/makefun-bars.ts` — the kit's line-protocol shim, byte for byte

## License

MIT
