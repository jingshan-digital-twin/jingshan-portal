import { INITIAL_COURTS } from './data'
import { visitorProfiles } from '../data/visitorProfiles'
import { resourceCatalog } from '../data/resourceCatalog'

export type TourSpotCategory = '景区' | '乡村景点' | '网红打卡点' | '夜市消费'

export const TOUR_VISIT_SLOTS = ['上午 08:30-12:00', '下午 13:00-17:00', '夜游 17:30-22:00'] as const

export interface TourSpot {
  id: string
  hasLocation?: boolean
  category: TourSpotCategory
  name: string
  badge: string
  photo: string
  rating: number
  reviewCount: number
  duration: string
  bestTime: string
  openHours: string
  price: number
  stubPrice: number
  priceUnit: string
  distance: string
  driveMin: string
  address: string
  lng: number
  lat: number
  tags: string[]
  summary: string
  intro: string
  audioScript: string
  hotItems: { name: string; price: string; tag: string; desc: string }[]
  reviews: { user: string; origin: string; score: number; date: string; content: string }[]
}

export interface PackageStop {
  id: string
  name: string
  address: string
  lng: number
  lat: number
  photo?: string
}

export interface TourPackageItem {
  resourceId?: string
  hasLocation?: boolean
  stops: PackageStop[]
  id: string
  scope: '京山本地' | '荆门周边' | '湖北省内'
  badge: string
  title: string
  subtitle: string
  photo: string
  rating: number
  sold: number
  duration: string
  price: number
  originalPrice: number
  includes: string[]
  highlights: string[]
  address: string
  lng: number
  lat: number
}

export interface TourItineraryPlan {
  id: 'half' | 'weekend' | 'deep'
  label: string
  durationTag: string
  desc: string
  stops: {
    time: string
    spot: string
    stay: string
    tip: string
    audioScript: string
    photo: string
  }[]
}

export interface TennisBusLine {
  id: string
  code: string
  name: string
  frequency: string
  serviceHours: string
  fare: string
  stops: string[]
  startAddress: string
  lng: number
  lat: number
  highlight: string
}

export interface OutdoorTrail {
  id: string
  mode: '骑行路线' | '生态徒步'
  name: string
  distanceKm: string
  duration: string
  difficulty: string
  oxygen: string
  elevation: string
  photo: string
  startPoint: string
  address: string
  lng: number
  lat: number
  supplyStations: string
  desc: string
  audioScript: string
}

