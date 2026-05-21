<template>
  <div class="boss-title-bar">
    <div class="title-left">
      <span class="app-icon">📁</span>
      <span class="app-name">novel-reader</span>
      <span class="git-info">[Git: master]</span>
    </div>
    <div class="title-center">
      <span class="file-label">novel-reader</span>
    </div>
    <div class="title-right">
      <button class="window-btn close" @click="$emit('close')">×</button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineEmits(['close'])
</script>

<style scoped>
.boss-title-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 16px;
  background: #1e1e1e;
  border-bottom: 1px solid #3c3c3c;
  font-size: 12px;
  color: #858585;
}

.title-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.app-icon {
  font-size: 14px;
}

.app-name {
  color: #ccc;
}

.git-info {
  font-size: 11px;
}

.title-center {
  flex: 1;
  text-align: center;
}

.title-right {
  display: flex;
  gap: 4px;
}

.window-btn {
  width: 24px;
  height: 24px;
  border: none;
  background: transparent;
  color: #858585;
  cursor: pointer;
  font-size: 14px;
}

.window-btn:hover {
  background: #4a4a4a;
}

.window-btn.close:hover {
  background: #e81123;
  color: white;
}
</style>