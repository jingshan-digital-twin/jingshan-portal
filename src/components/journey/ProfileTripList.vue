<script setup lang="ts">
import { useJourneyState } from '../../store/journeyState'
import { useTripSheetStore, type TripSheet } from '../../store/tripSheetStore'

defineProps<{
  trips: TripSheet[]
}>()

const { openJourney } = useJourneyState()
const { openTripSheet } = useTripSheetStore()

function startNewJourney(mode: 'match' | 'court') {
  openJourney(mode)
}

function formatDate(iso: string) {
  const dt = new Date(iso)
  return Number.isNaN(dt.getTime()) ? iso : dt.toLocaleString('zh-CN', { hour12: false })
}
</script>

<template>
  <div class="trip-list-wrap">
    <div v-if="trips.length" class="trip-cards">
      <article v-for="trip in trips" :key="trip.id" class="trip-card">
        <div class="trip-card-head">
          <div class="trip-card-tags">
            <span class="mode-badge" :class="trip.mode">
              {{ trip.mode === 'match' ? '来京参赛' : '来京打球' }}
            </span>
            <strong class="trip-card-title">{{ trip.anchorName }} · {{ trip.dateLabel }} 出行单</strong>
          </div>
          <span class="trip-card-code">单号 {{ trip.code }}</span>
        </div>

        <div class="trip-stops-strip">
          <span v-for="(stop, idx) in trip.stops" :key="stop.stage + idx" class="stop-pill">
            <strong>{{ idx + 1 }}. {{ stop.tag }}</strong>
            <span>{{ stop.title }}</span>
          </span>
        </div>

        <div class="trip-card-foot">
          <div class="foot-meta">
            <span>生成时间：{{ formatDate(trip.createdAt) }}</span>
            <span>关联订单：{{ trip.orderIds.length }} 笔</span>
            <span class="pts-tag">+{{ trip.pointsGain }} 积分</span>
          </div>
          <div class="foot-actions">
            <strong class="foot-amount">¥{{ trip.totalAmount }}</strong>
            <button type="button" class="btn-view-trip" @click="openTripSheet(trip, false)">
              查看完整出行单
            </button>
          </div>
        </div>
      </article>
    </div>

    <div v-else class="trip-empty">
      <p>当前账户暂未生成一站式出行单，可通过首页「我要比赛」或「我要订场」一键规划并生成。</p>
      <div class="empty-actions">
        <button type="button" class="btn-start clay" @click="startNewJourney('match')">去规划「我要比赛」</button>
        <button type="button" class="btn-start" @click="startNewJourney('court')">去规划「我要订场」</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.trip-list-wrap {
  padding-top: 4px;
}

.trip-cards {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.trip-card {
  padding: 16px 18px;
  border: 1px solid #d9e5e0;
  border-left: 4px solid #0b7352;
  border-radius: 2px;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.trip-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.trip-card-tags {
  display: flex;
  align-items: center;
  gap: 10px;
}

.mode-badge {
  padding: 2px 9px;
  border-radius: 2px;
  font-size: 12px;
  font-weight: 800;
  color: #ffffff;
  background: #0b7352;
}

.mode-badge.match {
  background: #d95224;
}

.trip-card-title {
  font-size: 16px;
  font-weight: 800;
  color: #0f261f;
}

.trip-card-code {
  font-size: 12.5px;
  font-weight: 700;
  color: #5b726a;
}

.trip-stops-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.stop-pill {
  padding: 5px 10px;
  border: 1px solid #e1ece7;
  border-radius: 2px;
  background: #f7fbf9;
  font-size: 12.5px;
  color: #3f5750;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.stop-pill strong {
  color: #0b7352;
}

.trip-card-foot {
  padding-top: 10px;
  border-top: 1px solid #edf3f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.foot-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 16px;
  font-size: 12.5px;
  color: #5b726a;
}

.pts-tag {
  font-weight: 700;
  color: #0b7352;
}

.foot-actions {
  display: flex;
  align-items: center;
  gap: 14px;
}

.foot-amount {
  font-size: 18px;
  font-weight: 900;
  color: #d95224;
}

.btn-view-trip {
  padding: 7px 16px;
  border: 1px solid #0b7352;
  border-radius: 2px;
  background: #0b7352;
  color: #ffffff;
  font-size: 13px;
  font-weight: 700;
}

.btn-view-trip:hover {
  background: #07543c;
}

.trip-empty {
  padding: 36px 20px;
  text-align: center;
  color: #5b726a;
  font-size: 14px;
}

.empty-actions {
  margin-top: 14px;
  display: flex;
  justify-content: center;
  gap: 12px;
}

.btn-start {
  padding: 8px 18px;
  border: 0;
  border-radius: 2px;
  background: #0b7352;
  color: #ffffff;
  font-size: 13.5px;
  font-weight: 700;
}

.btn-start.clay {
  background: #d95224;
}
</style>
