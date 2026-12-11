import { ref } from 'vue'
import { getTodayIsoDate, MATERIAL_DEFINITIONS } from './eventFilingConstants'
import type {
  EventActivityItem,
  EventFilingFormData,
  EventFilingRecord,
  EventMaterialKey,
  EventMaterialSlot,
} from './eventFilingTypes'

const STORAGE_KEY = 'jingshan_portal_event_filings_v1'

export function createEmptyMaterials(): Record<EventMaterialKey, EventMaterialSlot> {
  const record = {} as Record<EventMaterialKey, EventMaterialSlot>
  for (const def of MATERIAL_DEFINITIONS) {
    record[def.key] = { current: null, history: [] }
  }
  return record
}

export function createEmptyEventFilingForm(defaultContact = ''): EventFilingFormData {
  return {
    eventName: '',
    province: '',
    venue: '',
    startDate: '',
    endDate: '',
    drawSize: '',
    format: '',
    participants: null,
    companions: null,
    spectators: null,
    host: '',
    organizer: '',
    cohost: '',
    contact: defaultContact,
    phone: '',
    applyDate: getTodayIsoDate(),
    regulations: '',
    experience: '',
    activities: [],
    materials: createEmptyMaterials(),
  }
}

export function createNewActivityItem(): EventActivityItem {
  return {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    kind: 'market',
    name: '',
    scale: '',
    facilities: '',
    location: '',
    period: '',
    unit: '市农业农村局',
    assist: '',
    note: '',
  }
}

function createInitialFilings(): EventFilingRecord[] {
  const seededMaterials = createEmptyMaterials()
  seededMaterials.application = {
    current: {
      id: 'seed-file-app-1',
      name: '2026中国村网（京山）总决赛申办请示.pdf',
      size: 1_420_000,
      mimeType: 'application/pdf',
      uploadedAt: '2026-10-08 10:15',
      hasBlob: false,
    },
    history: [],
  }
  seededMaterials.regulation = {
    current: {
      id: 'seed-file-reg-1',
      name: '竞赛规程与分组计分细则.docx',
      size: 685_000,
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      uploadedAt: '2026-10-08 10:18',
      hasBlob: false,
    },
    history: [],
  }
  seededMaterials.execution = {
    current: {
      id: 'seed-file-exe-1',
      name: '赛事总体执行方案.pdf',
      size: 2_380_000,
      mimeType: 'application/pdf',
      uploadedAt: '2026-10-08 10:21',
      hasBlob: false,
    },
    history: [],
  }
  seededMaterials.safety = {
    current: {
      id: 'seed-file-saf-1',
      name: '场地秩序与安全工作方案.pdf',
      size: 1_160_000,
      mimeType: 'application/pdf',
      uploadedAt: '2026-10-08 10:24',
      hasBlob: false,
    },
    history: [],
  }

  return [
    {
      id: 'filing-seed-cunwang',
      code: 'SB-20261008-01',
      accountId: 'acc-wuhan',
      status: 'submitted',
      revision: 1,
      createdAt: '2026-10-08 10:28',
      updatedAt: '2026-10-08 10:28',
      submittedAt: '2026-10-08 10:28',
      form: {
        eventName: '中国村网（京山）总决赛',
        province: '湖北省',
        venue: '文峰公园网球场',
        startDate: '2026-10-31',
        endDate: '2026-11-01',
        drawSize: '男单 32 签、女双 16 签',
        format: '小组循环后单淘汰',
        participants: 215,
        companions: 86,
        spectators: 1800,
        host: '国家体育总局网球运动管理中心、中国网球协会',
        organizer: '京山市人民政府',
        cohost: '京山市文化和旅游局、京山网球产业发展有限公司',
        contact: '张明远',
        phone: '13972916408',
        applyDate: '2026-10-08',
        regulations:
          '参赛选手须年满18周岁并持有有效县域户籍或长期务工证明。第一阶段采用小组单循环赛，每组前两名晋级第二阶段单淘汰赛；单打及双打均采用一盘六局无占先制，6平抢七决胜。',
        experience:
          '2024年及2025年连续两届在京山文峰公园网球场及国际网球中心承办省级及全国村网分站赛，单届参赛选手超200人，现场观赛及周边文旅消费带动良好，赛事组织零安全事故。',
        activities: [
          {
            id: 'act-seed-1',
            kind: 'market',
            name: '京山桥米及特色农产品消费市集',
            scale: '24 个展位',
            facilities: '3m×3m 遮阳篷 24 顶、临时供电接入点 4 处',
            location: '文峰公园南门广场东侧',
            period: '10月31日—11月1日 09:00–18:00',
            unit: '市农业农村局',
            assist: '市商务局',
            note: '配合赛期农旅消费券现场核销',
          },
        ],
        materials: seededMaterials,
      },
    },
  ]
}