const originalSpots: TourSpot[] = [
  {
    id: 'spot-lulin',
    category: '景区',
    name: '绿林山风景区（美人谷 + 绿林寨）',
    badge: '🏔️ 国家4A景区 · 票根减¥20',
    photo: '/images/scenic.jpg',
    rating: 4.9,
    reviewCount: 1842,
    duration: '建议游玩 3.5小时',
    bestTime: '下午 13:00–17:00（赛后吸氧）',
    openHours: '08:00 – 17:30（16:30停检）',
    price: 118,
    stubPrice: 98,
    priceUnit: '/人',
    distance: '距国际网球中心 46km',
    driveMin: '驾车约 50 分钟（文旅专线A直达）',
    address: '湖北省荆门市京山市绿林镇绿林山风景区南门',
    lng: 112.9762,
    lat: 31.3418,
    tags: ['森林覆盖率92%', '负氧离子3200+', '文旅专线免费乘', '票根立减¥20'],
    summary: '西汉绿林起义策源地，串联翡翠瀑布群美人谷与千年石头古兵寨，赛后徒步吸氧首选。',
    intro: '绿林山风景区地处大洪山南麓，集高山峡谷瀑布、千年古兵寨遗址与原始森林氧吧于一体。栈道平缓遮阴，上午在京山挥拍后午后入山漫步，轻松舒缓肌肉疲劳。',
    audioScript: '欢迎来到国家4A级景区绿林山。沿美人谷两公里亲水栈道前行，您会依次经过沐浴潭、沉鱼瀑与翡翠峡谷，森林负氧离子高达3200个每立方厘米，非常适合打完网球后放松身心。',
    hotItems: [
      { name: '美人谷翡翠瀑布群', price: '含在联票内', tag: '必打卡', desc: '全长2公里清澈溪谷与叠瀑，拍照非常出片。' },
      { name: '绿林寨古兵寨遗址', price: '含在联票内', tag: '登高望远', desc: '两千年石城烽火台，俯瞰大洪山云海。' },
    ],
    reviews: [
      { user: '武汉球友阿泽', origin: '武汉', score: 5.0, date: '2026-11-24', content: '上午红土场挥拍，下午乘文旅专线逛美人谷，水清山绿超级解压！' },
    ],
  },
  {
    id: 'spot-kongshan',
    category: '景区',
    name: '空山洞天然溶洞（华中第一洞）',
    badge: '🏔️ 国家4A景区 · 恒温18°C',
    photo: '/images/illustrations/cave.webp',
    rating: 4.8,
    reviewCount: 926,
    duration: '建议游玩 2.0小时',
    bestTime: '全天适宜（雨天/酷暑首选）',
    openHours: '08:30 – 17:00',
    price: 65,
    stubPrice: 52,
    priceUnit: '/人',
    distance: '距国际网球中心 12km',
    driveMin: '驾车约 16 分钟（文旅专线B直达）',
    address: '湖北省荆门市京山市温泉街道空山洞景区',
    lng: 113.1528,
    lat: 31.0846,
    tags: ['四季恒温18°C', '天然石编钟奇观', '距市区仅16分钟', '亲子研学推荐'],
    summary: '全长1,548米天然喀斯特溶洞，洞内冬暖夏凉，可现场聆听世界罕见的天然石钟乳编钟演奏。',
    intro: '空山洞形成于数亿年前，洞内钟乳石形态万千，其中“石琴厅”的天然石笋敲击可发出完整音阶乐声，距离京山温泉度假区与网球场仅十余分钟车程。',
    audioScript: '您正步入四季恒温18度的空山洞。前方石琴厅的天然石钟乳经过亿万年滴水沉积形成，轻敲可演奏出《东方红》等经典曲目，堪称大自然鬼斧神工的音乐殿堂。',
    hotItems: [
      { name: '天然石编钟音乐厅', price: '含定时演奏', tag: '奇观必听', desc: '专业讲解员现场敲击天然石笋演奏乐曲。' },
      { name: '地下银河光影步道', price: '含在门票内', tag: '避暑纳凉', desc: '全洞平缓好走，适合全家老小雨天游览。' },
    ],
    reviews: [
      { user: '长沙欣然妈妈', origin: '长沙', score: 4.9, date: '2026-11-22', content: '离球场很近，下雨天改逛空山洞一点不耽误行程，小朋友超喜欢石琴演奏！' },
    ],
  },
  {
    id: 'spot-sanyang',
    category: '乡村景点',
    name: '三阳镇生态田园 & 稻田咖啡村',
    badge: '🌾 省级美丽乡村 · 免费入园',
    photo: '/images/illustrations/paddies.webp',
    rating: 4.9,
    reviewCount: 615,
    duration: '建议游玩 2.5小时',
    bestTime: '14:00–18:00（午后慢享+日落）',
    openHours: '全天开放（农庄/咖啡 09:00–20:30）',
    price: 68,
    stubPrice: 58,
    priceUnit: '/体验套票',
    distance: '距国际网球中心 22km',
    driveMin: '驾车约 25 分钟',
    address: '湖北省荆门市京山市三阳镇三阳河生态田园路',
    lng: 113.0684,
    lat: 31.2146,
    tags: ['免费入园打卡', '网红稻田咖啡', '柴火土灶桥米', '垂钓采摘体验'],
    summary: '溪流穿村、万亩生态稻田与网红稻香玻璃咖啡馆相映成趣，可体验垂钓、围炉煮茶与农家土菜。',
    intro: '三阳生态乡村示范片区保留了原生态鄂中田园肌理，串联河畔木栈道、稻田观景咖啡厅与生态果蔬采摘园，是球友周末团建与亲子乡野慢游的宝藏去处。',
    audioScript: '欢迎来到三阳生态田园村。这里三面环山、清溪绕村，您可以先在稻田边的玻璃咖啡馆点一杯现磨拿铁看山景，傍晚再到农庄品尝柴火大铁锅焖出的头茬桥米饭。',
    hotItems: [
      { name: '稻田全景咖啡 + 围炉煮茶', price: '套票含饮品', tag: '乡野慢生活', desc: '360°落地玻璃窗直面稻田与远山。' },
      { name: '农庄垂钓与时令果蔬采摘', price: '含在体验票内', tag: '亲子优选', desc: '现摘富硒柑橘/草莓，可现场快递寄回家。' },
    ],
    reviews: [
      { user: '武汉俱乐部领队', origin: '武汉', score: 5.0, date: '2026-11-23', content: '打完周末赛来村里喝稻田咖啡、吃柴火鸡，节奏慢下来太治愈了！' },
    ],
  },
  {
    id: 'spot-sunqiao',
    category: '乡村景点',
    name: '孙桥镇国宝桥米原乡文化村',
    badge: '🌾 非遗农耕研学 · 免费入园',
    photo: '/images/illustrations/paddies.webp',
    rating: 4.8,
    reviewCount: 412,
    duration: '建议游玩 2.0小时',
    bestTime: '09:30–16:30',
    openHours: '08:30 – 17:30',
    price: 45,
    stubPrice: 36,
    priceUnit: '/研学体验',
    distance: '距国际网球中心 18km',
    driveMin: '驾车约 22 分钟',
    address: '湖北省荆门市京山市孙桥镇桥米原乡文化园',
    lng: 113.0356,
    lat: 31.0715,
    tags: ['国宝桥米原产地', '非遗碾米体验', '明代贡米博物馆', '原产地伴手礼直购'],
    summary: '探访国家地理标志“京山桥米”核心产区，逛桥米文化博物馆、亲手体验古法碾米与桥米锅巴制作。',
    intro: '孙桥镇是京山桥米核心发源地，明嘉靖年间被钦定为皇家贡米。景区融合桥米博物馆、万亩富硒稻田栈道、非遗作坊体验与原产地特产直营店。',
    audioScript: '您现在位于国宝京山桥米核心原产地孙桥镇。这里独特的富硒土壤与山泉水灌溉，造就了桥米细长晶莹、蒸饭清香四溢的绝佳品质，不妨进馆体验亲手焖制一锅金黄锅巴。',
    hotItems: [
      { name: '古法碾米 + 桥米锅巴手作', price: '¥36 票根价', tag: '非遗研学', desc: '适合亲子研学体验，成品可现场品尝或带走。' },
      { name: '桥米原产地直仓伴手礼', price: '享原厂价', tag: '支持包邮', desc: '当季头茬真空锁鲜，满额全国顺丰直发。' },
    ],
    reviews: [
      { user: '深圳球友Alex', origin: '深圳', score: 4.8, date: '2026-11-20', content: '带孩子体验了碾米做锅巴，顺手在原产地直发了四箱新桥米回深圳！' },
    ],
  },
  {
    id: 'spot-lianshan',
    category: '网红打卡点',
    name: '莲山湖网红生态网球场 & 落日栈道',
    badge: '📸 网红出片Top1 · 免费打卡',
    photo: '/images/hero.jpg',
    rating: 5.0,
    reviewCount: 1290,
    duration: '建议游玩 1.5小时',
    bestTime: '16:30–18:30（黄金落日机位）',
    openHours: '全天开放（灯光至 21:30）',
    price: 0,
    stubPrice: 0,
    priceUnit: '免费预约',
    distance: '距国际网球中心 3.8km',
    driveMin: '驾车约 8 分钟',
    address: '湖北省荆门市京山市温泉街道莲山湖生态湿地公园',
    lng: 113.1365,
    lat: 31.0285,
    tags: ['湖畔网红蓝红球场', '日落倒影机位', '小红书热门打卡', '免费预约入园'],
    summary: '被群山碧水环绕的网红生态网球场与亲水栈道，傍晚落日倒映球场，来京山打球必拍的城市封面机位。',
    intro: '莲山湖畔将生态湿地景观与标准硬地/红土球场融为一体，湖心观景台可俯拍“球场嵌在山水间”的震撼画面，自带高颜值咖啡驿站与免费打卡相框。',
    audioScript: '欢迎打卡京山最火的网红机位——莲山湖生态网球场。建议您走到西侧湖心木栈道二层观景台，下午五点前后夕阳斜照在蓝绿色球场与湖面上，随手一拍就是大片。',
    hotItems: [
      { name: '二层全景空中观景台', price: '免费开放', tag: '封面机位', desc: '俯拍山水球场全景，自带网球主题打卡雕塑。' },
      { name: '湖畔落日网球主题咖啡亭', price: '人均 ¥25', tag: '票根85折', desc: '网球造型拉花拿铁与冰爽气泡水。' },
    ],
    reviews: [
      { user: '上海球友Mia', origin: '上海', score: 5.0, date: '2026-11-25', content: '发朋友圈被问爆了！球场嵌在湖光山色里，落日时分美到失语！' },
    ],
  },
  {
    id: 'spot-taizi',
    category: '网红打卡点',
    name: '太子山森林氧吧 & 空中玻璃栈道',
    badge: '📸 森林秘境 · 票根减¥10',
    photo: '/images/illustrations/forest.webp',
    rating: 4.9,
    reviewCount: 734,
    duration: '建议游玩 2.5小时',
    bestTime: '09:00–16:00',
    openHours: '08:30 – 17:30',
    price: 58,
    stubPrice: 48,
    priceUnit: '/人',
    distance: '距国际网球中心 29km',
    driveMin: '驾车约 35 分钟',
    address: '湖北省荆门市京山市石龙镇太子山国家森林公园',
    lng: 112.9284,
    lat: 30.9462,
    tags: ['国家级森林公园', '悬崖玻璃栈道', '林间树屋咖啡', '网红狩猎文化园'],
    summary: '拥有万亩松林、悬空观景玻璃栈道与北欧风森林树屋，深受年轻球友和摄影爱好者喜爱的森系网红打卡地。',
    intro: '太子山国家森林公园以密林松涛、王莽洞溶洞与高空玻璃桥闻名，林间步道串联树屋民宿与森系露营咖啡，是打完比赛后放空呼吸的绝佳森林秘境。',
    audioScript: '您已进入太子山国家森林公园。脚下是万亩生态松林，前方悬空玻璃观景台凌驾于翠谷之上，走完栈道后可以在松林木屋咖啡馆小憩片刻。',
    hotItems: [
      { name: '云端森林玻璃栈道', price: '含在套票内', tag: '刺激出片', desc: '全透明高空观景台，饱览松林云海。' },
      { name: '松林树屋咖啡与露营草坪', price: '人均 ¥38', tag: '森系网红', desc: '拍照自带电影感滤镜，周末有吉他弹唱。' },
    ],
    reviews: [
      { user: '北京林先生', origin: '北京', score: 4.9, date: '2026-11-19', content: '松林空气太清冽了，树屋咖啡拍照特别出片，适合全家轻松逛半天。' },
    ],
  },
  {
    id: 'spot-wenfeng-night',
    category: '夜市消费',
    name: '文峰河畔烟火夜市街区（68家特色摊位）',
    badge: '🌙 夜经济Top1 · 票根赠米茶',
    photo: '/images/night_market.jpg',
    rating: 4.9,
    reviewCount: 2156,
    duration: '建议游玩 2.0小时+',
    bestTime: '18:30–23:30（夜场打球后必逛）',
    openHours: '17:30 – 次日 01:00',
    price: 39,
    stubPrice: 35,
    priceUnit: '/¥50消费券',
    distance: '距文峰公园球场 300m',
    driveMin: '步行约 4 分钟（夜经济专线C直达）',
    address: '湖北省荆门市京山市新市街道文峰河畔夜市街区',
    lng: 113.1135,
    lat: 31.0172,
    tags: ['距文峰球场300m', '68家明码标价摊位', '油焖大虾/碳火烧烤', '票根免费赠米茶'],
    summary: '京山人气最旺的临河烟火夜市！打完夜场球步行4分钟开吃小龙虾、鲜牛肉串、京山米茶，听河畔民谣驻唱。',
    intro: '文峰河畔夜市依托京山河滨灯光夜景打造，汇聚68家本土风味小吃、碳火烧烤、小龙虾排档、非遗文创手作与临水驻唱舞台，明码标价并纳入网球联盟票根核销体系。',
    audioScript: '夜幕降临，欢迎来到灯火璀璨的文峰河畔夜市！从文峰公园球场步行仅需4分钟即可抵达。推荐品尝A区秘制油焖小龙虾与现烤黄牛肉串，凭京山网球电子票根还能免费领一杯冰镇京山米茶！',
    hotItems: [
      { name: '夜市 ¥50 通用消费抵用券', price: '票根价 ¥35', tag: '超值必囤', desc: '全街区 68 家认证美食与文创摊位通用核销。' },
      { name: '河畔民谣驻唱 & 赛事夜场大屏', price: '每晚 19:30', tag: '氛围拉满', desc: '边吃夜宵边看中青赛精彩集锦回放。' },
    ],
    reviews: [
      { user: '成都老杨', origin: '成都', score: 5.0, date: '2026-11-24', content: '打完夜场球走三分钟吃烧烤喝米茶，河边吹风听歌，京山夜生活太安逸了！' },
    ],
  },
  {
    id: 'spot-tennis-night',
    category: '夜市消费',
    name: '温泉新区网球不夜城 · 精酿文创市集',
    badge: '🌙 赛场零距离 · 露营音乐市集',
    photo: '/images/illustrations/market.webp',
    rating: 4.9,
    reviewCount: 864,
    duration: '建议游玩 2.0小时',
    bestTime: '18:00–22:30（赛后聚会首选）',
    openHours: '17:30 – 23:30',
    price: 68,
    stubPrice: 55,
    priceUnit: '/双人微醺套餐',
    distance: '距国际网球中心 150m',
    driveMin: '步行约 2 分钟',
    address: '湖北省荆门市京山市温泉街道网球大道北广场集市',
    lng: 113.1208,
    lat: 31.0231,
    tags: ['国际中心步行2分', '户外大屏看球', '非遗扎染文创摊', '精酿与低脂轻食'],
    summary: '紧邻国际网球中心的潮流夜间消费街区，集户外赛事大屏直播、露营精酿餐吧、运动轻食与非遗网球文创于一体。',
    intro: '专为观赛与打球客群打造的现代化潮流夜市，设置草坪天幕露营区、精酿鲜啤车、低脂能量餐吧与京山蓝染文创市集，赛事期间每晚同步转播中心球场焦点战。',
    audioScript: '这里是紧邻国际网球中心的网球不夜城潮流市集。走下赛场步行两分钟，即可坐在草坪天幕下点一份精酿与轻食沙拉，逛逛京山非遗蓝染网球文创摊位。',
    hotItems: [
      { name: '双人露营精酿 + 烤串轻食套餐', price: '票根价 ¥55', tag: '球友小聚', desc: '含2杯精酿/无醇特饮 + 招牌烤物拼盘。' },
      { name: '非遗扎染网球文创夜市专摊', price: '¥29起', tag: '限定纪念', desc: '现场挑选京山限定扎染吸汗巾与珐琅徽章。' },
    ],
    reviews: [
      { user: '武汉小周', origin: '武汉', score: 4.9, date: '2026-11-25', content: '就在中心球场门口，看完中青赛半决赛直接和球友喝一杯复盘比赛，氛围超赞！' },
    ],
  },
  {
    id: 'spot-huiting',
    category: '景区',
    name: '惠亭湖国家湿地公园 · 环湖栈道与观鸟台',
    badge: '🌾 城市湿地 · 亲子骑行',
    photo: '/images/illustrations/wetland.webp',
    rating: 4.7,
    reviewCount: 1320,
    duration: '建议游玩 3.0小时',
    bestTime: '07:00–10:00 / 16:30–18:30',
    openHours: '06:30 – 20:00（免费开放）',
    price: 0,
    stubPrice: 0,
    priceUnit: '免费入园',
    distance: '距国际网球中心 9km',
    driveMin: '驾车约 15 分钟',
    address: '湖北省荆门市京山市新市街道惠亭湖湿地公园北门',
    lng: 113.0791,
    lat: 31.0279,
    tags: ['国家湿地公园', '环湖骑行道12km', '观鸟台与荷花园', '免费开放'],
    summary: '京山城区的天然氧吧，环湖骑行道串联荷花园、观鸟台与亲水栈道，清晨与傍晚最舒服。',
    intro: '惠亭湖是国家级湿地公园，湖面开阔、水杉成林，环湖绿道全长约12公里，坡度平缓，适合亲子骑行与慢跑，冬季可见成群的候鸟停歇。',
    audioScript: '欢迎来到惠亭湖国家湿地公园。沿着环湖绿道向前，左侧是开阔水面与芦苇荡，右侧是水杉林荫。每年冬季有大批候鸟在此停留，请放轻脚步、不要投喂。',
    hotItems: [
      { name: '环湖双人自行车租赁', price: '¥30/小时', tag: '亲子首选', desc: '北门与东门两处租赁点，可异地还车。' },
      { name: '湖畔荷花园观景平台', price: '免费', tag: '拍照机位', desc: '6—8月荷花盛放，木栈道直达湖心。' },
    ],
    reviews: [
      { user: '荆门阿珍', origin: '荆门', score: 4.7, date: '2026-11-22', content: '早上六点半来骑车，湖面起雾特别出片，骑完一圈刚好去吃早饭。' },
    ],
  },
  {
    id: 'spot-tianmu',
    category: '景区',
    name: '京山天沐温泉 · 森林汤泉与药浴',
    badge: '♨️ 打完球泡汤 · 康养首选',
    photo: '/images/hotspring.jpg',
    rating: 4.8,
    reviewCount: 2140,
    duration: '建议游玩 3.5小时',
    bestTime: '15:00–21:00（赛后放松）',
    openHours: '10:00 – 23:00',
    price: 198,
    stubPrice: 158,
    priceUnit: '/人（含汤池+汗蒸）',
    distance: '距国际网球中心 2.6km',
    driveMin: '驾车约 6 分钟',
    address: '湖北省荆门市京山市温泉街道天沐温泉度假区',
    lng: 113.1268,
    lat: 31.0301,
    tags: ['天然碳酸氢钠泉', '38个室外汤池', '赛后筋膜放松', '票根立减40'],
    summary: '打完球最舒服的去处：38个依山而建的室外汤池，配药浴、石板浴与运动后拉伸区。',
    intro: '天沐温泉为天然碳酸氢钠型温泉，园区依山势布局38个汤池，另设石板浴、盐雾房与运动康复拉伸区，赛事期间对持票根球友开放专属更衣通道。',
    audioScript: '这里是京山天沐温泉。温泉水质偏硅酸、碳酸氢钠型，泡汤时间建议每次不超过二十分钟，中间记得补水休息。运动后先做拉伸，再入池放松效果更好。',
    hotItems: [
      { name: '成人温泉票（票根专享）', price: '¥158', tag: '立减40', desc: '含全部室外汤池、石板浴与汗蒸房。' },
      { name: '赛后筋膜放松 30 分钟', price: '¥128', tag: '球友加购', desc: '专业理疗师针对肩、腰、腿部放松。' },
    ],
    reviews: [
      { user: '长沙球痴', origin: '长沙', score: 4.8, date: '2026-11-24', content: '打完三盘单打过来泡汤，第二天腿居然不酸，药浴池味道很正。' },
    ],
  },
  {
    id: 'spot-qujialing',
    category: '景区',
    name: '屈家岭国家考古遗址公园 · 稻作文明寻源',
    badge: '🏺 五千年稻作 · 研学必去',
    photo: '/images/albums/spot-qujialing-1.webp',
    rating: 4.6,
    reviewCount: 870,
    duration: '建议游玩 2.5小时',
    bestTime: '09:00–16:00',
    openHours: '09:00 – 17:00（周一闭馆）',
    price: 45,
    stubPrice: 36,
    priceUnit: '/人',
    distance: '距国际网球中心 42km',
    driveMin: '驾车约 50 分钟',
    address: '湖北省荆门市屈家岭管理区屈家岭遗址公园',
    lng: 112.9216,
    lat: 30.8873,
    tags: ['国家考古遗址公园', '稻作文明发源地', '亲子研学', '含讲解'],
    summary: '长江中游稻作文明的发源地之一，遗址博物馆＋复原聚落＋农耕体验区，适合带孩子研学。',
    intro: '屈家岭遗址距今约五千年，是长江中游稻作农业的重要起源地。遗址公园包含博物馆展陈、房址复原区与农耕体验田，定期开设陶器制作与稻作课堂。',
    audioScript: '欢迎来到屈家岭国家考古遗址公园。五千年前，先民就在这里种植水稻、烧制彩陶。眼前这片复原聚落展示了当时的居住方式，博物馆里还能看到碳化的稻谷遗存。',
    hotItems: [
      { name: '遗址博物馆 + 复原聚落联票', price: '¥36', tag: '含讲解', desc: '每日 10:00 / 14:30 两场公益讲解。' },
      { name: '陶器手作体验（亲子）', price: '¥58/组', tag: '研学加购', desc: '专业老师带做屈家岭纹样陶杯。' },
    ],
    reviews: [
      { user: '武汉果果妈', origin: '武汉', score: 4.6, date: '2026-11-20', content: '讲解员讲得很生动，孩子第一次知道米饭的来历，陶器课玩了一下午。' },
    ],
  },
  {
    id: 'spot-xianling',
    category: '景区',
    name: '钟祥明显陵 · 世界文化遗产',
    badge: '🏛️ 世界遗产 · 明代帝陵',
    photo: '/images/albums/spot-xianling-1.webp',
    rating: 4.8,
    reviewCount: 3260,
    duration: '建议游玩 3.0小时',
    bestTime: '08:30–11:30',
    openHours: '08:00 – 17:30',
    price: 65,
    stubPrice: 52,
    priceUnit: '/人',
    distance: '距国际网球中心 58km',
    driveMin: '驾车约 65 分钟',
    address: '湖北省荆门市钟祥市明显陵文化旅游区',
    lng: 112.6369,
    lat: 31.2025,
    tags: ['世界文化遗产', '明代帝陵孤例', '神道石像生', '一票通含莫愁村'],
    summary: '明代嘉靖皇帝父母的合葬陵，一陵双冢的孤例，神道石像生与琉璃照壁保存完好。',
    intro: '明显陵是明嘉靖皇帝追尊的父母合葬陵，2000年列入世界文化遗产名录。其“一陵双冢”形制在中国帝陵中独一无二，神道两侧石像生与九曲河御河桥保存完整。',
    audioScript: '这里是被列入世界文化遗产的明显陵。眼前这条神道全长一千三百余米，两侧排列着狮、獬豸、骆驼、大象等石像生。陵区最独特的是“一陵双冢”，两座宝城由瑶台相连。',
    hotItems: [
      { name: '明显陵 + 莫愁村联票', price: '¥52', tag: '票根专享', desc: '含景区摆渡车与莫愁村夜游入场。' },
      { name: '讲解器租赁', price: '¥15', tag: '深度游', desc: '中英双语，全程约90分钟。' },
    ],
    reviews: [
      { user: '襄阳老李', origin: '襄阳', score: 4.8, date: '2026-11-23', content: '石像生保存得真好，秋天的银杏配红墙很出片，联票去莫愁村很方便。' },
    ],
  },
  {
    id: 'spot-pingba',
    category: '乡村景点',
    name: '坪坝古镇 · 明清老街与青铜文明',
    badge: '🏘️ 老街慢逛 · 苏家垄遗址',
    photo: '/images/illustrations/old-street.webp',
    rating: 4.5,
    reviewCount: 640,
    duration: '建议游玩 2.0小时',
    bestTime: '15:00–18:00',
    openHours: '全天开放（展馆 09:00–17:00）',
    price: 0,
    stubPrice: 0,
    priceUnit: '免费游览',
    distance: '距国际网球中心 24km',
    driveMin: '驾车约 30 分钟',
    address: '湖北省荆门市京山市坪坝镇老街',
    lng: 113.2186,
    lat: 31.1523,
    tags: ['明清青石板街', '苏家垄青铜器出土地', '老街米酒', '免费'],
    summary: '青石板老街两侧是保存较好的明清民居，往北可到苏家垄遗址看青铜器出土地。',
    intro: '坪坝古镇是京山北部保存较完整的明清老街，青石板路长约八百米。镇外的苏家垄遗址曾出土大量西周青铜器，曾侯青铜文明由此进入公众视野。',
    audioScript: '我们现在走在坪坝古镇的青石板老街上。两侧的青砖灰瓦多为清代建筑，转角这家米酒铺已经传了三代。出镇向北两公里，就是出土过大批西周青铜器的苏家垄遗址。',
    hotItems: [
      { name: '老街手工米酒（500ml）', price: '¥18', tag: '伴手礼', desc: '本地糯米古法酿制，微甜不呛。' },
      { name: '苏家垄遗址展陈馆', price: '免费', tag: '历史探访', desc: '西周青铜礼器复制陈列与出土地标。' },
    ],
    reviews: [
      { user: '京山小雨', origin: '京山', score: 4.5, date: '2026-11-18', content: '老街没什么商业气，米酒和老面馒头都很实在，适合安静逛半天。' },
    ],
  },
  {
    id: 'spot-shilong',
    category: '乡村景点',
    name: '石龙水库 · 渔耕田园与环湖绿道',
    badge: '🎣 水库野趣 · 环湖慢跑',
    photo: '/images/illustrations/wetland.webp',
    rating: 4.4,
    reviewCount: 410,
    duration: '建议游玩 2.5小时',
    bestTime: '16:00–19:00（落日）',
    openHours: '全天开放',
    price: 0,
    stubPrice: 0,
    priceUnit: '免费游览',
    distance: '距国际网球中心 18km',
    driveMin: '驾车约 25 分钟',
    address: '湖北省荆门市京山市石龙镇石龙水库管理处',
    lng: 112.9812,
    lat: 30.9536,
    tags: ['水库落日', '环湖绿道6km', '农家鱼宴', '免费'],
    summary: '水面开阔、游客不多的小众水库，环湖绿道适合慢跑，傍晚的落日倒影很值得等。',
    intro: '石龙水库是京山南部的中型水库，环湖绿道约6公里，沿途有观景平台与垂钓区。周边农家以水库鱼头与土鸡为招牌，价格实惠。',
    audioScript: '这里是石龙水库。环湖绿道围绕库区一周，全程约六公里，坡度平缓。傍晚太阳落到对岸山脊时，水面会出现完整的倒影，是本地人常来的机位。',
    hotItems: [
      { name: '水库鱼头豆腐锅（3—4人）', price: '¥168', tag: '本地必吃', desc: '现捞胖头鱼，配本地豆腐与手工面。' },
      { name: '垂钓位（含遮阳伞）', price: '¥40/天', tag: '休闲', desc: '北岸垂钓区，需自备渔具。' },
    ],
    reviews: [
      { user: '荆门老钓客', origin: '荆门', score: 4.4, date: '2026-11-16', content: '人不多的好地方，钓完直接让农家做鱼，价格比景区良心多了。' },
    ],
  },
  {
    id: 'spot-caowu',
    category: '乡村景点',
    name: '曹武镇葡萄采摘田园 & 乡村工坊',
    badge: '🍇 采摘体验 · 亲子半日',
    photo: '/images/illustrations/grapes.webp',
    rating: 4.5,
    reviewCount: 520,
    duration: '建议游玩 2.0小时',
    bestTime: '09:00–11:00（凉爽）',
    openHours: '08:30 – 18:00（采摘季 7—10月）',
    price: 0,
    stubPrice: 0,
    priceUnit: '免费入园 · 采摘称重',
    distance: '距国际网球中心 21km',
    driveMin: '驾车约 28 分钟',
    address: '湖北省荆门市京山市曹武镇葡萄采摘园',
    lng: 113.1851,
    lat: 30.9372,
    tags: ['阳光玫瑰采摘', '亲子农事课堂', '乡村工坊', '免费入园'],
    summary: '葡萄架下现摘现吃，园内还有农事课堂与土灶饭，适合带孩子过半天乡村生活。',
    intro: '曹武镇葡萄园以阳光玫瑰、夏黑为主，采摘季从7月持续到10月。园区配套农事课堂、土灶饭与乡村手作工坊，可提前预约亲子半日营。',
    audioScript: '欢迎来到曹武镇的葡萄园。现在所在的是阳光玫瑰大棚，采摘时请托住果穗底部、用剪刀贴近果柄剪下。园内的土灶饭需要提前一小时预约。',
    hotItems: [
      { name: '阳光玫瑰采摘（称重）', price: '¥25/斤', tag: '当季', desc: '入园免费，出园按实际重量结算。' },
      { name: '亲子农事半日营', price: '¥98/组', tag: '需预约', desc: '含采摘、土灶饭与草编手作。' },
    ],
    reviews: [
      { user: '武汉桐桐爸', origin: '武汉', score: 4.5, date: '2026-11-15', content: '孩子第一次自己剪葡萄，土灶饭很香，半天时间刚刚好。' },
    ],
  },
  {
    id: 'spot-mochou',
    category: '网红打卡点',
    name: '钟祥莫愁村 · 楚风夜游街区',
    badge: '🏮 楚风夜游 · 汉服旅拍',
    photo: '/images/night_market.jpg',
    rating: 4.7,
    reviewCount: 2890,
    duration: '建议游玩 2.5小时',
    bestTime: '18:00–21:00',
    openHours: '10:00 – 22:30',
    price: 0,
    stubPrice: 0,
    priceUnit: '免费入村',
    distance: '距国际网球中心 56km',
    driveMin: '驾车约 62 分钟',
    address: '湖北省荆门市钟祥市莫愁湖路莫愁村',
    lng: 112.5906,
    lat: 31.1732,
    tags: ['楚风建筑群', '汉服旅拍', '非遗小吃街', '夜景灯光'],
    summary: '仿楚建筑群沿湖而建，入夜灯笼与水面倒影连成一片，汉服旅拍与非遗小吃是招牌。',
    intro: '莫愁村依莫愁湖而建，以楚风建筑与市井街巷为特色，聚集钟祥蟠龙菜、米茶、酥饼等非遗小吃，夜间有灯光秀与楚风演艺。',
    audioScript: '这里是钟祥莫愁村。整条街以楚地建筑为蓝本，青瓦飞檐、灯笼高挂。推荐尝一份钟祥蟠龙菜和一碗米茶，晚上八点湖面还有灯光演艺。',
    hotItems: [
      { name: '汉服租赁 + 妆造（2小时）', price: '¥128', tag: '旅拍热门', desc: '含服装、简单妆发与三处机位指引。' },
      { name: '钟祥蟠龙菜体验套餐', price: '¥38', tag: '非遗小吃', desc: '现蒸蟠龙菜配米茶与酥饼。' },
    ],
    reviews: [
      { user: '宜昌小鹿', origin: '宜昌', score: 4.7, date: '2026-11-21', content: '晚上灯一亮整条街都活了，汉服拍照很出片，蟠龙菜比想象中好吃。' },
    ],
  },
  {
    id: 'spot-museum',
    category: '网红打卡点',
    name: '京山博物馆 · 苏家垄青铜文明展',
    badge: '🏛️ 室内看展 · 雨天备选',
    photo: '/images/illustrations/bronze.webp',
    rating: 4.6,
    reviewCount: 760,
    duration: '建议游玩 1.5小时',
    bestTime: '10:00–16:00',
    openHours: '09:00 – 17:00（周一闭馆）',
    price: 0,
    stubPrice: 0,
    priceUnit: '免费（需预约）',
    distance: '距国际网球中心 11km',
    driveMin: '驾车约 18 分钟',
    address: '湖北省荆门市京山市新市街道京山博物馆',
    lng: 113.1119,
    lat: 31.0186,
    tags: ['免费预约', '青铜器专题', '室内空调', '雨天备选'],
    summary: '以苏家垄出土青铜器为特色的地方博物馆，室内凉爽，下雨天或等场次的好去处。',
    intro: '京山博物馆常设苏家垄青铜文明、京山革命史与民俗三个展厅，馆藏西周青铜礼器复制件与本地非遗实物，免费预约参观。',
    audioScript: '欢迎参观京山博物馆。一层是苏家垄青铜文明展，展出西周时期的鼎、簋、尊等礼器；二层为京山民俗与革命史展，参观全程约一小时。',
    hotItems: [
      { name: '青铜纹样拓印体验', price: '¥25', tag: '亲子手作', desc: '周末两场，每场20组，现场报名。' },
      { name: '文创雪糕 & 青铜徽章', price: '¥15起', tag: '伴手礼', desc: '馆内文创店限定，纹样取自本地出土器物。' },
    ],
    reviews: [
      { user: '武汉阿哲', origin: '武汉', score: 4.6, date: '2026-11-19', content: '下雨天临时改的行程，没想到青铜器专题做得挺用心，免费的还带讲解。' },
    ],
  },
  {
    id: 'spot-guanyinyan',
    category: '网红打卡点',
    name: '观音岩林场 · 星空营地与森林步道',
    badge: '🌌 星空露营 · 森林徒步',
    photo: '/images/illustrations/camp.webp',
    rating: 4.5,
    reviewCount: 580,
    duration: '建议游玩 3.0小时',
    bestTime: '17:00–21:00（看星空）',
    openHours: '08:00 – 22:00',
    price: 30,
    stubPrice: 24,
    priceUnit: '/人（营地入场）',
    distance: '距国际网球中心 16km',
    driveMin: '驾车约 22 分钟',
    address: '湖北省荆门市京山市观音岩林场',
    lng: 113.0518,
    lat: 31.0621,
    tags: ['光污染低', '星空摄影', '森林步道3km', '可露营'],
    summary: '城郊少见的低光污染营地，林场空地可搭帐篷，夜里能看到银河，白天有3公里森林步道。',
    intro: '观音岩林场距城区约16公里，林密人少、光污染低，设有简易露营平台与观星点，配套森林步道约3公里，适合傍晚上山看日落接着看星空。',
    audioScript: '这里是观音岩林场星空营地。营地海拔不高但四周无强光源，晴朗的夜晚可以看到银河。森林步道全程三公里，天黑后请沿反光标识原路返回。',
    hotItems: [
      { name: '露营平台（含电源位）', price: '¥80/晚', tag: '需预约', desc: '共12个平台，含照明与充电插座。' },
      { name: '星空摄影向导 1 小时', price: '¥120', tag: '出片神器', desc: '指导参数设置与构图，含三脚架。' },
    ],
    reviews: [
      { user: '荆州星野', origin: '荆州', score: 4.5, date: '2026-11-17', content: '离城区不远就能拍到银河，平台上还有电，露营体验很省心。' },
    ],
  },
  {
    id: 'spot-xinshi-night',
    category: '夜市消费',
    name: '新市大道夜市 · 京山烧烤一条街',
    badge: '🍢 本地人气 · 深夜食堂',
    photo: '/images/dishes/beef-skewers.webp',
    rating: 4.5,
    reviewCount: 1580,
    duration: '建议游玩 2.0小时',
    bestTime: '20:00–23:30',
    openHours: '17:30 – 次日 01:00',
    price: 45,
    stubPrice: 35,
    priceUnit: '/50元消费券',
    distance: '距国际网球中心 8km',
    driveMin: '驾车约 13 分钟',
    address: '湖北省荆门市京山市新市大道夜市街区',
    lng: 113.1182,
    lat: 31.0221,
    tags: ['本地人常去', '烤鱼/牛油串', '明码标价', '票根抵10元'],
    summary: '京山本地人下班后的深夜食堂，烤鱼、牛油串与炒粉是标配，价格比景区夜市实在。',
    intro: '新市大道夜市以烧烤排档为主，聚集四十余家本地老店，主打炭火烤鱼、牛油小串、炒米粉与冰镇米茶，营业至凌晨。',
    audioScript: '这里是新市大道夜市，本地人最常来的深夜食堂。推荐先从烤鱼摊开始，再点一把牛油小串和一份炒米粉，最后来杯冰镇米茶解腻。',
    hotItems: [
      { name: '夜市 50 元通用消费券', price: '票根价 ¥35', tag: '超值', desc: '四十余家摊位通用，可叠加使用。' },
      { name: '炭火烤鱼（2—3人）', price: '¥88', tag: '招牌', desc: '现杀草鱼，配土豆片与豆皮。' },
    ],
    reviews: [
      { user: '京山本地阿凯', origin: '京山', score: 4.5, date: '2026-11-25', content: '打完球十点过来，烤鱼和牛油串照样热乎，价格也实在。' },
    ],
  },
  {
    id: 'spot-wenquan-market',
    category: '夜市消费',
    name: '温泉小镇夜市 & 京山农特集市',
    badge: '🛍️ 农特伴手礼 · 温泉夜逛',
    photo: '/images/illustrations/market.webp',
    rating: 4.4,
    reviewCount: 690,
    duration: '建议游玩 1.5小时',
    bestTime: '19:00–21:30',
    openHours: '18:00 – 22:30',
    price: 30,
    stubPrice: 25,
    priceUnit: '/30元集市消费券',
    distance: '距国际网球中心 700m',
    driveMin: '步行约 9 分钟',
    address: '湖北省荆门市京山市温泉街道温泉小镇商业街',
    lng: 113.1312,
    lat: 31.0264,
    tags: ['步行可达', '桥米/葛粉伴手礼', '温泉蛋', '票根立减5元'],
    summary: '离球场最近的农特集市，桥米、葛粉、白花菜与温泉蛋都能一站买齐，适合回程前扫货。',
    intro: '温泉小镇夜市以京山农特产品与温泉小吃为主，聚集桥米、葛粉、白花菜、香菇等本地合作社摊位，另设温泉蛋、米酒等现制小吃区。',
    audioScript: '这里是温泉小镇夜市。京山桥米、葛根粉、白花菜是本地最有代表性的伴手礼，摊位都可以现场试吃。泡完温泉再来一颗温泉蛋，是本地人的固定搭配。',
    hotItems: [
      { name: '京山桥米礼盒（5kg）', price: '¥68', tag: '伴手礼', desc: '孙桥镇产地直供，可现场真空打包。' },
      { name: '温泉蛋 + 米酒小食套餐', price: '¥22', tag: '现吃', desc: '溏心温泉蛋两枚配一杯甜米酒。' },
    ],
    reviews: [
      { user: '襄阳小敏', origin: '襄阳', score: 4.4, date: '2026-11-14', content: '回酒店路上顺手买的桥米和葛粉，比景区店便宜，老板还帮忙打包。' },
    ],
  },
]

