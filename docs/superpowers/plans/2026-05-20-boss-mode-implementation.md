# 领导检查模式 (Boss Mode) 实现计划

> **面向 AI 代理的工作者：** 必需子技能：使用 superpowers:subagent-driven-development（推荐）或 superpowers:executing-plans 逐任务实现此计划。步骤使用复选框（`- [ ]`）语法来跟踪进度。

**目标：** 实现一个完全模拟 VS Code IDE 界面的"领导检查模式"，将小说阅读伪装成代码开发工作。

**架构：** 创建独立的 BossMode 组件，包含菜单栏、标题栏、侧边栏（文件树）、编辑器、终端和状态栏。通过状态管理控制模式切换，支持键盘和鼠标快捷键。

**技术栈：** Vue 3 + TypeScript + Element Plus + Pinia

---

## 文件结构

```
src/renderer/components/
├── BossMode/
│   ├── index.vue          # 主组件
│   ├── MenuBar.vue        # 菜单栏
│   ├── TitleBar.vue       # 标题栏
│   ├── Sidebar.vue        # 侧边栏（文件树）
│   ├── Editor.vue         # 编辑器
│   ├── Terminal.vue       # 终端
│   └── StatusBar.vue      # 状态栏
src/renderer/stores/
└── settings.ts            # 修改：添加 bossMode 状态
src/renderer/components/
└── Reader.vue             # 修改：添加切换按钮和快捷键
```

---

## 任务列表

### 任务 1：修改设置状态管理，添加 bossMode 状态

**文件：**
- 修改：`src/renderer/stores/settings.ts`

- [ ] **步骤 1：添加 bossMode 状态字段**

```typescript
// 在 settings 接口中添加
bossMode: boolean
```

- [ ] **步骤 2：添加 bossMode 的 getter 和 setter**

```typescript
// getter
const isBossMode = computed(() => settings.value.bossMode)

// setter
function setBossMode(enabled: boolean): void {
  settings.value.bossMode = enabled
  saveSettings()
}
```

- [ ] **步骤 3：在返回对象中暴露**

```typescript
return {
  // ... 其他属性
  isBossMode,
  setBossMode
}
```

- [ ] **步骤 4：Commit**

```bash
git add src/renderer/stores/settings.ts
git commit -m "feat: add bossMode state to settings store"
```

---

### 任务 2：创建菜单栏组件

**文件：**
- 创建：`src/renderer/components/BossMode/MenuBar.vue`

- [ ] **步骤 1：创建组件文件**

```vue
<template>
  <div class="boss-menu-bar">
    <div class="menu-item">文件</div>
    <div class="menu-item">编辑</div>
    <div class="menu-item">选择</div>
    <div class="menu-item">视图</div>
    <div class="menu-item">转到</div>
    <div class="menu-item">运行</div>
    <div class="menu-item">终端</div>
    <div class="menu-item">帮助</div>
  </div>
</template>

<script setup lang="ts">
</script>

<style scoped>
.boss-menu-bar {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 4px 16px;
  background: #3c3c3c;
  border-bottom: 1px solid #2d2d2d;
  font-size: 13px;
  color: #ccc;
}

.menu-item {
  padding: 4px 8px;
  cursor: pointer;
}

.menu-item:hover {
  background: #094771;
}
</style>
```

- [ ] **步骤 2：Commit**

```bash
git add src/renderer/components/BossMode/MenuBar.vue
git commit -m "feat: create MenuBar component for boss mode"
```

---

### 任务 3：创建标题栏组件

**文件：**
- 创建：`src/renderer/components/BossMode/TitleBar.vue`

- [ ] **步骤 1：创建组件文件**

```vue
<template>
  <div class="boss-title-bar">
    <div class="title-left">
      <span class="app-icon">📁</span>
      <span class="app-name">novel-reader</span>
      <span class="git-info">[Git: master]</span>
    </div>
    <div class="title-center">
      <span class="file-label">novel-reader</span>
    </div>
    <div class="title-right">
      <button class="window-btn close" @click="$emit('close')">×</button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineEmits(['close'])
</script>

<style scoped>
.boss-title-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 16px;
  background: #1e1e1e;
  border-bottom: 1px solid #3c3c3c;
  font-size: 12px;
  color: #858585;
}

.title-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.app-icon {
  font-size: 14px;
}

.app-name {
  color: #ccc;
}

.git-info {
  font-size: 11px;
}

.title-center {
  flex: 1;
  text-align: center;
}

.title-right {
  display: flex;
  gap: 4px;
}

.window-btn {
  width: 24px;
  height: 24px;
  border: none;
  background: transparent;
  color: #858585;
  cursor: pointer;
  font-size: 14px;
}

.window-btn:hover {
  background: #4a4a4a;
}

.window-btn.close:hover {
  background: #e81123;
  color: white;
}
</style>
```

