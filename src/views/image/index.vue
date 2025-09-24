<template>
  <div class="image-manager">
    <!-- 页面标题区域 -->
    <el-card class="main-card">
      <template #header>
        <div class="card-header">
          <h3>图床管理</h3>
          <div class="header-actions">
            <el-button type="primary" @click="showUploadDialog"
              >上传图片</el-button
            >
            <el-button @click="showCreateFolderDialog">新建文件夹</el-button>
          </div>
        </div>
      </template>

      <!-- 路径导航区域 -->
      <div class="breadcrumb-container">
        <div class="path-header">
          <el-icon><FolderOpened /></el-icon>
          <span>当前位置：</span>
        </div>
        <el-breadcrumb separator="/">
          <el-breadcrumb-item @click="navigateToFolder(null)">
            <el-icon><HomeFilled /></el-icon>
            全部图片
          </el-breadcrumb-item>
          <el-breadcrumb-item
            v-for="folder in breadcrumbs"
            :key="folder.id"
            @click="navigateToFolder(folder.id)"
            >{{ folder.name }}</el-breadcrumb-item
          >
        </el-breadcrumb>
      </div>

      <!-- 搜索和筛选区域 -->
      <div class="filter-section">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索图片名称"
          clearable
          @keyup.enter="searchImages"
          style="width: 240px"
          size="default"
        >
          <template #append>
            <el-button @click="searchImages" size="default">
              <el-icon><Search /></el-icon>
            </el-button>
          </template>
        </el-input>

        <div class="sort-options">
          <el-select
            v-model="sortOptions.field"
            placeholder="排序字段"
            style="width: 110px"
            size="default"
          >
            <el-option label="上传时间" value="createdAt" />
            <el-option label="文件大小" value="size" />
            <el-option label="文件名称" value="filename" />
          </el-select>
          <el-select
            v-model="sortOptions.order"
            placeholder="排序方式"
            style="width: 80px"
            size="default"
          >
            <el-option label="升序" value="ASC" />
            <el-option label="降序" value="DESC" />
          </el-select>
          <el-button @click="getImageList" size="default">应用</el-button>
        </div>
      </div>

      <!-- 文件夹列表 -->
      <div v-if="folders.length > 0" class="folder-section">
        <div class="section-title">
          <el-icon><FolderOpened /></el-icon>
          文件夹
        </div>
        <div class="folder-list">
          <div
            v-for="folder in folders"
            :key="folder.id"
            class="folder-item"
            @click="navigateToFolder(folder.id)"
          >
            <div class="folder-icon">
              <el-icon><Folder /></el-icon>
            </div>
            <div class="folder-info">
              <div class="folder-name">{{ folder.name }}</div>
              <div class="image-count">{{ folder.imageCount || 0 }}张图片</div>
            </div>
            <div class="folder-actions">
              <el-dropdown
                trigger="click"
                @command="handleFolderCommand($event, folder)"
                @click.stop
              >
                <el-button type="text" size="default">
                  <el-icon><MoreFilled /></el-icon>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="rename">重命名</el-dropdown-item>
                    <el-dropdown-item command="delete">删除</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </div>
        </div>
      </div>

      <!-- 图片列表 -->
      <div class="image-section">
        <div class="section-title" v-if="folders.length > 0">
          <el-icon><Picture /></el-icon>
          图片
        </div>

        <el-empty v-if="images.length === 0" description="暂无图片"></el-empty>

        <div v-else class="image-grid">
          <div v-for="image in images" :key="image.id" class="image-item">
            <div class="image-container">
              <img
                :src="image.url"
                :alt="image.originalName || image.filename"
              />
              <div class="image-overlay">
                <div class="image-actions">
                  <el-button
                    type="primary"
                    circle
                    size="default"
                    @click="viewImageDetail(image.id)"
                  >
                    <el-icon><ZoomIn /></el-icon>
                  </el-button>
                  <el-button
                    type="success"
                    circle
                    size="default"
                    @click="copyImageUrl(image.url)"
                  >
                    <el-icon><CopyDocument /></el-icon>
                  </el-button>
                  <el-button
                    type="danger"
                    circle
                    size="default"
                    @click="confirmDeleteImage(image.id)"
                  >
                    <el-icon><Delete /></el-icon>
                  </el-button>
                </div>
              </div>
            </div>
            <div class="image-info">
              <el-tooltip
                :content="image.originalName || image.filename"
                placement="top"
              >
                <div class="image-name">
                  {{ image.originalName || image.filename }}
                </div>
              </el-tooltip>
              <div class="image-meta">
                <span>{{ formatSize(image.size) }}</span>
                <span>{{ formatDate(image.createdAt) }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 分页控件 -->
        <div class="pagination-container">
          <el-pagination
            v-model:current-page="pagination.page"
            v-model:page-size="pagination.pageSize"
            :page-sizes="[24, 48, 72, 96]"
            layout="total, sizes, prev, pager, next"
            :total="pagination.total"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>
    </el-card>

    <!-- 上传图片对话框 -->
    <el-dialog
      v-model="uploadDialogVisible"
      title="上传图片"
      width="650px"
      class="upload-dialog"
      @open="handleUploadDialogOpen"
    >
      <!-- 拖拽上传区域 -->
      <div class="upload-drag-area">
        <el-upload
          class="image-uploader"
          action=""
          :http-request="uploadFile"
          :on-preview="handlePreview"
          :on-remove="handleRemove"
          :before-upload="beforeUpload"
          :on-exceed="handleExceed"
          :file-list="uploadFileList"
          :limit="10"
          multiple
          :drag="true"
        >
          <div class="upload-content">
            <el-icon class="upload-icon"><Upload /></el-icon>
            <div class="upload-text">
              <span class="upload-title">点击或拖拽文件到此区域上传</span>
              <p class="upload-description">支持JPG、PNG、GIF等图片格式</p>
            </div>
          </div>
          <template #tip>
            <div class="upload-tip">
              <el-icon><InfoFilled /></el-icon>
              单次最多上传10张图片，每张不超过10MB
            </div>
          </template>
        </el-upload>
      </div>

      <div class="upload-options">
        <el-form
          label-position="top"
          size="default"
          ref="uploadFormRef"
          :rules="uploadRules"
          :model="uploadOptions"
        >
          <el-form-item label="存储位置" prop="folderId">
            <el-select
              v-model="uploadOptions.folderId"
              placeholder="选择文件夹"
              style="width: 100%"
              clearable
            >
              <el-option
                v-for="folder in allFolders"
                :key="folder.id"
                :label="folder.name"
                :value="folder.id"
              />
            </el-select>
            <div class="form-tip">选择图片存储的文件夹</div>
          </el-form-item>

          <el-form-item label="文件重命名">
            <el-checkbox v-model="uploadOptions.renameFiles"
              >上传前重命名文件</el-checkbox
            >
          </el-form-item>

          <template
            v-if="uploadOptions.renameFiles && uploadFileList.length === 1"
          >
            <el-form-item label="新文件名" prop="newFileName">
              <el-input
                v-model="uploadOptions.newFileName"
                placeholder="输入新文件名(不含扩展名)"
              />
            </el-form-item>
          </template>

          <template
            v-if="uploadOptions.renameFiles && uploadFileList.length > 1"
          >
            <el-form-item label="批量命名前缀" prop="namePrefix">
              <el-input
                v-model="uploadOptions.namePrefix"
                placeholder="文件名前缀"
              />
            </el-form-item>
          </template>

          <el-form-item label="访问权限">
            <el-radio-group v-model="uploadOptions.isPublic">
              <el-radio :label="true">公开</el-radio>
              <el-radio :label="false">私有</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-form>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="uploadDialogVisible = false" size="default"
            >取消</el-button
          >
          <el-button
            type="primary"
            @click="submitUpload"
            :disabled="uploadFileList.length === 0"
            size="default"
          >
            上传
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 新建文件夹对话框 -->
    <el-dialog
      v-model="folderDialogVisible"
      :title="editingFolder ? '编辑文件夹' : '新建文件夹'"
      width="450px"
    >
      <el-form :model="folderForm" label-width="80px" size="default">
        <el-form-item label="名称" required>
          <el-input v-model="folderForm.name" placeholder="请输入文件夹名称" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input
            v-model="folderForm.description"
            type="textarea"
            rows="3"
            placeholder="请输入文件夹描述"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="folderDialogVisible = false" size="default"
            >取消</el-button
          >
          <el-button type="primary" @click="submitFolderForm" size="default"
            >确定</el-button
          >
        </span>
      </template>
    </el-dialog>

    <!-- 删除确认对话框 -->
    <el-dialog v-model="deleteDialogVisible" title="删除确认" width="450px">
      <div v-if="deletingType === 'image'">
        确定要删除这张图片吗？删除后将无法恢复。
      </div>
      <div v-else-if="deletingType === 'folder'">
        <p>确定要删除文件夹"{{ deletingFolder?.name }}"吗？</p>
        <div v-if="deletingFolder?.imageCount && deletingFolder.imageCount > 0">
          <p>
            该文件夹包含
            {{ deletingFolder.imageCount }} 张图片，请选择处理方式：
          </p>
          <el-radio-group v-model="deleteFolderOptions.action">
            <el-radio :label="'move'">移动图片到其他文件夹</el-radio>
            <el-radio :label="'delete'">删除文件夹中的所有图片</el-radio>
          </el-radio-group>

          <el-select
            v-if="deleteFolderOptions.action === 'move'"
            v-model="deleteFolderOptions.targetFolderId"
            placeholder="选择目标文件夹"
            style="margin-top: 10px; width: 100%"
          >
            <el-option
              v-for="folder in allFolders.filter(
                (f) => f.id !== deletingFolder?.id
              )"
              :key="folder.id"
              :label="folder.name"
              :value="folder.id"
            />
          </el-select>
        </div>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="deleteDialogVisible = false" size="default"
            >取消</el-button
          >
          <el-button type="danger" @click="confirmDelete" size="default"
            >确定删除</el-button
          >
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { imageApi } from '@/api/image'
import {
  Search,
  Plus,
  Folder,
  FolderOpened,
  Picture,
  ZoomIn,
  CopyDocument,
  Delete,
  MoreFilled,
  HomeFilled,
  Upload,
  InfoFilled,
} from '@element-plus/icons-vue'

