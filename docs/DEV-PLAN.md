# DEV-PLAN · 小息宝 FapPal（家族性腺瘤性息肉病 FAP 罕见病 R3 #27 工作台 · Issue #129 续建）

> **阶段定位**：M0–M2 已有孵化仓接管续建 → M3–M7 生产级工作台全量落地
> **上游继承**：保留既有 G1 草案（[BRIEF.md](./BRIEF.md)、[SPEC.md](./SPEC.md)、[DIFF-MATRIX.md](./DIFF-MATRIX.md)、[SCHEMA.md](./SCHEMA.md)）与 `prototypes/v0.1/` 原型精华（分部位息肉负荷不合并总数、IRA/IPAA 术式变更可追溯与储袋功能独立轨道、家族筛查只提醒不裁决、Spigelman 分期与甲状腺结节照抄报告原文、疾病概要四段同源）。
> **生产基线**：对齐 `alagille-workbench` / `vte-workbench` 架构（25 张 SQLite 表 · 9 大指标分组 ≥22 项指标 · 双 Demo 画像 · `npm test` 16/16 + `npm run check` 25/25）。

---

## 1. 核心工程标识与边界约定

| 标识项 | 约定值 | 说明 |
|---|---|---|
| `API_PREFIX` | `'fap'` | `/api/fap/*` 全部后端路由前缀 |
| `PLUGIN_ID` | `'fap-main'` | DSH 插件注册主 ID（`dsh/index.js`） |
| `DB_FILE` | `'fap_workbench.sqlite'` | 本地 SQLite 数据库文件名 |
| `window.FAP_APP` | 全局命名空间 | 前端单页应用挂载对象 |
| 品牌名称 | **小息宝 FapPal** | 兼容既有 `prototypes/v0.1` 小腺宝概念，统一面向家长代记与家系协调主体 |

### 家长代记与家系视角 & 三层信息边界（继承 `docs/SPEC.md` & `docs/DIFF-MATRIX.md`）
1. **双主体协同（Caregiver-Proxy + 成年患者/家系协调者）**：
   - 青少年患者由家长（如李妈妈）代记肠镜负荷、*APC* 基因报告、儿童期肝母细胞瘤筛查及未成年亲属随访提醒；
   - 成年术后患者及家系协调者（如孙哲远）记录 IRA→IPAA 术式变更史、储袋排便日志、Spigelman 十二指肠监测与腹腔硬纤维瘤影像随访。
2. **只做第 ① 层（事实记录）与第 ② 层（解释），零第 ③ 层（判断）**：
   - **APC 基因生殖系突变与基因型-表型关联档案**：仅照抄基因检测报告原文（突变位点、外显子、经典型/衰减型 AFAP 表型区间描述、新发或家族遗传来源），不做致病性重分类或诊疗决策推断。
   - **青少年启动全结肠镜息肉计数与大小/病理追踪（D1）**：按结肠、直肠、十二指肠**分部位**记录枚数、最大径与病理原文，**绝不合并「息肉总数」**；术后结肠已切除时不画假曲线。
   - **胃十二指肠镜 Spigelman 0–IV 期监测（D4）**：`spigelman_text` 与壶腹部所见仅照抄报告原文，**严禁系统自算 Spigelman 积分或派生分期**。
   - **预防性全结肠切除 IPAA/IRA 手术时机与术后储袋炎/排便频次日志（D2）**：术式（IRA/IPAA）变更保留 `superseded_by` 单向追溯链；储袋功能（白天/夜间排便次数、夜间漏档位、近 12 月储袋炎事件）独立时间序列追踪，不合成主观总分。
   - **腹腔/腹壁硬纤维瘤（Desmoid）影像监测**：记录 CT/MRI 病灶部位、最大径（mm）与影像原文，不做进展/复发自动判定。
   - **儿童期肝母细胞瘤与甲状腺/CHRPE 肠外表现随访**：独立记录儿童期 AFP + 肝脏超声筛查、甲状腺超声结节最大径（不自算 TI-RADS）、CHRPE 眼底检查所见。
   - **家系筛查矩阵只提醒不裁决（D3）**：仅记录亲属关系代称（不存姓名）、年龄段、门诊建议起始年龄原文、是否已检测与结果状态原文，绝不生成「该不该查」结论；固定出口：**「这一句需要问你的医生。」**

