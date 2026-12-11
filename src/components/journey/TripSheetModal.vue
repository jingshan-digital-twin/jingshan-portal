<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { QrcodeSvg } from 'qrcode.vue'
import { usePortalStore } from '../../store/usePortalStore'
import { useTripSheetStore, type TripNavTarget } from '../../store/tripSheetStore'

const { openNavigation, navigateToModulePage } = usePortalStore()
const {
  activeTripSheet,
  tripOpenedFromCheckout,
  closeTripSheet,
  requestProfileTab,
} = useTripSheetStore()

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && activeTripSheet.value) {
    closeTripSheet()
  }
}

function goProfileTrips() {
  closeTripSheet()
  requestProfileTab('trips')
  navigateToModulePage(13)
}

function openNav(target: TripNavTarget) {
  closeTripSheet()
  openNavigation({
    placeName: target.placeName,
    address: target.address,
    lng: target.lng,
    lat: target.lat,
    distance: target.distance ?? '已为您规划最优路线',
    driveMin: target.driveMin ?? '点击查看实时路况',
    tip: target.tip ?? `目的地：${target.address}`,
  })
}

function formatTime(iso: string) {
  const dt = new Date(iso)
  return Number.isNaN(dt.getTime()) ? iso : dt.toLocaleString('zh-CN', { hour12: false })
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div
    v-if="activeTripSheet"
    class="trip-backdrop"
    role="presentation"
    @click.self="closeTripSheet"
  >
    <div
      class="trip-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="trip-sheet-title"
    >
      <!-- 顶部出行单抬头 -->
      <header class="trip-header">
        <div class="trip-head-main">
          <div class="trip-badges">
            <span class="trip-status-pill">已付款 · 行程已生效</span>
            <span class="trip-mode-pill">
              {{ activeTripSheet.mode === 'match' ? '来京参赛出行单' : '来京打球出行单' }}
            </span>
          </div>
          <h2 id="trip-sheet-title">我的本次出行单 · {{ activeTripSheet.anchorName }}</h2>
          <p class="trip-meta-line">
            <span>行程单号：<strong>{{ activeTripSheet.code }}</strong></span>
            <span>出行人：{{ activeTripSheet.accountName }}（{{ activeTripSheet.origin }}）</span>
            <span>出行日期：{{ activeTripSheet.dateLabel }}</span>
          </p>
        </div>
        <button type="button" class="trip-close" aria-label="关闭出行单" @click="closeTripSheet">✕</button>
      </header>

      <!-- 主体双栏：左行程时间线 + 右电子核销通行证 -->
      <div class="trip-content">
        <div class="trip-timeline-col">
          <div class="section-caption">
            <span>行程安排明细（共 {{ activeTripSheet.stops.length }} 站）</span>
            <small>生成时间：{{ formatTime(activeTripSheet.createdAt) }}</small>
          </div>

          <ol class="stop-list">
            <li v-for="(stop, idx) in activeTripSheet.stops" :key="stop.stage + idx" class="stop-item">
              <div class="stop-index">{{ idx + 1 }}</div>
              <div class="stop-card">
                <div class="stop-top">
                  <span class="stop-stage">{{ stop.stage }}</span>
                  <span class="stop-tag">{{ stop.tag }}</span>
                  <span v-if="stop.orderId" class="stop-order-id">单号 {{ stop.orderId }}</span>
                  <strong class="stop-price">{{ stop.priceText }}</strong>
                </div>
                <div class="stop-title">{{ stop.title }}</div>
                <div class="stop-detail">{{ stop.detail }}</div>
                <div v-if="stop.nav" class="stop-actions">
                  <button type="button" class="nav-chip" @click="openNav(stop.nav)">
                    📍 一键导航前往
                  </button>
                </div>
              </div>
            </li>
          </ol>
        </div>

        <aside class="trip-pass-col">
          <div class="pass-card">
            <div class="pass-title">电子出行通行码</div>
            <div class="pass-qr">
              <QrcodeSvg
                :value="activeTripSheet.code"
                :size="152"
                :margin="4"
                level="M"
                role="img"
                aria-label="本次出行单核销二维码"
              />
            </div>
            <div class="pass-code">{{ activeTripSheet.code }}</div>
            <p class="pass-hint">出示此码享场馆核销入场、赛事免费接驳及联盟商户85折权益</p>

            <div class="pass-divider" />

            <dl class="pass-summary">
              <div>
                <dt>目标主场地</dt>
                <dd>{{ activeTripSheet.anchorName }}</dd>
              </div>
              <div>
                <dt>关联订单</dt>
                <dd>{{ activeTripSheet.orderIds.length }} 笔（已同步个人中心）</dd>
              </div>
              <div>
                <dt>本次积分</dt>
                <dd class="pts">+{{ activeTripSheet.pointsGain }} 京网积分</dd>
              </div>
              <div class="total-row">
                <dt>实付总额</dt>
                <dd>¥{{ activeTripSheet.totalAmount }}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>

      <!-- 底部操作栏 -->
      <footer class="trip-footer">
        <button
          type="button"
          class="btn-secondary"
          @click="openNav({ placeName: activeTripSheet.anchorName, address: activeTripSheet.anchorAddress, lng: activeTripSheet.anchorLng, lat: activeTripSheet.anchorLat })"
        >
          导航至主场地
        </button>

        <div class="footer-right">
          <button v-if="tripOpenedFromCheckout" type="button" class="btn-secondary" @click="closeTripSheet">
            返回上一步
          </button>
          <button v-if="tripOpenedFromCheckout" type="button" class="btn-primary" @click="goProfileTrips">
            去个人主页查看出行单 →
          </button>
          <button v-else type="button" class="btn-primary" @click="closeTripSheet">
            我知道了
          </button>
        </div>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.trip-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1200;
  background: rgba(8, 24, 19, 0.58);
  backdrop-filter: blur(4px);
  display: grid;
  place-items: center;
  padding: 20px;
}

