#!/usr/bin/env node
/**
 * wealth-audit.mjs
 * Zero-dependency deterministic calculator for the Wealth Operating Manual (Wealth Day).
 *
 * Subcommands:
 *   init-profile                     Output a ready-to-edit JSON profile (hypothetical Alex benchmark)
 *   audit <profile.json>             Run Blocks 1-5 math, Zero Audit, 50% stress test & investor mirror
 *   loss-math <pct1> [pct2 ...]      Compute asymmetric gain required to recover from drawdowns
 *   valuation-check [options]        Chapter 5 / Block 6 "Company X" reverse-valuation stress test
 *   xirr <cashflows.json> [options]  Block 4 dollar-weighted XIRR & 30-year behavior gap calculator
 *
 * Requirements: Node.js 18+. Zero npm dependencies.
 */

import fs from 'node:fs';
import path from 'node:path';

const ALEX_EXAMPLE_PROFILE = {
  name: 'Alex (Hypothetical Example)',
  currency: 'USD',
  takeHomeMonthly: 4200,
  actualSpendingMonthly: 3000,
  preTaxRetirementMonthly: 0,
  assets: {
    cashReachableWithin7Days: 9000,
    taxableInvestments: 6500,
    lockedRetirement: 42000,
    otherSellableAssetsResale: 13000,
  },
  debts: [
    { name: 'Credit Card', balance: 3200, apr: 0.24 },
    { name: 'Car Loan', balance: 11000, apr: 0.06 },
  ],
  positions: {
    largestSingleStockValue: 4000,
    employerStockValue: 0,
    usesMarginOrUnfamiliarOptions: false,
    nearTermCashInStocks5Yr: 0,
  },
  targets: {
    yearsOfFreedom: 10,
    runwayMonthsTarget: 4,
    highInterestDebtThresholdApr: 0.10,
    maxSingleStockOverallPct: 0.10,
    sleeveCapPct: 0.15,
    sleeveSinglePickCapPct: 0.05,
  },
  mirrorAnswers: {
    beatIndex3YrAfterCosts: 1,
    lastBigDropAction: 1,
    hoursPerWeekStudyingBusinesses: 1,
    oneSentenceSellReasonForAll: 1,
    explainEconomicsAndMoat: 2,
    priceCheckFrequency: 1,
  },
};

function round(n, digits = 2) {
  const f = 10 ** digits;
  return Math.round((n + Number.EPSILON) * f) / f;
}

function cmdInitProfile() {
  console.log(JSON.stringify(ALEX_EXAMPLE_PROFILE, null, 2));
}

function readJsonFile(filePath) {
  const abs = path.resolve(filePath);
  const raw = fs.readFileSync(abs, 'utf8').replace(/^\uFEFF/, '');
  return { abs, data: JSON.parse(raw) };
}

