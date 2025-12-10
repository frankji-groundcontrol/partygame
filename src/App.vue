<script setup>
import { useGameStore } from './store/game'
import HeaderBar from './components/HeaderBar.vue'
import SetupView from './views/SetupView.vue'
import GameView from './views/GameView.vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const game = useGameStore()
</script>

<template>
  <div class="container">
    <HeaderBar />
    <h1 class="app-title">{{ t('title') }}</h1>
    
    <transition name="fade" mode="out-in">
      <SetupView v-if="game.gameStage === 'setup'" />
      <GameView v-else-if="game.gameStage === 'playing'" />
    </transition>
  </div>
</template>

<style>
.h-full { height: 100%; box-sizing: border-box; }
.app-title { text-align: center; margin-bottom: 32px; }

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

