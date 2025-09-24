<template>
  <div class="image-detail">
    <el-card class="detail-card">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-button @click="goBack" size="small" plain>
              <el-icon><ArrowLeft /></el-icon>
              返回图床管理
            </el-button>
            <h3>图片详情</h3>
          </div>
          <div class="header-actions">
            <el-button type="primary" @click="copyImageUrl" size="small"
              >复制链接</el-button
            >
            <el-button @click="openEditDialog" size="small">编辑</el-button>
            <el-button type="danger" @click="confirmDelete" size="small"
              >删除</el-button
            >
          </div>
        </div>
      </template>

      <div v-loading="loading">
        <template v-if="!loading && imageInfo">
          <div class="image-content">
            <div class="preview-area">
              <div class="image-preview">
                <img
                  :src="imageInfo.url"
                  :alt="imageInfo.originalName || imageInfo.filename"
                  @error="handleImageError"
                />
                <div v-if="imageLoadError" class="image-error">
                  <el-icon><Picture /></el-icon>
                  <span>图片加载失败</span>
                </div>
              </div>
              <div class="preview-actions">
                <el-button type="primary" @click="copyImageUrl" size="small">
                  <el-icon><CopyDocument /></el-icon>
                  复制链接
                </el-button>
                <el-button @click="downloadImage" size="small">
                  <el-icon><Download /></el-icon>
                  下载图片
                </el-button>
              </div>
            </div>

            <div class="info-area">
              <el-descriptions title="图片信息" :column="1" border size="small">
                <el-descriptions-item label="所在位置">
                  <el-breadcrumb separator="/">
                    <el-breadcrumb-item>
                      <el-icon><HomeFilled /></el-icon>
                      全部图片
                    </el-breadcrumb-item>
                    <el-breadcrumb-item v-if="imageInfo.folderName">
                      {{ imageInfo.folderName }}
                    </el-breadcrumb-item>
                  </el-breadcrumb>
                </el-descriptions-item>
                <el-descriptions-item label="文件名">
                  {{ imageInfo.originalName || imageInfo.filename }}
                </el-descriptions-item>
                <el-descriptions-item label="上传时间">
                  {{ formatDate(imageInfo.createdAt) }}
                </el-descriptions-item>
                <el-descriptions-item label="文件大小">
                  {{ formatSize(imageInfo.size) }}
                </el-descriptions-item>
                <el-descriptions-item label="图片类型">
                  {{ imageInfo.type }}
                </el-descriptions-item>
                <el-descriptions-item label="图片尺寸">
                  {{ imageInfo.width }} x {{ imageInfo.height }} px
                </el-descriptions-item>
                <el-descriptions-item label="访问权限">
                  <el-tag
                    :type="imageInfo.isPublic ? 'success' : 'warning'"
                    size="small"
                  >
                    {{ imageInfo.isPublic ? '公开' : '私有' }}
                  </el-tag>
                </el-descriptions-item>
              </el-descriptions>

              <div class="link-section">
                <h4>使用链接</h4>
                <div class="link-item">
                  <div class="link-label">图片URL：</div>
                  <div class="link-content">
                    <el-input
                      v-model="imageUrlDisplay"
                      readonly
                      size="small"
                      :suffix-icon="CopyDocument"
                      @click="copyImageUrl"
                    />
                  </div>
                </div>
                <div class="link-item">
                  <div class="link-label">Markdown：</div>
                  <div class="link-content">
                    <el-input
                      v-model="markdownCode"
                      readonly
                      size="small"
                      :suffix-icon="CopyDocument"
                      @click="copyMarkdown"
                    />
                  </div>
                </div>
                <div class="link-item">
                  <div class="link-label">HTML：</div>
                  <div class="link-content">
                    <el-input
                      v-model="htmlCode"
                      readonly
                      size="small"
                      :suffix-icon="CopyDocument"
                      @click="copyHtml"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </template>
        <el-empty
          v-else-if="!loading && !imageInfo"
          description="图片不存在或已被删除"
        ></el-empty>
      </div>
    </el-card>

    <!-- 编辑图片信息对话框 -->
    <el-dialog v-model="editDialogVisible" title="编辑图片信息" width="400px">
      <el-form
        :model="editForm"
        label-width="80px"
        size="small"
        ref="editFormRef"
        :rules="editRules"
      >
        <el-form-item label="文件名" prop="originalName">
          <el-input
            v-model="editForm.originalName"
            placeholder="请输入文件名"
            clearable
          />
          <div class="form-tip">不含扩展名，保留原文件扩展名</div>
        </el-form-item>
        <el-form-item label="文件夹" prop="folderId">
          <el-select
            v-model="editForm.folderId"
            placeholder="选择文件夹"
            style="width: 100%"
            clearable
          >
            <el-option label="根目录" :value="null" />
            <el-option
              v-for="folder in folders"
              :key="folder.id"
              :label="folder.name"
              :value="folder.id"
            />
          </el-select>
          <div class="form-tip">移动图片到指定文件夹</div>
        </el-form-item>
        <el-form-item label="访问权限">
          <el-radio-group v-model="editForm.isPublic">
            <el-radio :label="true">公开</el-radio>
            <el-radio :label="false">私有</el-radio>
          </el-radio-group>
          <div class="form-tip">公开图片可在未登录情况下访问</div>
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="editDialogVisible = false" size="small"
            >取消</el-button
          >
          <el-button type="primary" @click="submitEdit" size="small"
            >保存</el-button
          >
        </span>
      </template>
    </el-dialog>

    <!-- 删除确认对话框 -->
    <el-dialog v-model="deleteDialogVisible" title="删除确认" width="350px">
      <p>确定要删除该图片吗？删除后将无法恢复。</p>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="deleteDialogVisible = false" size="small"
            >取消</el-button
          >
          <el-button type="danger" @click="deleteImage" size="small"
            >确定删除</el-button
          >
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
// @ts-ignore
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { imageApi } from '@/api/image'
import {
  ArrowLeft,
  CopyDocument,
  HomeFilled,
  Picture,
  Download,
} from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const imageId = computed(() => Number(route.params.id))

