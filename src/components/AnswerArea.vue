<script setup>
import { ref } from 'vue'
import { useGameStore } from '../store/game'
import { useI18n } from 'vue-i18n'
const game = useGameStore()
const { t, locale } = useI18n()
const answer = ref('')
const stylePrompt = ref('')
const styleCount = ref(5)
const manualStyle = ref('')
const editingStyle = ref(null)

function submit() {
  if (!game.selectedStyle) {
    alert(t('selectStyleFirst') || 'Please select a style first')
    return
  }
  game.streamComment(answer.value, game.selectedStyle, locale.value)
}

async function genStyles() {
  try {
    const res = await fetch('/api/generate/styles', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: stylePrompt.value, count: styleCount.value, model: import.meta.env.VITE_OPENAI_MODEL, lang: locale.value })
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || `Server error (${res.status})`)
    }
    const data = await res.json()
    game.setStyles([...game.styles, ...(data.styles || [])])
  } catch (e) {
    alert('Generation failed: ' + e.message)
  }
}

function addManualStyle() {
  if (!manualStyle.value.trim()) return
  const items = manualStyle.value.split(/[,，]/).map(s => s.trim()).filter(Boolean)
  game.styles.push(...items)
  manualStyle.value = ''
}

function selectStyle(s) {
  game.selectedStyle = s
}

function editStyle(idx) {
  editingStyle.value = idx
}

function saveStyle(idx, event) {
  const newVal = event.target.innerText.trim()
  if (newVal) game.styles[idx] = newVal
  else game.styles.splice(idx, 1)
  editingStyle.value = null
}

function rollStyle() {
  if (game.styles.length === 0) return
  const idx = Math.floor(Math.random() * game.styles.length)
  game.selectedStyle = game.styles[idx]
}
function removeStyle(idx) {
  const item = game.styles[idx]
  if (game.selectedStyle === item) game.selectedStyle = null
  game.styles.splice(idx, 1)
}
</script>

<template>
  <div>
    <h3>{{ t('yourAnswer') }}</h3>
    <textarea v-model="answer" rows="5" style="width:100%"></textarea>
    
    <div style="margin-top:16px">
      <h3>{{ t('commentStyle') }}</h3>
      
      <!-- Style Generator -->
      <div class="row" style="margin-bottom:8px">
        <input v-model="stylePrompt" :placeholder="t('prompt')" />
        <input v-model.number="styleCount" type="number" min="1" :placeholder="t('count')" style="width:80px" />
        <button @click="genStyles">{{ t('generateWithLLM') }}</button>
      </div>

      <!-- Manual Add -->
      <div class="row" style="margin-bottom:8px">
        <input v-model="manualStyle" :placeholder="t('manualAdd')" @keyup.enter="addManualStyle" />
        <button @click="addManualStyle" class="secondary">+</button>
        <button @click="rollStyle" class="dice-btn" :disabled="game.styles.length===0">🎲</button>
      </div>

      <!-- Style Cards -->
      <div class="row" style="gap:6px; flex-wrap:wrap; margin-bottom:12px">
        <span 
          v-for="(s, i) in game.styles" 
          :key="i" 
          class="card selectable"
          :class="{ active: game.selectedStyle === s }"
          @click="selectStyle(s)"
          @dblclick="editStyle(i)"
          :title="t('dblClickEdit')"
        >
          <span 
      :contenteditable="editingStyle === i"
      @blur="saveStyle(i, $event)"
      @keydown.enter.prevent="$event.target.blur()"
      style="min-width:10px; outline:none"
    >{{ s }}</span>
          <span v-if="editingStyle !== i" class="delete-btn" @click.stop="removeStyle(i)">×</span>
        </span>
      </div>

      <div class="row">
        <button @click="submit" :disabled="!answer || !game.selectedStyle">{{ t('submitAnswer') }}</button>
      </div>
    </div>

    <div class="card" style="min-height:80px; white-space:pre-wrap; margin-top:16px">
      <span v-if="game.loadingComment" class="muted">...</span>
      {{ game.commentStream }}
    </div>
  </div>
</template>

<style scoped>
.selectable { cursor: pointer; transition: all 0.2s; border: 1px solid var(--border); user-select: none; }
.selectable:hover { border-color: var(--primary); }
.active { background: var(--primary); color: white; border-color: var(--primary); }
.secondary { background: var(--muted); }
.dice-btn { font-size: 1.2em; padding: 4px 10px; background: #8b5cf6; }
textarea { width: 100%; box-sizing: border-box; resize: vertical; }
.delete-btn { font-weight:bold; padding:0 4px; border-radius:50%; background:rgba(0,0,0,0.2); line-height:1; font-size:12px; }
.delete-btn:hover { background:rgba(255,0,0,0.6); color:white; }
</style>

