/// <reference types="vite/client" />

// 声明 .vue 文件模块
declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

// Vue 组合式API的类型声明
declare const defineProps: <T>() => T
declare const defineEmits: <T>() => T
declare const defineExpose: (exposed: Record<string, any>) => void

// 声明全局组件类型
declare module '@vue/runtime-core' {
  export interface GlobalComponents {
    ElButton: typeof import('element-plus')['ElButton']
    ElInput: typeof import('element-plus')['ElInput']
    ElTable: typeof import('element-plus')['ElTable']
    ElTableColumn: typeof import('element-plus')['ElTableColumn']
    ElDialog: typeof import('element-plus')['ElDialog']
    ElForm: typeof import('element-plus')['ElForm']
    ElFormItem: typeof import('element-plus')['ElFormItem']
    ElIcon: typeof import('element-plus')['ElIcon']
    ElAvatar: typeof import('element-plus')['ElAvatar']
    ElTag: typeof import('element-plus')['ElTag']
    ElInputNumber: typeof import('element-plus')['ElInputNumber']
    ElRadioGroup: typeof import('element-plus')['ElRadioGroup']
    ElRadio: typeof import('element-plus')['ElRadio']
    ElPagination: typeof import('element-plus')['ElPagination']
    ElEmpty: typeof import('element-plus')['ElEmpty']
  }
}
