<script setup lang="ts">
const sections = [
  {
    id: 'partnership', title: '政府主导　省校县办', text: '',
    images: ['国家网球奥运后备人才梯队共建协议签约仪式', '湖北省体育局与京山市人民政府签署战略合作协议', '湖北省网球学校教体融合男团参赛队伍', '全国群众体育先进单位奖牌'],
  },
  {
    id: 'learning', title: '学训并重　文体双优',
    text: '采取30人小班制教学模式，坚持文化课学习与网球专业训练并重，以文铸魂、以体强魄，培育兼具扎实文化素养与网球运动技能的复合型人才。',
    images: ['小班教学', '学生在接受专业网球训练', '基层校长和体育骨干教师在校参加培训'],
  },
  {
    id: 'coaching', title: '体教融合　优师名教',
    text: '首创“奥运班—世杰班—国际班—精英班—特长班”五级进阶班型，构建从基础到专业的全链条培养体系。文化课师资精选全市57名教学骨干，面向全国高薪特聘40名资深网球教练、体能康复团队，已为国家、省级训练队输送大批优秀网球运动员，以专业领航助力学子成长。',
    images: ['基层网球教练员培训合影', '学生参赛合影', '师资培训与教研交流'],
  },
  {
    id: 'pathways', title: '多元成才　双向赋能',
    text: '为学生量身打造多维发展路径，既可直通国家、省级专业运动队，逐梦职业赛场；亦可凭借网球特长通过单招迈入高等学府，实现学业与专业的双向提升。',
    images: ['学生网球比赛现场', '全运会女子网球团体颁奖', '学生升学录取材料', '红歌比赛', '学生参加演讲和朗诵活动', '网球队参加国际网球对抗赛'],
  },
  {
    id: 'assessment', title: '动态管理　实绩优先',
    text: '创新制定学生、教师与教练“能进能出，能上能下”的常态化机制，年度考核不达标者，调整分流到其他学校，实现了能者上、平者下、劣者汰的动态管理机制。',
    images: ['动态管理与年度考核示意图'],
  },
]
</script>

<template>
  <div class="feature-board">
    <article v-for="section in sections" :key="section.id" class="feature-row">
      <header class="feature-copy">
        <h3>{{ section.title }}</h3>
        <p v-if="section.text">{{ section.text }}</p>
      </header>
      <div class="board-photos">
        <figure v-for="(caption, i) in section.images" :key="caption">
          <div class="photo-frame">
            <img :src="`/images/school/features/${section.id}-${i + 1}.webp`"
              :class="{ 'full-image': section.id === 'assessment' || (section.id === 'pathways' && i === 2) || (section.id === 'partnership' && i === 3) }"
              alt="" loading="lazy">
          </div>
          <figcaption>{{ caption }}</figcaption>
        </figure>
      </div>
    </article>
  </div>
</template>

<style scoped>
.feature-board {
  background: white;
  border: 1px solid var(--line);
  border-radius: 4px;
  padding-inline: clamp(16px, 2vw, 28px);
}
.feature-row {
  display: grid;
  grid-template-columns: minmax(230px, 1fr) minmax(0, 3fr);
  align-items: start;
  gap: clamp(20px, 2.5vw, 40px);
  padding-block: 26px;
}
.feature-row + .feature-row { border-top: 1px solid var(--line); }
.feature-copy h3 {
  margin: 0;
  padding-left: 10px;
  border-left: 3px solid var(--primary);
  font-size: 18px;
  line-height: 1.3;
  color: var(--ink);
}
.feature-copy p {
  margin: 12px 0 0;
  font-size: 14px;
  line-height: 1.8;
  color: var(--ink-2);
}
.board-photos {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px 12px;
}
figure { min-width: 0; margin: 0; }
.photo-frame {
  aspect-ratio: 16 / 10;
  background: var(--surface-soft);
  border: 1px solid var(--line);
  border-radius: 3px;
  overflow: hidden;
}
.photo-frame img { width: 100%; height: 100%; display: block; object-fit: cover; }
.photo-frame img.full-image { object-fit: contain; background: white; }
figcaption { margin-top: 7px; font-size: 13px; line-height: 1.55; color: var(--ink-2); }
@media (max-width: 1000px) {
  .board-photos { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (max-width: 900px) {
  .feature-row { grid-template-columns: 1fr; gap: 14px; padding-block: 20px; }
}
@media (max-width: 600px) {
  .board-photos { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 10px; }
  .feature-copy h3 { font-size: 17px; }
}
</style>