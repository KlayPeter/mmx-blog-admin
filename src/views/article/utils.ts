// 文章相关的接口定义
export interface ArticleForm {
  id?: number
  title: string
  content: string
  htmlContent: string
  categoryId: number | string
  tagId: number[]
  tagIdStr?: string
  date: Date | string
  author: string
  isshow: string
  imgList: string[]
  summary: string
}

export interface Category {
  id: number
  name: string
  color: string
  date: string
  num: number
}

export interface Tag {
  id: number
  name: string
  color: string
  date: string
  num: number
}

export interface PreviewArticle {
  id: number
  title: string
  author: string
  date: string
  content: string
  htmlContent: string
  categoryName: string
  categoryId: number
  tagId: string
  tags: Tag[]
  summary: string
}

// 公共方法 - 生成文章摘要
export const generateSummary = (content: string): string => {
  if (!content) return ''

  // 从Markdown中提取纯文本
  let text = content
    .replace(/#+\s(.*)/g, '') // 移除标题
    .replace(/\[.*?\]\(.*?\)/g, '') // 移除链接
    .replace(/!\[.*?\]\(.*?\)/g, '') // 移除图片
    .replace(/`{1,3}[\s\S]*?`{1,3}/g, '') // 移除代码块
    .replace(/\*\*(.*?)\*\*/g, '$1') // 移除加粗
    .replace(/\*(.*?)\*/g, '$1') // 移除斜体
    .replace(/~~(.*?)~~/g, '$1') // 移除删除线
    .replace(/\n/g, ' ') // 移除换行
    .trim()

  // 截取前150个字符作为摘要
  if (text.length > 150) {
    return text.substring(0, 150) + '...'
  } else {
    return text
  }
}

// 公共方法 - 检查是否为有效的JSON
export const isValidJson = (str: string): boolean => {
  try {
    JSON.parse(str)
    return true
  } catch (e) {
    return false
  }
}

// 公共方法 - 格式化日期
export const formatDate = (dateStr: string): string => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(date.getDate()).padStart(2, '0')}`
}

// 公共方法 - 格式化日期时间
export const formatDateTime = (dateStr: string): string => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(date.getDate()).padStart(2, '0')} ${String(
    date.getHours()
  ).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

// 编辑器配置
export const editorProps = {
  theme: 'light',
  previewTheme: 'github',
  codeTheme: 'github',
  language: 'zh-CN',
  preview: true,
  showCodeRowNumber: true,
  autoDetectCode: true,
  codeStyleReverse: true,
  previewStyle: 'normal',
}
