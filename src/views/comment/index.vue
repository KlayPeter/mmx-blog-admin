<template>
  <div class="app-container">
    <h2 class="page-title">评论管理</h2>

    <div class="table-header-operation">
      <!-- 过滤选项 -->
      <div class="filter-area">
        <el-radio-group v-model="filterType" @change="handleFilterChange">
          <el-radio-button label="all">
            全部评论
            <el-badge
              v-if="unreadCount() > 0"
              :value="unreadCount()"
              class="unread-badge"
            />
          </el-radio-button>
          <el-radio-button label="article">
            文章评论
            <el-badge
              v-if="unreadCount('article') > 0"
              :value="unreadCount('article')"
              class="unread-badge"
            />
          </el-radio-button>
          <el-radio-button label="message">
            留言板
            <el-badge
              v-if="unreadCount('message') > 0"
              :value="unreadCount('message')"
              class="unread-badge"
            />
          </el-radio-button>
        </el-radio-group>
      </div>

      <!-- 操作按钮 -->
      <div class="action-buttons">
        <el-button type="primary" @click="handleMarkAllAsRead">
          <el-icon>
            <Check />
          </el-icon>
          全部标为已读
        </el-button>
      </div>
    </div>

    <!-- 表格 -->
    <el-table
      v-loading="loading"
      :data="tableData"
      border
      style="width: 100%"
      row-key="id"
    >
      <el-table-column label="状态" width="80" align="center">
        <template #default="scope">
          <el-tag v-if="scope.row.read" type="success" effect="light"
            >已读</el-tag
          >
          <el-tag v-else type="danger" effect="light">未读</el-tag>
        </template>
      </el-table-column>

      <el-table-column
        prop="content"
        label="评论内容"
        min-width="200"
        show-overflow-tooltip
      ></el-table-column>

      <el-table-column label="评论信息" width="220">
        <template #default="scope">
          <div class="comment-info">
            <div class="user-info">
              <el-avatar
                v-if="scope.row.avatar"
                :src="scope.row.avatar"
                :size="32"
              ></el-avatar>
              <el-avatar v-else :size="32">{{
                scope.row.froms.substring(0, 1)
              }}</el-avatar>
              <div class="user-meta">
                <div class="username">{{ scope.row.froms }}</div>
                <div v-if="scope.row.email" class="email">
                  {{ scope.row.email }}
                </div>
              </div>
            </div>
            <template v-if="isReply(scope.row)">
              <div class="reply-info">
                <span class="reply-icon">↳</span>
                <span>回复 {{ scope.row.tos }}</span>
              </div>
            </template>
          </div>
        </template>
      </el-table-column>

      <el-table-column
        prop="articleTitle"
        label="文章"
        width="180"
        show-overflow-tooltip
      >
        <template #default="scope">
          <el-tag
            v-if="scope.row.isdelArticle"
            type="danger"
            effect="plain"
            size="small"
            >文章已删除</el-tag
          >
          <template v-else>
            <span v-if="scope.row.articleTitle">{{
              scope.row.articleTitle
            }}</span>
            <span v-else class="text-muted">留言板</span>
          </template>
        </template>
      </el-table-column>

      <el-table-column prop="date" label="评论时间" width="160">
        <template #default="scope">{{ formatDate(scope.row.date) }}</template>
      </el-table-column>

      <el-table-column label="操作" width="160" fixed="right">
        <template #default="scope">
          <el-button
            v-if="!scope.row.read"
            type="success"
            size="small"
            @click="handleMarkAsRead(scope.row)"
          >
            标为已读
          </el-button>
          <el-button type="danger" size="small" @click="handleDelete(scope.row)"
            >删除</el-button
          >
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup lang="ts">
// @ts-ignore
import { ref, reactive, onMounted, computed, onUnmounted } from 'vue'
import { commentApi } from '@/api'
import { ElMessage, ElMessageBox } from 'element-plus'

// 定义API响应类型
interface ApiResponse<T = any> {
  code: number
  msg: string
  data: T
}

// 表格数据
const tableData = ref<any[]>([])
const loading = ref(false)
const isFirstLoad = ref(true) // 是否首次加载标记

// 分页和加载参数
const pageParams = reactive({
  page: 1,
  limit: 20,
  total: 0,
  hasMore: true,
})

// 过滤条件
const filterType = ref('all')

