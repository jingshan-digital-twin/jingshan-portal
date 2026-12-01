<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { usePortalStore } from '../store/usePortalStore'

const props = defineProps<{ lotId: string }>()
const { state, navigateToParkingLot } = usePortalStore()
const lot = computed(() => state.parkingLots.find(item => item.id === props.lotId))
const dialog = ref<HTMLDialogElement>()
onMounted(() => dialog.value?.showModal())

function navigate() {
  dialog.value?.close()
  navigateToParkingLot(props.lotId)
}
</script>

<template>
  <dialog ref="dialog" class="lot-dialog" aria-labelledby="lot-detail-title"
    @close="state.parkingDetailId = null" @click.self="dialog?.close()">
    <section>
      <button class="close" type="button" aria-label="关闭详情" @click="dialog?.close()">×</button>
      <h2 id="lot-detail-title">{{ lot?.name ?? '未找到这个点位' }}</h2>
      <template v-if="lot">
        <p class="capacity">{{ lot.isCharger ? '空闲充电桩' : '剩余车位' }}
          <strong>{{ lot.remain }}</strong> / {{ lot.total }} {{ lot.isCharger ? '桩' : '位' }}
        </p>
        <p>{{ lot.address }}</p>
        <p>{{ lot.note.replace('订场免费停3h', '订场可免费停车3小时') }}</p>
        <button class="btn-primary" type="button" @click="navigate">导航</button>
      </template>
    </section>
  </dialog>
</template>

<style scoped>
.lot-dialog { position: fixed; inset: 0; margin: auto; padding: 0; width: min(380px, calc(100vw - 32px)); border: 1px solid var(--line); border-radius: 14px; color: var(--ink); }
.lot-dialog::backdrop { background: #18362e55; }
section { position: relative; padding: 22px; }
h2 { margin-right: 30px; font-size: 20px; }
p { margin: 8px 0; font-size: 14px; color: var(--ink-2); }
.capacity { padding: 10px 12px; margin: 16px 0; background: #eff7f2; border-radius: 8px; }
.capacity strong { margin-left: 8px; font-size: 24px; color: var(--primary); }
.close { position: absolute; right: 14px; top: 14px; width: 30px; height: 30px; border: 0; border-radius: 50%; background: #edf4ef; font-size: 20px; }
.btn-primary { margin-top: 9px; padding: 7px 20px; }
</style>
