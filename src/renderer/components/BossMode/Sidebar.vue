<template>
  <div class="sidebar">
    <div class="sidebar-header">
      <span class="sidebar-title">EXPLORER</span>
      <button class="collapse-btn">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M6 18L18 6M6 6l12 12"/>
        </svg>
      </button>
    </div>
    
    <div class="search-container">
      <div class="search-input-wrapper">
        <svg class="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"/>
          <path d="M21 21l-4.35-4.35"/>
        </svg>
        <input 
          v-model="searchQuery" 
          type="text" 
          class="search-input" 
          placeholder="搜索目录..."
          @input="handleSearch"
        />
        <button v-if="searchQuery" class="clear-btn" @click="clearSearch">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 6L6 18M6 6l12 12"/>
          </svg>
        </button>
      </div>
    </div>
    
    <div class="tree-container">
      <div class="tree-item root">
        <button class="expand-btn" @click="expandedRoot = !expandedRoot">
          <svg v-if="!expandedRoot" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M6 9H18M6 15H18"/>
          </svg>
          <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 6v12M6 12h12"/>
          </svg>
        </button>
        <span class="folder-icon">📁</span>
        <span class="tree-label">novel-project</span>
      </div>
      
      <div v-if="expandedRoot" class="tree-children">
        <div class="tree-item folder">
          <button class="expand-btn" @click="expandedFolders.chapters = !expandedFolders.chapters">
            <svg v-if="!expandedFolders.chapters" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M6 9H18M6 15H18"/>
            </svg>
            <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 6v12M6 12h12"/>
            </svg>
          </button>
          <span class="folder-icon">📂</span>
          <span class="tree-label">chapters</span>
          
          <div v-if="expandedFolders.chapters" class="tree-children">
            <div 
              v-for="(chapter, index) in filteredChapters" 
              :key="index"
              class="tree-item file"
              :class="{ active: index === currentChapterIndex && !searchQuery }"
              @click="handleChapterClick(index)"
            >
              <span class="file-icon">📄</span>
              <span class="tree-label">{{ chapter.title }}</span>
            </div>
            <div v-if="filteredChapters.length === 0 && searchQuery" class="tree-item empty">
              <span class="tree-label">未找到匹配的章节</span>
            </div>
          </div>
        </div>
        
        <div class="tree-item folder">
          <button class="expand-btn" @click="expandedFolders.utils = !expandedFolders.utils">
            <svg v-if="!expandedFolders.utils" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M6 9H18M6 15H18"/>
            </svg>
            <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 6v12M6 12h12"/>
            </svg>
          </button>
          <span class="folder-icon">📂</span>
          <span class="tree-label">utils</span>
          
          <div v-if="expandedFolders.utils" class="tree-children">
            <div class="tree-item file">
              <span class="file-icon">⚡</span>
              <span class="tree-label">helpers.ts</span>
            </div>
            <div class="tree-item file">
              <span class="file-icon">⚡</span>
              <span class="tree-label">config.ts</span>
            </div>
            <div class="tree-item file">
              <span class="file-icon">⚡</span>
              <span class="tree-label">logger.ts</span>
            </div>
            <div class="tree-item file">
              <span class="file-icon">⚡</span>
              <span class="tree-label">storage.ts</span>
            </div>
          </div>
        </div>
        
        <div class="tree-item folder">
          <button class="expand-btn" @click="expandedFolders.models = !expandedFolders.models">
            <svg v-if="!expandedFolders.models" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M6 9H18M6 15H18"/>
            </svg>
            <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 6v12M6 12h12"/>
            </svg>
          </button>
          <span class="folder-icon">📂</span>
          <span class="tree-label">models</span>
          
          <div v-if="expandedFolders.models" class="tree-children">
            <div class="tree-item file">
              <span class="file-icon">📦</span>
              <span class="tree-label">character.ts</span>
            </div>
            <div class="tree-item file">
              <span class="file-icon">📦</span>
              <span class="tree-label">story.ts</span>
            </div>
            <div class="tree-item file">
              <span class="file-icon">📦</span>
              <span class="tree-label">chapter.ts</span>
            </div>
            <div class="tree-item file">
              <span class="file-icon">📦</span>
              <span class="tree-label">scene.ts</span>
            </div>
          </div>
        </div>
        
        <div class="tree-item folder">
          <button class="expand-btn" @click="expandedFolders.services = !expandedFolders.services">
            <svg v-if="!expandedFolders.services" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M6 9H18M6 15H18"/>
            </svg>
            <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 6v12M6 12h12"/>
            </svg>
          </button>
          <span class="folder-icon">🔧</span>
          <span class="tree-label">services</span>
          
          <div v-if="expandedFolders.services" class="tree-children">
            <div class="tree-item file">
              <span class="file-icon">🔌</span>
              <span class="tree-label">api.service.ts</span>
            </div>
            <div class="tree-item file">
              <span class="file-icon">🔌</span>
              <span class="tree-label">parser.service.ts</span>
            </div>
            <div class="tree-item file">
              <span class="file-icon">🔌</span>
              <span class="tree-label">render.service.ts</span>
            </div>
          </div>
        </div>
        
        <div class="tree-item folder">
          <button class="expand-btn" @click="expandedFolders.components = !expandedFolders.components">
            <svg v-if="!expandedFolders.components" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M6 9H18M6 15H18"/>
            </svg>
            <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 6v12M6 12h12"/>
            </svg>
          </button>
          <span class="folder-icon">🧩</span>
          <span class="tree-label">components</span>
          
          <div v-if="expandedFolders.components" class="tree-children">
            <div class="tree-item file">
              <span class="file-icon">💠</span>
              <span class="tree-label">Editor.vue</span>
            </div>
            <div class="tree-item file">
              <span class="file-icon">💠</span>
              <span class="tree-label">Sidebar.vue</span>
            </div>
            <div class="tree-item file">
              <span class="file-icon">💠</span>
              <span class="tree-label">Terminal.vue</span>
            </div>
          </div>
        </div>
        
        <div class="tree-item file">
          <span class="file-icon">📋</span>
          <span class="tree-label">README.md</span>
        </div>
        
        <div class="tree-item file">
          <span class="file-icon">⚙️</span>
          <span class="tree-label">package.json</span>
        </div>
        
        <div class="tree-item file">
          <span class="file-icon">📝</span>
          <span class="tree-label">tsconfig.json</span>
        </div>
        
        <div class="tree-item file">
          <span class="file-icon">⚡</span>
          <span class="tree-label">vite.config.ts</span>
        </div>
        
        <div class="tree-item file">
          <span class="file-icon">📄</span>
          <span class="tree-label">index.html</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'

