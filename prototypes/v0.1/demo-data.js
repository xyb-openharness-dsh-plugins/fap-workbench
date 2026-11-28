/* 小息宝 FapPal · 家族性腺瘤性息肉病（Familial Adenomatous Polyposis，FAP · 罕见病 R3 #27）演示数据（prototypes/v0.1 & SQLite 唯一同源种子）
 * 诚实声明：0 患者访谈 · 0 临床审核；以下双画像（李小航：青少年新确诊家长代记 / 孙哲远：成年 IRA→IPAA 术后与家系协调）均为贴合《86个罕见病病种诊疗指南（2025年版）》第27章、GeneReviews NBK1345 与 ASGE 指南的虚构合成示例。
 */
;(function (global) {
  'use strict'

  var TODAY = '2026-11-28'

  var METRIC_GROUPS = [
    { key: 'colorectal_polyp_burden', title: '1. 结直肠息肉负荷（分部位）' },
    { key: 'duodenal_spigelman', title: '2. 胃十二指肠与 Spigelman 监测' },
    { key: 'pouch_bowel_function', title: '3. 预防性手术与储袋排便功能' },
    { key: 'desmoid_monitoring', title: '4. 硬纤维瘤（Desmoid）影像监测' },
    { key: 'pediatric_hepatoblastoma', title: '5. 儿童期肝母细胞瘤 AFP 与超声筛查' },
    { key: 'thyroid_chrpe_extraintestinal', title: '6. 甲状腺与 CHRPE 肠外表现' },
    { key: 'hematology_iron', title: '7. 贫血与铁代谢监测' },
    { key: 'nutrition_growth', title: '8. 青少年生长发育与营养' },
    { key: 'family_screening_adherence', title: '9. 家系筛查与随访依从' }
  ]

  var METRIC_DEFS = [
    /* 组 1：结直肠息肉负荷（分部位，绝不合并息肉总数） */
    {
      key: 'COLON_POLYP_COUNT',
      title: '结肠段息肉枚数（分部位记录 · 不合并总数）',
      shortTitle: '结肠息肉枚数',
      category: 'colorectal_polyp_burden',
      unit: '枚',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#1e5a8a',
      ctcaeTerm: 'Colonic adenomatous polyps',
      note: '来自白光/染色结肠镜报告的结肠段腺瘤枚数；术后结肠已切除时不填假数字，严格与直肠/十二指肠分列。'
    },
    {
      key: 'RECTUM_POLYP_COUNT',
      title: '直肠／残留直肠／储袋息肉枚数（分部位记录）',
      shortTitle: '直肠/储袋息肉数',
      category: 'colorectal_polyp_burden',
      unit: '枚',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2b6cb0',
      ctcaeTerm: 'Rectal / Pouch polyps',
      note: '未手术期记直肠息肉枚数，IRA 术后记残留直肠息肉枚数，IPAA 术后记回肠储袋内息肉枚数。'
    },
    {
      key: 'COLON_MAX_POLYP_MM',
      title: '结肠最大息肉直径（mm）',
      shortTitle: '结肠最大息肉径',
      category: 'colorectal_polyp_burden',
      unit: 'mm',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#c05621',
      ctcaeTerm: 'Max colonic polyp diameter',
      note: '结肠段最大腺瘤直径（mm），照抄内镜报告原文，同步记录内镜下切除或活检病理结果。'
    },
    {
      key: 'RECTUM_MAX_POLYP_MM',
      title: '直肠／残留直肠／储袋最大息肉直径（mm）',
      shortTitle: '直肠最大息肉径',
      category: 'colorectal_polyp_burden',
      unit: 'mm',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#b7791f',
      ctcaeTerm: 'Max rectal polyp diameter',
      note: '直肠、IRA 残留直肠或 IPAA 储袋内最大息肉直径（mm），供结直肠外科与内镜复诊对比。'
    },
    {
      key: 'COLORECTAL_POLYP_BURDEN_GRADE',
      title: '结直肠息肉负荷观察分级（0–3 级 · 离散散点）',
      shortTitle: '息肉负荷分级',
      category: 'colorectal_polyp_burden',
      unit: '级',
      decimals: 0,
      chartMode: 'dots',
      discrete: true,
      changeMode: 'abs',
      color: '#0f766e',
      ctcaeTerm: 'Segmental polyp burden',
      note: '离散散点（0–3 级）：0=术后无结肠段或镜下0枚 · 1=散在少量(<100枚) · 2=多发密集(100–500枚) · 3=极密集(>500枚或伴≥20mm病灶)。'
    },

    /* 组 2：胃十二指肠与 Spigelman 监测 */
    {
      key: 'DUODENAL_POLYP_COUNT',
      title: '十二指肠腺瘤枚数（含降段与乳头周）',
      shortTitle: '十二指肠息肉数',
      category: 'duodenal_spigelman',
      unit: '枚',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#6b4c9a',
      ctcaeTerm: 'Duodenal adenomas',
      note: '胃十二指肠镜（含侧视镜观察十二指肠乳头/壶腹部）报告的十二指肠腺瘤枚数。'
    },
    {
      key: 'DUODENAL_MAX_POLYP_MM',
      title: '十二指肠最大腺瘤直径（mm）',
      shortTitle: '十二指肠最大径',
      category: 'duodenal_spigelman',
      unit: 'mm',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#805ad5',
      ctcaeTerm: 'Max duodenal adenoma size',
      note: '十二指肠腺瘤或壶腹部病灶最大径（mm），照抄内镜报告原文。'
    },
    {
      key: 'FUNDIC_GLAND_POLYP_COUNT',
      title: '胃底腺息肉枚数',
      shortTitle: '胃底腺息肉数',
      category: 'duodenal_spigelman',
      unit: '枚',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#553c9a',
      ctcaeTerm: 'Fundic gland polyps',
      note: 'FAP 常见胃底腺息肉计数，同步摘录胃窦或胃体活检病理原文。'
    },
    {
      key: 'SPIGELMAN_DUODENAL_STAGE_GRADE',
      title: '十二指肠 Spigelman 分期原文等级（0–IV 期 · 离散散点）',
      shortTitle: 'Spigelman分期',
      category: 'duodenal_spigelman',
      unit: '期',
      decimals: 0,
      chartMode: 'dots',
      discrete: true,
      changeMode: 'abs',
      color: '#d69e2e',
      ctcaeTerm: 'Spigelman duodenal stage',
      note: '离散散点（0–4 对应 0–IV 期）：仅映射内镜与病理报告已写明的 Spigelman 分期原文，工作台绝不自算积分。'
    },

    /* 组 3：预防性手术与储袋排便功能 */
    {
      key: 'DAYTIME_BM_FREQ',
      title: '白天排便次数（术后储袋／吻合口功能日志）',
      shortTitle: '白天排便次数',
      category: 'pouch_bowel_function',
      unit: '次/日',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2f855a',
      ctcaeTerm: 'Daytime bowel frequency',
      note: 'IRA 或 IPAA 术后患者记录白天清醒时段排便次数（次/日），术式变更后仍可追溯当时所处术式。'
    },
    {
      key: 'NIGHTTIME_BM_FREQ',
      title: '夜间排便次数（术后夜间起夜排便日志）',
      shortTitle: '夜间排便次数',
      category: 'pouch_bowel_function',
      unit: '次/夜',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#38a169',
      ctcaeTerm: 'Nighttime bowel frequency',
      note: '术后夜间入睡后起夜排便次数（次/夜），同步记录夜间渗漏档位与护垫使用情况。'
    },
    {
      key: 'POUCHITIS_EVENTS_12M',
      title: '近 12 个月储袋炎事件次数',
      shortTitle: '近12月储袋炎',
      category: 'pouch_bowel_function',
      unit: '次',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#e53e3e',
      ctcaeTerm: 'Pouchitis episodes',
      note: '近 12 个月内经门诊记录或患者自述的储袋炎发作事件次数（次）。'
    },

    /* 组 4：硬纤维瘤（Desmoid）影像监测 */
    {
      key: 'DESMOID_MAX_DIAMETER_MM',
      title: '腹腔／腹壁硬纤维瘤（Desmoid）影像最大径（mm）',
      shortTitle: '硬纤维瘤最大径',
      category: 'desmoid_monitoring',
      unit: 'mm',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#9b2c2c',
      ctcaeTerm: 'Desmoid tumor max diameter',
      note: '腹部 CT 或 MRI 报告测量的肠系膜根部/腹壁硬纤维瘤最大径（mm，未检出填 0），照录影像原文。'
    },
    {
      key: 'DESMOID_POUCH_FUNCTION_GRADE',
      title: '硬纤维瘤与储袋功能观察分级（0–3 级 · 离散散点）',
      shortTitle: '硬纤维瘤/储袋分级',
      category: 'desmoid_monitoring',
      unit: '级',
      decimals: 0,
      chartMode: 'dots',
      discrete: true,
      changeMode: 'abs',
      color: '#c53030',
      ctcaeTerm: 'Desmoid & pouch function grade',
      note: '离散散点（0–3 级）：0=无硬纤维瘤且排便平稳 · 1=偶发夜间漏或轻度频次增加 · 2=稳定期硬纤维瘤或偶发储袋炎 · 3=硬纤维瘤增大或储袋炎频繁。'
    },

    /* 组 5：儿童期肝母细胞瘤 AFP 与超声筛查 */
    {
      key: 'SERUM_AFP',
      title: '血清甲胎蛋白（AFP · 儿童期肝母细胞瘤筛查）',
      shortTitle: '血清AFP',
      category: 'pediatric_hepatoblastoma',
      unit: 'ng/mL',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#2c7a7b',
      ctcaeTerm: 'Alpha-fetoprotein',
      note: '儿童期 APC 携带者肝母细胞瘤筛查指标（常规参考区间 0–10 ng/mL），与肝脏超声同步记录。'
    },
    {
      key: 'LIVER_US_MAX_LESION_MM',
      title: '肝脏超声局灶病灶最大径（mm）',
      shortTitle: '肝超声最大病灶',
      category: 'pediatric_hepatoblastoma',
      unit: 'mm',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#319795',
      ctcaeTerm: 'Liver ultrasound lesion size',
      note: '儿童期腹部肝脏超声检查测值（未见局灶占位记 0 mm），照录超声描述原文。'
    },

    /* 组 6：甲状腺与 CHRPE 肠外表现 */
    {
      key: 'THYROID_NODULE_MAX_MM',
      title: '甲状腺结节超声最大径（mm · 不自判分级）',
      shortTitle: '甲状腺结节最大径',
      category: 'thyroid_chrpe_extraintestinal',
      unit: 'mm',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#4a5568',
      ctcaeTerm: 'Thyroid nodule max diameter',
      note: '颈部甲状腺超声测量的最大结节直径（mm，未见结节记 0 mm），只照抄超声报告原文，不自判良恶性。'
    },
    {
      key: 'SERUM_TSH',
      title: '血清促甲状腺激素（TSH）',
      shortTitle: '血清TSH',
      category: 'thyroid_chrpe_extraintestinal',
      unit: 'mIU/L',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#718096',
      ctcaeTerm: 'TSH',
      note: '常规参考区间约 0.50–4.50 mIU/L，与颈部甲状腺超声随访并行记录。'
    },

    /* 组 7：贫血与铁代谢监测 */
    {
      key: 'HEMOGLOBIN',
      title: '血红蛋白（Hb · 肠道慢性失血／术后营养监测）',
      shortTitle: '血红蛋白Hb',
      category: 'hematology_iron',
      unit: 'g/L',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#97266d',
      ctcaeTerm: 'Hemoglobin',
      note: '常规参考区间约 120–160 g/L；多发息肉慢性失血或全结肠切除术后随访必查指标。'
    },
    {
      key: 'SERUM_FERRITIN',
      title: '血清铁蛋白（Ferritin）',
      shortTitle: '血清铁蛋白',
      category: 'hematology_iron',
      unit: 'ng/mL',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#b83280',
      ctcaeTerm: 'Serum ferritin',
      note: '反映体内铁储备水平（常规参考区间 20–250 ng/mL），与血红蛋白同步核对。'
    },

    /* 组 8：青少年生长发育与营养 */
    {
      key: 'HEIGHT_CM',
      title: '身高（青少年生长发育监测）',
      shortTitle: '身高',
      category: 'nutrition_growth',
      unit: 'cm',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2b6cb0',
      ctcaeTerm: 'Height',
      note: '青少年期 FAP 患者定期测量站位身高（cm），供儿科消化与外科评估生长发育轨迹。'
    },
    {
      key: 'WEIGHT_KG',
      title: '体重（生长发育与术后营养监测）',
      shortTitle: '体重',
      category: 'nutrition_growth',
      unit: 'kg',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#3182ce',
      ctcaeTerm: 'Weight',
      note: '定期测量体重（kg），尤其是 IRA / IPAA 术后水电解质与营养恢复期。'
    },
    {
      key: 'BMI_VALUE',
      title: '体质指数（BMI）',
      shortTitle: '体质指数BMI',
      category: 'nutrition_growth',
      unit: 'kg/m²',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#4299e1',
      ctcaeTerm: 'Body mass index',
      note: '身高体重派生的客观体质指数（kg/m²），用于长期营养状况纵向观察。'
    },

    /* 组 9：家系筛查与随访依从 */
    {
      key: 'ENDOSCOPY_PREP_BOSTON',
      title: '肠道准备 Boston 评分（0–9 分）',
      shortTitle: 'Boston清肠分',
      category: 'family_screening_adherence',
      unit: '分',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2f855a',
      ctcaeTerm: 'Boston Bowel Preparation Scale',
      note: '结肠镜报告记载的 Boston 肠道准备评分（0–9 分，≥6 分且各段 ≥2 分为准备良好），影响微小腺瘤检出率。'
    },
    {
      key: 'FAMILY_SCREENED_COUNT',
      title: '家系矩阵中已完成基因或内镜筛查亲属数',
      shortTitle: '家系已筛查人数',
      category: 'family_screening_adherence',
      unit: '人',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#38a169',
      ctcaeTerm: 'Family cascade screening count',
      note: '家系筛查矩阵中已登记完成 APC 基因检测或结肠镜筛查的一级/二级亲属人数（只记状态，不存亲属姓名）。'
    },
    {
      key: 'QOL_SLEEP_HOURS',
      title: '患者／代记家长夜间连续睡眠时长',
      shortTitle: '夜间睡眠时长',
      category: 'family_screening_adherence',
      unit: '小时/夜',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#48bb78',
      ctcaeTerm: null,
      note: '术后夜间起夜排便或内镜随访期患者与照护家长的夜间连续睡眠时长（小时/夜）。'
    }
  ]

  var TRIAL_SAMPLES = [
    {
      nctId: 'NCT05812924',
      recordId: 'CTGOV:NCT05812924',
      title: '中国家族性腺瘤性息肉病（FAP）家系 APC 基因型-表型谱、青少年肠镜起筛与预防性手术（IRA/IPAA）多中心自然史登记队列',
      fullTitle: 'Chinese Multicenter Natural History Registry of Familial Adenomatous Polyposis (FAP): APC Genotype-Phenotype Correlation, Segmental Polyp Burden, IPAA/IRA Pouch Function, and Family Cascade Screening',
      conditions: ['Familial Adenomatous Polyposis (FAP)', 'APC Germline Variant', 'IPAA / IRA Pouchitis and Desmoid Surveillance'],
      interventions: ['Observational Endoscopic Surveillance, Spigelman Staging & Family Cascade Screening Registry'],
      studyType: 'OBSERVATIONAL',
      phase: 'REGISTRY',
      overallStatus: 'RECRUITING（登记状态，未核实）',
      hasChinaSite: true,
      healthyVolunteers: false,
      isFapSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT05812924'
    },
    {
      nctId: 'NCT05192343',
      recordId: 'CTGOV:NCT05192343',
      title: 'FAP 胃十二指肠腺瘤（Spigelman II–IV 期）与壶腹部病变内镜下冷圈套切除及侧视镜强化监测前瞻性队列',
      fullTitle: 'Prospective Multicenter Cohort of Endoscopic Surveillance and Downstaging of Duodenal and Ampullary Adenomas (Spigelman Stage II-IV) in Familial Adenomatous Polyposis',
      conditions: ['Duodenal Polyposis in FAP', 'Spigelman Stage II-IV Duodenal Adenoma', 'Ampullary Adenoma'],
      interventions: ['Side-Viewing Duodenoscopy + Cold Snare Polypectomy Surveillance'],
      studyType: 'OBSERVATIONAL',
      phase: 'PROSPECTIVE',
      overallStatus: 'RECRUITING（登记状态，未核实）',
      hasChinaSite: true,
      healthyVolunteers: false,
      isFapSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT05192343'
    },
    {
      nctId: 'NCT04961775',
      recordId: 'CTGOV:NCT04961775',
      title: '儿童与青少年 APC 胚系变异携带者肝母细胞瘤（AFP+超声）、CHRPE 与甲状腺结节（CMTC）早期多学科随访队列',
      fullTitle: 'Pediatric and Adolescent APC-Associated Polyposis Cohort: Early Hepatoblastoma Screening (Serum AFP & Liver Ultrasound), CHRPE, Thyroid Ultrasound, and Adolescent Colonoscopy Initiation',
      conditions: ['Pediatric Familial Adenomatous Polyposis', 'Hepatoblastoma Risk in FAP', 'Cribriform-Morular Thyroid Carcinoma (CMTC)'],
      interventions: ['Multimodal Extraintestinal Screening Protocol (AFP, Liver US, Thyroid US)'],
      studyType: 'OBSERVATIONAL',
      phase: 'PROSPECTIVE',
      overallStatus: 'RECRUITING（登记状态，未核实）',
      hasChinaSite: true,
      healthyVolunteers: false,
      isFapSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT04961775'
    },
    {
      nctId: 'NCT04379921',
      recordId: 'CTGOV:NCT04379921',
      title: '雷帕霉素微胶囊（eRAPA）延缓家族性腺瘤性息肉病（FAP）结直肠与十二指肠息肉负荷进展研究',
      fullTitle: 'Phase 2 Study of Encapsulated Rapamycin (eRAPA) for Duodenal and Colorectal Polyp Burden Surveillance in Patients With Familial Adenomatous Polyposis (FAP)',
      conditions: ['Familial Adenomatous Polyposis (FAP)', 'APC Germline Mutation', 'Duodenal Adenomas Spigelman Stage II-III'],
      interventions: ['eRAPA (Encapsulated Rapamycin) Oral Capsule'],
      studyType: 'INTERVENTIONAL',
      phase: 'PHASE2',
      overallStatus: 'ACTIVE_NOT_RECRUITING（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isFapSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT04379921'
    },
    {
      nctId: 'NCT05402696',
      recordId: 'CTGOV:NCT05402696',
      title: '塞来昔布联合依氟鸟氨酸（DFMO + Sulindac / Celecoxib）对青少年与成人 FAP 分部位息肉负荷的化学预防研究',
      fullTitle: 'Randomized Study of Eflornithine (DFMO) and NSAID Chemoprevention on Colorectal and Duodenal Polyp Progression in Familial Adenomatous Polyposis',
      conditions: ['Familial Adenomatous Polyposis', 'Colorectal Adenomatous Polyposis', 'Pediatric and Adult FAP'],
      interventions: ['Eflornithine (DFMO) + Sulindac / Celecoxib'],
      studyType: 'INTERVENTIONAL',
      phase: 'PHASE3',
      overallStatus: 'COMPLETED（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isFapSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT05402696'
    },
    {
      nctId: 'NCT04807114',
      recordId: 'CTGOV:NCT04807114',
      title: '尼罗替司他（Nirogacestat）治疗 FAP 相关进展性腹腔/腹壁硬纤维瘤（Desmoid Tumor）的 III 期研究（DeFi）',
      fullTitle: 'A Randomized, Double-Blind, Placebo-Controlled Phase 3 Trial of Nirogacestat in Adult Patients With Progressing Desmoid Tumors / Aggressive Fibromatosis (Including APC-Associated FAP Desmoid)',
      conditions: ['Familial Adenomatous Polyposis Associated Desmoid Tumor', 'Mesenteric Desmoid Fibromatosis', 'APC Mutation'],
      interventions: ['Nirogacestat 150 mg BID', 'Placebo'],
      studyType: 'INTERVENTIONAL',
      phase: 'PHASE3',
      overallStatus: 'ACTIVE_NOT_RECRUITING（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isFapSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT04807114'
    }
  ]

  var profiles = [
    /* ================= 画像 A：李小航（13 岁青少年新确诊 · 李妈妈代记） ================= */
    {
      id: 'profile-a',
      name: '李小航',
      ageYears: 13,
      isDemo: true,
      tag: '13岁男 · APC exon 15 c.3927_3931delAAAGA · 未手术监测期 · 李妈妈代记',
      headline: '13 岁男性青少年，因父亲确诊 FAP 行家系级联检测检出 APC exon 15 c.3927_3931delAAAGA（p.Glu1309Aspfs*4）父源杂合移码变异；2026-09 首次全结肠镜分部位记录结肠 180 枚（最大 12 mm）、直肠 40 枚（最大 8 mm），胃十二指肠镜报告原文 Spigelman I 期，眼底双侧 CHRPE 阳性，既往儿童期 AFP 与肝脏超声筛查正常，尚未行预防性手术。',
      anchorDate: '2025-03-15',
      anchorLabel: '家系基因确诊与青少年肠镜起筛起点',
      actionPlan: '【儿童消化内镜与结直肠外科联合门诊随访计划原话照录】每 6–12 个月复查全结肠镜（按结肠/直肠分部位记录枚数、最大径与活检病理，对 ≥10 mm 腺瘤行内镜下冷/热圈套切除）；按胃十二指肠镜 Spigelman I 期报告原文间隔复查上消化道内镜；每年复查颈部甲状腺超声与血常规/铁蛋白；如出现持续便血加重、黑便、腹痛伴呕吐或血红蛋白明显下降请及时返院就诊。',
      dashKeys: ['COLON_POLYP_COUNT', 'RECTUM_POLYP_COUNT', 'SPIGELMAN_DUODENAL_STAGE_GRADE', 'COLORECTAL_POLYP_BURDEN_GRADE'],
      fapGeneticRecord: {
        specimenDate: '2025-03-15',
        geneSymbolText: 'APC (5q21–q22, NM_000038.6)',
        variantVerbatimText: 'APC exon 15 c.3927_3931delAAAGA (p.Glu1309Aspfs*4) 杂合移码致病变异（报告原文照抄）',
        genotypePhenotypeText: '报告附注原文：c.3927_3931delAAAGA（密码子 1309）位于经典型 FAP 密集息肉相关区间（codon 1250–1464），临床表型需结合内镜分部位计数由主诊医生评估。',
        inheritanceOriginText: '父源遗传（父亲 39 岁已检出相同 APC c.3927_3931delAAAGA 变异；母亲野生型）',
        chrpeExtraintestinalText: '眼科广角眼底照相（2025-04-10）：双侧视网膜见多发卵圆形先天性视网膜色素上皮肥大（CHRPE）色素斑；既往 1–6 岁儿童期血清 AFP（3.2 ng/mL）与肝脏超声筛查均未见肝母细胞瘤征象。',
        caregiverProxyText: '李妈妈（代记家长 & 家系未成年亲属随访协调者）；已于遗传咨询门诊建立家系筛查提醒台账。',
        reportOrg: '示范大学附属儿童医院医学遗传中心',
        reportRef: 'FAP-GEN-20250315-A',
        subtypeLabel: '经典型 FAP（APC codon 1309 移码变异 · 青少年未手术监测期）'
      },
      colonoscopies: [
        {
          examinedOn: '2025-04-08',
          scopeKind: 'full_colonoscopy',
          colonPolypCount: 115,
          colonMaxMm: 8.0,
          colonRemovedCount: 3,
          colonNoteText: '全结肠散在至密集分布广基/亚蒂息肉约 115 枚，最大位于乙状结肠约 8 mm（报告原文摘录）',
          rectumPolypCount: 24,
          rectumMaxMm: 6.0,
          rectumRemovedCount: 1,
          rectumNoteText: '直肠黏膜见 24 枚小息肉，最大约 6 mm（报告原文摘录）',
          polypBurdenGrade: 2,
          bostonPrepScore: 7,
          pathologyVerbatimText: '（乙状结肠、直肠活检）管状腺瘤伴低级别上皮内瘤变（报告原文照抄）',
          sourceLabel: '儿童消化内镜中心报告原件',
          org: '示范大学附属儿童医院消化内镜中心',
          note: '首次基线全结肠镜，按结肠/直肠分部位登记，不合并息肉总数'
        },
        {
          examinedOn: '2025-11-18',
          scopeKind: 'full_colonoscopy',
          colonPolypCount: 148,
          colonMaxMm: 10.0,
          colonRemovedCount: 4,
          colonNoteText: '全结肠息肉约 148 枚，降结肠及乙状结肠最大约 10 mm，内镜下冷圈套切除 4 枚较大腺瘤（报告原文）',
          rectumPolypCount: 32,
          rectumMaxMm: 7.0,
          rectumRemovedCount: 2,
          rectumNoteText: '直肠段见 32 枚息肉，最大 7 mm，内镜切除 2 枚（报告原文）',
          polypBurdenGrade: 2,
          bostonPrepScore: 8,
          pathologyVerbatimText: '（降结肠、直肠切除标本）管状腺瘤，局灶伴低级别上皮内瘤变（报告原文照抄）',
          sourceLabel: '儿童消化内镜中心报告原件',
          org: '示范大学附属儿童医院消化内镜中心',
          note: '半年度随访肠镜'
        },
        {
          examinedOn: '2026-09-18',
          scopeKind: 'full_colonoscopy',
          colonPolypCount: 180,
          colonMaxMm: 12.0,
          colonRemovedCount: 6,
          colonNoteText: '全结肠见密集分布息肉约 180 枚，最大约 12 mm，较大 6 枚予内镜下粘膜切除 EMR（报告原文）',
          rectumPolypCount: 40,
          rectumMaxMm: 8.0,
          rectumRemovedCount: 2,
          rectumNoteText: '直肠中下段见 40 枚息肉，最大 8 mm，距齿状线 3 cm 处黏膜相对稀疏（报告原文）',
          polypBurdenGrade: 2,
          bostonPrepScore: 8,
          pathologyVerbatimText: '（结肠、直肠多点标本）管状腺瘤伴低级别上皮内瘤变，未见高级别上皮内瘤变（报告原文照抄）',
          sourceLabel: '儿童消化内镜中心报告原件',
          org: '示范大学附属儿童医院消化内镜中心',
          note: '最新年度全结肠镜评估，准备寒假联合外科门诊沟通未来预防性手术时机'
        }
      ],
      upperGiLogs: [
        {
          examinedOn: '2025-11-18',
          spigelmanVerbatimText: 'Spigelman 0 期（报告原文照抄）',
          spigelmanDuodenalGrade: 0,
          duodenalPolypCount: 0,
          duodenalMaxMm: 0.0,
          fundicGlandPolypCount: 8,
          ampullaVerbatimText: '侧视镜下十二指肠主乳头/壶腹部形态正常，未见腺瘤样隆起（报告原文）',
          pathologyVerbatimText: '（胃体小弯）胃底腺息肉，未见异型增生（报告原文）',
          nextDueNote: '随结肠镜周期复查上消化道内镜（原文摘录）',
          org: '示范大学附属儿童医院消化内镜中心'
        },
        {
          examinedOn: '2026-09-18',
          spigelmanVerbatimText: 'Spigelman I 期（报告原文照抄）',
          spigelmanDuodenalGrade: 1,
          duodenalPolypCount: 6,
          duodenalMaxMm: 4.0,
          fundicGlandPolypCount: 12,
          ampullaVerbatimText: '侧视镜观察十二指肠乳头光滑，降段散在 6 枚 2–4 mm 扁平小息肉（报告原文）',
          pathologyVerbatimText: '（十二指肠降段）管状腺瘤伴低级别上皮内瘤变；（胃底）胃底腺息肉（报告原文）',
          nextDueNote: '按报告所载 Spigelman I 期由消化内镜门诊安排下次复查时间（原文摘录）',
          org: '示范大学附属儿童医院消化内镜中心'
        }
      ],
      surgeries: [
        {
          courseKind: 'endoscopic_polypectomy',
          title: '结肠镜下较大腺瘤冷圈套切除（4+2枚）',
          surgeryTypeCode: 'ENDOSCOPIC',
          procedureText: '未手术监测期内镜下分部位冷圈套切除降结肠 4 枚（最大 10 mm）及直肠 2 枚（最大 7 mm）腺瘤（内镜记录原文）',
          startDate: '2025-11-18',
          endDate: '2025-11-18',
          statusText: '已完成（未行结肠切除术）',
          supersededByCode: null,
          supersedeReasonText: null,
          org: '示范大学附属儿童医院消化内镜中心',
          note: '内镜下减瘤处理，结肠与直肠解剖完整保留'
        },
        {
          courseKind: 'endoscopic_polypectomy',
          title: '结肠镜下 EMR 切除 ≥10mm 腺瘤（6+2枚）',
          surgeryTypeCode: 'ENDOSCOPIC',
          procedureText: '未手术监测期内镜下粘膜切除（EMR）处理结肠 6 枚（最大 12 mm）与直肠 2 枚（最大 8 mm）腺瘤，钛夹夹闭创面（内镜记录原文）',
          startDate: '2026-09-18',
          endDate: '2026-09-18',
          statusText: '已完成（尚未行预防性结肠切除）',
          supersededByCode: null,
          supersedeReasonText: null,
          org: '示范大学附属儿童医院消化内镜中心',
          note: '目前处于青少年内镜监测期，拟高中阶段前与外科评估手术时机'
        }
      ],
      pouchFollowups: [],
      desmoidScreens: [
        {
          screenedOn: '2025-04-10',
          trackKind: 'pediatric_hepatoblastoma',
          desmoidLocationText: '腹壁与腹腔未见硬纤维瘤病灶',
          desmoidMaxMm: 0.0,
          desmoidImagingNote: '腹部超声未见腹腔或腹壁软组织肿块（报告原文）',
          serumAfpNgMl: 3.2,
          liverUsMaxMm: 0.0,
          liverUsNote: '肝脏大小形态正常，实质回声均匀，未见局灶性占位（既往儿童期肝母细胞瘤筛查归档原文）',
          thyroidNoduleMaxMm: 0.0,
          serumTshMiuL: 2.15,
          thyroidChrpeNote: '双侧甲状腺回声均匀未见结节；眼底检查见双侧多发典型 CHRPE 色素斑（报告原文）',
          nextDueNote: '每年复查颈部甲状腺超声（病历原文）',
          org: '示范大学附属儿童医院超声科/眼科'
        },
        {
          screenedOn: '2026-09-19',
          trackKind: 'thyroid_ultrasound',
          desmoidLocationText: '腹壁及腹腔未见硬纤维瘤',
          desmoidMaxMm: 0.0,
          desmoidImagingNote: '未手术期腹部触诊与超声未见硬纤维瘤征象（报告原文）',
          serumAfpNgMl: 2.8,
          liverUsMaxMm: 0.0,
          liverUsNote: '肝脏超声未见异常占位（报告原文）',
          thyroidNoduleMaxMm: 0.0,
          serumTshMiuL: 1.98,
          thyroidChrpeNote: '双侧甲状腺实质回声均匀，未见明确结节；双侧颈部未见异常肿大淋巴结（超声报告原文）',
          nextDueNote: '1 年后复查甲状腺超声（报告原文）',
          org: '示范大学附属儿童医院超声科'
        }
      ],
      familyMatrix: [
        {
          relationLabel: '父亲（关系代称 · 不存姓名）',
          ageBracketText: '39 岁',
          suggestedStartVerbatim: '先证者父亲，已于 36 岁确诊经典型 FAP 并完成 IPAA 手术（病历原文照抄）',
          testedState: 'yes',
          resultStatusVerbatim: 'APC c.3927_3931delAAAGA 阳性（已确诊并在成人外科随访）',
          remindOn: '2027-03',
          remindVerbatimText: '提醒父亲按成人外科安排复查储袋镜与十二指肠镜（只提醒，不作诊疗裁决）',
          org: '遗传咨询门诊记录'
        },
        {
          relationLabel: '弟弟（关系代称 · 不存姓名）',
          ageBracketText: '8 岁',
          suggestedStartVerbatim: '门诊遗传咨询记录原文：已知家系 APC 致病变异，儿童期已完成 AFP 与肝超声筛查；10–12 岁前在遗传咨询与儿科消化门诊评估预测性基因检测与肠镜起始时间（原文照抄）',
          testedState: 'no',
          resultStatusVerbatim: '尚未行 APC 基因位点验证（待满 10 岁前门诊沟通）',
          remindOn: '2026-12-20',
          remindVerbatimText: '下次联合门诊把“弟弟目前 8 岁何时安排 APC 位点检测”问一句（这一句需要问你的医生）',
          org: '遗传咨询门诊记录'
        },
        {
          relationLabel: '姑姑（关系代称 · 不存姓名）',
          ageBracketText: '42 岁',
          suggestedStartVerbatim: '门诊遗传咨询记录原文：父系一级亲属已完成定点验证（原文照抄）',
          testedState: 'yes',
          resultStatusVerbatim: 'APC 定点检测阴性（未携带家系致病变异）',
          remindOn: '—',
          remindVerbatimText: '已记录阴性结果原件状态',
          org: '遗传咨询门诊记录'
        }
      ],
      growthNutritionLogs: [
        {
          measuredOn: '2025-04-08',
          heightCm: 156.0,
          weightKg: 45.2,
          bmiVal: 18.6,
          hemoglobinGL: 118,
          ferritinNgMl: 22.5,
          sleepHours: 8.2,
          dietHydrationNote: '偶有便后带血丝，血清铁蛋白偏低，门诊嘱均衡高蛋白高铁饮食（病历原文）',
          org: '示范大学附属儿童医院儿童保健与营养科'
        },
        {
          measuredOn: '2025-11-18',
          heightCm: 159.5,
          weightKg: 48.0,
          bmiVal: 18.9,
          hemoglobinGL: 124,
          ferritinNgMl: 31.0,
          sleepHours: 8.5,
          dietHydrationNote: '较大息肉内镜切除后便血减少，口服铁剂补充后铁蛋白回升（李妈妈代记）',
          org: '示范大学附属儿童医院儿童保健与营养科'
        },
        {
          measuredOn: '2026-09-18',
          heightCm: 163.5,
          weightKg: 51.5,
          bmiVal: 19.3,
          hemoglobinGL: 129,
          ferritinNgMl: 38.4,
          sleepHours: 8.5,
          dietHydrationNote: '青春期身高稳步增长，本学期体育课耐力正常，肠镜准备期采用分次低渣饮食耐受良好（李妈妈代记）',
          org: '示范大学附属儿童医院儿童保健与营养科'
        }
      ],
      labs: [
        /* 2025-04-08 */
        { metricKey: 'COLON_POLYP_COUNT', date: '2025-04-08', carePhase: '首诊基线肠镜', value: 115, unit: '枚', method: '白光结肠镜', org: '示范儿童医院内镜中心' },
        { metricKey: 'RECTUM_POLYP_COUNT', date: '2025-04-08', carePhase: '首诊基线肠镜', value: 24, unit: '枚', method: '白光结肠镜', org: '示范儿童医院内镜中心' },
        { metricKey: 'COLON_MAX_POLYP_MM', date: '2025-04-08', carePhase: '首诊基线肠镜', value: 8.0, unit: 'mm', method: '白光结肠镜', org: '示范儿童医院内镜中心' },
        { metricKey: 'RECTUM_MAX_POLYP_MM', date: '2025-04-08', carePhase: '首诊基线肠镜', value: 6.0, unit: 'mm', method: '白光结肠镜', org: '示范儿童医院内镜中心' },
        { metricKey: 'COLORECTAL_POLYP_BURDEN_GRADE', date: '2025-04-08', carePhase: '首诊基线肠镜', value: 2, unit: '级', method: '分部位内镜记录', org: '示范儿童医院内镜中心' },
        { metricKey: 'DESMOID_MAX_DIAMETER_MM', date: '2025-04-10', carePhase: '首诊基线', value: 0, unit: 'mm', method: '腹部超声', org: '示范儿童医院超声科' },
        { metricKey: 'DESMOID_POUCH_FUNCTION_GRADE', date: '2025-04-10', carePhase: '首诊基线', value: 0, unit: '级', method: '门诊评估记录', org: '示范儿童医院' },
        { metricKey: 'SERUM_AFP', date: '2025-04-10', carePhase: '儿童期筛查归档', value: 3.2, unit: 'ng/mL', refLow: 0, refHigh: 10, method: '化学发光法', org: '示范儿童医院检验科' },
        { metricKey: 'LIVER_US_MAX_LESION_MM', date: '2025-04-10', carePhase: '儿童期筛查归档', value: 0, unit: 'mm', method: '肝脏超声', org: '示范儿童医院超声科' },
        { metricKey: 'THYROID_NODULE_MAX_MM', date: '2025-04-10', carePhase: '首诊肠外筛查', value: 0, unit: 'mm', method: '颈部超声', org: '示范儿童医院超声科' },
        { metricKey: 'SERUM_TSH', date: '2025-04-10', carePhase: '首诊肠外筛查', value: 2.15, unit: 'mIU/L', refLow: 0.5, refHigh: 4.5, method: '静脉血', org: '示范儿童医院检验科' },
        { metricKey: 'HEMOGLOBIN', date: '2025-04-08', carePhase: '首诊基线', value: 118, unit: 'g/L', refLow: 120, refHigh: 160, method: '血常规', org: '示范儿童医院检验科' },
        { metricKey: 'SERUM_FERRITIN', date: '2025-04-08', carePhase: '首诊基线', value: 22.5, unit: 'ng/mL', refLow: 20, refHigh: 200, method: '静脉血', org: '示范儿童医院检验科' },
        { metricKey: 'HEIGHT_CM', date: '2025-04-08', carePhase: '首诊基线', value: 156.0, unit: 'cm', method: '站位身高', org: '示范儿童医院' },
        { metricKey: 'WEIGHT_KG', date: '2025-04-08', carePhase: '首诊基线', value: 45.2, unit: 'kg', method: '门诊测量', org: '示范儿童医院' },
        { metricKey: 'BMI_VALUE', date: '2025-04-08', carePhase: '首诊基线', value: 18.6, unit: 'kg/m²', method: '门诊测量', org: '示范儿童医院' },
        { metricKey: 'ENDOSCOPY_PREP_BOSTON', date: '2025-04-08', carePhase: '首诊基线肠镜', value: 7, unit: '分', method: '内镜报告', org: '示范儿童医院内镜中心' },
        { metricKey: 'FAMILY_SCREENED_COUNT', date: '2025-04-08', carePhase: '首诊家系建档', value: 2, unit: '人', method: '家系筛查矩阵', org: '李妈妈代记' },
        { metricKey: 'QOL_SLEEP_HOURS', date: '2025-04-08', carePhase: '首诊基线', value: 8.2, unit: '小时/夜', method: '家长代记', org: '李妈妈代记' },

        /* 2025-11-18 */
        { metricKey: 'COLON_POLYP_COUNT', date: '2025-11-18', carePhase: '半年度肠镜', value: 148, unit: '枚', method: '白光结肠镜', org: '示范儿童医院内镜中心' },
        { metricKey: 'RECTUM_POLYP_COUNT', date: '2025-11-18', carePhase: '半年度肠镜', value: 32, unit: '枚', method: '白光结肠镜', org: '示范儿童医院内镜中心' },
        { metricKey: 'COLON_MAX_POLYP_MM', date: '2025-11-18', carePhase: '半年度肠镜', value: 10.0, unit: 'mm', method: '白光结肠镜', org: '示范儿童医院内镜中心' },
        { metricKey: 'RECTUM_MAX_POLYP_MM', date: '2025-11-18', carePhase: '半年度肠镜', value: 7.0, unit: 'mm', method: '白光结肠镜', org: '示范儿童医院内镜中心' },
        { metricKey: 'COLORECTAL_POLYP_BURDEN_GRADE', date: '2025-11-18', carePhase: '半年度肠镜', value: 2, unit: '级', method: '分部位内镜记录', org: '示范儿童医院内镜中心' },
        { metricKey: 'DUODENAL_POLYP_COUNT', date: '2025-11-18', carePhase: '首次胃十二指肠镜', value: 0, unit: '枚', method: '胃十二指肠镜', org: '示范儿童医院内镜中心' },
        { metricKey: 'DUODENAL_MAX_POLYP_MM', date: '2025-11-18', carePhase: '首次胃十二指肠镜', value: 0.0, unit: 'mm', method: '胃十二指肠镜', org: '示范儿童医院内镜中心' },
        { metricKey: 'FUNDIC_GLAND_POLYP_COUNT', date: '2025-11-18', carePhase: '首次胃十二指肠镜', value: 8, unit: '枚', method: '胃十二指肠镜', org: '示范儿童医院内镜中心' },
        { metricKey: 'SPIGELMAN_DUODENAL_STAGE_GRADE', date: '2025-11-18', carePhase: '首次胃十二指肠镜', value: 0, unit: '期', method: '报告分期原文照抄', org: '示范儿童医院内镜中心' },
        { metricKey: 'HEMOGLOBIN', date: '2025-11-18', carePhase: '半年度随访', value: 124, unit: 'g/L', refLow: 120, refHigh: 160, method: '血常规', org: '示范儿童医院检验科' },
        { metricKey: 'SERUM_FERRITIN', date: '2025-11-18', carePhase: '半年度随访', value: 31.0, unit: 'ng/mL', refLow: 20, refHigh: 200, method: '静脉血', org: '示范儿童医院检验科' },
        { metricKey: 'HEIGHT_CM', date: '2025-11-18', carePhase: '半年度随访', value: 159.5, unit: 'cm', method: '站位身高', org: '示范儿童医院' },
        { metricKey: 'WEIGHT_KG', date: '2025-11-18', carePhase: '半年度随访', value: 48.0, unit: 'kg', method: '门诊测量', org: '示范儿童医院' },
        { metricKey: 'BMI_VALUE', date: '2025-11-18', carePhase: '半年度随访', value: 18.9, unit: 'kg/m²', method: '门诊测量', org: '示范儿童医院' },
        { metricKey: 'ENDOSCOPY_PREP_BOSTON', date: '2025-11-18', carePhase: '半年度肠镜', value: 8, unit: '分', method: '内镜报告', org: '示范儿童医院内镜中心' },

        /* 2026-09-18 */
        { metricKey: 'COLON_POLYP_COUNT', date: '2026-09-18', carePhase: '年度全结肠镜', value: 180, unit: '枚', method: '白光结肠镜', org: '示范儿童医院内镜中心' },
        { metricKey: 'RECTUM_POLYP_COUNT', date: '2026-09-18', carePhase: '年度全结肠镜', value: 40, unit: '枚', method: '白光结肠镜', org: '示范儿童医院内镜中心' },
        { metricKey: 'COLON_MAX_POLYP_MM', date: '2026-09-18', carePhase: '年度全结肠镜', value: 12.0, unit: 'mm', method: '白光结肠镜', org: '示范儿童医院内镜中心' },
        { metricKey: 'RECTUM_MAX_POLYP_MM', date: '2026-09-18', carePhase: '年度全结肠镜', value: 8.0, unit: 'mm', method: '白光结肠镜', org: '示范儿童医院内镜中心' },
        { metricKey: 'COLORECTAL_POLYP_BURDEN_GRADE', date: '2026-09-18', carePhase: '年度全结肠镜', value: 2, unit: '级', method: '分部位内镜记录', org: '示范儿童医院内镜中心' },
        { metricKey: 'DUODENAL_POLYP_COUNT', date: '2026-09-18', carePhase: '年度胃十二指肠镜', value: 6, unit: '枚', method: '侧视十二指肠镜', org: '示范儿童医院内镜中心' },
        { metricKey: 'DUODENAL_MAX_POLYP_MM', date: '2026-09-18', carePhase: '年度胃十二指肠镜', value: 4.0, unit: 'mm', method: '侧视十二指肠镜', org: '示范儿童医院内镜中心' },
        { metricKey: 'FUNDIC_GLAND_POLYP_COUNT', date: '2026-09-18', carePhase: '年度胃十二指肠镜', value: 12, unit: '枚', method: '胃十二指肠镜', org: '示范儿童医院内镜中心' },
        { metricKey: 'SPIGELMAN_DUODENAL_STAGE_GRADE', date: '2026-09-18', carePhase: '年度胃十二指肠镜', value: 1, unit: '期', method: '报告分期原文照抄', org: '示范儿童医院内镜中心' },
        { metricKey: 'DESMOID_MAX_DIAMETER_MM', date: '2026-09-19', carePhase: '年度肠外随访', value: 0, unit: 'mm', method: '腹部超声', org: '示范儿童医院超声科' },
        { metricKey: 'DESMOID_POUCH_FUNCTION_GRADE', date: '2026-09-19', carePhase: '年度肠外随访', value: 0, unit: '级', method: '门诊评估记录', org: '示范儿童医院' },
        { metricKey: 'SERUM_AFP', date: '2026-09-19', carePhase: '年度肠外随访', value: 2.8, unit: 'ng/mL', refLow: 0, refHigh: 10, method: '化学发光法', org: '示范儿童医院检验科' },
        { metricKey: 'LIVER_US_MAX_LESION_MM', date: '2026-09-19', carePhase: '年度肠外随访', value: 0, unit: 'mm', method: '肝脏超声', org: '示范儿童医院超声科' },
        { metricKey: 'THYROID_NODULE_MAX_MM', date: '2026-09-19', carePhase: '年度肠外随访', value: 0, unit: 'mm', method: '颈部超声', org: '示范儿童医院超声科' },
        { metricKey: 'SERUM_TSH', date: '2026-09-19', carePhase: '年度肠外随访', value: 1.98, unit: 'mIU/L', refLow: 0.5, refHigh: 4.5, method: '静脉血', org: '示范儿童医院检验科' },
        { metricKey: 'HEMOGLOBIN', date: '2026-09-18', carePhase: '年度随访', value: 129, unit: 'g/L', refLow: 120, refHigh: 160, method: '血常规', org: '示范儿童医院检验科' },
        { metricKey: 'SERUM_FERRITIN', date: '2026-09-18', carePhase: '年度随访', value: 38.4, unit: 'ng/mL', refLow: 20, refHigh: 200, method: '静脉血', org: '示范儿童医院检验科' },
        { metricKey: 'HEIGHT_CM', date: '2026-09-18', carePhase: '年度随访', value: 163.5, unit: 'cm', method: '站位身高', org: '示范儿童医院' },
        { metricKey: 'WEIGHT_KG', date: '2026-09-18', carePhase: '年度随访', value: 51.5, unit: 'kg', method: '门诊测量', org: '示范儿童医院' },
        { metricKey: 'BMI_VALUE', date: '2026-09-18', carePhase: '年度随访', value: 19.3, unit: 'kg/m²', method: '门诊测量', org: '示范儿童医院' },
        { metricKey: 'ENDOSCOPY_PREP_BOSTON', date: '2026-09-18', carePhase: '年度全结肠镜', value: 8, unit: '分', method: '内镜报告', org: '示范儿童医院内镜中心' },
        { metricKey: 'FAMILY_SCREENED_COUNT', date: '2026-09-18', carePhase: '年度家系核对', value: 2, unit: '人', method: '家系筛查矩阵', org: '李妈妈代记' },
        { metricKey: 'QOL_SLEEP_HOURS', date: '2026-09-18', carePhase: '年度随访', value: 8.5, unit: '小时/夜', method: '家长代记', org: '李妈妈代记' }
      ],
      meds: [
        { name: '多糖铁复合物胶囊（照处方抄录）', schedule: '每日 1 次，每次 1 粒，餐后口服（具体疗程以处方为准）', since: '2025-04-12', note: '针对轻度缺铁及铁蛋白偏低补充' }
      ],
      visitPrep: [
        { kind: 'question', content: '孩子结肠段从 115 枚长到 180 枚（最大 12 mm 已内镜 EMR 切除）、直肠 40 枚（最大 8 mm），目前初二在读，预防性手术时机通常在什么年龄段与外科联合评估？', sourceRef: '2026-09-18 分部位肠镜与病理报告', addedOn: '2026-11-10', answeredOn: null, selectedForExport: true },
        { kind: 'question', content: '今年胃十二指肠镜首次报告 Spigelman I 期（降段 6 枚 2–4 mm 管状腺瘤），下一次侧视十二指肠镜复查间隔定多久？', sourceRef: '2026-09-18 胃十二指肠镜报告', addedOn: '2026-11-12', answeredOn: null, selectedForExport: true },
        { kind: 'question', content: '弟弟目前 8 岁（儿童期 AFP 与肝脏超声均正常），满多少岁时带他来遗传咨询门诊抽血做 APC c.3927_3931delAAAGA 定点验证？', sourceRef: '家系筛查矩阵（弟弟 8 岁待检测）', addedOn: '2026-11-15', answeredOn: null, selectedForExport: true }
      ],
      feelings: [
        { kind: 'feel', notedOn: '2026-09-17', topic: '青少年喝清肠液与学业请假的家属心情（私密不导出）', body: '每次做全结肠镜前一天小航喝清肠剂都很辛苦，但孩子很懂事自己记着分次喝完。希望把每次结肠和直肠分部位的数字整整齐齐记好，等他成年交接给他自己管。', author: '李妈妈', private: true }
      ],
      reports: [
        { reportKey: 'REP-A-01', title: 'APC 基因胚系致病变异检测报告（c.3927_3931delAAAGA）', kind: 'APC基因检测报告', reportedOn: '2025-03-15', sourceState: '原件已登记', keyFinding: '检出 APC exon 15 c.3927_3931delAAAGA (p.Glu1309Aspfs*4) 杂合移码变异，父源遗传。' },
        { reportKey: 'REP-A-02', title: '2026 年度全结肠镜分部位计数与 EMR 病理报告', kind: '全结肠镜与病理', reportedOn: '2026-09-18', sourceState: '原件已登记', keyFinding: '结肠约 180 枚（最大 12 mm，EMR 切除 6 枚），直肠 40 枚（最大 8 mm，切除 2 枚）；病理均为管状腺瘤伴低级别上皮内瘤变。' },
        { reportKey: 'REP-A-03', title: '2026 年度胃十二指肠镜（含侧视镜）及 Spigelman 分期报告', kind: '胃十二指肠镜(Spigelman)', reportedOn: '2026-09-18', sourceState: '原件已登记', keyFinding: '胃底腺息肉 12 枚；十二指肠降段 6 枚（最大 4 mm），壶腹部正常，报告结论原文：Spigelman I 期。' }
      ],
      docs: [
        { name: '2025-03-15_李小航_APC基因检测报告原件.pdf', docType: '基因报告原件', docDate: '2025-03-15', state: '已核对' },
        { name: '2026-09-18_全结肠镜与胃十二指肠镜图文报告.pdf', docType: '内镜与病理原件', docDate: '2026-09-18', state: '已核对' }
      ],
      hospitals: [
        { name: '示范大学附属儿童医院', dept: '儿童消化内镜中心 / 医学遗传中心', contact: '周四上午儿童遗传性消化道息肉联合门诊' },
        { name: '示范大学附属第一医院', dept: '结直肠外科（遗传性大肠癌MDT）', contact: '与父亲成人随访同中心，供青少年过渡期会诊' }
      ],
      savedTrials: [
        { nctId: 'NCT05812924', recordId: 'CTGOV:NCT05812924', tierLabel: '字段都对得上', matchedCount: 4, checkedCount: 4, unknownCount: 1, statusNote: '登记状态，未核实' },
        { nctId: 'NCT04961775', recordId: 'CTGOV:NCT04961775', tierLabel: '字段都对得上', matchedCount: 4, checkedCount: 4, unknownCount: 1, statusNote: '登记状态，未核实' }
      ]
    },

    /* ================= 画像 B：孙哲远（36 岁男 · IRA→IPAA 术式变更 + 硬纤维瘤/Spigelman III 期 + 家系协调） ================= */
    {
      id: 'profile-b',
      name: '孙哲远',
      ageYears: 36,
      isDemo: true,
      tag: '36岁男 · APC c.4348C>T · 2015 IRA → 2021 改 IPAA · Spigelman III 期 · 硬纤维瘤随访 · 本人+配偶协调',
      headline: '36 岁男性，2013 年确诊 FAP（APC exon 15 c.4348C>T 杂合无义变异）；2015 年行全结肠切除+回肠直肠吻合术（IRA），因残留直肠腺瘤增多于 2021-05 改行全直肠结肠切除+回肠 J 型储袋肛管吻合术（IPAA，旧 IRA 记录保留并标「已被取代」）；当前储袋白天排便 5.5 次/日、夜间 1.5 次/夜、近 12 月储袋炎 2 次；胃十二指肠镜报告原文 Spigelman III 期；腹腔肠系膜根部硬纤维瘤 MRI 稳定于 42 mm；颈部超声右叶甲状腺结节 6.5 mm。',
      anchorDate: '2021-05-06',
      anchorLabel: 'IRA 改行 IPAA 回肠储袋重建术后随访起点',
      actionPlan: '【结直肠外科、消化内镜与硬纤维瘤 MDT 随访计划原话照录】每年复查回肠 J 型储袋镜与吻合口袖套活检；每 6–12 个月复查侧视十二指肠镜（按报告原文 Spigelman III 期监测十二指肠降段与壶腹部腺瘤）；每 6–12 个月复查全腹盆增强 MRI 评估肠系膜根部硬纤维瘤最大径；每年复查甲状腺超声；若出现急性剧烈腹痛、停止排气排便（防硬纤维瘤致肠梗阻）、储袋水样泻伴发热或黑便请立即急诊就医。',
      dashKeys: ['DAYTIME_BM_FREQ', 'NIGHTTIME_BM_FREQ', 'SPIGELMAN_DUODENAL_STAGE_GRADE', 'DESMOID_MAX_DIAMETER_MM'],
      fapGeneticRecord: {
        specimenDate: '2013-05-20',
        geneSymbolText: 'APC (5q21–q22, NM_000038.6)',
        variantVerbatimText: 'APC exon 15 c.4348C>T (p.Arg1450*) 杂合无义致病变异（报告原文照抄）',
        genotypePhenotypeText: '报告附注原文：c.4348C>T（p.Arg1450*，密码子 1450）位于 APC 3 端紧邻硬纤维瘤（Desmoid）高发关注区间（codon 1400–1580），术后需常规监测腹壁及肠系膜硬纤维瘤。',
        inheritanceOriginText: '父源家族史（父亲 45 岁因结肠癌去世；姐姐已做定点验证为阴性）',
        chrpeExtraintestinalText: '眼底检查见右侧单发 CHRPE；2022 年腹部手术后 MRI 检出小肠系膜根部硬纤维瘤（当前最大径 42 mm）；甲状腺右叶 6.5 mm 结节随访中。',
        caregiverProxyText: '孙哲远本人记录 + 配偶周女士担任家系筛查协调者（管理儿子 7 岁、姐姐 40 岁、外甥 14 岁筛查提醒矩阵）。',
        reportOrg: '示范大学附属第一医院分子诊断中心',
        reportRef: 'FAP-GEN-20130520-B',
        subtypeLabel: '经典型 FAP（APC p.Arg1450* · IRA→IPAA 术后 + 肠系膜硬纤维瘤 + Spigelman III 期）'
      },
      colonoscopies: [
        {
          examinedOn: '2015-06-03',
          scopeKind: 'full_colonoscopy',
          colonPolypCount: 500,
          colonMaxMm: 22.0,
          colonRemovedCount: 5,
          colonNoteText: '【IRA 术前全结肠镜】全结肠密集分布约 500 枚腺瘤，降结肠最大 22 mm 分叶状息肉（报告原文摘录）',
          rectumPolypCount: 18,
          rectumMaxMm: 8.0,
          rectumRemovedCount: 2,
          rectumNoteText: '直肠中下段相对稀疏，见 18 枚小息肉，最大 8 mm（报告原文摘录）',
          polypBurdenGrade: 3,
          bostonPrepScore: 7,
          pathologyVerbatimText: '（降结肠）管状绒毛状腺瘤伴局灶高级别上皮内瘤变；（直肠）管状腺瘤（报告原文照抄）',
          sourceLabel: '消化内镜中心报告原件',
          org: '示范大学附属第一医院消化内镜中心',
          note: '2015 年首次预防性手术（IRA）术前基线，结肠与直肠分部位登记'
        },
        {
          examinedOn: '2018-04-12',
          scopeKind: 'rectal_remnant_scope',
          colonPolypCount: 0,
          colonMaxMm: 0.0,
          colonRemovedCount: 0,
          colonNoteText: '【IRA 术后】全结肠已切除，无结肠段（回直肠吻合口通畅）',
          rectumPolypCount: 12,
          rectumMaxMm: 6.0,
          rectumRemovedCount: 4,
          rectumNoteText: '残留直肠黏膜见 12 枚扁平息肉，最大 6 mm，予氩气刀 APC 联合冷圈套消融切除 4 枚（报告原文）',
          polypBurdenGrade: 1,
          bostonPrepScore: 8,
          pathologyVerbatimText: '（残留直肠）管状腺瘤伴低级别上皮内瘤变（报告原文照抄）',
          sourceLabel: '消化内镜中心报告原件',
          org: '示范大学附属第一医院消化内镜中心',
          note: 'IRA 时期残留直肠随访记录（术式变更后仍保留在 IRA 历史轨中）'
        },
        {
          examinedOn: '2021-04-08',
          scopeKind: 'rectal_remnant_scope',
          colonPolypCount: 0,
          colonMaxMm: 0.0,
          colonRemovedCount: 0,
          colonNoteText: '【改行 IPAA 术前评估】全结肠已切除（原 IRA 术后状态）',
          rectumPolypCount: 38,
          rectumMaxMm: 14.0,
          rectumRemovedCount: 3,
          rectumNoteText: '残留直肠见 38 枚密集息肉，最大 14 mm 宽基病变，内镜难以完全清除（报告原文）',
          polypBurdenGrade: 2,
          bostonPrepScore: 8,
          pathologyVerbatimText: '（残留直肠 14 mm 病灶活检）管状绒毛状腺瘤，局灶高级别上皮内瘤变（报告原文照抄）',
          sourceLabel: '消化内镜中心报告原件',
          org: '示范大学附属第一医院消化内镜中心',
          note: '触发 2021-05 由 IRA 改行 IPAA 手术的内镜依据'
        },
        {
          examinedOn: '2024-05-21',
          scopeKind: 'ileal_pouch_scope',
          colonPolypCount: 0,
          colonMaxMm: 0.0,
          colonRemovedCount: 0,
          colonNoteText: '【IPAA 术后储袋镜】全结肠及直肠已切除',
          rectumPolypCount: 1,
          rectumMaxMm: 2.0,
          rectumRemovedCount: 1,
          rectumNoteText: '回肠 J 型储袋体部黏膜轻度充血，肛管过渡区（ATZ）见 1 枚 2 mm 微小息肉已活检钳除（报告原文）',
          polypBurdenGrade: 0,
          bostonPrepScore: 8,
          pathologyVerbatimText: '（储袋黏膜）慢性轻度储袋炎改变；（过渡区微小隆起）低级别管状腺瘤（报告原文照抄）',
          sourceLabel: '消化内镜中心报告原件',
          org: '示范大学附属第一医院消化内镜中心',
          note: 'IPAA 术后第 3 年储袋镜'
        },
        {
          examinedOn: '2026-08-19',
          scopeKind: 'ileal_pouch_scope',
          colonPolypCount: 0,
          colonMaxMm: 0.0,
          colonRemovedCount: 0,
          colonNoteText: '【IPAA 术后储袋镜】全结肠及直肠已切除',
          rectumPolypCount: 2,
          rectumMaxMm: 2.5,
          rectumRemovedCount: 2,
          rectumNoteText: '回肠 J 型储袋内见 2 枚 2–2.5 mm 微小腺瘤样隆起，均予冷活检钳除，吻合口通畅（报告原文）',
          polypBurdenGrade: 0,
          bostonPrepScore: 9,
          pathologyVerbatimText: '（储袋微小息肉）管状腺瘤伴低级别上皮内瘤变；储袋黏膜慢性炎（报告原文照抄）',
          sourceLabel: '消化内镜中心报告原件',
          org: '示范大学附属第一医院消化内镜中心',
          note: '最新年度储袋镜随访'
        }
      ],
      upperGiLogs: [
        {
          examinedOn: '2019-10-15',
          spigelmanVerbatimText: 'Spigelman II 期（报告原文照抄）',
          spigelmanDuodenalGrade: 2,
          duodenalPolypCount: 10,
          duodenalMaxMm: 7.0,
          fundicGlandPolypCount: 25,
          ampullaVerbatimText: '十二指肠降段见 10 枚扁平腺瘤，最大 7 mm；侧视镜下主乳头未见明显增生（报告原文）',
          pathologyVerbatimText: '（十二指肠降段）管状腺瘤伴低级别上皮内瘤变（报告原文）',
          nextDueNote: '按 Spigelman II 期报告原文每 1–2 年复查侧视十二指肠镜',
          org: '示范大学附属第一医院消化内镜中心'
        },
        {
          examinedOn: '2023-09-26',
          spigelmanVerbatimText: 'Spigelman III 期（报告原文照抄）',
          spigelmanDuodenalGrade: 3,
          duodenalPolypCount: 21,
          duodenalMaxMm: 12.0,
          fundicGlandPolypCount: 30,
          ampullaVerbatimText: '十二指肠降段见 21 枚腺瘤，最大 12 mm（内镜下冷圈套切除 2 枚 >10 mm 病灶）；壶腹部见 6 mm 腺瘤样改变（报告原文）',
          pathologyVerbatimText: '（十二指肠降段及壶腹周）管状绒毛状腺瘤伴低级别上皮内瘤变（报告原文）',
          nextDueNote: '按报告原文 Spigelman III 期每 6–12 个月复查侧视十二指肠镜',
          org: '示范大学附属第一医院消化内镜中心'
        },
        {
          examinedOn: '2026-08-19',
          spigelmanVerbatimText: 'Spigelman III 期（报告原文照抄）',
          spigelmanDuodenalGrade: 3,
          duodenalPolypCount: 24,
          duodenalMaxMm: 14.0,
          fundicGlandPolypCount: 35,
          ampullaVerbatimText: '十二指肠降段见 24 枚腺瘤，最大 14 mm（已予内镜下冷圈套分块切除减瘤）；侧视镜下壶腹部腺瘤样隆起约 7 mm，胆胰管开口通畅（报告原文）',
          pathologyVerbatimText: '（十二指肠降段切除标本）管状腺瘤伴低级别上皮内瘤变，未见高级别病变（报告原文）',
          nextDueNote: '6 个月后复查侧视十二指肠镜评估壶腹部与降段减瘤后创面（报告原文）',
          org: '示范大学附属第一医院消化内镜中心'
        }
      ],
      surgeries: [
        {
          courseKind: 'surgery_ira',
          title: '2015 全结肠切除 + 回肠直肠吻合术（IRA · 已被 2021 IPAA 取代）',
          surgeryTypeCode: 'IRA',
          procedureText: '腹腔镜全结肠切除 + 回肠-直肠吻合术（IRA），保留直肠约 12 cm（2015-06-18 出院小结原文）',
          startDate: '2015-06-18',
          endDate: '2021-05-06',
          statusText: '已被 2021-05-06 IPAA 术式取代（历史记录保留）',
          supersededByCode: 'B-SX-2021-IPAA',
          supersedeReasonText: '2021-04 残留直肠息肉增至 38 枚且最大 14 mm 活检示局灶高级别上皮内瘤变，经结直肠外科讨论后改行残留直肠切除+回肠 J 型储袋肛管吻合术（IPAA）（病历原文摘录）',
          org: '示范大学附属第一医院结直肠外科',
          note: '历史 IRA 术式记录永久保留，2015–2021 期间的排便随访仍归属 IRA 时期'
        },
        {
          courseKind: 'surgery_ipaa',
          title: '2021 残留直肠切除 + 回肠 J 型储袋肛管吻合术（IPAA · 当前术式）',
          surgeryTypeCode: 'IPAA',
          procedureText: '残留直肠切除 + 回肠 J 型储袋成形 + 储袋-肛管吻合术（IPAA）+ 预防性回肠造口还纳完成（2021-05-06 手术记录原文）',
          startDate: '2021-05-06',
          endDate: null,
          statusText: '当前术式（J 型回肠储袋在用）',
          supersededByCode: null,
          supersedeReasonText: '取代 2015-06-18 IRA 术式（B-SX-2015-IRA）',
          org: '示范大学附属第一医院结直肠外科',
          note: '二期造口还纳后进入长期回肠储袋功能与储袋镜随访轨道'
        },
        {
          courseKind: 'endoscopic_polypectomy',
          title: '十二指肠 Spigelman III 期侧视镜下冷圈套减瘤术',
          surgeryTypeCode: 'ENDOSCOPIC',
          procedureText: '侧视十二指肠镜下对十二指肠降段 14 mm 及 11 mm 两枚较大腺瘤行冷圈套切除（CSP）并预防性止血夹夹闭（2026-08-19 内镜手术记录原文）',
          startDate: '2026-08-19',
          endDate: '2026-08-19',
          statusText: '已完成',
          supersededByCode: null,
          supersedeReasonText: null,
          org: '示范大学附属第一医院消化内镜中心',
          note: '上消化道内镜微创减瘤干预'
        }
      ],
      pouchFollowups: [
        {
          loggedOn: '2018-04-12',
          activeSurgeryText: 'IRA 时期（回肠-直肠吻合术后，已被 2021 IPAA 取代）',
          daytimeBmFreq: 3.5,
          nighttimeBmFreq: 0.5,
          nightLeakLabel: 'none',
          pouchitisEvents12m: 0,
          padUseText: '无需护垫，成形软便（IRA 时期历史记录，术式变更后仍可回溯）',
          desmoidPouchGrade: 0,
          sourceLabel: '结直肠外科门诊随访记录',
          org: '示范大学附属第一医院结直肠外科'
        },
        {
          loggedOn: '2022-03-08',
          activeSurgeryText: 'IPAA 时期（回肠 J 型储袋术后第 10 个月）',
          daytimeBmFreq: 8.0,
          nighttimeBmFreq: 2.5,
          nightLeakLabel: 'occasional',
          pouchitisEvents12m: 1,
          padUseText: '夜间需垫护垫，首次急性储袋炎经门诊抗生素处理后缓解（患者自述+门诊记录）',
          desmoidPouchGrade: 2,
          sourceLabel: '储袋随访门诊记录',
          org: '示范大学附属第一医院结直肠外科'
        },
        {
          loggedOn: '2024-05-21',
          activeSurgeryText: 'IPAA 时期（回肠 J 型储袋术后第 3 年）',
          daytimeBmFreq: 6.5,
          nighttimeBmFreq: 1.5,
          nightLeakLabel: 'rare',
          pouchitisEvents12m: 1,
          padUseText: '无需日常护垫，睡前 2 小时控水后夜起减少，合并肠系膜硬纤维瘤 38 mm 稳定随访（患者自述）',
          desmoidPouchGrade: 2,
          sourceLabel: '储袋随访门诊记录',
          org: '示范大学附属第一医院结直肠外科'
        },
        {
          loggedOn: '2026-08-19',
          activeSurgeryText: 'IPAA 时期（回肠 J 型储袋术后第 5 年）',
          daytimeBmFreq: 5.5,
          nighttimeBmFreq: 1.5,
          nightLeakLabel: 'rare',
          pouchitisEvents12m: 2,
          padUseText: '白天排便 5–6 次/日，夜间 1–2 次/夜，偶有夜间微量渗漏；近 12 个月出现 2 次储袋炎发作，已记录益生菌与门诊处方处理经过（患者自述）',
          desmoidPouchGrade: 2,
          sourceLabel: '储袋随访门诊记录',
          org: '示范大学附属第一医院结直肠外科'
        }
      ],
      desmoidScreens: [
        {
          screenedOn: '2022-11-10',
          trackKind: 'desmoid_mri_ct',
          desmoidLocationText: '小肠系膜根部（IPAA 术后腹腔内）',
          desmoidMaxMm: 34.0,
          desmoidImagingNote: '全腹盆增强 MRI：小肠系膜根部见软组织结节影，边界尚清，最大径约 34 mm × 26 mm，T2WI 呈混杂低信号，考虑硬纤维瘤（Desmoid），未见肠管扩张或输尿管受压（报告原文）',
          serumAfpNgMl: null,
          liverUsMaxMm: 0.0,
          liverUsNote: '肝脏 MRI 未见局灶病变',
          thyroidNoduleMaxMm: 5.2,
          serumTshMiuL: 2.30,
          thyroidChrpeNote: '颈部超声：甲状腺右叶中下极见 5.2 mm 低回声结节，边界清（报告原文照抄，不自判分级）',
          nextDueNote: '每 6–12 个月复查腹部 MRI 观察硬纤维瘤大小变化',
          org: '示范大学附属第一医院影像科/超声科'
        },
        {
          screenedOn: '2024-05-22',
          trackKind: 'desmoid_mri_ct',
          desmoidLocationText: '小肠系膜根部（腹腔内）',
          desmoidMaxMm: 38.0,
          desmoidImagingNote: '全腹盆增强 MRI：小肠系膜根部硬纤维瘤最大径约 38 mm × 28 mm，较 2022-11 略增大 4 mm，T2 低信号纤维成分为主，未累及肠系膜上动脉主干，无肠梗阻及肾盂积水（报告原文）',
          serumAfpNgMl: null,
          liverUsMaxMm: 0.0,
          liverUsNote: '肝脏形态正常',
          thyroidNoduleMaxMm: 6.0,
          serumTshMiuL: 2.35,
          thyroidChrpeNote: '颈部超声：甲状腺右叶结节最大径 6.0 mm，形态规则，双侧颈部未见异常淋巴结（报告原文）',
          nextDueNote: '继续 MRI 主动监测硬纤维瘤，年度复查甲状腺超声',
          org: '示范大学附属第一医院影像科/超声科'
        },
        {
          screenedOn: '2026-08-20',
          trackKind: 'desmoid_mri_ct',
          desmoidLocationText: '小肠系膜根部（腹腔内）',
          desmoidMaxMm: 42.0,
          desmoidImagingNote: '全腹盆增强 MRI：小肠系膜根部硬纤维瘤最大径约 42 mm × 30 mm，内部 T2 低信号为主，强化程度较前相仿，邻近小肠袢推移但无肠腔狭窄及输尿管扩张（报告原文照抄）',
          serumAfpNgMl: null,
          liverUsMaxMm: 0.0,
          liverUsNote: '肝脏实质未见占位',
          thyroidNoduleMaxMm: 6.5,
          serumTshMiuL: 2.40,
          thyroidChrpeNote: '颈部超声：甲状腺右叶结节最大径 6.5 mm，边界清晰；眼底档案：右侧单发 CHRPE（报告原文照抄）',
          nextDueNote: '下次软组织肿瘤/结直肠外科 MDT 门诊复核 MRI 胶片',
          org: '示范大学附属第一医院影像科/超声科'
        }
      ],
      familyMatrix: [
        {
          relationLabel: '儿子（关系代称 · 不存姓名）',
          ageBracketText: '7 岁',
          suggestedStartVerbatim: '门诊遗传咨询记录原文：先证者之子（7 岁），已完成婴幼儿期 AFP 与肝脏超声筛查（均正常）；门诊记录待 10–12 岁阶段沟通预测性 APC c.4348C>T 位点检测与肠镜安排（原文照抄）',
          testedState: 'no',
          resultStatusVerbatim: '尚未行 APC 基因检测（儿童期肝母细胞瘤超声筛查已完成）',
          remindOn: '2027-06',
          remindVerbatimText: '年度儿童保健时核对生长情况；10 岁前向遗传咨询医生确认基因检测时间（这一句需要问你的医生）',
          org: '遗传咨询门诊记录（配偶周女士协调）'
        },
        {
          relationLabel: '姐姐（关系代称 · 不存姓名）',
          ageBracketText: '40 岁',
          suggestedStartVerbatim: '门诊遗传咨询记录原文：同胞姐姐成年期行家系已知变异 APC c.4348C>T 定点验证（原文照抄）',
          testedState: 'yes',
          resultStatusVerbatim: 'APC 定点检测阴性（未携带家系致病变异）',
          remindOn: '—',
          remindVerbatimText: '已归档阴性报告状态',
          org: '遗传咨询门诊记录'
        },
        {
          relationLabel: '表弟／堂亲（关系代称 · 不存姓名）',
          ageBracketText: '14 岁',
          suggestedStartVerbatim: '门诊遗传咨询记录原文：叔父支系青少年亲属，门诊记录提示家系告知后由其父母带往当地遗传门诊咨询（原文照抄）',
          testedState: 'unknown',
          resultStatusVerbatim: '待家系沟通确认是否已完成检测',
          remindOn: '2026-12-18',
          remindVerbatimText: '提醒：本表只做家系沟通备忘，不代表工具判断谁该不该查；具体检测指征这一句需要问你的医生',
          org: '家系筛查协调备忘'
        }
      ],
      growthNutritionLogs: [
        {
          measuredOn: '2022-03-08',
          heightCm: 174.0,
          weightKg: 62.5,
          bmiVal: 20.6,
          hemoglobinGL: 126,
          ferritinNgMl: 28.0,
          sleepHours: 6.5,
          dietHydrationNote: 'IPAA 造口还纳术后早期，每日注意口服补液盐与可溶性膳食纤维补充（病历原文）',
          org: '示范大学附属第一医院临床营养科'
        },
        {
          measuredOn: '2024-05-21',
          heightCm: 174.0,
          weightKg: 66.0,
          bmiVal: 21.8,
          hemoglobinGL: 135,
          ferritinNgMl: 45.0,
          sleepHours: 7.2,
          dietHydrationNote: '储袋适应期稳定，晚餐后减少高渗甜食及生冷饮食，夜间起夜稳定在 1–2 次（本人记录）',
          org: '示范大学附属第一医院临床营养科'
        },
        {
          measuredOn: '2026-08-19',
          heightCm: 174.0,
          weightKg: 67.2,
          bmiVal: 22.2,
          hemoglobinGL: 138,
          ferritinNgMl: 52.0,
          sleepHours: 7.4,
          dietHydrationNote: '体重、血红蛋白与铁蛋白及维生素 B12 均在正常区间，规律补充复合益生菌（本人记录）',
          org: '示范大学附属第一医院临床营养科'
        }
      ],
      labs: [
        /* 2015-06-03 IRA 术前 */
        { metricKey: 'COLON_POLYP_COUNT', date: '2015-06-03', carePhase: 'IRA术前基线', value: 500, unit: '枚', method: '白光结肠镜', org: '示范一院内镜中心' },
        { metricKey: 'RECTUM_POLYP_COUNT', date: '2015-06-03', carePhase: 'IRA术前基线', value: 18, unit: '枚', method: '白光结肠镜', org: '示范一院内镜中心' },
        { metricKey: 'COLON_MAX_POLYP_MM', date: '2015-06-03', carePhase: 'IRA术前基线', value: 22.0, unit: 'mm', method: '白光结肠镜', org: '示范一院内镜中心' },
        { metricKey: 'RECTUM_MAX_POLYP_MM', date: '2015-06-03', carePhase: 'IRA术前基线', value: 8.0, unit: 'mm', method: '白光结肠镜', org: '示范一院内镜中心' },
        { metricKey: 'COLORECTAL_POLYP_BURDEN_GRADE', date: '2015-06-03', carePhase: 'IRA术前基线', value: 3, unit: '级', method: '分部位内镜记录', org: '示范一院内镜中心' },
        { metricKey: 'HEMOGLOBIN', date: '2015-06-03', carePhase: 'IRA术前基线', value: 112, unit: 'g/L', refLow: 130, refHigh: 175, method: '血常规', org: '示范一院检验科' },
        { metricKey: 'ENDOSCOPY_PREP_BOSTON', date: '2015-06-03', carePhase: 'IRA术前基线', value: 7, unit: '分', method: '内镜报告', org: '示范一院内镜中心' },

        /* 2018-04-12 & 2019-10-15 IRA 术后随访 */
        { metricKey: 'RECTUM_POLYP_COUNT', date: '2018-04-12', carePhase: 'IRA术后残留直肠镜', value: 12, unit: '枚', method: '残留直肠镜', org: '示范一院内镜中心' },
        { metricKey: 'RECTUM_MAX_POLYP_MM', date: '2018-04-12', carePhase: 'IRA术后残留直肠镜', value: 6.0, unit: 'mm', method: '残留直肠镜', org: '示范一院内镜中心' },
        { metricKey: 'COLORECTAL_POLYP_BURDEN_GRADE', date: '2018-04-12', carePhase: 'IRA术后残留直肠镜', value: 1, unit: '级', method: '分部位内镜记录', org: '示范一院内镜中心' },
        { metricKey: 'DAYTIME_BM_FREQ', date: '2018-04-12', carePhase: 'IRA时期随访', value: 3.5, unit: '次/日', method: '患者自述(IRA时期)', org: '孙哲远记录' },
        { metricKey: 'NIGHTTIME_BM_FREQ', date: '2018-04-12', carePhase: 'IRA时期随访', value: 0.5, unit: '次/夜', method: '患者自述(IRA时期)', org: '孙哲远记录' },
        { metricKey: 'POUCHITIS_EVENTS_12M', date: '2018-04-12', carePhase: 'IRA时期随访', value: 0, unit: '次', method: '门诊记录', org: '示范一院外科' },
        { metricKey: 'DUODENAL_POLYP_COUNT', date: '2019-10-15', carePhase: '胃十二指肠镜', value: 10, unit: '枚', method: '侧视十二指肠镜', org: '示范一院内镜中心' },
        { metricKey: 'DUODENAL_MAX_POLYP_MM', date: '2019-10-15', carePhase: '胃十二指肠镜', value: 7.0, unit: 'mm', method: '侧视十二指肠镜', org: '示范一院内镜中心' },
        { metricKey: 'FUNDIC_GLAND_POLYP_COUNT', date: '2019-10-15', carePhase: '胃十二指肠镜', value: 25, unit: '枚', method: '胃十二指肠镜', org: '示范一院内镜中心' },
        { metricKey: 'SPIGELMAN_DUODENAL_STAGE_GRADE', date: '2019-10-15', carePhase: '胃十二指肠镜', value: 2, unit: '期', method: '报告分期原文照抄', org: '示范一院内镜中心' },

        /* 2021-04-08 改 IPAA 术前 & 2022-03-08 / 2022-11-10 IPAA 术后第 1 年 */
        { metricKey: 'RECTUM_POLYP_COUNT', date: '2021-04-08', carePhase: '改IPAA术前评估', value: 38, unit: '枚', method: '残留直肠镜', org: '示范一院内镜中心' },
        { metricKey: 'RECTUM_MAX_POLYP_MM', date: '2021-04-08', carePhase: '改IPAA术前评估', value: 14.0, unit: 'mm', method: '残留直肠镜', org: '示范一院内镜中心' },
        { metricKey: 'COLORECTAL_POLYP_BURDEN_GRADE', date: '2021-04-08', carePhase: '改IPAA术前评估', value: 2, unit: '级', method: '分部位内镜记录', org: '示范一院内镜中心' },
        { metricKey: 'DAYTIME_BM_FREQ', date: '2022-03-08', carePhase: 'IPAA术后10月', value: 8.0, unit: '次/日', method: '患者自述(IPAA时期)', org: '孙哲远记录' },
        { metricKey: 'NIGHTTIME_BM_FREQ', date: '2022-03-08', carePhase: 'IPAA术后10月', value: 2.5, unit: '次/夜', method: '患者自述(IPAA时期)', org: '孙哲远记录' },
        { metricKey: 'POUCHITIS_EVENTS_12M', date: '2022-03-08', carePhase: 'IPAA术后10月', value: 1, unit: '次', method: '储袋门诊记录', org: '示范一院外科' },
        { metricKey: 'DESMOID_MAX_DIAMETER_MM', date: '2022-11-10', carePhase: 'IPAA术后MRI', value: 34.0, unit: 'mm', method: '全腹盆增强MRI', org: '示范一院影像科' },
        { metricKey: 'DESMOID_POUCH_FUNCTION_GRADE', date: '2022-11-10', carePhase: 'IPAA术后随访', value: 2, unit: '级', method: '门诊随访记录', org: '示范一院外科' },
        { metricKey: 'THYROID_NODULE_MAX_MM', date: '2022-11-10', carePhase: '年度肠外筛查', value: 5.2, unit: 'mm', method: '颈部超声', org: '示范一院超声科' },
        { metricKey: 'SERUM_TSH', date: '2022-11-10', carePhase: '年度肠外筛查', value: 2.30, unit: 'mIU/L', refLow: 0.5, refHigh: 4.5, method: '静脉血', org: '示范一院检验科' },
        { metricKey: 'HEMOGLOBIN', date: '2022-03-08', carePhase: 'IPAA术后随访', value: 126, unit: 'g/L', refLow: 130, refHigh: 175, method: '血常规', org: '示范一院检验科' },
        { metricKey: 'SERUM_FERRITIN', date: '2022-03-08', carePhase: 'IPAA术后随访', value: 28.0, unit: 'ng/mL', refLow: 20, refHigh: 250, method: '静脉血', org: '示范一院检验科' },
        { metricKey: 'HEIGHT_CM', date: '2022-03-08', carePhase: 'IPAA术后随访', value: 174.0, unit: 'cm', method: '站位身高', org: '示范一院' },
        { metricKey: 'WEIGHT_KG', date: '2022-03-08', carePhase: 'IPAA术后随访', value: 62.5, unit: 'kg', method: '门诊测量', org: '示范一院' },
        { metricKey: 'BMI_VALUE', date: '2022-03-08', carePhase: 'IPAA术后随访', value: 20.6, unit: 'kg/m²', method: '门诊测量', org: '示范一院' },
        { metricKey: 'QOL_SLEEP_HOURS', date: '2022-03-08', carePhase: 'IPAA术后随访', value: 6.5, unit: '小时/夜', method: '患者自述', org: '孙哲远记录' },

        /* 2023-09-26 & 2024-05-21 */
        { metricKey: 'DUODENAL_POLYP_COUNT', date: '2023-09-26', carePhase: '胃十二指肠镜', value: 21, unit: '枚', method: '侧视十二指肠镜', org: '示范一院内镜中心' },
        { metricKey: 'DUODENAL_MAX_POLYP_MM', date: '2023-09-26', carePhase: '胃十二指肠镜', value: 12.0, unit: 'mm', method: '侧视十二指肠镜', org: '示范一院内镜中心' },
        { metricKey: 'FUNDIC_GLAND_POLYP_COUNT', date: '2023-09-26', carePhase: '胃十二指肠镜', value: 30, unit: '枚', method: '胃十二指肠镜', org: '示范一院内镜中心' },
        { metricKey: 'SPIGELMAN_DUODENAL_STAGE_GRADE', date: '2023-09-26', carePhase: '胃十二指肠镜', value: 3, unit: '期', method: '报告分期原文照抄', org: '示范一院内镜中心' },
        { metricKey: 'RECTUM_POLYP_COUNT', date: '2024-05-21', carePhase: 'IPAA储袋镜', value: 1, unit: '枚', method: '回肠储袋镜', org: '示范一院内镜中心' },
        { metricKey: 'RECTUM_MAX_POLYP_MM', date: '2024-05-21', carePhase: 'IPAA储袋镜', value: 2.0, unit: 'mm', method: '回肠储袋镜', org: '示范一院内镜中心' },
        { metricKey: 'COLORECTAL_POLYP_BURDEN_GRADE', date: '2024-05-21', carePhase: 'IPAA储袋镜', value: 0, unit: '级', method: '分部位内镜记录', org: '示范一院内镜中心' },
        { metricKey: 'DAYTIME_BM_FREQ', date: '2024-05-21', carePhase: 'IPAA术后3年', value: 6.5, unit: '次/日', method: '患者自述(IPAA时期)', org: '孙哲远记录' },
        { metricKey: 'NIGHTTIME_BM_FREQ', date: '2024-05-21', carePhase: 'IPAA术后3年', value: 1.5, unit: '次/夜', method: '患者自述(IPAA时期)', org: '孙哲远记录' },
        { metricKey: 'POUCHITIS_EVENTS_12M', date: '2024-05-21', carePhase: 'IPAA术后3年', value: 1, unit: '次', method: '储袋门诊记录', org: '示范一院外科' },
        { metricKey: 'DESMOID_MAX_DIAMETER_MM', date: '2024-05-22', carePhase: 'IPAA术后3年MRI', value: 38.0, unit: 'mm', method: '全腹盆增强MRI', org: '示范一院影像科' },
        { metricKey: 'DESMOID_POUCH_FUNCTION_GRADE', date: '2024-05-22', carePhase: 'IPAA术后3年', value: 2, unit: '级', method: '门诊随访记录', org: '示范一院外科' },
        { metricKey: 'THYROID_NODULE_MAX_MM', date: '2024-05-22', carePhase: '年度肠外筛查', value: 6.0, unit: 'mm', method: '颈部超声', org: '示范一院超声科' },
        { metricKey: 'SERUM_TSH', date: '2024-05-22', carePhase: '年度肠外筛查', value: 2.35, unit: 'mIU/L', refLow: 0.5, refHigh: 4.5, method: '静脉血', org: '示范一院检验科' },
        { metricKey: 'HEMOGLOBIN', date: '2024-05-21', carePhase: 'IPAA术后3年', value: 135, unit: 'g/L', refLow: 130, refHigh: 175, method: '血常规', org: '示范一院检验科' },
        { metricKey: 'SERUM_FERRITIN', date: '2024-05-21', carePhase: 'IPAA术后3年', value: 45.0, unit: 'ng/mL', refLow: 20, refHigh: 250, method: '静脉血', org: '示范一院检验科' },
        { metricKey: 'WEIGHT_KG', date: '2024-05-21', carePhase: 'IPAA术后3年', value: 66.0, unit: 'kg', method: '门诊测量', org: '示范一院' },
        { metricKey: 'BMI_VALUE', date: '2024-05-21', carePhase: 'IPAA术后3年', value: 21.8, unit: 'kg/m²', method: '门诊测量', org: '示范一院' },
        { metricKey: 'ENDOSCOPY_PREP_BOSTON', date: '2024-05-21', carePhase: 'IPAA储袋镜', value: 8, unit: '分', method: '内镜报告', org: '示范一院内镜中心' },
        { metricKey: 'QOL_SLEEP_HOURS', date: '2024-05-21', carePhase: 'IPAA术后3年', value: 7.2, unit: '小时/夜', method: '患者自述', org: '孙哲远记录' },

        /* 2026-08-19 / 2026-08-20 最新随访 */
        { metricKey: 'RECTUM_POLYP_COUNT', date: '2026-08-19', carePhase: 'IPAA储袋镜', value: 2, unit: '枚', method: '回肠储袋镜', org: '示范一院内镜中心' },
        { metricKey: 'RECTUM_MAX_POLYP_MM', date: '2026-08-19', carePhase: 'IPAA储袋镜', value: 2.5, unit: 'mm', method: '回肠储袋镜', org: '示范一院内镜中心' },
        { metricKey: 'COLORECTAL_POLYP_BURDEN_GRADE', date: '2026-08-19', carePhase: 'IPAA储袋镜', value: 0, unit: '级', method: '分部位内镜记录', org: '示范一院内镜中心' },
        { metricKey: 'DUODENAL_POLYP_COUNT', date: '2026-08-19', carePhase: '胃十二指肠镜', value: 24, unit: '枚', method: '侧视十二指肠镜', org: '示范一院内镜中心' },
        { metricKey: 'DUODENAL_MAX_POLYP_MM', date: '2026-08-19', carePhase: '胃十二指肠镜', value: 14.0, unit: 'mm', method: '侧视十二指肠镜', org: '示范一院内镜中心' },
        { metricKey: 'FUNDIC_GLAND_POLYP_COUNT', date: '2026-08-19', carePhase: '胃十二指肠镜', value: 35, unit: '枚', method: '胃十二指肠镜', org: '示范一院内镜中心' },
        { metricKey: 'SPIGELMAN_DUODENAL_STAGE_GRADE', date: '2026-08-19', carePhase: '胃十二指肠镜', value: 3, unit: '期', method: '报告分期原文照抄', org: '示范一院内镜中心' },
        { metricKey: 'DAYTIME_BM_FREQ', date: '2026-08-19', carePhase: 'IPAA术后5年', value: 5.5, unit: '次/日', method: '患者自述(IPAA时期)', org: '孙哲远记录' },
        { metricKey: 'NIGHTTIME_BM_FREQ', date: '2026-08-19', carePhase: 'IPAA术后5年', value: 1.5, unit: '次/夜', method: '患者自述(IPAA时期)', org: '孙哲远记录' },
        { metricKey: 'POUCHITIS_EVENTS_12M', date: '2026-08-19', carePhase: 'IPAA术后5年', value: 2, unit: '次', method: '储袋门诊记录', org: '示范一院外科' },
        { metricKey: 'DESMOID_MAX_DIAMETER_MM', date: '2026-08-20', carePhase: 'IPAA术后5年MRI', value: 42.0, unit: 'mm', method: '全腹盆增强MRI', org: '示范一院影像科' },
        { metricKey: 'DESMOID_POUCH_FUNCTION_GRADE', date: '2026-08-20', carePhase: 'IPAA术后5年', value: 2, unit: '级', method: '门诊随访记录', org: '示范一院外科' },
        { metricKey: 'LIVER_US_MAX_LESION_MM', date: '2026-08-20', carePhase: '腹部影像核对', value: 0, unit: 'mm', method: '腹部MRI', org: '示范一院影像科' },
        { metricKey: 'THYROID_NODULE_MAX_MM', date: '2026-08-20', carePhase: '年度肠外筛查', value: 6.5, unit: 'mm', method: '颈部超声', org: '示范一院超声科' },
        { metricKey: 'SERUM_TSH', date: '2026-08-20', carePhase: '年度肠外筛查', value: 2.40, unit: 'mIU/L', refLow: 0.5, refHigh: 4.5, method: '静脉血', org: '示范一院检验科' },
        { metricKey: 'HEMOGLOBIN', date: '2026-08-19', carePhase: 'IPAA术后5年', value: 138, unit: 'g/L', refLow: 130, refHigh: 175, method: '血常规', org: '示范一院检验科' },
        { metricKey: 'SERUM_FERRITIN', date: '2026-08-19', carePhase: 'IPAA术后5年', value: 52.0, unit: 'ng/mL', refLow: 20, refHigh: 250, method: '静脉血', org: '示范一院检验科' },
        { metricKey: 'HEIGHT_CM', date: '2026-08-19', carePhase: 'IPAA术后5年', value: 174.0, unit: 'cm', method: '站位身高', org: '示范一院' },
        { metricKey: 'WEIGHT_KG', date: '2026-08-19', carePhase: 'IPAA术后5年', value: 67.2, unit: 'kg', method: '门诊测量', org: '示范一院' },
        { metricKey: 'BMI_VALUE', date: '2026-08-19', carePhase: 'IPAA术后5年', value: 22.2, unit: 'kg/m²', method: '门诊测量', org: '示范一院' },
        { metricKey: 'ENDOSCOPY_PREP_BOSTON', date: '2026-08-19', carePhase: 'IPAA储袋镜', value: 9, unit: '分', method: '内镜报告', org: '示范一院内镜中心' },
        { metricKey: 'FAMILY_SCREENED_COUNT', date: '2026-08-19', carePhase: '家系筛查矩阵', value: 1, unit: '人', method: '家系筛查矩阵', org: '周女士协调' },
        { metricKey: 'QOL_SLEEP_HOURS', date: '2026-08-19', carePhase: 'IPAA术后5年', value: 7.4, unit: '小时/夜', method: '患者自述', org: '孙哲远记录' }
      ],
      meds: [
        { name: '复合乳酸菌／益生菌制剂（照处方抄录）', schedule: '每日 2 次，温水餐后送服（储袋炎缓解期维持，具体以处方为准）', since: '2024-06-01', note: '结直肠外科储袋随访门诊开具' },
        { name: '洛哌丁胺胶囊（照处方抄录）', schedule: '外出或夜间排便频次增多时按处方医嘱频次口服（具体以处方为准）', since: '2021-09-15', note: 'IPAA 术后排便频次对症支持' }
      ],
      visitPrep: [
        { kind: 'question', content: '十二指肠连续两次报告 Spigelman III 期（本次降段 24 枚、最大 14 mm 已冷圈套减瘤，壶腹部 7 mm 腺瘤样隆起），后续是否需要超声内镜（EUS）或壶腹部专门评估？', sourceRef: '2026-08-19 侧视十二指肠镜报告', addedOn: '2026-11-12', answeredOn: null, selectedForExport: true },
        { kind: 'question', content: '小肠系膜根部硬纤维瘤 MRI 从 2022 年 34 mm、2024 年 38 mm 到今年 42 mm（T2 低信号为主，无肠梗阻及肾积水），目前是继续影像主动监测还是需要软组织肿瘤科会诊？', sourceRef: '2026-08-20 全腹盆增强 MRI', addedOn: '2026-11-14', answeredOn: null, selectedForExport: true },
        { kind: 'question', content: '近 12 个月储袋炎发作 2 次，本次储袋镜见过渡区 2 枚 2.5 mm 微小腺瘤已钳除，下次储袋镜复查间隔保持 1 年还是缩短？', sourceRef: '2026-08-19 回肠储袋镜与排便日志', addedOn: '2026-11-16', answeredOn: null, selectedForExport: true }
      ],
      feelings: [
        { kind: 'pouch_night_anxiety', notedOn: '2026-08-21', topic: '出差住宿与硬纤维瘤复查等待期的个人私密随记（私密不导出）', body: '出差住酒店时还是会习惯先看洗手间位置，夜里起夜一两次已经比刚做完 IPAA 第一年好太多了。拿到 MRI 报告看到硬纤维瘤没压迫血管和输尿管，心里踏实了不少。', author: '孙哲远', private: true }
      ],
      reports: [
        { reportKey: 'REP-B-01', title: '2021 残留直肠切除 + 回肠 J 型储袋肛管吻合术（IPAA）手术出院记录', kind: '预防性手术与术式变更', reportedOn: '2021-05-06', sourceState: '原件已登记', keyFinding: '因 2015 IRA 术后残留直肠腺瘤增至 38 枚（最大 14 mm 伴局灶高级别上皮内瘤变），完成 IPAA 储袋重建，旧 IRA 记录标记为已被取代。' },
        { reportKey: 'REP-B-02', title: '2026 年度侧视十二指肠镜（Spigelman III 期）及冷圈套减瘤报告', kind: '胃十二指肠镜(Spigelman)', reportedOn: '2026-08-19', sourceState: '原件已登记', keyFinding: '十二指肠降段 24 枚（最大 14 mm 已冷圈套切除），壶腹部 7 mm 腺瘤样改变；报告分期原文：Spigelman III 期。' },
        { reportKey: 'REP-B-03', title: '2026 年度全腹盆增强 MRI（小肠系膜根部硬纤维瘤 42 mm）与甲状腺超声', kind: '腹部MRI与甲状腺超声', reportedOn: '2026-08-20', sourceState: '原件已登记', keyFinding: '小肠系膜根部硬纤维瘤最大径 42 mm × 30 mm，T2 低信号为主，无肠梗阻及肾积水；甲状腺右叶结节 6.5 mm。' }
      ],
      docs: [
        { name: '2013-05-20_孙哲远_APC基因c.4348C-T检测报告.pdf', docType: '基因报告原件', docDate: '2013-05-20', state: '已核对' },
        { name: '2021-05-06_IRA改行IPAA手术记录与病理报告.pdf', docType: '手术出院原件', docDate: '2021-05-06', state: '已核对' },
        { name: '2026-08-20_全腹盆增强MRI硬纤维瘤与侧视十二指肠镜报告.pdf', docType: '内镜与影像原件', docDate: '2026-08-20', state: '已核对' }
      ],
      hospitals: [
        { name: '示范大学附属第一医院', dept: '结直肠外科（储袋随访门诊）/ 消化内镜中心', contact: '周二下午遗传性大肠癌与储袋专病门诊' },
        { name: '示范大学附属第一医院', dept: '软组织肿瘤与腹膜后肿瘤多学科（MDT）门诊', contact: '每半年复核肠系膜硬纤维瘤 MRI' }
      ],
      savedTrials: [
        { nctId: 'NCT05192343', recordId: 'CTGOV:NCT05192343', tierLabel: '字段都对得上', matchedCount: 4, checkedCount: 4, unknownCount: 1, statusNote: '登记状态，未核实' },
        { nctId: 'NCT04807114', recordId: 'CTGOV:NCT04807114', tierLabel: '部分对得上', matchedCount: 3, checkedCount: 4, unknownCount: 1, statusNote: '登记状态，未核实' }
      ]
    }
  ]

  var DEMO_DATA = {
    TODAY: TODAY,
    METRIC_GROUPS: METRIC_GROUPS,
    METRIC_DEFS: METRIC_DEFS,
    TRIAL_SAMPLES: TRIAL_SAMPLES,
    profiles: profiles
  }

  global.DEMO_DATA = DEMO_DATA
  global.FAP_DEMO = DEMO_DATA
})(typeof window !== 'undefined' ? window : globalThis)
