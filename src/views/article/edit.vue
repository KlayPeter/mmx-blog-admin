<template>
  <div class="app-container">
    <div class="page-header">
      <h2 class="page-title">编辑文章</h2>
      <p class="page-desc">修改博客文章内容与属性</p>
    </div>

    <el-card class="article-card" shadow="always" v-loading="loading">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="80px"
        class="article-form"
        v-if="isDataLoaded"
      >
        <div class="form-section">
          <div class="section-header">
            <h3 class="section-title">基本信息</h3>
          </div>
          <el-form-item label="标题" prop="title">
            <el-input
              v-model="formData.title"
              placeholder="请输入文章标题"
              clearable
            >
              <template #prefix>
                <el-icon>
                  <Document />
                </el-icon>
              </template>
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
                ></el-date-picker>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="分类" prop="categoryId">
                <el-select
                  v-model="formData.categoryId"
                  placeholder="请选择分类"
                  style="width: 100%"
                >
                  <el-option
                    v-for="item in categories"
                    :key="item.id"
                    :label="item.name"
                    :value="item.id"
                  >
                    <span style="float: left">{{ item.name }}</span>
                    <span style="float: right; margin-right: 15px">
                      <el-tag
                        size="small"
                        :style="{ backgroundColor: item.color, color: '#fff' }"
                      >
                        {{ item.num }}
                      </el-tag>
                    </span>
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="标签" prop="tagIds">
                <el-select
                  v-model="formData.tagIds"
                  multiple
                  placeholder="请选择标签（可多选）"
                  style="width: 100%"
                >
                  <el-option
                    v-for="item in tags"
                    :key="item.id"
                    :label="item.name"
                    :value="item.id"
                  >
                    <span style="float: left">{{ item.name }}</span>
                    <span style="float: right; margin-right: 15px">
                      <el-tag
                        size="small"
                        :style="{ backgroundColor: item.color, color: '#fff' }"
                      >
                        {{ item.num }}
                      </el-tag>
                    </span>
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>

          <el-form-item label="状态" prop="isshow">
            <el-radio-group v-model="formData.isshow">
              <el-radio label="1">
                <el-tag type="success" effect="plain">显示</el-tag>
              </el-radio>
              <el-radio label="0">
                <el-tag type="info" effect="plain">隐藏</el-tag>
              </el-radio>
            </el-radio-group>
          </el-form-item>
        </div>

        <div class="form-section">
          <div class="section-header">
            <h3 class="section-title">封面图片</h3>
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
                  <el-icon>
                    <Plus />
                  </el-icon>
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
              支持 jpg/png 文件，且不超过2MB
            </div>
          </el-form-item>
        </div>

        <div class="form-section">
          <div class="section-header editor-header">
            <h3 class="section-title">文章内容</h3>
            <div class="editor-mode-switch">
              <el-radio-group v-model="editorMode" size="small">
                <el-radio-button label="markdown">Markdown</el-radio-button>
                <el-radio-button label="richtext">富文本</el-radio-button>
                <el-radio-button label="json">JSON</el-radio-button>
              </el-radio-group>
            </div>
          </div>
          <el-form-item prop="content">
            <component
              v-if="editorMode === 'markdown'"
              :is="editorComponent"
              v-model="formData.content"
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
            <div v-else-if="editorMode === 'richtext'" class="richtext-editor">
              <textarea
                v-model="formData.htmlContent"
                class="richtext-area"
                placeholder="请输入富文本内容（HTML格式）"
              ></textarea>
              <div class="richtext-preview" v-html="formData.htmlContent"></div>
            </div>
            <div v-else class="json-editor">
              <textarea
                v-model="formData.content"
                class="json-area"
                placeholder="请输入JSON格式的内容"
              ></textarea>
              <div class="json-preview">
                <pre>{{
                  formData.content && isValidJson(formData.content)
                    ? JSON.stringify(JSON.parse(formData.content), null, 2)
                    : '无效的JSON格式'
                }}</pre>
              </div>
            </div>
          </el-form-item>
        </div>

        <div class="form-actions">
          <el-button type="primary" size="large" @click="submitForm(formRef)">
            <el-icon> <Check /> </el-icon>更新文章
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
import { ref, reactive, onMounted, shallowRef, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  articleApi,
  categoryApi,
  tagApi,
  uploadImg,
  deleteUploadImg,
} from '@/api'
import { ElMessage, ElMessageBox } from 'element-plus'
import type {
  FormInstance,
  FormRules,
  UploadRawFile,
  UploadUserFile,
} from 'element-plus'
import {
  Document,
  User,
  Check,
  Close,
  Plus,
  InfoFilled,
  Picture,
} from '@element-plus/icons-vue'
// 延迟加载编辑器组件
const editorComponent = shallowRef()

