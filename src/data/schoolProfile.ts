export interface SchoolGalleryPhoto {
  id: string
  src: string
  label: string
  caption: string
}

export interface SchoolResourceDigest {
  id: string
  kind: 'pdf' | 'news' | 'anchor'
  badge: string
  tagTone: 'green' | 'blue' | 'gold' | 'accent'
  date: string
  title: string
  summary: string
  meta: string
  pdfUrl?: string
  fileName?: string
  articleId?: string
  anchorSection?: string
  actionLabel: string
}

export interface SchoolFacility {
  title: string
  subtitle: string
  desc: string
  photo: string
}

export interface SchoolCoach {
  id: string
  name: string
  category: 'tennis' | 'fitness'
  role: string
  credentials: string
  photo: string
  highlight: string
  achievements: string[]
}

export interface SchoolTierStep {
  weeklyTrainingHours: number
  level: string
  name: string
  groupSize: string
  feeLabel: string
  target: string
  note?: string
}

export interface SchoolMilestone {
  tag: string
  title: string
  desc: string
  articleId?: string
}

export interface SummerCampTrack {
  name: string
  audience: string
  price: number
  schedule: string
  totalHours: string
  featured?: boolean
}

export const SCHOOL_BASIC = {
  name: '湖北省网球学校',
  enName: 'THE TENNIS SCHOOL OF HUBEI PROVINCE',
  motto: '学训并重 · 文体双优',
  vision: '培育网球精英，打造一流名校',
  badge: '全国体教融合示范校 · 省校县办',
  founded: '2018年9月',
  nature: '全国首批十五年一贯制公办网球特色学校',
  scale: '占地165亩 · 总投资2.4亿元 · 最大办学规模1080人',
  students: '在校学生 593 名（外地生源占比 35%）',
  faculty: '文化课骨干教师 58 名 · 专业网球教练 50 名',
  courts: '80余片红土、硬地、草地全品类室内外专业网球场',
  address: '湖北省荆门市京山市温泉街道文峰大道（中农储农博汇对面 · 毗邻京山国际网球中心）',
  shortAddress: '京山市温泉街道文峰大道（中农储农博汇对面）',
  hotline: '0724-7228866',
  hotlineHours: '每日 08:30–17:30 接听咨询',
  lng: 113.1392,
  lat: 30.9958,
  registrationQr: '/images/hubei-tennis-school-registration.png',
  gatePhoto: '/images/hubei-tennis-school.png',
} as const

export const SCHOOL_GALLERY: SchoolGalleryPhoto[] = [
  {
    id: 'campus-aerial-cover',
    src: '/images/school/campus-aerial-cover.png',
    label: '校园航拍全景',
    caption: '湖北省网球学校教学楼、田径场与网球场航拍全景',
  },
  {
    id: 'hero',
    src: '/images/school/campus-hero.jpg',
    label: '校园全景',
    caption: '湖北省网球学校新校区全景 · 教学区、风雨球馆与多品类专业球场一体化布局',
  },
  {
    id: 'wide',
    src: '/images/school/campus-aerial-wide.jpg',
    label: '网球小镇鸟瞰',
    caption: '毗邻京山国际网球中心主场馆，融入中国·京山网球特色小镇核心区',
  },
  {
    id: 'courts',
    src: '/images/school/campus-courts-overview.jpg',
    label: '专业球场集群',
    caption: '80余片红土、硬地、草地全品类室内外网球场与综合训练馆实景',
  },
  {
    id: 'gate',
    src: '/images/school/campus-gate-front.jpg',
    label: '校门与教学楼',
    caption: '“学训并重、文体双优”——校门广场、教学楼与标准运动场正面视角',
  },
]

export const SCHOOL_HERO_STATS = [
  { value: '165', unit: '亩', label: '占地规模 · 总投资2.4亿元' },
  { value: '80+', unit: '片', label: '红土/硬地/草地专业球场' },
  { value: '801', unit: '枚', label: '国际/全国/省级赛事金牌' },
  { value: '89', unit: '名', label: '升入985/211重点高校' },
]

