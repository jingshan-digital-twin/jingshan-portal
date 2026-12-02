<script setup lang="ts">
import { miniProgramGroups } from '../../data/miniProgramGroups'
import { usePortalStore } from '../../store/usePortalStore'

const { openActionModal } = usePortalStore()
</script>

<template>
  <section>
    <div class="service-groups">
      <div v-for="g in miniProgramGroups" :key="g.cat" class="card card-pad service-card">
        <h2 class="service-heading">{{ g.cat }}</h2>
        <div class="service-links">
          <button
            v-for="a in g.apps"
            :key="a"
            class="btn-ghost"
            style="padding: 10px 12px; font-size: 13.5px; text-align: left; white-space: normal; line-height: 1.4"
            @click="openActionModal({ type: 'miniprogram', appName: a, desc: g.desc })"
          >
            {{ a }}
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.service-groups {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr));
  gap: 16px;
}
.service-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.service-heading { margin: 0; font-size: 18px; }
.service-links { display: grid; gap: 8px; }
</style>