function admissionPrices(offer: string) {
  const pair = offer.match(/原价\s*(\d+(?:\.\d+)?)元[，,、\s]*现价\s*(\d+(?:\.\d+)?)元/)
  if (pair) return { price: Number(pair[1]), stubPrice: Number(pair[2]) }
  const ticket = offer.match(/^门票\s*(\d+(?:\.\d+)?)元(?:[；;，,]|$)/)
  if (ticket) return { price: Number(ticket[1]), stubPrice: Number(ticket[1]) }
  return {}
}

export const TOUR_SPOTS = [
  {
    id: 'spot-wenfeng-zhoumole',
    hasLocation: true,
    category: '乡村景点' as TourSpotCategory,
    name: '文峰村“周末乐”',
    badge: '🎾 中国网球第一村 · 28元盲盒组队',
    photo: '/images/albums/venue-wenfeng-1.webp',
    rating: 5.0,
    reviewCount: 628,
    duration: '建议游玩 2.5小时',
    bestTime: '每周六、日 09:00–21:00',
    openHours: '每周六、日 09:00 – 21:00',
    price: 28,
    stubPrice: 28,
    priceUnit: '/人',
    distance: '距网球中心 1.2km',
    driveMin: '驾车约 5 分钟',
    address: '湖北省荆门市京山市温泉街道文峰村（文峰特色网球村）',
    lng: 113.1128,
    lat: 31.0185,
    tags: ['28元盲盒组队', '不限等级零门槛', '中国网球第一村', '文峰河畔夜市'],
    summary: '28元盲盒随机组队挥拍、外地球友与文峰村民同场快乐交友，步行300米即达文峰河畔夜市与农家菜馆。',
    intro: '扎根“中国网球第一村”温泉街道文峰村的特色乡村休闲体验。花28元即可参与盲盒抽签随机组队，与本地村民和各地游客同场快乐挥拍，不设等级门槛，重在流汗交友；玩乐之余还有京山桥米等农特伴手礼，步行300米即达文峰河畔夜市、农家菜馆与网球主题民宿。',
    audioScript: '欢迎来到中国网球第一村文峰村。这里流传着“请人吃饭不如请人流汗”的佳话，周末花28元就能参与文峰村“周末乐”盲盒随机组队，和本地村民同场挥拍交友，傍晚步行300米就能逛文峰河畔夜市、品尝地道农家菜。',
    hotItems: [
      { name: '28元盲盒随机双打体验', price: '¥28/人', tag: '人气必玩', desc: '现场盲盒抽签配对，外地游客与文峰村民自由搭档，畅打3轮快乐交友。' },
      { name: '亲子 / 新手趣味挥拍体验', price: '¥20/组', tag: '亲子友好', desc: '零基础也能轻松上场，含基础球拍借用与场地体验。' },
      { name: '夜场灯光畅打 + 文峰夜市逛吃', price: '¥38/人', tag: '周末推荐', desc: '体验绿荫灯光球场后步行300米逛文峰河畔夜市、品桥米农家菜。' },
    ],
    reviews: [
      { user: '武汉球友小周', origin: '武汉', score: 5.0, date: '2026-11-29', content: '28块钱盲盒组队太有意思了，抽到和文峰村本地大哥搭档，打完球直接去河畔夜市吃烧烤，周末玩得超开心！' },
      { user: '长沙游客陈晨', origin: '长沙', score: 5.0, date: '2026-11-22', content: '完全不看水平高低，主打一个轻松快乐，村里网球氛围特别浓，还带了两袋京山桥米回去。' },
    ],
  },
  ...visitorProfiles(
    originalSpots, ['0205', '0301'],
    row => originalSpots.find(spot => spot.category === (row.code === '0205' ? '夜市消费' : '景区'))!,
    (row, spot) => ({
      badge: row.fields['合作权益'] || spot.badge,
      ...admissionPrices(row.fields['合作权益'] || ''),
      summary: row.description || spot.summary, intro: row.description || spot.intro,
      openHours: row.fields['开市时段'] || row.fields['营业时间'] || spot.openHours,
      tags: row.fields['景区标签']?.split(/[、,，]/).filter(Boolean) ?? spot.tags,
    }),
    { 空山洞: 'spot-kongshan', 京山天沐温泉: 'spot-tianmu' },
  ),
]

