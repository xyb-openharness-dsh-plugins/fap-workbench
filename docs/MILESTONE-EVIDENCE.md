# MILESTONE-EVIDENCE · 家族性腺瘤性息肉病（FAP）工作台

> 纪律：**没有证据，不算完成。** 每条结论必须回指到这里的证据条目；回指不到的降级为「未验证」。
> 本文件由**验收方（lead）**在开发方（子任务）交付后独立复核补写 —— 证据产生者 ≠ 检查者（LESSONS L114）。
> 环境：Windows 11 · Node v24.22.1 · 脚手架 `xyb-workbench-starter`（rc.70 + 门禁修复补丁）。

## M0 起盘

| 交付物 | 证据 | 状态 |
|---|---|---|
| 认领 Issue | `xyb-openharness-dsh-plugins/.github#129`（labels: claim/claimed/triage，已 `/claim` 指派） | ✅ |
| 私有孵化仓 | `xyb-openharness-dsh-plugins/fap-workbench`（visibility=private，default_branch=main） | ✅ |
| 脚手架初始化 | `node scripts/init.mjs --config … --target …` → `files=283`，exit 0 | ✅ |
| 门禁同步 | 从脚手架 PR #7 分支同步修好的 `check-patient-create.mjs`(8151 B) / `check-trial-chain.mjs`(11477 B) / `check-primer-links.mjs`(18220 B) | ✅ |

## M1 调研

| 交付物 | 状态 |
|---|---|
| `docs/USER-RESEARCH.md`（证据分层 L1–L5 + 发现/需求编号 + 缺口 + 0 访谈声明） | ✅ |
| `docs/BRIEF.md`（用户与主体 / 核心场景 / 算成功与不算成功 / 信息边界） | ✅ |
| `docs/SCENARIOS.md`（触发→动作→产物，标角色） | ✅ |
| `docs/DIFF-MATRIX.md`（13959 B，≥3 条可追溯差异） | ✅ |
| `docs/SPEC.md`（9570 B，G1 草案：目标/非目标/领域模型/验收/风险） | ✅ |
| `research/PRIMER-DRAFT.md` + `research/SOURCES-LEDGER.md`（36 号四段 + S 编号账本） | ✅ |

## M2 HTML 原型

| 交付物 | 摘要（SHA-256 前 12 位） |
|---|---|
| `prototypes/v0.1/index.html` | 92388 B · `77ED986BE237` · 5 页签 `colon / pouch / upper / family / primer` |
| `prototypes/v0.1/demo-data.js` | 22655 B · `6078221CBE62` · 两套演示档案 |
| `prototypes/v0.1/primer-data.js` | 20273 B · `2664C218F34B` · 四段 + sources |
| `docs/PROTOTYPE-REVIEW.md` | 9267 B（路径/版本/摘要/自检/**G2 未签**/待拍板） |
| `docs/ACCEPTANCE.md` | 9169 B（分层验收矩阵 + 待决定项） |

**零依赖断言（验收方复跑）**：`index.html` 中 `import=0`、`fetch=0`、`http(s)://=0`；版本 chip / 主题切换 / 大字 / 减少动效 / 演示标注 / 患者固定出口句 **六项皆存在**。

### 浏览器层（开发方实做，验收方未复跑）

- `file://` 直接打开 + **51/51 断言通过**（headless Chrome）。
- 说明：这是开发方自写的等价断言，**不是**家族探针 `probe-page-view.mjs` / `probe-disease-primer.mjs`（本机无 `puppeteer-core`，探针 exit 2）。

## 门禁实测（验收方独立复跑）

| 命令 | 结果 |
|---|---|
| `npm run check` | **exit 0**（7 条 SKIP 各带原因：data-dir / patient-create / schema / trial-chain / trial-snapshot / ui-parity / primer 阶段未到） |
| `npm run audit:loop` | **15 pass / 6 skip / 0 fail（共 21）**，exit 0 |
| `node scripts/check-primer-links.mjs` | **39 项结构断言 → 35 通过 / 0 失败**，exit 0 |
| 文案红线 | `check-wording` 0 命中（人工抽样确认：文档里出现的禁词均为"规则原文引用"，非患者可见文案） |
| 脱敏 | 无本机绝对路径 / 无 token / 无真实患者信息（`/Home/End` 类命中为键盘键名，假阳性） |