---

## 2. 9 大指标分组与 ≥22 项指标规格（`METRIC_GROUPS` + `METRIC_DEFS`）

全站指标卡（3D 翻面卡）与一图秀（多指标时间轴）共享同一份 `METRIC_GROUPS` 与 `METRIC_DEFS`（共 9 组 **26 项**指标，含 **3 项**强制 `chartMode: 'dots'`）：

| 组别 Key | 组名 | 包含指标 Key（共 26 项，含 3 项 `chartMode: 'dots'`） | 临床与家长代记/家系说明 |
|---|---|---|---|
| `1. colorectal_polyp_burden` | 1. 结直肠息肉负荷（分部位） | `COLON_POLYP_COUNT` (枚, curve)、`RECTUM_POLYP_COUNT` (枚, curve)、`COLON_MAX_POLYP_MM` (mm, curve)、`RECTUM_MAX_POLYP_MM` (mm, curve)、`COLORECTAL_POLYP_BURDEN_GRADE` (级 0–3, **`dots`**) | 严格分结肠/直肠部位追踪，不合并「息肉总数」 |
| `2. duodenal_spigelman` | 2. 胃十二指肠与 Spigelman 监测 | `DUODENAL_POLYP_COUNT` (枚, curve)、`DUODENAL_MAX_POLYP_MM` (mm, curve)、`FUNDIC_GLAND_POLYP_COUNT` (枚, curve)、`SPIGELMAN_DUODENAL_STAGE_GRADE` (期 0–IV, **`dots`**) | 十二指肠/胃底腺息肉及 Spigelman 分期原文等级追踪 |
| `3. pouch_bowel_function` | 3. 预防性手术与储袋排便功能 | `DAYTIME_BM_FREQ` (次/日, curve)、`NIGHTTIME_BM_FREQ` (次/夜, curve)、`POUCHITIS_EVENTS_12M` (次, curve) | 术后白天/夜间排便频次与近 12 月储袋炎事件 |
| `4. desmoid_monitoring` | 4. 硬纤维瘤（Desmoid）影像监测 | `DESMOID_MAX_DIAMETER_MM` (mm, curve)、`DESMOID_POUCH_FUNCTION_GRADE` (级 0–3, **`dots`**) | 腹腔/腹壁硬纤维瘤影像最大径及硬纤维瘤/储袋功能事件等级 |
| `5. pediatric_hepatoblastoma` | 5. 儿童期肝母细胞瘤 AFP 与超声筛查 | `SERUM_AFP` (ng/mL, curve)、`LIVER_US_MAX_LESION_MM` (mm, curve) | 儿童期血清 AFP 与肝脏超声病灶最大径监测 |
| `6. thyroid_chrpe_extraintestinal` | 6. 甲状腺与 CHRPE 肠外表现 | `THYROID_NODULE_MAX_MM` (mm, curve)、`SERUM_TSH` (mIU/L, curve) | 甲状腺结节最大径与 TSH 随访（不自判 TI-RADS） |
| `7. hematology_iron` | 7. 贫血与铁代谢监测 | `HEMOGLOBIN` (g/L, curve)、`SERUM_FERRITIN` (ng/mL, curve) | 慢性失血/术后吸收相关的血红蛋白与铁蛋白监测 |
| `8. nutrition_growth` | 8. 青少年生长发育与营养 | `HEIGHT_CM` (cm, curve)、`WEIGHT_KG` (kg, curve)、`BMI_VALUE` (kg/m², curve) | 青少年身高/体重追赶与术后营养 BMI 追踪 |
| `9. family_screening_adherence` | 9. 家系筛查与随访依从 | `ENDOSCOPY_PREP_BOSTON` (分, curve)、`FAMILY_SCREENED_COUNT` (人, curve)、`QOL_SLEEP_HOURS` (小时/夜, curve) | 肠道准备质量、已完成筛查亲属数与夜间连续睡眠时长 |

