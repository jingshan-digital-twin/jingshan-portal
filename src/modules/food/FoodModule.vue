<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { restaurantCatalog, restaurantProfile } from '../../data/restaurantCatalog'
import { resourceCatalog } from '../../data/resourceCatalog'
import { restaurants as originalRestaurants } from '../../mock/restaurants'
import PaginationBar from '../../components/PaginationBar.vue'
import { usePortalStore } from '../../store/usePortalStore'

const { state, openDetailPage } = usePortalStore()
const PAGE_SIZE = 8
const restaurants = restaurantCatalog.map(entry => ({
  ...restaurantProfile(entry),
  badgeText: entry.fieldSources.badge === 'registered' ? entry.badge : entry.example.cat === '联盟85折' ? '票根85折' : '',
  resource: false,
}))
const marketTemplate = originalRestaurants.find(r => r.cat === '夜市')!
for (const market of resourceCatalog.filter(r => r.code === '0205')) {
  restaurants.push({
    ...marketTemplate, id: market.id, name: market.name, address: market.address || marketTemplate.address,
    photo: market.image || marketTemplate.photo, cat: '夜市', badgeText: '', resource: true,
  })
}
const FOOD_CATEGORIES = [...new Set(['联盟85折', '农家菜', '夜市', ...restaurants.map(shop => shop.cat)])]
const foodCategory = ref('')
const foodKeyword = computed({ get: () => state.foodFilters.keyword, set: value => { state.foodFilters.keyword = value } })
const foodPage = ref(1)
const foodSort = ref<'default' | 'price' | 'rating'>('default')

const visibleShops = computed(() => {
  const q = foodKeyword.value.trim().toLowerCase()
  const list = restaurants.filter((r) => {
    const matchesCategory = !foodCategory.value || r.cat === foodCategory.value
    const okQ = !q || [r.name, r.address, ...r.dishes].some((text) => text.toLowerCase().includes(q))
    return matchesCategory && okQ
  })
  return [...list].sort((a, b) => {
    if (foodSort.value === 'price') return a.avg - b.avg
    if (foodSort.value === 'rating') return b.rating - a.rating
    return 0
  })
})

const pagedShops = computed(() => {
  const start = (foodPage.value - 1) * PAGE_SIZE
  return visibleShops.value.slice(start, start + PAGE_SIZE)
})

watch(visibleShops, () => {
  foodPage.value = 1
})

function openShopDetail(shop: (typeof restaurants)[number]) {
  openDetailPage(shop.resource ? { kind: 'resource', resourceId: shop.id } : { kind: 'restaurant', restaurantId: shop.id })
}
</script>

<template>
  <section>
    <div class="card card-pad mb-16 filter-workbench">
      <div class="dd-filter-grid food-filters">
        <label class="dd-field">
          <span class="dd-field-label">关键词搜索</span>
          <span class="search-bar food-search">
            <span aria-hidden="true">🔍</span>
            <input v-model="foodKeyword" type="text" placeholder="搜餐厅、招牌菜、地址…" />
          </span>
        </label>

        <label class="dd-field">
          <span class="dd-field-label">餐厅分类</span>
          <select v-model="foodCategory" class="dd-select" :class="{ active: foodCategory !== '' }">
            <option value="">全部餐厅</option>
            <option v-for="category in FOOD_CATEGORIES" :key="category" :value="category">{{ category }}</option>
          </select>
        </label>

        <label class="dd-field">
          <span class="dd-field-label">排序方式</span>
          <select v-model="foodSort" class="dd-select" :class="{ active: foodSort !== 'default' }">
            <option value="default">综合口碑</option>
            <option value="price">人均最低</option>
            <option value="rating">评分最高</option>
          </select>
        </label>
      </div>
    </div>

    <div class="mb-16">
      <p v-if="!visibleShops.length" class="card card-pad food-empty" role="status">没有符合条件的餐厅</p>
      <div v-else class="food-grid">
        <article v-for="shop in pagedShops" :key="shop.id" class="card food-card">
          <div class="food-card-media">
            <img class="food-card-photo" :src="shop.photo" alt="" />
          </div>
          <div class="food-card-content">
            <h2 class="food-card-heading listing-title-row">
              <button type="button" class="food-card-title" @click="openShopDetail(shop)">
                {{ shop.name }}
              </button>
              <span v-if="shop.badgeText" class="listing-badge">{{ shop.badgeText }}</span>
            </h2>
            <div class="food-card-meta">
              <span class="rating-pill"><span class="gold-star" aria-hidden="true">★</span> {{ shop.rating }} 分</span>
              <span>{{ shop.reviews }} 条评价</span>
              <span>{{ shop.dist }}</span>
            </div>
            <p class="food-card-dishes"><strong>推荐菜</strong> {{ shop.dishes.join('、') }}</p>
          </div>
          <div class="food-card-side">
            <div class="food-card-price">
              <small>人均</small>
              <strong>¥{{ shop.avg }}</strong>
            </div>
            <span class="btn-primary food-card-cta" aria-hidden="true">查看详情</span>
          </div>
        </article>
      </div>
      <PaginationBar
        :total="visibleShops.length"
        :page="foodPage"
        :page-size="PAGE_SIZE"
        unit="家餐厅"
        @update:page="foodPage = $event"
      />
    </div>
  </section>
</template>

<style scoped>
.food-filters {
  grid-template-columns: minmax(0, 1fr) repeat(2, 220px);
}

.food-search {
  flex: none;
  width: 100%;
  max-width: none;
  height: 42px;
  border-radius: 6px;
}

.food-grid {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.food-empty {
  color: var(--ink-2);
  text-align: center;
}

.food-card {
  position: relative;
  display: grid;
  grid-template-columns: 224px minmax(0, 1fr) 168px;
  align-items: center;
  gap: 20px;
  padding: 14px 18px;
  border-radius: 0;
}

.food-card-media {
  position: relative;
}

.food-card-photo {
  display: block;
  width: 100%;
  height: 132px;
  object-fit: cover;
  border-radius: 0;
}

.food-card-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  color: var(--ink-2);
  font-size: 13.5px;
}

.food-card-dishes {
  color: var(--ink-2);
  line-height: 1.55;
}

.food-card-side {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  justify-content: center;
  gap: 10px;
  padding-left: 18px;
  border-left: 1px dashed var(--line);
}

.food-card-price {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.food-card-price small {
  font-size: 12.5px;
  color: var(--ink-3);
}

.food-card-price strong {
  font-size: 22px;
  font-weight: 900;
  color: var(--accent);
}

.food-card-cta {
  padding: 7px 14px;
  font-size: 13px;
}

.food-card-heading {
  color: var(--ink);
  font-size: 17px;
  line-height: 1.4;
}

.food-card-title {
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  white-space: normal;
  cursor: pointer;
}

.food-card-title::after {
  position: absolute;
  inset: 0;
  content: '';
}

.food-card-title:focus-visible {
  outline: none;
}

.food-card-title:focus-visible::after {
  outline: 2px solid var(--primary);
  outline-offset: -2px;
  border-radius: 8px;
}

.food-card:hover .food-card-title {
  color: var(--primary-dark);
}

.food-card-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 10px;
}

.food-card-meta .rating-pill {
  padding: 1px 6px;
  border-radius: 4px;
}
</style>