export const SCHOOL_RESOURCE_DIGESTS: SchoolResourceDigest[] = [
  {
    id: 'doc-summer-camp',
    kind: 'pdf',
    badge: 'PDF 简章',
    tagTone: 'accent',
    date: '夏令营招生',
    title: '湖北省网球学校 夏令营招生简章',
    summary:
      '面向 7–16 岁青少年，每班 4 名学员、120 人/期；设四期 5 天营（7月6日–8月14日），提供全托班（¥6,000）、全训班（¥4,000）、半训班（¥2,400）三种套餐，含核心教练团队与完整课程安排。',
    meta: '官方 PDF 文档 · 支持在线预览与下载',
    pdfUrl: '/docs/hubei-tennis-school-summer-camp.pdf',
    fileName: '湖北省网球学校夏令营招生简章.pdf',
    actionLabel: '查阅夏令营 PDF',
  },
  {
    id: 'doc-admissions-2026',
    kind: 'pdf',
    badge: 'PDF 简章',
    tagTone: 'green',
    date: '2026招生',
    title: '湖北省网球学校 2026年官方招生简章',
    summary:
      '面向全国择优招收小学（34名）、初中（10名）、高中（40名）网球特长生，公示特长班至世杰班六大班型收费标准、CTJ积分与赛事报名条件、校区交通示意图及联系通道。',
    meta: '官方 PDF 文档 · 含招生计划与收费公示',
    pdfUrl: '/docs/hubei-tennis-school-2026-admissions.pdf',
    fileName: '湖北省网球学校2026年招生简章.pdf',
    actionLabel: '查阅招生简章 PDF',
  },
  {
    id: 'news-wu-ruxi',
    kind: 'news',
    badge: '竞技喜报',
    tagTone: 'gold',
    date: '2026-10-19',
    title: '京山小将吴汝茜征战ITF国际赛场，勇夺一金一铜',
    summary:
      '学校培养的优秀毕业生吴汝茜在ITF女子巡回赛W15伊斯兰堡站夺得女双冠军与女单季军，此前亦助力湖北队摘得第十五届全运会女团亚军。',
    meta: '站内专题报道 · 来源：京山网球',
    articleId: '643',
    actionLabel: '阅读赛事报道',
  },
  {
    id: 'news-sun-zichen',
    kind: 'news',
    badge: '校园动态',
    tagTone: 'blue',
    date: '2026-10-26',
    title: '外籍博主探访湖北省网球学校，与10岁省运冠军孙梓宸隔网切磋',
    summary:
      '罗马尼亚博主深入湖北省网球学校沉浸式探校，10岁省运会U10双打冠军孙梓宸主动邀请切磋球技，生动展现京山体教融合的青春风采。',
    meta: '站内专题报道 · 来源：京山网球',
    articleId: '645',
    actionLabel: '阅读探校全文',
  },
]

export const SCHOOL_INTRO_PARAGRAPHS = [
  '湖北省网球学校由湖北省体育局、京山市人民政府共建，2018年9月正式创办，是全国首批十五年一贯制文化教学与专业网球训练一体化发展的公办特色学校，也是湖北省首家“省校县办”体教融合改革示范平台。',
  '学校占地165亩，总投资2.4亿元，最大办学规模1080人，建有80余片红土、硬地、草地全品类室内外标准网球场，配套运动员公寓、营养餐厅、体能训练馆、康复理疗室、多媒体自习室及综合训练馆等现代化功能设施。',
  '现有文化课骨干教师58名（全市在编在岗遴选）、专业网球教练50名（面向全国择优引进），在校学生593名，外地生源占比35%，是省内网球人才集聚、体教融合改革与对外交流的重要窗口。',
]

export const SCHOOL_PROFILE_FACTS = [
  { label: '成立时间', value: '2018年9月（湖北省体育局与京山市人民政府共建）' },
  { label: '学校性质', value: '全国首批十五年一贯制公办网球特色学校' },
  { label: '办学规模', value: '占地165亩 · 总投资2.4亿元 · 在校生593名（外地生源35%）' },
  { label: '场地硬件', value: '80余片红土/硬地/草地室内外专业球场 + 体能馆/康复室' },
  { label: '办学理念', value: '学训并重、文体双优 · 培育网球精英，打造一流名校' },
  { label: '学校地址', value: '京山市温泉街道文峰大道（中农储农博汇对面 · 毗邻京山国际网球中心）' },
]

