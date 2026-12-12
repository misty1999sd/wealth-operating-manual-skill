#!/usr/bin/env node
/**
 * wealth-audit.mjs (v1.1)
 * Zero-dependency deterministic calculator for the Wealth Operating Manual (Wealth Day).
 *
 * Subcommands:
 *   init-profile [--out file.json]                        Output editable JSON profile (Alex example)
 *   init-csv [--out file.csv] [--no-bom]                  Output Excel/Numbers CSV template (Alex example)
 *   audit <profile.json|csv> [--format json|md] [--lang]  Run Blocks 1-5 math, Zero Audit, 50% stress test & Mirror
 *   loss-math [pct1 ...] [--format json|md]               Compute asymmetric gain required to recover from drawdowns
 *   valuation-check [options] [--format json|md]          Chapter 5 / Block 6 reverse-valuation stress test
 *   xirr <cashflows.json> [--benchmark-cagr R]            Block 4 dollar-weighted XIRR & 30-yr behavior gap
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

function fmtNum(n, digits = 0) {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return 'N/A';
  return Number(n).toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function fmtMoney(n, currency = 'USD', digits = 0) {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return 'N/A';
  const sign = Number(n) < 0 ? '-' : '';
  return `${sign}${currency} ${fmtNum(Math.abs(Number(n)), digits)}`;
}

function readTextFile(filePath) {
  const abs = path.resolve(filePath);
  const buf = fs.readFileSync(abs);
  let text;
  if (buf.length >= 2 && buf[0] === 0xFF && buf[1] === 0xFE) {
    // UTF-16LE (common when redirected in Windows PowerShell 5.1)
    text = buf.subarray(2).toString('utf16le');
  } else if (buf.length >= 2 && buf[0] === 0xFE && buf[1] === 0xFF) {
    // UTF-16BE
    const swapped = Buffer.alloc(buf.length - 2);
    for (let i = 2; i + 1 < buf.length; i += 2) {
      swapped[i - 2] = buf[i + 1];
      swapped[i - 1] = buf[i];
    }
    text = swapped.toString('utf16le');
  } else if (buf.length >= 3 && buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF) {
    text = buf.subarray(3).toString('utf8');
  } else {
    text = buf.toString('utf8').replace(/^\uFEFF/, '');
  }
  return { abs, text };
}

function readJsonFile(filePath) {
  const { abs, text } = readTextFile(filePath);
  return { abs, data: JSON.parse(text) };
}

function csvEscape(value) {
  const s = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function parseCsvRows(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      if (text[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((cell) => cell.trim() !== ''));
}

function parseNum(raw, fallback = 0) {
  if (raw === null || raw === undefined) return fallback;
  const s = String(raw)
    .trim()
    .replace(/^(USD|CNY|RMB|HKD|EUR|GBP|JPY)\s*/i, '')
    .replace(/[$¥￥€£,_\s]/g, '');
  if (s === '') return fallback;
  const n = Number(s);
  return Number.isFinite(n) ? n : fallback;
}

function parseRate(raw, fallback = 0) {
  if (raw === null || raw === undefined) return fallback;
  const s = String(raw).trim();
  if (s === '') return fallback;
  if (s.endsWith('%')) {
    const n = Number(s.slice(0, -1).replace(/[,_\s]/g, ''));
    return Number.isFinite(n) ? n / 100 : fallback;
  }
  const n = Number(s.replace(/[,_\s]/g, ''));
  if (!Number.isFinite(n)) return fallback;
  return n > 1 ? n / 100 : n;
}

function parseBool(raw, fallback = false) {
  if (typeof raw === 'boolean') return raw;
  const s = String(raw ?? '').trim().toLowerCase();
  if (s === '') return fallback;
  if (['true', 'yes', 'y', '1', '是', '有', '对', 'checked'].includes(s)) return true;
  if (['false', 'no', 'n', '0', '否', '无', '不', 'none'].includes(s)) return false;
  return fallback;
}