// 路由实例
const router = useRouter()

// 状态变量
const currentFolderId = ref<number | null>(null)
const searchKeyword = ref('')
const folders = ref<any[]>([])
const images = ref<any[]>([])
const allFolders = ref<any[]>([])
const breadcrumbs = ref<any[]>([])

// 排序选项
const sortOptions = reactive({
  field: 'createdAt',
  order: 'DESC' as 'ASC' | 'DESC',
})

// 分页参数
const pagination = reactive({
  page: 1,
  pageSize: 24,
  total: 0,
})

// 上传对话框相关
const uploadDialogVisible = ref(false)
const uploadFileList = ref<any[]>([])
const uploadFormRef = ref()
const uploadOptions = reactive({
  isPublic: true,
  folderId: null as number | null,
  renameFiles: false,
  newFileName: '',
  namePrefix: 'image-',
})

// 上传表单验证规则
const uploadRules = {
  newFileName: [
    { required: true, message: '请输入新文件名', trigger: 'blur' },
    { max: 100, message: '文件名不能超过100个字符', trigger: 'blur' },
  ],
  namePrefix: [
    { required: true, message: '请输入批量命名前缀', trigger: 'blur' },
    { max: 50, message: '前缀不能超过50个字符', trigger: 'blur' },
  ],
}

