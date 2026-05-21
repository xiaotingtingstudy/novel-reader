import type { ParsedBook } from '@/common/types'
import Epub from 'epubjs'
import { logger } from '@/common/utils'

export async function parseEpub(filePath: string): Promise<ParsedBook> {
  const book = (Epub as any)(`file://${filePath}`)
  
  await book.ready
  
  const bookData = book as any
  const metadata = bookData.metadata || {}
  
  const title = metadata.title?.[0]?.value || metadata['dc:title'] || '未知书籍'
  const author = metadata.creator?.[0]?.value || metadata['dc:creator'] || '未知作者'
  const chapters: { title: string; content: string }[] = []

  const spine = bookData.spine || []
  
  for (const item of spine) {
    if (item && typeof item.load === 'function') {
      try {
        const chapter = await item.load()
        const htmlContent = chapter?.content || ''
        const textContent = htmlContent.replace(/<[^>]*>/g, '').trim()
        
        if (textContent && textContent.length > 10) {
          const label = item?.label || item?.href || ''
          chapters.push({
            title: label || `第${chapters.length + 1}章`,
            content: textContent
          })
        }
      } catch (error) {
        logger.warn(`Failed to load chapter from EPUB: ${error}`)
      }
    }
  }

  if (chapters.length === 0) {
    chapters.push({ title: title, content: '无法解析 EPUB 内容' })
  }

  logger.debug(`Parsed EPUB file: ${chapters.length} chapters`)
  
  return { title, author, chapters }
}
