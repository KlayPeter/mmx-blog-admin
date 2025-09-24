<template>
  <div class="app-container dashboard">
    <h2 class="page-title">博客管理控制台</h2>

    <!-- 欢迎信息卡片 -->
    <el-card class="welcome-card">
      <div class="welcome-content">
        <div class="avatar-container">
          <el-avatar
            :size="80"
            :src="userInfo.avatar"
            class="welcome-avatar"
          ></el-avatar>
          <div class="pulse-effect"></div>
        </div>
        <div class="welcome-info">
          <h3>
            欢迎回来，<span class="username">{{ userInfo.name }}</span>
          </h3>
          <p>这里是 MMX 博客管理系统，您可以在这里管理您的博客内容</p>
          <div class="welcome-time">{{ new Date().toLocaleString() }}</div>
        </div>
      </div>
    </el-card>

    <!-- 统计数据 -->
    <div class="stat-container">
      <el-row :gutter="20">
        <el-col
          :xs="24"
          :sm="12"
          :md="6"
          v-for="(card, index) in statCards"
          :key="index"
        >
          <el-card
            class="stat-card"
            shadow="hover"
            :style="{ borderTop: `4px solid ${card.color}` }"
          >
            <div class="stat-content">
              <div
                class="stat-icon"
                :style="{ backgroundColor: card.bgColor, color: card.color }"
              >
                <el-icon :size="32">
                  <component :is="card.icon" />
                </el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value" :style="{ color: card.color }">
                  {{ card.value }}
                </div>
                <div class="stat-label">
                  {{ card.label }}
                  <span
                    v-if="card.unread && card?.unread > 0"
                    class="unread-badge"
                  >
                    {{ card.unread }}条未读
                  </span>
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 快捷操作 -->
    <el-card class="quick-actions-card">
      <template #header>
        <div class="card-header">
          <el-icon>
            <Connection />
          </el-icon>
          <span>快捷操作</span>
        </div>
      </template>
      <div class="actions-container">
        <router-link
          v-for="(action, index) in quickActions"
          :key="index"
          :to="action.route"
        >
          <el-button :type="action?.type" class="action-button">
            <el-icon>
              <component :is="action.icon" />
            </el-icon>
            <span>{{ action.text }}</span>
          </el-button>
        </router-link>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
// @ts-ignore
import { ref, onMounted } from 'vue'
import { articleApi } from '@/api'
import { categoryApi } from '@/api'
import { tagApi } from '@/api'
import { commentApi } from '@/api'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()
const userInfo = userStore.getUserInfo

// 统计数据
const articleCount = ref(0)
const categoryCount = ref(0)
const tagCount = ref(0)
const commentCount = ref(0)
const unreadCommentCount = ref(0)