export const SCHOOL_FACILITIES: SchoolFacility[] = [
  {
    title: '全品类专业球场集群',
    subtitle: '80+片红土 / 硬地 / 草地',
    desc: '涵盖风雨棚、室内恒温馆及法网标准红土、硬地、草地全品类球场，全天候保障训练与赛事。',
    photo: '/images/school/facility-courts.jpg',
  },
  {
    title: '专项体能训练馆',
    subtitle: '科学体能监测与强化',
    desc: '围绕青少年网球专项移动、爆发力、核心稳定性与协调敏捷打造专业化体能训练空间。',
    photo: '/images/school/facility-fitness.jpg',
  },
  {
    title: '运动康复理疗室',
    subtitle: '公益伤病防护与赛后恢复',
    desc: '配备专业康复理疗师与物理治疗设备，开展赛前损伤预防评估、急性处置与系统化康复。',
    photo: '/images/school/facility-rehab.jpg',
  },
  {
    title: '精品教研与文化课堂',
    subtitle: '班额≤30人 · 连续8年教学先进校',
    desc: '文化课纳入国家标准课程体系，联动“李容名师工作室”等名师教研力量，文体齐头并进。',
    photo: '/images/school/facility-coaching.jpg',
  },
  {
    title: '多媒体空调自习室',
    subtitle: '学训无缝衔接',
    desc: '配备安静舒适的多媒体自习空间，晚间与集训期间同步保障文化课巩固及学业答疑。',
    photo: '/images/school/facility-study.jpg',
  },
  {
    title: '运动员营养餐厅',
    subtitle: '科学配餐 · 能量补给',
    desc: '遵循青少年运动员膳食标准，提供高蛋白低脂营养自助餐、鲜果与乳品，守护健康成长。',
    photo: '/images/school/facility-dining.jpg',
  },
]

export const SCHOOL_FACULTY_OVERVIEW = [
  {
    value: '58',
    unit: '名',
    title: '文化课骨干教师',
    desc: '从全市在编在岗教师中择优遴选，依托“李容名师工作室”实行小班精品化教学（≤30人/班）。',
  },
  {
    value: '50',
    unit: '名',
    title: '专业网球教练员',
    desc: '面向全国高薪引进，核心教练具备省专业队、ITF/PTR国际认证及外教联合执教背景。',
  },
  {
    value: '郑洁',
    unit: '名誉校长',
    title: '澳网/温网双大满贯冠军',
    desc: '定期走进校园指导青训梯队建设，同步对接湖北省网球队送教指导与西班牙海外拉练资源。',
  },
]