function cmdAudit(filePath) {
  if (!filePath) throw new Error('Usage: node scripts/wealth-audit.mjs audit <profile.json>');
  const { abs, data: p } = readJsonFile(filePath);

  const a = p.assets || {};
  const cash = Number(a.cashReachableWithin7Days || 0);
  const taxable = Number(a.taxableInvestments || 0);
  const locked = Number(a.lockedRetirement || 0);
  const other = Number(a.otherSellableAssetsResale || 0);
  const totalAssets = cash + taxable + locked + other;

  const debts = Array.isArray(p.debts) ? p.debts : [];
  const totalDebts = debts.reduce((s, d) => s + Number(d.balance || 0), 0);
  const netWorth = totalAssets - totalDebts;

  const spend = Number(p.actualSpendingMonthly || 0);
  const takeHome = Number(p.takeHomeMonthly || 0);
  if (spend <= 0) throw new Error('actualSpendingMonthly must be > 0');

  const monthlySurplus = takeHome - spend;
  const savingsRatePct = takeHome > 0 ? (monthlySurplus / takeHome) * 100 : 0;

  const cashRunwayMonths = cash / spend;
  const liquidMonthsOfFreedom = (cash + taxable) / spend;
  const lockedMonthsEquivalent = locked / spend;

  const t = p.targets || {};
  const yearsOfFreedom = Number(t.yearsOfFreedom || 10);
  const enoughTarget = spend * 12 * yearsOfFreedom;

  const investableAssets = taxable + locked;
  const drawdown50TestLoss = investableAssets * 0.5;

  // Block 3: Zero Audit
  const highAprCutoff = Number(t.highInterestDebtThresholdApr ?? 0.10);
  const highInterestDebts = debts.filter((d) => Number(d.apr || 0) >= highAprCutoff && Number(d.balance || 0) > 0);
  const highInterestDebtTotal = highInterestDebts.reduce((s, d) => s + Number(d.balance || 0), 0);
  const runwayTargetMonths = Number(t.runwayMonthsTarget || 3);
  const runwayTargetAmount = runwayTargetMonths * spend;

  const pos = p.positions || {};
  const largestSingle = Number(pos.largestSingleStockValue || 0);
  const largestSinglePct = investableAssets > 0 ? largestSingle / investableAssets : 0;
  const maxSingleOverallPct = Number(t.maxSingleStockOverallPct ?? 0.10);

  const zeroAuditFlags = [];
  if (pos.usesMarginOrUnfamiliarOptions) {
    zeroAuditFlags.push({ code: 'LEVERAGE_OR_OPTIONS', severity: 'CRITICAL', detail: 'Margin, options, or unfamiliar leveraged products can force permanent ruin in a 50% drawdown.' });
  }
  if (highInterestDebtTotal > 0) {
    zeroAuditFlags.push({
      code: 'HIGH_INTEREST_DEBT',
      severity: 'HIGH',
      amount: highInterestDebtTotal,
      detail: `Pay off high-interest debt (${highInterestDebts.map((d) => `${d.name} @ ${round(d.apr * 100, 1)}%`).join(', ')}) before adding equity risk.`,
    });
  }
  const cashAfterHighDebt = Math.max(0, cash - highInterestDebtTotal);
  const runwayAfterHighDebtMonths = cashAfterHighDebt / spend;
  if (cashRunwayMonths < runwayTargetMonths || runwayAfterHighDebtMonths < runwayTargetMonths) {
    const gapToRunway = Math.max(0, runwayTargetAmount - cashAfterHighDebt);
    const monthsToRebuild = monthlySurplus > 0 ? gapToRunway / monthlySurplus : null;
    zeroAuditFlags.push({
      code: 'THIN_RUNWAY',
      severity: 'HIGH',
      currentMonthsBeforeDebtPayoff: round(cashRunwayMonths, 2),
      monthsAfterPayingHighDebt: round(runwayAfterHighDebtMonths, 2),
      targetMonths: runwayTargetMonths,
      targetAmount: round(runwayTargetAmount, 2),
      cashGapAfterDebtPayoff: round(gapToRunway, 2),
      monthsOfSurplusToFill: monthsToRebuild !== null ? round(monthsToRebuild, 2) : null,
      detail: 'Direct 100% of monthly surplus to cash until runway target is funded.',
    });
  }
  if (Number(pos.nearTermCashInStocks5Yr || 0) > 0) {
    zeroAuditFlags.push({
      code: 'NEAR_TERM_CASH_IN_STOCKS',
      severity: 'HIGH',
      amount: Number(pos.nearTermCashInStocks5Yr),
      detail: 'Money needed within ~5 years should sit outside equities.',
    });
  }
  if (largestSinglePct > maxSingleOverallPct) {
    zeroAuditFlags.push({
      code: 'SINGLE_STOCK_CONCENTRATION',
      severity: 'MEDIUM',
      largestSinglePct: round(largestSinglePct * 100, 2),
      limitPct: round(maxSingleOverallPct * 100, 2),
      detail: 'Single position exceeds Zero Audit concentration limit.',
    });
  }
  if (Number(pos.employerStockValue || 0) > 0 && investableAssets > 0 && (Number(pos.employerStockValue) / investableAssets) > 0.10) {
    zeroAuditFlags.push({
      code: 'EMPLOYER_DOUBLE_CONCENTRATION',
      severity: 'MEDIUM',
      detail: 'Heavy stake in own employer correlates job-loss risk with portfolio drawdown.',
    });
  }

  // Block 4: Honest Mirror
  const m = p.mirrorAnswers || {};
  const mirrorKeys = [
    'beatIndex3YrAfterCosts',
    'lastBigDropAction',
    'hoursPerWeekStudyingBusinesses',
    'oneSentenceSellReasonForAll',
    'explainEconomicsAndMoat',
    'priceCheckFrequency',
  ];
  const mirrorScore = mirrorKeys.reduce((s, k) => s + Number(m[k] || 0), 0);
  let investorType = 'Index Builder';
  if (mirrorScore >= 10) investorType = 'Business Analyst';
  else if (mirrorScore >= 6) investorType = 'Core-and-Conviction';

  const behavioralOverride = Number(m.lastBigDropAction ?? 1) === 0 && investorType !== 'Index Builder';
  const recommendedType = behavioralOverride
    ? (investorType === 'Business Analyst' ? 'Core-and-Conviction' : 'Index Builder')
    : investorType;

  // Block 5: Blueprint & Limits
  const sleeveCapPct = recommendedType === 'Index Builder' ? 0 : Number(t.sleeveCapPct ?? 0.15);
  const sleeveCapAmount = investableAssets * sleeveCapPct;
  const sleeveSinglePickCapPct = recommendedType === 'Index Builder' ? 0 : Number(t.sleeveSinglePickCapPct ?? 0.05);
  const sleeveSinglePickCapAmount = investableAssets * sleeveSinglePickCapPct;

  const overSinglePickCap = sleeveSinglePickCapAmount > 0 && largestSingle > sleeveSinglePickCapAmount;
  const autoCoreMonthly = monthlySurplus > 0 ? round(monthlySurplus * (1 - sleeveCapPct), 2) : 0;
  const autoSleeveMonthly = monthlySurplus > 0 ? round(monthlySurplus * sleeveCapPct, 2) : 0;

  console.log(JSON.stringify({
    ok: zeroAuditFlags.length === 0 && !overSinglePickCap,
    profile: p.name || path.basename(abs),
    currency: p.currency || 'USD',
    block1_balanceSheet: {
      totalAssets: round(totalAssets, 2),
      totalDebts: round(totalDebts, 2),
      netWorth: round(netWorth, 2),
      cashRunwayMonths: round(cashRunwayMonths, 2),
      monthlySurplus: round(monthlySurplus, 2),
      trueSavingsRatePct: round(savingsRatePct, 2),
      preTaxRetirementMonthly: Number(p.preTaxRetirementMonthly || 0),
    },
    block2_freedomAndEnough: {
      liquidMonthsOfFreedom: round(liquidMonthsOfFreedom, 2),
      lockedRetirementMonthsEquivalent: round(lockedMonthsEquivalent, 2),
      yearsOfFreedomTarget: yearsOfFreedom,
      enoughTargetTodaysCurrency: round(enoughTarget, 2),
      progressToEnoughLiquidPct: round(((cash + taxable) / enoughTarget) * 100, 2),
      progressToEnoughWithLockedPct: round(((cash + taxable + locked) / enoughTarget) * 100, 2),
    },
    block3_zeroAudit: {
      passed: zeroAuditFlags.length === 0,
      investableAssets: round(investableAssets, 2),
      drawdown50StressTestLoss: round(drawdown50TestLoss, 2),
      drawdown50RemainingValue: round(investableAssets - drawdown50TestLoss, 2),
      flags: zeroAuditFlags,
    },
    block4_honestMirror: {
      scoreOutOf12: mirrorScore,
      rawInvestorType: investorType,
      behavioralOverrideTriggered: behavioralOverride,
      recommendedInvestorType: recommendedType,
    },
    block5_portfolioBlueprint: {
      sleeveCapPct: round(sleeveCapPct * 100, 2),
      sleeveCapAmount: round(sleeveCapAmount, 2),
      singlePickCapPct: round(sleeveSinglePickCapPct * 100, 2),
      singlePickCapAmount: round(sleeveSinglePickCapAmount, 2),
      largestSingleStockValue: round(largestSingle, 2),
      largestSingleExceedsSleevePickCap: overSinglePickCap,
      postRunwayAutomatedSplit: {
        coreMonthly: autoCoreMonthly,
        sleeveMonthly: autoSleeveMonthly,
      },
    },
  }, null, 2));
}

