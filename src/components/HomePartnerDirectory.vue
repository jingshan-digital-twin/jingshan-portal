<script setup lang="ts">
import ImageLightboxModal from './ImageLightboxModal.vue'
import { computed, nextTick, ref } from 'vue'
import { resourceCatalog, resourceLoadError, type PortalResource } from '../data/resourceCatalog'

const entries = [
  { title: '一对一网旅管家', lines: ['一对一', '网旅管家'], role: '网旅管家' },
  { title: '自媒体推荐官', lines: ['自媒体', '推荐官'], role: '网球推介官' },
] as const
type Entry = (typeof entries)[number]
const dialog = ref<HTMLDialogElement>()
const lightbox = ref<InstanceType<typeof ImageLightboxModal>>()
const active = ref<Entry>(entries[0])
const selected = ref<PortalResource>()
const query = ref('')
const copyStatus = ref('')
const roleLabel = computed(() => active.value.role === '网旅管家' ? '网旅管家' : '网球推荐官')
const backButton = ref<HTMLButtonElement>()
let profileTrigger: HTMLButtonElement | null = null

const results = computed(() => {
  const term = query.value.trim().toLocaleLowerCase()
  return resourceCatalog.filter(person => person.code === '0310'
    && person.fields['服务角色'] === active.value.role
    && (person.name + (person.fields['简介'] || '') + person.description).toLocaleLowerCase().includes(term))
})

async function show(entry: Entry) {
  active.value = entry
  query.value = ''
  selected.value = undefined
  await nextTick()
  dialog.value?.showModal()
  dialog.value?.querySelector('.directory-list')?.scrollTo(0, 0)
}

async function profile(person: PortalResource, event: MouseEvent) {
  profileTrigger = event.currentTarget as HTMLButtonElement
  copyStatus.value = ''
  selected.value = person
  await nextTick()
  backButton.value?.focus()
}

async function copyPhone(phone: string) {
  try {
    await navigator.clipboard.writeText(phone)
    copyStatus.value = '号码已复制'
  } catch {
    copyStatus.value = '请选中号码手动复制'
  }
}

async function backToList() {
  selected.value = undefined
  await nextTick()
  profileTrigger?.focus({ preventScroll: true })
}
</script>

