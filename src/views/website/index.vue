<template>
  <div class="app-container">
    <div class="page-header">
      <h2 class="page-title">网站信息设置</h2>
      <p class="page-desc">配置您的博客网站基本信息，展示个性化内容</p>
    </div>

    <el-card class="website-card" shadow="always" v-loading="loading">
      <el-form ref="formRef" :model="formData" :rules="rules" label-width="120px" class="website-form">
        <el-tabs type="card">
          <el-tab-pane label="基础信息">
            <el-form-item label="网站标题" prop="title">
              <el-input v-model="formData.title" placeholder="请输入网站标题">
                <template #prefix>
                  <el-icon>
                    <Document />
                  </el-icon>
                </template>
              </el-input>
            </el-form-item>

            <el-form-item label="网站描述" prop="description">
              <el-input v-model="formData.description" type="textarea" :rows="3" placeholder="请输入网站描述"></el-input>
            </el-form-item>

            <el-form-item label="关键词" prop="keywords">
              <el-input v-model="formData.keywords" placeholder="多个关键词用逗号分隔">
                <template #prefix>
                  <el-icon>
                    <Collection />
                  </el-icon>
                </template>
              </el-input>
              <div class="form-tip">关键词用于SEO优化，多个关键词使用英文逗号分隔</div>
            </el-form-item>

            <el-form-item label="备案号" prop="recordNumber">
              <el-input v-model="formData.recordNumber" placeholder="请输入备案号（选填)">
                <template #prefix>
                  <el-icon>
                    <Paperclip />
                  </el-icon>
                </template>
              </el-input>
            </el-form-item>
          </el-tab-pane>

          <el-tab-pane label="Logo与图标">
            <el-form-item label="网站Logo" prop="logo">
              <div class="upload-input-group">
                <el-upload class="logo-uploader" action="/api/uploadImg" :show-file-list="false"
                  :before-upload="beforeLogoUpload" :on-success="handleLogoSuccess">
                  <img v-if="formData.logo" :src="formData.logo" class="logo-image" />
                  <div v-else class="logo-uploader-icon">
                    <el-icon>
                      <Plus />
                    </el-icon>
                    <span>点击上传</span>
                  </div>
                </el-upload>
                <el-input v-model="formData.logo" placeholder="输入图片URL或上传图片" class="logo-input">
                  <template #append>
                    <el-button  @click="previewLogo">预览</el-button>
                  </template>
                </el-input>
              </div>
              <div class="form-tip">推荐上传尺寸为 200x60 的图片</div>
            </el-form-item>

            <el-form-item label="网站图标" prop="favicon">
              <div class="upload-input-group">
                <el-upload class="favicon-uploader" action="/api/uploadImg" :show-file-list="false"
                  :before-upload="beforeLogoUpload" :on-success="handleFaviconSuccess">
                  <img v-if="formData.favicon" :src="formData.favicon" class="favicon-image" />
                  <div v-else class="favicon-uploader-icon">
                    <el-icon>
                      <Plus />
                    </el-icon>
                    <span>点击上传</span>
                  </div>
                </el-upload>
                <el-input v-model="formData.favicon" placeholder="输入图标URL或上传图标" class="favicon-input">
                  <template #append>
                    <el-button @click="previewFavicon">预览</el-button>
                  </template>
                </el-input>
              </div>
              <div class="form-tip">推荐上传 .ico 格式图标或尺寸为 16x16、32x32 的 .png 图片</div>
            </el-form-item>
          </el-tab-pane>

          <el-tab-pane label="联系方式">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="联系邮箱" prop="contactEmail">
                  <el-input v-model="formData.contactEmail" placeholder="请输入联系邮箱（选填)">
                    <template #prefix>
                      <el-icon>
                        <Message />
                      </el-icon>
                    </template>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="QQ" prop="contactQQ">
                  <el-input v-model="formData.contactQQ" placeholder="请输入QQ号码（选填)">
                    <template #prefix>
                      <el-icon>
                        <ChatDotRound />
                      </el-icon>
                    </template>
                  </el-input>
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="微信" prop="contactWechat">
                  <el-input v-model="formData.contactWechat" placeholder="请输入微信号（选填)">
                    <template #prefix>
                      <el-icon>
                        <ChatLineRound />
                      </el-icon>
                    </template>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="GitHub" prop="contactGithub">
                  <el-input v-model="formData.contactGithub" placeholder="请输入GitHub主页链接（选填)">
                    <template #prefix>
                      <el-icon>
                        <Link />
                      </el-icon>
                    </template>
                  </el-input>
                </el-form-item>
              </el-col>
            </el-row>
          </el-tab-pane>

          <el-tab-pane label="关于博主">
            <el-form-item label="关于博主" prop="about">
              <el-input v-model="formData.about" type="textarea" :rows="6" placeholder="请输入博主简介（选填）"></el-input>
              <div class="form-tip">简单介绍一下自己，会展示在网站首页</div>
            </el-form-item>
          </el-tab-pane>
        </el-tabs>

        <div class="form-actions">
          <el-button type="primary" size="large" :loading="saving" @click="submitForm(formRef)">
            <el-icon>
              <Check />
            </el-icon>保存设置
          </el-button>
          <el-button size="large">
            <el-icon>
              <RefreshLeft />
            </el-icon>重置
          </el-button>
        </div>
      </el-form>
    </el-card>
  </div>
