import { createApp } from 'vue'
import { loadPublicRestaurants } from './data/publicRestaurants'
import { loadResourceCatalog } from './data/resourceCatalog'
import './style.css'

async function start() {
  // Page modules build their search and map indexes when first imported.
  await Promise.all([loadPublicRestaurants(), loadResourceCatalog()])
  const { default: App } = await import('./App.vue')
  createApp(App).mount('#app')
}

void start()
