<script setup lang="ts">
import { computed } from 'vue'
import VenueNearbyMap from '../VenueNearbyMap.vue'
import { MAP_ICONS } from '../portalMap'
import { SCHOOL_BASIC } from '../../data/schoolProfile'

const emit = defineEmits<{
  openNav: []
}>()

const schoolPlace = computed(() => ({
  id: 'hubei-tennis-school',
  name: SCHOOL_BASIC.name,
  address: SCHOOL_BASIC.address,
  lat: SCHOOL_BASIC.lat,
  lng: SCHOOL_BASIC.lng,
  photo: '/images/school/campus-gate-front.jpg',
}))
</script>

<template>
  <div class="ad-card surrounding-card">
    <div class="ad-card-head">
      <div>
        <h3>学校位置与周边业态</h3>
        <p class="map-address">{{ SCHOOL_BASIC.address }}</p>
      </div>
      <button type="button" class="btn-primary btn-sm" @click="emit('openNav')">一键导航到校</button>
    </div>

    <div class="school-nearby-map">
      <VenueNearbyMap
        :place="schoolPlace"
        place-label="学校"
        :place-icon="MAP_ICONS.location"
      />
    </div>
  </div>
</template>

<style scoped>
.surrounding-card {
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 4px;
  padding: 20px 22px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.ad-card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}
.ad-card-head h3 {
  font-size: 17px;
  font-weight: 800;
  color: var(--ink);
  margin-bottom: 4px;
}
.map-address {
  font-size: 13.5px;
  color: var(--ink-2);
}
.btn-sm {
  height: 34px;
  padding: 0 14px;
  font-size: 13px;
  flex-shrink: 0;
}
.school-nearby-map {
  min-width: 0;
}
.school-nearby-map :deep(.map-results-canvas) {
  --results-map-height: 440px;
}
.school-nearby-map :deep(.service-map-canvas),
.school-nearby-map :deep(.portal-map-shell) {
  min-height: 440px;
}

@media (max-width: 800px) {
  .surrounding-card {
    padding: 14px;
  }
  .ad-card-head {
    flex-wrap: wrap;
  }
}
</style>
