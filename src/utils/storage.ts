/**
 * 本地存储工具函数
 */

const STORAGE_PREFIX = 'code2chart_'

/**
 * 获取存储键名
 */
function getKey(key: string): string {
  return `${STORAGE_PREFIX}${key}`
}

/**
 * 保存数据到本地存储
 */
export function setStorage<T>(key: string, value: T): void {
  try {
    const serialized = JSON.stringify(value)
    localStorage.setItem(getKey(key), serialized)
  } catch (error) {
    console.error('保存到本地存储失败:', error)
  }
}

/**
 * 从本地存储读取数据
 */
export function getStorage<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(getKey(key))
    if (item === null) {
      return defaultValue
    }
    return JSON.parse(item) as T
  } catch (error) {
    console.error('从本地存储读取失败:', error)
    return defaultValue
  }
}

/**
 * 删除本地存储数据
 */
export function removeStorage(key: string): void {
  try {
    localStorage.removeItem(getKey(key))
  } catch (error) {
    console.error('删除本地存储失败:', error)
  }
}

/**
 * 清空所有相关存储
 */
export function clearStorage(): void {
  try {
    const keys = Object.keys(localStorage)
    keys.forEach(key => {
      if (key.startsWith(STORAGE_PREFIX)) {
        localStorage.removeItem(key)
      }
    })
  } catch (error) {
    console.error('清空本地存储失败:', error)
  }
}

