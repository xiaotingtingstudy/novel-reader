<template>
  <div class="reader" :style="readerStyle">
    <div class="reader-header" :class="{ hidden: isHeaderHidden }">
      <div class="header-left">
        <el-button size="small" @click="goBack">返回书架</el-button>
        <el-button size="small" @click="toggleTableOfContents">目录</el-button>
      </div>
      <div class="header-center">
        <span class="book-title">{{ currentBook?.title }}</span>
        <span class="chapter-info">第 {{ currentChapterIndex + 1 }} / {{ chapters.length }} 章</span>
        <span class="page-info" v-if="currentPageCount > 1">
          第 {{ currentPage + 1 }} / {{ currentPageCount }} 页
        </span>
      </div>
      <div class="header-right">
        <el-button size="small" @click="toggleFullscreen" title="F11">
          {{ isFullscreen ? '退出全屏' : '全屏' }}
        </el-button>
        <el-button size="small" @click="toggleCodeMode" :class="{ 'code-mode-active': settingsStore.settings.codeMode }" title="Ctrl + Shift + C">
          {{ settingsStore.settings.codeMode ? '退出伪装' : '代码伪装' }}
        </el-button>
        <el-button size="small" @click="toggleBossMode" :class="{ 'boss-mode-active': settingsStore.isBossMode }" title="Ctrl + Shift + L">
          {{ settingsStore.isBossMode ? '退出领导模式' : '领导模式' }}
        </el-button>
        <el-button size="small" @click="toggleSettings" title="设置">设置</el-button>
        <el-button size="small" @click="toggleBookmarks" title="B">书签</el-button>
      </div>
    </div>

    <div class="reader-body">
      <div v-if="showTableOfContents" class="toc-panel">
        <div class="toc-header">
          <h3>章节目录</h3>
          <el-button size="mini" @click="showTableOfContents = false">关闭</el-button>
        </div>
        <div class="toc-search">
          <el-input
            v-model="tocSearchQuery"
            placeholder="搜索章节名称..."
            size="small"
          />
        </div>
        <div class="toc-list" ref="tocListRef">
          <div
            v-for="(chapter, index) in filteredChapters"
            :key="index"
            class="toc-item"
            :class="{ active: chapters.indexOf(chapter) === currentChapterIndex }"
            @click="jumpToChapter(chapters.indexOf(chapter))"
          >
            <span class="toc-chapter-number">{{ chapters.indexOf(chapter) + 1 }}.</span>
            <span class="toc-chapter-title">{{ chapter.title }}</span>
          </div>
        </div>
      </div>

      <div
        class="reading-area"
        :class="{ 'page-mode': pageMode !== 'scroll', 'code-mode': codeMode }"
        @click="handleClick"
        @dblclick="handleDoubleClick"
        @mousemove="handleMouseMove"
        @wheel="handleWheel"
      >
        <div v-if="codeMode" class="editor-header">
          <div class="editor-tabs">
            <div class="editor-tab active">
              <span class="tab-icon">📄</span>
              <span>{{ currentBook?.title }}.ts</span>
              <span class="tab-close">×</span>
            </div>
          </div>
          <div class="editor-status">
            <span>Ln {{ currentChapterIndex + 1 }}, Col {{ currentPage + 1 }}</span>
            <span>TypeScript</span>
            <span>UTF-8</span>
            <span>LF</span>
          </div>
        </div>
        
        <div class="chapter-title" :class="{ 'code-title': codeMode }">{{ currentChapter?.title }}</div>
        
        <div
          v-if="pageMode === 'scroll'"
          class="content scroll-mode"
          :class="{ 'code-content': codeMode }"
          :style="contentStyle"
        >
          <div v-if="codeMode" class="code-wrapper">
            <div class="line-numbers">
              <span v-for="num in generateLineNumbers(currentContent.length)" :key="num" class="line-number">{{ num }}</span>
            </div>
            <div class="code-text">
              <p v-for="(paragraph, idx) in currentContent" :key="idx" class="paragraph" v-html="highlightCode(paragraph)"></p>
            </div>
          </div>
          <template v-else>
            <p v-for="(paragraph, idx) in currentContent" :key="idx" class="paragraph">
              {{ paragraph }}
            </p>
          </template>
        </div>
        
        <div
          v-else
          class="content page-mode"
          :class="{ 'code-content': codeMode }"
          :style="contentStyle"
          ref="contentRef"
        >
          <div class="pages-container" :style="{ transform: `translateX(-${currentPage * 100}%)` }">
            <div
              v-for="(page, pageIndex) in paginatedContent"
              :key="pageIndex"
              class="page"
            >
              <div v-if="codeMode" class="code-wrapper">
                <div class="line-numbers">
                  <span v-for="num in generateLineNumbers(page.length)" :key="num" class="line-number">{{ num }}</span>
                </div>
                <div class="code-text">
                  <p v-for="(paragraph, paraIndex) in page" :key="paraIndex" class="paragraph" v-html="highlightCode(paragraph)"></p>
                </div>
              </div>
              <template v-else>
                <p v-for="(paragraph, paraIndex) in page" :key="paraIndex" class="paragraph">
                  {{ paragraph }}
                </p>
              </template>
            </div>
          </div>
        </div>

        <div class="page-indicator">
          <span>{{ Math.round(totalProgress) }}%</span>
        </div>

        <div class="page-nav-hint" v-if="!codeMode">
          <span class="hint-left">← 点击左侧翻上一页</span>
          <span class="hint-right">点击右侧翻下一页 →</span>
        </div>
      </div>
    </div>

    <div class="nav-buttons">
      <el-button class="nav-btn prev" @click="prevChapter">上一章</el-button>
      <el-button v-if="pageMode !== 'scroll'" class="nav-btn" @click="prevPage">← 上一页</el-button>
      <el-button v-if="pageMode !== 'scroll'" class="nav-btn" @click="nextPage">下一页 →</el-button>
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
          <el-radio label="scroll">滚动</el-radio>
          <el-radio label="single">单页</el-radio>
          <el-radio label="double">双页</el-radio>
        </el-radio-group>
      </div>

      <div class="setting-item">
        <label>主题</label>
        <el-select v-model="localTheme" @change="updateTheme" size="small">
          <el-option v-for="theme in settingsStore.themes" :key="theme.id" :label="theme.name" :value="theme.id" />
        </el-select>
      </div>

      <div class="setting-item">
        <label>代码伪装模式</label>
        <el-switch v-model="localCodeMode" @change="updateCodeMode" />
        <span class="code-mode-tip">（适合上班摸鱼）</span>
      </div>
    </div>

    <div v-if="showBookmarks" class="bookmarks-panel">
      <div class="panel-header">
        <h3>我的书签</h3>
        <el-button size="small" @click="showBookmarks = false">关闭</el-button>
      </div>
      
      <div class="bookmark-tips">
        <span class="tip-icon">💡</span>
        <span>按 <kbd>B</kbd> 键快速添加书签</span>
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

    <BossMode v-if="settingsStore.isBossMode" @exit="toggleBossMode" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { useBooksStore } from '@/renderer/stores/books'
