<template>
  <div class="boss-terminal">
    <div class="terminal-header">
      <div class="terminal-tabs">
        <div class="terminal-tab active">
          <span>Terminal</span>
          <span class="tab-close">×</span>
        </div>
      </div>
    </div>
    <div class="terminal-content">
      <div v-for="(line, index) in displayedLines" :key="index" class="terminal-line">
        <span v-if="line.type === 'command'" class="command-prompt">></span>
        <span :class="line.type">{{ line.text }}</span>
      </div>
      <div class="terminal-input">
        <span class="command-prompt">></span>
        <span class="cursor">|</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

interface TerminalLine {
  type: string
  text: string
}

const displayedLines = ref<TerminalLine[]>([])
let intervalId: number

const logTemplates = [
  { type: 'command', text: 'npm run dev' },
  { type: 'success', text: '> VITE v5.0.0  ready in 234 ms' },
  { type: 'command', text: 'Compiling src/chapters/chapter-1.ts...' },
  { type: 'success', text: '✓ Compilation successful (2.3s)' },
  { type: 'command', text: 'Running tests...' },
  { type: 'success', text: '✓ All 42 tests passed' },
  { type: 'command', text: 'npm run build' },
  { type: 'info', text: '> Building production bundle...' },
  { type: 'success', text: '✓ Generated optimized bundle (1.2MB)' },
]

function addLog(): void {
  const template = logTemplates[Math.floor(Math.random() * logTemplates.length)]
  displayedLines.value.push({ ...template })
  
  if (displayedLines.value.length > 15) {
    displayedLines.value.shift()
  }
}

onMounted(() => {
  displayedLines.value = [
    { type: 'command', text: 'npm run dev' },
    { type: 'success', text: '> VITE v5.0.0  ready in 234 ms' },
    { type: 'info', text: '> Development server running at http://localhost:3000' },
  ]
  
  intervalId = window.setInterval(addLog, 3000)
})

onUnmounted(() => {
  if (intervalId) clearInterval(intervalId)
})
</script>

<style scoped>
.boss-terminal {
  height: 140px;
  background: #1e1e1e;
  border-top: 1px solid #3c3c3c;
  display: flex;
  flex-direction: column;
}

.terminal-header {
  padding: 4px 12px;
  background: #252526;
  border-bottom: 1px solid #3c3c3c;
}

.terminal-tabs {
  display: flex;
  gap: 4px;
}

.terminal-tab {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 12px;
  background: #3c3c3c;
  border-top-left-radius: 4px;
  border-top-right-radius: 4px;
  font-size: 12px;
  color: #858585;
}

.terminal-tab.active {
  background: #1e1e1e;
  color: #ccc;
}

.tab-close {
  opacity: 0;
  transition: opacity 0.2s;
}

.terminal-tab:hover .tab-close {
  opacity: 1;
}

.terminal-content {
  flex: 1;
  padding: 8px 12px;
  overflow-y: auto;
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 12px;
}

.terminal-line {
  display: flex;
  gap: 8px;
  line-height: 1.5;
}

.command-prompt {
  color: #4ec9b0;
}

.terminal-line .command {
  color: #d4d4d4;
}

.terminal-line .success {
  color: #6a9955;
}

.terminal-line .info {
  color: #569cd6;
}

.terminal-input {
  display: flex;
  gap: 8px;
  margin-top: 4px;
}

.cursor {
  animation: blink 1s step-end infinite;
  color: #d4d4d4;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}
</style>