const tennisCenter = INITIAL_COURTS.find(court => court.id === 'venue-international')!
const spring = TOUR_SPOTS.find(spot => spot.id === 'spot-tianmu')!
const lulin = TOUR_SPOTS.find(spot => spot.id === 'spot-lulin')!
const cave = TOUR_SPOTS.find(spot => spot.id === 'spot-kongshan')!
const xianling = TOUR_SPOTS.find(spot => spot.id === 'spot-xianling')!
const mochou = TOUR_SPOTS.find(spot => spot.id === 'spot-mochou')!
const nightMarket = TOUR_SPOTS.find(spot => spot.id === 'spot-wenfeng-night')!

const mochouLake: PackageStop = { id: 'mochouLake', name: '莫愁湖国家湿地公园', address: '荆门市钟祥市郢中镇', lat: 31.190419, lng: 112.605914 }
const longzhong: PackageStop = { id: 'longzhong', name: '襄阳古隆中', address: '襄阳市襄城区隆中路461-1号', lat: 32.012011, lng: 112.035372 }
const tangcheng: PackageStop = { id: 'tangcheng', name: '襄阳盛世唐城景区', address: '襄阳市襄城区唐城景区商业街', lat: 31.9879, lng: 112.182043 }
const xiangyangEast: PackageStop = { id: 'xiangyangEast', name: '襄阳东站', address: '襄阳市襄州区高铁西路与高铁南路交汇处', lat: 32.014458, lng: 112.296348 }
const hongshan: PackageStop = { id: 'hongshan', name: '随州大洪山风景名胜区', address: '随州市随县长岗镇大洪山路361号', lat: 31.472892, lng: 112.978039 }
const yandi: PackageStop = { id: 'yandi', name: '随州炎帝故里', address: '随州市随县厉山镇炎帝大道', lat: 31.848359, lng: 113.298822 }
const wudang: PackageStop = { id: 'wudang', name: '武当山风景区游客入口', address: '十堰市丹江口市武当路26号', lat: 32.504488, lng: 111.094566 }
const sanxia: PackageStop = { id: 'sanxia', name: '三峡大坝游客换乘中心', address: '宜昌市夷陵区神女路10号', lat: 30.835108, lng: 111.052482 }

