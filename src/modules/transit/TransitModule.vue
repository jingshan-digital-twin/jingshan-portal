<script setup lang="ts">
import ChargingStationIcon from "../../components/ChargingStationIcon.vue"
import { computed, ref, watch } from 'vue'
import ServiceCircleMap, { type TrafficRoad } from '../../components/ServiceCircleMap.vue'
import TravelPartners from './TravelPartners.vue'
import { usePortalStore } from '../../store/usePortalStore'

const { state, navigateToParkingLot, openActionModal, openNavigation } = usePortalStore()

// 主分区切换：自驾出行 / 便捷出行
const transitView = ref<'drive' | 'easy'>('drive')
watch(() => state.moduleQuery, query => {
  if (new URLSearchParams(query).has('driver')) transitView.value = 'easy'
}, { immediate: true })

// 0. 赛前 / 赛中交通管控状态
const matchLabels = {
  live: '进行中：2026中青赛总决赛（国际网球中心）',
  upcoming: '赛前预告：京山周末分级赛（11/29 文峰公园）',
} as const
const matchStage = ref<keyof typeof matchLabels>('live')

// 线形取自本项目 roads.json（OpenStreetMap / OpenMapTiles），从 WGS84 转为高德 GCJ-02。
const simulatedRoad: TrafficRoad = {
  road: '限行路段',
  status: '限行禁停',
  timeWindow: '时段 07:00–20:00',
  detourTip: '通行请以现场标志为准',
  simulated: true,
  path: [
    [31.024667, 113.112363],
    [31.024525, 113.112395],
    [31.023421, 113.112197],
    [31.021798, 113.111655],
    [31.021655, 113.112084],
    [31.021447, 113.112899],
    [31.020858, 113.115452],
    [31.020324, 113.116835],
  ],
}
const mappedClosures = computed(() => matchStage.value === 'live' ? [simulatedRoad] : [])

// 停车与充电点位
const parkTypeFilter = ref<'全部' | '停车场' | '充电桩'>('全部')
const selectedLotId = ref<string>()
watch(matchStage, () => { selectedLotId.value = undefined })
const trafficMap = ref<InstanceType<typeof ServiceCircleMap>>()

const visibleLots = computed(() =>
  state.parkingLots.filter((lot) => {
    if (parkTypeFilter.value === '停车场') return !lot.isCharger
    if (parkTypeFilter.value === '充电桩') return !!lot.isCharger
    return true
  }),
)
const parkingLocations = computed(() => visibleLots.value.map((lot) => ({ ...lot })))
const lotTypes = ['全部', '停车场', '充电桩'] as const

watch(visibleLots, (lots) => {
  if (!lots.some((lot) => lot.id === selectedLotId.value)) selectedLotId.value = undefined
})

function selectLot(id: string) {
  if (selectedLotId.value === id) trafficMap.value?.openSelectedLocation()
  else selectedLotId.value = id
}

// 4. 公交与旅游专线班次查询
interface BusSchedule {
  id: string
  name: string
  category: '赛事摆渡' | '旅游专线' | '城区公交'
  route: string
  nextTime: string
  interval: string
  fare: string
  startStop: string
  lng: number
  lat: number
}

const BUS_SCHEDULES: BusSchedule[] = [
  {
    id: 'bus-1',
    name: '赛事免费摆渡1线',
    category: '赛事摆渡',
    route: '京山南站 ⇄ 国际网球中心',
    nextTime: '14:15',
    interval: '每 20 分钟',
    fare: '凭票根免费',
    startStop: '国际网球中心东门摆渡站',
    lng: 113.1216,
    lat: 31.0212,
  },
  {
    id: 'bus-2',
    name: '网旅温泉专线',
    category: '旅游专线',
    route: '国际网球中心 ⇄ 天沐温泉度假区',
    nextTime: '14:30',
    interval: '每 30 分钟',
    fare: '¥2',
    startStop: '国际网球中心东门公交站',
    lng: 113.1204,
    lat: 31.0216,
  },
  {
    id: 'bus-3',
    name: '绿林山旅游直通车',
    category: '旅游专线',
    route: '文峰公园 ⇄ 绿林山风景区（美人谷）',
    nextTime: '15:00',
    interval: '每日 4 班',
    fare: '¥15',
    startStop: '文峰公园南门旅游集散点',
    lng: 113.1128,
    lat: 31.0185,
  },
  {
    id: 'bus-4',
    name: '京山 1 路网球环线',
    category: '城区公交',
    route: '文峰广场 ⇄ 国际网球中心 ⇄ 省网校',
    nextTime: '14:08',
    interval: '每 12 分钟',
    fare: '¥2',
    startStop: '文峰广场站',
    lng: 113.1152,
    lat: 31.0195,
  },
  {
    id: 'bus-5',
    name: '明显陵延伸游专线',
    category: '旅游专线',
    route: '国际网球中心 ⇄ 钟祥明显陵',
    nextTime: '明日 08:30',
    interval: '周末定班',
    fare: '¥35（往返）',
    startStop: '国际网球中心P1旅游大巴区',
    lng: 113.1185,
    lat: 31.0226,
  },
]

