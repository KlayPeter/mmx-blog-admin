<template>
  <div class="app-container">
    <div class="page-header">
      <h2 class="page-title">
        <el-icon>
          <Edit />
        </el-icon>
        添加文章
      </h2>
      <p class="page-desc">
        在此创建新的博客文章，完善内容后可发布或保存为草稿
      </p>
    </div>

    <el-card
      class="article-card"
      shadow="hover"
      v-loading="loading"
      element-loading-text="加载中..."
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="80px"
        class="article-form"
      >
        <!-- 基本信息部分 -->
        <div class="form-section">
          <div class="section-header">
            <h3 class="section-title">
              <el-icon>
                <Document />
              </el-icon>
              基本信息
            </h3>
          </div>
          <el-form-item label="标题" prop="title">
            <el-input
              v-model="formData.title"
              placeholder="请输入文章标题"
              clearable
              maxlength="100"
              show-word-limit
            >
            </el-input>
          </el-form-item>

          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="作者" prop="author">
                <el-input
                  v-model="formData.author"
                  placeholder="请输入作者名"
                  clearable
                >
                  <template #prefix>
                    <el-icon>
                      <User />
                    </el-icon>
                  </template>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="发布日期" prop="date">
                <el-date-picker
                  v-model="formData.date"
                  type="date"
                  placeholder="选择发布日期"
                  style="width: 100%"
                >
                  <template #prefix>
                    <el-icon>
                      <Clock />
                    </el-icon>
                  </template>
                </el-date-picker>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="分类" prop="categoryId">
                <el-select
                  v-model="formData.categoryId"
                  filterable
                  placeholder="请选择分类"
                  style="width: 100%"
                >
                  <template #prefix>
                    <el-icon>
                      <Collection />
                    </el-icon>
                  </template>
                  <el-option
                    v-for="item in categories"
                    :key="item.id"
                    :label="item.name"
                    :value="item.id"
                  >
                    <div class="option-with-tag">
                      <span>{{ item.name }}</span>
                      <el-tag
                        size="small"
                        effect="dark"
                        :style="{ backgroundColor: item.color }"
                      >
                        {{ item.num }}
                      </el-tag>
                    </div>
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="标签" prop="tagId">
                <el-select
                  v-model="formData.tagId"
                  multiple
                  filterable
                  placeholder="请选择标签（可多选）"
                  style="width: 100%"
                >
                  <template #prefix>
                    <el-icon>
                      <PriceTag />
                    </el-icon>
                  </template>
                  <el-option
                    v-for="item in tags"
                    :key="item.id"
                    :label="item.name"
                    :value="item.id"
                  >
                    <div class="option-with-tag">
                      <span>{{ item.name }}</span>
                      <el-tag
                        size="small"
                        effect="dark"
                        :style="{ backgroundColor: item.color }"
                      >
                        {{ item.num }}
                      </el-tag>
                    </div>
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>

          <el-form-item label="摘要" prop="summary">
            <el-input
              v-model="formData.summary"
              type="textarea"
              :rows="3"
              placeholder="请输入文章摘要（可选，留空将自动生成）"
              maxlength="200"
              show-word-limit
            >
            </el-input>
            <div class="form-tip">
              <el-icon>
                <InfoFilled />
              </el-icon>
              摘要将显示在文章列表中，不填写将自动从文章内容中提取
            </div>
          </el-form-item>

          <el-form-item label="状态" prop="isshow">
            <el-radio-group v-model="formData.isshow">
              <el-radio label="1">
                <el-tag type="success" effect="light">
                  <el-icon>
                    <View />
                  </el-icon>
                  公开展示
                </el-tag>
              </el-radio>
              <el-radio label="0">
                <el-tag type="info" effect="light">
                  <el-icon>
                    <View />
                  </el-icon>
                  暂不展示
                </el-tag>
              </el-radio>
            </el-radio-group>
          </el-form-item>
        </div>

        <!-- 封面图片部分 -->
        <div class="form-section">
          <div class="section-header">
            <h3 class="section-title">
              <el-icon>
                <Picture />
              </el-icon>
              封面图片
            </h3>
          </div>
          <el-form-item>
            <div class="cover-image-container">
              <!-- 图片预览区域 -->
              <div class="preview-area">
                <el-carousel
                  v-if="formData.imgList && formData.imgList.length > 0"
                  trigger="click"
                  indicator-position="outside"
                  height="200px"
                  class="image-carousel"
                >
                  <el-carousel-item
                    v-for="(image, index) in formData.imgList"
                    :key="index"
                  >
                    <div class="carousel-image-container">
                      <el-image
                        :src="image"
                        fit="contain"
                        class="carousel-image"
                      ></el-image>
                      <div class="image-actions">
                        <el-button
                          type="danger"
                          size="small"
                          icon="Delete"
                          circle
                          @click.stop="removeImage(index)"
                        ></el-button>
                        <el-button
                          type="primary"
                          size="small"
                          icon="Link"
                          circle
                          @click.stop="copyImageUrl(image)"
                        ></el-button>
                      </div>
                    </div>
                  </el-carousel-item>
                </el-carousel>
                <div v-else class="empty-preview">
                  <el-icon>
                    <Picture />
                  </el-icon>
                  <span>暂无封面图片</span>
                </div>
              </div>

              <!-- 上传和URL输入区域 -->
              <div class="upload-area">
                <el-upload
                  action="/api/uploadImg"
                  list-type="picture-card"
                  :file-list="uploadList"
                  :before-upload="beforeUpload"
                  :on-success="handleUploadSuccess"
                  :on-remove="handleRemove"
                  multiple
                  class="image-uploader"
                >
                  <div class="upload-content">
                    <el-icon class="upload-icon">
                      <Plus />
                    </el-icon>
                    <div class="upload-text">上传图片</div>
                  </div>
                </el-upload>

                <div class="url-input-area">
                  <el-input
                    v-model="imageUrl"
                    placeholder="输入图片URL"
                    class="url-input"
                  >
                    <template #append>
                      <el-button @click="addImageUrl">添加</el-button>
                    </template>
                  </el-input>
                  <div class="input-tip">
                    输入图片URL后点击添加，或直接上传图片
                  </div>
                </div>
              </div>
            </div>

            <div class="upload-tip">
              <el-icon>
                <InfoFilled />
              </el-icon>
              支持 jpg/png 文件，且不超过2MB；上传后的图片可直接插入到文章内容中
            </div>
          </el-form-item>
        </div>

        <!-- 文章内容部分 -->
        <div class="form-section content-section">
          <div class="section-header editor-header">
            <h3 class="section-title">
              <el-icon>
                <Edit />
              </el-icon>
              文章内容
            </h3>
            <div class="editor-controls">
              <el-radio-group
                v-model="editorMode"
                size="small"
                class="editor-mode-switch"
              >
                <el-radio-button label="markdown">Markdown</el-radio-button>
                <el-radio-button label="richtext">富文本</el-radio-button>
                <el-radio-button label="json">JSON</el-radio-button>
              </el-radio-group>
            </div>
          </div>

          <el-form-item prop="content" class="editor-container">
            <!-- Markdown编辑器 -->
            <component
              v-if="editorMode === 'markdown'"
              :is="editorComponent"
              v-model="formData.content"
              @onChange="contentChangeHandler"
              @onHtmlChanged="(html: string) => formData.htmlContent = html"
              :theme="'light'"
              :preview-theme="'github'"
              :code-theme="'github'"
              :language="'zh-CN'"
              :preview="true"
              :show-code-row-number="true"
              :auto-detect-code="true"
              style="height: 600px; text-align: left"
              :code-style-reverse="true"
              :preview-style="'normal'"
            />

            <!-- 富文本编辑器 -->
            <div v-else-if="editorMode === 'richtext'" class="richtext-editor">
              <div class="editor-panel">
                <textarea
                  v-model="formData.htmlContent"
                  class="richtext-area"
                  placeholder="请输入富文本内容（HTML格式）"
                >
                </textarea>
              </div>
              <div class="preview-panel">
                <div class="preview-header">预览效果</div>
                <div
                  class="richtext-preview"
                  v-html="formData.htmlContent"
                ></div>
              </div>
            </div>

            <!-- JSON编辑器 -->
            <div v-else class="json-editor">
              <div class="editor-panel">
                <textarea
                  v-model="formData.content"
                  class="json-area"
                  placeholder="请输入JSON格式的内容"
                >
                </textarea>
              </div>
              <div class="preview-panel">
                <div class="preview-header">格式化预览</div>
                <div class="json-preview">
                  <pre>{{
                    formData.content && isValidJson(formData.content)
                      ? JSON.stringify(JSON.parse(formData.content), null, 2)
                      : '无效的JSON格式'
                  }}</pre>
                </div>
              </div>
            </div>

            <!-- 编辑器加载提示 -->
            <div
              v-if="editorMode === 'markdown' && !editorComponent"
              class="editor-loading"
            >
              <el-skeleton :rows="10" animated />
              <div class="loading-text">正在加载编辑器组件...</div>
            </div>
          </el-form-item>
        </div>

        <!-- 表单操作按钮 -->
        <div class="form-actions">
          <el-button
            type="primary"
            size="large"
            @click="submitForm(formRef)"
            :loading="submitting"
            class="submit-button"
          >
            <el-icon> <Check /> </el-icon>发布文章
          </el-button>
          <el-button type="success" size="large" @click="saveDraft">
            <el-icon> <Promotion /> </el-icon>保存草稿
          </el-button>
          <el-button size="large" @click="cancel">
            <el-icon> <Close /> </el-icon>取消
          </el-button>
        </div>
      </el-form>
    </el-card>
  </div>