// 文件夹对话框相关
const folderDialogVisible = ref(false)
const editingFolder = ref(false)
const folderForm = reactive({
  id: null as number | null,
  name: '',
  description: '',
  parent_id: null as number | null,
})

// 删除对话框相关
const deleteDialogVisible = ref(false)
const deletingId = ref<number | null>(null)
const deletingType = ref<'image' | 'folder'>('image')
const deletingFolder = ref<any>(null)
const deleteFolderOptions = reactive({
  action: 'move',
  targetFolderId: null as number | null,
})

// 生命周期钩子
onMounted(() => {
  loadInitialData()
})

// 初始数据加载
const loadInitialData = async () => {
  // 默认加载根目录内容
  currentFolderId.value = null

  // 先获取所有文件夹列表（用于选择框）
  await getAllFolders()

  // 然后获取根目录下的子文件夹和图片
  await Promise.all([getFolders(), getImageList()])

  // 清空面包屑导航（根目录无需面包屑）
  breadcrumbs.value = []
}

// 获取所有文件夹（用于下拉选择等场景）
const getAllFolders = async () => {
  try {
    // 获取所有文件夹，不传参数表示获取所有
    const res = await imageApi.getFolderList()
    if (res.code === 200) {
      allFolders.value = res.data.list || []
      console.log('获取到的所有文件夹:', allFolders.value)
    }
  } catch (error) {
    console.error('获取所有文件夹失败', error)
  }
}

