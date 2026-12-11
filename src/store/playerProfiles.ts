export const skillQuestions = [
  { title: '正拍击球', options: [
    '主要靠手臂挥拍，转体和随挥不连贯，经常漏球或打框。','能稳定回慢速定点球，移动找球较困难。','定点击球失误少，有初步上旋，能进行慢速短回合。','小幅移动时能稳定压深防守，主动变线较困难。','上旋稳定，能用直线或斜线主动打向空档。','跑动中能稳定击球，用快慢节奏打乱对手。','处理难球、失衡或快速跑动时仍能保持动作。','高速对抗中能连续提速，用正手稳定得分。','能用变速、抢点和极限角度，在关键分稳定控制回合。'] },
  { title: '反拍击球', options: [
    '身体僵硬，主要靠挡球，难以控制落点。','能回中路定点球，移动或节奏变化时容易失误。','定点回球稳定，但球偏浅，移动中动作容易变形。','小幅跑动中能控制弧线防守，主动进攻手段较少。','发力顺畅，上旋成型，能变线反击空档。','反手上旋充足，多拍相持中能主动提速。','面对难球也能灵活转换攻防，适应不同节奏。','高强度对抗中反手能稳定反击和得分。','移动与预判精准，极限球和关键分都能从容处理。'] },
  { title: '发球', options: [
    '抛球不稳，主要靠手臂发力，失误多。','动作基本成型，需要明显减速才能发进。','抛球稳定，会平击发球，二发偏软。','能区分一发与二发，二发稳定，以保发为主。','会平击和上旋，能瞄准内角、外角或追身位置。','能变化节奏和旋转，靠发球得分或逼出失误。','熟练运用平击、侧旋和上旋，高压下落点稳定。','常能直接得分，组合丰富，能持续压制接发球。','能针对接发弱点设计发球组合，在关键分保持优势。'] },
  { title: '接发球', options: [
    '缺少准备垫步，反应不及，主要靠本能挡球。','只能接到身边的慢速发球，预判与移动困难。','慢速发球能稳定回接，面对快速或旋转发球易失误。','常规发球能接深，防守稳健，主动反击较少。','正反手接发均衡，能变线打空档，特殊旋转下较被动。','判断准确，能主动抢攻，持续创造破发机会。','面对不同发球能压深、拉开角度或放短。','能提前读出发球意图，把接发作为主要进攻手段。','精通旋转判断与抢点反击，关键破发点仍能稳定发挥。'] },
  { title: '截击球', options: [
    '网前容易僵硬挡球，来球稍快就失误。','了解截击准备动作，只能勉强接到慢速定点球。','定点截击稳定，反手偏弱，移动中质量下降。','小幅移动截击流畅，能在网前稳定过渡。','正反手均衡，能处理轻挡和中速球，极限角度较仓促。','能主动打角度、压深或放短，持续施压。','能处理高低球、贴身球和大角度球，失衡时仍可回击。','熟练加压、卸力和变线，能在单双打中靠截击得分。','擅长预判封堵和终结回合，关键分网前可靠。'] },
  { title: '高压球', options: [
    '看到高球容易慌乱，后退不及时，常空挥或打框。','能处理头顶定点高球，尚不能后退调整。','小幅后退后能打回中路高球，落点控制较弱。','常规挑高球可一拍终结，处理深球和身后球偏保守。','预判准确，能选择重杀或轻吊，落点可控。','能起跳、转身或用反手打高压，对抗中发挥稳定。','轻微失衡时仍有杀伤力，关键分很少失误。','超深、大角度或身后高球也能高质量终结。','能在极限姿态下准确控制落点并执行战术。'] },
  { title: '放小球', options: [
    '主要会发力抽球，刻意放短时容易下网或挑高。','能模仿放短动作，但手感和落点不稳定。','静止时能放慢速短球，移动中难以控制卸力。','小幅移动可打出贴网短球，但动作意图明显。','网前和底线都能隐蔽放短，并随对手站位调整深浅。','能结合长短球变化，让短球落地急停。','能用假动作在被动相持中靠放短改变节奏。','相持中突然放短或接截击，能直接得分或逼出失误。','能针对对手弱点在不同位置放短，关键分仍保持稳定。'] },
]

export function initialRating(answers: number[]) {
  if (answers.length !== 7 || !Array.from(answers).every(a => Number.isInteger(a) && a >= 0 && a < 9)) throw Error('请完成全部七道单选题')
  return 1.5 + Math.round(answers.reduce((sum, value) => sum + value, 0) / answers.length) / 2
}

export interface PlayerProfile {
  id: string
  name: string
  documentType: string
  documentKey: string
  suffix: string
  birth: string
  gender: string
  origin?: string
  country: string
  height: string
  weight: string
  experience: string
  hand: string
  avatar: string
  answers: number[]
  level: number
}

export function playerAge(birth: string, date: string) {
  return Number(date.slice(0, 4)) - Number(birth.slice(0, 4)) - Number(date.slice(5, 10) < birth.slice(5))
}

export function divisionAgeRule(name: string) {
  const youth = name.match(/U(\d+)/i)
  if (youth) {
    const max = Number(youth[1])
    return { min: 0, max, label: max + '周岁及以下' }
  }
  if (name.includes('成人')) return { min: 18, max: Infinity, label: '18周岁及以上' }
  return { min: 0, max: Infinity, label: '未设置年龄限制' }
}

export function eligibility(
  player: PlayerProfile,
  group: { name: string; jstrLevel?: number; jstrMin?: number; jstrMax?: number },
  date: string,
) {
  if (group.jstrLevel !== undefined && player.level !== group.jstrLevel) return '本组要求 JSTR ' + group.jstrLevel.toFixed(1)
  if ((group.jstrMin !== undefined && player.level < group.jstrMin) || (group.jstrMax !== undefined && player.level > group.jstrMax)) {
    return `本组要求 JSTR ${(group.jstrMin ?? 1.5).toFixed(1)}–${(group.jstrMax ?? 5.5).toFixed(1)}`
  }
  const age = playerAge(player.birth, date)
  const rule = divisionAgeRule(group.name)
  if (age > rule.max || age < rule.min) return '开赛日为' + age + '周岁，本组限' + rule.label
  if ((group.name.includes('男子') && player.gender !== '男') || (group.name.includes('女子') && player.gender !== '女')) return '不符合本组性别条件'
  return ''
}
