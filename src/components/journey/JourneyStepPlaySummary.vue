<script setup lang="ts">
import type { ReturnTripBundle, TourSpot } from '../../mock/tourData'
import type { JourneyMode } from '../../store/journeyState'
import type { PortalOrder } from '../../types/portal'
import type { AnchorPoint, RankedRestaurant, RankedSpot } from './journeyData'

export interface SummaryTimelineItem {
  stage: string
  title: string
  detail: string
  priceText: string
  orderCategory?: PortalOrder['category']
}

defineProps<{
  step: 4 | 5
  mode: JourneyMode
  anchor: AnchorPoint
  visitorOrigin: string
  accountName: string
  profileOrdersCount: number
  syncedOrders: PortalOrder[]
  restaurants: RankedRestaurant[]
  spots: RankedSpot[]
  returnBundles: ReturnTripBundle[]
  selectedRestaurantId: string | null
  selectedSpotId: string | null
  selectedBundleId: string | null
  timeline: SummaryTimelineItem[]
  totalAmount: number
  estimatedPoints: number
}>()

const emit = defineEmits<{
  'update:selectedRestaurantId': [id: string | null]
  'update:selectedSpotId': [id: string | null]
  'update:selectedBundleId': [id: string | null]
  navigate: [payload: { placeName: string; address: string; lng: number; lat: number; distance?: string; driveMin?: string; tip?: string }]
  openSpotDetail: [spot: TourSpot]
  openTourModule: []
  openFoodModule: []
  confirmJourney: []
  viewOrderReceipt: [order: PortalOrder]
  goProfile: []
}>()
</script>

