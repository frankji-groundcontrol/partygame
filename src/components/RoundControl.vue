<script setup>
import { useGameStore } from '../store/game'
import { useI18n } from 'vue-i18n'
const game = useGameStore()
const { t } = useI18n()

function restart() {
  if (!confirm(t('confirmRestart') || 'Restart game? Users and topics will be kept.')) return
  game.resetRound()
  game.chooser = null
  game.answerer = null
}
function goToChoose() {
  if (!game.chooser || !game.answerer) return
  game.roundStep = 'choose'
}
</script>

<template>
  <div class="col">
    <div class="row" style="justify-content: space-between">
      <div class="row" style="gap:8px">
        <button @click="restart" style="background:#ef4444">{{ t('restart') }}</button>
      </div>
    </div>

    <!-- User Selection Section -->
    <div class="inner-panel mt-4">
      <div class="row" style="gap:20px; flex-wrap:wrap">
        <div class="col" style="flex:1">
          <label class="muted">{{ t('chooser') }}</label>
          <div class="row">
            <button 
              @click="game.rollChooser" 
              class="dice-btn" 
              :disabled="game.users.length===0"
              :title="game.users.length===0 ? t('needUsers') : ''"
            >🎲</button>
            <div class="user-display">{{ game.chooser || '-' }}</div>
          </div>
        </div>
        <div class="col" style="flex:1">
          <label class="muted">{{ t('answerer') }}</label>
          <div class="row">
            <button 
              @click="game.rollAnswerer" 
              class="dice-btn" 
              :disabled="!game.chooser || game.users.length < 2"
              :title="(!game.chooser || game.users.length < 2) ? t('needUsers') : ''"
            >🎲</button>
            <div class="user-display">{{ game.answerer || '-' }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Next Step Action -->
    <div class="row mt-4" style="justify-content: center">
      <button 
        class="primary-btn" 
        @click="goToChoose" 
        :disabled="!game.chooser || !game.answerer"
      >
        {{ t('nextSelectTopic') }} →
      </button>
    </div>
  </div>
</template>

<style scoped>
.inner-panel {
  background: var(--bg-input);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 16px;
}
.dice-btn { font-size: 1.2em; padding: 4px 10px; background: #8b5cf6; }
.user-display {
  font-size: 1.1em; font-weight: bold; padding: 6px 12px;
  border-bottom: 2px solid var(--accent-blue); min-width: 100px;
  color: var(--fg-primary);
}
button:disabled { opacity: 0.5; cursor: not-allowed; }
</style>

