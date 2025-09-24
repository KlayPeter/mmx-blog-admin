<template>
  <div class="app-container">
    <h2 class="page-title">友链管理</h2>

    <!-- 操作按钮 -->
    <div class="operation-bar">
      <div class="left-actions">
        <el-button type="primary" @click="showAddDialog">
          <el-icon><Plus /></el-icon> 添加友链
        </el-button>
        <el-select
          v-model="statusFilter"
          placeholder="状态筛选"
          clearable
          @change="handleStatusChange"
          style="margin-left: 15px; width: 120px"
        >
          <el-option label="全部" value="" />
          <el-option label="显示" value="active" />
          <el-option label="隐藏" value="inactive" />
        </el-select>
      </div>
      <el-input
        v-model="searchKeyword"
        placeholder="搜索友链名称"
        style="width: 250px"
        clearable
        @clear="handleSearch"
        @keyup.enter="handleSearch"
      >
        <template #append>
          <el-button @click="handleSearch">
            <el-icon><Search /></el-icon>
          </el-button>
        </template>
      </el-input>
    </div>

    <!-- 友链表格 -->
    <el-table
      v-loading="loading"
      :data="tableData"
      border
      style="width: 100%"
      row-key="id"
    >
      <el-table-column
        prop="id"
        label="ID"
        width="80"
        align="center"
      ></el-table-column>

      <el-table-column label="图标" width="100" align="center">
        <template #default="scope">
          <el-avatar :size="40" :src="scope.row.picUrl" fit="contain">
            <el-icon><Link /></el-icon>
          </el-avatar>
        </template>
      </el-table-column>

      <el-table-column
        prop="name"
        label="名称"
        min-width="120"
      ></el-table-column>

      <el-table-column
        prop="link"
        label="链接"
        min-width="200"
        show-overflow-tooltip
      >
        <template #default="scope">
          <a :href="scope.row.link" target="_blank" class="link-text">
            {{ scope.row.link }}
            <el-icon class="external-icon"><Top-right /></el-icon>
          </a>
        </template>
      </el-table-column>

      <el-table-column
        prop="description"
        label="描述"
        min-width="200"
        show-overflow-tooltip
      ></el-table-column>

      <el-table-column
        prop="order"
        label="排序"
        width="80"
        align="center"
      ></el-table-column>

      <el-table-column label="状态" width="100" align="center">
        <template #default="scope">
          <el-tag
            :type="scope.row.status === 'active' ? 'success' : 'info'"
            effect="light"
          >
            {{ scope.row.status === 'active' ? '显示' : '隐藏' }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column label="操作" width="180" fixed="right">
        <template #default="scope">
          <el-button
            type="primary"
            size="small"
            @click="showEditDialog(scope.row)"
          >
            编辑
          </el-button>
          <el-button
            type="danger"
            size="small"
            @click="confirmDelete(scope.row)"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 添加/编辑友链对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑友链' : '添加友链'"
      width="550px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="80px"
        :disabled="formLoading"
      >
        <el-form-item label="名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入友链名称"></el-input>
        </el-form-item>

        <el-form-item label="链接" prop="link">
          <el-input
            v-model="form.link"
            placeholder="请输入友链地址（http/https开头）"
          ></el-input>
        </el-form-item>

        <el-form-item label="图标" prop="picUrl">
          <el-input v-model="form.picUrl" placeholder="请输入图标URL地址">
            <template #append>
              <el-button @click="showImageSelector">选择</el-button>
            </template>
          </el-input>
          <div class="image-preview" v-if="form.picUrl">
            <img :src="form.picUrl" alt="图标预览" class="preview-image" />
          </div>
        </el-form-item>

        <el-form-item label="描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            rows="3"
            placeholder="请输入友链描述"
          ></el-input>
        </el-form-item>

        <el-form-item label="排序" prop="order">
          <el-input-number
            v-model="form.order"
            :min="1"
            :max="99"
          ></el-input-number>
          <div class="form-tip">数字越小排序越靠前</div>
        </el-form-item>

        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio label="active">显示</el-radio>
            <el-radio label="inactive">隐藏</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm" :loading="formLoading">
          确认
        </el-button>
      </template>
    </el-dialog>

    <!-- 图片选择对话框 -->
    <el-dialog
      v-model="imageDialogVisible"
      title="选择图片"
      width="800px"
      class="image-selector-dialog"
    >
      <ImageSelector :initial-url="form.picUrl" @select="handleImageSelected" />
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { friendlinkApi } from '@/api'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import ImageSelector from '@/components/ImageSelector.vue'
import type { Friendlink, FriendlinkListParams } from '@/types/api'
// @ts-ignore
import { ref, reactive, onMounted } from 'vue'

// 状态变量
const loading = ref(false)
const tableData = ref<Friendlink[]>([])
const searchKeyword = ref('')
const statusFilter = ref<'' | 'active' | 'inactive'>('')

// 表单相关
const dialogVisible = ref(false)
const isEdit = ref(false)
const formLoading = ref(false)
const formRef = ref<FormInstance>()
const form = reactive<Friendlink>({
  id: 0,
  name: '',
  link: '',
  picUrl: '',
  description: '',
  order: 1,
  status: 'active',
})

// 图片选择相关
const imageDialogVisible = ref(false)

// 表单验证规则
const rules = reactive<FormRules>({
  name: [
    { required: true, message: '请输入友链名称', trigger: 'blur' },
    { max: 50, message: '名称长度不能超过50个字符', trigger: 'blur' },
  ],
  link: [
    { required: true, message: '请输入友链地址', trigger: 'blur' },
    {
      pattern: /^https?:\/\//,
      message: '链接必须以http://或https://开头',
      trigger: 'blur',
    },
  ],
  picUrl: [{ required: true, message: '请输入图标URL', trigger: 'blur' }],
  description: [
    { max: 200, message: '描述长度不能超过200个字符', trigger: 'blur' },
  ],
})

// 初始化加载数据
onMounted(() => {
  loadFriendlinks()
})

// 加载友链数据
const loadFriendlinks = async () => {
  loading.value = true
  try {
    // 构建查询参数
    const params: FriendlinkListParams = {}
    if (statusFilter.value) {
      params.status = statusFilter.value as 'active' | 'inactive'
    }

    const res = await friendlinkApi.getFriendlinks(params)
    if (res.code === 200) {
      tableData.value = res.data || []
      // 如果有搜索关键词，在前端过滤结果
      if (searchKeyword.value) {
        handleSearch()
      }
    } else {
      ElMessage.error(res.msg || '获取友链列表失败')
    }
  } catch (error) {
    console.error('获取友链列表失败:', error)
    ElMessage.error('获取友链列表失败')
  } finally {
    loading.value = false
  }
}

// 搜索处理
const handleSearch = () => {
  if (!searchKeyword.value || searchKeyword.value.trim() === '') {
    // 如果没有关键词但有状态筛选，重新加载
    if (statusFilter.value) {
      loadFriendlinks()
    }
    return
  }

  // 使用本地搜索过滤
  const keyword = searchKeyword.value.toLowerCase()
  const originData = tableData.value.slice() // 保存原始数据

  // 根据名称搜索
  tableData.value = originData.filter((item: any) =>
    item.name.toLowerCase().includes(keyword)
  )
}

// 显示添加对话框
const showAddDialog = () => {
  isEdit.value = false
  resetForm()
  dialogVisible.value = true
}

// 显示编辑对话框
const showEditDialog = (row: any) => {
  isEdit.value = true
  resetForm()
  Object.assign(form, row)
  dialogVisible.value = true
}

// 重置表单
const resetForm = () => {
  if (formRef.value) {
    formRef.value.resetFields()
  }
  form.id = 0
  form.name = ''
  form.link = ''
  form.picUrl = ''
  form.description = ''
  form.order = 1
  form.status = 'active'
}

// 提交表单
const submitForm = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid: boolean) => {
    if (valid) {
      formLoading.value = true
      try {
        let res
        const formData = {
          name: form.name,
          link: form.link,
          picUrl: form.picUrl,
          description: form.description,
          order: form.order,
          status: form.status,
        }

        console.log('提交表单数据:', formData)
        console.log('当前用户Token:', localStorage.getItem('token'))

        if (isEdit.value) {
          // 编辑模式
          res = await friendlinkApi.updateFriendlink(form.id, formData)
        } else {
          // 添加模式
          res = await friendlinkApi.addFriendlink(formData)
        }

        if (res.code === 200) {
          ElMessage.success(res.msg || (isEdit.value ? '更新成功' : '添加成功'))
          dialogVisible.value = false
          loadFriendlinks()
        } else {
          ElMessage.error(res.msg || '操作失败')
        }
      } catch (error: any) {
        console.error('提交表单失败:', error)
        // 提供更详细的错误信息
        if (error.response) {
          const status = error.response.status
          if (status === 403) {
            ElMessage.error('权限不足，请确认您是否已登录管理员账号')
          } else if (status === 401) {
            ElMessage.error('登录已过期，请重新登录')
            // 可能需要跳转到登录页
            setTimeout(() => {
              localStorage.removeItem('token')
              window.location.href = '/login'
            }, 1500)
          } else {
            ElMessage.error(
              `操作失败 (${status}): ${error.response.data?.msg || '未知错误'}`
            )
          }
        } else {
          ElMessage.error('操作失败，请重试')
        }
      } finally {
        formLoading.value = false
      }
    }
  })
}

