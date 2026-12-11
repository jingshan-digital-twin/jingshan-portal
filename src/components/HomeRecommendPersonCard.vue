<script setup lang="ts">
import type { RecommendCard } from '../data/homeRecommendData'

defineProps<{
  card: RecommendCard
}>()

defineEmits<{
  select: [card: RecommendCard]
}>()
</script>

<template>
  <article
    class="person-card"
    :class="{ 'person-card--driver': card.isDriver }"
    role="button"
    tabindex="0"
    @click="$emit('select', card)"
    @keyup.enter="$emit('select', card)"
  >
    <div class="person-card-head">
      <img
        v-if="card.photo"
        class="person-card-avatar"
        :src="card.photo"
        :alt="card.title"
        loading="lazy"
      />
      <span v-else class="person-card-monogram" aria-hidden="true">{{ card.title[0] }}</span>

      <div class="person-card-info">
        <div class="person-card-name-row">
          <strong class="person-card-name">{{ card.title }}</strong>
          <span v-if="card.personGender" class="person-card-gender">{{ card.personGender }}</span>
        </div>
        <span v-if="card.isDriver" class="person-card-sub">{{ card.subtitle }}</span>
        <span v-else class="person-card-role">{{ card.tag }}</span>
      </div>

      <span v-if="card.isDriver" class="person-card-badge">{{ card.tag }}</span>
    </div>

    <p class="person-card-bio" :title="card.isDriver ? card.driverBio : card.subtitle">
      {{ card.isDriver ? card.driverBio : card.subtitle }}
    </p>

    <div class="person-card-foot">
      <span class="person-card-meta" :class="{ 'person-card-meta--phone': card.isDriver }">{{ card.meta }}</span>
      <span class="person-card-link">查看介绍 →</span>
    </div>
  </article>
</template>

<style scoped>
.person-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 20px;
  background: linear-gradient(160deg, #ffffff 0%, #f8fbf9 100%);
  border: 1px solid rgba(15, 38, 31, 0.08);
  border-radius: 5px;
  cursor: pointer;
  box-shadow: 0 4px 16px rgba(10, 36, 28, 0.045);
  transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.24s ease, border-color 0.22s ease;
}

.person-card--driver {
  padding: 20px 22px;
  background: #ffffff;
}

.person-card:hover {
  transform: translateY(-4px);
  border-color: rgba(11, 115, 82, 0.3);
  box-shadow: 0 16px 34px rgba(10, 36, 28, 0.1);
}

.person-card:focus-visible {
  outline: 2px solid #0b7352;
  outline-offset: 2px;
}

.person-card-head {
  display: flex;
  align-items: center;
  gap: 14px;
}

.person-card-avatar,
.person-card-monogram {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  flex: none;
  border: 2px solid #ffffff;
  box-shadow: 0 4px 12px rgba(8, 36, 27, 0.12);
}

.person-card--driver .person-card-monogram {
  width: 46px;
  height: 46px;
  border: 1px solid rgba(11, 115, 82, 0.18);
  box-shadow: none;
  font-size: 20px;
  transition: background-color 0.2s ease, color 0.2s ease;
}

.person-card--driver:hover .person-card-monogram {
  background: #0b7352;
  color: #ffffff;
}

.person-card-avatar {
  object-fit: cover;
  object-position: center 20%;
}

.person-card-monogram {
  display: grid;
  place-items: center;
  background: #ebf6f1;
  color: #0b6d4e;
  font-size: 24px;
  font-weight: 800;
}

.person-card-info {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.person-card-name-row {
  display: flex;
  align-items: baseline;
  gap: 6px;
}

.person-card-name {
  font-size: 17px;
  font-weight: 800;
  color: #0f261f;
  line-height: 1.25;
}

.person-card-gender {
  font-size: 12.5px;
  color: #6b8179;
}

.person-card-sub {
  font-size: 12.5px;
  color: #637971;
}

.person-card-role,
.person-card-badge {
  display: inline-flex;
  align-items: center;
  width: fit-content;
  padding: 2px 9px;
  border-radius: 999px;
  background: #eaf5ef;
  color: #0b6d4e;
  font-size: 12px;
  font-weight: 600;
}

.person-card-badge {
  margin-left: auto;
  flex: none;
}

.person-card-bio {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.62;
  color: #496159;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 44px;
}

.person-card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px solid rgba(15, 38, 31, 0.07);
}

.person-card-meta {
  font-size: 13px;
  font-weight: 600;
  color: #365047;
  font-variant-numeric: tabular-nums;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.person-card-meta--phone {
  font-size: 15px;
  font-weight: 700;
  color: #0f261f;
}

.person-card-link {
  font-size: 13px;
  font-weight: 600;
  color: #0b7352;
  white-space: nowrap;
  transition: transform 0.2s ease;
}

.person-card:hover .person-card-link {
  transform: translateX(3px);
}

@media (max-width: 780px) {
  .person-card {
    padding: 14px;
  }
  .person-card-avatar,
  .person-card-monogram {
    width: 48px;
    height: 48px;
  }
}
</style>
