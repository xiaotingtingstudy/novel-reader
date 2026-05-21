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
  themeId?: string
  codeMode?: boolean
  bossMode?: boolean
}

export interface ParsedBook {
  title: string
  author: string
  chapters: { title: string; content: string }[]
}
