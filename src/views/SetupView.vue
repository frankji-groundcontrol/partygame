<script setup>
import { useGameStore } from '../store/game'
import { useI18n } from 'vue-i18n'
import UserManager from '../components/UserManager.vue'

const game = useGameStore()
const { t } = useI18n()

function startGame() {
  if (game.users.length < 2) {
    alert(t('needUsers'))
    return
  }
  game.startGame()
}
</script>

<template>
  <div class="setup-view">
    <div class="card h-full">
      <UserManager />
    </div>
    
    <div class="action-bar">
      <button class="start-btn" @click="startGame" :disabled="game.users.length < 2">
        {{ t('startRound') }} ({{ t('users') }}: {{ game.users.length }})
      </button>
    </div>
  </div>
</template>

<style scoped>
.setup-view {
  display: flex;
  flex-direction: column;
  gap: 24px;
}
.action-bar {
  display: flex;
  justify-content: center;
  padding: 24px;
}
.start-btn {
  font-size: 1.5rem;
  padding: 16px 48px;
  border-radius: 50px;
  background: var(--primary-gradient);
  box-shadow: 0 10px 25px -5px var(--primary-shadow);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.start-btn:hover {
  transform: translateY(-2px) scale(1.05);
  box-shadow: 0 20px 30px -5px var(--primary-shadow);
}
</style>