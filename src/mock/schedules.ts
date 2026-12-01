import type { CutrBand, GroupClassItem, MatchmakingGame, PrivateCoach } from '../types/portal'

export interface DateOption {
  iso: string
  shortDate: string
  weekday: string
  label: string
  fullTitle: string
}

export function getBookingDates(today = new Date()): DateOption[] {
  return Array.from({ length: 7 }, (_, offset) => {
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset)
    const year = day.getFullYear()
    const month = String(day.getMonth() + 1).padStart(2, '0')
    const date = String(day.getDate()).padStart(2, '0')
    const weekday = '日一二三四五六'.charAt(day.getDay())
    return {
      iso: `${year}-${month}-${date}`,
      shortDate: `${month}/${date}`,
      weekday: offset === 0 ? '今天' : `周${weekday}`,
      label: offset === 0 ? '今天' : weekday,
      fullTitle: `${year}年${month}月${date}日 星期${weekday}`,
    }
  })
}

export const BOOKING_DATES = getBookingDates()

export function getCourtBookingDates(today = new Date()) {
  return getBookingDates(today).map(day => ({
    ...day,
    shortDate: day.shortDate.split('/').map(Number).join('.'),
  }))
}

export const COURT_HOURS = [
  '08:00',
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
  '20:00',
  '21:00',
] as const

export function formatHourRange(startHour: string): string {
  const h = Number(startHour.split(':')[0])
  const next = String(h + 1).padStart(2, '0')
  return `${startHour}-${next}:00`
}

export const CUTR_BANDS: { value: CutrBand; color: string; bg: string }[] = [
  { value: '2.00-2.49', color: '#c45b7d', bg: '#fff5f8' },
  { value: '2.50-2.99', color: '#d45d2a', bg: '#fff6f0' },
  { value: '3.00-3.49', color: '#c78c18', bg: '#fffaf0' },
  { value: '3.50-3.99', color: '#1b6d49', bg: '#f1faf5' },
  { value: '4.00-4.49', color: '#456a78', bg: '#f2f7f9' },
  { value: '4.50-4.99', color: '#244b9a', bg: '#f0f5ff' },
  { value: '5.00-5.49', color: '#6b3fa0', bg: '#f7f2fd' },
  { value: '5.50+', color: '#c42b33', bg: '#fff2f3' },
]

// 初始已占用场地时段（key 格式：`${venueId}|${date}|${courtId}|${hour}`）
export const INITIAL_BOOKED_COURT_KEYS: string[] = [
  'venue-international|2026-11-27|ic-1|09:00',
  'venue-international|2026-11-27|ic-1|10:00',
  'venue-international|2026-11-27|ic-1|19:00',
  'venue-international|2026-11-27|ic-1|20:00',
  'venue-international|2026-11-27|ic-2|14:00',
  'venue-international|2026-11-27|ic-2|18:00',
  'venue-international|2026-11-27|ic-3|16:00',
  'venue-international|2026-11-27|ic-3|19:00',
  'venue-training-base|2026-11-27|tb-1|10:00',
  'venue-training-base|2026-11-27|tb-1|19:00',
  'venue-training-base|2026-11-27|tb-2|15:00',
  'venue-training-base|2026-11-27|tb-3|18:00',
  'venue-wenfeng|2026-11-27|wf-1|18:00',
  'venue-wenfeng|2026-11-27|wf-1|19:00',
  'venue-wenfeng|2026-11-27|wf-2|20:00',
  'venue-senior|2026-11-27|sn-1|09:00',
  'venue-senior|2026-11-27|sn-1|19:00',
  'venue-yongxing|2026-11-27|yx-1|19:00',
  'venue-international|2026-11-28|ic-1|15:00',
  'venue-international|2026-11-28|ic-3|10:00',
  'venue-training-base|2026-11-28|tb-2|14:00',
]