<template>
  <!-- 第 4 步：吃与玩（必吃京山味 + 景区游玩 + 客源返程联游） -->
  <div v-if="step === 4" class="step-panel">
    <div class="step-head">
      <div>
        <h2 class="step-title">{{ mode === 'match' ? '赛后吃与玩' : '打球后吃与玩' }} · 美食、景区与顺路联游</h2>
        <p class="step-lead">可自由勾选想去的餐厅、景区或返程联游套餐，一步编入本次来京行程单。</p>
      </div>
      <div class="head-links">
        <button type="button" class="link-btn" @click="emit('openFoodModule')">全部美食</button>
        <button type="button" class="link-btn" @click="emit('openTourModule')">全部景区与线路 →</button>
      </div>
    </div>

    <!-- 1. 周边必吃美食 -->
    <section class="group-block">
      <h3 class="group-title">地道京山味 · {{ anchor.name }}周边推荐</h3>
      <div class="grid-4">
        <article
          v-for="item in restaurants"
          :key="item.shop.id"
          class="pick-card"
          :class="{ active: selectedRestaurantId === item.shop.id }"
          @click="emit('update:selectedRestaurantId', selectedRestaurantId === item.shop.id ? null : item.shop.id)"
        >
          <div class="pick-cover">
            <img :src="item.shop.photo" :alt="item.shop.name" />
            <span class="mini-chip">距场馆 {{ item.distanceText }}</span>
          </div>
          <div class="pick-body">
            <h4>{{ item.shop.name }}</h4>
            <p class="pick-meta">★ {{ item.shop.rating.toFixed(1) }} · {{ item.driveText }}</p>
            <p class="pick-meta">{{ item.shop.dishes.slice(0, 2).join(' / ') }}</p>
            <div class="pick-foot">
              <button
                type="button"
                class="btn-text"
                @click.stop="emit('navigate', { placeName: item.shop.name, address: item.shop.address, lng: item.shop.lng, lat: item.shop.lat, distance: item.distanceText, driveMin: item.driveText })"
              >
                导航
              </button>
              <span class="pick-state">{{ selectedRestaurantId === item.shop.id ? '已选 ✓' : '加入行程' }}</span>
            </div>
          </div>
        </article>
      </div>
    </section>

    <!-- 2. 景区与休闲打卡 -->
    <section class="group-block">
      <h3 class="group-title">去哪玩 · 热门景区与赛后休闲</h3>
      <div class="grid-4">
        <article
          v-for="item in spots"
          :key="item.spot.id"
          class="pick-card"
          :class="{ active: selectedSpotId === item.spot.id }"
          @click="emit('update:selectedSpotId', selectedSpotId === item.spot.id ? null : item.spot.id)"
        >
          <div class="pick-cover">
            <img :src="item.spot.photo" :alt="item.spot.name" />
            <span class="mini-chip">{{ item.spot.category }}</span>
          </div>
          <div class="pick-body">
            <h4>{{ item.spot.name }}</h4>
            <p class="pick-meta">建议游玩 {{ item.spot.duration.replace(/^建议游玩\s*/, '') }} · {{ item.spot.driveMin }}</p>
            <div class="pick-foot">
              <span class="price-sm">{{ item.spot.stubPrice > 0 ? `¥${item.spot.stubPrice}` : '免费开放' }}</span>
              <div class="pick-actions">
                <button type="button" class="btn-text" @click.stop="emit('openSpotDetail', item.spot)">详情</button>
                <span class="pick-state">{{ selectedSpotId === item.spot.id ? '已选 ✓' : '加入行程' }}</span>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>

    <!-- 3. 返程顺路联游 -->
    <section v-if="returnBundles.length" class="group-block">
      <h3 class="group-title">返程顺路联游 · 已按「{{ visitorOrigin }}」匹配</h3>
      <div class="grid-2">
        <article
          v-for="bundle in returnBundles"
          :key="bundle.id"
          class="bundle-card"
          :class="{ active: selectedBundleId === bundle.id }"
          @click="emit('update:selectedBundleId', selectedBundleId === bundle.id ? null : bundle.id)"
        >
          <img :src="bundle.photo" :alt="bundle.title" class="bundle-thumb" />
          <div class="bundle-body">
            <div class="bundle-top">
              <h4>{{ bundle.title }}</h4>
              <span class="bundle-dur">{{ bundle.duration }}</span>
            </div>
            <p class="bundle-route">{{ bundle.routeTitle }}</p>
            <p class="bundle-tip">{{ bundle.transportTip }}</p>
            <div class="bundle-foot">
              <span class="price-sm">
                ¥{{ bundle.ticketPrice + bundle.hotelRoomPrice * bundle.hotelNights - bundle.bundleDiscount }}
                <small>省 ¥{{ bundle.bundleDiscount }}</small>
              </span>
              <span class="pick-state">{{ selectedBundleId === bundle.id ? '已打包 ✓' : '顺路打包' }}</span>
            </div>
          </div>
        </article>
      </div>
    </section>
  </div>

  <!-- 第 5 步：我的来京行程单与一键确认（与个人中心订单实时联动） -->
  <div v-else class="step-panel">
    <div class="step-head">
      <div>
        <h2 class="step-title">核对您的{{ mode === 'match' ? '来京参赛' : '来京打球' }}一站式行程单</h2>
        <p class="step-lead">
          当前账户：<strong>{{ accountName }}</strong>（个人中心已有 {{ profileOrdersCount }} 条订单记录），确认后以下预订项将实时写入「个人中心 · 我的订单」与积分明细。
        </p>
      </div>
      <button type="button" class="link-btn" @click="emit('goProfile')">查看个人中心订单 →</button>
    </div>

    <div class="timeline-card">
      <div v-for="(item, idx) in timeline" :key="item.stage + idx" class="timeline-row">
        <div class="tl-badge">{{ idx + 1 }}</div>
        <div class="tl-body">
          <div class="tl-stage-row">
            <span class="tl-stage">{{ item.stage }}</span>
            <span v-if="item.orderCategory" class="tl-cat-tag">同步至「{{ item.orderCategory }}」订单</span>
          </div>
          <div class="tl-title">{{ item.title }}</div>
          <div class="tl-detail">{{ item.detail }}</div>
        </div>
        <div class="tl-price">{{ item.priceText }}</div>
      </div>
    </div>

    <div class="checkout-bar">
      <div class="checkout-totals">
        <div class="total-line">
          <span>行程预计合计</span>
          <strong>¥{{ totalAmount }}</strong>
        </div>
        <span class="points-line">确认行程预计累计 +{{ estimatedPoints }} 京网会员积分</span>
      </div>
      <div class="checkout-actions">
        <button v-if="syncedOrders.length" type="button" class="btn-profile" @click="emit('goProfile')">
          前往个人中心查看（{{ profileOrdersCount }}）
        </button>
        <button type="button" class="btn-confirm" @click="emit('confirmJourney')">
          {{ syncedOrders.length ? '再次提交本次行程' : '一键确认行程与预订' }}
        </button>
      </div>
    </div>

    <!-- 已同步至个人中心的订单记录（与个人中心状态实时双向联动） -->
    <section v-if="syncedOrders.length" class="synced-box">
      <div class="synced-head">
        <div>
          <h3>已同步至个人中心的本次预订记录（{{ syncedOrders.length }} 条）</h3>
          <p>支持直接查看电子回执与场馆周边业态，或在个人中心随时管理/取消。</p>
        </div>
        <button type="button" class="link-btn" @click="emit('goProfile')">进入个人中心管理 →</button>
      </div>

      <div class="synced-list">
        <div v-for="ord in syncedOrders" :key="ord.id" class="synced-row">
          <span class="synced-cat">{{ ord.category }}</span>
          <div class="synced-info">
            <strong>{{ ord.title }}</strong>
            <span>订单号 {{ ord.id }} · {{ ord.subtitle }}</span>
          </div>
          <span class="synced-amount">¥{{ ord.amount }}</span>
          <span class="synced-status" :class="{ cancelled: ord.status === '已取消' }">{{ ord.status }}</span>
          <button type="button" class="btn-receipt" @click="emit('viewOrderReceipt', ord)">查看回执</button>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.step-panel {
  display: flex;
  flex-direction: column;
  gap: 20px;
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

.head-links {
  display: flex;
  gap: 14px;
}

.link-btn {
  border: 0;
  background: transparent;
  color: #0b7352;
  font-size: 13.5px;
  font-weight: 700;
}

.link-btn:hover {
  text-decoration: underline;
}

.group-block {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.group-title {
  margin: 0;
  padding-left: 10px;
  border-left: 3px solid #0b7352;
  font-size: 15.5px;
  font-weight: 800;
  color: #0f261f;
}

.grid-4 {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.pick-card {
  display: flex;
  flex-direction: column;
  border: 1px solid #d9e5e0;
  border-radius: 2px;
  background: #ffffff;
  overflow: hidden;
  cursor: pointer;
  transition: border-color 0.16s ease, box-shadow 0.16s ease, transform 0.16s ease;
}

.pick-card:hover {
  border-color: #7eb8a3;
  transform: translateY(-2px);
}

.pick-card.active {
  border-color: #0b7352;
  box-shadow: 0 0 0 2px rgba(11, 115, 82, 0.16);
}

.pick-cover {
  position: relative;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: #10261f;
}

.pick-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.mini-chip {
  position: absolute;
  top: 6px;
  left: 6px;
  padding: 2px 7px;
  background: rgba(11, 115, 82, 0.9);
  color: #ffffff;
  font-size: 11.5px;
  font-weight: 700;
  border-radius: 2px;
}

.pick-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px 12px 12px;
}

.pick-body h4 {
  margin: 0;
  font-size: 14px;
  font-weight: 800;
  color: #0f261f;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pick-meta {
  margin: 0;
  font-size: 12px;
  color: #5b726a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pick-foot {
  margin-top: auto;
  padding-top: 8px;
  border-top: 1px solid #edf3f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.pick-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-text {
  border: 0;
  background: transparent;
  color: #3f5750;
  font-size: 12.5px;
  font-weight: 600;
}

.btn-text:hover {
  color: #0b7352;
  text-decoration: underline;
}

.pick-state {
  font-size: 12.5px;
  font-weight: 700;
  color: #0b7352;
}

.price-sm {
  font-size: 15px;
  font-weight: 800;
  color: #d95224;
}

.price-sm small {
  margin-left: 6px;
  font-size: 12px;
  font-weight: 600;
  color: #0b7352;
}

.bundle-card {
  display: flex;
  border: 1px solid #d9e5e0;
  border-radius: 2px;
  background: #ffffff;
  overflow: hidden;
  cursor: pointer;
}

.bundle-card.active {
  border-color: #0b7352;
  box-shadow: 0 0 0 2px rgba(11, 115, 82, 0.16);
}

.bundle-thumb {
  width: 156px;
  flex: none;
  object-fit: cover;
}

.bundle-body {
  flex: 1;
  min-width: 0;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.bundle-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.bundle-top h4 {
  margin: 0;
  font-size: 15px;
  font-weight: 800;
  color: #0f261f;
}

.bundle-dur {
  font-size: 12px;
  color: #0b7352;
  font-weight: 700;
}

.bundle-route,
.bundle-tip {
  margin: 0;
  font-size: 12.5px;
  color: #5b726a;
}

.bundle-foot {
  margin-top: auto;
  padding-top: 8px;
  border-top: 1px solid #edf3f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

/* 第 5 步时间线 */
.timeline-card {
  border: 1px solid #d5e3dc;
  border-radius: 2px;
  background: #ffffff;
  padding: 8px 20px;
}

.timeline-row {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 16px 0;
  border-bottom: 1px solid #edf3f0;
}

.timeline-row:last-child {
  border-bottom: 0;
}

.tl-badge {
  width: 28px;
  height: 28px;
  flex: none;
  border-radius: 999px;
  background: #0b7352;
  color: #ffffff;
  font-size: 13px;
  font-weight: 800;
  display: grid;
  place-items: center;
  margin-top: 2px;
}

.tl-body {
  flex: 1;
  min-width: 0;
}

.tl-stage-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.tl-stage {
  font-size: 12px;
  font-weight: 700;
  color: #0b7352;
}

.tl-cat-tag {
  padding: 1px 7px;
  border-radius: 2px;
  background: #eaf6f0;
  color: #0b7352;
  font-size: 11.5px;
  font-weight: 600;
}

.checkout-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.btn-profile {
  height: 46px;
  padding: 0 18px;
  border: 1px solid #0b7352;
  border-radius: 2px;
  background: #ffffff;
  color: #0b7352;
  font-size: 14px;
  font-weight: 700;
}

.btn-profile:hover {
  background: #e9f6f0;
}

.synced-box {
  padding: 18px 20px;
  border: 1px solid #cde2d7;
  border-top: 3px solid #0b7352;
  border-radius: 2px;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.synced-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.synced-head h3 {
  margin: 0;
  font-size: 15.5px;
  font-weight: 800;
  color: #0f261f;
}

.synced-head p {
  margin: 3px 0 0;
  font-size: 12.5px;
  color: #5b726a;
}

.synced-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.synced-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border: 1px solid #e4eee9;
  border-radius: 2px;
  background: #f9fcfb;
}

.synced-cat {
  padding: 2px 8px;
  border-radius: 2px;
  background: #e8f5ef;
  color: #0b7352;
  font-size: 12px;
  font-weight: 700;
  flex: none;
}

.synced-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.synced-info strong {
  font-size: 14px;
  color: #0f261f;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.synced-info span {
  font-size: 12px;
  color: #5b726a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.synced-amount {
  font-size: 15px;
  font-weight: 800;
  color: #d95224;
  white-space: nowrap;
}

.synced-status {
  font-size: 12.5px;
  font-weight: 700;
  color: #0b7352;
  white-space: nowrap;
}

.synced-status.cancelled {
  color: #8a9b95;
}

.btn-receipt {
  padding: 5px 12px;
  border: 1px solid #0b7352;
  border-radius: 2px;
  background: #ffffff;
  color: #0b7352;
  font-size: 12.5px;
  font-weight: 700;
  white-space: nowrap;
}

.btn-receipt:hover {
  background: #0b7352;
  color: #ffffff;
}

.tl-title {
  margin-top: 2px;
  font-size: 16px;
  font-weight: 800;
  color: #0f261f;
}

.tl-detail {
  margin-top: 3px;
  font-size: 13px;
  color: #5b726a;
}

.tl-price {
  flex: none;
  font-size: 16px;
  font-weight: 800;
  color: #d95224;
  white-space: nowrap;
}

.checkout-bar {
  padding: 18px 22px;
  border: 1px solid #c7e2d5;
  border-radius: 2px;
  background: #f2faf6;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.checkout-totals {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.total-line {
  display: flex;
  align-items: baseline;
  gap: 10px;
  font-size: 14px;
  color: #2f4a42;
}

.total-line strong {
  font-size: 26px;
  font-weight: 900;
  color: #d95224;
}

.points-line {
  font-size: 13px;
  font-weight: 600;
  color: #0b7352;
}

.btn-confirm {
  height: 46px;
  padding: 0 28px;
  border: 0;
  border-radius: 2px;
  background: linear-gradient(135deg, #0b7352 0%, #07543c 100%);
  color: #ffffff;
  font-size: 15.5px;
  font-weight: 800;
  box-shadow: 0 6px 18px rgba(11, 115, 82, 0.28);
}

.btn-confirm:hover {
  filter: brightness(1.06);
}

@media (max-width: 1024px) {
  .grid-4 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 700px) {
  .grid-4,
  .grid-2 {
    grid-template-columns: 1fr;
  }
  .bundle-card {
    flex-direction: column;
  }
  .bundle-thumb {
    width: 100%;
    height: 150px;
  }
  .checkout-bar {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
