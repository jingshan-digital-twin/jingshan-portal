<script setup lang="ts">
import { computed } from 'vue'
import type { TennisBusLine } from '../../mock/tourData'
import type { AnchorPoint, RankedHotel } from './journeyData'

export interface ParkingRecommendation {
  lot: {
    id: string
    name: string
    address: string
    lng: number
    lat: number
    remain: number
    total: number
    note: string
    isCharger?: boolean
  }
  distanceText: string
  driveText: string
}

const props = defineProps<{
  step: 2 | 3
  anchor: AnchorPoint
  transitMode: 'rail' | 'drive'
  shuttleLines: TennisBusLine[]
  parkingLots: ParkingRecommendation[]
  selectedTransitLabel: string
  hotels: RankedHotel[]
  selectedHotelId: string | null
  selectedRoomId: string | null
  hotelNights: number
}>()

const emit = defineEmits<{
  'update:transitMode': [mode: 'rail' | 'drive']
  'update:selectedTransitLabel': [label: string]
  'update:selectedHotelId': [id: string | null]
  'update:selectedRoomId': [id: string | null]
  'update:hotelNights': [nights: number]
  navigate: [payload: { placeName: string; address: string; lng: number; lat: number; distance?: string; driveMin?: string; tip?: string }]
  openHotelDetail: [hotelId: string]
  openTransitModule: []
  openStayModule: []
}>()

const activeHotel = computed(() => props.hotels.find((h) => h.hotel.id === props.selectedHotelId))

function cleanParkingNote(note: string) {
  return note
    .replace(/[·•]\s*距场馆[^·•]*/g, '')
    .replace(/距场馆[^·•]*[·•]\s*/g, '')
    .trim()
}

function toggleHotel(item: RankedHotel) {
  if (props.selectedHotelId === item.hotel.id) {
    emit('update:selectedHotelId', null)
    emit('update:selectedRoomId', null)
    return
  }
  emit('update:selectedHotelId', item.hotel.id)
  const firstRoom = item.hotel.rooms[0]
  emit('update:selectedRoomId', firstRoom?.id ?? null)
}
</script>