const originalPackages: TourPackageItem[] = [
  {
    id: 'pkg-spa-3d',
    stops: [tennisCenter, spring],
    scope: '京山本地',
    badge: '🔥 赛期爆款 · 3天2晚',
    title: '“打网球＋泡温泉”三天两晚精品套餐',
    subtitle: '含 4小时标准球场畅打 + 2晚网球主题/温泉酒店 + 天沐温泉通票 + 桥米美食85折票根',
    photo: '/images/hotspring.jpg',
    rating: 5.0,
    sold: 2180,
    duration: '3天2晚',
    price: 1688,
    originalPrice: 2180,
    includes: ['4h 国际中心/红土订场', '2晚精选主题酒店含早', '天沐天然温泉通票', '79家联盟85折电子票根'],
    highlights: ['参赛家长与周末球友下单Top1套餐', '含赛场往返免费摆渡与延时退房礼遇'],
    address: '京山国际网球中心 & 天沐温泉度假区',
    lng: 113.1195,
    lat: 31.0218,
  },
  {
    id: 'pkg-local-2d',
    stops: [tennisCenter, lulin, cave],
    scope: '京山本地',
    badge: '🔥 本地热卖 · 2天1晚',
    title: '京山挥拍 + 绿林山/空山洞生态吸氧套餐',
    subtitle: '含 2小时标准订场 + 绿林山/空山洞联票 + 1晚联盟酒店 + 文旅专线免费乘',
    photo: '/images/illustrations/cave.webp',
    rating: 4.9,
    sold: 1680,
    duration: '2天1晚',
    price: 498,
    originalPrice: 648,
    includes: ['2h 硬地/红土订场', '4A景区双门票', '1晚含早联盟酒店', '文旅专线免费接驳'],
    highlights: ['周末说走就走，打球吸氧两不误', '凭电子票根享桥米公馆85折'],
    address: '京山国际网球中心集结出发',
    lng: 113.1195,
    lat: 31.0218,
  },
  {
    id: 'pkg-spa-4d',
    stops: [tennisCenter, spring],
    scope: '京山本地',
    badge: '👑 旗舰康养 · 4天3晚',
    title: '京山四天三晚尊享：打网球 + 泡温泉 + 运动康复',
    subtitle: '含 6小时高端场畅打 + 3晚天沐私汤温泉酒店 + 卫健认证理疗 + 桥米欢迎宴',
    photo: '/images/hotspring.jpg',
    rating: 5.0,
    sold: 1240,
    duration: '4天3晚',
    price: 2999,
    originalPrice: 3680,
    includes: ['6h 红土/硬地黄金场', '3晚五星温泉私汤房', '专业赛后筋膜理疗', '非遗桥米欢迎宴'],
    highlights: ['京山年度口碑No.1旗舰度假产品', '高铁京山南站专车免费接送'],
    address: '京山天沐温泉度假区 & 国际网球中心',
    lng: 113.1415,
    lat: 31.0312,
  },
  {
    id: 'pkg-jingmen-2d',
    stops: [tennisCenter, spring, nightMarket, xianling, mochou, mochouLake],
    scope: '荆门周边',
    badge: '🏛️ 世遗延伸 · 2天1晚',
    title: '京山网球 + 天沐温泉 + 钟祥明显陵/莫愁湖联游',
    subtitle: '第一天京山挥拍泡泉逛夜市，第二天“赛后游荆门”顺路游世界文化遗产明显陵与莫愁村',
    photo: '/images/hotel.jpg',
    rating: 4.9,
    sold: 930,
    duration: '2天1晚',
    price: 688,
    originalPrice: 860,
    includes: ['2h 京山订场权益', '天沐温泉通票+夜市券', '明显陵+莫愁村联票', '1晚品质住宿'],
    highlights: ['一程尽览运动、温泉、世遗与荆楚民俗', '武汉/荆门周边自驾返程顺路首选'],
    address: '京山 → 钟祥明显陵 → 莫愁村/莫愁湖',
    lng: 112.6345,
    lat: 31.2028,
  },
  {
    id: 'pkg-beijing-return-1',
    stops: [tennisCenter, xianling, mochou, longzhong, tangcheng, xiangyangEast],
    scope: '湖北省内',
    badge: '🚄 北京客源专享 · 返程顺路游',
    title: '京山→钟祥明显陵→襄阳古隆中 北上返京3日联游合作套餐',
    subtitle: '政府端按【北京客源】自动推送上架：高铁/高速北上顺路串联世遗明显陵与三国名胜古隆中',
    photo: '/images/scenic.jpg',
    rating: 5.0,
    sold: 486,
    duration: '3天2晚（返程衔接）',
    price: 998,
    originalPrice: 1280,
    includes: ['钟祥明显陵+莫愁村联票', '襄阳古隆中+盛世唐城夜游票', '沿线2晚精选合作酒店含早', '襄阳东高铁站北上返京专车接驳'],
    highlights: ['北上返京零绕路，高铁4.5h直达北京西', '沿途景区门票、特色住宿一站式打包下单'],
    address: '京山 → 钟祥明显陵 → 襄阳古隆中 → 返京',
    lng: 112.0631,
    lat: 32.0085,
  },
  {
    id: 'pkg-beijing-return-2',
    stops: [tennisCenter, xianling, hongshan, yandi],
    scope: '湖北省内',
    badge: '🛣️ 北京客源专享 · 高速顺路游',
    title: '京山→钟祥明显陵→随州大洪山/炎帝故里 返程2日联游套餐',
    subtitle: '北上自驾/高铁顺路联游大洪山生态秘境与随州炎帝故里，把网球之旅延伸为荆楚文化之旅',
    photo: '/images/hotspring.jpg',
    rating: 4.9,
    sold: 352,
    duration: '2天1晚（返程衔接）',
    price: 768,
    originalPrice: 980,
    includes: ['钟祥明显陵世遗门票', '随州大洪山/炎帝故里联票', '大洪山温泉/随州合作酒店1晚', '沿线餐饮85折电子券'],
    highlights: ['紧邻京港澳/许广高速北上通道，返京超顺路', '门票+酒店打包直降¥212，赠送京山桥米伴手礼'],
    address: '京山 → 钟祥明显陵 → 随州大洪山/炎帝故里 → 返京',
    lng: 113.0012,
    lat: 31.4628,
  },
  {
    id: 'pkg-hubei-4d',
    stops: [tennisCenter, nightMarket, tangcheng, wudang, sanxia],
    scope: '湖北省内',
    badge: '🚄 省外专享 · 4天3晚',
    title: '湖北“网球+武当山/襄阳唐城/三峡”全域环线',
    subtitle: '专为外省参赛与旅居球友定制：京山2日打球+夜市，无缝衔接襄阳/宜昌/武当山',
    photo: '/images/night_market.jpg',
    rating: 4.9,
    sold: 645,
    duration: '4天3晚',
    price: 1299,
    originalPrice: 1680,
    includes: ['京山2日订场+夜市券', '襄阳唐城/武当山任选', '全程持证社专车保障', '3晚精选四星酒店'],
    highlights: ['一次来京山打球顺便玩透大美湖北', '支持2人起小包团灵活出发'],
    address: '京山出发 · 辐射襄阳/十堰/宜昌',
    lng: 113.1135,
    lat: 31.0172,
  },
]

