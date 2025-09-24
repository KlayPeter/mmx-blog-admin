<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { useUserStore } from '@/store/user'
import Sidebar from './components/Sidebar.vue'

const userStore = useUserStore()
const router = useRouter()
const route = useRoute()

const isCollapse = ref(false)
const userInfo = computed(() => userStore.getUserInfo)

// 切换侧边栏
const toggleSidebar = () => {
  isCollapse.value = !isCollapse.value
}

// 退出登录
const handleLogout = () => {
  ElMessageBox.confirm('确定要退出登录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    userStore.logout()
    router.push('/login')
  }).catch(() => { })
}

// 获取当前路由标题
const getPageTitle = computed(() => {
  const matched = route.matched
  if (matched.length > 0) {
    const lastMatched = matched[matched.length - 1]
    return lastMatched.meta.title || 'MMX博客管理系统'
  }
  return 'MMX博客管理系统'
})
</script>

<template>
  <div class="app-wrapper">
    <!-- 侧边栏 -->
    <Sidebar :is-collapse="isCollapse" />

    <!-- 主要内容区 -->
    <div class="main-container">
      <!-- 顶部导航 -->
      <div class="navbar">
        <div class="left-menu">
          <el-icon class="hamburger" @click="toggleSidebar">
            <component :is="isCollapse ? 'Expand' : 'Fold'" />
          </el-icon>
          <div class="breadcrumb">{{ getPageTitle }}</div>
        </div>
        <div class="right-menu">
          <el-dropdown trigger="click">
            <div class="user-info">
              <el-avatar :size="32"
                :src="userInfo.avatar || 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'" />
              <span class="username">{{ userInfo.name }}</span>
              <el-icon class="dropdown-icon">
                <ArrowDown />
              </el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="router.push('/website')">
                  <el-icon>
                    <Setting />
                  </el-icon>
                  <span>网站信息</span>
                </el-dropdown-item>
                <el-dropdown-item divided @click="handleLogout">
                  <el-icon>
                    <SwitchButton />
                  </el-icon>
                  <span>退出登录</span>
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>

      <!-- 内容区 -->
      <div class="app-main">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <keep-alive>
              <component :is="Component" />
            </keep-alive>
          </transition>
        </router-view>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.app-wrapper {
  height: 100%;
  display: flex;
  background-color: #f6f8fb;
}

.main-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transition: all 0.3s;
}

.navbar {
  height: 64px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
  background-color: #fff;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  position: relative;
  z-index: 10;

  .left-menu {
    display: flex;
    align-items: center;

    .hamburger {
      font-size: 22px;
      cursor: pointer;
      margin-right: 18px;
      transition: all 0.3s;
      color: #606266;
      padding: 6px;
      border-radius: 4px;

      &:hover {
        color: #409eff;
        background-color: #f0f5ff;
      }
    }

    .breadcrumb {
      font-size: 17px;
      font-weight: 600;
      color: #303133;
    }
  }

  .right-menu {
    .user-info {
      display: flex;
      align-items: center;
      cursor: pointer;
      padding: 6px 10px;
      border-radius: 6px;
      transition: all 0.2s;

      &:hover {
        background-color: #f5f7fa;
      }

      .username {
        margin-left: 10px;
        margin-right: 6px;
        font-size: 15px;
        color: #303133;
        font-weight: 500;
      }

      .dropdown-icon {
        color: #909399;
        font-size: 12px;
      }
    }
  }
}

.app-main {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
  background-color: #f6f8fb;
  border-radius: 8px;
  margin: 16px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.02);
  background-color: #fff;
}

// 过渡动画
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>