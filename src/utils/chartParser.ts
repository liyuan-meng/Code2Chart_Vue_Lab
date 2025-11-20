import type { EChartsOption } from 'echarts'
import type { CodeResult, ErrorInfo } from '@/types'

/**
 * 解析代码并生成 ECharts 配置
 */
export function parseChartCode(code: string): CodeResult {
  try {
    // 清理代码
    const cleanedCode = code.trim()
    
    if (!cleanedCode) {
      return {
        success: false,
        error: {
          message: '代码不能为空',
          severity: 'error'
        }
      }
    }

    // 尝试解析为 JSON
    try {
      const jsonData = JSON.parse(cleanedCode)
      return {
        success: true,
        option: jsonData as EChartsOption
      }
    } catch {
      // 如果不是 JSON，尝试作为 JavaScript 代码执行
      return executeJavaScriptCode(cleanedCode)
    }
  } catch (error) {
    return {
      success: false,
      error: {
        message: error instanceof Error ? error.message : '未知错误',
        severity: 'error'
      }
    }
  }
}

/**
 * 执行 JavaScript 代码
 */
function executeJavaScriptCode(code: string): CodeResult {
  try {
    // 创建一个安全的执行环境
    // 方法：将 const/let 声明转换为 var，确保变量在函数作用域内可访问
    let processedCode = code
    
    // 将配置变量的 const/let 声明转换为 var
    // 匹配: const option = 或 let option = 
    const configVarNames = ['option', 'config', 'chartOption', 'opt']
    configVarNames.forEach(varName => {
      // 匹配 const/let + 变量名 + =，使用全局替换
      const constRegex = new RegExp(`\\bconst\\s+${varName}\\s*=`, 'g')
      const letRegex = new RegExp(`\\blet\\s+${varName}\\s*=`, 'g')
      processedCode = processedCode.replace(constRegex, `var ${varName} =`)
      processedCode = processedCode.replace(letRegex, `var ${varName} =`)
    })
    
    // 包装代码，在函数作用域内执行
    const wrappedCode = `(function() {
      ${processedCode}
      if (typeof option !== 'undefined' && option !== null && typeof option === 'object' && !Array.isArray(option)) {
        return option;
      }
      if (typeof config !== 'undefined' && config !== null && typeof config === 'object' && !Array.isArray(config)) {
        return config;
      }
      if (typeof chartOption !== 'undefined' && chartOption !== null && typeof chartOption === 'object' && !Array.isArray(chartOption)) {
        return chartOption;
      }
      if (typeof opt !== 'undefined' && opt !== null && typeof opt === 'object' && !Array.isArray(opt)) {
        return opt;
      }
      return undefined;
    })()`

    // 使用 Function 构造函数创建执行环境
    const executor = new Function('return ' + wrappedCode)
    const result = executor()
    
    if (result === undefined || result === null) {
      return {
        success: false,
        error: {
          message: '未找到有效的图表配置对象。请定义 option、config、chartOption 或 opt 变量，或确保代码返回一个配置对象。',
          severity: 'error'
        }
      }
    }
    
    if (typeof result !== 'object' || Array.isArray(result)) {
      return {
        success: false,
        error: {
          message: '代码必须返回一个有效的图表配置对象（对象类型）',
          severity: 'error'
        }
      }
    }

    return {
      success: true,
      option: result as EChartsOption
    }
  } catch (error) {
    // 提取错误信息
    const errorMessage = error instanceof Error ? error.message : '执行代码时发生错误'
    
    // 尝试从错误信息中提取行号和列号
    const lineMatch = errorMessage.match(/line (\d+)/i) || errorMessage.match(/第 (\d+) 行/i)
    const columnMatch = errorMessage.match(/column (\d+)/i) || errorMessage.match(/列 (\d+)/i)

    return {
      success: false,
      error: {
        message: errorMessage,
        line: lineMatch ? parseInt(lineMatch[1]) : undefined,
        column: columnMatch ? parseInt(columnMatch[1]) : undefined,
        severity: 'error'
      }
    }
  }
}

/**
 * 格式化代码
 */
export function formatCode(code: string): string {
  try {
    // 尝试作为 JSON 格式化
    const parsed = JSON.parse(code)
    return JSON.stringify(parsed, null, 2)
  } catch {
    // 如果不是 JSON，返回原代码
    return code
  }
}

/**
 * 验证 ECharts 配置
 */
export function validateChartOption(option: EChartsOption): ErrorInfo[] {
  const errors: ErrorInfo[] = []

  if (!option) {
    errors.push({
      message: '图表配置不能为空',
      severity: 'error'
    })
    return errors
  }

  // 基本验证
  if (!option.series && !option.dataset) {
    errors.push({
      message: '图表配置必须包含 series 或 dataset',
      severity: 'warning'
    })
  }

  return errors
}