export const INITIAL_MATCHMAKING_GAMES: MatchmakingGame[] = [
  {
    id: 'mg-youth-1',
    title: '中青赛 U14/U16 同龄球友赛间热身对拉局',
    hostName: '李子涵（武汉参赛选手）',
    hostOrigin: '武汉',
    matchRole: '同龄球友',
    ageGroup: 'U14/U16 同龄组',
    venueId: 'venue-international',
    venueName: '京山国际网球中心 · 4号硬地场',
    region: '温泉街道',
    distanceKm: 0.5,
    date: BOOKING_DATES[0]!.iso,
    startTime: '16:00',
    endTime: '17:30',
    cutrBand: '3.50-3.99',
    venueType: '室外',
    activityType: '拉球',
    gender: '不限',
    format: '单打',
    amenities: ['免费停车', '有充电桩', '有休息区'],
    feePerPerson: 38,
    maxPlayers: 2,
    currentPlayers: 1,
    note: '系统按青少年参赛成绩自动匹配同水平同龄球友，赛前热身底线对拉 + 一盘抢七模拟。',
  },
  {
    id: 'mg-1',
    title: '文峰夜场本地球友以球会友双打局（赛后逛夜市）',
    hostName: '球友阿泽（本地球友）',
    hostOrigin: '京山',
    matchRole: '本地球友',
    ageGroup: '成人球友',
    venueId: 'venue-wenfeng',
    venueName: '京山文峰公园网球场 · 4号场',
    region: '新市街道',
    distanceKm: 0.9,
    date: BOOKING_DATES[0]!.iso,
    startTime: '19:00',
    endTime: '21:00',
    cutrBand: '3.50-3.99',
    venueType: '室外',
    activityType: '拉球',
    gender: '不限',
    format: '双打',
    amenities: ['免费停车', '有休息区', '好停车'],
    feePerPerson: 25,
    maxPlayers: 4,
    currentPlayers: 3,
    note: '京山本地球友欢迎外地参赛家长以球会友！已订好4号灯光场，打完步行300m去文峰夜市吃烧烤！',
  },
  {
    id: 'mg-2',
    title: '国际网球中心红土单打积分对抗赛',
    hostName: 'Alex（深圳球友）',
    hostOrigin: '深圳',
    matchRole: '同龄球友',
    venueId: 'venue-international',
    venueName: '京山国际网球中心 · 3号红土场',
    region: '温泉街道',
    distanceKm: 2.1,
    date: BOOKING_DATES[0]!.iso,
    startTime: '16:00',
    endTime: '18:00',
    cutrBand: '4.00-4.49',
    venueType: '室外',
    activityType: '比赛',
    gender: '男',
    format: '单打',
    amenities: ['免费停车', '有充电桩', '有休息区', '好停车'],
    feePerPerson: 55,
    maxPlayers: 2,
    currentPlayers: 1,
    note: '标准一盘6局抢七赛制，欢迎底线稳定的球友切磋！',
  },
  {
    id: 'mg-3',
    title: '训练基地风雨棚发球机多球专练（2人拼场）',
    hostName: '欣然妈妈',
    hostOrigin: '长沙',
    matchRole: '同龄球友',
    ageGroup: 'U12/U14 同龄组',
    venueId: 'venue-training-base',
    venueName: '京山网球训练基地 · 室内2号棚',
    region: '温泉街道',
    distanceKm: 2.6,
    date: BOOKING_DATES[0]!.iso,
    startTime: '14:00',
    endTime: '16:00',
    cutrBand: '2.50-2.99',
    venueType: '风雨棚',
    activityType: '发球机',
    gender: '女',
    format: '单打',
    amenities: ['有空调', '免费停车', '有充电桩', '有休息区'],
    feePerPerson: 45,
    maxPlayers: 2,
    currentPlayers: 1,
    note: '全天候风雨棚不怕晒不怕雨，自带便携智能发球机，轮流练正反手！',
  },
  {
    id: 'mg-5',
    title: '周六早鸟硬地双打友谊赛（本地球友局）',
    hostName: '京山老王（本地球友）',
    hostOrigin: '京山',
    matchRole: '本地球友',
    venueId: 'venue-international',
    venueName: '京山国际网球中心 · 2号硬地场',
    region: '温泉街道',
    distanceKm: 2.1,
    date: BOOKING_DATES[1]!.iso,
    startTime: '08:00',
    endTime: '10:00',
    cutrBand: '3.50-3.99',
    venueType: '室外',
    activityType: '比赛',
    gender: '不限',
    format: '双打',
    amenities: ['免费停车', '有充电桩', '好停车'],
    feePerPerson: 35,
    maxPlayers: 4,
    currentPlayers: 2,
    note: '早上空气清新，欢迎外地来京山看中青赛的球友一起挥拍、以球会友！',
  },
  {
    id: 'mg-7',
    title: '周一晚间新手友好慢球互拉（2.0-2.5）',
    hostName: '小周（本地球友）',
    hostOrigin: '京山',
    matchRole: '本地球友',
    venueId: 'venue-senior',
    venueName: '京山老年大学惠民网球场 · 1号场',
    region: '新市街道',
    distanceKm: 1.5,
    date: BOOKING_DATES[3]!.iso,
    startTime: '18:00',
    endTime: '20:00',
    cutrBand: '2.00-2.49',
    venueType: '室外',
    activityType: '拉球',
    gender: '不限',
    format: '双打',
    amenities: ['免费停车', '好停车'],
    feePerPerson: 10,
    maxPlayers: 4,
    currentPlayers: 2,
    note: '惠民公益球场，氛围轻松不卷，只求多回合开心出汗！',
  },
]

