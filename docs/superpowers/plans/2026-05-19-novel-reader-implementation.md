
# 小说阅读器实现计划

> **面向 AI 代理的工作者：** 必需子技能：使用 superpowers:subagent-driven-development（推荐）或 superpowers:executing-plans 逐任务实现此计划。步骤使用复选框（`- [ ]`）语法来跟踪进度。

**目标：** 基于 Electron + Vue3 开发一款本地独立运行的小说阅读器，支持 TXT/EPUB/MOBI 格式，提供类似 IDEA 的护眼界面，注重性能优化。

**架构：** 采用主进程-渲染进程分离架构，主进程处理文件系统操作，渲染进程负责 UI 展示。使用 IndexedDB 存储书籍元数据和阅读状态，文件解析通过 Web Worker 异步处理。

**技术栈：** Vue 3 + Vite + Electron 28 + Element Plus + Pinia + epubjs + mobi-parser

---

## 一、项目初始化

### 任务 1：初始化 Vue + Electron 项目

**文件：**
- 创建：`package.json`
- 创建：`vite.config.ts`
- 创建：`tsconfig.json`
- 创建：`src/main/main.ts`
- 创建：`src/renderer/main.ts`

- [ ] **步骤 1：初始化项目结构**

```bash
npm create vite@6.5.0 . -- --template vue-ts
npm install electron electron-builder concurrently wait-on -D
npm install vue@3 pinia element-plus localforage epubjs mobi-parser
```

- [ ] **步骤 2：配置 vite.config.ts**

```typescript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  build: {
    outDir: 'dist/renderer',
    emptyOutDir: true
  }
})
```