function buildCsvTemplate() {
  const rows = [
    ['Section', 'Key', 'Label_ZH', 'Label_EN', 'Value', 'Notes'],
    ['Profile', 'name', '姓名/档案名', 'Profile Name', ALEX_EXAMPLE_PROFILE.name, '仅本地展示，不会上传任何服务器'],
    ['Profile', 'currency', '币种', 'Currency', ALEX_EXAMPLE_PROFILE.currency, 'USD / CNY / HKD / EUR 等'],
    ['Cashflow', 'takeHomeMonthly', '税后月到手收入', 'Monthly Take-Home Pay', ALEX_EXAMPLE_PROFILE.takeHomeMonthly, '不含税前自动扣缴养老金'],
    ['Cashflow', 'actualSpendingMonthly', '近3月真实月均总支出', 'Actual Monthly Total Spending', ALEX_EXAMPLE_PROFILE.actualSpendingMonthly, '必须大于0；含房租房贷餐饮订阅全部流出'],
    ['Cashflow', 'preTaxRetirementMonthly', '税前月存养老/公积金(可选)', 'Pre-Tax Monthly Retirement (optional)', ALEX_EXAMPLE_PROFILE.preTaxRetirementMonthly, '仅记录，不计入税后到手'],
    ['Assets', 'assets.cashReachableWithin7Days', '7天内可动用现金/货基', 'Cash Reachable Within 7 Days', ALEX_EXAMPLE_PROFILE.assets.cashReachableWithin7Days, '活期/货币基金/高息储蓄，不含股票'],
    ['Assets', 'assets.taxableInvestments', '流动股票/基金账户', 'Liquid Taxable Investments', ALEX_EXAMPLE_PROFILE.assets.taxableInvestments, '可随时卖出的券商账户/ETF'],
    ['Assets', 'assets.lockedRetirement', '锁定养老/长期账户', 'Locked Retirement Accounts', ALEX_EXAMPLE_PROFILE.assets.lockedRetirement, '401(k)/IRA/个人养老金，无则填0'],
    ['Assets', 'assets.otherSellableAssetsResale', '其他可变现资产二手估值', 'Other Sellable Assets (Resale)', ALEX_EXAMPLE_PROFILE.assets.otherSellableAssetsResale, '如车辆现实二手价，非买入价'],
    ['Debts', 'debt.1.name', '债务1名称', 'Debt 1 Name', ALEX_EXAMPLE_PROFILE.debts[0].name, '如信用卡/花呗/消费贷'],
    ['Debts', 'debt.1.balance', '债务1当前余额', 'Debt 1 Balance', ALEX_EXAMPLE_PROFILE.debts[0].balance, '无则填0'],
    ['Debts', 'debt.1.apr', '债务1年化利率', 'Debt 1 APR', '24%', '支持 24% 或 0.24（>=10%自动标红）'],
    ['Debts', 'debt.2.name', '债务2名称', 'Debt 2 Name', ALEX_EXAMPLE_PROFILE.debts[1].name, '如车贷/房贷/学生贷款'],
    ['Debts', 'debt.2.balance', '债务2当前余额', 'Debt 2 Balance', ALEX_EXAMPLE_PROFILE.debts[1].balance, '无则填0'],
    ['Debts', 'debt.2.apr', '债务2年化利率', 'Debt 2 APR', '6%', '支持 6% 或 0.06'],
    ['Debts', 'debt.3.name', '债务3名称(可选)', 'Debt 3 Name (optional)', '', '如需更多债务，可复制3行改 debt.4'],
    ['Debts', 'debt.3.balance', '债务3当前余额(可选)', 'Debt 3 Balance (optional)', 0, '无则留空或填0'],
    ['Debts', 'debt.3.apr', '债务3年化利率(可选)', 'Debt 3 APR (optional)', '0%', '无则留空或填0'],
    ['ZeroAudit', 'positions.largestSingleStockValue', '单一最大个股持仓金额', 'Largest Single Stock Value', ALEX_EXAMPLE_PROFILE.positions.largestSingleStockValue, '纯指数用户填0'],
    ['ZeroAudit', 'positions.employerStockValue', '所在公司股票持仓金额', 'Employer Stock Value', ALEX_EXAMPLE_PROFILE.positions.employerStockValue, '排查工资与持仓双重集中风险'],
    ['ZeroAudit', 'positions.usesMarginOrUnfamiliarOptions', '是否使用融资杠杆或期权', 'Uses Margin / Unfamiliar Options', 'no', 'yes/no 或 是/否'],
    ['ZeroAudit', 'positions.nearTermCashInStocks5Yr', '5年内刚需用钱放在股市中', 'Cash Needed Within 5 Yrs in Stocks', ALEX_EXAMPLE_PROFILE.positions.nearTermCashInStocks5Yr, '如首付/学费，无则填0'],
    ['Targets', 'targets.yearsOfFreedom', '目标自由年数(Enough)', 'Target Years of Freedom (Enough)', ALEX_EXAMPLE_PROFILE.targets.yearsOfFreedom, '如 5 / 10 / 15 年'],
    ['Targets', 'targets.runwayMonthsTarget', '现金跑道目标月数', 'Cash Runway Target (Months)', ALEX_EXAMPLE_PROFILE.targets.runwayMonthsTarget, '稳定收入建议3-4，波动或单收入建议6'],
    ['Targets', 'targets.highInterestDebtThresholdApr', '高息债务警戒年化利率', 'High-Interest Debt Cutoff APR', '10%', '默认 10%'],
    ['Targets', 'targets.maxSingleStockOverallPct', '零审核单一仓位警戒线', 'Zero Audit Max Single Stock %', '10%', '默认 10%'],
    ['Targets', 'targets.sleeveCapPct', '个股卫星仓上限占比', 'Individual Stock Sleeve Cap %', '15%', '默认 15%（纯指数型自动为0%）'],
    ['Targets', 'targets.sleeveSinglePickCapPct', '单只个股仓位上限占比', 'Single Stock Pick Cap %', '5%', '默认 5%（纯指数型自动为0%）'],
    ['HonestMirror', 'mirrorAnswers.beatIndex3YrAfterCosts', 'Q1 过去>=3年自选股扣费跑赢指数?', 'Q1 Beat Index >=3 Yrs After Costs', ALEX_EXAMPLE_PROFILE.mirrorAnswers.beatIndex3YrAfterCosts, '0=没有/不知 1=大致持平 2=明显跑赢'],
    ['HonestMirror', 'mirrorAnswers.lastBigDropAction', 'Q2 上次大跌实际行动?', 'Q2 Action in Last Major Drop', ALEX_EXAMPLE_PROFILE.mirrorAnswers.lastBigDropAction, '0=恐慌卖出(触发降档) 1=僵住/没买 2=按计划持有或加仓'],
    ['HonestMirror', 'mirrorAnswers.hoursPerWeekStudyingBusinesses', 'Q3 每周研究企业基本面小时数?', 'Q3 Hours/Week Studying Businesses', ALEX_EXAMPLE_PROFILE.mirrorAnswers.hoursPerWeekStudyingBusinesses, '0=<1小时 1=1-4小时 2=>=5小时'],
    ['HonestMirror', 'mirrorAnswers.oneSentenceSellReasonForAll', 'Q4 每只持仓都有一句基本面卖出理由?', 'Q4 One-Sentence Sell Trigger for All', ALEX_EXAMPLE_PROFILE.mirrorAnswers.oneSentenceSellReasonForAll, '0=都不能 1=部分能 2=全部能'],
    ['HonestMirror', 'mirrorAnswers.explainEconomicsAndMoat', 'Q5 能用大白话讲清赚钱逻辑和护城河?', 'Q5 Explain Economics & Moat Plainly', ALEX_EXAMPLE_PROFILE.mirrorAnswers.explainEconomicsAndMoat, '0=不能 1=部分能 2=全部能'],
    ['HonestMirror', 'mirrorAnswers.priceCheckFrequency', 'Q6 多久看一次持仓行情价格?', 'Q6 Price Check Frequency', ALEX_EXAMPLE_PROFILE.mirrorAnswers.priceCheckFrequency, '0=一天多次 1=每天一次 2=每周一次或更少'],
  ];
  return `${rows.map((r) => r.map(csvEscape).join(',')).join('\r\n')}\r\n`;
}

