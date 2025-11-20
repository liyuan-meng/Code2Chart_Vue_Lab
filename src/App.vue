<template>
  <div class="app" :class="{ 'theme-dark': theme === 'dark' }">
    <header class="app-header">
      <h1 class="app-title">Code2Chart</h1>
      <div class="header-actions">
        <ThemeToggle v-model="theme" />
        <button class="btn btn-secondary" @click="formatCode">
          <span class="icon">⚡</span>
          格式化
        </button>
        <button class="btn btn-secondary" @click="resetCode">
          <span class="icon">🔄</span>
          重置
        </button>
      </div>
    </header>

    <main class="app-main">
      <div class="editor-container">
        <div class="editor-header">
          <h2>代码编辑器</h2>
          <div class="editor-info">
            <span v-if="error" class="error-badge">错误</span>
            <span v-else-if="isValid" class="success-badge">有效</span>
          </div>
        </div>
        <CodeEditor
          ref="editorRef"
          v-model="code"
          :theme="theme"
          @error="handleError"
          @valid="handleValid"
        />
      </div>

      <div class="preview-container">
        <div class="preview-header">
          <h2>图表预览</h2>
          <div class="preview-actions">
            <button class="btn btn-icon" @click="toggleFullscreen" :title="isFullscreen ? '退出全屏' : '全屏预览'">
              <span class="icon">{{ isFullscreen ? '⤓' : '⤢' }}</span>
            </button>
          </div>
        </div>
        <ChartPreview
          :option="chartOption"
          :theme="theme"
          :error="error"
          :loading="loading"
        />
      </div>
    </main>

    <footer class="app-footer">
      <p>使用 Vue 3 + ECharts + CodeMirror 构建</p>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import CodeEditor from './components/CodeEditor.vue'
import ChartPreview from './components/ChartPreview.vue'
import ThemeToggle from './components/ThemeToggle.vue'
import { parseChartCode, formatCode as formatCodeUtil } from './utils/chartParser'
import { DEFAULT_CODE, DEFAULT_CHART_OPTION } from './utils/constants'
import { getStorage, setStorage } from './utils/storage'
import type { Theme, ErrorInfo } from './types'
import type { EChartsOption } from 'echarts'

const theme = ref<Theme>(getStorage<Theme>('theme', 'light'))
const code = ref<string>(getStorage<string>('code', DEFAULT_CODE))
const chartOption = ref<EChartsOption>(DEFAULT_CHART_OPTION)
const error = ref<ErrorInfo | null>(null)
const isValid = ref(false)
const loading = ref(false)
const isFullscreen = ref(false)
const editorRef = ref<InstanceType<typeof CodeEditor> | null>(null)

let parseTimer: ReturnType<typeof setTimeout> | null = null

// 监听主题变化，保存到本地存储
watch(theme, (newTheme) => {
  setStorage('theme', newTheme)
  document.documentElement.setAttribute('data-theme', newTheme)
})

// 监听代码变化，实时解析（防抖处理）
watch(code, (newCode) => {
  setStorage('code', newCode)
  
  // 清除之前的定时器
  if (parseTimer) {
    clearTimeout(parseTimer)
  }
  
  // 设置新的定时器
  parseTimer = setTimeout(() => {
    parseCode()
  }, 300)
})

// 解析代码
const parseCode = () => {
  loading.value = true
  error.value = null
  
  // 使用 setTimeout 模拟异步处理，避免阻塞 UI
  setTimeout(() => {
    const result = parseChartCode(code.value)
    
    if (result.success && result.option) {
      // 创建新对象引用，确保触发响应式更新
      chartOption.value = JSON.parse(JSON.stringify(result.option))
      isValid.value = true
      error.value = null
    } else {
      isValid.value = false
      error.value = result.error || null
    }
    
    loading.value = false
  }, 100)
}

// 格式化代码
const formatCode = () => {
  const formatted = formatCodeUtil(code.value)
  code.value = formatted
  // 编辑器会自动响应 v-model 的变化
}

// 重置代码
const resetCode = () => {
  if (confirm('确定要重置代码吗？这将丢失当前编辑的内容。')) {
    code.value = DEFAULT_CODE
    error.value = null
    isValid.value = false
  }
}

// 处理错误
const handleError = (err: ErrorInfo | null) => {
  error.value = err
  isValid.value = false
}

// 处理验证成功
const handleValid = () => {
  isValid.value = true
  error.value = null
}

// 切换全屏
const toggleFullscreen = () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen()
    isFullscreen.value = true
  } else {
    document.exitFullscreen()
    isFullscreen.value = false
  }
}

// 监听全屏状态变化
document.addEventListener('fullscreenchange', () => {
  isFullscreen.value = !!document.fullscreenElement
})

// 初始化
onMounted(() => {
  document.documentElement.setAttribute('data-theme', theme.value)
  parseCode()
})

// 清理定时器
onBeforeUnmount(() => {
  if (parseTimer) {
    clearTimeout(parseTimer)
  }
})
</script>

