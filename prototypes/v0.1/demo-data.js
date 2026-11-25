/* 家族性腺瘤性息肉病（FAP）· 虚构演示数据（window.FAP_DEMO）
 *
 * ⚠️ 全部为虚构演示数据：不含任何真实患者信息，不来自病历、登记库或任何机构；
 *    姓名/日期/数值均为构造，只为让原型的两套档案（A 刚确诊 / B 长期随访+术后）跑得通。
 *
 * 数据分层（docs/14-HTML-AND-DATA-CONTRACT.md）：
 *   · 领域事实：colonoscopy / surgery / pouchFollowup / upperGi / thyroidUs / relative
 *   · 目录：catalog.categories + catalog.metrics（指标页与一图秀共用同一份目录）
 *   · 读模型：由上面的记录实时派生（计数、可比组、趋势），不落库、不在数据里存"结论"
 *
 * 边界：本文件只保存"报告里写了什么、患者自述了什么"。不存诊断结论、不存分期判断、
 *       不存"该不该查/该不该手术"的任何判断（判断属第 ③ 层，本台不生成）。
 */
window.FAP_DEMO = {
  brand: '小腺宝 FapPal',
  demoToday: '2026-11-25',
  dataNote: '虚构演示数据 · 不含真实患者信息',

  /* 目录：类别顺序即指标页与一图秀的分组顺序（两页同源） */
  catalog: {
    categories: [
      { id: 'polyp', name: '结直肠息肉负荷（分部位）', note: '按部位分别记，不合并成"息肉总数"' },
      { id: 'duodenum', name: '上消化道与甲状腺', note: '十二指肠与甲状腺各走各的线' },
      { id: 'pouch', name: '术后储袋功能', note: '只对做过手术的档案出现' },
      { id: 'general', name: '一般指标', note: '与息肉负荷无关的常规记录' }
    ],
    metrics: [
      { code: 'colonCount', name: '结肠息肉枚数', cat: 'polyp', unit: '枚', dec: 0, kind: 'count' },
      { code: 'rectumCount', name: '直肠息肉枚数', cat: 'polyp', unit: '枚', dec: 0, kind: 'count' },
      { code: 'colonMax', name: '结肠最大息肉径', cat: 'polyp', unit: 'mm', dec: 1, kind: 'size' },
      { code: 'rectumMax', name: '直肠最大息肉径', cat: 'polyp', unit: 'mm', dec: 1, kind: 'size' },
      { code: 'duodCount', name: '十二指肠息肉枚数', cat: 'duodenum', unit: '枚', dec: 0, kind: 'count' },
      { code: 'duodMax', name: '十二指肠最大息肉径', cat: 'duodenum', unit: 'mm', dec: 1, kind: 'size' },
      { code: 'thyroidMax', name: '甲状腺结节最大径', cat: 'duodenum', unit: 'mm', dec: 1, kind: 'size' },
      { code: 'dayBm', name: '白天排便次数', cat: 'pouch', unit: '次/日', dec: 1, kind: 'count' },
      { code: 'nightBm', name: '夜间排便次数', cat: 'pouch', unit: '次/夜', dec: 1, kind: 'count' },
      { code: 'pouchitisN', name: '近 12 月储袋炎事件', cat: 'pouch', unit: '次', dec: 0, kind: 'count' },
      { code: 'hemoglobin', name: '血红蛋白', cat: 'general', unit: 'g/L', dec: 0, kind: 'lab' }
    ]
  },

  profiles: [
    {
      id: 'A',
      label: '档案 A',
      labelLong: '档案 A · 刚确诊（记录少）',
      ageText: '32 岁',
      sexText: '女',
      dxDate: '2026-09-18',
      dxBasis: '基因检测报告 APC 致病变异（报告原文照抄）',
      geneText: 'APC c.XXX（虚构占位，演示用）',
      familyHistoryText: '无家族史（新发变异待遗传咨询确认）',
      surgerySummary: '尚未手术',
      nextVisit: { date: '2026-12-10', dept: '遗传咨询 / 消化内科联合门诊' },
      surgeryIds: [],
      /* 结肠镜记录：按部位分列，不合并总数 */
      colonoscopies: [
        {
          id: 'A-cs-2026-09',
          date: '2026-09-18',
          org: '演示医院 · 消化内镜中心',
          colon: { count: 180, maxMm: 12, removed: 6, note: '全结肠布满，退镜所见（报告原文摘录）' },
          rectum: { count: 40, maxMm: 8, removed: 2, note: '直肠下段亦有分布' },
          prepText: '肠道准备 Boston 6 分',
          pathologyText: '管状腺瘤为主，部分伴低级别上皮内瘤变（报告原文）',
          reportText: '距肛门 12 cm 见环周密集息肉，最大约 12 mm（报告原文摘录）',
          sourceLabel: '内镜报告原件（本机文件）'
        }
      ],
      /* 上消化道内镜 */
      upperGi: [],
      thyroidUs: [],
      pouchFollowups: [],
      surgeries: [],
      relatives: [
        { id: 'A-r1', relation: '弟弟', ageText: '28 岁', suggestedStartAgeText: '本次门诊记录：建议从 10~12 岁起已过、应尽快评估（原文照抄）', tested: 'no', resultStatus: 'unknown', remindAt: '2026-12-10', remindText: '门诊时把"弟弟未检测"这件事问一句' },
        { id: 'A-r2', relation: '女儿', ageText: '6 岁', suggestedStartAgeText: '门诊记录：未成年，按医生给的起始年龄安排（原文照抄）', tested: 'no', resultStatus: 'unknown', remindAt: '2026-12-10', remindText: '门诊时确认未成年亲属的随访安排' }
      ],
      questions: [
        { id: 'A-q1', text: '我这种分布，下一次肠镜大概什么时候？' },
        { id: 'A-q2', text: '弟弟和女儿的检测该怎么安排？' }
      ]
    },
    {
      id: 'B',
      label: '档案 B',
      labelLong: '档案 B · 长期随访 + 术后（记录多）',
      ageText: '41 岁',
      sexText: '男',
      dxDate: '2013-05-20',
      dxBasis: '家族史 + 肠镜 + APC 基因检测（报告原文照抄）',
      geneText: 'APC c.YYY（虚构占位，演示用）',
      familyHistoryText: '父亲 45 岁确诊结肠癌（家族史记录）',
      surgerySummary: '2015 年 IRA → 2021 年改 IPAA（有术式变更史）',
      nextVisit: { date: '2026-12-18', dept: '结直肠外科 · 储袋随访门诊' },
      surgeryIds: ['B-sx-2015', 'B-sx-2021'],
      colonoscopies: [
        {
          id: 'B-cs-2014-02',
          date: '2014-02-11',
          org: '演示医院 · 消化内镜中心',
          colon: { count: 420, maxMm: 18, removed: 12, note: '全结肠密集分布（报告原文摘录）' },
          rectum: { count: 60, maxMm: 11, removed: 4, note: '直肠受累（报告原文摘录）' },
          prepText: '肠道准备 Boston 5 分',
          pathologyText: '管状绒毛状腺瘤，局灶高级别上皮内瘤变（报告原文）',
          reportText: '升结肠见 18 mm 亚蒂息肉（报告原文摘录）',
          sourceLabel: '内镜报告原件（本机文件）'
        },
        {
          id: 'B-cs-2015-06',
          date: '2015-06-03',
          org: '演示医院 · 消化内镜中心',
          colon: { count: 500, maxMm: 22, removed: 5, note: '术前评估（报告原文摘录）' },
          rectum: { count: 75, maxMm: 14, removed: 0, note: '直肠受累（报告原文摘录）' },
          prepText: '肠道准备 Boston 7 分',
          pathologyText: '管状腺瘤伴低级别上皮内瘤变（报告原文）',
          reportText: '降结肠见 22 mm 分叶状息肉（报告原文摘录）',
          sourceLabel: '内镜报告原件（本机文件）'
        },
        {
          id: 'B-cs-2017-03',
          date: '2017-03-15',
          org: '演示医院 · 消化内镜中心',
          colon: { count: 0, maxMm: 0, removed: 3, note: 'IRA 术后，查残留直肠（报告原文摘录）' },
          rectum: { count: 9, maxMm: 6, removed: 3, note: '残留直肠 9 枚（报告原文摘录）' },
          prepText: '肠道准备 Boston 8 分',
          pathologyText: '管状腺瘤（报告原文）',
          reportText: '吻合口上方残留直肠见 9 枚息肉（报告原文摘录）',
          sourceLabel: '内镜报告原件（本机文件）'
        },
        {
          id: 'B-cs-2021-04',
          date: '2021-04-08',
          org: '演示医院 · 消化内镜中心',
          colon: { count: 0, maxMm: 0, removed: 0, note: '改 IPAA 术前评估（报告原文摘录）' },
          rectum: { count: 26, maxMm: 9, removed: 0, note: '残留直肠 26 枚、最大 9 mm（报告原文摘录）' },
          prepText: '肠道准备 Boston 7 分',
          pathologyText: '管状腺瘤，局灶高级别上皮内瘤变（报告原文）',
          reportText: '残留直肠息肉增多（报告原文摘录）',
          sourceLabel: '内镜报告原件（本机文件）'
        },
        {
          id: 'B-cs-2024-05',
          date: '2024-05-21',
          org: '演示医院 · 消化内镜中心',
          colon: { count: 0, maxMm: 0, removed: 0, note: 'IPAA 术后储袋镜（报告原文摘录）' },
          rectum: { count: 0, maxMm: 0, removed: 0, note: '储袋黏膜未见明确息肉（报告原文摘录）' },
          prepText: '肠道准备 Boston 8 分',
          pathologyText: '储袋黏膜慢性炎（报告原文）',
          reportText: '储袋内未见息肉，吻合口通畅（报告原文摘录）',
          sourceLabel: '内镜报告原件（本机文件）'
        }
      ],
      upperGi: [
        {
          id: 'B-egd-2016-08',
          date: '2016-08-09',
          org: '演示医院 · 消化内镜中心',
          spigelmanText: 'Spigelman II 期（报告原文照抄）',
          duod: { count: 8, maxMm: 6 },
          ampullaText: '壶腹部未见异常（报告原文）',
          reportText: '十二指肠降段见数枚腺瘤（报告原文摘录）',
          sourceLabel: '内镜报告原件（本机文件）'
        },
        {
          id: 'B-egd-2020-11',
          date: '2020-11-17',
          org: '演示医院 · 消化内镜中心',
          spigelmanText: 'Spigelman III 期（报告原文照抄）',
          duod: { count: 14, maxMm: 11 },
          ampullaText: '壶腹部见 6 mm 腺瘤样改变（报告原文）',
          reportText: '十二指肠降段多发腺瘤，最大约 11 mm（报告原文摘录）',
          sourceLabel: '内镜报告原件（本机文件）'
        },
        {
          id: 'B-egd-2023-09',
          date: '2023-09-26',
          org: '演示医院 · 消化内镜中心',
          spigelmanText: 'Spigelman III 期（报告原文照抄）',
          duod: { count: 11, maxMm: 9 },
          ampullaText: '壶腹部腺瘤样改变 <10 mm（报告原文）',
          reportText: '十二指肠降段腺瘤较前相仿（报告原文摘录）',
          sourceLabel: '内镜报告原件（本机文件）'
        }
      ],
      thyroidUs: [
        { id: 'B-us-2019-12', date: '2019-12-03', org: '演示医院 · 超声科', noduleMaxMm: 7, reportText: '右叶结节 7 mm，低回声（报告原文摘录）', sourceLabel: '超声报告原件（本机文件）' },
        { id: 'B-us-2022-06', date: '2022-06-14', org: '演示医院 · 超声科', noduleMaxMm: 9, reportText: '右叶结节 9 mm，边界清（报告原文摘录）', sourceLabel: '超声报告原件（本机文件）' },
        { id: 'B-us-2025-08', date: '2025-08-19', org: '演示医院 · 超声科', noduleMaxMm: 10, reportText: '右叶结节 10 mm，建议临床评估（报告原文摘录）', sourceLabel: '超声报告原件（本机文件）' }
      ],
      /* 术式与变更史：变更后旧记录保留，用 supersededBy 指向新术式，不覆盖 */
      surgeries: [
        {
          id: 'B-sx-2015',
          date: '2015-06-18',
          type: 'IRA',
          typeText: '结肠切除 + 回肠-直肠吻合（IRA）',
          org: '演示医院 · 结直肠外科',
          note: '保留直肠，术后继续监测残留直肠（病历原文摘录）',
          supersededBy: 'B-sx-2021',
          supersededAt: '2021-05-06',
          supersedeReasonText: '残留直肠息肉增多并经门诊讨论后改术式（病历原文摘录）'
        },
        {
          id: 'B-sx-2021',
          date: '2021-05-06',
          type: 'IPAA',
          typeText: '全直肠结肠切除 + 回肠储袋-肛管吻合（IPAA）',
          org: '演示医院 · 结直肠外科',
          note: '二期完成，储袋为 J 型（病历原文摘录）',
          supersedes: 'B-sx-2015'
        }
      ],
      /* 储袋随访：日/夜排便次数、夜间漏、储袋炎事件都是自述 + 门诊记录 */
      pouchFollowups: [
        { id: 'B-pf-2021-09', date: '2021-09-14', dayBm: 9.5, nightBm: 2.5, leak: 'occasional', pouchitisN: 0, padUse: 'yes', sourceLabel: '门诊随访记录（患者自述）' },
        { id: 'B-pf-2022-03', date: '2022-03-08', dayBm: 8, nightBm: 2, leak: 'occasional', pouchitisN: 1, padUse: 'yes', sourceLabel: '门诊随访记录（患者自述）' },
        { id: 'B-pf-2022-11', date: '2022-11-22', dayBm: 7.5, nightBm: 1.5, leak: 'rare', pouchitisN: 1, padUse: 'no', sourceLabel: '门诊随访记录（患者自述）' },
        { id: 'B-pf-2023-09', date: '2023-09-26', dayBm: 7, nightBm: 1, leak: 'rare', pouchitisN: 2, padUse: 'no', sourceLabel: '门诊随访记录（患者自述）' },
        { id: 'B-pf-2024-05', date: '2024-05-21', dayBm: 6.5, nightBm: 1, leak: 'none', pouchitisN: 1, padUse: 'no', sourceLabel: '门诊随访记录（患者自述）' },
        { id: 'B-pf-2025-08', date: '2025-08-19', dayBm: 6, nightBm: 1, leak: 'none', pouchitisN: 0, padUse: 'no', sourceLabel: '门诊随访记录（患者自述）' }
      ],
      relatives: [
        { id: 'B-r1', relation: '儿子', ageText: '14 岁', suggestedStartAgeText: '门诊记录：按家族致病变异已知的家系安排检测（原文照抄）', tested: 'yes', resultStatus: 'negative', remindAt: '2027-06', remindText: '按门诊给的间隔复查' },
        { id: 'B-r2', relation: '妹妹', ageText: '38 岁', suggestedStartAgeText: '门诊记录：成年亲属可做预测性检测（原文照抄）', tested: 'no', resultStatus: 'unknown', remindAt: '2026-12-18', remindText: '下次门诊确认她是否已安排检测' },
        { id: 'B-r3', relation: '侄子', ageText: '9 岁', suggestedStartAgeText: '门诊记录：未成年，起始年龄听医生的（原文照抄）', tested: 'unknown', resultStatus: 'unknown', remindAt: '2027-01', remindText: '提醒：这条只是"到点提醒"，不代表该不该查' }
      ],
      questions: [
        { id: 'B-q1', text: '储袋炎这半年发过两次，要不要在门诊提一下？' },
        { id: 'B-q2', text: '甲状腺结节从 7 mm 到 10 mm，下一次超声什么时候？' }
      ]
    }
  ],

  /* 一图秀的事件泳道（只标"发生过什么"，不改曲线） */
  events: {
    A: [
      { id: 'A-e1', date: '2026-09-18', kind: 'colonoscopy', label: '结肠镜（首次）' },
      { id: 'A-e2', date: '2026-09-18', kind: 'gene', label: '基因报告' }
    ],
    B: [
      { id: 'B-e1', date: '2014-02-11', kind: 'colonoscopy', label: '结肠镜' },
      { id: 'B-e2', date: '2015-06-03', kind: 'colonoscopy', label: '术前肠镜' },
      { id: 'B-e3', date: '2015-06-18', kind: 'surgery', label: 'IRA 手术' },
      { id: 'B-e4', date: '2016-08-09', kind: 'upper', label: '上消化道内镜' },
      { id: 'B-e5', date: '2017-03-15', kind: 'colonoscopy', label: '残留直肠镜' },
      { id: 'B-e6', date: '2019-12-03', kind: 'thyroid', label: '甲状腺超声' },
      { id: 'B-e7', date: '2020-11-17', kind: 'upper', label: '上消化道内镜' },
      { id: 'B-e8', date: '2021-04-08', kind: 'colonoscopy', label: '改术前评估' },
      { id: 'B-e9', date: '2021-05-06', kind: 'surgery', label: 'IPAA 手术（术式变更）' },
      { id: 'B-e10', date: '2022-06-14', kind: 'thyroid', label: '甲状腺超声' },
      { id: 'B-e11', date: '2023-09-26', kind: 'upper', label: '上消化道内镜' },
      { id: 'B-e12', date: '2024-05-21', kind: 'colonoscopy', label: '储袋镜' },
      { id: 'B-e13', date: '2025-08-19', kind: 'thyroid', label: '甲状腺超声' }
    ]
  },

  /* 观察记录（指标卡的原始数据；由记录派生，不重复存结论） */
  observations: {
    A: [
      { code: 'colonCount', date: '2026-09-18', value: 180, sourceLabel: '内镜报告原件', method: '白光结肠镜', lab: '演示医院' },
      { code: 'rectumCount', date: '2026-09-18', value: 40, sourceLabel: '内镜报告原件', method: '白光结肠镜', lab: '演示医院' },
      { code: 'colonMax', date: '2026-09-18', value: 12, sourceLabel: '内镜报告原件', method: '白光结肠镜', lab: '演示医院' },
      { code: 'rectumMax', date: '2026-09-18', value: 8, sourceLabel: '内镜报告原件', method: '白光结肠镜', lab: '演示医院' },
      { code: 'hemoglobin', date: '2026-09-18', value: 108, sourceLabel: '术前化验单', method: '静脉血', lab: '演示医院' }
    ],
    B: [
      { code: 'colonCount', date: '2014-02-11', value: 420, sourceLabel: '内镜报告原件', method: '白光结肠镜', lab: '演示医院' },
      { code: 'colonCount', date: '2015-06-03', value: 500, sourceLabel: '内镜报告原件', method: '白光结肠镜', lab: '演示医院' },
      { code: 'rectumCount', date: '2014-02-11', value: 60, sourceLabel: '内镜报告原件', method: '白光结肠镜', lab: '演示医院' },
      { code: 'rectumCount', date: '2015-06-03', value: 75, sourceLabel: '内镜报告原件', method: '白光结肠镜', lab: '演示医院' },
      { code: 'rectumCount', date: '2017-03-15', value: 9, sourceLabel: '内镜报告原件', method: '残留直肠镜', lab: '演示医院' },
      { code: 'rectumCount', date: '2021-04-08', value: 26, sourceLabel: '内镜报告原件', method: '残留直肠镜', lab: '演示医院' },
      { code: 'colonMax', date: '2014-02-11', value: 18, sourceLabel: '内镜报告原件', method: '白光结肠镜', lab: '演示医院' },
      { code: 'colonMax', date: '2015-06-03', value: 22, sourceLabel: '内镜报告原件', method: '白光结肠镜', lab: '演示医院' },
      { code: 'rectumMax', date: '2014-02-11', value: 11, sourceLabel: '内镜报告原件', method: '白光结肠镜', lab: '演示医院' },
      { code: 'rectumMax', date: '2015-06-03', value: 14, sourceLabel: '内镜报告原件', method: '白光结肠镜', lab: '演示医院' },
      { code: 'rectumMax', date: '2021-04-08', value: 9, sourceLabel: '内镜报告原件', method: '残留直肠镜', lab: '演示医院' },
      { code: 'duodCount', date: '2016-08-09', value: 8, sourceLabel: '内镜报告原件', method: '侧视镜', lab: '演示医院' },
      { code: 'duodCount', date: '2020-11-17', value: 14, sourceLabel: '内镜报告原件', method: '侧视镜', lab: '演示医院' },
      { code: 'duodCount', date: '2023-09-26', value: 11, sourceLabel: '内镜报告原件', method: '侧视镜', lab: '演示医院' },
      { code: 'duodMax', date: '2016-08-09', value: 6, sourceLabel: '内镜报告原件', method: '侧视镜', lab: '演示医院' },
      { code: 'duodMax', date: '2020-11-17', value: 11, sourceLabel: '内镜报告原件', method: '侧视镜', lab: '演示医院' },
      { code: 'duodMax', date: '2023-09-26', value: 9, sourceLabel: '内镜报告原件', method: '侧视镜', lab: '演示医院' },
      { code: 'thyroidMax', date: '2019-12-03', value: 7, sourceLabel: '超声报告原件', method: '颈部超声', lab: '演示医院' },
      { code: 'thyroidMax', date: '2022-06-14', value: 9, sourceLabel: '超声报告原件', method: '颈部超声', lab: '演示医院' },
      { code: 'thyroidMax', date: '2025-08-19', value: 10, sourceLabel: '超声报告原件', method: '颈部超声', lab: '演示医院' },
      { code: 'dayBm', date: '2021-09-14', value: 9.5, sourceLabel: '门诊随访记录', method: '患者自述', lab: '演示医院' },
      { code: 'dayBm', date: '2022-03-08', value: 8, sourceLabel: '门诊随访记录', method: '患者自述', lab: '演示医院' },
      { code: 'dayBm', date: '2022-11-22', value: 7.5, sourceLabel: '门诊随访记录', method: '患者自述', lab: '演示医院' },
      { code: 'dayBm', date: '2023-09-26', value: 7, sourceLabel: '门诊随访记录', method: '患者自述', lab: '演示医院' },
      { code: 'dayBm', date: '2024-05-21', value: 6.5, sourceLabel: '门诊随访记录', method: '患者自述', lab: '演示医院' },
      { code: 'dayBm', date: '2025-08-19', value: 6, sourceLabel: '门诊随访记录', method: '患者自述', lab: '演示医院' },
      { code: 'nightBm', date: '2021-09-14', value: 2.5, sourceLabel: '门诊随访记录', method: '患者自述', lab: '演示医院' },
      { code: 'nightBm', date: '2022-03-08', value: 2, sourceLabel: '门诊随访记录', method: '患者自述', lab: '演示医院' },
      { code: 'nightBm', date: '2022-11-22', value: 1.5, sourceLabel: '门诊随访记录', method: '患者自述', lab: '演示医院' },
      { code: 'nightBm', date: '2023-09-26', value: 1, sourceLabel: '门诊随访记录', method: '患者自述', lab: '演示医院' },
      { code: 'nightBm', date: '2024-05-21', value: 1, sourceLabel: '门诊随访记录', method: '患者自述', lab: '演示医院' },
      { code: 'nightBm', date: '2025-08-19', value: 1, sourceLabel: '门诊随访记录', method: '患者自述', lab: '演示医院' },
      { code: 'pouchitisN', date: '2022-03-08', value: 1, sourceLabel: '门诊随访记录', method: '患者自述', lab: '演示医院' },
      { code: 'pouchitisN', date: '2022-11-22', value: 1, sourceLabel: '门诊随访记录', method: '患者自述', lab: '演示医院' },
      { code: 'pouchitisN', date: '2023-09-26', value: 2, sourceLabel: '门诊随访记录', method: '患者自述', lab: '演示医院' },
      { code: 'pouchitisN', date: '2024-05-21', value: 1, sourceLabel: '门诊随访记录', method: '患者自述', lab: '演示医院' },
      { code: 'pouchitisN', date: '2025-08-19', value: 0, sourceLabel: '门诊随访记录', method: '患者自述', lab: '演示医院' },
      { code: 'hemoglobin', date: '2014-02-11', value: 96, sourceLabel: '化验单', method: '静脉血', lab: '演示医院' },
      { code: 'hemoglobin', date: '2021-09-14', value: 121, sourceLabel: '化验单', method: '静脉血', lab: '演示医院' },
      { code: 'hemoglobin', date: '2025-08-19', value: 128, sourceLabel: '化验单', method: '静脉血', lab: '演示医院' }
    ]
  },

  /* 夜间漏的档位说明（记录用词，不是分级判断） */
  leakLabels: { none: '无', rare: '偶尔', occasional: '间断有', frequent: '经常' },

  /* 待问清单的模板（家长/患者自己写，可删；本台不生成建议） */
  questionHints: [
    '下一次肠镜/储袋镜大概什么时候？',
    '报告里那个数字是什么意思？',
    '家里还有谁需要安排检测？怎么安排？',
    '现在这种情况，我需要提前准备什么材料？'
  ]
};