const busCategory = ref<'全部' | BusSchedule['category']>('全部')
const busKeyword = ref('')

const visibleSchedules = computed(() => {
  const q = busKeyword.value.trim().toLowerCase()
  return BUS_SCHEDULES.filter((b) => {
    const okCat = busCategory.value === '全部' || b.category === busCategory.value
    const okQ = !q || b.name.toLowerCase().includes(q) || b.route.toLowerCase().includes(q)
    return okCat && okQ
  })
})

// 5. 租车与网约车第三方小程序直连
const THIRD_PARTY_APPS = [
  {
    name: '滴滴出行小程序',
    tag: '网约车',
    icon: '🚕',
    desc: '自动定位国际网球中心 / 文峰球场上车点，一键叫快车、专车',
  },
  {
    name: '高德打车小程序',
    tag: '聚合比价',
    icon: '🧭',
    desc: '聚合多家合规网约车平台实时比价，同步避开赛期封闭路段',
  },
  {
    name: '神州租车小程序',
    tag: '自驾租车',
    icon: '🚙',
    desc: '京山南站自助取还车，京山网球会员与票根用户专享 9 折',
  },
  {
    name: '一嗨租车小程序',
    tag: '自驾租车',
    icon: '🚗',
    desc: '支持异地还车与 SUV 车型预订，绿林山 / 明显陵自驾延伸游首选',
  },
]

</script>

