# Wealth Operating Manual Skill（个人财富操作手册 / Wealth Day 技能 · v1.1）

[English](README.md) | 简体中文

一套面向 AI Agent（Antigravity / Codex / Claude Code 等）的 **个人财富操作系统与年度审计 Skill**。通过每年一次的 **Wealth Day（Block 0–8）**，帮用户把「不靠预测行情、杜绝归零、克制估值、提前写死规则」的投资纪律浓缩成 **一页可打印的《个人财富操作手册》**。

> 方法论提炼自 **Noah（`@antibearthesis`）** 的现象级长文《How to master the game of money — One page, one day a year, and a lifetime to compound》（[原帖链接](https://x.com/antibearthesis/status/2130369758831034744)，3,187 万浏览、10 万收藏），结合 Bessembinder、Morningstar *Mind the Gap*、J.P. Morgan、UBS 及巴菲特股东信一手数据，并内置零依赖 CSV/JSON 计算脚本与 100% 本地离线 HTML 工作簿。

> **免责声明**：本 Skill 仅用于个人财务盘点、风险红线审计与决策框架梳理，不构成持牌投资建议、税务或法律意见。

---

## v1.1 全新低摩擦表格体验（告别十连追问）

不再在对话里来回追问十几个数字，开场直接提供 3 种表格化填写方式：

1. **对话内「一表填完」（默认）**：直接给出精简 Markdown 模板（[references/intake-tables.md](references/intake-tables.md)），用户一次改完数值发回，AI 一轮直接跑完 Block 1–8 全部审计表 + 一页操作手册 + 封存暴跌信。
2. **100% 本地离线交互工作簿（[workbook/index.html](workbook/index.html)）**：双击在浏览器打开，数据零上传。支持可视化填表、动态增删负债、点选 6 题诚实自测镜、实时反向估值压力测试、中英一键切换，以及一键 **复制 Markdown 给 AI**、**导出 JSON**、**导入 JSON/CSV** 和 **打印 1 页 A4 PDF**。
3. **Excel / Numbers CSV 表格流**：一条命令导出带 UTF-8 BOM 的双语 CSV 模板（`init-csv`），用 Excel 填完后直接 `audit my-wealth.csv --format md --lang zh` 输出中文 Markdown 体检仪表盘。

---

## 核心功能

1. **7 条底层投资铁律**：放弃预测市场、用「自由月数」定义财富、杜绝归零放在首位、尊重极度幂律分布（美股 4% / 全球 2.4%）、警惕「好公司+差价格」估值杀、用默认规则替代恐慌时的意志力、诚实定位三类投资者（纯指数稳健型 / 核心+精选型 / 深度基本面型）。
2. **年度 Wealth Day 9 步法（Block 0–8）**：从盘点账目、计算现金跑道与自由月数、执行归零审计（Zero Audit）和 50% 暴跌压力测试，到收益缺口（XIRR）自检、6 题诚实自测镜、四层资产蓝图与发薪日自动化。
3. **个股决策卡（No Card, No Buy）与封存暴跌信**：每只个股必须填清 7 项白话要素及基于基本面的「认错卖出条款」；平静时写好暴跌 30% 拆封的《暴跌信》与强制等待期例外条款。
4. **零依赖财务与估值计算脚本（`scripts/wealth-audit.mjs`）**：无需 `npm install`，自动兼容 `.csv` 与 `.json`，一键精确计算净资产、真实储蓄率、自由月数、归零审计预警、亏损回本不对称倍数、Company X 估值反推，以及牛顿法 **XIRR 资金加权收益率** 与 30 年行为缺口复利差。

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
# 1. 导出 Excel/Numbers 可直接打开的双语 CSV 模板（或用 init-profile 导出 JSON）
node scripts/wealth-audit.mjs init-csv --out my-wealth.csv
node scripts/wealth-audit.mjs init-profile --out my-profile.json

# 2. 直接审计 .csv 或 .json，加 --format md --lang zh 输出可直接复制的中文 Markdown 仪表盘
node scripts/wealth-audit.mjs audit my-wealth.csv --format md --lang zh
node scripts/wealth-audit.mjs audit my-profile.json

# 3. 亏损不对称回本表（-50% -> +100%，-60% -> +150%）
node scripts/wealth-audit.mjs loss-math 20 30 50 60 80 --format md

# 4. 个股估值反推（如 50x PE 买入、10 年后回落至 20x PE）
node scripts/wealth-audit.mjs valuation-check --entry-pe 50 --exit-pe 20 --years 10 --target-cagr 0.10 --expected-eps-cagr 0.12 --format md

# 5. 计算资金加权 XIRR 及相对指数的 30 年行为缺口复利差
node scripts/wealth-audit.mjs xirr cashflows.json --benchmark-cagr 0.094
```

---

## 致谢与出处

- 原文思想、Wealth Day 九步法与一页操作手册框架源自 **Noah（`@antibearthesis`）**：[X 原文](https://x.com/antibearthesis/status/2130369758831034744)。
- 本仓库将其结构化为开源 Agent Skill，补充一表填完模板、本地离线 HTML 工作簿与零依赖 CSV/JSON 计算脚本（MIT License）。