export const SCHOOL_COACHES: SchoolCoach[] = [
  {
    id: 'li-yang',
    name: '李阳',
    category: 'tennis',
    role: '网球专项教练',
    credentials: '湖北省网球专业队集训运动员 · 国家一级网球运动员 · ITF-D级教练员',
    photo: '/images/school/coach-li-yang.jpg',
    highlight: '2026年省十七运会U8男双及U8-U10男团冠军、多站CTJ-B500/B600单打冠军指导教练',
    achievements: [
      '2026年湖北省第十七届运动会 U8男双冠军（罗尚旻）、男单亚军（罗尚旻）、U8-U10男团冠军（王绍泽）',
      '2026年湖北省青少年网球巡回赛总决赛（CTJ-B600）U8男单冠军（罗尚旻）、U8女单冠军（刘欣湲）',
      '2026年湖北省青少年网球冠军赛 U8男团、女团双冠',
      '2026年“武网杯”“跬步杯”“湖北自由时刻杯”（CTJ-B500）U14女单冠军（杨熙朵、林珈慈）',
      '2026年“李宁·京山杯”青少年网球积分赛第二/四/七站 U8混单及U9混单冠军（罗尚旻）',
    ],
  },
  {
    id: 'zhang-jingsha',
    name: '张京沙',
    category: 'tennis',
    role: '省青训重点项目教练',
    credentials: '湖北省青训重点项目教练组成员 · ITF高级教练班成员 · PTR高水平青少年教练员',
    photo: '/images/school/coach-zhang-jingsha.jpg',
    highlight: '带队斩获中国青少年网球巡回赛A1600双打冠军及多届省锦标赛单双打冠军',
    achievements: [
      '2025年“李宁·京山杯”青少年网球积分赛总决赛（B600）U14组女单、女双冠军',
      '2024年湖北省青少年网球锦标赛（B800）U12组男单、男双冠军',
      '2024年“越通杯”武汉站（B500）U12男单冠军、“华升杯”第一站（B600）U14男单冠军',
      '2023年中国青少年网球巡回赛第5站安徽合肥（A1600）U12组男双冠军',
      '2023年“华升杯”青少年网球总决赛（B800）U10组女单冠军',
    ],
  },
  {
    id: 'wang-xiaole',
    name: '王晓乐',
    category: 'tennis',
    role: '省青训重点项目教练',
    credentials: '湖北省青训重点项目教练组成员 · 国家二级网球运动员 · CTA中级/ITF-C级教练员',
    photo: '/images/school/coach-wang-xiaole.jpg',
    highlight: '2026年湖北省第十七届运动会U14男团、女团双料冠军指导教练',
    achievements: [
      '2026年湖北省第十七届运动会 U14男团、女团双冠军',
      '2026年“郑洁杯”青少年网球巡回赛京山站（CTJ-B600）U14男单冠军（曾煜翔）',
      '2026年“华升杯”“炎黄杯”青少年积分赛（CTJ-B600）U14女单冠军（孟诗涵）',
      '2026 HEAD超新星网球冠军赛京山站（CTJ-B500）U14女单冠军（王梓彤）',
      '第三届中国青少年网球城市挑战赛河南城市赛（CTJ-G1200）U12女团冠军（孟诗涵、石梓涵、徐茗蕊）',
    ],
  },
  {
    id: 'sun-qiaoyuan',
    name: '孙巧元',
    category: 'tennis',
    role: '网球专项教练',
    credentials: '国家二级网球运动员 · 中国第二届青年运动会优秀教练员 · NASM认证体能教练',
    photo: '/images/school/coach-sun-qiaoyuan.jpg',
    highlight: '带队获城市挑战赛G1200女团冠军及小网球年度总决赛A600男双冠军',
    achievements: [
      '第三届中国青少年网球城市挑战赛重庆城市赛（CTJ-G1200）U16女团冠军（张民慧）',
      '2026年贵州省青少年网球锦标赛 U14乙组女子单打冠军（张民慧）',
      '2026中国小网球城市之星挑战赛总决赛（CTJ-A600）U12男双冠军（董建杰）',
      '2026年“李宁·京山杯”第五站（CTJ-B500）U12女双冠军（王若熙）',
      '2026李宁青少年网球挑战赛（CTJ-B500）U12男单冠军（黄贤泽）',
    ],
  },
  {
    id: 'zhu-yunjie',
    name: '祝蕴杰',
    category: 'tennis',
    role: '网球专项教练',
    credentials: '国家二级网球运动员 · ITF-C级教练员',
    photo: '/images/school/coach-zhu-yunjie.jpg',
    highlight: '深耕U8-U12低龄启蒙与精英梯队，培养多名省冠军赛团体与单打冠军',
    achievements: [
      '2026年湖北省第十七届运动会（体校组）U10男双亚军（袁帅）、U12女团亚军（杨雯茜）',
      '2026年湖北省青少年冠军赛（G1200）U10女团冠军、U10男团亚军',
      '2025年湖北省青少年冠军赛 U8组男团冠军（孙梓宸、袁帅、欧阳毅宸、廖友为）',
      '2025年湖北省青少年冠军赛 U8组女团冠军（林诗睿、马艺馨、喻长安）',
      '2025年湖北省青少年巡回赛及锦标赛 U8男单冠军（孙梓宸）、U8女单冠军（林诗睿）',
    ],
  },
  {
    id: 'hu-zhichao',
    name: '胡志超',
    category: 'tennis',
    role: '网球专项教练',
    credentials: 'ITF-D级教练员 · CTAJ/PTCA认证教练',
    photo: '/images/school/coach-hu-zhichao.jpg',
    highlight: '2026年中青巡A2000男双冠军、红土周末赛A1000男单冠军及省十七运会多金教练',
    achievements: [
      '2026年中国青少年网球巡回赛武汉站（CTJ-A2000）U12男双冠军（王逸凡）',
      '2026年中国青少年网球红土周末赛京山站（CTJ-A1000）U12男单冠军（王逸凡）、U14女单亚军（林珈慈）',
      '2026年湖北省第十七届运动会 U12男双冠军（王逸凡、杨隽熙）、U12混双冠军（杨隽熙）、U14混双冠军（魏佳成）',
      '2026年“李宁·京山杯”“郑洁杯”“星际杯”“武网杯”多站U14/U16单双打冠军（魏佳成、林珈慈、杨熙朵）',
    ],
  },
  {
    id: 'wu-jielong',
    name: '吴杰隆',
    category: 'tennis',
    role: '网球专项教练',
    credentials: '国家二级网球运动员 · ITF-C级教练员',
    photo: '/images/school/coach-wu-jielong.jpg',
    highlight: '所带学生4人获国家一级运动员、9人获国家二级运动员，斩获全国中学生A2000冠军',
    achievements: [
      '第13届中国中学生网球锦标赛（CTJ-A2000）高中组女双冠军（肖雨恬）',
      '2026年湖北省青少年网球巡回赛 U17女单冠军、省锦标赛U17女单及混双冠军（肖雨恬）',
      '2025年中国中学生网球联赛总决赛（A1500）初中组女单季军、第三站（A1000）女双冠军',
      '2025年湖北省青少年冠军赛（G1200）U14男团冠军、首届城市挑战赛分区赛U16男团冠军（向远航、叶润初）',
      '累计培养4名国家一级运动员、9名国家二级运动员',
    ],
  },
  {
    id: 'yu-tao',
    name: '余涛',
    category: 'tennis',
    role: '网球与专项体能教练',
    credentials: '国家二级运动员 · ITPA国际网球体能协会教练员 · NASM认证体能教练',
    photo: '/images/school/coach-yu-tao.jpg',
    highlight: '技术与体能双修，所带学员包揽省十七运会U10男双及全国A2000高中女双冠军',
    achievements: [
      '第13届中国中学生网球锦标赛（CTJ-A2000）高中组女双冠军（李思颖）',
      '2026年湖北省第十七届运动会 U10组男双冠军（孙梓宸、周杨硕）',
      '2025年中国小网球城市之星挑战赛年终总决赛（A1000）U10标球组单、双打冠军（汪熙熙）',
      '2025年湖北省青少年网球锦标赛 U18女子单、双打冠军（李思颖）',
      '2026年“华升杯”“李宁·京山杯”“云图智像杯”多站U10男单/男双冠军（孙梓宸）',
    ],
  },
  {
    id: 'zhu-hualong',
    name: '朱华龙',
    category: 'tennis',
    role: '高级职称 · 高中部教练',
    credentials: '高级职称 · 10年高中网球单招教学经验',
    photo: '/images/school/coach-zhu-hualong.jpg',
    highlight: '深耕网球单招升学10年，输送近30名学子考入深圳大学、宁夏大学、武汉体院等高校',
    achievements: [
      '从事高中网球单招教学10年，近30名学生考入深圳大学、宁夏大学、江汉大学、武汉体育学院等知名院校',
      '2020–2024年所带学生参加湖北省青少年网球锦标赛，先后20余人获国家二级运动员证',
      '2025年湖北省青少年网球锦标赛混双亚军，1人获国家一级运动员、1人获国家二级运动员',
      '2019年湖北省青少年网球锦标赛男双冠军，2人获国家一级运动员称号',
    ],
  },
  {
    id: 'wang-zihan',
    name: '汪子晗',
    category: 'tennis',
    role: '高中部教练',
    credentials: '国家二级网球运动员 · ITF-D级教练员 · 高中部教练',
    photo: '/images/school/coach-wang-zihan.jpg',
    highlight: '专注高中阶段竞技突破与等级认证，已培养2名国家一级、10名国家二级运动员',
    achievements: [
      '所带学生2人获得国家一级运动员称号，10人获得国家二级运动员称号',
      '2025年湖北省青少年网球锦标赛 U18混双亚军',
      '2024年湖北省青少年网球锦标赛 U18单打季军',
    ],
  },
  {
    id: 'zhang-jian',
    name: '张俭',
    category: 'fitness',
    role: 'GSCA国家级体能教练',
    credentials: '国家青少年网球集训队体能教练 · 前中国网球国青队/湖北省网球队体能主教练',
    photo: '/images/school/coach-zhang-jian.jpg',
    highlight: '国字号体能专家，持有NASM-PES/CES、DNS&SFMA、PRI姿势修复等多项国际认证',
    achievements: [
      '国家青少年网球集训队体能教练、GSCA体能中心网球运动员专项体能教练',
      '2018–2019年任中国青少年网球国家青年队体能教练',
      '2019–2021年任湖北省网球优秀运动队体能主教练',
      '持有GSCA国家级/高级体能教练、NASM-PES运动表现提升专家、NASM-CES纠正性训练专家及陈方灿博士功能拉伸等认证',
    ],
  },
  {
    id: 'hu-chang',
    name: '胡偿',
    category: 'fitness',
    role: '资深体能教练',
    credentials: '武汉体育学院运动训练硕士研究生 · NASM-YES资格认证',
    photo: '/images/school/coach-hu-chang.jpg',
    highlight: '专注青少年基础与专项体能，助力多名队员在A1500/A1000全国赛中夺冠登台',
    achievements: [
      '武汉体育学院运动训练硕士研究生，长期深耕青少年网球专项体能体系',
      '所带队员获2025年中国青少年网球周末赛西安站（A1000）及京山站（A1000）U10组男女单冠军',
      '所带队员获2025年中国青少年网球周末赛总决赛（A1500）U10女单季军',
      '所带队员获2025年“李宁·京山杯”“英开杯”总决赛（B600）U12/U14单打冠亚军',
    ],
  },
  {
    id: 'gao-zongsheng',
    name: '高宗盛',
    category: 'fitness',
    role: '资深体能教练',
    credentials: '武汉体育学院运动训练硕士研究生 · NASM-YES资格认证 · 5年以上带训经验',
    photo: '/images/school/coach-gao-zongsheng.jpg',
    highlight: '2026年体能指导18名队员累计斩获149人次比赛名次（含冠军52人次、前三名126人次）',
    achievements: [
      '2026年参与体能指导的18名运动员累计获得比赛名次149人次，其中冠军52人次、亚军34人次、季军40人次',
      '2026年按赛事等级统计：CTJ-A级赛事前三名9人次、B级赛事前三名96人次、G级赛事前三名21人次',
      '注重围绕网球个体特点提升移动速度、变向能力、爆发力及核心稳定性',
      '具备国家田径初级教练员证书、高中体育教师资格及红十字救护员资质',
    ],
  },
  {
    id: 'yu-zheshun',
    name: '俞哲顺',
    category: 'fitness',
    role: '资深体能教练',
    credentials: '武汉体育学院运动训练硕士研究生 · 国家二级运动员 · NASM-YES资格认证',
    photo: '/images/school/coach-yu-zheshun.jpg',
    highlight: '带训队员获2026中国小网球年度总决赛U12单双打双冠及省运会团体冠军',
    achievements: [
      '2026年中国小网球城市之星挑战赛京山之星年度总决赛（A600）U12组男单、男双双冠军',
      '2026年中国小网球城市之星挑战赛京山之星年度总决赛（A600）U10组男双冠军、男单亚军',
      '2026年贵州省第十二届运动会竞技组网球比赛混双冠军、团体冠军、乙组女单亚军',
      '2026年湖北省青少年网球冠军赛（G1200）U10组女团冠军',
    ],
  },
  {
    id: 'xu-hong',
    name: '徐虹',
    category: 'fitness',
    role: '康复理疗师',
    credentials: '前国家游泳队随队康复保障 · 运动损伤防护与系统化康复专家',
    photo: '/images/school/coach-xu-hong.jpg',
    highlight: '将康复训练融入日常竞训，保障队员赛前预防、急性应急与赛后科学恢复',
    achievements: [
      '曾服务于国家游泳队，拥有丰富的专业运动队随队康复与保障经验',
      '擅长运动前损伤预防评估、运动中急性损伤应急处理及运动后疲劳快速恢复',
      '针对网球专项常见肩、肘、腕、膝、踝慢性劳损制定系统化康复方案，兼顾止痛与运动表现提升',
    ],
  },
]

