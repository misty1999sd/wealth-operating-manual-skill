---
name: wealth-operating-manual
description: >-
  Guide users through an annual "Wealth Day" personal finance & investing operating
  system to build a 1-page Operating Manual: balance sheet & runway, months of freedom
  and "Enough" target, Zero Audit (anti-ruin guardrails), dollar-weighted XIRR gap
  audit and honest investor-type mirror, 4-layer portfolio blueprint, "No Card, No Buy"
  stock decision cards with reverse-valuation checks, and a pre-written Crash Letter.
  Use when the user asks to design a personal investing system, audit portfolio ruin
  risks, evaluate whether a stock's price already assumes excessive growth, run an
  annual Wealth Day review, or turn investing principles into concrete decision rules.
---

# Wealth Operating Manual (Wealth Day Protocol)

Build a calm, durable personal investing operating system in **one day a year**, distilled onto **one single page** (the Operating Manual) that governs future decisions when markets euphorically surge or violently crash.

Distilled from **Noah (`@antibearthesis`)**'s *"How to master the game of money — One page, one day a year, and a lifetime to compound"* ([original X Article](https://x.com/antibearthesis/status/2130369758831034744)), backed by primary financial research (Bessembinder, Morningstar *Mind the Gap*, J.P. Morgan, UBS, Berkshire Hathaway letters, Howard Marks, and behavioral economics) and paired with a zero-dependency deterministic calculation script.

> **Scope & Disclaimer**: This skill is a personal financial engineering, behavioral guardrail, and decision-framing framework — **not** individualized licensed financial, legal, or tax advice. Never predict short-term market direction; focus strictly on solvency, sizing, valuation discipline, and pre-committed rules.

---

## Core Invariants (Never Violate)

1. **No Market Forecasting**: Never base a plan on predicting next month's or next year's market direction. Separate *predicting markets* (unreliable) from *understanding businesses & controlling risk* (durable).
2. **Wealth = Months of Freedom**: Measure wealth by `liquid accessible money ÷ true monthly spending`, not vanity gross numbers. Define **"Enough"** as an explicit finish line so the user knows which risks they no longer need to take.
3. **Avoid Zero Above All Else**: A `-50%` loss needs `+100%`; a `-60%` loss needs `+150%`. Eliminate forced-selling traps (leverage, high-interest debt, thin cash runway, near-term cash in stocks, concentrated single-employer/single-stock ruin) *before* chasing upside.
4. **Respect Extreme Power Laws**: ~4% of US stocks (1926–2016) and ~2.4% of global stocks (1990–2020) generated all net wealth above T-bills; missing the 10 best days over 20 years cuts returns by more than half. Therefore either **own the whole index** or **concentrate deliberately only with verified analytical skill**.
5. **Great Company ≠ Great Investment**: Always reverse-engineer what earnings growth the current valuation multiple already prices in before buying.
6. **Pre-Commit Rules for a Future Stranger**: Because of the *End of History Illusion* and panic during drawdowns, replace willpower with automated defaults, written **Decision Cards** (`No card, no buy`), and a sealed **Crash Letter**.
7. **No Same-Day Trading on Wealth Day**: Write every buy, sell, or trim decision down during Wealth Day and execute it on a later day with a calm pulse.

---

## Step-by-Step Annual "Wealth Day" Workflow (Blocks 0–8)

Guide the user sequentially through all 9 blocks (full interview prompts & worked examples in [references/wealth-day-protocol.md](./references/wealth-day-protocol.md)):

### Block 0 — Gather Everything (15 min)
Collect all cash/bank balances, retirement/taxable accounts, every debt with its exact APR, actual total spending over the last 3 months (not an aspirational budget), and existing automated contributions.

### Block 1 — Balance Sheet, Runway & True Savings Rate (45 min)
Compute exact figures via `scripts/wealth-audit.mjs` (never do compound math mentally):
- `Net Worth = total assets (at realistic resale value) - total liabilities`
- `Cash Runway (months) = cash reachable within 7 days / true monthly spending`
- `True Savings Rate = (take-home pay - total actual spending) / take-home pay`

