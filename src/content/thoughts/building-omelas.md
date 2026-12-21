---
title: "Building Omelas: A Playground for Strategic Investing and Paper Trading"
date: "2026-06-14"
tags:
  - finance
  - investing
  - development
draft: false
hero: /static/images/building-omelas/hero.jpg
summary: >-
  Trading is gambling, which is why I built Omelas.app as a research and paper
  trading playground. Here's why I built it, some of the tools inside it, and
  how tuning parameters and checking my work over time has helped me figure out
  my own investment strategy.
audio:
  url: >-
    https://pub-183ceb7cbc164dff808bacc413e70a04.r2.dev/thoughts/building-omelas.27b1b020.mp3
  timingsUrl: >-
    https://pub-183ceb7cbc164dff808bacc413e70a04.r2.dev/thoughts/building-omelas.27b1b020.timings.json
  duration: 331.8
  voice: qwen3-clone-michael
---

## TLDR: go poke around the app

If you want to check out what I've been building, you can try it at [omelas.app](https://omelas.app).

## Why I built Omelas

Trading is gambling. Let me start there. Especially with all this "anything can be a future" nonsense lately. That being said, I've become more and more interested in how trading actually works, and how a small number of people manage to cut through the noise instead of just reacting to headlines.

I don't trade options right now, and when I started building **Omelas**, I wasn't sure if I should. So I built a playground to find out. Instead of putting real money on the line and hoping for the best, I wanted a fast place to test ideas against real market data and validate them over time with paper trading.

Omelas is definitely not a crystal ball, but it did start from [real science](https://www.youtube.com/watch?v=KZeIEiBrT_w) (Markov chains, transition probability matrices, and simulated price paths). Turns out, options aren't really for me, but strategic, systematic investing is. Building Omelas has helped me plan and evaluate trades without all the emotion and second-guessing.

## Figuring out when to invest using parameters

For me, the tricky part of investing in a stock or ETF isn't usually deciding whether I like it. It's figuring out _when_ to actually buy in, and when to stay on the sidelines.

Without a real set of rules, it's way too easy to jump in at the top out of FOMO, sell during a normal pullback, or get chewed up in a choppy sideways market. In [Omelas](https://omelas.app), the main workflow starts with picking a ticker, dialing in your strategy parameters, and seeing how those rules actually perform before you do anything.

On any stock page, you can tweak and backtest things like:

- **Trend and moving-average windows** (short and long windows) to separate real uptrends from daily noise.
- **Spread and neutral thresholds** so the strategy stays in cash during flat, choppy stretches instead of overtrading.
- **Regime detection** (using indicators like the 200-day moving average, ADX, and VIX) to flag downturns, volatility spikes, or choppy "air lock" periods.
- **Entry, exit, and risk rules**, including RSI thresholds, stop-loss and trailing stops, leverage options, and time or momentum stops.

Testing how a specific stock reacts to those parameters across 1-year, 3-year, 5-year, or all-time history has been super eye-opening. You can also stress-test your setup against synthetic scenarios (like a secular bear market, a V-shaped crash recovery, or pure whipsaw chop) or project a 3-month hypothetical future. A lot of the time, the most helpful thing Omelas tells me is simply to **WAIT**.

![the Omelas stock workspace for QQQ showing moving averages, regime bar, entry and exit markers, and capital allocation controls](/static/images/building-omelas/stock-workspace.jpg)

## Some of the tools inside Omelas

What started as a small Markov chain experiment has turned into a pretty full research workspace powered by live Yahoo Finance data:

- **Backtest & Strategy Workspace:** Save custom parameter sets per ticker, compare against a plain Buy & Hold benchmark, run a parameter sweep to find optimal trend windows, and inspect every historical trade on an interactive chart and trade ledger (complete with estimated taxes).
- **AI Strategy Analyst & Auto-Tune:** Use AI to help tune parameters for a goal you describe in plain English, or generate a quick breakdown of a strategy's edge, fragility, and blind spots.
- **Markov Chains & Monte Carlo Simulations:** The original core of the app groups daily price moves into five states (_Crash_, _Dip_, _Flat_, _Rally_, _Moon_), builds a 5x5 transition probability heatmap, and runs 30-day Monte Carlo simulations to estimate win rates and outcome ranges.
- **Power Law Research:** A separate research view focused on asymmetric upside, with tail-risk warnings, a compounder screen across your favorited tickers, and convex backtests built around Sortino and payoff ratios.
- **Favorites & Quick Navigation:** Star the tickers you actually watch and jump between them quickly with `Ctrl+K` / `⌘K`.

![the Omelas Trade History Ledger alongside trend parameter sliders, AI Strategy Analyst, AI Auto-Tune, and saved strategies](/static/images/building-omelas/parameters-and-ledger.jpg)

![the Omelas Power Law Research view showing tail-risk regime, compounder screen, and a convex backtest equity curve for QQQ](/static/images/building-omelas/power-law.jpg)

## Checking my work over time with paper trading

Backtesting is great for narrowing down ideas, but it's also really easy to fool yourself with hindsight. You can tweak sliders until a historical chart looks amazing, only to watch those same rules fall apart as soon as the market moves forward in real time.

That's why the built-in **paper trading journal** has ended up being the most useful part of Omelas for me.

When my parameters point to a good setup on a stock I'm watching, I can log a mock trade right on that ticker's page at the current market price. Then I just let time pass. Days or weeks later, I go back to the **All Trades** page, click one button to refresh the trades to the latest market prices, and see how my call actually held up.

Keeping that running log gives you a clear win/loss record, P/L per trade, and an activity heatmap across every ticker you've tested. Not to mention, it keeps you honest. There's no quietly forgetting the trades that didn't pan out. Checking my work like this over time has taught me way more about timing, patience, and which parameters actually hold up than reading market commentary ever did.

## Just to be clear

I'm not a financial advisor, and Omelas is strictly an educational and research tool, not financial advice. Models are always simplifications of messy markets, regimes change, and past probabilities never guarantee what happens next.

Still, having my own space to define rules upfront, test them on real history, and check my work with paper trades has completely changed how I approach investing. If you're trying to build a calmer, more systematic process for yourself, go poke around at [omelas.app](https://omelas.app) and see what you think!
