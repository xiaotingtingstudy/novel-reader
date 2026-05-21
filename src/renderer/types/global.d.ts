interface Window {
  api: {
    selectFiles: (extensions: string[]) => Promise<string[]>
    readFile: (path: string) => Promise<string>
    getFileStats: (path: string) => Promise<{ size: number; mtime: Date }>
    saveData: (key: string, data: any) => Promise<void>
    loadData: (key: string) => Promise<any>
    showError: (message: string) => void
  }
}

declare module '@xincmm/foliate-js' {
  export function makeBook(file: File): Promise<Book>
  
  export interface Book {
    metadata?: {
      title?: string
      creator?: string[]
    }
    getToc?: () => Promise<{ title: string; href: string }[]>
    loadTextContent?: (href?: string) => Promise<string>
  }
}
