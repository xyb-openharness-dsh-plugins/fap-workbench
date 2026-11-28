/**
 * 小息宝 FapPal · 真实 SQLite 持久化层（对应 schema/schema.sql & 0001_initial.sql · 罕见病 R3 #27 家族性腺瘤性息肉病）
 *
 * 硬约束：
 *  1. 迁移只增不改（schema/00*.sql 按编号执行并记录 sha256 账本）；
 *  2. 裸 SELECT 一律 ORDER BY rowid 保证读序确定；
 *  3. 演示种子直接同源读取 public/demo-data.js（开发态回退 prototypes/v0.1/demo-data.js），杜绝两套数据漂移；
 *  4. 三出口私密隔离走 lib/privacy.mjs 的 filterPublicRecords / stripPrivateFromBootstrap；
 *  5. 全部事实写入支持版本字段 ver，新建真实档案写 is_demo = 0 与李小航/孙哲远演示档案并存。
 */
import { DatabaseSync } from 'node:sqlite'
import { readFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'
import { filterPublicRecords, stripPrivateFromBootstrap, countPrivateRecords } from './privacy.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT_DIR = join(HERE, '..')
export const SCHEMA_DIR = join(ROOT_DIR, 'schema')

export function migrationFiles(dir = SCHEMA_DIR) {
  if (!existsSync(dir)) return []
  return readdirSync(dir).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()
}

export function sha256(text) {
  return createHash('sha256').update(text).digest('hex')
}

export function openStore(file) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true })
  const db = new DatabaseSync(file)
  db.exec('PRAGMA foreign_keys = ON;')
  db.exec('PRAGMA journal_mode = WAL;')
  migrate(db)
  return db
}

