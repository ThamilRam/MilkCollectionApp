<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p class="text-sm text-slate-500 mt-0.5">Overview of your milk collection operations</p>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      <div v-for="i in 4" :key="i" class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 animate-pulse">
        <div class="h-4 bg-slate-200 rounded w-1/2 mb-4"></div>
        <div class="h-8 bg-slate-200 rounded w-3/4"></div>
      </div>
    </div>

    <!-- Stats Grid -->
    <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      <div
        v-for="stat in stats"
        :key="stat.label"
        class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 hover:shadow-md transition-shadow"
      >
        <div class="flex items-start justify-between">
          <div>
            <p class="text-sm font-medium text-slate-500">{{ stat.label }}</p>
            <p class="mt-2 text-2xl font-bold text-slate-900">{{ stat.value }}</p>
          </div>
          <div :class="['w-12 h-12 rounded-xl flex items-center justify-center text-xl', stat.bg]">
            {{ stat.icon }}
          </div>
        </div>
        <div :class="['mt-4 text-xs font-medium', stat.text]">{{ stat.hint }}</div>
      </div>
    </div>

    <!-- Date Filter & Report -->
    <div class="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div class="px-6 py-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 class="text-base font-semibold text-slate-900">Date-wise Collection</h3>
          <p class="text-sm text-slate-500 mt-0.5">Filter records by date range</p>
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <div class="flex items-center gap-2">
            <label class="text-xs font-medium text-slate-500 whitespace-nowrap">From</label>
            <input
              type="date"
              v-model="fromDate"
              class="rounded-xl border-slate-200 border px-3 py-2 text-sm focus:ring-violet-500 focus:border-violet-500 outline-none transition"
            />
          </div>
          <div class="flex items-center gap-2">
            <label class="text-xs font-medium text-slate-500 whitespace-nowrap">To</label>
            <input
              type="date"
              v-model="toDate"
              class="rounded-xl border-slate-200 border px-3 py-2 text-sm focus:ring-violet-500 focus:border-violet-500 outline-none transition"
            />
          </div>
          <button
            @click="loadDateWise"
            class="inline-flex items-center gap-2 bg-violet-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-violet-700 transition-colors shadow-sm shadow-violet-500/20"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z" />
            </svg>
            Apply Filter
          </button>
        </div>
      </div>

      <!-- Table -->
      <div class="overflow-x-auto" :class="dateWiseData.length > 20 ? 'max-h-96 overflow-y-auto' : ''">
        <table class="min-w-full">
          <thead class="bg-slate-50/80 sticky top-0 z-10">
            <tr>
              <th class="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
              <th class="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">AM Count</th>
              <th class="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">PM Count</th>
              <th class="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">AM Milk (L)</th>
              <th class="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">PM Milk (L)</th>
              <th class="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Total (L)</th>
              <th class="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Amount (₹)</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="row in dateWiseData" :key="row.date" class="hover:bg-violet-50/30 transition-colors">
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{{ formatDate(row.date) }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-600 text-right">
                <span class="inline-flex items-center justify-center px-2.5 py-0.5 rounded-lg bg-green-100 text-green-700 text-xs font-semibold">{{ row.am_count }}</span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-600 text-right">
                <span class="inline-flex items-center justify-center px-2.5 py-0.5 rounded-lg bg-amber-100 text-amber-700 text-xs font-semibold">{{ row.pm_count }}</span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-700 text-right font-medium">{{ formatNumber(row.am_milk) }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-700 text-right font-medium">{{ formatNumber(row.pm_milk) }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-900 text-right font-bold">
                {{ formatNumber(parseFloat(row.am_milk) + parseFloat(row.pm_milk)) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-violet-700 text-right font-bold">₹{{ formatNumber(row.total_amount) }}</td>
            </tr>
            <tr v-if="dateWiseData.length === 0">
              <td colspan="7" class="px-6 py-16 text-center">
                <div class="text-4xl mb-3">📭</div>
                <p class="text-slate-500 font-medium">No records found</p>
                <p class="text-slate-400 text-sm mt-1">Try adjusting the date range filter</p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Grand Totals Footer -->
      <div class="bg-gradient-to-r from-violet-900 to-indigo-900 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-b-2xl">
        <div>
          <div class="text-violet-300 text-xs font-medium uppercase tracking-wide">Grand Total Milk</div>
          <div class="text-2xl font-bold text-white mt-0.5">{{ formatNumber(dashboard?.total_milk) }} <span class="text-violet-300 text-lg">L</span></div>
        </div>
        <div class="sm:text-right">
          <div class="text-violet-300 text-xs font-medium uppercase tracking-wide">Grand Total Amount</div>
          <div class="text-2xl font-bold text-white mt-0.5">₹{{ formatNumber(dashboard?.total_amount) }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useMilkStore } from '../stores/milkStore'

const store = useMilkStore()
const fromDate = ref('')
const toDate = ref('')

const dashboard = computed(() => store.dashboard)
const dateWiseData = computed(() => store.dateWiseData)
const loading = computed(() => store.loading)

const stats = computed(() => [
  {
    icon: '👥',
    label: 'Active Customers',
    value: dashboard.value?.active_customers || 0,
    hint: 'Total enrolled members',
    bg: 'bg-blue-100',
    text: 'text-blue-600'
  },
  {
    icon: '🥛',
    label: "Today's Milk",
    value: `${formatNumber(dashboard.value?.today_milk)} L`,
    hint: 'Collected today',
    bg: 'bg-emerald-100',
    text: 'text-emerald-600'
  },
  {
    icon: '💰',
    label: "Today's Amount",
    value: `₹${formatNumber(dashboard.value?.today_amount)}`,
    hint: 'Revenue today',
    bg: 'bg-amber-100',
    text: 'text-amber-600'
  },
  {
    icon: '📅',
    label: 'This Month',
    value: `${formatNumber(dashboard.value?.month_milk)} L`,
    hint: 'Monthly collection',
    bg: 'bg-violet-100',
    text: 'text-violet-600'
  }
])

const formatNumber = (val) => {
  if (!val) return '0.00'
  return Number(val).toFixed(2)
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

const loadDateWise = () => {
  const params = {}
  if (fromDate.value) params.from_date = fromDate.value
  if (toDate.value) params.to_date = toDate.value
  store.fetchDateWise(params)
}

onMounted(() => {
  store.fetchDashboard()
  store.fetchDateWise()
})
</script>