function parseProfileCsv(text) {
  const rows = parseCsvRows(text);
  if (rows.length < 2) throw new Error('CSV file has no data rows.');

  const header = rows[0].map((c) => c.trim().toLowerCase());
  let keyIdx = header.indexOf('key');
  let valIdx = header.indexOf('value');
  if (keyIdx === -1) keyIdx = 1;
  if (valIdx === -1) valIdx = header.length >= 5 ? 4 : 2;

  const kv = new Map();
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (!r[0] || r[0].trim().startsWith('#')) continue;
    const k = (r[keyIdx] || '').trim();
    if (!k) continue;
    kv.set(k, (r[valIdx] ?? '').trim());
  }

  // Reconstruct dynamic debt.N.{name,balance,apr} entries
  const debtMap = new Map();
  for (const [k, v] of kv.entries()) {
    const m = /^debt\.(\d+)\.(name|balance|apr)$/i.exec(k);
    if (!m) continue;
    const id = Number(m[1]);
    const prop = m[2].toLowerCase();
    if (!debtMap.has(id)) debtMap.set(id, { name: `Debt ${id}`, balance: 0, apr: 0 });
    const entry = debtMap.get(id);
    if (prop === 'name' && v) entry.name = v;
    else if (prop === 'balance') entry.balance = parseNum(v, 0);
    else if (prop === 'apr') entry.apr = parseRate(v, 0);
  }
  const debts = [...debtMap.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([, d]) => d)
    .filter((d) => d.balance > 0);

  return {
    name: kv.get('name') || 'Wealth Day Profile',
    currency: (kv.get('currency') || 'USD').toUpperCase(),
    takeHomeMonthly: parseNum(kv.get('takeHomeMonthly'), 0),
    actualSpendingMonthly: parseNum(kv.get('actualSpendingMonthly'), 0),
    preTaxRetirementMonthly: parseNum(kv.get('preTaxRetirementMonthly'), 0),
    assets: {
      cashReachableWithin7Days: parseNum(kv.get('assets.cashReachableWithin7Days'), 0),
      taxableInvestments: parseNum(kv.get('assets.taxableInvestments'), 0),
      lockedRetirement: parseNum(kv.get('assets.lockedRetirement'), 0),
      otherSellableAssetsResale: parseNum(kv.get('assets.otherSellableAssetsResale'), 0),
    },
    debts,
    positions: {
      largestSingleStockValue: parseNum(kv.get('positions.largestSingleStockValue'), 0),
      employerStockValue: parseNum(kv.get('positions.employerStockValue'), 0),
      usesMarginOrUnfamiliarOptions: parseBool(kv.get('positions.usesMarginOrUnfamiliarOptions'), false),
      nearTermCashInStocks5Yr: parseNum(kv.get('positions.nearTermCashInStocks5Yr'), 0),
    },
    targets: {
      yearsOfFreedom: parseNum(kv.get('targets.yearsOfFreedom'), 10),
      runwayMonthsTarget: parseNum(kv.get('targets.runwayMonthsTarget'), 3),
      highInterestDebtThresholdApr: parseRate(kv.get('targets.highInterestDebtThresholdApr'), 0.10),
      maxSingleStockOverallPct: parseRate(kv.get('targets.maxSingleStockOverallPct'), 0.10),
      sleeveCapPct: parseRate(kv.get('targets.sleeveCapPct'), 0.15),
      sleeveSinglePickCapPct: parseRate(kv.get('targets.sleeveSinglePickCapPct'), 0.05),
    },
    mirrorAnswers: {
      beatIndex3YrAfterCosts: parseNum(kv.get('mirrorAnswers.beatIndex3YrAfterCosts'), 0),
      lastBigDropAction: parseNum(kv.get('mirrorAnswers.lastBigDropAction'), 1),
      hoursPerWeekStudyingBusinesses: parseNum(kv.get('mirrorAnswers.hoursPerWeekStudyingBusinesses'), 0),
      oneSentenceSellReasonForAll: parseNum(kv.get('mirrorAnswers.oneSentenceSellReasonForAll'), 0),
      explainEconomicsAndMoat: parseNum(kv.get('mirrorAnswers.explainEconomicsAndMoat'), 0),
      priceCheckFrequency: parseNum(kv.get('mirrorAnswers.priceCheckFrequency'), 1),
    },
  };
}

