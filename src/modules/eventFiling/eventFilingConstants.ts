import { registeredVenueGroups } from '../../data/sportResources'
import type { EventActivityKind, EventFilingStatus, EventMaterialKey } from './eventFilingTypes'

export const MAX_MATERIAL_SIZE_BYTES = 20 * 1024 * 1024

export const ACCEPTED_MATERIAL_EXTENSIONS = ['.doc', '.docx', '.pdf', '.png', '.jpg', '.jpeg', '.webp']

export const ACCEPTED_MATERIAL_ATTR = '.doc,.docx,.pdf,.png,.jpg,.jpeg,.webp'

export interface MaterialDefinition {
  key: EventMaterialKey
  label: string
  required: boolean
}

export const MATERIAL_DEFINITIONS: MaterialDefinition[] = [
  { key: 'application', label: '申办请示', required: true },
  { key: 'regulation', label: '竞赛规程附件', required: false },
  { key: 'execution', label: '执行方案', required: false },
  { key: 'safety', label: '安全工作方案', required: false },
  { key: 'emergency', label: '突发事件应急预案', required: false },
  { key: 'publicOpinion', label: '舆情管理方案', required: false },
  { key: 'other', label: '补充材料', required: false },
]

export interface ActivityKindMeta {
  kind: EventActivityKind
  label: string
  defaultUnit: string
}

export const ACTIVITY_KIND_OPTIONS: ActivityKindMeta[] = [
  { kind: 'market', label: '农产品展销 / 消费市集', defaultUnit: '市农业农村局' },
  { kind: 'water', label: '观众服务 / 饮水点', defaultUnit: '市公安局' },
  { kind: 'press', label: '宣传道旗 / 新闻发布区', defaultUnit: '市委宣传部' },
  { kind: 'festival', label: '开幕式 / 嘉年华', defaultUnit: '市文旅局' },
  { kind: 'health', label: '公众医疗服务', defaultUnit: '市卫健局' },
  { kind: 'transit', label: '公众接驳 / 临时停车', defaultUnit: '市交通运输局' },
  { kind: 'utility', label: '公共通信服务', defaultUnit: '国网京山市供电公司' },
]

export const SUPPORT_UNIT_OPTIONS: string[] = [
  '市文旅局',
  '市农业农村局',
  '市教育局',
  '市公安局',
  '市城管局',
  '市交通运输局',
  '市商务局',
  '市市场监管局',
  '市卫健局',
  '市消防救援大队',
  '市应急管理局',
  '市气象局',
  '市委宣传部',
  '京源实业集团',
  '国网京山市供电公司',
  '京山华润燃气',
]

export const PROVINCE_OPTIONS: string[] = [
  '湖北省',
  '北京市',
  '上海市',
  '天津市',
  '重庆市',
  '广东省',
  '江苏省',
  '浙江省',
  '山东省',
  '四川省',
  '湖南省',
  '河南省',
  '安徽省',
  '江西省',
  '福建省',
  '陕西省',
  '河北省',
  '山西省',
  '辽宁省',
  '吉林省',
  '黑龙江省',
  '广西壮族自治区',
  '云南省',
  '贵州省',
  '海南省',
  '甘肃省',
  '青海省',
  '内蒙古自治区',
  '宁夏回族自治区',
  '新疆维吾尔自治区',
  '西藏自治区',
  '香港特别行政区',
  '澳门特别行政区',
  '台湾省',
]

export const DRAW_SIZE_OPTIONS: string[] = [
  '男单 32 签、女单 32 签',
  '男单 32 签、女双 16 签',
  '男单 64 签、女单 64 签',
  '男双 32 签、混双 32 签',
  '团体 16 支代表队',
  '团体 32 支代表队',
  '青少年 U12 / U14 / U16 各 32 签',
]

export const MATCH_FORMAT_OPTIONS: string[] = [
  '小组循环后单淘汰',
  '单淘汰赛制',
  '小组单循环赛',
  '双败淘汰赛制',
  '团体循环后交叉淘汰',
  '三盘两胜（决胜盘抢十）',
  '一盘六局无占先',
]

const CORE_VENUES = [
  '文峰公园网球场',
  '京山国际网球中心',
  '京山网球训练基地',
  '湖北省网球学校网球场',
  '京山市老年大学网球场',
  '永兴体育馆网球场',
]

export function getVenueOptions(): string[] {
  const names = new Set<string>(CORE_VENUES)
  for (const venue of registeredVenueGroups()) {
    const clean = venue.name.trim()
    if (clean) names.add(clean)
  }
  return Array.from(names)
}

export const FILING_STATUS_META: Record<EventFilingStatus, { label: string; tagClass: string }> = {
  draft: { label: '草稿未提交', tagClass: '' },
  submitted: { label: '待确认立项', tagClass: 'blue' },
  approved: { label: '已确认立项', tagClass: 'green' },
  revision: { label: '待补正材料', tagClass: 'orange' },
}

export function activityKindLabel(kind: EventActivityKind): string {
  return ACTIVITY_KIND_OPTIONS.find((item) => item.kind === kind)?.label ?? kind
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB'
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function getTodayIsoDate(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}
