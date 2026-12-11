import { resourceCatalog, resourceCategoryLabel } from '../data/resourceCatalog'
import { registeredVenueGroups } from '../data/sportResources'
import { restaurantCatalog } from '../data/restaurantCatalog'
import { MAP_ICONS } from '../components/portalMap'
import type { CourtVenue, RadiusOption } from '../types/portal'

const POI_CATEGORIES = [
  { value: '全部', label: '全部业态', icon: '' },
  { value: '球场', label: '球场', icon: MAP_ICONS.court },
  { value: '美食', label: '美食', icon: MAP_ICONS.food },
  { value: '住宿', label: '住宿', icon: MAP_ICONS.hotel },
  { value: '景区', label: '景区', icon: MAP_ICONS.scenic },
  { value: '娱乐', label: '娱乐', icon: MAP_ICONS.entertainment },
  { value: '停车场', label: '停车场', icon: MAP_ICONS.parking },
  { value: '亲子', label: '亲子', icon: MAP_ICONS.family },
  { value: '网球服务', label: '网球服务', icon: MAP_ICONS.equipment },
  { value: '商户', label: '商户', icon: MAP_ICONS.shop },
  { value: '便民', label: '便民', icon: MAP_ICONS.serviceDesk },
] as const

export type MapPoiCategory = (typeof POI_CATEGORIES)[number]['value']
export const VENUE_POI_FILTERS = POI_CATEGORIES.filter(({ value }) =>
  value !== '网球服务' && value !== '商户' && value !== '便民',
)

export interface MapPoi {
  name: string
  label?: string
  category: Exclude<MapPoiCategory, '全部'>
  lat: number
  lng: number
  photo?: string
  badgeIcon: string
  resourceId?: string
  registeredVenueId?: string
  restaurantId?: string
  exampleLocation?: boolean
  hotelId?: string
  isCinema?: boolean
  starLevel?: 3 | 4 | 5
  rating?: number
  priceOrMeta: string
  tag?: string
  address: string
  desc: string
}

export interface RankedMapPoi extends MapPoi {
  distanceMeters: number
  distanceText: string
}

type ParkingPoi = Pick<RankedMapPoi, 'name' | 'address' | 'lat' | 'lng' | 'badgeIcon' | 'distanceText' | 'distanceMeters' | 'priceOrMeta'> & {
  category: '停车场'
  parkingId: string
}
export type NearbyPoi = RankedMapPoi | ParkingPoi

export function nearbyPoiSummary(poi: NearbyPoi) {
  if ('parkingId' in poi) return poi.priceOrMeta
  const score = poi.starLevel !== undefined && poi.rating !== undefined
    ? `${poi.starLevel}星 · ${poi.rating.toFixed(1)}分`
    : poi.priceOrMeta
  return [score, poi.priceOrMeta !== score ? poi.priceOrMeta : ''].filter(Boolean).join(' · ')
}

export function nearbyPoiKey(poi: NearbyPoi): string {
  return ('resourceId' in poi && poi.resourceId) || ('registeredVenueId' in poi && poi.registeredVenueId) || ('restaurantId' in poi && poi.restaurantId) || poi.name
}

export function radiusOptionToMeters(radius?: RadiusOption): number {
  if (radius === '500m') return 500
  if (radius === '2公里') return 2000
  if (radius === '3公里') return 3000
  if (radius === '5公里') return 5000
  return 1000
}

export function haversineMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return Math.round(6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)))
}

export function formatDistanceMeters(meters: number): string {
  if (meters < 1000) return `${Math.max(50, Math.round(meters / 10) * 10)}m`
  return `${(meters / 1000).toFixed(1)}km`
}

