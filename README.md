# Wealth Operating Manual Skill (Wealth Day Protocol · v1.1)

English | [简体中文](README.zh-CN.md)

An AI Agent Skill for building a calm, durable **1-page personal investing Operating Manual** via an annual **Wealth Day** (Blocks 0–8) — replacing market forecasting, panic reactions, and tedious multi-turn Q&A with **structured one-shot tables, an offline local HTML workbook, Excel/CSV auditing, anti-ruin Zero Audit guardrails, reverse-valuation Decision Cards, and a pre-written Crash Letter**.

> Distilled from **Noah (`@antibearthesis`)**'s viral X Article *"How to master the game of money — One page, one day a year, and a lifetime to compound"* ([original X Article](https://x.com/antibearthesis/status/2130369758831034744)), backed by primary studies from Bessembinder, Morningstar *Mind the Gap*, J.P. Morgan, UBS, Berkshire Hathaway shareholder letters, and Howard Marks, and paired with a zero-dependency CSV/JSON calculator + offline HTML workbook.

> **Disclaimer**: Educational personal financial engineering and behavioral rule-setting toolkit only — not individualized licensed investment, tax, or legal advice.

---

## 3 Zero-Friction Table Modes (New in v1.1)

No more answering 15 back-and-forth chat questions one number at a time. Choose whichever fits best:

1. **One-Shot Markdown Table (Default in Chat)** — Fill [references/intake-tables.md](references/intake-tables.md) (CN or EN) once and paste it back; the agent runs the full Blocks 1–8 audit + 1-page Operating Manual + Crash Letter in **one single pass**.
2. **Offline Interactive HTML Workbook (`workbook/index.html`)** — Open [workbook/index.html](workbook/index.html) directly in Chrome/Edge/Safari (**100% local, zero network upload**). Edit Balance Sheet & Debts tables, click the 6-question Honest Mirror toggles, run live Reverse Valuation tests, switch `中文 / EN`, and click **Copy Markdown for AI**, **Export JSON**, **Import JSON/CSV**, or **Print 1-Page PDF**.
3. **Excel / Numbers CSV Workflow (`scripts/wealth-audit.mjs`)** — Export an Excel-ready UTF-8 BOM spreadsheet (`init-csv`), edit locally, and run `audit my-wealth.csv --format md` to generate copy-ready Markdown audit tables.

---

## What This Skill Covers

1. **7 Core Investing Invariants** — Stop predicting markets; measure wealth in *months of freedom*; eliminate ruin vectors first; respect power-law return concentration (`4%` US / `2.4%` global); avoid buying great companies at valuation-compression traps; treat volatility as the behavioral trigger rather than the risk; choose your honest investor archetype (`Index Builder`, `Core-and-Conviction`, or `Business Analyst`).
2. **Annual Wealth Day Protocol (Blocks 0–8)** — Structured workflow from balance sheet & cash runway to Zero Audit, 50% stress tests, Honest Mirror sizing, 4-layer payday automation, and a printable **1-page Operating Manual**.
3. **"No Card, No Buy" Decision Cards + Crash Letter** — 7-field plain-English stock cards with fundamental *Change-My-Mind Clauses* and a calm-day letter opened only at your chosen drawdown trigger (`-30%`).
4. **Zero-Dependency Deterministic Calculator (`scripts/wealth-audit.mjs`)** — Exact arithmetic for JSON/CSV profiles, Markdown dashboards (`--format md`), asymmetric loss recovery, "Company X" reverse-valuation multiple compression, and Newton-Raphson **XIRR** behavior-gap audits.

---

## Repository Structure

```text
wealth-operating-manual/
├── SKILL.md                                    # Main Wealth Day workflow & zero-Q&A UX rules
├── README.md                                   # English documentation
├── README.zh-CN.md                             # Chinese documentation
├── LICENSE                                     # MIT License
├── agents/
│   └── openai.yaml                             # Cross-agent metadata (Codex / OpenAI Agents)
├── workbook/
│   └── index.html                              # 100% offline interactive HTML workbook + 1-page PDF print
├── references/
│   ├── intake-tables.md                        # One-shot CN + EN Markdown intake tables
│   ├── core-principles-and-evidence.md         # Chapters 1–7 principles & primary citations
│   ├── wealth-day-protocol.md                  # Blocks 0–8 coaching guide, Mirror rubric & Alex example
│   ├── decision-cards-and-crash-letter.md      # 7-field Stock Decision Card & Crash Letter templates
│   └── operating-manual-template.md            # Printable 1-page Manual (EN + CN) & annual rubric
└── scripts/
    └── wealth-audit.mjs                        # Zero-dep Node.js calculator (CSV/JSON/MD/loss/valuation/XIRR)
```

---

## Installation

### Option 1: Skills CLI (`npx skills`)
```bash
npx skills add misty1999sd/wealth-operating-manual-skill
```

### Option 2: Manual Install (Antigravity / Codex / Claude Code)
```bash
git clone https://github.com/misty1999sd/wealth-operating-manual-skill.git ~/.agents/skills/wealth-operating-manual
```
For Antigravity global discovery (if not already linked automatically):
- **macOS / Linux**:
  ```bash
  ln -s ~/.agents/skills/wealth-operating-manual ~/.gemini/config/skills/wealth-operating-manual
  ```
- **Windows (PowerShell)**:
  ```powershell
  New-Item -ItemType Junction -Path "$env:USERPROFILE\.gemini\config\skills\wealth-operating-manual" -Target "$env:USERPROFILE\.agents\skills\wealth-operating-manual"
  ```

---

## Bundled Zero-Dependency Calculator Examples

Requires only **Node.js 18+** (zero `npm install`):

```bash
# 1. Export an Excel/Numbers-ready CSV template (or JSON via init-profile)
node scripts/wealth-audit.mjs init-csv --out my-wealth.csv
node scripts/wealth-audit.mjs init-profile --out my-profile.json

# 2. Run full Blocks 1-5 audit on .csv OR .json (add --format md --lang zh|en for Markdown tables)
node scripts/wealth-audit.mjs audit my-wealth.csv --format md
node scripts/wealth-audit.mjs audit my-profile.json

# 3. Check asymmetric drawdown recovery math
node scripts/wealth-audit.mjs loss-math 20 30 50 60 80 --format md

# 4. Run Block 6 reverse-valuation check (e.g., 50x -> 20x P/E over 10 years)
node scripts/wealth-audit.mjs valuation-check --entry-pe 50 --exit-pe 20 --years 10 --target-cagr 0.10 --expected-eps-cagr 0.12 --format md

# 5. Compute dollar-weighted XIRR & 30-year behavior gap vs. index benchmark
node scripts/wealth-audit.mjs xirr cashflows.json --benchmark-cagr 0.094
```

---

## Credits & Attribution

- Original essay, Wealth Day 9-block methodology, and Operating Manual framework by **Noah (`@antibearthesis`)**: [Original X Article](https://x.com/antibearthesis/status/2130369758831034744).
- Packaged into an open-source Agent Skill with bilingual table templates, an offline HTML workbook, and a deterministic CSV/JSON calculator under the MIT License.