import { useReadingStore } from '@/renderer/stores/reading'
import { useSettingsStore } from '@/renderer/stores/settings'
import { parseTxt } from '@/common/parsers/txtParser'
import { parseEpub } from '@/common/parsers/epubParser'
import { parseMobi } from '@/common/parsers/mobiParser'
import BossMode from './BossMode/index.vue'

const booksStore = useBooksStore()
const readingStore = useReadingStore()
const settingsStore = useSettingsStore()

const chapters = ref<{ title: string; content: string }[]>([])
const contentRef = ref<HTMLElement | null>(null)
const tocListRef = ref<HTMLElement | null>(null)
const showSettings = ref(false)
const showBookmarks = ref(false)
const showTableOfContents = ref(false)
const isHeaderHidden = ref(false)
const currentPage = ref(0)
const linesPerPage = ref(20)
const tocSearchQuery = ref('')
const isFullscreen = ref(false)
let hideTimer: number | null = null

const bgColors = [
  { value: '#C7EDCC', name: '经典豆沙绿' },
  { value: '#F5F0E6', name: '米黄/羊皮纸' },
  { value: '#F8F4EA', name: '暖白' },
  { value: '#E0E0D8', name: '浅灰绿' },
  { value: '#F0F8F0', name: '夜间淡绿' },
  { value: '#ffffff', name: '白色' },
  { value: '#1a1a2e', name: '深色' }
]

