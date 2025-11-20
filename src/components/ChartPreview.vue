<template>
  <div class="chart-preview">
    <div v-if="loading" class="chart-loading">
      <div class="spinner"></div>
      <p>正在解析代码...</p>
    </div>
    
    <div v-else-if="error" class="chart-error">
      <div class="error-icon">⚠️</div>
      <h3>解析错误</h3>
      <p class="error-message">{{ error.message }}</p>
      <p v-if="error.line" class="error-detail">
        行号: {{ error.line }}
        <span v-if="error.column">, 列号: {{ error.column }}</span>
      </p>
    </div>
    
    <div v-else ref="chartContainer" class="chart-container"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import type { Theme, ErrorInfo } from '@/types'

interface Props {
  option: EChartsOption
  theme?: Theme
  error?: ErrorInfo | null
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  theme: 'light',
  loading: false
})

const chartContainer = ref<HTMLDivElement | null>(null)
let chartInstance: echarts.ECharts | null = null

// 初始化图表
const initChart = () => {
  if (!chartContainer.value) {
    console.warn('图表容器不存在，无法初始化')
    return
  }

  // 如果已存在图表实例，先销毁
  if (chartInstance) {
    try {
      chartInstance.dispose()
    } catch (e) {
      console.warn('销毁图表实例时出错:', e)
    }
    chartInstance = null
  }

  // 确保容器有尺寸
  if (chartContainer.value.offsetWidth === 0 || chartContainer.value.offsetHeight === 0) {
    // 如果容器还没有尺寸，等待下一个tick
    nextTick(() => {
      if (chartContainer.value) {
        // 如果还是没有尺寸，再等一次
        if (chartContainer.value.offsetWidth === 0 || chartContainer.value.offsetHeight === 0) {
          setTimeout(() => {
            if (chartContainer.value) {
              initChart()
            }
          }, 100)
        } else {
          initChart()
        }
      }
    })
    return
  }

  try {
    chartInstance = echarts.init(chartContainer.value, props.theme === 'dark' ? 'dark' : undefined)
  } catch (err) {
    console.error('初始化ECharts实例失败:', err)
    return
  }
  
  // 设置配置
  if (props.option) {
    try {
      const option = props.option
      if (!option || typeof option !== 'object') {
        console.warn('无效的图表配置:', option)
        return
      }
      
      chartInstance.setOption(option, {
        notMerge: true,
        lazyUpdate: false
      })
      
      // 确保图表正确渲染
      requestAnimationFrame(() => {
        if (chartInstance) {
          chartInstance.resize()
          // 再次确保渲染
          setTimeout(() => {
            if (chartInstance) {
              chartInstance.resize()
            }
          }, 100)
        }
      })
    } catch (err) {
      console.error('初始化图表配置失败:', err, props.option)
    }
  }
  
  // 响应式调整
  window.addEventListener('resize', handleResize)
}

// 更新图表
const updateChart = () => {
  if (!chartContainer.value) return
  
  // 如果图表实例不存在，先初始化
  if (!chartInstance) {
    initChart()
    return
  }
  
  // 更新图表配置
  if (props.option) {
    try {
      // 确保配置对象有效
      const option = props.option
      if (!option || typeof option !== 'object') {
        console.warn('无效的图表配置:', option)
        return
      }
      
      // 使用notMerge: true来完全替换配置
      chartInstance.setOption(option, {
        notMerge: true,
        lazyUpdate: false
      })
      
      // 确保图表正确渲染和调整大小
      requestAnimationFrame(() => {
        if (chartInstance) {
          chartInstance.resize()
          // 再次确保渲染
          setTimeout(() => {
            if (chartInstance) {
              chartInstance.resize()
            }
          }, 100)
        }
      })
    } catch (err) {
      console.error('更新图表配置失败:', err)
    }
  }
}