export const SCHOOL_SIX_TIERS: SchoolTierStep[] = [
  {
    level: 'L1',
    name: '特长班',
    weeklyTrainingHours: 10,
    groupSize: '8–10人/组',
    feeLabel: '0.85万/学期',
    target: '夯实规范动作与兴趣启蒙，建立校园网球基础体系',
    note: '需注册运动员',
  },
  {
    level: 'L2',
    name: '精英班',
    weeklyTrainingHours: 15,
    groupSize: '6人/组',
    feeLabel: '1.35万/学期',
    target: '强化多球稳定性与战术衔接，面向省市级赛事实战',
    note: '需注册运动员',
  },
  {
    level: 'L3',
    name: '卓越班',
    weeklyTrainingHours: 20,
    groupSize: '4人/组',
    feeLabel: '3万/学期',
    target: '小班精细打磨技战术，冲刺全国A/B类青少年积分赛',
    note: '需注册运动员',
  },
  {
    level: 'L4',
    name: '国际班',
    weeklyTrainingHours: 20,
    groupSize: '4人/组',
    feeLabel: '1.35万/学期',
    target: '对接国际青少年赛事标准，每学期定期考核、动态调整',
    note: '定期考核动态晋降',
  },
  {
    level: 'L5',
    name: '世杰班',
    weeklyTrainingHours: 25,
    groupSize: '4人/组',
    feeLabel: '24万/年',
    target: '高水平定制化全周期职业预备与海内外拉练培养',
    note: '高端定制培养',
  },
  {
    level: 'L6',
    name: '奥运班',
    weeklyTrainingHours: 25,
    groupSize: '梯队选拔',
    feeLabel: '国家梯队共建',
    target: '国家网球奥运后备人才梯队，赴西班牙等海外基地外训',
    note: '择优选拔入选',
  },
]

