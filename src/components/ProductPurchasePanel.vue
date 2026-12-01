<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import PlacePhotoAlbum from './PlacePhotoAlbum.vue'
import type { ProductItem } from '../types/portal'
import { usePortalStore } from '../store/usePortalStore'

const props = defineProps<{ product: ProductItem; reviewCount: number; favorited: boolean }>()
defineEmits<{ favorite: []; share: []; reviews: [] }>()
const { state, currentAccount, createQuickOrder } = usePortalStore()
const selected = ref(0)
const qty = ref(1)
const useStub = ref(true)
const usePoints = ref(false)
interface ShippingDetails {
  recipient: string
  phone: string
  address: string
}

const emptyShipping = () => ({ recipient: '', phone: '', address: '' })
const shipping = ref<ShippingDetails>(emptyShipping())
const shippingKey = computed(() => `jingshan_checkout_shipping_v1:${currentAccount.value.id}`)
const hasSavedShipping = ref(false)
const shippingNotice = ref('')
const shippingComplete = computed(() => Object.values(shipping.value).every((value) => value.trim().length > 0))
const payMethod = ref('微信支付')
const checkout = ref<HTMLDialogElement>()
const submitting = ref(false)
const error = ref('')
const spec = computed(() => props.product.specs[selected.value]!)
const price = computed(() => Math.max(19, props.product.memberPrice + spec.value.addPrice))
const subtotal = computed(() => price.value * qty.value)
const stubOff = computed(() => useStub.value && subtotal.value >= 150 ? 30 : 0)
const pointsOff = computed(() => usePoints.value && state.points >= 100 ? 10 : 0)
const total = computed(() => Math.max(1, subtotal.value - stubOff.value - pointsOff.value))

watch(shippingKey, (key) => {
  shipping.value = emptyShipping()
  hasSavedShipping.value = false
  shippingNotice.value = ''
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return
    const saved = JSON.parse(raw) as Partial<ShippingDetails> | null
    if (!saved || typeof saved.recipient !== 'string' || typeof saved.phone !== 'string' || typeof saved.address !== 'string') return
    const details = { recipient: saved.recipient.trim(), phone: saved.phone.trim(), address: saved.address.trim() }
    if (!details.recipient || !details.phone || !details.address) return
    shipping.value = details
    hasSavedShipping.value = true
    shippingNotice.value = '已从本机填充收货信息。'
  } catch {
    // A missing or unusable record leaves the checkout fields editable.
  }
}, { immediate: true })

function saveShipping() {
  if (!shippingComplete.value || submitting.value) return
  try {
    localStorage.setItem(shippingKey.value, JSON.stringify(shipping.value))
    hasSavedShipping.value = true
    shippingNotice.value = '已保存到本机，下次购买将自动填充。'
  } catch {
    shippingNotice.value = '保存失败，当前浏览器无法写入本机存储。'
  }
}

function clearSavedShipping() {
  if (submitting.value) return
  try {
    localStorage.removeItem(shippingKey.value)
    shipping.value = emptyShipping()
    hasSavedShipping.value = false
    shippingNotice.value = '已清除本机收货信息。'
  } catch {
    shippingNotice.value = '清除失败，请稍后重试。'
  }
}

