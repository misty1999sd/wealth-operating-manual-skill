# Wealth Day Protocol: Blocks 0–8 Coaching Guide

Run **Wealth Day** once now (~6 hours with breaks) and repeat once per year on a memorable date (e.g., birthday).

**Three Ground Rules**:
1. Keep everything in one notebook or document.
2. Be brutally honest — nobody else needs to see it.
3. **No trading on Wealth Day.** Write every portfolio action down and execute on a later day with a calm pulse.

*Every numeric cutoff below (cash months, 10% concentration, 5-year horizon, 7-day wait) is a reasoned example setting, not a universal law. Document the exact setting chosen and why.*

---

## Block 0 — Gather Everything (15 min)
Collect in one place:
- Cash & bank account balances
- Retirement / locked accounts and taxable brokerage holdings (including individual stock values)
- Realizable resale value of major sellable assets (e.g., car at resale value, not purchase price)
- Every debt balance + exact APR
- Last 3 months of **actual** total spending (every bill, grocery, takeout, subscription, transfer)
- Existing recurring automated investments

---

## Block 1 — Balance Sheet, Runway & Savings Rate (45 min)
Compute via `scripts/wealth-audit.mjs audit`:
- **Net Worth** = total assets − total liabilities
- **Cash Runway** = cash reachable within 1 week ÷ actual monthly spending
- **True Savings Rate** = `(take-home pay − all actual spending) ÷ take-home pay` (note pre-tax retirement contributions separately as extra savings)

**Reflection Prompts**:
1. Which number caught you off guard?
2. If your income stopped tomorrow, what would you be forced to sell first?

*Veteran adaptation*: Split capital into **working**, **locked**, and **lifestyle** buckets; record how much depends on one employer, one income stream, or one correlated asset.

---

## Block 2 — Months of Freedom & "Enough" (45 min)
- **Months of Freedom** = `(cash + liquid taxable investments) ÷ actual monthly spending`
  - Note locked retirement funds separately (early withdrawals often incur income tax + penalties unless qualifying under specific tax rules like IRS Rule of 55 or local equivalents).
  - Remember: taxable investments may be down when needed and trigger capital gains tax, which is why Block 1 Runway counts **cash only**.
