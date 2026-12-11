<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'

const props = withDefaults(
  defineProps<{
    modelValue: string
    options: string[]
    placeholder?: string
    id?: string
    invalid?: boolean
    maxlength?: number
  }>(),
  {
    placeholder: '请选择或输入',
    id: undefined,
    invalid: false,
    maxlength: 120,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const rootRef = ref<HTMLElement | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)
const open = ref(false)
const showAllOnToggle = ref(false)
const activeIdx = ref(-1)

const filteredOptions = computed(() => {
  const q = props.modelValue.trim().toLowerCase()
  if (showAllOnToggle.value || !q) return props.options
  const exact = props.options.some((opt) => opt.toLowerCase() === q)
  if (exact) return props.options
  return props.options.filter((opt) => opt.toLowerCase().includes(q))
})

function onInput(event: Event) {
  const value = (event.target as HTMLInputElement).value
  emit('update:modelValue', value)
  showAllOnToggle.value = false
  open.value = true
  activeIdx.value = -1
}

function onFocus() {
  showAllOnToggle.value = false
  open.value = true
}

function toggleDropdown() {
  if (open.value) {
    open.value = false
    return
  }
  showAllOnToggle.value = true
  open.value = true
  activeIdx.value = -1
  inputRef.value?.focus()
}

function pickOption(opt: string) {
  emit('update:modelValue', opt)
  open.value = false
  activeIdx.value = -1
}

function onKeydown(event: KeyboardEvent) {
  const list = filteredOptions.value
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    if (!open.value) {
      open.value = true
      activeIdx.value = 0
    } else if (list.length > 0) {
      activeIdx.value = (activeIdx.value + 1) % list.length
    }
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    if (open.value && list.length > 0) {
      activeIdx.value = activeIdx.value <= 0 ? list.length - 1 : activeIdx.value - 1
    }
  } else if (event.key === 'Enter' && open.value && activeIdx.value >= 0 && list[activeIdx.value]) {
    event.preventDefault()
    pickOption(list[activeIdx.value]!)
  } else if (event.key === 'Escape') {
    open.value = false
    activeIdx.value = -1
  }
}

function onDocClick(event: MouseEvent) {
  if (!open.value) return
  if (rootRef.value && !rootRef.value.contains(event.target as Node)) {
    open.value = false
    activeIdx.value = -1
  }
}

onMounted(() => window.addEventListener('click', onDocClick))
onUnmounted(() => window.removeEventListener('click', onDocClick))
</script>

<template>
  <div ref="rootRef" class="ef-combo" :class="{ open, invalid }">
    <input
      :id="id"
      ref="inputRef"
      type="text"
      class="f-input ef-combo-input"
      :class="{ 'is-invalid': invalid }"
      :value="modelValue"
      :placeholder="placeholder"
      :maxlength="maxlength"
      role="combobox"
      :aria-expanded="open"
      autocomplete="off"
      @input="onInput"
      @focus="onFocus"
      @keydown="onKeydown"
    />
    <button
      type="button"
      class="ef-combo-caret"
      :aria-label="open ? '收起选项' : '展开选项'"
      tabindex="-1"
      @click.stop="toggleDropdown"
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M6 9l6 6 6-6" />
      </svg>
    </button>

    <ul v-if="open && filteredOptions.length > 0" class="ef-combo-menu" role="listbox">
      <li v-for="(opt, idx) in filteredOptions" :key="opt" role="option" :aria-selected="opt === modelValue">
        <button
          type="button"
          class="ef-combo-option"
          :class="{ selected: opt === modelValue, active: idx === activeIdx }"
          @mousedown.prevent="pickOption(opt)"
        >
          <span>{{ opt }}</span>
          <span v-if="opt === modelValue" class="ef-combo-check" aria-hidden="true">✓</span>
        </button>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.ef-combo {
  position: relative;
  width: 100%;
}

.ef-combo-input {
  padding-right: 34px;
}

.ef-combo-input.is-invalid {
  border-color: var(--red);
  background: #fff9f9;
}

.ef-combo-caret {
  position: absolute;
  top: 1px;
  right: 1px;
  bottom: 1px;
  width: 32px;
  border: none;
  background: transparent;
  color: var(--ink-3);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
  transition: color 0.15s ease, transform 0.15s ease;
}

.ef-combo-caret:hover {
  color: var(--primary);
}

.ef-combo.open .ef-combo-caret svg {
  transform: rotate(180deg);
}

.ef-combo-menu {
  position: absolute;
  left: 0;
  right: 0;
  top: calc(100% + 4px);
  z-index: 60;
  list-style: none;
  background: #ffffff;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius-sm);
  box-shadow: var(--shadow-md);
  max-height: 236px;
  overflow-y: auto;
  padding: 4px;
}

.ef-combo-option {
  width: 100%;
  border: none;
  background: transparent;
  color: var(--ink);
  font-size: 13.5px;
  text-align: left;
  padding: 7px 10px;
  border-radius: 5px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  transition: background-color 0.12s ease, color 0.12s ease;
}

.ef-combo-option:hover,
.ef-combo-option.active {
  background: #eff7f4;
  color: var(--primary-dark);
}

.ef-combo-option.selected {
  background: var(--primary-light);
  color: var(--primary-dark);
  font-weight: 700;
}

.ef-combo-check {
  color: var(--primary);
  font-weight: 800;
}
</style>