## 未验证清单（分层，不许互相替代）

- **家族探针未跑**：`probe-page-view` / `probe-disease-primer` 需 `puppeteer-core`，本机无 → exit 2；一图秀 C3/C6 只有实现、无官方断言。
- **打包层**：未 `npm pack`（M2 阶段不发包）。
- **装机层 / Desktop 真加载（V2）**：本机未装 DSH Desktop，**未验证**。
- **业务闭环（V3）**：G2 未签，**未写业务实现**，无从验证。
- **医学层**：**0 访谈、0 🩺 复核**；指南条目未取得原件的一律标「据二次来源」。
- **`npm run audit`（conformance）**：仍有脚手架结构 fail（M5 才归零），不属本阶段范围。

## 闸口状态

| 闸口 | 状态 |
|---|---|
| G1 需求与范围 | ☐ **未签**（仅草案） |
| G2 HTML 原型 | ☐ **未签**（待用户确认页签切法与"永不显示息肉总数"口径） |
| G3 数据契约 | ☐ **未签**（未建表、未写迁移） |

## 待用户拍板（开发方列出，验收方确认属实）

1. 一期是否包含"录入"（当前原型为只读演示 + 会话内勾选，刷新即重置）；
2. 是否接受"永不显示息肉总数、只按部位分列"这一产品口径；
3. 家族筛查矩阵只存关系代称、不存姓名，是否可接受；
4. 复诊一页的形态（纯文本摘要 / 可打印页）；
5. ⑤页签（疾病概要）双形态（入口卡 + 整页）是否保留。

## 浏览器层实测（验收方补齐，2026-11-25）

家族官方探针 `probe-page-view` / `probe-disease-primer` 依赖 `puppeteer-core`，本机无该依赖（exit 2）。
为不让"浏览器层"继续空着，本仓加入 **零依赖 CDP 探针** `scripts/probe-cdp-universal.mjs`
（Node 内置 `child_process` + 全局 `WebSocket`，自动找 Chrome、临时 profile、跑完清理）。

```bash
node scripts/probe-cdp-universal.mjs              # 正测
node scripts/probe-cdp-universal.mjs --self-test  # 反向对照：空壳夹具必须报 FAIL
```

**实测结果：`SUMMARY pass=11 fail=0 total=11`**

| 断言 | 内容 | 实测 |
|---|---|---|
| B1 | 页面能打开且 JS 执行 | DOM 渲染 4822 字符正文 |
| B2 | 零外部网络请求 | 零外部 http(s) 请求 |
| B3 | 无 ES module import / 无 fetch( | 无 ES module import、无 fetch( |
| B4 | 五个以上一级页签 | 5 个页签：colon,pouch,upper,family,primer |
| B5 | 指标卡 preserve-3d 与卡高 | preserve-3d 存在；卡高 276 |
| B6 | 一图秀有真实 svg 图表 | 图表 svg=12 path=15 circle=67 |
| B7 | 整页视图 history 导航 | history.length=2，pushState 与 history.back 均存在 |
| B8 | 减少动效下曲线仍可见 | 减少动效生效；可见 path 15/15 |
| B9 | 两档宽度无整页横向溢出 | 390 宽：scrollWidth=390 ≤ clientWidth=390 |
| B9 | 两档宽度无整页横向溢出 | 1440 宽：scrollWidth=1440 ≤ clientWidth=1440 |
| B10 | 版本 chip 可见 | 版本 chip 可见：v0.1.0 |

**诚实边界（不许读成"官方探针已过"）**：
1. 自研探针 ≠ 官方 A1–A10 / P1–P8 细则；官方探针仍未跑。
2. 探针只验**结构**，不验**交互状态切换**（如两套档案切换不串档仍属"未点击走查"）。
3. 390 / 1440 是 CDP 设备模拟，不是真机。