// Agencies and guides appear as service options within the original local travel offers.
const localPackage = originalPackages.find(pkg => pkg.scope === '京山本地')!
export const TOUR_PACKAGES: TourPackageItem[] = [
  ...originalPackages,
  ...resourceCatalog.filter(row => row.code === '0308' || row.code === '0310').map(row => {
    const service = row.fields['服务角色'] || '旅行社服务'
    return {
      ...localPackage, id: row.id, resourceId: row.id, title: row.name, badge: row.fields['等级'] || service,
      subtitle: [service, row.description || row.address || row.region].filter(Boolean).join(' · '),
      photo: row.image || localPackage.photo,
      address: row.address || row.region, lng: row.longitude ?? localPackage.lng, lat: row.latitude ?? localPackage.lat,
      hasLocation: row.longitude !== null, stops: [],
    }
  }),
]

export interface ReturnRouteNode {
  city: string
  spot: string
  tag: string
  driveOrRail: string
  highlight: string
}

export interface ReturnTripBundle {
  id: string
  originKey: 'all' | 'wuhan' | 'beijing' | 'shenzhen'
  originLabel: string
  badge: string
  sourceTag: string
  title: string
  routeTitle: string
  transportTip: string
  duration: string
  ticketPrice: number
  hotelRoomPrice: number
  hotelNights: number
  bundleDiscount: number
  pointsGain: number
  photo: string
  hotelName: string
  ticketsIncluded: string[]
  nodes: ReturnRouteNode[]
}