// 这些旧版周边点位有独立地址，保留在来源地图中。
const originalFoodPois: MapPoi[] = [
  {
    name: '桥米公馆（非遗鄂菜）',
    category: '美食',
    lat: 31.0238,
    lng: 113.1152,
    badgeIcon: MAP_ICONS.food,
    starLevel: 5,
    rating: 5.0,
    priceOrMeta: '人均¥78',
    tag: '票根85折',
    address: '温泉街道京山大道116号',
    desc: '京山非遗鄂菜旗舰店，招牌国宝桥米锅巴与粉藕排骨汤。',
  },
  {
    name: '文峰河畔夜市烧烤街',
    photo: '/images/night_market.jpg',
    category: '美食',
    lat: 31.0156,
    lng: 113.1155,
    badgeIcon: MAP_ICONS.food,
    starLevel: 5,
    rating: 4.9,
    priceOrMeta: '人均¥55',
    tag: '票根赠米茶',
    address: '新市街道文峰公园南侧河畔',
    desc: '68家夜宵摊位集聚，炭火烧烤、小龙虾与手工京山米茶。',
  },
  {
    name: '惠亭湖野生鱼庄',
    category: '美食',
    lat: 31.0232,
    lng: 113.0885,
    badgeIcon: MAP_ICONS.food,
    starLevel: 5,
    rating: 4.9,
    priceOrMeta: '人均¥82',
    tag: '鲜鱼现烹',
    address: '新市街道惠亭湖东岸美食路9号',
    desc: '惠亭湖现捕胖头鱼与刁子鱼，临湖景观包厢。',
  },
  {
    name: '永兴土灶农家小院',
    category: '美食',
    lat: 31.0138,
    lng: 113.1656,
    badgeIcon: MAP_ICONS.food,
    starLevel: 5,
    rating: 4.9,
    priceOrMeta: '人均¥58',
    tag: '柴火土鸡',
    address: '永兴街道轻机大道东段82号',
    desc: '农家柴火土鸡与时令鲜蔬，球友赛后聚餐优选。',
  },
  {
    name: '京山桥米非遗体验餐厅',
    photo: '/images/prod_qiaomi.jpg',
    category: '美食',
    lat: 31.0072,
    lng: 113.1392,
    badgeIcon: MAP_ICONS.food,
    starLevel: 5,
    rating: 4.8,
    priceOrMeta: '人均¥68',
    tag: '联盟商户',
    address: '温泉街道轻机大道中段36号',
    desc: '主打京山桥米主题宴与低脂运动餐，免费停车。',
  },
  {
    name: '新市老字号桥米馆',
    category: '美食',
    lat: 31.0198,
    lng: 113.1168,
    badgeIcon: MAP_ICONS.food,
    starLevel: 4,
    rating: 4.8,
    priceOrMeta: '人均¥48',
    tag: '本地口碑',
    address: '新市街道文峰路42号',
    desc: '三十年本地老店，现煲藕汤与桥米饭。',
  },
  {
    name: '温泉土菜坊',
    category: '美食',
    lat: 31.0226,
    lng: 113.1282,
    badgeIcon: MAP_ICONS.food,
    starLevel: 4,
    rating: 4.8,
    priceOrMeta: '人均¥62',
    tag: '票根85折',
    address: '温泉街道网球大道22号',
    desc: '现炖土鸡汤与农家小炒，距训练基地步行可达。',
  },
  {
    name: '京源中心运动员餐厅',
    category: '美食',
    lat: 31.0195,
    lng: 113.1228,
    badgeIcon: MAP_ICONS.food,
    starLevel: 4,
    rating: 4.7,
    priceOrMeta: '人均¥45',
    tag: '低脂轻食',
    address: '温泉街道网球大道3号',
    desc: '赛间营养简餐、能量沙拉与高蛋白轻食补给。',
  },
  {
    name: '京源大道私房鄂菜',
    category: '美食',
    lat: 31.0182,
    lng: 113.1068,
    badgeIcon: MAP_ICONS.food,
    starLevel: 4,
    rating: 4.7,
    priceOrMeta: '人均¥52',
    address: '新市街道京源大道108号',
    desc: '本地家常现炒鄂菜，出餐快性价比高。',
  },
  {
    name: '轻机大道桥米私厨',
    category: '美食',
    lat: 31.0085,
    lng: 113.1582,
    badgeIcon: MAP_ICONS.food,
    starLevel: 4,
    rating: 4.7,
    priceOrMeta: '人均¥54',
    address: '永兴街道轻机大道东段52号',
    desc: '现炒荆楚风味与桥米焖饭，距永兴球馆350m。',
  },
]

