# One-Shot Structured Intake Tables (Zero Multi-Turn Q&A)

Present **one** compact table below (Chinese or English, matching the user's language) so the user can fill everything in a single reply — or offer [workbook/index.html](../workbook/index.html) / `init-csv` for spreadsheet/visual entry.

---

## 1. 中文「一表填完」模板（直接复制修改数值发回即可）

> 提示：任意项不方便填可留空或填近似值；币种可改 `CNY` / `USD` / `HKD`。如果想完全离线填表并打印 1 页 PDF，也可直接双击打开本地 `workbook/index.html`。

### 表 A · 资产负债、月收支与目标（Block 0–3）
| 项目 | 你的数值（直接替换示例） | 说明 |
| :--- | :--- | :--- |
| 币种 | `CNY` | `CNY` / `USD` 等 |
| 税后月到手收入 | `25000` | 不含税前公积金/养老 |
| 近 3 月真实月均总支出 | `14000` | 含房租/房贷/餐饮/订阅全部真实流出 |
| 7 天内可动用现金/货基 | `60000` | 只算现金与活期，不算股票 |
| 流动股票/基金账户 | `120000` | 可随时卖出的投资资产 |
| 锁定养老/长期不可动账户 | `80000` | 如个人养老金/401(k)/未解禁股，没有填 `0` |
| 其他可变现大件估值 | `0` | 如车辆二手可变现价，没有填 `0` |
| 高息负债余额 & 年化利率 | `0 / 0%` | 如信用卡分期、消费贷（例：`20000 / 18%`） |
| 其他低息负债余额 & 年化利率 | `0 / 0%` | 如房贷/低息车贷（例：`50000 / 4%`） |
| 单一最大个股持仓金额 | `30000` | 无个股填 `0` |
| 所在公司股票持仓金额 | `0` | 排查与工资双重集中风险 |
| 是否使用融资杠杆/期权 | `否` | `是` / `否` |
| 未来 5 年内确定要用的刚需资金在股市中 | `0` | 如买房首付、学费等 |
| 期望的「自由年数（Enough）」 | `10` | 如 `5` / `10` / `15` 年 |
| 现金跑道目标月数 | `6` | 收入稳定可填 `3`，波动或单收入建议 `6` |

### 表 B · 6 题诚实自测镜（每行末尾留 `0`、`1` 或 `2`）
| # | 自测问题 | 0 分 | 1 分 | 2 分 | 你的得分 |
| :--- | :--- | :--- | :--- | :--- | :---: |
| 1 | 过去 ≥3 年自选股扣费后是否跑赢同日定投宽基指数？ | 没有 / 不知道 | 大致持平 | 明显跑赢 | `0` |
| 2 | 上一次市场大跌时你实际做了什么？ | 恐慌卖出 | 僵住 / 没进场 | 按计划持有或加仓 | `1` |
| 3 | 每周花多少小时研究企业基本面（不是看盘）？ | `< 1 小时` | `1–4 小时` | `≥ 5 小时` | `1` |
| 4 | 能否为每只持仓写出一句「基于基本面的卖出理由」？ | 都不能 | 部分能 | 全部能 | `1` |
| 5 | 能否用大白话讲清每家公司怎么赚钱、护城河在哪？ | 不能 | 部分能 | 全部能 | `1` |
| 6 | 多久看一次持仓行情价格？ | 一天多次 | 每天一次 | 每周一次或更少 | `1` |

---

## 2. English One-Shot Intake Table

> Tip: Edit values in place (leave unknowns blank) and reply once — or open local offline `workbook/index.html` for live sliders and 1-page PDF printing.

### Table A · Balance Sheet, Cash Flow & Zero Audit (Blocks 0–3)
| Field | Your Value (replace example) | Notes |
| :--- | :--- | :--- |
| Currency | `USD` | `USD` / `EUR` / `CNY` |
| Monthly Take-Home Pay | `4200` | After tax & pre-tax payroll deductions |
| Actual Monthly Total Spending | `3000` | True 3-month average (all outflows) |
| Cash Reachable Within 7 Days | `9000` | Checking / HYSA / money market only |
| Liquid Taxable Investments | `6500` | Brokerage stocks / ETFs |
| Locked Retirement Accounts | `42000` | 401(k) / IRA / pension (`0` if none) |
| Other Sellable Assets (Resale) | `13000` | Realistic resale value, not purchase price |
| High-Interest Debt (Balance / APR) | `3200 / 24%` | Credit cards / personal loans (`0 / 0%` if none) |
| Other Debt (Balance / APR) | `11000 / 6%` | Auto / student / mortgage (`0 / 0%` if none) |
| Largest Single Stock Position | `4000` | `0` if index-only |
| Employer Stock Position | `0` | Checks income + portfolio double concentration |
| Margin / Options / Leveraged ETFs? | `No` | `Yes` / `No` |
| Cash Needed Within 5 Yrs in Stocks | `0` | Down payment, tuition, tax bill |
| Target Years of Freedom (`Enough`) | `10` | e.g., `5` / `10` / `15` years |
| Cash Runway Target (Months) | `4` | `3` stable income / `6` variable or single-earner |

### Table B · 6-Question Honest Mirror (`0`, `1`, or `2` per row)
| # | Question | 0 | 1 | 2 | Score |
| :--- | :--- | :--- | :--- | :--- | :---: |
| 1 | Beat same-date index deposits over >=3 yrs after costs? | No / Don't know | Roughly even | Clearly yes | `1` |
| 2 | Action during last major market drop? | Sold in fear | Froze / uninvested | Held plan / bought | `1` |
| 3 | Hours/week studying businesses (not stock prices)? | `< 1 hr` | `1–4 hrs` | `>= 5 hrs` | `1` |
| 4 | One-sentence fundamental sell trigger for every pick? | None | Some | All | `1` |
| 5 | Explain economics & moat of every holding plainly? | No | Some | All | `1` |
| 6 | How often do you check portfolio prices? | Multi/day | Daily | Weekly or less | `1` |
