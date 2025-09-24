<script setup lang="ts">
import { computed, watch, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const props = defineProps({
  isCollapse: {
    type: Boolean,
    default: false
  }
})

const router = useRouter()
const route = useRoute()

// 获取所有菜单项
const menuItems = computed(() => {
  return router.options.routes.find(route => route.path === '/')?.children || []
})

// 获取当前激活的菜单
const activeMenu = computed(() => {
  const { path } = route
  // 处理子页面的情况
  if (path.includes('/article/add') || path.includes('/article/edit')) {
    return '/article'
  }
  return path
})

// 增加菜单展开收起时的过渡效果
const isTransitioning = ref(false)
watch(() => props.isCollapse, () => {
  isTransitioning.value = true
  setTimeout(() => {
    isTransitioning.value = false
  }, 300)
}, { immediate: true })
</script>

<template>
  <div class="sidebar-container" :class="{ 'is-collapse': isCollapse }">
    <div class="logo-container">
      <router-link to="/" class="logo-link">
        <div class="logo-icon">M</div>
        <h1 class="logo-title" :class="{ 'is-collapse': isCollapse }">MMX Blog</h1>
      </router-link>
    </div>

    <el-scrollbar>
      <el-menu :default-active="activeMenu" :collapse="isCollapse" :unique-opened="true" router
        background-color="#1e293b" text-color="#a0aec0" active-text-color="#ffffff">
        <el-menu-item v-for="item in menuItems.filter(item => !item.meta?.hiddenMenu)" :key="item.path"
          :index="'/' + item.path" class="menu-item">
          <el-icon v-if="item.meta?.icon" class="menu-icon">
            <component :is="item.meta.icon" />
          </el-icon>
          <template #title>
            <span class="menu-text">{{ item.meta?.title }}</span>
          </template>
        </el-menu-item>
      </el-menu>
    </el-scrollbar>

    <div class="sidebar-footer">
      <div class="build-info" :class="{ 'is-collapse': isCollapse }">
        <span>MMX Blog v1.0</span>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.sidebar-container {
  width: 240px;
  height: 100%;
  background-color: #1e293b;
  transition: width 0.3s cubic-bezier(0.2, 0, 0, 1);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  position: relative;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.08);

  &.is-collapse {
    width: 64px;
  }

  .logo-container {
    height: 64px;
    display: flex;
    align-items: center;
    padding: 0 16px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    overflow: hidden;

    .logo-link {
      display: flex;
      align-items: center;
      text-decoration: none;
      width: 100%;

      .logo-icon {
        min-width: 32px;
        height: 32px;
        border-radius: 6px;
        background: linear-gradient(135deg, #3b82f6, #60a5fa);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: bold;
        font-size: 18px;
      }

      .logo-title {
        color: #fff;
        font-size: 18px;
        font-weight: 600;
        margin: 0 0 0 12px;
        white-space: nowrap;
        transition: opacity 0.3s, transform 0.3s;

        &.is-collapse {
          opacity: 0;
          transform: translateX(-20px);
        }
      }
    }
  }

  .sidebar-footer {
    margin-top: auto;
    padding: 12px 16px;
    border-top: 1px solid rgba(255, 255, 255, 0.05);

    .build-info {
      color: #64748b;
      font-size: 12px;
      transition: opacity 0.3s;

      &.is-collapse {
        opacity: 0;
      }
    }
  }
}

:deep(.el-menu) {
  border-right: none;
  margin-top: 12px;
}

:deep(.el-menu-item) {
  height: 50px;
  line-height: 50px;
  margin: 4px 12px;
  border-radius: 6px;

  &.is-active {
    background-color: #3b82f6 !important;

    &::before {
      display: none;
    }

    .menu-icon {
      color: white;
    }

    .menu-text {
      color: white;
      font-weight: 500;
    }
  }

  &:hover {
    background-color: rgba(255, 255, 255, 0.05) !important;
    color: white !important;
  }
}

:deep(.el-menu--collapse) {
  .el-menu-item {
    margin: 4px auto;
    width: 40px;
  }
}

.menu-icon {
  margin-right: 10px;
  font-size: 18px;
}

.menu-text {
  font-size: 14px;
}
</style>