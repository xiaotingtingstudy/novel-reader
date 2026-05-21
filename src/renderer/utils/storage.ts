import localforage from 'localforage'

let initialized = false

async function ensureInit() {
  if (!initialized) {
    console.log('Initializing localforage...')
    await localforage.config({
      name: 'NovelReader',
      version: 1.0,
      storeName: 'novel_reader_db',
      description: 'Novel Reader Database'
    })
    initialized = true
    console.log('localforage initialized successfully')
  }
}

function serialize(value: any): any {
  if (value === null || value === undefined) {
    return value
  }
  if (value instanceof Date) {
    return { __type: 'Date', value: value.toISOString() }
  }
  if (Array.isArray(value)) {
    return value.map(item => serialize(item))
  }
  if (typeof value === 'object') {
    const result: any = {}
    for (const key in value) {
      if (value.hasOwnProperty(key)) {
        result[key] = serialize(value[key])
      }
    }
    return result
  }
  return value
}

function deserialize(value: any): any {
  if (value === null || value === undefined) {
    return value
  }
  if (Array.isArray(value)) {
    return value.map(item => deserialize(item))
  }
  if (typeof value === 'object') {
    if (value.__type === 'Date') {
      return new Date(value.value)
    }
    const result: any = {}
    for (const key in value) {
      if (value.hasOwnProperty(key)) {
        result[key] = deserialize(value[key])
      }
    }
    return result
  }
  return value
}

export async function storageSetItem(key: string, value: any) {
  await ensureInit()
  const serialized = serialize(value)
  console.log(`Setting item: ${key}`, JSON.stringify(serialized).substring(0, 200) + '...')
  const result = await localforage.setItem(key, serialized)
  console.log(`Item set successfully: ${key}`)
  return result
}

export async function storageGetItem<T = any>(key: string): Promise<T | null> {
  await ensureInit()
  console.log(`Getting item: ${key}`)
  const result = await localforage.getItem(key)
  const deserialized = deserialize(result)
  console.log(`Item retrieved: ${key}, value:`, deserialized ? JSON.stringify(deserialized).substring(0, 200) + '...' : null)
  return deserialized as T | null
}

export async function storageRemoveItem(key: string) {
  await ensureInit()
  return await localforage.removeItem(key)
}

export async function storageClear() {
  await ensureInit()
  return await localforage.clear()
}
