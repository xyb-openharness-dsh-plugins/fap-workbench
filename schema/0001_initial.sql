/* 家族性腺瘤性息肉病（Familial Adenomatous Polyposis，FAP · 小息宝 FapPal · 罕见病 R3 #27）规范化数据模型（schema.sql / 0001_initial）
 *
 * 家族四条契约：
 *   1. 看法恒不为结论（viewpoints 只是家长代记与科普视角记录，无 is_conclusion 列）；
 *   2. 显式 null ≠ 0：未知日期、缺失测量值一律 NULL，不用空串或 0 冒充；
 *   3. 更正只新增版本，不覆盖（事实表带 ver 与 superseded_by，历史行保留）；
 *   4. 事实四层不合并（原始文件 / 导入候选 / 核对事实 / 指标观测分表存放）。
 *
 * 家族性腺瘤性息肉病（FAP）数据层红线（0 主观判断列）：
 *   A. 全库不设任何主观判断类、综合评分推算类或入选资格类列名；
 *   B. APC 基因生殖系变异位点、分部位息肉计数与最大径（结肠/直肠/十二指肠绝不合并息肉总数）、胃十二指肠镜 Spigelman 分期原文、IRA/IPAA 术式变更追溯链与家系筛查矩阵仅原话照录，工作台绝不推算；
 *   C. 9 大分组 26 项核心指标（含 SPIGELMAN_DUODENAL_STAGE_GRADE / COLORECTAL_POLYP_BURDEN_GRADE / DESMOID_POUCH_FUNCTION_GRADE 离散散点）仅存客观测量值与报告自带参考区间；
 *   D. 临床试验匹配仅存核对项数（matched_count / checked_count / unknown_count），pct 读时计算；
 *   E. 私密记录三出口隔离：所有含隐私敏感风险的表均设 is_private（feelings_logs 缺省为 1），
 *      读模型看板摘要 / 复诊导出 / AI 上下文三出口共用同一 filterPublicRecords() 强制排除 is_private=1。
 */

PRAGMA foreign_keys = ON;

/* ---------- 一、档案与页面目录（4） ---------- */

CREATE TABLE IF NOT EXISTS subjects (
  profile_key   TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  age_years     INTEGER,
  meta          TEXT,            -- 侧栏第二行（如 13岁 · APC c.3927_3931delAAAGA · 李妈妈代记 / 36岁 · IRA改IPAA术后 · 本人+配偶协调）
  headline      TEXT,            -- 看板顶部客观事实摘要
  anchor_date   TEXT,            -- FAP 确诊或手术/随访锚点（YYYY-MM-DD，无则 NULL）
  anchor_label  TEXT,            -- 如「基因与内镜确诊随访起点」「IPAA 储袋随访起点」
  action_plan   TEXT,            -- 医生随访与护理计划【原话照录】，界面不生成；无则 NULL
  dash_keys     TEXT,            -- JSON 数组：看板快捷卡键序
  created_on    TEXT,
  is_demo       INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS section_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  key         TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, key)
);

CREATE TABLE IF NOT EXISTS metric_defs (
  key           TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  category      TEXT NOT NULL,   -- 9大随访分组 key
  unit          TEXT NOT NULL,
  decimals      INTEGER NOT NULL DEFAULT 1,
  chart_mode    TEXT NOT NULL DEFAULT 'curve', -- curve（连续曲线） / dots（离散散点，不连折线）
  change_mode   TEXT NOT NULL DEFAULT 'pct',   -- pct / abs
  color         TEXT NOT NULL,
  ctcae_term    TEXT,            -- 关联 NHC 2025 / GeneReviews NBK1345 / ASGE 条目，无则 NULL
  note          TEXT,
  ord           INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS metric_group_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  category    TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, category)
);

/* ---------- 二、核心化验与监测指标（1） ---------- */

