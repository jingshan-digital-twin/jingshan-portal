<script setup lang="ts">
import StarText from '../../components/StarText.vue'
import practicePartners from "../../mock/practicePartners.json"
import { computed, reactive, ref, watch } from 'vue'
import PaginationBar from '../../components/PaginationBar.vue'
import { BOOKING_DATES, formatHourRange } from '../../mock/schedules'
import {
  CAMP_PROGRAMS,
  INITIAL_CLUBS,
  REHAB_CENTERS,
  rehabDetail,
  campDetail,
  type TennisClub,
} from '../../mock/trainingData'
import { isBookingQuantity } from '../../store/reservationFlow'
import { usePortalStore } from '../../store/usePortalStore'
import type { GroupClassItem, PrivateCoach } from '../../types/portal'

const {
  state,
  openPhoto,
  openNavigation,
  openDetailPage,
  openActionModal,
  createQuickOrder,
} = usePortalStore()

const initialParams = new URLSearchParams(window.location.search)
const initialView = initialParams.get('view')
const trainView = ref<'institutions' | 'courses' | 'partners'>(
  initialView === 'courses' || initialView === 'growth' || initialParams.get('section') === 'tournaments'
    ? 'courses' : initialView === 'partners' ? 'partners' : 'institutions',
)

// ===== 1. 日常约课（团体课 / 私教课 7日日历） =====
const lessonMode = ref<'group' | 'private'>('group')
const selectedDate = ref('week')
const groupCat = ref<'全部' | '零基础入门' | '多球强化' | '双打战术' | '发球专项'>('全部')
const groupLevel = ref<'全部' | '零基础' | 'CUTR 2.0-3.0' | 'CUTR 3.0-4.0' | '青少年'>('全部')
const groupPeriod = ref<'全天' | '上午' | '下午' | '晚间'>('全天')
const coachTier = ref<'全部' | '省网校国家级' | '京网5.0' | 'CTA高级'>('全部')
const coachSpecialty = ref<'全部' | '零基础启蒙' | '发球提速' | '网前截击' | '比赛实战' | '青少年'>('全部')
const coachVenue = ref<string>('全部')

const scheduleDates = computed(() => selectedDate.value === 'week'
  ? BOOKING_DATES
  : BOOKING_DATES.filter(day => day.iso === selectedDate.value))
const scheduleLabel = computed(() => selectedDate.value === 'week'
  ? `未来7天（${BOOKING_DATES[0]!.shortDate}–${BOOKING_DATES[6]!.shortDate}）`
  : scheduleDates.value[0]?.fullTitle ?? '')

function matchPeriod(startTime: string, period: '全天' | '上午' | '下午' | '晚间') {
  const h = Number(startTime.split(':')[0])
  if (period === '上午') return h < 12
  if (period === '下午') return h >= 12 && h < 18
  if (period === '晚间') return h >= 18
  return true
}

const PAGE_SIZE = 6
const groupKeyword = ref('')
const groupPage = ref(1)
const campPage = ref(1)

const filteredGroupClasses = computed(() => {
  const q = groupKeyword.value.trim().toLowerCase()
  return state.groupClasses.filter((cls) => {
    const okDate = scheduleDates.value.some(day => day.iso === cls.date)
    const okCat = groupCat.value === '全部' || cls.category === groupCat.value
    const okLevel = groupLevel.value === '全部' || cls.level === groupLevel.value
    const okPeriod = matchPeriod(cls.startTime, groupPeriod.value)
    const okQ = !q || cls.title.toLowerCase().includes(q) || cls.coachName.toLowerCase().includes(q) || cls.venueName.toLowerCase().includes(q)
    return okDate && okCat && okLevel && okPeriod && okQ
  })
})

const pagedGroupClasses = computed(() => {
  const start = (groupPage.value - 1) * PAGE_SIZE
  if (filteredGroupClasses.value.length) return filteredGroupClasses.value.slice(start, start + PAGE_SIZE)
  return state.groupClasses.filter(cls => BOOKING_DATES.some(day => day.iso === cls.date)).slice(0, PAGE_SIZE)
})

watch(filteredGroupClasses, () => {
  groupPage.value = 1
})

const coachVenues = computed(() => [
  '全部',
  ...Array.from(new Set(state.privateCoaches.map((c) => c.venueName))),
])

const filteredCoaches = computed(() =>
  state.privateCoaches.filter((c) => {
    const okTier = coachTier.value === '全部' || c.tier === coachTier.value
    const okSpec = coachSpecialty.value === '全部' || c.specialty === coachSpecialty.value
    const okVenue = coachVenue.value === '全部' || c.venueName === coachVenue.value
    return okTier && okSpec && okVenue
  }),
)

// ===== 2. 训练营 / 研学课程 / 团建活动 =====
const campFilter = ref<'全部' | '训练营' | '研学课程' | '团建活动'>('全部')
const campKeyword = ref('')
const campDate = ref(BOOKING_DATES[0]!.shortDate)
const campPeople = ref<number | ''>(1)

const visibleCamps = computed(() => {
  const q = campKeyword.value.trim().toLowerCase()
  return CAMP_PROGRAMS.filter((c) => {
    const okCat = campFilter.value === '全部' || c.category === campFilter.value
    const okQ = !q || c.title.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q) || c.targetAudience.toLowerCase().includes(q)
    return okCat && okQ
  })
})

const pagedCamps = computed(() => {
  const start = (campPage.value - 1) * PAGE_SIZE
  return visibleCamps.value.slice(start, start + PAGE_SIZE)
})

watch(visibleCamps, () => {
  campPage.value = 1
})

function enrollCamp(item: (typeof CAMP_PROGRAMS)[number]) {
  const people = campPeople.value
  if (!isBookingQuantity(people, item.remaining)) return
  createQuickOrder(
    '课程',
    `${item.category}：${item.title}`,
    `${campDate.value}批次 · ${people}人报名 · ${item.duration}`,
    item.price * people,
    item.category === '训练营' ? 200 : 120,
  )
}