// 京山全域球场周边业态（美食 / 住宿 / 景区 / 娱乐 / 亲子），按点位坐标筛选 1km / 3km / 5km 服务圈内
const foodPois: MapPoi[] = [
  ...restaurantCatalog.flatMap((r): MapPoi[] => {
    if (r.latitude === null || r.longitude === null) return []
    return [{
      restaurantId: r.id,
      exampleLocation: r.fieldSources.latitude === 'example',
      name: r.name,
      category: '美食',
      lat: r.latitude,
      lng: r.longitude,
      photo: r.image ?? undefined,
      badgeIcon: MAP_ICONS.food,
      rating: r.rating,
      priceOrMeta: `评分 ${r.rating} · 人均 ¥${r.avg}`,
      address: r.address,
      desc: r.description || r.category,
    }]
  }),
  ...originalFoodPois.filter(poi => !restaurantCatalog.some(shop =>
    shop.name === poi.name && shop.address === poi.address && shop.latitude !== null && shop.longitude !== null,
  )).map(poi => ({ ...poi, exampleLocation: true })),
]

const otherExamplePois: MapPoi[] = [
  // ===== 住宿 =====
  {
    name: '天沐温泉度假酒店',
    photo: '/images/hotspring.jpg',
    category: '住宿',
    lat: 31.0318,
    lng: 113.1422,
    badgeIcon: MAP_ICONS.hotel,
    hotelId: 'hotel-hotspring',
    starLevel: 5,
    rating: 5.0,
    priceOrMeta: '¥468起',
    tag: '含私汤门票',
    address: '温泉街道天沐温泉度假大道1号',
    desc: '园林式温泉度假酒店，入住畅泡天然富锶偏硅酸温泉。',
  },
  {
    name: '文峰花园酒店',
    category: '住宿',
    lat: 31.0246,
    lng: 113.1146,
    badgeIcon: MAP_ICONS.hotel,
    hotelId: 'hotel-wenfeng',
    starLevel: 5,
    rating: 4.9,
    priceOrMeta: '¥318起',
    tag: '赛事合作',
    address: '温泉街道京山大道128号',
    desc: '赛事合作五星标准酒店，凭票根85折含运动早餐。',
  },
  {
    name: '惠亭湖畔精品酒店',
    category: '住宿',
    lat: 31.0154,
    lng: 113.1088,
    badgeIcon: MAP_ICONS.hotel,
    hotelId: 'hotel-lake',
    starLevel: 5,
    rating: 4.9,
    priceOrMeta: '¥355起',
    tag: '票根85折',
    address: '新市街道文峰西路88号',
    desc: '一线河景露台房型，距文峰球场步行5分钟。',
  },
  {
    name: '京源温泉私汤民宿',
    photo: '/images/hotspring.jpg',
    category: '住宿',
    lat: 31.0268,
    lng: 113.1286,
    badgeIcon: MAP_ICONS.hotel,
    hotelId: 'hotel-hotspring',
    starLevel: 5,
    rating: 4.9,
    priceOrMeta: '¥428起',
    tag: '私汤入户',
    address: '温泉街道温泉东路18号',
    desc: '独栋私汤庭院，赛后泡泉放松肌肉优选。',
  },
  {
    name: '京山网球运动酒店',
    photo: '/images/illustrations/twin-room.webp',
    category: '住宿',
    lat: 31.0188,
    lng: 113.1188,
    badgeIcon: MAP_ICONS.hotel,
    hotelId: 'hotel-sport',
    starLevel: 4,
    rating: 4.8,
    priceOrMeta: '¥268起',
    tag: '免费穿线',
    address: '温泉街道网球大道8号',
    desc: '球友主题运动酒店，提供冰袋与球拍穿线服务。',
  },
  {
    name: '京山国际网球公寓',
    category: '住宿',
    lat: 31.0258,
    lng: 113.1218,
    badgeIcon: MAP_ICONS.hotel,
    hotelId: 'hotel-apt-1',
    starLevel: 4,
    rating: 4.8,
    priceOrMeta: '¥168起',
    tag: '短长租皆宜',
    address: '温泉街道网球大道18号',
    desc: '精装拎包入住，含厨房洗衣机，陪读集训首选。',
  },
  {
    name: '王府·君赞酒店',
    category: '住宿',
    lat: 31.0235,
    lng: 113.1095,
    badgeIcon: MAP_ICONS.hotel,
    starLevel: 4,
    rating: 4.8,
    priceOrMeta: '¥258起',
    tag: '含双早',
    address: '新市街道京源大道162号',
    desc: '城区品质商务酒店，免费停车近老年大学球场。',
  },
  {
    name: '丽枫酒店（汽车中心店）',
    category: '住宿',
    lat: 31.0145,
    lng: 113.1578,
    badgeIcon: MAP_ICONS.hotel,
    starLevel: 4,
    rating: 4.8,
    priceOrMeta: '¥182起',
    tag: '免费停车',
    address: '永兴街道轻机大道东段40号',
    desc: '距永兴球馆500m，舒适商务房型。',
  },
  {
    name: '锦江IU酒店（文峰店）',
    category: '住宿',
    lat: 31.0218,
    lng: 113.1078,
    badgeIcon: MAP_ICONS.hotel,
    starLevel: 3,
    rating: 4.6,
    priceOrMeta: '¥132起',
    address: '新市街道文峰路6号',
    desc: '高性价比连锁酒店，步行可达文峰球场与夜市。',
  },

  // ===== 景区 =====
  {
    name: '天沐温泉生态度假区',
    photo: '/images/hotspring.jpg',
    category: '景区',
    lat: 31.0312,
    lng: 113.1415,
    badgeIcon: MAP_ICONS.scenic,
    starLevel: 5,
    rating: 5.0,
    priceOrMeta: '票根价¥128',
    tag: '4A温泉景区',
    address: '温泉街道天沐温泉度假大道1号',
    desc: '40余座天然园林矿物质汤池，打球+泡泉招牌组合。',
  },
  {
    name: '惠亭湖国家湿地公园',
    photo: '/images/illustrations/wetland.webp',
    category: '景区',
    lat: 31.0245,
    lng: 113.0895,
    badgeIcon: MAP_ICONS.scenic,
    starLevel: 5,
    rating: 4.9,
    priceOrMeta: '免费开放',
    tag: '国家湿地',
    address: '新市街道惠亭湖湿地公园东门',
    desc: '千亩水面与杉林栈道，赛后环湖漫步吸氧。',
  },
  {
    name: '京山网球文化展示馆',
    photo: '/images/tournament_1.jpg',
    category: '景区',
    lat: 31.0232,
    lng: 113.1208,
    badgeIcon: MAP_ICONS.scenic,
    starLevel: 5,
    rating: 4.9,
    priceOrMeta: '免费预约',
    tag: '网球地标',
    address: '温泉街道网球大道2号',
    desc: '沉浸式了解中国网球之乡发展史与历届赛事荣光。',
  },
  {
    name: '文峰公园滨水生态绿道',
    category: '景区',
    lat: 31.0172,
    lng: 113.1112,
    badgeIcon: MAP_ICONS.scenic,
    starLevel: 4,
    rating: 4.8,
    priceOrMeta: '免费入园',
    tag: '城市氧吧',
    address: '新市街道文峰路18号文峰公园',
    desc: '环湖亲水步道与观景亭台，紧邻文峰公园球场。',
  },
  {
    name: '文峰山森林公园观景台',
    photo: '/images/illustrations/forest.webp',
    category: '景区',
    lat: 31.0018,
    lng: 113.1052,
    badgeIcon: MAP_ICONS.scenic,
    starLevel: 4,
    rating: 4.8,
    priceOrMeta: '免费入园',
    tag: '登高揽胜',
    address: '新市街道文峰山森林步道入口',
    desc: '登顶俯瞰京山城区与温泉新区全景。',
  },
  {
    name: '永兴河滨湿地公园',
    category: '景区',
    lat: 31.0092,
    lng: 113.1665,
    badgeIcon: MAP_ICONS.scenic,
    starLevel: 4,
    rating: 4.8,
    priceOrMeta: '免费入园',
    address: '永兴街道河滨生态绿道东入口',
    desc: '河岸林荫慢跑道与观景木栈道。',
  },

  // ===== 娱乐 =====
  {
    name: '京山国际影城（IMAX厅）',
    photo: '/images/illustrations/cinema.webp',
    category: '娱乐',
    lat: 31.0202,
    lng: 113.1082,
    badgeIcon: MAP_ICONS.entertainment,
    isCinema: true,
    starLevel: 5,
    rating: 4.9,
    priceOrMeta: '影票¥32起',
    tag: '在线选座',
    address: '新市街道中百广场4楼',
    desc: 'IMAX激光巨幕与杜比厅，支持在线实时选座购票。',
  },
  {
    name: '天沐温泉康养SPA馆',
    photo: '/images/hotspring.jpg',
    category: '娱乐',
    lat: 31.0298,
    lng: 113.1392,
    badgeIcon: MAP_ICONS.entertainment,
    starLevel: 5,
    rating: 4.9,
    priceOrMeta: '¥198/次',
    tag: '赛后理疗',
    address: '温泉街道天沐康养中心二楼',
    desc: '筋膜舒缓SPA与汗蒸休憩区，快速消除打球疲劳。',
  },
  {
    name: '温泉球友运动休闲SPA',
    photo: '/images/hotspring.jpg',
    category: '娱乐',
    lat: 31.0208,
    lng: 113.1246,
    badgeIcon: MAP_ICONS.entertainment,
    starLevel: 5,
    rating: 4.8,
    priceOrMeta: '¥138/次',
    tag: '运动恢复',
    address: '温泉街道网球大道12号',
    desc: '运动拉伸放松、茶歇与赛事直播观赛厅。',
  },
  {
    name: '文峰星光量贩KTV旗舰店',
    photo: '/images/illustrations/karaoke.webp',
    category: '娱乐',
    lat: 31.0196,
    lng: 113.1112,
    badgeIcon: MAP_ICONS.entertainment,
    starLevel: 4,
    rating: 4.8,
    priceOrMeta: '¥98/3h',
    tag: '票根赠果盘',
    address: '新市街道文峰广场3楼',
    desc: 'JBL环绕音响与主题聚会包厢，夜场球友聚会欢唱。',
  },
  {
    name: '惠亭湖畔中医理疗足浴馆',
    photo: '/images/illustrations/footbath.webp',
    category: '娱乐',
    lat: 31.0218,
    lng: 113.0772,
    badgeIcon: MAP_ICONS.entertainment,
    starLevel: 4,
    rating: 4.7,
    priceOrMeta: '¥118/次',
    address: '新市街道惠亭湖西路12号',
    desc: '运动推拿、中药足浴与艾灸理疗。',
  },
  {
    name: '永兴星光台球影咖俱乐部',
    category: '娱乐',
    lat: 31.0132,
    lng: 113.1596,
    badgeIcon: MAP_ICONS.entertainment,
    starLevel: 4,
    rating: 4.7,
    priceOrMeta: '¥48/h',
    address: '永兴街道轻机大道商业广场2楼',
    desc: '星牌台球桌与私享影音包间，夜间营业至02:00。',
  },

  // ===== 亲子 =====
  {
    name: '省网校亲子网球体验区',
    category: '亲子',
    lat: 31.0248,
    lng: 113.1216,
    badgeIcon: MAP_ICONS.family,
    starLevel: 5,
    rating: 4.9,
    priceOrMeta: '亲子¥58',
    tag: '儿童短式网球',
    address: '温泉街道网球大道16号东侧',
    desc: '低气压海绵球趣味闯关，4-12岁萌娃零门槛体验网球。',
  },
  {
    name: '永兴亲子运动休闲驿站',
    category: '亲子',
    lat: 31.0118,
    lng: 113.1652,
    badgeIcon: MAP_ICONS.family,
    starLevel: 5,
    rating: 4.9,
    priceOrMeta: '亲子¥68',
    tag: '无动力+萌宠',
    address: '永兴街道轻机大道东延伸段66号',
    desc: '彩虹滑道、迷你网球启蒙区与萌宠投喂园。',
  },
  {
    name: '京山童趣网球主题亲子园',
    photo: '/images/illustrations/playground.webp',
    category: '亲子',
    lat: 31.0252,
    lng: 113.0928,
    badgeIcon: MAP_ICONS.family,
    starLevel: 5,
    rating: 4.9,
    priceOrMeta: '亲子¥88',
    tag: '家长咖啡吧',
    address: '新市街道惠亭湖东路18号',
    desc: '儿童迷你球场、蹦床沙池与网球主题手工课。',
  },
  {
    name: '文峰公园亲子无动力乐园',
    photo: '/images/scenic.jpg',
    category: '亲子',
    lat: 31.0168,
    lng: 113.1138,
    badgeIcon: MAP_ICONS.family,
    starLevel: 4,
    rating: 4.8,
    priceOrMeta: '免费开放',
    tag: '距球场200m',
    address: '新市街道文峰公园东区草坪',
    desc: '滑梯攀爬架与沙池草坪，大人打球孩子撒欢。',
  },
  {
    name: '温泉生态萌宠奇趣牧场',
    photo: '/images/scenic.jpg',
    category: '亲子',
    lat: 31.0382,
    lng: 113.1355,
    badgeIcon: MAP_ICONS.family,
    starLevel: 4,
    rating: 4.8,
    priceOrMeta: '亲子¥55',
    tag: '羊驼梅花鹿',
    address: '温泉街道生态农旅大道9号',
    desc: '羊驼、梅花鹿亲密投喂与田园小火车。',
  },
  {
    name: '市民文化中心亲子绘本馆',
    category: '亲子',
    lat: 31.0226,
    lng: 113.1116,
    badgeIcon: MAP_ICONS.family,
    starLevel: 4,
    rating: 4.7,
    priceOrMeta: '免费入馆',
    address: '新市街道文化馆一楼西厅',
    desc: '恒温亲子阅读空间与周末绘本故事会。',
  },
]