const pageMode = computed(() => settingsStore.settings.pageMode)
const codeMode = computed(() => settingsStore.settings.codeMode || false)

function highlightCode(text: string): string {
  const keywords = ['const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'class', 'import', 'export', 'from', 'async', 'await', 'new', 'this', 'try', 'catch', 'throw']
  
  let result = text
  
  result = result.replace(/(\d+)/g, '<span class="code-number">$1</span>')
  
  keywords.forEach(keyword => {
    const regex = new RegExp(`\\b(${keyword})\\b`, 'g')
    result = result.replace(regex, '<span class="code-keyword">$1</span>')
  })
  
  result = result.replace(/(["'`])(.*?)\1/g, '<span class="code-string">$1$2$1</span>')
  
  result = result.replace(/(\/\/.*$)/gm, '<span class="code-comment">$1</span>')
  
  return result
}

function generateLineNumbers(count: number): number[] {
  return Array.from({ length: count }, (_, i) => i + 1)
}

const currentBook = computed(() => booksStore.selectedBook)
const currentChapterIndex = computed({
  get: () => readingStore.currentChapterIndex,
  set: (val) => { 
    readingStore.currentChapterIndex = val
    currentPage.value = 0
  }
})

const currentChapter = computed(() => chapters.value[currentChapterIndex.value])
const currentContent = computed(() => {
  if (!currentChapter.value) return []
  return currentChapter.value.content.split(/\n\n+/).filter(p => p.trim())
})

const filteredChapters = computed(() => {
  if (!tocSearchQuery.value.trim()) {
    return chapters.value
  }
  const query = tocSearchQuery.value.toLowerCase()
  return chapters.value.filter(chapter => 
    chapter.title.toLowerCase().includes(query)
  )
})

const paginatedContent = computed(() => {
  if (pageMode.value === 'scroll') return [currentContent.value]
  
  const linesPerPageCount = pageMode.value === 'double' ? linesPerPage.value * 2 : linesPerPage.value
  const pages: string[][] = []
  let currentPageContent: string[] = []
  let lineCount = 0

  currentContent.value.forEach(paragraph => {
    const paragraphLines = Math.ceil(paragraph.length / 40)
    if (lineCount + paragraphLines > linesPerPageCount && currentPageContent.length > 0) {
      pages.push(currentPageContent)
      currentPageContent = []
      lineCount = 0
    }
    currentPageContent.push(paragraph)
    lineCount += paragraphLines
  })

  if (currentPageContent.length > 0) {
    pages.push(currentPageContent)
  }

  return pages.length > 0 ? pages : [currentContent.value]
})

const currentPageCount = computed(() => paginatedContent.value.length)

const totalProgress = computed(() => {
  if (chapters.value.length === 0) return 0
  
  const chapterProgress = currentChapterIndex.value / (chapters.value.length - 1)
  const pageProgress = currentPage.value / Math.max(1, currentPageCount.value - 1)
  const chapterWeight = 1 / chapters.value.length
  
  return (chapterProgress + (pageProgress * chapterWeight)) * 100
})

const localFontSize = ref(settingsStore.settings.fontSize)
const localLineHeight = ref(settingsStore.settings.lineHeight)
const localPageMode = ref(settingsStore.settings.pageMode)
const localTheme = ref(settingsStore.settings.themeId || 'darcula')
const localCodeMode = ref(settingsStore.settings.codeMode || false)

const readerStyle = computed(() => {
  const theme = settingsStore.currentTheme
  return {
    '--bg-color': theme.backgroundColor,
    '--text-color': theme.textColor,
    '--syntax-color': theme.syntaxColor,
    '--comment-color': theme.commentColor,
    '--keyword-color': theme.keywordColor,
    '--string-color': theme.stringColor,
    '--number-color': theme.numberColor,
    '--header-bg': theme.id === 'darcula' || theme.id === 'gruvbox' ? '#3c3f41' : '#f5f5f5',
    '--header-border': theme.id === 'darcula' || theme.id === 'gruvbox' ? '#2a2d2f' : '#e0e0e0',
    '--sidebar-bg': theme.id === 'darcula' || theme.id === 'gruvbox' ? '#252526' : '#ffffff',
    '--sidebar-border': theme.id === 'darcula' || theme.id === 'gruvbox' ? '#3c3c3c' : '#e0e0e0',
    '--active-color': theme.id === 'darcula' || theme.id === 'gruvbox' ? '#007acc' : '#4CAF50',
    '--button-bg': theme.id === 'darcula' || theme.id === 'gruvbox' ? '#4a4d51' : '#ffffff',
    '--button-text': theme.id === 'darcula' || theme.id === 'gruvbox' ? '#a9b7c6' : '#333333',
    backgroundColor: theme.backgroundColor,
    color: theme.textColor
  }
})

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
    
    const progress = readingStore.getProgress(currentBook.value.id)
    if (progress) {
      readingStore.setCurrentChapter(progress.chapterIndex)
      currentPage.value = progress.position
    }
  } catch (error) {
    console.error('Failed to load book:', error)
    window.api.showError('加载书籍失败')
  }
}

function handleClick(event: MouseEvent): void {
  if (pageMode.value === 'scroll') return
  
  const target = event.target as HTMLElement
  if (target.closest('.toc-panel') || 
      target.closest('.settings-panel') || 
      target.closest('.bookmarks-panel') ||
      target.closest('.nav-btn') ||
      target.closest('button')) {
    return
  }
  
  const clientX = event.clientX
  const windowWidth = window.innerWidth
  
  if (clientX < windowWidth * 0.4) {
    prevPage()
  } else if (clientX > windowWidth * 0.6) {
    nextPage()
  }
}

function handleWheel(event: WheelEvent): void {
  if (pageMode.value !== 'scroll') {
    event.preventDefault()
    if (event.deltaY > 0) {
      nextPage()
    } else {
      prevPage()
    }
  }
}

function handleKeydown(event: KeyboardEvent): void {
  if (showSettings.value || showBookmarks.value || showTableOfContents.value) {
    return
  }
  
  if (pageMode.value === 'scroll') {
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      window.scrollBy({ top: -200, behavior: 'smooth' })
    } else if (event.key === 'ArrowDown') {
      event.preventDefault()
      window.scrollBy({ top: 200, behavior: 'smooth' })
    }
  } else {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      prevPage()
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      nextPage()
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      prevPage()
    } else if (event.key === 'ArrowDown') {
      event.preventDefault()
      nextPage()
    }
  }
  
  if (event.key === 'b' || event.key === 'B') {
    event.preventDefault()
    addBookmark()
  }
  
  if (event.key === 'F11') {
    event.preventDefault()
    toggleFullscreen()
  }
  
  if (event.key === 'C' && event.ctrlKey && event.shiftKey) {
    event.preventDefault()
    toggleCodeMode()
  }
  
  if (event.key === 'Escape') {
    event.preventDefault()
    if (settingsStore.settings.codeMode) {
      toggleCodeMode()
    }
  }
  
  if (event.key === 'L' && event.ctrlKey && event.shiftKey) {
    event.preventDefault()
    toggleBossMode()
  }
}

