<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus'

// 全局注册
declare global {
  interface Window {
    ElMessage: typeof ElMessage;
    ElMessageBox: typeof ElMessageBox;
  }
}

window.ElMessage = ElMessage
window.ElMessageBox = ElMessageBox
</script>

<template>
  <router-view />
</template>

<style>
@import './assets/styles/index.scss';

body,
html,
#app {
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
}

#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #f9fafc;
}
</style>