export const SCHOOL_MEDAL_STATS = [
  { label: '国际青少年赛事金牌', value: 32, unit: '枚', tone: 'gold' },
  { label: '全国赛事金牌', value: 425, unit: '枚', tone: 'green' },
  { label: '省级赛事金牌', value: 344, unit: '枚', tone: 'blue' },
]

export const SCHOOL_TALENT_STATS = [
  { value: '2', unit: '名', label: '运动健将' },
  { value: '36', unit: '名', label: '国家一级运动员' },
  { value: '53', unit: '名', label: '国家二级运动员' },
  { value: '2 / 10 / 9', unit: '人', label: '国青 / 国少 / 省专业队' },
  { value: '89', unit: '名', label: '升入985/211重点高校' },
  { value: '8', unit: '名', label: 'CTJ青少年积分榜第一' },
]

export const SCHOOL_QUALIFICATIONS = [
  { title: '国家网球奥运后备人才梯队共建城市', org: '国家体育总局网球运动管理中心 · 2024年签约' },
  { title: '中国网球协会后备人才培养合作伙伴单位', org: '中国网球协会官方授牌' },
  { title: '2021–2024年度全国群众体育先进单位', org: '国家体育总局表彰' },
  { title: '湖北省体教融合示范区试点 · “61530X行动”重点单位', org: '湖北省体育局 · 湖北省教育厅' },
  { title: '荆门市教育系统先进集体 · 连续8年教学质量先进学校', org: '荆门市 / 京山市教育部门表彰' },
]

