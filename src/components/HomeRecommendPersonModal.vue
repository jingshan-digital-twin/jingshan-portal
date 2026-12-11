<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { formatPhoneDisplay, type RecommendPersonProfile } from '../data/homeRecommendData'
import ImageLightboxModal, { type LightboxSlide } from './ImageLightboxModal.vue'

const dialog = ref<HTMLDialogElement>()
const lightbox = ref<InstanceType<typeof ImageLightboxModal>>()
const person = ref<RecommendPersonProfile>()
const copyStatus = ref('')

const personGallery = computed<LightboxSlide[]>(() => {
  const p = person.value
  if (!p) return []
  const list: LightboxSlide[] = []
  if (p.image) {
    list.push({ src: p.image, title: `${p.name} · ${p.roleLabel}`, caption: p.summary })
  }
  if (p.detailImages?.length) {
    p.detailImages.forEach((src, idx) => {
      list.push({ src, title: `${p.name} · 服务风采 ${idx + 1}`, caption: p.summary })
    })
  }
  if (p.douyinQrImage) {
    list.push({ src: p.douyinQrImage, title: `${p.name} · 抖音主页`, caption: p.summary })
  }
  return list
})

function openGalleryAt(src: string) {
  const idx = personGallery.value.findIndex((item) => item.src === src)
  if (idx >= 0) lightbox.value?.open(personGallery.value, idx)
  else lightbox.value?.open({ src, title: person.value?.name })
}

async function open(profile: RecommendPersonProfile) {
  person.value = profile
  copyStatus.value = ''
  await nextTick()
  dialog.value?.showModal()
}

function close() {
  dialog.value?.close()
}

async function copyPhone(phone: string) {
  try {
    await navigator.clipboard.writeText(phone)
    copyStatus.value = '号码已复制'
  } catch {
    copyStatus.value = '请选中号码手动复制'
  }
}

defineExpose({ open, close })
</script>

<template>
  <dialog ref="dialog" class="rec-person-dialog" aria-labelledby="rec-person-title" @click.self="close">
    <div v-if="person" class="rec-person-shell">
      <header class="rec-person-head">
        <div class="rec-person-identity">
          <button
            v-if="person.image"
            type="button"
            class="rec-avatar-btn"
            title="点击查看大图"
            aria-label="点击查看高清大图"
            @click="openGalleryAt(person.image)"
          >
            <img class="rec-person-avatar" :src="person.image" :alt="person.name" />
          </button>
          <span v-else class="rec-person-monogram" aria-hidden="true">{{ person.name[0] }}</span>
          <div class="rec-person-meta">
            <div class="rec-person-name-row">
              <h3 id="rec-person-title">{{ person.name }}</h3>
              <span v-if="person.gender" class="rec-person-gender">{{ person.gender }}</span>
            </div>
            <div class="rec-person-tags">
              <span class="rec-person-role">{{ person.roleLabel }}</span>
              <span v-if="person.serviceType" class="rec-person-service">{{ person.serviceType }}</span>
            </div>
          </div>
        </div>
        <button type="button" class="rec-person-close" aria-label="退出详情" @click="close">×</button>
      </header>

      <div class="rec-person-body">
        <!-- 清晰人像预览图（支持点开全屏查看大图） -->
        <button
          v-if="person.image"
          type="button"
          class="rec-hero-photo-btn"
          aria-label="点击全屏查看高清大图"
          @click="openGalleryAt(person.image)"
        >
          <img :src="person.image" :alt="person.name" />
          <span class="rec-photo-hint">点击查看大图</span>
        </button>

        <section v-if="person.phone" class="rec-person-card rec-contact-card">
          <div>
            <h4>联系电话</h4>
            <strong class="rec-phone-num">{{ formatPhoneDisplay(person.phone) }}</strong>
          </div>
          <div class="rec-contact-actions">
            <button type="button" class="rec-btn-copy" @click="copyPhone(person.phone)">复制号码</button>
            <a class="rec-btn-call" :href="`tel:${person.phone}`">电话联系</a>
          </div>
          <small v-if="copyStatus" class="rec-copy-tip" role="status">{{ copyStatus }}</small>
        </section>

        <section v-if="person.summary" class="rec-person-card">
          <h4>身份简介</h4>
          <p>{{ person.summary }}</p>
        </section>

        <section v-if="person.description && person.description !== person.summary" class="rec-person-card">
          <h4>详细介绍</h4>
          <p>{{ person.description }}</p>
        </section>

        <section v-if="person.douyinQrImage" class="rec-person-card rec-qr-card">
          <h4>抖音主页</h4>
          <button
            type="button"
            class="rec-img-btn"
            aria-label="点击放大查看抖音二维码"
            @click="openGalleryAt(person.douyinQrImage)"
          >
            <img class="rec-qr-img" :src="person.douyinQrImage" :alt="`${person.name}的抖音二维码`" />
          </button>
        </section>

        <section v-if="person.detailImages?.length" class="rec-person-card">
          <h4>服务风采</h4>
          <div class="rec-detail-photos">
            <button
              v-for="(img, idx) in person.detailImages"
              :key="img"
              type="button"
              class="rec-img-btn"
              :aria-label="`点击放大查看${person.name}风采图 ${idx + 1}`"
              @click="openGalleryAt(img)"
            >
              <img :src="img" :alt="`${person.name}介绍配图 ${idx + 1}`" />
            </button>
          </div>
        </section>
      </div>
    </div>

    <ImageLightboxModal ref="lightbox" />
  </dialog>