function handleMouseMove(): void {
  isHeaderHidden.value = false
  if (hideTimer) clearTimeout(hideTimer)
  hideTimer = window.setTimeout(() => {
    isHeaderHidden.value = true
  }, 3000)
}

function handleDoubleClick(): void {
  toggleCodeMode()
}

function prevPage(): void {
  if (currentPage.value > 0) {
    currentPage.value--
    readingStore.currentPosition = currentPage.value
    saveProgress()
  } else if (currentChapterIndex.value > 0) {
    prevChapter()
  }
}

function nextPage(): void {
  if (currentPage.value < currentPageCount.value - 1) {
    currentPage.value++
    readingStore.currentPosition = currentPage.value
    saveProgress()
  } else if (currentChapterIndex.value < chapters.value.length - 1) {
    nextChapter()
  }
}

function prevChapter(): void {
  if (currentChapterIndex.value > 0) {
    currentChapterIndex.value--
    currentPage.value = 0
    saveProgress()
  }
}

function nextChapter(): void {
  if (currentChapterIndex.value < chapters.value.length - 1) {
    currentChapterIndex.value++
    currentPage.value = 0
    saveProgress()
  }
}

function jumpToChapter(index: number): void {
  currentChapterIndex.value = index
  currentPage.value = 0
  showTableOfContents.value = false
  saveProgress()
}

