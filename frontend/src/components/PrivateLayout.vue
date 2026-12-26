<template>
  <div class="flex h-screen bg-slate-50 overflow-hidden">
    <!-- Sidebar Overlay (mobile) -->
    <div
      v-if="sidebarOpen"
      class="fixed inset-0 z-20 bg-black/40 backdrop-blur-sm md:hidden"
      @click="sidebarOpen = false"
    />

    <!-- Sidebar -->
    <aside
      :class="[
        'fixed md:static inset-y-0 left-0 z-30 flex flex-col w-64 bg-gradient-to-b from-violet-900 to-violet-950 text-white transition-[width,transform] duration-300 ease-in-out',
        sidebarIsExpanded ? 'md:w-64' : 'md:w-20',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      ]"
      @mouseenter="sidebarHovered = true"
      @mouseleave="sidebarHovered = false"
    >
      <!-- Brand -->
      <div
        :class="[
          'flex items-center gap-3 py-5 border-b border-violet-800/60',
          sidebarIsExpanded ? 'px-6' : 'md:justify-center md:px-3 px-6'
        ]"
      >
        <div class="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-xl shrink-0">🥛</div>
        <div :class="['min-w-0', sidebarIsExpanded ? '' : 'md:hidden']">
          <div class="font-bold text-base leading-tight">Milk Collection</div>
          <div class="text-violet-300 text-xs">Management System</div>
        </div>
        <button
          type="button"
          class="absolute right-2 top-5 hidden md:flex w-6 h-6 items-center justify-center rounded-lg text-violet-300 hover:bg-white/10 hover:text-white transition-colors"
          :aria-label="sidebarPinned ? 'Collapse navigation' : 'Keep navigation expanded'"
          :title="sidebarPinned ? 'Collapse navigation' : 'Keep navigation expanded'"
          @click.stop="sidebarPinned = !sidebarPinned"
        >
          <span class="text-sm">{{ sidebarPinned ? '‹' : '›' }}</span>
        </button>
      </div>

      <!-- Navigation -->
      <nav :class="['flex-1 overflow-y-auto py-4', sidebarIsExpanded ? 'px-3' : 'md:px-2 px-3']">
        <div class="space-y-1">
          <router-link
            v-for="item in navItems"
            :key="item.path"
            :to="item.path"
            @click="handleNavClick"
            :class="[
              'flex items-center gap-3 py-2.5 rounded-xl text-sm font-medium transition-all group',
              sidebarIsExpanded ? 'px-3' : 'md:justify-center md:px-2 px-3',
              isActive(item.path)
                ? 'bg-white/15 text-white shadow-sm'
                : 'text-violet-200 hover:bg-white/10 hover:text-white'
            ]"
            :title="sidebarIsExpanded ? undefined : item.name"
          >
            <span class="text-lg w-6 text-center shrink-0">{{ item.icon }}</span>
            <span :class="sidebarIsExpanded ? '' : 'md:hidden'">{{ item.name }}</span>
            <span
              v-if="isActive(item.path)"
              :class="['ml-auto w-1.5 h-1.5 rounded-full bg-violet-300', sidebarIsExpanded ? '' : 'md:hidden']"
            />
          </router-link>
        </div>
      </nav>

      <!-- User Section -->
      <div :class="['border-t border-violet-800/60', sidebarIsExpanded ? 'p-4' : 'md:p-2 p-4']">
        <div v-if="auth.isAuthenticated" :class="['flex items-center gap-3', sidebarIsExpanded ? '' : 'md:justify-center']">
          <div class="w-9 h-9 bg-white/10 rounded-xl flex items-center justify-center shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-violet-200" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M10 2a4 4 0 100 8 4 4 0 000-8zM2 18a8 8 0 0116 0H2z" clip-rule="evenodd" />
            </svg>
          </div>
          <div :class="['flex-1 min-w-0', sidebarIsExpanded ? '' : 'md:hidden']">
            <p class="text-sm font-medium text-white truncate">{{ auth.user?.full_name || 'Admin' }}</p>
            <p class="text-xs text-violet-300">Administrator</p>
          </div>
          <button
            @click="logout"
            :class="[
              'text-violet-300 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/10',
              sidebarIsExpanded ? '' : 'md:hidden'
            ]"
            title="Logout"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
        <router-link
          v-else
          to="/login"
          :class="[
            'flex items-center gap-3 py-2 rounded-xl text-violet-200 hover:bg-white/10 hover:text-white text-sm font-medium transition-all',
            sidebarIsExpanded ? 'px-3' : 'md:justify-center md:px-2 px-3'
          ]"
          :title="sidebarIsExpanded ? undefined : 'Login'"
        >
          <span>🔐</span>
          <span :class="sidebarIsExpanded ? '' : 'md:hidden'">Login</span>
        </router-link>
      </div>
    </aside>

    <!-- Main Content -->
    <div class="flex-1 flex flex-col min-w-0 overflow-hidden">
      <!-- Top bar -->
      <header class="bg-white border-b border-slate-200 px-4 sm:px-6 h-16 flex items-center gap-4 shrink-0 shadow-sm">
        <!-- Mobile hamburger -->
        <button
          @click="sidebarOpen = true"
          class="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
          aria-label="Open menu"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <!-- Page title from route -->
        <div class="flex-1">
          <h2 class="text-base font-semibold text-slate-800">{{ currentPageTitle }}</h2>
          <p class="text-xs text-slate-400 hidden sm:block">{{ formattedDate }}</p>
        </div>

        <!-- Right side items -->
        <div class="flex items-center gap-2">
          <div class="flex items-center gap-1.5 bg-violet-50 text-violet-700 text-[10px] sm:text-xs font-medium px-2 sm:px-3 py-1.5 rounded-lg whitespace-nowrap">
            <span class="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
            Online · {{ activeUserCount }} user{{ activeUserCount === 1 ? '' : 's' }}
          </div>
        </div>
      </header>

      <!-- Page content -->
      <main class="flex-1 overflow-y-auto">
        <div class="p-4 sm:p-6 lg:p-8">
          <PageLoader />
          <router-view />
        </div>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import axios from 'axios'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import config from '../config'
