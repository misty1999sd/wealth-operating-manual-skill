# Wealth Operating Manual Skill（个人财富操作手册 / Wealth Day 技能）

[English](README.md) | 简体中文

一套面向 AI Agent（Antigravity / Codex / Claude Code 等）的 **个人财富操作系统与年度审计 Skill**。通过每年一次的 **Wealth Day（Block 0–8）**，帮用户把「不靠预测行情、杜绝归零、克制估值、提前写死规则」的投资纪律浓缩成 **一页可打印的《个人财富操作手册》**。

> 方法论提炼自 **Noah（`@antibearthesis`）** 的现象级长文《How to master the game of money — One page, one day a year, and a lifetime to compound》（[原帖链接](https://x.com/antibearthesis/status/2130369758831034744)，3,187 万浏览、10 万收藏），结合 Bessembinder、Morningstar *Mind the Gap*、J.P. Morgan、UBS 及巴菲特股东信一手数据，并补充零依赖 Node.js 财务与估值计算脚本。

> **免责声明**：本 Skill 仅用于个人财务盘点、风险红线审计与决策框架梳理，不构成持牌投资建议、税务或法律意见。

---

## 核心功能

1. **7 条底层投资铁律**：放弃预测市场、用「自由月数」定义财富、杜绝归零放在首位、尊重极度幂律分布（美股 4% / 全球 2.4%）、警惕「好公司+差价格」估值杀、用默认规则替代恐慌时的意志力、诚实定位三类投资者（指数构建者 / 核心+重仓型 / 商业分析师）。
2. **年度 Wealth Day 9 步法（Block 0–8）**：从盘点账目、计算现金跑道与自由月数、执行归零审计（Zero Audit）和 50% 暴跌压力测试，到收益缺口（XIRR）自检、6 题诚实自测镜、四层资产蓝图与发薪日自动化。
3. **个股决策卡（No Card, No Buy）与崩盘信**：每只个股必须填清 7 项白话要素及基于基本面的「认错卖出条款」；平静时写好暴跌 30% 拆封的《崩盘信》与强制等待期例外条款。
4. **零依赖财务与估值计算脚本（`scripts/wealth-audit.mjs`）**：无需 `npm install`，一键精确计算净资产、真实储蓄率、自由月数、归零审计预警、亏损回本不对称倍数、Company X 估值反推，以及牛顿法 **XIRR 资金加权收益率** 与 30 年行为缺口复利差。

---

## 安装方式

### 方式一：Skills CLI 一键安装
```bash
npx skills add misty1999sd/wealth-operating-manual-skill
```

### 方式二：手动安装（Antigravity / Codex / Claude Code）
```bash
git clone https://github.com/misty1999sd/wealth-operating-manual-skill.git ~/.agents/skills/wealth-operating-manual
```
Antigravity 全局挂载（Windows PowerShell）：
```powershell
New-Item -ItemType Junction -Path "$env:USERPROFILE\.gemini\config\skills\wealth-operating-manual" -Target "$env:USERPROFILE\.agents\skills\wealth-operating-manual"
```

---

## 内置脚本快速上手（仅需 Node.js 18+）

```bash
# 1. 生成可编辑财务档案模板（预填原文 Alex 案例）
node scripts/wealth-audit.mjs init-profile > my-profile.json

# 2. 一键运行 Block 1–5 体检、归零审计、50% 压力测试与发薪日分配
node scripts/wealth-audit.mjs audit my-profile.json

# 3. 亏损不对称回本表（-50% -> +100%，-60% -> +150%）
node scripts/wealth-audit.mjs loss-math 20 30 50 60 80

# 4. 个股估值反推（如 50x PE 买入、10 年后回落至 20x PE）
node scripts/wealth-audit.mjs valuation-check --entry-pe 50 --exit-pe 20 --years 10 --target-cagr 0.10 --expected-eps-cagr 0.12

# 5. 计算资金加权 XIRR 及相对指数的 30 年行为缺口复利差
node scripts/wealth-audit.mjs xirr cashflows.json --benchmark-cagr 0.094
```

---

## 致谢与出处

- 原文思想、Wealth Day 九步法与一页操作手册框架源自 **Noah（`@antibearthesis`）**：[X 原文](https://x.com/antibearthesis/status/2130369758831034744)。
- 本仓库将其结构化为开源 Agent Skill，补充双语模板与零依赖财务计算脚本（MIT License）。
