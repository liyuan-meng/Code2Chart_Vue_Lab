<template>
  <button class="theme-toggle" @click="toggleTheme" :title="theme === 'light' ? '切换到深色主题' : '切换到浅色主题'">
    <span class="icon">{{ theme === 'light' ? '🌙' : '☀️' }}</span>
    <span class="text">{{ theme === 'light' ? '深色' : '浅色' }}</span>
  </button>
</template>

<script setup lang="ts">
import { toRef } from 'vue'
import type { Theme } from '@/types'

interface Props {
  modelValue: Theme
}

interface Emits {
  (e: 'update:modelValue', value: Theme): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// 使用 toRef 保持响应式，在模板中使用 theme 变量
const theme = toRef(props, 'modelValue')


const toggleTheme = () => {
  const newTheme: Theme = props.modelValue === 'light' ? 'dark' : 'light'
  emit('update:modelValue', newTheme)
}
</script>

<style scoped>
.theme-toggle {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  background: var(--btn-bg);
  border: 1px solid var(--border-color);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 14px;
  color: var(--text-primary);
}

.theme-toggle:hover {
  background: var(--btn-hover-bg);
  border-color: var(--primary-color);
}

.theme-toggle .icon {
  font-size: 16px;
  line-height: 1;
}

.theme-toggle .text {
  font-weight: 500;
}

@media (max-width: 768px) {
  .theme-toggle .text {
    display: none;
  }
  
  .theme-toggle {
    padding: 8px;
  }
}
</style>