import PageLoader from './PageLoader.vue'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const sidebarOpen = ref(false)
const sidebarPinned = ref(false)
const sidebarHovered = ref(false)
const sidebarIsExpanded = computed(() => sidebarPinned.value || sidebarHovered.value)
const activeUserCount = ref(0)
let activeUserCountTimer = null

const handleNavClick = () => {
  sidebarPinned.value = true
  sidebarOpen.value = false
}

const loadActiveUserCount = async () => {
  if (!auth.isAuthenticated) return
  try {
    const { data } = await axios.get(`${config.API_URL}/auth/active-count`)
    activeUserCount.value = Number(data.count || 0)
  } catch {
    activeUserCount.value = 0
  }
}

const navItems = [
  { name: 'Dashboard', path: '/', icon: '📊' },
  { name: 'Daily Entry', path: '/daily-entry', icon: '📝' },
  { name: 'Bulk Entry', path: '/bulk-entry', icon: '📋' },
  { name: 'Customers', path: '/customers', icon: '👥' },
  { name: 'Portal', path: '/portal', icon: '🔍' },
  { name: 'Payments', path: '/payments', icon: '💳' },
  { name: 'Products', path: '/products', icon: '📦' },
  { name: 'Purchase', path: '/purchase-products', icon: '🛒' },
  { name: 'Reports', path: '/reports', icon: '📈' },
]

const isActive = (path) => {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}

const pageTitleMap = {
  '/': 'Dashboard',
  '/daily-entry': 'Daily Entry',
  '/bulk-entry': 'Bulk Entry',
  '/customers': 'Customer Master',
  '/portal': 'Customer Portal',
  '/payments': 'Payment Records',
  '/products': 'Products',
  '/purchase-products': 'Purchase Products',
  '/reports': 'Monthly Reports',
}

const currentPageTitle = computed(() => {
  for (const [path, title] of Object.entries(pageTitleMap)) {
    if (route.path === path || (path !== '/' && route.path.startsWith(path))) return title
  }
  return 'Milk Collection'
})

const formattedDate = computed(() => {
  return new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
})

const logout = () => {
  auth.logout()
  router.push('/login')
}

onMounted(() => {
  loadActiveUserCount()
  activeUserCountTimer = window.setInterval(loadActiveUserCount, 60 * 1000)
})

onBeforeUnmount(() => {
  if (activeUserCountTimer) window.clearInterval(activeUserCountTimer)
})
</script>