</template>
<script setup lang="ts">
// @ts-ignore
import {
  ref,
  reactive,
  onMounted,
  onUnmounted,
  defineAsyncComponent,
  shallowRef,
} from 'vue'
import { useRouter } from 'vue-router'
import {
  articleApi,
  categoryApi,
  tagApi,
  uploadImg,
  deleteUploadImg,
} from '@/api'
import axios from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'
import type {
  FormInstance,
  FormRules,
  UploadRawFile,
  UploadUserFile,
} from 'element-plus'
import { useUserStore } from '@/store/user'
import {
  Document,
  User,
  Check,
  Close,
  Plus,
  InfoFilled,
  Promotion,
  Clock,
  Collection,
  PriceTag,
  Upload,
  Edit,
  Picture,
  View,
} from '@element-plus/icons-vue'
import 'md-editor-v3/lib/style.css' // 保留样式导入

// 使用shallowRef优化编辑器组件的性能
const editorComponent = shallowRef()

// 异步加载编辑器组件
const loadEditor = async () => {
  try {
    // 动态导入
    const module = await import('md-editor-v3')
    editorComponent.value = module.MdEditor

    // 加载成功后设置配置
    if (editorComponent.value) {
      ElMessage.success('编辑器加载成功')
    }
  } catch (error) {
    console.error('加载编辑器组件失败:', error)
    ElMessage.error('加载编辑器组件失败，请刷新页面重试')
  }
}