// 获取当前文件夹的子文件夹
const getFolders = async () => {
  try {
    // 获取当前目录下的文件夹
    // 传null表示获取根目录下的文件夹
    const res = await imageApi.getFolderList(
      currentFolderId.value === null ? undefined : currentFolderId.value
    )
    if (res.code === 200) {
      folders.value = res.data.list || []
    }
  } catch (error) {
    console.error('获取文件夹列表失败', error)
    ElMessage.error('获取文件夹列表失败')
  }
}

// 获取图片列表
const getImageList = async () => {
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      // 传undefined表示获取根目录图片
      folder_id:
        currentFolderId.value === null ? undefined : currentFolderId.value,
      search: searchKeyword.value || undefined,
      sort: {
        field: sortOptions.field,
        order: sortOptions.order,
      },
    }

    const res = await imageApi.getImageList(params)
    if (res.code === 200) {
      images.value = res.data.list || []
      pagination.total = res.data.total || 0
    }
  } catch (error) {
    console.error('获取图片列表失败', error)
    ElMessage.error('获取图片列表失败')
  }
}

// 更新面包屑导航
const updateBreadcrumbs = async () => {
  breadcrumbs.value = []

  if (!currentFolderId.value) return

  try {
    // 由于没有专门的获取路径接口，使用递归方式获取路径
    const findParentPath = (folderId: number) => {
      const folder = allFolders.value.find((f: any) => f.id === folderId)
      if (folder) {
        breadcrumbs.value.unshift(folder)
        if (folder.parentId) {
          findParentPath(folder.parentId)
        }
      }
    }
    findParentPath(currentFolderId.value)
  } catch (error) {
    console.error('获取文件夹路径失败', error)
  }
}

// 导航到指定文件夹
const navigateToFolder = async (folderId: number | null) => {
  currentFolderId.value = folderId
  pagination.page = 1 // 重置分页
  searchKeyword.value = '' // 清除搜索条件
  await Promise.all([getFolders(), getImageList()])
  updateBreadcrumbs()
}

// 搜索图片
const searchImages = () => {
  pagination.page = 1
  getImageList()
}

// 分页处理
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  getImageList()
}

const handleCurrentChange = (page: number) => {
  pagination.page = page
  getImageList()
}

// 文件夹操作
const showCreateFolderDialog = () => {
  editingFolder.value = false
  folderForm.id = null
  folderForm.name = ''
  folderForm.description = ''
  folderForm.parent_id = currentFolderId.value
  folderDialogVisible.value = true
}

