import test from 'node:test'
import assert from 'node:assert/strict'
import { openStore, closeStore, seedDemoData, readBootstrap, createSubject, deleteSubject, addRecord, saveHospital } from '../lib/db.mjs'

test('SQLite 演示播种（李小航/孙哲远）、建档、新增 FAP 记录与删档闭环', () => {
  const db = openStore(':memory:')
  try {
    const seeded = seedDemoData(db)
    assert.equal(seeded.skipped, false)
    assert.equal(seeded.profiles, 2)

    const boot = readBootstrap(db)
    assert.equal(boot.METRIC_GROUPS.length, 9)
    assert.ok(boot.METRIC_DEFS.length >= 22)
    assert.equal(boot.profiles[0].id, 'profile-a')
    assert.equal(boot.profiles[0].name, '李小航')
    assert.equal(boot.profiles[1].name, '孙哲远')
    assert.ok(boot.profiles[0].fapGeneticRecord.variantVerbatimText.includes('c.3927_3931delAAAGA'))
    assert.ok(boot.profiles[1].fapGeneticRecord.variantVerbatimText.includes('c.4348C>T'))

    const created = createSubject(db, { name: '陈小宇', ageYears: 15, tag: '15岁 · APC 变异 · 妈妈代记', geneSymbolText: 'APC', variantVerbatimText: 'c.3183_3187delACAAA' })
    assert.equal(created.ok, true)

    const r1 = addRecord(db, { kind: 'lab', profileKey: created.profileKey, payload: { metricKey: 'COLON_POLYP_COUNT', value: 120, unit: '枚' } })
    assert.equal(r1.ok, true)
    const r2 = addRecord(db, { kind: 'treatment', profileKey: created.profileKey, payload: { courseKind: 'surgery_ipaa', title: '全直肠结肠切除+IPAA储袋重建', startDate: '2026-11-20' } })
    assert.equal(r2.ok, true)
    const r3 = addRecord(db, { kind: 'colonoscopy', profileKey: created.profileKey, payload: { colonPolypCount: 120, colonMaxMm: 10, rectumPolypCount: 25, rectumMaxMm: 6, polypBurdenGrade: 2, bostonPrepScore: 8 } })
    assert.equal(r3.ok, true)
    const r4 = saveHospital(db, { profileKey: created.profileKey, name: '示范大学附属第一医院', dept: '结直肠外科' })
    assert.equal(r4.ok, true)

    const del = deleteSubject(db, created.profileKey)
    assert.equal(del.ok, true)
  } finally {
    closeStore(db)
  }
})
