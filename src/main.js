/**
 * References:
 *  - LangChain JS Overview: https://docs.langchain.com/oss/javascript/langchain/overview
 *  - Vite + Vue 3 setup
 * Overview:
 *  Initializes Vue app with Pinia and vue-i18n, sets up theme variables, and mounts App.
 * Security/Performance:
 *  No secrets are used in client code. LLM requests are proxied to server.
 */
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createI18n } from 'vue-i18n'
import App from './App.vue'
import './styles/theme.css'
import { messages } from './i18n'

const pinia = createPinia()
const i18n = createI18n({
  legacy: false,
  locale: 'en',
  fallbackLocale: 'en',
  messages,
})

createApp(App).use(pinia).use(i18n).mount('#app')

