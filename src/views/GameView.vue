<script setup>
import { useGameStore } from '../store/game'
import { useI18n } from 'vue-i18n'
import RoundControl from '../components/RoundControl.vue'
import TopicToneManager from '../components/TopicToneManager.vue'
import QuestionStream from '../components/QuestionStream.vue'
import AnswerArea from '../components/AnswerArea.vue'

const game = useGameStore()
const { t, locale } = useI18n()

function backToSetup() {
  if (confirm('End game and return to setup?')) {
    game.endGame()
  }
}

function confirmTopicSelection() {
  if (!game.selectedTopic || game.selectedTones.length === 0) return
  game.streamQuestion(locale.value)
}
</script>

<template>
  <div class="game-view">
    <!-- Header / Status Bar -->
    <div class="game-header row" style="justify-content: space-between">
      <button class="secondary small" @click="backToSetup">← {{ t('restart') }}</button>
      <div class="round-info">
        <span class="muted">{{ t('roundStatus') }}:</span> 
        <strong>{{ t('step.' + game.roundStep) }}</strong>
      </div>
    </div>

    <!-- Step 1: Assignment -->
    <div v-if="game.roundStep === 'assign'" class="step-container">
      <div class="step-header">
        <h2>{{ t('roundSetup') }}</h2>
        <p class="muted">{{ t('rollDiceAssign') }}</p>
      </div>
      <div class="card">
        <RoundControl />
      </div>
    </div>

    <!-- Step 2: Choose Topic/Tone -->
    <div v-else-if="game.roundStep === 'choose'" class="step-container">
      <div class="step-header">
        <h2>{{ t('selectTopicToneTitle', { chooser: game.chooser }) }}</h2>
        <p class="muted">{{ t('selectTopicToneDesc') }}</p>
      </div>
      <div class="card">
        <TopicToneManager />
      </div>
      <div class="row mt-4" style="justify-content: center; gap: 12px">
        <button class="secondary" @click="game.roundStep = 'assign'">← {{ t('back') }}</button>
        <button 
          @click="confirmTopicSelection" 
          :disabled="!game.selectedTopic || game.selectedTones.length === 0"
        >
          {{ t('generateQuestion') }} →
        </button>
      </div>
    </div>

    <!-- Step 3: Question -->
    <div v-else-if="game.roundStep === 'question'" class="step-container">
      <div class="step-header">
        <h2>{{ t('theQuestion') }}</h2>
        <div class="row" style="justify-content: center; gap: 12px; margin-top: 8px;">
          <span class="badge">{{ game.selectedTopic }}</span>
          <span v-for="tone in game.selectedTones" :key="tone" class="badge secondary">{{ tone }}</span>
        </div>
      </div>
      <div class="card question-card">
        <QuestionStream />
      </div>
      <div class="row mt-4" style="justify-content: center; gap: 12px">
        <button class="secondary" @click="game.roundStep = 'choose'">← {{ t('back') }}</button>
        <button @click="game.roundStep = 'answer'">{{ t('answerAction') }} →</button>
      </div>
    </div>

    <!-- Step 4: Answer -->
    <div v-else-if="game.roundStep === 'answer'" class="step-container">
      <div class="step-header">
        <h2>{{ t('yourTurn', { answerer: game.answerer }) }}</h2>
      </div>
      
      <!-- Question Recap -->
      <div class="card muted-card mb-4">
        <div style="font-style: italic; color: var(--fg-secondary)">"{{ game.questionStream }}"</div>
      </div>

      <div class="card answer-card">
        <AnswerArea />
      </div>
      
      <div class="row" style="justify-content: center; margin-top: 24px; gap: 12px">
        <button class="secondary" @click="game.roundStep = 'question'">← {{ t('back') }}</button>
        <button @click="game.resetRound">{{ t('nextRound') }} →</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.game-view {
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-width: 800px;
  margin: 0 auto;
}
.step-container {
  animation: fadeIn 0.5s ease-out;
}
.step-header {
  text-align: center;
  margin-bottom: 24px;
}
.badge {
  background: var(--primary);
  color: white;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.9rem;
}
.badge.secondary {
  background: var(--secondary-bg);
  color: var(--secondary-fg);
}
.muted-card {
  background: var(--bg-input);
  border: none;
  padding: 16px;
}
.next-btn {
  padding: 12px 32px;
  font-size: 1.1rem;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>