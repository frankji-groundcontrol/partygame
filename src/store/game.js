/**
 * References:
 *  - Pinia docs
 * Overview:
 *  Centralized game state: users, topics, tones, styles, selections, and streaming buffers.
 */
import { defineStore } from 'pinia'

function pickTwoDistinct(arr) {
  if (arr.length < 2) return [null, null]
  const i = Math.floor(Math.random() * arr.length)
  let j = Math.floor(Math.random() * arr.length)
  while (j === i && arr.length > 1) j = Math.floor(Math.random() * arr.length)
  return [arr[i], arr[j]]
}

export const useGameStore = defineStore('game', {
  state: () => ({
    users: [],
    topics: [],
    tones: [],
    styles: [], // Removed default styles
    selectedStyle: null,
    chooser: null,
    answerer: null,
    gameStage: 'setup', // 'setup', 'playing'
    roundStep: 'assign', // 'assign', 'choose', 'question', 'answer'
    selectedTopic: null,
    selectedTones: [], // Changed from selectedTone: null
    questionStream: '',
    commentStream: '',
    loadingQuestion: false,
    loadingComment: false,
  }),
  actions: {
    addUser(name) {
      const n = String(name || '').trim()
      if (!n) return
      if (this.users.some(u => u.toLowerCase() === n.toLowerCase())) return
      this.users.push(n)
    },
    removeUser(name) {
      this.users = this.users.filter(u => u !== name)
    },
    setTopics(list) { this.topics = Array.isArray(list) ? list : [] },
    setTones(list) { this.tones = Array.isArray(list) ? list : [] },
    setStyles(list) { this.styles = Array.isArray(list) ? list : [] },
    randomAssign() {
      const [c, a] = pickTwoDistinct(this.users)
      this.chooser = c
      this.answerer = a
    },
    rollChooser() {
      if (this.users.length === 0) return
      const idx = Math.floor(Math.random() * this.users.length)
      this.chooser = this.users[idx]
      // If chooser happens to be the same as current answerer, clear answerer
      if (this.chooser === this.answerer) this.answerer = null
    },
    rollAnswerer() {
      if (this.users.length < 2) return // Need at least 2 to differ from chooser
      let candidates = this.users.filter(u => u !== this.chooser)
      if (candidates.length === 0) candidates = this.users // Fallback if only 1 user total
      const idx = Math.floor(Math.random() * candidates.length)
      this.answerer = candidates[idx]
    },
    resetRound() {
      this.selectedTopic = null
      this.selectedTones = []
      this.selectedStyle = null
      this.questionStream = ''
      this.commentStream = ''
      this.loadingQuestion = false
      this.loadingComment = false
      this.roundStep = 'assign'
    },
    startGame() {
      if (this.users.length < 2) return
      this.gameStage = 'playing'
      this.resetRound()
    },
    endGame() {
      this.gameStage = 'setup'
      this.resetRound()
    },
    async streamQuestion(lang = 'en') {
      if (!this.selectedTopic || this.selectedTones.length === 0 || !this.answerer) return
      this.questionStream = ''
      this.loadingQuestion = true
      this.roundStep = 'question'
      
      const res = await fetch('/api/generate/question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: this.selectedTopic,
          tone: this.selectedTones.join(', '),
          answerer: this.answerer,
          chooser: this.chooser,
          model: import.meta.env.VITE_OPENAI_MODEL,
          lang,
        }),
      })
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value)
        this.questionStream += chunk
      }
      this.loadingQuestion = false
      this.roundStep = 'answer'
    },
    async streamComment(answer, style, lang = 'en') {
      if (!answer || !style) return
      this.commentStream = ''
      this.loadingComment = true
      const res = await fetch('/api/generate/comment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          answer,
          style,
          model: import.meta.env.VITE_OPENAI_MODEL,
          lang,
        }),
      })
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value)
        this.commentStream += chunk
      }
      this.loadingComment = false
    },
  },
})

