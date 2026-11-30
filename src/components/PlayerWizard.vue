<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref } from 'vue'
import { initialRating, skillQuestions } from '../store/playerProfiles'
import { savePlayer } from '../store/playerRoster'

const props = defineProps<{ account: string; first?: boolean; continueLabel?: string }>()
const emit = defineEmits<{ saved: [id: string]; cancel: [] }>()
const dialog = ref<HTMLDialogElement>()
const stage = ref(0)
const current = ref(0)
const answers = ref<number[]>(Array(7).fill(-1))
const form = reactive({ name: '', documentType: '居民身份证', number: '', gender: '', birth: '', country: '中国', origin: '', height: '', weight: '', experience: '', hand: '', avatar: '' })
const busy = ref(false)
const error = ref('')
const question = computed(() => skillQuestions[current.value]!)
const today = new Date().toLocaleDateString('sv-SE')
const completed = ref('')
const result = computed(() => answers.value.every(a => a >= 0) ? initialRating(answers.value) : undefined)
onMounted(() => dialog.value?.showModal())

function fillIdentity() {
  form.number = form.number.trim().toUpperCase()
  if (form.documentType !== '居民身份证' || !/^\d{17}[\dX]$/.test(form.number)) return
  form.birth = form.number.slice(6,10) + '-' + form.number.slice(10,12) + '-' + form.number.slice(12,14)
  form.gender = Number(form.number[16]) % 2 ? '男' : '女'
}

async function avatar(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  error.value = ''
  try {
    const image = await createImageBitmap(file)
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 128
    const side = Math.min(image.width, image.height)
    canvas.getContext('2d')!.drawImage(image, (image.width-side)/2, (image.height-side)/2, side, side, 0,0,128,128)
    image.close()
    form.avatar = canvas.toDataURL('image/jpeg', .8)
  } catch { error.value = '图片无法读取，请选择 JPG 或 PNG。' }
}

async function next() {
  error.value = ''
  if (stage.value === 0) {
    if (!form.name.trim() || !form.number.trim()) { error.value = '请填写姓名和证件号。'; return }
    stage.value = 1
  } else if (current.value < 6) {
    current.value++
  } else {
    if (busy.value || result.value === undefined) return
    busy.value = true
    try {
      const { number, ...details } = form
      const data = new TextEncoder().encode(form.documentType + ':' + number.trim().toUpperCase())
      const hash = await crypto.subtle.digest('SHA-256', data)
      const documentKey = Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2,'0')).join('')
      const id = crypto.randomUUID()
      savePlayer(props.account, { ...details, name: form.name.trim(), id, documentKey, suffix: number.slice(-4), answers: [...answers.value], level: result.value })
      completed.value = id
      stage.value = 2
    } catch (e) { error.value = e instanceof Error ? e.message : '资料保存失败，请重试。' }
    finally { busy.value = false }
  }
  await nextTick()
  dialog.value?.querySelector<HTMLElement>('h2')?.focus()
}
</script>