<template>
  <!-- 第 2 步：怎么去 -->
  <div v-if="step === 2" class="step-panel">
    <div class="step-head">
      <div>
        <h2 class="step-title">怎么去 · 抵京与赴场交通推荐</h2>
        <p class="step-lead">目的地已自动锁定为 <strong>{{ anchor.name }}</strong>（{{ anchor.address }}），可按出行方式一键规划。</p>
      </div>
      <button type="button" class="link-btn" @click="emit('openTransitModule')">查看完整出行地图 →</button>
    </div>

    <div class="mode-switch" role="group" aria-label="抵京方式">
      <button
        type="button"
        class="mode-card"
        :class="{ active: transitMode === 'rail' }"
        @click="emit('update:transitMode', 'rail'); emit('update:selectedTransitLabel', '高铁京山南站 + 赛事/网旅专线接驳')"
      >
        <strong>🚄 高铁抵京</strong>
        <span>京山南站出站直乘免费接驳专线</span>
      </button>
      <button
        type="button"
        class="mode-card"
        :class="{ active: transitMode === 'drive' }"
        @click="emit('update:transitMode', 'drive'); emit('update:selectedTransitLabel', `自驾直达 · ${parkingLots[0]?.lot.name ?? '场馆周边停车场'}`)"
      >
        <strong>🚗 自驾抵京</strong>
        <span>就近空余停车场与快充桩一键导航</span>
      </button>
      <button
        type="button"
        class="nav-anchor-btn"
        @click="emit('navigate', { placeName: anchor.name, address: anchor.address, lng: anchor.lng, lat: anchor.lat, tip: '一键直达本次目标场馆入口' })"
      >
        直接导航至场馆
      </button>
    </div>

    <!-- 高铁接驳方案 -->
    <div v-if="transitMode === 'rail'" class="transit-list">
      <article
        v-for="line in shuttleLines"
        :key="line.id"
        class="transit-card"
        :class="{ active: selectedTransitLabel.includes(line.name) }"
        @click="emit('update:selectedTransitLabel', `高铁抵京 · ${line.name}`)"
      >
        <div class="transit-top">
          <span class="line-code">{{ line.code }}</span>
          <h3>{{ line.name }}</h3>
          <span class="fare-tag">{{ line.fare }}</span>
        </div>
        <p class="transit-route">{{ line.stops.join(' → ') }}</p>
        <div class="transit-foot">
          <span>班次：{{ line.frequency }} · 运营：{{ line.serviceHours }}</span>
          <div class="transit-actions">
            <button
              type="button"
              class="btn-outline"
              @click.stop="emit('navigate', { placeName: line.name, address: line.startAddress, lng: line.lng, lat: line.lat, tip: line.highlight })"
            >
              导航至上车点
            </button>
          </div>
        </div>
      </article>
    </div>

    <!-- 自驾停车与充电推荐 -->
    <div v-else class="parking-grid">
      <article
        v-for="item in parkingLots.slice(0, 4)"
        :key="item.lot.id"
        class="parking-card"
        :class="{ active: selectedTransitLabel.includes(item.lot.name) }"
        @click="emit('update:selectedTransitLabel', `自驾抵京 · ${item.lot.name}`)"
      >
        <div class="parking-top">
          <h3>{{ item.lot.isCharger ? '⚡' : '🅿️' }} {{ item.lot.name }}</h3>
          <span class="dist-badge">距场馆 {{ item.distanceText }}</span>
        </div>
        <p class="parking-addr">📍 {{ item.lot.address }}</p>
        <p class="parking-note">{{ cleanParkingNote(item.lot.note) }}</p>
        <div class="parking-foot">
          <span class="remain-badge">
            {{ item.lot.isCharger ? '空闲充电桩' : '空余车位' }} <strong>{{ item.lot.remain }}</strong> / {{ item.lot.total }}
          </span>
          <button
            type="button"
            class="btn-outline"
            @click.stop="emit('navigate', { placeName: item.lot.name, address: item.lot.address, lng: item.lot.lng, lat: item.lot.lat, distance: item.distanceText, driveMin: item.driveText, tip: item.lot.note })"
          >
            导航前往
          </button>
        </div>
      </article>
    </div>
  </div>

  <!-- 第 3 步：住哪 -->
  <div v-else class="step-panel">
    <div class="step-head">
      <div>
        <h2 class="step-title">住哪 · {{ anchor.name }}周边精选住宿</h2>
        <p class="step-lead">已按距目标场馆由近及远排序，选中酒店即可纳入本次来京行程（如无需住宿可直接下一步）。</p>
      </div>
      <button type="button" class="link-btn" @click="emit('openStayModule')">浏览全部酒店与公寓 →</button>
    </div>

    <div class="hotel-grid">
      <article
        v-for="item in hotels"
        :key="item.hotel.id"
        class="hotel-card"
        :class="{ active: selectedHotelId === item.hotel.id }"
        @click="toggleHotel(item)"
      >
        <div class="hotel-cover">
          <img :src="item.hotel.photo" :alt="item.hotel.name" />
          <span class="cat-chip">{{ item.hotel.category }}</span>
        </div>
        <div class="hotel-body">
          <div class="hotel-top">
            <h3>{{ item.hotel.name }}</h3>
            <span class="rating-num">★ {{ item.hotel.rating.toFixed(1) }}</span>
          </div>
          <p class="hotel-meta">📍 距场馆 {{ item.distanceText }} · {{ item.driveText }}</p>
          <p class="hotel-meta">☎ {{ item.hotel.phone }}</p>
          <div class="hotel-foot">
            <span class="price-text">¥{{ item.lowestPrice }}<small>/晚起</small></span>
            <div class="hotel-btns">
              <button type="button" class="btn-ghost-sm" @click.stop="emit('openHotelDetail', item.hotel.id)">
                详情
              </button>
              <span class="pick-tag">{{ selectedHotelId === item.hotel.id ? '已选 ✓' : '加入行程' }}</span>
            </div>
          </div>
        </div>
      </article>
    </div>

    <!-- 已选酒店房型与入住晚数 -->
    <div v-if="activeHotel" class="room-box">
      <div class="room-box-head">
        <h3>选择房型与入住晚数 · {{ activeHotel.hotel.name }}</h3>
        <div class="nights-ctrl">
          <span>入住晚数：</span>
          <button
            v-for="n in [1, 2, 3]"
            :key="n"
            type="button"
            class="night-btn"
            :class="{ active: hotelNights === n }"
            @click="emit('update:hotelNights', n)"
          >
            {{ n }} 晚
          </button>
        </div>
      </div>
      <div class="room-list">
        <button
          v-for="room in activeHotel.hotel.rooms.slice(0, 3)"
          :key="room.id"
          type="button"
          class="room-btn"
          :class="{ active: selectedRoomId === room.id }"
          @click="emit('update:selectedRoomId', room.id)"
        >
          <div class="room-info">
            <strong>{{ room.name }}</strong>
            <span>{{ room.area }} · {{ room.bed }} · {{ room.breakfast }}</span>
          </div>
          <div class="room-price">
            <strong>¥{{ room.eventPrice }}</strong>
            <small>余 {{ room.remaining }} 间</small>
          </div>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.step-panel {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.step-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
}

