<script setup lang="ts">
import OrderNearby from './OrderNearby.vue'
import StarText from './StarText.vue'
import { computed, ref, watch } from 'vue'
import { QrcodeSvg } from 'qrcode.vue'
import { usePortalStore } from '../store/usePortalStore'
import { confirmReservation, dismissReservation, reservationView } from '../store/reservationFlow'

const { state } = usePortalStore()
const order = computed(() => state.orders.find(item => item.id === reservationView.value?.orderId))
const dialog = ref<HTMLDialogElement>()
const reviewButton = ref<HTMLButtonElement>()
const successButton = ref<HTMLButtonElement>()
const currency = new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY', minimumFractionDigits: 0 })

watch(
  () => reservationView.value?.phase,
  (phase) => {
    const element = dialog.value
    if (!element) return
    if (!phase) {
      element.close()
    } else if (!element.open) {
      element.showModal()
      const initialButton = phase === 'success' ? successButton.value : reviewButton.value
      initialButton?.focus()
    } else if (phase === 'success') {
      successButton.value?.focus()
    }
  },
  { flush: 'post' },
)
</script>

<template>
  <dialog
    ref="dialog"
    class="reservation-dialog"
    :class="{ 'history-dialog': reservationView?.history }"
    aria-labelledby="reservation-title"
    @cancel.prevent="dismissReservation"
  >
    <template v-if="reservationView">
      <header class="reservation-header">
        <h2 id="reservation-title">
          <span v-if="reservationView.phase === 'success' && !reservationView.history" class="reservation-check" aria-hidden="true">✓</span>
          {{ reservationView.phase === 'success' ? reservationView.summary.successTitle ?? '预订成功' : '确认预订信息' }}
        </h2>
        <button v-if="reservationView.history" ref="successButton" type="button" class="receipt-close" aria-label="关闭订单详情" @click="dismissReservation">×</button>
        <p v-if="reservationView.phase === 'success' && reservationView.summary.successMessage">
          {{ reservationView.summary.successMessage }}
        </p>
      </header>

      <div class="receipt-layout">
      <div class="receipt-pane">
      <div class="reservation-summary">
        <div v-if="reservationView.history && order" class="receipt-heading">
          <div class="receipt-labels"><span>{{ order.category }}订单</span><span class="receipt-status">{{ order.status }}</span></div>
          <h3>{{ reservationView.summary.title }}</h3>
          <div class="receipt-amount"><span>订单金额</span><strong>{{ currency.format(order.amount) }}</strong></div>
        </div>
        <strong v-else>{{ reservationView.summary.title }}</strong>
        <dl v-if="reservationView.summary.fields.length || reservationView.orderId">
          <div v-for="field in reservationView.summary.fields" :key="field.label">
            <dt>{{ field.label }}</dt>
            <dd><StarText :text="field.value" /></dd>
          </div>
          <div v-if="reservationView.orderId">
            <dt>订单编号</dt>
            <dd>{{ reservationView.orderId }}</dd>
          </div>
          <div v-if="order && !reservationView.history"><dt>订单状态</dt><dd>{{ order.status }}</dd></div>
          <div v-if="order?.createdAt"><dt>创建时间</dt><dd>{{ new Date(order.createdAt).toLocaleString('zh-CN', { hour12: false }) }}</dd></div>
        </dl>
        <div v-if="!reservationView.history && reservationView.summary.amount !== undefined" class="reservation-total">
          <span>{{ reservationView.orderId ? '订单金额' : '预订金额' }}</span>
          <strong>{{ currency.format(reservationView.summary.amount) }}</strong>
        </div>
      </div>

      <figure v-if="order?.category === '场地' && order.status !== '已取消'" class="court-code">
        <QrcodeSvg :value="order.id" :size="152" :margin="4" level="M" role="img" aria-label="场馆订单二维码" />
        <figcaption>场馆预订凭证</figcaption>
      </figure>
      </div>
      <OrderNearby v-if="reservationView.history && order" :order="order" />
      </div>
      <p v-if="reservationView.error" class="reservation-error" role="alert">{{ reservationView.error }}</p>

      <footer v-if="!reservationView.history" class="reservation-actions">
        <button
          v-if="reservationView.phase === 'success'"
          ref="successButton"
          type="button"
          class="btn-primary"
          @click="dismissReservation"
        >
          完成
        </button>
        <template v-else>
          <button
            ref="reviewButton"
            type="button"
            class="btn-ghost"
            :disabled="reservationView.phase === 'submitting'"
            @click="dismissReservation"
          >
            返回
          </button>
          <button
            type="button"
            class="btn-primary"
            :disabled="reservationView.phase === 'submitting'"
            @click="confirmReservation"
          >
            {{ reservationView.phase === 'submitting' ? '正在提交…' : '确认提交' }}
          </button>
        </template>
      </footer>
    </template>
  </dialog>
