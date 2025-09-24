<template>
  <div class="app-container">
    <h2 class="page-title">标签管理</h2>

    <div class="table-header-operation">
      <div></div>
      <div class="action-buttons">
        <el-button type="primary" @click="handleAdd">
          <el-icon>
            <Plus />
          </el-icon> 添加标签
        </el-button>
      </div>
    </div>

    <!-- 表格 -->
    <el-table v-loading="loading" :data="tableData" border style="width: 100%">
      <el-table-column prop="name" label="标签名称" min-width="150">
        <template #default="scope">
          <el-tag :color="scope.row.color" effect="dark">
            {{ scope.row.name }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column prop="color" label="颜色" width="150">
        <template #default="scope">
          <div class="color-preview" :style="{ backgroundColor: scope.row.color }"></div>
          <span>{{ scope.row.color }}</span>
        </template>
      </el-table-column>

      <el-table-column prop="date" label="创建日期" width="150">
        <template #default="scope">{{ formatDate(scope.row.date) }}</template>
      </el-table-column>

      <el-table-column prop="num" label="文章数" width="90"></el-table-column>

      <el-table-column label="操作" width="160" fixed="right">
        <template #default="scope">
          <el-button type="primary" size="small" @click="handleEdit(scope.row)">编辑</el-button>
          <el-button type="danger" size="small" @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 添加/编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px" @close="handleClose">
      <el-form ref="formRef" :model="formData" :rules="rules" label-width="80px" v-loading="dialogLoading">
        <el-form-item label="名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入标签名称"></el-input>
        </el-form-item>

        <el-form-item label="颜色" prop="color">
          <el-color-picker v-model="formData.color" :predefine="presetColors"></el-color-picker>
          <el-input v-model="formData.color" placeholder="颜色代码" style="width: 180px; margin-left: 10px;"></el-input>
        </el-form-item>

        <el-form-item label="日期" prop="date">
          <el-date-picker v-model="formData.date" type="date" placeholder="选择日期" style="width: 100%"></el-date-picker>
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitForm(formRef)">确定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
// @ts-ignore
import { ref, reactive, onMounted } from 'vue'
import { tagApi } from '@/api'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'

// 表格数据
const tableData = ref<any[]>([])
const loading = ref(false)

// 对话框相关
const dialogVisible = ref(false)
const dialogTitle = ref('添加标签')
const dialogLoading = ref(false)

// 表单数据
const formRef = ref<FormInstance>()
const formData = reactive({
  id: '',
  name: '',
  color: '#409EFF',
  date: new Date(),
})

// 表单规则
const rules = reactive<FormRules>({
  name: [
    { required: true, message: '请输入标签名称', trigger: 'blur' },
    { min: 1, max: 20, message: '长度在 1 到 20 个字符', trigger: 'blur' },
  ],
  color: [
    { required: true, message: '请选择颜色', trigger: 'change' },
  ],
  date: [
    { required: true, message: '请选择日期', trigger: 'change' },
  ],
})

// 加载标签数据
const loadTagData = async () => {
  loading.value = true
  try {
    const res = await tagApi.getTags()
    tableData.value = res.data || []
  } catch (error) {
    console.error('获取标签列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 打开添加对话框
const handleAdd = () => {
  resetForm()
  dialogTitle.value = '添加标签'
  dialogVisible.value = true
}

// 打开编辑对话框
const handleEdit = (row: any) => {
  resetForm()
  dialogTitle.value = '编辑标签'
  formData.id = row.id
  formData.name = row.name
  formData.color = row.color
  formData.date = new Date(row.date)
  dialogVisible.value = true
}

// 删除标签
const handleDelete = (row: any) => {
  ElMessageBox.confirm(`确定要删除标签 ${row.name} 吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    try {
      await tagApi.deleteTags(row.id)
      ElMessage.success('删除成功')
      loadTagData()
    } catch (error) {
      console.error('删除标签失败:', error)
    }
  }).catch(() => { })
}

// 重置表单
const resetForm = () => {
  formData.id = ''
  formData.name = ''
  formData.color = '#409EFF'
  formData.date = new Date()
  if (formRef.value) {
    formRef.value.resetFields()
  }
}

// 关闭对话框
const handleClose = () => {
  resetForm()
  dialogVisible.value = false
}

// 提交表单
const submitForm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  console.log(formEl)
  await formEl.validate(async (valid: any) => {
    if (valid) {
      dialogLoading.value = true
      try {
        const formDataToSubmit = { ...formData }

        // 添加或更新标签
        if (formData.id) {
          // 编辑模式
          await tagApi.editTags(formDataToSubmit)
          ElMessage.success('标签更新成功')
        } else {
          // 添加模式
          await tagApi.addTags(formDataToSubmit)
          ElMessage.success('标签添加成功')
        }

        // 刷新数据
        loadTagData()
        dialogVisible.value = false
      } catch (error) {
        console.error('操作标签失败:', error)
      } finally {
        dialogLoading.value = false
      }
    }
  })
}

// 格式化日期
const formatDate = (dateStr: string) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

// 预定义颜色选项
const presetColors = [
  '#409EFF', '#67C23A', '#E6A23C', '#F56C6C', '#909399',
  '#3498db', '#9b59b6', '#1abc9c', '#e74c3c', '#34495e',
  '#f1c40f', '#2ecc71', '#8e44ad', '#16a085', '#c0392b',
]

// 初始化
onMounted(() => {
  loadTagData()
})
</script>

<style lang="scss" scoped>
.color-preview {
  display: inline-block;
  width: 20px;
  height: 20px;
  border-radius: 4px;
  margin-right: 8px;
  vertical-align: middle;
}
</style>