<template>
  <Transition name="toast">
    <div v-if="visible" class="error-toast" :class="{ error: type === 'error', warning: type === 'warning', success: type === 'success' }">
      <span class="icon">{{ icon }}</span>
      <span class="message">{{ message }}</span>
      <button class="close-btn" @click="$emit('close')">×</button>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  visible: boolean
  message: string
  type?: 'error' | 'warning' | 'success'
}>()

defineEmits(['close'])

const icon = computed(() => {
  switch (props.type) {
    case 'error': return '❌'
    case 'warning': return '⚠️'
    case 'success': return '✅'
    default: return 'ℹ️'
  }
})
</script>

<style scoped>
.error-toast {
  position: fixed;
  top: 80px;
  right: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 20px;
  border-radius: 6px;
  font-size: 14px;
  z-index: 9999;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.error-toast.error {
  background: #dc2626;
  color: white;
}

.error-toast.warning {
  background: #d97706;
  color: white;
}

.error-toast.success {
  background: #16a34a;
  color: white;
}

.icon {
  font-size: 18px;
}

.message {
  flex: 1;
}

.close-btn {
  background: none;
  border: none;
  color: inherit;
  font-size: 20px;
  cursor: pointer;
  padding: 0 4px;
  opacity: 0.8;
  transition: opacity 0.2s;
}

.close-btn:hover {
  opacity: 1;
}

.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}

.toast-enter-from {
  opacity: 0;
  transform: translateX(100%);
}

.toast-leave-to {
  opacity: 0;
  transform: translateX(100%);
}
</style>
