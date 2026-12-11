<script setup lang="ts">
import { miniProgramGroups } from '../data/miniProgramGroups'
import { usePortalStore } from '../store/usePortalStore'

const { openActionModal } = usePortalStore()
</script>

<template>
  <nav class="footer-services" aria-labelledby="footer-services-title">
    <div class="container services-layout">
      <h2 id="footer-services-title" class="services-title"><span>相关</span><span>链接</span></h2>
      <div>
        <section v-for="group in miniProgramGroups" :key="group.cat" class="service-row">
          <h3>{{ group.cat }}</h3>
          <button
            v-for="app in group.apps"
            :key="app"
            type="button"
            @click="openActionModal({ type: 'miniprogram', appName: app, desc: group.desc })"
          >{{ app }}</button>
        </section>
      </div>
    </div>
  </nav>
</template>

<style scoped>
.footer-services { padding: 12px 0; background: #eaeceb; }
.footer-services + :global(.footer) { margin-top: 0; }
.services-layout {
  width: 1280px;
  max-width: calc(100% - 40px);
  display: grid;
  grid-template-columns: 90px minmax(0, 1fr);
  align-items: center;
  column-gap: 24px;
}
.services-title {
  display: grid;
  justify-items: center;
  margin: 0;
  font-size: 20px;
  line-height: 1.45;
  color: #171a18;
}
.service-row {
  display: grid;
  grid-template-columns: 100px repeat(4, minmax(0, 1fr));
  align-items: baseline;
  gap: 16px;
  padding: 8px 0;
}
.service-row + .service-row { border-top: 1px solid #d8dcda; }
.service-row h3 { margin: 0; color: #171a18; font-size: 15px; font-weight: 700; }
.service-row button {
  width: fit-content;
  padding: 3px 0;
  border: 0;
  background: transparent;
  color: #3b4540;
  font: inherit;
  font-size: 14px;
  text-align: left;
  cursor: pointer;
}
.service-row button:hover, .service-row button:focus-visible { color: #006747; text-decoration: underline; }
@media (max-width: 700px) {
  .services-layout { grid-template-columns: minmax(0, 1fr); }
  .services-title { display: block; font-size: 17px; }
  .service-row { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 12px; }
  .service-row h3 { grid-column: 1 / -1; }
}
</style>