function loadProfileFile(filePath) {
  const { abs, text } = readTextFile(filePath);
  const trimmed = text.trimStart();
  const isCsv = abs.toLowerCase().endsWith('.csv') || (!trimmed.startsWith('{') && !trimmed.startsWith('['));
  if (isCsv) {
    return { abs, format: 'csv', data: parseProfileCsv(text) };
  }
  return { abs, format: 'json', data: JSON.parse(text) };
}

function cmdInitProfile(args) {
  let outFile = null;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--out') outFile = args[++i];
    else throw new Error(`Unknown option for init-profile: ${args[i]}`);
  }
  const content = `${JSON.stringify(ALEX_EXAMPLE_PROFILE, null, 2)}\n`;
  if (outFile) {
    const abs = path.resolve(outFile);
    fs.writeFileSync(abs, content, 'utf8');
    console.error(`[wealth-audit] Wrote JSON profile template to ${abs}`);
  } else {
    process.stdout.write(content);
  }
}

function cmdInitCsv(args) {
  let outFile = null;
  let useBom = true;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--out') outFile = args[++i];
    else if (args[i] === '--no-bom') useBom = false;
    else throw new Error(`Unknown option for init-csv: ${args[i]}`);
  }
  const csv = (useBom ? '\uFEFF' : '') + buildCsvTemplate();
  if (outFile) {
    const abs = path.resolve(outFile);
    fs.writeFileSync(abs, csv, 'utf8');
    console.error(`[wealth-audit] Wrote Excel-ready CSV template to ${abs}`);
  } else {
    process.stdout.write(csv);
  }
}

function computeAudit(p, sourceLabel) {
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
    zeroAuditFlags.push({
      code: 'LEVERAGE_OR_OPTIONS',
      severity: 'CRITICAL',
      detail: 'Margin, options, or unfamiliar leveraged products can force permanent ruin in a 50% drawdown.',
    });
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

  return {
    ok: zeroAuditFlags.length === 0 && !overSinglePickCap,
    profile: p.name || sourceLabel,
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
  };
}