const resourcePoiCategory: Partial<Record<string, MapPoi['category']>> = {
  '0106': '网球服务', '0107': '网球服务', '0202': '住宿', '0203': '住宿', '0204': '住宿',
  '0205': '美食', '0206': '商户', '0207': '商户', '0301': '景区', '0302': '景区',
  '0303': '娱乐', '0304': '景区', '0305': '亲子', '0306': '娱乐', '0307': '景区',
  '0308': '便民', '0401': '便民', '0403': '便民', '0405': '停车场', '0406': '便民',
  '0501': '便民', '0502': '便民', '0503': '便民', '0504': '便民', '0605': '便民',
}

const registeredPois = resourceCatalog.flatMap((r): MapPoi[] => {
  const category = resourcePoiCategory[r.code]
  if (!category || r.latitude === null || r.longitude === null) return []
  const label = resourceCategoryLabel(r.code)
  return [{
    resourceId: r.id, name: r.name, address: r.address, category,
    lat: r.latitude, lng: r.longitude, photo: r.image ?? undefined,
    badgeIcon: POI_CATEGORIES.find(item => item.value === category)?.icon || MAP_ICONS.serviceDesk,
    desc: r.description, priceOrMeta: label,
  }]
})

const registeredVenuePois = registeredVenueGroups().flatMap((venue): MapPoi[] => {
  if (venue.latitude === null || venue.longitude === null) return []
  return [{
    registeredVenueId: venue.id, name: venue.name, address: venue.address, category: '球场',
    lat: venue.latitude, lng: venue.longitude, photo: venue.photos[0], badgeIcon: MAP_ICONS.court,
    desc: venue.region, priceOrMeta: venue.courts.length + ' 片球场',
  }]
})

