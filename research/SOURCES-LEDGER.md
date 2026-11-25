# 来源账本（S 编号 → 标题 / 机构 / URL / 取得日期 / 是否原件）

> 用途：本仓所有医学与用户研究结论的**唯一引用出处**。`docs/USER-RESEARCH.md`、`docs/BRIEF.md`、
> `docs/SCENARIOS.md`、`docs/DIFF-MATRIX.md`、`research/PRIMER-DRAFT.md` 只写 S 编号，不重复贴 URL。
>
> 三条记账规则（与 `docs/36-DISEASE-PRIMER.md` §2.4、`docs/21-RESEARCH-PLAYBOOK.md` §3 一致）：
> 1. **原件 = 我实际打开读到了正文**（HTML 正文、PDF 正文、登记库接口返回的结构化结果都算）。只看到检索摘要、只看到目录页、下载中断、只看到别处的引用，一律写「未取得原件」。
> 2. **自采快照算一手**：直接从 ClinicalTrials.gov 接口拉下来的计数记 `原件（自采快照）`，写明检索式与检索日期。
> 3. 页码只写**能核对到的**；核对不到写「页码待核」，**不许编**。
>
> 采集日期统一为 **2026-11-25**（Asia/Shanghai），除单条另注。
> 本仓病种：家族性腺瘤性息肉病（Familial adenomatous polyposis，FAP）。

## 0. 分级口径

| 层 | 含义 | 本仓用法 |
|---|---|---|
| L1 官方目录 / 指南 / 登记库 | 国家卫健委目录与诊疗指南、NCCN 等指南体系、ClinicalTrials.gov | 只用于**范围参照**：病种名、目录序号、章号、起始页、指南版本与发布日期、登记条数 |
| L2 综述 / 同行评议研究 | GeneReviews、ASGE/ESGE 类指南、队列与外科综述 | 用于事实陈述（分期体系、监测间隔的存在性、术后功能区间），不转述处置 |
| L3 病友组织 / 患者服务站点 | 面向患者的科普站点、注册库科普页 | 只作**线索**与语言素材；组织自述不等于核验 |
| L4 媒体 / 公众叙述 | 新闻与转载 | 只作线索，不作流行病学依据 |
| L5 论坛线索 | 病友群、贴吧、社媒匿名贴 | **本轮未采集**（见 §3 G-08），不作任何比例推断 |

## 1. 账本