<template>
  <aside class="partner-tools" aria-label="京网特色服务">
    <button
      v-for="entry in entries"
      :key="entry.role"
      type="button"
      class="partner-tool-btn"
      aria-haspopup="dialog"
      :aria-label="entry.title"
      @click="show(entry)"
    >
      <span class="partner-tool-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <g v-if="entry.role === '网旅管家'"><path d="M4 13v-2a8 8 0 0 1 16 0v5a4 4 0 0 1-4 4h-3"/><rect x="3" y="10" width="4" height="7" rx="2"/><rect x="17" y="10" width="4" height="7" rx="2"/></g>
          <g v-else><path d="M4 9h5l10-5v15L9 14H4zM6 14l2 6h3l-2-6M22 9v5"/></g>
        </svg>
      </span>
      <span class="partner-tool-label">
        <span v-for="line in entry.lines" :key="line">{{ line }}</span>
      </span>
    </button>
  </aside>
  <dialog ref="dialog" class="partner-directory" aria-labelledby="partner-directory-title" @click.self="dialog?.close()">
    <section class="directory-shell">
      <header>
        <button v-if="selected" ref="backButton" type="button" class="profile-link" aria-label="返回名单" @click="backToList">‹ 返回</button>
        <h2 id="partner-directory-title">{{ selected ? '服务伙伴详情' : active.title }}</h2>
        <button type="button" class="btn-ghost" @click="dialog?.close()">关闭</button>
      </header>
      <article v-if="selected" class="person-detail">
        <div class="detail-card person-heading">
          <button
            v-if="selected.image"
            type="button"
            class="photo-zoom-trigger"
            aria-label="点击查看大图"
            @click="lightbox?.open({ src: selected.image, title: selected.name, caption: selected.fields['简介'] || roleLabel })"
          >
            <img :src="selected.image" :alt="selected.name" />
          </button>
          <span v-else class="monogram" aria-hidden="true">{{ selected.name[0] }}</span>
          <div>
            <h3>{{ selected.name }} <small class="gender">{{ selected.fields['性别'] }}</small></h3>
            <span class="role-label">{{ roleLabel }}</span>
            <small>京山网球</small>
          </div>
        </div>
        <section v-if="selected.servicePhone" class="detail-card contact-card">
          <div><h4>联系方式</h4><span class="phone">{{ selected.servicePhone }}</span></div>
          <div class="contact-actions">
            <button type="button" class="copy" @click="copyPhone(selected.servicePhone)">复制</button>
            <a class="call" :href="'tel:' + selected.servicePhone">电话联系</a>
          </div>
          <small v-if="copyStatus" role="status">{{ copyStatus }}</small>
        </section>
        <section v-if="selected.fields['简介']" class="detail-card">
          <h4>简介</h4><p>{{ selected.fields['简介'] }}</p>
          <img
            v-if="selected.douyinQrImage"
            class="detail-photo douyin-code zoomable-img"
            :src="selected.douyinQrImage"
            :alt="selected.name + '的抖音二维码'"
            @click="lightbox?.open({ src: selected.douyinQrImage, title: selected.name + ' · 抖音主页' })"
          />
        </section>
        <section v-if="selected.description && selected.description !== selected.fields['简介']" class="detail-card">
          <h4>详细介绍</h4><p>{{ selected.description }}</p>
          <img
            v-for="(image, index) in selected.detailImages"
            :key="image"
            class="detail-photo zoomable-img"
            :src="image"
            :alt="selected.name + '的介绍配图 ' + (index + 1)"
            @click="lightbox?.open({ src: image, title: selected.name })"
          />
        </section>
      </article>
      <input v-show="!selected" v-model="query" type="search" placeholder="搜索姓名或简介" aria-label="搜索姓名或简介" />
      <div v-show="!selected" class="directory-list">
        <div class="result-heading"><h3>{{ roleLabel }}</h3><small>{{ results.length }} 位伙伴</small></div>
        <p v-if="!results.length" role="status">{{ resourceLoadError || '没有找到符合条件的伙伴' }}</p>
        <article v-for="person in results" :key="person.id">
          <div class="person-heading">
            <img v-if="person.image" :src="person.image" alt="" />
            <span v-else class="monogram" aria-hidden="true">{{ person.name[0] }}</span>
            <div><strong>{{ person.name }} <small class="gender">{{ person.fields['性别'] }}</small></strong><span class="role-label">{{ roleLabel }}</span></div>
          </div>
          <div class="summary-row">
            <p v-if="person.fields['简介'] || person.description">{{ person.fields['简介'] || person.description }}</p>
            <button class="profile-link" :aria-label="'查看' + person.name + '的完整介绍'" @click="profile(person, $event)">查看完整介绍 ›</button>
          </div>
          <div v-if="person.servicePhone" class="list-contact">
            <span class="phone">{{ person.servicePhone }}</span>
            <a class="call" :href="'tel:' + person.servicePhone">立即联系</a>
          </div>
        </article>
      </div>
    </section>
    <ImageLightboxModal ref="lightbox" />
  </dialog>
</template>