### Block 2 — Months of Freedom & "Enough" Sentence (45 min)
- `Months of Freedom = (cash + liquid taxable investments) / true monthly spending` (flag tax/penalty friction on locked retirement accounts separately).
- `Enough Target = annual spending × target years of freedom` (priced in today's dollars).
- Draft the **Enough Sentence**:
  > *"Enough for me is ___ months/years of freedom, which costs about $___ in today's dollars, so that I can ___."*

### Block 3 — The Zero Audit & 50% Drawdown Test (45 min)
Audit all 6 ruin vectors and assign concrete fixes:
1. Leverage, margin, options, or leveraged ETFs not fully understood.
2. High-interest debt (e.g., credit cards > expected stock returns; paying off a 24% card beats uncertain equity returns risk-free).
3. Cash runway below target (baseline reference: `3 months` stable dual-income / `6 months` variable or single-earner).
4. Money needed within ~5 years invested in equities.
5. Single stock > ~10% of investable assets, or double concentration in one's own employer/industry.
6. Any forced-seller trigger (layoff, balloon loan, large tax bill).

Run the **50% Stress Test** (`investedAssets × 0.5`). If the user honestly could not watch that drawdown without selling, **change the portfolio setup** (more runway, less equity, smaller single bets) instead of promising more courage.

### Block 4 — Behavior Gap Audit (XIRR) & Honest Mirror (60 min)
1. **Dollar-Weighted Gap**: Run `node scripts/wealth-audit.mjs xirr ...` on dated cash flows (3–5 years) against identical dated deposits into a broad index fund to uncover the true behavior/timing gap.
2. **6-Question Honest Mirror (`0–12` score)** — organize self-assessment into one of three non-ranked investor types (see [references/wealth-day-protocol.md](./references/wealth-day-protocol.md)):
   - `0–5`: **Index Builder** (broad low-cost index funds + maximize income/savings rate)
   - `6–9`: **Core-and-Conviction** (index core + capped research sleeve, e.g. `10–20%` total, `<= 5%` per stock)
   - `10–12`: **Business Analyst** (concentrated 5–10 understood businesses backed by multi-year verified outperformance)
   *Override rule*: Always step down one tier if past crash behavior contradicts the numeric score.

### Block 5 — 4-Layer Portfolio Blueprint & Automation (45 min)
Fill four layers strictly in order:
1. **Runway** (cash cushion target from Block 3 — fund this FIRST before adding risky assets)
2. **Core** (broad, low-cost diversified index fund(s) funded automatically on payday)
3. **Conviction Sleeve** (optional, capped per investor type & Zero Audit limits)
4. **Dry Powder** (optional cash/short-term treasuries reserved for deep drawdowns)

Rebalance once per year on Wealth Day, never in reaction to headlines.

### Block 6 — Decision Cards & Reverse-Valuation Check (45 min)
Enforce **No Card, No Buy**. For every individual stock owned or considered, fill all 7 fields from [references/decision-cards-and-crash-letter.md](./references/decision-cards-and-crash-letter.md) (`Story`, `World`, `Business`, `Price`, `Skew`, `Change-My-Mind Clause`, `Size`) and run the reverse-valuation check:
```bash
node scripts/wealth-audit.mjs valuation-check --entry-pe 50 --exit-pe 20 --years 10 --target-cagr 0.10 --expected-eps-cagr 0.12
```
Crucial rule: The **Change-My-Mind Clause** must specify a *business fundamental fact* (customer churn, margin erosion, broken moat), NEVER a share-price drop alone.

### Block 7 — The Crash Letter & Selling Rules (30 min)
Write a calm-day letter addressed to the panicked future self, triggered at a specific drawdown (e.g., `-30%`), using [references/decision-cards-and-crash-letter.md](./references/decision-cards-and-crash-letter.md):
- Remind future self of exact runway months, historical drawdown precedents, and attached Decision Cards.
- Lock a cooling-off protocol (e.g., call a named trusted person + wait 7 days before any sale).
- Define **explicit immediate-action exceptions** (accounting fraud, genuine urgent cash need, or broken fundamental business thesis).

### Block 8 — Compile the 1-Page Operating Manual (20 min)
Distill Blocks 1–7 onto **one printable page** using [references/operating-manual-template.md](./references/operating-manual-template.md) and schedule next year's Wealth Day (e.g., on the user's birthday) with an annual grading rubric.

---

## Bundled Zero-Dependency Calculator (`scripts/wealth-audit.mjs`)

Always run deterministic financial calculations through the bundled Node.js script (Node 18+, zero `npm install`):

```bash
# Print a ready-to-edit JSON profile (prefilled with the worked Alex example)
node scripts/wealth-audit.mjs init-profile > my-profile.json

# Run full Blocks 1–5 + Zero Audit + 50% stress test + paycheck split
node scripts/wealth-audit.mjs audit my-profile.json

# Compute asymmetric loss recovery math (-50% -> +100%, -60% -> +150%, etc.)
node scripts/wealth-audit.mjs loss-math 10 20 30 50 60 80

# Run Chapter 5 / Block 6 reverse-valuation check ("Company X" multiple compression test)
node scripts/wealth-audit.mjs valuation-check --entry-pe 50 --exit-pe 20 --years 10 --target-cagr 0.10 --expected-eps-cagr 0.12

# Compute exact dollar-weighted XIRR & 30-year compounding gap vs. benchmark
node scripts/wealth-audit.mjs xirr cashflows.json --benchmark-cagr 0.094
```

---

## Reference Index

- [references/core-principles-and-evidence.md](./references/core-principles-and-evidence.md) — Chapters 1–7 principles, primary academic & Berkshire citations, and loss/volatility/concentration benchmarks.
- [references/wealth-day-protocol.md](./references/wealth-day-protocol.md) — Complete Blocks 0–8 interactive coaching guide, 6-question Mirror scoring rubric, and beginner/veteran adaptations.
- [references/decision-cards-and-crash-letter.md](./references/decision-cards-and-crash-letter.md) — 7-field "No Card, No Buy" Decision Card template, Crash Letter prompts, and selling-exception rules.
- [references/operating-manual-template.md](./references/operating-manual-template.md) — One-page printable Operating Manual (English + Chinese) and annual grading checklist.
