<template>
  <div class="boss-status-bar">
    <div class="status-left">
      <span class="status-item">Ln {{ line }}, Col {{ col }}</span>
      <span class="status-separator">|</span>
      <span class="status-item">UTF-8</span>
      <span class="status-separator">|</span>
      <span class="status-item">TypeScript</span>
    </div>
    <div class="status-center">
      <span class="git-branch">main</span>
    </div>
    <div class="status-right">
      <span class="status-item">Spaces: 2</span>
      <span class="status-separator">|</span>
      <span class="status-item">{{ progress }}%</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

const line = ref(1)
const col = ref(1)
const progress = ref(42)

let intervalId: number

onMounted(() => {
  intervalId = window.setInterval(() => {
    line.value = Math.floor(Math.random() * 100) + 1
    col.value = Math.floor(Math.random() * 80) + 1
    progress.value = Math.min(99, progress.value + Math.floor(Math.random() * 3))
  }, 2000)
})

onUnmounted(() => {
  if (intervalId) clearInterval(intervalId)
})
</script>

<style scoped>
.boss-status-bar {
  height: 22px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 16px;
  background: #252526;
  border-top: 1px solid #3c3c3c;
  font-size: 12px;
  color: #858585;
}

.status-left,
.status-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-center {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
}

.status-item {
  padding: 0 4px;
}

.status-separator {
  color: #3c3c3c;
}

.git-branch {
  color: #6a9955;
}
</style>