function saveProgress(): void {
  if (currentBook.value) {
    readingStore.saveProgress(currentBook.value.id)
    booksStore.updateProgress(currentBook.value.id, totalProgress.value)
  }
}

function updateFontSize(val: number): void {
  settingsStore.setFontSize(val)
  recalculateLinesPerPage()
}

function updateLineHeight(val: number): void {
  settingsStore.setLineHeight(val)
  recalculateLinesPerPage()
}

function updateBackgroundColor(color: string): void {
  settingsStore.setBackgroundColor(color)
}

function updatePageMode(val: string): void {
  settingsStore.setPageMode(val as any)
  currentPage.value = 0
}

function updateTheme(val: string): void {
  settingsStore.setTheme(val)
  localTheme.value = val
}

function updateCodeMode(val: boolean): void {
  settingsStore.setCodeMode(val)
  localCodeMode.value = val
}

function toggleCodeMode(): void {
  const newMode = !settingsStore.settings.codeMode
  settingsStore.setCodeMode(newMode)
  localCodeMode.value = newMode
}

function toggleBossMode(): void {
  settingsStore.setBossMode(!settingsStore.isBossMode)
}

function recalculateLinesPerPage(): void {
  nextTick(() => {
    if (contentRef.value) {
      const contentHeight = contentRef.value.clientHeight
      const lineHeight = settingsStore.settings.lineHeight * settingsStore.settings.fontSize
      linesPerPage.value = Math.floor(contentHeight / lineHeight) - 2
    }
  })
}

function toggleSettings(): void {
  showSettings.value = !showSettings.value
}

function toggleBookmarks(): void {
  showBookmarks.value = !showBookmarks.value
}

function addBookmark(): void {
  if (!currentBook.value || !currentChapter.value) return
  
  const text = currentChapter.value.content.substring(0, 100) + '...'
  readingStore.addBookmark(currentBook.value.id, text)
  
  ElMessage.success('书签已添加')
}

function toggleTableOfContents(): void {
  showTableOfContents.value = !showTableOfContents.value
  if (showTableOfContents.value) {
    nextTick(() => {
      if (tocListRef.value) {
        const activeElement = tocListRef.value.querySelector('.toc-item.active')
        if (activeElement) {
          activeElement.scrollIntoView({ behavior: 'smooth', block: 'center' })
        }
      }
    })
  }
}

function toggleFullscreen(): void {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(err => {
      console.error('Failed to enter fullscreen:', err)
    })
    isFullscreen.value = true
  } else {
    document.exitFullscreen().catch(err => {
      console.error('Failed to exit fullscreen:', err)
    })
    isFullscreen.value = false
  }
}

function handleFullscreenChange(): void {
  isFullscreen.value = !!document.fullscreenElement
}

