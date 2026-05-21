export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
}

export function extractFileName(path: string): string {
  return path.split(/[/\\]/).pop()?.replace(/\.[^.]+$/, '') || ''
}

export function getFileExtension(path: string): string {
  return path.split('.').pop()?.toLowerCase() || ''
}

export function normalizePath(path: string): string {
  return path.replace(/\\/g, '/')
}

export function joinPaths(...paths: string[]): string {
  return paths.join('/').replace(/\/+/g, '/')
}
