<script setup lang="ts">
import { computed, ref } from 'vue'
import eventNews from '../../data/news.json'
import PaginationBar from '../../components/PaginationBar.vue'
import { ENTERTAINMENT_ITEMS, TOUR_ROUTES } from '../../mock/data'
import { HOTEL_PROFILES, PRODUCT_CATALOG } from '../../mock/details'
import { usePortalStore } from '../../store/usePortalStore'
import type { ModuleId } from '../../types/portal'

const {
  state,
  navigateToModulePage,
  openPhoto,
  openHotelDetail,
  openProductDetail,
  openVenueDetail,
  openCinemaDetail,
  openActionModal,
  openDetailPage,
} = usePortalStore()

function openNewPage(id: ModuleId) {
  navigateToModulePage(id)
}

const newsPageSize = 8
const newsPage = ref(1)
const visibleNews = computed(() => {
  const start = (newsPage.value - 1) * newsPageSize
  return eventNews.slice(start, start + newsPageSize)
})

const hotRestaurants = [
  {
    name: '桥米公馆 · 京山非遗特色鄂菜',
    photo: '/images/cuisine.jpg',
    badge: '票根85折',
    dist: '距国际网球中心 600m',
    rating: 4.9,
    avg: 78,
    summary: '国宝桥米锅巴 · 洪湖排骨藕汤 · 惠亭湖刁子鱼',
    address: '湖北省荆门市京山市温泉街道京山大道96号',
    lng: 113.1168,
    lat: 31.0226,
  },
  {
    name: '绿林山水农家土菜馆',
    photo: '/images/scenic.jpg',
    badge: '满100减25',
    dist: '绿林山景区入口 200m',
    rating: 4.8,
    avg: 65,
    summary: '绿林山泉土鸡汤 · 农家腊肉炒春笋 · 柴火桥米饭',
    address: '湖北省荆门市京山市绿林镇绿林山风景区南门200米处',
    lng: 112.9781,
    lat: 31.3402,
  },
  {
    name: '文峰河畔老字号碳火烧烤 & 轻食街',
    photo: '/images/night_market.jpg',
    badge: '票根赠米茶',
    dist: '距文峰公园球场 300m',
    rating: 4.9,
    avg: 58,
    summary: '秘制油焖小龙虾 · 现烤鲜牛肉串 · 赛后轻食沙拉',
    address: '湖北省荆门市京山市新市街道文峰河滨夜市街区A区12号',
    lng: 113.1135,
    lat: 31.0172,
  },
]

const hotHotels = computed(() => HOTEL_PROFILES.slice(0, 3))
const hotProducts = computed(() => PRODUCT_CATALOG.slice(0, 2))
const hotEntertainments = computed(() => [ENTERTAINMENT_ITEMS[3]!, ENTERTAINMENT_ITEMS[5]!])

function openRestaurantMenu(r: (typeof hotRestaurants)[number]) {
  openPhoto({
    title: r.name,
    category: '京网推荐美食详情',
    photo: r.photo,
    rating: r.rating,
    subtitle: `${r.badge} ｜ ${r.dist}`,
    intro: `${r.name}为「京山网球」官方认证联盟餐饮，招牌推荐：${r.summary}。出示订场/参赛电子票根进店扫码即享专属折扣。`,
    openHours: '10:30 – 21:30',
    priceInfo: `人均 ¥${r.avg} · 票根专享优惠`,
    priceNum: r.avg,
    priceUnit: ' / 人均',
    distance: r.dist,
    driveMin: '约 6 分钟',
    address: r.address,
    lng: r.lng,
    lat: r.lat,
    actionKind: 'restaurant',
    tags: [r.badge, '网球联盟商家', '明厨亮灶A级食安'],
    reviews: [],
  })
}

function openEntDetail(ent: (typeof ENTERTAINMENT_ITEMS)[number]) {
  if (ent.id === 'ent-6') {
    openCinemaDetail()
    return
  }
  openPhoto({
    title: ent.name,
    category: `${ent.cat} · 休闲娱乐详情`,
    photo: ent.photo,
    rating: ent.rating,
    subtitle: `${ent.dist} ｜ ${ent.desc}`,
    intro: ent.intro,
    openHours: ent.openHours,
    priceInfo: ent.price,
    distance: ent.dist,
    driveMin: ent.driveMin,
    address: ent.address,
    lng: ent.lng,
    lat: ent.lat,
    actionKind: 'entertainment',
    tags: ent.tags,
    hotItemsTitle: '🔥 热门必体验项目与消费参考',
    hotItems: ent.hotItems,
    reviews: ent.detailedReviews.length ? ent.detailedReviews : [ent.quote],
  })
}