// ===== 3. 认证俱乐部（介绍 / 课程销售 / 评价与在线发评） =====
const clubs = reactive<TennisClub[]>(structuredClone(INITIAL_CLUBS))

// ===== 6. 详情页跳转 =====
function openGroupClassDetail(cls: GroupClassItem) {
  const dateLabel = BOOKING_DATES.find((d) => d.iso === cls.date)?.shortDate ?? cls.date
  openPhoto({
    title: cls.title,
    category: `日常团体课 · ${cls.category}`,
    photo: '/images/indoor_court.jpg',
    rating: 4.9,
    subtitle: `${dateLabel} ${cls.startTime}-${cls.endTime} ｜ ${cls.coachName} ｜ ${cls.venueName}`,
    intro: `由 ${cls.coachName} 执教的「${cls.title}」，适合 ${cls.level} 学员参与，小班制精准指导（每班限 ${cls.capacity} 人，当前余 ${cls.capacity - cls.enrolled} 位）。授课地点：${cls.venueName}。`,
    openHours: `${dateLabel} ${cls.startTime} – ${cls.endTime}`,
    priceInfo: `¥${cls.memberPrice} / 节`,
    priceNum: cls.memberPrice,
    priceUnit: ' / 节',
    actionKind: 'club',
    orderCategory: '课程',
    address: cls.venueName,
    tags: [cls.category, cls.level, `余 ${cls.capacity - cls.enrolled}/${cls.capacity} 位`, ...cls.tags],
    hotItemsTitle: '📅 课程席位预订',
    hotItems: [
      {
        name: `${cls.title}（${dateLabel} ${cls.startTime}-${cls.endTime}）`,
        price: `会员价 ¥${cls.memberPrice}`,
        tag: `${cls.level} · 余 ${cls.capacity - cls.enrolled} 位`,
        desc: `门市价 ¥${cls.price} · 执教教练：${cls.coachName} · 含训练用球与基础器材`,
      },
    ],
    reviews: [
      { user: '京山球友小陈', origin: '京山', score: 5.0, date: '2026-11-24', content: '小班节奏紧凑、教练纠正动作很细致，一节课打下来出汗又涨球！' },
    ],
  })
}

function openCoachDetail(coach: PrivateCoach) {
  const dateLabel = scheduleLabel.value
  openPhoto({
    title: `${coach.name} · ${coach.title}`,
    category: `私教 1对1 · ${coach.tier}`,
    photo: coach.photo,
    rating: coach.rating,
    reviewCount: coach.lessonsCount,
    subtitle: `${coach.tier} ｜ 擅长 ${coach.specialty} ｜ ${coach.venueName}`,
    intro: `${coach.intro} 累计授课 ${coach.lessonsCount} 节，常驻 ${coach.venueName}，支持按小时灵活预约 1对1 定制指导。`,
    openHours: `每日 08:00 – 21:00（当前查看 ${dateLabel} 排期）`,
    priceInfo: `¥${coach.memberPrice} / 小时`,
    priceNum: coach.memberPrice,
    priceUnit: ' / 小时',
    actionKind: 'club',
    orderCategory: '课程',
    address: coach.venueName,
    tags: [coach.tier, coach.specialty, ...coach.tags],
    hotItemsTitle: `🕒 ${dateLabel} 私教 1对1 可约时段`,
    hotItems: scheduleDates.value.flatMap(day => coach.availableHours.map(h => ({
      name: `${day.shortDate} ${formatHourRange(h)} · 1对1专属指导`,
      price: `会员价 ¥${coach.memberPrice}`,
      tag: `${coach.specialty} · 60分钟`,
      desc: `门市价 ¥${coach.price}/小时 · 授课场馆：${coach.venueName}`,
    }))),
    reviews: [
      { user: '武汉进阶球友', origin: '武汉', score: 5.0, date: '2026-11-23', content: `跟着${coach.name}上了两节${coach.specialty}专项课，发力逻辑一下就通了！` },
    ],
  })
}

function openSchoolDetail() {
  openPhoto({
    title: '湖北省网球学校（京山）',
    category: '官方体教融合示范校',
    photo: '/images/hubei-tennis-school.png',
    rating: 5.0,
    reviewCount: 512,
    subtitle: '🎓 湖北省体育局与京山市人民政府共建 · 全国体教融合示范校',
    intro: '湖北省网球学校坐落于“中国网球之城”京山，实行小学、初中、高中贯通培养与文化课+网球专项双轨教学，配备 31 片标准风雨馆、硬地及法网红土训练场，由国家级教练团队常驻执教。招生热线：0724-7228866。',
    openHours: '周一至周日 08:30 – 17:30（支持预约实地探校与试训）',
    priceInfo: '免费探校咨询',
    priceNum: 0,
    actionKind: 'club',
    orderCategory: '课程',
    phone: '0724-7228866',
    address: '湖北省荆门市京山市温泉街道网球大道8号（湖北省网球学校）',
    lng: 113.1235,
    lat: 31.0251,
    tags: ['体教融合示范校', '31片标准训练场', '国家级教练团队', '小初高贯通培养'],
    hotItemsTitle: '🎓 官方招生与试训通道',
    hotItems: [
      { name: '小学/初中网球特长生招生试训', price: '免费预约', tag: '全日制贯通', desc: '文化课同步京山名校师资，每日系统网球与体能专项训练' },
      { name: '高中体教融合单招冲刺班', price: '免费预约', tag: '升学定向', desc: '面向全国高一至高三网球特长生，冲刺双一流高校运动训练单招' },
      { name: '寒暑假 7 天体验营插班', price: '¥2480', tag: '7天6晚', desc: '含营地食宿保险、国家级教练分层指导与官方五维能力评测证书' },
      { name: '家长实地探校与免费体验课', price: '免费预约', tag: '周末可约', desc: '参观校园宿舍、文化课堂与红土/风雨馆，享 1 节试训体验评估' },
    ],
    reviews: [
      { user: '武汉家长李女士', origin: '武汉', score: 5.0, date: '2026-11-22', content: '实地探校后当场决定让孩子入读，文化课抓得紧，球场硬件和教练水平在全省数一数二！' },
      { user: '长沙球友爸爸', origin: '长沙', score: 5.0, date: '2026-11-18', content: '暑假送孩子来插班 7 天营，进步特别明显，回校后直接拿了市赛冠军。' },
    ],
  })
}