.trip-modal {
  width: min(980px, 100%);
  max-height: 90dvh;
  border-radius: 4px;
  overflow: hidden;
  background: #ffffff;
  box-shadow: 0 24px 64px rgba(6, 22, 17, 0.34);
  display: flex;
  flex-direction: column;
}

.trip-header {
  padding: 20px 24px;
  background: linear-gradient(135deg, #0a4c38 0%, #0b7352 100%);
  color: #ffffff;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.trip-badges {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.trip-status-pill {
  padding: 2px 10px;
  border-radius: 2px;
  background: #f4e2b0;
  color: #0e2a20;
  font-size: 12px;
  font-weight: 800;
}

.trip-mode-pill {
  padding: 2px 10px;
  border-radius: 2px;
  border: 1px solid rgba(255, 255, 255, 0.45);
  background: rgba(255, 255, 255, 0.14);
  color: #ffffff;
  font-size: 12px;
  font-weight: 700;
}

.trip-header h2 {
  margin: 0;
  font-size: 22px;
  font-weight: 800;
  letter-spacing: 0.02em;
}

.trip-meta-line {
  margin: 8px 0 0;
  display: flex;
  flex-wrap: wrap;
  gap: 8px 20px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.88);
}

.trip-close {
  width: 34px;
  height: 34px;
  flex: none;
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 2px;
  background: rgba(255, 255, 255, 0.12);
  color: #ffffff;
  font-size: 16px;
}

.trip-close:hover {
  background: rgba(255, 255, 255, 0.24);
}

.trip-content {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 20px 24px;
  background: #f6faf8;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 288px;
  gap: 20px;
  align-items: start;
}

.section-caption {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  font-size: 14px;
  font-weight: 800;
  color: #0f261f;
}

.section-caption small {
  font-weight: 500;
  color: #637a73;
  font-size: 12px;
}