function renderAuditMarkdown(res, rawProfile, lang = 'en') {
  const c = res.currency;
  const b1 = res.block1_balanceSheet;
  const b2 = res.block2_freedomAndEnough;
  const b3 = res.block3_zeroAudit;
  const b4 = res.block4_honestMirror;
  const b5 = res.block5_portfolioBlueprint;
  const zh = lang === 'zh';

  const typeZh = {
    'Index Builder': '纯指数稳健型 (Index Builder)',
    'Core-and-Conviction': '核心+精选型 (Core-and-Conviction)',
    'Business Analyst': '深度基本面型 (Business Analyst)',
  };

  const lines = [];
  if (zh) {
    lines.push(`# Wealth Day 年度审计仪表盘 — ${res.profile}`);
    lines.push('');
    lines.push(`> **综合体检状态**: ${res.ok ? 'PASS（无红灯风险）' : 'ACTION REQUIRED（存在优先修复项）'} · **计价币种**: \`${c}\` · **建议投资者类型**: **${typeZh[b4.recommendedInvestorType] || b4.recommendedInvestorType}**`);
    lines.push('');
    lines.push('## 1. 资产负债、现金跑道与「够了（Enough）」进度');
    lines.push('| 指标 | 数值 | 说明 |');
    lines.push('| :--- | ---: | :--- |');
    lines.push(`| 总资产 | ${fmtMoney(b1.totalAssets, c)} | 现金 + 流动投资 + 锁定养老 + 可变现资产 |`);
    lines.push(`| 总负债 | ${fmtMoney(b1.totalDebts, c)} | 全部负债合计 |`);
    lines.push(`| **净资产** | **${fmtMoney(b1.netWorth, c)}** | 总资产 − 总负债 |`);
    lines.push(`| 税后月结余 / 真实储蓄率 | ${fmtMoney(b1.monthlySurplus, c)} (${b1.trueSavingsRatePct}%) | 基于真实月均支出 ${fmtMoney(rawProfile.actualSpendingMonthly, c)} |`);
    lines.push(`| **现金跑道** | **${b1.cashRunwayMonths} 个月** | 仅 7 天内可动用现金 ÷ 月真实支出 |`);
    lines.push(`| **流动自由月数** | **${b2.liquidMonthsOfFreedom} 个月** | （现金 + 流动投资）÷ 月真实支出 |`);
    lines.push(`| 锁定养老折合月数 | ${b2.lockedRetirementMonthsEquivalent} 个月 | 不可提前动用部分 |`);
    lines.push(`| **「够了」目标（${b2.yearsOfFreedomTarget} 年）** | **${fmtMoney(b2.enoughTargetTodaysCurrency, c)}** | 流动进度 ${b2.progressToEnoughLiquidPct}% · 含锁定 ${b2.progressToEnoughWithLockedPct}% |`);
    lines.push('');
    lines.push('## 2. 零审核（Zero Audit）与 -50% 暴跌压力测试');
    lines.push('| 压测 / 风险项 | 数值 / 等级 | 行动指令 |');
    lines.push('| :--- | :--- | :--- |');
    lines.push(`| 可投资资产总量 | ${fmtMoney(b3.investableAssets, c)} | 流动投资 + 锁定养老 |`);
    lines.push(`| **模拟 -50% 暴跌账面蒸发** | **-${fmtMoney(b3.drawdown50StressTestLoss, c)}** | 剩余 ${fmtMoney(b3.drawdown50RemainingValue, c)}；回本需 **+100%** |`);
    if (b3.flags.length === 0) {
      lines.push('| 零审核红灯 | PASS（0 项） | 现金跑道与去杠杆护城河就位，可执行常规自动定投 |');
    } else {
      for (const f of b3.flags) {
        let extra = f.detail;
        if (f.code === 'LEVERAGE_OR_OPTIONS') {
          extra = '立即清理融资融券、期权或不熟悉的杠杆工具，防止 -50% 暴跌中被迫平仓出局。';
        } else if (f.code === 'HIGH_INTEREST_DEBT') {
          extra = `优先清偿高息债务（合计 ${fmtMoney(f.amount, c)}），清零前停止追加权益风险。`;
        } else if (f.code === 'THIN_RUNWAY') {
          extra = `清偿高息债后仅剩 ${f.monthsAfterPayingHighDebt} 个月跑道（目标 ${f.targetMonths} 个月 / ${fmtMoney(f.targetAmount, c)}），缺口 ${fmtMoney(f.cashGapAfterDebtPayoff, c)}；将 100% 月结余注入现金需约 **${f.monthsOfSurplusToFill ?? 'N/A'} 个月**补满。`;
        } else if (f.code === 'NEAR_TERM_CASH_IN_STOCKS') {
          extra = `未来 5 年内刚需资金（${fmtMoney(f.amount, c)}）应移出股市，改放现金或短久期工具。`;
        } else if (f.code === 'SINGLE_STOCK_CONCENTRATION') {
          extra = `单一持仓占比 ${f.largestSinglePct}% 超过警戒线 ${f.limitPct}%，禁止继续加仓并制定降仓计划。`;
        } else if (f.code === 'EMPLOYER_DOUBLE_CONCENTRATION') {
          extra = '所在公司股票占可投资资产超 10%，与工资收入同源暴露，建议逐步分散。';
        }
        lines.push(`| ${f.code} | **${f.severity}** | ${extra} |`);
      }
    }
    lines.push('');
    lines.push('## 3. 诚实自测镜与 4 层发薪日自动化蓝图');
    lines.push('| 规则项 | 测算结果 | 硬约束说明 |');
    lines.push('| :--- | :--- | :--- |');
    lines.push(`| 诚实自测镜得分 | **${b4.scoreOutOf12} / 12** | 原始档位：${b4.rawInvestorType}${b4.behavioralOverrideTriggered ? '（触发 Q2 恐慌卖出降档）' : ''} |`);
    lines.push(`| 建议执行模式 | **${typeZh[b4.recommendedInvestorType] || b4.recommendedInvestorType}** | 匹配自身时间、技能与心理承受力 |`);
    lines.push(`| 个股卫星仓上限 | **${b5.sleeveCapPct}%** (${fmtMoney(b5.sleeveCapAmount, c)}) | 仅在通过零审核后启用 |`);
    lines.push(`| 单只个股持仓上限 | **${b5.singlePickCapPct}%** (${fmtMoney(b5.singlePickCapAmount, c)}) | 当前最大单票 ${fmtMoney(b5.largestSingleStockValue, c)} ${b5.largestSingleExceedsSleevePickCap ? '**[已超限，禁止加仓]**' : '[合规]'} |`);
    lines.push(`| 跑道补齐后发薪日自动分流 | 核心宽基 **${fmtMoney(b5.postRunwayAutomatedSplit.coreMonthly, c)}/月** · 卫星仓 **${fmtMoney(b5.postRunwayAutomatedSplit.sleeveMonthly, c)}/月** | 跑道未满前，100% 月结余优先补现金与清高息债 |`);
    lines.push('');
    lines.push('## 4. 一页操作手册摘要（可直接打印贴墙）');
    lines.push(`- **足够目标（Enough）**：${fmtMoney(b2.enoughTargetTodaysCurrency, c)}（${b2.yearsOfFreedomTarget} 年自由支出） · 当前流动自由月数 **${b2.liquidMonthsOfFreedom} 个月**`);
    lines.push(`- **防归零底线**：现金跑道目标 ${rawProfile.targets?.runwayMonthsTarget ?? 3} 个月（${fmtMoney((rawProfile.targets?.runwayMonthsTarget ?? 3) * rawProfile.actualSpendingMonthly, c)}）；永不碰杠杆；5 年刚需资金不进股市`);
    lines.push(`- **发薪日机械执行**：${b3.flags.length > 0 ? '先按上表清空零审核红灯，之后再开启' : '每月发薪次日自动执行'}核心宽基 ${fmtMoney(b5.postRunwayAutomatedSplit.coreMonthly, c)} + 卫星仓 ${fmtMoney(b5.postRunwayAutomatedSplit.sleeveMonthly, c)}`);
    lines.push('- **暴跌协议**：无决策卡不买入；Wealth Day 当天只记录不交易；若账户腰斩，按预写暴跌信继续自动定投。');
  } else {
    lines.push(`# Wealth Day Audit Dashboard — ${res.profile}`);
    lines.push('');
    lines.push(`> **Status**: ${res.ok ? 'PASS (Zero Red Flags)' : 'ACTION REQUIRED'} · **Currency**: \`${c}\` · **Recommended Archetype**: **${b4.recommendedInvestorType}**`);
    lines.push('');
    lines.push('## 1. Balance Sheet, Cash Runway & "Enough" Target (Blocks 1–2)');
    lines.push('| Metric | Value | Notes |');
    lines.push('| :--- | ---: | :--- |');
    lines.push(`| Total Assets | ${fmtMoney(b1.totalAssets, c)} | Cash + taxable + locked retirement + resale |`);
    lines.push(`| Total Debts | ${fmtMoney(b1.totalDebts, c)} | All debt balances combined |`);
    lines.push(`| **Net Worth** | **${fmtMoney(b1.netWorth, c)}** | Total assets minus total debts |`);
    lines.push(`| Monthly Surplus / True Savings Rate | ${fmtMoney(b1.monthlySurplus, c)} (${b1.trueSavingsRatePct}%) | Actual spending: ${fmtMoney(rawProfile.actualSpendingMonthly, c)}/mo |`);
    lines.push(`| **Cash Runway** | **${b1.cashRunwayMonths} months** | 7-day reachable cash ÷ actual monthly spending |`);
    lines.push(`| **Liquid Months of Freedom** | **${b2.liquidMonthsOfFreedom} months** | (Cash + taxable investments) ÷ actual spending |`);
    lines.push(`| Locked Retirement Equivalent | ${b2.lockedRetirementMonthsEquivalent} months | Non-liquid long-term retirement pool |`);
    lines.push(`| **"Enough" Target (${b2.yearsOfFreedomTarget} yrs)** | **${fmtMoney(b2.enoughTargetTodaysCurrency, c)}** | Liquid: ${b2.progressToEnoughLiquidPct}% · Incl. locked: ${b2.progressToEnoughWithLockedPct}% |`);
    lines.push('');
    lines.push('## 2. Zero Audit & -50% Crash Stress Test (Block 3)');
    lines.push('| Check / Flag | Value / Severity | Action Required |');
    lines.push('| :--- | :--- | :--- |');
    lines.push(`| Investable Portfolio | ${fmtMoney(b3.investableAssets, c)} | Taxable + locked retirement |`);
    lines.push(`| **Simulated -50% Crash Paper Loss** | **-${fmtMoney(b3.drawdown50StressTestLoss, c)}** | Remaining: ${fmtMoney(b3.drawdown50RemainingValue, c)} (+100% needed to recover) |`);
    if (b3.flags.length === 0) {
      lines.push('| Zero Audit Status | **PASS (0 flags)** | Guardrails clear — safe to run automated payday investing |');
    } else {
      for (const f of b3.flags) {
        let detail = f.detail;
        if (f.code === 'THIN_RUNWAY') {
          detail = `After paying high-interest debt, runway drops to ${f.monthsAfterPayingHighDebt} mo vs ${f.targetMonths} mo target (${fmtMoney(f.targetAmount, c)}). Cash gap: ${fmtMoney(f.cashGapAfterDebtPayoff, c)} (~**${f.monthsOfSurplusToFill ?? 'N/A'} months** of 100% surplus).`;
        }
        lines.push(`| ${f.code} | **${f.severity}** | ${detail} |`);
      }
    }
    lines.push('');
    lines.push('## 3. Honest Mirror & 4-Layer Payday Blueprint (Blocks 4–5)');
    lines.push('| Parameter | Computed Rule | Guardrail Notes |');
    lines.push('| :--- | :--- | :--- |');
    lines.push(`| Honest Mirror Score | **${b4.scoreOutOf12} / 12** | Raw: ${b4.rawInvestorType}${b4.behavioralOverrideTriggered ? ' (Q2 Panic-Sell Override active)' : ''} |`);
    lines.push(`| Recommended Archetype | **${b4.recommendedInvestorType}** | Matches verified time, skill & temperament |`);
    lines.push(`| Individual Stock Sleeve Cap | **${b5.sleeveCapPct}%** (${fmtMoney(b5.sleeveCapAmount, c)}) | Unlocked only after Zero Audit clears |`);
    lines.push(`| Single-Pick Position Cap | **${b5.singlePickCapPct}%** (${fmtMoney(b5.singlePickCapAmount, c)}) | Largest stock: ${fmtMoney(b5.largestSingleStockValue, c)} ${b5.largestSingleExceedsSleevePickCap ? '**[EXCEEDS CAP — NO ADDING]**' : '[Within cap]'} |`);
    lines.push(`| Post-Runway Payday Split | Core **${fmtMoney(b5.postRunwayAutomatedSplit.coreMonthly, c)}/mo** · Sleeve **${fmtMoney(b5.postRunwayAutomatedSplit.sleeveMonthly, c)}/mo** | While runway < target, route 100% of surplus to cash/high-APR debt |`);
    lines.push('');
    lines.push('## 4. One-Page Operating Manual Snapshot');
    lines.push(`- **"Enough" Finish Line**: ${fmtMoney(b2.enoughTargetTodaysCurrency, c)} (${b2.yearsOfFreedomTarget} yrs of freedom) · Liquid Freedom today: **${b2.liquidMonthsOfFreedom} months**`);
    lines.push(`- **Anti-Ruin Floor**: Cash runway target ${rawProfile.targets?.runwayMonthsTarget ?? 3} mo (${fmtMoney((rawProfile.targets?.runwayMonthsTarget ?? 3) * rawProfile.actualSpendingMonthly, c)}); zero margin/leverage; zero 5-yr cash in stocks`);
    lines.push(`- **Payday Automation**: ${b3.flags.length > 0 ? 'Clear Zero Audit flags first, then automate ' : 'Automate '}Core ${fmtMoney(b5.postRunwayAutomatedSplit.coreMonthly, c)}/mo + Sleeve ${fmtMoney(b5.postRunwayAutomatedSplit.sleeveMonthly, c)}/mo`);
    lines.push('- **Crash Protocol**: No Decision Card, No Buy · No same-day trading on Wealth Day · Follow the pre-written Crash Letter.');
  }

  return `${lines.join('\n')}\n`;
}

