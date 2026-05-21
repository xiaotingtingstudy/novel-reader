<template>
  <div class="boss-editor">
    <div class="editor-tabs">
      <div 
        v-for="(chapter, index) in chapters" 
        :key="index"
        class="editor-tab"
        :class="{ active: index === currentChapterIndex }"
        @click="$emit('selectChapter', index)"
      >
        <span class="tab-icon">📄</span>
        <span>chapter-{{ index + 1 }}.ts</span>
        <span class="tab-close" @click.stop="$emit('closeTab', index)">×</span>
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
  chapters: { title: string; content: string }[]
  currentChapterIndex: number
}>()

defineEmits(['selectChapter', 'closeTab'])

const currentChapter = computed(() => {
  return props.chapters[props.currentChapterIndex] || { title: '', content: '' }
})

const lineCount = computed(() => {
  const content = currentChapter.value.content || ''
  return Math.max(content.split('\n').length + 50, 80)
})

const formattedCode = computed(() => {
  const title = currentChapter.value.title || 'Untitled Chapter'
  const content = currentChapter.value.content || ''
  const lines = content.split('\n').filter(line => line.trim())
  const chapterNum = props.currentChapterIndex + 1
  
  let code = '/**\n'
  code += ' * ' + '='.repeat(60) + '\n'
  code += ' * Novel Reader - Chapter ' + chapterNum + '\n'
  code += ' * ' + '='.repeat(60) + '\n'
  code += ' * \n'
  code += ' * Chapter Title: ' + escapeHtml(title) + '\n'
  code += ' * File Path: ./src/chapters/chapter-' + chapterNum + '.ts\n'
  code += ' * \n'
  code += ' * Chapter Description:\n'
  
  lines.forEach((line, idx) => {
    code += ' * ' + (idx + 1) + '. ' + escapeHtml(line) + '\n'
  })
  
  code += ' * \n'
  code += ' * @author NovelReader Team <dev@novelreader.app>\n'
  code += ' * @version 2.0.' + chapterNum + '\n'
  code += ' * @date ' + new Date().toISOString().split('T')[0] + '\n'
  code += ' * @license MIT\n'
  code += ' * @see https://docs.novelreader.app/api/chapters\n'
  code += ' */\n\n'
  
  code += '// ' + '-'.repeat(60) + '\n'
  code += '// Imports & Dependencies\n'
  code += '// ' + '-'.repeat(60) + '\n'
  code += 'import { Chapter, ChapterMetadata, StoryContext } from \'@/models/types\';\n'
  code += 'import { parseContent, sanitizeText, tokenizeChapter } from \'@/utils/parser\';\n'
  code += 'import { logger, LoggerLevel } from \'@/utils/logger\';\n'
  code += 'import { storage, StorageOptions } from \'@/utils/storage\';\n'
  code += 'import { apiService, ChapterApiResponse } from \'@/services/api.service\';\n'
  code += 'import { debounce, throttle } from \'lodash-es\';\n\n'
  
  code += '// ' + '-'.repeat(60) + '\n'
  code += '// Type Definitions\n'
  code += '// ' + '-'.repeat(60) + '\n'
  code += 'export interface Chapter' + chapterNum + 'Config {\n'
  code += '  enableCache: boolean;\n'
  code += '  maxDisplayLines: number;\n'
  code += '  autoScroll: boolean;\n'
  code += '  renderMode: \'normal\' | \'focus\' | \'distraction-free\';\n'
  code += '  fontSize: number;\n'
  code += '  lineSpacing: number;\n'
  code += '}\n\n'
  
  code += 'export interface Chapter' + chapterNum + 'State {\n'
  code += '  isLoaded: boolean;\n'
  code += '  isProcessing: boolean;\n'
  code += '  currentPosition: number;\n'
  code += '  readingProgress: number;\n'
  code += '  annotations: ChapterAnnotation[];\n'
  code += '  bookmarks: number[];\n'
  code += '}\n\n'
  
  code += 'export interface ChapterAnnotation {\n'
  code += '  id: string;\n'
  code += '  position: number;\n'
  code += '  content: string;\n'
  code += '  createdAt: Date;\n'
  code += '  updatedAt: Date;\n'
  code += '}\n\n'
  
  code += '// ' + '-'.repeat(60) + '\n'
  code += '// Constants & Defaults\n'
  code += '// ' + '-'.repeat(60) + '\n'
  code += 'const DEFAULT_CONFIG: Chapter' + chapterNum + 'Config = {\n'
  code += '  enableCache: true,\n'
  code += '  maxDisplayLines: 500,\n'
  code += '  autoScroll: false,\n'
  code += '  renderMode: \'normal\',\n'
  code += '  fontSize: 16,\n'
  code += '  lineSpacing: 1.8\n'
  code += '};\n\n'
  
  code += 'const CACHE_TTL = 86400000;\n'
  code += 'const RETRY_ATTEMPTS = 3;\n'
  code += 'const RETRY_DELAY = 1000;\n\n'
  
  code += '// ' + '-'.repeat(60) + '\n'
  code += '// Chapter' + chapterNum + ' Class Implementation\n'
  code += '// ' + '-'.repeat(60) + '\n'
  code += '/**\n'
  code += ' * Chapter ' + chapterNum + ' Content Management Class\n'
  code += ' * Handles chapter loading, parsing, caching, and rendering\n'
  code += ' * \n'
  code += ' * @class Chapter' + chapterNum + '\n'
  code += ' * @implements {Chapter}\n'
  code += ' * @since 2.0.0\n'
  code += ' */\n'
  code += 'export class Chapter' + chapterNum + ' implements Chapter {\n'
  code += '  private readonly title: string = \"' + escapeHtml(title) + '\";\n'
  code += '  private readonly chapterNumber: number = ' + chapterNum + ';\n'
  code += '  private content: string = \'\';\n'
  code += '  private metadata: ChapterMetadata | null = null;\n'
  code += '  private config: Chapter' + chapterNum + 'Config;\n'
  code += '  private state: Chapter' + chapterNum + 'State;\n'
  code += '  private context: StoryContext | undefined;\n'
  code += '  private debouncedSave: () => Promise<void>;\n\n'
  
  code += '  /**\n'
  code += '   * Create chapter instance\n'
  code += '   * \n'
  code += '   * @param config - Chapter configuration options\n'
  code += '   * @param context - Story context\n'
  code += '   */\n'
  code += '  constructor(\n'
  code += '    config: Partial<Chapter' + chapterNum + 'Config> = {},\n'
  code += '    context?: StoryContext\n'
  code += '  ) {\n'
  code += '    this.config = { ...DEFAULT_CONFIG, ...config };\n'
  code += '    this.context = context;\n'
  code += '    this.state = this.createInitialState();\n'
  code += '    this.debouncedSave = debounce(() => this.saveState(), 1000);\n'
  code += '    this.initialize().catch(err => {\n'
  code += '      logger.error(\"Chapter ' + chapterNum + ' initialization failed:\", err);\n'
  code += '    });\n'
  code += '  }\n\n'
  
  code += '  private createInitialState(): Chapter' + chapterNum + 'State {\n'
  code += '    return {\n'
  code += '      isLoaded: false,\n'
  code += '      isProcessing: false,\n'
  code += '      currentPosition: 0,\n'
  code += '      readingProgress: 0,\n'
  code += '      annotations: [],\n'
  code += '      bookmarks: []\n'
  code += '    };\n'
  code += '  }\n\n'
  
  code += '  /**\n'
  code += '   * Initialize chapter asynchronously\n'
  code += '   */\n'
  code += '  private async initialize(): Promise<void> {\n'
  code += '    logger.info(\"Initializing Chapter \" + chapterNum + \": \" + this.title);\n'
  code += '    try {\n'
  code += '      const [metadataResult, contentResult] = await Promise.all([\n'
  code += '        this.loadMetadata().catch(err => {\n'
  code += '          logger.warn(\"Failed to load metadata:\", err);\n'
  code += '          return null;\n'
  code += '        }),\n'
  code += '        this.loadContent()\n'
  code += '      ]);\n'
  code += '      this.metadata = metadataResult;\n'
  code += '      this.state.isLoaded = true;\n'
  code += '      logger.info(\"Chapter ' + chapterNum + ' initialized successfully\");\n'
  code += '    } catch (error) {\n'
  code += '      logger.error(\"Chapter ' + chapterNum + ' initialization failed:\", error);\n'
  code += '      throw error;\n'
  code += '    }\n'
  code += '  }\n\n'
  
  code += '  /**\n'
  code += '   * Wait for chapter initialization\n'
  code += '   */\n'
  code += '  async ready(): Promise<void> {\n'
  code += '    if (this.state.isLoaded) return;\n'
  code += '    return new Promise((resolve, reject) => {\n'
  code += '      const checkInterval = setInterval(() => {\n'
  code += '        if (this.state.isLoaded) {\n'
  code += '          clearInterval(checkInterval);\n'
  code += '          resolve();\n'
  code += '        }\n'
  code += '      }, 50);\n'
  code += '      setTimeout(() => {\n'
  code += '        clearInterval(checkInterval);\n'
  code += '        reject(new Error(\"Chapter ' + chapterNum + ' initialization timeout\"));\n'
  code += '      }, 30000);\n'
  code += '    });\n'
  code += '  }\n\n'
  
  code += '  /**\n'
  code += '   * Load chapter metadata\n'
  code += '   */\n'
  code += '  private async loadMetadata(): Promise<ChapterMetadata> {\n'
  code += '    logger.debug(\"Loading metadata for Chapter \" + chapterNum);\n'
  code += '    const response: ChapterApiResponse = await apiService.getChapterMetadata(\n'
  code += '      this.title,\n'
  code += '      this.chapterNumber\n'
  code += '    );\n'
  code += '    return response.metadata;\n'
  code += '  }\n\n'
  
  code += '  /**\n'
  code += '   * Load chapter content with caching\n'
  code += '   */\n'
  code += '  private async loadContent(): Promise<void> {\n'
  code += '    const cacheKey = \"chapter_\" + this.chapterNumber + \"_\" + this.title;\n'
  code += '    if (this.config.enableCache) {\n'
  code += '      const cached = await storage.get<string>(cacheKey, { ttl: CACHE_TTL });\n'
  code += '      if (cached) {\n'
  code += '        this.content = cached;\n'
  code += '        logger.debug(\"Chapter ' + chapterNum + ' loaded from cache\");\n'
  code += '        return;\n'
  code += '      }\n'
  code += '    }\n'
  code += '    const rawContent = await this.fetchWithRetry(() => \n'
  code += '      apiService.fetchChapterContent(this.title)\n'
  code += '    );\n'
  code += '    const parsed = parseContent(rawContent);\n'
  code += '    this.content = sanitizeText(parsed);\n'
  code += '    if (this.config.enableCache) {\n'
  code += '      await storage.set(cacheKey, this.content);\n'
  code += '    }\n'
  code += '  }\n\n'
  
  code += '  private async fetchWithRetry<T>(\n'
  code += '    fetcher: () => Promise<T>,\n'
  code += '    attempts: number = RETRY_ATTEMPTS\n'
  code += '  ): Promise<T> {\n'
  code += '    try {\n'
  code += '      return await fetcher();\n'
  code += '    } catch (error) {\n'
  code += '      if (attempts > 1) {\n'
  code += '        logger.warn(\"Fetch attempt failed, retrying:\", error);\n'
  code += '        await this.delay(RETRY_DELAY);\n'
  code += '        return this.fetchWithRetry(fetcher, attempts - 1);\n'
  code += '      }\n'
  code += '      throw error;\n'
  code += '    }\n'
  code += '  }\n\n'
  
  code += '  private delay(ms: number): Promise<void> {\n'
  code += '    return new Promise(resolve => setTimeout(resolve, ms));\n'
  code += '  }\n\n'
  
  code += '  getTitle(): string {\n'
  code += '    return this.title;\n'
  code += '  }\n\n'
  
  code += '  getChapterNumber(): number {\n'
  code += '    return this.chapterNumber;\n'
  code += '  }\n\n'
  
  code += '  getContent(): string {\n'
  code += '    return this.content;\n'
  code += '  }\n\n'
  
  code += '  getMetadata(): ChapterMetadata | null {\n'
  code += '    return this.metadata;\n'
  code += '  }\n\n'
  
  code += '  getState(): Chapter' + chapterNum + 'State {\n'
  code += '    return { ...this.state };\n'
  code += '  }\n\n'
  
  code += '  setContext(context: StoryContext): void {\n'
  code += '    this.context = context;\n'
  code += '  }\n\n'
  
  code += '  updatePosition(position: number): void {\n'
  code += '    this.state.currentPosition = position;\n'
  code += '    this.state.readingProgress = this.calculateProgress(position);\n'
  code += '    this.debouncedSave();\n'
  code += '  }\n\n'
  
  code += '  private calculateProgress(position: number): number {\n'
  code += '    if (!this.content) return 0;\n'
  code += '    return Math.min((position / this.content.length) * 100, 100);\n'
  code += '  }\n\n'
  
  code += '  addBookmark(position: number): boolean {\n'
  code += '    if (this.state.bookmarks.includes(position)) {\n'
  code += '      return false;\n'
  code += '    }\n'
  code += '    this.state.bookmarks.push(position);\n'
  code += '    this.state.bookmarks.sort((a, b) => a - b);\n'
  code += '    this.debouncedSave();\n'
  code += '    return true;\n'
  code += '  }\n\n'
  
  code += '  removeBookmark(position: number): boolean {\n'
  code += '    const index = this.state.bookmarks.indexOf(position);\n'
  code += '    if (index === -1) {\n'
  code += '      return false;\n'
  code += '    }\n'
  code += '    this.state.bookmarks.splice(index, 1);\n'
  code += '    this.debouncedSave();\n'
  code += '    return true;\n'
  code += '  }\n\n'
  
  code += '  addAnnotation(position: number, content: string): string {\n'
  code += '    const annotation: ChapterAnnotation = {\n'
  code += '      id: this.generateId(),\n'
  code += '      position,\n'
  code += '      content,\n'
  code += '      createdAt: new Date(),\n'
  code += '      updatedAt: new Date()\n'
  code += '    };\n'
  code += '    this.state.annotations.push(annotation);\n'
  code += '    this.debouncedSave();\n'
  code += '    return annotation.id;\n'
  code += '  }\n\n'
  
  code += '  updateAnnotation(id: string, content: string): boolean {\n'
  code += '    const annotation = this.state.annotations.find(a => a.id === id);\n'
  code += '    if (!annotation) {\n'
  code += '      return false;\n'
  code += '    }\n'
  code += '    annotation.content = content;\n'
  code += '    annotation.updatedAt = new Date();\n'
  code += '    this.debouncedSave();\n'
  code += '    return true;\n'
  code += '  }\n\n'
  
  code += '  deleteAnnotation(id: string): boolean {\n'
  code += '    const index = this.state.annotations.findIndex(a => a.id === id);\n'
  code += '    if (index === -1) {\n'
  code += '      return false;\n'
  code += '    }\n'
  code += '    this.state.annotations.splice(index, 1);\n'
  code += '    this.debouncedSave();\n'
  code += '    return true;\n'
  code += '  }\n\n'
  
  code += '  private generateId(): string {\n'
  code += '    return \"ch\" + this.chapterNumber + \"_\" + Date.now() + \"_\" + \n'
  code += '      Math.random().toString(36).substr(2, 9);\n'
  code += '  }\n\n'
  
  code += '  private async saveState(): Promise<void> {\n'
  code += '    try {\n'
  code += '      const stateKey = \"chapter_\" + this.chapterNumber + \"_state\";\n'
  code += '      await storage.set(stateKey, this.state);\n'
  code += '    } catch (error) {\n'
  code += '      logger.error(\"Failed to save chapter state:\", error);\n'
  code += '    }\n'
  code += '  }\n\n'
  
  code += '  isContentLoaded(): boolean {\n'
  code += '    return this.state.isLoaded;\n'
  code += '  }\n\n'
  
  code += '  reset(): void {\n'
  code += '    this.content = \'\';\n'
  code += '    this.state = this.createInitialState();\n'
  code += '    this.metadata = null;\n'
  code += '  }\n\n'
  
  code += '  destroy(): void {\n'
  code += '    this.debouncedSave.cancel();\n'
  code += '    this.reset();\n'
  code += '    logger.info(\"Chapter ' + chapterNum + ' destroyed\");\n'
  code += '  }\n'
  code += '}\n\n'
  
  code += '// ' + '-'.repeat(60) + '\n'
  code += '// Factory Functions\n'
  code += '// ' + '-'.repeat(60) + '\n'
  code += '/**\n'
  code += ' * Create Chapter' + chapterNum + ' instance\n'
  code += ' * \n'
  code += ' * @param config - Configuration options\n'
  code += ' * @param context - Story context\n'
  code += ' * @returns Chapter' + chapterNum + ' instance\n'
  code += ' */\n'
  code += 'export function createChapter' + chapterNum + '(\n'
  code += '  config?: Partial<Chapter' + chapterNum + 'Config>,\n'
  code += '  context?: StoryContext\n'
  code += '): Chapter' + chapterNum + ' {\n'
  code += '  return new Chapter' + chapterNum + '(config, context);\n'
  code += '}\n\n'
  
  code += '/**\n'
  code += ' * Create multiple chapter instances\n'
  code += ' * \n'
  code += ' * @param count - Number of chapters\n'
  code += ' * @param baseConfig - Base configuration\n'
  code += ' * @returns Chapter' + chapterNum + '[]\n'
  code += ' */\n'
  code += 'export function createChapter' + chapterNum + 'Batch(\n'
  code += '  count: number,\n'
  code += '  baseConfig?: Partial<Chapter' + chapterNum + 'Config>\n'
  code += '): Chapter' + chapterNum + '[] {\n'
  code += '  const chapters: Chapter' + chapterNum + '[] = [];\n'
  code += '  for (let i = 0; i < count; i++) {\n'
  code += '    chapters.push(createChapter' + chapterNum + '(baseConfig));\n'
  code += '  }\n'
  code += '  return chapters;\n'
  code += '}\n\n'
  
  code += '// ' + '-'.repeat(60) + '\n'
  code += '// Helper Functions\n'
  code += '// ' + '-'.repeat(60) + '\n'
  code += '/**\n'
  code += ' * Estimate reading time for chapter\n'
  code += ' * \n'
  code += ' * @param chapter - Chapter instance\n'
  code += ' * @param wordsPerMinute - Reading speed\n'
  code += ' * @returns Estimated minutes\n'
  code += ' */\n'
  code += 'export function estimateReadingTime(\n'
  code += '  chapter: Chapter' + chapterNum + ',\n'
  code += '  wordsPerMinute: number = 300\n'
  code += '): number {\n'
  code += '  const content = chapter.getContent();\n'
  code += '  const wordCount = content.replace(/\\s+/g, \" \").split(\" \").length;\n'
  code += '  return Math.ceil(wordCount / wordsPerMinute);\n'
  code += '}\n\n'
  
  code += '/**\n'
  code += ' * Split chapter content into chunks\n'
  code += ' * \n'
  code += ' * @param chapter - Chapter instance\n'
  code += ' * @param chunkSize - Chunk size in characters\n'
  code += ' * @returns Array of content chunks\n'
  code += ' */\n'
  code += 'export function chunkChapterContent(\n'
  code += '  chapter: Chapter' + chapterNum + ',\n'
  code += '  chunkSize: number = 1000\n'
  code += '): string[] {\n'
  code += '  const content = chapter.getContent();\n'
  code += '  const chunks: string[] = [];\n'
  code += '  for (let i = 0; i < content.length; i += chunkSize) {\n'
  code += '    chunks.push(content.substring(i, i + chunkSize));\n'
  code += '  }\n'
  code += '  return chunks;\n'
  code += '}\n\n'
  
  code += '// ' + '-'.repeat(60) + '\n'
  code += '// Export Default\n'
  code += '// ' + '-'.repeat(60) + '\n'
  code += 'export default Chapter' + chapterNum + ';\n'
  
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
  overflow-x: auto;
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
  white-space: nowrap;
  transition: all 0.2s;
}

.editor-tab:hover {
  background: #454545;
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
  color: #666;
}

.editor-tab:hover .tab-close {
  opacity: 1;
}

.tab-close:hover {
  color: #fff;
}

.editor-content {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.line-numbers {
  width: 60px;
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

.code-content::selection {
  background: #094771;
}
</style>