async function submit() {
  if (submitting.value || !shippingComplete.value) return
  const { recipient, phone, address } = shipping.value
  submitting.value = true
  error.value = ''
  try {
    const saved = await createQuickOrder(
      '商品', `${props.product.name} × ${qty.value}`,
      [spec.value.label, payMethod.value, props.product.shipping, recipient, phone, address].join(' · '),
      total.value, 40, pointsOff.value ? 100 : 0,
    )
    if (saved) checkout.value?.close()
    else error.value = '订单未完成，请重试。'
  } catch {
    error.value = '提交失败，请稍后重试。'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <section class="product-hero" aria-label="商品购买">
    <PlacePhotoAlbum class="hero-image" :title="product.name" :photos="[product.photo]" />
    <div class="purchase-info">
      <div class="product-tools">
        <span class="tag green">{{ product.badge }}</span>
        <div>
          <button type="button" :aria-pressed="favorited" @click="$emit('favorite')">{{ favorited ? '★ 已收藏' : '☆ 收藏' }}</button>
          <button type="button" @click="$emit('share')">分享</button>
        </div>
      </div>
      <h1>{{ product.name }}</h1>
      <p class="sales">已售 {{ product.sold.toLocaleString() }} 件 <span>·</span>
        <button type="button" @click="$emit('reviews')">★ {{ product.rating }}（{{ reviewCount }} 条评价）</button>
      </p>
      <div class="price-band">
        <span>会员价</span> <strong><small>¥</small>{{ price }}</strong>
        <s>¥{{ product.price + spec.addPrice }}</s>
      </div>
      <dl class="delivery">
        <dt>发货地</dt><dd>{{ product.originPlace }}</dd>
        <dt>配送</dt><dd>{{ product.shipping }}</dd>
      </dl>
      <fieldset>
        <legend>商品规格</legend>
        <div class="specs">
          <button v-for="(option, index) in product.specs" :key="option.label" type="button"
            :aria-pressed="selected === index" @click="selected = index">{{ option.label }}</button>
        </div>
      </fieldset>
      <div class="quantity">
        <strong>数量</strong>
        <div class="stepper">
          <button type="button" aria-label="减少数量" :disabled="qty <= 1" @click="qty--">−</button>
          <output aria-label="购买数量">{{ qty }}</output>
          <button type="button" aria-label="增加数量" @click="qty++">+</button>
        </div>
      </div>
      <div class="offers">
        <label><input v-model="useStub" type="checkbox" /> 电子票根满 ¥150 减 ¥30</label>
        <label v-if="state.points >= 100"><input v-model="usePoints" type="checkbox" /> 100 积分抵 ¥10</label>
      </div>
      <div class="buy-bar">
        <div>合计 <b>¥{{ total }}</b><small v-if="subtotal > total">已减 ¥{{ subtotal - total }}</small></div>
        <button class="buy" type="button" @click="error = ''; checkout?.showModal()">立即购买</button>
      </div>
    </div>
  </section>
  <section class="parameters">
    <h2>商品详情</h2>
    <ul><li v-for="item in product.highlights" :key="item">{{ item }}</li></ul>
    <dl><template v-for="param in product.params" :key="param.k">
      <dt>{{ param.k }}</dt><dd>{{ param.v }}</dd>
    </template></dl>
  </section>
  <dialog ref="checkout" class="checkout" aria-labelledby="checkout-title" @cancel="submitting && $event.preventDefault()">
    <button class="checkout-close" type="button" aria-label="关闭确认订单" :disabled="submitting" @click="checkout?.close()">×</button>
    <form class="checkout-layout" @submit.prevent="submit">
      <div class="order-column">
        <h2 id="checkout-title">确认订单</h2>
        <section class="order-card">
          <div class="shipping-heading">
            <h3>收货信息</h3>
            <div class="shipping-actions">
              <button v-if="hasSavedShipping" type="button" class="btn-ghost" :disabled="submitting" @click="clearSavedShipping">清除本机记录</button>
              <button type="button" class="btn-ghost" :disabled="!shippingComplete || submitting" @click="saveShipping">保存到本机</button>
            </div>
          </div>
          <div class="address-grid">
            <label>收货人<input v-model.trim="shipping.recipient" autocomplete="shipping name" required placeholder="姓名" /></label>
            <label>联系电话<input v-model.trim="shipping.phone" type="tel" autocomplete="shipping tel" required placeholder="收货联系电话" /></label>
            <label class="street-address">收货地址<input v-model.trim="shipping.address" autocomplete="shipping street-address" required placeholder="省市区、街道和门牌号" /></label>
          </div>
          <p class="shipping-storage-note" role="status">{{ shippingNotice || '保存后，下次购买可在本机自动填充。' }}</p>
          <p class="shipping"><strong>快递配送</strong>{{ product.shipping }}</p>
        </section>
        <section class="order-card order-item">
          <img :src="product.photo" alt="" />
          <div class="item-description">
            <h3>{{ product.name }}</h3>
            <p>{{ spec.label }}</p>
            <div class="item-controls">
              <strong class="item-price">¥{{ price.toFixed(2) }}</strong>
              <div class="stepper">
                <button type="button" aria-label="减少购买数量" :disabled="qty <= 1 || submitting" @click="qty--">−</button>
                <output aria-label="购买数量">{{ qty }}</output>
                <button type="button" aria-label="增加购买数量" :disabled="submitting" @click="qty++">+</button>
              </div>
            </div>
          </div>
        </section>
        <div class="order-card">
          <fieldset :disabled="submitting">
            <legend>商品规格</legend>
            <div class="specs">
              <button v-for="(option, index) in product.specs" :key="option.label" type="button"
                :aria-pressed="selected === index" @click="selected = index">{{ option.label }}</button>
            </div>
          </fieldset>
          <fieldset class="checkout-offers" :disabled="submitting">
            <legend>订单优惠</legend>
            <div class="offers">
              <label><input v-model="useStub" type="checkbox" /> 票根满 ¥150 减 ¥30</label>
              <label v-if="state.points >= 100"><input v-model="usePoints" type="checkbox" /> 100 积分抵 ¥10</label>
            </div>
          </fieldset>
        </div>
      </div>
      <section class="payment-column" aria-labelledby="payment-title">
        <h2 id="payment-title">订单支付</h2>
        <div class="payment-content">
          <fieldset :disabled="submitting">
            <legend>支付方式</legend>
            <label v-for="method in ['微信支付', '支付宝']" :key="method" class="payment-method">
              <span class="method-icon" :class="{ alipay: method === '支付宝' }" aria-hidden="true">{{ method === '微信支付' ? '微' : '支' }}</span>
              {{ method }}
              <input v-model="payMethod" type="radio" :value="method" name="product-pay" />
            </label>
          </fieldset>
          <div class="payment-summary">
            <h3>费用明细</h3>
            <dl class="bill">
              <dt>商品金额（{{ qty }} 件）</dt><dd>¥{{ subtotal.toFixed(2) }}</dd>
              <template v-if="stubOff"><dt>电子票根</dt><dd>−¥{{ stubOff.toFixed(2) }}</dd></template>
              <template v-if="pointsOff"><dt>积分抵扣</dt><dd>−¥{{ pointsOff.toFixed(2) }}</dd></template>
            </dl>
          </div>
        </div>
        <div class="pay-footer">
          <p v-if="error" role="alert">{{ error }}</p>
          <div aria-live="polite">实付金额 <b><small>¥</small>{{ total.toFixed(2) }}</b></div>
          <button class="pay-button" type="submit" :disabled="submitting">{{ submitting ? '正在提交…' : '立即支付' }}</button>
        </div>
      </section>
    </form>
  </dialog>
</template>

<style scoped>
.product-hero { display: grid; grid-template-columns: 1fr 1.05fr; gap: clamp(24px, 3vw, 52px); align-items: start; }
.hero-image { width: 100%; aspect-ratio: 1; background: #f7f5f1; border: 0; border-radius: 16px; overflow: hidden; cursor: zoom-in; padding: 0; }
.hero-image :deep(.preview) { height: 100%; }
.hero-image :deep(.preview img) { width: 100%; height: 100%; object-fit: contain; display: block; }
.purchase-info { display: grid; gap: 17px; padding: 4px 0; min-width: 0; }
.product-tools, .buy-bar, .quantity { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.product-tools button, .sales button { background: transparent; border: 0; cursor: pointer; color: var(--ink-2); }
h1, h2, p, dl, dd { margin: 0; }
h1 { font-size: clamp(24px, 2.2vw, 32px); line-height: 1.3; }
.sales { color: var(--ink-2); font-size: 14px; }
.sales span { margin: 0 8px; }
.price-band { display: flex; align-items: baseline; gap: 8px; background: #fff3eb; border-radius: 10px; padding: 12px 18px; color: #bd4317; }
.price-band strong { font-size: 38px; line-height: 1.25; }
.price-band small { font-size: 21px; }
.price-band s { color: var(--ink-3); font-size: 14px; }
.delivery, .parameters dl, .bill { display: grid; grid-template-columns: auto 1fr; gap: 8px 20px; font-size: 14px; }
dt { color: var(--ink-3); }
fieldset { min-width: 0; margin: 0; padding: 0; border: 0; }
legend, .quantity strong { font-size: 15px; font-weight: 700; }
legend { padding: 0; margin-bottom: 8px; }
.specs, .offers { display: flex; flex-wrap: wrap; gap: 8px; }
.specs button { text-align: left; border: 1px solid var(--line); background: #fff; border-radius: 6px; padding: 7px 12px; cursor: pointer; }
.specs button[aria-pressed="true"] { border-color: var(--primary); color: var(--primary-dark); background: var(--primary-light); }
.quantity { justify-content: start; gap: 24px; }
.stepper { display: inline-flex; align-items: center; border: 1px solid var(--line); border-radius: 6px; overflow: hidden; }
.stepper button { width: 34px; border: 0; background: #f4f7f5; font-size: 18px; cursor: pointer; }
.stepper output { min-width: 38px; text-align: center; }
button:disabled { opacity: .5; cursor: default; }
.offers { gap: 8px 16px; font-size: 14px; }
.offers label { cursor: pointer; }
.offers input { accent-color: var(--primary); }
.buy-bar { padding-top: 16px; border-top: 1px solid var(--line); }
.buy-bar b { font-size: 26px; color: #bc4016; }
.buy-bar small { display: block; color: var(--ink-2); }
.buy { border: 0; border-radius: 8px; padding: 12px 32px; background: #c44519; color: white; font-weight: 750; font-size: 16px; cursor: pointer; }
.parameters { margin-top: 36px; padding: 24px 0; border-top: 1px solid var(--line); }
.parameters ul { padding-left: 20px; }
.parameters dl { background: #f6f8f7; padding: 16px; border-radius: 8px; }
.checkout {
  --pay-red: #db263c;
  position: fixed;
  inset: 0;
  width: min(1100px, calc(100vw - 32px));
  height: min(740px, calc(100dvh - 32px));
  max-height: none;
  margin: auto;
  padding: 0;
  overflow: hidden;
  border: 0;
  border-radius: 12px;
  background: #fff;
  color: #232634;
}
.checkout::backdrop { background: rgb(16 20 26 / 68%); }
.checkout-layout { height: 100%; display: grid; grid-template-columns: minmax(0, 57fr) minmax(0, 43fr); }
.checkout-close {
  position: absolute; z-index: 1; top: 12px; right: 16px; width: 36px; height: 36px;
  border: 0; border-radius: 50%; background: #fff7ec; color: #373333; font-size: 26px; line-height: 1; cursor: pointer;
}
.checkout-close:hover { background: #f8e7d8; }
.order-column { overflow-y: auto; overscroll-behavior: contain; background: #f5f6fa; padding: 24px; }
.order-column h2, .payment-column h2 { font-size: 20px; }
.order-card { margin-top: 12px; border-radius: 12px; background: white; padding: 18px; }
.checkout h3 { margin: 0; font-size: 16px; line-height: 1.5; }
.shipping-heading, .shipping-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.shipping-heading { justify-content: space-between; }
.shipping-actions button { padding: 4px 9px; font-size: 12px; }
.shipping-storage-note { margin-top: 8px; color: var(--ink-2); font-size: 12px; }
.address-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 12px; margin-top: 10px; }
.address-grid label { font-size: 13px; color: #54596a; }
.address-grid input { display: block; width: 100%; margin-top: 3px; padding: 8px 10px; border: 1px solid #dfe2e9; border-radius: 6px; }
.street-address { grid-column: 1 / -1; }
.shipping { display: flex; flex-wrap: wrap; gap: 4px 12px; margin-top: 12px; font-size: 14px; }
.shipping strong, .item-price { color: var(--pay-red); }
.order-item { display: flex; align-items: center; gap: 15px; }
.order-item img { width: clamp(70px, 8vw, 100px); aspect-ratio: 1; border-radius: 8px; object-fit: cover; }
.item-description { flex: 1; min-width: 0; }
.order-item p { margin: 4px 0 10px; color: #626677; font-size: 13px; }
.item-controls { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 6px; }
.checkout .specs button { border-color: transparent; background: #f4f5f9; }
.checkout .specs button[aria-pressed="true"] { border-color: var(--pay-red); color: #b51c32; background: #fff2f3; }
.checkout-offers { margin-top: 18px; }
.checkout input[type="checkbox"], .checkout input[type="radio"] { accent-color: var(--pay-red); }
.payment-column { min-height: 0; display: flex; flex-direction: column; }
.payment-column h2 { padding: 16px 60px 16px 26px; background: #fff4e6; color: #92521f; }
.payment-content { flex: 1; overflow-y: auto; overscroll-behavior: contain; padding: 24px 26px; }
.payment-method { display: flex; align-items: center; gap: 12px; padding: 15px 4px; border-bottom: 1px solid #eeeef2; cursor: pointer; }
.method-icon { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 9px; background: #07894c; color: white; font-weight: 700; }
.method-icon.alipay { background: #1678ce; }
.payment-method input { margin-left: auto; width: 18px; height: 18px; }
.payment-summary { margin-top: 28px; }
.bill { margin-top: 12px; }
.bill dd { text-align: right; }
.pay-footer { padding: 16px 26px 22px; border-top: 1px solid #eeeef2; background: white; }
.pay-footer b { margin-left: 6px; font-size: 32px; color: var(--pay-red); line-height: 1.2; }
.pay-footer small { font-size: 20px; }
.pay-footer [role="alert"] { color: #ad2133; }
.pay-button { width: 100%; margin-top: 10px; padding: 12px; border: 0; border-radius: 8px; background: #da2339; color: white; font-size: 18px; font-weight: 700; cursor: pointer; }
.pay-button:hover { background: #c61a30; }
@media (max-width: 720px) {
  .checkout { width: calc(100vw - 16px); height: calc(100dvh - 16px); max-width: none; }
  .checkout-layout { display: block; overflow-y: auto; overscroll-behavior: contain; }
  .order-column { padding: 16px; overflow: visible; }
  .order-card { padding: 14px; }
  .payment-content { overflow: visible; padding: 14px 18px; }
  .payment-column h2, .pay-footer { padding: 14px 18px; }
  .payment-summary { margin-top: 18px; }
}
@media (max-width: 760px) { .product-hero { grid-template-columns: 1fr; } .hero-image { max-height: 55vh; } }
</style>