function openSchoolNavigation() {
  openNavigation({
    placeName: '湖北省网球学校',
    address: '湖北省荆门市京山市温泉街道网球大道8号（湖北省网球学校）',
    phone: '0724-7228866',
    lng: 113.1235,
    lat: 31.0251,
    distance: '城区直达',
    driveMin: '约 8 分钟',
    tip: '支持预约实地探校与试训，周一至周日 08:30–17:30 开放咨询',
  })
}

function openCampDetail(item: (typeof CAMP_PROGRAMS)[number]) {
  openPhoto(campDetail(item))
}

function openClubDetail(club: TennisClub) {
  const minPrice = Math.min(...club.courses.map((c) => c.memberPrice))
  openPhoto({
    title: club.name,
    category: '官方认证网球俱乐部',
    photo: club.photo,
    rating: club.rating,
    reviewCount: club.reviewCount,
    subtitle: `${club.badge} ｜ ${club.courtsInfo} · ${club.coachCount}位教练`,
    intro: `${club.intro} 场馆配置：${club.courtsInfo}，配备 ${club.coachCount} 位官方认证专业教练。咨询电话：${club.phone}。`,
    openHours: '08:00 – 22:00',
    priceInfo: `课程 ¥${minPrice} 起`,
    priceNum: minPrice,
    priceUnit: ' / 期起',
    actionKind: 'club',
    orderCategory: '课程',
    phone: club.phone,
    address: club.address,
    lng: club.lng,
    lat: club.lat,
    tags: club.tags,
    hotItemsTitle: '🎓 俱乐部在售精品课程',
    hotItems: club.courses.map((c) => ({
      name: c.name,
      price: `会员价 ¥${c.memberPrice}`,
      tag: `${c.tag} · ${c.lessons}`,
      desc: `门市价 ¥${c.price}，含场地与基础装备体验`,
    })),
    reviews: club.reviews.map((r) => ({
      user: r.user,
      score: r.score,
      date: r.date,
      content: r.content,
    })),
  })
}
</script>

