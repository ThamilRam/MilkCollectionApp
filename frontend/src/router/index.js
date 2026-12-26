import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import PrivateLayout from '../components/PrivateLayout.vue'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/LoginView.vue'),
    meta: { guestOnly: true }
  },
  {
    path: '/',
    component: PrivateLayout,
    meta: { requiresAuth: true },
    children: [
      { path: '', name: 'Dashboard', component: () => import('../views/DashboardView.vue') },
      { path: 'reports', name: 'Reports', component: () => import('../views/ReportsView.vue') },
      { path: 'daily-entry', name: 'DailyEntry', component: () => import('../views/DailyEntryView.vue') },
      { path: 'bulk-entry', name: 'BulkEntry', component: () => import('../views/BulkEntryView.vue') },
      { path: 'customers', name: 'Customers', component: () => import('../views/CustomersView.vue') },
      { path: 'products', name: 'Products', component: () => import('../views/ProductsView.vue') },
      { path: 'products/:id', name: 'ProductDetails', component: () => import('../views/ProductDetailsView.vue') },
      { path: 'purchase-products', name: 'PurchaseProducts', component: () => import('../views/PurchaseProductsView.vue') },
      { path: 'portal/:id?', name: 'CustomerPortal', component: () => import('../views/CustomerPortalView.vue') },
      { path: 'payments', name: 'Payments', component: () => import('../views/PaymentsView.vue') }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
})

router.beforeEach(async (to, from, next) => {
  const auth = useAuthStore()

  // Ensure interceptors and initial auth headers are mounted
  if (!auth.isInitialized) {
    await auth.init()
  }

  const isAuthRequired = to.matched.some(record => record.meta.requiresAuth)
  const isGuestOnly = to.matched.some(record => record.meta.guestOnly)

  if (isAuthRequired && !auth.isAuthenticated) {
    next({
      path: '/login',
      query: { redirect: to.fullPath }
    })
  } else if (isGuestOnly && auth.isAuthenticated) {
    next({ path: '/' })
  } else {
    next()
  }
})

export default router