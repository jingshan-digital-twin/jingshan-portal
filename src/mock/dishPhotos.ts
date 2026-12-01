import { albumPair } from './photoAlbums'

export const dishPhotos: Record<string, string | undefined> = {
  '国宝京山桥米锅巴': '/images/dishes/crispy-rice.webp',
  '洪湖粉藕煨龙骨汤': '/images/dishes/lotus-rib-soup.webp',
  '香煎惠亭湖野生刁子鱼': '/images/dishes/pan-fried-fish.webp',
  '嫩煎低脂鸡胸配有机时蔬': '/images/dishes/chicken-breast.webp',
  '绿林山泉散养土鸡汤（整只）': '/images/dishes/chicken-soup.webp',
  '农家柴火腊肉炒鲜春笋': '/images/dishes/bamboo-pork.webp',
  '柴火铁锅原味桥米饭': '/images/dishes/pot-rice.webp',
  '京山花菇滑鸡煲': '/images/dishes/mushroom-chicken.webp',
  '秘制油焖小龙虾（大份）': '/images/dishes/crayfish.webp',
  '现烤鲜牛肉小串（20串）': '/images/dishes/beef-skewers.webp',
  '京山传统解暑米茶（扎）': '/images/dishes/rice-tea.webp',
  '赛后补给轻食沙拉碗': '/images/dishes/salad.webp',
  '温泉鱼头煲（3—4人）': '/images/dishes/fish-head-soup.webp',
  '香煎惠亭湖小白鱼': '/images/dishes/pan-fried-fish.webp',
  '腊味双拼煲仔饭': '/images/dishes/sausage-rice.webp',
  '桥米鸡蓉粥': '/images/dishes/chicken-congee.webp',
  '柴火灶散养土鸡（半只）': '/images/dishes/chicken-noodles.webp',
  '湖水煮活鱼': '/images/dishes/braised-fish.webp',
  '柴火焖鹅（6—8人）': '/images/dishes/braised-goose.webp',
  '山笋炒腊肉': '/images/dishes/bamboo-pork.webp',
  '炭火烤鱼（2—3人）': '/images/dishes/grilled-fish.webp',
  '牛油小串（10串）': '/images/dishes/beef-fat-skewers.webp',
  '油焖大虾（约2斤）': '/images/dishes/crayfish.webp',
  '冰镇京山米茶': '/images/dishes/rice-tea.webp',
}

const menuNames: Record<string, string> = {
  '国宝京山桥米锅巴（招牌必点）': '国宝京山桥米锅巴',
  '洪湖粉藕煨龙骨汤（砂锅）': '洪湖粉藕煨龙骨汤',
  '运动低脂嫩煎鸡胸配有机时蔬': '嫩煎低脂鸡胸配有机时蔬',
  '农家腊肉炒鲜春笋': '农家柴火腊肉炒鲜春笋',
  '柴火铁锅桥米饭（份）': '柴火铁锅原味桥米饭',
  '运动补给轻食沙拉碗': '赛后补给轻食沙拉碗',
}

export function dishAlbum(name: string): string[] {
  if (name === '清炒京山野生葛根粉条') return albumPair('kudzu-noodles')
  const cover = dishPhotos[menuNames[name] ?? name]
  if (!cover) return []
  const key = cover.slice('/images/dishes/'.length, -'.webp'.length)
  return [cover, ...albumPair(key)]
}