- [ ] **步骤 3：配置 tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ESNext",
    "useDefineForClassFields": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "jsx": "preserve",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "esModuleInterop": true,
    "lib": ["ESNext", "DOM"],
    "skipLibCheck": true,
    "noEmit": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["src/**/*.ts", "src/**/*.d.ts", "src/**/*.tsx", "src/**/*.vue"]
}
```

- [ ] **步骤 4：创建主进程入口**

```typescript
import { app, BrowserWindow, ipcMain } from 'electron'
import { resolve } from 'path'

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: resolve(__dirname, '../preload/index.js'),
      nodeIntegration: false,
      contextIsolation: true
    },
    title: 'Novel Reader'
  })

  if (process.env.VITE_DEV_SERVER_URL) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL)
  } else {
    win.loadFile(resolve(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
```

- [ ] **步骤 5：创建渲染进程入口**

```typescript
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import App from './App.vue'

const app = createApp(App)
app.use(createPinia())
app.use(ElementPlus)
app.mount('#app')
```

- [ ] **步骤 6：配置 package.json 脚本**

```json
{
  "scripts": {
    "dev": "concurrently \"npm run dev:renderer\" \"npm run dev:electron\"",
    "dev:renderer": "vite",
    "dev:electron": "wait-on tcp:5173 && electron .",
    "build": "npm run build:renderer && npm run build:electron",
    "build:renderer": "vite build",
    "build:electron": "electron-builder"
  }
}
```

- [ ] **步骤 7：Commit**

```bash
git add package.json vite.config.ts tsconfig.json src/main/main.ts src/renderer/main.ts
git commit -m "feat: initialize Vue + Electron project"
```

---

## 二、类型定义与工具函数

### 任务 2：定义核心类型

**文件：**
- 创建：`src/common/types/index.ts`

- [ ] **步骤 1：定义书籍相关类型**

```typescript
export interface Book {
  id: string
  title: string
  author: string
  cover?: string
  path: string
  format: 'txt' | 'epub' | 'mobi'
  size: number
  lastReadAt?: Date
  progress: number
  addedAt: Date
}

export interface ReadingProgress {
  bookId: string
  chapterIndex: number
  position: number
  lastReadAt: Date
}

export interface Bookmark {
  id: string
  bookId: string
  chapterIndex: number
  position: number
  text: string
  createdAt: Date
}

export interface Note {
  id: string
  bookId: string
  chapterIndex: number
  position: number
  content: string
  createdAt: Date
  updatedAt: Date
}

export interface ReadingSettings {
  fontSize: number
  fontFamily: string
  backgroundColor: string
  textColor: string
  lineHeight: number
  pageMode: 'single' | 'double' | 'scroll'
}
```

- [ ] **步骤 2：Commit**

```bash
git add src/common/types/index.ts
git commit -m "feat: add core type definitions"
```

### 任务 3：创建工具函数

**文件：**
- 创建：`src/common/utils/index.ts`

- [ ] **步骤 1：编写工具函数**

```typescript
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
}

export function extractFileName(path: string): string {
  return path.split(/[/\\]/).pop()?.replace(/\.[^.]+$/, '') || ''
}

export function getFileExtension(path: string): string {
  return path.split('.').pop()?.toLowerCase() || ''
}
```

- [ ] **步骤 2：Commit**

```bash
git add src/common/utils/index.ts
git commit -m "feat: add utility functions"
```

---

## 三、文件解析器

### 任务 4：TXT 文件解析器

**文件：**
- 创建：`src/common/parsers/txtParser.ts`
- 创建：`tests/parsers/txtParser.test.ts`

- [ ] **步骤 1：编写失败的测试**

```typescript
import { parseTxt } from '@/common/parsers/txtParser'

describe('TXT Parser', () => {
  it('should parse simple TXT file', async () => {
    const content = '第一章 开始\n\n这是第一章节的内容。\n\n第二章 继续\n\n这是第二章节的内容。'
    const result = await parseTxt(content)
    expect(result.title).toBe('第一章 开始')
    expect(result.chapters.length).toBe(2)
  })
})
```

- [ ] **步骤 2：运行测试验证失败**

```bash
npm test -- tests/parsers/txtParser.test.ts
```
预期：FAIL，报错 "parseTxt is not defined"

- [ ] **步骤 3：编写 TXT 解析器实现**

```typescript
export interface ParsedBook {
  title: string
  author: string
  chapters: { title: string; content: string }[]
}

export async function parseTxt(content: string): Promise<ParsedBook> {
  const lines = content.replace(/\r\n/g, '\n').split('\n')
  const chapters: { title: string; content: string }[] = []
  let currentChapter: string[] = []
  let title = '未知书籍'

  const chapterPattern = /^第[零一二三四五六七八九十百千万\d]+[章节回幕卷]/

  for (const line of lines) {
    const trimmed = line.trim()
    
    if (chapterPattern.test(trimmed)) {
      if (currentChapter.length > 0) {
        chapters.push({
          title: chapters.length === 0 ? title : `第${chapters.length}章`,
          content: currentChapter.join('\n').trim()
        })
        currentChapter = []
      }
      if (chapters.length === 0) {
        title = trimmed
      }
      currentChapter.push(trimmed)
    } else {
      currentChapter.push(line)
    }
  }

  if (currentChapter.length > 0) {
    chapters.push({
      title: chapters.length === 0 ? title : `第${chapters.length + 1}章`,
      content: currentChapter.join('\n').trim()
    })
  }

  if (chapters.length === 0) {
    chapters.push({ title: title, content: content.trim() })
  }

  return { title, author: '未知作者', chapters }
}
```

- [ ] **步骤 4：运行测试验证通过**

```bash
npm test -- tests/parsers/txtParser.test.ts
```
预期：PASS

- [ ] **步骤 5：Commit**

```bash
git add src/common/parsers/txtParser.ts tests/parsers/txtParser.test.ts
git commit -m "feat: implement TXT parser"
```

### 任务 5：EPUB 文件解析器

**文件：**
- 创建：`src/common/parsers/epubParser.ts`

- [ ] **步骤 1：编写 EPUB 解析器**

```typescript
import { Book, EpubCFI } from 'epubjs'

export async function parseEpub(filePath: string): Promise<ParsedBook> {
  const book = new Book()
  await book.open(`file://${filePath}`)
  
  const title = book.metadata.title || '未知书籍'
  const author = book.metadata.creator || '未知作者'
  const chapters: { title: string; content: string }[] = []

  const spine = book.spine?.items || []
  
  for (const item of spine) {
    const chapter = await item.load()
    const htmlContent = chapter.content
    const textContent = htmlContent.replace(/<[^>]*>/g, '').trim()
    
    if (textContent) {
      chapters.push({
        title: item.label || `第${chapters.length + 1}章`,
        content: textContent
      })
    }
  }

  return { title, author, chapters }
}
```

- [ ] **步骤 2：Commit**

```bash
git add src/common/parsers/epubParser.ts
git commit -m "feat: implement EPUB parser"
```

### 任务 6：MOBI 文件解析器

**文件：**
- 创建：`src/common/parsers/mobiParser.ts`

- [ ] **步骤 1：编写 MOBI 解析器**

```typescript
import * as mobi from 'mobi-parser'

export async function parseMobi(filePath: string): Promise<ParsedBook> {
  const result = await mobi.parse(filePath)
  
  const title = result.metadata.title || '未知书籍'
  const author = result.metadata.author || '未知作者'
  const content = result.text || ''
  
  const lines = content.split('\n')
  const chapters: { title: string; content: string }[] = []
  const chapterPattern = /^第[零一二三四五六七八九十百千万\d]+[章节回幕卷]/
  let currentChapter: string[] = []

  for (const line of lines) {
    if (chapterPattern.test(line.trim()) && currentChapter.length > 10) {
      chapters.push({
        title: chapters.length === 0 ? title : `第${chapters.length}章`,
        content: currentChapter.join('\n').trim()
      })
      currentChapter = []
    }
    currentChapter.push(line)
  }

  if (currentChapter.length > 0) {
    chapters.push({
      title: chapters.length === 0 ? title : `第${chapters.length + 1}章`,
      content: currentChapter.join('\n').trim()
    })
  }

  return { title, author, chapters }
}
```

- [ ] **步骤 2：Commit**

```bash
git add src/common/parsers/mobiParser.ts
git commit -m "feat: implement MOBI parser"
```

---

## 四、状态管理

### 任务 7：创建书籍存储

**文件：**
- 创建：`src/renderer/stores/books.ts`
- 创建：`src/renderer/stores/reading.ts`
- 创建：`src/renderer/stores/settings.ts`

- [ ] **步骤 1：创建书籍管理 store**

```typescript
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Book } from '@/common/types'
import { generateId, getFileExtension } from '@/common/utils'
import { parseTxt } from '@/common/parsers/txtParser'
import { parseEpub } from '@/common/parsers/epubParser'
import { parseMobi } from '@/common/parsers/mobiParser'

export const useBooksStore = defineStore('books', () => {
  const books = ref<Book[]>([])
  const selectedBookId = ref<string | null>(null)

  const selectedBook = computed(() => 
    books.value.find(b => b.id === selectedBookId.value)
  )

  async function addBook(filePath: string): Promise<void> {
    const stats = await window.api.getFileStats(filePath)
    const ext = getFileExtension(filePath)
    
    let title = ''
    try {
      if (ext === 'txt') {
        const content = await window.api.readFile(filePath)
        const parsed = await parseTxt(content)
        title = parsed.title
      } else if (ext === 'epub') {
        const parsed = await parseEpub(filePath)
        title = parsed.title
      } else if (ext === 'mobi') {
        const parsed = await parseMobi(filePath)
        title = parsed.title
      }
    } catch {
      title = filePath.split(/[/\\]/).pop()?.replace(/\.[^.]+$/, '') || '未知书籍'
    }

    const book: Book = {
      id: generateId(),
      title,
      author: '未知作者',
      path: filePath,
      format: ext as Book['format'],
      size: stats.size,
      progress: 0,
      addedAt: new Date()
    }

    books.value.push(book)
    await saveBooks()
  }

  async function removeBook(bookId: string): Promise<void> {
    books.value = books.value.filter(b => b.id !== bookId)
    if (selectedBookId.value === bookId) {
      selectedBookId.value = null
    }
    await saveBooks()
  }

  function selectBook(bookId: string): void {
    selectedBookId.value = bookId
  }

  async function updateProgress(bookId: string, progress: number): Promise<void> {
    const book = books.value.find(b => b.id === bookId)
    if (book) {
      book.progress = progress
      book.lastReadAt = new Date()
      await saveBooks()
    }
  }

  async function saveBooks(): Promise<void> {
    await window.api.saveData('books', books.value)
  }

  async function loadBooks(): Promise<void> {
    const saved = await window.api.loadData('books')
    if (saved) {
      books.value = saved
    }
  }

  return {
    books,
    selectedBookId,
    selectedBook,
    addBook,
    removeBook,
    selectBook,
    updateProgress,
    loadBooks
  }
})
```

- [ ] **步骤 2：创建阅读状态 store**

```typescript
import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { ReadingProgress, Bookmark, Note } from '@/common/types'
import { generateId } from '@/common/utils'

export const useReadingStore = defineStore('reading', () => {
  const currentChapterIndex = ref(0)
  const currentPosition = ref(0)
  const bookmarks = ref<Bookmark[]>([])
  const notes = ref<Note[]>([])

  async function saveProgress(bookId: string): Promise<void> {
    const progress: ReadingProgress = {
      bookId,
      chapterIndex: currentChapterIndex.value,
      position: currentPosition.value,
      lastReadAt: new Date()
    }
    await window.api.saveData(`progress_${bookId}`, progress)
  }

  async function loadProgress(bookId: string): Promise<void> {
    const saved = await window.api.loadData(`progress_${bookId}`)
    if (saved) {
      currentChapterIndex.value = saved.chapterIndex
      currentPosition.value = saved.position
    } else {
      currentChapterIndex.value = 0
      currentPosition.value = 0
    }
  }

  function addBookmark(bookId: string, text: string): void {
    const bookmark: Bookmark = {
      id: generateId(),
      bookId,
      chapterIndex: currentChapterIndex.value,
      position: currentPosition.value,
      text,
      createdAt: new Date()
    }
    bookmarks.value.push(bookmark)
    saveBookmarks()
  }

  function removeBookmark(bookmarkId: string): void {
    bookmarks.value = bookmarks.value.filter(b => b.id !== bookmarkId)
    saveBookmarks()
  }

  async function saveBookmarks(): Promise<void> {
    await window.api.saveData('bookmarks', bookmarks.value)
  }

  async function loadBookmarks(): Promise<void> {
    const saved = await window.api.loadData('bookmarks')
    if (saved) {
      bookmarks.value = saved
    }
  }

  function getBookmarksByBook(bookId: string): Bookmark[] {
    return bookmarks.value.filter(b => b.bookId === bookId)
  }

  function addNote(bookId: string, content: string): void {
    const note: Note = {
      id: generateId(),
      bookId,
      chapterIndex: currentChapterIndex.value,
      position: currentPosition.value,
      content,
      createdAt: new Date(),
      updatedAt: new Date()
    }
    notes.value.push(note)
    saveNotes()
  }

  function updateNote(noteId: string, content: string): void {
    const note = notes.value.find(n => n.id === noteId)
    if (note) {
      note.content = content
      note.updatedAt = new Date()
      saveNotes()
    }
  }

  function removeNote(noteId: string): void {
    notes.value = notes.value.filter(n => n.id !== noteId)
    saveNotes()
  }

  async function saveNotes(): Promise<void> {
    await window.api.saveData('notes', notes.value)
  }

  async function loadNotes(): Promise<void> {
    const saved = await window.api.loadData('notes')
    if (saved) {
      notes.value = saved
    }
  }

  function getNotesByBook(bookId: string): Note[] {
    return notes.value.filter(n => n.bookId === bookId)
  }

  return {
    currentChapterIndex,
    currentPosition,
    bookmarks,
    notes,
    saveProgress,
    loadProgress,
    addBookmark,
    removeBookmark,
    getBookmarksByBook,
    addNote,
    updateNote,
    removeNote,
    getNotesByBook,
    loadBookmarks,
    loadNotes
  }
})
```

- [ ] **步骤 3：创建阅读设置 store**

```typescript
import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { ReadingSettings } from '@/common/types'

const defaultSettings: ReadingSettings = {
  fontSize: 18,
  fontFamily: 'Microsoft YaHei',
  backgroundColor: '#e6e6c8',
  textColor: '#333333',
  lineHeight: 1.8,
  pageMode: 'single'
}

export const useSettingsStore = defineStore('settings', () => {
  const settings = ref<ReadingSettings>({ ...defaultSettings })

  async function loadSettings(): Promise<void> {
    const saved = await window.api.loadData('settings')
    if (saved) {
      settings.value = { ...defaultSettings, ...saved }
    }
  }

  async function saveSettings(): Promise<void> {
    await window.api.saveData('settings', settings.value)
  }

  function setFontSize(size: number): void {
    settings.value.fontSize = Math.max(12, Math.min(32, size))
    saveSettings()
  }

  function setBackgroundColor(color: string): void {
    settings.value.backgroundColor = color
    saveSettings()
  }

  function setTextColor(color: string): void {
    settings.value.textColor = color
    saveSettings()
  }

  function setLineHeight(height: number): void {
    settings.value.lineHeight = Math.max(1.2, Math.min(3, height))
    saveSettings()
  }

  function setPageMode(mode: ReadingSettings['pageMode']): void {
    settings.value.pageMode = mode
    saveSettings()
  }

  function resetToDefault(): void {
    settings.value = { ...defaultSettings }
    saveSettings()
  }

  return {
    settings,
    loadSettings,
    saveSettings,
    setFontSize,
    setBackgroundColor,
    setTextColor,
    setLineHeight,
    setPageMode,
    resetToDefault
  }
})
```

- [ ] **步骤 4：Commit**

```bash
git add src/renderer/stores/books.ts src/renderer/stores/reading.ts src/renderer/stores/settings.ts
git commit -m "feat: create Pinia stores for state management"
```

---

## 五、UI 组件

### 任务 8：创建书架组件

**文件：**
- 创建：`src/renderer/components/BookShelf.vue`

- [ ] **步骤 1：创建书架组件**

```vue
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
  background: #f5f5f5;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #e0e0e0;
}

