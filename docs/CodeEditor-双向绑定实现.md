# CodeEditor 组件双向绑定实现说明

## 概述

`CodeEditor.vue` 组件使用 CodeMirror 6 作为代码编辑器，并通过自定义的更新监听器实现与 Vue 3 的 `v-model` 双向绑定。

## 核心实现逻辑

### 位置

文件：`src/components/CodeEditor.vue`  
代码位置：第 47-56 行

### 代码实现

```typescript
// 添加更新监听
extensions.push(
  EditorView.updateListener.of((update) => {
    if (update.docChanged) {
      const newValue = update.state.doc.toString()
      emit('update:modelValue', newValue)
    }
  })
)
```

## 工作原理

### 1. 监听器注册

- `EditorView.updateListener.of(...)` 是 CodeMirror 6 提供的扩展机制
- 用于监听编辑器状态的所有变化
- 通过 `extensions.push()` 将监听器添加到编辑器扩展配置中

### 2. 变化检测

- `update.docChanged` 属性用于判断文档内容是否发生变化
- 只有当用户进行输入、删除、粘贴等操作导致文档内容改变时，才会触发后续逻辑
- 这样可以避免不必要的更新，提高性能

### 3. 内容获取

- `update.state.doc.toString()` 获取当前编辑器文档的完整文本内容
- `doc` 是 CodeMirror 的文档对象，包含所有文本内容
- `toString()` 方法将文档转换为字符串

### 4. 事件发送

- `emit('update:modelValue', newValue)` 向父组件发送 Vue 事件
- 事件名 `update:modelValue` 符合 Vue 3 的 `v-model` 约定
- 父组件接收到新值后，会自动更新绑定的数据

## 数据流向

```
┌─────────────────────────────────────────────────────────┐
│                    用户操作流程                           │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│  用户在编辑器中输入/删除/粘贴内容                          │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│  CodeMirror 检测到文档变化 (update.docChanged = true)    │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│  更新监听器触发回调函数                                   │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│  获取新内容: update.state.doc.toString()                 │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│  发送事件: emit('update:modelValue', newValue)           │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│  父组件接收事件，更新 v-model 绑定的数据                  │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│  数据变化触发响应式更新，图表实时预览                      │
└─────────────────────────────────────────────────────────┘
```

## 使用示例

### 父组件中的使用

```vue
<template>
  <CodeEditor
    v-model="code"
    :theme="theme"
    :fontSize="14"
    :tabSize="2"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import CodeEditor from './components/CodeEditor.vue'

const code = ref('const option = {}')
const theme = ref('light')
</script>
```

### v-model 的等价写法

`v-model="code"` 等价于：

```vue
<CodeEditor
  :modelValue="code"
  @update:modelValue="code = $event"
/>
```

## 为什么需要这个监听器？

### 问题背景

- CodeMirror 6 是一个独立的编辑器库，不依赖 Vue
- CodeMirror 的内部状态管理与 Vue 的响应式系统是分离的
- 需要手动建立两者之间的数据同步机制

### 解决方案

通过 `EditorView.updateListener` 监听器：

1. **实时同步**：用户输入时立即将变化同步到 Vue 数据
2. **性能优化**：只在文档真正变化时触发更新（`docChanged` 检查）
3. **标准实现**：使用 Vue 3 标准的 `update:modelValue` 事件名，支持 `v-model`

## 相关代码位置

- **组件定义**：`src/components/CodeEditor.vue`
- **扩展配置**：`src/utils/editor.ts` 中的 `createEditorExtensions` 函数
- **使用示例**：`src/App.vue` 中的代码编辑器使用

## 注意事项

1. **避免循环更新**：组件中还有 `watch` 监听 `props.modelValue` 的变化，用于外部更新编辑器内容。需要检查内容是否真的变化，避免无限循环。

2. **性能考虑**：`docChanged` 检查确保只在内容真正变化时触发更新，避免不必要的性能开销。

3. **主题切换**：当主题变化时，会重新创建编辑器实例，此时监听器也会重新注册。

## 扩展阅读

- [CodeMirror 6 文档](https://codemirror.net/docs/)
- [Vue 3 v-model 文档](https://vuejs.org/guide/components/v-model.html)
- [CodeMirror View 更新](https://codemirror.net/docs/ref/#view.EditorView.updateListener)

