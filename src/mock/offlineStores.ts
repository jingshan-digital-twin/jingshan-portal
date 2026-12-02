import { visitorProfiles } from '../data/visitorProfiles'
import { resourceCategoryLabel } from '../data/resourceCatalog'
import type { LightboxPayload } from '../types/portal'

export interface OfflineStore {
  id: string
  name: string
  category: string
  area: string
  badge: string
  photo: string
  rating: number
  distanceKm: number
  address: string
  distance: string
  driveMin: string
  hours: string
  lng: number
  lat: number
  highlights: string[]
  featuredGoods: string
  benefit: string
}

const originalStores: OfflineStore[] = [
  {
    id: 'store-tennis-flagship',
    name: '国际网球中心文创旗舰店',
    category: '文创纪念',
    area: '温泉街道',
    badge: '官方旗舰 · 票根满150减30',
    photo: '/images/prod_tiedye_craft.jpg',
    rating: 4.9,
    distanceKm: 0.15,
    address: '温泉街道网球大道1号场馆东厅',
    distance: '距国际中心 150m',
    driveMin: '步行约 2 分钟',
    hours: '08:30 – 21:30',
    lng: 113.1198,
    lat: 31.0216,
    highlights: ['非遗扎染体验', '赛事限定徽章', '顺丰全国代寄'],
    featuredGoods: '京山网球非遗扎染方巾、中青赛纪念徽章套装、城市限定帆布包',
    benefit: '与线上商城同价，支持凭打球电子票根满150减30并顺丰代寄回家',
  },
  {
    id: 'store-wenfeng-qiaomi',
    name: '文峰广场京山桥米体验馆',
    category: '农特产',
    area: '新市街道',
    badge: '地理标志直营 · 免费试吃',
    photo: '/images/prod_qiaomi.jpg',
    rating: 4.8,
    distanceKm: 0.42,
    address: '新市街道文峰路22号（文峰广场东侧）',
    distance: '距文峰球场 420m',
    driveMin: '步行约 5 分钟',
    hours: '09:00 – 20:30',
    lng: 113.1142,
    lat: 31.0185,
    highlights: ['现焖桥米试吃', '真空伴手礼盒', '线上积分抵现'],
    featuredGoods: '孙桥核心产区头茬国宝桥米、手工桥米锅巴、富硒米茶礼盒',
    benefit: '支持到店品尝现焖桥米饭，满2盒免费全国包邮代寄',
  },
  {
    id: 'store-sunqiao-workshop',
    name: '孙桥镇国宝桥米非遗工坊店',
    category: '农特产',
    area: '景区产区',
    badge: '产地直发 · 农旅打卡',
    photo: '/images/goods.jpg',
    rating: 4.9,
    distanceKm: 18,
    address: '孙桥镇青树岭桥米文化园1号',
    distance: '距国际中心 18km',
    driveMin: '驾车约 22 分钟',
    hours: '08:30 – 18:00',
    lng: 113.1765,
    lat: 31.0942,
    highlights: ['古法碾米体验', '当季新米现装', '球队团购专享'],
    featuredGoods: '御膳级京山桥米礼箱、桥米酒酿、非遗手工米糕',
    benefit: '产地源头直供价格透明，支持球友团建整箱物流代发',
  },
  {
    id: 'store-lvlin-mountain',
    name: '绿林山珍葛粉花菇特产集合店',
    category: '农特产',
    area: '景区产区',
    badge: '景区认证 · 明码标价',
    photo: '/images/prod_kudzu_mushroom.jpg',
    rating: 4.8,
    distanceKm: 28,
    address: '绿林镇绿林山风景区游客中心西侧100米',
    distance: '距绿林山景区 100m',
    driveMin: '景区步行 2 分钟',
    hours: '08:30 – 18:30',
    lng: 112.9785,
    lat: 31.3411,
    highlights: ['野生葛粉冲泡', '椴木干花菇', '支持冷链代寄'],
    featuredGoods: '大洪山纯野生柴葛粉、厚肉椴木花菇、农家压榨山茶油',
    benefit: '文旅局认证零套路门店，凭网球票根享88折并免费打包代寄',
  },
  {
    id: 'store-wenfeng-nightshop',
    name: '文峰河畔网球文创夜市集合铺',
    category: '文创纪念',
    area: '新市街道',
    badge: '夜场逛买 · 营业至23:30',
    photo: '/images/night_market.jpg',
    rating: 4.8,
    distanceKm: 0.28,
    address: '新市街道文峰河滨夜市街区A区08号',
    distance: '距文峰球场 280m',
    driveMin: '步行约 3 分钟',
    hours: '17:30 – 23:30',
    lng: 113.1131,
    lat: 31.0169,
    highlights: ['夜打顺路打卡', '手作网球周边', '支持快递代寄'],
    featuredGoods: '京山网球主题冰箱贴、夜跑防晒冰袖、手工编织网球挂件',
    benefit: '打完夜场凭订场记录立减¥15，支持扫码直邮到家',
  },
]


export const OFFLINE_STORES = visitorProfiles(
  originalStores, ['0206', '0207'],
  row => originalStores[/米|农|茶|食/.test(row.name) ? 1 : 0]!,
  (row, store) => {
    const category = row.fields['零售品类'] || row.fields['平台业态'] || resourceCategoryLabel(row.code)
    return {
      category, area: row.region || store.area, badge: category,
      hours: row.fields['营业时间'] || row.fields['运营时间'] || store.hours,
      featuredGoods: row.description || row.fields['类型'] || store.featuredGoods,
      benefit: row.fields['合作权益'] || row.fields['权益范围'] || store.benefit,
      highlights: row.fields['合作权益'] ? [row.fields['合作权益']] : store.highlights,
    }
  },
)

export function storeDetail(store: (typeof OFFLINE_STORES)[number]): LightboxPayload {
  return {
    resourceId: store.resourceId,
    title: store.name,
    category: `线下认证门店 · ${store.category}`,
    photo: store.photo,
    rating: store.rating,
    subtitle: `${store.badge} ｜ ${store.distance}`,
    intro: `主打好物：${store.featuredGoods}。${store.benefit}。`,
    openHours: store.hours,
    priceInfo: store.badge,
    distance: store.distance,
    driveMin: store.driveMin,
    address: store.address,
    lng: store.hasLocation === false ? undefined : store.lng,
    lat: store.hasLocation === false ? undefined : store.lat,
    actionKind: 'store',
    tags: store.highlights,
    highlights: [store.benefit, `主打商品：${store.featuredGoods}`],
    reviews: [],
  }
}
