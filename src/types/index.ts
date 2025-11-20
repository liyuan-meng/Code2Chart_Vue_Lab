import type { EChartsOption } from 'echarts'

/**
 * 主题类型
 */
export type Theme = 'light' | 'dark'

/**
 * 编辑器配置
 */
export interface EditorConfig {
  theme: Theme
  fontSize: number
  tabSize: number
  lineNumbers: boolean
  wordWrap: boolean
}

/**
 * 图表配置
 */
export interface ChartConfig {
  width: number | string
  height: number | string
  theme: Theme
}

/**
 * 错误信息
 */
export interface ErrorInfo {
  message: string
  line?: number
  column?: number
  severity: 'error' | 'warning'
}

/**
 * 代码执行结果
 */
export interface CodeResult {
  success: boolean
  option?: EChartsOption
  error?: ErrorInfo
}

// EditorRef 类型已移除，直接使用 EditorView

