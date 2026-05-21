<template>
  <div class="app-container">
    <template v-if="selectedBook">
      <Reader />
    </template>
    <template v-else>
      <div class="welcome-screen">
        <div class="welcome-header">
          <div class="logo">📖</div>
          <h1>小说阅读器</h1>
          <p>导入您的小说，开始阅读之旅</p>
          <el-button size="large" @click="importBooks">导入书籍</el-button>
        </div>
        <div class="bookshelf-wrapper">
          <BookShelf />
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useBooksStore } from '@/renderer/stores/books'
import { useSettingsStore } from '@/renderer/stores/settings'
import { useReadingStore } from '@/renderer/stores/reading'
import BookShelf from '@/renderer/components/BookShelf.vue'
import Reader from '@/renderer/components/Reader.vue'

const booksStore = useBooksStore()
const settingsStore = useSettingsStore()
const readingStore = useReadingStore()

const selectedBook = computed(() => booksStore.selectedBook)

async function importBooks(): Promise<void> {
  const paths = await window.api.selectFiles(['.txt', '.epub', '.mobi'])
  for (const path of paths) {
    await booksStore.addBook(path)
  }
}

onMounted(async () => {
  console.log('App mounted, loading data...')
  
  await Promise.all([
    booksStore.loadBooks(),
    settingsStore.loadSettings(),
    readingStore.loadReadingData()
  ])
  
  console.log('Data loaded successfully. Books count:', booksStore.books.length)
})
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #app {
  height: 100%;
  overflow: hidden;
}

body {
  background: #242424;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
}

.app-container {
  height: 100%;
}

.welcome-screen {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #242424;
}

.welcome-header {
  text-align: center;
  padding: 40px 20px 16px;
  background: #2d2d30;
  border-bottom: 1px solid #3c3c3c;
}

.logo {
  font-size: 48px;
}

.welcome-screen h1 {
  margin: 12px 0 6px 0;
  font-size: 24px;
  color: #a9b7c6;
  font-weight: 600;
}

.welcome-screen p {
  color: #808080;
  font-size: 13px;
}

.welcome-screen .el-button {
  margin-top: 12px;
  background: #007acc;
  border: none;
  color: white;
  padding: 8px 24px;
  font-size: 13px;
}

.welcome-screen .el-button:hover {
  background: #0066b3;
}

.welcome-screen > .bookshelf-wrapper {
  flex: 1;
  overflow: hidden;
}
</style>
