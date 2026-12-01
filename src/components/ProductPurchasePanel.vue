<script setup lang="ts">
import { computed, ref } from 'vue'
import PlacePhotoAlbum from './PlacePhotoAlbum.vue'
import type { ProductItem } from '../types/portal'
import { usePortalStore } from '../store/usePortalStore'

const props = defineProps<{ product: ProductItem; reviewCount: number; favorited: boolean }>()
defineEmits<{ favorite: []; share: []; reviews: [] }>()
const { state, createQuickOrder } = usePortalStore()
const selected = ref(0)
const qty = ref(1)
const useStub = ref(true)
const usePoints = ref(false)
const address = ref('')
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

async function submit() {
  if (submitting.value || !address.value.trim()) return
  submitting.value = true
  error.value = ''
  try {
    const saved = await createQuickOrder(
      '商品', `${props.product.name} × ${qty.value}`,
      [spec.value.label, payMethod.value, props.product.shipping, address.value.trim()].join(' · '),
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
    <form @submit.prevent="submit">
      <header><h2 id="checkout-title">确认订单</h2><button type="button" aria-label="关闭确认订单" :disabled="submitting" @click="checkout?.close()">×</button></header>
      <div class="order-item">
        <img :src="product.photo" alt="" />
        <div><strong>{{ product.name }}</strong><p>{{ spec.label }} × {{ qty }}</p></div>
      </div>
      <label class="address">收货信息
        <input v-model.trim="address" required autofocus placeholder="收货人、联系电话和详细地址" />
      </label>
      <fieldset><legend>支付方式</legend><div class="offers">
        <label v-for="method in ['微信支付', '支付宝']" :key="method"><input v-model="payMethod" type="radio" :value="method" name="product-pay" /> {{ method }}</label>
      </div></fieldset>
      <dl class="bill">
        <dt>商品金额</dt><dd>¥{{ subtotal }}</dd>
        <template v-if="stubOff"><dt>电子票根</dt><dd>−¥{{ stubOff }}</dd></template>
        <template v-if="pointsOff"><dt>积分抵扣</dt><dd>−¥{{ pointsOff }}</dd></template>
      </dl>
      <p v-if="error" role="alert">{{ error }}</p>
      <div class="buy-bar"><div>实付 <b>¥{{ total }}</b></div>
        <button class="buy" :disabled="submitting || !address.trim()">{{ submitting ? '正在提交…' : '确认下单' }}</button>
      </div>
    </form>
  </dialog>
</template>

<style scoped>
.product-hero { display: grid; grid-template-columns: 1fr 1.05fr; gap: clamp(24px, 3vw, 52px); align-items: start; }
.hero-image { width: 100%; aspect-ratio: 1; background: #f7f5f1; border: 0; border-radius: 16px; overflow: hidden; cursor: zoom-in; padding: 0; }
.hero-image :deep(.preview) { height: 100%; }
.hero-image :deep(.preview img) { width: 100%; height: 100%; object-fit: contain; display: block; }
.purchase-info { display: grid; gap: 17px; padding: 4px 0; min-width: 0; }
.product-tools, .buy-bar, .checkout header, .quantity { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.product-tools button, .sales button, .checkout header button { background: transparent; border: 0; cursor: pointer; color: var(--ink-2); }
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
legend, .quantity strong, .address { font-size: 15px; font-weight: 700; }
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
.checkout { position: fixed; inset: 0; margin: auto; width: min(460px, 94vw); max-height: 90vh; padding: 24px; border: 0; border-radius: 14px; color: var(--ink); }
.checkout::backdrop { background: rgb(19 33 27 / 50%); }
.checkout form, .address { display: grid; gap: 18px; }
.checkout header button { font-size: 26px; }
.order-item { display: flex; align-items: center; gap: 14px; }
.order-item img { width: 76px; height: 76px; border-radius: 8px; object-fit: cover; }
.order-item p { color: var(--ink-2); font-size: 14px; }
.address { gap: 6px; }
.address input { width: 100%; padding: 10px; border: 1px solid var(--line); border-radius: 6px; }
.bill dd { text-align: right; }
@media (max-width: 760px) { .product-hero { grid-template-columns: 1fr; } .hero-image { max-height: 55vh; } }
</style>