function loadFilings(): EventFilingRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createInitialFilings()
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed) || parsed.length === 0) return createInitialFilings()
    return parsed as EventFilingRecord[]
  } catch {
    return createInitialFilings()
  }
}

function saveFilings(list: EventFilingRecord[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  } catch {
    // ignore storage quota errors
  }
}

function nowStamp(): string {
  const d = new Date()
  const y = d.getFullYear()
  const mo = String(d.getMonth() + 1).padStart(2, '0')
  const da = String(d.getDate()).padStart(2, '0')
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${y}-${mo}-${da} ${hh}:${mm}`
}

function generateFilingCode(existing: EventFilingRecord[]): string {
  const dateCompact = getTodayIsoDate().replace(/-/g, '')
  const prefix = `SB-${dateCompact}-`
  const todayCount = existing.filter((item) => item.code.startsWith(prefix)).length
  return `${prefix}${String(todayCount + 1).padStart(2, '0')}`
}

export function cloneEventFilingForm(form: EventFilingFormData): EventFilingFormData {
  return JSON.parse(JSON.stringify(form)) as EventFilingFormData
}

export function countUploadedMaterials(form: EventFilingFormData): number {
  return MATERIAL_DEFINITIONS.filter((def) => Boolean(form.materials[def.key]?.current)).length
}

const filings = ref<EventFilingRecord[]>(loadFilings())
const requestedFilingTarget = ref<{ id: string; mode: 'view' | 'edit' } | null>(null)

export function useEventFilingStore() {
  function getAccountFilings(accountId: string): EventFilingRecord[] {
    return filings.value.filter((item) => item.accountId === accountId)
  }

  function getFilingById(id: string): EventFilingRecord | undefined {
    return filings.value.find((item) => item.id === id)
  }

  function upsertFiling(
    accountId: string,
    form: EventFilingFormData,
    submit: boolean,
    editingId?: string | null,
  ): EventFilingRecord {
    const stamp = nowStamp()
    const clonedForm = cloneEventFilingForm(form)
    const existingIdx = editingId ? filings.value.findIndex((item) => item.id === editingId) : -1

    if (existingIdx >= 0) {
      const prev = filings.value[existingIdx]!
      const updated: EventFilingRecord = {
        ...prev,
        status: submit ? 'submitted' : prev.status === 'submitted' ? 'submitted' : 'draft',
        revision: prev.revision + 1,
        updatedAt: stamp,
        submittedAt: submit ? stamp : prev.submittedAt,
        form: clonedForm,
      }
      const next = [...filings.value]
      next.splice(existingIdx, 1)
      filings.value = [updated, ...next]
      saveFilings(filings.value)
      return updated
    }

    const created: EventFilingRecord = {
      id: `filing-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      code: generateFilingCode(filings.value),
      accountId,
      status: submit ? 'submitted' : 'draft',
      revision: 1,
      createdAt: stamp,
      updatedAt: stamp,
      submittedAt: submit ? stamp : null,
      form: clonedForm,
    }
    filings.value = [created, ...filings.value]
    saveFilings(filings.value)
    return created
  }

  function deleteFiling(id: string) {
    filings.value = filings.value.filter((item) => item.id !== id)
    saveFilings(filings.value)
  }

  function requestFilingTarget(id: string, mode: 'view' | 'edit' = 'view') {
    requestedFilingTarget.value = { id, mode }
  }

  function consumeRequestedFilingTarget() {
    const next = requestedFilingTarget.value
    requestedFilingTarget.value = null
    return next
  }

  return {
    filings,
    requestedFilingTarget,
    getAccountFilings,
    getFilingById,
    upsertFiling,
    deleteFiling,
    requestFilingTarget,
    consumeRequestedFilingTarget,
  }
}