export function migrate(db, dir = SCHEMA_DIR) {
  db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
    migration TEXT PRIMARY KEY,
    sha256 TEXT NOT NULL,
    applied_at TEXT NOT NULL DEFAULT (datetime('now'))
  );`)
  const applied = new Set(
    db.prepare('SELECT migration FROM schema_migrations ORDER BY rowid').all().map((r) => r.migration),
  )
  const files = migrationFiles(dir)
  let ran = 0
  for (const f of files) {
    if (applied.has(f)) continue
    const sql = readFileSync(join(dir, f), 'utf8')
    db.exec('BEGIN')
    try {
      db.exec(sql)
      db.prepare('INSERT INTO schema_migrations (migration, sha256) VALUES (?,?)').run(f, sha256(sql))
      db.exec('COMMIT')
      ran += 1
    } catch (error) {
      db.exec('ROLLBACK')
      throw new Error(`迁移 ${f} 失败：${error.message}`)
    }
  }
  return { ran, total: files.length }
}

export function closeStore(db) {
  try { db?.close?.() } catch { /* 已关闭 */ }
}

export function tableNames(db) {
  return db.prepare(`SELECT name FROM sqlite_master WHERE type='table'
    AND name NOT LIKE 'sqlite_%' AND name <> 'schema_migrations' ORDER BY name`).all().map((r) => r.name)
}

let _cachedSeed = null
export function loadDemoSeed() {
  if (_cachedSeed) return _cachedSeed
  const cands = [
    join(ROOT_DIR, 'public', 'demo-data.js'),
    join(ROOT_DIR, 'prototypes', 'v0.1', 'demo-data.js'),
  ]
  const file = cands.find((p) => existsSync(p))
  if (!file) throw new Error('找不到 demo-data.js（既无 public/ 也无 prototypes/v0.1/）')
  const code = readFileSync(file, 'utf8')
  const sandbox = { window: {} }
  sandbox.globalThis = sandbox.window
  runInNewContext(code, sandbox, { filename: file })
  if (!sandbox.window.DEMO_DATA) throw new Error('demo-data.js 未导出 DEMO_DATA')
  _cachedSeed = sandbox.window.DEMO_DATA
  return _cachedSeed
}

export function hasDemoData(db) {
  const row = db.prepare('SELECT COUNT(*) AS n FROM subjects WHERE is_demo = 1').get()
  return Number(row?.n || 0) > 0
}

const CHILD_TABLES = [
  'lab_results', 'apc_genetic_profiles', 'colonoscopy_records', 'upper_gi_spigelman_logs',
  'surgery_records', 'pouch_followup_logs', 'desmoid_extraintestinal_screens',
  'family_screening_matrix', 'growth_nutrition_logs', 'feelings_logs', 'visit_prep_items',
  'trials_matches', 'viewpoints', 'reports', 'hospitals', 'documents', 'meds', 'profile_facts',
  'section_titles', 'metric_group_titles',
]

export const DEFAULT_METRIC_GROUPS = [
  { key: 'colorectal_polyp_burden', title: '1. 结直肠息肉负荷（分部位）' },
  { key: 'duodenal_spigelman', title: '2. 胃十二指肠与 Spigelman 监测' },
  { key: 'pouch_bowel_function', title: '3. 预防性手术与储袋排便功能' },
  { key: 'desmoid_monitoring', title: '4. 硬纤维瘤（Desmoid）影像监测' },
  { key: 'pediatric_hepatoblastoma', title: '5. 儿童期肝母细胞瘤 AFP 与超声筛查' },
  { key: 'thyroid_chrpe_extraintestinal', title: '6. 甲状腺与 CHRPE 肠外表现' },
  { key: 'hematology_iron', title: '7. 贫血与铁代谢监测' },
  { key: 'nutrition_growth', title: '8. 青少年生长发育与营养' },
  { key: 'family_screening_adherence', title: '9. 家系筛查与随访依从' },
]

export function seedDemoData(db, { force = false } = {}) {
  if (!force && hasDemoData(db)) {
    const n = db.prepare('SELECT COUNT(*) AS n FROM subjects').get().n
    return { skipped: true, profiles: Number(n) }
  }
  const seed = loadDemoSeed()
  db.exec('BEGIN')
  try {
    if (force) {
      const demoKeys = db.prepare('SELECT profile_key FROM subjects WHERE is_demo = 1 ORDER BY rowid').all().map((r) => r.profile_key)
      for (const k of demoKeys) {
        for (const t of CHILD_TABLES) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(k)
        db.prepare('DELETE FROM subjects WHERE profile_key = ?').run(k)
      }
    }

    const insMetric = db.prepare(`INSERT OR REPLACE INTO metric_defs
      (key, title, category, unit, decimals, chart_mode, change_mode, color, ctcae_term, note, ord)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    ;(seed.METRIC_DEFS || []).forEach((m, idx) => {
      insMetric.run(
        m.key, m.title, m.category, m.unit, m.decimals ?? 1,
        m.chartMode || 'curve', m.changeMode || 'pct',
        m.color || '#1e5a8a', m.ctcaeTerm ?? null, m.note ?? null, idx,
      )
    })

    const insSubject = db.prepare(`INSERT OR REPLACE INTO subjects
      (profile_key, name, age_years, meta, headline, anchor_date, anchor_label, action_plan, dash_keys, created_on, is_demo)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    const insGroupTitle = db.prepare(`INSERT OR REPLACE INTO metric_group_titles
      (profile_key, category, title, ord) VALUES (?,?,?,?)`)
    const insGenetic = db.prepare(`INSERT INTO apc_genetic_profiles
      (profile_key, specimen_date, gene_symbol_text, variant_verbatim_text, genotype_phenotype_text,
       inheritance_origin_text, chrpe_extraintestinal_text, caregiver_proxy_text,
       report_org, report_ref, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insColonoscopy = db.prepare(`INSERT INTO colonoscopy_records
      (profile_key, examined_on, scope_kind, colon_polyp_count, colon_max_mm, colon_removed_count, colon_note_text,
       rectum_polyp_count, rectum_max_mm, rectum_removed_count, rectum_note_text, polyp_burden_grade,
       boston_prep_score, pathology_verbatim_text, source_label, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insUpperGi = db.prepare(`INSERT INTO upper_gi_spigelman_logs
      (profile_key, examined_on, spigelman_verbatim_text, spigelman_duodenal_grade, duodenal_polyp_count,
       duodenal_max_mm, fundic_gland_polyp_count, ampulla_verbatim_text, pathology_verbatim_text,
       next_due_note, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insSurgery = db.prepare(`INSERT INTO surgery_records
      (profile_key, course_kind, title, surgery_type_code, procedure_text, start_date, end_date,
       status_text, superseded_by_code, supersede_reason_text, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insPouch = db.prepare(`INSERT INTO pouch_followup_logs
      (profile_key, logged_on, active_surgery_text, daytime_bm_freq, nighttime_bm_freq,
       night_leak_label, pouchitis_events_12m, pad_use_text, desmoid_pouch_grade, source_label,
       org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insDesmoid = db.prepare(`INSERT INTO desmoid_extraintestinal_screens
      (profile_key, screened_on, track_kind, desmoid_location_text, desmoid_max_mm, desmoid_imaging_note,
       serum_afp_ng_ml, liver_us_max_mm, liver_us_note, thyroid_nodule_max_mm, serum_tsh_miu_l,
       thyroid_chrpe_note, next_due_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insFamily = db.prepare(`INSERT INTO family_screening_matrix
      (profile_key, relation_label, age_bracket_text, suggested_start_verbatim, tested_state,
       result_status_verbatim, remind_on, remind_verbatim_text, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insGrowth = db.prepare(`INSERT INTO growth_nutrition_logs
      (profile_key, measured_on, height_cm, weight_kg, bmi_val, hemoglobin_g_l, ferritin_ng_ml,
       sleep_hours, diet_hydration_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insLab = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, value_text, unit, ref_low, ref_high, method, org, report_id, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insMed = db.prepare(`INSERT INTO meds
      (profile_key, name, schedule_text, since_on, note, is_private, ver)
      VALUES (?,?,?,?,?,?,1)`)
    const insVisit = db.prepare(`INSERT INTO visit_prep_items
      (profile_key, item_kind, content, source_ref, selected_for_export, added_on, answered_on, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,1)`)
    const insFeel = db.prepare(`INSERT INTO feelings_logs
      (profile_key, kind, noted_on, topic, body, author, is_private, ver)
      VALUES (?,?,?,?,?,?,?,1)`)
    const insReport = db.prepare(`INSERT INTO reports
      (profile_key, report_key, title, kind, reported_on, source_state, key_finding, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,1,?)`)
    const insDoc = db.prepare(`INSERT INTO documents
      (profile_key, name, doc_type, doc_date, state, file_path, is_private, created_on)
      VALUES (?,?,?,?,?,?,?,?)`)
    const insHosp = db.prepare(`INSERT INTO hospitals
      (profile_key, name, dept, contact, ver, created_on)
      VALUES (?,?,?,?,?,?)`)
    const insTrial = db.prepare(`INSERT OR REPLACE INTO trials_matches
      (profile_key, nct_id, record_id, snapshot_date, tier_label, matched_count, checked_count, unknown_count,
       evidence_json, status_note, is_saved, user_track_state, saved_on, note)
      VALUES (?,?,?,?,?,?,?,?,?,?,1,'准备问',?,NULL)`)
    const insFact = db.prepare(`INSERT OR REPLACE INTO profile_facts
      (profile_key, fact_key, fact_value, fact_date, is_private, ver)
      VALUES (?,?,?,?,0,1)`)

    const groups = Array.isArray(seed.METRIC_GROUPS) && seed.METRIC_GROUPS.length ? seed.METRIC_GROUPS : DEFAULT_METRIC_GROUPS

    for (const p of seed.profiles || []) {
      const dashKeys = Array.isArray(p.dashKeys) && p.dashKeys.length
        ? p.dashKeys
        : ['COLON_POLYP_COUNT', 'RECTUM_POLYP_COUNT', 'SPIGELMAN_DUODENAL_STAGE_GRADE', 'COLORECTAL_POLYP_BURDEN_GRADE']
      insSubject.run(
        p.id, p.name, p.ageYears ?? null, p.tag ?? null, p.headline ?? null,
        p.anchorDate ?? null, p.anchorLabel ?? null, p.actionPlan ?? null,
        JSON.stringify(dashKeys), seed.TODAY, p.isDemo ? 1 : 0,
      )
      groups.forEach((g, idx) => insGroupTitle.run(p.id, g.key, g.title, idx))

      if (p.fapGeneticRecord && p.fapGeneticRecord.geneSymbolText) {
        const gp = p.fapGeneticRecord
        insGenetic.run(
          p.id, gp.specimenDate ?? null, gp.geneSymbolText || '', gp.variantVerbatimText || '',
          gp.genotypePhenotypeText ?? null, gp.inheritanceOriginText ?? null, gp.chrpeExtraintestinalText ?? null,
          gp.caregiverProxyText ?? null, gp.reportOrg ?? null, gp.reportRef ?? null, seed.TODAY,
        )
        if (gp.subtypeLabel) insFact.run(p.id, 'fap_subtype_label', gp.subtypeLabel, seed.TODAY)
      }
      for (const cs of p.colonoscopies || []) {
        insColonoscopy.run(
          p.id, cs.examinedOn, cs.scopeKind || 'full_colonoscopy',
          cs.colonPolypCount ?? null, cs.colonMaxMm ?? null, cs.colonRemovedCount ?? null, cs.colonNoteText ?? null,
          cs.rectumPolypCount ?? null, cs.rectumMaxMm ?? null, cs.rectumRemovedCount ?? null, cs.rectumNoteText ?? null,
          cs.polypBurdenGrade ?? null, cs.bostonPrepScore ?? null, cs.pathologyVerbatimText ?? null,
          cs.sourceLabel ?? null, cs.org ?? null, cs.note ?? null, seed.TODAY,
        )
      }
      for (const ug of p.upperGiLogs || []) {
        insUpperGi.run(
          p.id, ug.examinedOn, ug.spigelmanVerbatimText || '待录报告原文',
          ug.spigelmanDuodenalGrade ?? null, ug.duodenalPolypCount ?? null, ug.duodenalMaxMm ?? null,
          ug.fundicGlandPolypCount ?? null, ug.ampullaVerbatimText ?? null, ug.pathologyVerbatimText ?? null,
          ug.nextDueNote ?? null, ug.org ?? null, ug.note ?? null, seed.TODAY,
        )
      }
      for (const sx of p.surgeries || []) {
        insSurgery.run(
          p.id, sx.courseKind || 'surgery_ipaa', sx.title, sx.surgeryTypeCode ?? null, sx.procedureText ?? null,
          sx.startDate, sx.endDate ?? null, sx.statusText ?? null, sx.supersededByCode ?? null,
          sx.supersedeReasonText ?? null, sx.org ?? null, sx.note ?? null, seed.TODAY,
        )
      }
      for (const pf of p.pouchFollowups || []) {
        insPouch.run(
          p.id, pf.loggedOn, pf.activeSurgeryText ?? null, pf.daytimeBmFreq ?? null, pf.nighttimeBmFreq ?? null,
          pf.nightLeakLabel || 'none', pf.pouchitisEvents12m ?? null, pf.padUseText ?? null,
          pf.desmoidPouchGrade ?? null, pf.sourceLabel ?? null, pf.org ?? null, pf.note ?? null, seed.TODAY,
        )
      }
      for (const ds of p.desmoidScreens || []) {
        insDesmoid.run(
          p.id, ds.screenedOn, ds.trackKind || 'desmoid_mri_ct', ds.desmoidLocationText ?? null,
          ds.desmoidMaxMm ?? null, ds.desmoidImagingNote ?? null, ds.serumAfpNgMl ?? null,
          ds.liverUsMaxMm ?? null, ds.liverUsNote ?? null, ds.thyroidNoduleMaxMm ?? null,
          ds.serumTshMiuL ?? null, ds.thyroidChrpeNote ?? null, ds.nextDueNote ?? null,
          ds.org ?? null, ds.note ?? null, ds.private ? 1 : 0,
        )
      }
      for (const fm of p.familyMatrix || []) {
        insFamily.run(
          p.id, fm.relationLabel, fm.ageBracketText ?? null, fm.suggestedStartVerbatim ?? null,
          fm.testedState || 'unknown', fm.resultStatusVerbatim ?? null, fm.remindOn ?? null,
          fm.remindVerbatimText ?? null, fm.org ?? null, fm.note ?? null, fm.private ? 1 : 0,
        )
      }
      for (const gn of p.growthNutritionLogs || []) {
        insGrowth.run(
          p.id, gn.measuredOn, gn.heightCm ?? null, gn.weightKg ?? null, gn.bmiVal ?? null,
          gn.hemoglobinGL ?? null, gn.ferritinNgMl ?? null, gn.sleepHours ?? null,
          gn.dietHydrationNote ?? null, gn.org ?? null, gn.note ?? null, gn.private ? 1 : 0,
        )
      }
      for (const l of p.labs || []) {
        insLab.run(
          p.id, l.metricKey, l.date ?? null, l.carePhase ?? null, l.value ?? null, l.valueText ?? null,
          l.unit ?? null, l.refLow ?? null, l.refHigh ?? null, l.method ?? null,
          l.org ?? null, l.reportId ?? null, l.private ? 1 : 0, l.note ?? null,
        )
      }
      for (const m of p.meds || []) {
        insMed.run(p.id, m.name, m.schedule ?? null, m.since ?? null, m.note ?? null, m.private ? 1 : 0)
      }
      for (const v of p.visitPrep || []) {
        insVisit.run(
          p.id, v.kind || 'question', v.content, v.sourceRef ?? null,
          v.selectedForExport === false ? 0 : 1, v.addedOn ?? seed.TODAY, v.answeredOn ?? null, v.private ? 1 : 0,
        )
      }
      for (const f of p.feelings || []) {
        insFeel.run(p.id, f.kind || 'feel', f.notedOn, f.topic ?? null, f.body, f.author ?? '代记家长/患者', f.private === false ? 0 : 1)
      }
      for (const r of p.reports || []) {
        insReport.run(p.id, r.reportKey ?? null, r.title, r.kind ?? null, r.reportedOn ?? null, r.sourceState ?? '原件已登记', r.keyFinding ?? null, r.private ? 1 : 0, seed.TODAY)
      }
      for (const d of p.docs || []) {
        insDoc.run(p.id, d.name, d.docType ?? null, d.docDate ?? null, d.state ?? '已登记', d.filePath ?? null, d.private ? 1 : 0, seed.TODAY)
      }
      for (const h of p.hospitals || []) {
        insHosp.run(p.id, h.name, h.dept ?? null, h.contact ?? null, 1, seed.TODAY)
      }
      for (const tr of p.savedTrials || []) {
        insTrial.run(
          p.id, tr.nctId, tr.recordId || `CTGOV:${tr.nctId}`, seed.TODAY,
          tr.tierLabel || '字段都对得上', tr.matchedCount ?? 3, tr.checkedCount ?? 3, tr.unknownCount ?? 1,
          JSON.stringify(tr.evidence || []), tr.statusNote || '登记状态，未核实', seed.TODAY,
        )
      }
    }

    db.exec('COMMIT')
    return { skipped: false, profiles: (seed.profiles || []).length }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function readMetricDefs(db) {
  return db.prepare('SELECT * FROM metric_defs ORDER BY ord, rowid').all().map((r) => ({
    key: r.key,
    title: r.title,
    category: r.category,
    unit: r.unit,
    decimals: r.decimals,
    chartMode: r.chart_mode,
    discrete: r.chart_mode === 'dots' || r.chart_mode === 'discrete_node',
    changeMode: r.change_mode,
    color: r.color,
    ctcaeTerm: r.ctcae_term,
    note: r.note,
  }))
}

export function readMetricGroups(db) {
  const rows = db.prepare('SELECT DISTINCT category, title, ord FROM metric_group_titles ORDER BY ord, rowid').all()
  if (!rows.length) return DEFAULT_METRIC_GROUPS
  const seen = new Set()
  const out = []
  for (const r of rows) {
    if (seen.has(r.category)) continue
    seen.add(r.category)
    out.push({ key: r.category, title: r.title })
  }
  return out
}

export function readSubject(db, profileKey) {
  const s = db.prepare('SELECT * FROM subjects WHERE profile_key = ?').get(profileKey)
  if (!s) return null
  const parseJson = (str, fallback) => { try { return str ? JSON.parse(str) : fallback } catch { return fallback } }
  const genRow = db.prepare('SELECT * FROM apc_genetic_profiles WHERE profile_key = ? ORDER BY rowid DESC LIMIT 1').get(profileKey)
  const subtypeFact = db.prepare("SELECT fact_value FROM profile_facts WHERE profile_key = ? AND fact_key = 'fap_subtype_label' ORDER BY ver DESC LIMIT 1").get(profileKey)
  const fapGeneticRecord = genRow ? {
    specimenDate: genRow.specimen_date,
    geneSymbolText: genRow.gene_symbol_text,
    variantVerbatimText: genRow.variant_verbatim_text,
    genotypePhenotypeText: genRow.genotype_phenotype_text,
    inheritanceOriginText: genRow.inheritance_origin_text,
    chrpeExtraintestinalText: genRow.chrpe_extraintestinal_text,
    caregiverProxyText: genRow.caregiver_proxy_text,
    reportOrg: genRow.report_org,
    reportRef: genRow.report_ref,
    subtypeLabel: subtypeFact?.fact_value || genRow.gene_symbol_text || '',
  } : null

  const colonoscopies = db.prepare('SELECT * FROM colonoscopy_records WHERE profile_key = ? ORDER BY examined_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    examinedOn: r.examined_on,
    scopeKind: r.scope_kind,
    colonPolypCount: r.colon_polyp_count,
    colonMaxMm: r.colon_max_mm,
    colonRemovedCount: r.colon_removed_count,
    colonNoteText: r.colon_note_text,
    rectumPolypCount: r.rectum_polyp_count,
    rectumMaxMm: r.rectum_max_mm,
    rectumRemovedCount: r.rectum_removed_count,
    rectumNoteText: r.rectum_note_text,
    polypBurdenGrade: r.polyp_burden_grade,
    bostonPrepScore: r.boston_prep_score,
    pathologyVerbatimText: r.pathology_verbatim_text,
    sourceLabel: r.source_label,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const upperGiLogs = db.prepare('SELECT * FROM upper_gi_spigelman_logs WHERE profile_key = ? ORDER BY examined_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    examinedOn: r.examined_on,
    spigelmanVerbatimText: r.spigelman_verbatim_text,
    spigelmanDuodenalGrade: r.spigelman_duodenal_grade,
    duodenalPolypCount: r.duodenal_polyp_count,
    duodenalMaxMm: r.duodenal_max_mm,
    fundicGlandPolypCount: r.fundic_gland_polyp_count,
    ampullaVerbatimText: r.ampulla_verbatim_text,
    pathologyVerbatimText: r.pathology_verbatim_text,
    nextDueNote: r.next_due_note,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const surgeries = db.prepare('SELECT * FROM surgery_records WHERE profile_key = ? ORDER BY start_date, rowid').all(profileKey).map((r) => ({
    id: r.id,
    courseKind: r.course_kind,
    title: r.title,
    surgeryTypeCode: r.surgery_type_code,
    procedureText: r.procedure_text,
    startDate: r.start_date,
    endDate: r.end_date,
    statusText: r.status_text,
    supersededByCode: r.superseded_by_code,
    supersedeReasonText: r.supersede_reason_text,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const pouchFollowups = db.prepare('SELECT * FROM pouch_followup_logs WHERE profile_key = ? ORDER BY logged_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    loggedOn: r.logged_on,
    activeSurgeryText: r.active_surgery_text,
    daytimeBmFreq: r.daytime_bm_freq,
    nighttimeBmFreq: r.nighttime_bm_freq,
    nightLeakLabel: r.night_leak_label,
    pouchitisEvents12m: r.pouchitis_events_12m,
    padUseText: r.pad_use_text,
    desmoidPouchGrade: r.desmoid_pouch_grade,
    sourceLabel: r.source_label,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const desmoidScreens = db.prepare('SELECT * FROM desmoid_extraintestinal_screens WHERE profile_key = ? ORDER BY screened_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    screenedOn: r.screened_on,
    trackKind: r.track_kind,
    desmoidLocationText: r.desmoid_location_text,
    desmoidMaxMm: r.desmoid_max_mm,
    desmoidImagingNote: r.desmoid_imaging_note,
    serumAfpNgMl: r.serum_afp_ng_ml,
    liverUsMaxMm: r.liver_us_max_mm,
    liverUsNote: r.liver_us_note,
    thyroidNoduleMaxMm: r.thyroid_nodule_max_mm,
    serumTshMiuL: r.serum_tsh_miu_l,
    thyroidChrpeNote: r.thyroid_chrpe_note,
    nextDueNote: r.next_due_note,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const familyMatrix = db.prepare('SELECT * FROM family_screening_matrix WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    relationLabel: r.relation_label,
    ageBracketText: r.age_bracket_text,
    suggestedStartVerbatim: r.suggested_start_verbatim,
    testedState: r.tested_state,
    resultStatusVerbatim: r.result_status_verbatim,
    remindOn: r.remind_on,
    remindVerbatimText: r.remind_verbatim_text,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const growthNutritionLogs = db.prepare('SELECT * FROM growth_nutrition_logs WHERE profile_key = ? ORDER BY measured_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    measuredOn: r.measured_on,
    heightCm: r.height_cm,
    weightKg: r.weight_kg,
    bmiVal: r.bmi_val,
    hemoglobinGL: r.hemoglobin_g_l,
    ferritinNgMl: r.ferritin_ng_ml,
    sleepHours: r.sleep_hours,
    dietHydrationNote: r.diet_hydration_note,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const labs = db.prepare('SELECT * FROM lab_results WHERE profile_key = ? ORDER BY measured_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    metricKey: r.metric_key,
    date: r.measured_on,
    carePhase: r.care_phase,
    value: r.value,
    valueText: r.value_text,
    unit: r.unit,
    refLow: r.ref_low,
    refHigh: r.ref_high,
    method: r.method,
    org: r.org,
    reportId: r.report_id,
    private: Boolean(r.is_private),
    note: r.note,
  }))

  const meds = db.prepare('SELECT * FROM meds WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    schedule: r.schedule_text,
    since: r.since_on,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const visitPrep = db.prepare('SELECT * FROM visit_prep_items WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    kind: r.item_kind,
    content: r.content,
    sourceRef: r.source_ref,
    selectedForExport: Boolean(r.selected_for_export),
    addedOn: r.added_on,
    answeredOn: r.answered_on,
    private: Boolean(r.is_private),
  }))

  const feelings = db.prepare('SELECT * FROM feelings_logs WHERE profile_key = ? ORDER BY noted_on DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    kind: r.kind,
    notedOn: r.noted_on,
    topic: r.topic,
    body: r.body,
    author: r.author,
    private: Boolean(r.is_private),
  }))

  const reports = db.prepare('SELECT * FROM reports WHERE profile_key = ? ORDER BY reported_on DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    reportKey: r.report_key,
    title: r.title,
    kind: r.kind,
    reportedOn: r.reported_on,
    sourceState: r.source_state,
    keyFinding: r.key_finding,
    private: Boolean(r.is_private),
  }))

  const docs = db.prepare('SELECT * FROM documents WHERE profile_key = ? ORDER BY doc_date DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    docType: r.doc_type,
    docDate: r.doc_date,
    state: r.state,
    filePath: r.file_path,
    private: Boolean(r.is_private),
  }))

  const hospitals = db.prepare('SELECT * FROM hospitals WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    dept: r.dept,
    contact: r.contact,
  }))

  const savedTrials = db.prepare('SELECT * FROM trials_matches WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    nctId: r.nct_id,
    recordId: r.record_id,
    snapshotDate: r.snapshot_date,
    tierLabel: r.tier_label,
    matchedCount: r.matched_count,
    checkedCount: r.checked_count,
    unknownCount: r.unknown_count,
    evidence: parseJson(r.evidence_json, []),
    statusNote: r.status_note,
    userTrackState: r.user_track_state,
    savedOn: r.saved_on,
  }))

  const profile = {
    id: s.profile_key,
    name: s.name,
    ageYears: s.age_years,
    tag: s.meta || '',
    headline: s.headline || '',
    anchorDate: s.anchor_date,
    anchorLabel: s.anchor_label || '',
    actionPlan: s.action_plan,
    dashKeys: parseJson(s.dash_keys, ['COLON_POLYP_COUNT', 'RECTUM_POLYP_COUNT', 'SPIGELMAN_DUODENAL_STAGE_GRADE', 'COLORECTAL_POLYP_BURDEN_GRADE']),
    isDemo: Boolean(s.is_demo),
    fapGeneticRecord,
    colonoscopies,
    upperGiLogs,
    surgeries,
    treatments: surgeries,
    pouchFollowups,
    desmoidScreens,
    familyMatrix,
    growthNutritionLogs,
    labs,
    meds,
    visitPrep,
    feelings,
    reports,
    docs,
    hospitals,
    savedTrials,
  }
  profile.privateCount = countPrivateRecords(profile)
  return profile
}

export function readBootstrap(db) {
  const keys = db.prepare('SELECT profile_key FROM subjects ORDER BY is_demo DESC, rowid ASC').all().map((r) => r.profile_key)
  const profiles = keys.map((k) => readSubject(db, k)).filter(Boolean)
  const seed = (() => { try { return loadDemoSeed() } catch { return { TODAY: '2026-11-28' } } })()
  return {
    TODAY: seed.TODAY || '2026-11-28',
    METRIC_DEFS: readMetricDefs(db),
    METRIC_GROUPS: readMetricGroups(db),
    profiles,
  }
}

export function bootstrapForExit(db, exit = 'export') {
  const raw = readBootstrap(db)
  if (exit === 'raw') return raw
  return stripPrivateFromBootstrap(raw)
}

export function readDerivedStatus(db, profileKey, today = '2026-11-28') {
  const p = readSubject(db, profileKey)
  if (!p) return null
  const publicLabs = filterPublicRecords(p.labs)
  const latestByKey = {}
  for (const l of publicLabs) latestByKey[l.metricKey] = l
  const anchorDays = p.anchorDate ? Math.round((Date.parse(today + 'T00:00:00') - Date.parse(p.anchorDate + 'T00:00:00')) / 86400000) : null
  return {
    profileKey: p.id,
    name: p.name,
    anchorDate: p.anchorDate,
    anchorDays,
    privateCount: countPrivateRecords(p),
    latest: latestByKey,
  }
}

export function listSubjects(db) {
  return db.prepare('SELECT profile_key, name, age_years, meta, is_demo, created_on FROM subjects ORDER BY is_demo DESC, rowid ASC').all()
}

export function createSubject(db, input = {}) {
  const name = String(input.name || '').trim()
  if (!name) throw new Error('患者/患儿姓名或称呼不能为空')
  const key = String(input.profileKey || ('fap-' + Date.now().toString(36))).replace(/[^a-zA-Z0-9_-]/g, '')
  const today = new Date().toISOString().slice(0, 10)
  const ageYears = input.ageYears != null && input.ageYears !== '' ? Number(input.ageYears) : null
  const meta = String(input.meta || input.tag || '新建家族性腺瘤性息肉病（FAP）患者与家系随访档案').trim()
  const headline = String(input.headline || `${name} 的本机随访档案，可在各模块陆续登记 APC 基因报告原文、分部位肠镜息肉负荷（不合并总数）、Spigelman 原文、IRA/IPAA 术式与储袋功能及家系筛查提醒。`).trim()
  const anchorDate = input.anchorDate ? String(input.anchorDate).trim() : today
  const anchorLabel = String(input.anchorLabel || '首次建档随访起点').trim()

  db.prepare(`INSERT INTO subjects
    (profile_key, name, age_years, meta, headline, anchor_date, anchor_label, action_plan, dash_keys, created_on, is_demo)
    VALUES (?,?,?,?,?,?,?,NULL,?,?,0)`)
    .run(key, name, Number.isFinite(ageYears) ? ageYears : null, meta, headline, anchorDate, anchorLabel, JSON.stringify(['COLON_POLYP_COUNT', 'RECTUM_POLYP_COUNT', 'SPIGELMAN_DUODENAL_STAGE_GRADE', 'COLORECTAL_POLYP_BURDEN_GRADE']), today)

  const insGroupTitle = db.prepare('INSERT OR REPLACE INTO metric_group_titles (profile_key, category, title, ord) VALUES (?,?,?,?)')
  DEFAULT_METRIC_GROUPS.forEach((g, idx) => insGroupTitle.run(key, g.key, g.title, idx))

  if (input.geneSymbolText || input.variantVerbatimText || input.caregiverProxyText) {
    db.prepare(`INSERT INTO apc_genetic_profiles
      (profile_key, specimen_date, gene_symbol_text, variant_verbatim_text, inheritance_origin_text, caregiver_proxy_text, created_on)
      VALUES (?,?,?,?,?,?,?)`)
      .run(key, anchorDate, String(input.geneSymbolText || 'APC 胚系变异待补充'), String(input.variantVerbatimText || '待补充基因报告原文'), input.inheritanceOriginText ?? null, input.caregiverProxyText ?? null, today)
  }
  return { ok: true, profileKey: key, profile: readSubject(db, key) }
}

export function deleteSubject(db, profileKey) {
  const key = String(profileKey || '').trim()
  if (!key) throw new Error('缺少 profileKey')
  const row = db.prepare('SELECT is_demo FROM subjects WHERE profile_key = ?').get(key)
  if (!row) throw new Error('档案不存在：' + key)
  db.exec('BEGIN')
  try {
    for (const t of CHILD_TABLES) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(key)
    const batches = db.prepare('SELECT id FROM import_batches WHERE profile_key = ?').all(key).map((b) => b.id)
    for (const bid of batches) {
      db.prepare('DELETE FROM import_candidates WHERE batch_id = ?').run(bid)
    }
    db.prepare('DELETE FROM import_batches WHERE profile_key = ?').run(key)
    db.prepare('DELETE FROM subjects WHERE profile_key = ?').run(key)
    db.exec('COMMIT')
    return { ok: true, deleted: key }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function saveHospital(db, input = {}) {
  const key = String(input.profileKey || '').trim()
  const name = String(input.name || '').trim()
  if (!key || !name) throw new Error('缺少 profileKey 或医院名称')
  const today = new Date().toISOString().slice(0, 10)
  const info = db.prepare('INSERT INTO hospitals (profile_key, name, dept, contact, ver, created_on) VALUES (?,?,?,?,1,?)')
    .run(key, name, input.dept ? String(input.dept).trim() : null, input.contact ? String(input.contact).trim() : null, today)
  return { ok: true, id: Number(info.lastInsertRowid) }
}

export function addRecord(db, input = {}) {
  const kind = String(input.kind || '').trim()
  const key = String(input.profileKey || '').trim()
  const p = input.payload || {}
  if (!key) throw new Error('缺少 profileKey')
  if (!db.prepare('SELECT 1 FROM subjects WHERE profile_key = ?').get(key)) throw new Error('档案不存在：' + key)
  const today = new Date().toISOString().slice(0, 10)

  if (kind === 'lab') {
    const metricKey = String(p.metricKey || '').trim()
    if (!metricKey) throw new Error('缺少指标代码 metricKey')
    const val = p.value !== undefined && p.value !== null && p.value !== '' ? Number(p.value) : null
    const info = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, value_text, unit, ref_low, ref_high, method, org, report_id, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, metricKey, p.date || today, p.carePhase || '随访期',
        Number.isFinite(val) ? val : null, p.valueText ?? null, p.unit ?? null,
        p.refLow != null ? Number(p.refLow) : null, p.refHigh != null ? Number(p.refHigh) : null,
        p.method || '手工登记', p.org || '患者/家长代记', p.reportId ?? null, p.private ? 1 : 0, p.note ?? null,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'treatment' || kind === 'surgery') {
    const title = String(p.title || '').trim()
    if (!title) throw new Error('手术或内镜/随访干预名称不能为空')
    const info = db.prepare(`INSERT INTO surgery_records
      (profile_key, course_kind, title, surgery_type_code, procedure_text, start_date, end_date, status_text, superseded_by_code, supersede_reason_text, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(
        key, p.courseKind || 'surgery_ipaa', title, p.surgeryTypeCode || 'IPAA', p.procedureText ?? null,
        p.startDate || today, p.endDate || null, p.statusText || '当前术式',
        p.supersededByCode ?? null, p.supersedeReasonText ?? null, p.org ?? null, p.note ?? null, p.private ? 1 : 0, today,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'colonoscopy') {
    const info = db.prepare(`INSERT INTO colonoscopy_records
      (profile_key, examined_on, scope_kind, colon_polyp_count, colon_max_mm, colon_removed_count, colon_note_text,
       rectum_polyp_count, rectum_max_mm, rectum_removed_count, rectum_note_text, polyp_burden_grade,
       boston_prep_score, pathology_verbatim_text, source_label, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(
        key, p.examinedOn || today, p.scopeKind || 'full_colonoscopy',
        p.colonPolypCount != null && p.colonPolypCount !== '' ? Number(p.colonPolypCount) : null,
        p.colonMaxMm != null && p.colonMaxMm !== '' ? Number(p.colonMaxMm) : null,
        p.colonRemovedCount != null && p.colonRemovedCount !== '' ? Number(p.colonRemovedCount) : null,
        p.colonNoteText ?? null,
        p.rectumPolypCount != null && p.rectumPolypCount !== '' ? Number(p.rectumPolypCount) : null,
        p.rectumMaxMm != null && p.rectumMaxMm !== '' ? Number(p.rectumMaxMm) : null,
        p.rectumRemovedCount != null && p.rectumRemovedCount !== '' ? Number(p.rectumRemovedCount) : null,
        p.rectumNoteText ?? null,
        p.polypBurdenGrade != null && p.polypBurdenGrade !== '' ? Number(p.polypBurdenGrade) : null,
        p.bostonPrepScore != null && p.bostonPrepScore !== '' ? Number(p.bostonPrepScore) : null,
        p.pathologyVerbatimText ?? null, p.sourceLabel || '内镜报告原件', p.org ?? null, p.note ?? null,
        p.private ? 1 : 0, today,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'upper_gi') {
    const info = db.prepare(`INSERT INTO upper_gi_spigelman_logs
      (profile_key, examined_on, spigelman_verbatim_text, spigelman_duodenal_grade, duodenal_polyp_count,
       duodenal_max_mm, fundic_gland_polyp_count, ampulla_verbatim_text, pathology_verbatim_text, next_due_note, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(
        key, p.examinedOn || today, p.spigelmanVerbatimText || 'Spigelman 分期（照抄报告原文）',
        p.spigelmanDuodenalGrade != null && p.spigelmanDuodenalGrade !== '' ? Number(p.spigelmanDuodenalGrade) : null,
        p.duodenalPolypCount != null && p.duodenalPolypCount !== '' ? Number(p.duodenalPolypCount) : null,
        p.duodenalMaxMm != null && p.duodenalMaxMm !== '' ? Number(p.duodenalMaxMm) : null,
        p.fundicGlandPolypCount != null && p.fundicGlandPolypCount !== '' ? Number(p.fundicGlandPolypCount) : null,
        p.ampullaVerbatimText ?? null, p.pathologyVerbatimText ?? null, p.nextDueNote ?? null,
        p.org ?? null, p.note ?? null, p.private ? 1 : 0, today,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'pouch_followup') {
    const info = db.prepare(`INSERT INTO pouch_followup_logs
      (profile_key, logged_on, active_surgery_text, daytime_bm_freq, nighttime_bm_freq, night_leak_label,
       pouchitis_events_12m, pad_use_text, desmoid_pouch_grade, source_label, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(
        key, p.loggedOn || today, p.activeSurgeryText || 'IPAA J型储袋术后',
        p.daytimeBmFreq != null && p.daytimeBmFreq !== '' ? Number(p.daytimeBmFreq) : null,
        p.nighttimeBmFreq != null && p.nighttimeBmFreq !== '' ? Number(p.nighttimeBmFreq) : null,
        p.nightLeakLabel || 'none',
        p.pouchitisEvents12m != null && p.pouchitisEvents12m !== '' ? Number(p.pouchitisEvents12m) : null,
        p.padUseText ?? null,
        p.desmoidPouchGrade != null && p.desmoidPouchGrade !== '' ? Number(p.desmoidPouchGrade) : null,
        p.sourceLabel || '患者自述与门诊记录', p.org ?? null, p.note ?? null, p.private ? 1 : 0, today,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'desmoid_screen') {
    const info = db.prepare(`INSERT INTO desmoid_extraintestinal_screens
      (profile_key, screened_on, track_kind, desmoid_location_text, desmoid_max_mm, desmoid_imaging_note,
       serum_afp_ng_ml, liver_us_max_mm, liver_us_note, thyroid_nodule_max_mm, serum_tsh_miu_l,
       thyroid_chrpe_note, next_due_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.screenedOn || today, p.trackKind || 'desmoid_mri_ct',
        p.desmoidLocationText ?? null,
        p.desmoidMaxMm != null && p.desmoidMaxMm !== '' ? Number(p.desmoidMaxMm) : null,
        p.desmoidImagingNote ?? null,
        p.serumAfpNgMl != null && p.serumAfpNgMl !== '' ? Number(p.serumAfpNgMl) : null,
        p.liverUsMaxMm != null && p.liverUsMaxMm !== '' ? Number(p.liverUsMaxMm) : null,
        p.liverUsNote ?? null,
        p.thyroidNoduleMaxMm != null && p.thyroidNoduleMaxMm !== '' ? Number(p.thyroidNoduleMaxMm) : null,
        p.serumTshMiuL != null && p.serumTshMiuL !== '' ? Number(p.serumTshMiuL) : null,
        p.thyroidChrpeNote ?? null, p.nextDueNote ?? null, p.org ?? null, p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'family_member') {
    const info = db.prepare(`INSERT INTO family_screening_matrix
      (profile_key, relation_label, age_bracket_text, suggested_start_verbatim, tested_state,
       result_status_verbatim, remind_on, remind_verbatim_text, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.relationLabel || '亲属（仅记关系代称）', p.ageBracketText ?? null,
        p.suggestedStartVerbatim ?? null, p.testedState || 'unknown',
        p.resultStatusVerbatim ?? null, p.remindOn ?? null, p.remindVerbatimText ?? null,
        p.org ?? null, p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'growth_nutrition') {
    const info = db.prepare(`INSERT INTO growth_nutrition_logs
      (profile_key, measured_on, height_cm, weight_kg, bmi_val, hemoglobin_g_l, ferritin_ng_ml, sleep_hours, diet_hydration_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.measuredOn || today,
        p.heightCm != null && p.heightCm !== '' ? Number(p.heightCm) : null,
        p.weightKg != null && p.weightKg !== '' ? Number(p.weightKg) : null,
        p.bmiVal != null && p.bmiVal !== '' ? Number(p.bmiVal) : null,
        p.hemoglobinGL != null && p.hemoglobinGL !== '' ? Number(p.hemoglobinGL) : null,
        p.ferritinNgMl != null && p.ferritinNgMl !== '' ? Number(p.ferritinNgMl) : null,
        p.sleepHours != null && p.sleepHours !== '' ? Number(p.sleepHours) : null,
        p.dietHydrationNote ?? null, p.org ?? null, p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'visit_prep') {
    const content = String(p.content || '').trim()
    if (!content) throw new Error('复诊问题内容不能为空')
    const info = db.prepare(`INSERT INTO visit_prep_items
      (profile_key, item_kind, content, source_ref, selected_for_export, added_on, answered_on, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,1)`)
      .run(key, p.kind || 'question', content, p.sourceRef ?? null, p.selectedForExport === false ? 0 : 1, p.addedOn || today, p.answeredOn ?? null, p.private ? 1 : 0)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'feeling') {
    const body = String(p.body || '').trim()
    if (!body) throw new Error('私密感受内容不能为空')
    const info = db.prepare(`INSERT INTO feelings_logs
      (profile_key, kind, noted_on, topic, body, author, is_private, ver)
      VALUES (?,?,?,?,?,?,?,1)`)
      .run(key, p.kind || 'feel', p.notedOn || today, p.topic ?? null, body, p.author || '代记家长/患者', p.private === false ? 0 : 1)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'med') {
    const name = String(p.name || '').trim()
    if (!name) throw new Error('药名不能为空')
    const info = db.prepare(`INSERT INTO meds
      (profile_key, name, schedule_text, since_on, note, is_private, ver)
      VALUES (?,?,?,?,?,?,1)`)
      .run(key, name, p.schedule ?? null, p.since || today, p.note ?? null, p.private ? 1 : 0)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'doc') {
    const name = String(p.name || '').trim()
    if (!name) throw new Error('文件名不能为空')
    const info = db.prepare(`INSERT INTO documents
      (profile_key, name, doc_type, doc_date, state, file_path, is_private, created_on)
      VALUES (?,?,?,?,?,?,?,?)`)
      .run(key, name, p.docType || '内镜/基因/影像原件', p.docDate || today, p.state || '已登记', p.filePath ?? null, p.private ? 1 : 0, today)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  throw new Error('未知记录类型：' + kind)
}
