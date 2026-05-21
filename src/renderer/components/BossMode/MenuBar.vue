<template>
  <div class="boss-menu-bar">
    <div class="menu-item">文件</div>
    <div class="menu-item">编辑</div>
    <div class="menu-item">选择</div>
    <div class="menu-item">视图</div>
    <div class="menu-item">转到</div>
    <div class="menu-item">运行</div>
    <div class="menu-item">终端</div>
    <div class="menu-item">帮助</div>
  </div>
</template>

<script setup lang="ts">
</script>

<style scoped>
.boss-menu-bar {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 4px 16px;
  background: #3c3c3c;
  border-bottom: 1px solid #2d2d2d;
  font-size: 13px;
  color: #ccc;
}

.menu-item {
  padding: 4px 8px;
  cursor: pointer;
}

.menu-item:hover {
  background: #094771;
}
</style>