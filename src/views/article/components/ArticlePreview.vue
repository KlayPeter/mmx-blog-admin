<template>
  <el-dialog :model-value="visible" @update:model-value="(val) => emit('update:visible', val)" title="文章预览"
    width="800px" class="article-preview-dialog">
    <div v-loading="loading">
      <div class="article-preview-header">
        <h1 class="preview-title">{{ data.title }}</h1>
        <div class="preview-meta">
          <span class="preview-author">
            <el-icon>
              <User />
            </el-icon>
            {{ data.author }}
          </span>
          <span class="preview-date">
            <el-icon>
              <Calendar />
            </el-icon>
            {{ formatDate(data.date) }}
          </span>
          <span class="preview-category" v-if="data.categoryId">
            <el-icon>
              <Collection />
            </el-icon>
            <el-tag size="small" :color="getCategoryInfo(data.categoryId).color" effect="dark">
              {{ getCategoryInfo(data.categoryId).name }}
            </el-tag>
          </span>
        </div>
        <div class="preview-tags" v-if="data.tagId">
          <el-icon>dd
            <PriceTag />
          </el-icon>d
          <el-tag v-for="tag in getTagsInfo(data.tagId)" :key="tag?.id" :color="tag?.color" effect="dark" size="small"
            class="preview-tag">
            {{ tag?.name }}
          </el-tag>
        </div>
      </div>
      <div class="preview-summary" v-if="data.summary">
        <div class="summary-title">摘要</div>
        <div class="summary-content">{{ data.summary }}</div>
      </div>
      <div class="article-preview-content markdown-body" v-html="data.htmlContent"></div>
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, defineProps, defineEmits, watch } from 'vue';
import { User, Calendar, Collection, PriceTag } from '@element-plus/icons-vue';
import 'md-editor-v3/lib/style.css';

interface PreviewData {
  id: number;
  title: string;
  content: string;
  htmlContent: string;
  categoryId: number;
  tagId: string;
  author: string;
  date: string;
  summary: string;
}

interface Category {
  id: number;
  name: string;
  color: string;
  date: string;
  num: number;
}

interface Tag {
  id: number;
  name: string;
  color: string;
  date: string;
  num: number;
}

const props = defineProps<{
  visible: boolean;
  loading: boolean;
  data: PreviewData;
  categories: Category[];
  tags: Tag[];
}>();

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void;
}>();

watch(() => props.visible, (newVal) => {
  if (!newVal) {
    emit('update:visible', false);
  }
});

// 格式化日期
const formatDate = (dateStr: string) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

// 根据ID获取分类名称和颜色
const getCategoryInfo = (categoryId: number) => {
  const category = props.categories.find(item => item.id === categoryId);
  return category ? { name: category.name, color: category.color || '#409EFF' } : { name: '', color: '#409EFF' };
};

// 解析并获取标签信息（多个标签ID以逗号分隔）
const getTagsInfo = (tagIds: string) => {
  if (!tagIds) return [];
  const ids = tagIds.split(',').map(id => parseInt(id));
  return ids.map(id => {
    const tag = props.tags.find(item => item.id === id);
    return tag ? { id: tag.id, name: tag.name, color: tag.color || '#909399' } : null;
  }).filter(Boolean);
};
</script>

<style lang="scss" scoped>
.article-preview-dialog {
  :deep(.el-dialog__body) {
    padding: 0;
  }

  .article-preview-header {
    padding: 20px;
    border-bottom: 1px solid #ebeef5;
    background-color: #f9fafc;

    .preview-title {
      font-size: 24px;
      font-weight: 600;
      color: #303133;
      margin: 0 0 15px 0;
    }

    .preview-meta {
      display: flex;
      align-items: center;
      gap: 20px;
      margin-bottom: 10px;
      color: #606266;
      font-size: 14px;

      .el-icon {
        margin-right: 5px;
      }
    }

    .preview-tags {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;

      .el-icon {
        margin-right: 5px;
        color: #606266;
      }

      .preview-tag {
        margin-right: 5px;
      }
    }
  }

  .preview-summary {
    padding: 15px 20px;
    background-color: #f0f9ff;
    border-bottom: 1px solid #ebeef5;

    .summary-title {
      font-weight: 600;
      color: #1890ff;
      margin-bottom: 5px;
      font-size: 16px;
    }

    .summary-content {
      color: #606266;
      font-size: 14px;
      line-height: 1.5;
    }
  }

  .article-preview-content {
    padding: 20px;
    min-height: 300px;
    max-height: 60vh;
    overflow-y: auto;
    text-align: left;

    // Markdown样式
    &.markdown-body {
      font-family: -apple-system, BlinkMacSystemFont, Segoe UI, Helvetica, Arial, sans-serif;
      font-size: 16px;
      line-height: 1.6;
      color: #24292e;

      h1,
      h2,
      h3,
      h4,
      h5,
      h6 {
        margin-top: 24px;
        margin-bottom: 16px;
        font-weight: 600;
        line-height: 1.25;
        text-align: left;
      }

      h1 {
        font-size: 2em;
        border-bottom: 1px solid #eaecef;
        padding-bottom: 0.3em;
      }

      h2 {
        font-size: 1.5em;
        border-bottom: 1px solid #eaecef;
        padding-bottom: 0.3em;
      }

      strong {
        font-weight: 600;
      }

      img {
        max-width: 100%;
        box-sizing: border-box;
      }

      code {
        padding: 0.2em 0.4em;
        margin: 0;
        font-size: 85%;
        background-color: rgba(27, 31, 35, 0.05);
        border-radius: 3px;
        font-family: SFMono-Regular, Consolas, Liberation Mono, Menlo, monospace;
      }

      pre {
        padding: 16px;
        overflow: auto;
        font-size: 85%;
        line-height: 1.45;
        background-color: #f6f8fa;
        border-radius: 3px;
        text-align: left;

        code {
          padding: 0;
          margin: 0;
          background-color: transparent;
          border-radius: 0;
        }
      }

      blockquote {
        padding: 0 1em;
        color: #6a737d;
        border-left: 0.25em solid #dfe2e5;
        margin: 0 0 16px 0;
      }

      hr {
        height: 0.25em;
        padding: 0;
        margin: 24px 0;
        background-color: #e1e4e8;
        border: 0;
      }

      table {
        border-spacing: 0;
        border-collapse: collapse;
        width: 100%;
        overflow: auto;
        margin-bottom: 16px;

        th,
        td {
          padding: 6px 13px;
          border: 1px solid #dfe2e5;
        }

        tr {
          background-color: #fff;
          border-top: 1px solid #c6cbd1;

          &:nth-child(2n) {
            background-color: #f6f8fa;
          }
        }

        th {
          font-weight: 600;
        }
      }

      ul,
      ol {
        padding-left: 2em;
        margin-bottom: 16px;
      }

      p {
        text-align: left;
        margin-bottom: 16px;
      }
    }
  }
}
</style>