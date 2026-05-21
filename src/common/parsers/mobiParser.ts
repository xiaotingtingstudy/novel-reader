import type { ParsedBook } from '@/common/types'
import { logger } from '@/common/utils'

export async function parseMobi(filePath: string): Promise<ParsedBook> {
  try {
    const content = await window.api.readFile(filePath)
    
    const titleMatch = content.match(/Title:\s*(.+)/i)
    const authorMatch = content.match(/Author:\s*(.+)/i)
    
    let title = titleMatch ? titleMatch[1].trim() : '未知书籍'
    let author = authorMatch ? authorMatch[1].trim() : '未知作者'

    const titlePattern = /^(《.*》|【.*】|「.*」)/
    const lines = content.split('\n').slice(0, 20)
    for (const line of lines) {
      const trimmed = line.trim()
      if (titlePattern.test(trimmed)) {
        title = trimmed.replace(/[《》【】「」]/g, '')
        break
      }
    }
    
    const cleanContent = content
      .replace(/[\x00-\x1F\x7F]/g, '')
      .replace(/<[^>]*>/g, '')
      .trim()
    
    const paragraphs = cleanContent.split(/\n\n+/).filter(p => p.trim())
    
    const chapters: { title: string; content: string }[] = []
    const chapterPattern = /^第[零一二三四五六七八九十百千万\d]+[章节回幕卷]/
    
    let currentChapter: string[] = []
    
    for (const paragraph of paragraphs) {
      if (chapterPattern.test(paragraph.trim()) && currentChapter.length > 10) {
        chapters.push({
          title: chapters.length === 0 ? title : `第${chapters.length}章`,
          content: currentChapter.join('\n\n').trim()
        })
        currentChapter = []
      }
      currentChapter.push(paragraph)
    }
    
    if (currentChapter.length > 0) {
      chapters.push({
        title: chapters.length === 0 ? title : `第${chapters.length + 1}章`,
        content: currentChapter.join('\n\n').trim()
      })
    }
    
    if (chapters.length === 0) {
      chapters.push({ title, content: cleanContent })
    }

    logger.debug(`Parsed MOBI file: ${chapters.length} chapters`)
    
    return { title, author, chapters }
  } catch (error) {
    logger.error('Failed to parse MOBI file:', error)
    return {
      title: '未知书籍',
      author: '未知作者',
      chapters: [{ title: '未知章节', content: '无法解析 MOBI 文件' }]
    }
  }
}
