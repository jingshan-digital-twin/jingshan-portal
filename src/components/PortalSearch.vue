<script setup lang="ts">
import { computed, ref } from 'vue'
import { HOTEL_PROFILES, PRODUCT_CATALOG } from '../mock/details'
import { restaurantCatalog } from '../data/restaurantCatalog'
import { resourceCatalog, resourceCategoryLabel } from '../data/resourceCatalog'
import { courtVenueId, isRegisteredCourtCode, registeredVenueGroups } from '../data/sportResources'
import { TOUR_SPOTS } from '../mock/tourData'
import { getOpenTournamentOptions } from '../mock/tournamentRegistration'
import { PORTAL_TOURNAMENTS } from '../mock/tournamentsData'
import { usePortalStore } from '../store/usePortalStore'
import type { ModuleId } from '../types/portal'

const portal = usePortalStore()
const dialog = ref<HTMLDialogElement>()
const query = computed({ get: () => portal.state.searchQuery, set: value => { portal.state.searchQuery = value } })
const channels: [string, ModuleId, string, string?][] = [
  ['预订球场', 2, '订场 硬地 红土 室内'], ['同城约球', 2, '球友', 'matchmaking'],
  ['赛事比分', 2, '赛况 比赛', 'scores'], ['旅游线路', 3, '游览 行程'],
  ['美食餐厅', 4, '吃饭 菜单 订座'], ['住宿', 5, '酒店 公寓 民宿 购房补贴'],
  ['交通出行', 6, '打车 公交 充电 停车 限行'], ['特色商品', 7, '商城 购物 特产'],
  ['休闲娱乐', 8, '采摘 农庄'], ['培训研学', 9, '课程 教练 网校'],
  ['点评投诉', 11, '反馈 12345'], ['网旅论坛', 12, '发帖 交流'], ['个人中心', 13, '订单 票根 积分 收藏'],
  ['赛事申报', 14, '办赛 申办 报备 竞赛规程 申办请示 材料'],
]

type SearchEntry = { id?: string; name: string; aliases?: string[]; group: string; terms: string; open: () => void }
const venues = registeredVenueGroups()
const venueIds = new Set(venues.map(courtVenueId))
const resources = resourceCatalog.filter(r => !isRegisteredCourtCode(r.code) && r.code !== '0201')
const resourceIds = new Set(resources.map(r => r.id))
function isAdditionalProfile(profile: { id: string; resourceId?: string }) {
  return !resourceIds.has(profile.resourceId ?? profile.id)
}
const catalogEvents = new Set(PORTAL_TOURNAMENTS.filter(e => !isAdditionalProfile(e)).map(e => e.id))
const entries = computed<SearchEntry[]>(() => [
  ...venues.map(v => {
    const aliases = v.courts.map(court => court.name)
    const categories = [...new Set(v.courts.map(court => resourceCategoryLabel(court.code)))]
    return {
      id: v.id, name: v.name, aliases, group: '网球场馆',
      terms: ['球馆 网球场', v.region, v.address, ...aliases, ...categories, ...Object.values(v.fields)].join(' '),
      open: () => portal.openDetailPage({ kind: 'registeredVenue', venueId: v.id }),
    }
  }),
  ...resources.map(r => ({
    id: r.id, name: r.name, group: resourceCategoryLabel(r.code),
    terms: [r.address, r.region, r.group, ...Object.values(r.fields)].join(' '),
    open: () => portal.openDetailPage({ kind: 'resource', resourceId: r.id }),
  })),
  ...channels.map(([name, id, terms, tab]) => ({
    name, group: '服务', terms, open: () => portal.switchModule(id, tab ? { tab } : undefined),
  })),
  { name: '私人陪练', group: '服务', terms: '京网陪练 网球陪练 教练 俱乐部 NTRP', open: () => portal.switchModule(9, { view: 'partners' }) },
  ...portal.state.courts.filter(v => !venueIds.has(v.id)).map(v => ({ name: v.name, group: '球场', terms: v.address + v.surfaces.join(' '), open: () => portal.openVenueDetail(v.id) })),
  ...HOTEL_PROFILES.filter(isAdditionalProfile).map(h => ({ name: h.name, group: '酒店', terms: h.address + h.category, open: () => portal.openHotelDetail(h.id) })),
  ...restaurantCatalog.map(r => ({ id: r.id, name: r.name, group: '美食', terms: [r.address, r.region, r.category, ...r.example.dishes].join(' '), open: () => portal.openDetailPage({ kind: 'restaurant', restaurantId: r.id }) })),
  ...TOUR_SPOTS.filter(isAdditionalProfile).map(s => ({ name: s.name, group: '景点', terms: s.tags.join(' '), open: () => portal.openTourSpotDetail(s) })),
  ...PRODUCT_CATALOG.filter(isAdditionalProfile).map(p => ({ name: p.name, group: '商品', terms: '', open: () => portal.openProductDetail(p.id) })),
  ...getOpenTournamentOptions(portal.state.orders).filter(({ event }) => !catalogEvents.has(event.id)).map(({ event }) => ({ name: event.name, group: '赛事', terms: '报名 ' + event.venue, open: () => portal.openTournamentRegistration(event.id) })),
  { name: '京山国际影城', group: '娱乐', terms: '电影院 排片 选座', open: portal.openCinemaDetail },
])

const results = computed(() => {
  const words = query.value.trim().toLowerCase().replace(/(酒店|球场|餐厅|民宿|赛事|景点)/g, ' $1 ').trim().split(/\s+/)
  return entries.value.filter(item => words.every(word => (item.name + ' ' + item.group + ' ' + item.terms).toLowerCase().includes(word)))
})

function search() {
  const term = query.value.trim()
  if (!term || !results.value.length) return portal.handleSearch()
  const exact = results.value.filter(item => item.name === term || item.aliases?.includes(term))
  if (exact.length === 1) return select(exact[0]!.open)
  if (!dialog.value?.open) dialog.value?.showModal()
}
defineExpose({ search })
function select(open: () => void) {
  dialog.value?.close()
  open()
}
</script>

<template>
  <dialog ref="dialog" class="portal-search-results" aria-labelledby="search-heading" @click.self="dialog?.close()">
    <div class="card-pad">
      <div class="flex-between">
        <h2 id="search-heading">搜索结果</h2>
        <button class="btn-ghost" @click="dialog?.close()">关闭</button>
      </div>
      <input v-model="query" type="search" class="f-input" aria-label="修改关键词" autofocus />
      <ul v-if="query.trim() && results.length">
        <li v-for="item in results" :key="item.group + (item.id ?? item.name)">
          <button @click="select(item.open)">{{ item.name }} <small>{{ item.group }}</small></button>
        </li>
      </ul>
      <p v-else role="status">{{ query.trim() ? '没有找到相关地点或服务，试试其他名称。' : '请输入地点或服务名称。' }}</p>
    </div>
  </dialog>
</template>

<style scoped>
.portal-search-results { margin: auto; width: min(540px, 92vw); max-height: 78vh; border: 0; border-radius: 12px; color: var(--ink); }
.portal-search-results::backdrop { background: rgb(0 25 18 / 45%); }
.portal-search-results h2 { font-size: 20px; }
.portal-search-results input { margin: 16px 0 8px; }
.portal-search-results ul { list-style: none; }
.portal-search-results li button { width: 100%; display: flex; justify-content: space-between; gap: 12px; padding: 12px 0; background: white; border: 0; border-bottom: 1px solid var(--line); text-align: left; }
.portal-search-results small { white-space: nowrap; color: var(--ink-2); }
</style>