export const RETURN_TRIP_BUNDLES: ReturnTripBundle[] = [
  {
    id: 'rt-jingshan-zhanghe-wuhan',
    originKey: 'all',
    originLabel: '各地客源',
    badge: '返汉联游',
    sourceTag: '京山 · 荆门 · 武汉',
    title: '京山绿林山风景区 / 京山农场 → 荆门漳河风景名胜区 → 武汉黄鹤楼 返程联游合作套餐',
    routeTitle: '京山绿林山风景区 / 京山农场 → 荆门漳河风景名胜区 → 武汉黄鹤楼',
    transportTip: '武汉结束行程',
    duration: '2天1晚',
    ticketPrice: 198,
    hotelRoomPrice: 380,
    hotelNights: 1,
    bundleDiscount: 108,
    pointsGain: 160,
    photo: '/images/albums/spot-lulin-1.webp',
    hotelName: '荆门住宿 1晚',
    ticketsIncluded: ['绿林山 / 京山农场二选一', '漳河景区门票', '黄鹤楼门票'],
    nodes: [
      { city: '京山', spot: '绿林山风景区 / 京山农场', tag: '二选一', driveOrRail: '起点', highlight: '' },
      { city: '荆门', spot: '漳河风景名胜区', tag: '游览', driveOrRail: '前往荆门', highlight: '' },
      { city: '武汉', spot: '黄鹤楼', tag: '终点', driveOrRail: '返汉', highlight: '' },
    ],
  },
  {
    id: 'rt-wuhan-1',
    originKey: 'wuhan',
    originLabel: '武汉客源',
    badge: '赛后游京山',
    sourceTag: '京山本地 · 温泉 + 夜市',
    title: '天沐温泉 + 文峰河畔夜市美食打包',
    routeTitle: '国际网球中心 → 天沐温泉 → 文峰河畔夜市',
    transportTip: '距武汉 1.5h 车程',
    duration: '赛后当晚 / 1晚',
    ticketPrice: 158,
    hotelRoomPrice: 320,
    hotelNights: 1,
    bundleDiscount: 68,
    pointsGain: 100,
    photo: '/images/night_market.jpg',
    hotelName: '文峰花园酒店（含双早）',
    ticketsIncluded: ['天沐温泉通票', '文峰夜市 ¥50 美食券', '桥米公馆 85 折券'],
    nodes: [
      { city: '京山赛场', spot: '国际网球中心', tag: '起点', driveOrRail: '起点', highlight: '' },
      { city: '京山温泉', spot: '天沐天然温泉', tag: '康养', driveOrRail: '6 分钟', highlight: '' },
      { city: '京山夜市', spot: '文峰河畔夜市', tag: '美食', driveOrRail: '8 分钟', highlight: '' },
    ],
  },
  {
    id: 'rt-wuhan-2',
    originKey: 'wuhan',
    originLabel: '武汉客源',
    badge: '赛后游荆门',
    sourceTag: '荆门联游 · 明显陵 + 莫愁湖',
    title: '钟祥明显陵 + 莫愁湖 / 莫愁村联游套餐',
    routeTitle: '京山 → 钟祥明显陵 → 莫愁湖/莫愁村 → 返汉',
    transportTip: '武荆高速 2h 顺路返汉',
    duration: '2天1晚',
    ticketPrice: 98,
    hotelRoomPrice: 340,
    hotelNights: 1,
    bundleDiscount: 76,
    pointsGain: 120,
    photo: '/images/illustrations/wetland.webp',
    hotelName: '莫愁村楚风精品客栈（含双早）',
    ticketsIncluded: ['明显陵世遗门票', '景区摆渡车', '莫愁村非遗美食券'],
    nodes: [
      { city: '京山', spot: '网球中心 / 温泉', tag: '赛后出发', driveOrRail: '起点', highlight: '' },
      { city: '钟祥', spot: '世界遗产明显陵', tag: '世遗', driveOrRail: '65 分钟', highlight: '' },
      { city: '钟祥', spot: '莫愁湖 · 莫愁村', tag: '楚风夜游', driveOrRail: '10 分钟', highlight: '' },
    ],
  },
  {
    id: 'rt-beijing-1',
    originKey: 'beijing',
    originLabel: '北京客源',
    badge: '北上高铁线',
    sourceTag: '北京客源自动上架',
    title: '京山 → 钟祥明显陵 → 襄阳古隆中 返京联游套餐',
    routeTitle: '京山 → 钟祥明显陵 → 襄阳古隆中/唐城 → 返京',
    transportTip: '襄阳东高铁 4.5h 直达北京西',
    duration: '3天2晚',
    ticketPrice: 268,
    hotelRoomPrice: 680,
    hotelNights: 2,
    bundleDiscount: 156,
    pointsGain: 180,
    photo: '/images/scenic.jpg',
    hotelName: '莫愁村精品酒店 1晚 + 襄阳古城四星酒店 1晚',
    ticketsIncluded: ['明显陵联票', '襄阳古隆中 5A', '盛世唐城夜游', '高铁站接驳'],
    nodes: [
      { city: '京山', spot: '国际网球中心', tag: '完赛出发', driveOrRail: '起点', highlight: '' },
      { city: '钟祥', spot: '明显陵 · 莫愁村', tag: '荆门世遗', driveOrRail: '65 分钟', highlight: '' },
      { city: '襄阳', spot: '古隆中 · 盛世唐城', tag: '三国名城', driveOrRail: '1.5 小时', highlight: '' },
      { city: '返京', spot: '襄阳东高铁站', tag: '高铁直达', driveOrRail: '高铁 4.5h', highlight: '' },
    ],
  },
  {
    id: 'rt-beijing-2',
    originKey: 'beijing',
    originLabel: '北京客源',
    badge: '北上高速线',
    sourceTag: '北京客源自动上架',
    title: '京山 → 钟祥明显陵 → 随州大洪山 返京联游套餐',
    routeTitle: '京山 → 钟祥明显陵 → 随州大洪山/炎帝故里 → 返京',
    transportTip: '随州南高铁 / 京港澳高速北上',
    duration: '2天1晚',
    ticketPrice: 198,
    hotelRoomPrice: 380,
    hotelNights: 1,
    bundleDiscount: 108,
    pointsGain: 160,
    photo: '/images/hotspring.jpg',
    hotelName: '随州大洪山自在谷酒店（含双早）',
    ticketsIncluded: ['明显陵门票', '大洪山门票+景交', '炎帝故里门票'],
    nodes: [
      { city: '京山', spot: '国际网球中心', tag: '完赛出发', driveOrRail: '起点', highlight: '' },
      { city: '钟祥', spot: '世界遗产明显陵', tag: '荆门世遗', driveOrRail: '65 分钟', highlight: '' },
      { city: '随州', spot: '大洪山 · 炎帝故里', tag: '楚北名山', driveOrRail: '1.1 小时', highlight: '' },
      { city: '返京', spot: '随州南 / 京港澳高速', tag: '北上返京', driveOrRail: '顺路北上', highlight: '' },
    ],
  },
  {
    id: 'rt-shenzhen-1',
    originKey: 'shenzhen',
    originLabel: '深圳客源',
    badge: '南下高铁线',
    sourceTag: '深圳客源自动上架',
    title: '京山 → 漳河风景区 → 宜昌三峡 南下返粤套餐',
    routeTitle: '京山 → 荆门漳河 → 宜昌三峡大坝 → 返深',
    transportTip: '宜昌东高铁直达广州南 / 深圳北',
    duration: '3天2晚',
    ticketPrice: 288,
    hotelRoomPrice: 660,
    hotelNights: 2,
    bundleDiscount: 148,
    pointsGain: 180,
    photo: '/images/hero.jpg',
    hotelName: '漳河湖景酒店 1晚 + 宜昌滨江精选酒店 1晚',
    ticketsIncluded: ['漳河游船票', '三峡大坝观光车', '三峡人家联票'],
    nodes: [
      { city: '京山', spot: '国际网球中心', tag: '完赛出发', driveOrRail: '起点', highlight: '' },
      { city: '荆门', spot: '漳河阳光沙滩', tag: '湖岛风光', driveOrRail: '1.2 小时', highlight: '' },
      { city: '宜昌', spot: '三峡大坝 · 三峡人家', tag: '5A名胜', driveOrRail: '1.5 小时', highlight: '' },
      { city: '返深', spot: '宜昌东高铁站', tag: '南下直达', driveOrRail: '高铁返粤', highlight: '' },
    ],
  },
]