- [ ] **步骤 2：Commit**

```bash
git add src/renderer/components/BossMode/TitleBar.vue
git commit -m "feat: create TitleBar component for boss mode"
```

---

### 任务 4：创建侧边栏组件（文件树）

**文件：**
- 创建：`src/renderer/components/BossMode/Sidebar.vue`

- [ ] **步骤 1：创建组件文件**

```vue
<template>
  <div class="boss-sidebar">
    <div class="sidebar-tabs">
      <div class="tab active">📁</div>
      <div class="tab">⚠</div>
      <div class="tab">⚙</div>
    </div>
    <div class="sidebar-content">
      <div class="file-tree">
        <div class="tree-item root" @click="toggleExpand('root')">
          <span class="expand-icon">{{ expanded.includes('root') ? '▼' : '▶' }}</span>
          <span class="folder-icon">📁</span>
          <span>novel-reader</span>
        </div>
        <div v-if="expanded.includes('root')" class="tree-children">
          <div class="tree-item folder" @click="toggleExpand('src')">
            <span class="expand-icon">{{ expanded.includes('src') ? '▼' : '▶' }}</span>
            <span class="folder-icon">📁</span>
            <span>src</span>
          </div>
          <div v-if="expanded.includes('src')" class="tree-children">
            <div class="tree-item folder" @click="toggleExpand('chapters')">
              <span class="expand-icon">{{ expanded.includes('chapters') ? '▼' : '▶' }}</span>
              <span class="folder-icon">📁</span>
              <span>chapters</span>
            </div>
            <div v-if="expanded.includes('chapters')" class="tree-children">
              <div 
                v-for="(chapter, index) in chapters" 
                :key="index"
                class="tree-item file"
                :class="{ active: currentChapterIndex === index }"
                @click="$emit('selectChapter', index)"
              >
                <span class="file-icon">📄</span>
                <span>chapter-{{ index + 1 }}.ts</span>
              </div>
            </div>
            <div class="tree-item folder" @click="toggleExpand('utils')">
              <span class="expand-icon">{{ expanded.includes('utils') ? '▼' : '▶' }}</span>
              <span class="folder-icon">📁</span>
              <span>utils</span>
            </div>
            <div v-if="expanded.includes('utils')" class="tree-children">
              <div class="tree-item file"><span class="file-icon">📄</span><span>helper.ts</span></div>
              <div class="tree-item file"><span class="file-icon">📄</span><span>parser.ts</span></div>
            </div>
            <div class="tree-item file"><span class="file-icon">📄</span><span>App.ts</span></div>
            <div class="tree-item file"><span class="file-icon">📄</span><span>main.ts</span></div>
          </div>
          <div class="tree-item file"><span class="file-icon">📄</span><span>package.json</span></div>
          <div class="tree-item file"><span class="file-icon">📄</span><span>tsconfig.json</span></div>
          <div class="tree-item file"><span class="file-icon">📄</span><span>vite.config.ts</span></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

defineProps<{
  chapters: any[]
  currentChapterIndex: number
}>()

defineEmits(['selectChapter'])

const expanded = ref(['root', 'src', 'chapters'])

function toggleExpand(folder: string): void {
  const index = expanded.value.indexOf(folder)
  if (index > -1) {
    expanded.value.splice(index, 1)
  } else {
    expanded.value.push(folder)
  }
}
</script>

<style scoped>
.boss-sidebar {
  width: 200px;
  background: #252526;
  border-right: 1px solid #3c3c3c;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.sidebar-tabs {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 8px 4px;
  border-bottom: 1px solid #3c3c3c;
}

.tab {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 14px;
  opacity: 0.6;
}

.tab:hover,
.tab.active {
  opacity: 1;
}

.sidebar-content {
  flex: 1;
  overflow-y: auto;
  padding: 8px 0;
}

.file-tree {
  font-size: 12px;
  color: #ccc;
}

.tree-item {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  cursor: pointer;
  white-space: nowrap;
}

.tree-item:hover {
  background: #3c3c3c;
}

.tree-item.active {
  background: #007acc;
}

.tree-children {
  padding-left: 16px;
}

.expand-icon {
  font-size: 8px;
  color: #858585;
  width: 12px;
}

.folder-icon,
.file-icon {
  font-size: 12px;
}

.tree-item.folder .folder-icon {
  color: #dcb67a;
}

.tree-item.file .file-icon {
  color: #569cd6;
}
</style>
```

