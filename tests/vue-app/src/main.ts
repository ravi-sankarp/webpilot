import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import FormView from './views/FormView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'dashboard',
      component: FormView
    },
    {
      path: '/users',
      name: 'users',
      component: FormView
    },
    {
      path: '/blogs',
      name: 'blogs',
      component: FormView
    }
  ]
})

const app = createApp(App)
app.use(router)
app.mount('#app')

// Expose router globally for WebPilot
;(window as any).__VUE_ROUTER__ = router
