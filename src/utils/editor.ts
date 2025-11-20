import { EditorView, keymap, highlightSpecialChars, drawSelection, highlightActiveLine, dropCursor } from '@codemirror/view'
import { EditorState, Extension } from '@codemirror/state'
import { history, defaultKeymap, historyKeymap } from '@codemirror/commands'
import { foldGutter, foldKeymap, syntaxHighlighting, defaultHighlightStyle, bracketMatching, indentOnInput } from '@codemirror/language'
import { javascript } from '@codemirror/lang-javascript'
import { json } from '@codemirror/lang-json'
import { oneDark } from '@codemirror/theme-one-dark'
import { autocompletion, completionKeymap, closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete'
import { linter, lintKeymap } from '@codemirror/lint'
import type { Theme } from '@/types'
import type { Diagnostic } from '@codemirror/lint'

/**
 * 创建编辑器扩展配置
 */
export function createEditorExtensions(theme: Theme, fontSize: number = 14, tabSize: number = 2): Extension[] {
  const extensions: Extension[] = [
    // 基础功能
    highlightSpecialChars(),
    history(),
    foldGutter(),
    drawSelection(),
    dropCursor(),
    EditorState.allowMultipleSelections.of(true),
    indentOnInput(),
    bracketMatching(),
    closeBrackets(),
    autocompletion(),
    highlightActiveLine(),
    syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
    
    // 语言支持
    javascript(),
    json(),
    
    // 代码检查
    createLinter(),
    
    // 快捷键
    keymap.of([
      ...closeBracketsKeymap,
      ...defaultKeymap,
      ...historyKeymap,
      ...foldKeymap,
      ...completionKeymap,
      ...lintKeymap
    ]),
    
    // 主题
    ...(theme === 'dark' ? [oneDark] : []),
    
    // 编辑器配置
    EditorState.tabSize.of(tabSize),
    EditorView.theme({
      '&': {
        fontSize: `${fontSize}px`
      },
      '.cm-content': {
        padding: '12px',
        minHeight: '200px'
      },
      '.cm-focused': {
        outline: 'none'
      }
    })
  ]

  return extensions
}

/**
 * 代码检查器
 */
function createLinter() {
  return linter((view: EditorView) => {
    const diagnostics: Diagnostic[] = []
    const code = view.state.doc.toString()
    
    if (!code.trim()) {
      return diagnostics
    }
    
    // 尝试解析 JSON
    try {
      JSON.parse(code)
    } catch (error) {
      // 如果不是 JSON，尝试作为 JavaScript 解析
      try {
        // 使用 Function 构造函数检查语法
        new Function(code)
      } catch (jsError) {
        const errorMessage = jsError instanceof Error ? jsError.message : '语法错误'
        // 尝试提取行号
        const lineMatch = errorMessage.match(/line (\d+)/i) || errorMessage.match(/第 (\d+) 行/i)
        const line = lineMatch ? parseInt(lineMatch[1]) - 1 : 0
        
        diagnostics.push({
          from: 0,
          to: code.length,
          severity: 'error',
          message: errorMessage,
          ...(line > 0 && {
            from: view.state.doc.line(line).from,
            to: view.state.doc.line(line).to
          })
        })
      }
    }
    
    return diagnostics
  })
}

// 注意：CodeMirror 6 的主题更新需要重新创建 EditorView
// 主题切换在组件中通过重新创建编辑器实例来实现