// 定义类型接口
interface Category {
  id: number
  name: string
  color: string
  date: string
  num: number
}

interface Tag {
  id: number
  name: string
  color: string
  date: string
  num: number
}

interface ArticleForm {
  title: string
  content: string
  htmlContent: string
  categoryId: number | string
  tagId: number[]
  date: Date
  author: string
  isshow: string
  imgList: string[]
  summary?: string // 添加文章摘要字段
}

const router = useRouter()
const userStore = useUserStore()
const userInfo = userStore.getUserInfo || {}

// 表单引用
const formRef = ref<FormInstance>()

// 表单数据
const formData = reactive<ArticleForm>({
  title: '',
  content: '',
  htmlContent: '',
  categoryId: '',
  tagId: [],
  date: new Date(),
  author: userInfo.name || '',
  isshow: '1',
  imgList: [],
  summary: '', // 初始化文章摘要
})

// 表单验证规则
const rules = reactive<FormRules>({
  title: [
    { required: true, message: '请输入文章标题', trigger: 'blur' },
    { min: 2, max: 100, message: '标题长度应在2-100字符之间', trigger: 'blur' },
  ],
  content: [{ required: true, message: '请输入文章内容', trigger: 'blur' }],
  categoryId: [
    { required: true, message: '请选择文章分类', trigger: 'change' },
  ],
  date: [{ required: true, message: '请选择发布日期', trigger: 'change' }],
  author: [
    { required: true, message: '请输入作者', trigger: 'blur' },
    { min: 2, max: 20, message: '作者名长度应在2-20字符之间', trigger: 'blur' },
  ],
  summary: [{ max: 200, message: '摘要不能超过200字符', trigger: 'blur' }],
})

// 分类和标签数据
const categories = ref<Category[]>([])
const tags = ref<Tag[]>([])

// 编辑器格式选择
const editorMode = ref('markdown')

// 图片上传列表
const uploadList = ref<UploadUserFile[]>([])
const loading = ref(false)
const submitting = ref(false)

// 添加 imageUrl 响应式变量
const imageUrl = ref('')

// 自动保存定时器
const autoSaveInterval = ref<number | null>(null)

