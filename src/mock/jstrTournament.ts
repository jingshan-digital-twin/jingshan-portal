import { BOOKING_DATES } from './schedules'
import type { PortalTournament } from './tournamentsData'

function formatIsoLocal(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function getUpcomingWeekend(today = new Date()) {
  const base = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  const day = base.getDay()
  const satOffset = day === 0 ? 6 : 6 - day
  const sat = new Date(base.getFullYear(), base.getMonth(), base.getDate() + satOffset)
  const sun = new Date(sat.getFullYear(), sat.getMonth(), sat.getDate() + 1)
  const regStart = new Date(sat.getFullYear(), sat.getMonth(), sat.getDate() - 5)
  const regEnd = new Date(sat.getFullYear(), sat.getMonth(), sat.getDate() - 1)
  return {
    todayIso: BOOKING_DATES[0]?.iso ?? formatIsoLocal(base),
    satIso: formatIsoLocal(sat),
    sunIso: formatIsoLocal(sun),
    satShort: `${String(sat.getMonth() + 1).padStart(2, '0')}.${String(sat.getDate()).padStart(2, '0')}`,
    sunShort: `${String(sun.getMonth() + 1).padStart(2, '0')}.${String(sun.getDate()).padStart(2, '0')}`,
    regStartIso: formatIsoLocal(regStart),
    regEndIso: formatIsoLocal(regEnd),
  }
}

const wk = getUpcomingWeekend()
const scheduleDates = [...new Set([wk.todayIso, wk.satIso, wk.sunIso])].sort()

const jstrDayOrder = [
  {
    courtName: '国际网球中心 1号场（铂金组）',
    matches: [
      {
        matchOrder: '第1场',
        timeText: '14:30 开赛',
        division: '铂金赛3.0+单打',
        stageRound: 'A组循环第1轮',
        teamA: 'A1. 郭睿（JSTR 3.8）',
        teamB: 'A2. 张明远（JSTR 3.5）',
        scoreA: '待开赛',
        scoreB: '-',
      },
      {
        matchOrder: '第2场',
        timeText: '紧跟前场',
        division: '铂金赛3.0+单打',
        stageRound: 'A组循环第2轮',
        teamA: 'A3. 杨坤（JSTR 3.6）',
        teamB: 'A4. 周凯（JSTR 3.4）',
        scoreA: '待开赛',
        scoreB: '-',
      },
    ],
  },
  {
    courtName: '国际网球中心 2号场（铂金双打）',
    matches: [
      {
        matchOrder: '第1场',
        timeText: '14:30 开赛',
        division: '铂金赛3.0+双打',
        stageRound: '小组循环第1轮',
        teamA: '郭睿 / 刘丽琰（京山）',
        teamB: '杨坤 / 杨传熙（武汉）',
        scoreA: '待开赛',
        scoreB: '-',
      },
    ],
  },
  {
    courtName: '文体中心 3号场（黄金组）',
    matches: [
      {
        matchOrder: '第1场',
        timeText: '14:30 开赛',
        division: '黄金赛2.0+单打',
        stageRound: 'A组循环第1轮',
        teamA: 'A1. 杨陈（JSTR 2.8）',
        teamB: 'A2. 肖磊（JSTR 2.6）',
        scoreA: '待开赛',
        scoreB: '-',
      },
    ],
  },
]

export const JSTR_REGULAR_TOURNAMENT: PortalTournament = {
  id: 'tourney-jstr-2026',
  name: '京网分级赛（JSTR）周末常态赛',
  shortName: '京网分级赛（JSTR）',
  typeBadge: '分级赛',
  featured: true,
  status: '报名中',
  dateText: `${wk.satShort} – ${wk.sunShort} 周末常态`,
  dateRange: `${wk.satIso} 14:30:00 至 ${wk.sunIso} 18:00:00`,
  venue: '京山国际网球中心、京山文体中心网球场',
  venueId: 'venue-international',
  photo: '/images/albums/venue-international-1.webp',
  summary:
    '京山市重点打造的本土群众网球段位分级与社群赛事品牌，覆盖 JSTR 1.5–5.5 全段位，设黄金赛（2.0+）、铂金赛（3.0+）单双打。同段位匹配博弈更有悬念与乐趣，周末常态化开赛，满8签即组赛，完赛动态更新个人段位与积分。',
  guideUnit: '京山市人民政府、京山市文化和旅游局（体育局）',
  organizerUnit: '京山市京源实业投资集团有限公司、京山市网球产业发展有限公司',
  coOrganizerUnit: '京山市网球协会、市域认证网球俱乐部',
  contact: 'JSTR分级赛赛事办 0724-7223388',
  regStart: `${wk.regStartIso} 09:00:00`,
  regEnd: `${wk.regEndIso} 18:00:00`,
  noticeList: [
    '实行周一开放报名、周五截止、周末常态化开赛机制；每站达到8签即可组赛，单场约20至40分钟。',
    'JSTR 等级体系覆盖 1.5 至 5.5 级，分设黄金组（2.0–2.9）与铂金组（3.0–3.9）同段位匹配博弈，完赛结合战绩与场上表现动态更新段位。',
    '与绿林网球·英雄会等京山品牌赛事实现选手互通、成绩互认、积分转换；凭报名电子回执享全市联盟酒店、餐饮及温泉85折礼遇。',
  ],
  latestNotice: `【本周 JSTR 周末常态站火热报名中】${wk.satShort}–${wk.sunShort} 铂金赛 3.0+ 单打仅余 4 席、黄金赛 2.0+ 单打余 5 席，同段位匹配开打，欢迎京山及外地球友报名。`,
  tags: ['铂金赛3.0+单打', '铂金赛3.0+双打', '黄金赛2.0+单打', '黄金赛2.0+双打'],
  divisions: [
    {
      id: 'div-jstr-platinum-s',
      name: '铂金赛 3.0+ 单打分级赛（JSTR 3.0–3.9）',
      fee: 60,
      jstrMin: 3.0,
      jstrMax: 3.9,
      limitText: '16签 · 仅余4席',
      enrolled: 12,
      maxPlayers: 16,
      status: '报名中',
      enrolledSample: [
        { name: '郭睿', unit: '湖北省京山市', level: 'JSTR 3.8' },
        { name: '杨坤', unit: '湖北省武汉市', level: 'JSTR 3.6' },
      ],
    },
    {
      id: 'div-jstr-platinum-d',
      name: '铂金赛 3.0+ 双打分级赛（JSTR 3.0–3.9）',
      fee: 80,
      jstrMin: 3.0,
      jstrMax: 3.9,
      limitText: '8对 · 仅余2对',
      enrolled: 6,
      maxPlayers: 8,
      status: '报名中',
      enrolledSample: [
        { name: '郭睿 / 刘丽琰', unit: '湖北省京山市', level: 'JSTR 3.7' },
      ],
    },
    {
      id: 'div-jstr-gold-s',
      name: '黄金赛 2.0+ 单打分级赛（JSTR 2.0–2.9）',
      fee: 60,
      jstrMin: 2.0,
      jstrMax: 2.9,
      limitText: '16签 · 余5席',
      enrolled: 11,
      maxPlayers: 16,
      status: '报名中',
      enrolledSample: [
        { name: '杨陈', unit: '湖北省京山市', level: 'JSTR 2.8' },
      ],
    },
    {
      id: 'div-jstr-gold-d',
      name: '黄金赛 2.0+ 双打分级赛（JSTR 2.0–2.9）',
      fee: 80,
      jstrMin: 2.0,
      jstrMax: 2.9,
      limitText: '8对 · 余3对',
      enrolled: 5,
      maxPlayers: 8,
      status: '报名中',
      enrolledSample: [
        { name: '杨陈 / 周凯', unit: '湖北省京山市', level: 'JSTR 2.8' },
      ],
    },
    {
      id: 'div-jstr-open-eval',
      name: 'JSTR 公开定级单打组（1.5–5.5 全段位）',
      fee: 50,
      limitText: '16签 · 余6席',
      enrolled: 10,
      maxPlayers: 16,
      status: '报名中',
      enrolledSample: [
        { name: '陈明', unit: '湖南省长沙市', level: 'JSTR 3.2' },
      ],
    },
  ],
  historySummary:
    '京网分级赛（JSTR）立足京山网球名城建设，已在国际网球中心、网球训练基地与文体中心常态化举办多期单双打分站赛及英雄定级联动赛，成为本地及周边球友周末打球晋级的核心社群平台。',
  historyRecords: [
    {
      year: '2026年11月29日',
      edition: 'JSTR 周末双打分级赛（铂金3.0+ / 黄金2.0+）',
      participants: '52人',
      champion: '铂金组 郭睿/刘丽琰 · 黄金组 陈峰/李伟',
      runnerUp: '铂金组 杨坤/杨传熙 · 黄金组 王杰/孙宁',
      highlight: '国际网球中心与训练基地双赛区同步开打，赛后段位实时升级 9 人',
    },
    {
      year: '2026年11月22日',
      edition: 'JSTR 周末单打分级赛（文体中心站）',
      participants: '32人',
      champion: '铂金组 郭睿 · 黄金组 杨陈',
      runnerUp: '铂金组 周凯 · 黄金组 肖磊',
      highlight: '8签小循环紧凑高效，平均单场用时 28 分钟',
    },
    {
      year: '2026年10月18日',
      edition: '京山 JSTR 双打首期分级赛',
      participants: '32人',
      champion: '铂金组 郭睿/刘丽琰 · 黄金组 杨陈/周凯',
      runnerUp: '铂金组 杨坤/杨传熙 · 黄金组 肖磊/王杰',
      highlight: '3小时决出双组别冠亚军，确立周末常态化开赛与社群分级机制',
    },
  ],
  drawTabs: ['铂金赛3.0+单打', '黄金赛2.0+单打', '铂金赛3.0+双打'],
  drawStages: ['第一阶段小组循环', '第二阶段排位赛'],
  drawGroupsByTab: {
    '铂金赛3.0+单打': [
      {
        groupName: '铂金 A组',
        teams: [
          {
            code: 'A1',
            name: '郭睿',
            seed: 1,
            region: '京山 · JSTR 3.8',
            wins: 3,
            rank: 1,
            results: {
              A2: { score: '6:3', win: true },
              A3: { score: '6:4', win: true },
              A4: { score: '6:2', win: true },
            },
          },
          {
            code: 'A2',
            name: '杨坤',
            seed: 2,
            region: '武汉 · JSTR 3.6',
            wins: 2,
            rank: 2,
            results: {
              A1: { score: '3:6', win: false },
              A3: { score: '6:4', win: true },
              A4: { score: '6:3', win: true },
            },
          },
          {
            code: 'A3',
            name: '周凯',
            region: '荆门 · JSTR 3.4',
            wins: 1,
            rank: 3,
            results: {
              A1: { score: '4:6', win: false },
              A2: { score: '4:6', win: false },
              A4: { score: '6:4', win: true },
            },
          },
          {
            code: 'A4',
            name: '陈浩',
            region: '京山 · JSTR 3.3',
            wins: 0,
            rank: 4,
            results: {
              A1: { score: '2:6', win: false },
              A2: { score: '3:6', win: false },
              A3: { score: '4:6', win: false },
            },
          },
        ],
      },
    ],
    '黄金赛2.0+单打': [
      {
        groupName: '黄金 A组',
        teams: [
          {
            code: 'G1',
            name: '杨陈',
            seed: 1,
            region: '京山 · JSTR 2.8',
            wins: 3,
            rank: 1,
            results: {
              G2: { score: '6:4', win: true },
              G3: { score: '6:2', win: true },
            },
          },
          {
            code: 'G2',
            name: '肖磊',
            region: '孝感 · JSTR 2.6',
            wins: 1,
            rank: 2,
            results: {
              G1: { score: '4:6', win: false },
              G3: { score: '6:3', win: true },
            },
          },
          {
            code: 'G3',
            name: '王杰',
            region: '武汉 · JSTR 2.7',
            wins: 0,
            rank: 3,
            results: {
              G1: { score: '2:6', win: false },
              G2: { score: '3:6', win: false },
            },
          },
        ],
      },
    ],
    '铂金赛3.0+双打': [
      {
        groupName: '铂金双打 A组',
        teams: [
          {
            code: 'D1',
            name: '郭睿 / 刘丽琰',
            seed: 1,
            region: '湖北省京山市',
            wins: 2,
            rank: 1,
            results: {
              D2: { score: '6:4', win: true },
              D3: { score: '6:2', win: true },
            },
          },
          {
            code: 'D2',
            name: '杨坤 / 杨传熙',
            seed: 2,
            region: '湖北省武汉市',
            wins: 1,
            rank: 2,
            results: {
              D1: { score: '4:6', win: false },
              D3: { score: '6:3', win: true },
            },
          },
          {
            code: 'D3',
            name: '陈浩 / 林远',
            region: '湖北省京山市',
            wins: 0,
            rank: 3,
            results: {
              D1: { score: '2:6', win: false },
              D2: { score: '3:6', win: false },
            },
          },
        ],
      },
    ],
  },
  standingsByTab: {
    '铂金赛3.0+单打': [
      { rank: 1, name: '郭睿（JSTR 3.8 → 3.9）', unit: '湖北省京山市', points: '320 JSTR积分' },
      { rank: 2, name: '杨坤（JSTR 3.6 → 3.7）', unit: '湖北省武汉市', points: '260 JSTR积分' },
      { rank: 3, name: '周凯（JSTR 3.4）', unit: '湖北省荆门市', points: '210 JSTR积分' },
    ],
    '黄金赛2.0+单打': [
      { rank: 1, name: '杨陈（JSTR 2.8 → 3.0 晋级铂金）', unit: '湖北省京山市', points: '240 JSTR积分' },
      { rank: 2, name: '肖磊（JSTR 2.6 → 2.7）', unit: '湖北省孝感市', points: '190 JSTR积分' },
    ],
    '铂金赛3.0+双打': [
      { rank: 1, name: '郭睿 / 刘丽琰', unit: '湖北省京山市', points: '300 JSTR积分' },
      { rank: 2, name: '杨坤 / 杨传熙', unit: '湖北省武汉市', points: '240 JSTR积分' },
    ],
  },
  techMatches: [
    {
      id: 'tm-jstr-1',
      division: '铂金赛3.0+单打',
      date: wk.todayIso,
      stage: '上期决赛回放',
      round: '铂金组冠军战',
      courtLabel: '铂金赛3.0+单打 —— 国际网球中心1号场',
      playerA: 'A1. 郭睿（JSTR 3.8 · 京山）',
      playerB: 'A2. 杨坤（JSTR 3.6 · 武汉）',
      scoreA: '6',
      scoreB: '3',
      duration: '00:31',
      status: '已完赛',
      stats: [
        { label: 'ACE 球', valA: 4, valB: 2 },
        { label: '一发成功率', valA: 72, valB: 64, unit: '%' },
        { label: '一发得分率', valA: 78, valB: 66, unit: '%' },
        { label: '制胜分 (Winners)', valA: 15, valB: 11 },
      ],
    },
  ],
  scheduleDates,
  orderOfPlayByDate: Object.fromEntries(scheduleDates.map((d) => [d, jstrDayOrder])),
}