const handleFolderCommand = (command: string, folder: any) => {
  if (command === 'rename') {
    editingFolder.value = true
    folderForm.id = folder.id
    folderForm.name = folder.name
    folderForm.description = folder.description || ''
    folderForm.parent_id = folder.parentId
    folderDialogVisible.value = true
  } else if (command === 'delete') {
    deletingType.value = 'folder'
    deletingId.value = folder.id
    deletingFolder.value = folder
    deleteFolderOptions.action = 'move'
    deleteFolderOptions.targetFolderId = null
    deleteDialogVisible.value = true
  }
}

const submitFolderForm = async () => {
  if (!folderForm.name.trim()) {
    ElMessage.warning('请输入文件夹名称')
    return
  }

  try {
    if (editingFolder.value) {
      // 编辑文件夹
      const res = await imageApi.updateFolder({
        id: folderForm.id!,
        name: folderForm.name,
        description: folderForm.description,
      })

      if (res.code === 200) {
        ElMessage.success('更新文件夹成功')
        folderDialogVisible.value = false
        await Promise.all([getAllFolders(), getFolders()])
      }
    } else {
      // 新建文件夹
      const res = await imageApi.createFolder({
        name: folderForm.name,
        description: folderForm.description,
        parent_id: folderForm.parent_id,
      })

      if (res.code === 200) {
        ElMessage.success('创建文件夹成功')
        folderDialogVisible.value = false
        await Promise.all([getAllFolders(), getFolders()])
      }
    }
  } catch (error) {
    console.error('文件夹操作失败', error)
    ElMessage.error('操作失败，请重试')
  }
}

// 图片上传相关
const showUploadDialog = () => {
  uploadFileList.value = []
  uploadOptions.isPublic = true
  uploadOptions.folderId = currentFolderId.value
  uploadOptions.renameFiles = false
  uploadOptions.newFileName = ''
  uploadOptions.namePrefix = 'image-'
  uploadDialogVisible.value = true
}

// 上传对话框打开时，刷新文件夹列表
const handleUploadDialogOpen = async () => {
  // 确保获取最新的文件夹列表
  await getAllFolders()
}

const beforeUpload = (file: File) => {
  // 检查是否是图片文件
  const isImage = file.type.startsWith('image/')
  if (!isImage) {
    ElMessage.error('只能上传图片文件')
    return false
  }

  // 检查文件大小（默认限制为10MB）
  const isLt10M = file.size / 1024 / 1024 < 10
  if (!isLt10M) {
    ElMessage.error('图片大小不能超过10MB')
    return false
  }

  return true
}

const handleExceed = () => {
  ElMessage.warning('一次最多只能上传10张图片')
}

const handlePreview = (file: any) => {
  // 预览图片
  const url = file.url || URL.createObjectURL(file.raw)
  window.open(url)
}

const handleRemove = (file: any, fileList: any[]) => {
  uploadFileList.value = fileList
}

const uploadFile = async (options: any) => {
  // 这里不做实际上传，只添加到文件列表
  uploadFileList.value.push({
    name: options.file.name,
    url: URL.createObjectURL(options.file),
    raw: options.file,
  })
}