export const SCHOOL_MILESTONES: SchoolMilestone[] = [
  {
    tag: '国际赛事',
    title: '奥运梯队学员代表国家队夺得2025年ATF U12预选赛冠军',
    desc: '朱鹏睿、刘思睿、李世珵代表国家队出征亚洲网球联合会（ATF）U12预选赛，一举摘得桂冠，并多次赴西班牙开展海外外训。',
  },
  {
    tag: '全运会 & ITF',
    title: '优秀毕业生吴汝茜助力湖北夺十五运女团亚军，ITF赛场摘一金一铜',
    desc: '2018年入校培养的京山本土小将吴汝茜从青少年走向职业赛场，接连在第十五届全运会与ITF W15国际赛场斩获佳绩。',
    articleId: '643',
  },
  {
    tag: '大满贯交流',
    title: '名誉校长郑洁、WTA名将伊埃拉走进校园与学子互动',
    desc: '澳网/温网双大满贯冠军郑洁担任名誉校长，WTA新星伊埃拉、澳中ACE项目等国际交流活动常态化落地校园。',
  },
  {
    tag: '顶级赛场实践',
    title: '学子担任ATP/WTA职业赛及首届WTCC球童，现场观战武网',
    desc: '组织学生观战武汉网球公开赛为郑钦文加油，选派优秀学员参与ATP/WTA及首届世界网球洲际对抗赛（WTCC）球童服务。',
  },
  {
    tag: '校园风采',
    title: '10岁省运会冠军孙梓宸与外籍博主隔网切磋“出圈”',
    desc: '罗马尼亚博主探校实拍引发广泛关注，展现湖北省网球学校扎实青训功底与开放自信的校园气质。',
    articleId: '645',
  },
]

export const ADMISSIONS_2026_PLAN = [
  {
    stage: '小学部',
    total: 34,
    grades: [
      { grade: '一年级', count: '10名' },
      { grade: '二年级', count: '2名' },
      { grade: '三年级', count: '2名' },
      { grade: '四年级', count: '6名' },
      { grade: '五年级', count: '8名' },
      { grade: '六年级', count: '6名' },
    ],
  },
  {
    stage: '初中部',
    total: 10,
    grades: [
      { grade: '七年级', count: '10名' },
      { grade: '八年级', count: '—' },
      { grade: '九年级', count: '—' },
    ],
  },
  {
    stage: '高中部',
    total: 40,
    grades: [
      { grade: '高一年级', count: '10名' },
      { grade: '高二年级', count: '15名' },
      { grade: '高三年级', count: '15名' },
    ],
  },
]

