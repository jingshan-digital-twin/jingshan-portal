import type { EventFilingFormData } from './eventFilingTypes'

export interface FilingValidationResult {
  valid: boolean
  fieldErrors: Record<string, string>
  activityErrors: Record<string, string>
  materialError: string
  summary: string
}

const PHONE_RE = /^1[3-9]\d{9}$|^0\d{2,3}-?\d{7,8}$|^400-?\d{3}-?\d{4}$/

export function validateEventFiling(form: EventFilingFormData): FilingValidationResult {
  const fieldErrors: Record<string, string> = {}
  const activityErrors: Record<string, string> = {}
  let materialError = ''

  if (!form.eventName.trim()) fieldErrors.eventName = '请填写赛事名称'
  if (!form.province.trim()) fieldErrors.province = '请选择或输入省份'
  if (!form.venue.trim()) fieldErrors.venue = '请选择或输入比赛地点（场馆）'

  if (!form.startDate || !form.endDate) {
    fieldErrors.dateRange = '请选择完整的比赛起止日期'
  } else if (form.endDate < form.startDate) {
    fieldErrors.dateRange = '结束日期不能早于开始日期'
  }

  if (form.participants === null || !Number.isFinite(form.participants) || form.participants <= 0) {
    fieldErrors.participants = '请填写大于 0 的参赛人数'
  } else if (form.participants > 10_000_000) {
    fieldErrors.participants = '参赛人数超出有效范围'
  }

  if (form.companions !== null && (!Number.isFinite(form.companions) || form.companions < 0)) {
    fieldErrors.companions = '随行人数不能为负数'
  }

  if (form.spectators !== null && (!Number.isFinite(form.spectators) || form.spectators < 0)) {
    fieldErrors.spectators = '预计观众人数不能为负数'
  }

  if (!form.host.trim()) fieldErrors.host = '请填写主办单位'
  if (!form.organizer.trim()) fieldErrors.organizer = '请填写承办单位'
  if (!form.contact.trim()) fieldErrors.contact = '请填写申报联系人'

  const cleanPhone = form.phone.trim()
  if (!cleanPhone) {
    fieldErrors.phone = '请填写联系电话'
  } else if (!PHONE_RE.test(cleanPhone)) {
    fieldErrors.phone = '请输入有效的手机号码或区号座机号（如 13972916408 或 0724-7228801）'
  }

  if (!form.applyDate) fieldErrors.applyDate = '请选择申请日期'

  for (const act of form.activities) {
    if (!act.name.trim()) {
      activityErrors[act.id] = '请填写该附属活动或保障事项的名称'
    } else if (act.assist && act.unit && act.assist === act.unit) {
      activityErrors[act.id] = '建议配合部门不能与牵头部门相同'
    }
  }

  if (!form.materials.application?.current) {
    materialError = '请先上传「申办请示」后再正式提交申报'
  }

  const errorCount =
    Object.keys(fieldErrors).length +
    Object.keys(activityErrors).length +
    (materialError ? 1 : 0)

  const summary =
    errorCount === 0
      ? ''
      : `尚有 ${errorCount} 项必填内容或材料待完善，请按红字提示核对后提交。`

  return {
    valid: errorCount === 0,
    fieldErrors,
    activityErrors,
    materialError,
    summary,
  }
}

export function countRequiredBasicsCompleted(form: EventFilingFormData): { done: number; total: number } {
  const checks = [
    Boolean(form.eventName.trim()),
    Boolean(form.province.trim()),
    Boolean(form.venue.trim()),
    Boolean(form.startDate && form.endDate && form.endDate >= form.startDate),
    form.participants !== null && form.participants > 0,
    Boolean(form.host.trim()),
    Boolean(form.organizer.trim()),
    Boolean(form.contact.trim()),
    Boolean(form.phone.trim()) && Boolean(form.applyDate),
  ]
  return {
    done: checks.filter(Boolean).length,
    total: checks.length,
  }
}