// 湖北省网球学校旁·中农储商业综合体网球关联业态集聚点位（紧邻京山网球驿站、美豪酒店、万达美华与京山国际网球中心）
const schoolClusterPois: MapPoi[] = [
  {
    name: '中农储·网球主题咖啡店（球友社交空间）',
    category: '美食',
    lat: 30.99495,
    lng: 113.13615,
    photo: '/images/school/tennis-coffee-space.jpg',
    badgeIcon: MAP_ICONS.coffee,
    starLevel: 5,
    rating: 5.0,
    priceOrMeta: '网球主题咖啡 · 球友线下社交空间',
    tag: '陪读家长主理',
    address: '京山市温泉街道文峰大道中农储·华中农博汇商业综合体1楼（湖北省网球学校对面）',
    desc: '由网球学校陪读家长看中中农储商业综合体网球关联业态集聚地段开设的网球主题咖啡店。毗邻网球主题酒店、网球装备店与餐饮夜市，主打网球特调咖啡、观赛沙龙与约球拼场公告墙——一边陪着孩子追逐网球梦想，一边用一杯咖啡，联结起全国各地奔赴热爱的球友。',
  },
  {
    name: '辰光网球装备店（中农储旗舰店）',
    category: '网球服务',
    lat: 30.99472,
    lng: 113.13535,
    photo: '/images/prod_lining_racket.jpg',
    badgeIcon: MAP_ICONS.equipment,
    starLevel: 5,
    rating: 4.9,
    priceOrMeta: '球拍选配 · 专业穿线 · 装备补给',
    tag: '官方授权门店',
    address: '京山市温泉街道温泉路中农储·华中农博汇沿街商铺（距网球学校步行约4分钟）',
    desc: '京山本土专业网球装备授权服务门店，提供青少年及成人球拍正品选配、专业电子穿线定制、磅数调试、手胶球鞋及赛事全套装备一站式补给。',
  },
  {
    name: '中农储·网球小镇餐饮夜市',
    category: '美食',
    lat: 30.99448,
    lng: 113.13582,
    photo: '/images/night_market.jpg',
    badgeIcon: MAP_ICONS.food,
    starLevel: 5,
    rating: 4.9,
    priceOrMeta: '人均¥48 · 17:30-23:30',
    tag: '网球主题烟火夜市',
    address: '京山市温泉街道温泉路中农储·华中农博汇外广场及沿河街区',
    desc: '中农储商业综合体特色餐饮夜市，集结京山桥米小吃、炭火烧烤、小龙虾与精酿茶饮，是白天练球观赛、夜晚球友聚餐打卡的烟火街区。',
  },
]