// 加载页面数据
const loadData = async () => {
  try {
    // 获取文章数量
    const articleRes = await articleApi.getArticleAllContent({
      page: 1,
      pageSize: 1,
    })
    articleCount.value = articleRes.data.total || 0

    // 获取分类数量
    const categoryRes = await categoryApi.getCategories()
    categoryCount.value = categoryRes.data.length || 0

    // 获取标签数量
    const tagRes = await tagApi.getTags()
    tagCount.value = tagRes.data.length || 0

    // 获取评论数量和未读评论数量
    // const commentRes = await commentApi.getAllCommentAdmin()
    // if (commentRes.code === 200 && commentRes.data) {
    //   commentCount.value = commentRes.data.length || 0
    //   // 未读评论数量
    //   unreadCommentCount.value =
    //     commentRes.data.filter((item: any) => !item.read).length || 0
    // }
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

onMounted(() => {
  loadData()
})

// 统计卡片数据
const statCards = [
  {
    icon: 'Document',
    value: articleCount,
    label: '文章数量',
    color: '#4285f4',
    bgColor: '#e8f0fe',
  },
  {
    icon: 'Collection',
    value: categoryCount,
    label: '分类数量',
    color: '#0f9d58',
    bgColor: '#e6f4ea',
  },
  {
    icon: 'PriceTag',
    value: tagCount,
    label: '标签数量',
    color: '#f4b400',
    bgColor: '#fef6e0',
  },
  // {
  //   icon: 'ChatDotRound',
  //   value: commentCount,
  //   label: '评论数量',
  //   color: '#db4437',
  //   bgColor: '#fce8e6',
  //   unread: unreadCommentCount,
  // },
]

// 快捷操作按钮
const quickActions = [
  {
    icon: 'Plus',
    text: '写文章',
    route: '/article/add',
    type: 'primary',
  },
  {
    icon: 'Document',
    text: '文章管理',
    route: '/article',
    type: 'success',
  },
  {
    icon: 'Collection',
    text: '分类管理',
    route: '/category',
    type: 'info',
  },
  {
    icon: 'PriceTag',
    text: '标签管理',
    route: '/tag',
    type: 'warning',
  },
  // {
  //   icon: 'ChatDotRound',
  //   text: '评论管理',
  //   route: '/comment',
  //   type: 'danger',
  // },
]
</script>


<style lang="scss" scoped>
.dashboard {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: calc(100vh - 84px);

  .page-title {
    position: relative;
    font-size: 24px;
    margin-bottom: 30px;
    color: #333;
    font-weight: 600;
    padding-left: 15px;

    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 5px;
      height: 70%;
      width: 4px;
      background: linear-gradient(to bottom, #4285f4, #0f9d58);
      border-radius: 2px;
    }
  }

  .welcome-card {
    margin-bottom: 30px;
    border-radius: 12px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    transition: all 0.3s ease;
    overflow: hidden;

    &:hover {
      transform: translateY(-5px);
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
    }

    .welcome-content {
      display: flex;
      align-items: center;
      padding: 20px 10px;
      background: linear-gradient(120deg, #f8f9fa 50%, #e9ecef 100%);

      .avatar-container {
        position: relative;
        margin: 0 25px;

        .welcome-avatar {
          border: 4px solid rgba(255, 255, 255, 0.8);
          box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
        }

        .pulse-effect {
          position: absolute;
          top: -5px;
          left: -5px;
          right: -5px;
          bottom: -5px;
          border-radius: 50%;
          border: 3px solid rgba(66, 133, 244, 0.3);
          animation: pulse 2s infinite;
        }
      }

      .welcome-info {
        flex: 1;

        h3 {
          margin: 0 0 12px 0;
          font-size: 22px;
          font-weight: 600;
          color: #2c3e50;

          .username {
            color: #4285f4;
            position: relative;

            &::after {
              content: '';
              position: absolute;
              bottom: -2px;
              left: 0;
              width: 100%;
              height: 2px;
              background: linear-gradient(to right, #4285f4, transparent);
            }
          }
        }

        p {
          margin: 0 0 10px;
          font-size: 16px;
          color: #5f6368;
          line-height: 1.5;
        }

        .welcome-time {
          font-size: 14px;
          color: #80868b;
        }
      }
    }
  }

  .stat-container {
    margin-bottom: 30px;

    .stat-card {
      height: 120px;
      border-radius: 10px;
      margin-bottom: 20px;
      transition: all 0.3s ease;
      overflow: hidden;

      &:hover {
        transform: translateY(-5px);
        box-shadow: 0 8px 15px rgba(0, 0, 0, 0.1);
      }

      .stat-content {
        display: flex;
        align-items: center;
        height: 100%;
        padding: 15px;
      }

      .stat-icon {
        width: 70px;
        height: 70px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-right: 20px;
        transition: all 0.3s ease;

        &:hover {
          transform: scale(1.1) rotate(5deg);
        }
      }

      .stat-info {
        .stat-value {
          font-size: 32px;
          font-weight: 700;
          line-height: 1.2;
          margin-bottom: 8px;
          transition: all 0.3s ease;
        }

        .stat-label {
          font-size: 15px;
          color: #5f6368;
          font-weight: 500;
          display: flex;
          align-items: center;

          .unread-badge {
            margin-left: 8px;
            background-color: #db4437;
            color: white;
            padding: 2px 8px;
            border-radius: 12px;
            font-size: 12px;
            font-weight: 600;
            animation: pulse 2s infinite;
          }
        }
      }
    }
  }

  .quick-actions-card {
    border-radius: 12px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    transition: all 0.3s ease;

    &:hover {
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
    }

    .card-header {
      display: flex;
      align-items: center;
      font-weight: 600;
      font-size: 18px;
      color: #2c3e50;

      .el-icon {
        margin-right: 8px;
        font-size: 20px;
        color: #4285f4;
      }
    }

    .actions-container {
      display: flex;
      flex-wrap: wrap;
      gap: 15px;
      padding: 15px 0;

      .action-button {
        min-width: 130px;
        height: 44px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.3s ease;
        font-weight: 500;
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);

        &:hover {
          transform: translateY(-3px);
          box-shadow: 0 5px 12px rgba(0, 0, 0, 0.1);
        }

        .el-icon {
          margin-right: 8px;
          font-size: 18px;
        }
      }
    }
  }
}

@keyframes pulse {
  0% {
    opacity: 0.6;
    transform: scale(0.95);
  }

  50% {
    opacity: 0.3;
    transform: scale(1.05);
  }

  100% {
    opacity: 0.6;
    transform: scale(0.95);
  }
}

/* 适配不同尺寸屏幕的响应式设计 */
@media (max-width: 768px) {
  .dashboard {
    .welcome-card .welcome-content {
      flex-direction: column;
      text-align: center;

      .avatar-container {
        margin-bottom: 20px;
      }
    }

    .stat-card {
      .stat-content {
        flex-direction: column;
        text-align: center;

        .stat-icon {
          margin-right: 0;
          margin-bottom: 15px;
        }
      }
    }

    .actions-container {
      justify-content: center;

      .action-button {
        width: 100%;
      }
    }
  }
}
</style>