<template>
  <section class="training-compact">
    <div class="module-mode-bar tr-mode-bar" role="group" aria-label="培训服务">
      <button
        type="button"
        class="module-mode-btn"
        :aria-pressed="trainView === 'institutions'"
        @click="trainView = 'institutions'"
      >
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
        <span>官方机构</span>
      </button>

      <button
        type="button"
        class="module-mode-btn"
        :aria-pressed="trainView === 'courses'"
        @click="trainView = 'courses'"
      >
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
          <path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" />
        </svg>
        <span>课程培训</span>
      </button>

      <button
        type="button"
        class="module-mode-btn"
        :aria-pressed="trainView === 'partners'"
        @click="trainView = 'partners'"
      >
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
        </svg>
        <span>私人陪练</span>
      </button>
    </div>

    <!-- 课程培训 -->
    <template v-if="trainView === 'courses'">
      <!-- 1. 日常团体课 / 私教课 7日日历约课 -->
      <div>
        <div class="card filter-workbench tr-filter-bar">
          <div class="dd-filter-top">
            <div class="flex-row" style="gap: 10px">
              <strong class="tr-sec-title">📅 日常约课排期：{{ scheduleLabel }}</strong>
              <div class="seg-group tr-seg">
                <button :class="{ active: lessonMode === 'group' }" @click="lessonMode = 'group'">团体课</button>
                <button :class="{ active: lessonMode === 'private' }" @click="lessonMode = 'private'">私教1对1</button>
              </div>
            </div>
          </div>

          <div v-if="lessonMode === 'group'" class="dd-filter-grid cols-5 tr-filter-grid">
            <label class="dd-field">
              <span class="dd-field-label">上课日期</span>
              <select
                v-model="selectedDate"
                class="dd-select active"
              >
                <option value="week">未来7天（含今天）</option>
                <option v-for="d in BOOKING_DATES" :key="d.iso" :value="d.iso">
                  {{ d.weekday }}（{{ d.shortDate }}）
                </option>
              </select>
            </label>

            <label class="dd-field">
              <span class="dd-field-label">课程分类</span>
              <select v-model="groupCat" class="dd-select" :class="{ active: groupCat !== '全部' }">
                <option value="全部">全部分类</option>
                <option value="零基础入门">零基础入门</option>
                <option value="多球强化">多球强化</option>
                <option value="双打战术">双打战术</option>
                <option value="发球专项">发球专项</option>
              </select>
            </label>

            <label class="dd-field">
              <span class="dd-field-label">上课时段</span>
              <select v-model="groupPeriod" class="dd-select" :class="{ active: groupPeriod !== '全天' }">
                <option value="全天">全天时段</option>
                <option value="上午">上午</option>
                <option value="下午">下午</option>
                <option value="晚间">晚间</option>
              </select>
            </label>

            <label class="dd-field">
              <span class="dd-field-label">适配水平</span>
              <select v-model="groupLevel" class="dd-select" :class="{ active: groupLevel !== '全部' }">
                <option value="全部">全部水平</option>
                <option value="零基础">零基础</option>
                <option value="CUTR 2.0-3.0">CUTR 2.0-3.0</option>
                <option value="CUTR 3.0-4.0">CUTR 3.0-4.0</option>
                <option value="青少年">青少年</option>
              </select>
            </label>

            <div class="dd-field">
              <span class="dd-field-label">搜索课程 / 教练</span>
              <div class="search-bar tr-search">
                <span>🔍</span>
                <input v-model="groupKeyword" type="text" placeholder="搜课程/教练/场馆…" />
              </div>
            </div>
          </div>

          <div v-else class="dd-filter-grid cols-4 tr-filter-grid">
            <label class="dd-field">
              <span class="dd-field-label">约课日期</span>
              <select v-model="selectedDate" class="dd-select active">
                <option value="week">未来7天（含今天）</option>
                <option v-for="d in BOOKING_DATES" :key="d.iso" :value="d.iso">
                  {{ d.weekday }}（{{ d.shortDate }}）
                </option>
              </select>
            </label>

            <label class="dd-field">
              <span class="dd-field-label">教练等级</span>
              <select v-model="coachTier" class="dd-select" :class="{ active: coachTier !== '全部' }">
                <option value="全部">全部等级</option>
                <option value="省网校国家级">省网校国家级</option>
                <option value="京网5.0">京网5.0</option>
                <option value="CTA高级">CTA高级</option>
              </select>
            </label>

            <label class="dd-field">
              <span class="dd-field-label">教学专长</span>
              <select v-model="coachSpecialty" class="dd-select" :class="{ active: coachSpecialty !== '全部' }">
                <option value="全部">全部专长</option>
                <option value="零基础启蒙">零基础启蒙</option>
                <option value="发球提速">发球提速</option>
                <option value="网前截击">网前截击</option>
                <option value="比赛实战">比赛实战</option>
                <option value="青少年">青少年</option>
              </select>
            </label>

            <label class="dd-field">
              <span class="dd-field-label">授课场馆</span>
              <select v-model="coachVenue" class="dd-select" :class="{ active: coachVenue !== '全部' }">
                <option v-for="v in coachVenues" :key="v" :value="v">{{ v === '全部' ? '全部授课场馆' : v }}</option>
              </select>
            </label>
          </div>
        </div>

        <!-- 团体课结果：紧凑 3 列网格 -->
        <div v-if="lessonMode === 'group'">
          <div v-if="filteredGroupClasses.length === 0" class="card tr-empty">
            <strong style="font-size: 15px; display: block; margin-bottom: 8px">当前筛选无匹配课程，以下为未来7天的其他团体课</strong>
            <button
              class="btn-primary tr-btn-sm"
              @click="
                selectedDate = 'week';
                groupKeyword = '';
                groupCat = '全部';
                groupLevel = '全部';
                groupPeriod = '全天'
              "
            >
              查看未来7天全部团体课
            </button>
          </div>
          <div>
            <div class="tr-grid-3">
              <div
                v-for="cls in pagedGroupClasses"
                :key="cls.id"
                class="card tr-lesson-card"
              >
                <div>
                  <div class="flex-between" style="margin-bottom: 6px; gap: 6px">
                    <div class="flex-row" style="gap: 5px; flex-wrap: wrap">
                      <span class="tag green tr-tag">{{ BOOKING_DATES.find((d) => d.iso === cls.date)?.shortDate }} {{ cls.startTime }}-{{ cls.endTime }}</span>
                      <span class="tag blue tr-tag">{{ cls.category }}</span>
                    </div>
                    <span class="tag orange tr-tag">余 {{ cls.capacity - cls.enrolled }}/{{ cls.capacity }}</span>
                  </div>
                  <strong class="tr-card-title tr-clamp-1" style="cursor: pointer" :title="cls.title" @click="openGroupClassDetail(cls)">{{ cls.title }}</strong>
                  <div class="tr-card-meta tr-clamp-1">👨‍🏫 {{ cls.coachName }} ｜ 📍 {{ cls.venueName }}</div>
                </div>
                <div class="tr-card-foot card-price-actions">
                  <span class="price tr-price">¥{{ cls.memberPrice }}<small>会员价</small></span>
                  <button
                    class="btn-primary tr-btn-sm"
                    @click="openGroupClassDetail(cls)"
                  >
                    详情与预订
                  </button>
                </div>
              </div>
            </div>
            <PaginationBar
              v-if="filteredGroupClasses.length > PAGE_SIZE"
              :total="filteredGroupClasses.length"
              :page="groupPage"
              :page-size="PAGE_SIZE"
              unit="节课程"
              @update:page="groupPage = $event"
            />
          </div>
        </div>

        <!-- 私教课结果：紧凑 3 列网格 -->
        <div v-else class="tr-grid-3">
          <div
            v-for="coach in filteredCoaches"
            :key="coach.id"
            class="card tr-lesson-card"
          >
            <div style="display: grid; grid-template-columns: 64px 1fr; gap: 10px">
              <img
                :src="coach.photo"
                :alt="coach.name"
                style="width: 64px; height: 64px; object-fit: cover; border-radius: 4px; cursor: pointer"
                @click="openCoachDetail(coach)"
              />
              <div style="min-width: 0">
                <div class="flex-between" style="gap: 6px">
                  <strong class="tr-card-title tr-clamp-1" style="cursor: pointer" @click="openCoachDetail(coach)">{{ coach.name }} · {{ coach.title }}</strong>
                  <span class="rating-pill" style="flex-shrink: 0"><span class="gold-star">★</span> {{ coach.rating }}</span>
                </div>
                <div class="flex-row" style="gap: 5px; margin: 4px 0; flex-wrap: wrap">
                  <span class="tag green tr-tag">{{ coach.tier }}</span>
                  <span class="tag blue tr-tag">{{ coach.specialty }}</span>
                </div>
                <div class="tr-card-meta tr-clamp-1">📍 {{ coach.venueName }} · 可约 {{ scheduleDates.length * coach.availableHours.length }} 个时段</div>
              </div>
            </div>
            <div class="tr-card-foot card-price-actions">
              <span class="price tr-price">¥{{ coach.memberPrice }}<small>/小时</small></span>
              <button class="btn-primary tr-btn-sm" @click="openCoachDetail(coach)">
                详情与预订
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 2. 网球训练营 · 研学课程 · 团建活动（紧凑 3 列） -->
      <div>
        <div class="card filter-workbench tr-filter-bar">
          <div class="dd-filter-top">
            <strong class="tr-sec-title">🏕️ 主题营地 · 研学与团建</strong>
            <span class="dd-count-pill">共 {{ visibleCamps.length }} 个项目</span>
          </div>
          <div class="dd-filter-grid tr-filter-grid cols-4">
            <div class="dd-field">
              <span class="dd-field-label">项目搜索</span>
              <div class="search-bar tr-search">
                <span>🔍</span>
                <input v-model="campKeyword" type="text" placeholder="搜冬夏令营、研学、团建…" />
              </div>
            </div>

            <label class="dd-field">
              <span class="dd-field-label">项目分类</span>
              <select v-model="campFilter" class="dd-select" :class="{ active: campFilter !== '全部' }">
                <option value="全部">全部分类（{{ CAMP_PROGRAMS.length }}）</option>
                <option value="训练营">训练营</option>
                <option value="研学课程">研学课程</option>
                <option value="团建活动">团建活动</option>
              </select>
            </label>

            <label class="dd-field">
              <span class="dd-field-label">开营批次</span>
              <select v-model="campDate" class="dd-select active">
                <option v-for="d in BOOKING_DATES" :key="d.iso" :value="d.shortDate">{{ d.shortDate }}（{{ d.weekday }}）</option>
              </select>
            </label>

            <label class="dd-field">
              <span class="dd-field-label">报名人数</span>
              <input v-model.number="campPeople" type="number" min="1" step="1" class="f-input tr-input-sm" />
            </label>
          </div>
        </div>

        <div class="tr-grid-3">
          <div
            v-for="item in pagedCamps"
            :key="item.id"
            class="card tr-photo-card"
          >
            <div>
              <div
                class="photo-box tr-photo"
                @click="openCampDetail(item)"
              >
                <img :src="item.photo" :alt="item.title" />
              </div>
              <div class="tr-photo-body">
                <div class="flex-between" style="align-items: flex-start; gap: 6px">
                  <div class="listing-title-row">
                    <strong class="tr-card-title tr-clamp-1" style="cursor: pointer" :title="item.title" @click="openCampDetail(item)">{{ item.title }}</strong>
                    <span class="listing-badge">{{ item.category }} · {{ item.duration }}</span>
                  </div>
                  <span class="rating-pill" style="flex-shrink: 0"><span class="gold-star">★</span> {{ item.rating }}</span>
                </div>
                <div class="tr-card-meta tr-clamp-1">
                  {{ item.targetAudience }} · {{ item.venue }}
                </div>
              </div>
            </div>

            <div class="tr-photo-foot card-price-actions">
              <span class="price tr-price">¥{{ item.price }}<small>{{ item.priceUnit }}</small></span>
              <div class="flex-row" style="gap: 6px; flex-wrap: wrap; justify-content: flex-end">
                <button type="button" class="btn-ghost tr-btn-sm" @click="openCampDetail(item)">详情</button>
                <button
                  v-if="item.category === '团建活动'"
                  type="button"
                  class="btn-ghost tr-btn-sm"
                  @click="openActionModal({ type: 'inquiry', title: `${item.title} · 方案定制`, subtitle: `${item.targetAudience} · 支持定制专属赛制与团餐`, submitLabel: '提交团建定制需求' })"
                >
                  定制方案
                </button>
                <button
                  type="button"
                  class="btn-primary tr-btn-sm booking-count-submit"
                  :disabled="!isBookingQuantity(campPeople, item.remaining)"
                  @click="enrollCamp(item)"
                >
                  {{ !isBookingQuantity(campPeople) ? '请输入有效人数' : campPeople > item.remaining ? `余 ${item.remaining} 名` : `立即报名（${campPeople} 人）` }}
                </button>
              </div>
            </div>
          </div>
        </div>
        <PaginationBar
          v-if="visibleCamps.length > PAGE_SIZE"
          :total="visibleCamps.length"
          :page="campPage"
          :page-size="PAGE_SIZE"
          unit="个项目"
          @update:page="campPage = $event"
        />
      </div>

    </template>

    <section v-else-if="trainView === 'partners'" class="partner-grid" aria-label="私人陪练名录">
      <article v-for="person in practicePartners" :key="person.name" class="partner-card">
        <header class="partner-identity">
          <img :src="person.photo" :alt="person.name" loading="lazy" />
          <div>
            <h3>{{ person.name }}</h3>
            <p>{{ person.club }}</p>
            <span class="partner-level">{{ person.qualifications.find(q => q.startsWith('NTRP')) }}</span>
          </div>
        </header>
        <div class="partner-skills">
          <h4>擅长项目</h4>
          <ul>
            <li v-for="skill in person.skills.split('·')" :key="skill">{{ skill }}</li>
          </ul>
        </div>
        <footer>
          <a :href="'tel:' + person.phone" :aria-label="'致电' + person.name + '约球'">电话约球</a>
          <button type="button" :aria-label="'查看' + person.name + '的详情'"
            @click="openDetailPage({ kind: 'practice-game', name: person.name })">查看详情</button>
        </footer>
      </article>
    </section>

    <!-- 官方机构 -->
    <template v-else>
      <section class="school-feature" aria-labelledby="school-name">
        <button type="button" class="school-media" aria-label="查看湖北省网球学校详情" @click="openSchoolDetail">
          <img class="school-photo" src="/images/hubei-tennis-school.png" width="536" height="402" alt="湖北省网球学校校门" />
          <span class="school-photo-badge">
            <span class="school-badge-dot" aria-hidden="true" />
            全国体教融合示范校
          </span>
        </button>

        <div class="school-heading">
          <div class="school-info-card">
            <div class="school-head-top">
              <h2 id="school-name">湖北省网球学校</h2>
              <p class="school-address">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                京山市温泉街道网球大道8号
              </p>
            </div>

            <dl class="school-contacts">
              <div class="school-contact-group school-contact-hotline">
                <dt>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                  招生热线
                </dt>
                <dd class="school-hotline-num"><a href="tel:07247228866">0724-7228866</a></dd>
                <dd class="school-contact-note">每日 08:30–17:30 接听咨询</dd>
              </div>
              <div class="school-contact-group school-contact-teachers">
                <dt>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                  联系老师
                </dt>
                <dd class="school-teacher-row">
                  <span class="school-teacher-name">蔡教练</span>
                  <a href="tel:15872999230">158 7299 9230</a>
                </dd>
                <dd class="school-teacher-row">
                  <span class="school-teacher-name">郑教练</span>
                  <a href="tel:13554251097">135 5425 1097</a>
                </dd>
              </div>
            </dl>
          </div>

          <div class="school-actions">
            <button type="button" class="btn-primary school-detail-btn" @click="openSchoolDetail">
              查看学校详情
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
            <button type="button" class="btn-ghost school-nav-btn" @click="openSchoolNavigation">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polygon points="3 11 22 2 13 21 11 13 3 11" />
              </svg>
              导航到校
            </button>
          </div>
        </div>

        <aside class="school-registration" aria-label="2026年预招生登记">
          <div class="school-reg-header">
            <span class="school-reg-tag">官方通道</span>
            <h3>2026年预招生登记</h3>
          </div>
          <a
            class="school-qr-frame"
            href="/images/hubei-tennis-school-registration.png"
            target="_blank"
            rel="noopener"
            aria-label="查看报名二维码原图"
            title="点击查看高清二维码"
          >
            <img src="/images/hubei-tennis-school-registration.png" width="184" height="184" alt="湖北省网球学校2026年预招生登记二维码" />
          </a>
          <p class="school-reg-tip">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M3 7V5a2 2 0 0 1 2-2h2" />
              <path d="M17 3h2a2 2 0 0 1 2 2v2" />
              <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
              <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
              <line x1="7" y1="12" x2="17" y2="12" />
            </svg>
            扫码填写报名信息
          </p>
        </aside>
      </section>

      <!-- 1. 认证网球俱乐部 -->
      <div>
        <div class="card flex-between tr-sec-bar">
          <div class="flex-row" style="gap: 8px">
            <strong class="tr-sec-title">🏟️ 官方认证网球俱乐部</strong>
            <span class="tag gold tr-tag">五星认证</span>
          </div>
          <span class="dd-count-pill">共 {{ clubs.length }} 家</span>
        </div>

        <div class="tr-grid-3">
          <div v-for="club in clubs" :key="club.id" class="card tr-photo-card">
            <div>
              <div class="photo-box tr-photo" @click="openClubDetail(club)">
                <img :src="club.photo" :alt="club.name" />
              </div>
              <div class="tr-photo-body">
                <div class="flex-between" style="align-items: flex-start; gap: 6px">
                  <div class="listing-title-row">
                    <strong class="tr-card-title tr-clamp-1" style="cursor: pointer" :title="club.name" @click="openClubDetail(club)">{{ club.name }}</strong>
                    <span class="listing-badge"><StarText :text="club.badge" /></span>
                  </div>
                  <span class="rating-pill" style="flex-shrink: 0"><span class="gold-star">★</span> {{ club.rating }}</span>
                </div>
                <div class="tr-card-meta tr-clamp-1">
                  {{ club.courtsInfo }} · {{ club.coachCount }}位教练
                </div>
              </div>
            </div>

            <div class="tr-photo-foot card-price-actions">
              <span class="price tr-price">
                ¥{{ Math.min(...club.courses.map((c) => c.memberPrice)) }}<small>起</small>
              </span>
              <div class="flex-row" style="gap: 6px">
                <button
                  class="btn-ghost tr-btn-sm"
                  @click="openNavigation({ placeName: club.name, address: club.address, phone: club.phone, lng: club.lng, lat: club.lat, distance: '城区直达', driveMin: '约 6 分钟', tip: '' })"
                >
                  🧭 导航
                </button>
                <button class="btn-primary tr-btn-sm" @click="openClubDetail(club)">
                  详情与预订
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 2. 运动康复机构专区 -->
      <div>
        <div class="card flex-between tr-sec-bar">
          <div class="flex-row" style="gap: 8px">
            <strong class="tr-sec-title">🩺 运动康复机构保障</strong>
            <span class="tag red tr-tag">赛期绿色通道</span>
          </div>
          <span class="dd-count-pill">共 {{ REHAB_CENTERS.length }} 家</span>
        </div>

        <div class="tr-grid-3">
          <div
            v-for="center in REHAB_CENTERS"
            :key="center.id"
            class="card tr-photo-card"
          >
            <div>
              <div class="photo-box tr-photo" @click="openPhoto(rehabDetail(center))">
                <img :src="center.photo" :alt="center.name" />
              </div>
              <div class="tr-photo-body">
                <div class="flex-between" style="align-items: flex-start; gap: 6px">
                  <div class="listing-title-row">
                    <strong class="tr-card-title tr-clamp-1" style="cursor: pointer" :title="center.name" @click="openPhoto(rehabDetail(center))">{{ center.name }}</strong>
                    <span class="listing-badge"><StarText :text="center.badge" /></span>
                  </div>
                  <span class="rating-pill" style="flex-shrink: 0"><span class="gold-star">★</span> {{ center.rating }}</span>
                </div>
                <div class="tr-card-meta tr-clamp-1">
                  {{ center.distance }} · {{ center.services.length }}项理疗服务
                </div>
              </div>
            </div>

            <div class="tr-photo-foot card-price-actions">
              <span class="price tr-price">
                ¥{{ Math.min(...center.services.map((s) => s.price)) }}<small>/次起</small>
              </span>
              <div class="flex-row" style="gap: 6px">
                <button
                  class="btn-ghost tr-btn-sm"
                  @click="openPhoto(rehabDetail(center))"
                >
                  详情
                </button>
                <button
                  class="btn-orange tr-btn-sm"
                  @click="
                    createQuickOrder(
                      '课程',
                      `运动康复理疗：${center.name}`,
                      `${center.services[0]!.name}（${center.services[0]!.duration}） · 赛期绿通`,
                      center.services[0]!.price,
                      60,
                    )
                  "
                >
                  一键预约理疗
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </section>
</template>