function jumpToBookmark(bookmark: any): void {
  currentChapterIndex.value = bookmark.chapterIndex
  currentPage.value = 0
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

watch(() => settingsStore.settings.pageMode, () => {
  currentPage.value = 0
})

onMounted(() => {
  loadBookContent()
  recalculateLinesPerPage()
  window.addEventListener('resize', recalculateLinesPerPage)
  window.addEventListener('keydown', handleKeydown)
  document.addEventListener('fullscreenchange', handleFullscreenChange)
})

onUnmounted(() => {
  if (hideTimer) clearTimeout(hideTimer)
  window.removeEventListener('resize', recalculateLinesPerPage)
  window.removeEventListener('keydown', handleKeydown)
  document.removeEventListener('fullscreenchange', handleFullscreenChange)
})
</script>

<style scoped>
.reader {
  display: flex;
  flex-direction: column;
  height: 100%;
  position: relative;
  overflow: hidden;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
}

.reader-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 24px;
  background: var(--header-bg, #3c3f41);
  border-bottom: 1px solid var(--header-border, #2a2d2f);
  transition: opacity 0.3s, visibility 0.3s;
  z-index: 10;
}

.reader-header.hidden {
  opacity: 0;
  visibility: hidden;
}

.header-left, .header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.header-left .el-button,
.header-right .el-button {
  background: var(--button-bg, #4a4d51);
  border: none;
  color: var(--button-text, #a9b7c6);
  border-radius: 0;
  padding: 4px 12px;
  font-size: 12px;
  transition: background-color 0.2s;
}

.header-left .el-button:hover,
.header-right .el-button:hover {
  background: #5a5d61;
}

.header-right .el-button.code-mode-active {
  background: #007acc;
  color: #ffffff;
}

.header-right .el-button.boss-mode-active {
  background: #e81123;
  color: #ffffff;
}

.header-center {
  display: flex;
  align-items: center;
  gap: 16px;
}

.book-title {
  font-weight: 600;
  color: var(--text-color, #a9b7c6);
  font-size: 13px;
}

.chapter-info {
  font-size: 12px;
  color: #808080;
}

.page-info {
  font-size: 12px;
  color: #6a6a6a;
}

.reader-body {
  flex: 1;
  display: flex;
  overflow: hidden;
  background: var(--bg-color, #242424);
}

.toc-panel {
  width: 220px;
  background: var(--sidebar-bg, #252526);
  border-right: 1px solid var(--sidebar-border, #3c3c3c);
  display: flex;
  flex-direction: column;
}

.toc-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  border-bottom: 1px solid var(--sidebar-border, #3c3c3c);
  background: var(--sidebar-bg, #2d2d30);
}

.toc-header h3 {
  margin: 0;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-color, #a9b7c6);
}

.toc-header .el-button {
  background: transparent;
  border: none;
  color: #808080;
  padding: 2px 6px;
}

.toc-search {
  padding: 8px;
  border-bottom: 1px solid var(--sidebar-border, #3c3c3c);
}

.toc-search .el-input__wrapper {
  background: #1e1e1e;
  border: 1px solid var(--sidebar-border, #3c3c3c);
  border-radius: 0;
}

.toc-search .el-input__inner {
  background: transparent;
  border: none;
  color: var(--text-color, #a9b7c6);
  font-size: 12px;
}

.toc-list {
  flex: 1;
  overflow-y: auto;
  padding: 4px;
}

.toc-item {
  display: flex;
  align-items: flex-start;
  padding: 6px 8px;
  cursor: pointer;
  border-radius: 3px;
  transition: background-color 0.2s;
  font-size: 12px;
}

.toc-item:hover {
  background-color: #3c3c3c;
}

.toc-item.active {
  background-color: var(--active-color, #007acc);
  color: #ffffff;
}

.toc-chapter-number {
  font-size: 11px;
  font-weight: 500;
  min-width: 20px;
  flex-shrink: 0;
  color: #808080;
}

.toc-item.active .toc-chapter-number {
  color: var(--text-color, #a9b7c6);
}

.toc-chapter-title {
  font-size: 11px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--text-color, #a9b7c6);
}

.toc-item.active .toc-chapter-title {
  color: #ffffff;
}

.reading-area {
  flex: 1;
  position: relative;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.reading-area.page-mode {
  overflow: hidden;
}

.reading-area.scroll-mode {
  overflow-y: auto;
}

.reading-area::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}

.reading-area::-webkit-scrollbar-track {
  background: var(--bg-color, #242424);
}

.reading-area::-webkit-scrollbar-thumb {
  background: #4a4a4a;
  border-radius: 5px;
}

.reading-area::-webkit-scrollbar-thumb:hover {
  background: #5a5a5a;
}

.toc-list::-webkit-scrollbar {
  width: 6px;
}

.toc-list::-webkit-scrollbar-track {
  background: var(--sidebar-bg, #252526);
}

.toc-list::-webkit-scrollbar-thumb {
  background: var(--sidebar-border, #3c3c3c);
  border-radius: 3px;
}

.editor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 2px 12px;
  background: var(--sidebar-bg, #2d2d30);
  border-bottom: 1px solid var(--sidebar-border, #3c3c3c);
}

.editor-tabs {
  display: flex;
  gap: 4px;
}

.editor-tab {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  background: var(--sidebar-border, #3c3c3c);
  border-top-left-radius: 4px;
  border-top-right-radius: 4px;
  font-size: 12px;
  color: #808080;
  cursor: pointer;
}

.editor-tab.active {
  background: var(--bg-color, #242424);
  color: var(--text-color, #a9b7c6);
  border-bottom: 1px solid var(--bg-color, #242424);
}

.tab-icon {
  font-size: 14px;
}

.tab-close {
  opacity: 0;
  transition: opacity 0.2s;
  padding: 0 4px;
}

.editor-tab:hover .tab-close {
  opacity: 1;
}

.editor-status {
  display: flex;
  gap: 16px;
  font-size: 11px;
  color: #808080;
}

.editor-status span {
  padding: 0 4px;
}

.chapter-title {
  font-size: 18px;
  font-weight: bold;
  text-align: center;
  margin-bottom: 24px;
  color: var(--text-color, #a9b7c6);
  padding: 16px;
  border-bottom: 1px solid var(--sidebar-border, #3c3c3c);
}

.chapter-title.code-title {
  font-size: 14px;
  font-weight: 600;
  text-align: left;
  margin-bottom: 0;
  padding: 12px 16px;
  background: var(--sidebar-bg, #2d2d30);
  color: var(--keyword-color, #cc7832);
  font-style: italic;
}

.content {
  flex: 1;
  padding: 16px;
  overflow: hidden;
}

.content.scroll-mode {
  overflow-y: auto;
}

.content.page-mode {
  position: relative;
}

.pages-container {
  display: flex;
  transition: transform 0.3s ease;
  height: 100%;
}

.page {
  flex-shrink: 0;
  width: 100%;
}

.code-wrapper {
  display: flex;
}

.line-numbers {
  flex-shrink: 0;
  width: 50px;
  padding: 8px 0;
  text-align: right;
  background: var(--sidebar-bg, #252526);
  border-right: 1px solid var(--sidebar-border, #3c3c3c);
  user-select: none;
}

.line-number {
  display: block;
  line-height: 1.6;
  font-size: 13px;
  color: #808080;
  padding-right: 8px;
}

.code-text {
  flex: 1;
  padding: 8px 16px;
}

.code-text .paragraph {
  margin: 0;
  line-height: 1.6;
  font-size: 13px;
  color: var(--text-color, #a9b7c6);
  text-indent: 0;
  text-align: left;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.code-keyword {
  color: var(--keyword-color, #cc7832);
  font-weight: 500;
}

.code-string {
  color: var(--string-color, #6a9955);
}

.code-comment {
  color: var(--comment-color, #6a9955);
  font-style: italic;
}

.code-number {
  color: var(--number-color, #6897bb);
}

.normal-content {
  max-width: 800px;
  margin: 0 auto;
  padding: 24px;
}

.normal-content .paragraph {
  margin-bottom: 20px;
  text-indent: 2em;
  text-align: justify;
  line-height: 1.8;
}

.page-indicator {
  position: fixed;
  bottom: 20px;
  right: 20px;
  padding: 6px 12px;
  background: rgba(0, 0, 0, 0.7);
  color: #a9b7c6;
  border-radius: 4px;
  font-size: 12px;
  font-family: monospace;
}

.page-nav-hint {
  position: fixed;
  bottom: 60px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
  padding: 0 60px;
  color: rgba(169, 183, 198, 0.3);
  font-size: 11px;
}

.nav-buttons {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 8px;
}

.nav-btn {
  padding: 6px 16px;
  border-radius: 4px;
  background: #3c3c3c;
  border: 1px solid #5a5a5a;
  color: #a9b7c6;
  font-size: 12px;
  transition: background-color 0.2s;
}

.nav-btn:hover {
  background: #4a4a4a;
}

.settings-panel, .bookmarks-panel {
  position: fixed;
  top: 60px;
  right: 20px;
  width: 320px;
  background: #2d2d30;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  z-index: 100;
  border: 1px solid #3c3c3c;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #3c3c3c;
}

.panel-header h3 {
  margin: 0;
  font-size: 14px;
  color: #a9b7c6;
}

.panel-header .el-button {
  background: transparent;
  border: none;
  color: #808080;
  padding: 2px 6px;
}

.setting-item {
  padding: 12px 16px;
  border-bottom: 1px solid #3c3c3c;
}

.setting-item label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  font-size: 13px;
  color: #a9b7c6;
}

.color-options {
  display: flex;
  gap: 8px;
}

.color-btn {
  width: 32px;
  height: 32px;
  border-radius: 4px;
  border: 2px solid transparent;
  cursor: pointer;
  transition: all 0.2s;
}

.color-btn.active {
  border-color: #007acc;
}

.setting-item .el-slider {
  color: #a9b7c6;
}

.setting-item .el-slider__bar {
  background: #007acc;
}

.setting-item .el-radio-group {
  display: flex;
  gap: 12px;
}

.setting-item .el-radio {
  color: #a9b7c6;
}

.setting-item .el-select {
  width: 100%;
}

.setting-item .el-select .el-input__wrapper {
  background: #1e1e1e;
  border: 1px solid #3c3c3c;
  border-radius: 4px;
}

.setting-item .el-select .el-input__inner {
  background: transparent;
  color: #a9b7c6;
}

.setting-item .el-switch {
  --el-switch-on-color: #007acc;
}

.code-mode-tip {
  font-size: 12px;
  color: #808080;
  margin-left: 8px;
}

.bookmark-list {
  max-height: 400px;
  overflow-y: auto;
}

.bookmark-item {
  padding: 10px 16px;
  border-bottom: 1px solid #3c3c3c;
  cursor: pointer;
  transition: background-color 0.2s;
}

.bookmark-item:hover {
  background: #3c3c3c;
}

.bookmark-text {
  margin: 0 0 4px 0;
  font-size: 13px;
  color: #a9b7c6;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.bookmark-chapter {
  font-size: 11px;
  color: #808080;
}

.empty-bookmarks {
  padding: 32px;
  text-align: center;
  color: #808080;
}

.bookmark-tips {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  background: #252526;
  border-bottom: 1px solid #3c3c3c;
  font-size: 12px;
  color: #808080;
}

.tip-icon {
  font-size: 13px;
}

kbd {
  display: inline-block;
  padding: 2px 6px;
  font-size: 11px;
  font-weight: 600;
  color: #a9b7c6;
  background: #3c3c3c;
  border: 1px solid #5a5a5a;
  border-radius: 4px;
  font-family: monospace;
}

:fullscreen .reader {
  height: 100vh;
}

:fullscreen .reading-area {
  padding: 0;
}

:fullscreen .content {
  max-width: none;
}

:fullscreen .page-indicator {
  display: none;
}

:fullscreen .nav-buttons {
  bottom: 30px;
}
</style>