function getLowestRoom(hotel: (typeof HOTEL_PROFILES)[number]) {
  return hotel.rooms[0]!
}
</script>

<template>
  <section class="home-fixed-overview">
    <div class="grid-split overview-feature mb-24">
      <figure class="card overview-film">
        <video
          class="overview-film-player"
          src="/videos/jingshan.mp4"
          poster="/images/hero.jpg"
          aria-label="生态京山城市宣传片"
          autoplay
          muted
          playsinline
          loop
          controls
          preload="metadata"
        ></video>
        <figcaption>以球塑城、以赛兴业：欢迎来到生态京山</figcaption>
      </figure>

      <section class="card card-pad event-news" aria-labelledby="event-news-heading">
        <h2 id="event-news-heading" class="home-panel-title">赛事咨询</h2>
        <ul>
          <li v-for="article in visibleNews" :key="article.id">
            <a :href="`?detail=news:${article.id}`" :title="article.title" @click.exact.prevent="openDetailPage({ kind: 'news', articleId: article.id })">
              <strong>{{ article.title }}</strong>
              <time :datetime="article.date">{{ article.date }}</time>
            </a>
          </li>
        </ul>
        <PaginationBar v-model:page="newsPage" :total="eventNews.length" :page-size="newsPageSize" unit="条" compact />
      </section>
    </div>

    <!-- 02 热门球场 & 实时赛况概览（打 · 场地服务） -->
    <div class="home-section-block mb-24">
      <div class="home-sec-head">
        <div class="home-sec-left">
          <span class="home-sec-badge" style="background: linear-gradient(135deg, #10996d, #0a6b4d)">打</span>
          <h2 class="home-sec-title">热门球场推荐 & 实时赛况</h2>
        </div>
        <button class="home-jump-btn" @click="openNewPage(2)">
          查看全部球场（356片） →
        </button>
      </div>

      <!-- 实时焦点比分横栏 -->
      <div class="home-live-strip mb-16">
        <div class="flex-between" style="margin-bottom: 12px">
          <div class="flex-row">
            <span class="tag" style="background: var(--lime); color: #0b251d">📊 网球记实时比分</span>
          </div>
          <button class="home-live-jump" @click="navigateToModulePage(2, { tab: 'events' })">全部赛事信息 →</button>
        </div>
        <div class="score-grid">
          <div v-for="m in state.liveMatches" :key="m.id" class="score-card" style="cursor: pointer" @click="navigateToModulePage(2, { tab: 'events' })">
            <div class="sc-head">
              <span>{{ m.venue }} · <strong>{{ m.courtNo }}</strong></span>
              <span :style="{ color: m.status === '已完赛' ? 'var(--lime)' : '#FF7B6B' }">
                {{ m.status }}
              </span>
            </div>
            <div class="sc-row">
              <span>{{ m.playerA }}</span>
              <div class="sc-sets">
                <span v-for="(s, idx) in m.setsA" :key="idx" :class="{ cur: idx > 0 && m.status !== '已完赛' }">{{ s }}</span>
              </div>
            </div>
            <div class="sc-row">
              <span>{{ m.playerB }}</span>
              <div class="sc-sets">
                <span v-for="(s, idx) in m.setsB" :key="idx">{{ s }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Top 3 热门球场精选 -->
      <div class="grid-3">
        <div v-for="venue in state.courts.slice(0, 3)" :key="venue.id" class="card home-hot-card venue-card">
          <div
            class="photo-box"
            style="height: 170px"
            @click="openVenueDetail(venue.id)"
          >
            <img :src="venue.photo" :alt="venue.name" />
            <span class="badge-tl">★ {{ venue.rating }} · {{ venue.region }}</span>
          </div>
          <div class="card-pad">
            <strong style="font-size: 16.5px; display: block; margin-bottom: 6px; line-height: 1.3; cursor: pointer" @click="openVenueDetail(venue.id)">{{ venue.name }}</strong>
            <div style="font-size: 13.5px; color: var(--ink-2); margin-bottom: 12px">
              {{ venue.openHours }} · {{ venue.priceDesc }}
            </div>
            <button
              type="button"
              class="btn-primary venue-book-button"
              :aria-label="'去预定：' + venue.name"
              @click="openVenueDetail(venue.id)"
            >去预定</button>
          </div>
        </div>
      </div>
    </div>

    <!-- 03 吃 · 热门美食 & 住 · 精选住宿（双栏热门概览） -->
    <div class="grid-2 mb-24">
      <!-- 吃 · 美食服务概览 -->
      <div class="card card-pad home-panel">
        <div class="flex-between mb-16">
          <div class="home-sec-left">
            <span class="home-sec-badge" style="background: linear-gradient(135deg, #f25c43, #c93722)">吃</span>
            <h2 class="home-panel-title">热门美食与票根联盟</h2>
          </div>
          <button class="home-jump-btn sm" @click="openNewPage(4)">全部美食 →</button>
        </div>

        <div class="home-mini-list">
          <div
            v-for="r in hotRestaurants"
            :key="r.name"
            class="home-mini-item"
            @click="openRestaurantMenu(r)"
          >
            <img :src="r.photo" :alt="r.name" class="home-mini-thumb" />
            <div class="home-mini-body">
              <div class="flex-between">
                <strong class="home-mini-name">{{ r.name }}</strong>
                <span class="rating-pill">★ {{ r.rating }}</span>
              </div>
              <div class="home-mini-desc">{{ r.summary }}</div>
              <div class="flex-between" style="margin-top: 4px">
                <span class="tag orange">{{ r.badge }}</span>
                <span style="font-size: 15px; font-weight: 900; color: var(--accent)">人均 ¥{{ r.avg }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 住 · 住宿服务概览 -->
      <div class="card card-pad home-panel">
        <div class="flex-between mb-16">
          <div class="home-sec-left">
            <span class="home-sec-badge" style="background: linear-gradient(135deg, #3385f0, #195cc2)">住</span>
            <h2 class="home-panel-title">精选网球公寓与酒店</h2>
          </div>
          <button class="home-jump-btn sm" @click="openNewPage(5)">全部住宿 →</button>
        </div>

        <div class="home-mini-list">
          <div
            v-for="hotel in hotHotels"
            :key="hotel.id"
            class="home-mini-item"
            @click="openHotelDetail(hotel.id)"
          >
            <img :src="hotel.photo" :alt="hotel.name" class="home-mini-thumb" />
            <div class="home-mini-body">
              <div class="flex-between">
                <strong class="home-mini-name">{{ hotel.name }}</strong>
                <span class="rating-pill">★ {{ hotel.rating }}</span>
              </div>
              <div class="home-mini-desc">{{ hotel.distanceToCourt }} · 共 {{ hotel.rooms.length }} 种房型</div>
              <div class="flex-between" style="margin-top: 4px">
                <span class="tag blue">{{ hotel.category === '公寓' ? '网球公寓' : hotel.category }}</span>
                <strong style="font-size: 16px; color: var(--accent)">
                  ¥{{ getLowestRoom(hotel).eventPrice }}<small style="font-size: 12.5px; font-weight: 500; color: var(--ink-3)">{{ getLowestRoom(hotel).leaseUnit }}起</small>
                </strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 04 游 · 全域网旅线路概览 -->
    <div class="home-section-block mb-24">
      <div class="home-sec-head">
        <div class="home-sec-left">
          <span class="home-sec-badge" style="background: linear-gradient(135deg, #2eb36a, #168249)">游</span>
          <h2 class="home-sec-title">全域网旅延伸线路</h2>
        </div>
        <button class="home-jump-btn" @click="openNewPage(3)">全部线路与导览 →</button>
      </div>

      <div class="grid-3">
        <div v-for="route in TOUR_ROUTES" :key="route.id" class="card home-hot-card">
          <div
            class="photo-box"
            style="height: 168px"
            @click="
              openPhoto({
                title: route.title,
                category: '京山全域网旅延伸线路',
                photo: route.photo,
                rating: route.rating,
                subtitle: `${route.badge} ｜ ${route.audio}`,
                intro: route.intro,
                openHours: route.openHours,
                priceInfo: `门票/套餐 ¥${route.price} 起`,
                address: route.address,
                lng: route.lng,
                lat: route.lat,
                tags: route.tags,
                highlights: route.highlights,
                hotItemsTitle: '🌟 线路热门打卡点',
                hotItems: route.hotItems,
                reviews: route.detailedReviews,
              })
            "
          >
            <img :src="route.photo" :alt="route.title" />
            <span class="badge-tl">{{ route.scope }} · {{ route.duration }}</span>
          </div>
          <div class="card-pad">
            <strong style="font-size: 16.5px; display: block; margin-bottom: 14px">{{ route.title }}</strong>
            <div class="flex-between">
              <span class="price" style="font-size: 20px">¥{{ route.price }}<small>/人起</small></span>
              <div class="flex-row" style="gap: 8px">
                <button
                  class="btn-ghost"
                  @click="openActionModal({ type: 'audio', spotName: route.title, duration: route.duration, script: route.script, photo: route.photo })"
                >
                  🎧 导览
                </button>
                <button class="btn-primary" @click="openNewPage(3)">详情 →</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 05 行 · 购 · 娱 · 训 四大板块热门速览 -->
    <div class="home-section-block mb-24">
      <div class="home-sec-head">
        <div class="home-sec-left">
          <span class="home-sec-badge" style="background: linear-gradient(135deg, #0d7a58, #085940)">全</span>
          <h2 class="home-sec-title">行 · 购 · 娱 · 训 核心业务概览</h2>
        </div>
      </div>

      <div class="grid-4">
        <!-- 行 · 出行服务 -->
        <div class="card card-pad home-quad-card">
          <div class="flex-between mb-10">
            <span class="tag blue">🚦 行 · 出行</span>
          </div>
          <strong style="font-size: 16.5px; display: block; margin-bottom: 8px">车位充电 & 限行指引</strong>
          <div class="home-quad-alert">温泉大道 07:30–19:00 临时封闭</div>
          <div class="home-quad-list">
            <div v-for="lot in state.parkingLots" :key="lot.id" class="home-quad-row">
              <span>{{ lot.isCharger ? '⚡' : '🅿️' }} {{ lot.name }}</span>
              <strong :style="{ color: lot.isCharger ? 'var(--blue)' : 'var(--primary)' }">
                {{ lot.isCharger ? '闲' : '剩' }}{{ lot.remain }}
              </strong>
            </div>
          </div>
          <button class="home-quad-cta" @click="openNewPage(6)">进入出行专区 →</button>
        </div>

        <!-- 购 · 特色商品 -->
        <div class="card card-pad home-quad-card">
          <div class="flex-between mb-10">
            <span class="tag gold">🛍️ 购 · 好物</span>
          </div>
          <strong style="font-size: 16.5px; display: block; margin-bottom: 10px">京山农特与网球文创</strong>
          <div class="home-quad-products">
            <div
              v-for="prod in hotProducts"
              :key="prod.id"
              class="home-quad-prod"
              @click="openProductDetail(prod.id)"
            >
              <img :src="prod.photo" :alt="prod.name" />
              <div style="min-width: 0; flex: 1">
                <div class="home-quad-prod-name">{{ prod.name }}</div>
                <div class="flex-between" style="margin-top: 4px">
                  <strong style="font-size: 14.5px; color: var(--accent)">¥{{ prod.memberPrice }}</strong>
                  <span style="font-size: 12.5px; color: var(--ink-3)">已售{{ prod.sold }}</span>
                </div>
              </div>
            </div>
          </div>
          <button class="home-quad-cta" @click="openNewPage(7)">进入好物商城 →</button>
        </div>

        <!-- 娱 · 休闲娱乐 -->
        <div class="card card-pad home-quad-card">
          <div class="flex-between mb-10">
            <span class="tag purple">♨️ 娱 · 休闲</span>
          </div>
          <strong style="font-size: 16.5px; display: block; margin-bottom: 10px">温泉康养 & 影城选座</strong>
          <div class="home-quad-products">
            <div
              v-for="ent in hotEntertainments"
              :key="ent.id"
              class="home-quad-prod"
              @click="openEntDetail(ent)"
            >
              <img :src="ent.photo" :alt="ent.name" />
              <div style="min-width: 0; flex: 1">
                <div class="home-quad-prod-name">{{ ent.name }}</div>
                <div class="flex-between" style="margin-top: 4px">
                  <strong style="font-size: 13.5px; color: var(--purple)">{{ ent.price }}</strong>
                  <span style="font-size: 12.5px; color: var(--ink-3)">★ {{ ent.rating }}</span>
                </div>
              </div>
            </div>
          </div>
          <button class="home-quad-cta" @click="openNewPage(8)">进入娱乐专区 →</button>
        </div>

        <!-- 训 · 培训研学 -->
        <div class="card card-pad home-quad-card">
          <div class="flex-between mb-10">
            <span class="tag green">🎓 训 · 研学</span>
            <span style="font-size: 13px; color: var(--primary); font-weight: 800">{{ state.abilityLevel }}</span>
          </div>
          <strong style="font-size: 16.5px; display: block; margin-bottom: 8px">湖北省网球学校 & 评测</strong>
          <div style="font-size: 13.5px; color: var(--ink-2); line-height: 1.7; margin-bottom: 10px">
            • 省网校招生与冬夏令营<br />
            • 五维复测晋升认证<br />
            • 运动康复绿色通道
          </div>
          <button class="home-quad-cta" @click="openNewPage(9)">进入培训专区 →</button>
        </div>
      </div>
    </div>

    <!-- 06 互动反馈 / 小程序互通 / 个人中心 底栏速览 -->
    <div class="grid-3">
      <button type="button" class="home-service-card" @click="openNewPage(11)">
        <div class="flex-between">
          <div class="home-sec-left">
            <span class="home-svc-icon" style="background: linear-gradient(135deg, #0e8f67, #085f44)">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 12a8.5 8.5 0 0 1-8.5 8.5c-1.4 0-2.7-.3-3.9-.9L3 21l1.5-5.1A8.5 8.5 0 1 1 21 12z" />
              </svg>
            </span>
            <strong style="font-size: 16px">互动反馈社区</strong>
          </div>
          <span class="home-service-arrow">→</span>
        </div>
        <div class="home-service-foot" style="margin-top: 12px">进入评价打卡与信用公示</div>
      </button>

      <button type="button" class="home-service-card" @click="openNewPage(12)">
        <div class="flex-between">
          <div class="home-sec-left">
            <span class="home-svc-icon" style="background: linear-gradient(135deg, #1c6fe3, #114ba3)">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3.5" y="3.5" width="7" height="7" rx="1.6" />
                <rect x="13.5" y="3.5" width="7" height="7" rx="1.6" />
                <rect x="3.5" y="13.5" width="7" height="7" rx="1.6" />
                <path d="M14 17h6M17 14v6" />
              </svg>
            </span>
            <strong style="font-size: 16px">小程序互联互通</strong>
          </div>
          <span class="home-service-arrow">→</span>
        </div>
        <div class="home-service-foot" style="margin-top: 12px">进入全部互通服务</div>
      </button>

      <button type="button" class="home-service-card highlight" @click="openNewPage(13)">
        <div class="flex-between">
          <div class="home-sec-left">
            <span class="home-svc-icon" style="background: linear-gradient(135deg, #d89922, #a66d09)">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="8" r="4" />
                <path d="M5 20a7 7 0 0 1 14 0" />
              </svg>
            </span>
            <strong style="font-size: 16px">个人中心</strong>
          </div>
          <span class="home-service-arrow">→</span>
        </div>
        <div class="home-service-foot" style="margin-top: 12px">管理订单、积分与电子票根</div>
      </button>
    </div>
  </section>
</template>

<style scoped>
.venue-card,
.venue-card .card-pad {
  display: flex;
  flex-direction: column;
}
.venue-card .card-pad {
  flex: 1;
}
.venue-book-button {
  margin-top: auto;
  align-self: flex-end;
}

.overview-feature {
  align-items: stretch;
}
.overview-film {
  position: relative;
  min-height: 360px;
  background: #071d16;
}
.overview-film-player {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.overview-film figcaption {
  position: absolute;
  bottom: 64px;
  left: 24px;
  right: 24px;
  color: #fff;
  font-size: 23px;
  font-weight: 900;
  text-shadow: 0 1px 6px #071d16;
  pointer-events: none;
}
.event-news ul {
  list-style: none;
  margin-top: 12px;
}
.event-news li {
  border-top: 1px solid var(--line);
}
.event-news li a {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: baseline;
  gap: 16px;
  padding: 10px 0;
  text-decoration: none;
  color: var(--ink);
}
.event-news li strong {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.event-news a:hover strong,
.event-news a:focus-visible strong {
  color: var(--primary);
  text-decoration: underline;
}
.event-news time {
  white-space: nowrap;
  color: var(--ink-2);
  font-size: 13px;
}
</style>