const submitUpload = async () => {
  if (uploadFileList.value.length === 0) {
    ElMessage.warning('请选择要上传的图片')
    return
  }

  // 验证表单
  if (!uploadFormRef.value) return

  // 当启用重命名时，验证文件名
  if (uploadOptions.renameFiles) {
    try {
      await uploadFormRef.value.validate()
    } catch (error) {
      return // 验证失败，终止上传
    }
  }

  try {
    if (uploadFileList.value.length === 1) {
      // 单张图片上传
      const formData = new FormData()
      const file = uploadFileList.value[0].raw

      // 如果启用了重命名
      if (uploadOptions.renameFiles && uploadOptions.newFileName) {
        const extension = file.name.split('.').pop() || ''
        const newFileName = `${uploadOptions.newFileName.trim()}.${extension}`
        formData.append('filename', newFileName)
      }

      formData.append('file', file)

      // 指定文件夹ID
      if (
        uploadOptions.folderId !== null &&
        uploadOptions.folderId !== undefined
      ) {
        formData.append('folder_id', uploadOptions.folderId.toString())
      }

      formData.append('is_public', uploadOptions.isPublic.toString())
      console.log('上传图片:', formData)

      const res = await imageApi.uploadImage(formData)
      if (res.code === 200) {
        ElMessage.success('图片上传成功')
        uploadDialogVisible.value = false
        getImageList()
      } else {
        ElMessage.error(res.message || '上传失败，请重试')
      }
    } else {
      // 批量上传
      const formData = new FormData()
      const files: File[] = []
      const newFilenames: string[] = []

      // 处理文件和文件名
      uploadFileList.value.forEach((file: { raw: File }, index: number) => {
        files.push(file.raw)

        // 如果启用了重命名，使用前缀+索引的方式命名
        if (uploadOptions.renameFiles && uploadOptions.namePrefix) {
          const extension = file.raw.name.split('.').pop() || ''
          const newFileName = `${uploadOptions.namePrefix.trim()}${
            index + 1
          }.${extension}`
          newFilenames.push(newFileName)
        }
      })

      // 添加文件数组
      files.forEach((file) => {
        formData.append('files', file)
      })

      // 添加重命名数组
      if (uploadOptions.renameFiles && newFilenames.length > 0) {
        // 将所有新文件名作为JSON字符串发送
        formData.append('new_filenames', JSON.stringify(newFilenames))
        console.log('批量重命名文件:', newFilenames)
      }

      // 指定文件夹ID
      if (
        uploadOptions.folderId !== null &&
        uploadOptions.folderId !== undefined
      ) {
        formData.append('folder_id', uploadOptions.folderId.toString())
        console.log('上传到文件夹:', uploadOptions.folderId)
      }

      formData.append('is_public', uploadOptions.isPublic.toString())

      const res = await imageApi.batchUploadImages(formData)
      if (res.code === 200) {
        const { total, success, failed } = res.data
        if (failed > 0) {
          ElMessage.warning(`上传完成，成功${success}张，失败${failed}张`)
        } else {
          ElMessage.success(`成功上传${success}张图片`)
        }
        uploadDialogVisible.value = false
        getImageList()
      } else {
        ElMessage.error(res.message || '批量上传失败，请重试')
      }
    }
  } catch (error: any) {
    console.error('上传过程出错:', error)
    ElMessage.error(error.message || '上传失败，请重试')
  }
}

// 图片操作
const viewImageDetail = (id: number) => {
  router.push(`/image/detail/${id}`)
}

const copyImageUrl = (url: string) => {
  const absoluteUrl = new URL(url, window.location.origin).href
  navigator.clipboard
    .writeText(absoluteUrl)
    .then(() => ElMessage.success('图片链接已复制到剪贴板'))
    .catch(() => ElMessage.error('复制失败，请手动复制'))
}

const confirmDeleteImage = (id: number) => {
  deletingType.value = 'image'
  deletingId.value = id
  deleteDialogVisible.value = true
}

const confirmDelete = async () => {
  if (!deletingId.value) return

  try {
    if (deletingType.value === 'image') {
      // 删除图片
      const res = await imageApi.deleteImage(deletingId.value)
      if (res.code === 200) {
        ElMessage.success('删除图片成功')
        getImageList()
      }
    } else if (deletingType.value === 'folder') {
      // 删除文件夹
      const params: any = {
        id: deletingId.value,
      }

      if (
        deleteFolderOptions.action === 'move' &&
        deletingFolder.value?.imageCount > 0
      ) {
        params.move_images_to = deleteFolderOptions.targetFolderId
      }

      const res = await imageApi.deleteFolder(params)
      if (res.code === 200) {
        ElMessage.success('删除文件夹成功')
        await Promise.all([getAllFolders(), getFolders(), getImageList()])
      }
    }

    deleteDialogVisible.value = false
  } catch (error: any) {
    console.error('删除失败', error)
    ElMessage.error(error.message || '删除失败，请重试')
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
  return date.toLocaleDateString()
}
</script>

<style scoped>
.image-manager {
  padding: 20px;
}

.main-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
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

.breadcrumb-container {
  margin-bottom: 20px;
  background-color: #ecf5ff;
  border-radius: 4px;
  padding: 14px 16px;
  display: flex;
  align-items: center;
  font-size: 15px;
}

.path-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-right: 8px;
  color: #409eff;
  font-weight: 500;
}

