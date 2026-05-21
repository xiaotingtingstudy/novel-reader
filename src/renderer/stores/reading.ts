import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { storageSetItem, storageGetItem } from '@/renderer/utils/storage'
import type { Bookmark, Note, ReadingProgress } from '@/common/types'
import { generateId, logger } from '@/common/utils'

export const useReadingStore = defineStore('reading', () => {
  const currentChapterIndex = ref(0)
  const currentPosition = ref(0)
  const bookmarks = ref<Bookmark[]>([])
  const notes = ref<Note[]>([])
  const readingProgress = ref<ReadingProgress[]>([])
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const currentBookmarks = computed(() => bookmarks.value)
  const currentNotes = computed(() => notes.value)

  async function loadReadingData(): Promise<void> {
    error.value = null
    isLoading.value = true
    
    try {
      const [savedBookmarks, savedNotes, savedProgress] = await Promise.all([
        storageGetItem<Bookmark[]>('bookmarks'),
        storageGetItem<Note[]>('notes'),
        storageGetItem<ReadingProgress[]>('readingProgress')
      ])
      
      if (savedBookmarks) bookmarks.value = savedBookmarks
      if (savedNotes) notes.value = savedNotes
      if (savedProgress) readingProgress.value = savedProgress
      
      logger.info(`Loaded ${bookmarks.value.length} bookmarks, ${notes.value.length} notes`)
    } catch (err) {
      error.value = `加载阅读数据失败: ${err instanceof Error ? err.message : '未知错误'}`
      logger.error('Failed to load reading data:', err)
    } finally {
      isLoading.value = false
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
    logger.debug(`Added bookmark in book ${bookId}, chapter ${currentChapterIndex.value}`)
  }

  function removeBookmark(bookmarkId: string): void {
    const index = bookmarks.value.findIndex(b => b.id === bookmarkId)
    if (index !== -1) {
      bookmarks.value.splice(index, 1)
      saveBookmarks()
      logger.debug(`Removed bookmark: ${bookmarkId}`)
    }
  }

  function getBookmarksByBook(bookId: string): Bookmark[] {
    return bookmarks.value.filter(b => b.bookId === bookId)
  }

  async function saveBookmarks(): Promise<void> {
    try {
      await storageSetItem('bookmarks', bookmarks.value)
    } catch (err) {
      logger.error('Failed to save bookmarks:', err)
    }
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
    logger.debug(`Added note in book ${bookId}, chapter ${currentChapterIndex.value}`)
  }

  function updateNote(noteId: string, content: string): void {
    const note = notes.value.find(n => n.id === noteId)
    if (note) {
      note.content = content
      note.updatedAt = new Date()
      saveNotes()
      logger.debug(`Updated note: ${noteId}`)
    }
  }

  function removeNote(noteId: string): void {
    const index = notes.value.findIndex(n => n.id === noteId)
    if (index !== -1) {
      notes.value.splice(index, 1)
      saveNotes()
      logger.debug(`Removed note: ${noteId}`)
    }
  }

  function getNotesByBook(bookId: string): Note[] {
    return notes.value.filter(n => n.bookId === bookId)
  }

  function getNotesByChapter(bookId: string, chapterIndex: number): Note[] {
    return notes.value.filter(n => n.bookId === bookId && n.chapterIndex === chapterIndex)
  }

  async function saveNotes(): Promise<void> {
    try {
      await storageSetItem('notes', notes.value)
    } catch (err) {
      logger.error('Failed to save notes:', err)
    }
  }

  function setCurrentChapter(index: number): void {
    currentChapterIndex.value = index
  }

  function setCurrentPosition(position: number): void {
    currentPosition.value = position
  }

  function saveProgress(bookId: string): void {
    const existingIndex = readingProgress.value.findIndex(p => p.bookId === bookId)
    const progress: ReadingProgress = {
      bookId,
      chapterIndex: currentChapterIndex.value,
      position: currentPosition.value,
      lastReadAt: new Date()
    }
    
    if (existingIndex !== -1) {
      readingProgress.value[existingIndex] = progress
    } else {
      readingProgress.value.push(progress)
    }
    
    saveReadingProgress()
  }

  function getProgress(bookId: string): ReadingProgress | undefined {
    return readingProgress.value.find(p => p.bookId === bookId)
  }

  async function saveReadingProgress(): Promise<void> {
    try {
      await storageSetItem('readingProgress', readingProgress.value)
    } catch (err) {
      logger.error('Failed to save reading progress:', err)
    }
  }

  function clearAllData(): void {
    bookmarks.value = []
    notes.value = []
    readingProgress.value = []
    Promise.all([saveBookmarks(), saveNotes(), saveReadingProgress()])
    logger.info('Cleared all reading data')
  }

  return {
    currentChapterIndex,
    currentPosition,
    bookmarks,
    currentBookmarks,
    notes,
    currentNotes,
    isLoading,
    error,
    loadReadingData,
    addBookmark,
    removeBookmark,
    getBookmarksByBook,
    addNote,
    updateNote,
    removeNote,
    getNotesByBook,
    getNotesByChapter,
    setCurrentChapter,
    setCurrentPosition,
    saveProgress,
    getProgress,
    clearAllData
  }
})