| S | 标题 / 文件 | 机构或作者 | URL | 取得日期 | 是否原件 | 层 | 本台用途 | 局限 |
|---|---|---|---|---|---|---|---|---|
| S01 | 《关于公布第二批罕见病目录的通知》（国卫医政发〔2023〕26 号，成文 2023-09-18） | 国家卫生健康委、科技部、工信部、国家药监局、国家中医药局、中央军委后勤保障部 | https://www.gov.cn/zhengce/zhengceku/202309/content_6905273.htm | 2026-11-25 | **原件**（通知正文、发文机关、成文日期均已读；附件 .doc 未逐条展开） | L1 | 病种范围参照：目录体系与发文信息 | **目录清单本体是附件**；FAP = 序号 27 由 S02 交叉核对，未在附件原件内逐条定位 |
| S02 | 《第二批罕见病目录》86 条全表（媒体/机构转载页，含「27 家族性腺瘤性息肉病 / Familial adenomatous polyposis」） | 新浪财经转载、北海康成转载、维基百科模板页（三处互证） | https://finance.sina.cn/stock/med/2023-09-20/detail-imznkrru2605928.d.html?vt=4 | 2026-11-25 | **原件（二次转载）** | L4 | 交叉核对「序号 27 = 家族性腺瘤性息肉病」 | 转载表可能与附件原文有个别用字差异；本台只取序号与病种名 |
| S03 | 《86 个罕见病病种诊疗指南（2025 年版）》官方 PDF（目录页：「27. 家族性腺瘤性息肉病 …… 155」，下一章「28. 进行性骨化性纤维发育不良 …… 160」） | 国家卫生健康委办公厅 | https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2/files/86%E4%B8%AA%E7%BD%95%E8%A7%81%E7%97%85%E7%97%85%E7%A7%8D%E8%AF%8A%E7%96%97%E6%8C%87%E5%8D%97%EF%BC%882025%E5%B9%B4%E7%89%88%EF%BC%89-20250709181724664.pdf | 2026-11-25 | **未取得正文**（PDF 已下载成功：HTTP 200、15,611,195 字节；本机无 PDF 文本层解析器，**正文未逐页核对**，只读到官方目录页片段） | L1 | 章号（第 27 章）与起始页（P155–P159）的唯一依据 | 引用第 27 章的任何表述一律标「未取得原件，据二次来源」；页码只写目录载起始页 |
| S04 | 新闻《国家卫生健康委发布我国第二批罕见病诊疗指南，86 种罕见病规范化诊疗有据可依》（2025-07-11） | 北京协和医院 | https://www.pumch.cn/detail/42283.html | 2026-11-25 | **原件**（页面正文已读） | L1 | 2025-07-10 印发、覆盖第二批 86 病种、编写与审校主体（协和 + 中国罕见病联盟） | 医院宣传稿，不含病种条文 |
| S05 | NCCN Guidelines · Genetic/Familial High-Risk Assessment: Colorectal, Endometrial, Esophageal, and Gastric — **V1.2026（2026-06-16 发布）**；上一版 **V1.2025（2025-06-13 发布）** | National Comprehensive Cancer Network | https://inheritedcancer.net/nlf20262 （版本与发布日期据 ICARE Newsletter Fall 2026） | 2026-11-25 | **未取得原件**（临床版全文需在 NCCN 官网注册后取得；本台只有二次来源记录的版本号与发布日期） | L1 | 指南版本更替事实；「FAP 监测与手术选项存在」这一范围参照 | 不得引用其条文；不得把二次来源的摘要写成「NCCN 要求你…」 |
| S06 | 《早期结直肠癌全程管理指南（2025 版）》推荐意见 28（FAP 伴早期 CRC 的手术方式表述） | 中文指南（期刊版）；转录页：良医汇 | https://www.liangyihui.net/doc/160666 | 2026-11-25 | **未取得原件**（期刊全文未取得；只读转录页正文片段） | L2 | 说明「国内 2025 年指南文本中存在该条推荐意见」这一事实 | 条文措辞以原件为准；本台不复制条文、不据此给处置 |
| S07 | 《中国结直肠癌筛查与早诊早治指南（2020，北京）》（FAP/AFAP 起筛年龄与间隔表述） | 国家癌症中心中国结直肠癌筛查与早诊早治指南制定专家组 | https://documents.thermofisher.com/TFS-Assets/CORP/Reference-Materials/hc-refer-china-guideline-for-the-screening-early-detection-and-early-treatment-of-colorectal-cancer-2020-beijing-zh.pdf | 2026-11-25 | **未取得官方原件**（第三方镜像 PDF 片段） | L2 | 「国内指南对 FAP 家系有起筛年龄与间隔表述」这一事实 | 镜像件非官方发布渠道；不引用具体数字作为本台规则 |
| S08 | 《中国早期结直肠癌筛查及内镜诊治指南（2014 年）》相关段落（10~12 岁起肠镜、25~30 岁起结肠外筛查的表述） | 中华医学会消化内镜学分会等（期刊 PDF 片段） | https://file.medtrib.cn/pdf/1227e955-ec0f-49db-b93e-9550dc72ec8f/%E4%B8%AD%E5%9B%BD%E6%97%A9%E6%9C%9F%E7%BB%93%E7%9B%B4%E8%82%A0%E7%99%8C%E7%AD%9B%E6%9F%A5%E5%8F%8A%E5%86%85%E9%95%9C%E8%AF%8A%E6%B2%BB%E6%8C%87%E5%8D%97.pdf | 2026-11-25 | **未取得原件**（检索返回的 PDF 文本片段） | L2 | 说明「结肠外筛查起始年龄在中文指南里有表述」 | 2014 年版，已被后续文件部分覆盖；不据它写规则 |
| S09 | GeneReviews · APC-Associated Polyposis Conditions（含 Spigelman 评分表：息肉数 / 最大径 / 组织学 / 异型增生 各 1–3 分） | Jasperson KW 等；NCBI Bookshelf NBK1345 | https://www.ncbi.nlm.nih.gov/books/NBK1345/ | 2026-11-25 | **原件（部分）**（评分表页 NBK1345/table/fap.T.spigelman_scoring_system_for_duode 已读；正文章节未逐页读） | L2 | 十二指肠分期体系的**结构**（四项各 1–3 分）与「分期决定监测间隔」这一事实 | 只读表页；不转述管理建议 |
| S10 | American Society for Gastrointestinal Endoscopy guideline on the role of endoscopy in familial adenomatous polyposis syndromes（2020） | ASGE Standards of Practice Committee | https://www.asge.org/docs/default-source/default-document-library/american-society-for-gastrointestinal-endoscopy-guideline-on-the-role-of-endoscopy-in-familial-adenomatous-polyposis-syndromes-2020-gieee9654681d27683997ebff000074820c.pdf?sfvrsn=ab13c5d_2 | 2026-11-25 | **原件（PDF 片段）**（Spigelman 分期与监测间隔表已读） | L2 | 「分期 0–IV 对应不同监测间隔」这一事实；十二指肠腺瘤在 FAP 中几乎普遍存在 | 摘要层；不复制推荐条目 |
| S11 | Orphanet 病种页 · Familial adenomatous polyposis（ORPHA:733） | Orphanet | https://www.orpha.net/en/disease/detail/733 | 2026-11-25 | **未取得原件**（页面被反爬保护拦截，返回空正文；ORPHA:733 由 S12 病种导航页交叉） | L2 | 编码口径（ORPHA:733）与「罕见肠道息肉病综合征」的定义层表述 | 未读到 Orphanet 正文；定义表述改用 S09/S13 与国内指南体系 |
| S12 | Polyposis syndromes 病种导航页（列 FAP = ORPHA:733 / OMIM:175100；MAP = ORPHA:247798；AFAP = ORPHA:220460） | ERN GENTURIS | https://www.genturis.eu/l=eng/thematic-disease-groups/lynch-syndrome-and-polyposis/polyposis-syndromes.html | 2026-11-25 | **原件**（页面正文已读） | L2 | ORPHA 编码交叉核对；息肉病综合征之间的并列关系 | 导航页，非病种综述 |
| S13 | Pouchitis is a common complication in patients with FAP following IPAA（n=113；22.1% 发生储袋炎；急性 72% / 慢性 28%） | Mayo Clinic（单中心回顾队列，1992–2015） | https://mayoclinic.elsevierpure.com/en/publications/pouchitis-is-a-common-complication-in-patients-with-familialadeno | 2026-11-25 | **原件（摘要层）** | L2 | 「FAP 术后储袋炎是有记录的长期事件」；发生率区间（文献间 5.5%–22.1%） | 单中心、摘要层；**不写成中国发生率** |
| S14 | Determinants of pouch-related symptoms … patients with adenomatous polyposis undergoing ileoanal pouch surgery | PMC7544178 | https://pmc.ncbi.nlm.nih.gov/articles/PMC7544178 | 2026-11-25 | **原件**（正文片段已读） | L2 | 储袋相关症状的**记录维度**：排便次数、里急后重、夜间漏粪、储袋炎；FAP 储袋炎 11%–14.3% | 单中心；症状维度用于结构设计，不用于判定 |
| S15 | 术后储袋功能的长期随访数据（中位排便 6 次/日、至少 1 次夜间排便、白天失禁 18% / 夜间 29%；Öresland 评分含日/夜排便次数、失禁、护垫） | Gastroenterology & Hepatology 2023 综述 + Colorectal Disease 2010 队列 | https://www.gastroenterologyandhepatology.net/archives/january-2023/fecal-incontinence-and-defecatory-disorders-in-patients-with-ileal-pouch-anal-anastomosis | 2026-11-25 | **原件（综述正文片段）** | L2 | 「储袋功能要按日/夜排便次数、夜间漏、护垫使用分列记录」的结构依据 | 综述汇总；队列以 UC 为主，FAP 数据单列时已标注 |
| S16 | 甲状腺：cribriform-morular 甲状腺癌（CMTC）与 FAP 的关联（FAP 人群中甲状腺癌患病率 1%–2% 至 12%；ACG/ASCRS 建议年度甲状腺超声） | PMC12150397（2025 病例与综述）、PMC8142744 | https://pmc.ncbi.nlm.nih.gov/articles/PMC12150397 | 2026-11-25 | **原件（正文片段）** | L2 | 「甲状腺超声是 FAP 结肠外监测的一条线」；结节在 FAP 中影像特征常不典型 | 文献口径不一（1%–12%）；本台不写「你该多久做一次」 |
| S17 | 家族性腺瘤性息肉病的外科治疗进展（综述） | 世界华人消化杂志 2019;27(4) | https://www.wjgnet.com/1009-3079/full/v27/i4/252.htm | 2026-11-25 | **原件（摘要与正文片段）** | L2 | 「预防性手术的时机与术式选择是长期议题」这一事实；IRA / IPAA 两类术式的存在性 | 2019 年综述；不转述指征 |
| S18 | 家族性腺瘤性息肉病（FAP）患者科普页（分型、结肠外表现、随访部位清单） | 患者服务站点（Gruppo San Donato 中文页） | https://international.grupposandonato.com/zh/conditions/jiazuxing-xianliuxing-xiroubing-fap | 2026-11-25 | **原件（页面正文）** | L3 | 「随访涉及结肠直肠、胃十二指肠、甲状腺、硬纤维瘤等部位」的清单线索 | 机构自述；分型表述与 S09/S19 有措辞差异，以 L1/L2 为准 |
| S19 | ClinicalTrials.gov API v2 检索快照（condition = "familial adenomatous polyposis"；2026-11-25；`countTotal=true`） | ClinicalTrials.gov（美国 NLM） | https://clinicaltrials.gov/api/v2/studies?query.cond=familial%20adenomatous%20polyposis&countTotal=true&pageSize=1&fields=NCTId | 2026-11-25 | **原件（自采快照）** | L1 | 在研登记规模与阶段分布：总计 **100** 条；干预性 **69**；I 期 **11** / II 期 **25** / III 期 **12** / IV 期 **4** | 历史累计登记口径，不等于在研或在招；未做中国平台（ChiCTR / 药物临床试验登记平台）检索 |
| S20 | 梅奥诊所中文科普页《家族性腺瘤性息肉病 · 症状与病因》 | Mayo Clinic | https://www.mayoclinic.org/zh-hans/diseases-conditions/familial-adenomatous-polyposis/symptoms-causes/syc-20372443 | 2026-11-25 | **原件（页面正文已读）** | L3 | 公众解释口径（约 1/10,000；20% 无家族史；50% 子女遗传概率） | 美国机构口径；**不作中国流行病学依据** |

