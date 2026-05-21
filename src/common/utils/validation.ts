import type { Book, ParsedBook } from '@/common/types'

export function isValidBook(book: unknown): book is Book {
  if (typeof book !== 'object' || book === null) return false
  
  const b = book as Book
  return (
    typeof b.id === 'string' &&
    typeof b.title === 'string' &&
    typeof b.author === 'string' &&
    typeof b.path === 'string' &&
    ['txt', 'epub', 'mobi'].includes(b.format) &&
    typeof b.size === 'number' &&
    typeof b.progress === 'number' &&
    b.addedAt instanceof Date
  )
}

export function isValidParsedBook(book: unknown): book is ParsedBook {
  if (typeof book !== 'object' || book === null) return false
  
  const b = book as ParsedBook
  return (
    typeof b.title === 'string' &&
    typeof b.author === 'string' &&
    Array.isArray(b.chapters) &&
    b.chapters.every(chapter => 
      typeof chapter === 'object' && 
      chapter !== null &&
      typeof chapter.title === 'string' &&
      typeof chapter.content === 'string'
    )
  )
}

export function isValidFilePath(path: string): boolean {
  const validExtensions = ['.txt', '.epub', '.mobi']
  return validExtensions.some(ext => path.toLowerCase().endsWith(ext))
}

export function sanitizeFileName(name: string): string {
  return name.replace(/[\\/:*?"<>|]/g, '_').trim()
}

export function truncateText(text: string, maxLength: number = 100): string {
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}
