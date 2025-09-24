<template>
  <div class="error-page">
    <div class="error-content">
      <h1>404</h1>
      <h2>找不到页面</h2>
      <p>抱歉，您访问的页面不存在或已被删除</p>
      <div class="error-actions">
        <el-button type="primary" @click="goBack">返回上一页</el-button>
        <el-button @click="goHome">返回首页</el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

const goBack = () => {
  router.go(-1)
}

const goHome = () => {
  router.push('/')
}
</script>

<style lang="scss" scoped>
.error-page {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f0f2f5;

  .error-content {
    text-align: center;
    padding: 20px;

    h1 {
      font-size: 120px;
      font-weight: bold;
      color: #409eff;
      margin: 0;
    }

    h2 {
      font-size: 24px;
      margin: 20px 0;
    }

    p {
      color: #606266;
      margin-bottom: 30px;
    }

    .error-actions {
      display: flex;
      justify-content: center;
      gap: 10px;
    }
  }
}
</style>