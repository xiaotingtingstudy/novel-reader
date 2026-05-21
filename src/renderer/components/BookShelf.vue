<template>
  <div class="bookshelf">
    <div class="header">
      <h2>我的书架</h2>
      <div class="actions">
        <el-button size="small" @click="importBooks">导入书籍</el-button>
      </div>
    </div>
    
    <div class="search-bar">
      <el-input 
        v-model="searchQuery" 
        placeholder="搜索书籍..." 
        size="small"
      />
    </div>

    <div class="book-list">
      <div 
        v-for="book in filteredBooks" 
        :key="book.id"
        class="book-card"
        :class="{ active: book.id === selectedBookId }"
        @click="selectBook(book.id)"
      >
        <div class="book-cover">
          <el-icon v-if="!book.cover" class="cover-placeholder">📖</el-icon>
          <img v-else :src="book.cover" :alt="book.title" />
        </div>
        <div class="book-info">
          <h3 class="book-title">{{ book.title }}</h3>
          <p class="book-author">{{ book.author }}</p>
          <div class="book-meta">
            <span class="format-tag">{{ book.format.toUpperCase() }}</span>
            <span>{{ formatFileSize(book.size) }}</span>
          </div>
          <div v-if="book.progress > 0" class="progress-bar">
            <div class="progress-fill" :style="{ width: book.progress + '%' }"></div>
          </div>
        </div>
        <div class="book-actions">
          <el-button size="mini" @click.stop="removeBook(book.id)">删除</el-button>
        </div>
      </div>
    </div>

    <div v-if="filteredBooks.length === 0" class="empty-state">
      <el-icon size="48" class="empty-icon">📚</el-icon>
      <p>暂无书籍</p>
      <el-button @click="importBooks">点击导入</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useBooksStore } from '@/renderer/stores/books'
import { formatFileSize } from '@/common/utils'

const store = useBooksStore()
const searchQuery = ref('')

const filteredBooks = computed(() => {
  if (!searchQuery.value) return store.books
  const query = searchQuery.value.toLowerCase()
  return store.books.filter(
    b => b.title.toLowerCase().includes(query) || b.author.toLowerCase().includes(query)
  )
})

const selectedBookId = computed(() => store.selectedBookId)

async function importBooks(): Promise<void> {
  const paths = await window.api.selectFiles(['.txt', '.epub', '.mobi'])
  for (const path of paths) {
    await store.addBook(path)
  }
}

function selectBook(bookId: string): void {
  store.selectBook(bookId)
}

async function removeBook(bookId: string): Promise<void> {
  await store.removeBook(bookId)
}
</script>

<style scoped>
.bookshelf {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #252526;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #3c3c3c;
  background: #2d2d30;
}

.header h2 {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #a9b7c6;
}

.header .el-button {
  background: #3c3c3c;
  border: none;
  color: #a9b7c6;
  border-radius: 4px;
  padding: 4px 12px;
  font-size: 12px;
  transition: background-color 0.2s;
}

.header .el-button:hover {
  background: #4a4a4a;
}

.search-bar {
  padding: 8px 12px;
  border-bottom: 1px solid #3c3c3c;
}

.search-bar .el-input__wrapper {
  background: #1e1e1e;
  border: 1px solid #3c3c3c;
  border-radius: 4px;
}

.search-bar .el-input__inner {
  background: transparent;
  border: none;
  color: #a9b7c6;
  font-size: 12px;
}

.book-list {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
}

.book-list::-webkit-scrollbar {
  width: 8px;
}

.book-list::-webkit-scrollbar-track {
  background: #252526;
}

.book-list::-webkit-scrollbar-thumb {
  background: #4a4a4a;
  border-radius: 4px;
}

.book-card {
  display: flex;
  align-items: center;
  padding: 10px;
  margin-bottom: 8px;
  background: #2d2d30;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
  border: 2px solid transparent;
}

.book-card:hover {
  background: #3c3c3c;
}

.book-card.active {
  border-color: #007acc;
  background: #2d2d30;
}

.book-cover {
  width: 50px;
  height: 70px;
  border-radius: 4px;
  background: #3c3c3c;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 10px;
  overflow: hidden;
}

.cover-placeholder {
  font-size: 28px;
}

.book-info {
  flex: 1;
  min-width: 0;
}

.book-title {
  margin: 0 0 4px 0;
  font-size: 13px;
  font-weight: 500;
  color: #a9b7c6;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.book-author {
  margin: 0 0 6px 0;
  font-size: 11px;
  color: #808080;
}

.book-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 10px;
  color: #6a6a6a;
}

.format-tag {
  padding: 2px 6px;
  background: #3c3c3c;
  border-radius: 3px;
  color: #a9b7c6;
}

.progress-bar {
  height: 3px;
  background: #3c3c3c;
  border-radius: 2px;
  margin-top: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: #007acc;
  border-radius: 2px;
  transition: width 0.3s;
}

.book-actions {
  margin-left: 10px;
  opacity: 0;
  transition: opacity 0.2s;
}

.book-card:hover .book-actions {
  opacity: 1;
}

.book-actions .el-button {
  background: #3c3c3c;
  border: none;
  color: #808080;
  padding: 2px 8px;
  font-size: 11px;
}

.book-actions .el-button:hover {
  background: #4a4a4a;
  color: #a9b7c6;
}

.empty-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #808080;
}

.empty-icon {
  margin-bottom: 16px;
}

.empty-state .el-button {
  margin-top: 12px;
  background: #007acc;
  border: none;
  color: white;
}

.empty-state .el-button:hover {
  background: #0066b3;
}
</style>