// 获取文章摘要
const generateSummary = () => {
  if (formData.content) {
    // 从Markdown中提取纯文本
    let text = formData.content
      .replace(/#+\s(.*)/g, '') // 移除标题
      .replace(/\[.*?\]\(.*?\)/g, '') // 移除链接
      .replace(/!\[.*?\]\(.*?\)/g, '') // 移除图片
      .replace(/`{1,3}[\s\S]*?`{1,3}/g, '') // 移除代码块
      .replace(/\*\*(.*?)\*\*/g, '$1') // 移除加粗
      .replace(/\*(.*?)\*/g, '$1') // 移除斜体
      .replace(/~~(.*?)~~/g, '$1') // 移除删除线
      .replace(/\n/g, ' ') // 移除换行
      .trim()

    // 截取前150个字符作为摘要
    if (text.length > 150) {
      formData.summary = text.substring(0, 150) + '...'
    } else {
      formData.summary = text
    }
  }
}

// 加载分类和标签
const loadCategoriesAndTags = async () => {
  loading.value = true
  try {
    // 并行请求提高加载速度
    const [categoryRes, tagRes] = await Promise.all([
      categoryApi.getCategories(),
      tagApi.getTags(),
    ])

    categories.value = categoryRes.data || []
    tags.value = tagRes.data || []
  } catch (error) {
    console.error('获取分类或标签失败:', error)
    ElMessage.error('获取分类或标签失败，请检查网络连接')
  } finally {
    loading.value = false
  }
}

// 设置自动保存
const setupAutoSave = () => {
  // 每分钟自动保存一次
  autoSaveInterval.value = window.setInterval(() => {
    if (formData.title || formData.content) {
      try {
        localStorage.setItem(
          'articleDraft',
          JSON.stringify({
            ...formData,
            date: formData.date
              ? formData.date.toISOString()
              : new Date().toISOString(),
          })
        )
        console.log('自动保存完成:', new Date().toLocaleTimeString())
      } catch (error) {
        console.error('自动保存失败:', error)
        // 如果是 QuotaExceededError，说明内容过大，尝试只保存必要数据
        try {
          const minimalData = {
            title: formData.title,
            content: formData.content,
            date: new Date().toISOString(),
          }
          localStorage.setItem(
            'articleDraftMinimal',
            JSON.stringify(minimalData)
          )
          console.log('最小化自动保存完成')
        } catch (e) {
          console.error('最小化自动保存也失败了:', e)
        }
      }
    }
  }, 60000) // 1分钟
}

// 分块提交大型内容
const submitByChunks = async (data: any) => {
  const chunkSize = 1024 * 1024 // 1MB 每块
  const contentChunks = []
  const htmlContentChunks = []
  let articleId = null

  // 分块处理内容
  if (data.content) {
    for (let i = 0; i < data.content.length; i += chunkSize) {
      contentChunks.push(data.content.substring(i, i + chunkSize))
    }
  }

  // 分块处理HTML内容
  if (data.htmlContent) {
    for (let i = 0; i < data.htmlContent.length; i += chunkSize) {
      htmlContentChunks.push(data.htmlContent.substring(i, i + chunkSize))
    }
  }

  try {
    // 先创建文章基本信息
    const baseData = { ...data }
    delete baseData.content
    delete baseData.htmlContent

    // 确保tagId已经是字符串格式
    // 注意：在调用此函数之前，tagId应该已经在submitForm函数中被转换为字符串
    // 这里是一个额外的安全检查
    if (Array.isArray(baseData.tagId)) {
      baseData.tagId = baseData.tagId.join(',')
    }

    // 添加标记表示这是分块上传
    baseData.isChunkedUpload = true
    baseData.contentChunksCount = contentChunks.length
    baseData.htmlContentChunksCount = htmlContentChunks.length

    // 创建文章
    const initRes = await articleApi.addArticle(baseData)
    articleId = initRes.data.id

    if (!articleId) {
      throw new Error('创建文章失败，未获取到文章ID')
    }

    // 上传内容块
    for (let i = 0; i < contentChunks.length; i++) {
      await axios.post('/api/article/content-chunk', {
        articleId,
        chunkIndex: i,
        totalChunks: contentChunks.length,
        chunkType: 'content',
        chunk: contentChunks[i],
      })
      // 更新进度
      ElMessage.info(`上传内容块 ${i + 1}/${contentChunks.length}`)
    }

    // 上传HTML内容块
    for (let i = 0; i < htmlContentChunks.length; i++) {
      await axios.post('/api/article/content-chunk', {
        articleId,
        chunkIndex: i,
        totalChunks: htmlContentChunks.length,
        chunkType: 'htmlContent',
        chunk: htmlContentChunks[i],
      })
      // 更新进度
      ElMessage.info(`上传HTML内容块 ${i + 1}/${htmlContentChunks.length}`)
    }

    // 完成上传
    await axios.post('/api/article/complete-chunks', { articleId })

    return { data: { id: articleId } }
  } catch (error) {
    // 如果上传过程中出错，尝试清理已上传的内容
    if (articleId) {
      try {
        await axios.post('/api/article/cancel-upload', { articleId })
      } catch (cleanupError) {
        console.error('清理失败的上传时出错:', cleanupError)
      }
    }
    throw error
  }
}

// 提交大型内容的方法
const submitLargeContent = async (data: any) => {
  // 创建一个新的FormData实例，使用multipart/form-data格式提交
  const formData = new FormData()

  // 将所有数据添加到FormData
  Object.keys(data).forEach((key) => {
    // 特殊处理content和htmlContent，可能很大
    if (key === 'content' || key === 'htmlContent') {
      // 如果内容超过1MB，则创建Blob并添加
      if (data[key] && data[key].length > 1024 * 1024) {
        const blob = new Blob([data[key]], { type: 'text/plain' })
        formData.append(key, blob, `${key}.txt`)
      } else {
        formData.append(key, data[key])
      }
    }
    // 注意：tagId已经在submitForm中被处理成字符串
    // 不需要特殊处理tagId数组，因为submitForm已经将其转为字符串
    else if (key === 'date' && data[key] instanceof Date) {
      formData.append(key, data[key].toISOString())
    } else {
      formData.append(key, data[key])
    }
  })

  // 设置请求配置，增加超时时间和最大内容大小
  const config = {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    timeout: 60000, // 增加到60秒
    maxContentLength: 50 * 1024 * 1024, // 最大50MB
    maxBodyLength: 50 * 1024 * 1024, // 最大50MB
  }

  // 发送请求
  try {
    const response = await axios.post('/api/article/add', formData, config)
    return response
  } catch (error) {
    console.error('提交大文章内容失败:', error)
    throw error
  }
}

// 初始化
onMounted(() => {
  loadCategoriesAndTags()
  loadEditor() // 加载编辑器组件
  setupAutoSave() // 设置自动保存

  // 增加的时候要初始值为空
  formData.title = ''
  formData.content = ''
  formData.htmlContent = ''
  formData.categoryId = '' // 确保 formData 对象实例被正确引用
  formData.tagId = []
  formData.date = new Date()
  formData.author = userInfo.name || ''
  formData.isshow = '1'
  formData.imgList = []
  formData.summary = ''

  // 尝试恢复草稿
  const savedDraft = localStorage.getItem('articleDraft')
  if (savedDraft) {
    try {
      const draftData = JSON.parse(savedDraft)
      // 提示用户是否要恢复
      ElMessageBox.confirm('检测到未保存的草稿，是否恢复?', '提示', {
        confirmButtonText: '恢复',
        cancelButtonText: '不需要',
        type: 'info',
      })
        .then(() => {
          // 恢复草稿数据
          Object.keys(draftData).forEach((key) => {
            if (key === 'date' && draftData[key]) {
              formData[key] = new Date(draftData[key])
            } else {
              formData[key] = draftData[key]
            }
          })
          ElMessage.success('草稿已恢复')
        })
        .catch(() => {
          // 用户不需要恢复，清除草稿
          localStorage.removeItem('articleDraft')
        })
    } catch (error) {
      console.error('恢复草稿失败:', error)
      // 尝试恢复最小化数据
      const minimalDraft = localStorage.getItem('articleDraftMinimal')
      if (minimalDraft) {
        try {
          const minData = JSON.parse(minimalDraft)
          ElMessageBox.confirm('检测到部分未保存的草稿，是否恢复?', '提示', {
            confirmButtonText: '恢复',
            cancelButtonText: '不需要',
            type: 'info',
          })
            .then(() => {
              formData.title = minData.title || ''
              formData.content = minData.content || ''
              if (minData.date) formData.date = new Date(minData.date)
              ElMessage.success('部分草稿已恢复')
            })
            .catch(() => {
              localStorage.removeItem('articleDraftMinimal')
            })
        } catch (e) {
          console.error('恢复最小化草稿失败:', e)
        }
      }
    }
  }
})

// 在组件卸载时清除自动保存
onUnmounted(() => {
  if (autoSaveInterval.value) {
    window.clearInterval(autoSaveInterval.value)
  }
})

// 切换编辑器模式
const switchEditorMode = (mode: string) => {
  editorMode.value = mode
}

// 上传图片前验证
const beforeUpload = (file: UploadRawFile) => {
  const isImage = file.type?.startsWith('image/')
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

// 上传成功回调
const handleUploadSuccess = (response: any, file: any) => {
  if (response.code === 200) {
    formData.imgList.push(response.data.imgUrl)
    ElMessage.success('图片上传成功')

    // 自动插入到编辑器
    if (editorMode.value === 'markdown') {
      const imgMd = `\n![${file.name}](${response.data.imgUrl})\n`
      formData.content += imgMd
    } else if (editorMode.value === 'richtext') {
      const imgHtml = `<img src="${response.data.imgUrl}" alt="${file.name}" style="max-width:100%;">`
      formData.htmlContent += imgHtml
    }
  } else {
    ElMessage.error(response.msg || '上传失败')
  }
}

// 移除图片
const handleRemove = async (file: any) => {
  const fileUrl = formData.imgList.find((url: string | any[]) =>
    url.includes(file.name)
  )
  if (fileUrl) {
    try {
      await deleteUploadImg(fileUrl)
      const index = formData.imgList.indexOf(fileUrl)
      if (index > -1) {
        formData.imgList.splice(index, 1)
      }
      ElMessage.success('图片删除成功')
    } catch (error) {
      console.error('删除图片失败:', error)
      ElMessage.error('删除图片失败，请稍后重试')
    }
  }
}

// 检查是否为有效的JSON
const isValidJson = (str: string) => {
  try {
    JSON.parse(str)
    return true
  } catch (e) {
    return false
  }
}

// 修改提交表单函数
const submitForm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return

  // 自动生成摘要
  if (!formData.summary) {
    generateSummary()
  }

  await formEl.validate(async (valid: any) => {
    if (valid) {
      try {
        submitting.value = true

        // 处理标签ID，转为逗号分隔的字符串
        const submitData: any = { ...formData }

        // 修复: 确保 tagId 作为逗号分隔的字符串提交
        if (Array.isArray(submitData.tagId) && submitData.tagId.length > 0) {
          submitData.tagId = submitData.tagId.join(',')
        } else {
          submitData.tagId = '' // 如果没有选择标签，则设置为空字符串
        }

        // 检查内容大小
        const contentSize =
          submitData.content.length + (submitData.htmlContent?.length || 0)

        let result

        // 根据内容大小选择不同的提交方式
        if (contentSize > 5 * 1024 * 1024) {
          // 5MB以上使用分块提交
          ElMessage.info('文章内容较大，将使用分块上传...')
          result = await submitByChunks(submitData)
        } else if (contentSize > 100000) {
          // 100KB - 5MB使用FormData提交
          ElMessage.info('正在提交较大的文章内容...')
          result = await submitLargeContent(submitData)
        } else {
          // 使用常规API提交
          result = await articleApi.addArticle(submitData)
        }

        ElMessage.success('文章添加成功')
        // 清除草稿
        localStorage.removeItem('articleDraft')
        localStorage.removeItem('articleDraftMinimal')
        // 跳转到文章列表
        router.push('/article')
      } catch (error: any) {
        console.error('添加文章失败:', error)
        // 提供更详细的错误信息
        if (error.response) {
          const statusCode = error.response.status
          let errorMsg = error.response.data?.msg || '未知错误'

          if (statusCode === 413) {
            errorMsg =
              '文章内容过大，服务器无法处理。请减少内容或联系管理员提高服务器限制。'
          } else if (statusCode === 504) {
            errorMsg = '服务器处理超时，请减少文章内容或稍后重试。'
          }

          ElMessage.error(`添加文章失败 (${statusCode}): ${errorMsg}`)
        } else if (error.request) {
          ElMessage.error('添加文章失败: 服务器未响应，请检查网络连接')
        } else {
          ElMessage.error(`添加文章失败: ${error.message}`)
        }

        // 保存一个额外的紧急备份
        try {
          const emergencyBackup = {
            title: formData.title,
            content: formData.content,
            htmlContent: formData.htmlContent,
            date: new Date().toISOString(),
            savedAt: new Date().toISOString(),
          }
          localStorage.setItem(
            'articleEmergencyBackup',
            JSON.stringify(emergencyBackup)
          )
          ElMessage.info('已创建紧急内容备份，请在"文章管理"页面尝试恢复')
        } catch (backupError) {
          console.error('创建紧急备份失败:', backupError)
        }
      } finally {
        submitting.value = false
      }
    }
  })
}

// 保存草稿
const saveDraft = async () => {
  try {
    // 保存到本地存储
    localStorage.setItem(
      'articleDraft',
      JSON.stringify({
        ...formData,
        date: formData.date
          ? formData.date.toISOString()
          : new Date().toISOString(),
      })
    )
    ElMessage.success('草稿保存成功')

    // 可选：也保存到服务器
    // 这里可以添加保存到服务器的代码
  } catch (error) {
    console.error('保存草稿失败:', error)
    ElMessage.error('保存草稿失败，内容可能过大')

    // 尝试保存最小化版本
    try {
      const minimalData = {
        title: formData.title,
        content: formData.content,
        date: new Date().toISOString(),
      }
      localStorage.setItem('articleDraftMinimal', JSON.stringify(minimalData))
      ElMessage.info('已保存精简版草稿')
    } catch (e) {
      console.error('保存精简版草稿也失败了:', e)
      ElMessage.error('无法保存草稿，请导出内容或截图保存')
    }
  }
}

// 取消
const cancel = () => {
  ElMessageBox.confirm('确定要取消编辑？未保存的内容将丢失', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '返回编辑',
    type: 'warning',
  })
    .then(() => {
      ElMessage({
        message: '已取消编辑',
        type: 'info',
      })
      router.push('/article')
    })
    .catch(() => {
      // 用户取消操作，继续编辑
    })
}