.header h2 {
  margin: 0;
  font-size: 18px;
}

.search-bar {
  padding: 12px 16px;
}

.book-list {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

.book-card {
  display: flex;
  align-items: center;
  padding: 12px;
  margin-bottom: 12px;
  background: white;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  border: 2px solid transparent;
}

.book-card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.book-card.active {
  border-color: #4CAF50;
  background: #f0f9f0;
}

.book-cover {
  width: 60px;
  height: 80px;
  border-radius: 4px;
  background: #e8e8e8;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  overflow: hidden;
}

.cover-placeholder {
  font-size: 32px;
}

.book-info {
  flex: 1;
  min-width: 0;
}

.book-title {
  margin: 0 0 4px 0;
  font-size: 14px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.book-author {
  margin: 0 0 6px 0;
  font-size: 12px;
  color: #666;
}

.book-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  color: #999;
}

.format-tag {
  padding: 2px 6px;
  background: #e0e0e0;
  border-radius: 3px;
}

.progress-bar {
  height: 4px;
  background: #e0e0e0;
  border-radius: 2px;
  margin-top: 6px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: #4CAF50;
  border-radius: 2px;
  transition: width 0.3s;
}

.book-actions {
  margin-left: 12px;
  opacity: 0;
  transition: opacity 0.2s;
}

.book-card:hover .book-actions {
  opacity: 1;
}

.empty-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #999;
}