// 状态
const loading = ref(true)
const imageInfo = ref<any>(null)
const folders = ref<any[]>([])
const imageLoadError = ref(false)
const editFormRef = ref()

// 编辑对话框
const editDialogVisible = ref(false)
const editForm = reactive({
  originalName: '',
  folderId: null as number | null,
  isPublic: true,
})

// 表单验证规则
const editRules = {
  originalName: [
    { required: true, message: '请输入文件名', trigger: 'blur' },
    { max: 100, message: '文件名不能超过100个字符', trigger: 'blur' },
  ],
}

// 删除对话框
const deleteDialogVisible = ref(false)

// 计算属性
const imageUrlDisplay = computed(() => {
  if (!imageInfo.value) return ''
  return new URL(imageInfo.value.url, window.location.origin).href
})

const markdownCode = computed(() => {
  if (!imageInfo.value) return ''
  const fileName = imageInfo.value.originalName || imageInfo.value.filename
  return `![${fileName}](${imageUrlDisplay.value})`
})

const htmlCode = computed(() => {
  if (!imageInfo.value) return ''
  const fileName = imageInfo.value.originalName || imageInfo.value.filename
  return `<img src="${imageUrlDisplay.value}" alt="${fileName}" />`
})

// 生命周期钩子
onMounted(async () => {
  await Promise.all([getImageDetail(), getFolders()])
})

// 获取图片详情
const getImageDetail = async () => {
  loading.value = true
  imageLoadError.value = false
  try {
    const res = await imageApi.getImageDetail(imageId.value)
    if (res.code === 200) {
      imageInfo.value = res.data
      // 初始化编辑表单
      if (res.data.originalName) {
        editForm.originalName = res.data.originalName
      } else if (res.data.filename) {
        // 获取不含扩展名的文件名
        const filenameParts = res.data.filename.split('.')
        if (filenameParts.length > 1) {
          filenameParts.pop() // 移除扩展名
          editForm.originalName = filenameParts.join('.')
        } else {
          editForm.originalName = res.data.filename
        }
      } else {
        editForm.originalName = ''
      }

      editForm.folderId = res.data.folderId
      editForm.isPublic = res.data.isPublic
    } else {
      ElMessage.error('获取图片详情失败')
      imageInfo.value = null
    }
  } catch (error) {
    console.error('获取图片详情失败', error)
    ElMessage.error('获取图片详情失败')
    imageInfo.value = null
  } finally {
    loading.value = false
  }
}

// 处理图片加载错误
const handleImageError = () => {
  imageLoadError.value = true
  ElMessage.warning('图片加载失败，可能是链接已失效或无访问权限')
}

// 获取所有文件夹（用于选择）
const getFolders = async () => {
  try {
    const res = await imageApi.getFolderList()
    if (res.code === 200) {
      folders.value = res.data.list
    }
  } catch (error) {
    console.error('获取文件夹列表失败', error)
  }
}

