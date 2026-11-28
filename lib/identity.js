/**
 * 身份常量：插件 id、API 前缀、数据根目录名、UI 入口（家族性腺瘤性息肉病 · 小息宝 FapPal · R3 #27）。
 * `PLUGIN_ID` 必须与 cordis.patch.yml 的 insert id 一致（fap-main）。
 * `API_PREFIX` 必须为包名 slug（fap-workbench）子串，保证路由同源不碰撞。
 */
export const PLUGIN_ID = 'fap-main'
export const PACKAGE_NAME = '@xyb-community/fap-workbench'
export const API_PREFIX = 'fap'
export const HOME_DIR = 'fap'
export const DB_FILE = 'fap_workbench.sqlite'
export const UI_ENTRY = 'index.html'
export const DEV_PORT = 7872