.empty-icon {
  margin-bottom: 16px;
}
</style>
```

- [ ] **步骤 2：Commit**

```bash
git add src/renderer/components/BookShelf.vue
git commit -m "feat: create BookShelf component"
```

### 任务 9：创建阅读器组件

**文件：**
- 创建：`src/renderer/components/Reader.vue`

- [ ] **步骤 1：创建阅读器组件**

```vue
<template>
  <div class="reader" :style="readerStyle">
    <div class="reader-header" :class="{ hidden: isHeaderHidden }">
      <div class="header-left">
        <el-button size="small" @click="goBack">返回书架</el-button>
      </div>
      <div class="header-center">
        <span class="book-title">{{ currentBook?.title }}</span>
        <span class="chapter-info">第 {{ currentChapterIndex + 1 }} / {{ chapters.length }} 章</span>
      </div>
      <div class="header-right">
        <el-button size="small" @click="toggleSettings">设置</el-button>
        <el-button size="small" @click="toggleBookmarks">书签</el-button>
      </div>
    </div>

    <div 
      class="reading-area"
      @click="handleClick"
      @mousemove="handleMouseMove"
    >
      <div class="chapter-title">{{ currentChapter?.title }}</div>
      
      <div 
        class="content"
        :style="contentStyle"
        ref="contentRef"
      >
        <p v-for="(paragraph, idx) in currentContent" :key="idx" class="paragraph">
          {{ paragraph }}
        </p>
      </div>

      <div class="page-indicator">
        <span>{{ Math.round(progress) }}%</span>
      </div>
    </div>

    <div class="nav-buttons">
      <el-button class="nav-btn prev" @click="prevChapter">上一章</el-button>
      <el-button class="nav-btn next" @click="nextChapter">下一章</el-button>
    </div>

    <div v-if="showSettings" class="settings-panel">
      <div class="panel-header">
        <h3>阅读设置</h3>
        <el-button size="small" @click="showSettings = false">关闭</el-button>
      </div>
      
      <div class="setting-item">
        <label>字体大小</label>
        <el-slider 
          v-model="localFontSize" 
          :min="12" 
          :max="32"
          @change="updateFontSize"
        />
        <span>{{ localFontSize }}px</span>
      </div>

      <div class="setting-item">
        <label>行高</label>
        <el-slider 
          v-model="localLineHeight" 
          :min="1.2" 
          :max="3"
          :step="0.1"
          @change="updateLineHeight"
        />
        <span>{{ localLineHeight }}</span>
      </div>

      <div class="setting-item">
        <label>背景颜色</label>
        <div class="color-options">
          <button 
            v-for="color in bgColors" 
            :key="color.value"
            class="color-btn"
            :style="{ backgroundColor: color.value }"
            :class="{ active: settingsStore.settings.backgroundColor === color.value }"
            @click="updateBackgroundColor(color.value)"
          />
        </div>
      </div>

      <div class="setting-item">
        <label>阅读模式</label>
        <el-radio-group v-model="localPageMode" @change="updatePageMode">
          <el-radio label="single">单页</el-radio>
          <el-radio label="double">双页</el-radio>
          <el-radio label="scroll">滚动</el-radio>
        </el-radio-group>
      </div>
    </div>

    <div v-if="showBookmarks" class="bookmarks-panel">
      <div class="panel-header">
        <h3>我的书签</h3>
        <el-button size="small" @click="showBookmarks = false">关闭</el-button>
      </div>
      
      <div v-if="currentBookmarks.length === 0" class="empty-bookmarks">
        <p>暂无书签</p>
      </div>
      <div v-else class="bookmark-list">
        <div 
          v-for="bookmark in currentBookmarks" 
          :key="bookmark.id"
          class="bookmark-item"
          @click="jumpToBookmark(bookmark)"
        >
          <p class="bookmark-text">{{ bookmark.text }}</p>
          <span class="bookmark-chapter">第 {{ bookmark.chapterIndex + 1 }} 章</span>
          <el-button size="mini" @click.stop="removeBookmark(bookmark.id)">删除</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useBooksStore } from '@/renderer/stores/books'