function cmdAudit(args) {
  let filePath = null;
  let format = 'json';
  let lang = 'en';

  for (let i = 0; i < args.length; i++) {
    const t = args[i];
    if (t === '--format' || t === '-f') format = (args[++i] || 'json').toLowerCase();
    else if (t === '--lang') lang = (args[++i] || 'en').toLowerCase();
    else if (!filePath) filePath = t;
    else throw new Error(`Unknown option for audit: ${t}`);
  }
  if (!filePath) {
    throw new Error('Usage: node scripts/wealth-audit.mjs audit <profile.json|profile.csv> [--format json|md] [--lang en|zh]');
  }

  const { abs, data: p } = loadProfileFile(filePath);
  const res = computeAudit(p, path.basename(abs));

  if (format === 'md' || format === 'markdown') {
    process.stdout.write(renderAuditMarkdown(res, p, lang));
  } else if (format === 'json') {
    console.log(JSON.stringify(res, null, 2));
  } else {
    throw new Error(`Unsupported --format "${format}". Use json or md.`);
  }
}

function cmdLossMath(args) {
  let format = 'json';
  const pctArgs = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--format' || args[i] === '-f') format = (args[++i] || 'json').toLowerCase();
    else pctArgs.push(args[i]);
  }
  const pcts = pctArgs.length > 0 ? pctArgs.map(Number) : [10, 20, 30, 40, 50, 60, 70, 80, 90];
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

  if (format === 'md' || format === 'markdown') {
    const lines = [
      '| Drawdown | Gain Needed to Break Even | Recovery @ 8% CAGR | Recovery @ 10% CAGR |',
      '| ---: | ---: | ---: | ---: |',
      ...rows.map((r) => `| ${r.drawdownPct}% | +${r.gainRequiredPct}% | ${r.recoveryYearsAt8PctCagr} yrs | ${r.recoveryYearsAt10PctCagr} yrs |`),
    ];
    console.log(lines.join('\n'));
  } else {
    console.log(JSON.stringify({ formula: 'gainRequired = loss / (1 - loss)', rows }, null, 2));
  }
}

