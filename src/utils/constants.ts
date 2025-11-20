import type { EChartsOption } from 'echarts'

/**
 * 默认代码模板
 */
export const DEFAULT_CODE = `// 示例：创建一个简单的柱状图
const option = {
  title: {
    text: '销售数据',
    left: 'center'
  },
  tooltip: {
    trigger: 'axis'
  },
  xAxis: {
    type: 'category',
    data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  },
  yAxis: {
    type: 'value'
  },
  series: [{
    data: [120, 200, 150, 80, 70, 110, 130],
    type: 'bar',
    itemStyle: {
      color: '#5470c6'
    }
  }]
}`

/**
 * 默认 ECharts 配置
 */
export const DEFAULT_CHART_OPTION: EChartsOption = {
  title: {
    text: '欢迎使用 Code2Chart',
    left: 'center',
    textStyle: {
      fontSize: 18
    }
  },
  tooltip: {
    trigger: 'axis'
  },
  xAxis: {
    type: 'category',
    data: ['示例数据']
  },
  yAxis: {
    type: 'value'
  },
  series: [{
    data: [0],
    type: 'bar'
  }]
}