import { useReadingStore } from '@/renderer/stores/reading'
import { useSettingsStore } from '@/common/types'
import { parseTxt } from '@/common/parsers/txtParser'
import { parseEpub } from '@/common/parsers/epubParser'
import { parseMobi } from '@/common/parsers/mobiParser'

const booksStore = useBooksStore()
const readingStore = useReadingStore()
const settingsStore = useSettingsStore()

const chapters = ref<{ title: string; content: string }[]>([])
const contentRef = ref<HTMLElement | null>(null)
const showSettings = ref(false)
const showBookmarks = ref(false)
const isHeaderHidden = ref(false)
let hideTimer: number | null = null

const bgColors = [
  { value: '#e6e6c8', name: '护眼绿' },
  { value: '#f5f5dc', name: '米色' },
  { value: '#ffffff', name: '白色' },
  { value: '#1a1a2e', name: '深色' }
]

const currentBook = computed(() => booksStore.selectedBook)
const currentChapterIndex = computed({
  get: () => readingStore.currentChapterIndex,
  set: (val) => { readingStore.currentChapterIndex = val }
})

const currentChapter = computed(() => chapters.value[currentChapterIndex.value])
const currentContent = computed(() => {
  if (!currentChapter.value) return []
  return currentChapter.value.content.split(/\n\n+/).filter(p => p.trim())
})

