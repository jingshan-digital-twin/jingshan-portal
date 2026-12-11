export type EventFilingStatus = 'draft' | 'submitted' | 'approved' | 'revision'

export type EventActivityKind =
  | 'market'
  | 'water'
  | 'press'
  | 'festival'
  | 'health'
  | 'transit'
  | 'utility'

export type EventMaterialKey =
  | 'application'
  | 'regulation'
  | 'execution'
  | 'safety'
  | 'emergency'
  | 'publicOpinion'
  | 'other'

export interface EventActivityItem {
  id: string
  kind: EventActivityKind
  name: string
  scale: string
  facilities: string
  location: string
  period: string
  unit: string
  assist: string
  note: string
}

export interface EventMaterialFileRecord {
  id: string
  name: string
  size: number
  mimeType: string
  uploadedAt: string
  hasBlob: boolean
}

export interface EventMaterialSlot {
  current: EventMaterialFileRecord | null
  history: EventMaterialFileRecord[]
}

export interface EventFilingFormData {
  // 办赛信息
  eventName: string
  province: string
  venue: string
  startDate: string
  endDate: string
  // 竞赛设置与规模
  drawSize: string
  format: string
  participants: number | null
  companions: number | null
  spectators: number | null
  // 主承办单位
  host: string
  organizer: string
  cohost: string
  // 申报联系信息
  contact: string
  phone: string
  applyDate: string
  // 竞赛规程与办赛经历
  regulations: string
  experience: string
  // 附属活动及特殊保障需求
  activities: EventActivityItem[]
  // 分类材料
  materials: Record<EventMaterialKey, EventMaterialSlot>
}

export interface EventFilingRecord {
  id: string
  code: string
  accountId: string
  status: EventFilingStatus
  revision: number
  createdAt: string
  updatedAt: string
  submittedAt: string | null
  form: EventFilingFormData
}