- **Enough Target** = `annual spending × desired years of freedom` (today's dollars; a freedom horizon target, not a safe-withdrawal-rate retirement guarantee).

**Reflection Prompts**:
1. What would you stop or start doing once you reached your Enough?
2. Which current expenses genuinely buy back time, and which mostly buy status?
3. What temptation or dollar sum could lure you into a bet that risks resetting you to zero?

**Veteran adaptation**: If already past Enough, your primary job has flipped from *growing* to *not losing* — explicitly scale down tail risk accordingly.

---

## Block 3 — The Zero Audit & 50% Stress Test (45 min)
Answer **Yes / No** for each ruin vector and write an immediate remediation step for every **Yes**:

| # | Ruin Vector | Example Threshold | Why It Kills Compounding |
| :--- | :--- | :--- | :--- |
| 1 | Margin, options, or leveraged products you don't fully understand | Any `> 0` | Turns temporary `-50%` drawdowns into forced permanent wipeouts |
| 2 | High-interest debt | APR well above realistic equity returns (e.g., credit cards at 18–24%) | Paying off 24% debt earns a guaranteed after-tax 24% return |
| 3 | Cash runway below target | `< 3 months` (stable) or `< 6 months` (variable / single earner) | Forces selling equities at market bottoms during a layoff |
| 4 | Near-term cash sitting in stocks | Money needed within `~5 years` | Multi-year drawdowns can collide directly with firm cash deadlines |
| 5 | Single-asset or employer concentration | Single stock `> 10%` of investable assets, or heavy equity in own employer/industry | One company shock wipes out both portfolio and paycheck simultaneously |
| 6 | Unplanned forced-sale event | Name it explicitly (layoff, tax bill, balloon loan, business liability) | Conviction cannot help if an external creditor chooses your sell date |

**50% Stress Test**: Multiply total invested assets by `0.50`. Ask honestly: *"Could I watch that dollar figure appear on my screen without selling?"* If **No**, reduce equity weight, increase cash runway, or trim concentrated bets today.

*First-timer path (even starting with $100)*: Zero high-interest debt, zero leverage, and a growing starter cash cushion already passes the Zero Audit.

---

## Block 4 — Behavior Gap Audit (XIRR) & Honest Mirror (60 min)

### Part A — Cash-Flow-Matched Gap Audit
Do NOT compare your portfolio against a headline index chart — the index never deposited or withdrew cash on your dates.
1. Export 3–5 years of deposit/withdrawal dates and amounts + current ending balance.
2. Run `scripts/wealth-audit.mjs xirr` to calculate your true dollar-weighted return vs. putting identical deposits on identical dates into a broad index fund.
3. Measure the gap (`%` per year and 30-year compounding impact).

### Part B — 6-Question Honest Mirror (Reflection Exercise)
Score each `0`, `1`, or `2`:

1. **Multi-year track record**: Have your own picks beaten identical deposits into a comparable index over >= 3 years, after costs? (`No / Don't know = 0`, `Roughly even = 1`, `Clearly yes = 2`)
2. **Last crash behavior**: What did you do during the last major market drop? (`Sold in fear = 0`, `Froze or wasn't invested = 1`, `Followed plan or bought = 2`)
3. **Business study time**: Hours per week studying *businesses* (filings, unit economics, competitors) — NOT watching prices? (`< 1h = 0`, `1–4h = 1`, `>= 5h = 2`)
4. **Sell discipline**: Can you write a one-sentence *fundamental* reason to sell for every holding? (`None = 0`, `Some = 1`, `All = 2`)
5. **Economic clarity**: Can you explain in plain words how every company you own makes money and what protects its moat? (`No = 0`, `Some = 1`, `All = 2`)
6. **Price-checking cadence**: How often do you check portfolio prices? (`Multiple times/day = 0`, `Daily = 1`, `Weekly or less = 2`)

**Example Tier Mapping** (starting point, not a rigid verdict):
- `0–5`: **Index Builder**
- `6–9`: **Core-and-Conviction**
- `10–12`: **Business Analyst**
*Behavioral override*: If you scored high but panicked and sold in the last downturn, adopt the more cautious tier until real behavior proves otherwise.

*Veteran adaptation*: Compare dollar-weighted vs. time-weighted return to check whether timing helped or hurt; measure what fraction of lifetime gains came from your top 3 decisions; list your 3 worst mistakes and recovery duration.

---

## Block 5 — 4-Layer Portfolio Blueprint (45 min)
Fill in strict priority order:
1. **Runway**: Cash up to Block 3 target (100% of monthly surplus goes here until full, right after clearing high-interest debt).
2. **Core**: Broad, low-cost diversified index fund(s), funded **automatically on payday**.
3. **Conviction Sleeve** (if supported by Mirror):
   - Index Builder: `0%`
   - Core-and-Conviction: e.g., `10–20%` total cap, `<= 5%` per single pick (so even a total wipeout looks like an ordinary bad year, not ruin)
   - Business Analyst: self-defined cap + written rationale inside Zero Audit bounds
4. **Dry Powder**: Optional cash / short-term government bills reserved for deep market selloffs.

**Rebalancing rule**: Rebalance only once a year on Wealth Day (or via new contributions), never on breaking news.

---

## Worked Benchmark Example (`Alex`, Hypothetical)
Use `node scripts/wealth-audit.mjs init-profile` to inspect the exact worked example from the article:
- Age 32, take-home `$4,200/mo`, actual spending `$3,000/mo`, savings `$1,200/mo` (`28.6%`).
- Assets: `$9,000` cash, `$42,000` 401(k) target-date fund, `$6,500` brokerage (3 stocks, largest `$4,000`), `$13,000` car resale.
- Debts: `$3,200` credit card (`24%` APR), `$11,000` car loan (`6%` APR).
- Results: Net worth `$56,300` · Cash runway `3.0 mo` · Months of freedom `5.2 mo` · Enough (10y) `$360,000` · 50% stress test `$24,250`.
- Remediation: Pay `$3,200` card from cash immediately (runway drops to `$5,800` / `1.93 mo`) → direct 100% of `$1,200/mo` surplus to cash for ~5.2 months until hitting `4-month` target (`$12,000`) → then automate `$1,000/mo` to Index Core + `$200/mo` to Conviction Sleeve (15% cap = `$7,275`; 5% single-pick cap = `$2,425` → halt adding to `$4,000` pick and review/trim next Wealth Day).
