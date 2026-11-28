/**
 * MinerU 六部件（家族性腺瘤性息肉病 · 小息宝 FapPal 版）：
 * 导入 → 队列 → 解析 → 候选（in_use=0）→ 核对入库 → 重复冲突分流。
 * Token 解析严格遵守「密钥文件先于环境变量」优先级；不落数据库、不进日志。
 */
import { readFileSync as readFileSyncFn, writeFileSync as writeFileSyncFn, mkdirSync, chmodSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { readZip } from '../lib/zip.js'

export const MINERU_TOKEN_URL = 'https://mineru.net/apiManage/token'
export const SECRETS_FILE = '.secrets/mineru-token'

export function defaultTokenFile() {
  return join(homedir(), '.fap-workbench', 'mineru-token')
}

export function resolveToken({ readFileFn, env, tokenFile } = {}) {
  return resolveMineruToken({ readFileFn, env, tokenFile })
}

export function resolveMineruToken({ readFileFn, env, tokenFile } = {}) {
  const read = readFileFn || ((p) => { try { return readFileSyncFn(p, 'utf8') } catch { return null } })
  const secretFile = tokenFile || defaultTokenFile()
  const fromFile = read(secretFile)
  if (fromFile && typeof fromFile === 'string' && fromFile.trim()) return { source: 'file', token: fromFile.trim() }
  const fromEnv = env?.MINERU_TOKEN ?? process.env.MINERU_TOKEN
  if (fromEnv && String(fromEnv).trim()) return { source: 'env', token: String(fromEnv).trim() }
  return null
}

export function saveMineruToken(token, { writeFileFn, tokenFile } = {}) {
  const t = String(token || '').trim()
  if (!t) return { saved: false, reason: 'empty-token' }
  if (t.length > 4096) return { saved: false, reason: 'token-too-long' }
  const file = tokenFile || defaultTokenFile()
  const write = writeFileFn || ((p, s) => {
    mkdirSync(join(file, '..'), { recursive: true })
    writeFileSyncFn(p, s, 'utf8')
    try { chmodSync(p, 0o600) } catch { /* 权限收紧失败不阻塞 */ }
    return true
  })
  write(file, t)
  return { saved: true, path: file }
}

export function importFiles(files, { maxBytes = 50 * 1024 * 1024 } = {}) {
  const supported = ['.txt', '.md', '.csv', '.pdf', '.png', '.jpg', '.jpeg', '.webp', '.docx', '.xlsx']
  const accepted = []
  const rejected = []
  for (const f of files || []) {
    const name = String(f?.name || '')
    const ext = name.slice(name.lastIndexOf('.')).toLowerCase()
    if (!supported.includes(ext)) rejected.push({ name, reason: 'unsupported-type' })
    else if ((f?.size ?? 0) > maxBytes) rejected.push({ name, reason: 'too-large' })
    else accepted.push({ name, ext, size: f?.size ?? null, localOnly: ['.txt', '.md', '.csv'].includes(ext) })
  }
  return { batchId: 'batch-' + Date.now().toString(36), accepted, rejected }
}

export function enqueue(batch) {
  const jobs = (batch?.accepted || []).map((f, i) => ({
    jobId: `${batch.batchId}-${i}`,
    file: f.name,
    channel: f.localOnly ? 'local' : 'mineru-cloud',
    status: f.localOnly ? 'ready' : 'queued',
  }))
  return { batchId: batch?.batchId ?? null, jobs }
}

export function parseJob(job, { token } = {}) {
  if (job.channel === 'mineru-cloud' && !token) {
    return { ...job, status: 'needsSetup', reason: 'MINERU_TOKEN 未配置（设置页填 Token 后启用云解析）', tokenUrl: MINERU_TOKEN_URL }
  }
  return { ...job, status: job.status === 'ready' || token ? 'parsing' : job.status }
}

const NUM = /^[<>≥≤+-]?\s*\d+(?:\.\d+)?$/

export const METRIC_DICT = [
  { code: 'COLON_POLYP_COUNT', names: ['结肠息肉枚数', '结肠段息肉数', '结肠腺瘤数', 'COLON_POLYP_COUNT'] },
  { code: 'RECTUM_POLYP_COUNT', names: ['直肠息肉枚数', '残留直肠息肉数', '储袋息肉数', 'RECTUM_POLYP_COUNT'] },
  { code: 'COLON_MAX_POLYP_MM', names: ['结肠最大息肉径', '结肠最大径', 'COLON_MAX_POLYP_MM'] },
  { code: 'RECTUM_MAX_POLYP_MM', names: ['直肠最大息肉径', '直肠最大径', 'RECTUM_MAX_POLYP_MM'] },
  { code: 'COLORECTAL_POLYP_BURDEN_GRADE', names: ['结直肠息肉负荷分级', '息肉负荷分级', 'COLORECTAL_POLYP_BURDEN_GRADE'] },
  { code: 'DUODENAL_POLYP_COUNT', names: ['十二指肠息肉枚数', '十二指肠腺瘤枚数', 'DUODENAL_POLYP_COUNT'] },
  { code: 'DUODENAL_MAX_POLYP_MM', names: ['十二指肠最大息肉径', '十二指肠最大径', 'DUODENAL_MAX_POLYP_MM'] },
  { code: 'FUNDIC_GLAND_POLYP_COUNT', names: ['胃底腺息肉枚数', '胃底腺息肉数', 'FUNDIC_GLAND_POLYP_COUNT'] },
  { code: 'SPIGELMAN_DUODENAL_STAGE_GRADE', names: ['Spigelman分期等级', '十二指肠Spigelman分期', 'SPIGELMAN_DUODENAL_STAGE_GRADE'] },
  { code: 'DAYTIME_BM_FREQ', names: ['白天排便次数', '日间排便次数', 'DAYTIME_BM_FREQ'] },
  { code: 'NIGHTTIME_BM_FREQ', names: ['夜间排便次数', '夜排便次数', 'NIGHTTIME_BM_FREQ'] },
  { code: 'POUCHITIS_EVENTS_12M', names: ['近12月储袋炎事件', '储袋炎次数', 'POUCHITIS_EVENTS_12M'] },
  { code: 'DESMOID_MAX_DIAMETER_MM', names: ['硬纤维瘤最大径', '腹腔硬纤维瘤最大径', 'DESMOID_MAX_DIAMETER_MM'] },
  { code: 'DESMOID_POUCH_FUNCTION_GRADE', names: ['硬纤维瘤与储袋功能分级', 'DESMOID_POUCH_FUNCTION_GRADE'] },
  { code: 'SERUM_AFP', names: ['血清甲胎蛋白', '甲胎蛋白', 'AFP', 'SERUM_AFP'] },
  { code: 'LIVER_US_MAX_LESION_MM', names: ['肝脏超声病灶最大径', '肝超声最大径', 'LIVER_US_MAX_LESION_MM'] },
  { code: 'THYROID_NODULE_MAX_MM', names: ['甲状腺结节最大径', '甲状腺最大结节', 'THYROID_NODULE_MAX_MM'] },
  { code: 'SERUM_TSH', names: ['促甲状腺激素', '血清TSH', 'TSH', 'SERUM_TSH'] },
  { code: 'HEMOGLOBIN', names: ['血红蛋白', 'Hb', 'HGB', 'HEMOGLOBIN'] },
  { code: 'SERUM_FERRITIN', names: ['血清铁蛋白', '铁蛋白', 'SERUM_FERRITIN'] },
  { code: 'HEIGHT_CM', names: ['身高', '身长', 'HEIGHT_CM'] },
  { code: 'WEIGHT_KG', names: ['体重', 'WEIGHT_KG'] },
  { code: 'BMI_VALUE', names: ['体质指数', 'BMI', 'BMI_VALUE'] },
  { code: 'ENDOSCOPY_PREP_BOSTON', names: ['肠道准备Boston评分', 'Boston评分', 'ENDOSCOPY_PREP_BOSTON'] },
  { code: 'FAMILY_SCREENED_COUNT', names: ['已完成筛查亲属数', '家系已筛查人数', 'FAMILY_SCREENED_COUNT'] },
  { code: 'QOL_SLEEP_HOURS', names: ['夜间连续睡眠时长', '夜间睡眠时长', 'QOL_SLEEP_HOURS'] },
]

export function parseLocalText(text, { dateHint } = {}) {
  const out = []
  let currentDate = dateHint ?? null
  const lines = String(text || '').split(/\r?\n/)
  for (const raw of lines) {
    const line = raw.trim()
    if (!line) continue
    const dm = line.match(/(\d{4}[-/年]\d{1,2}[-/月]\d{1,2})/)
    if (dm) {
      const parts = dm[1].replace(/年|月|\//g, '-').replace(/日/g, '').split('-')
      currentDate = `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`
    }
    for (const entry of METRIC_DICT) {
      let matchedLine = false
      for (const name of entry.names) {
        const re = new RegExp('(?:^|\\s|｜|\\|)' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*[:：\\s]\\s*([<>≥≤+-]?\\s*\\d+(?:\\.\\d+)?)\\s*([a-zA-Z/\\u4e00-\\u9fa5%·°⁹²μ]+)?', 'i')
        const m = line.match(re)
        if (m && NUM.test(m[1])) {
          out.push({
            code: entry.code,
            matchedName: name,
            date: currentDate,
            valueText: m[1].trim(),
            unit: (m[2] || '').trim() || null,
            kind: 'metric',
          })
          matchedLine = true
          break
        }
      }
      if (matchedLine) break
    }
  }
  return out
}

export function extractObservationCandidates(text, dateHint = null) {
  return parseLocalText(text, { dateHint }).map((c) => {
    const num = Number(c.valueText.replace(/[<>≥≤\s]/g, ''))
    return {
      sourceLocator: `line:${c.matchedName}`,
      confidence: 0.9,
      payload: {
        metricCode: c.code,
        valueNum: num,
        valueRaw: c.valueText,
        comparator: /[<>≥≤]/.test(c.valueText) ? (c.valueText.includes('<') ? '<' : '>') : '=',
        unitRaw: c.unit,
        occurredAt: c.date ?? dateHint ?? null,
        sourceText: `${c.matchedName} ${c.valueText}${c.unit ? ' ' + c.unit : ''}`,
      },
    }
  }).filter((c) => Number.isFinite(c.payload.valueNum))
}

export function toCandidates(parsed) {
  return (parsed || []).map((c) => ({ ...c, inUse: 0 }))
}

export function describeMineruFailure(error) {
  const status = error?.status ?? error?.httpStatus ?? null
  if (status === 401 || status === 403) return { kind: 'AUTH', message: `Token 无效或已过期，请前往 ${MINERU_TOKEN_URL} 重新获取` }
  if (status === 429) return { kind: 'QUOTA', message: 'MinerU 配额受限，请稍后重试或更换 Token' }
  return { kind: 'NETWORK', message: String(error?.message || error || '云解析失败') }
}

export async function extractWithMineru(bytes, ext, { token, fetchImpl = globalThis.fetch } = {}) {
  if (!token) {
    const err = new Error(`缺少 MinerU Token，请先前往 ${MINERU_TOKEN_URL} 申请并在设置页保存`)
    err.kind = 'NO_TOKEN'
    throw err
  }
  if (typeof fetchImpl !== 'function') throw new Error('当前运行时缺少 fetch 实现')
  if (ext === '.zip') {
    const zip = readZip(bytes)
    const mdName = zip.names.find((n) => n.endsWith('.md'))
    if (mdName) return { markdown: zip.text(mdName) }
  }
  const err = new Error('当前为离线/本机环境，未发起外部云上传；请确认网络与 Token 后在客户端触发解析')
  err.kind = 'OFFLINE'
  throw err
}
