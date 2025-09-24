<template>
  <div class="app-container article-management">
    <!-- 页面标题和统计信息 -->
    <div class="page-header">
      <div class="title-section">
        <h2 class="page-title">文章管理</h2>
        <div class="article-stats">
          <div class="stat-item">
            <span class="stat-label">文章总数</span>
            <span class="stat-value">{{ total }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">已发布</span>
            <span class="stat-value published">{{ articleStats.published }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">草稿</span>
            <span class="stat-value draft">{{ articleStats.draft }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 搜索和操作区域 -->
    <el-card class="operation-card" shadow="hover">
      <div class="table-header-operation">
        <!-- 搜索区域 -->
        <div class="search-area">
          <el-form :inline="true" :model="searchForm" class="search-form">
            <el-form-item>
              <el-input v-model="searchForm.search" placeholder="搜索文章标题" clearable prefix-icon="Search"
                class="search-input"></el-input>
            </el-form-item>
            <el-form-item>
              <el-select v-model="searchForm.category" placeholder="选择分类" clearable class="select-input">
                <el-option v-for="item in categories" :key="item.id" :label="item.name" :value="item.id">
                  <div class="category-option">
                    <span class="color-dot" :style="{ backgroundColor: item.color || '#409EFF' }"></span>
                    <span>{{ item.name }}</span>
                  </div>
                </el-option>
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-select v-model="searchForm.tag" placeholder="选择标签" clearable class="select-input">
                <el-option v-for="item in tags" :key="item.id" :label="item.name" :value="item.id">
                  <div class="tag-option">
                    <span class="color-dot" :style="{ backgroundColor: item.color || '#909399' }"></span>
                    <span>{{ item.name }}</span>
                  </div>
                </el-option>
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSearch" class="search-button">
                <el-icon>
                  <Search />
                </el-icon>
                搜索
              </el-button>
              <el-button @click="resetSearch" class="reset-button">
                <el-icon>
                  <Refresh />
                </el-icon>
                重置
              </el-button>
            </el-form-item>
          </el-form>
        </div>

        <!-- 操作按钮 -->
        <div class="action-buttons">
          <el-button type="primary" @click="handleAdd" class="add-button">
            <el-icon>
              <Plus />
            </el-icon>
            新建文章
          </el-button>
        </div>
      </div>
    </el-card>

    <!-- 表格 -->
    <el-card class="table-card" shadow="hover">
      <el-table v-loading="loading" :data="tableData" border style="width: 100%" class="article-table"
        :header-cell-class-name="'table-header'" row-key="id" highlight-current-row stripe>
        <el-table-column prop="title" label="标题" min-width="180" show-overflow-tooltip>
          <template #default="scope">
            <div class="article-title">
              <el-icon>
                <Document />
              </el-icon>
              <span>{{ scope.row.title }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="分类" min-width="120">
          <template #default="scope">
            <el-tag :color="getCategoryInfo(scope.row.categoryId).color" effect="dark" class="category-tag">
              {{ getCategoryInfo(scope.row.categoryId).name }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="标签" min-width="150" show-overflow-tooltip>
          <template #default="scope">
            <div class="tag-container">
              <el-tag v-for="tag in getTagsInfo(scope.row.tagId)" :key="tag?.id" :color="tag?.color" effect="dark"
                class="article-tag" size="small">
                {{ tag?.name }}
              </el-tag>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="author" label="作者" min-width="100">
          <template #default="scope">
            <div class="author">
              <el-icon>
                <User />
              </el-icon>
              <span>{{ scope.row.author }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="date" label="发布日期" min-width="140">
          <template #default="scope">
            <div class="date-info">
              <el-icon>
                <Calendar />
              </el-icon>
              <span>{{ formatDate(scope.row.date) }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="封面图片" min-width="120">
          <template #default="scope">
            <div class="cover-image-container">
              <el-image v-if="scope.row.imgList && scope.row.imgList.length > 0" :src="scope.row.imgList[0]" fit="cover"
                class="cover-thumbnail" :preview-src-list="scope.row.imgList" :initial-index="0">
              </el-image>
              <div v-else class="no-image">
                <el-upload class="cover-uploader" action="/api/uploadImg" :show-file-list="false"
                  :before-upload="beforeImageUpload" :on-success="(res) => handleCoverSuccess(res, scope.row)">
                  <el-icon class="uploader-icon">
                    <Plus />
                  </el-icon>
                </el-upload>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="readNum" label="阅读量" width="100">
          <template #default="scope">
            <div class="stat-number">
              <el-icon>
                <View />
              </el-icon>
              <el-input-number v-model="scope.row.readNum" :min="0" size="small" controls-position="right"
                @change="handleReadNumChange(scope.row)" class="stat-input" />
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="likes" label="点赞" width="100">
          <template #default="scope">
            <div class="stat-number">
              <el-icon>
                <Star />
              </el-icon>
              <el-input-number v-model="scope.row.likes" :min="0" size="small" controls-position="right"
                @change="handleLikesChange(scope.row)" class="stat-input" />
            </div>
          </template>
        </el-table-column>

        <el-table-column label="状态" width="100">
          <template #default="scope">
            <el-switch v-model="scope.row.isshow" :active-value="'1'" :inactive-value="'0'"
              @change="toggleShowStatus(scope.row)" class="status-switch" :active-color="'#67C23A'"
              :inactive-color="'#909399'"></el-switch>
            <div class="status-label">
              {{ scope.row.isshow === '1' ? '已发布' : '草稿' }}
            </div>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="260" fixed="right">
          <template #default="scope">
            <div class="action-column">
              <el-button type="success" size="small" @click="handlePreview(scope.row)" class="preview-button">
                <el-icon>
                  <View />
                </el-icon>
                预览
              </el-button>
              <el-button type="primary" size="small" @click="handleEdit(scope.row)" class="edit-button">
                <el-icon>
                  <Edit />
                </el-icon>
                编辑
              </el-button>
              <el-button type="danger" size="small" @click="handleDelete(scope.row)" class="delete-button">
                <el-icon>
                  <Delete />
                </el-icon>
                删除
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="table-pagination">
        <el-pagination v-model:current-page="pagination.page" v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 30, 50]" layout="total, sizes, prev, pager, next, jumper" :total="total"
          @size-change="handleSizeChange" @current-change="handlePageChange" background class="custom-pagination"
          :pager-count="5">
          <template #total>共 {{ total }} 条记录</template>
          <template #prev>上一页</template>
          <template #next>下一页</template>
          <template #sizes="scope">
            <span style="margin-right: 5px;">每页</span>
            <el-select v-model="pagination.pageSize" @change="scope.changePageSize">
              <el-option v-for="item in [10, 20, 30, 50]" :key="item" :label="`${item}条`" :value="item" />
            </el-select>
            <span style="margin-left: 5px;">条</span>
          </template>
        </el-pagination>
      </div>
    </el-card>

    <!-- 使用文章预览组件 -->
    <ArticlePreview v-model:visible="previewVisible" :loading="previewLoading" :data="previewData"
      :categories="categories" :tags="tags" />
  </div>
</template>
<script setup lang="ts">
// @ts-ignore
import { ref, reactive, onMounted, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { articleApi, categoryApi, tagApi } from '@/api'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { UploadRawFile } from 'element-plus'
import ArticlePreview from './components/ArticlePreview.vue'
import {
  Document, User, Check, Close, Plus, InfoFilled, Edit, Delete, View,
  Calendar, Star, Collection, PriceTag
} from '@element-plus/icons-vue'
// 添加预览样式
import 'md-editor-v3/lib/style.css'

// 定义文章、分类和标签的类型接口
interface Article {
  id: number;
  title: string;
  content: string;
  htmlContent: string;
  categoryId: number;
  tagId: string;
  author: string;
  date: string;
  isshow: string;
  readNum: number;
  likes: number;
  imgList: string[];
}

interface Category {
  id: number;
  name: string;
  color: string;
  date: string;
  num: number;
}

interface Tag {
  id: number;
  name: string;
  color: string;
  date: string;
  num: number;
}

const router = useRouter()
const route = useRoute()

// 表格数据
const tableData = ref<Article[]>([])
const loading = ref(false)
const total = ref(0)

// 搜索条件
const searchForm = reactive({
  search: '',
  category: '',
  tag: '',
})

// 分页参数
const pagination = reactive({
  page: 1,
  pageSize: 10,
})

// 分类和标签数据
const categories = ref<Category[]>([])
const tags = ref<Tag[]>([])

// 加载表格数据
const loadTableData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      ...searchForm,
    }
    const res = await articleApi.getArticleAllContent(params)
    tableData.value = res.data.list
    total.value = res.data.total
  } catch (error) {
    console.error('获取文章列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 加载分类和标签
const loadCategoriesAndTags = async () => {
  try {
    // 获取分类
    const categoryRes = await categoryApi.getCategories()
    categories.value = categoryRes.data || []

    // 获取标签
    const tagRes = await tagApi.getTags()
    tags.value = tagRes.data || []
  } catch (error) {
    console.error('获取分类或标签失败:', error)
  }
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  loadTableData()
}

// 重置搜索
const resetSearch = () => {
  searchForm.search = ''
  searchForm.category = ''
  searchForm.tag = ''
  pagination.page = 1
  loadTableData()
}

// 添加文章
const handleAdd = () => {
  router.push('/article/add')
}

// 编辑文章
const handleEdit = (row: Article) => {
  router.replace(`/article/edit/${row.id}`)
}

// 删除文章
const handleDelete = (row: Article) => {
  ElMessageBox.confirm('确定要删除该文章吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    try {
      await articleApi.deleteArticle(row.id)
      ElMessage.success('删除成功')
      loadTableData()
    } catch (error) {
      console.error('删除文章失败:', error)
    }
  }).catch(() => { })
}

// 切换文章显示状态
const toggleShowStatus = async (row: Article) => {
  try {
    const newStatus = row.isshow === '1' ? '0' : '1'
    console.log('正在更新文章状态:', row.id, '新状态:', newStatus)

    const response = await articleApi.editArticle({
      id: row.id,
      isshow: newStatus,
    })

    console.log('API响应:', response)
    ElMessage.success('状态更新成功')

    // 确保更新本地状态
    row.isshow = newStatus

    // 可选: 重新加载数据以确保状态正确
    // loadTableData()
  } catch (error) {
    console.error('更新文章状态失败:', error)
    ElMessage.error('更新文章状态失败，请重试')

    // 恢复原来的状态
    row.isshow = row.isshow === '1' ? '1' : '0'
  }
}

// 分页变化
const handlePageChange = (page: number) => {
  pagination.page = page
  loadTableData()
}

// 分页大小变化
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 1
  loadTableData()
}

// 加载所有数据
const loadAllData = async () => {
  loading.value = true
  try {
    await Promise.all([
      loadTableData(),
      loadCategoriesAndTags()
    ])
  } catch (error) {
    console.error('加载数据失败:', error)
    ElMessage.error('加载数据失败，请刷新页面')
  } finally {
    loading.value = false
  }
}

// 监听路由变化，当从添加或编辑页面返回时刷新数据
watch(
  () => route.fullPath,
  (newPath: string) => {
    if (newPath === '/article') {
      // 同时刷新文章列表和分类/标签数据
      loadAllData()
    }
  },
  { immediate: true } // 立即触发一次
)


// 初始化
onMounted(() => {
  loadAllData()
})

// 格式化日期
const formatDate = (dateStr: string) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

// 根据ID获取分类名称和颜色
const getCategoryInfo = (categoryId: number) => {
  const category = categories.value.find((item: any) => item.id === categoryId)
  return category ? { name: category.name, color: category.color || '#409EFF' } : { name: '', color: '#409EFF' }
}

// 解析并获取标签信息（多个标签ID以逗号分隔）
const getTagsInfo = (tagIds: string) => {
  if (!tagIds) return []
  const ids = tagIds.split(',').map(id => parseInt(id))
  return ids.map(id => {
    const tag = tags.value.find((item: any) => item.id === id)
    return tag ? { id: tag.id, name: tag.name, color: tag.color || '#909399' } : null
  }).filter(Boolean)
}

// 文章总数统计
const articleStats = computed(() => {
  return {
    total: total.value,
    published: tableData.value.filter((item:any) => item.isshow === '1').length,
    draft: tableData.value.filter((item: any) => item.isshow === '0').length
  }
})

// 文章预览相关
const previewVisible = ref(false)
const previewLoading = ref(false)
const previewData = reactive({
  id: 0,
  title: '',
  content: '',
  htmlContent: '',
  categoryId: 0,
  tagId: '',
  author: '',
  date: '',
  summary: '',
})

// 预览文章
const handlePreview = async (row: Article) => {
  previewVisible.value = true
  previewLoading.value = true

  try {
    // 获取文章详情
    const result = await articleApi.getArticleContent(row.id)
    if (result.data) {
      const article = result.data

      // 更新预览数据
      previewData.id = article.id
      previewData.title = article.title
      previewData.content = article.content
      previewData.htmlContent = article.htmlContent
      previewData.categoryId = article.categoryId
      previewData.tagId = article.tagId
      previewData.author = article.author
      previewData.date = article.date
      previewData.summary = article.summary
    } else {
      ElMessage.error('获取文章详情失败')
    }
  } catch (error) {
    console.error('获取文章详情失败:', error)
    ElMessage.error('获取文章详情失败')
  } finally {
    previewLoading.value = false
  }
}

// 处理阅读量变化
const handleReadNumChange = async (row: Article) => {
  try {
    await articleApi.editArticle({
      id: row.id,
      readNum: row.readNum
    })
    ElMessage.success('阅读量更新成功')
  } catch (error) {
    console.error('更新阅读量失败:', error)
    ElMessage.error('更新阅读量失败，请重试')
    // 重新加载数据以恢复原始值
    loadTableData()
  }
}

// 处理点赞数变化
const handleLikesChange = async (row: Article) => {
  try {
    await articleApi.editArticle({
      id: row.id,
      likes: row.likes
    })
    ElMessage.success('点赞数更新成功')
  } catch (error) {
    console.error('更新点赞数失败:', error)
    ElMessage.error('更新点赞数失败，请重试')
    // 重新加载数据以恢复原始值
    loadTableData()
  }
}

// 图片上传前校验
const beforeImageUpload = (file: UploadRawFile) => {
  const isImage = file.type.startsWith('image/')
  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }

  const isLt2M = file.size / 1024 / 1024 < 2
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过2MB!')
    return false
  }

  return true
}

// 封面图片上传成功回调
const handleCoverSuccess = async (response: any, article: Article) => {
  if (response.code === 200) {
    const imgUrl = response.data.imgUrl
    // 更新图片列表
    const imgList = article.imgList || []
    imgList.unshift(imgUrl)

    try {
      await articleApi.editArticle({
        id: article.id,
        imgList: imgList
      })

      // 更新本地数据
      article.imgList = imgList

      ElMessage.success('封面图片上传成功')
    } catch (error) {
      console.error('更新封面图片失败:', error)
      ElMessage.error('更新封面图片失败')
    }
  } else {
    ElMessage.error(response.msg || '上传失败')
  }
}
</script>
<style lang="scss" scoped>
.article-management {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: calc(100vh - 84px);

  .page-header {
    margin-bottom: 20px;

    .title-section {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 20px;

      .page-title {
        position: relative;
        font-size: 24px;
        font-weight: 600;
        color: #2c3e50;
        padding-left: 15px;
        margin: 0;

        &::before {
          content: '';
          position: absolute;
          left: 0;
          top: 5px;
          height: 70%;
          width: 4px;
          background: linear-gradient(to bottom, #3498db, #2980b9);
          border-radius: 2px;
        }
      }

      .article-stats {
        display: flex;
        gap: 20px;

        .stat-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          background-color: white;
          padding: 8px 15px;
          border-radius: 8px;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
          min-width: 80px;

          .stat-label {
            font-size: 12px;
            color: #909399;
            margin-bottom: 4px;
          }

          .stat-value {
            font-size: 18px;
            font-weight: 600;
            color: #2c3e50;

            &.published {
              color: #67C23A;
            }

            &.draft {
              color: #E6A23C;
            }
          }
        }
      }
    }
  }

  .operation-card {
    margin-bottom: 20px;
    border-radius: 8px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
    transition: all 0.3s ease;

    &:hover {
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
    }

    .table-header-operation {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;

      .search-area {
        flex: 1;

        .search-form {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 10px;
        }

        .search-input,
        .select-input {
          min-width: 200px;
        }

        .search-button,
        .reset-button {
          .el-icon {
            margin-right: 5px;
          }
        }

        .category-option,
        .tag-option {
          display: flex;
          align-items: center;

          .color-dot {
            width: 10px;
            height: 10px;
            border-radius: 50%;
            margin-right: 8px;
          }
        }
      }

      .action-buttons {
        .add-button {
          background-color: #3498db;
          border-color: #3498db;
          box-shadow: 0 2px 6px rgba(52, 152, 219, 0.2);
          transition: all 0.3s ease;

          &:hover {
            background-color: #2980b9;
            border-color: #2980b9;
            transform: translateY(-2px);
            box-shadow: 0 4px 8px rgba(52, 152, 219, 0.3);
          }

          .el-icon {
            margin-right: 5px;
          }
        }
      }
    }
  }

  .table-card {
    border-radius: 8px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
    transition: all 0.3s ease;

    &:hover {
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
    }

    .article-table {
      margin-bottom: 20px;
      border-radius: 8px;
      overflow: hidden;

      :deep(.table-header) {
        background-color: #f2f6fc;
        color: #2c3e50;
        font-weight: 600;
        font-size: 14px;
      }

      :deep(.el-table__row) {
        transition: all 0.2s ease;

        &:hover {
          background-color: #f0f9ff !important;
        }
      }

      .article-title {
        display: flex;
        align-items: center;
        gap: 8px;
        font-weight: 500;

        .el-icon {
          color: #3498db;
        }
      }

      .category-tag {
        font-weight: 500;
        border-radius: 4px;
        padding: 2px 8px;
      }

      .tag-container {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;

        .article-tag {
          border-radius: 4px;
          padding: 0 6px;
        }
      }

      .author,
      .date-info,
      .stat-number {
        display: flex;
        align-items: center;
        gap: 5px;

        .el-icon {
          font-size: 14px;
          color: #909399;
        }
      }

      .status-switch {
        display: block;
        margin-bottom: 5px;
      }

      .status-label {
        font-size: 12px;
        color: #909399;
      }

      .action-column {
        display: flex;
        gap: 8px;

        .edit-button,
        .delete-button {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 5px 12px;
          border-radius: 4px;
          transition: all 0.3s ease;

          &:hover {
            transform: translateY(-2px);
          }
        }

        .edit-button {
          background-color: #3498db;
          border-color: #3498db;

          &:hover {
            background-color: #2980b9;
            border-color: #2980b9;
          }
        }

        .delete-button {
          background-color: #e74c3c;
          border-color: #e74c3c;

          &:hover {
            background-color: #c0392b;
            border-color: #c0392b;
          }
        }
      }

      .stat-number {
        display: flex;
        align-items: center;
        gap: 5px;

        .el-icon {
          margin-right: 3px;
          color: var(--el-color-primary);
        }

        .stat-input {
          width: 70px;

          :deep(.el-input-number__decrease),
          :deep(.el-input-number__increase) {
            top: 1px;
            color: var(--el-color-primary);
            border: none;
            background: transparent;
          }

          :deep(.el-input__wrapper) {
            padding: 0 5px;
            box-shadow: 0 0 0 1px #dcdfe6 inset;
          }

          :deep(.el-input__inner) {
            padding: 0 5px;
            text-align: center;
            font-weight: 500;
            color: #606266;
            height: 24px;
          }
        }
      }
    }

    .table-pagination {
      margin-top: 20px;
      display: flex;
      justify-content: center;
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .article-management {
    .page-header {
      .title-section {
        flex-direction: column;
        align-items: flex-start;
        gap: 15px;

        .article-stats {
          width: 100%;
          justify-content: space-between;
        }
      }
    }

    .operation-card {
      .table-header-operation {
        flex-direction: column;
        align-items: stretch;

        .search-area {
          margin-bottom: 15px;

          .search-form {
            flex-direction: column;
            align-items: stretch;

            .el-form-item {
              margin-bottom: 10px;
              margin-right: 0;
            }
          }
        }

        .action-buttons {
          display: flex;
          justify-content: flex-end;

          .add-button {
            width: 100%;
          }
        }
      }
    }

    .table-card {
      .article-table {
        :deep(.el-table__header-wrapper) {
          display: none;
        }

        :deep(.el-table__row) {
          display: flex;
          flex-direction: column;
          padding: 15px;
          border-bottom: 1px solid #ebeef5;

          &:last-child {
            border-bottom: none;
          }

          .el-table__cell {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 8px 0;
            border-bottom: none;

            &::before {
              content: attr(data-label);
              font-weight: 600;
              color: #2c3e50;
            }
          }
        }
      }
    }
  }
}

.cover-image-container {
  width: 100%;
  display: flex;
  justify-content: center;

  .cover-thumbnail {
    width: 80px;
    height: 60px;
    border-radius: 4px;
    object-fit: cover;
    cursor: pointer;
    transition: all 0.3s;

    &:hover {
      transform: scale(1.05);
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
    }
  }

  .no-image {
    width: 80px;
    height: 60px;
    border: 1px dashed #d9d9d9;
    border-radius: 4px;
    display: flex;
    justify-content: center;
    align-items: center;
    color: #8c939d;

    &:hover {
      border-color: #409EFF;
      color: #409EFF;
    }

    .cover-uploader {
      width: 100%;
      height: 100%;
      display: flex;
      justify-content: center;
      align-items: center;

      .uploader-icon {
        font-size: 28px;
      }
    }
  }
}
</style>