const props = defineProps<{
  chapters: { title: string; content: string }[]
  currentChapterIndex: number
}>()

const emit = defineEmits(['selectChapter'])

const expandedRoot = ref(false)
const expandedFolders = reactive({
  chapters: false,
  utils: false,
  models: false,
  services: false,
  components: false
})

const searchQuery = ref('')

const filteredChapters = computed(() => {
  if (!searchQuery.value) {
    return props.chapters
  }
  const query = searchQuery.value.toLowerCase()
  return props.chapters.filter(chapter => 
    chapter.title.toLowerCase().includes(query)
  )
})

const handleSearch = () => {
  if (searchQuery.value && !expandedFolders.chapters) {
    expandedFolders.chapters = true
  }
}

const clearSearch = () => {
  searchQuery.value = ''
}

const handleChapterClick = (index: number) => {
  if (searchQuery.value) {
    const originalIndex = props.chapters.findIndex(
      (_, i) => filteredChapters.value[index] === props.chapters[i]
    )
    if (originalIndex !== -1) {
      emit('selectChapter', originalIndex)
    }
  } else {
    emit('selectChapter', index)
  }
}
</script>

<style scoped>
.sidebar {
  width: 250px;
  background: #252526;
  display: flex;
  flex-direction: column;
  border-right: 1px solid #3c3c3c;
}

.sidebar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  color: #858585;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.collapse-btn {
  background: none;
  border: none;
  color: #858585;
  cursor: pointer;
  padding: 2px;
  border-radius: 4px;
  transition: background-color 0.15s;
}

.collapse-btn:hover {
  background-color: #3c3c3c;
}

.search-container {
  padding: 6px 8px;
  border-bottom: 1px solid #3c3c3c;
}

.search-input-wrapper {
  display: flex;
  align-items: center;
  background: #3c3c3c;
  border-radius: 4px;
  padding: 4px 8px;
}

.search-icon {
  color: #858585;
  margin-right: 6px;
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  color: #ccc;
  font-size: 12px;
}

.search-input::placeholder {
  color: #666;
}

.clear-btn {
  background: none;
  border: none;
  color: #858585;
  cursor: pointer;
  padding: 2px;
  border-radius: 3px;
  transition: background-color 0.15s;
}

.clear-btn:hover {
  background-color: #4c4c4c;
}

.tree-container {
  flex: 1;
  overflow-y: auto;
  padding: 4px 0;
}

.tree-item {
  display: flex;
  align-items: center;
  padding: 2px 4px;
  cursor: pointer;
  font-size: 13px;
  color: #cccccc;
  gap: 4px;
}

.tree-item:hover {
  background-color: #094771;
}

.tree-item.active {
  background-color: #094771;
}

.tree-item.root {
  font-weight: 600;
}

.tree-item.empty {
  color: #858585;
  font-style: italic;
}

.expand-btn {
  background: none;
  border: none;
  color: #858585;
  cursor: pointer;
  padding: 0;
  width: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.folder-icon,
.file-icon {
  font-size: 14px;
}

.tree-label {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tree-children {
  padding-left: 16px;
}

.tree-item.file {
  padding-left: 20px;
}

.tree-item.folder .tree-children .tree-item {
  padding-left: 20px;
}
</style>