const locatedRecords = [...schoolClusterPois, ...registeredPois, ...registeredVenuePois, ...foodPois]
const registeredPremises = new Set(locatedRecords.filter(r => !r.exampleLocation && r.address)
  .map(r => r.name.trim() + '|' + r.address.trim()))
export const NEARBY_BUSINESS_POIS: MapPoi[] = [
  ...locatedRecords,
  ...otherExamplePois.filter(r => !r.address || !registeredPremises.has(r.name.trim() + '|' + r.address.trim()))
    .map(r => ({ ...r, exampleLocation: true })),
]

// 保留按场馆查询的兼容映射（返回全域点位，具体范围由实时地理距离过滤）
export const VENUE_POIS: Record<string, MapPoi[]> = {
  'venue-international': NEARBY_BUSINESS_POIS,
  'venue-training-base': NEARBY_BUSINESS_POIS,
  'venue-wenfeng': NEARBY_BUSINESS_POIS,
  'venue-senior': NEARBY_BUSINESS_POIS,
  'venue-yongxing': NEARBY_BUSINESS_POIS,
}

export function getVenuePois(_venueId: string): MapPoi[] {
  return NEARBY_BUSINESS_POIS
}

export function findVenuePoi(name: string): MapPoi | undefined {
  return NEARBY_BUSINESS_POIS.find(entry => !entry.restaurantId && entry.name === name) ??
    NEARBY_BUSINESS_POIS.find(entry => entry.name === name)
}

