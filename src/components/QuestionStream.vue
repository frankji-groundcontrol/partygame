<script setup>
import { useGameStore } from '../store/game'
import { useI18n } from 'vue-i18n'
const game = useGameStore()
const { t } = useI18n()
</script>

<template>
  <div>
    <h3>{{ t('question') }}</h3>
    <div class="card" style="min-height:80px; white-space:pre-wrap">
      <span v-if="game.loadingQuestion" class="muted">...</span>
      {{ game.questionStream }}
    </div>
  </div>
</template>

<style scoped>
</style>

