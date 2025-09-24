<template>
  <div class="app-container">
    <div class="page-header">
      <h2 class="page-title">关于页面设置</h2>
      <p class="page-desc">编辑展示在博客"关于"页面的个人介绍内容</p>
    </div>

    <el-card class="about-card" shadow="always" v-loading="loading">
      <div class="page-toolbar">
        <el-button
          type="primary"
          size="large"
          :loading="saving"
          @click="saveContent"
        >
          <el-icon> <Check /> </el-icon>保存内容
        </el-button>
        <el-button size="large" @click="resetContent">
          <el-icon> <RefreshLeft /> </el-icon>重置
        </el-button>
      </div>

      <div class="section-header editor-header">
        <h3 class="section-title">Markdown编辑器</h3>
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

      <div class="editor-container">
        <!-- Markdown编辑器 -->
        <component
          v-if="editorMode === 'markdown'"
          :is="editorComponent"
          v-model="content"
          @onChange="handleEditorChange"
          @onHtmlChanged="(html: string) => htmlContent = html"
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

        <!-- 编辑器加载提示 -->
        <div
          v-if="editorMode === 'markdown' && !editorComponent"
          class="editor-loading"
        >
          <el-skeleton :rows="10" animated />
          <div class="loading-text">正在加载编辑器组件...</div>
        </div>

        <!-- 富文本编辑器 -->
        <div v-else-if="editorMode === 'richtext'" class="richtext-editor">
          <div class="editor-panel">
            <textarea
              v-model="htmlContent"
              class="richtext-area"
              placeholder="请输入富文本内容（HTML格式）"
            ></textarea>
          </div>
          <div class="preview-panel">
            <div class="preview-header">预览效果</div>
            <div class="richtext-preview" v-html="htmlContent"></div>
          </div>
        </div>

        <!-- JSON编辑器 -->
        <div v-else class="json-editor">
          <div class="editor-panel">
            <textarea
              v-model="content"
              class="json-area"
              placeholder="请输入JSON格式的内容"
            ></textarea>
          </div>
          <div class="preview-panel">
            <div class="preview-header">格式化预览</div>
            <div class="json-preview">
              <pre>{{
                content && isValidJson(content)
                  ? JSON.stringify(JSON.parse(content), null, 2)
                  : '无效的JSON格式'
              }}</pre>
            </div>
          </div>
        </div>
      </div>

      <div class="tips-section">
        <el-alert title="编辑提示" type="info" :closable="false" show-icon>
          <template #default>
            <div class="tips-content">
              <p>
                <el-icon>
                  <Document />
                </el-icon>
                本页面支持Markdown语法，可通过工具栏进行快捷排版
              </p>
              <p>
                <el-icon>
                  <Picture />
                </el-icon>
                支持图片上传，可以通过复制粘贴或点击工具栏中的图像按钮
              </p>
              <p>
                <el-icon>
                  <InfoFilled />
                </el-icon>
                此内容将显示在网站"关于"页面，请确保内容的准确性
              </p>
            </div>
          </template>
        </el-alert>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { aboutApi } from '@/api'
import { ElMessage } from 'element-plus'
import {
  Check,
  RefreshLeft,
  Document,
  Picture,
  InfoFilled,
} from '@element-plus/icons-vue'

// 延迟加载编辑器组件
const editorComponent = shallowRef()

// 导入编辑器样式
import 'md-editor-v3/lib/style.css'

// 异步加载编辑器组件
const loadEditor = async () => {
  try {
    // 动态导入
    const module = await import('md-editor-v3')
    // 使用shallowRef避免深度响应式可能引起的问题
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

// 内容与加载状态
const content = ref('')
const htmlContent = ref('')
const loading = ref(false)
const saving = ref(false)

// 编辑器格式选择
const editorMode = ref('markdown')

// 获取关于页内容
const getAboutContent = async () => {
  loading.value = true
  try {
    const res = await aboutApi.getAbout()
    if (res.data) {
      content.value = res.data.content || ''
      htmlContent.value = res.data.htmlContent || ''
    }
  } catch (error) {
    console.error('获取关于页内容失败:', error)
    ElMessage.error('获取关于页内容失败')
  } finally {
    loading.value = false
  }
}

// 编辑器内容变化
const handleEditorChange = (text: string) => {
  content.value = text
}

// 切换编辑器模式
const switchEditorMode = (mode: string) => {
  editorMode.value = mode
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

// 保存内容
const saveContent = async () => {
  if (!content.value.trim()) {
    ElMessage.warning('内容不能为空')
    return
  }

  saving.value = true
  try {
    await aboutApi.editAbout({
      content: content.value,
      htmlContent: htmlContent.value,
    })
    ElMessage.success('关于页面内容保存成功')
  } catch (error) {
    console.error('保存关于页内容失败:', error)
    ElMessage.error('保存关于页内容失败')
  } finally {
    saving.value = false
  }
}

// 重置内容
const resetContent = () => {
  getAboutContent()
  ElMessage.info('内容已重置')
}

// 初始化
onMounted(() => {
  getAboutContent()
  loadEditor() // 加载编辑器组件
})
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

.about-card {
  margin-bottom: 30px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  border-radius: 8px;
}

.page-toolbar {
  margin-bottom: 20px;
  display: flex;
  gap: 16px;
}

.editor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  border-bottom: 1px solid #ebeef5;
  padding-bottom: 12px;
}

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

.editor-mode-switch {
  margin-right: 10px;
}

.editor-loading {
  border: 1px solid #ebeef5;
  border-radius: 8px;
  padding: 20px;
  height: 600px;

  .loading-text {
    text-align: center;
    margin-top: 20px;
    color: #909399;
  }
}

.richtext-editor,
.json-editor {
  display: flex;
  height: 600px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  overflow: hidden;
}

.editor-panel,
.preview-panel {
  width: 50%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.preview-header {
  padding: 8px 16px;
  background-color: #f5f7fa;
  border-bottom: 1px solid #ebeef5;
  font-weight: 500;
  font-size: 14px;
  color: #606266;
}

.richtext-area,
.json-area {
  flex: 1;
  width: 100%;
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
  flex: 1;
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

.tips-section {
  margin-top: 24px;
}

.tips-content p {
  margin: 8px 0;
  display: flex;
  align-items: center;

  .el-icon {
    margin-right: 8px;
  }
}
</style>
