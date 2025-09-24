<template>
  <div class="image-selector">
    <!-- 搜索区域 -->
    <div class="search-bar">
      <el-input
        v-model="searchKeyword"
        placeholder="搜索图片名称"
        clearable
        @keyup.enter="searchImages"
      >
        <template #append>
          <el-button @click="searchImages">
            <el-icon><Search /></el-icon>
          </el-button>
        </template>
      </el-input>
    </div>

    <!-- 图片列表 -->
    <div class="image-grid">
      <el-empty v-if="images.length === 0" description="暂无图片"></el-empty>

      <div v-else class="images-wrapper">
        <div
          v-for="image in images"
          :key="image.id"
          class="image-item"
          :class="{ selected: selectedImage && selectedImage.id === image.id }"
          @click="selectImage(image)"
        >
          <div class="image-container">
            <img :src="image.url" :alt="image.originalName || image.filename" />
            <div
              class="image-tag"
              v-if="selectedImage && selectedImage.id === image.id"
            >
              <el-icon><Select /></el-icon>
            </div>
          </div>
          <div class="image-name">
            {{ image.originalName || image.filename }}
          </div>
        </div>
      </div>
    </div>

    <!-- 分页控件 -->
    <div class="pagination-container">
      <el-pagination
        v-model:current-page="pagination.page"
        :page-size="pagination.pageSize"
        layout="prev, pager, next"
        :total="pagination.total"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { imageApi } from '@/api/image'
import { ElMessage } from 'element-plus'

// 定义组件的props和emits
const props = defineProps<{
  initialUrl?: string
}>()

const emit = defineEmits<{
  (e: 'select', url: string): void
}>()

// 搜索相关
const searchKeyword = ref('')

// 分页参数
const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0,
})

// 图片列表
const images = ref<any[]>([])
const selectedImage = ref<any>(null)

// 初始化
onMounted(() => {
  getImageList()
})

// 获取图片列表
const getImageList = async () => {
  try {
    const response = await imageApi.getImageList({
      page: pagination.page,
      pageSize: pagination.pageSize,
      search: searchKeyword.value,
      sort: { field: 'createdAt', order: 'DESC' },
    })

    if (response.code === 200) {
      images.value = response.data.items || []
      pagination.total = response.data.total || 0

      // 如果有初始URL，找到并选中对应的图片
      if (props.initialUrl) {
        const matchedImage = images.value.find(
          (img: any) => img.url === props.initialUrl
        )
        if (matchedImage) {
          selectedImage.value = matchedImage
        }
      }
    } else {
      ElMessage.error(response.message || '获取图片列表失败')
    }
  } catch (error) {
    console.error('获取图片列表失败:', error)
    ElMessage.error('获取图片列表失败')
  }
}

// 搜索图片
const searchImages = () => {
  pagination.page = 1
  getImageList()
}

// 选择图片
const selectImage = (image: any) => {
  selectedImage.value = image
  emit('select', image.url)
}

// 页码变化处理
const handleCurrentChange = (page: number) => {
  pagination.page = page
  getImageList()
}

// 导出组件
defineExpose({
  selectImage,
  searchImages,
  getImageList,
})
</script>

<style lang="scss" scoped>
.image-selector {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 16px;

  .search-bar {
    width: 100%;
    margin-bottom: 16px;
  }

  .image-grid {
    width: 100%;
    min-height: 300px;

    .images-wrapper {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
      gap: 16px;
    }

    .image-item {
      cursor: pointer;
      border-radius: 4px;
      overflow: hidden;
      transition: all 0.3s;
      border: 2px solid transparent;

      &.selected {
        border-color: var(--el-color-primary);
      }

      &:hover {
        transform: translateY(-5px);
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
      }

      .image-container {
        position: relative;
        width: 100%;
        padding-top: 100%;
        overflow: hidden;
        background-color: #f5f7fa;

        img {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .image-tag {
          position: absolute;
          top: 5px;
          right: 5px;
          background-color: var(--el-color-primary);
          color: white;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }
      }

      .image-name {
        font-size: 12px;
        margin-top: 5px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        text-align: center;
        padding: 0 5px;
      }
    }
  }

  .pagination-container {
    margin-top: 16px;
    display: flex;
    justify-content: center;
  }
}
</style>
