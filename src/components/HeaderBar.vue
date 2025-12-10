<script setup>
import { useI18n } from 'vue-i18n'
const { locale, t } = useI18n()

function toggleTheme() {
  const isDark = document.documentElement.classList.toggle('dark')
}
function toggleLanguage() {
  locale.value = locale.value === 'en' ? 'cn' : 'en'
}
</script>

<template>
  <div class="row mb-4" style="justify-content: space-between">
    <div class="muted" style="font-weight:600; letter-spacing:0.05em">{{ t('language') }}: {{ locale.toUpperCase() }}</div>
    <div class="row" style="gap:8px">
      <button @click="toggleLanguage" class="secondary">{{ t('language') }}</button>
      <button @click="toggleTheme" class="secondary">{{ t('theme') }}</button>
    </div>
  </div>
</template>

<style scoped>
</style>