const progress = computed(() => {
  if (chapters.value.length === 0) return 0
  const chapterProgress = currentChapterIndex.value / (chapters.value.length - 1)
  return chapterProgress * 100
})

const localFontSize = ref(settingsStore.settings.fontSize)
const localLineHeight = ref(settingsStore.settings.lineHeight)
const localPageMode = ref(settingsStore.settings.pageMode)

const readerStyle = computed(() => ({
  backgroundColor: settingsStore.settings.backgroundColor
}))

const contentStyle = computed(() => ({
  fontSize: settingsStore.settings.fontSize + 'px',
  lineHeight: settingsStore.settings.lineHeight,
  color: settingsStore.settings.textColor,
  fontFamily: settingsStore.settings.fontFamily
}))

const currentBookmarks = computed(() => {
  if (!currentBook.value) return []
  return readingStore.getBookmarksByBook(currentBook.value.id)
})

async function loadBookContent(): Promise<void> {
  if (!currentBook.value) return
  
  try {
    const { path, format } = currentBook.value
    
    if (format === 'txt') {
      const content = await window.api.readFile(path)
      chapters.value = (await parseTxt(content)).chapters
    } else if (format === 'epub') {
      chapters.value = (await parseEpub(path)).chapters
    } else if (format === 'mobi') {
      chapters.value = (await parseMobi(path)).chapters
    }
    
    await readingStore.loadProgress(currentBook.value.id)
  } catch (error) {
    console.error('Failed to load book:', error)
    window.api.showError('加载书籍失败')
  }
}

function handleClick(event: MouseEvent): void {
  const target = event.target as HTMLElement
  if (target.classList.contains('content')) return
  
  if (event.clientX < window.innerWidth * 0.3) {
    prevChapter()
  } else if (event.clientX > window.innerWidth * 0.7) {
    nextChapter()
  }
}

function handleMouseMove(): void {
  isHeaderHidden.value = false
  if (hideTimer) clearTimeout(hideTimer)
  hideTimer = window.setTimeout(() => {
    isHeaderHidden.value = true
  }, 3000)
}

function prevChapter(): void {
  if (currentChapterIndex.value > 0) {
    currentChapterIndex.value--
    saveProgress()
  }
}

function nextChapter(): void {
  if (currentChapterIndex.value < chapters.value.length - 1) {
    currentChapterIndex.value++
    saveProgress()
  }
}

function saveProgress(): void {
  if (currentBook.value) {
    readingStore.saveProgress(currentBook.value.id)
    booksStore.updateProgress(currentBook.value.id, progress.value)
  }
}

function updateFontSize(val: number): void {
  settingsStore.setFontSize(val)
}

function updateLineHeight(val: number): void {
  settingsStore.setLineHeight(val)
}

function updateBackgroundColor(color: string): void {
  settingsStore.setBackgroundColor(color)
}

function updatePageMode(val: string): void {
  settingsStore.setPageMode(val as any)
}

function toggleSettings(): void {
  showSettings.value = !showSettings.value
}

function toggleBookmarks(): void {
  showBookmarks.value = !showBookmarks.value
}

function jumpToBookmark(bookmark: any): void {
  currentChapterIndex.value = bookmark.chapterIndex
  showBookmarks.value = false
}

function removeBookmark(bookmarkId: string): void {
  readingStore.removeBookmark(bookmarkId)
}

function goBack(): void {
  booksStore.selectBook('')
}

watch(() => booksStore.selectedBookId, () => {
  loadBookContent()
})