<template>
  <section :class="{ 'drive-view': transitView === 'drive' }" style="display: flex; flex-direction: column; gap: 18px">
    <!-- 满宽分段切换：自驾出行 / 便捷出行 -->
    <div class="module-mode-bar" role="group" aria-label="出行方式">
      <button
        type="button"
        class="module-mode-btn"
        :aria-pressed="transitView === 'drive'"
        @click="transitView = 'drive'"
      >
        <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M5 17h14v-5l-2-5H7l-2 5v5z" />
          <circle cx="7.5" cy="17.5" r="1.5" />
          <circle cx="16.5" cy="17.5" r="1.5" />
          <path d="M5 12h14" />
        </svg>
        <span>自驾出行</span>
      </button>

      <button
        type="button"
        class="module-mode-btn"
        :aria-pressed="transitView === 'easy'"
        @click="transitView = 'easy'"
      >
        <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="4" y="4" width="16" height="14" rx="2" />
          <path d="M4 11h16" />
          <circle cx="8" cy="18.5" r="1.5" />
          <circle cx="16" cy="18.5" r="1.5" />
          <path d="M8 14.5h.01M16 14.5h.01" />
        </svg>
        <span>便捷出行</span>
      </button>
    </div>

    <!-- ===== 一、自驾出行 ===== -->
    <template v-if="transitView === 'drive'">
      <aside class="traffic-alert" aria-label="赛事交通管控提示">
        <label class="dd-select active traffic-event">
          <span aria-hidden="true">{{ matchLabels[matchStage] }}</span>
          <select v-model="matchStage" aria-label="选择赛事">
            <option v-for="(label, stage) in matchLabels" :key="stage" :value="stage">{{ label }}</option>
          </select>
        </label>
        <strong role="status">{{ matchStage === 'live' ? '温泉大道国际网球中心段，从西端到东端，今日 07:30–19:00 临时封闭。' : '文峰公园南门前的文峰路段，11月29日 08:00–18:00 单向通行、禁止停车。' }}</strong>
      </aside>
      <section class="parking-panel">
        <header class="parking-header">
          <h2>停车与充电</h2>
        </header>
        <div class="parking-body">
          <div class="lot-pane">
            <div class="lot-tabs" role="group" aria-label="点位类型">
              <button v-for="kind in lotTypes" :key="kind" :aria-pressed="parkTypeFilter === kind" @click="parkTypeFilter = kind">{{ kind }}</button>
            </div>
            <ul class="lot-list">
              <li v-for="lot in visibleLots" :key="lot.id" :class="{ selected: selectedLotId === lot.id }">
                <button class="lot-location" :aria-label="'在地图上查看' + lot.name" @click="selectLot(lot.id)">
                  <span class="lot-symbol" :class="{ electric: lot.isCharger }" aria-hidden="true"><ChargingStationIcon v-if="lot.isCharger" /><template v-else>P</template></span>
                  <span><strong>{{ lot.name }}</strong><small>{{ lot.address }}</small></span>
                </button>
                <div class="lot-actions">
                  <span>{{ lot.isCharger ? '空闲桩' : '空车位' }} <b>{{ lot.remain }}</b> / {{ lot.total }}</span>
                  <button type="button" @click="navigateToParkingLot(lot.id)">导航</button>
                </div>
              </li>
            </ul>
          </div>
          <ServiceCircleMap ref="trafficMap" class="parking-map" mode="traffic"
            :traffic-roads="mappedClosures" :parking-locations="parkingLocations" :selected-location-id="selectedLotId"
            @select-location="selectedLotId = $event" />
        </div>
      </section>
    </template>

    <!-- ===== 二、便捷出行 ===== -->
    <template v-else>
      <TravelPartners />

    <!-- 四、公交与旅游专线班次查询 + 租车/网约车第三方小程序直连 -->
    <div class="grid-split transit-service-panels">
      <!-- 左侧：公交、旅游专线班次查询 -->
      <div class="card card-pad filter-workbench">
        <div class="dd-filter-top" style="margin-bottom: 14px">
          <strong style="font-size: 18px">🚌 公交与旅游专线班次查询</strong>
          <div class="flex-row" style="gap: 8px">
            <select v-model="busCategory" class="dd-select" style="width: 136px; height: 38px">
              <option value="全部">全部线路</option>
              <option value="赛事摆渡">赛事摆渡</option>
              <option value="旅游专线">旅游专线</option>
              <option value="城区公交">城区公交</option>
            </select>
            <div class="search-bar" style="width: 200px; height: 38px; border-radius: 6px">
              <span>🔍</span>
              <input v-model="busKeyword" type="text" placeholder="搜线路或站点…" />
            </div>
          </div>
        </div>

        <table class="clean-table">
          <thead>
            <tr>
              <th>线路名称</th>
              <th>起止站点</th>
              <th>下班发车</th>
              <th>票价</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="b in visibleSchedules" :key="b.id">
              <td>
                <strong style="display: block">{{ b.name }}</strong>
                <span class="tag green" style="margin-top: 4px">{{ b.category }}</span>
              </td>
              <td>
                <div>{{ b.route }}</div>
                <div style="font-size: 12.5px; color: var(--ink-3)">{{ b.interval }}</div>
              </td>
              <td><strong style="color: var(--primary)">{{ b.nextTime }}</strong></td>
              <td>{{ b.fare }}</td>
              <td>
                <button
                  class="btn-ghost"
                  style="padding: 5px 10px; font-size: 13px"
                  @click="
                    openNavigation({
                      placeName: b.startStop,
                      address: `湖北省荆门市京山市${b.startStop}`,
                      lng: b.lng,
                      lat: b.lat,
                      distance: '上车站点',
                      driveMin: b.interval,
                      tip: `${b.name}（${b.route}），下班发车 ${b.nextTime}`,
                    })
                  "
                >
                  🧭 站点导航
                </button>
              </td>
            </tr>
            <tr v-if="visibleSchedules.length === 0">
              <td colspan="5" style="text-align: center; color: var(--ink-3); padding: 24px">
                未查询到匹配的公交或旅游专线班次
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 右侧：租车、网约车第三方小程序直连入口 -->
      <div class="card card-pad transit-ride-panel">
        <div class="flex-between" style="margin-bottom: 14px">
          <strong style="font-size: 18px">🚕 租车与网约车入口</strong>
          <span class="tag blue">第三方小程序直连</span>
        </div>

        <div class="transit-fill-list">
          <button
            v-for="app in THIRD_PARTY_APPS"
            :key="app.name"
            type="button"
            class="btn-ghost"
            style="width: 100%; padding: 13px 15px; text-align: left; white-space: normal; display: flex; align-items: center; justify-content: space-between; gap: 12px"
            @click="openActionModal({ type: 'miniprogram', appName: app.name, desc: app.desc })"
          >
            <div style="display: flex; align-items: flex-start; gap: 12px; min-width: 0">
              <span style="font-size: 26px; line-height: 1">{{ app.icon }}</span>
              <div>
                <div class="flex-row" style="gap: 8px; margin-bottom: 3px">
                  <strong style="font-size: 15.5px; color: var(--ink)">{{ app.name }}</strong>
                  <span class="tag green">{{ app.tag }}</span>
                </div>
                <div style="font-size: 13px; color: var(--ink-2); line-height: 1.5">{{ app.desc }}</div>
              </div>
            </div>
            <span style="font-size: 13.5px; font-weight: 800; color: var(--primary); flex-shrink: 0">直连</span>
          </button>
        </div>
      </div>
    </div>
    </template>
  </section>
