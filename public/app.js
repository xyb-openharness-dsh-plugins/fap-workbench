/* 小息宝 FapPal · 家族性腺瘤性息肉病（Familial Adenomatous Polyposis，FAP · 罕见病 R3 #27）患者与家长/家系工作台前端核心
 * 严格遵守：
 *  1. 仅使用 style.css / primer.css / page-view.css 已定义类（未定义 CSS 类 = 0）；
 *  2. 9 大随访指标分组（26 项指标）+ 3D 翻转卡 + 5 刻度一图秀（padR=168 右侧非重叠末端标签 + 3 泳道 + 离散散点 chartMode:'dots' 不连线）；
 *  3. 分部位息肉负荷（结肠/直肠/十二指肠绝不合并总数）、IRA/IPAA 术式变更可追溯与储袋排便日志、胃十二指肠 Spigelman 原文照抄、硬纤维瘤/肝母细胞瘤/甲状腺/CHRPE 肠外轨及家系筛查矩阵（只提醒不裁决）；
 *  4. 顶部与底部 add-treatment 按钮 + <dialog> 落库 SQLite；
 *  5. 临床试验走 window.TRIAL_MATCH；私密记录走三出口隔离。
 */
;(function () {
  'use strict'

  var APP_INFO = { version: '__VERSION_DISPLAY__', build: '__BUILD_DATE__' }
  var THEMES = ['healing-paper', 'clinical-sage', 'dawn-clarity', 'night-paper']

  var NAV_ITEMS = [
    { key: 'dashboard', label: '看板', sub: '分部位息肉负荷与多系统随访', subs: [{ key: 'overview', label: '分部位全景总览' }, { key: 'alerts', label: '家系提醒与复诊准备' }] },
    { key: 'metrics', label: '指标', sub: '9大分组与3D翻转卡', subs: [{ key: 'cards', label: '9组指标卡（点击翻转）' }, { key: 'table', label: '全部测量明细' }] },
    { key: 'timeline', label: '一图秀', sub: '多指标趋势与离散散点', subs: [{ key: 'chart', label: '多指标一图秀' }, { key: 'discrete', label: '离散分级轨（Spigelman/负荷/硬纤维瘤）' }] },
    { key: 'treatment', label: '肠镜/手术与储袋', sub: '分部位负荷·IRA/IPAA与储袋', subs: [{ key: 'regimen_plan', label: 'IRA/IPAA术式变更与内镜历程' }, { key: 'colonoscopy_polyp', label: '结肠/直肠分部位肠镜台账' }, { key: 'pouch_function', label: '术后储袋功能与排便日志' }, { key: 'genetic_profile', label: 'APC基因与基因型-表型原话' }] },
    { key: 'care', label: '十二指肠/肠外与家系', sub: 'Spigelman·硬纤维瘤与家系矩阵', subs: [{ key: 'upper_gi_spigelman', label: '胃十二指肠镜与Spigelman分期原文' }, { key: 'desmoid_extraintestinal', label: '硬纤维瘤/肝母细胞瘤/甲状腺/CHRPE' }, { key: 'family_matrix', label: '家系筛查矩阵（只提醒不裁决）' }, { key: 'growth_nutrition', label: '青少年生长发育与贫血铁代谢' }] },
    { key: 'trials', label: '临床研究', sub: 'FAP 精准粗筛', subs: [{ key: 'match', label: '临床研究粗筛对照' }, { key: 'saved', label: '已收藏待问' }] },
    { key: 'records', label: '资料与报告', sub: '基因/内镜/MRI/解析', subs: [{ key: 'docs', label: '报告与原件' }, { key: 'meds', label: '照处方抄录药物' }, { key: 'hospitals', label: '就诊医院与MDT' }, { key: 'import', label: '本机文本抽取' }] },
    { key: 'visits', label: '复诊与私密', sub: '待问清单与私密区', subs: [{ key: 'prep', label: '复诊准备与待问清单' }, { key: 'feelings', label: '私密感受（三出口隔离）' }] }
  ]

  var state = {
    profileId: 'profile-a',
    page: 'dashboard',
    sub: {
      dashboard: 'overview',
      metrics: 'cards',
      timeline: 'chart',
      treatment: 'regimen_plan',
      care: 'upper_gi_spigelman',
      trials: 'match',
      records: 'docs',
      visits: 'prep'
    },
    sel: ['COLON_POLYP_COUNT', 'RECTUM_POLYP_COUNT', 'SPIGELMAN_DUODENAL_STAGE_GRADE', 'COLORECTAL_POLYP_BURDEN_GRADE'],
    range: 'all',
    showEpisodes: true,
    pinnedPoint: null,
    flipped: {},
    themeIdx: 0,
    largeFont: false,
    trialPrefs: { type: 'all', region: 'all', subtype: 'all', keyword: '' },
    trialRecords: null,
    trialSnapshotTotal: 6,
    lastImportCandidates: []
  }

  function $(sel, root) { return (root || document).querySelector(sel) }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)) }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;')
  }

  function data() { return window.DEMO_DATA || { TODAY: '2026-11-28', METRIC_DEFS: [], METRIC_GROUPS: [], TRIAL_SAMPLES: [], profiles: [] } }

  function currentProfile() {
    var ps = data().profiles || []
    for (var i = 0; i < ps.length; i++) if (ps[i].id === state.profileId) return ps[i]
    return ps[0] || { id: 'empty', name: '未建档', labs: [], surgeries: [] }
  }

  function metricDefs() { return data().METRIC_DEFS || [] }
  function metricGroups() { return data().METRIC_GROUPS || [] }
  function defOf(key) {
    var ds = metricDefs()
    for (var i = 0; i < ds.length; i++) if (ds[i].key === key) return ds[i]
    return null
  }

  function filterPublicRecords(rows) {
    return (Array.isArray(rows) ? rows : []).filter(function (r) { return r && !r.private && !r.is_private })
  }

  function countPrivateRecords(prof) {
    if (!prof) return 0
    var buckets = [prof.feelings, prof.labs, prof.colonoscopies, prof.upperGiLogs, prof.surgeries, prof.pouchFollowups, prof.desmoidScreens, prof.familyMatrix, prof.growthNutritionLogs, prof.visitPrep, prof.reports, prof.docs, prof.meds]
    var n = 0
    for (var i = 0; i < buckets.length; i++) {
      var arr = buckets[i] || []
      for (var j = 0; j < arr.length; j++) if (arr[j] && (arr[j].private || arr[j].is_private)) n++
    }
    return n
  }

  function dayDiff(fromIso, toIso) {
    if (!fromIso || !toIso) return null
    var a = Date.parse(fromIso + 'T00:00:00'), b = Date.parse(toIso + 'T00:00:00')
    if (!isFinite(a) || !isFinite(b)) return null
    return Math.round((b - a) / 86400000)
  }

  function fmtNum(v, dec) {
    if (v == null || !isFinite(Number(v))) return '—'
    var n = Number(v)
    return dec != null ? n.toFixed(dec) : String(n)
  }

  function isDiscrete(def) {
    return Boolean(def && (def.discrete || def.chartMode === 'dots' || def.chartMode === 'discrete_node'))
  }

  function shortTitleOf(def) {
    if (!def) return ''
    return def.shortTitle || def.title
  }

  function rangeCutoff(rangeKey) {
    var today = data().TODAY || '2026-11-28'
    var ms = Date.parse(today + 'T00:00:00')
    if (rangeKey === '3m') return ms - 92 * 86400000
    if (rangeKey === '6m') return ms - 183 * 86400000
    if (rangeKey === '1y') return ms - 366 * 86400000
    return 0
  }

  function labsFor(prof, key, rangeKey) {
    var cut = rangeCutoff(rangeKey || 'all')
    return filterPublicRecords(prof.labs).filter(function (l) {
      if (l.metricKey !== key || l.value == null || !isFinite(Number(l.value))) return false
      if (!cut || !l.date) return true
      return Date.parse(l.date + 'T00:00:00') >= cut
    }).sort(function (a, b) { return String(a.date || '').localeCompare(String(b.date || '')) })
  }

  function smoothPath(pts) {
    if (!pts.length) return ''
    if (pts.length === 1) return 'M' + pts[0].x.toFixed(1) + ',' + pts[0].y.toFixed(1)
    var d = 'M' + pts[0].x.toFixed(1) + ',' + pts[0].y.toFixed(1)
    for (var i = 1; i < pts.length; i++) {
      var prev = pts[i - 1], cur = pts[i]
      var mx = ((prev.x + cur.x) / 2).toFixed(1)
      d += ' C' + mx + ',' + prev.y.toFixed(1) + ' ' + mx + ',' + cur.y.toFixed(1) + ' ' + cur.x.toFixed(1) + ',' + cur.y.toFixed(1)
    }
    return d
  }

  function swimColor(kind) {
    var map = {
      surgery_ira: '#b7791f',
      surgery_ipaa: '#1e5a8a',
      endoscopic_polypectomy: '#0f766e',
      duodenectomy_ampullectomy: '#6b4c9a',
      nsaid_chemoprev_trial: '#2f855a'
    }
    return map[kind] || '#4a6078'
  }

  function courseKindLabel(kind) {
    var map = {
      surgery_ira: '全结肠切除 + 回肠-直肠吻合术（IRA）',
      surgery_ipaa: '全直肠结肠切除 + 回肠储袋-肛管吻合术（IPAA）',
      endoscopic_polypectomy: '内镜下分部位息肉切除 / 冷圈套减瘤（EMR/CSP）',
      duodenectomy_ampullectomy: '十二指肠或壶腹部专科手术/内镜处理',
      nsaid_chemoprev_trial: '临床研究化学预防或随访干预（照方案记录）',
      other: '其他随访手术/内镜事件'
    }
    return map[kind] || kind || '手术或内镜随访事件'
  }

  function leakText(code) {
    var map = { none: '无夜间渗漏', rare: '偶尔微量渗漏', occasional: '间断有夜间渗漏', frequent: '经常夜间渗漏' }
    return map[code] || code || '未标注'
  }

  function showToast(msg) {
    var el = $('#toast')
    if (!el) return
    el.textContent = msg
    el.classList.add('show')
    clearTimeout(showToast._t)
    showToast._t = setTimeout(function () { el.classList.remove('show') }, 2600)
  }

  function postDraftToAgent(prompt) {
    if (window.parent !== window) {
      window.parent.postMessage({ type: 'fap:agent-draft', prompt: prompt }, window.location.origin)
      showToast('已将脱敏复诊草稿发送到右侧 AI 会话（只填不自动发送）')
      return
    }
    var pane = $('#agent-pane'), inp = $('#agent-input')
    if (pane) pane.classList.remove('collapsed')
    if (inp) { inp.value = prompt; inp.focus() }
    showToast('脱敏草稿已填入 AI 演示坞输入框（不含私密记录）')
  }

  function buildVisitDraft(prof) {
    var gp = prof.fapGeneticRecord || {}
    var lines = [
      '【小息宝 FapPal · 家族性腺瘤性息肉病（FAP）复诊客观摘要（已排除全部私密记录 · 分部位不合并总数）】',
      '患者/患儿：' + prof.name + (prof.ageYears != null ? '（' + prof.ageYears + '岁）' : ''),
      '档案标签：' + (prof.tag || '—'),
      'APC 基因检测报告原话：' + (gp.geneSymbolText || '未登记') + '；' + (gp.variantVerbatimText || ''),
      '基因型-表型与肠外表现原话：' + (gp.chrpeExtraintestinalText || '未登记'),
      '最新核心分部位随访指标（结肠/直肠/十二指肠各自独立，不合并息肉总数）：'
    ]
    var keys = ['COLON_POLYP_COUNT', 'RECTUM_POLYP_COUNT', 'COLON_MAX_POLYP_MM', 'RECTUM_MAX_POLYP_MM', 'COLORECTAL_POLYP_BURDEN_GRADE', 'DUODENAL_POLYP_COUNT', 'DUODENAL_MAX_POLYP_MM', 'SPIGELMAN_DUODENAL_STAGE_GRADE', 'DAYTIME_BM_FREQ', 'NIGHTTIME_BM_FREQ', 'POUCHITIS_EVENTS_12M', 'DESMOID_MAX_DIAMETER_MM', 'DESMOID_POUCH_FUNCTION_GRADE', 'SERUM_AFP', 'THYROID_NODULE_MAX_MM', 'HEMOGLOBIN', 'SERUM_FERRITIN', 'HEIGHT_CM', 'WEIGHT_KG', 'FAMILY_SCREENED_COUNT']
    for (var i = 0; i < keys.length; i++) {
      var d = defOf(keys[i])
      var rows = labsFor(prof, keys[i], 'all')
      var last = rows[rows.length - 1]
      if (d && last) lines.push('- ' + shortTitleOf(d) + '：' + fmtNum(last.value, d.decimals) + ' ' + d.unit + '（' + last.date + '）')
    }
    var openQ = filterPublicRecords(prof.visitPrep).filter(function (v) { return !v.answeredOn })
    if (openQ.length) {
      lines.push('待问结直肠外科/消化内镜/遗传咨询医生问题：')
      openQ.forEach(function (q, idx) { lines.push((idx + 1) + '. ' + q.content) })
    }
    lines.push('请帮我整理为简洁、有条理的门诊复诊一页沟通用语（严格保留分部位计数与报告分期原话，不合并息肉总数，不替家系成员做该不该查的结论）。')
    return lines.join('\n')
  }

  function badgeForMetric(def, latest) {
    if (!latest) return '<span class="tag">暂无记录</span>'
    var v = Number(latest.value)
    if (def.key === 'COLON_POLYP_COUNT') return '<span class="tag">结肠段 ' + fmtNum(v, 0) + ' 枚</span>'
    if (def.key === 'RECTUM_POLYP_COUNT') return '<span class="tag">直肠/储袋 ' + fmtNum(v, 0) + ' 枚</span>'
    if (def.key === 'COLON_MAX_POLYP_MM' || def.key === 'RECTUM_MAX_POLYP_MM' || def.key === 'DUODENAL_MAX_POLYP_MM') return '<span class="tag">最大 ' + fmtNum(v, 1) + ' mm</span>'
    if (def.key === 'COLORECTAL_POLYP_BURDEN_GRADE') return v <= 1 ? '<span class="tag ok">' + v + ' 级 · 低负荷/术后</span>' : '<span class="tag">' + v + ' 级 · 分部位密集</span>'
    if (def.key === 'SPIGELMAN_DUODENAL_STAGE_GRADE') {
      var rom = ['0 期', 'I 期', 'II 期', 'III 期', 'IV 期'][v] || (v + ' 期')
      return v <= 1 ? '<span class="tag ok">Spigelman ' + rom + '（原文）</span>' : '<span class="tag">Spigelman ' + rom + '（原文）</span>'
    }
    if (def.key === 'DAYTIME_BM_FREQ') return '<span class="tag">' + fmtNum(v, 1) + ' 次/日</span>'
    if (def.key === 'NIGHTTIME_BM_FREQ') return '<span class="tag">' + fmtNum(v, 1) + ' 次/夜</span>'
    if (def.key === 'POUCHITIS_EVENTS_12M') return v === 0 ? '<span class="tag ok">0 次/12月</span>' : '<span class="tag">' + v + ' 次/12月</span>'
    if (def.key === 'DESMOID_MAX_DIAMETER_MM') return v === 0 ? '<span class="tag ok">未检出 (0 mm)</span>' : '<span class="tag">MRI ' + fmtNum(v, 1) + ' mm</span>'
    if (def.key === 'DESMOID_POUCH_FUNCTION_GRADE') return v === 0 ? '<span class="tag ok">0 级 · 平稳</span>' : '<span class="tag">' + v + ' 级 · 随访中</span>'
    if (def.key === 'THYROID_NODULE_MAX_MM') return v === 0 ? '<span class="tag ok">未见结节</span>' : '<span class="tag">' + fmtNum(v, 1) + ' mm（原文）</span>'
    if (def.key === 'ENDOSCOPY_PREP_BOSTON') return v >= 6 ? '<span class="tag ok">Boston ' + fmtNum(v, 0) + ' 分</span>' : '<span class="tag">Boston ' + fmtNum(v, 0) + ' 分</span>'
    return '<span class="tag">已记录</span>'
  }

  function metricCardHtml(prof, def) {
    var rows = labsFor(prof, def.key, 'all')
    var latest = rows[rows.length - 1]
    var prev = rows.length > 1 ? rows[rows.length - 2] : null
    var flipped = Boolean(state.flipped[def.key])
    var valText = latest ? fmtNum(latest.value, def.decimals) : '—'
    var deltaText = '仅 1 条记录'
    if (latest && prev && isFinite(latest.value) && isFinite(prev.value)) {
      var diff = Number(latest.value) - Number(prev.value)
      if (def.changeMode === 'pct' && Number(prev.value) !== 0) {
        var pct = (diff / Math.abs(Number(prev.value))) * 100
        deltaText = (diff >= 0 ? '+' : '') + pct.toFixed(1) + '% 较前次'
      } else {
        deltaText = (diff >= 0 ? '+' : '') + fmtNum(diff, def.decimals) + ' ' + def.unit + ' 较前次'
      }
    } else if (!latest) {
      deltaText = '当前状态不适用或未记录'
    }

    var spark = ''
    if (rows.length >= 2 && !isDiscrete(def)) {
      var vals = rows.map(function (r) { return Number(r.value) })
      var minV = Math.min.apply(null, vals), maxV = Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r, i) {
        return { x: 8 + (i / (rows.length - 1)) * 164, y: 34 - ((Number(r.value) - minV) / span) * 26 }
      })
      spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true"><path d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.2" pathLength="1"/></svg>'
    } else if (rows.length >= 1) {
      var dots = rows.map(function (r, i) {
        var x = rows.length === 1 ? 90 : 14 + (i / (rows.length - 1)) * 152
        return '<circle cx="' + x.toFixed(1) + '" cy="20" r="4.5" fill="' + esc(def.color) + '"/>'
      }).join('')
      spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true">' + dots + '</svg>'
    }

    var histHtml = rows.slice(-4).reverse().map(function (r) {
      return '<li><span>' + esc(r.date) + '</span><b>' + fmtNum(r.value, def.decimals) + ' ' + esc(def.unit) + '</b></li>'
    }).join('') || '<li class="muted">暂无历史测量</li>'

    return '<div class="flip-card' + (flipped ? ' flipped' : '') + '" data-flip="' + esc(def.key) + '">' +
      '<div class="flip-inner">' +
        '<div class="flip-face flip-front">' +
          '<div class="fc-head"><span class="fc-title">' + esc(shortTitleOf(def)) + '</span>' + badgeForMetric(def, latest) + '</div>' +
          '<div class="fc-val"><strong style="color:' + esc(def.color) + '">' + esc(valText) + '</strong><span>' + esc(def.unit) + '</span></div>' +
          spark +
          '<div class="fc-foot"><span>' + esc(deltaText) + '</span><span class="fc-hint">点击翻转看明细 ↻</span></div>' +
        '</div>' +
        '<div class="flip-face flip-back">' +
          '<div class="fc-head"><strong>' + esc(def.title) + '</strong><span class="fc-hint">↻ 返回</span></div>' +
          '<p class="fc-ref">' + esc(def.refText || def.note || '') + '</p>' +
          '<ul class="fc-hist">' + histHtml + '</ul>' +
        '</div>' +
      '</div>' +
    '</div>'
  }

  function renderDashboard(prof, sub) {
    var today = data().TODAY || '2026-11-28'
    var days = dayDiff(prof.anchorDate, today)
    var privCount = countPrivateRecords(prof)
    var gp = prof.fapGeneticRecord || {}
    var lastCs = (prof.colonoscopies || [])[(prof.colonoscopies || []).length - 1]
    var lastUg = (prof.upperGiLogs || [])[(prof.upperGiLogs || []).length - 1]
    var lastPf = (prof.pouchFollowups || [])[(prof.pouchFollowups || []).length - 1]
    var lastDs = (prof.desmoidScreens || [])[(prof.desmoidScreens || []).length - 1]

    if (sub === 'alerts') {
      var openPrep = filterPublicRecords(prof.visitPrep).filter(function (v) { return !v.answeredOn })
      var pendingFam = filterPublicRecords(prof.familyMatrix).filter(function (f) { return f.testedState !== 'yes' })
      return '<section class="card">' +
        '<div class="card-head"><div><h2>家系筛查提醒矩阵与复诊准备（只提醒不裁决 · 这一句需要问你的医生）</h2><p>分部位息肉负荷、Spigelman 原文、术后储袋与硬纤维瘤各自独立呈现；家系矩阵只记录关系代称与提醒原文</p></div>' +
        '<button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理</button></div>' +
        '<div class="grid-3">' +
          '<div class="stat-box"><span>分部位肠镜（不合并总数）</span><strong>' + (lastCs ? ('结肠 ' + (lastCs.colonPolypCount || 0) + ' 枚 / 直肠(储袋) ' + (lastCs.rectumPolypCount || 0) + ' 枚') : '—') + '</strong><small>最大径：结肠 ' + (lastCs ? fmtNum(lastCs.colonMaxMm, 1) : '—') + ' mm · 直肠 ' + (lastCs ? fmtNum(lastCs.rectumMaxMm, 1) : '—') + ' mm</small></div>' +
          '<div class="stat-box"><span>胃十二指肠与硬纤维瘤</span><strong>' + (lastUg ? esc(lastUg.spigelmanVerbatimText) : '—') + '</strong><small>十二指肠 ' + (lastUg ? (lastUg.duodenalPolypCount + ' 枚') : '—') + ' · 硬纤维瘤 ' + (lastDs ? fmtNum(lastDs.desmoidMaxMm, 1) + ' mm' : '—') + '</small></div>' +
          '<div class="stat-box"><span>家系待确认提醒（' + pendingFam.length + ' 人）</span><strong>' + (pendingFam.map(function (f) { return f.relationLabel.split('（')[0] }).join('、') || '全部已核对') + '</strong><small>只提醒到点问医生，不生成该不该查结论</small></div>' +
        '</div>' +
        '<h3 class="sub-h3">待问结直肠外科 / 消化内镜 / 遗传咨询门诊清单（' + openPrep.length + ' 条）</h3>' +
        '<ul class="list">' + (openPrep.map(function (q) {
          return '<li><div><strong>' + esc(q.content) + '</strong><small>关联记录：' + esc(q.sourceRef || '患者/家长整理') + ' · ' + esc(q.addedOn || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无待问条目</li>') + '</ul>' +
      '</section>'
    }

    var dashKeys = (Array.isArray(prof.dashKeys) && prof.dashKeys.length) ? prof.dashKeys : ['COLON_POLYP_COUNT', 'RECTUM_POLYP_COUNT', 'SPIGELMAN_DUODENAL_STAGE_GRADE', 'COLORECTAL_POLYP_BURDEN_GRADE']
    var quickCards = dashKeys.map(function (k) {
      var d = defOf(k)
      return d ? metricCardHtml(prof, d) : ''
    }).join('')

    var segSummary = lastCs
      ? ('结肠 ' + (lastCs.colonPolypCount != null ? lastCs.colonPolypCount + ' 枚（最大 ' + fmtNum(lastCs.colonMaxMm, 0) + ' mm）' : '已切除') + ' ｜ 直肠/储袋 ' + (lastCs.rectumPolypCount || 0) + ' 枚（最大 ' + fmtNum(lastCs.rectumMaxMm, 1) + ' mm）')
      : '尚无肠镜记录'
    var pouchOrSxSummary = lastPf
      ? ('白天 ' + fmtNum(lastPf.daytimeBmFreq, 1) + ' 次/日 · 夜间 ' + fmtNum(lastPf.nighttimeBmFreq, 1) + ' 次/夜 · 储袋炎 ' + (lastPf.pouchitisEvents12m || 0) + ' 次/12月')
      : '尚未行结肠切除手术（青少年内镜监测期）'

    return '<section class="card hero-card">' +
      '<div class="hero-top">' +
        '<div>' +
          '<div class="hero-kicker">罕见病 R3 #27 家族性腺瘤性息肉病（Familial Adenomatous Polyposis，FAP）· 本机优先工作台</div>' +
          '<h2 class="hero-title">' + esc(prof.name) + '</h2>' +
          '<p class="hero-sub">' + esc(prof.headline || prof.tag || '') + '</p>' +
        '</div>' +
        '<div class="hero-badges">' +
          '<span class="pill-info">' + esc(prof.anchorLabel || '确诊随访起点') + '：' + (days != null ? '第 ' + days + ' 天' : '—') + '</span>' +
          '<span class="pill-info">已隔离私密记录：' + privCount + ' 条</span>' +
        '</div>' +
      '</div>' +
      '<div class="grid-3">' +
        '<div class="stat-box"><span>分部位息肉负荷（绝不合并总数）</span><strong>' + esc(segSummary) + '</strong><small>最近内镜：' + (lastCs ? esc(lastCs.examinedOn + ' · ' + lastCs.pathologyVerbatimText) : '—') + '</small></div>' +
        '<div class="stat-box"><span>手术史与储袋排便功能轨道</span><strong>' + esc(pouchOrSxSummary) + '</strong><small>' + (lastPf ? esc(lastPf.activeSurgeryText) : '内镜下冷圈套/EMR减瘤随访中') + '</small></div>' +
        '<div class="stat-box"><span>胃十二指肠 Spigelman 与肠外监测</span><strong>' + (lastUg ? esc(lastUg.spigelmanVerbatimText) : '待查') + ' · 硬纤维瘤 ' + (lastDs ? fmtNum(lastDs.desmoidMaxMm, 0) + ' mm' : '0 mm') + '</strong><small>' + esc(gp.geneSymbolText || 'APC') + ' · ' + esc(gp.variantVerbatimText || '') + '</small></div>' +
      '</div>' +
      (prof.actionPlan ? '<div class="callout-plan"><strong>门诊随访与守护计划（病历原话照录 · 剧烈腹痛停止排气/储袋高热大量水样泻/呕血黑便请立即急诊）</strong><p>' + esc(prof.actionPlan) + '</p></div>' : '') +
    '</section>' +
    '<section class="card">' +
      '<div class="card-head"><div><h2>核心随访状态卡（点击 3D 翻转看历史与说明）</h2><p>共覆盖 9 大 FAP 随访分组（26 项指标，含 3 项离散散点）；进入「指标」页可查看全部 9 组</p></div>' +
      '<div class="toolbar"><button type="button" class="btn-ghost" data-action="go-page" data-to="metrics">查看全部 9 组指标</button><button type="button" class="btn-primary" data-action="add-lab">＋ 登记化验/内镜测值</button></div></div>' +
      '<div class="flip-grid">' + quickCards + '</div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="card-head"><div><h2>患者与家长/家系协调者常用入口</h2><p>分部位登记肠镜、记录 IRA/IPAA 术式与储袋排便日志、核对 Spigelman 原文与家系筛查提醒</p></div></div>' +
      '<div class="action-grid">' +
        '<button type="button" class="action-tile" data-action="go-page" data-to="timeline"><strong>打开多指标一图秀</strong><span>5 刻度趋势曲线 + IRA/IPAA/内镜泳道 + Spigelman/负荷/硬纤维瘤离散散点</span></button>' +
        '<button type="button" class="action-tile" data-action="add-treatment"><strong>＋ 记录预防性手术或内镜切除事件</strong><span>IRA / IPAA 术式变更（旧记录保留可追溯）与内镜冷圈套/EMR 减瘤</span></button>' +
        '<button type="button" class="action-tile" data-action="go-page" data-to="care"><strong>进入 Spigelman·硬纤维瘤与家系矩阵</strong><span>十二指肠分期原文照抄、腹部 MRI 硬纤维瘤、儿童期 AFP 与家系筛查矩阵</span></button>' +
        '<button type="button" class="action-tile" data-action="draft-visit"><strong>生成复诊一页沟通草稿</strong><span>脱敏分部位负荷与待问清单填入 AI 面板，私密感受严格不进入上下文</span></button>' +
      '</div>' +
    '</section>'
  }

  function renderMetrics(prof, sub) {
    var defs = metricDefs()
    var groups = metricGroups()
    if (sub === 'table') {
      var rows = filterPublicRecords(prof.labs).slice().sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')) })
      return '<section class="card">' +
        '<div class="card-head"><div><h2>全部公开测量与分部位内镜观察明细（' + rows.length + ' 条）</h2><p>按日期倒序展示，可核对内镜/影像机构、检查部位（结肠/直肠/储袋/十二指肠）与方法学</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-lab">＋ 登记新测量</button></div>' +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th>日期</th><th>指标</th><th>数值</th><th>随访阶段</th><th>方法/来源</th><th>备注</th></tr></thead><tbody>' +
        (rows.map(function (r) {
          var d = defOf(r.metricKey)
          return '<tr><td>' + esc(r.date || '—') + '</td><td><strong>' + esc(d ? shortTitleOf(d) : r.metricKey) + '</strong></td><td>' + fmtNum(r.value, d ? d.decimals : 1) + ' ' + esc(r.unit || (d ? d.unit : '')) + '</td><td>' + esc(r.carePhase || '—') + '</td><td>' + esc((r.method || '') + (r.org ? ' · ' + r.org : '')) + '</td><td>' + esc(r.note || '—') + '</td></tr>'
        }).join('') || '<tr><td colspan="6" class="muted">暂无测量记录</td></tr>') +
        '</tbody></table></div>' +
      '</section>'
    }

    var groupBlocks = groups.map(function (g) {
      var gDefs = defs.filter(function (d) { return d.category === g.key })
      if (!gDefs.length) return ''
      return '<section class="card">' +
        '<div class="card-head"><div><h2>' + esc(g.title) + '</h2><p>点击卡片任意位置 3D 翻转查看指标说明与近 4 次历史记录</p></div>' +
        '<button type="button" class="btn-ghost" data-action="add-lab" data-cat="' + esc(g.key) + '">＋ 登记本组指标</button></div>' +
        '<div class="flip-grid">' + gDefs.map(function (d) { return metricCardHtml(prof, d) }).join('') + '</div>' +
      '</section>'
    }).join('')

    return groupBlocks || '<section class="card"><p class="muted">未加载指标分组定义</p></section>'
  }

  function renderTimeline(prof, sub) {
    var defs = metricDefs()
    if (sub === 'discrete') {
      var discDefs = defs.filter(isDiscrete)
      return discDefs.map(function (d) {
        var rows = labsFor(prof, d.key, 'all')
        return '<section class="card">' +
          '<div class="card-head"><div><h2>' + esc(d.title) + '（离散散点轨 · 不连续插值）</h2><p>' + esc(d.refText || d.note || '') + '</p></div></div>' +
          '<ul class="list">' + (rows.map(function (r) {
            return '<li><div><strong>' + esc(r.date) + ' · ' + fmtNum(r.value, 0) + ' ' + esc(d.unit) + '</strong> ' + badgeForMetric(d, r) + '<small>' + esc(r.carePhase || '') + (r.note ? ' · ' + r.note : '') + (r.org ? ' · ' + r.org : '') + '</small></div></li>'
          }).join('') || '<li class="muted">暂无该离散分级记录</li>') + '</ul>' +
        '</section>'
      }).join('')
    }

    var series = state.sel.map(function (k) {
      var d = defOf(k)
      return d ? { def: d, rows: labsFor(prof, k, state.range) } : null
    }).filter(Boolean)

    var sxs = prof.surgeries || prof.treatments || []
    var allDates = []
    series.forEach(function (s) { s.rows.forEach(function (r) { if (r.date && allDates.indexOf(r.date) < 0) allDates.push(r.date) }) })
    if (state.showEpisodes) {
      sxs.forEach(function (t) {
        if (t.startDate && allDates.indexOf(t.startDate) < 0) allDates.push(t.startDate)
        if (t.endDate && allDates.indexOf(t.endDate) < 0) allDates.push(t.endDate)
      })
    }
    allDates.sort()
    if (!allDates.length) allDates = [data().TODAY || '2026-11-28']

    var tMin = Date.parse(allDates[0] + 'T00:00:00')
    var tMax = Date.parse(allDates[allDates.length - 1] + 'T00:00:00')
    var tSpan = Math.max(86400000, tMax - tMin)
    var W = 840, H = 336
    var padL = 46, padR = 168, padT = 74, padB = 34
    var plotW = W - padL - padR
    var plotH = H - padT - padB

    function xOf(iso) {
      var t = Date.parse(iso + 'T00:00:00')
      if (!isFinite(t)) return padL
      return padL + ((t - tMin) / tSpan) * plotW
    }

    var swimHtml = ''
    if (state.showEpisodes) {
      swimHtml = '<g class="swimlanes">' + sxs.map(function (t, idx) {
        var x1 = xOf(t.startDate)
        var x2 = t.endDate ? xOf(t.endDate) : (padL + plotW)
        var y = 14 + (idx % 3) * 18
        var color = swimColor(t.courseKind)
        if (Math.abs(x2 - x1) < 6) {
          var rightHalf = x1 > (padL + plotW * 0.6)
          var tx = rightHalf ? (x1 - 8).toFixed(1) : (x1 + 8).toFixed(1)
          var ta = rightHalf ? 'end' : 'start'
          return '<polygon points="' + x1.toFixed(1) + ',' + (y - 5) + ' ' + (x1 + 5).toFixed(1) + ',' + y + ' ' + x1.toFixed(1) + ',' + (y + 5) + ' ' + (x1 - 5).toFixed(1) + ',' + y + '" fill="' + color + '"/>' +
            '<line x1="' + x1.toFixed(1) + '" y1="' + padT + '" x2="' + x1.toFixed(1) + '" y2="' + (H - padB) + '" stroke="' + color + '" stroke-dasharray="3,3" opacity="0.35"/>' +
            '<text x="' + tx + '" y="' + (y + 4) + '" font-size="10.5" fill="' + color + '" text-anchor="' + ta + '">' + esc(t.title) + '</text>'
        }
        return '<rect x="' + x1.toFixed(1) + '" y="' + (y - 6) + '" width="' + Math.max(10, x2 - x1).toFixed(1) + '" height="12" rx="6" fill="' + color + '" opacity="0.20" stroke="' + color + '"/>' +
          '<text x="' + (x1 + 6).toFixed(1) + '" y="' + (y + 4) + '" font-size="10.5" fill="' + color + '">' + esc(t.title) + '</text>'
      }).join('') + '</g>'
    }

    var gridHtml = [0, 0.25, 0.5, 0.75, 1].map(function (frac) {
      var y = padT + (1 - frac) * plotH
      return '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#cfe0ee" stroke-dasharray="2,3"/>'
    }).join('')

    var endCandidates = []
    var curvesBody = series.map(function (s) {
      var def = s.def, rows = s.rows
      if (!rows.length) return ''
      var disc = isDiscrete(def)
      var vals = rows.map(function (r) { return Number(r.value) })
      var minV = disc ? 0 : Math.min.apply(null, vals)
      var maxV = disc ? 4 : Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r) {
        var norm = (Number(r.value) - minV) / span
        return { x: xOf(r.date), y: padT + (1 - norm) * plotH, row: r }
      })
      var pathEl = ''
      if (!disc && pts.length >= 2) {
        pathEl = '<path class="curve-path" data-metric="' + esc(def.key) + '" d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.5" pathLength="1"/>'
      }
      var dotsEl = pts.map(function (pt, idx) {
        var r = disc ? 6 : 4.5
        return '<circle class="chart-dot" cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="' + r + '" fill="' + esc(def.color) + '" stroke="#fff" stroke-width="1.5" data-pin-metric="' + esc(def.key) + '" data-pin-idx="' + idx + '"><title>' + esc(shortTitleOf(def) + ' ' + pt.row.date + ': ' + fmtNum(pt.row.value, def.decimals) + ' ' + def.unit) + '</title></circle>'
      }).join('')
      var lastPt = pts[pts.length - 1]
      if (lastPt) {
        endCandidates.push({
          x: W - padR + 8,
          y: Math.max(padT + 10, Math.min(H - padB - 6, lastPt.y)),
          color: def.color,
          text: shortTitleOf(def) + ' ' + fmtNum(lastPt.row.value, def.decimals) + def.unit
        })
      }
      return '<g data-series="' + esc(def.key) + '">' + pathEl + dotsEl + '</g>'
    }).join('')

    /* 右侧末端标签防重叠算法（最小间距 16px，padR=168 完整不裁切） */
    endCandidates.sort(function (a, b) { return a.y - b.y })
    for (var ei = 1; ei < endCandidates.length; ei++) {
      if (endCandidates[ei].y - endCandidates[ei - 1].y < 16) endCandidates[ei].y = endCandidates[ei - 1].y + 16
    }
    var maxEndY = H - padB - 4
    if (endCandidates.length && endCandidates[endCandidates.length - 1].y > maxEndY) {
      endCandidates[endCandidates.length - 1].y = maxEndY
      for (var ej = endCandidates.length - 2; ej >= 0; ej--) {
        if (endCandidates[ej + 1].y - endCandidates[ej].y < 16) endCandidates[ej].y = endCandidates[ej + 1].y - 16
      }
    }
    var endLabelsHtml = endCandidates.map(function (c) {
      return '<text x="' + c.x.toFixed(1) + '" y="' + c.y.toFixed(1) + '" font-size="10.5" font-weight="600" fill="' + esc(c.color) + '">' + esc(c.text) + '</text>'
    }).join('')

    /* 5 刻度 X 轴 */
    var tickFracs = [0, 0.25, 0.5, 0.75, 1]
    var axisHtml = tickFracs.map(function (f, i) {
      var ts = new Date(tMin + f * tSpan)
      var lbl = ts.getFullYear() + '.' + String(ts.getMonth() + 1).padStart(2, '0')
      var x = padL + f * plotW
      var anchor = i === 0 ? 'start' : (i === tickFracs.length - 1 ? 'end' : 'middle')
      return '<text x="' + x.toFixed(1) + '" y="' + (H - 10) + '" font-size="10.5" fill="#50677d" text-anchor="' + anchor + '">' + esc(lbl) + '</text>'
    }).join('')

    var legendHtml = '<div class="chart-legend">' + series.map(function (s) {
      var d = s.def, rs = s.rows
      if (!rs.length) return '<span><i style="background:' + esc(d.color) + '"></i><b>' + esc(shortTitleOf(d)) + '</b><em>当前档案无此项记录</em></span>'
      var vs = rs.map(function (r) { return Number(r.value) })
      var last = rs[rs.length - 1]
      var lo = fmtNum(Math.min.apply(null, vs), d.decimals), hi = fmtNum(Math.max.apply(null, vs), d.decimals)
      return '<span><i style="background:' + esc(d.color) + '"></i><b>' + esc(shortTitleOf(d)) + ' ' + esc(fmtNum(last.value, d.decimals)) + ' ' + esc(d.unit) + '</b><em>全期 ' + esc(lo) + '–' + esc(hi) + '（' + rs.length + '点' + (isDiscrete(d) ? ' · 离散散点' : '') + '）</em></span>'
    }).join('') + '</div>'

    var swimLegendHtml = (state.showEpisodes && sxs.length)
      ? '<div class="swim-legend">' + sxs.map(function (t) {
          return '<span><i style="background:' + swimColor(t.courseKind) + '"></i>' + esc(t.title) + '（' + esc(t.startDate || '') + (t.endDate ? ' 至 ' + esc(t.endDate) : ' 至今') + '）</span>'
        }).join('') + '</div>' : ''

    var checks = defs.map(function (d) {
      var checked = state.sel.indexOf(d.key) >= 0
      return '<label class="chk-pill' + (checked ? ' on' : '') + '">' +
        '<input type="checkbox" data-pick-metric="' + esc(d.key) + '"' + (checked ? ' checked' : '') + '>' +
        '<span class="dot" style="background:' + esc(d.color) + '"></span>' +
        '<span>' + esc(shortTitleOf(d)) + (isDiscrete(d) ? '（离散）' : '') + '</span>' +
      '</label>'
    }).join('')

    var pinBox = state.pinnedPoint
      ? '<div class="pin-box"><strong>已固定点位：' + esc(state.pinnedPoint.title) + '</strong> · ' + esc(state.pinnedPoint.date) + ' · <b>' + esc(state.pinnedPoint.value) + ' ' + esc(state.pinnedPoint.unit) + '</b>（' + esc(state.pinnedPoint.org || '内镜/门诊记录') + '）<button type="button" class="btn-mini" data-action="go-page" data-to="records">查看原件</button></div>'
      : ''

    return '<section class="card">' +
      '<div class="card-head"><div><h2>多指标分部位息肉负荷、Spigelman、储袋与硬纤维瘤一图秀</h2><p>5 刻度时间轴 + 顶部 3 泳道 IRA/IPAA/内镜历程；Spigelman 分期、结直肠息肉负荷分级与硬纤维瘤/储袋功能分级严格以离散散点（dots）渲染不连折线</p></div>' +
      '<div class="toolbar">' +
        '<select id="chart-range" aria-label="时间窗">' +
          '<option value="all"' + (state.range === 'all' ? ' selected' : '') + '>全部时间</option>' +
          '<option value="1y"' + (state.range === '1y' ? ' selected' : '') + '>近 1 年</option>' +
          '<option value="6m"' + (state.range === '6m' ? ' selected' : '') + '>近 6 个月</option>' +
          '<option value="3m"' + (state.range === '3m' ? ' selected' : '') + '>近 3 个月</option>' +
        '</select>' +
        '<label class="chk-pill' + (state.showEpisodes ? ' on' : '') + '"><input type="checkbox" id="toggle-episodes"' + (state.showEpisodes ? ' checked' : '') + '><span>显示手术/内镜泳道</span></label>' +
      '</div></div>' +
      '<div class="metric-picker">' + checks + '</div>' +
      legendHtml +
      '<div class="chart-wrap"><svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="家族性腺瘤性息肉病多指标一图秀">' +
        swimHtml + gridHtml + curvesBody + endLabelsHtml + axisHtml +
      '</svg></div>' +
      '<p class="chart-note">↑ 连续曲线按该指标全期范围独立归一化（0–100%），结肠、直肠、十二指肠各自独立成线不合并总数；离散分级仅绘制圆点</p>' +
      pinBox +
      swimLegendHtml +
    '</section>'
  }

  function renderTreatment(prof, sub) {
    var gp = prof.fapGeneticRecord || {}
    if (sub === 'genetic_profile') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>APC 基因生殖系变异档案与基因型-表型报告原话照录</h2><p>只抄录基因报告与门诊遗传咨询原文，本台不做致病性重分类、不作手术时机推断</p></div></div>' +
        '<div class="kv-grid">' +
          '<div class="kv-item"><span>基因与转录本</span><strong>' + esc(gp.geneSymbolText || '未登记') + '</strong></div>' +
          '<div class="kv-item"><span>亲代验证与家系来源</span><strong>' + esc(gp.inheritanceOriginText || '未登记') + '</strong></div>' +
          '<div class="kv-item"><span>代记家长 / 家系协调者</span><strong>' + esc(gp.caregiverProxyText || '未登记') + '</strong></div>' +
          '<div class="kv-item"><span>检测机构与报告日期</span><strong>' + esc((gp.reportOrg || '—') + ' · ' + (gp.specimenDate || '—')) + '</strong></div>' +
          '<div class="kv-item"><span>报告编号备注</span><strong>' + esc(gp.reportRef || '已隐去') + '</strong></div>' +
          '<div class="kv-item"><span>基因档案摘要标签</span><strong>' + esc(gp.subtypeLabel || '—') + '</strong></div>' +
        '</div>' +
        '<h3 class="sub-h3">变异位点、外显子与氨基酸改变报告原文</h3><p class="para">' + esc(gp.variantVerbatimText || '暂无记录') + '</p>' +
        '<h3 class="sub-h3">报告所载基因型-表型区间描述原文</h3><p class="para">' + esc(gp.genotypePhenotypeText || '暂无记录') + '</p>' +
        '<h3 class="sub-h3">CHRPE 眼底表现与肠外病史原文</h3><p class="para">' + esc(gp.chrpeExtraintestinalText || '暂无记录') + '</p>' +
      '</section>'
    }

    if (sub === 'colonoscopy_polyp') {
      var csList = filterPublicRecords(prof.colonoscopies)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>全结肠镜／残留直肠镜／回肠储袋镜分部位记录台账（绝不合并息肉总数）</h2><p>每次内镜严格分列「结肠段（枚数/最大径/切除数）」与「直肠/残留直肠/储袋段（枚数/最大径/切除数）」，并照抄病理报告原文</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-colonoscopy">＋ 登记分部位肠镜报告</button></div>' +
        '<ul class="list">' + (csList.map(function (c) {
          var colonPart = (c.scopeKind === 'full_colonoscopy')
            ? ('【结肠段】' + (c.colonPolypCount != null ? c.colonPolypCount + ' 枚' : '—') + ' · 最大 ' + fmtNum(c.colonMaxMm, 1) + ' mm · 切除 ' + (c.colonRemovedCount || 0) + ' 枚')
            : '【结肠段】已切除（术后无结肠段）'
          var rectumPart = '【直肠/残留直肠/储袋】' + (c.rectumPolypCount != null ? c.rectumPolypCount + ' 枚' : '—') + ' · 最大 ' + fmtNum(c.rectumMaxMm, 1) + ' mm · 切除 ' + (c.rectumRemovedCount || 0) + ' 枚'
          return '<li><div><strong>' + esc(c.examinedOn) + ' ｜ ' + esc(colonPart) + ' ｜ ' + esc(rectumPart) + ' ｜ Boston ' + esc(c.bostonPrepScore != null ? c.bostonPrepScore + ' 分' : '—') + '</strong>' +
            '<p class="item-body">镜下分部位原文：' + esc((c.colonNoteText ? c.colonNoteText + '；' : '') + (c.rectumNoteText || '')) + '</p>' +
            '<p class="item-body">病理报告原文：' + esc(c.pathologyVerbatimText || '—') + '</p>' +
            '<small>来源：' + esc(c.sourceLabel || '内镜报告原件') + (c.org ? ' · ' + esc(c.org) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无分部位肠镜记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'pouch_function') {
      var pfList = filterPublicRecords(prof.pouchFollowups)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>术后储袋排便功能与储袋炎随访台账（含术式变更历史归属）</h2><p>记录白天/夜间排便次数、夜间渗漏档位、近 12 个月储袋炎次数及当时所处术式（IRA 改 IPAA 后旧记录仍保留当时术式标记）</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-pouch-followup">＋ 登记术后排便/储袋随访</button></div>' +
        '<ul class="list">' + (pfList.map(function (pf) {
          return '<li><div><strong>' + esc(pf.loggedOn) + ' · 【' + esc(pf.activeSurgeryText || '术后随访') + '】白天 ' + fmtNum(pf.daytimeBmFreq, 1) + ' 次/日 · 夜间 ' + fmtNum(pf.nighttimeBmFreq, 1) + ' 次/夜 · ' + esc(leakText(pf.nightLeakLabel)) + ' · 近 12 月储袋炎 ' + esc(pf.pouchitisEvents12m != null ? pf.pouchitisEvents12m + ' 次' : '0 次') + '</strong>' +
            '<p class="item-body">' + esc(pf.padUseText || '') + '</p>' +
            '<small>记录来源：' + esc(pf.sourceLabel || '门诊随访与患者自述') + (pf.org ? ' · ' + esc(pf.org) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">当前档案尚未行结肠切除手术（无术后储袋记录；未手术档案不画假排便曲线）</li>') + '</ul>' +
      '</section>'
    }

    var sxs = prof.surgeries || prof.treatments || []
    return '<section class="card">' +
      '<div class="card-head"><div><h2>预防性手术（IRA / IPAA 术式变更可追溯）与内镜减瘤历程（同步一图秀泳道）</h2><p>术式由 IRA 改行 IPAA 时，旧 IRA 记录保留并标注「已被取代」与变更原因原文，绝不覆盖历史术式</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-treatment">＋ 记录手术或内镜减瘤事件</button></div>' +
      '<ul class="list">' + (sxs.map(function (t) {
        return '<li><div><strong><span class="dot" style="background:' + swimColor(t.courseKind) + ';display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;"></span>' + esc(t.title) + '</strong> <span class="tag ' + (t.supersededByCode ? 'warn' : 'ok') + '">' + esc(t.statusText || '当前术式') + '</span>' +
          '<p class="item-body">' + esc(t.procedureText || '') + '</p>' +
          (t.supersedeReasonText ? '<p class="item-body">术式变更追溯原文：' + esc(t.supersedeReasonText) + '</p>' : '') +
          '<small>' + esc(t.startDate || '') + (t.endDate ? ' 至 ' + esc(t.endDate) : ' 至今') + ' · ' + esc(courseKindLabel(t.courseKind)) + (t.org ? ' · ' + esc(t.org) : '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无手术或内镜干预记录</li>') + '</ul>' +
      '<div class="card-foot-actions"><button type="button" class="btn-primary" data-action="add-treatment">＋ 记录手术或内镜减瘤事件</button></div>' +
    '</section>'
  }

  function renderCare(prof, sub) {
    if (sub === 'desmoid_extraintestinal') {
      var dss = filterPublicRecords(prof.desmoidScreens)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>肠外表现独立轨道：① 硬纤维瘤（Desmoid）CT/MRI、② 儿童期肝母细胞瘤（AFP+肝超声）、③ 甲状腺与 ④ CHRPE</h2><p>只照抄腹部 MRI/CT 硬纤维瘤最大径、儿童期 AFP 与颈部超声甲状腺结节最大径原文，不自判结节分级或良恶性</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-desmoid-screen">＋ 登记硬纤维瘤/肠外筛查</button></div>' +
        '<ul class="list">' + (dss.map(function (o) {
          return '<li><div><strong>' + esc(o.screenedOn) + ' · 硬纤维瘤最大径 ' + fmtNum(o.desmoidMaxMm, 1) + ' mm（' + esc(o.desmoidLocationText || '未见病灶') + '）· 甲状腺结节最大径 ' + fmtNum(o.thyroidNoduleMaxMm, 1) + ' mm · TSH ' + fmtNum(o.serumTshMiuL, 2) + ' mIU/L' + (o.serumAfpNgMl != null ? ' · AFP ' + fmtNum(o.serumAfpNgMl, 1) + ' ng/mL' : '') + '</strong>' +
            '<p class="item-body">腹部硬纤维瘤影像原文：' + esc(o.desmoidImagingNote || '—') + '</p>' +
            '<p class="item-body">甲状腺超声与眼底 CHRPE 原文：' + esc(o.thyroidChrpeNote || '—') + (o.liverUsNote ? ' ｜ 肝脏超声：' + esc(o.liverUsNote) : '') + '</p>' +
            '<small>下次复查安排原文：' + esc(o.nextDueNote || '—') + (o.org ? ' · ' + esc(o.org) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无硬纤维瘤与肠外筛查记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'family_matrix') {
      var fms = filterPublicRecords(prof.familyMatrix)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>家系筛查协调矩阵（只存关系代称与提醒原文 · 不存亲属姓名 · 只提醒不裁决）</h2><p>本表不生成“谁应该检测”的判断；不同亲属的预测性基因检测或肠镜起始年龄，这一句需要问你的医生。</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-family-member">＋ 登记亲属关系与提醒</button></div>' +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th>亲属关系代称（不存姓名）</th><th>年龄段</th><th>门诊记录的起始年龄原文</th><th>是否已检测</th><th>结果状态原文</th><th>到点提醒备忘</th></tr></thead><tbody>' +
        (fms.map(function (f) {
          var tBadge = f.testedState === 'yes' ? '<span class="tag ok">已检测</span>' : (f.testedState === 'no' ? '<span class="tag warn">未检测</span>' : '<span class="tag">待确认</span>')
          return '<tr><td><strong>' + esc(f.relationLabel) + '</strong></td><td>' + esc(f.ageBracketText || '—') + '</td><td>' + esc(f.suggestedStartVerbatim || '—') + '</td><td>' + tBadge + '</td><td>' + esc(f.resultStatusVerbatim || '—') + '</td><td>' + esc((f.remindOn ? f.remindOn + ' · ' : '') + (f.remindVerbatimText || '—')) + '</td></tr>'
        }).join('') || '<tr><td colspan="6" class="muted">暂无家系矩阵记录</td></tr>') +
        '</tbody></table></div>' +
        '<div class="callout-plan"><strong>家系筛查边界说明</strong><p>本矩阵仅帮助家系筛查协调者记住“门诊病历上写过什么、下次复诊要替哪位亲属问一句”。亲属是否检测、何时启动结肠镜，这一句需要问你的医生。</p></div>' +
      '</section>'
    }

    if (sub === 'growth_nutrition') {
      var gns = filterPublicRecords(prof.growthNutritionLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>青少年生长发育（身高/体重/BMI）、贫血铁代谢与术后营养随访</h2><p>同步追踪血红蛋白 Hb、血清铁蛋白、身高体重 BMI 与术后水电解质/饮食耐受记录</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-growth-nutrition">＋ 登记生长与营养记录</button></div>' +
        '<ul class="list">' + (gns.map(function (e) {
          return '<li><div><strong>' + esc(e.measuredOn) + ' · 身高 ' + fmtNum(e.heightCm, 1) + ' cm · 体重 ' + fmtNum(e.weightKg, 1) + ' kg（BMI ' + fmtNum(e.bmiVal, 1) + ' kg/m²）· 血红蛋白 ' + fmtNum(e.hemoglobinGL, 0) + ' g/L · 铁蛋白 ' + fmtNum(e.ferritinNgMl, 1) + ' ng/mL · 夜间睡眠 ' + fmtNum(e.sleepHours, 1) + ' h</strong>' +
            '<p class="item-body">饮食与营养支持记录：' + esc(e.dietHydrationNote || '—') + '</p>' +
            '<small>记录机构：' + esc(e.org || '门诊/家长代记') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无生长与营养记录</li>') + '</ul>' +
      '</section>'
    }

    var ugs = filterPublicRecords(prof.upperGiLogs)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>胃十二指肠镜（含侧视镜看壶腹部）与报告里的 Spigelman 分期原文台账</h2><p>本台严禁自算 Spigelman 积分；只照抄内镜与病理报告已给出的「Spigelman 0–IV 期」原文、十二指肠腺瘤枚数/最大径与壶腹部所见</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-upper-gi">＋ 登记胃十二指肠镜报告</button></div>' +
      '<ul class="list">' + (ugs.map(function (u) {
        return '<li><div><strong>' + esc(u.examinedOn) + ' · 【报告里的分期原文】' + esc(u.spigelmanVerbatimText) + ' ｜ 十二指肠腺瘤 ' + esc(u.duodenalPolypCount != null ? u.duodenalPolypCount + ' 枚' : '—') + '（最大 ' + fmtNum(u.duodenalMaxMm, 1) + ' mm）｜ 胃底腺息肉 ' + esc(u.fundicGlandPolypCount != null ? u.fundicGlandPolypCount + ' 枚' : '—') + '</strong>' +
          '<p class="item-body">十二指肠乳头/壶腹部侧视镜原文：' + esc(u.ampullaVerbatimText || '—') + '</p>' +
          '<p class="item-body">活检病理原文：' + esc(u.pathologyVerbatimText || '—') + '</p>' +
          '<small>下次复查说明原文：' + esc(u.nextDueNote || '—') + (u.org ? ' · ' + esc(u.org) : '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无胃十二指肠镜记录</li>') + '</ul>' +
    '</section>'
  }

  function renderTrials(prof, sub) {
    if (sub === 'saved') {
      var saved = prof.savedTrials || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>已收藏待问临床研究（' + saved.length + ' 项）</h2><p>登记状态一律未核实，仅供患者与家属在复诊时与主诊医生讨论</p></div></div>' +
        '<ul class="list">' + (saved.map(function (s) {
          return '<li><div><strong>' + esc(s.nctId) + '</strong> <span class="tag ok">' + esc(s.tierLabel) + '</span><small>' + esc(s.statusNote || '登记状态，未核实') + ' · 命中 ' + esc(s.matchedCount) + '/' + esc(s.checkedCount) + '（待确认 ' + esc(s.unknownCount) + '）</small></div></li>'
        }).join('') || '<li class="muted">暂无已收藏研究</li>') + '</ul>' +
      '</section>'
    }

    var TM = window.TRIAL_MATCH || window.FapTrialMatch
    var records = state.trialRecords || data().TRIAL_SAMPLES || []
    var kw = (state.trialPrefs.keyword || '').trim().toLowerCase()
    var filtered = records.filter(function (r) {
      if (!kw) return true
      return JSON.stringify(r).toLowerCase().includes(kw)
    })

    var cardsHtml = filtered.map(function (r) {
      var sc = TM ? TM.score(r, state.trialPrefs) : { pct: null, tier: '需补充信息', items: [], reason: '' }
      var scoreText = sc.pct == null ? '待补' : (sc.pct + '%')
      var tierCls = sc.pct >= 75 ? 'ok' : (sc.pct === 0 ? 'warn' : '')
      var evHtml = (sc.items || []).map(function (it) {
        return '<li><b>' + esc(it.state) + '</b> <span>' + esc(it.label) + '</span><small>' + esc(it.got) + '</small></li>'
      }).join('')
      return '<div class="trial-card">' +
        '<div class="tc-main">' +
          '<div class="tc-head"><h3>' + esc(r.title || r.fullTitle) + '</h3><span class="tag">' + esc(r.nctId) + '</span>' + (r.hasChinaSite ? '<span class="tag ok">含中国/港澳台中心</span>' : '') + '</div>' +
          '<p class="tc-meta">' + esc((r.phases || (r.phase ? [r.phase] : [])).join('/') || '未注明分期') + ' · ' + esc(r.studyType || r.rawStudyType || '') + ' · ' + esc(r.overallStatus || r.statusNote || '登记状态，未核实') + '</p>' +
          '<p class="tc-sub">干预/观察方案：' + esc((r.interventions || []).join(' / ') || '—') + '</p>' +
          '<ul class="tc-ev">' + evHtml + '</ul>' +
          '<div class="tc-foot"><span>' + esc(sc.reason) + '</span><a class="btn-mini" href="' + esc(r.sourceUrl || r.url || '#') + '" target="_blank" rel="noopener noreferrer">官方登记页 ↗</a></div>' +
        '</div>' +
        '<div class="tc-score ' + tierCls + '"><small>登记字段符合度</small><strong>' + esc(scoreText) + '</strong><span>' + esc(sc.tier) + '</span><em>' + esc(sc.ok) + ' / ' + esc(sc.m) + ' 项对得上</em></div>' +
      '</div>'
    }).join('')

    return '<section class="card">' +
      '<div class="card-head"><div><h2>家族性腺瘤性息肉病（FAP）临床研究粗筛对照（快照共 ' + (state.trialSnapshotTotal || records.length) + ' 项）</h2><p>仅对照客观快照字段；健康志愿者/预防性疫苗试验一律硬排除（0%）；所有登记状态标注「未核实」</p></div></div>' +
      '<div class="toolbar wrap">' +
        '<select id="trial-type" aria-label="研究类型">' +
          '<option value="all"' + (state.trialPrefs.type === 'all' ? ' selected' : '') + '>全部类型</option>' +
          '<option value="interventional"' + (state.trialPrefs.type === 'interventional' ? ' selected' : '') + '>干预性研究</option>' +
          '<option value="observational"' + (state.trialPrefs.type === 'observational' ? ' selected' : '') + '>观察性/自然史研究</option>' +
        '</select>' +
        '<select id="trial-region" aria-label="地区偏好">' +
          '<option value="all"' + (state.trialPrefs.region === 'all' ? ' selected' : '') + '>全球多中心</option>' +
          '<option value="china"' + (state.trialPrefs.region === 'china' ? ' selected' : '') + '>优先含中国/港澳台中心</option>' +
        '</select>' +
        '<select id="trial-subtype" aria-label="研究方向偏好">' +
          '<option value="all"' + (state.trialPrefs.subtype === 'all' ? ' selected' : '') + '>全部 FAP 研究方向</option>' +
          '<option value="fap_chemoprev_polyp"' + (state.trialPrefs.subtype === 'fap_chemoprev_polyp' ? ' selected' : '') + '>息肉负荷化学预防（eRAPA / DFMO / NSAID）</option>' +
          '<option value="fap_duodenal_spigelman"' + (state.trialPrefs.subtype === 'fap_duodenal_spigelman' ? ' selected' : '') + '>十二指肠 Spigelman II–IV 期与壶腹部随访</option>' +
          '<option value="fap_desmoid_pouch"' + (state.trialPrefs.subtype === 'fap_desmoid_pouch' ? ' selected' : '') + '>腹腔/腹壁硬纤维瘤（Desmoid）与 IPAA 储袋</option>' +
          '<option value="fap_pediatric_family_registry"' + (state.trialPrefs.subtype === 'fap_pediatric_family_registry' ? ' selected' : '') + '>儿童青少年起筛与家系自然史登记队列</option>' +
        '</select>' +
        '<input type="search" id="trial-kw" value="' + esc(state.trialPrefs.keyword) + '" placeholder="筛选 NCT / APC / Spigelman / Desmoid / eRAPA…">' +
      '</div>' +
      '<div class="trial-list">' + (cardsHtml || '<p class="muted">没有匹配的研究快照</p>') + '</div>' +
    '</section>'
  }

  function renderRecords(prof, sub) {
    if (sub === 'meds') {
      var meds = filterPublicRecords(prof.meds)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>照处方抄录的在服药物与营养支持台账</h2><p>固定标注「以处方为准」；本台不计算、不换算、不提示加量或减量</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-med">＋ 照处方抄录药物</button></div>' +
        '<ul class="list">' + (meds.map(function (m) {
          return '<li><div><strong>' + esc(m.name) + '</strong><p class="item-body">' + esc(m.schedule || '') + '</p><small>起始日期：' + esc(m.since || '—') + (m.note ? ' · ' + esc(m.note) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无在服药物记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'hospitals') {
      var hs = prof.hospitals || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>就诊医院与遗传性大肠癌／内镜／硬纤维瘤 MDT 团队联络备忘</h2><p>记录结直肠外科（储袋门诊）、消化内镜中心、儿童消化科、医学遗传中心与软组织肿瘤 MDT 随访点</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-hospital">＋ 登记就诊医院</button></div>' +
        '<ul class="list">' + (hs.map(function (h) {
          return '<li><div><strong>' + esc(h.name) + '</strong><small>' + esc(h.dept || '') + (h.contact ? ' · ' + esc(h.contact) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无医院记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'import') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>本机内镜／影像／化验文本解析（候选核对入库）</h2><p>粘贴结肠镜（结肠息肉枚数、直肠息肉枚数）、胃十二指肠镜、硬纤维瘤 MRI 或血常规文本，在本机抽取 FAP 核心指标候选（in_use=0），核对后再写入事实层</p></div></div>' +
        '<textarea id="local-import-text" rows="5" placeholder="示例：\n2026-11-28\n结肠息肉枚数: 180 枚\n直肠息肉枚数: 40 枚\n十二指肠息肉枚数: 6 枚\n血红蛋白: 129 g/L"></textarea>' +
        '<div class="card-foot-actions"><button type="button" class="btn-primary" data-action="run-local-extract">本机抽取候选</button></div>' +
        (state.lastImportCandidates.length
          ? '<ul class="list">' + state.lastImportCandidates.map(function (c) {
              return '<li><div><strong>' + esc(c.metricCode) + ' = ' + esc(c.valueNum) + ' ' + esc(c.unitRaw || '') + '</strong><small>日期：' + esc(c.occurredAt || '未识别') + ' · 原文：' + esc(c.sourceText || '') + '</small></div></li>'
            }).join('') + '</ul>'
          : '') +
      '</section>'
    }

    var reps = filterPublicRecords(prof.reports)
    var docs = filterPublicRecords(prof.docs)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>核心检查报告原文摘录（' + reps.length + ' 份）</h2><p>APC 基因检测、分部位结肠镜/储袋镜、侧视十二指肠镜（Spigelman 原文）与腹部 MRI 硬纤维瘤关键原文摘录</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-doc">＋ 登记资料原件</button></div>' +
      '<ul class="list">' + (reps.map(function (r) {
        return '<li><div><strong>' + esc(r.title) + '</strong> <span class="tag ok">' + esc(r.sourceState || '原件已登记') + '</span><p class="item-body">' + esc(r.keyFinding || '') + '</p><small>' + esc(r.reportedOn || '') + ' · ' + esc(r.kind || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无报告摘要</li>') + '</ul>' +
      '<h3 class="sub-h3">已登记原件清单（' + docs.length + ' 件）</h3>' +
      '<ul class="list">' + (docs.map(function (d) {
        return '<li><div><strong>' + esc(d.name) + '</strong> <span class="tag">' + esc(d.state || '已登记') + '</span><small>' + esc(d.docType || '') + ' · ' + esc(d.docDate || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无原件登记</li>') + '</ul>' +
    '</section>'
  }

  function renderVisits(prof, sub) {
    if (sub === 'feelings') {
      var feels = prof.feelings || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>患者与代记家长私密感受区（严格三出口隔离）</h2><p>本区记录缺省标记 is_private=1，绝对不会出现在看板摘要、复诊导出或 AI 对话上下文中</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-feeling">＋ 写一条私密记录</button></div>' +
        '<ul class="list">' + (feels.map(function (f) {
          return '<li><div><strong>' + esc(f.topic || '私密随记') + '</strong> <span class="tag warn">🔒 私密隔离</span><p class="item-body">' + esc(f.body || '') + '</p><small>' + esc(f.notedOn || '') + ' · ' + esc(f.author || '患者/代记家长') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无私密记录</li>') + '</ul>' +
      '</section>'
    }

    var prep = filterPublicRecords(prof.visitPrep)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>结直肠外科／消化内镜／遗传咨询复诊待问问题清单（' + prep.length + ' 条）</h2><p>提前列好要带去门诊的内镜/MRI 原件与待问问题，一键生成脱敏复诊草稿</p></div>' +
      '<div class="toolbar"><button type="button" class="btn-ghost" data-action="add-visit-prep">＋ 新增待问问题</button><button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理</button></div></div>' +
      '<ul class="list">' + (prep.map(function (v) {
        return '<li><div><strong>' + esc(v.content) + '</strong> <span class="tag ' + (v.answeredOn ? 'ok' : '') + '">' + (v.answeredOn ? '已答复' : '待问') + '</span><small>来源：' + esc(v.sourceRef || '患者/家长整理') + ' · ' + esc(v.addedOn || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无复诊问题</li>') + '</ul>' +
    '</section>'
  }

  function openDialog(title, bodyHtml, onSubmit) {
    var dlg = $('#dialog'), t = $('#dialog-title'), b = $('#dialog-body'), form = $('#dialog-form')
    if (!dlg || !form) return
    t.textContent = title
    b.innerHTML = bodyHtml
    form.onsubmit = function (ev) {
      ev.preventDefault()
      var fd = new FormData(form)
      var obj = {}
      fd.forEach(function (v, k) { obj[k] = v })
      onSubmit(obj)
      dlg.close()
    }
    dlg.showModal()
  }

  function persistRecord(kind, payload, localApply) {
    var prof = currentProfile()
    localApply(prof)
    render()
    if (window.FAP_LIVE_API) {
      fetch((window.FAP_API_BASE || '') + '/api/records', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ kind: kind, profileKey: prof.id, payload: payload })
      }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status)
        showToast('已写入本机 SQLite 数据库')
      }).catch(function () {
        showToast('已在当前页面更新（离线演示态）')
      })
    } else {
      showToast('已保存至当前演示档案')
    }
  }

  function handleAction(act, el) {
    var prof = currentProfile()
    var today = data().TODAY || '2026-11-28'

    if (act === 'go-page') {
      var to = el.getAttribute('data-to')
      if (to) { state.page = to; render() }
      return
    }
    if (act === 'draft-visit') { postDraftToAgent(buildVisitDraft(prof)); return }

    if (act === 'create-subject') {
      openDialog('新建患者／家系档案',
        '<label class="fld"><span>患者/患儿称呼或化名 *</span><input name="name" required placeholder="如：陈小宇"></label>' +
        '<label class="fld"><span>年龄（岁）</span><input name="ageYears" type="number" min="0" max="100" placeholder="如：15"></label>' +
        '<label class="fld"><span>APC 基因与手术/代记标签</span><input name="tag" placeholder="如：15岁 · APC 胚系变异 · 未手术期 · 妈妈代记"></label>' +
        '<label class="fld"><span>确诊或随访起点日期</span><input name="anchorDate" type="date" value="' + today + '"></label>',
        function (v) {
          var newId = 'fap-' + Date.now().toString(36)
          var newProf = {
            id: newId, name: v.name.trim(), ageYears: v.ageYears ? Number(v.ageYears) : null, isDemo: false,
            tag: v.tag || '新建家族性腺瘤性息肉病（FAP）患者与家系随访档案', headline: v.name.trim() + ' 的本机随访档案，可陆续录入 APC 基因原文、分部位肠镜息肉负荷（不合并总数）、Spigelman 原文、IRA/IPAA 术式与储袋功能及家系筛查提醒。',
            anchorDate: v.anchorDate || today, anchorLabel: '建档起点', dashKeys: ['COLON_POLYP_COUNT', 'RECTUM_POLYP_COUNT', 'SPIGELMAN_DUODENAL_STAGE_GRADE', 'COLORECTAL_POLYP_BURDEN_GRADE'],
            fapGeneticRecord: {}, colonoscopies: [], upperGiLogs: [], surgeries: [], treatments: [], pouchFollowups: [], desmoidScreens: [], familyMatrix: [], growthNutritionLogs: [], labs: [], meds: [], visitPrep: [], feelings: [], reports: [], docs: [], hospitals: [], savedTrials: []
          }
          data().profiles.push(newProf)
          state.profileId = newId
          render()
          if (window.FAP_LIVE_API) {
            fetch((window.FAP_API_BASE || '') + '/api/subjects', {
              method: 'POST', headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ profileKey: newId, name: newProf.name, ageYears: newProf.ageYears, tag: newProf.tag, anchorDate: newProf.anchorDate })
            }).then(function () { showToast('新档案已持久化至本机 SQLite') }).catch(function () {})
          } else { showToast('已新建患者档案：' + newProf.name) }
        })
      return
    }

    if (act === 'add-lab') {
      var cat = el.getAttribute('data-cat') || ''
      var opts = metricDefs().filter(function (d) { return !cat || d.category === cat }).map(function (d) {
        return '<option value="' + esc(d.key) + '">' + esc(shortTitleOf(d)) + '（' + esc(d.unit) + '）</option>'
      }).join('')
      openDialog('登记化验或分部位内镜/观察数值',
        '<label class="fld"><span>选择指标 *</span><select name="metricKey">' + opts + '</select></label>' +
        '<label class="fld"><span>日期 *</span><input name="date" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>测量/观察数值 *</span><input name="value" type="number" step="any" required placeholder="输入客观数值"></label>' +
        '<label class="fld"><span>随访阶段或检查部位说明</span><input name="carePhase" placeholder="如：年度全结肠镜 / IPAA储袋随访"></label>' +
        '<label class="fld"><span>检验/内镜机构或备注</span><input name="note" placeholder="选填"></label>',
        function (v) {
          var d = defOf(v.metricKey)
          var rec = { metricKey: v.metricKey, date: v.date || today, value: Number(v.value), unit: d ? d.unit : '', carePhase: v.carePhase || '随访期', method: '手工登记', org: '患者/家长代记', note: v.note || '' }
          persistRecord('lab', rec, function (p) { p.labs = (p.labs || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-treatment') {
      openDialog('记录预防性手术（IRA/IPAA）或内镜减瘤事件（同步一图秀泳道）',
        '<label class="fld"><span>手术/干预类别 *</span><select name="courseKind">' +
          '<option value="surgery_ipaa">全直肠结肠切除 + 回肠储袋-肛管吻合术（IPAA）</option>' +
          '<option value="surgery_ira">全结肠切除 + 回肠-直肠吻合术（IRA）</option>' +
          '<option value="endoscopic_polypectomy">内镜下分部位息肉切除 / 冷圈套减瘤（EMR/CSP）</option>' +
          '<option value="duodenectomy_ampullectomy">十二指肠或壶腹部专科手术/内镜处理</option>' +
          '<option value="other">其他随访手术/内镜事件</option>' +
        '</select></label>' +
        '<label class="fld"><span>简短标题（用于泳道展示）*</span><input name="title" required placeholder="如：IPAA 回肠J型储袋重建 / 结肠镜EMR减瘤"></label>' +
        '<label class="fld"><span>手术或内镜记录原文抄录</span><textarea name="procedureText" rows="2" placeholder="照手术记录或内镜报告抄录（若是 IRA 改 IPAA，旧记录将保留并标已被取代）"></textarea></label>' +
        '<label class="fld"><span>日期 *</span><input name="startDate" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>术式变更追溯说明（选填）</span><input name="supersedeReasonText" placeholder="如：因残留直肠腺瘤增多由 IRA 改行 IPAA"></label>',
        function (v) {
          var rec = { courseKind: v.courseKind, title: v.title.trim(), surgeryTypeCode: v.courseKind === 'surgery_ira' ? 'IRA' : (v.courseKind === 'surgery_ipaa' ? 'IPAA' : 'ENDOSCOPIC'), procedureText: v.procedureText || '', startDate: v.startDate || today, endDate: null, supersedeReasonText: v.supersedeReasonText || '', statusText: '当前记录', org: '患者/家长代记' }
          persistRecord('treatment', rec, function (p) {
            p.surgeries = (p.surgeries || []).concat([rec])
            p.treatments = p.surgeries
          })
        })
      return
    }

    if (act === 'add-colonoscopy') {
      openDialog('登记分部位肠镜报告（结肠与直肠/储袋分列 · 不合并息肉总数）',
        '<label class="fld"><span>检查日期 *</span><input name="examinedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>内镜类型 *</span><select name="scopeKind"><option value="full_colonoscopy">全结肠镜（未手术期：结肠+直肠分列）</option><option value="rectal_remnant_scope">IRA 术后残留直肠镜（结肠已切除）</option><option value="ileal_pouch_scope">IPAA 术后回肠储袋镜（结直肠已切除）</option></select></label>' +
        '<label class="fld"><span>结肠段息肉枚数（枚，术后无结肠段填 0）</span><input name="colonPolypCount" type="number" min="0" value="0"></label>' +
        '<label class="fld"><span>结肠最大息肉径 (mm)</span><input name="colonMaxMm" type="number" step="0.1" value="0"></label>' +
        '<label class="fld"><span>直肠／残留直肠／储袋息肉枚数（枚）</span><input name="rectumPolypCount" type="number" min="0" value="0"></label>' +
        '<label class="fld"><span>直肠／储袋最大息肉径 (mm)</span><input name="rectumMaxMm" type="number" step="0.1" value="0"></label>' +
        '<label class="fld"><span>肠道准备 Boston 评分（0–9 分）</span><input name="bostonPrepScore" type="number" min="0" max="9" value="8"></label>' +
        '<label class="fld"><span>活检病理报告原文照抄</span><input name="pathologyVerbatimText" placeholder="如：管状腺瘤伴低级别上皮内瘤变"></label>',
        function (v) {
          var rec = {
            examinedOn: v.examinedOn || today,
            scopeKind: v.scopeKind || 'full_colonoscopy',
            colonPolypCount: v.colonPolypCount !== '' ? Number(v.colonPolypCount) : null,
            colonMaxMm: v.colonMaxMm !== '' ? Number(v.colonMaxMm) : null,
            colonRemovedCount: 0,
            rectumPolypCount: v.rectumPolypCount !== '' ? Number(v.rectumPolypCount) : null,
            rectumMaxMm: v.rectumMaxMm !== '' ? Number(v.rectumMaxMm) : null,
            rectumRemovedCount: 0,
            polypBurdenGrade: Number(v.colonPolypCount || 0) > 100 ? 2 : (Number(v.rectumPolypCount || 0) > 0 ? 1 : 0),
            bostonPrepScore: v.bostonPrepScore !== '' ? Number(v.bostonPrepScore) : 8,
            pathologyVerbatimText: v.pathologyVerbatimText || '待补病理报告原文',
            sourceLabel: '内镜报告原件',
            org: '患者/家长代记'
          }
          persistRecord('colonoscopy', rec, function (p) { p.colonoscopies = (p.colonoscopies || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-upper-gi') {
      openDialog('登记胃十二指肠镜报告（只照抄报告里的 Spigelman 分期原文）',
        '<label class="fld"><span>检查日期 *</span><input name="examinedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>报告里的 Spigelman 分期原文 *</span><input name="spigelmanVerbatimText" required placeholder="如：Spigelman I 期（报告原文照抄）"></label>' +
        '<label class="fld"><span>对应报告分期等级（0–4 对应 0–IV 期）</span><input name="spigelmanDuodenalGrade" type="number" min="0" max="4" value="1"></label>' +
        '<label class="fld"><span>十二指肠腺瘤枚数（枚）</span><input name="duodenalPolypCount" type="number" min="0" value="0"></label>' +
        '<label class="fld"><span>十二指肠最大腺瘤径 (mm)</span><input name="duodenalMaxMm" type="number" step="0.1" value="0"></label>' +
        '<label class="fld"><span>胃底腺息肉枚数（枚）</span><input name="fundicGlandPolypCount" type="number" min="0" value="0"></label>' +
        '<label class="fld"><span>十二指肠乳头／壶腹部侧视镜所见原文</span><input name="ampullaVerbatimText" placeholder="如：壶腹部形态正常"></label>',
        function (v) {
          var rec = {
            examinedOn: v.examinedOn || today,
            spigelmanVerbatimText: v.spigelmanVerbatimText.trim(),
            spigelmanDuodenalGrade: v.spigelmanDuodenalGrade !== '' ? Number(v.spigelmanDuodenalGrade) : 0,
            duodenalPolypCount: v.duodenalPolypCount !== '' ? Number(v.duodenalPolypCount) : 0,
            duodenalMaxMm: v.duodenalMaxMm !== '' ? Number(v.duodenalMaxMm) : 0,
            fundicGlandPolypCount: v.fundicGlandPolypCount !== '' ? Number(v.fundicGlandPolypCount) : 0,
            ampullaVerbatimText: v.ampullaVerbatimText || '',
            pathologyVerbatimText: '照录胃十二指肠镜报告',
            org: '患者/家长代记'
          }
          persistRecord('upper_gi', rec, function (p) { p.upperGiLogs = (p.upperGiLogs || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-pouch-followup') {
      openDialog('登记术后储袋排便功能与储袋炎随访',
        '<label class="fld"><span>记录日期 *</span><input name="loggedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>当时所处术式</span><input name="activeSurgeryText" value="IPAA 时期（回肠 J 型储袋术后）"></label>' +
        '<label class="fld"><span>白天排便次数（次/日）*</span><input name="daytimeBmFreq" type="number" step="0.5" value="6" required></label>' +
        '<label class="fld"><span>夜间排便次数（次/夜）*</span><input name="nighttimeBmFreq" type="number" step="0.5" value="1" required></label>' +
        '<label class="fld"><span>夜间渗漏情况</span><select name="nightLeakLabel"><option value="none">无夜间渗漏</option><option value="rare">偶尔微量渗漏</option><option value="occasional">间断有夜间渗漏</option><option value="frequent">经常夜间渗漏</option></select></label>' +
        '<label class="fld"><span>近 12 个月储袋炎事件次数（次）</span><input name="pouchitisEvents12m" type="number" min="0" value="0"></label>' +
        '<label class="fld"><span>护垫使用与饮食耐受备注</span><input name="padUseText"></label>',
        function (v) {
          var rec = {
            loggedOn: v.loggedOn || today,
            activeSurgeryText: v.activeSurgeryText || 'IPAA 时期',
            daytimeBmFreq: Number(v.daytimeBmFreq || 0),
            nighttimeBmFreq: Number(v.nighttimeBmFreq || 0),
            nightLeakLabel: v.nightLeakLabel || 'none',
            pouchitisEvents12m: Number(v.pouchitisEvents12m || 0),
            padUseText: v.padUseText || '',
            desmoidPouchGrade: Number(v.pouchitisEvents12m || 0) > 0 ? 2 : 1,
            sourceLabel: '患者自述与门诊随访',
            org: '患者/家长代记'
          }
          persistRecord('pouch_followup', rec, function (p) { p.pouchFollowups = (p.pouchFollowups || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-desmoid-screen') {
      openDialog('登记硬纤维瘤（Desmoid）CT/MRI、儿童期 AFP 与甲状腺/CHRPE 肠外随访',
        '<label class="fld"><span>检查日期 *</span><input name="screenedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>硬纤维瘤部位描述（无病灶填未见）</span><input name="desmoidLocationText" value="腹腔/腹壁监测"></label>' +
        '<label class="fld"><span>硬纤维瘤影像最大径 (mm，无病灶填 0)</span><input name="desmoidMaxMm" type="number" step="0.1" value="0"></label>' +
        '<label class="fld"><span>腹部 CT/MRI 报告原文摘录</span><input name="desmoidImagingNote"></label>' +
        '<label class="fld"><span>甲状腺结节最大径 (mm，只照抄报告不自判分级)</span><input name="thyroidNoduleMaxMm" type="number" step="0.1" value="0"></label>' +
        '<label class="fld"><span>血清 TSH (mIU/L)</span><input name="serumTshMiuL" type="number" step="0.01" value="2.10"></label>' +
        '<label class="fld"><span>儿童期血清 AFP (ng/mL，选填)</span><input name="serumAfpNgMl" type="number" step="0.1"></label>' +
        '<label class="fld"><span>甲状腺超声与眼底 CHRPE 原文</span><input name="thyroidChrpeNote"></label>',
        function (v) {
          var rec = {
            screenedOn: v.screenedOn || today,
            trackKind: 'desmoid_mri_ct',
            desmoidLocationText: v.desmoidLocationText || '',
            desmoidMaxMm: v.desmoidMaxMm !== '' ? Number(v.desmoidMaxMm) : 0,
            desmoidImagingNote: v.desmoidImagingNote || '',
            serumAfpNgMl: v.serumAfpNgMl !== '' ? Number(v.serumAfpNgMl) : null,
            liverUsMaxMm: 0,
            thyroidNoduleMaxMm: v.thyroidNoduleMaxMm !== '' ? Number(v.thyroidNoduleMaxMm) : 0,
            serumTshMiuL: v.serumTshMiuL !== '' ? Number(v.serumTshMiuL) : null,
            thyroidChrpeNote: v.thyroidChrpeNote || '',
            org: '患者/家长代记'
          }
          persistRecord('desmoid_screen', rec, function (p) { p.desmoidScreens = (p.desmoidScreens || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-family-member') {
      openDialog('登记家系筛查矩阵行（只存关系代称 · 不存亲属姓名 · 只提醒不裁决）',
        '<label class="fld"><span>亲属关系代称（请勿填真实姓名）*</span><input name="relationLabel" required placeholder="如：妹妹（关系代称 · 不存姓名）"></label>' +
        '<label class="fld"><span>年龄或年龄段</span><input name="ageBracketText" placeholder="如：11 岁 / 34 岁"></label>' +
        '<label class="fld"><span>门诊记录的起始筛查年龄原文照抄</span><input name="suggestedStartVerbatim" placeholder="照抄遗传咨询或门诊病历原文"></label>' +
        '<label class="fld"><span>是否已做检测</span><select name="testedState"><option value="no">未检测</option><option value="yes">已检测</option><option value="unknown">待确认</option></select></label>' +
        '<label class="fld"><span>结果状态原文</span><input name="resultStatusVerbatim" placeholder="如：尚未检测 / APC 定点阴性"></label>' +
        '<label class="fld"><span>到点向医生提问的提醒备忘</span><input name="remindVerbatimText" placeholder="如：下次门诊问一句何时安排检测（这一句需要问你的医生）"></label>',
        function (v) {
          var rec = {
            relationLabel: v.relationLabel.trim(),
            ageBracketText: v.ageBracketText || '',
            suggestedStartVerbatim: v.suggestedStartVerbatim || '',
            testedState: v.testedState || 'unknown',
            resultStatusVerbatim: v.resultStatusVerbatim || '',
            remindOn: today,
            remindVerbatimText: v.remindVerbatimText || '这一句需要问你的医生',
            org: '家系筛查协调记录'
          }
          persistRecord('family_member', rec, function (p) { p.familyMatrix = (p.familyMatrix || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-growth-nutrition') {
      openDialog('登记生长发育、身高体重 BMI 与血红蛋白/铁蛋白记录',
        '<label class="fld"><span>测量日期 *</span><input name="measuredOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>身高 (cm)</span><input name="heightCm" type="number" step="0.1"></label>' +
        '<label class="fld"><span>体重 (kg)</span><input name="weightKg" type="number" step="0.1"></label>' +
        '<label class="fld"><span>血红蛋白 Hb (g/L)</span><input name="hemoglobinGL" type="number" step="1"></label>' +
        '<label class="fld"><span>血清铁蛋白 (ng/mL)</span><input name="ferritinNgMl" type="number" step="0.1"></label>' +
        '<label class="fld"><span>夜间连续睡眠时长 (小时/夜)</span><input name="sleepHours" type="number" step="0.1" value="8.0"></label>' +
        '<label class="fld"><span>术后水电解质与饮食营养备注</span><input name="dietHydrationNote"></label>',
        function (v) {
          var h = v.heightCm !== '' ? Number(v.heightCm) : null
          var w = v.weightKg !== '' ? Number(v.weightKg) : null
          var bmi = (h && w) ? Number((w / ((h / 100) * (h / 100))).toFixed(1)) : null
          var rec = {
            measuredOn: v.measuredOn || today,
            heightCm: h,
            weightKg: w,
            bmiVal: bmi,
            hemoglobinGL: v.hemoglobinGL !== '' ? Number(v.hemoglobinGL) : null,
            ferritinNgMl: v.ferritinNgMl !== '' ? Number(v.ferritinNgMl) : null,
            sleepHours: v.sleepHours !== '' ? Number(v.sleepHours) : null,
            dietHydrationNote: v.dietHydrationNote || '',
            org: '患者/家长代记'
          }
          persistRecord('growth_nutrition', rec, function (p) { p.growthNutritionLogs = (p.growthNutritionLogs || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-visit-prep') {
      openDialog('新增复诊待问问题',
        '<label class="fld"><span>问题内容 *</span><textarea name="content" rows="3" required placeholder="输入下次复诊想问结直肠外科/消化内镜/遗传咨询医生的问题"></textarea></label>' +
        '<label class="fld"><span>关联记录</span><input name="sourceRef" placeholder="如：分部位肠镜息肉变化 / Spigelman III期随访 / 家系亲属检测"></label>',
        function (v) {
          var rec = { kind: 'question', content: v.content.trim(), sourceRef: v.sourceRef || '患者/家长整理', addedOn: today, answeredOn: null, selectedForExport: true }
          persistRecord('visit_prep', rec, function (p) { p.visitPrep = (p.visitPrep || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-feeling') {
      openDialog('写一条私密感受（严格三出口隔离）',
        '<label class="fld"><span>主题</span><input name="topic" placeholder="如：肠镜清肠准备或术后出差的心情"></label>' +
        '<label class="fld"><span>内容 *</span><textarea name="body" rows="3" required></textarea></label>',
        function (v) {
          var rec = { kind: 'feel', notedOn: today, topic: v.topic || '私密随记', body: v.body.trim(), author: '患者/代记家长', private: true }
          persistRecord('feeling', rec, function (p) { p.feelings = [rec].concat(p.feelings || []) })
        })
      return
    }

    if (act === 'add-med') {
      openDialog('照处方抄录在服药物或营养补充剂',
        '<label class="fld"><span>药物名称 *</span><input name="name" required placeholder="如：多糖铁复合物胶囊 / 复合乳酸菌胶囊"></label>' +
        '<label class="fld"><span>处方医嘱原文（以处方为准）</span><input name="schedule" placeholder="如：每日 1 次，每次 1 粒（以处方为准）"></label>' +
        '<label class="fld"><span>开具科室/备注</span><input name="note"></label>',
        function (v) {
          var rec = { name: v.name.trim(), schedule: v.schedule || '以处方为准', since: today, note: v.note || '' }
          persistRecord('med', rec, function (p) { p.meds = (p.meds || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-doc') {
      openDialog('登记资料原件',
        '<label class="fld"><span>文件名称 *</span><input name="name" required placeholder="如：2026-11-28_全结肠镜与胃十二指肠镜报告.pdf"></label>' +
        '<label class="fld"><span>资料类型</span><input name="docType" value="内镜/基因/MRI报告原件"></label>',
        function (v) {
          var rec = { name: v.name.trim(), docType: v.docType || '检查报告原件', docDate: today, state: '已登记' }
          persistRecord('doc', rec, function (p) { p.docs = [rec].concat(p.docs || []) })
        })
      return
    }

    if (act === 'add-hospital') {
      openDialog('登记就诊医院与专科门诊',
        '<label class="fld"><span>医院名称 *</span><input name="name" required></label>' +
        '<label class="fld"><span>科室</span><input name="dept" placeholder="如：结直肠外科（储袋门诊）/ 消化内镜中心 / 医学遗传中心"></label>' +
        '<label class="fld"><span>门诊时间/联络备忘</span><input name="contact"></label>',
        function (v) {
          var rec = { name: v.name.trim(), dept: v.dept || '', contact: v.contact || '' }
          prof.hospitals = (prof.hospitals || []).concat([rec])
          render()
          if (window.FAP_LIVE_API) {
            fetch((window.FAP_API_BASE || '') + '/api/hospitals', {
              method: 'POST', headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ profileKey: prof.id, name: rec.name, dept: rec.dept, contact: rec.contact })
            }).catch(function () {})
          }
          showToast('已登记就诊医院')
        })
      return
    }

    if (act === 'run-local-extract') {
      var txt = ($('#local-import-text') && $('#local-import-text').value) || ''
      if (!txt.trim()) { showToast('请先粘贴报告文本'); return }
      var found = []
      var lines = txt.split(/\r?\n/)
      var curDate = today
      lines.forEach(function (line) {
        var dm = line.match(/(\d{4}-\d{2}-\d{2})/)
        if (dm) curDate = dm[1]
        metricDefs().forEach(function (d) {
          var m = line.match(new RegExp('(?:' + d.key + '|' + shortTitleOf(d).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')\\s*[:：\\s]\\s*([+-]?\\d+(?:\\.\\d+)?)', 'i'))
          if (m) found.push({ metricCode: d.key, valueNum: Number(m[1]), unitRaw: d.unit, occurredAt: curDate, sourceText: line.trim() })
        })
      })
      state.lastImportCandidates = found
      render()
      showToast(found.length ? '本机抽取 ' + found.length + ' 条候选' : '未识别出家族性腺瘤性息肉病核心指标')
    }
  }

  function render() {
    var prof = currentProfile()
    var sel = $('#profile-select')
    if (sel) {
      sel.innerHTML = (data().profiles || []).map(function (p) {
        return '<option value="' + esc(p.id) + '"' + (p.id === prof.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'
      }).join('')
    }
    var meta = $('#profile-meta')
    if (meta) meta.textContent = prof.tag || ''

    var nav = $('#nav')
    if (nav) {
      nav.innerHTML = NAV_ITEMS.map(function (item) {
        return '<button type="button" class="nav-btn' + (state.page === item.key ? ' active' : '') + '" data-nav="' + item.key + '"><span>' + esc(item.label) + '</span><small>' + esc(item.sub) + '</small></button>'
      }).join('')
    }

    var curNav = NAV_ITEMS[0]
    for (var i = 0; i < NAV_ITEMS.length; i++) if (NAV_ITEMS[i].key === state.page) curNav = NAV_ITEMS[i]
    if ($('#page-title')) $('#page-title').textContent = curNav.label
    if ($('#page-sub')) $('#page-sub').textContent = curNav.sub

    var curSub = state.sub[curNav.key] || curNav.subs[0].key
    var subtabs = $('#subtabs')
    if (subtabs) {
      subtabs.innerHTML = curNav.subs.map(function (s) {
        return '<button type="button" role="tab" class="subtab' + (curSub === s.key ? ' active' : '') + '" aria-selected="' + (curSub === s.key ? 'true' : 'false') + '" data-sub="' + s.key + '">' + esc(s.label) + '</button>'
      }).join('')
    }

    var main = $('#main')
    if (main) {
      if (state.page === 'dashboard') main.innerHTML = renderDashboard(prof, curSub)
      else if (state.page === 'metrics') main.innerHTML = renderMetrics(prof, curSub)
      else if (state.page === 'timeline') main.innerHTML = renderTimeline(prof, curSub)
      else if (state.page === 'treatment') main.innerHTML = renderTreatment(prof, curSub)
      else if (state.page === 'care') main.innerHTML = renderCare(prof, curSub)
      else if (state.page === 'trials') main.innerHTML = renderTrials(prof, curSub)
      else if (state.page === 'records') main.innerHTML = renderRecords(prof, curSub)
      else if (state.page === 'visits') main.innerHTML = renderVisits(prof, curSub)
    }
  }

  function bindEvents() {
    document.addEventListener('click', function (ev) {
      var navBtn = ev.target.closest('[data-nav]')
      if (navBtn) { state.page = navBtn.getAttribute('data-nav'); render(); return }

      var subBtn = ev.target.closest('[data-sub]')
      if (subBtn) { state.sub[state.page] = subBtn.getAttribute('data-sub'); render(); return }

      var flipCard = ev.target.closest('[data-flip]')
      if (flipCard) {
        var k = flipCard.getAttribute('data-flip')
        state.flipped[k] = !state.flipped[k]
        flipCard.classList.toggle('flipped', state.flipped[k])
        return
      }

      var dot = ev.target.closest('[data-pin-metric]')
      if (dot) {
        var mk = dot.getAttribute('data-pin-metric'), idx = Number(dot.getAttribute('data-pin-idx'))
        var def = defOf(mk), rows = labsFor(currentProfile(), mk, state.range)
        if (def && rows[idx]) {
          state.pinnedPoint = { title: shortTitleOf(def), date: rows[idx].date, value: fmtNum(rows[idx].value, def.decimals), unit: def.unit, org: rows[idx].org }
          render()
        }
        return
      }

      var actBtn = ev.target.closest('[data-action]')
      if (actBtn) { handleAction(actBtn.getAttribute('data-action'), actBtn); return }
    })

    document.addEventListener('change', function (ev) {
      var t = ev.target
      if (t.id === 'profile-select') {
        state.profileId = t.value
        var prof = currentProfile()
        state.sel = (prof.dashKeys && prof.dashKeys.length) ? prof.dashKeys.slice() : ['COLON_POLYP_COUNT', 'RECTUM_POLYP_COUNT', 'SPIGELMAN_DUODENAL_STAGE_GRADE', 'COLORECTAL_POLYP_BURDEN_GRADE']
        state.pinnedPoint = null
        render()
      } else if (t.id === 'chart-range') {
        state.range = t.value; render()
      } else if (t.id === 'toggle-episodes') {
        state.showEpisodes = t.checked; render()
      } else if (t.hasAttribute('data-pick-metric')) {
        var k = t.getAttribute('data-pick-metric')
        var idx = state.sel.indexOf(k)
        if (t.checked && idx < 0) state.sel.push(k)
        if (!t.checked && idx >= 0) state.sel.splice(idx, 1)
        render()
      } else if (t.id === 'trial-type') { state.trialPrefs.type = t.value; render()
      } else if (t.id === 'trial-region') { state.trialPrefs.region = t.value; render()
      } else if (t.id === 'trial-subtype') { state.trialPrefs.subtype = t.value; render() }
    })

    document.addEventListener('input', function (ev) {
      if (ev.target.id === 'trial-kw') { state.trialPrefs.keyword = ev.target.value; render() }
    })

    if ($('#btn-theme')) $('#btn-theme').onclick = function () {
      state.themeIdx = (state.themeIdx + 1) % THEMES.length
      document.documentElement.setAttribute('data-theme', THEMES[state.themeIdx])
    }
    if ($('#btn-font')) $('#btn-font').onclick = function () {
      state.largeFont = !state.largeFont
      document.body.classList.toggle('large', state.largeFont)
    }
    if ($('#btn-menu')) $('#btn-menu').onclick = function () {
      var sb = $('#sidebar'); if (sb) sb.classList.toggle('open')
    }
    if ($('#agent-toggle')) $('#agent-toggle').onclick = function () {
      var p = $('#agent-pane'); if (p) p.classList.toggle('collapsed')
    }
    if ($('#btn-agent-close')) $('#btn-agent-close').onclick = function () {
      var p = $('#agent-pane'); if (p) p.classList.add('collapsed')
    }
    if ($('#btn-agent-send')) $('#btn-agent-send').onclick = function () {
      var inp = $('#agent-input'), body = $('#agent-body')
      if (!inp || !body || !inp.value.trim()) return
      var txt = inp.value.trim()
      body.innerHTML += '<div class="agent-msg user">' + esc(txt) + '</div>' +
        '<div class="agent-msg bot">（演示模式）已收到脱敏复诊草稿；在 DSH Desktop 宿主态中，右侧将直接承接原生 AI 对话引擎。</div>'
      inp.value = ''
      body.scrollTop = body.scrollHeight
    }
    if ($('#dialog-close')) $('#dialog-close').onclick = function () { $('#dialog').close() }
    if ($('#dialog-cancel')) $('#dialog-cancel').onclick = function () { $('#dialog').close() }
  }

  window.FAP_APP = {
    info: APP_INFO,
    state: state,
    render: render
  }

  document.addEventListener('DOMContentLoaded', function () {
    bindEvents()
    render()
  })
})()


/* ── 开发版/宿主态数据源（scripts/migrate-public.mjs 注入点；原型无此块）── */
;(function () {
  var apiBase = "__API_BASE__"
  if (location.protocol === 'file:') return
  if (window.parent !== window) {
    var dieIds = ['agent-pane', 'agent-splitter', 'agent-toggle']
    for (var i = 0; i < dieIds.length; i++) {
      var dead = document.getElementById(dieIds[i])
      if (dead && dead.parentNode) dead.parentNode.removeChild(dead)
    }
  }
  window.FAP_API_BASE = apiBase
  fetch(apiBase + '/api/bootstrap').then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status)
    return r.json()
  }).then(function (b) {
    if (!b || !Array.isArray(b.profiles) || !b.profiles.length || b.TODAY == null) throw new Error('bootstrap 形状不符')
    window.FAP_LIVE_API = true
    window.DEMO_DATA.TODAY = b.TODAY
    window.DEMO_DATA.profiles = b.profiles
    if (Array.isArray(b.METRIC_DEFS) && b.METRIC_DEFS.length) window.DEMO_DATA.METRIC_DEFS = b.METRIC_DEFS
    if (Array.isArray(b.METRIC_GROUPS) && b.METRIC_GROUPS.length) window.DEMO_DATA.METRIC_GROUPS = b.METRIC_GROUPS
    var app = window.FAP_APP
    if (app && app.render) {
      app.state.profileId = b.profiles[0].id
      app.render()
    }
  }).catch(function (e) {
    console.warn('[fappal] bootstrap 不可用，继续使用演示数据：', String((e && e.message) || e))
  })
  fetch(apiBase + '/api/trials').then(function (r) {
    return r.ok ? r.json() : null
  }).then(function (t) {
    if (t && Array.isArray(t.records) && t.records.length && window.FAP_APP) {
      window.FAP_APP.state.trialRecords = t.records
      if (t.total) window.FAP_APP.state.trialSnapshotTotal = t.total
      if (window.FAP_APP.state.page === 'trials') window.FAP_APP.render()
    }
  }).catch(function () {})
})()
