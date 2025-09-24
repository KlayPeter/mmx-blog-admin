<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-title">MMX博客管理系统</div>
      <el-form ref="loginFormRef" :model="loginForm" :rules="loginRules" label-width="0px" class="login-form">
        <el-form-item prop="name">
          <el-input v-model="loginForm.name" placeholder="用户名" prefix-icon="User" />
        </el-form-item>
        <el-form-item prop="password">
          <el-input v-model="loginForm.password" type="password" placeholder="密码" prefix-icon="Lock" show-password
            @keyup.enter="handleLogin(loginFormRef)" />
        </el-form-item>
        <el-form-item>
          <el-button :loading="loading" type="primary" class="login-button" @click="handleLogin(loginFormRef)">
            登录
          </el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>
<script setup lang="ts">
// @ts-ignore
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import type { FormInstance, FormRules } from 'element-plus'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()
const router = useRouter()

const loginForm = reactive({
  name: '',
  password: ''
})

const loginRules = reactive<FormRules>({
  name: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '长度在 6 到 20 个字符', trigger: 'blur' }
  ]
})

const loginFormRef = ref<FormInstance>()
const loading = ref(false)

const handleLogin = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  await formEl.validate(async (valid:any) => {
    if (valid) {
      loading.value = true
      try {
        await userStore.login(loginForm)
        router.push('/')
      } catch (error) {
        console.error('登录失败:', error)
      } finally {
        loading.value = false
      }
    }
  })
}
</script>
<style lang="scss" scoped>
.login-container {
  height: 100%;
  width: 100%;
  background-color: #2d3a4b;
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-card {
  width: 400px;
  padding: 30px;
  background-color: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.3);
}

.login-title {
  text-align: center;
  font-size: 26px;
  color: #fff;
  margin-bottom: 30px;
}

.login-form {
  .el-input {
    background-color: transparent;

    :deep(.el-input__wrapper) {
      background-color: rgba(0, 0, 0, 0.1);
      box-shadow: none;
      border: 1px solid rgba(255, 255, 255, 0.1);

      .el-input__inner {
        color: #fff;
      }
    }

    :deep(.el-input__prefix) {
      color: #889aa4;
    }
  }
}

.login-button {
  width: 100%;
}
</style>