// 监听内容变化，自动更新摘要
const contentChangeHandler = (value: string) => {
  formData.content = value
  // 自动更新摘要，但不要太频繁
  if (!formData.summary || formData.summary === '') {
    generateSummary()
  }
}

// 添加通过URL添加图片的方法
const addImageUrl = () => {
  if (!imageUrl.value) {
    ElMessage.warning('请输入图片URL')
    return
  }

  // 验证URL格式
  if (!imageUrl.value.match(/^https?:\/\/.+/i)) {
    ElMessage.warning('请输入有效的图片URL')
    return
  }

  formData.imgList.push(imageUrl.value)
  ElMessage.success('图片URL添加成功')

  // 清空输入框
  imageUrl.value = ''
}

// 删除图片的方法
const removeImage = (index: number) => {
  const imageToRemove = formData.imgList[index]
  ElMessageBox.confirm('确定要删除这张图片吗?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        // 如果是上传的图片，尝试从服务器删除
        if (imageToRemove.includes('/api/')) {
          await deleteUploadImg(imageToRemove)
        }

        // 从列表中移除
        formData.imgList.splice(index, 1)
        updateUploadList()

        ElMessage.success('图片已删除')
      } catch (error) {
        console.error('删除图片失败:', error)
        ElMessage.error('删除图片失败，但已从列表移除')

        // 仍然从列表移除
        formData.imgList.splice(index, 1)
        updateUploadList()
      }
    })
    .catch(() => {
      // 用户取消删除
    })
}