- [ ] **步骤 2：Commit**

```bash
git add src/renderer/components/BossMode/Sidebar.vue
git commit -m "feat: create Sidebar component with file tree"
```

---

### 任务 5：创建编辑器组件

**文件：**
- 创建：`src/renderer/components/BossMode/Editor.vue`

- [ ] **步骤 1：创建组件文件**

```vue
<template>
  <div class="boss-editor">
    <div class="editor-tabs">
      <div class="editor-tab active">
        <span class="tab-icon">📄</span>
        <span>chapter-{{ currentChapterIndex + 1 }}.ts</span>
        <span class="tab-close">×</span>
      </div>
    </div>
    <div class="editor-content">
      <div class="line-numbers">
        <span v-for="num in lineCount" :key="num" class="line-number">{{ num }}</span>
      </div>
      <div class="code-area">
        <pre class="code-content"><code v-html="formattedCode"></code></pre>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  chapterTitle: string
  chapterContent: string
  currentChapterIndex: number
}>()

const lineCount = computed(() => {
  return Math.max(props.chapterContent.split('\n').length + 15, 30)
})

const formattedCode = computed(() => {
  const lines = props.chapterContent.split('\n').filter(line => line.trim())
  
  let code = `/**\n`
  code += ` * ${escapeHtml(props.chapterTitle)}\n`
  code += ` * \n`
  
  lines.forEach(line => {
    code += ` * ${escapeHtml(line)}\n`
  })
  
  code += ` */\n\n`
  code += `import { Chapter } from '@/models/types';\n`
  code += `import { parseContent } from '@/utils/parser';\n\n`
  code += `/**\n`
  code += ` * ${escapeHtml(props.chapterTitle)} 内容类\n`
  code += ` * 处理章节的展示逻辑\n`
  code += ` */\n`
  code += `export class Chapter${props.currentChapterIndex + 1} implements Chapter {\n`
  code += `  private readonly title: string = "${escapeHtml(props.chapterTitle)}";\n`
  code += `  private content: string;\n`
  code += `\n`
  code += `  constructor() {\n`
  code += `    // 初始化章节内容\n`
  code += `    this.content = this.loadContent();\n`
  code += `  }\n`
  code += `\n`
  code += `  /**\n`
  code += `   * 加载章节内容\n`
  code += `   * @returns 返回解析后的章节文本\n`
  code += `   */\n`
  code += `  private loadContent(): string {\n`
  code += `    return parseContent(this.title);\n`
  code += `  }\n`
  code += `}\n`
  
  return code
})

function escapeHtml(text: string): string {
  const div = document.createElement('div')
  div.textContent = text
  return div.innerHTML
}
</script>

<style scoped>
.boss-editor {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: #1e1e1e;
  height: 100%;
}

.editor-tabs {
  display: flex;
  gap: 4px;
  padding: 4px 12px;
  background: #252526;
  border-bottom: 1px solid #3c3c3c;
}

.editor-tab {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  background: #3c3c3c;
  border-top-left-radius: 4px;
  border-top-right-radius: 4px;
  font-size: 12px;
  color: #858585;
  cursor: pointer;
}

.editor-tab.active {
  background: #1e1e1e;
  color: #ccc;
}

.tab-icon {
  font-size: 12px;
}

.tab-close {
  opacity: 0;
  transition: opacity 0.2s;
  padding: 0 4px;
}

.editor-tab:hover .tab-close {
  opacity: 1;
}