// 返回上一页
const goBack = () => {
  router.back()
}

// 复制图片链接
const copyImageUrl = () => {
  navigator.clipboard
    .writeText(imageUrlDisplay.value)
    .then(() => ElMessage.success('图片链接已复制到剪贴板'))
    .catch(() => ElMessage.error('复制失败，请手动复制'))
}

// 复制Markdown代码
const copyMarkdown = () => {
  navigator.clipboard
    .writeText(markdownCode.value)
    .then(() => ElMessage.success('Markdown代码已复制到剪贴板'))
    .catch(() => ElMessage.error('复制失败，请手动复制'))
}

// 复制HTML代码
const copyHtml = () => {
  navigator.clipboard
    .writeText(htmlCode.value)
    .then(() => ElMessage.success('HTML代码已复制到剪贴板'))
    .catch(() => ElMessage.error('复制失败，请手动复制'))
}

// 下载图片
const downloadImage = () => {
  if (!imageInfo.value) return

  const link = document.createElement('a')
  link.href = imageInfo.value.url
  link.download = imageInfo.value.originalName || imageInfo.value.filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

// 编辑图片信息
const openEditDialog = () => {
  editDialogVisible.value = true
}

const submitEdit = async () => {
  if (!editFormRef.value) return

  try {
    await editFormRef.value.validate()

    const res = await imageApi.updateImage({
      id: imageId.value,
      original_name: editForm.originalName,
      folder_id: editForm.folderId,
      is_public: editForm.isPublic,
    })

    if (res.code === 200) {
      ElMessage.success('更新图片信息成功')
      editDialogVisible.value = false
      await getImageDetail() // 刷新图片信息
    }
  } catch (error) {
    console.error('更新图片信息失败', error)
    ElMessage.error('更新图片信息失败')
  }
}

// 删除图片
const confirmDelete = () => {
  deleteDialogVisible.value = true
}

const deleteImage = async () => {
  try {
    const res = await imageApi.deleteImage(imageId.value)
    if (res.code === 200) {
      ElMessage.success('删除图片成功')
      deleteDialogVisible.value = false
      // 删除成功后返回列表页
      router.push('/image')
    }
  } catch (error) {
    console.error('删除图片失败', error)
    ElMessage.error('删除图片失败')
  }
}

// 工具函数
const formatSize = (size: number) => {
  if (size < 1024) {
    return size + ' B'
  } else if (size < 1024 * 1024) {
    return (size / 1024).toFixed(1) + ' KB'
  } else {
    return (size / 1024 / 1024).toFixed(1) + ' MB'
  }
}

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr)
  return date.toLocaleString()
}
</script>

<style scoped>
.image-detail {
  padding: 20px;
}

.detail-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.card-header h3 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.image-content {
  display: flex;
  gap: 30px;
  margin-top: 20px;
}

/* 预览区域 */
.preview-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.image-preview {
  position: relative;
  width: 100%;
  max-height: 600px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background-color: white;
  overflow: hidden;
  display: flex;
  justify-content: center;
  align-items: center;
}

.image-preview img {
  max-width: 100%;
  max-height: 600px;
  object-fit: contain;
}

.image-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #909399;
  height: 300px;
  width: 100%;
  background-color: #f5f7fa;
}

.image-error .el-icon {
  font-size: 60px;
  margin-bottom: 10px;
}

.preview-actions {
  margin-top: 20px;
  display: flex;
  gap: 10px;
}

/* 信息区域 */
.info-area {
  width: 380px;
  flex-shrink: 0;
  background-color: white;
  border-radius: 4px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  border: 1px solid #ebeef5;
}

.link-section {
  margin-top: 20px;
}

.link-section h4 {
  font-size: 16px;
  margin-bottom: 16px;
  color: #303133;
  font-weight: 500;
}

.link-item {
  margin-bottom: 16px;
}

.link-label {
  font-size: 14px;
  color: #606266;
  margin-bottom: 8px;
  font-weight: 500;
}

.link-content {
  width: 100%;
}

.edit-dialog :deep(.el-dialog__body) {
  padding-top: 10px;
}

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
  display: flex;
  align-items: center;
  gap: 5px;
}

:deep(.el-form-item__label) {
  font-weight: 500;
}

/* 响应式处理 */
@media (max-width: 1080px) {
  .image-content {
    flex-direction: column;
  }

  .info-area {
    width: 100%;
  }
}
</style>
