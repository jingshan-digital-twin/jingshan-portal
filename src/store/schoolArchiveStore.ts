import { reactive } from 'vue'

export type ArchiveRecordType = '夏令营参训' | '技术加训' | '体能加训' | '康复理疗'

export interface SchoolArchiveRecord {
  id: string
  archiveCode: string
  type: ArchiveRecordType
  studentName: string
  title: string
  instructor: string
  scheduleText: string
  location: string
  fee: number
  summary: string
  backendStatus: string
  createdAt: string
}

const STORAGE_KEY = 'jingshan_school_training_rehab_archive_v1'

const DEFAULT_RECORDS: SchoolArchiveRecord[] = [
  {
    id: 'arc-init-1',
    archiveCode: 'HBWX-2026-0706',
    type: '夏令营参训',
    studentName: '默认学员',
    title: '夏令营 · 套餐二 全训班（第一期 7月6日–7月10日）',
    instructor: '李阳 / 张俭 教练组',
    scheduleText: '7月6日 – 7月10日 · 每天4h技术 + 1h体能',
    location: '湖北省网球学校新校区',
    fee: 4000,
    summary: '已完成入营技术测试分组（4人小班），底线正反手稳定性与发球节奏评估已录入成长档案。',
    backendStatus: '学校教务后台已同步跟踪',
    createdAt: '2026-12-10 10:20',
  },
  {
    id: 'arc-init-2',
    archiveCode: 'HBWX-2026-0708',
    type: '康复理疗',
    studentName: '默认学员',
    title: '校内康复理疗 · 赛后/训后筋膜放松与冷疗恢复',
    instructor: '徐虹（校内运动康复师）',
    scheduleText: '2026-12-12 16:30–17:30',
    location: '湖北省网球学校新校区 · 运动康复理疗室',
    fee: 200,
    summary: '右肩外旋肌群与前臂屈肌轻度紧张，已完成手法松解与冰敷恢复，建议次日训练前加强肩袖激活。',
    backendStatus: '学校康复后台已同步跟踪',
    createdAt: '2026-12-10 18:05',
  },
]

function loadRecords(): SchoolArchiveRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return [...DEFAULT_RECORDS]
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length ? parsed : [...DEFAULT_RECORDS]
  } catch {
    return [...DEFAULT_RECORDS]
  }
}

function saveRecords(records: SchoolArchiveRecord[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
  } catch {
    // ignore storage quota errors
  }
}

function formatNow() {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const archiveState = reactive<{ records: SchoolArchiveRecord[] }>({
  records: typeof window !== 'undefined' ? loadRecords() : [...DEFAULT_RECORDS],
})

export function useSchoolArchiveStore() {
  function addRecord(payload: Omit<SchoolArchiveRecord, 'id' | 'archiveCode' | 'createdAt' | 'backendStatus'>) {
    const seq = String(Date.now()).slice(-4)
    const record: SchoolArchiveRecord = {
      ...payload,
      id: `arc-${Date.now()}-${Math.floor(10 + Math.random() * 89)}`,
      archiveCode: `HBWX-2026-${seq}`,
      backendStatus: payload.type === '康复理疗' ? '学校康复后台已同步跟踪' : '学校教务后台已同步跟踪',
      createdAt: formatNow(),
    }
    archiveState.records.unshift(record)
    saveRecords(archiveState.records)
    return record
  }

  return {
    archiveState,
    addRecord,
  }
}
