<template>
  <div class="boss-mode" @dblclick="$emit('exit')">
    <MenuBar />
    <TitleBar @close="$emit('exit')" />
    <div class="boss-body">
      <Sidebar 
        :chapters="chapters"
        :currentChapterIndex="currentChapterIndex"
        @selectChapter="handleSelectChapter"
      />
      <div class="main-content">
        <Editor 
          :chapters="chapters"
          :currentChapterIndex="currentChapterIndex"
          @selectChapter="handleSelectChapter"
        />
        <Terminal />
      </div>
    </div>
    <StatusBar />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useBooksStore } from '@/renderer/stores/books'
import { parseTxt } from '@/common/parsers/txtParser'
import { parseEpub } from '@/common/parsers/epubParser'
import { parseMobi } from '@/common/parsers/mobiParser'
import MenuBar from './MenuBar.vue'
import TitleBar from './TitleBar.vue'
import Sidebar from './Sidebar.vue'
import Editor from './Editor.vue'
import Terminal from './Terminal.vue'
import StatusBar from './StatusBar.vue'

const booksStore = useBooksStore()

const emit = defineEmits(['exit'])

const currentChapterIndex = ref(0)
const chapters = ref<{ title: string; content: string }[]>([])

const currentBook = computed(() => booksStore.selectedBook)

const currentChapter = computed(() => {
  if (chapters.value.length === 0) return null
  return chapters.value[currentChapterIndex.value] || null
})

const MAX_CHAPTERS = 10

async function loadChapters(): Promise<void> {
  if (!currentBook.value) return
  
  try {
    const { path, format } = currentBook.value
    
    let loadedChapters: { title: string; content: string }[] = []
    
    if (format === 'txt') {
      const content = await window.api.readFile(path)
      loadedChapters = (await parseTxt(content)).chapters
    } else if (format === 'epub') {
      loadedChapters = (await parseEpub(path)).chapters
    } else if (format === 'mobi') {
      loadedChapters = (await parseMobi(path)).chapters
    }
    
    chapters.value = loadedChapters.slice(0, MAX_CHAPTERS)
  } catch (error) {
    console.error('Failed to load chapters:', error)
  }
}

function handleSelectChapter(index: number): void {
  currentChapterIndex.value = index
}

function handleKeydown(e: KeyboardEvent): void {
  if (e.key === 'Escape') {
    emit('exit')
  }
  
  if (e.key >= '1' && e.key <= '9') {
    const index = parseInt(e.key) - 1
    if (index < chapters.value.length) {
      currentChapterIndex.value = index
    }
  }
}

watch(() => booksStore.selectedBookId, () => {
  currentChapterIndex.value = 0
})

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
  loadChapters()
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
.boss-mode {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: #1e1e1e;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.boss-body {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
</style>