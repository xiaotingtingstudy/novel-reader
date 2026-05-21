import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { storageSetItem, storageGetItem } from '@/renderer/utils/storage'
import type { ReadingSettings } from '@/common/types'

export interface Theme {
  id: string
  name: string
  backgroundColor: string
  textColor: string
  syntaxColor: string
  commentColor: string
  keywordColor: string
  stringColor: string
  numberColor: string
}

export const themes: Theme[] = [
  {
    id: 'light',
    name: 'Light',
    backgroundColor: '#ffffff',
    textColor: '#333333',
    syntaxColor: '#333333',
    commentColor: '#808080',
    keywordColor: '#0000ff',
    stringColor: '#008000',
    numberColor: '#800000'
  },
  {
    id: 'idea',
    name: 'IDEA',
    backgroundColor: '#e6e6c8',
    textColor: '#333333',
    syntaxColor: '#333333',
    commentColor: '#808080',
    keywordColor: '#0000ff',
    stringColor: '#008000',
    numberColor: '#800000'
  },
  {
    id: 'darcula',
    name: 'Darcula',
    backgroundColor: '#242424',
    textColor: '#a9b7c6',
    syntaxColor: '#a9b7c6',
    commentColor: '#6a9955',
    keywordColor: '#cc7832',
    stringColor: '#6a9955',
    numberColor: '#6897bb'
  },
  {
    id: 'gruvbox',
    name: 'Gruvbox Dark',
    backgroundColor: '#282828',
    textColor: '#ebdbb2',
    syntaxColor: '#ebdbb2',
    commentColor: '#928374',
    keywordColor: '#fb4934',
    stringColor: '#b8bb26',
    numberColor: '#d3869b'
  }
]

const defaultSettings: ReadingSettings = {
  fontSize: 18,
  fontFamily: 'Consolas',
  backgroundColor: '#242424',
  textColor: '#a9b7c6',
  lineHeight: 1.6,
  pageMode: 'single',
  themeId: 'darcula',
  codeMode: false,
  bossMode: false
}

export const useSettingsStore = defineStore('settings', () => {
  const settings = ref<ReadingSettings>({ ...defaultSettings })

  async function loadSettings(): Promise<void> {
    const saved = await storageGetItem<Partial<ReadingSettings>>('settings')
    if (saved) {
      settings.value = { ...defaultSettings, ...saved }
    }
  }

  async function saveSettings(): Promise<void> {
    await storageSetItem('settings', settings.value)
  }

  function setFontSize(size: number): void {
    settings.value.fontSize = Math.max(12, Math.min(32, size))
    saveSettings()
  }

  function setBackgroundColor(color: string): void {
    settings.value.backgroundColor = color
    saveSettings()
  }

  function setTextColor(color: string): void {
    settings.value.textColor = color
    saveSettings()
  }

  function setLineHeight(height: number): void {
    settings.value.lineHeight = Math.max(1.2, Math.min(3, height))
    saveSettings()
  }

  function setPageMode(mode: ReadingSettings['pageMode']): void {
    settings.value.pageMode = mode
    saveSettings()
  }

  function resetToDefault(): void {
    settings.value = { ...defaultSettings }
    saveSettings()
  }

  const currentTheme = computed(() => {
    return themes.find(t => t.id === settings.value.themeId) || themes[2]
  })

  function setTheme(themeId: string): void {
    const theme = themes.find(t => t.id === themeId)
    if (theme) {
      settings.value.themeId = themeId
      settings.value.backgroundColor = theme.backgroundColor
      settings.value.textColor = theme.textColor
      saveSettings()
    }
  }

  function setCodeMode(enabled: boolean): void {
    settings.value.codeMode = enabled
    saveSettings()
  }

  const isBossMode = computed(() => settings.value.bossMode)

  function setBossMode(enabled: boolean): void {
    settings.value.bossMode = enabled
    saveSettings()
  }

  return {
    settings,
    currentTheme,
    themes,
    isBossMode,
    loadSettings,
    saveSettings,
    setFontSize,
    setBackgroundColor,
    setTextColor,
    setLineHeight,
    setPageMode,
    setTheme,
    setCodeMode,
    setBossMode,
    resetToDefault
  }
})
