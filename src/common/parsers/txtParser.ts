import type { ParsedBook } from '@/common/types'
import { logger } from '@/common/utils'

export async function parseTxt(content: string): Promise<ParsedBook> {
  const lines = content.replace(/\r\n/g, '\n').split('\n')
  const chapters: { title: string; content: string }[] = []
  let currentChapter: string[] = []
  let title = '未知书籍'
  let currentChapterTitle = ''
  let author = '未知作者'

  const chapterPattern = /^第[零一二三四五六七八九十百千万\d]+[章节回幕卷]/
  const titlePattern = /^(《.*》|【.*】|「.*」)/
  const authorPattern = /^[作著]者[\s：:]*(.+)/

  for (let i = 0; i < Math.min(30, lines.length); i++) {
    const trimmed = lines[i].trim()
    
    if (titlePattern.test(trimmed)) {
      title = trimmed.replace(/[《》【】「」]/g, '')
    } else if (authorPattern.test(trimmed)) {
      author = trimmed.replace(authorPattern, '$1').trim()
    } else if (trimmed && !chapterPattern.test(trimmed) && i < 5 && !title) {
      title = trimmed
    }
  }

  for (const line of lines) {
    const trimmed = line.trim()
    
    if (chapterPattern.test(trimmed)) {
      if (currentChapter.length > 0) {
        chapters.push({
          title: currentChapterTitle || `第${chapters.length + 1}章`,
          content: currentChapter.join('\n').trim()
        })
        currentChapter = []
      }
      currentChapterTitle = trimmed
      currentChapter.push(trimmed)
    } else {
      currentChapter.push(line)
    }
  }

  if (currentChapter.length > 0) {
    chapters.push({
      title: currentChapterTitle || `第${chapters.length + 1}章`,
      content: currentChapter.join('\n').trim()
    })
  }

  if (chapters.length === 0) {
    chapters.push({ title: title, content: content.trim() })
  }

  logger.debug(`Parsed TXT file: ${chapters.length} chapters`)
  
  return { title, author, chapters }
}