function cmdLossMath(args) {
  const pcts = args.length > 0 ? args.map(Number) : [10, 20, 30, 40, 50, 60, 70, 80, 90];
  const rows = pcts.map((pct) => {
    const loss = pct > 1 ? pct / 100 : pct;
    if (loss <= 0 || loss >= 1) throw new Error(`Loss percentage must be between 0 and 100 (got ${pct})`);
    const gainNeeded = loss / (1 - loss);
    const yearsAt8Pct = Math.log(1 + gainNeeded) / Math.log(1.08);
    const yearsAt10Pct = Math.log(1 + gainNeeded) / Math.log(1.10);
    return {
      drawdownPct: -round(loss * 100, 1),
      gainRequiredPct: round(gainNeeded * 100, 1),
      recoveryYearsAt8PctCagr: round(yearsAt8Pct, 1),
      recoveryYearsAt10PctCagr: round(yearsAt10Pct, 1),
    };
  });
  console.log(JSON.stringify({ formula: 'gainRequired = loss / (1 - loss)', rows }, null, 2));
}

function cmdValuationCheck(args) {
  let entryPe = 50;
  let exitPe = 20;
  let years = 10;
  let targetCagr = 0.10;
  let expectedEpsCagr = null;

  for (let i = 0; i < args.length; i++) {
    const t = args[i];
    if (t === '--entry-pe') entryPe = Number(args[++i]);
    else if (t === '--exit-pe') exitPe = Number(args[++i]);
    else if (t === '--years') years = Number(args[++i]);
    else if (t === '--target-cagr') targetCagr = Number(args[++i]);
    else if (t === '--expected-eps-cagr') expectedEpsCagr = Number(args[++i]);
    else throw new Error(`Unknown option for valuation-check: ${t}`);
  }

  if (entryPe <= 0 || exitPe <= 0 || years <= 0) {
    throw new Error('entry-pe, exit-pe, and years must all be > 0');
  }
  const targetRate = targetCagr > 1 ? targetCagr / 100 : targetCagr;
  const targetTotalMultiple = (1 + targetRate) ** years;
  const multipleCompressionFactor = exitPe / entryPe;
  const requiredEarningsMultiple = targetTotalMultiple / multipleCompressionFactor;
  const requiredEpsCagr = requiredEarningsMultiple ** (1 / years) - 1;

  const out = {
    inputs: {
      entryPe,
      exitPe,
      years,
      targetAnnualReturnPct: round(targetRate * 100, 2),
    },
    multipleDrag: {
      multipleChangePct: round((multipleCompressionFactor - 1) * 100, 2),
      annualizedMultipleDragPct: round((multipleCompressionFactor ** (1 / years) - 1) * 100, 2),
    },
    requiredToHitTarget: {
      targetMarketCapMultiple: round(targetTotalMultiple, 3),
      requiredEarningsMultiple: round(requiredEarningsMultiple, 2),
      requiredEarningsCagrPct: round(requiredEpsCagr * 100, 2),
    },
  };

  if (expectedEpsCagr !== null) {
    const epsRate = expectedEpsCagr > 1 ? expectedEpsCagr / 100 : expectedEpsCagr;
    const expectedEarningsMultiple = (1 + epsRate) ** years;
    const endingValueMultiple = expectedEarningsMultiple * multipleCompressionFactor;
    const impliedInvestorCagr = endingValueMultiple ** (1 / years) - 1;
    out.underExpectedGrowth = {
      expectedEpsCagrPct: round(epsRate * 100, 2),
      expectedEarningsMultiple: round(expectedEarningsMultiple, 2),
      endingPortfolioMultiple: round(endingValueMultiple, 3),
      impliedInvestorCagrPct: round(impliedInvestorCagr * 100, 2),
      shortfallVsTargetPctPts: round((impliedInvestorCagr - targetRate) * 100, 2),
      verdict: impliedInvestorCagr >= targetRate
        ? 'MEETS_TARGET'
        : (impliedInvestorCagr < 0.04 ? 'GREAT_COMPANY_TERRIBLE_PRICE_RISK' : 'BELOW_TARGET'),
    };
  }

  console.log(JSON.stringify(out, null, 2));
}