<template>
  <dialog ref="dialog" class="player-wizard" aria-labelledby="player-heading" @cancel.prevent="completed ? emit('saved', completed) : emit('cancel')">
    <header>
      <div><small>{{ first ? '首次注册' : '新增参赛人' }} · {{ form.name || '选手档案' }}</small>
        <h2 id="player-heading" tabindex="-1">{{ ['填写个人信息', 'JSTR 技术等级自评', '初次定级完成'][stage] }}</h2>
      </div>
      <button v-if="!completed" type="button" class="btn-ghost" @click="emit('cancel')">取消</button>
    </header>
    <form v-if="stage < 2" @submit.prevent="next">
      <div v-if="stage === 0" class="player-fields">
        <label>姓名<input v-model.trim="form.name" required maxlength="40" autocomplete="off" /></label>
        <label>证件类型<select v-model="form.documentType"><option>居民身份证</option><option>护照</option><option>港澳台通行证</option></select></label>
        <label>证件号<input v-model.trim="form.number" required :pattern="form.documentType === '居民身份证' ? '[0-9]{17}[0-9Xx]' : '[A-Za-z0-9]{5,25}'" :title="form.documentType === '居民身份证' ? '18位身份证号码' : '5至25位字母或数字'" @blur="fillIdentity" /></label>
        <label>出生日期<input v-model="form.birth" required type="date" :max="today" /></label>
        <label>性别<select v-model="form.gender" required><option value="" disabled>请选择</option><option>男</option><option>女</option></select></label>
        <label>来源地<input v-model.trim="form.origin" required maxlength="80" list="player-origins" placeholder="请选择或输入常住城市" /></label>
        <datalist id="player-origins"><option v-for="city in ['武汉市（省内游客）', '北京市（省外游客）', '深圳市（省外游客）', '荆门市（周边游客）', '京山本地市民']" :key="city" :value="city" /></datalist>
        <label>国籍<input v-model.trim="form.country" required maxlength="40" /></label>
        <label>身高（cm，选填）<input v-model="form.height" type="text" inputmode="decimal" pattern="[0-9]{2,3}([.][0-9])?" /></label>
        <label>体重（kg，选填）<input v-model="form.weight" type="text" inputmode="decimal" pattern="[0-9]{1,3}([.][0-9])?" /></label>
        <label>球龄（选填）<select v-model="form.experience"><option value="">请选择</option><option>不足1年</option><option>1–3年</option><option>3–5年</option><option>5年以上</option></select></label>
        <label>持拍手（选填）<select v-model="form.hand"><option value="">请选择</option><option>右手</option><option>左手</option></select></label>
        <label>头像（选填）<input type="file" accept="image/*" @change="avatar" /></label><img v-if="form.avatar" :src="form.avatar" alt="头像预览" />
      </div>
      <section v-else class="player-question">
        <p>请按实际比赛或对抗中的表现单选。共 7 题，初评级别为 1.5–5.5。</p>
        <progress :value="current + 1" max="7" />
        <fieldset :key="current"><legend>{{ current + 1 }} / 7　{{ question.title }}</legend>
          <label v-for="(text, i) in question.options" :key="i"><input v-model="answers[current]" type="radio" :value="i" required name="skill" /><b>{{ String.fromCharCode(65+i) }}</b>{{ text }}</label>
        </fieldset>
      </section>
      <p v-if="error" role="alert">{{ error }}</p>
      <footer><button v-if="stage === 1" type="button" class="btn-ghost" @click="current ? current-- : stage = 0">上一步</button>
        <button class="btn-primary" :disabled="busy">{{ stage === 0 ? '开始技术自评' : current === 6 ? '提交定级' : '下一题' }}</button>
      </footer>
    </form>
    <section v-else class="player-result"><strong>JSTR {{ result?.toFixed(1) }}</strong><p>{{ form.name }}的单打、双打初评均为此等级，赛事报名时会自动带入。</p>
      <button class="btn-primary" @click="emit('saved', completed)">{{ continueLabel || '使用这位选手' }}</button></section>
  </dialog>
</template>

<style scoped>
.player-wizard { margin: auto; width: min(640px, 94vw); max-height: 90dvh; overflow: auto; padding: 0; border: 0; border-radius: 16px; color: var(--ink); }
.player-wizard::backdrop { background: #122c2480; }
.player-wizard header,.player-wizard footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 16px 24px; }
.player-wizard header { background: #0d624b; color: white; }
.player-wizard header small { color: #d1eadf; }
.player-wizard footer { justify-content: flex-end; position: sticky; bottom: 0; background: white; border-top: 1px solid var(--line); }
.player-fields,.player-question,.player-result { padding: 20px 24px; }
.player-fields { display: grid; grid-template-columns: repeat(auto-fit,minmax(205px,1fr)); gap: 12px 16px; }
.player-fields label { display: grid; gap: 4px; font-weight: 600; }
.player-fields input,.player-fields select { min-width: 0; width: 100%; border: 1px solid var(--line); border-radius: 8px; padding: 8px; }
.player-fields img { height: 52px; border-radius: 50%; }
.player-question progress { width: 100%; height: 6px; accent-color: var(--primary); }
.player-question fieldset { border: none; }
.player-question legend { margin: 12px 0; font-size: 18px; font-weight: 700; }
.player-question label { display: flex; align-items: center; gap: 10px; margin-bottom: 6px; padding: 9px 12px; border: 1px solid var(--line); border-radius: 8px; cursor: pointer; }
.player-question label:has(:checked) { border-color: var(--primary); background: var(--primary-light); }
.player-result strong { font-size: 32px; color: var(--primary); }
.player-result p { margin: 8px 0 18px; }
[role=alert] { color: #a33126; padding: 0 24px; }
</style>