.stop-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.stop-item {
  display: flex;
  gap: 12px;
  align-items: stretch;
}

.stop-index {
  width: 26px;
  height: 26px;
  flex: none;
  margin-top: 12px;
  border-radius: 999px;
  background: #0b7352;
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 800;
  display: grid;
  place-items: center;
}

.stop-card {
  flex: 1;
  min-width: 0;
  padding: 12px 14px;
  border: 1px solid #d9e5e0;
  border-radius: 2px;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.stop-top {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.stop-stage {
  font-size: 12px;
  font-weight: 800;
  color: #0b7352;
}

.stop-tag {
  padding: 1px 7px;
  border-radius: 2px;
  background: #eaf6f0;
  color: #0b7352;
  font-size: 11.5px;
  font-weight: 700;
}

.stop-order-id {
  font-size: 11.5px;
  color: #637a73;
}

.stop-price {
  margin-left: auto;
  font-size: 14.5px;
  font-weight: 800;
  color: #d95224;
}

.stop-title {
  font-size: 15px;
  font-weight: 800;
  color: #0f261f;
}

.stop-detail {
  font-size: 13px;
  color: #536b63;
  line-height: 1.5;
}

.stop-actions {
  margin-top: 4px;
}

.nav-chip {
  padding: 4px 10px;
  border: 1px solid #c3dcd1;
  border-radius: 2px;
  background: #f5fbf8;
  color: #0b7352;
  font-size: 12px;
  font-weight: 700;
}

.nav-chip:hover {
  background: #0b7352;
  border-color: #0b7352;
  color: #ffffff;
}

/* 右侧电子通行证 */
.pass-card {
  padding: 18px;
  border: 1px solid #d4e3dc;
  border-top: 3px solid #0b7352;
  border-radius: 2px;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.pass-title {
  font-size: 15px;
  font-weight: 800;
  color: #0f261f;
}

.pass-qr {
  margin: 12px 0 8px;
  padding: 10px;
  border: 1px solid #e4eee9;
  border-radius: 2px;
  background: #ffffff;
}

.pass-code {
  font-size: 14px;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: #0b7352;
}

.pass-hint {
  margin: 6px 0 0;
  font-size: 12px;
  color: #637a73;
  line-height: 1.45;
}

.pass-divider {
  width: 100%;
  height: 1px;
  margin: 14px 0;
  background: #e7efeb;
}

.pass-summary {
  width: 100%;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  text-align: left;
}

.pass-summary > div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  font-size: 12.5px;
}

.pass-summary dt {
  color: #637a73;
  flex: none;
}

.pass-summary dd {
  margin: 0;
  font-weight: 700;
  color: #0f261f;
  text-align: right;
}

.pass-summary dd.pts {
  color: #0b7352;
}

.pass-summary .total-row {
  padding-top: 8px;
  border-top: 1px dashed #dce7e2;
  align-items: baseline;
}

.pass-summary .total-row dd {
  font-size: 22px;
  font-weight: 900;
  color: #d95224;
}

.trip-footer {
  padding: 14px 24px;
  border-top: 1px solid #e1eae6;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.footer-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.btn-secondary {
  height: 40px;
  padding: 0 18px;
  border: 1px solid #cddbd5;
  border-radius: 2px;
  background: #ffffff;
  color: #163029;
  font-size: 13.5px;
  font-weight: 700;
}

.btn-secondary:hover {
  border-color: #0b7352;
  color: #0b7352;
}

.btn-primary {
  height: 40px;
  padding: 0 22px;
  border: 0;
  border-radius: 2px;
  background: #0b7352;
  color: #ffffff;
  font-size: 14px;
  font-weight: 800;
}

.btn-primary:hover {
  background: #07543c;
}

@media (max-width: 820px) {
  .trip-content {
    grid-template-columns: 1fr;
  }
  .trip-footer {
    flex-direction: column;
    align-items: stretch;
  }
  .footer-right {
    justify-content: flex-end;
  }
}
</style>