// 复制图片URL
const copyImageUrl = (url: string) => {
  navigator.clipboard
    .writeText(url)
    .then(() => {
      ElMessage.success('图片URL已复制到剪贴板')
    })
    .catch((err) => {
      console.error('复制失败:', err)
      ElMessage.error('复制URL失败')
    })
}

// 更新上传列表
const updateUploadList = () => {
  uploadList.value = formData.imgList.map((url: any) => {
    return {
      name: url.split('/').pop() || '',
      url: url,
    }
  })
}

// 导出文章内容（紧急备份）
const exportArticleContent = () => {
  // 创建一个Blob对象
  const content = `# ${formData.title}\n\n${formData.content}`
  const blob = new Blob([content], { type: 'text/markdown' })
  const url = URL.createObjectURL(blob)

  // 创建下载链接
  const link = document.createElement('a')
  link.href = url
  link.download = `${formData.title || 'article'}.md`
  document.body.appendChild(link)
  link.click()

  // 清理
  URL.revokeObjectURL(url)
  document.body.removeChild(link)

  ElMessage.success('文章内容已导出为Markdown文件')
}
</script>
<style lang="scss" scoped>
.page-header {
  margin-bottom: 24px;

  .page-title {
    font-size: 28px;
    color: #303133;
    margin-bottom: 10px;
    font-weight: 600;
  }

  .page-desc {
    font-size: 16px;
    color: #606266;
    margin: 0;
  }
}