// 确认删除
const confirmDelete = (row: any) => {
  ElMessageBox.confirm(`确定要删除友链"${row.name}"吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        const res = await friendlinkApi.deleteFriendlink(row.id)
        if (res.code === 200) {
          ElMessage.success(res.msg || '删除成功')
          loadFriendlinks()
        } else {
          ElMessage.error(res.msg || '删除失败')
        }
      } catch (error) {
        console.error('删除失败:', error)
        ElMessage.error('删除失败，请重试')
      }
    })
    .catch(() => {})
}

// 显示图片选择器
const showImageSelector = () => {
  imageDialogVisible.value = true
}

// 处理图片选择
const handleImageSelected = (url: string) => {
  form.picUrl = url
  imageDialogVisible.value = false
}

// 处理状态筛选
const handleStatusChange = () => {
  // 清空搜索关键词
  searchKeyword.value = ''
  // 重新加载数据
  loadFriendlinks()
}
</script>

<style lang="scss" scoped>
.app-container {
  padding: 20px;
}

.page-title {
  margin-bottom: 20px;
  font-size: 24px;
  font-weight: 600;
}

.operation-bar {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
}

.left-actions {
  display: flex;
  align-items: center;
}

.link-text {
  color: #409eff;
  text-decoration: none;
  display: flex;
  align-items: center;

  &:hover {
    text-decoration: underline;
  }

  .external-icon {
    margin-left: 4px;
    font-size: 12px;
  }
}

.image-preview {
  margin-top: 10px;
  border: 1px solid #ebeef5;
  padding: 5px;
  border-radius: 4px;
  display: inline-block;

  .preview-image {
    max-height: 80px;
    max-width: 200px;
    object-fit: contain;
  }
}

.form-tip {
  font-size: 12px;
  color: #909399;
  line-height: 1.5;
  margin-top: 4px;
}

.image-selector-dialog {
  .el-dialog__body {
    padding: 20px;
  }
}
</style>