// 处理窗口大小变化
const handleResize = () => {
  if (chartInstance) {
    chartInstance.resize()
  }
}

// 监听配置变化
watch(() => props.option, (newOption) => {
  if (!props.loading && !props.error && newOption) {
    // 使用nextTick确保DOM更新完成
    nextTick(() => {
      // 如果容器不存在或没有子元素，先初始化
      if (!chartContainer.value) {
        return
      }
      
      // 检查容器是否有子元素（canvas或svg）
      const hasChildren = chartContainer.value.querySelector('canvas') || chartContainer.value.querySelector('svg')
      
      if (!chartInstance || !hasChildren) {
        // 如果实例不存在或容器为空，重新初始化
        initChart()
      } else {
        // 否则更新图表
        updateChart()
      }
    })
  }
}, { deep: true, immediate: false })

// 也监听loading状态变化，确保在loading结束后初始化图表
watch(() => props.loading, (newLoading, oldLoading) => {
  // 从loading变为非loading时，确保图表已初始化
  if (oldLoading && !newLoading && !props.error && props.option) {
    // 等待DOM更新，确保容器已经显示
    nextTick(() => {
      // 再次等待，确保容器有尺寸
      setTimeout(() => {
        if (!chartContainer.value) {
          // 如果容器还不存在，再等一次
          setTimeout(() => {
            if (chartContainer.value && props.option) {
              // 检查容器是否有子元素
              const hasChildren = chartContainer.value.querySelector('canvas') || chartContainer.value.querySelector('svg')
              if (!chartInstance || !hasChildren) {
                initChart()
              } else {
                updateChart()
              }
            }
          }, 100)
          return
        }
        
        // 检查容器是否有子元素
        const hasChildren = chartContainer.value.querySelector('canvas') || chartContainer.value.querySelector('svg')
        if (!chartInstance || !hasChildren) {
          initChart()
        } else {
          updateChart()
        }
      }, 50)
    })
  }
})

// 监听主题变化
watch(() => props.theme, () => {
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = null
    nextTick(() => {
      initChart()
    })
  }
})

// 监听容器变化
watch(() => chartContainer.value, (newVal) => {
  if (newVal && !chartInstance && !props.loading && !props.error) {
    nextTick(() => {
      initChart()
    })
  }
})

// 监听loading和error状态变化
watch([() => props.loading, () => props.error], ([newLoading, newError]) => {
  if (!newLoading && !newError && props.option) {
    // 等待DOM更新
    nextTick(() => {
      // 再次等待，确保容器已经显示并有尺寸
      setTimeout(() => {
        if (chartContainer.value && !chartInstance) {
          initChart()
        } else if (chartContainer.value && chartInstance) {
          // 检查容器是否有子元素，如果没有则重新初始化
          if (!chartContainer.value.querySelector('canvas') && !chartContainer.value.querySelector('svg')) {
            initChart()
          }
        }
      }, 50)
    })
  }
})

onMounted(() => {
  if (chartContainer.value && !props.loading && !props.error) {
    nextTick(() => {
      initChart()
    })
  }
})

onBeforeUnmount(() => {
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = null
  }
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.chart-preview {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--preview-bg);
  border-radius: 8px;
  position: relative;
}

.chart-container {
  width: 100%;
  height: 100%;
  min-height: 400px;
}

.chart-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  color: var(--text-secondary);
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid var(--border-color);
  border-top-color: var(--primary-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.chart-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 32px;
  text-align: center;
  color: var(--error-color);
}

.error-icon {
  font-size: 48px;
  margin-bottom: 8px;
}

.chart-error h3 {
  margin: 0;
  font-size: 20px;
  color: var(--error-color);
}

.error-message {
  margin: 8px 0;
  color: var(--text-primary);
  font-size: 14px;
  max-width: 500px;
  word-break: break-word;
}

.error-detail {
  margin: 0;
  font-size: 12px;
  color: var(--text-secondary);
}
</style>