<style scoped>
.partner-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 264px), 1fr)); gap: 16px; }
.partner-card { display: flex; flex-direction: column; gap: 16px; min-width: 0; padding: 20px; background: #fff; border: 1px solid var(--line); border-radius: 14px; }
.partner-identity { display: flex; align-items: center; gap: 14px; }
.partner-identity img { width: 66px; height: 80px; flex: none; object-fit: cover; object-position: center 25%; border-radius: 9px; }
.partner-identity h3 { margin: 0; font-size: 19px; }
.partner-identity p { margin: 3px 0 6px; color: var(--ink-2); font-size: 13px; }
.partner-level { display: inline-flex; align-items: center; padding: 3px 9px; border-radius: 20px; background: #e2f1e9; color: #195b40; font: 650 12px/1.4 Arial, sans-serif; font-variant-numeric: tabular-nums; }
.partner-skills h4 { margin: 0 0 8px; font-size: 12px; font-weight: 500; color: #5a6c62; }
.partner-skills ul { display: flex; flex-wrap: wrap; gap: 6px; list-style: none; margin: 0; padding: 0; }
.partner-skills li { padding: 3px 8px; border-radius: 5px; background: #f2f4f3; color: #364b41; font-size: 13px; line-height: 1.5; }
.partner-card footer { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: auto; padding-top: 14px; border-top: 1px solid var(--line); }
.partner-card footer :is(a, button) { display: inline-flex; justify-content: center; align-items: center; min-height: 38px; border: 1px solid transparent; border-radius: 8px; text-decoration: none; font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }
.partner-card footer a { border-color: #c5d9ce; color: #225c43; background: #fff; }
.partner-card footer a:hover { background: #f0f6f2; }
.partner-card footer button { color: white; background: #116448; }
.partner-card footer button:hover { background: #0a4c35; }
.partner-card footer :focus-visible { outline: 2px solid #267b5b; outline-offset: 3px; }
.school-feature {
  position: relative;
  overflow: hidden;
  display: grid;
  grid-template-columns: minmax(272px, 344px) minmax(0, 1fr) 220px;
  align-items: stretch;
  gap: 20px;
  padding: 18px 20px;
  border: 1px solid #d2e4da;
  border-radius: 16px;
  background:
    radial-gradient(circle at 72% -10%, rgba(11, 115, 82, 0.055), transparent 52%),
    linear-gradient(125deg, #ffffff 0%, #ffffff 56%, #f1f8f4 100%);
  box-shadow: 0 4px 20px rgba(11, 66, 48, 0.055), 0 1px 3px rgba(11, 66, 48, 0.03);
  transition: border-color 0.22s ease, box-shadow 0.22s ease;
}
.school-feature::before {
  content: '';
  position: absolute;
  inset: 0 0 auto 0;
  height: 3px;
  background: linear-gradient(90deg, #0b7352 0%, #179b6f 62%, #d59d2a 100%);
}
.school-feature:hover {
  border-color: #b7d5c6;
  box-shadow: 0 10px 28px rgba(11, 66, 48, 0.085), 0 2px 6px rgba(11, 66, 48, 0.04);
}
.school-media {
  position: relative;
  display: block;
  width: 100%;
  min-height: 244px;
  aspect-ratio: 4 / 3;
  padding: 0;
  border: 1px solid rgba(15, 38, 31, 0.08);
  border-radius: 12px;
  overflow: hidden;
  background: #e9f2ee;
  box-shadow: 0 6px 18px rgba(15, 38, 31, 0.09);
  cursor: pointer;
}
.school-media:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 3px;
}
.school-photo {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 62%;
  transition: transform 0.38s cubic-bezier(0.22, 1, 0.36, 1);
}
.school-media:hover .school-photo {
  transform: scale(1.035);
}
.school-photo-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(11, 45, 34, 0.72);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.22);
  color: #ffffff;
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.2px;
}
.school-badge-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--lime);
  box-shadow: 0 0 6px rgba(200, 245, 66, 0.85);
}
.school-heading {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}
.school-info-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  border-radius: 12px;
  border: 1px solid #d9eae1;
  background: #f8fcfa;
  overflow: hidden;
}
.school-head-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px 16px;
  padding: 14px 18px;
  background: linear-gradient(90deg, #edf7f2 0%, #f5fbf8 100%);
  border-bottom: 1px solid #dfece5;
}
.school-address {
  margin: 0;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--ink-2);
  font-size: 12.5px;
  font-weight: 500;
}
.school-address svg {
  color: var(--primary);
  flex: none;
}
.school-heading h2 {
  margin: 0;
  font-size: clamp(22px, 2vw, 27px);
  font-weight: 800;
  line-height: 1.2;
  letter-spacing: -0.015em;
  color: var(--ink);
}
.school-contacts {
  flex: 1;
  display: grid;
  grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr);
  align-items: center;
  gap: 12px 18px;
  margin: 0;
  padding: 14px 18px;
}
.school-contact-group {
  min-width: 0;
}
.school-contact-teachers {
  padding-left: 18px;
  border-left: 1px solid #dce9e2;
}
.school-contacts dt {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-bottom: 6px;
  color: var(--ink-3);
  font-size: 12px;
  font-weight: 600;
}
.school-contacts dt svg {
  color: var(--primary);
}
.school-contacts dd {
  margin: 0;
}
.school-hotline-num a {
  display: inline-block;
  color: var(--primary-dark);
  font-size: 19px;
  font-weight: 800;
  letter-spacing: 0.2px;
  text-decoration: none;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
  line-height: 1.3;
  transition: color 0.16s ease;
}
.school-hotline-num a:hover {
  color: var(--primary);
  text-decoration: underline;
  text-underline-offset: 3px;
}
.school-contact-note {
  margin-top: 3px !important;
  color: var(--ink-3);
  font-size: 11.5px;
}
.school-teacher-row {
  display: flex;
  align-items: baseline;
  gap: 8px;
  line-height: 1.65;
}
.school-teacher-row + .school-teacher-row {
  margin-top: 2px;
}
.school-teacher-name {
  flex: none;
  color: var(--ink-2);
  font-size: 13px;
  font-weight: 600;
}
.school-teacher-row a {
  color: #174636;
  font-size: 14.5px;
  font-weight: 700;
  text-decoration: none;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
  transition: color 0.16s ease;
}
.school-teacher-row a:hover {
  color: var(--primary);
  text-decoration: underline;
  text-underline-offset: 3px;
}
.school-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}
.school-detail-btn,
.school-nav-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 38px;
  padding: 8px 18px;
  border-radius: 9px;
  font-size: 14px;
}
.school-detail-btn svg {
  transition: transform 0.18s ease;
}
.school-detail-btn:hover svg {
  transform: translateX(2px);
}
.school-registration {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 14px 16px;
  border-radius: 14px;
  border: 1px solid #cfe4d9;
  background: linear-gradient(180deg, #f3faf6 0%, #e9f5ef 100%);
  text-align: center;
}
.school-reg-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}
.school-reg-tag {
  display: inline-flex;
  align-items: center;
  padding: 1px 8px;
  border-radius: 999px;
  background: rgba(11, 115, 82, 0.11);
  color: var(--primary-dark);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.3px;
}
.school-registration h3 {
  margin: 0;
  color: #133d2e;
  font-size: 15.5px;
  font-weight: 800;
  line-height: 1.3;
}
.school-qr-frame {
  position: relative;
  display: block;
  padding: 9px;
  border-radius: 12px;
  background: #ffffff;
  border: 1px solid rgba(11, 115, 82, 0.15);
  box-shadow: 0 6px 16px rgba(11, 115, 82, 0.09);
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
}
.school-qr-frame::before,
.school-qr-frame::after {
  content: '';
  position: absolute;
  width: 12px;
  height: 12px;
  border-color: var(--primary);
  border-style: solid;
  pointer-events: none;
  opacity: 0.7;
}
.school-qr-frame::before {
  top: 4px;
  left: 4px;
  border-width: 2px 0 0 2px;
  border-top-left-radius: 5px;
}
.school-qr-frame::after {
  right: 4px;
  bottom: 4px;
  border-width: 0 2px 2px 0;
  border-bottom-right-radius: 5px;
}
.school-qr-frame:hover {
  transform: translateY(-2px);
  border-color: rgba(11, 115, 82, 0.35);
  box-shadow: 0 10px 22px rgba(11, 115, 82, 0.14);
}
.school-qr-frame img {
  display: block;
  width: 148px;
  height: 148px;
  border-radius: 6px;
}
.school-reg-tip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin: 0;
  color: #3a5b4f;
  font-size: 12.5px;
  font-weight: 600;
}
.school-reg-tip svg {
  color: var(--primary);
}
@media (max-width: 1100px) {
  .school-feature {
    grid-template-columns: minmax(0, 1fr) 220px;
  }
  .school-media {
    grid-column: 1;
    max-width: 440px;
  }
  .school-heading {
    grid-column: 1;
  }
  .school-registration {
    grid-column: 2;
    grid-row: 1 / 3;
  }
}
@media (max-width: 720px) {
  .school-feature {
    grid-template-columns: minmax(0, 1fr);
    gap: 18px;
    padding: 16px;
  }
  .school-media {
    max-width: none;
  }
  .school-contacts {
    grid-template-columns: minmax(0, 1fr);
  }
  .school-contact-teachers {
    padding-left: 0;
    padding-top: 12px;
    border-left: 0;
    border-top: 1px solid #dce9e2;
  }
  .school-registration {
    grid-column: 1;
    grid-row: auto;
  }
}