<style scoped>
.partner-tools {
  position: fixed;
  z-index: 80;
  right: 8px;
  bottom: max(24px, 6vh);
  width: 58px;
  padding: 5px 3px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid rgba(11, 88, 63, 0.14);
  border-radius: 8px;
  box-shadow: 0 12px 32px rgba(8, 36, 27, 0.12), 0 2px 6px rgba(8, 36, 27, 0.05);
}
.partner-tool-btn {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  width: 100%;
  padding: 7px 2px;
  background: transparent;
  color: #164436;
  border: 0;
  border-radius: 5px;
  font: 600 10.5px/1.28 'PingFang SC', 'Microsoft YaHei UI', 'Microsoft YaHei', sans-serif;
  transition: background-color 0.2s ease, color 0.2s ease;
}
.partner-tool-btn + .partner-tool-btn::before {
  content: '';
  position: absolute;
  top: -2px;
  left: 6px;
  right: 6px;
  height: 1px;
  background: rgba(15, 38, 31, 0.08);
}
.partner-tool-btn:hover {
  background: #edf7f2;
  color: #07593f;
}
.partner-tool-icon {
  width: 30px;
  height: 30px;
  border-radius: 6px;
  background: #f1f7f4;
  color: #0b7352;
  display: grid;
  place-items: center;
  transition: background-color 0.2s ease, color 0.2s ease, transform 0.2s ease;
}
.partner-tool-btn:hover .partner-tool-icon {
  background: #0b7352;
  color: #ffffff;
  transform: translateY(-1px);
}
.partner-tools svg {
  width: 17px;
  height: 17px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linejoin: round;
  stroke-linecap: round;
}
.partner-tool-label {
  display: flex;
  flex-direction: column;
  align-items: center;
  white-space: nowrap;
}
@media (max-width: 1410px) and (min-width: 701px) {
  .partner-tools {
    right: 0;
    width: 54px;
    border-right: 0;
    border-radius: 8px 0 0 8px;
  }
}
.partner-directory { margin: auto 14px auto auto; width: min(440px, calc(100vw - 28px)); max-height: 90dvh; padding: 0; border: 1px solid #cce0d5; border-radius: 16px; color: #193a2e; background: #f3f7f4; }
.partner-directory::backdrop { background: #112a234d; }
.directory-shell { padding: 18px; display: flex; flex-direction: column; gap: 12px; height: min(710px, 88dvh); }
.directory-shell header, .result-heading { display: flex; align-items: center; justify-content: space-between; }
.directory-shell h2, .directory-shell h3 { margin: 0; }
.directory-shell h2 { font-size: 21px; }
.directory-shell small { display: block; color: #577065; font-size: 12px; font-weight: 400; }
.directory-shell .gender { display: inline; margin-left: 4px; }
.directory-shell input { width: 100%; padding: 10px 12px; border: 1px solid #cdded4; border-radius: 8px; }
.directory-list { overflow-y: auto; overscroll-behavior: contain; min-height: 0; }
.directory-list article { margin-top: 9px; padding: 14px; background: white; border: 1px solid #dbe8df; border-radius: 10px; }
.person-heading { display: flex; align-items: center; gap: 10px; }
.person-heading img, .monogram { width: 42px; height: 42px; border-radius: 10px; object-fit: cover; }
.monogram { display: grid; place-items: center; color: #256a50; background: #e3f1e8; font-size: 19px; }
.summary-row { display: flex; align-items: baseline; gap: 10px; margin-top: 5px; }
.summary-row p { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; min-width: 0; margin: 0; color: #52675d; font-size: 14px; }
.summary-row .profile-link { flex: none; margin-left: auto; }
.profile-link { background: none; border: 0; padding: 4px 0; color: #09734c; }
.role-label { display: table; margin: 3px 0; padding: 1px 6px; color: #257047; background: #edf5ef; font-size: 12px; }
.person-detail { display: grid; gap: 10px; align-content: start; overflow-y: auto; min-height: 0; }
.detail-card { padding: 15px; background: white; border: 1px solid #e2ebe5; border-radius: 10px; }
.douyin-code { width: 260px; }
.detail-photo { display: block; max-width: 100%; height: auto; margin: 10px auto 0; }
.zoomable-img { cursor: zoom-in; border-radius: 6px; }
.photo-zoom-trigger { padding: 0; border: 0; background: transparent; cursor: zoom-in; border-radius: 10px; overflow: hidden; flex: none; }
.photo-zoom-trigger img { display: block; width: 66px; height: 66px; object-fit: cover; object-position: center 20%; }
.detail-card h4 { margin: 0 0 8px; padding-left: 7px; border-left: 3px solid #198550; font-size: 15px; }
.detail-card p { white-space: pre-line; line-height: 1.8; margin: 0; }
.detail-card.person-heading img { width: 66px; height: 66px; }
.contact-card, .list-contact, .contact-actions { display: flex; align-items: center; gap: 8px; }
.contact-card, .list-contact { justify-content: space-between; flex-wrap: wrap; }
.contact-card small { width: 100%; }
.list-contact { border-top: 1px solid #e4ece6; margin-top: 4px; padding-top: 7px; }
.phone { font-variant-numeric: tabular-nums; color: #4b6557; user-select: all; }
.call, .copy { display: inline-flex; align-items: center; padding: 7px 13px; border: 1px solid #16824a; border-radius: 20px; background: #16824a; color: white; font-size: 13px; font-weight: 600; line-height: 1.4; text-decoration: none; }
.copy { background: white; color: #176b45; border-color: #cbdad0; }
@media (max-width: 700px) {
  .partner-tools { position: static; width: auto; flex-direction: row; justify-content: center; gap: 8px; padding: 8px 12px; border-radius: 0; border-inline: 0; box-shadow: none; background: white; }
  .partner-tool-btn { flex-direction: row; justify-content: center; width: auto; flex: 1; min-height: 42px; padding: 6px 10px; border: 1px solid #d5e5dd; }
  .partner-tool-btn + .partner-tool-btn::before { display: none; }
  .partner-tool-label { flex-direction: row; font-size: 12.5px; }
  .partner-directory { width: calc(100% - 16px); margin: auto; }
  .directory-shell { padding: 12px; }
}
</style>
