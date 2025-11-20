<template>
  <div class="code-editor" ref="editorContainer"></div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { EditorView } from '@codemirror/view'
import { EditorState } from '@codemirror/state'
import { createEditorExtensions } from '@/utils/editor'
import type { Theme, ErrorInfo } from '@/types'

interface Props {
  modelValue: string
  theme?: Theme
  fontSize?: number
  tabSize?: number
}

interface Emits {
  (e: 'update:modelValue', value: string): void
  (e: 'error', error: ErrorInfo | null): void
  (e: 'valid'): void
}

const props = withDefaults(defineProps<Props>(), {
  theme: 'light',
  fontSize: 14,
  tabSize: 2
})

const emit = defineEmits<Emits>()

const editorContainer = ref<HTMLDivElement | null>(null)
let editorView: EditorView | null = null

// 创建编辑器
const createEditor = () => {
  if (!editorContainer.value) return

  // 如果已存在编辑器，先销毁
  if (editorView) {
    editorView.destroy()
  }

  const extensions = createEditorExtensions(props.theme, props.fontSize, props.tabSize)
  
  // 添加更新监听，具体原理可以查看 CodeEditor-双向绑定实现.md 文件
  extensions.push(
    EditorView.updateListener.of((update) => {
      if (update.docChanged) {
        const newValue = update.state.doc.toString()
        emit('update:modelValue', newValue)
      }
    })
  )

  const state = EditorState.create({
    doc: props.modelValue,
    extensions
  })

  editorView = new EditorView({
    state,
    parent: editorContainer.value
  })
}

// 更新编辑器内容
const updateContent = (newContent: string) => {
  if (editorView && editorView.state.doc.toString() !== newContent) {
    editorView.dispatch({
      changes: {
        from: 0,
        to: editorView.state.doc.length,
        insert: newContent
      }
    })
  }
}

// 监听主题变化
watch(() => props.theme, () => {
  createEditor()
})

// 监听内容变化（外部更新）
watch(() => props.modelValue, (newValue) => {
  if (editorView && editorView.state.doc.toString() !== newValue) {
    updateContent(newValue)
  }
})

onMounted(() => {
  createEditor()
})

onBeforeUnmount(() => {
  if (editorView) {
    editorView.destroy()
    editorView = null
  }
})

// 暴露编辑器实例
defineExpose({
  editorView: () => editorView,
  dispatch: (transaction: any) => editorView?.dispatch(transaction),
  state: () => editorView?.state
})
</script>

<style scoped>
.code-editor {
  width: 100%;
  height: 100%;
  overflow: hidden;
  border-radius: 8px;
  background: var(--editor-bg);
}

:deep(.cm-editor) {
  height: 100%;
}

:deep(.cm-scroller) {
  overflow: auto;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', 'Consolas', 'source-code-pro', monospace;
}

:deep(.cm-focused) {
  outline: none;
}

/* 滚动条样式 */
:deep(.cm-scroller::-webkit-scrollbar) {
  width: 8px;
  height: 8px;
}

:deep(.cm-scroller::-webkit-scrollbar-track) {
  background: transparent;
}

:deep(.cm-scroller::-webkit-scrollbar-thumb) {
  background: var(--scrollbar-thumb);
  border-radius: 4px;
}

:deep(.cm-scroller::-webkit-scrollbar-thumb:hover) {
  background: var(--scrollbar-thumb-hover);
}
</style>

