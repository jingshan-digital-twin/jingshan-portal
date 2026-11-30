<script setup lang="ts">
import { splitStarText } from './starText'
defineProps<{ text: string }>()
</script>

<template>
  <template v-for="(part, index) in splitStarText(text)" :key="index"><span v-if="part.star" class="gold-star">{{ part.text }}</span><template v-else>{{ part.text }}</template></template>
</template>
