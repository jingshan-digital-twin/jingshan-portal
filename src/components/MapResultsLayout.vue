<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'

export interface MapResultItem {
  id: string
  title: string
  badge?: string
  level?: string
  photo?: string
  rating?: string
  description?: string
  openHours?: string
  location?: string
  openDetail?: () => void
  highlight?: string
}

const props = defineProps<{
  items: MapResultItem[]
  listLabel: string
  emptyText: string
  selectedId?: string
}>()
const emit = defineEmits<{ select: [id: string] }>()
const list = ref<HTMLDivElement>()

watch(() => props.selectedId, async (id) => {
  if (!id) return
  await nextTick()
  const container = list.value
  const selected = container?.querySelector<HTMLElement>('[aria-pressed="true"]')
  if (!container || !selected) return
  // Compare the row and the scroll viewport in the same coordinate system.
  const row = selected.closest('.map-result-row')!.getBoundingClientRect()
  const viewport = container.getBoundingClientRect()
  const top = viewport.top + container.clientTop
  const bottom = top + container.clientHeight
  if (row.bottom <= top) container.scrollTop += row.top - top
  else if (row.top >= bottom) container.scrollTop += row.bottom - bottom
}, { immediate: true })
</script>

<template>
  <div class="map-results-layout">
    <div class="map-results-columns">
      <div class="map-results-side">
        <div ref="list" class="map-results-list" role="region" :aria-label="listLabel" tabindex="0">
          <p v-if="!items.length" class="map-results-empty">{{ emptyText }}</p>
          <div v-for="item in items" :key="item.id" class="map-result-row">
            <button
              type="button"
              class="map-result-item"
              :class="{ 'map-result-with-photo': item.photo }"
              :aria-pressed="selectedId === item.id"
              @click="emit('select', item.id)"
            >
              <img v-if="item.photo" :src="item.photo" alt="" />
              <span>
                <span v-if="item.badge" class="map-result-badges">
                  <span class="map-result-badge">{{ item.badge }}</span>
                  <span v-if="item.level" class="map-result-level">{{ item.level }}</span>
                </span>
                <strong>{{ item.title }}</strong>
                <small v-if="item.rating || item.description">
                  <template v-if="item.rating"><span class="map-rating-star" aria-hidden="true">★</span><span aria-label="评分">{{ item.rating }}</span></template><template v-if="item.rating && item.description"> · </template>{{ item.description }}
                </small>
                <small v-if="item.openHours">营业时间：{{ item.openHours }}</small>
                <small v-if="item.location">{{ item.location }}</small>
                <span v-if="item.highlight" class="map-result-highlight">{{ item.highlight }}</span>
              </span>
            </button>
            <button v-if="item.openDetail" type="button" class="map-result-detail" :aria-label="`查看${item.title}详情`" @click="item.openDetail">
              查看详情
            </button>
          </div>
        </div>
      </div>
      <div class="map-results-canvas"><slot /></div>
    </div>
  </div>
</template>