.filter-section {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
}

.sort-options {
  display: flex;
  gap: 10px;
}

.section-title {
  font-size: 17px;
  font-weight: 600;
  margin-bottom: 15px;
  color: #303133;
  display: flex;
  align-items: center;
  gap: 8px;
}

.folder-section {
  margin-bottom: 30px;
  background-color: #f8f9fa;
  border-radius: 4px;
  padding: 20px;
}

.folder-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: 20px;
}

.folder-item {
  display: flex;
  align-items: center;
  padding: 16px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
  background-color: white;
  height: 70px;
}

.folder-item:hover {
  background-color: #f0f5ff;
  border-color: #a0cfff;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.folder-icon {
  width: 40px;
  height: 40px;
  border-radius: 4px;
  background-color: #ecf5ff;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #409eff;
  font-size: 18px;
}

.folder-info {
  margin-left: 15px;
  flex: 1;
  overflow: hidden;
}

.folder-name {
  font-size: 16px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.image-count {
  font-size: 13px;
  color: #909399;
  margin-top: 6px;
}

.folder-actions {
  opacity: 0;
  transition: opacity 0.2s;
}

.folder-item:hover .folder-actions {
  opacity: 1;
}

.image-section {
  background-color: #f8f9fa;
  border-radius: 4px;
  padding: 20px;
}

.image-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 20px;
}

.image-item {
  border-radius: 4px;
  overflow: hidden;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  transition: all 0.3s;
  background-color: white;
  border: 1px solid #dcdfe6;
}

.image-item:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
  border-color: #a0cfff;
}

.image-container {
  position: relative;
  padding-top: 75%; /* 4:3 宽高比 */
  overflow: hidden;
}

.image-container img {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  opacity: 0;
  transition: opacity 0.3s;
}

.image-container:hover .image-overlay {
  opacity: 1;
}

.image-actions {
  display: flex;
  gap: 10px;
}

.image-info {
  padding: 12px;
}

.image-name {
  font-size: 14px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 6px;
}

.image-meta {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #909399;
}

.pagination-container {
  margin-top: 30px;
  display: flex;
  justify-content: center;
  background-color: white;
  padding: 15px;
  border-radius: 4px;
}

.upload-dialog :deep(.el-dialog__body) {
  padding: 0;
}

.upload-drag-area {
  padding: 20px;
  border-bottom: 1px solid #ebeef5;
}

.image-uploader {
  width: 100%;
}

.upload-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 0;
}

.upload-icon {
  font-size: 66px;
  color: #c0c4cc;
  margin-bottom: 20px;
}

.upload-text {
  text-align: center;
}

.upload-title {
  font-size: 16px;
  color: #606266;
  font-weight: 500;
}

.upload-description {
  font-size: 14px;
  color: #909399;
  margin-top: 10px;
}

.upload-tip {
  display: flex;
  align-items: center;
  font-size: 12px;
  color: #909399;
  margin-top: 10px;
  gap: 5px;
}

.upload-options {
  padding: 20px;
  background-color: #f8f9fa;
}

:deep(.el-breadcrumb__item) {
  cursor: pointer;
}

:deep(.el-breadcrumb__inner:hover) {
  color: #409eff;
}

:deep(.el-upload-dragger) {
  width: 100%;
  height: auto;
  background-color: #fafcff;
  border: 1px dashed #a0cfff;
}

:deep(.el-upload-dragger:hover) {
  border-color: #409eff;
  background-color: #f0f7ff;
}
</style>