// 加载评论数据（优化版本）
const loadCommentData = async (isRefresh = false) => {
  // 如果正在加载或没有更多数据，则跳过
  if (loading.value || (!isRefresh && !pageParams.hasMore)) return

  loading.value = true
  try {
    let params: any = {
      isBackend: true,
      page: isRefresh ? 1 : pageParams.page,
      limit: pageParams.limit,
    }

    // 根据过滤条件设置参数
    if (filterType.value === 'article') {
      params.type = 'article'
    } else if (filterType.value === 'message') {
      params.type = 'message'
    }

    // 添加缓存标记，除非是刷新操作
    const config = isRefresh ? {} : { cache: true, cacheExpiration: 300 }

    const res = (await commentApi.getAllCommentAdmin(
      params,
      config
    )) as unknown as ApiResponse
    if (res.code === 200) {
      // 如果是刷新或首次加载，直接替换数据
      if (isRefresh || pageParams.page === 1) {
        tableData.value = res.data.list || []
      } else {
        // 否则追加数据
        tableData.value = [...tableData.value, ...(res.data.list || [])]
      }

      // 更新分页信息
      pageParams.total = res.data.total || 0
      pageParams.hasMore = tableData.value.length < pageParams.total
      pageParams.page = isRefresh ? 2 : pageParams.page + 1
      isFirstLoad.value = false
    } else {
      ElMessage.error(res.msg || '获取评论列表失败')
    }
  } catch (error) {
    console.error('获取评论列表失败:', error)
    ElMessage.error('获取评论列表失败')
  } finally {
    loading.value = false
  }
}

// 处理页面滚动加载更多
const handleScroll = () => {
  const scrollHeight = document.documentElement.scrollHeight
  const scrollTop = document.documentElement.scrollTop
  const clientHeight = document.documentElement.clientHeight

  // 滚动到页面底部90%位置时加载更多
  if (scrollTop + clientHeight >= scrollHeight * 0.9) {
    loadCommentData()
  }
}

// 刷新数据
const refreshData = () => {
  pageParams.page = 1
  pageParams.hasMore = true
  loadCommentData(true)
}

// 处理删除
const handleDelete = (row: any) => {
  ElMessageBox.confirm(`确定要删除此评论吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        const res = (await commentApi.deleteComment(
          row.id
        )) as unknown as ApiResponse
        if (res.code === 200) {
          ElMessage.success(res.msg || '删除成功')
          refreshData() // 使用刷新函数
        } else {
          ElMessage.error(res.msg || '删除失败')
        }
      } catch (error) {
        console.error('删除评论失败:', error)
        ElMessage.error('删除评论失败')
      }
    })
    .catch(() => {})
}

// 标记为已读
const handleMarkAsRead = async (row: any) => {
  if (row.read) return

  try {
    const res = (await commentApi.readComment(row.id)) as unknown as ApiResponse
    if (res.code === 200) {
      ElMessage.success(res.msg || '已标记为已读')
      row.read = true
    } else {
      ElMessage.error(res.msg || '标记已读失败')
    }
  } catch (error) {
    console.error('标记已读失败:', error)
    ElMessage.error('标记已读失败')
  }
}

// 标记所有为已读
const handleMarkAllAsRead = async () => {
  try {
    let params: any = {}

    // 根据过滤条件设置参数
    if (filterType.value === 'article') {
      params.type = 'article'
    } else if (filterType.value === 'message') {
      params.type = 'message'
    }

    const res = (await commentApi.readAllComment(
      params
    )) as unknown as ApiResponse
    if (res.code === 200) {
      ElMessage.success(res.msg || '已全部标记为已读')
      refreshData() // 使用刷新函数
    } else {
      ElMessage.error(res.msg || '标记全部已读失败')
    }
  } catch (error) {
    console.error('标记全部已读失败:', error)
    ElMessage.error('标记全部已读失败')
  }
}

// 切换过滤器
const handleFilterChange = () => {
  refreshData() // 使用刷新函数
}

// 格式化日期
const formatDate = (timestamp: number) => {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(date.getDate()).padStart(2, '0')} ${String(
    date.getHours()
  ).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

// 计算未读评论数量
const unreadCount = (type = 'all') => {
  if (!tableData.value.length) return 0

  let filteredComments = tableData.value

  if (type === 'article') {
    filteredComments = tableData.value.filter((item: any) => item.articleId)
  } else if (type === 'message') {
    filteredComments = tableData.value.filter((item: any) => !item.articleId)
  }

  return filteredComments.filter((item: any) => !item.read).length
}

// 检查评论是否为回复
const isReply = computed(() => (comment: any) => {
  return !!comment.parentId
})

// 初始化
onMounted(() => {
  loadCommentData(true)

  // 添加滚动监听来实现无限加载
  window.addEventListener('scroll', handleScroll)

  // 组件卸载时移除监听
  onUnmounted(() => {
    window.removeEventListener('scroll', handleScroll)
  })
})
</script>

<style lang="scss" scoped>
.table-header-operation {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;

  .filter-area {
    .unread-badge {
      margin-left: 4px;
    }
  }
}

.text-muted {
  color: #909399;
  font-style: italic;
}

.comment-info {
  display: flex;
  flex-direction: column;
  gap: 5px;

  .user-info {
    display: flex;
    align-items: center;
    gap: 10px;

    .user-meta {
      display: flex;
      flex-direction: column;

      .username {
        font-weight: 500;
      }

      .email {
        font-size: 12px;
        color: #909399;
      }
    }
  }

  .reply-info {
    margin-left: 10px;
    color: #606266;
    font-size: 13px;

    .reply-icon {
      margin-right: 4px;
      color: #409eff;
      font-weight: bold;
    }
  }
}

.parent-deleted {
  opacity: 0.6;
}
</style>
