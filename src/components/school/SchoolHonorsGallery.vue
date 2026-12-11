<script setup lang="ts">
const groups = [
  {
    title: '国际青少年赛场',
    summary: '在成都与武汉两站 ITF 青少年巡回赛中，学校选手均取得女子单打冠军、双打亚军。低年龄组队员也在亚洲团体赛和巴西圣保罗的单打赛场取得佳绩。',
    photos: [
      ['itf-chengdu', 'ITF 青少年巡回赛成都站', '女子单打冠军、女子双打亚军'],
      ['itf-wuhan', 'ITF 青少年巡回赛武汉站', '女子单打冠军、女子双打亚军'],
      ['atf-u12', 'ATF 亚洲青少年网球团体赛', 'U12 女子团体冠军、男子团体亚军'],
      ['sao-paulo', '巴西圣保罗青少年网球赛', '聂梦彤获 U14 女子单打冠军'],
    ],
  },
  {
    title: '全国与省级赛事',
    summary: '从 U10 双打到 U16 团体赛，队员在不同年龄组积累比赛经验。在展板记录的湖北省青少年运动会网球比赛暨省青少年网球锦标赛中，学校收获 10 金、12 银、10 铜。',
    photos: [
      ['city-u16', '首届中国青少年网球城市挑战赛总决赛', 'U16 女子团体冠军'],
      ['city-u14', '第二届中青城全国总决赛', 'U14 女子团体冠军'],
      ['junior-u10', '中国青少年网球周末赛', 'U10 女子双打冠军'],
      ['hubei-games', '湖北省青少年网球锦标赛', '参赛队伍赛后合影'],
    ],
  },
  {
    title: '学校表彰与代表队成绩',
    summary: '学校获评全国群众体育先进单位和荆门市教育系统先进集体。奥运梯队学员代表国家队参加亚洲青少年赛事，毕业生吴汝茜代表湖北队取得全运会女团亚军。',
    photos: [
      ['national-fitness-award', '全国群众体育先进单位', '2021—2024年度表彰奖牌'],
      ['jingmen-education-award', '荆门市教育系统先进集体', '学校获颁的先进集体奖牌'],
      ['atf-qualifier', '2025年 ATF U12 预选赛', '学校奥运梯队学员代表国家队夺冠'],
      ['national-games-team', '第十五届全运会网球女团亚军', '学校毕业生吴汝茜随湖北队获奖'],
    ],
  },
]
</script>

<template>
  <section v-for="group in groups" :key="group.title" class="honor-gallery">
    <h3>{{ group.title }}</h3>
    <p>{{ group.summary }}</p>
    <div class="honor-photos">
      <figure v-for="[image, title, result] in group.photos" :key="image">
        <img :src="`/images/school/honors/${image}.webp`" :alt="title" loading="lazy">
        <figcaption><strong>{{ title }}</strong><span>{{ result }}</span></figcaption>
      </figure>
    </div>
  </section>
</template>

<style scoped>
.honor-gallery {
  padding: clamp(16px, 2vw, 24px);
  border: 1px solid var(--line);
  border-radius: 4px;
  background: white;
}
h3 { margin: 0; font-size: 18px; border-left: 3px solid var(--primary); padding-left: 10px; }
p { margin: 10px 0 16px; color: var(--ink-2); font-size: 14px; line-height: 1.75; }
.honor-photos { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
figure { margin: 0; min-width: 0; }
img { display: block; width: 100%; aspect-ratio: 16 / 10; object-fit: contain; background: var(--surface-soft); border: 1px solid var(--line); border-radius: 3px; }
figcaption { display: grid; gap: 3px; margin-top: 8px; font-size: 14px; line-height: 1.5; }
figcaption span { font-size: 13px; color: var(--ink-2); }
@media (max-width: 800px) {
  .honor-photos { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px 10px; }
}
</style>
