import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { storageSetItem, storageGetItem } from '@/renderer/utils/storage'
import type { Book } from '@/common/types'
import { generateId, getFileExtension, logger } from '@/common/utils'
import { parseTxt } from '@/common/parsers/txtParser'
import { parseEpub } from '@/common/parsers/epubParser'
import { parseMobi } from '@/common/parsers/mobiParser'

export const useBooksStore = defineStore('books', () => {
  const books = ref<Book[]>([])
  const selectedBookId = ref<string | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const selectedBook = computed(() => 
    books.value.find(b => b.id === selectedBookId.value)
  )

  const sortedBooks = computed(() => 
    [...books.value].sort((a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime())
  )

  async function addBook(filePath: string): Promise<void> {
    error.value = null
    isLoading.value = true
    
    try {
      const stats = await window.api.getFileStats(filePath)
      const ext = getFileExtension(filePath)
      
      let title = ''
      let author = '未知作者'
      
      try {
        if (ext === 'txt') {
          const content = await window.api.readFile(filePath)
          const parsed = await parseTxt(content)
          title = parsed.title
          author = parsed.author
        } else if (ext === 'epub') {
          const parsed = await parseEpub(filePath)
          title = parsed.title
          author = parsed.author
        } else if (ext === 'mobi') {
          const parsed = await parseMobi(filePath)
          title = parsed.title
          author = parsed.author
        }
      } catch (parseError) {
        logger.warn('Failed to parse book metadata:', parseError)
        title = filePath.split(/[/\\]/).pop()?.replace(/\.[^.]+$/, '') || '未知书籍'
      }

      const existingBook = books.value.find(b => b.path === filePath)
      if (existingBook) {
        error.value = '该书已在书架中'
        return
      }

      const book: Book = {
        id: generateId(),
        title,
        author,
        path: filePath,
        format: ext as Book['format'],
        size: stats.size,
        progress: 0,
        addedAt: new Date()
      }

      books.value.push(book)
      await saveBooks()
      logger.info(`Added book: ${title}`)
    } catch (err) {
      error.value = `添加书籍失败: ${err instanceof Error ? err.message : '未知错误'}`
      logger.error('Failed to add book:', err)
    } finally {
      isLoading.value = false
    }
  }

  function removeBook(bookId: string): void {
    const index = books.value.findIndex(b => b.id === bookId)
    if (index !== -1) {
      const removedBook = books.value[index]
      books.value.splice(index, 1)
      if (selectedBookId.value === bookId) {
        selectedBookId.value = null
      }
      saveBooks()
      logger.info(`Removed book: ${removedBook.title}`)
    }
  }

  function selectBook(bookId: string | null): void {
    selectedBookId.value = bookId
  }

  function updateProgress(bookId: string, progress: number): void {
    const book = books.value.find(b => b.id === bookId)
    if (book) {
      book.progress = Math.max(0, Math.min(100, progress))
      book.lastReadAt = new Date()
      saveBooks()
    }
  }

  async function loadBooks(): Promise<void> {
    error.value = null
    isLoading.value = true
    
    try {
      const saved = await storageGetItem<Book[]>('books')
      if (saved) {
        books.value = saved.map(book => ({
          ...book,
          addedAt: new Date(book.addedAt),
          lastReadAt: book.lastReadAt ? new Date(book.lastReadAt) : undefined
        }))
      }
      logger.info(`Loaded ${books.value.length} books`)
    } catch (err) {
      error.value = `加载书籍列表失败: ${err instanceof Error ? err.message : '未知错误'}`
      logger.error('Failed to load books:', err)
    } finally {
      isLoading.value = false
    }
  }

  async function saveBooks(): Promise<void> {
    try {
      await storageSetItem('books', books.value)
    } catch (err) {
      logger.error('Failed to save books:', err)
    }
  }

  function getBookById(bookId: string): Book | undefined {
    return books.value.find(b => b.id === bookId)
  }

  function getBooksByFormat(format: Book['format']): Book[] {
    return books.value.filter(b => b.format === format)
  }

  return {
    books,
    sortedBooks,
    selectedBookId,
    selectedBook,
    isLoading,
    error,
    addBook,
    removeBook,
    selectBook,
    updateProgress,
    loadBooks,
    getBookById,
    getBooksByFormat
  }
})