</template>
<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { websiteApi, uploadImg } from '@/api'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules, UploadRawFile } from 'element-plus'
import { Document, Collection, Paperclip, Message, ChatDotRound, ChatLineRound, Link, Check, RefreshLeft, Plus } from '@element-plus/icons-vue'

// 表单引用
const formRef = ref<FormInstance>()

// 加载状态
const loading = ref(false)
const saving = ref(false)

// 表单数据
const formData = reactive({
  title: '',
  description: '',
  keywords: '',
  logo: '',
  favicon: '',
  recordNumber: '',
  contactEmail: '',
  contactQQ: '',
  contactWechat: '',
  contactGithub: '',
  about: '',
})

// 表单规则
const rules = reactive<FormRules>({
  title: [
    { required: true, message: '请输入网站标题', trigger: 'blur' },
    { min: 2, max: 100, message: '长度在 2 到 100 个字符', trigger: 'blur' },
  ],
  description: [
    { required: true, message: '请输入网站描述', trigger: 'blur' },
  ],
  keywords: [
    { required: true, message: '请输入网站关键词', trigger: 'blur' },
  ],
})

// 获取网站信息
const getWebsiteInfo = async () => {
  loading.value = true
  try {
    const res = await websiteApi.getWebsiteInfo()
    if (res.data) {
      Object.assign(formData, res.data)
    }
  } catch (error) {
    console.error('获取网站信息失败:', error)
    ElMessage.error('获取网站信息失败')
  } finally {
    loading.value = false
  }
}

// 提交表单
const submitForm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  await formEl.validate(async (valid) => {
    if (valid) {
      saving.value = true
      try {
        await websiteApi.updateWebsiteInfo(formData)
        ElMessage.success('网站信息保存成功')
      } catch (error) {
        console.error('保存网站信息失败:', error)
        ElMessage.error('保存网站信息失败')
      } finally {
        saving.value = false
      }
    }
  })
}

// 上传logo前
const beforeLogoUpload = (file: UploadRawFile) => {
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

// 上传logo成功
const handleLogoSuccess = (response: any) => {
  if (response.code === 200) {
    formData.logo = response.data.imgUrl
    ElMessage.success('Logo上传成功')
  } else {
    ElMessage.error(response.msg || '上传失败')
  }
}

// 上传favicon成功
const handleFaviconSuccess = (response: any) => {
  if (response.code === 200) {
    formData.favicon = response.data.imgUrl
    ElMessage.success('Favicon上传成功')
  } else {
    ElMessage.error(response.msg || '上传失败')
  }
}

// 添加新的预览方法
const previewLogo = () => {
  if (formData.logo) {
    window.open(formData.logo, '_blank')
  } else {
    ElMessage.warning('请先输入或上传Logo图片URL')
  }
}

const previewFavicon = () => {
  if (formData.favicon) {
    window.open(formData.favicon, '_blank')
  } else {
    ElMessage.warning('请先输入或上传网站图标URL')
  }
}

// 初始化
onMounted(() => {
  getWebsiteInfo()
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

.website-card {
  margin-bottom: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  border-radius: 8px;
}

.website-form {
  .form-tip {
    font-size: 13px;
    color: #909399;
    margin-top: 6px;
  }

  .form-actions {
    margin-top: 32px;
    text-align: center;
    padding-top: 20px;
    border-top: 1px dashed #e6e6e6;
  }

  :deep(.el-tabs__header) {
    margin-bottom: 24px;
  }

  :deep(.el-tabs__item) {
    font-size: 15px;
    padding: 0 24px;
    height: 48px;
    line-height: 48px;
  }

  :deep(.el-tab-pane) {
    padding: 20px 10px;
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

  .upload-input-group {
    display: flex;
    align-items: center;
    gap: 15px;
    margin-bottom: 10px;

    .logo-input,
    .favicon-input {
      flex: 1;
    }
  }

  .logo-uploader,
  .favicon-uploader {
    :deep(.el-upload) {
      border: 1px dashed #d9d9d9;
      border-radius: 8px;
      cursor: pointer;
      position: relative;
      overflow: hidden;
      transition: all 0.3s;

      &:hover {
        border-color: #409EFF;
        background-color: rgba(64, 158, 255, 0.05);
      }
    }

    .logo-uploader-icon,
    .favicon-uploader-icon {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      color: #909399;
      font-size: 14px;

      .el-icon {
        font-size: 30px;
        margin-bottom: 10px;
        color: #c0c4cc;
      }
    }

    .logo-uploader-icon {
      width: 240px;
      height: 70px;
    }

    .favicon-uploader-icon {
      width: 100px;
      height: 100px;
    }

    .logo-image {
      max-width: 240px;
      max-height: 70px;
      display: block;
      object-fit: contain;
    }

    .favicon-image {
      max-width: 100px;
      max-height: 100px;
      display: block;
      object-fit: contain;
    }
  }
}
</style>