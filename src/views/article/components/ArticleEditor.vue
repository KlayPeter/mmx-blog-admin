<template>
  <div class="article-editor">
    <MdEditor v-model="articleForm.content" @onChange="handleContentChange" @onHtmlChanged="handleHtmlChange"
      :style="{ height: 'calc(100vh - 280px)' }" :disabled="loading" :theme="'light'" :preview-theme="'github'"
      :code-theme="'github'" :language="'zh-CN'" :preview="true" :show-code-row-number="true" :auto-detect-code="true"
      :code-style-reverse="true" :preview-style="'normal'" />

    <div class="editor-tips">
      <p>编辑提示：</p>
      <ul>
        <li>使用Markdown语法编写文章</li>
        <li>标题使用#号开头，例如：# 一级标题</li>
        <li>图片使用！[图片描述](图片链接)</li>
        <li>链接使用[链接文字](链接地址)</li>
        <li>代码块使用```语言名 代码内容 ```</li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
// @ts-ignore
import { ref, watch } from 'vue';
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';
import type { ArticleForm } from '../utils';
import { editorProps } from '../utils';

const props = defineProps<{
  modelValue: ArticleForm;
  loading?: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: ArticleForm): void;
  (e: 'html-change', html: string): void;
}>();

const articleForm = ref<ArticleForm>({ ...props.modelValue });

watch(
  () => props.modelValue,
  (newVal) => {
    articleForm.value = { ...newVal };
  },
  { deep: true }
);

// 监听表单变化，向上传递更新
watch(
  articleForm,
  (newVal) => {
    emit('update:modelValue', { ...newVal });
  },
  { deep: true }
);

// 处理内容变化
const handleContentChange = (content: string) => {
  articleForm.value.content = content;
};

// 处理HTML变化
const handleHtmlChange = (html: string) => {
  articleForm.value.htmlContent = html;
  emit('html-change', html);
};
</script>


<style scoped>
.article-editor {
  width: 100%;
}

.editor-tips {
  margin-top: 10px;
  padding: 10px;
  background-color: #f5f7fa;
  border-radius: 4px;
  font-size: 14px;
  color: #5e6d82;
}

.editor-tips ul {
  padding-left: 20px;
  margin: 5px 0;
}

.editor-tips li {
  line-height: 1.8;
}
</style>