function cmdValuationCheck(args) {
  let entryPe = 50;
  let exitPe = 20;
  let years = 10;
  let targetCagr = 0.10;
  let expectedEpsCagr = null;
  let format = 'json';

  for (let i = 0; i < args.length; i++) {
    const t = args[i];
    if (t === '--entry-pe') entryPe = Number(args[++i]);
    else if (t === '--exit-pe') exitPe = Number(args[++i]);
    else if (t === '--years') years = Number(args[++i]);
    else if (t === '--target-cagr') targetCagr = Number(args[++i]);
    else if (t === '--expected-eps-cagr') expectedEpsCagr = Number(args[++i]);
    else if (t === '--format' || t === '-f') format = (args[++i] || 'json').toLowerCase();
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

  if (format === 'md' || format === 'markdown') {
    const lines = [
      '| Reverse Valuation Metric | Value |',
      '| :--- | ---: |',
      `| Entry P/E → Exit P/E (${years} yrs) | ${entryPe}x → ${exitPe}x (${out.multipleDrag.multipleChangePct}%) |`,
      `| Annualized Multiple Drag | ${out.multipleDrag.annualizedMultipleDragPct}% / yr |`,
      `| Target Investor CAGR | ${out.inputs.targetAnnualReturnPct}% / yr (${out.requiredToHitTarget.targetMarketCapMultiple}x) |`,
      `| **Required EPS CAGR to Hit Target** | **${out.requiredToHitTarget.requiredEarningsCagrPct}% / yr (${out.requiredToHitTarget.requiredEarningsMultiple}x)** |`,
    ];
    if (out.underExpectedGrowth) {
      const g = out.underExpectedGrowth;
      lines.push(`| Under Expected EPS CAGR (${g.expectedEpsCagrPct}%/yr) | **${g.impliedInvestorCagrPct}% / yr** (${g.endingPortfolioMultiple}x) |`);
      lines.push(`| Verdict | **${g.verdict}** |`);
    }
    console.log(lines.join('\n'));
  } else {
    console.log(JSON.stringify(out, null, 2));
  }
}

function computeXirr(flows) {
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
  console.log(`Wealth Operating Manual Calculator v1.1 (zero dependencies)

Commands:
  init-profile [--out file.json]                      Export editable JSON profile (Alex example)
  init-csv [--out file.csv] [--no-bom]                Export Excel/Numbers CSV template (Alex example)
  audit <profile.json|csv> [--format json|md]         Run Blocks 1-5 + Zero Audit + Honest Mirror
                           [--lang en|zh]
  loss-math [pct1 ...] [--format json|md]             Asymmetric drawdown recovery table
  valuation-check --entry-pe N --exit-pe M            Reverse-valuation multiple compression check
                  --years Y --target-cagr R
                  [--expected-eps-cagr G] [--format json|md]
  xirr <cashflows.json> [--benchmark-cagr R]          Dollar-weighted XIRR & 30-yr behavior gap`);
}

function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  if (!cmd || cmd === '--help' || cmd === '-h') {
    printHelp();
    return;
  }
  if (cmd === 'init-profile') cmdInitProfile(rest);
  else if (cmd === 'init-csv') cmdInitCsv(rest);
  else if (cmd === 'audit') cmdAudit(rest);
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