</template>

<style scoped>
.rec-person-dialog {
  margin: auto;
  width: min(500px, calc(100vw - 28px));
  max-height: 88dvh;
  padding: 0;
  border: 1px solid rgba(15, 38, 31, 0.14);
  border-radius: 8px;
  background: #f5f7f5;
  color: #0f261f;
  box-shadow: 0 24px 60px rgba(7, 30, 22, 0.24);
  overflow: hidden;
}

.rec-person-dialog::backdrop {
  background: rgba(7, 24, 18, 0.48);
  backdrop-filter: blur(4px);
}

.rec-person-shell {
  display: flex;
  flex-direction: column;
  max-height: 88dvh;
}

.rec-person-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 20px;
  background: #ffffff;
  border-bottom: 1px solid rgba(15, 38, 31, 0.08);
}

.rec-person-identity {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}

.rec-avatar-btn {
  padding: 0;
  border: 0;
  background: transparent;
  border-radius: 8px;
  overflow: hidden;
  cursor: zoom-in;
  flex: none;
}

.rec-person-avatar,
.rec-person-monogram {
  width: 54px;
  height: 54px;
  border-radius: 8px;
  display: block;
}

.rec-person-avatar {
  object-fit: cover;
  object-position: center 20%;
}

.rec-person-monogram {
  display: grid;
  place-items: center;
  background: #e7f4ee;
  color: #0b6b4c;
  font-size: 22px;
  font-weight: 800;
  flex: none;
}

.rec-person-meta {
  min-width: 0;
}

.rec-person-name-row {
  display: flex;
  align-items: baseline;
  gap: 7px;
}

.rec-person-name-row h3 {
  margin: 0;
  font-size: 19px;
  font-weight: 800;
  color: #0e261f;
}

.rec-person-gender {
  font-size: 13px;
  color: #627870;
}

.rec-person-tags {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 5px;
}

.rec-person-role,
.rec-person-service {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
}

.rec-person-role {
  background: #e8f5ef;
  color: #0b6d4e;
}

.rec-person-service {
  background: #f2f4f3;
  color: #465d55;
}

.rec-person-close {
  width: 34px;
  height: 34px;
  border: 0;
  border-radius: 999px;
  background: #f0f4f2;
  color: #3b534b;
  font-size: 22px;
  line-height: 1;
  display: grid;
  place-items: center;
  flex: none;
  transition: background-color 0.16s ease, color 0.16s ease;
}

.rec-person-close:hover {
  background: #e2ece7;
  color: #0e261f;
}

.rec-person-body {
  padding: 16px 20px 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow-y: auto;
}

.rec-hero-photo-btn {
  position: relative;
  flex: none;
  width: 100%;
  height: 248px;
  padding: 0;
  border: 1px solid rgba(15, 38, 31, 0.1);
  border-radius: 6px;
  overflow: hidden;
  background: #0d221c;
  cursor: zoom-in;
}

.rec-hero-photo-btn img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 18%;
  transition: transform 0.35s ease;
}

.rec-hero-photo-btn:hover img {
  transform: scale(1.03);
}

.rec-photo-hint {
  position: absolute;
  right: 10px;
  bottom: 10px;
  padding: 4px 11px;
  border-radius: 999px;
  background: rgba(6, 22, 17, 0.66);
  backdrop-filter: blur(8px);
  color: #ffffff;
  font-size: 12px;
  font-weight: 600;
}

.rec-person-card {
  background: #ffffff;
  border: 1px solid rgba(15, 38, 31, 0.08);
  border-radius: 6px;
  padding: 14px 16px;
}

.rec-person-card h4 {
  margin: 0 0 8px;
  padding-left: 8px;
  border-left: 3px solid #0b7352;
  font-size: 14px;
  font-weight: 700;
  color: #0f261f;
}

.rec-person-card p {
  margin: 0;
  font-size: 14px;
  line-height: 1.75;
  color: #3f5750;
  white-space: pre-line;
}

.rec-contact-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
}

.rec-phone-num {
  font-size: 19px;
  font-weight: 800;
  color: #0c251e;
  font-variant-numeric: tabular-nums;
  user-select: all;
}

.rec-contact-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.rec-btn-copy,
.rec-btn-call {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 34px;
  padding: 0 14px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  transition: background-color 0.16s ease, border-color 0.16s ease;
}

.rec-btn-copy {
  border: 1px solid #c9dcd3;
  background: #ffffff;
  color: #0f5c43;
}

.rec-btn-copy:hover {
  background: #f0f8f4;
  border-color: #0b7352;
}

.rec-btn-call {
  border: 1px solid #0b7352;
  background: #0b7352;
  color: #ffffff;
}

.rec-btn-call:hover {
  background: #085c41;
}

.rec-copy-tip {
  width: 100%;
  font-size: 12px;
  color: #0b7352;
}

.rec-img-btn {
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: zoom-in;
}

.rec-qr-img {
  display: block;
  width: 220px;
  max-width: 100%;
  margin: 4px auto 0;
  border-radius: 6px;
}

.rec-detail-photos {
  display: grid;
  gap: 10px;
}

.rec-detail-photos img {
  display: block;
  width: 100%;
  height: auto;
  border-radius: 4px;
}
</style>