export const VENUE_POI_SORT_OPTIONS = ['综合推荐', '评分最高', '距离最近'] as const
export type VenuePoiSort = (typeof VENUE_POI_SORT_OPTIONS)[number]

export function getRankedVenuePois(
  venue: (Pick<CourtVenue, 'lat' | 'lng'> & { name?: string }) | null | undefined,
  radius: RadiusOption,
  category: MapPoiCategory = '全部',
  sort: VenuePoiSort = '综合推荐',
): RankedMapPoi[] {
  if (!venue) return []
  const maxMeters = radiusOptionToMeters(radius)
  const originName = venue.name?.split('（')[0]
  return NEARBY_BUSINESS_POIS
    .filter(poi => poi.name !== venue.name && poi.name !== originName)
    .map((poi) => {
      const distanceMeters = haversineMeters(venue.lat, venue.lng, poi.lat, poi.lng)
      return {
        ...poi,
        distanceMeters,
        distanceText: formatDistanceMeters(distanceMeters),
      }
    })
    .filter((poi) => poi.distanceMeters <= maxMeters && (category === '全部' || poi.category === category))
    .sort((a, b) => {
      const stars = (b.starLevel ?? 0) - (a.starLevel ?? 0)
      const rating = (b.rating ?? 0) - (a.rating ?? 0)
      const distance = a.distanceMeters - b.distanceMeters
      if (sort === '距离最近') return distance || stars || rating
      if (sort === '评分最高') return rating || stars || distance
      return stars || rating || distance
    })
}


export function getNearbyServicePois(
  origin: Pick<CourtVenue, 'lat' | 'lng' | 'name'>,
  radius: RadiusOption,
  category: MapPoiCategory,
  parkingLots: readonly { id: string; name: string; address: string; lat: number; lng: number; remain: number; total: number; isCharger?: boolean }[],
): NearbyPoi[] {
  const businesses = getRankedVenuePois(origin, radius, category)
  if (category !== '全部' && category !== '停车场') return businesses
  const parking = parkingLots.filter(lot => !lot.isCharger).map(lot => {
    const distanceMeters = haversineMeters(origin.lat, origin.lng, lot.lat, lot.lng)
    return {
      name: lot.name, address: lot.address, lat: lot.lat, lng: lot.lng,
      parkingId: lot.id, category: '停车场' as const, badgeIcon: MAP_ICONS.parking,
      distanceMeters, distanceText: formatDistanceMeters(distanceMeters),
      priceOrMeta: `剩余 ${lot.remain} / ${lot.total} 个车位`,
    }
  }).filter(lot => lot.distanceMeters <= radiusOptionToMeters(radius))
    .sort((a, b) => a.distanceMeters - b.distanceMeters)
  return [...businesses, ...parking]
}
