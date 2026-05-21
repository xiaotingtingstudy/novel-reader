<template>
  <div class="empty-state">
    <div class="icon">{{ icon }}</div>
    <h3 class="title">{{ title }}</h3>
    <p class="description">{{ description }}</p>
    <button v-if="actionText" class="action-btn" @click="$emit('action')">
      {{ actionText }}
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  icon: string
  title: string
  description: string
  actionText?: string
}>()

defineEmits(['action'])
</script>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;
}

.icon {
  font-size: 64px;
  margin-bottom: 20px;
  opacity: 0.5;
}

.title {
  font-size: 18px;
  font-weight: 600;
  color: #ccc;
  margin-bottom: 8px;
}

.description {
  font-size: 14px;
  color: #858585;
  margin-bottom: 24px;
  max-width: 300px;
}

.action-btn {
  padding: 10px 24px;
  background: #007acc;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.action-btn:hover {
  background: #005a9e;
}
</style>
