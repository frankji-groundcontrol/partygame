<script setup>
import { ref } from 'vue'
import { useGameStore } from '../store/game'
import { useI18n } from 'vue-i18n'
const game = useGameStore()
const { t, locale } = useI18n()
const topicPrompt = ref('')
const tonePrompt = ref('')
const topicCount = ref(5)
const toneCount = ref(5)

const manualTopic = ref('')
const manualTone = ref('')
const editingTopic = ref(null) // index of editing topic
const editingTone = ref(null) // index of editing tone

async function genTopics() {
  try {
    const res = await fetch('/api/generate/topics', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: topicPrompt.value, count: topicCount.value, model: import.meta.env.VITE_OPENAI_MODEL, lang: locale.value })
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || 'Server error')
    }
    const data = await res.json()
    game.setTopics([...game.topics, ...(data.topics || [])])
  } catch (e) {
    alert('Generation failed: ' + e.message)
  }
}
async function genTones() {
  try {
    const res = await fetch('/api/generate/tones', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: tonePrompt.value, count: toneCount.value, model: import.meta.env.VITE_OPENAI_MODEL, lang: locale.value })
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || 'Server error')
    }
    const data = await res.json()
    game.setTones([...game.tones, ...(data.tones || [])])
  } catch (e) {
    alert('Generation failed: ' + e.message)
  }
}

function selectTopic(topic) {
  game.selectedTopic = topic
}
function selectTone(tone) {
  if (game.selectedTones.includes(tone)) {
    game.selectedTones = game.selectedTones.filter(t => t !== tone)
  } else {
    game.selectedTones.push(tone)
  }
}

function addManualTopic() {
  if (!manualTopic.value.trim()) return
  const items = manualTopic.value.split(/[,，]/).map(s => s.trim()).filter(Boolean)
  game.topics.push(...items)
  manualTopic.value = ''
}
function addManualTone() {
  if (!manualTone.value.trim()) return
  const items = manualTone.value.split(/[,，]/).map(s => s.trim()).filter(Boolean)
  game.tones.push(...items)
  manualTone.value = ''
}
function editTopic(idx) {
  // Use contenteditable logic in template instead of prompt
  editingTopic.value = idx
}
function saveTopic(idx, event) {
  const newVal = event.target.innerText.trim()
  if (newVal) game.topics[idx] = newVal
  else game.topics.splice(idx, 1)
  editingTopic.value = null
}
function editTone(idx) {
  editingTone.value = idx
}
function saveTone(idx, event) {
  const newVal = event.target.innerText.trim()
  if (newVal) game.tones[idx] = newVal
  else game.tones.splice(idx, 1)
  editingTone.value = null
}
function removeTopic(idx) {
  const item = game.topics[idx]
  if (game.selectedTopic === item) game.selectedTopic = null
  game.topics.splice(idx, 1)
}
function removeTone(idx) {
  const item = game.tones[idx]
  if (game.selectedTones.includes(item)) {
    game.selectedTones = game.selectedTones.filter(t => t !== item)
  }
  game.tones.splice(idx, 1)
}
</script>

<template>
  <div class="row" style="align-items: flex-start">
    <div class="col" style="flex:1">
      <h3>{{ t('topics') }}</h3>
      <div class="row">
        <input v-model="topicPrompt" :placeholder="t('prompt')" />
        <input v-model.number="topicCount" type="number" min="1" :placeholder="t('count')" style="width:100px" />
        <button @click="genTopics">{{ t('generateWithLLM') }}</button>
      </div>
      <div class="row" style="margin-top:4px">
        <input v-model="manualTopic" :placeholder="t('manualAdd')" @keyup.enter="addManualTopic" />
        <button @click="addManualTopic" class="secondary">+</button>
      </div>
      <div class="row" style="margin-top:8px; gap:6px; flex-wrap:wrap">
        <span 
          v-for="(x, i) in game.topics" 
          :key="i" 
          class="card selectable" 
          :class="{ active: game.selectedTopic === x }"
          @click="selectTopic(x)"
          @dblclick="editTopic(i)"
          :title="t('dblClickEdit')"
        >
          <span 
            :contenteditable="editingTopic === i"
            @blur="saveTopic(i, $event)"
            @keydown.enter.prevent="$event.target.blur()"
            style="min-width:10px; outline:none"
            ref="topicRef"
          >{{ x }}</span>
          <span v-if="editingTopic !== i" class="delete-btn" @click.stop="removeTopic(i)">×</span>
        </span>
      </div>
    </div>
    <div class="col" style="flex:1">
      <h3>{{ t('tones') }}</h3>
      <div class="row">
        <input v-model="tonePrompt" :placeholder="t('prompt')" />
        <input v-model.number="toneCount" type="number" min="1" :placeholder="t('count')" style="width:100px" />
        <button @click="genTones">{{ t('generateWithLLM') }}</button>
      </div>
      <div class="row" style="margin-top:4px">
        <input v-model="manualTone" :placeholder="t('manualAdd')" @keyup.enter="addManualTone" />
        <button @click="addManualTone" class="secondary">+</button>
      </div>
      <div class="row" style="margin-top:8px; gap:6px; flex-wrap:wrap">
        <span 
          v-for="(x, i) in game.tones" 
          :key="i" 
          class="card selectable"
          :class="{ active: game.selectedTones.includes(x) }"
          @click="selectTone(x)"
          @dblclick="editTone(i)"
          :title="t('dblClickEdit')"
        >
          <span 
            :contenteditable="editingTone === i"
            @blur="saveTone(i, $event)"
            @keydown.enter.prevent="$event.target.blur()"
            style="min-width:10px; outline:none"
          >{{ x }}</span>
          <span v-if="editingTone !== i" class="delete-btn" @click.stop="removeTone(i)">×</span>
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.selectable { cursor: pointer; transition: all 0.2s; border: 1px solid var(--border); user-select: none; }
.selectable:hover { border-color: var(--primary); }
.active { background: var(--primary); color: white; border-color: var(--primary); }
.secondary { background: var(--muted); }
.delete-btn { font-weight:bold; padding:0 4px; border-radius:50%; background:rgba(0,0,0,0.2); line-height:1; font-size:12px; }
.delete-btn:hover { background:rgba(255,0,0,0.6); color:white; }
</style>