> **3 项强制 `chartMode: 'dots'` 离散散点指标**：
> 1. `SPIGELMAN_DUODENAL_STAGE_GRADE`（0–4 对应 Spigelman 0–IV 期报告原文）：0=0 期（未见十二指肠腺瘤）· 1=I 期 · 2=II 期 · 3=III 期 · 4=IV 期（仅照抄报告分期原文映射，不自算）
> 2. `COLORECTAL_POLYP_BURDEN_GRADE`（0–3 级）：0=术后无结肠段或镜下 0 枚 · 1=散在少量（<100 枚，AFAP 常见区间）· 2=多发密集（100–500 枚）· 3=全结肠极密集（>500 枚或伴 ≥20 mm 病灶）
> 3. `DESMOID_POUCH_FUNCTION_GRADE`（0–3 级）：0=无硬纤维瘤且储袋/排便平稳 · 1=轻度储袋频次增加或偶发夜间漏 · 2=存在稳定期硬纤维瘤或近 12 月有储袋炎 · 3=硬纤维瘤增大或储袋炎频繁影响睡眠

---

## 3. 25 张 SQLite 表结构规划（0 主观判断列）

严格遵循 `vte-workbench` / `alagille-workbench` 25 表范式与 `docs/SCHEMA.md` 规范，**绝不设立 `severity` / `score` / `overall` / `diagnosis` / `risk` / `recommendation` / `shouldTest` / `isDue` 等第 ③ 层主观判断列**：

1. `subjects` — 患者/患儿档案主表（含化名、年龄/出生年月、确诊日期、代记者称谓、`matched_gene_raw`）
2. `section_titles` — 看板/页签自定义标题配置
3. `metric_defs` — 指标目录定义表（与 `METRIC_DEFS` 同步）
4. `metric_group_titles` — 9 大指标分组目录表
5. `lab_results` — 化验结果表（Hb、铁蛋白、AFP、TSH 等）
6. `apc_genetic_profiles` — *APC* 基因生殖系突变位点、外显子、基因型-表型区间原文及家系遗传方式档案表
7. `colonoscopy_records` — 全结肠镜分部位记录表（结肠/直肠息肉枚数、最大径、切除数、Boston 评分、病理原文、来源）
8. `upper_gi_spigelman_logs` — 胃十二指肠镜与 Spigelman 0–IV 期原文照抄表（十二指肠/胃底腺息肉计数与最大径、壶腹部原文、`spigelman_text`）
9. `surgery_records` — 预防性手术（IRA / IPAA）与术式变更可追溯表（含 `superseded_by`、`superseded_at`、`supersede_reason_text`）
10. `pouch_followup_logs` — 术后储袋功能与排便日志表（白天/夜间排便次数、夜间漏档位、近 12 月储袋炎事件、护垫使用）
11. `desmoid_extraintestinal_screens` — 腹腔/腹壁硬纤维瘤（Desmoid）CT/MRI、儿童期肝母细胞瘤（AFP+肝脏超声）、甲状腺超声与 CHRPE 肠外表现独立随访表
12. `family_screening_matrix` — 家系筛查矩阵表（亲属关系代称、年龄段、起始年龄原文、是否已检测、结果状态原文、提醒日期/内容，不存姓名）
13. `growth_nutrition_logs` — 青少年身高、体重、BMI 及术后饮食/营养记录表
14. `feelings_logs` — 患者/家长每日照护感受与夜间睡眠/排便困扰事实记录表
15. `visit_prep_items` — 复诊准备清单表（携带材料、待问医生问题、上次门诊原文摘要）
16. `trials_matches` — FAP 临床试验与化学预防研究匹配追踪表
17. `viewpoints` — 临床指南与科普观点卡片表（NHC 2025 指南第 27 章、GeneReviews NBK1345、ASGE 2020、NCCN V1.2026）
18. `reports` — 复诊前一键整理报告快照表
19. `hospitals` — 罕见病/结直肠外科/小儿消化/遗传咨询就诊医院与主诊团队台账表
20. `documents` — 本地内镜报告、病理单、基因报告、超声/MRI 原始文件索引表
21. `meds` — 照处方抄录的用药与营养支持台账表
22. `profile_facts` — 档案结构化基线事实键值表
23. `import_batches` — 文档解析导入批次表
24. `import_candidates` — 解析候选事实与待核对冲突表
25. `app_setting` — 应用设置表（主题、字号、减少动效、当前激活档案 ID）