.step-title {
  margin: 0;
  font-size: 21px;
  font-weight: 800;
  color: #0f261f;
}

.step-lead {
  margin: 4px 0 0;
  font-size: 13.5px;
  color: #5a726a;
}

.step-lead strong {
  color: #0b7352;
}

.link-btn {
  flex: none;
  border: 0;
  background: transparent;
  color: #0b7352;
  font-size: 13.5px;
  font-weight: 700;
}

.link-btn:hover {
  text-decoration: underline;
}

.mode-switch {
  display: grid;
  grid-template-columns: 1fr 1fr auto;
  gap: 12px;
}

.mode-card {
  padding: 16px 18px;
  border: 1px solid #d5e3dc;
  border-radius: 2px;
  background: #ffffff;
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 4px;
  color: #0f261f;
}

.mode-card strong {
  font-size: 16px;
}

.mode-card span {
  font-size: 13px;
  color: #5b726a;
}

.mode-card.active {
  border-color: #0b7352;
  background: #eef8f3;
  box-shadow: 0 0 0 2px rgba(11, 115, 82, 0.14);
}

.nav-anchor-btn {
  padding: 0 20px;
  border: 1px solid #0b7352;
  border-radius: 2px;
  background: #0b7352;
  color: #ffffff;
  font-size: 14px;
  font-weight: 700;
  white-space: nowrap;
}

.nav-anchor-btn:hover {
  background: #07543c;
}

.transit-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.transit-card,
.parking-card {
  padding: 16px 18px;
  border: 1px solid #d9e5e0;
  border-radius: 2px;
  background: #ffffff;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 8px;
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}

.transit-card.active,
.parking-card.active {
  border-color: #0b7352;
  box-shadow: 0 0 0 2px rgba(11, 115, 82, 0.14);
}

.transit-top,
.parking-top {
  display: flex;
  align-items: center;
  gap: 10px;
}

.transit-top h3,
.parking-top h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 800;
  color: #0f261f;
}

.line-code {
  padding: 2px 8px;
  background: #0b7352;
  color: #ffffff;
  font-size: 12px;
  font-weight: 700;
  border-radius: 2px;
}

.fare-tag,
.dist-badge {
  margin-left: auto;
  padding: 2px 8px;
  background: #edf7f2;
  color: #0b7352;
  font-size: 12.5px;
  font-weight: 700;
  border-radius: 2px;
}

.transit-route,
.parking-addr,
.parking-note {
  margin: 0;
  font-size: 13.5px;
  color: #3f5750;
}