const weeklyGroupClasses: (Omit<GroupClassItem, 'date'> & { weekday: number })[] = [
  {
    id: 'gc-1',
    weekday: 1,
    startTime: '09:30',
    endTime: '11:00',
    title: '零基础成人正反手挥拍入门小班（4-6人）',
    category: '零基础入门',
    level: '零基础',
    coachName: '李教练（CTA高级）',
    venueName: '京山网球训练基地 · 风雨3号场',
    price: 98,
    memberPrice: 85,
    capacity: 6,
    enrolled: 4,
    tags: ['免费提供球拍', '风雨无阻', '零基础友好'],
  },
  {
    id: 'gc-2',
    weekday: 2,
    startTime: '14:30',
    endTime: '16:00',
    title: '底线多球节奏与上旋稳定性强化课',
    category: '多球强化',
    level: 'CUTR 2.0-3.0',
    coachName: '陈浩（京网5.0认证）',
    venueName: '京山国际网球中心 · 4号硬地场',
    price: 128,
    memberPrice: 108,
    capacity: 6,
    enrolled: 3,
    tags: ['每课300+喂球', '赠视频动作回放'],
  },
  {
    id: 'gc-3',
    weekday: 3,
    startTime: '19:00',
    endTime: '20:30',
    title: '实战双打网前抢网与发球上网战术班',
    category: '双打战术',
    level: 'CUTR 3.0-4.0',
    coachName: '周指导（省网校教练）',
    venueName: '京山国际网球中心 · 2号灯光场',
    price: 148,
    memberPrice: 126,
    capacity: 8,
    enrolled: 6,
    tags: ['补齐截击短板', '助力五维晋升'],
  },
  {
    id: 'gc-4',
    weekday: 4,
    startTime: '09:00',
    endTime: '10:30',
    title: '青少年 U10/U12 红土滑步与多球启蒙营',
    category: '多球强化',
    level: '青少年',
    coachName: '王教练（省网校驻校）',
    venueName: '京山网球训练基地 · 6号红土场',
    price: 138,
    memberPrice: 118,
    capacity: 8,
    enrolled: 5,
    tags: ['省网校教学体系', '红土专项'],
  },
  {
    id: 'gc-5',
    weekday: 5,
    startTime: '15:00',
    endTime: '16:30',
    title: '一发提速与二发上旋稳定性专项突破',
    category: '发球专项',
    level: 'CUTR 3.0-4.0',
    coachName: '陈浩（京网5.0认证）',
    venueName: '京山国际网球中心 · 3号硬地场',
    price: 138,
    memberPrice: 118,
    capacity: 6,
    enrolled: 2,
    tags: ['配雷达测速仪', '慢动作精析'],
  },
  {
    id: 'gc-6',
    weekday: 6,
    startTime: '10:00',
    endTime: '11:30',
    title: '周末球友双打轮转与接发球破发实战课',
    category: '双打战术',
    level: 'CUTR 2.0-3.0',
    coachName: '周指导（省网校教练）',
    venueName: '京山文峰公园网球场 · 2号场',
    price: 118,
    memberPrice: 99,
    capacity: 8,
    enrolled: 4,
    tags: ['赛前热身推荐', '完课积+60分'],
  },
  {
    id: 'gc-7',
    weekday: 0,
    startTime: '19:00',
    endTime: '20:30',
    title: '下班解压网球燃脂有氧多球课',
    category: '零基础入门',
    level: '零基础',
    coachName: '李教练（CTA高级）',
    venueName: '永兴室内网球与匹克球馆 · 1号馆',
    price: 88,
    memberPrice: 75,
    capacity: 8,
    enrolled: 3,
    tags: ['室内空调', '新手秒上手'],
  },
]