</template>

<style scoped>
.reservation-dialog {
  position: fixed;
  inset: 0;
  width: min(500px, calc(100vw - 32px));
  max-height: calc(100dvh - 32px);
  margin: auto;
  padding: 24px;
  overflow: auto;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--surface);
  color: var(--ink);
  box-shadow: var(--shadow-lg);
}

.court-code { margin: 14px auto 0; text-align: center; }
.court-code svg { display: block; margin: auto; }
.court-code figcaption { font-size: 13px; color: var(--ink-2); }
.reservation-dialog::backdrop { background: rgb(16 37 31 / 45%); }
.reservation-header { margin-bottom: 16px; }
.reservation-header h2 { display: flex; align-items: center; gap: 8px; font-size: 21px; line-height: 1.4; }
.reservation-header p { margin-top: 6px; color: var(--ink-2); font-size: 14px; }
.reservation-check {
  display: grid;
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  place-items: center;
  border-radius: 50%;
  background: var(--primary-light);
  color: var(--primary-dark);
  font-size: 20px;
  font-weight: 800;
}
.reservation-summary { padding: 14px 16px; border-radius: 8px; background: var(--bg); }
.reservation-summary > strong { display: block; overflow-wrap: anywhere; }
.reservation-summary dl { display: grid; gap: 6px; margin-top: 10px; font-size: 14px; }
.reservation-summary dl div { display: grid; grid-template-columns: 75px minmax(0, 1fr); gap: 12px; }
.reservation-summary dt { color: var(--ink-2); }
.reservation-summary dd { margin: 0; overflow-wrap: anywhere; white-space: pre-line; }
.reservation-total { display: flex; justify-content: space-between; align-items: baseline; margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--line); }
.reservation-total strong { color: var(--primary-dark); font-size: 20px; }
.reservation-error { margin-top: 12px; color: #a52a24; font-size: 14px; }
.reservation-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 18px; }
.reservation-actions button { border-radius: 6px; }
.reservation-actions button:disabled { opacity: 0.6; cursor: wait; }

.history-dialog {
  width: min(1320px, calc(100vw - 32px));
  padding: 0;
  border-radius: 18px;
  background: #f5f8f6;
}
.history-dialog .reservation-header {
  position: sticky;
  top: 0;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 0;
  padding: 12px 22px;
  background: white;
  border-bottom: 1px solid var(--line);
}
.receipt-close { width: 40px; height: 40px; border: 0; border-radius: 50%; background: #eef4f0; color: var(--ink); font-size: 23px; line-height: 1; }
.receipt-close:hover { background: #dfeae3; }
.history-dialog .receipt-layout { display: grid; grid-template-columns: minmax(280px, 1fr) minmax(0, 2fr); align-items: start; gap: 16px; padding: 18px; }
.history-dialog .receipt-pane { overflow: hidden; background: white; border: 1px solid var(--line); border-radius: 13px; }
.history-dialog .reservation-summary { padding: 0; background: white; }
.receipt-heading { padding: 18px 20px; background: linear-gradient(115deg,#0b4538,#106b50); color: white; }
.receipt-labels, .receipt-amount { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.receipt-labels { font-size: 13px; color: #def4eb; }
.receipt-status { padding: 2px 9px; border-radius: 20px; background: #e5f5ec; color: #105f45; font-weight: 700; }
.receipt-heading h3 { font-size: 19px; line-height: 1.45; margin: 12px 0; overflow-wrap: anywhere; }
.receipt-amount { padding-top: 9px; border-top: 1px solid #ffffff38; font-size: 13px; }
.receipt-amount strong { font-size: 25px; }
.history-dialog .reservation-summary dl { margin: 0; padding: 14px 20px; gap: 9px; }
.history-dialog .court-code { margin: 0 16px; padding: 8px 0 14px; border-top: 1px dashed var(--line); }
@media (min-width: 761px) {
  .history-dialog .reservation-summary dl { padding: 20px; gap: 13px; }
}
@media (max-width: 760px) {
  .history-dialog { width: calc(100vw - 16px); }
  .history-dialog .receipt-layout { grid-template-columns: minmax(0, 1fr); padding: 10px; gap: 12px; }
  .history-dialog .reservation-header { padding: 8px 14px; }
}
</style>
