# Schema 冻结契约（小息宝 FapPal · 家族性腺瘤性息肉病 · 罕见病 R3 #27）

- 冻结迁移文件：`schema/0001_initial.sql`
- 全量镜像文件：`schema/schema.sql`
- SHA-256：`f5e148723d333b40a922f12fdcb0a2d409e33d21a8c2aa8a5e211739944e6d87`
- 冻结日期：`2026-11-28`

## 不可变契约

1. `0001_initial.sql` 冻结后禁止原地修改，后续变更只能新增 `0002_*.sql` 增量迁移。
2. `schema/schema.sql` 必须与 `schema/0001_initial.sql` 保持逐字节一致。
3. 全库 25 张表严禁出现任何主观判断类、综合评分推算类或入选资格类列名；APC 基因检测原文、分部位结直肠/十二指肠息肉计数（绝不合并息肉总数）、Spigelman 分期原文与 IRA/IPAA 术式变更追溯仅原话照录。
4. 所有私密敏感表均带 `is_private` 字段（`feelings_logs` 缺省为 `1`），看板摘要 / 复诊导出 / AI 对话上下文三出口共享 `lib/privacy.mjs` 强制隔离。