.article-card {
  margin-bottom: 30px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  border-radius: 8px;
}

.article-form {
  .form-section {
    margin-bottom: 30px;

    .section-header {
      margin-bottom: 20px;
      border-bottom: 1px solid #ebeef5;
      padding-bottom: 12px;

      .section-title {
        font-size: 18px;
        font-weight: 600;
        color: #303133;
        margin: 0;
        position: relative;
        padding-left: 12px;

        &::before {
          content: '';
          position: absolute;
          left: 0;
          top: 50%;
          transform: translateY(-50%);
          width: 4px;
          height: 18px;
          background-color: #409eff;
          border-radius: 2px;
        }
      }
    }
  }

  .el-date-editor.el-input {
    width: 100%;
  }

  :deep(.v-note-wrapper) {
    z-index: 1;
    border-radius: 6px;

    .v-note-op {
      border-top-left-radius: 6px;
      border-top-right-radius: 6px;
    }
  }

  :deep(.el-form-item__label) {
    font-weight: 500;
  }

  :deep(.el-input__wrapper),
  :deep(.el-textarea__inner) {
    box-shadow: 0 0 0 1px #dcdfe6 inset;

    &:hover {
      box-shadow: 0 0 0 1px #c0c4cc inset;
    }

    &.is-focus {
      box-shadow: 0 0 0 1px #409eff inset;
    }
  }

  .upload-tip {
    font-size: 13px;
    color: #909399;
    margin-top: 8px;
    display: flex;
    align-items: center;

    .el-icon {
      margin-right: 6px;
      color: #e6a23c;
    }
  }

  :deep(.el-upload--picture-card) {
    --el-upload-picture-card-size: 120px;
    border-radius: 8px;
    transition: all 0.3s;

    &:hover {
      border-color: #409eff;
      background-color: rgba(64, 158, 255, 0.05);
    }
  }

  :deep(.el-upload-list--picture-card .el-upload-list__item) {
    --el-upload-list-picture-card-size: 120px;
    border-radius: 8px;
  }

  .form-actions {
    margin-top: 40px;
    display: flex;
    justify-content: center;
    gap: 16px;
    padding-top: 20px;
    border-top: 1px dashed #e6e6e6;
  }
}