function computeXirr(flows) {
  // flows: [{ date: 'YYYY-MM-DD', amount: number }]
  // Convention: deposits/investments are negative, withdrawals & final ending portfolio value are positive.
  if (flows.length < 2) throw new Error('Need at least 2 cash flows for XIRR');
  const parsed = flows.map((f) => ({
    t: new Date(f.date).getTime(),
    amount: Number(f.amount),
  })).sort((a, b) => a.t - b.t);

  const hasPos = parsed.some((f) => f.amount > 0);
  const hasNeg = parsed.some((f) => f.amount < 0);
  if (!hasPos || !hasNeg) {
    throw new Error('XIRR requires at least one negative cash flow (deposit) and one positive cash flow (ending value/withdrawal).');
  }

  const t0 = parsed[0].t;
  const years = parsed.map((f) => (f.t - t0) / (365.0 * 86400 * 1000));

  const npv = (r) => parsed.reduce((acc, f, idx) => acc + f.amount / ((1 + r) ** years[idx]), 0);
  const dnpv = (r) => parsed.reduce((acc, f, idx) => {
    const y = years[idx];
    return y === 0 ? acc : acc - (y * f.amount) / ((1 + r) ** (y + 1));
  }, 0);

  let rate = 0.08;
  for (let iter = 0; iter < 100; iter++) {
    const val = npv(rate);
    const der = dnpv(rate);
    if (Math.abs(val) < 1e-8) return rate;
    if (Math.abs(der) < 1e-12) break;
    const next = rate - val / der;
    if (next <= -0.9999) {
      rate = (rate - 0.9999) / 2;
    } else {
      rate = next;
    }
  }
  // Bisection fallback for extreme cash flows
  let lo = -0.95;
  let hi = 5.0;
  for (let i = 0; i < 120; i++) {
    const mid = (lo + hi) / 2;
    if (npv(lo) * npv(mid) <= 0) hi = mid;
    else lo = mid;
  }
  return (lo + hi) / 2;
}