.training-compact {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.tr-mode-bar .module-mode-btn {
  height: 42px;
  font-size: 15.5px;
}
.tr-sec-title {
  font-size: 16px;
}
.tr-sec-bar {
  padding: 10px 16px;
  margin-bottom: 10px;
}
.tr-filter-bar {
  padding: 11px 16px;
  margin-bottom: 10px;
}
.tr-filter-bar .dd-filter-top {
  margin-bottom: 8px;
}
.tr-filter-grid {
  gap: 10px;
}
.tr-filter-grid .dd-field-label {
  font-size: 12px;
  margin-bottom: 3px;
}
.tr-filter-grid .dd-select {
  height: 36px;
  font-size: 13px;
  padding: 0 10px;
}
.tr-search {
  width: 100%;
  height: 36px;
  border-radius: 6px;
  padding: 2px 10px;
}
.tr-search input {
  font-size: 13px;
}
.tr-seg button {
  padding: 4px 10px;
  font-size: 12.5px;
}
.tr-grid-3 {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}
.tr-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.tr-lesson-card {
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 8px;
}
.tr-photo-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.tr-photo {
  height: 118px;
}
.tr-photo-body {
  padding: 10px 13px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.tr-photo-foot {
  padding: 9px 13px;
  border-top: 1px dashed var(--line);
}
.tr-card-foot {
  padding-top: 8px;
  border-top: 1px dashed var(--line);
}
.tr-card-title {
  display: block;
  font-size: 15px;
  line-height: 1.35;
  color: var(--ink);
}
.tr-card-accent {
  font-size: 12.5px;
  color: var(--primary);
  font-weight: 700;
}
.tr-card-meta {
  font-size: 12.5px;
  color: var(--ink-2);
  line-height: 1.45;
}
.tr-price {
  font-size: 17.5px;
}
.tr-tag {
  font-size: 11.5px;
  padding: 2px 7px;
}
.tr-btn-sm {
  padding: 5px 11px;
  font-size: 12.5px;
}
.tr-input-sm {
  padding: 6px 10px;
  font-size: 13px;
}
.tr-empty {
  text-align: center;
  padding: 24px 16px;
}
.tr-clamp-1 {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.tr-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
@media (max-width: 960px) {
  .tr-grid-3 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
