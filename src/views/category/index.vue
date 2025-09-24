<template>
  <div class="app-container">
    <h2 class="page-title">分类管理</h2>

    <div class="table-header-operation">
      <div></div>
      <div class="action-buttons">
        <el-button type="primary" @click="handleAdd">
          <el-icon>
            <Plus />
          </el-icon> 添加分类
        </el-button>
      </div>
    </div>

    <!-- 表格 -->
    <el-table v-loading="loading" :data="tableData" border style="width: 100%">
      <el-table-column prop="name" label="分类名称" min-width="150">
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

      <el-table-column prop="num" label="文章数" width="120"></el-table-column>

      <el-table-column label="操作" width="200" fixed="right">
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
          <el-input v-model="formData.name" placeholder="请输入分类名称"></el-input>
        </el-form-item>

        <el-form-item label="颜色" prop="color">
          <el-color-picker v-model="formData.color"></el-color-picker>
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
import { categoryApi } from '@/api'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'

// 表格数据
const tableData = ref<any[]>([])
const loading = ref(false)

// 分页参数
const pagination = reactive({
  page: 1,
  pageSize: 10,
})

// 对话框相关
const dialogVisible = ref(false)
const dialogTitle = ref('添加分类')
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
    { required: true, message: '请输入分类名称', trigger: 'blur' },
    { min: 1, max: 20, message: '长度在 1 到 20 个字符', trigger: 'blur' },
  ],
  color: [
    { required: true, message: '请选择颜色', trigger: 'change' },
  ],
  date: [
    { required: true, message: '请选择日期', trigger: 'change' },
  ],
})

// 加载分类数据
const loadCategoryData = async () => {
  loading.value = true
  try {
    const res = await categoryApi.getCategories()
    tableData.value = res.data || []
  } catch (error) {
    console.error('获取分类列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 打开添加对话框
const handleAdd = () => {
  resetForm()
  dialogTitle.value = '添加分类'
  dialogVisible.value = true
}

// 打开编辑对话框
const handleEdit = (row: any) => {
  resetForm()
  dialogTitle.value = '编辑分类'
  formData.id = row.id
  formData.name = row.name
  formData.color = row.color
  formData.date = new Date(row.date)
  dialogVisible.value = true
}

// 删除分类
const handleDelete = (row: any) => {
  ElMessageBox.confirm(`确定要删除分类 ${row.name} 吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    try {
      await categoryApi.deleteCategories(row.id)
      ElMessage.success('删除成功')
      loadCategoryData()
    } catch (error) {
      console.error('删除分类失败:', error)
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
  await formEl.validate(async (valid:any) => {
    if (valid) {
      dialogLoading.value = true
      try {
        const formDataToSubmit = { ...formData }

        // 添加或更新分类
        if (formData.id) {
          // 编辑模式
          await categoryApi.editCategories(formDataToSubmit)
          ElMessage.success('分类更新成功')
        } else {
          // 添加模式
          await categoryApi.addCategories(formDataToSubmit)
          ElMessage.success('分类添加成功')
        }

        // 刷新数据
        loadCategoryData()
        dialogVisible.value = false
      } catch (error) {
        console.error('操作分类失败:', error)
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

// 初始化
onMounted(() => {
  loadCategoryData()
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