---

## 4. 双 Demo 画像规格

| 维度 | 画像 A：**李小航**（青少年期新确诊 · 家长代记与基线建立） | 画像 B：**孙哲远**（成年长期随访 + IRA→IPAA 术式变更 + 多系统监测） |
|---|---|---|
| **基本信息与代记者** | 男，13 岁（2026-09 确诊），代记者：李妈妈 | 男，36 岁（2013-05 确诊），本人记录 + 配偶协助家系协调 |
| **APC 基因档案** | *APC* exon 15 `c.3927_3931delAAAGA` 杂合移码变异（父源遗传，经典型 FAP 区间原文） | *APC* exon 15 `c.4348C>T` 杂合无义变异（父亲 45 岁结肠癌家族史） |
| **结直肠息肉负荷（分部位）** | 结肠 180 枚（最大 12 mm）、直肠 40 枚（最大 8 mm），管状腺瘤伴低级别上皮内瘤变 | 术前结肠 420→500 枚（最大 22 mm）、直肠 60→75 枚；2015 IRA→2021 IPAA 后无结肠段，储袋内偶见微小息肉 2 枚（2 mm） |
| **胃十二指肠与 Spigelman** | 十二指肠 6 枚（最大 4 mm），胃底腺息肉 12 枚；Spigelman I 期（报告原文照抄） | 十二指肠 24 枚（最大 14 mm），壶腹部腺瘤待随访；Spigelman II → III 期（报告原文照抄） |
| **手术与储袋功能** | 尚未手术（处于青少年内镜监测与手术时机沟通期） | 2015 IRA → 2021 改 IPAA（IRA 标「已被取代」）；白天排便 5.5 次/日、夜间 1.5 次/夜、偶有夜间漏、近 12 月储袋炎 2 次 |
| **硬纤维瘤与肠外表现** | 腹壁/腹腔未见硬纤维瘤；CHRPE 双侧阳性；甲状腺未见结节；既往儿童期 AFP 3.2 ng/mL、肝超声正常 | 腹腔肠系膜根部硬纤维瘤 MRI 38 → 42 mm（影像原文照抄）；甲状腺右叶结节 6.5 mm（TSH 2.4 mIU/L） |
| **家系筛查矩阵** | 弟弟（8 岁，未检测，门诊记录建议 10–12 岁前评估）、父亲（39 岁，APC 阳性） | 儿子（7 岁，未检测）、姐姐（40 岁，已检测阴性）、外甥（14 岁，待检测） |

---

## 5. M3–M7 实施与验收里程碑

1. **M3（Schema & Seed）**：落地 `schema/0001_initial.sql` 与 `schema/schema.sql`（25 表 0 主观判断列），`lib/db.mjs` 自动建库与双 Demo 画像（李小航、孙哲远）种子注入。
2. **M4（后端与插件契约）**：完成 `dsh/index.js`（`PLUGIN_ID = 'fap-main'`、`API_PREFIX = 'fap'`）、`lib/client.js`、`lib/layout.js`、`lib/privacy.mjs`。
3. **M5（前端单页工作台）**：完整迁移并重构 `public/`（看板、9 大指标 26 项 3D 翻面卡、一图秀含 3 项 `dots` 散点、分部位息肉台账、IRA/IPAA 术式变更与储袋日志、Spigelman 原文表、Desmoid/肝母细胞瘤/甲状腺/CHRPE 肠外轨、家系筛查矩阵、复诊准备与疾病概要）。
4. **M6（测试与门禁）**：迁移 `test/*.test.mjs`（16/16 PASS）与 `npm run check`（25/25 PASS，含 `check-frontend-syntax.mjs` 与 `check-css-classes.mjs` 前置双门禁）。
5. **M7（视觉实渲验收）**：运行 `scripts/capture-shots.mjs` 生成 `docs/shots/01-dashboard-overview.png`、`02-metrics-cards-flip.png`、`03-timeline-chart.png` 并人工审阅。
