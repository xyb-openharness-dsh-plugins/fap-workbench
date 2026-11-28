/* 35 号 · 家族性腺瘤性息肉病（FAP）临床试验粗筛纯函数（小息宝 FapPal · 仅展示层计算）
 * 红线约束：
 *   1. 判据只来自快照真实字段（title/conditions/studyType/overallStatus/hasChinaSite/healthyVolunteers）；未结构化项标 '?' 不进已对照分母；
 *   2. 可对照项不足 2 条不出百分数（pct = null，归入「需补充信息」）；
 *   3. 待确认（'?'）按 0 符合计，不进已对照分母；
 *   4. 受试人群红线：健康人群 / 预防性疫苗试验一律判「硬性条件不满足」（pct: 0）；
 *   5. 符合度 pct 只在展示层计算，不写判读列、不称"入选资格"；
 *   6. 登记状态一律标注「未核实，以官方登记页与主诊医生为准 · 快照 2026-11-28」。
 */
;(function (global) {
  'use strict'

  var RELEVANT = /familial\s+adenomatous\s+polyposis|\bfap\b|\bafap\b|\bapc\b\s+(germline|mutation|variant|associated|polyposis)|spigelman|duodenal\s+(polyposis|adenoma)|desmoid|\berapa\b|eflornithine|\bdfmo\b|sulindac|celecoxib|nirogacestat|ipaa|ileal\s+pouch|hepatoblastoma|cribriform[-\s]?morular|家族性腺瘤性息肉病|腺瘤性息肉病|硬纤维瘤|十二指肠腺瘤|回肠储袋/i

  function items(facts, prefs) {
    var out = []
    var title = String((facts && (facts.fullTitle || facts.title)) || '')
    var conds = Array.isArray(facts && facts.conditions) ? facts.conditions.join(' / ') : String((facts && facts.conditions) || '')
    var haystack = title + ' ' + conds
    var rawType = String((facts && (facts.rawStudyType || facts.studyType)) || '')
    var status = String((facts && (facts.overallStatus || facts.status)) || '')
    var hasChina = Boolean(facts && facts.hasChinaSite)
    var prefType = prefs && prefs.type ? String(prefs.type) : 'all'
    var prefRegion = prefs && prefs.region ? String(prefs.region) : 'all'
    var prefSubtype = prefs && prefs.subtype ? String(prefs.subtype) : 'all'

    /* ① 疾病相关性（硬性条件） */
    var relOk = Boolean(facts && facts.isFapSpecific) || RELEVANT.test(haystack)
    out.push({
      state: relOk ? '✓' : '✕',
      label: '与本台疾病相关（家族性腺瘤性息肉病 FAP：APC 相关息肉病、十二指肠 Spigelman 监测、储袋或硬纤维瘤）',
      hard: true,
      got: '题目「' + (title.length > 48 ? title.slice(0, 48) + '…' : title) + '」',
      req: '登记题目或适应症字段包含 Familial Adenomatous Polyposis / FAP / APC / Spigelman / Desmoid / Duodenal Adenoma 相关词条'
    })

    /* ①b 受试人群红线：健康人群 / 预防性疫苗试验不是 FAP 患者研究 */
    var healthyPop = Boolean(facts && facts.healthyVolunteers) ||
      /healthy\s+(volunteer|participant|female|male|adult|child|subject|women|men)s?|健康(人群|志愿者|受试者)/i.test(haystack + ' ' + title)
    var prophVaccine = /vaccin|疫苗/i.test(haystack + ' ' + title) &&
      /immunogenicity|prophylactic|preventive|phase\s*1\s*healthy|免疫原性|预防性/i.test(haystack + ' ' + title) &&
      !/therapeutic|treatment of|polyposis|\bfap\b|治疗性|家族性腺瘤性息肉病/i.test(title)
    if (healthyPop || prophVaccine) {
      out.push({
        state: '✕',
        label: '受试人群为家族性腺瘤性息肉病（FAP）患者或家系携带者（非健康人群 / 预防性疫苗试验）',
        hard: true,
        got: '题目/入排字段提示：接受健康志愿者或属于预防性疫苗研究',
        req: '本台只对照家族性腺瘤性息肉病（FAP）患者化学预防、内镜监测、硬纤维瘤或家系自然史研究；健康人群或预防性疫苗试验不适用已确诊患者'
      })
    }

    /* ② 研究类型偏好 */
    if (prefType !== 'all') {
      var wantInterv = prefType === 'interventional'
      var isInterv = /INTERVENTIONAL|干预|介入/i.test(rawType)
      var isObs = /OBSERVATIONAL|观察/i.test(rawType)
      var typeKnown = isInterv || isObs
      out.push({
        state: !typeKnown ? '?' : ((wantInterv && isInterv) || (!wantInterv && isObs) ? '✓' : '✕'),
        label: '研究类型与偏好一致',
        hard: false,
        got: rawType ? '快照字段 studyType：「' + rawType + '」' : '快照未填 studyType（待核原登记页）',
        req: '建档偏好：' + (wantInterv ? '干预性研究（INTERVENTIONAL）' : '观察性研究（OBSERVATIONAL）')
      })
    } else if (rawType) {
      out.push({
        state: /INTERVENTIONAL|OBSERVATIONAL|干预|观察/i.test(rawType) ? '✓' : '?',
        label: '已登记明确研究类型',
        hard: false,
        got: '快照字段 studyType：「' + rawType + '」',
        req: '登记库具备明确研究类型字段'
      })
    }

    /* ③ 地区/中国中心偏好 */
    if (prefRegion === 'china') {
      out.push({
        state: hasChina ? '✓' : '✕',
        label: '登记信息含中国/港澳台研究中心',
        hard: false,
        got: hasChina ? '快照地区字段含中国/港澳台中心（待核实地开组状态）' : '快照地区字段未见中国中心',
        req: '建档偏好：优先查看含中国/港澳台中心的登记研究'
      })
    }

    /* ④ FAP 关注方向偏好 */
    if (prefSubtype === 'fap_chemoprev_polyp') {
      var mChem = /erapa|rapamycin|eflornithine|\bdfmo\b|sulindac|celecoxib|chemoprevention|polyp\s+burden|化学预防|息肉负荷/i.test(haystack)
      out.push({
        state: mChem ? '✓' : '?',
        label: '登记词条涉及结直肠/十二指肠分部位息肉负荷化学预防研究（eRAPA / DFMO / NSAID）',
        hard: false,
        got: mChem ? '标题/适应症含 eRAPA / DFMO / Sulindac / 分部位息肉负荷化学预防词条' : '快照摘要未结构化标注化学预防要求，标为待确认',
        req: '档案关注延缓结直肠或十二指肠息肉负荷进展研究，以方案原文为准'
      })
    } else if (prefSubtype === 'fap_duodenal_spigelman') {
      var mDuod = /duodenal|spigelman|ampulla|ampullary|cold\s+snare|十二指肠|壶腹/i.test(haystack)
      out.push({
        state: mDuod ? '✓' : '?',
        label: '登记词条涉及十二指肠/壶腹部腺瘤与 Spigelman II–IV 期侧视镜随访或内镜处理研究',
        hard: false,
        got: mDuod ? '标题/适应症含 Duodenal / Spigelman / Ampullary 相关词条' : '快照摘要未结构化标注十二指肠 Spigelman 要求，标为待确认',
        req: '档案关注胃十二指肠镜 Spigelman 分期监测与内镜微创管理研究'
      })
    } else if (prefSubtype === 'fap_desmoid_pouch') {
      var mDes = /desmoid|fibromatosis|nirogacestat|ipaa|ira\b|pouch|pouchitis|硬纤维瘤|回肠储袋|储袋炎/i.test(haystack)
      out.push({
        state: mDes ? '✓' : '?',
        label: '登记词条涉及 FAP 相关腹腔/腹壁硬纤维瘤（Desmoid）或 IRA/IPAA 术后储袋功能随访研究',
        hard: false,
        got: mDes ? '标题/适应症含 Desmoid / Nirogacestat / IPAA / Pouch 相关词条' : '快照摘要未结构化标注硬纤维瘤或储袋队列要求，标为待确认',
        req: '档案关注术后腹腔硬纤维瘤靶向研究或回肠储袋长期随访研究'
      })
    } else if (prefSubtype === 'fap_pediatric_family_registry') {
      var mPed = /pediatric|adolescent|hepatoblastoma|chrpe|thyroid|natural\s+history|registry|family|cascade|青少年|儿童|肝母细胞瘤|家系|自然史/i.test(haystack)
      out.push({
        state: mPed ? '✓' : '?',
        label: '登记词条涉及儿童青少年起筛、肝母细胞瘤/甲状腺/CHRPE 肠外筛查或家系自然史登记队列',
        hard: false,
        got: mPed ? '标题/适应症含儿童青少年、肝母细胞瘤/甲状腺筛查或家系自然史词条' : '快照摘要未结构化标注青少年或家系队列要求，标为待确认',
        req: '档案关注儿童青少年 APC 携带者早期筛查与家系级联登记研究'
      })
    }

    /* ⑤ 招募状态（硬口径：登记状态未核实，始终标待确认 '?' 不进分母） */
    out.push({
      state: '?',
      label: '当前招募与入排资格（待核官方登记页）',
      hard: false,
      got: '快照登记状态：' + (status || '未知') + '（登记状态一律未核实，条目无法结构化替代入排审核，标为待确认，需核方案原文 · 快照 2026-11-28）',
      req: '实时在招且符合年龄、APC 基因分型、Spigelman 分期或术后状态要求——以 ClinicalTrials.gov 官方登记页与主诊医师核实为准'
    })

    return out
  }

  function score(itemListOrFacts, prefs) {
    var list = Array.isArray(itemListOrFacts) ? itemListOrFacts : items(itemListOrFacts || {}, prefs || {})
    var hardFail = list.some(function (i) { return i.hard && i.state === '✕' })
    var comparable = list.filter(function (i) { return i.state !== '?' })
    var unknown = list.filter(function (i) { return i.state === '?' }).length
    if (hardFail) {
      var failReason = '未满足硬性条件（疾病相关性或受试人群为家族性腺瘤性息肉病患者）；仅作粗筛参考，登记状态未核实 · 快照 2026-11-28'
      return {
        items: list,
        pct: 0,
        ok: 0,
        matched: 0,
        m: comparable.length,
        checked: comparable.length,
        unknown: unknown,
        tier: '硬性条件不满足',
        reason: failReason,
        note: failReason
      }
    }
    if (comparable.length < 2) {
      var okLow = comparable.filter(function (i) { return i.state === '✓' }).length
      var lowReason = '可对照项不足 2 条，暂不出粗筛百分数；待确认项按 0 符合计，需核方案原文 · 快照 2026-11-28'
      return {
        items: list,
        pct: null,
        ok: okLow,
        matched: okLow,
        m: comparable.length,
        checked: comparable.length,
        unknown: unknown,
        tier: '需补充信息',
        reason: lowReason,
        note: lowReason
      }
    }
    var ok = comparable.filter(function (i) { return i.state === '✓' }).length
    var pct = Math.round((ok / comparable.length) * 100)
    var okReason = '粗筛符合度仅反映已对照字段命中比例，不是入组资格，也不代表效果；登记状态未核实 · 快照 2026-11-28'
    return {
      items: list,
      pct: pct,
      ok: ok,
      matched: ok,
      m: comparable.length,
      checked: comparable.length,
      unknown: unknown,
      tier: tierOf(pct),
      reason: okReason,
      note: okReason
    }
  }

  function tierOf(pct) {
    if (pct == null) return '需补充信息'
    if (pct >= 75) return '字段都对得上'
    if (pct >= 40) return '部分对得上'
    if (pct >= 1) return '需补充信息'
    return '硬性条件不满足'
  }

  function tierLabel(pct) {
    if (pct == null) return '需补充信息（可对照不足 2 条）'
    if (pct >= 75) return '高 · 字段都对得上'
    if (pct >= 40) return '中 · 部分对得上'
    if (pct >= 1) return '低 · 少数对得上'
    return '硬性条件不满足'
  }

  var api = {
    items: items,
    score: score,
    tier: tierOf,
    tierLabel: tierLabel,
    RELEVANT: RELEVANT
  }

  global.TRIAL_MATCH = api
  global.FapTrialMatch = api
})(typeof window !== 'undefined' ? window : globalThis)
