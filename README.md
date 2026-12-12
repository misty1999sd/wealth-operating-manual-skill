# Wealth Operating Manual Skill (Wealth Day Protocol)

English | [简体中文](README.zh-CN.md)

An AI Agent Skill for building a calm, durable **1-page personal investing Operating Manual** via an annual **Wealth Day** (Blocks 0–8) — replacing market forecasting and panic reactions with anti-ruin guardrails, honest investor sizing, reverse-valuation Decision Cards, and a pre-written Crash Letter.

> Distilled from **Noah (`@antibearthesis`)**'s viral X Article *"How to master the game of money — One page, one day a year, and a lifetime to compound"* ([original X Article](https://x.com/antibearthesis/status/2130369758831034744)), backed by primary studies from Bessembinder, Morningstar *Mind the Gap*, J.P. Morgan, UBS, Berkshire Hathaway shareholder letters, and Howard Marks, and paired with a zero-dependency Node.js financial audit calculator.

> **Disclaimer**: Educational personal financial engineering and behavioral rule-setting toolkit only — not individualized licensed investment, tax, or legal advice.

---

## What This Skill Covers

1. **7 Core Investing Invariants** — Stop predicting markets; measure wealth in *months of freedom*; eliminate ruin vectors first; respect power-law return concentration (`4%` US / `2.4%` global); avoid buying great companies at valuation-compression traps; treat volatility as the behavioral trigger rather than the risk; choose your honest investor archetype (`Index Builder`, `Core-and-Conviction`, or `Business Analyst`).
2. **Annual Wealth Day Protocol (Blocks 0–8)** — Structured 9-step walkthrough taking ~6 hours once a year (from raw account gathering to a printable **1-page Operating Manual**).
3. **"No Card, No Buy" Decision Cards + Crash Letter** — 7-field plain-English stock cards with fundamental *Change-My-Mind Clauses* and a calm-day letter opened only at your chosen drawdown trigger (`-30%`).
4. **Zero-Dependency Deterministic Calculator (`scripts/wealth-audit.mjs`)** — Exact arithmetic for Net Worth, Cash Runway, Months of Freedom, Enough Target, Zero Audit flags, 50% stress tests, asymmetric loss recovery, "Company X" reverse-valuation multiple compression, and Newton-Raphson **XIRR** behavior-gap audits.

---

## Repository Structure

```text
wealth-operating-manual/
├── SKILL.md                                    # Main Wealth Day agent workflow & invariants
├── README.md                                   # English documentation
├── README.zh-CN.md                             # Chinese documentation
├── LICENSE                                     # MIT License
├── agents/
│   └── openai.yaml                             # Cross-agent metadata (Codex / OpenAI Agents)
├── references/
│   ├── core-principles-and-evidence.md         # Chapters 1–7 principles & primary citations
│   ├── wealth-day-protocol.md                  # Blocks 0–8 coaching guide, Mirror rubric & Alex example
│   ├── decision-cards-and-crash-letter.md      # 7-field Stock Decision Card & Crash Letter templates
│   └── operating-manual-template.md            # Printable 1-page Manual (EN + CN) & annual rubric
└── scripts/
    └── wealth-audit.mjs                        # Zero-dep Node.js calculator (audit/loss/valuation/XIRR)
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
# 1. Generate an editable Wealth Day JSON profile (prefilled with the Alex example)
node scripts/wealth-audit.mjs init-profile > my-profile.json

# 2. Run full Blocks 1-5 balance sheet, Enough target, Zero Audit & Mirror scoring
node scripts/wealth-audit.mjs audit my-profile.json

# 3. Check asymmetric drawdown recovery math
node scripts/wealth-audit.mjs loss-math 20 30 50 60 80

# 4. Run Block 6 reverse-valuation check (e.g., 50x -> 20x P/E over 10 years)
node scripts/wealth-audit.mjs valuation-check --entry-pe 50 --exit-pe 20 --years 10 --target-cagr 0.10 --expected-eps-cagr 0.12

# 5. Compute dollar-weighted XIRR & 30-year behavior gap vs. index benchmark
node scripts/wealth-audit.mjs xirr cashflows.json --benchmark-cagr 0.094
```

---

## Credits & Attribution

- Original essay, Wealth Day 9-block methodology, and Operating Manual framework by **Noah (`@antibearthesis`)**: [Original X Article](https://x.com/antibearthesis/status/2130369758831034744).
- Packaged into an open-source Agent Skill with bilingual templates and a deterministic financial audit calculator under the MIT License.