CREATE TABLE IF NOT EXISTS lab_results (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  metric_key    TEXT NOT NULL REFERENCES metric_defs(key),
  measured_on   TEXT,            -- YYYY-MM-DD，未知则 NULL
  care_phase    TEXT,            -- 确诊基线 / 年度结肠镜 / 胃十二指肠镜 / IPAA储袋随访 / 肠外筛查
  value         REAL,            -- 数值型测量值
  value_text    TEXT,            -- 补充文本
  unit          TEXT,
  ref_low       REAL,            -- 报告自带参考下限
  ref_high      REAL,            -- 报告自带参考上限
  method        TEXT,            -- 白光结肠镜 / 侧视十二指肠镜 / 腹部MRI / 颈部超声 / 静脉血 / 患者与家长代记
  org           TEXT,            -- 检验/内镜机构或「家长代记/患者记录」
  report_id     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  note          TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 三、家族性腺瘤性息肉病（FAP）专属临床实体（8） ---------- */

/* 1. APC 基因生殖系突变位点、外显子、基因型-表型区间原文及家系遗传方式档案表 */
CREATE TABLE IF NOT EXISTS apc_genetic_profiles (
  id                      INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key             TEXT NOT NULL REFERENCES subjects(profile_key),
  specimen_date           TEXT,            -- 基因检测或确诊报告日期
  gene_symbol_text        TEXT NOT NULL,   -- APC (5q21-q22) / MUTYH 鉴别原文
  variant_verbatim_text   TEXT NOT NULL,   -- 变异位点、外显子与氨基酸改变报告原文（工作台绝不重分类）
  genotype_phenotype_text TEXT,            -- 报告所载经典型 FAP / AFAP / 硬纤维瘤相关密码子区间描述原话
  inheritance_origin_text TEXT,            -- 父源/母源家族遗传或新发变异（de novo）验证原文
  chrpe_extraintestinal_text TEXT,         -- CHRPE 眼底表现、骨瘤、牙齿异常或肝母细胞瘤既往史原文
  caregiver_proxy_text    TEXT,            -- 代记家长或家系筛查协调者称谓与遗传咨询原话
  report_org              TEXT,
  report_ref              TEXT,
  is_private              INTEGER NOT NULL DEFAULT 0,
  ver                     INTEGER NOT NULL DEFAULT 1,
  superseded_by           INTEGER,
  created_on              TEXT
);

/* 2. 全结肠镜分部位记录表（严格分结肠/直肠部位，绝不存或算息肉总数） */
CREATE TABLE IF NOT EXISTS colonoscopy_records (
  id                         INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key                TEXT NOT NULL REFERENCES subjects(profile_key),
  examined_on                TEXT NOT NULL,
  scope_kind                 TEXT NOT NULL,   -- full_colonoscopy / rectal_remnant_scope / ileal_pouch_scope
  colon_polyp_count          INTEGER,         -- 结肠段息肉枚数（术后无结肠段时为 NULL）
  colon_max_mm               REAL,            -- 结肠最大息肉径（mm）
  colon_removed_count        INTEGER,         -- 结肠本次内镜切除或活检枚数
  colon_note_text            TEXT,            -- 结肠镜下分布报告原文
  rectum_polyp_count         INTEGER,         -- 直肠/残留直肠/储袋息肉枚数
  rectum_max_mm              REAL,            -- 直肠/残留直肠/储袋最大息肉径（mm）
  rectum_removed_count       INTEGER,         -- 直肠/储袋本次切除或活检枚数
  rectum_note_text           TEXT,            -- 直肠/储袋镜下所见报告原文
  polyp_burden_grade         INTEGER,         -- 结直肠息肉负荷观察分级（0–3 离散节点，不合并总数）
  boston_prep_score          INTEGER,         -- 肠道准备 Boston 评分（0–9 分）
  pathology_verbatim_text    TEXT,            -- 病理报告原文（管状腺瘤/绒毛状腺瘤/上皮内瘤变原话）
  source_label               TEXT,            -- 报告来源标注
  org                        TEXT,
  note                       TEXT,
  is_private                 INTEGER NOT NULL DEFAULT 0,
  ver                        INTEGER NOT NULL DEFAULT 1,
  superseded_by              INTEGER,
  created_on                 TEXT
);

/* 3. 胃十二指肠镜与 Spigelman 0–IV 期原文照抄表（绝不自算 Spigelman 积分） */
CREATE TABLE IF NOT EXISTS upper_gi_spigelman_logs (
  id                         INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key                TEXT NOT NULL REFERENCES subjects(profile_key),
  examined_on                TEXT NOT NULL,
  spigelman_verbatim_text    TEXT NOT NULL,   -- 报告里的 Spigelman 分期原文照抄（如 Spigelman I 期 / III 期）
  spigelman_duodenal_grade   INTEGER,         -- 对应 0–4 离散节点（仅映射报告分期原文，绝不自算）
  duodenal_polyp_count       INTEGER,         -- 十二指肠腺瘤枚数
  duodenal_max_mm            REAL,            -- 十二指肠最大息肉径（mm）
  fundic_gland_polyp_count   INTEGER,         -- 胃底腺息肉枚数
  ampulla_verbatim_text      TEXT,            -- 十二指肠乳头/壶腹部侧视镜所见报告原话
  pathology_verbatim_text    TEXT,            -- 胃及十二指肠活检病理原文
  next_due_note              TEXT,            -- 报告附注的下次复查说明原话
  org                        TEXT,
  note                       TEXT,
  is_private                 INTEGER NOT NULL DEFAULT 0,
  ver                        INTEGER NOT NULL DEFAULT 1,
  superseded_by              INTEGER,
  created_on                 TEXT
);

/* 4. 预防性手术（IRA / IPAA）与术式变更可追溯表（同步一图秀泳道） */
CREATE TABLE IF NOT EXISTS surgery_records (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key           TEXT NOT NULL REFERENCES subjects(profile_key),
  course_kind           TEXT NOT NULL,   -- surgery_ira / surgery_ipaa / endoscopic_polypectomy / duodenectomy_ampullectomy / nsaid_chemoprev_trial / other
  title                 TEXT NOT NULL,   -- 简短标签（用于一图秀泳道）
  surgery_type_code     TEXT,            -- IRA / IPAA / ENDOSCOPIC / OTHER
  procedure_text        TEXT,            -- 手术名称或内镜/研究干预完整病历原话
  start_date            TEXT NOT NULL,   -- 手术或干预日期
  end_date              TEXT,            -- 若被后续术式取代，记录取代日期；否则 NULL
  status_text           TEXT,            -- 当前术式 / 已被后续 IPAA 取代 / 已完成 / 随访中
  superseded_by_code    TEXT,            -- 指向后续新术式记录标识（保留旧记录不覆盖）
  supersede_reason_text TEXT,            -- 术式变更原因病历原文摘录
  org                   TEXT,
  note                  TEXT,
  is_private            INTEGER NOT NULL DEFAULT 0,
  ver                   INTEGER NOT NULL DEFAULT 1,
  superseded_by         INTEGER,
  created_on            TEXT
);

/* 5. 术后储袋功能与排便日志表（白天/夜间排便、夜间漏、储袋炎事件独立轨道） */
CREATE TABLE IF NOT EXISTS pouch_followup_logs (
  id                         INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key                TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on                  TEXT NOT NULL,
  active_surgery_text        TEXT,            -- 当时所处术式（如 IRA 时期 / IPAA J型储袋时期，术式变更后仍可追溯）
  daytime_bm_freq            REAL,            -- 白天排便次数（次/日）
  nighttime_bm_freq          REAL,            -- 夜间排便次数（次/夜）
  night_leak_label           TEXT,            -- 夜间渗漏记录（none=无 / rare=偶尔 / occasional=间断有 / frequent=经常）
  pouchitis_events_12m       INTEGER,         -- 近 12 个月储袋炎发作事件次数（次）
  pad_use_text               TEXT,            -- 夜间护垫使用与饮食耐受记录
  desmoid_pouch_grade        INTEGER,         -- 硬纤维瘤与储袋功能综合事件等级（0–3 离散节点）
  source_label               TEXT,            -- 门诊随访或患者/家长自述来源
  org                        TEXT,
  note                       TEXT,
  is_private                 INTEGER NOT NULL DEFAULT 0,
  ver                        INTEGER NOT NULL DEFAULT 1,
  superseded_by              INTEGER,
  created_on                 TEXT
);

/* 6. 硬纤维瘤（Desmoid）CT/MRI、儿童期肝母细胞瘤（AFP+超声）、甲状腺与 CHRPE 肠外表现随访表 */
CREATE TABLE IF NOT EXISTS desmoid_extraintestinal_screens (
  id                       INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key              TEXT NOT NULL REFERENCES subjects(profile_key),
  screened_on              TEXT NOT NULL,
  track_kind               TEXT NOT NULL,   -- desmoid_mri_ct / pediatric_hepatoblastoma / thyroid_ultrasound / chrpe_ophthalmology
  desmoid_location_text    TEXT,            -- 腹腔肠系膜/腹壁硬纤维瘤部位描述原文
  desmoid_max_mm           REAL,            -- 硬纤维瘤最大径（mm，无病灶填 0）
  desmoid_imaging_note     TEXT,            -- 腹部 CT/MRI 报告原文摘录
  serum_afp_ng_ml          REAL,            -- 儿童期肝母细胞瘤筛查血清 AFP（ng/mL）
  liver_us_max_mm          REAL,            -- 肝脏超声病灶最大径（mm，未见局灶病变填 0）
  liver_us_note            TEXT,            -- 肝脏超声报告原文摘录
  thyroid_nodule_max_mm    REAL,            -- 甲状腺结节最大径（mm，照抄报告，不自判 TI-RADS）
  serum_tsh_miu_l          REAL,            -- 血清 TSH（mIU/L）
  thyroid_chrpe_note       TEXT,            -- 甲状腺超声与眼底 CHRPE 检查报告原文
  next_due_note            TEXT,            -- 下次复查计划原话
  org                      TEXT,
  note                     TEXT,
  is_private               INTEGER NOT NULL DEFAULT 0,
  ver                      INTEGER NOT NULL DEFAULT 1,
  superseded_by            INTEGER
);

/* 7. 家系筛查矩阵表（只记录关系代称与提醒原文，不存亲属姓名、不设 shouldTest 裁决列） */
CREATE TABLE IF NOT EXISTS family_screening_matrix (
  id                           INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key                  TEXT NOT NULL REFERENCES subjects(profile_key),
  relation_label               TEXT NOT NULL,   -- 亲属关系代称（如 弟弟 / 父亲 / 儿子 / 姐姐 / 外甥，严禁存真实姓名）
  age_bracket_text             TEXT,            -- 年龄或年龄段（如 8 岁 / 39 岁）
  suggested_start_verbatim     TEXT,            -- 门诊病历/遗传咨询记录的起始筛查年龄原文照抄
  tested_state                 TEXT NOT NULL,   -- yes（已检测） / no（未检测） / unknown（未知/待确认）
  result_status_verbatim       TEXT,            -- 检测或肠镜结果状态原文（如 APC 阳性 / 已检测阴性 / 尚未检测）
  remind_on                    TEXT,            -- 到点提醒日期（YYYY-MM 或 YYYY-MM-DD）
  remind_verbatim_text         TEXT,            -- 到点向医生提问的提醒备忘（只提醒，不裁决该不该查）
  org                          TEXT,
  note                         TEXT,
  is_private                   INTEGER NOT NULL DEFAULT 0,
  ver                          INTEGER NOT NULL DEFAULT 1,
  superseded_by                INTEGER
);

/* 8. 青少年生长发育、身高体重 BMI、贫血铁代谢与术后营养记录表 */
CREATE TABLE IF NOT EXISTS growth_nutrition_logs (
  id                     INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key            TEXT NOT NULL REFERENCES subjects(profile_key),
  measured_on            TEXT NOT NULL,
  height_cm              REAL,            -- 身高（cm）
  weight_kg              REAL,            -- 体重（kg）
  bmi_val                REAL,            -- 体质指数 BMI（kg/m²）
  hemoglobin_g_l         REAL,            -- 血红蛋白 Hb（g/L）
  ferritin_ng_ml         REAL,            -- 血清铁蛋白（ng/mL）
  sleep_hours            REAL,            -- 夜间连续睡眠时长（小时/夜）
  diet_hydration_note    TEXT,            -- 术后水电解质补充、膳食纤维与铁剂补充记录原话
  org                    TEXT,
  note                   TEXT,
  is_private             INTEGER NOT NULL DEFAULT 0,
  ver                    INTEGER NOT NULL DEFAULT 1,
  superseded_by          INTEGER
);

/* ---------- 四、私密感受、复诊准备与临床试验（4） ---------- */

CREATE TABLE IF NOT EXISTS feelings_logs (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  kind          TEXT NOT NULL,   -- feel / pouch_night_anxiety / family_guilt / school_work
  noted_on      TEXT NOT NULL,
  topic         TEXT,            -- 青少年肠镜准备焦虑 / 术后夜间漏便困扰 / 家系遗传沟通压力
  body          TEXT NOT NULL,
  author        TEXT,            -- 代记家长或患者本人（李妈妈 / 孙哲远）
  is_private    INTEGER NOT NULL DEFAULT 1,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS visit_prep_items (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  item_kind           TEXT NOT NULL, -- question / checklist / reminder
  content             TEXT NOT NULL,
  source_ref          TEXT,          -- 来源说明（如 分部位息肉负荷变化 / 储袋炎随访 / 亲属基因检测咨询）
  selected_for_export INTEGER NOT NULL DEFAULT 1,
  added_on            TEXT,
  answered_on         TEXT,          -- NULL = 待问
  is_private          INTEGER NOT NULL DEFAULT 0,
  ver                 INTEGER NOT NULL DEFAULT 1,
  superseded_by       INTEGER
);

CREATE TABLE IF NOT EXISTS trials_matches (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  nct_id            TEXT NOT NULL,
  record_id         TEXT NOT NULL,
  snapshot_date     TEXT NOT NULL,
  tier_label        TEXT NOT NULL, -- 字段都对得上 / 部分对得上 / 需补充信息 / 硬性条件不满足
  matched_count     INTEGER NOT NULL DEFAULT 0,
  checked_count     INTEGER NOT NULL DEFAULT 0,
  unknown_count     INTEGER NOT NULL DEFAULT 0,
  evidence_json     TEXT,
  status_note       TEXT NOT NULL DEFAULT '登记状态，未核实',
  is_saved          INTEGER NOT NULL DEFAULT 0,
  user_track_state  TEXT,          -- 在跟 / 准备问 / 已归档
  saved_on          TEXT,
  note              TEXT,
  UNIQUE (profile_key, nct_id)
);

CREATE TABLE IF NOT EXISTS viewpoints (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  scope         TEXT,
  body          TEXT NOT NULL,
  author        TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 五、资料档案、用药、医院与导入闭环（8） ---------- */

CREATE TABLE IF NOT EXISTS reports (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  report_key    TEXT,
  title         TEXT NOT NULL,
  kind          TEXT,            -- APC基因检测报告 / 全结肠镜与病理 / 胃十二指肠镜(Spigelman) / 腹部MRI与甲状腺超声
  reported_on   TEXT,
  source_state  TEXT,            -- 原件已登记 / 官方入口 / 未取得原件 / 仅题录
  key_finding   TEXT,            -- 报告原话摘录
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS hospitals (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  dept          TEXT,
  contact       TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS documents (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  doc_type      TEXT,
  doc_date      TEXT,
  state         TEXT,            -- 已登记 / 已核对 / 待核对
  file_path     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS meds (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  schedule_text TEXT,            -- 处方医嘱原文照录（以处方为准）
  since_on      TEXT,
  note          TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS profile_facts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  fact_key      TEXT NOT NULL,
  fact_value    TEXT NOT NULL,
  fact_date     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  UNIQUE (profile_key, fact_key, ver)
);

CREATE TABLE IF NOT EXISTS import_batches (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  imported_on   TEXT,
  source_desc   TEXT,
  status        TEXT             -- pending / partial / done / failed
);

CREATE TABLE IF NOT EXISTS import_candidates (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  target_table  TEXT NOT NULL,
  payload       TEXT NOT NULL,
  in_use        INTEGER NOT NULL DEFAULT 0,
  is_private    INTEGER NOT NULL DEFAULT 0,
  conflict_kind TEXT,            -- duplicate / unit_mismatch / method_mismatch（NULL 表示无冲突）
  review_note   TEXT
);

CREATE TABLE IF NOT EXISTS app_setting (
  key        TEXT PRIMARY KEY,
  value      TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

/* ---------- 六、查询索引 ---------- */

CREATE INDEX IF NOT EXISTS idx_lab_profile_metric ON lab_results(profile_key, metric_key, measured_on);
CREATE INDEX IF NOT EXISTS idx_apc_genetic_profile ON apc_genetic_profiles(profile_key, specimen_date);
CREATE INDEX IF NOT EXISTS idx_colonoscopy_profile ON colonoscopy_records(profile_key, examined_on);
CREATE INDEX IF NOT EXISTS idx_upper_gi_profile ON upper_gi_spigelman_logs(profile_key, examined_on);
CREATE INDEX IF NOT EXISTS idx_surgery_profile ON surgery_records(profile_key, start_date);
CREATE INDEX IF NOT EXISTS idx_pouch_profile ON pouch_followup_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_desmoid_profile ON desmoid_extraintestinal_screens(profile_key, screened_on);
CREATE INDEX IF NOT EXISTS idx_family_matrix_profile ON family_screening_matrix(profile_key, relation_label);
CREATE INDEX IF NOT EXISTS idx_growth_nutrition_profile ON growth_nutrition_logs(profile_key, measured_on);
CREATE INDEX IF NOT EXISTS idx_feelings_profile ON feelings_logs(profile_key, noted_on, is_private);
CREATE INDEX IF NOT EXISTS idx_visits_profile ON visit_prep_items(profile_key, added_on);
CREATE INDEX IF NOT EXISTS idx_trials_profile ON trials_matches(profile_key, is_saved);
