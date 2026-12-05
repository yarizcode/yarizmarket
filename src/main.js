import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'
import { vScrollReveal } from './composables/useScrollReveal'

const app = createApp(App)
app.directive('scroll-reveal', vScrollReveal)
app.use(router).mount('#app')