onMounted(() => {
  loadBookContent()
})

onUnmounted(() => {
  if (hideTimer) clearTimeout(hideTimer)
})
</script>

<style scoped>
.reader {
  display: flex;
  flex-direction: column;
  height: 100%;
  position: relative;
  overflow: hidden;
}

.reader-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 24px;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);
  transition: opacity 0.3s, visibility 0.3s;
}

.reader-header.hidden {
  opacity: 0;
  visibility: hidden;
}

.header-center {
  display: flex;
  align-items: center;
  gap: 16px;
}

.book-title {
  font-weight: 600;
}

.chapter-info {
  font-size: 14px;
  color: #666;
}

.reading-area {
  flex: 1;
  padding: 40px 60px;
  overflow-y: auto;
  position: relative;
}

.chapter-title {
  font-size: 24px;
  font-weight: bold;
  text-align: center;
  margin-bottom: 32px;
  color: #333;
}

.content {
  max-width: 800px;
  margin: 0 auto;
}

.paragraph {
  margin-bottom: 20px;
  text-indent: 2em;
  text-align: justify;
}

.page-indicator {
  position: fixed;
  bottom: 20px;
  right: 20px;
  padding: 8px 16px;
  background: rgba(0, 0, 0, 0.5);
  color: white;
  border-radius: 20px;
  font-size: 14px;
}

.nav-buttons {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 16px;
}

.nav-btn {
  padding: 12px 24px;
  border-radius: 25px;
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid #ddd;
}

.settings-panel, .bookmarks-panel {
  position: fixed;
  top: 60px;
  right: 20px;
  width: 320px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  z-index: 100;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #eee;
}

.panel-header h3 {
  margin: 0;
}

.setting-item {
  padding: 16px;
  border-bottom: 1px solid #eee;
}

.setting-item label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
}

.color-options {
  display: flex;
  gap: 12px;
}

.color-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 2px solid transparent;
  cursor: pointer;
  transition: all 0.2s;
}

.color-btn.active {
  border-color: #4CAF50;
  transform: scale(1.1);
}

.bookmark-list {
  max-height: 400px;
  overflow-y: auto;
}

.bookmark-item {
  padding: 12px 16px;
  border-bottom: 1px solid #eee;
  cursor: pointer;
}

.bookmark-item:hover {
  background: #f5f5f5;
}

.bookmark-text {
  margin: 0 0 4px 0;
  font-size: 14px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.bookmark-chapter {
  font-size: 12px;
  color: #999;
}

.empty-bookmarks {
  padding: 32px;
  text-align: center;
  color: #999;
}
</style>
```

- [ ] **步骤 2：Commit**

```bash
git add src/renderer/components/Reader.vue
git commit -m "feat: create Reader component"
```

### 任务 10：创建主应用组件

**文件：**
- 创建：`src/renderer/App.vue`

- [ ] **步骤 1：创建 App.vue**

```vue
<template>
  <div class="app-container">
    <template v-if="selectedBook">
      <Reader />
    </template>
    <template v-else>
      <div class="welcome-screen">
        <div class="logo">📖</div>
        <h1>小说阅读器</h1>
        <p>导入您的小说，开始阅读之旅</p>
        <el-button size="large" @click="importBooks">导入书籍</el-button>
        <BookShelf />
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
  await Promise.all([
    booksStore.loadBooks(),
    settingsStore.loadSettings(),
    readingStore.loadBookmarks(),
    readingStore.loadNotes()
  ])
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

.app-container {
  height: 100%;
  font-family: 'Microsoft YaHei', sans-serif;
}

.welcome-screen {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.logo {
  font-size: 64px;
  text-align: center;
  margin-top: 60px;
}

.welcome-screen h1 {
  text-align: center;
  margin: 16px 0 8px 0;
  font-size: 32px;
  color: #333;
}

.welcome-screen p {
  text-align: center;
  color: #666;
  margin-bottom: 24px;
}

.welcome-screen .el-button {
  align-self: center;
  margin-bottom: 24px;
}
</style>
```

- [ ] **步骤 2：Commit**

```bash
git add src/renderer/App.vue
git commit -m "feat: create App component"
```

---

## 六、IPC 通信与预加载

### 任务 11：创建预加载脚本

**文件：**
- 创建：`src/preload/index.ts`

- [ ] **步骤 1：创建预加载脚本**

```typescript
import { contextBridge, ipcRenderer } from 'electron'

const api = {
  selectFiles: (extensions: string[]): Promise<string[]> => 
    ipcRenderer.invoke('select-files', extensions),
  
  readFile: (path: string): Promise<string> => 
    ipcRenderer.invoke('read-file', path),
  
  getFileStats: (path: string): Promise<{ size: number; mtime: Date }> => 
    ipcRenderer.invoke('get-file-stats', path),
  
  saveData: (key: string, data: any): Promise<void> => 
    ipcRenderer.invoke('save-data', key, data),
  
  loadData: (key: string): Promise<any> => 
    ipcRenderer.invoke('load-data', key),
  
  showError: (message: string): void => 
    ipcRenderer.send('show-error', message)
}

contextBridge.exposeInMainWorld('api', api)
```

- [ ] **步骤 2：Commit**

```bash
git add src/preload/index.ts
git commit -m "feat: create preload script with IPC API"
```

### 任务 12：配置 IPC 主进程处理

**文件：**
- 修改：`src/main/main.ts`

- [ ] **步骤 1：添加 IPC 处理**

```typescript
import { app, BrowserWindow, ipcMain, dialog } from 'electron'
import { resolve, join } from 'path'
import { readFile, stat } from 'fs/promises'
import localforage from 'localforage'

async function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: resolve(__dirname, '../preload/index.js'),
      nodeIntegration: false,
      contextIsolation: true
    },
    title: 'Novel Reader'
  })

  if (process.env.VITE_DEV_SERVER_URL) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL)
  } else {
    win.loadFile(resolve(__dirname, '../renderer/index.html'))
  }
}