export const TOUR_ITINERARY_PLANS: TourItineraryPlan[] = [
  {
    id: 'half',
    label: '半日轻游（4-5小时）',
    durationTag: '适合赛后半天放松',
    desc: '上午或下午打完 2 小时网球，就近打卡网红球场、溶洞奇观与河畔烟火夜市，零折腾最惬意。',
    stops: [
      {
        time: '14:00',
        spot: '空山洞天然溶洞',
        stay: '建议 2.0h',
        tip: '距国际网球中心仅16分钟，恒温18°C听石编钟演奏',
        audioScript: '建议下午两点抵达空山洞，洞内凉爽舒适，游览全程约2小时，重点聆听石琴厅天然编钟演奏。',
        photo: '/images/illustrations/cave.webp',
      },
      {
        time: '16:40',
        spot: '莲山湖网红网球场',
        stay: '建议 1.0h',
        tip: '黄金落日时段俯拍山水球场大片，喝杯网球拿铁',
        audioScript: '傍晚四点四十抵达莲山湖二层观景台，此时夕阳斜照湖面与球场，是全天最佳拍摄光线。',
        photo: '/images/hero.jpg',
      },
      {
        time: '18:30',
        spot: '文峰河畔烟火夜市',
        stay: '建议 2.0h',
        tip: '吃油焖小龙虾、现烤牛肉串，凭票根领冰镇米茶',
        audioScript: '晚上六点半逛文峰河畔夜市，68家摊位明码标价，推荐先领票根消费券再享小龙虾与米茶。',
        photo: '/images/night_market.jpg',
      },
    ],
  },
  {
    id: 'weekend',
    label: '周末 2天1晚（最受欢迎）',
    durationTag: '打球 + 4A景区 + 温泉 + 夜市',
    desc: '兼顾红土/硬地畅打、4A生态峡谷吸氧、温泉解乏与夜市美食，90%省内球友周末首选节奏。',
    stops: [
      {
        time: 'Day1 上午',
        spot: '国际网球中心 / 训练基地畅打',
        stay: '建议 2.5h',
        tip: '体验标准硬地或红土场，完赛激活79家联盟电子票根',
        audioScript: '第一天上午精力充沛，推荐预约国际网球中心或训练基地红土场挥拍两小时，完赛即可获得电子票根85折权益。',
        photo: '/images/tournament_1.jpg',
      },
      {
        time: 'Day1 下午',
        spot: '绿林山美人谷 + 三阳稻田咖啡',
        stay: '建议 3.5h',
        tip: '乘文旅专线A直达吸氧徒步，傍晚顺路喝稻田咖啡',
        audioScript: '午饭品尝桥米公馆后乘文旅专线直达绿林山美人谷，负氧离子高达3200+，赛后轻徒步极舒缓。',
        photo: '/images/illustrations/paddies.webp',
      },
      {
        time: 'Day1 晚间',
        spot: '天沐温泉康养 + 文峰夜市',
        stay: '建议 3.0h',
        tip: '凭票根立减¥60泡天然偏硅酸温泉，消除运动乳酸',
        audioScript: '夜晚到天沐温泉泡40余个园林矿物质汤池，彻底缓解打球后的腿部酸痛，次日满血复活。',
        photo: '/images/hotspring.jpg',
      },
      {
        time: 'Day2 上午',
        spot: '惠亭湖绿道骑行 / 钟祥明显陵',
        stay: '建议 2.5h',
        tip: '本地轻骑行或顺路延伸游世界遗产明显陵轻松返程',
        audioScript: '第二天上午可沿惠亭湖绿道骑行吸氧，或驱车1小时顺路打卡世界文化遗产钟祥明显陵后返程。',
        photo: '/images/illustrations/wetland.webp',
      },
    ],
  },
  {
    id: 'deep',
    label: '深度 4天3晚（旅居康养）',
    durationTag: '挥拍 + 乡村 + 康复 + 全域延伸',
    desc: '适合俱乐部团游、外省参赛家庭与旅居度假球友，深度玩透京山乡村非遗与荆门/湖北名胜。',
    stops: [
      {
        time: 'Day1-2',
        spot: '红土特训 + 绿林山 + 温泉康复',
        stay: '2天深度',
        tip: '每天打球2-3h + 下午景区/温泉 + 卫健运动理疗',
        audioScript: '前两天主打以球会友与深度康养，上午训练基地打球，下午绿林山与温泉理疗交替放松。',
        photo: '/images/hotspring.jpg',
      },
      {
        time: 'Day3',
        spot: '孙桥桥米原乡 + 太子山玻璃栈道',
        stay: '建议 5.0h',
        tip: '体验非遗碾米手作、漫步松林树屋咖啡与玻璃桥',
        audioScript: '第三天走进孙桥镇非遗桥米原乡与太子山国家森林公园，感受京山农耕文化与森林秘境。',
        photo: '/images/illustrations/paddies.webp',
      },
      {
        time: 'Day4',
        spot: '钟祥明显陵 / 襄阳盛世唐城延伸',
        stay: '全天延伸',
        tip: '持证旅行社专车衔接，满载桥米好物舒心返程',
        audioScript: '第四天可无缝衔接明显陵、襄阳唐城或武当山，一次挥拍之旅尽览大美荆楚风华。',
        photo: '/images/night_market.jpg',
      },
    ],
  },
]

export const TENNIS_BUS_LINES: TennisBusLine[] = [
  {
    id: 'bus-a',
    code: '专线 A',
    name: '生态山水网旅专线（球场 → 惠亭湖 → 绿林山）',
    frequency: '每 60 分钟一班',
    serviceHours: '08:30 – 17:30',
    fare: '凭打球票根免费（原价¥15）',
    stops: ['京山国际网球中心', '文峰公园球场', '惠亭湖绿道口', '三阳田园村', '绿林山美人谷南门'],
    startAddress: '温泉街道网球大道1号国际网球中心东门公交站',
    lng: 113.1195,
    lat: 31.0218,
    highlight: '大巴下层配专属球包行李舱，直达景区检票口免找车位',
  },
  {
    id: 'bus-b',
    code: '专线 B',
    name: '高铁温泉康养专线（高铁站 → 训练基地 → 温泉 → 空山洞）',
    frequency: '每 30 分钟一班',
    serviceHours: '08:00 – 20:00',
    fare: '凭参赛/订场票根免费（原价¥5）',
    stops: ['高铁京山南站', '国际网球中心', '网球训练基地/省网校', '天沐温泉度假区', '空山洞景区'],
    startAddress: '京山南站出站口网球文旅专属候车区',
    lng: 113.1245,
    lat: 31.0242,
    highlight: '无缝衔接武汉/襄阳方向高铁到达时刻，全程空调直达',
  },
  {
    id: 'bus-c',
    code: '专线 C',
    name: '夜经济循环接驳线（中心球场 ⇄ 文峰夜市 ⇄ 商圈）',
    frequency: '每 20 分钟一班',
    serviceHours: '18:00 – 23:00',
    fare: '全员公益免费乘坐',
    stops: ['国际网球中心', '网球不夜城市集', '文峰公园夜场', '文峰河畔夜市', '中百广场/国际影城'],
    startAddress: '温泉街道网球大道1号北广场夜班乘车点',
    lng: 113.1135,
    lat: 31.0172,
    highlight: '夜场打完球不用开车，放心吃烧烤喝精酿安全回酒店',
  },
]

export const OUTDOOR_TRAILS: OutdoorTrail[] = [
  {
    id: 'trail-huiting',
    mode: '骑行路线',
    name: '惠亭湖环湖生态绿道骑行线',
    distanceKm: '14.5 km',
    duration: '建议 1.5 小时',
    difficulty: '★ 轻松平缓（全柏油绿道）',
    oxygen: '负氧离子 3,200/cm³',
    elevation: '累计爬升 65m',
    photo: '/images/illustrations/wetland.webp',
    startPoint: '惠亭湖湿地公园东门驿站（可租公路/山地车）',
    address: '湖北省荆门市京山市温泉街道惠亭湖环湖绿道东起点',
    lng: 113.0912,
    lat: 31.0456,
    supplyStations: '沿途设 3 处骑行补给驿站（免费打气/饮水/冰毛巾）',
    desc: '一线湖景与水杉林荫交织，全程无机动车干扰，支持驿站扫码租车与异地还车，特别适合赛后有氧恢复骑行。',
    audioScript: '欢迎开启14.5公里惠亭湖环湖生态骑行！前方3公里处为水杉鹭鸟观景平台，沿途共有三座补给驿站提供免费饮水与打气服务，祝您骑行愉快。',
  },
  {
    id: 'trail-wenfeng',
    mode: '生态徒步',
    name: '文峰山轻徒步观景环线（俯瞰网红球场）',
    distanceKm: '5.2 km',
    duration: '建议 1.2 小时',
    difficulty: '★★ 休闲轻徒步（石阶+林道）',
    oxygen: '负氧离子 2,900/cm³',
    elevation: '累计爬升 180m',
    photo: '/images/illustrations/forest.webp',
    startPoint: '文峰公园北侧登山步道口',
    address: '湖北省荆门市京山市新市街道文峰山森林步道入口',
    lng: 113.1142,
    lat: 31.0168,
    supplyStations: '半山观景亭设直饮水点与休憩长椅',
    desc: '就在城区文峰公园网球场旁，步行即可上山！登顶文峰塔观景台可360°俯瞰京山城区与网球公园全景。',
    audioScript: '您正沿着文峰山森林步道攀登，全程5.2公里约需1小时10分钟。登顶观景台后向北远眺，整片文峰公园网球场与京山河风光尽收眼底。',
  },
  {
    id: 'trail-lulin',
    mode: '生态徒步',
    name: '绿林山美人谷溪谷吸氧徒步线',
    distanceKm: '6.8 km',
    duration: '建议 2.2 小时',
    difficulty: '★★ 亲水负氧离子徒步',
    oxygen: '负氧离子 3,500+/cm³',
    elevation: '累计爬升 140m',
    photo: '/images/albums/trail-lulin-1.webp',
    startPoint: '绿林山美人谷景区南门栈道',
    address: '湖北省荆门市京山市绿林镇美人谷游客中心',
    lng: 112.9762,
    lat: 31.3418,
    supplyStations: '沿溪设 2 处山泉茶歇驿站与急救点',
    desc: '全程紧贴翡翠溪流与瀑布叠水，森林遮阴率超90%，空气清冽甘甜，是球友团建徒步与夏季避暑的金牌线路。',
    audioScript: '欢迎步入绿林山美人谷溪谷徒步线，全程6.8公里沿翡翠溪水穿行，负氧离子浓度全城最高，非常适合比赛间隙深度放松心肺。',
  },
]
