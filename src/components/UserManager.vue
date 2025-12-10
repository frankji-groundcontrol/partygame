<script setup>
import { ref } from 'vue'
import { useGameStore } from '../store/game'
import { useI18n } from 'vue-i18n'
const game = useGameStore()
const { t } = useI18n()
const name = ref('')
function add() {
  game.addUser(name.value)
  name.value = ''
}
</script>

<template>
  <div>
    <h3>{{ t('users') }}</h3>
    <div class="row">
      <input v-model="name" :placeholder="t('namePlaceholder')" />
      <button @click="add">{{ t('addUser') }}</button>
    </div>
    <div class="row" style="margin-top:8px; gap:6px; flex-wrap:wrap">
      <span v-for="u in game.users" :key="u" class="card" style="padding:6px 8px; display:flex; gap:6px; align-items:center;">
        {{ u }}
        <button @click="game.removeUser(u)" style="background:#ef4444">x</button>
      </span>
    </div>
  </div>
</template>

<style scoped>
</style>