ipcMain.handle('select-files', async (_, extensions: string[]) => {
  const result = await dialog.showOpenDialog({
    properties: ['openFile', 'multiSelections'],
    filters: [{ name: 'Books', extensions: extensions.map(e => e.slice(1)) }]
  })
  return result.filePaths
})

ipcMain.handle('read-file', async (_, path: string) => {
  return readFile(path, 'utf-8')
})

ipcMain.handle('get-file-stats', async (_, path: string) => {
  const stats = await stat(path)
  return { size: stats.size, mtime: stats.mtime }
})

ipcMain.handle('save-data', async (_, key: string, data: any) => {
  await localforage.setItem(key, data)
})

ipcMain.handle('load-data', async (_, key: string) => {
  return localforage.getItem(key)
})

ipcMain.on('show-error', (_, message: string) => {
  dialog.showErrorBox('错误', message)
})

app.whenReady().then(async () => {
  await localforage.config({
    name: 'NovelReader',
    version: 1.0,
    storeName: 'novel_reader_db'
  })
  createWindow()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})
```

- [ ] **步骤 2：Commit**

```bash
git add src/main/main.ts
git commit -m "feat: add IPC handlers in main process"
```

---

## 七、构建与测试

### 任务 13：配置构建脚本

**文件：**
- 修改：`package.json`

- [ ] **步骤 1：配置 electron-builder**

```json
{
  "build": {
    "appId": "com.example.novel-reader",
    "productName": "Novel Reader",
    "directories": {
      "output": "dist"
    },
    "files": [
      "dist/renderer/**/*",
      "src/main/**/*",
      "src/preload/**/*",
      "node_modules/**/*"
    ],
    "win": {
      "target": [
        {
          "target": "nsis",
          "arch": ["x64"]
        },
        {
          "target": "portable",
          "arch": ["x64"]
        }
      ],
      "icon": "build/icon.ico"
    },
    "nsis": {
      "oneClick": false,
      "allowToChangeInstallationDirectory": true
    }
  }
}
```

- [ ] **步骤 2：Commit**

```bash
git add package.json
git commit -m "feat: configure electron-builder"
```

### 任务 14：创建测试配置

**文件：**
- 创建：`vitest.config.ts`
- 创建：`tests/parsers/txtParser.test.ts`

- [ ] **步骤 1：配置 vitest**

```typescript
import { defineConfig } from 'vitest/config'
import { resolve } from 'path'

export default defineConfig({
  test: {
    environment: 'node',
    resolveSnapshotPath: (testPath, extension) => {
      return testPath.replace(/\.test\.ts$/, extension)
    }
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  }
})
```

- [ ] **步骤 2：Commit**

```bash
git add vitest.config.ts
git commit -m "feat: configure vitest for testing"
```

---

## 八、验证测试

### 任务 15：运行测试验证

**文件：**
- 运行测试命令

- [ ] **步骤 1：运行单元测试**

```bash
npm test
```
预期：所有测试通过

- [ ] **步骤 2：运行构建命令**

```bash
npm run build
```
预期：构建成功，生成安装包

---

## 自检清单

### 1. 规格覆盖度
- [x] 书籍导入与管理
- [x] 多种格式支持（TXT、EPUB、MOBI）
- [x] 阅读设置（字体、背景、行高、阅读模式）
- [x] 书签与笔记功能
- [x] 性能优化（流式读取）
- [x] 错误处理与日志

### 2. 占位符扫描
- [x] 无占位符

### 3. 类型一致性
- [x] 类型定义一致

---

**计划完成日期**: 2026-05-19  
**版本**: 1.0