.editor-content {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.line-numbers {
  width: 50px;
  padding: 16px 8px;
  background: #252526;
  border-right: 1px solid #3c3c3c;
  text-align: right;
  user-select: none;
}

.line-number {
  display: block;
  line-height: 1.6;
  font-size: 13px;
  color: #858585;
  font-family: 'Consolas', 'Monaco', monospace;
}

.code-area {
  flex: 1;
  padding: 16px;
  overflow: auto;
}

.code-content {
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 13px;
  line-height: 1.6;
  color: #d4d4d4;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.code-content :deep(.comment) {
  color: #6a9955;
}

.code-content :deep(.keyword) {
  color: #569cd6;
}

.code-content :deep(.string) {
  color: #ce9178;
}

.code-content :deep(.class-name) {
  color: #4ec9b0;
}
</style>
```

- [ ] **步骤 2：Commit**

```bash
git add src/renderer/components/BossMode/Editor.vue
git commit -m "feat: create Editor component for boss mode"
```

---

### 任务 6：创建终端组件

**文件：**
- 创建：`src/renderer/components/BossMode/Terminal.vue`

- [ ] **步骤 1：创建组件文件**

```vue
<template>
  <div class="boss-terminal">
    <div class="terminal-header">
      <div class="terminal-tabs">
        <div class="terminal-tab active">
          <span>Terminal</span>
          <span class="tab-close">×</span>
        </div>
      </div>
    </div>
    <div class="terminal-content">
      <div v-for="(line, index) in displayedLines" :key="index" class="terminal-line">
        <span v-if="line.type === 'command'" class="command-prompt">></span>
        <span :class="line.type">{{ line.text }}</span>
      </div>
      <div class="terminal-input">
        <span class="command-prompt">></span>
        <span class="cursor">|</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

interface TerminalLine {
  type: string
  text: string
}

const displayedLines = ref<TerminalLine[]>([])
let intervalId: number

const logTemplates = [
  { type: 'command', text: 'npm run dev' },
  { type: 'success', text: '> VITE v5.0.0  ready in 234 ms' },
  { type: 'command', text: 'Compiling src/chapters/chapter-1.ts...' },
  { type: 'success', text: '✓ Compilation successful (2.3s)' },
  { type: 'command', text: 'Running tests...' },
  { type: 'success', text: '✓ All 42 tests passed' },
  { type: 'command', text: 'npm run build' },
  { type: 'info', text: '> Building production bundle...' },
  { type: 'success', text: '✓ Generated optimized bundle (1.2MB)' },
]

function addLog(): void {
  const template = logTemplates[Math.floor(Math.random() * logTemplates.length)]
  displayedLines.value.push({ ...template })
  
  if (displayedLines.value.length > 15) {
    displayedLines.value.shift()
  }
}

onMounted(() => {
  displayedLines.value = [
    { type: 'command', text: 'npm run dev' },
    { type: 'success', text: '> VITE v5.0.0  ready in 234 ms' },
    { type: 'info', text: '> Development server running at http://localhost:3000' },
  ]
  
  intervalId = window.setInterval(addLog, 3000)
})

onUnmounted(() => {
  if (intervalId) clearInterval(intervalId)
})
</script>

<style scoped>
.boss-terminal {
  height: 140px;
  background: #1e1e1e;
  border-top: 1px solid #3c3c3c;
  display: flex;
  flex-direction: column;
}

.terminal-header {
  padding: 4px 12px;
  background: #252526;
  border-bottom: 1px solid #3c3c3c;
}

.terminal-tabs {
  display: flex;
  gap: 4px;
}

.terminal-tab {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 12px;
  background: #3c3c3c;
  border-top-left-radius: 4px;
  border-top-right-radius: 4px;
  font-size: 12px;
  color: #858585;
}

.terminal-tab.active {
  background: #1e1e1e;
  color: #ccc;
}

.tab-close {
  opacity: 0;
  transition: opacity 0.2s;
}

.terminal-tab:hover .tab-close {
  opacity: 1;
}

.terminal-content {
  flex: 1;
  padding: 8px 12px;
  overflow-y: auto;
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 12px;
}

.terminal-line {
  display: flex;
  gap: 8px;
  line-height: 1.5;
}

.command-prompt {
  color: #4ec9b0;
}

.terminal-line .command {
  color: #d4d4d4;
}

.terminal-line .success {
  color: #6a9955;
}

.terminal-line .info {
  color: #569cd6;
}

.terminal-input {
  display: flex;
  gap: 8px;
  margin-top: 4px;
}

.cursor {
  animation: blink 1s step-end infinite;
  color: #d4d4d4;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}
</style>
```

- [ ] **步骤 2：Commit**

```bash
git add src/renderer/components/BossMode/Terminal.vue
git commit -m "feat: create Terminal component with animated logs"
```

---

### 任务 7：创建状态栏组件

**文件：**
- 创建：`src/renderer/components/BossMode/StatusBar.vue`

- [ ] **步骤 1：创建组件文件**

```vue
<template>
  <div class="boss-status-bar">
    <div class="status-left">
      <span class="status-item">Ln {{ line }}, Col {{ col }}</span>
      <span class="status-separator">|</span>
      <span class="status-item">UTF-8</span>
      <span class="status-separator">|</span>
      <span class="status-item">TypeScript</span>
    </div>
    <div class="status-center">
      <span class="git-branch">main</span>
    </div>
    <div class="status-right">
      <span class="status-item">Spaces: 2</span>
      <span class="status-separator">|</span>
      <span class="status-item">{{ progress }}%</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

const line = ref(1)
const col = ref(1)
const progress = ref(42)

let intervalId: number

onMounted(() => {
  intervalId = window.setInterval(() => {
    line.value = Math.floor(Math.random() * 100) + 1
    col.value = Math.floor(Math.random() * 80) + 1
    progress.value = Math.min(99, progress.value + Math.floor(Math.random() * 3))
  }, 2000)
})

onUnmounted(() => {
  if (intervalId) clearInterval(intervalId)
})
</script>

<style scoped>
.boss-status-bar {
  height: 22px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 16px;
  background: #252526;
  border-top: 1px solid #3c3c3c;
  font-size: 12px;
  color: #858585;
}

.status-left,
.status-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-center {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
}

.status-item {
  padding: 0 4px;
}

.status-separator {
  color: #3c3c3c;
}

.git-branch {
  color: #6a9955;
}
</style>
```

- [ ] **步骤 2：Commit**

```bash
git add src/renderer/components/BossMode/StatusBar.vue
git commit -m "feat: create StatusBar component"
```

---

### 任务 8：创建主 BossMode 组件

**文件：**
- 创建：`src/renderer/components/BossMode/index.vue`

- [ ] **步骤 1：创建组件文件**

```vue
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
          :chapterTitle="currentChapter?.title || ''"
          :chapterContent="currentChapter?.content || ''"
          :currentChapterIndex="currentChapterIndex"
        />
        <Terminal />
      </div>
    </div>
    <StatusBar />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { booksStore, readingStore } from '@/renderer/stores'
import MenuBar from './MenuBar.vue'
import TitleBar from './TitleBar.vue'
import Sidebar from './Sidebar.vue'
import Editor from './Editor.vue'
import Terminal from './Terminal.vue'
import StatusBar from './StatusBar.vue'

const emit = defineEmits(['exit'])

const currentChapterIndex = ref(0)

const currentBook = computed(() => booksStore.selectedBook)

const chapters = computed(() => {
  if (!currentBook.value) return []
  return readingStore.getBookChapters(currentBook.value.id)
})

const currentChapter = computed(() => {
  if (chapters.value.length === 0) return null
  return chapters.value[currentChapterIndex.value] || null
})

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
```

- [ ] **步骤 2：Commit**

```bash
git add src/renderer/components/BossMode/index.vue
git commit -m "feat: create main BossMode component"
```

---

### 任务 9：修改 Reader.vue，添加领导模式切换按钮和快捷键

**文件：**
- 修改：`src/renderer/components/Reader.vue`

- [ ] **步骤 1：添加切换按钮到头部**

```vue
<el-button size="small" @click="toggleBossMode">
  {{ settingsStore.isBossMode ? '退出领导模式' : '领导模式' }}
</el-button>
```

- [ ] **步骤 2：添加 BossMode 组件和相关逻辑**

```vue
<BossMode v-if="settingsStore.isBossMode" @exit="toggleBossMode" />
```

```typescript
import BossMode from './BossMode/index.vue'

function toggleBossMode(): void {
  settingsStore.setBossMode(!settingsStore.isBossMode)
}
```

- [ ] **步骤 3：添加 Ctrl+Shift+L 快捷键**

```typescript
if (event.key === 'L' && event.ctrlKey && event.shiftKey) {
  event.preventDefault()
  toggleBossMode()
}
```

- [ ] **步骤 4：Commit**

```bash
git add src/renderer/components/Reader.vue
git commit -m "feat: add boss mode toggle button and shortcut"
```

---

### 任务 10：测试和验证

**文件：**
- 测试：所有 BossMode 组件

- [ ] **步骤 1：构建项目**

```bash
npm run build:renderer
```

- [ ] **步骤 2：启动开发模式**

```bash
npm run dev
```

- [ ] **步骤 3：测试功能**
  - 点击"领导模式"按钮进入模式
  - 使用 Ctrl+Shift+L 进入模式
  - 点击文件树切换章节
  - 使用数字键 1-9 切换章节
  - 按 Escape 退出模式
  - 双击界面退出模式
  - 终端日志自动循环播放

- [ ] **步骤 4：Commit**

```bash
git add -A
git commit -m "test: verify boss mode implementation"
```

---

## 自检

1. **规格覆盖度：** ✅ 所有需求已覆盖
2. **占位符扫描：** ✅ 无占位符
3. **类型一致性：** ✅ 类型定义一致

---

## 执行选项

计划已完成并保存到 `docs/superpowers/plans/2026-05-20-boss-mode-implementation.md`。两种执行方式：

1. **子代理驱动（推荐）** - 每个任务调度一个新的子代理，任务间进行审查，快速迭代

2. **内联执行** - 在当前会话中使用 executing-plans 执行任务，批量执行并设有检查点

选哪种方式？