// import { MdEditor } from 'md-editor-v3' // 移除直接导入
import 'md-editor-v3/lib/style.css' // 保留样式导入

// 异步加载编辑器组件
const loadEditor = async () => {
  try {
    // 动态导入
    const module = await import('md-editor-v3')
    // 使用shallowRef避免深度响应式可能引起的问题
    editorComponent.value = module.MdEditor
  } catch (error) {
    console.error('加载编辑器组件失败:', error)
    ElMessage.error('加载编辑器组件失败')
  }
}

const router = useRouter()
const route = useRoute()
const articleId = ref(parseInt(route.params.id as string))

// 表单引用
const formRef = ref<FormInstance>()

// 编辑器格式选择
const editorMode = ref('markdown')

// 表单数据 - 将 tagId 修改为 tagIds，更符合多选值的命名
const formData = reactive({
  id: articleId.value,
  title: '',
  content: '',
  htmlContent: '',
  categoryId: '',
  tagIds: [] as number[], // 改名为tagIds，明确表示这是一个数组
  tagId: '', // 保留tagId字段用于提交给后端
  date: '',
  author: '',
  isshow: '1',
  imgList: [] as string[],
  summary: '',
})

// 表单验证规则
const rules = reactive<FormRules>({
  title: [{ required: true, message: '请输入文章标题', trigger: 'blur' }],
  content: [{ required: true, message: '请输入文章内容', trigger: 'blur' }],
  categoryId: [
    { required: true, message: '请选择文章分类', trigger: 'change' },
  ],
  date: [{ required: true, message: '请选择发布日期', trigger: 'change' }],
  author: [{ required: true, message: '请输入作者', trigger: 'blur' }],
})

// 分类和标签数据
const categories = ref<any[]>([])
const tags = ref<any[]>([])

// 图片上传列表
const uploadList = ref<UploadUserFile[]>([])
const loading = ref(false)
const isDataLoaded = ref(false)

// 添加 imageUrl 响应式变量
const imageUrl = ref('')

// 加载文章数据
const loadArticleData = async () => {
  loading.value = true
  isDataLoaded.value = false
  formData.id = articleId.value // 确保ID是最新的

  // 清空之前的表单数据
  formData.title = ''
  formData.content = ''
  formData.htmlContent = ''
  formData.categoryId = ''
  formData.author = ''
  formData.date = ''
  formData.isshow = '1'
  formData.tagIds = []
  formData.tagId = ''
  formData.imgList = []
  formData.summary = ''
  uploadList.value = []

  try {
    const result = await articleApi.getArticleContent(articleId.value)
    console.log('获取到的文章数据:', result.data) // 输出获取到的数据
    if (result.data) {
      const article = result.data

      // 更新表单数据
      formData.title = article.title
      formData.content = article.content
      formData.htmlContent = article.htmlContent || ''
      formData.categoryId = article.categoryId
      formData.author = article.author
      formData.date = article.date
      formData.isshow = article.isshow || '1'
      formData.summary = article.summary || ''

      // 处理标签ID (字符串转为数组)
      if (article.tagId) {
        // 保存原始的tagId字符串
        formData.tagId = article.tagId

        // 处理并转换为数字数组给UI使用
        formData.tagIds = article.tagId
          .split(',')
          .filter((id: string) => id.trim() !== '') // 过滤空值
          .map((id: string) => parseInt(id.trim())) // 转为数字
      }

      // 处理图片列表
      if (article.imgList && article.imgList.length > 0) {
        formData.imgList = article.imgList
        // 构建上传列表显示
        uploadList.value = article.imgList.map((url: string) => {
          return {
            name: url.split('/').pop() || '',
            url: url,
          }
        })
      }

      // 如果没有摘要，自动生成一个
      if (!formData.summary) {
        generateSummary()
      }

      isDataLoaded.value = true
    } else {
      ElMessage.error('未找到文章数据')
      router.push('/article')
    }
  } catch (error) {
    console.error('获取文章数据失败:', error)
    ElMessage.error('获取文章数据失败')
  } finally {
    loading.value = false
  }
}

