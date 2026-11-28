/* 家族性腺瘤性息肉病（FAP）· 疾病概要数据（window.DISEASE_PRIMER）
 *
 * 规范：docs/36-DISEASE-PRIMER.md（四段固定、顺序不变）+ research/PRIMER-DRAFT.md（内容底稿）
 * 唯一源约定：本文件自持四段，id 固定 definition / evidence / landscape / trend；
 *              README 的「## 疾病概要」四段与本文件同源（人工同步，标题一致）。
 * 引用：S 编号见 research/SOURCES-LEDGER.md。未取得原件的一律写「未取得原件，据二次来源」。
 * 边界：整篇属第 ② 层（解释）。不写推荐、不写优劣、不生成针对个人的判断。
 *
 * 演示数据说明：本文件里没有患者数据，只有公开信息整理；链接点击后才会离开本页。
 */
window.DISEASE_PRIMER = {
  brand: '小息宝 FapPal',
  name: '家族性腺瘤性息肉病',
  en: 'Familial Adenomatous Polyposis（FAP；OMIM 175100 / ORPHA:733）',
  updated: '2026-11-28',
  sections: [
    /* ---------------------------------------------------------------- ① 定义 */
    {
      id: 'definition',
      title: '定义',
      intro:
        '家族性腺瘤性息肉病（FAP）是一种常染色体显性遗传的肠道息肉病综合征，以结直肠内出现大量腺瘤性息肉为核心表现；' +
        '未经干预时，结直肠癌的终生风险接近 100%，且发病年龄明显早于一般人群。',
      points: [
        '遗传学：经典型 FAP 与 APC 基因（5q21–22 区域）的胚系致病变异相关。约 20%–30% 的患者没有家族史，属于新发变异——「家里没人得过」并不能排除这个病；同一家族内不同成员的息肉数量与起病年龄也可以差别很大。',
        '分型：按现行写法分为经典型 FAP（结直肠腺瘤通常 ≥100 枚）与衰减型 FAP（AFAP，腺瘤数通常 <100 枚、起病更晚、以右半结肠为主）。旧文献中的「Gardner 综合征」「Turcot 综合征」现在一般视为同一疾病的不同表现组合。',
        '需要区分：MUTYH 相关息肉病（MAP）表型相近，但遗传方式为常染色体隐性，靠基因检测区分；两者对亲属的意义不同。',
        '结肠外表现：胃底腺息肉与胃腺瘤、十二指肠/壶腹部腺瘤、先天性视网膜色素上皮肥大（CHRPE）、骨瘤与牙齿异常、表皮样囊肿、硬纤维瘤；甲状腺癌（多为 cribriform-morular 型）与儿童期肝母细胞瘤也被列为相关风险。',
        '十二指肠腺瘤在 FAP 人群中几乎普遍存在，并被单独用 Spigelman 分期描述（0–IV，按息肉数、最大径、组织学、异型增生四项各 1–3 分）——分期是医生按内镜与病理给出的一行结论，本台只照抄报告原文。',
        '分类口径：国内《第二批罕见病目录》（国卫医政发〔2023〕26 号）收录，序号 27；《86 个罕见病病种诊疗指南（2025 年版）》中为第 27 章，目录载起始页 P155。'
      ],
      sources: [
        {
          org: '国家卫生健康委等 6 部门',
          doc: '关于公布第二批罕见病目录的通知（国卫医政发〔2023〕26 号）',
          version: '2023-09-18；FAP 序号 27（清单经转载表互证）',
          original: true,
          kind: 'fulltext',
          url: 'https://www.gov.cn/zhengce/zhengceku/202309/content_6905273.htm',
          page: '不适用'
        },
        {
          org: '国家卫生健康委办公厅',
          doc: '《86 个罕见病病种诊疗指南（2025 年版）》第 27 章',
          version: '2025-07-10；目录载起始页 P155，下一章 P160',
          original: false,
          secondaryUrl: 'https://www.pumch.cn/detail/42283.html',
          note: '官方 PDF 已下载（HTTP 200，15,611,195 字节），本机无 PDF 文本层解析器，正文未逐页核对；章号与起始页据官方目录页',
          page: 'P155–P159（据目录页）'
        },
        {
          org: 'GeneReviews（NCBI Bookshelf）',
          doc: 'APC-Associated Polyposis Conditions（NBK1345）',
          version: '持续更新（未记具体修订日）',
          original: true,
          kind: 'fulltext',
          url: 'https://www.ncbi.nlm.nih.gov/books/NBK1345/',
          page: '不适用'
        },
        {
          org: 'Mayo Clinic',
          doc: '家族性腺瘤性息肉病 · 症状与病因（中文科普页）',
          version: '2026-11-25 采集',
          original: true,
          kind: 'fulltext',
          url: 'https://www.mayoclinic.org/zh-hans/diseases-conditions/familial-adenomatous-polyposis/symptoms-causes/syc-20372443',
          page: '不适用'
        }
      ]
    },

    /* ------------------------------------------------- ② 医学资料规范和指南情况 */
    {
      id: 'evidence',
      title: '医学资料规范和指南情况',
      intro:
        '本表只说明「哪份文件存在、版本是什么、本台有没有拿到原件」。未取得原件的行只写它覆盖什么，不引用条文。',
      table: {
        head: ['机构', '文件', '版本 / 年份', '原件', '本台的用途'],
        rows: [
          [
            '国家卫生健康委等 6 部门',
            '《第二批罕见病目录》（国卫医政发〔2023〕26 号）',
            '2023-09-18 公布；FAP 序号 27',
            {
              text: '已取得：政府网通知正文',
              kind: 'fulltext',
              url: 'https://www.gov.cn/zhengce/zhengceku/202309/content_6905273.htm',
              note: '目录清单本体是附件；序号 27 经三处转载表互证'
            },
            '只作范围参照：病种名 + 目录序号'
          ],
          [
            '国家卫生健康委办公厅',
            '《86 个罕见病病种诊疗指南（2025 年版）》',
            '2025-07-10 印发；第 27 章，目录载起始页 P155',
            {
              text: '未取得原件，据二次来源 ↗',
              original: false,
              secondaryUrl: 'https://www.pumch.cn/detail/42283.html',
              note: '官方 PDF 已下载（HTTP 200，15.6 MB），正文未解析；只核对到目录页（第 27 章 P155–P159）'
            },
            '章号与起始页；术语口径的范围参照，不复制条文'
          ],
          [
            'NCCN',
            'Genetic/Familial High-Risk Assessment: Colorectal, Endometrial, Esophageal, and Gastric',
            'V1.2026（2026-06-16 发布）；上一版 V1.2025（2025-06-13）',
            {
              text: '未取得原件，据二次来源 ↗',
              original: false,
              secondaryUrl: 'https://inheritedcancer.net/nlf20262',
              note: '临床版全文需在 NCCN 官网注册后取得；版本号与发布日期据二次来源，未逐页核对'
            },
            '说明「监测与手术选项在指南体系中被分节列出」这一事实'
          ],
          [
            'GeneReviews（NCBI Bookshelf）',
            'APC-Associated Polyposis Conditions（NBK1345）',
            '持续更新',
            {
              text: '已取得：Spigelman 评分表页',
              kind: 'fulltext',
              url: 'https://www.ncbi.nlm.nih.gov/books/NBK1345/',
              note: '只读评分表页；正文章节未逐页读'
            },
            '十二指肠分期的结构与取值规则'
          ],
          [
            'ASGE（美国消化内镜学会）',
            'Guideline on the role of endoscopy in familial adenomatous polyposis syndromes',
            '2020',
            {
              text: '已取得：分期—监测间隔表（PDF 片段）',
              kind: 'pdf',
              url: 'https://www.asge.org/docs/default-source/default-document-library/american-society-for-gastrointestinal-endoscopy-guideline-on-the-role-of-endoscopy-in-familial-adenomatous-polyposis-syndromes-2020-gieee9654681d27683997ebff000074820c.pdf?sfvrsn=ab13c5d_2'
            },
            '「分期 0–IV 对应不同监测间隔」这一事实'
          ],
          [
            '中文期刊（转录页）',
            '《早期结直肠癌全程管理指南（2025 版）》推荐意见 28',
            '2025',
            {
              text: '未取得原件，据二次来源 ↗',
              original: false,
              secondaryUrl: 'https://www.liangyihui.net/doc/160666',
              note: '期刊全文未取得；只读转录页片段，条文措辞以原件为准'
            },
            '说明国内 2025 年指南文本中「存在该条推荐意见」'
          ],
          [
            '中文期刊（镜像 PDF）',
            '《中国结直肠癌筛查与早诊早治指南（2020，北京）》',
            '2020',
            {
              text: '未取得官方原件，据二次来源 ↗',
              original: false,
              secondaryUrl: 'https://documents.thermofisher.com/TFS-Assets/CORP/Reference-Materials/hc-refer-china-guideline-for-the-screening-early-detection-and-early-treatment-of-colorectal-cancer-2020-beijing-zh.pdf',
              note: '第三方镜像 PDF 片段；非官方发布渠道'
            },
            '说明国内文件对 FAP 家系有起筛年龄与间隔表述'
          ]
        ]
      },
      sources: [
        {
          org: '国家卫生健康委办公厅',
          doc: '《86 个罕见病病种诊疗指南（2025 年版）》第 27 章',
          version: '2025-07-10',
          original: false,
          secondaryUrl: 'https://www.pumch.cn/detail/42283.html',
          note: 'PDF 已下载但正文未解析；发布事实与编写主体据协和新闻页',
          page: 'P155–P159（据目录页）'
        },
        {
          org: 'Orphanet',
          doc: 'Familial adenomatous polyposis（ORPHA:733）',
          version: '页面更新日期未核',
          original: false,
          secondaryUrl: 'https://www.genturis.eu/l=eng/thematic-disease-groups/lynch-syndrome-and-polyposis/polyposis-syndromes.html',
          note: 'orpha.net 反爬拦截（返回空正文），编码 ORPHA:733 由病种导航页交叉核对'
        }
      ]
    },

    /* ------------------------------------------------------ ③ 目前治疗全景概要 */
    {
      id: 'landscape',
      title: '目前治疗全景概要',
      intro:
        '本段按病期样阶段与线序分组（未手术监测期 → 预防性手术 → 术后随访 → 结肠外监测），每组只写「这是哪一类手段、用在哪一段」。' +
        '不写具体剂量、疗程、手术指征，也不比较哪一类更好。',
      points: [
        '排列口径：本段按病期与线序排列——同一条线上先内镜监测、再预防性手术、再术后随访；具体适用性由医生判断。',
        '以上是文献与指南里列出的手段，按病期与线序排列，不代表任何一项适合你。选哪一个，这一句需要问你的医生。'
      ],
      groups: [
        {
          label: '3.1 未手术期：内镜监测与内镜下处理',
          points: [
            '结肠镜监测（手段类别）：按间隔复查结肠镜、记录腺瘤数量与大小，是这一期的核心手段类别。',
            '内镜下息肉切除（手段类别）：对可处理的内镜病灶做切除或取样，属于内镜治疗类别。',
            '上消化道内镜（手段类别）：食管胃十二指肠镜（含侧视镜看壶腹部），属于监测类别。'
          ]
        },
        {
          label: '3.2 预防性手术（结肠 / 直肠）',
          points: [
            '结肠切除 + 回肠-直肠吻合（IRA，手段类别）：保留直肠的一类术式。',
            '全直肠结肠切除 + 回肠储袋-肛管吻合（IPAA，手段类别）：切除直肠并用回肠储袋重建的一类术式。',
            '术式与时机属于医生判断：本台只记录「做过哪一类、什么时候做的」，不比较两类术式。'
          ]
        },
        {
          label: '3.3 术后：储袋与残留直肠的随访',
          points: [
            '储袋/残留直肠内镜随访（手段类别）：术后仍需按医嘱复查的监测类别。',
            '储袋相关事件的记录与处理（类别）：储袋炎等事件在文献中被作为长期随访议题记录；处理属医生判断。',
            '排便功能相关的支持（类别）：饮食与对症支持作为类别存在，具体方案不在本段展开。'
          ]
        },
        {
          label: '3.4 上消化道 / 十二指肠',
          points: [
            '按 Spigelman 分期决定监测间隔（类别）：分期体系存在，间隔由医生按分期与壶腹部情况判断。',
            '十二指肠病灶的内镜处理（类别）：内镜下切除或减瘤作为类别存在。',
            '十二指肠手术（类别）：作为手段类别存在，本段不做指征判断。'
          ]
        },
        {
          label: '3.5 结肠外表现',
          points: [
            '甲状腺超声监测（类别）：FAP 人群中甲状腺癌风险升高，超声被列为监测类别。',
            '硬纤维瘤的影像随访（类别）：腹部硬纤维瘤的影像随访作为类别存在。',
            '其他结肠外病灶的对应处理（类别）：骨瘤、牙齿异常、CHRPE 等按专科处理，属类别层面。'
          ]
        },
        {
          label: '3.6 药物治疗（类别层面）',
          points: [
            '非甾体抗炎类药物（类别）：文献中作为「减少息肉数量」的研究方向被记录；本台不写品种、剂量、疗程，也不写它能否替代手术或监测。'
          ]
        },
        {
          label: '3.7 遗传咨询与家族筛查',
          points: [
            '遗传咨询（类别）：作为独立服务类别存在，包含家系成员的风险沟通与检测安排。',
            '家系成员的预测性检测（类别）：在家族致病变异已知时，对成年亲属的检测作为类别存在；具体安排由遗传咨询与医生完成。'
          ]
        }
      ],
      sources: [
        {
          org: '国家卫生健康委',
          doc: '《86 个罕见病病种诊疗指南（2025 年版）》第 27 章',
          version: '2025-07-10',
          original: false,
          secondaryUrl: 'https://www.pumch.cn/detail/42283.html',
          note: '未取得原件；本段只写手段类别，不引用条文',
          page: '页码待核（目录载起始页 P155）'
        },
        {
          org: 'NCCN',
          doc: 'Genetic/Familial High-Risk Assessment: Colorectal, Endometrial, Esophageal, and Gastric',
          version: 'V1.2026',
          original: false,
          secondaryUrl: 'https://inheritedcancer.net/nlf20262',
          note: '临床版需注册；本台未取得该版原件，只记录版本与分节结构'
        },
        {
          org: 'ASGE',
          doc: 'Guideline on the role of endoscopy in familial adenomatous polyposis syndromes',
          version: '2020',
          original: true,
          kind: 'pdf',
          url: 'https://www.asge.org/docs/default-source/default-document-library/american-society-for-gastrointestinal-endoscopy-guideline-on-the-role-of-endoscopy-in-familial-adenomatous-polyposis-syndromes-2020-gieee9654681d27683997ebff000074820c.pdf?sfvrsn=ab13c5d_2'
        },
        {
          org: '世界华人消化杂志',
          doc: '家族性腺瘤性息肉病的外科治疗进展',
          version: '2019;27(4)',
          original: true,
          kind: 'fulltext',
          url: 'https://www.wjgnet.com/1009-3079/full/v27/i4/252.htm'
        }
      ]
    },

    /* ------------------------------------------------------------- ④ 发展趋势 */
    {
      id: 'trend',
      title: '发展趋势',
      intro: '本段只写已发生的事实，每条带日期或版本号。不写展望、不写推荐、不写优劣比较。',
      points: [
        '目录体系更新：2023-09-18，国家卫生健康委等 6 部门公布《第二批罕见病目录》（国卫医政发〔2023〕26 号），新增 86 种，家族性腺瘤性息肉病为序号 27；与 2018-05-11 公布的第一批 121 种合计 207 种。',
        '国内指南结构：2025-07-10，国家卫生健康委办公厅印发《86 个罕见病病种诊疗指南（2025 年版）》，FAP 单列第 27 章，目录载起始页 P155、下一章 P160；该批指南由北京协和医院与中国罕见病联盟牵头组织编写。',
        '国际指南版本更替：NCCN 的 Genetic/Familial High-Risk Assessment 系列 V1.2025 于 2025-06-13 发布，V1.2026 于 2026-06-16 发布；V1.2026 起指南名称增列「Esophageal」并新增遗传性食管癌章节（版本与日期据二次来源）。',
        '在研登记的规模与阶段分布：截至 2026-11-25，ClinicalTrials.gov 以病种「familial adenomatous polyposis」检索到登记 100 条，其中干预性研究 69 条；按登记阶段计：I 期 11 条、II 期 25 条、III 期 12 条、IV 期 4 条（同库计数口径，为历史累计登记数，不等于在研或在招）。',
        '分类体系更新：cribriform-morular 甲状腺癌（CMTC）在 2022 年 WHO 甲状腺肿瘤分类中由「乳头状癌的一个变异型」改为独立肿瘤类型，旧称 cribriform-morular variant of papillary thyroid carcinoma 不再作为推荐写法。',
        '国内指南文本增补：2025 年发布的《早期结直肠癌全程管理指南（2025 版）》中，推荐意见 28 针对「FAP 伴发早期结直肠癌」给出了手术方式表述（该条推荐意见在 2025 年版文本中存在；原件未取得，据转录页）。'
      ],
      sources: [
        {
          org: '国家卫生健康委等 6 部门',
          doc: '关于公布第二批罕见病目录的通知',
          version: '2023-09-18',
          original: true,
          kind: 'fulltext',
          url: 'https://www.gov.cn/zhengce/zhengceku/202309/content_6905273.htm'
        },
        {
          org: '国家卫生健康委办公厅',
          doc: '《86 个罕见病病种诊疗指南（2025 年版）》第 27 章',
          version: '2025-07-10',
          original: false,
          secondaryUrl: 'https://www.pumch.cn/detail/42283.html',
          note: 'PDF 已下载但正文未解析；章号与起始页据官方目录页',
          page: 'P155–P159（据目录页）'
        },
        {
          org: 'NCCN / ICARE Newsletter',
          doc: 'NCCN Guidelines Update: Genetic/Familial High-Risk Assessment（V1.2026）',
          version: 'Fall 2026',
          original: false,
          secondaryUrl: 'https://inheritedcancer.net/nlf20262',
          note: '二次来源记录版本号与发布日期；NCCN 临床版需注册'
        },
        {
          org: 'ClinicalTrials.gov',
          doc: 'API v2 检索快照：condition = familial adenomatous polyposis',
          version: '2026-11-25',
          original: true,
          kind: 'registry',
          url: 'https://clinicaltrials.gov/api/v2/studies?query.cond=familial%20adenomatous%20polyposis&countTotal=true&pageSize=1&fields=NCTId',
          note: '自采快照 2026-11-25；总计 100 / 干预性 69；阶段 I 11 · II 25 · III 12 · IV 4；历史累计登记口径，不等于在研或在招'
        },
        {
          org: 'PMC12150397',
          doc: 'Challenges in Diagnosing Cribriform Morular Thyroid Carcinoma',
          version: '2025',
          original: true,
          kind: 'fulltext',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12150397'
        },
        {
          org: '中文期刊（转录页）',
          doc: '《早期结直肠癌全程管理指南（2025 版）》推荐意见 28',
          version: '2025',
          original: false,
          secondaryUrl: 'https://www.liangyihui.net/doc/160666',
          note: '期刊全文未取得；据转录页片段'
        }
      ]
    }
  ]
};