function cmdXirr(args) {
  let filePath = null;
  let benchmarkCagr = null;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--benchmark-cagr') benchmarkCagr = Number(args[++i]);
    else if (!filePath) filePath = args[i];
  }
  if (!filePath) throw new Error('Usage: node scripts/wealth-audit.mjs xirr <cashflows.json> [--benchmark-cagr 0.094]');
  const { data: flows } = readJsonFile(filePath);
  const xirr = computeXirr(flows);

  const out = {
    cashFlowCount: flows.length,
    dollarWeightedXirrPct: round(xirr * 100, 2),
  };

  if (benchmarkCagr !== null) {
    const b = benchmarkCagr > 1 ? benchmarkCagr / 100 : benchmarkCagr;
    const gapPts = (xirr - b) * 100;
    const start10kActual30y = 10000 * ((1 + xirr) ** 30);
    const start10kBench30y = 10000 * ((1 + b) ** 30);
    out.vsBenchmark = {
      benchmarkCagrPct: round(b * 100, 2),
      behaviorGapPctPts: round(gapPts, 2),
      illustrative10kOver30YrActual: round(start10kActual30y, 0),
      illustrative10kOver30YrBenchmark: round(start10kBench30y, 0),
      illustrative30YrCompoundingDiff: round(start10kActual30y - start10kBench30y, 0),
    };
  }

  console.log(JSON.stringify(out, null, 2));
}

function printHelp() {
  console.log(`Wealth Operating Manual Calculator (zero dependencies)

Commands:
  init-profile                                   Print editable JSON profile (Alex example)
  audit <profile.json>                           Run Wealth Day Blocks 1-5 + Zero Audit + Mirror
  loss-math [pct1 pct2 ...]                      Asymmetric drawdown recovery table
  valuation-check --entry-pe N --exit-pe M       Reverse-valuation multiple compression check
                  --years Y --target-cagr R
                  [--expected-eps-cagr G]
  xirr <cashflows.json> [--benchmark-cagr R]     Dollar-weighted XIRR & 30-yr behavior gap`);
}

function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  if (!cmd || cmd === '--help' || cmd === '-h') {
    printHelp();
    return;
  }
  if (cmd === 'init-profile') cmdInitProfile();
  else if (cmd === 'audit') cmdAudit(rest[0]);
  else if (cmd === 'loss-math') cmdLossMath(rest);
  else if (cmd === 'valuation-check') cmdValuationCheck(rest);
  else if (cmd === 'xirr') cmdXirr(rest);
  else throw new Error(`Unknown command: ${cmd}`);
}

try {
  main();
} catch (err) {
  console.error(`[wealth-audit] Error: ${err.message}`);
  process.exit(1);
}