// 监听路由参数变化，当路由信息变化时重新加载
watch(
  () => route.fullPath,
  (newPath:any, oldPath:any) => {
    // 只有在编辑页面内的路由变化才重新加载
    if (newPath !== oldPath && newPath.includes('/article/edit/')) {
      articleId.value = parseInt(route.params.id as string)
      loadArticleData()
    }
  },
  { immediate: true }
)

// 监听tagIds的变化，同步更新tagId字段
watch(
  () => formData.tagIds,
  (newTags:any) => {
    // 当用户在UI上选择了标签后，将数组转为逗号分隔的字符串
    formData.tagId = newTags.join(',')
  }
)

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
    ElMessage.error('获取分类或标签失败')
  }
}

// 初始化
onMounted(() => {
  // 确保按顺序加载数据
  Promise.all([loadCategoriesAndTags(), loadEditor()])
    .then(() => {
      // 加载完分类、标签和编辑器后，再加载文章内容
      loadArticleData()
    })
    .catch((error) => {
      console.error('初始化失败:', error)
      ElMessage.error('加载页面数据失败，请刷新重试')
    })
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
  } else {
    ElMessage.error(response.msg || '上传失败')
  }
}

// 移除图片
const handleRemove = async (file: any) => {
  // 获取文件URL
  const fileUrl =
    file.url || formData.imgList.find((url:any) => url.includes(file.name))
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
      ElMessage.error('删除图片失败')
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

// 提交表单
const submitForm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  await formEl.validate(async (valid:any) => {
    if (valid) {
      try {
        loading.value = true

        // 自动生成摘要（如果没有）
        if (!formData.summary) {
          generateSummary()
        }

        // 确保tagId已经正确设置 (以防万一watch没有触发)
        formData.tagId = formData.tagIds.join(',')

        // 创建一个新对象用于提交，避免修改原始formData
        const submitData = { ...formData }
        submitData.tagId = formData.tagId || ''

        // 移除多余的tagIds字段，因为后端只需要tagId
        delete submitData.tagIds

        // 提交表单
        const result = await articleApi.editArticle(submitData)
        console.log('服务器响应:', result)

        ElMessage.success('文章更新成功')
        router.push('/article')
      } catch (error) {
        console.error('更新文章失败:', error)
        ElMessage.error('更新文章失败')
      } finally {
        loading.value = false
      }
    }
  })
}

// 取消
const cancel = () => {
  router.push('/article')
}

// 添加通过URL添加图片的方法
const addImageUrl = () => {
  if (!imageUrl.value) {
    ElMessage.warning('请输入图片URL')
    return
  }

  // 验证URL格式
  if (
    !imageUrl.value.match(/^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)(\?.*)?$/i)
  ) {
    ElMessage.warning('请输入有效的图片URL')
    return
  }

  formData.imgList.push(imageUrl.value)

  // 更新上传列表显示
  uploadList.value.push({
    name: imageUrl.value.split('/').pop() || '',
    url: imageUrl.value,
  })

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

        // 更新上传列表
        uploadList.value = formData.imgList.map((url:any) => {
          return {
            name: url.split('/').pop() || '',
            url: url,
          }
        })

        ElMessage.success('图片已删除')
      } catch (error) {
        console.error('删除图片失败:', error)
        ElMessage.error('删除图片失败，但已从列表移除')

        // 仍然从列表移除
        formData.imgList.splice(index, 1)
        uploadList.value = formData.imgList.map((url:any) => {
          return {
            name: url.split('/').pop() || '',
            url: url,
          }
        })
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
