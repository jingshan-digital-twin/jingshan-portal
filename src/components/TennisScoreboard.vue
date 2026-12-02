<script setup lang="ts">
import type { LiveMatch } from '../types/portal'
defineProps<{ match: LiveMatch }>()
</script>

<template>
  <table class="tennis-board" aria-label="比赛比分">
    <thead><tr>
      <td></td>
      <th v-for="n in match.setsA.length - 1" :key="n" scope="col">第{{ n }}盘</th>
      <th v-if="match.status !== '已完赛'" scope="col">{{ match.setsA.at(-2) === '6' && match.setsB.at(-2) === '6' ? '抢七' : '局内分' }}</th>
    </tr></thead>
    <tbody>
      <tr v-for="side in (['A', 'B'] as const)" :key="side">
        <th scope="row">{{ match[`player${side}`] }}</th>
        <td v-for="(score, i) in match[`sets${side}`].slice(0, -1)" :key="i">{{ score }}</td>
        <td v-if="match.status !== '已完赛'" class="points">{{ match[`sets${side}`].at(-1) }}</td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
.tennis-board { width: 100%; border-spacing: 0 4px; font-variant-numeric: tabular-nums; }
.tennis-board thead th { font-size: 11px; color: #b6d4c5; font-weight: 500; white-space: nowrap; }
.tennis-board tbody th { text-align: left; font-size: 14px; }
.tennis-board td { text-align: center; }
.tennis-board tbody td { width: 3em; font-weight: 700; }
.points { color: var(--lime); background: rgba(196,246,61,.12); border-radius: 4px; }
</style>