export function getUpcomingGroupClasses(saved: GroupClassItem[] = [], dates = BOOKING_DATES): GroupClassItem[] {
  const firstDay = dates[0]!.iso
  const recurringId = /^(gc-\d+)(?:-\d{4}-\d{2}-\d{2})?$/
  const sessions = new Map<string, GroupClassItem>()
  for (const item of saved) {
    const series = recurringId.exec(item.id)?.[1]
    if (series && item.date < firstDay && !item.bookedByMe) continue
    sessions.set(series ? series + '-' + item.date : item.id, item)
  }
  for (const day of dates) {
    const weekday = new Date(day.iso + 'T12:00:00').getDay()
    for (const { weekday: scheduledDay, ...course } of weeklyGroupClasses) {
      if (scheduledDay !== weekday) continue
      const id = course.id + '-' + day.iso
      if (!sessions.has(id)) sessions.set(id, { ...course, id, date: day.iso })
    }
  }
  return [...sessions.values()].sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime))
}

export const INITIAL_PRIVATE_COACHES: PrivateCoach[] = [
  {
    id: 'coach-chen',
    name: '陈浩',
    title: '京网 5.0 认证陪练 & 私教',
    tier: '京网5.0',
    specialty: '网前截击',
    photo: '/images/coach_1.jpg',
    rating: 5.0,
    lessonsCount: 326,
    venueName: '京山国际网球中心',
    price: 220,
    memberPrice: 188,
    intro: '前省级青年队主力，擅长结合五维能力图针对性纠正截击、反手引拍与多拍节奏，支持1对1或2人拼单。',
    tags: ['零投诉口碑', '免费视频复盘', '支持拼单'],
    availableHours: ['09:00', '10:00', '14:00', '16:00', '19:00', '20:00'],
  },
  {
    id: 'coach-zhou',
    name: '周明远',
    title: '湖北省网球学校国家级教练',
    tier: '省网校国家级',
    specialty: '发球提速',
    photo: '/images/coach_2.jpg',
    rating: 5.0,
    lessonsCount: 512,
    venueName: '京山网球训练基地',
    price: 320,
    memberPrice: 280,
    intro: '12年一线执教经验，专注青少年体教融合晋级与成人发球动力学提速，课后可直通官方五维能力晋升复测。',
    tags: ['省网校直聘', '官方评测考官', '红土/硬地全能'],
    availableHours: ['08:00', '10:00', '15:00', '17:00', '19:00'],
  },
  {
    id: 'coach-li',
    name: '李思雨',
    title: 'CTA 高级女教练 · 青少年与零基础专精',
    tier: 'CTA高级',
    specialty: '零基础启蒙',
    photo: '/images/coach_1.jpg',
    rating: 4.9,
    lessonsCount: 248,
    venueName: '京山文峰公园网球场',
    price: 180,
    memberPrice: 158,
    intro: '细致耐心、动作拆解清晰，特别受女性球友与 6–14 岁青少年欢迎，免费提供入门球拍与训练用球。',
    tags: ['女性/少儿好评No.1', '免费供拍', '动作优雅规范'],
    availableHours: ['09:00', '11:00', '14:00', '16:00', '18:00', '20:00'],
  },
  {
    id: 'coach-wang',
    name: '王锐',
    title: '京网 5.0 实战对抗与比赛指导',
    tier: '京网5.0',
    specialty: '比赛实战',
    photo: '/images/coach_2.jpg',
    rating: 4.9,
    lessonsCount: 194,
    venueName: '永兴室内网球与匹克球馆',
    price: 200,
    memberPrice: 172,
    intro: '专注 CUTR 3.5–5.0 比赛关键分心理、发接发战术与红土滑步防守反击，可全程跟拍计分复盘。',
    tags: ['室内空调场', '实战陪打', '赛前突击'],
    availableHours: ['10:00', '13:00', '15:00', '18:00', '20:00', '21:00'],
  },
]

// 初始已被约走的私教时段（key: `${coachId}|${date}|${hour}`）
export const INITIAL_BOOKED_COACH_KEYS: string[] = [
  'coach-chen|2026-11-27|10:00',
  'coach-chen|2026-11-27|19:00',
  'coach-zhou|2026-11-27|15:00',
  'coach-li|2026-11-27|16:00',
  'coach-wang|2026-11-28|18:00',
]
