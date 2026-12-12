---
name: wealth-operating-manual
description: >-
  Guide users through an annual "Wealth Day" personal finance & investing operating
  system to build a 1-page Operating Manual using low-friction structured tables,
  Excel/CSV templates, or a local offline HTML workbook (never tedious multi-turn Q&A):
  balance sheet & runway, months of freedom and "Enough" target, Zero Audit (anti-ruin
  guardrails), dollar-weighted XIRR gap audit and honest investor-type mirror, 4-layer
  portfolio blueprint, "No Card, No Buy" stock decision cards with reverse-valuation
  checks, and a pre-written Crash Letter. Use when the user asks to run an annual
  financial review, audit portfolio ruin risks, evaluate valuation compression, or turn
  investing rules into a 1-page Operating Manual.
---

# Wealth Operating Manual (Wealth Day Protocol · v1.1)

Build a calm, durable personal investing operating system in **one day a year**, distilled onto **one single page** (the Operating Manual) that governs future decisions when markets surge or violently crash.

Distilled from **Noah (`@antibearthesis`)**'s *"How to master the game of money"* ([original X Article](https://x.com/antibearthesis/status/2130369758831034744)), backed by primary financial research (Bessembinder, Morningstar *Mind the Gap*, J.P. Morgan, UBS, Berkshire Hathaway letters, Howard Marks) and paired with a zero-dependency CSV/JSON audit calculator + an offline local HTML workbook.

> **Scope & Disclaimer**: Personal financial engineering and behavioral guardrail framework only — **not** individualized licensed investment, legal, or tax advice.

---

## Interaction UX Rule (CRITICAL — Zero Tedious Interrogation)

**NEVER interrogate the user across 10+ back-and-forth Q&A turns asking one number at a time.**

At the start of a Wealth Day session, immediately offer the user **three low-friction table options** (defaulting straight to **Option A** unless they ask otherwise):

1. **Option A — One-Shot Markdown Table (Default in Chat)**
   Present the single compact table from [references/intake-tables.md](./references/intake-tables.md) (Balance Sheet + Zero Audit checkboxes + 6-Question Mirror quick-pick). The user edits/pastes it back **once** (leaving unknowns blank), and you run `scripts/wealth-audit.mjs` to deliver the **complete Blocks 1–8 audit table + 1-page Operating Manual + Crash Letter in ONE pass**.
2. **Option B — Offline Interactive HTML Workbook (Best Visual Experience & 100% Private)**
   Point the user to the bundled single-file local workbook [workbook/index.html](./workbook/index.html) (runs 100% offline in Chrome/Edge/Safari, zero data leaves the machine). They fill structured tables, click Mirror toggles, test reverse valuation live, and click **Copy Markdown**, **Export JSON**, or **Print 1-Page PDF**.
3. **Option C — Excel / Numbers CSV Spreadsheet**
   Generate a ready-to-edit spreadsheet template (`node scripts/wealth-audit.mjs init-csv > my-wealth.csv`) and audit it directly once filled (`node scripts/wealth-audit.mjs audit my-wealth.csv --format md`).

**Output Presentation Rule**: Always present audit results using **clean Markdown summary tables** (Balance Sheet table, Zero Audit red-flag table, 4-Layer Allocation table, Switching/Valuation table) rather than walls of prose.

---

## Core Invariants (Never Violate)

1. **No Market Forecasting**: Separate unreliable macro forecasting from durable risk control and business analysis.
2. **Wealth = Months of Freedom**: Measure wealth by `liquid accessible money ÷ true monthly spending`; define **"Enough"** as a finish line.
3. **Avoid Zero Above All Else**: `-50%` needs `+100%`; `-60%` needs `+150%`. Eliminate leverage, high-interest debt, thin runway, near-term equity exposure, and forced-sale triggers before chasing upside.
4. **Respect Extreme Power Laws**: ~4% of US stocks (1926–2016) and ~2.4% of global stocks (1990–2020) drove all net wealth above T-bills. Either own the broad index or concentrate deliberately only with verified skill.
5. **Great Company ≠ Great Investment**: Always run `valuation-check` to expose the earnings growth already baked into the current P/E multiple.
6. **Pre-Commit Rules for a Future Stranger**: Replace crash-day willpower with payday automation, **"No Card, No Buy"** Decision Cards, and a sealed **Crash Letter**.
7. **No Same-Day Trading on Wealth Day**: Write every portfolio change down and execute on a later day with a calm pulse.