<style scoped>
.map-results-layout {
  container-type: inline-size;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 0;
  background: var(--surface);
}
.map-results-columns { display: grid; grid-template-columns: var(--map-list-width, clamp(248px, 27%, 320px)) minmax(0, 1fr); }
.map-results-side { position: relative; border-right: 1px solid var(--line); background: #fafdfc; }
.map-results-list { position: absolute; inset: 0; overflow: auto; padding: 12px; }
.map-results-list:focus-visible { outline-offset: -3px; }
.map-results-canvas { --results-map-height: 105cqw; container-type: inline-size; min-width: 0; isolation: isolate; }
.map-result-item {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: start;
  gap: 10px;
  width: 100%;
  padding: 11px 12px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: #ffffff;
  color: var(--ink);
  text-align: left;
  white-space: normal;
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease, box-shadow 0.15s ease;
}
.map-result-with-photo { grid-template-columns: 68px minmax(0, 1fr); }
.map-result-row + .map-result-row { margin-top: 8px; }
.map-result-row:has(.map-result-detail) { border: 1px solid var(--line); border-radius: 8px; background: white; }
.map-result-row:has(.map-result-detail) .map-result-item { border: 0; }
.map-result-row:has([aria-pressed='true']) { border-color: var(--primary); background: var(--primary-light); }
.map-result-detail { margin: 0 12px 8px; padding: 4px 0; color: var(--primary-dark); background: transparent; border: 0; font-size: 13px; font-weight: 700; }
.map-result-detail:hover { text-decoration: none; }
.map-result-item:hover { background: #f2faf6; border-color: #b7d9cb; }
.map-result-item[aria-pressed='true'] {
  background: var(--primary-light);
  border-color: var(--primary);
  box-shadow: 0 3px 10px rgba(11, 115, 82, 0.1);
}
.map-result-item img { width: 68px; height: 70px; object-fit: cover; border-radius: 5px; }
.map-result-item strong { display: block; font-size: 14.5px; line-height: 1.35; }
.map-result-item small { display: block; margin-top: 3px; font-size: 12.5px; color: var(--ink-2); line-height: 1.45; }
.map-rating-star { color: var(--star-gold); font-size: 15px; line-height: 1; margin-right: 3px; }
.map-results-empty { padding: 12px; color: var(--ink-2); }
.map-result-highlight { display: inline-block; margin-top: 6px; font-size: 13px; color: var(--primary-dark); font-weight: 800; }
.map-result-badges { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; margin-bottom: 7px; }
.map-result-badge { padding: 2px 9px; border-radius: 999px; background: #e3f2ea; color: #176442; font-size: 12px; font-weight: 700; }
.map-result-level { color: var(--ink-2); font-size: 12px; font-variant-numeric: tabular-nums; }
.matchmaking-results .map-result-row { position: relative; border-radius: 12px; }
.matchmaking-results .map-result-item { padding: 14px; border-radius: inherit; }
.matchmaking-results .map-result-item small { margin-top: 5px; }
.matchmaking-results .map-result-highlight { display: block; margin-top: 10px; padding: 5px 88px 0 0; border-top: 1px solid var(--line); font-size: 15px; }
.matchmaking-results .map-result-detail { position: absolute; right: 14px; bottom: 10px; margin: 0; }

.property-map-results {
  --map-list-width: clamp(285px, 39%, 470px);
  padding: 12px;
  border-radius: 16px;
  background: white;
}
.property-map-results .map-results-columns { gap: 16px; }
.property-map-results .map-results-side { border: 0; background: white; }
.property-map-results .map-results-canvas { overflow: hidden; border-radius: 12px; }
.property-map-results .map-results-list { padding: 4px 6px 10px; }
.property-map-results .map-result-row {
  position: relative;
  border-radius: 14px;
  box-shadow: 0 2px 8px #24324712;
}
.property-map-results .map-result-row + .map-result-row { margin-top: 12px; }
.property-map-results .map-result-row:has([aria-pressed='true']) {
  background: #fffaf0;
  border-color: #dba132;
}
.property-map-results .map-result-item {
  grid-template-columns: minmax(84px, 34%) minmax(0, 1fr);
  gap: 12px;
  align-items: center;
  padding: 9px;
  background: transparent;
  border-radius: inherit;
  box-shadow: none;
}
.property-map-results .map-result-item img { width: 100%; height: 106px; border-radius: 9px; }
.property-map-results .map-result-item > span { padding-bottom: 24px; }
.property-map-results .map-result-item strong { font-size: 15px; }
.property-map-results .map-result-highlight { margin-top: 4px; }
.property-map-results .map-result-detail {
  position: absolute;
  right: 12px;
  bottom: 8px;
  margin: 0;
  padding: 3px 8px;
  border-radius: 6px;
  background: #f1f5f3;
}
@container (max-width: 545px) {
  .property-map-results .map-results-canvas { grid-row: 1; }
}
@container (max-width: 545px) {
  .map-results-columns { grid-template-columns: minmax(0, 1fr); }
  .map-results-side { border-right: 0; border-bottom: 1px solid var(--line); }
  .map-results-list { position: relative; max-height: 180px; }
}
</style>
