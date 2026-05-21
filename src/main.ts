import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import localforage from 'localforage'
import App from './renderer/App.vue'

import 'element-plus/dist/index.css'

localforage.config({
  name: 'NovelReader',
  version: 1.0,
  storeName: 'novel_reader_db',
  description: 'Novel Reader Database'
})

const app = createApp(App)
app.use(createPinia())
app.use(ElementPlus)
app.mount('#app')