## 2. 计数

- 账本条目：**20**（S01–S20）。
- 「原件 = 是」：**13** 条（S01、S02、S04、S09(部分)、S10(片段)、S12、S13(摘要)、S14、S15、S16、S17、S18、S19、S20）。
  - 其中**官方一手**（L1 且为文件本身）：**2** 条 —— S01（政府网通知正文）、S19（登记库自采快照）。
  - 其余「已读但非官方一手」：S02（转载）、S04（医院新闻）、S09/S10/S13/S14/S15/S16/S17（文献）、S12（导航页）、S18/S20（患者服务站点/医院科普）。
- 未取得原件：**7** 条 —— S03（PDF 已下载但正文未解析）、S05（NCCN 需注册）、S06、S07、S08、S11（Orphanet 反爬）。
- 13 + 7 = 20，与条目总数一致。
- 本轮**没有任何**真实访谈、临床审核或患者资格核验记录（见 `docs/USER-RESEARCH.md` §0）。

## 3. 未取得原件 / 需人工复核清单

| 编号 | 缺什么 | 影响 | 下一步 |
|---|---|---|---|
| G-01 | 《86 个罕见病病种诊疗指南（2025 年版）》第 27 章正文（S03） | 只能引用章号与目录载起始页 P155–P159；正文任何表述不得当作已知 | 给本机装 PDF 文本层工具（或换一台能解析的机器）后抽 P155–P159 只核「病种名 + 治疗类别列举」两处 |
| G-02 | NCCN V1.2026 临床版全文（S05） | 版本号与发布日（2026-06-16）只有二次来源 | 注册 NCCN 账号后点开 guidelines-detail 核一次版本号；未核前写「据二次来源」 |
| G-03 | Orphanet ORPHA:733 正文（S11） | 定义层只能靠 GeneReviews/导航页与国内文件体系 | 换网络或人工浏览器打开 orpha.net 复核编码与概述 |
| G-04 | 中国 FAP 专病共识 / 国内多中心队列 | 无法给出中国患者的息肉负荷分布、术式构成、储袋炎比例 | 检索中华医学会系列与 CNKI；未取得前不写任何中国比例 |
| G-05 | 《早期结直肠癌全程管理指南（2025 版）》原件（S06） | 只能写「存在推荐意见 28」这一事实 | 期刊订阅或作者索取；拿到前不引用条文措辞 |
| G-06 | 中国临床试验登记平台（ChiCTR / 药物临床试验登记与信息公示平台）检索结果 | 「在研登记」只覆盖 ClinicalTrials.gov 口径 | 人工按病种检索并记检索式与日期；未做前趋势段注明平台 |
| G-07 | 家族筛查的真实运行方式（谁通知、谁随访、失败点） | 「家族筛查矩阵」的结构来自指南文本，**没有真实流程证据** | 需 2–3 次访谈（遗传咨询门诊/病友组织）才能验证；在此之前标记为假设 |
| G-08 | 病友论坛 / 社媒匿名叙述（L5） | 缺少「患者原话」层证据 | 本轮不采集（无授权与伦理路径）；需要时走知情同意的小样本访谈 |
| G-09 | 国内 FAP 病友组织名录与在营状态 | 无法确认国内组织服务范围 | 通过 CORD/病痛挑战基金会核实；未核前只写「未取得」 |

## 4. 禁止用法（引用纪律）

- 不得把 S18/S20（患者服务站点 / 医院科普）写成「指南规定」或「研究证明」。
- 不得用 S19 的登记条数推断「新药快上市」「疗效可期」——登记条数只说明**登记过**。
- 不得把 S13–S16（多为单中心/综述、且部分以 UC 队列为主）的发生率直接写成「FAP 患者会…」；中文表述必须带样本与文献限定。
- 不得把 S03/S05/S06/S07/S08 的**存在性**升级为**条文引用**：本台没有这些指南的原件正文，只把它们当范围参照。
- 不得跨病种外推：MAP（MUTYH）、AFAP、Lynch 综合征与经典型 FAP 的遗传方式与监测逻辑不同（S12 已列并列关系），**不能把它们的结论搬到 FAP**。