</template>

<style scoped>
.transit-service-panels { align-items: stretch; }
.transit-ride-panel { display: flex; flex-direction: column; }
.transit-fill-list {
  display: grid;
  flex: 1;
  grid-auto-rows: 1fr;
  gap: 10px;
}

@media (max-width: 760px) {
  .transit-service-panels { grid-template-columns: minmax(0, 1fr); }
  .transit-fill-list { grid-auto-rows: auto; }
}

.parking-panel { background: white; border: 1px solid var(--line); border-radius: 14px; overflow: hidden; }
.parking-header, .lot-actions, .lot-location { display: flex; align-items: center; }
.parking-header { justify-content: space-between; gap: 16px; padding: 18px 22px; border-bottom: 1px solid var(--line); flex-wrap: wrap; }
.parking-header h2 { margin: 0; font-size: 23px; letter-spacing: -.03em; }
.parking-body { display: grid; grid-template-columns: clamp(248px, 25%, 300px) minmax(0, 1fr); height: clamp(550px, 74vh, 800px); }
.lot-pane { display: flex; flex-direction: column; min-height: 0; padding: 12px; background: #fafdfc; border-right: 1px solid var(--line); }
.lot-tabs { display: flex; background: #edf3f0; padding: 4px; border-radius: 8px; gap: 3px; }
.lot-tabs button { flex: 1; border: 0; background: transparent; border-radius: 6px; padding: 8px; color: var(--ink-2); font-weight: 650; }
.lot-tabs button[aria-pressed=true] { background: #fff; color: var(--primary); box-shadow: 0 1px 4px #203b3022; }
.lot-list { overflow-y: auto; align-content: start; list-style: none; padding: 0; margin: 12px 0 0; display: grid; gap: 8px; }
.lot-list li { border: 1px solid var(--line); border-radius: 9px; padding: 12px; }
.lot-list li.selected { border-color: var(--primary); background: #f4faf7; }
.lot-location { text-align: left; width: 100%; gap: 10px; padding: 0; border: 0; background: transparent; color: var(--ink); }
.lot-symbol { flex: none; display: grid; place-items: center; width: 32px; height: 32px; background: #e9efff; color: #2957ad; font: bold 20px Arial,sans-serif; border-radius: 8px; }
.lot-symbol.electric { background: #ddf4e9; color: #08734f; }
.lot-location strong { font-size: 16px; }
.lot-location small { display: block; color: var(--ink-2); font-size: 12px; margin-top: 4px; }
.lot-actions { justify-content: space-between; margin-top: 10px; font-size: 13px; color: var(--ink-2); }
.lot-actions b { color: var(--primary); font: bold 22px Arial,sans-serif; }
.lot-actions button { border: 0; border-radius: 6px; padding: 6px 15px; background: var(--primary); color: #fff; font-weight: 650; }
.parking-map { --results-map-height: 100%; min-height: 0; min-width: 0; }
.traffic-alert { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; padding: 12px 18px; border: 1px solid #f3cbc7; border-radius: 10px; background: #fff7f6; }
.traffic-event { position: relative; width: fit-content; max-width: 100%; height: auto; min-height: 42px; padding-block: 9px; line-height: 1.5; overflow-wrap: anywhere; }
.traffic-event select { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }
.traffic-event:focus-within { outline: 2px solid var(--primary); outline-offset: 2px; }
.traffic-alert strong { flex: 1 1 270px; color: #7e171e; font-size: 14px; line-height: 1.6; }
@media (max-width: 760px) {
  .drive-view { max-width: calc(100vw - 40px); }
  .parking-body { grid-template-columns: minmax(0, 1fr); grid-template-rows: clamp(350px, 56svh, 500px) 275px; height: auto; }
  .parking-map { grid-row: 1; }
  .parking-header, .lot-pane { padding: 14px; }
}
</style>