.editor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.editor-mode-switch {
  margin-right: 10px;
}

.richtext-editor,
.json-editor {
  display: flex;
  height: 600px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  overflow: hidden;
}

.richtext-area,
.json-area {
  width: 50%;
  height: 100%;
  border: none;
  resize: none;
  padding: 16px;
  font-family: SFMono-Regular, Consolas, Liberation Mono, Menlo, monospace;
  font-size: 14px;
  line-height: 1.6;
  color: #2c3e50;
  background-color: #f9fafc;
  outline: none;
  border-right: 1px solid #ebeef5;
}

.richtext-preview,
.json-preview {
  width: 50%;
  height: 100%;
  padding: 16px;
  overflow: auto;
  background-color: #fff;
  text-align: left;
}

.json-preview pre {
  margin: 0;
  font-family: SFMono-Regular, Consolas, Liberation Mono, Menlo, monospace;
  font-size: 14px;
  line-height: 1.6;
  color: #2c3e50;
}

.cover-image-container {
  display: flex;
  flex-direction: column;
  gap: 20px;

  @media (min-width: 992px) {
    flex-direction: row;
    align-items: flex-start;
  }

  .preview-area {
    flex: 1;
    min-width: 300px;
    height: 200px;
    border: 1px solid #ebeef5;
    border-radius: 8px;
    overflow: hidden;

    .empty-preview {
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      color: #909399;
      background-color: #f5f7fa;

      .el-icon {
        font-size: 48px;
        margin-bottom: 10px;
      }
    }

    .image-carousel {
      height: 100%;

      .carousel-image-container {
        position: relative;
        height: 100%;
        display: flex;
        justify-content: center;
        align-items: center;

        .carousel-image {
          max-height: 180px;
          max-width: 100%;
        }

        .image-actions {
          position: absolute;
          bottom: 10px;
          right: 10px;
          display: flex;
          gap: 10px;
          z-index: 1;
        }
      }
    }
  }

  .upload-area {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 15px;

    .image-uploader {
      display: flex;
      justify-content: center;
    }

    .url-input-area {
      .input-tip {
        margin-top: 5px;
        font-size: 12px;
        color: #909399;
      }
    }
  }
}
</style>