.parking-note {
  color: #637a73;
  font-size: 12.5px;
}

.transit-foot,
.parking-foot {
  margin-top: 4px;
  padding-top: 10px;
  border-top: 1px solid #edf3f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 13px;
  color: #5b726a;
}

.remain-badge strong {
  color: #0b7352;
  font-size: 15px;
}

.btn-outline {
  padding: 6px 14px;
  border: 1px solid #0b7352;
  border-radius: 2px;
  background: #ffffff;
  color: #0b7352;
  font-size: 13px;
  font-weight: 700;
}

.btn-outline:hover {
  background: #0b7352;
  color: #ffffff;
}

.parking-grid,
.hotel-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.hotel-card {
  display: flex;
  flex-direction: column;
  border: 1px solid #d9e5e0;
  border-radius: 2px;
  background: #ffffff;
  overflow: hidden;
  cursor: pointer;
  transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;
}

.hotel-card:hover {
  border-color: #7eb8a3;
  transform: translateY(-2px);
}

.hotel-card.active {
  border-color: #0b7352;
  box-shadow: 0 0 0 2px rgba(11, 115, 82, 0.16);
}

.hotel-cover {
  position: relative;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  background: #10261f;
}

.hotel-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cat-chip {
  position: absolute;
  top: 8px;
  left: 8px;
  padding: 2px 8px;
  background: rgba(11, 115, 82, 0.92);
  color: #ffffff;
  font-size: 12px;
  font-weight: 700;
  border-radius: 2px;
}

.hotel-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 14px;
}

.hotel-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.hotel-top h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 800;
  color: #0f261f;
}

.rating-num {
  font-size: 13px;
  font-weight: 800;
  color: #c88b1b;
}

.hotel-meta {
  margin: 0;
  font-size: 13px;
  color: #5b726a;
}

.hotel-foot {
  margin-top: auto;
  padding-top: 10px;
  border-top: 1px solid #edf3f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.price-text {
  font-size: 18px;
  font-weight: 800;
  color: #d95224;
}

.price-text small {
  font-size: 12px;
  color: #6b8079;
}

.hotel-btns {
  display: flex;
  align-items: center;
  gap: 10px;
}

.btn-ghost-sm {
  padding: 4px 10px;
  border: 1px solid #cddbd5;
  border-radius: 2px;
  background: #ffffff;
  color: #2f4a42;
  font-size: 12.5px;
  font-weight: 600;
}

.pick-tag {
  font-size: 13px;
  font-weight: 700;
  color: #0b7352;
}

.room-box {
  padding: 18px;
  border: 1px solid #d5e3dc;
  border-radius: 2px;
  background: #f8fbfa;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.room-box-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.room-box-head h3 {
  margin: 0;
  font-size: 15.5px;
  font-weight: 800;
  color: #0f261f;
}

.nights-ctrl {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #3f5750;
}

.night-btn {
  padding: 4px 12px;
  border: 1px solid #cddbd5;
  border-radius: 2px;
  background: #ffffff;
  color: #1c3a30;
  font-size: 13px;
  font-weight: 700;
}

.night-btn.active {
  background: #0b7352;
  border-color: #0b7352;
  color: #ffffff;
}

.room-list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.room-btn {
  padding: 12px 14px;
  border: 1px solid #d5e3dc;
  border-radius: 2px;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  text-align: left;
}

.room-btn.active {
  border-color: #0b7352;
  background: #edf8f3;
}

.room-info {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.room-info strong {
  font-size: 14px;
  color: #0f261f;
}

.room-info span {
  font-size: 12px;
  color: #5b726a;
}

.room-price {
  text-align: right;
  display: flex;
  flex-direction: column;
}

.room-price strong {
  font-size: 16px;
  color: #d95224;
}

.room-price small {
  font-size: 11.5px;
  color: #6b8079;
}

@media (max-width: 860px) {
  .mode-switch,
  .parking-grid,
  .hotel-grid,
  .room-list {
    grid-template-columns: 1fr;
  }
}
</style>
