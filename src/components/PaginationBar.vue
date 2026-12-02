<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    total: number
    page: number
    pageSize?: number
    unit?: string
    compact?: boolean
  }>(),
  {
    pageSize: 4,
    unit: '项',
  },
)

const emit = defineEmits<{
  (e: 'update:page', value: number): void
}>()

const totalPages = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)))

const pages = computed(() => {
  const last = totalPages.value
  if (last <= 7) return Array.from({ length: last }, (_, i) => i + 1)
  if (props.page <= 4) return [1, 2, 3, 4, 5, 'gap-right', last]
  if (props.page >= last - 3) return [1, 'gap-left', last - 4, last - 3, last - 2, last - 1, last]
  return [1, 'gap-left', props.page - 1, props.page, props.page + 1, 'gap-right', last]
})

function go(p: number) {
  const clamped = Math.min(totalPages.value, Math.max(1, p))
  if (clamped !== props.page) {
    emit('update:page', clamped)
  }
}
</script>

<template>
  <div v-if="total > 0" class="pagination-bar" :class="{ 'pagination-compact': compact }">
    <div v-if="!compact" class="pagination-info">
      共 <strong>{{ total }}</strong> {{ unit }} · 每页 {{ pageSize }} {{ unit }} · 第
      <strong>{{ page }}</strong> / {{ totalPages }} 页
    </div>
    <div class="pagination-controls">
      <button
        type="button"
        class="pg-btn"
        :disabled="page <= 1"
        @click="go(page - 1)"
      >
        ‹ 上一页
      </button>
      <template v-for="p in pages" :key="p">
        <button
          v-if="typeof p === 'number'"
          type="button"
          class="pg-btn"
          :class="{ active: p === page }"
          :aria-current="p === page ? 'page' : undefined"
          @click="go(p)"
        >
          {{ p }}
        </button>
        <span v-else aria-hidden="true">…</span>
      </template>
      <button
        type="button"
        class="pg-btn"
        :disabled="page >= totalPages"
        @click="go(page + 1)"
      >
        下一页 ›
      </button>
    </div>
  </div>
</template>