---

## Annual "Wealth Day" Workflow (Blocks 0–8)

Full block logic and beginner/veteran adaptations live in [references/wealth-day-protocol.md](./references/wealth-day-protocol.md). Execute in **2 fast passes** instead of 9 separate turns:

### Pass 1 — Single-Table Intake (Blocks 0–4 Data)
Present the unified intake table from [references/intake-tables.md](./references/intake-tables.md) (or read the user's `.csv` / `.json` / workbook export):
- **Block 0–2**: Cash reachable within 7 days, taxable investments, locked retirement, sellable resale assets, debts + exact APR, monthly take-home pay, **actual** monthly total spending (3-month average), and target years of freedom (`Enough`).
- **Block 3 (Zero Audit)**: Margin/options flag, money needed within 5 years in stocks, largest single stock & employer stock value, runway target (`3` or `6` months), and named forced-sale risk.
- **Block 4 (Mirror & Optional XIRR)**: Quick `0 / 1 / 2` selection across the 6 Honest Mirror questions + optional dated cashflows for XIRR gap calculation.

### Pass 2 — Automated Audit & Complete Deliverable Generation (Blocks 1–8)
1. Run deterministic math via `scripts/wealth-audit.mjs` (never compute compound math mentally):
   ```bash
   # Auto-detects .json OR .csv; pass --format md for instant copy-ready Markdown dashboard tables
   node scripts/wealth-audit.mjs audit my-wealth.csv --format md
   node scripts/wealth-audit.mjs audit my-profile.json --format md

   # Generate editable CSV (Excel-safe UTF-8 BOM) or JSON templates
   node scripts/wealth-audit.mjs init-csv > my-wealth.csv
   node scripts/wealth-audit.mjs init-profile > my-profile.json

   # Asymmetric drawdown table, Reverse Valuation check, and XIRR behavior-gap check
   node scripts/wealth-audit.mjs loss-math 20 30 50 60 80
   node scripts/wealth-audit.mjs valuation-check --entry-pe 50 --exit-pe 20 --years 10 --target-cagr 0.10 --expected-eps-cagr 0.12
   node scripts/wealth-audit.mjs xirr cashflows.json --benchmark-cagr 0.094
   ```
2. Present a concise **Audit Dashboard** (structured tables: Net Worth & Runway, Zero Audit Flags + exact payoff/rebuild timeline, 50% Stress Test, Honest Mirror archetype, and 4-Layer payday automation split).
3. If the user holds or wants individual stocks, provide the **7-field Decision Card table** (`No Card, No Buy`) from [references/decision-cards-and-crash-letter.md](./references/decision-cards-and-crash-letter.md).
4. Generate the user's ready-to-print **1-Page Operating Manual** + **Sealed Crash Letter** using [references/operating-manual-template.md](./references/operating-manual-template.md).

---

## Reference & Tool Index

- [workbook/index.html](./workbook/index.html) — Offline privacy-first interactive Wealth Day HTML workbook (live tables, Zero Audit, Mirror toggles, reverse valuation, 1-click Copy Markdown / Export JSON / Print 1-Page PDF).
- [references/intake-tables.md](./references/intake-tables.md) — One-shot Markdown intake tables (CN + EN) to eliminate multi-turn Q&A friction.
- [references/core-principles-and-evidence.md](./references/core-principles-and-evidence.md) — Chapters 1–7 principles and primary empirical sources.
- [references/wealth-day-protocol.md](./references/wealth-day-protocol.md) — Detailed Blocks 0–8 coaching guide, Mirror rubric, and Alex benchmark.
- [references/decision-cards-and-crash-letter.md](./references/decision-cards-and-crash-letter.md) — 7-field Stock Decision Card & Crash Letter templates.
- [references/operating-manual-template.md](./references/operating-manual-template.md) — Printable 1-page Operating Manual (EN + CN) & annual grading rubric.