export const ADMISSIONS_2026_FEES = [
  { name: '世杰班', groupSize: '4人/组', fee: '24万元/年·生', note: '高端定制化全周期培养' },
  { name: '国际班', groupSize: '4人/组', fee: '1.35万元/学期·生', note: '需注册运动员，每学期定期考核、动态调整' },
  { name: '卓越班', groupSize: '4人/组', fee: '3万元/学期·生', note: '需注册运动员' },
  { name: '精英班', groupSize: '6人/组', fee: '1.35万元/学期·生', note: '需注册运动员' },
  { name: '特长班', groupSize: '8–10人/组', fee: '0.85万元/学期·生', note: '需注册运动员' },
  { name: '高中组', groupSize: '6人/组', fee: '2万元/学期·生', note: '需注册运动员，冲刺高校运动训练单招' },
]

export const ADMISSIONS_2026_CONDITIONS = [
  '一年级新生：身体素质优异，身心健康，热爱体育与网球运动，经综合评估择优录取。',
  '其他年级插班及初高中生：原则上须达到中国网球协会 CTJ 全国青少年积分 500 分以上，或获得省级比赛（B类赛事）前 8 名、全国性比赛（A类赛事）前 16 名，经学校综合考核合格后录取。',
]

export const SUMMER_CAMP = {
  pdfUrl: '/docs/hubei-tennis-school-summer-camp.pdf',
  terms: [
    { label: '第一期', checkin: '7月5日 16:00前报到 · 17:00测试分组', training: '7月6日 – 7月10日（5天）' },
    { label: '第二期', checkin: '7月19日 16:00前报到 · 17:00测试分组', training: '7月20日 – 7月24日（5天）' },
    { label: '第三期', checkin: '7月26日 16:00前报到 · 17:00测试分组', training: '7月27日 – 7月31日（5天）' },
    { label: '第四期', checkin: '8月9日 16:00前报到 · 17:00测试分组', training: '8月10日 – 8月14日（5天）' },
  ],
  tracks: [
    {
      name: '套餐一 · 全托班',
      audience: '7–16岁 · 4人小班',
      price: 6000,
      schedule: '每天4小时技术训练 + 1小时体能训练 + 4课时文化课辅导',
      totalHours: '每周训练 25 小时',
      featured: true,
    },
    {
      name: '套餐二 · 全训班',
      audience: '7–16岁 · 4人小班',
      price: 4000,
      schedule: '每天4小时技术训练 + 1小时体能训练',
      totalHours: '每周训练 25 小时',
      featured: true,
    },
    {
      name: '套餐三 · 半训班',
      audience: '7–16岁 · 4人小班',
      price: 2400,
      schedule: '每天2小时技术训练 + 1小时体能训练',
      totalHours: '每周训练 15 小时',
    },
  ] as SummerCampTrack[],
  discounts: [
    '招生规模：每期 120 人（先报先得，额满为止），训练地点为湖北省网球学校新校区，按年龄及技术水平分组训练。',
    '在籍生优惠：湖北省网球学校在籍学生（学籍、注册籍均在校）享受八折优惠（仅限训练费）。',
    '食宿标准：运动员营养均衡合餐 80 元/天（含早、中、晚餐）；住宿费 50 元/天（3人/间宿舍，含早餐）。',
    '退费规则：开营前 7 天可全额退费；开营前 1–6 天可延期或充转课程费用抵扣；开营后个人原因缺席不予退费（每期有半天请假机会，可延期训练）；极端天气等不可抗力取消将全额退款。',
  ],
  dailyModules: [
    { module: '网球技术训练', duration: '2–4小时/天', detail: '4人小班按水平分组，系统强化底线多球、发球、接发球与实战对抗能力' },
    { module: '专项体能与拉伸', duration: '1小时/天', detail: '开训前专业热身、专项体能与训练后静态拉伸，全面提升步法与核心力量' },
    { module: '文化课作业辅导', duration: '4课时/天 · 全托班', detail: '全托班配备下午与晚间作业辅导（16:15–17:15、18:30–20:00）及规律作息管理' },
    { module: '周末全国赛衔接', duration: '自选参赛', detail: '周末可自费报名参加「李宁·京山杯」青少年积分赛（CTJ-B500）及团体赛（CTJ-G1200）' },
  ],
  contacts: [
    { role: '全日制招生咨询', name: '蔡敏（蔡教练）', phone: '158 7299 9230', tel: '15872999230' },
    { role: '夏令营 & 全日制招生', name: '郑老师', phone: '135 5425 1097', tel: '13554251097' },
    { role: '夏令营招生咨询', name: '周老师', phone: '133 1050 9537', tel: '13310509537' },
    { role: '夏令营招生咨询', name: '向老师', phone: '137 7403 1217', tel: '13774031217' },
  ],
}
