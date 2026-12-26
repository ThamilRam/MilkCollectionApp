<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div>
      <h1 class="text-2xl font-bold text-slate-900">Monthly Reports</h1>
      <p class="text-sm text-slate-500 mt-0.5">Analytics and insights for your milk collection</p>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Customer Milk Trend -->
      <div class="bg-white rounded-2xl shadow-sm border border-slate-100">
        <div class="px-6 py-5 border-b border-slate-100">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 class="text-base font-semibold text-slate-900">Customer Milk Trend</h2>
              <p class="text-sm text-slate-500 mt-0.5">Month-wise quantity for selected customer</p>
            </div>
            <div class="flex flex-col sm:flex-row gap-2">
              <select
                v-model="selectedCustomer"
                @change="loadCustomerMonthly"
                class="rounded-xl border-slate-200 border px-3 py-2 text-sm focus:ring-2 focus:ring-violet-500 outline-none bg-white"
              >
                <option disabled value="">Select customer</option>
                <option v-for="customer in customers" :key="customer.customer_id" :value="customer.customer_id">
                  {{ customer.customer_id }} – {{ customer.name }}
                </option>
              </select>
              <select
                v-model.number="selectedYear"
                @change="loadCustomerMonthly"
                class="rounded-xl border-slate-200 border px-3 py-2 text-sm focus:ring-2 focus:ring-violet-500 outline-none bg-white"
              >
                <option v-for="year in yearOptions" :key="year" :value="year">{{ year }}</option>
              </select>
            </div>
          </div>
        </div>
        <div class="p-6">
          <div v-if="customerMonthlyData.length === 0" class="flex flex-col items-center justify-center py-16 text-center">
            <div class="text-5xl mb-3">📊</div>
            <p class="text-slate-500 font-medium">No data to display</p>
            <p class="text-slate-400 text-sm mt-1">Select a customer to view their monthly trend</p>
          </div>
          <div v-else class="h-72">
            <canvas ref="lineCanvas" class="w-full h-full"></canvas>
          </div>
        </div>
      </div>

      <!-- Top 3 Customers -->
      <div class="bg-white rounded-2xl shadow-sm border border-slate-100">
        <div class="px-6 py-5 border-b border-slate-100">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 class="text-base font-semibold text-slate-900">Top Customers</h2>
              <p class="text-sm text-slate-500 mt-0.5">Highest milk collection in selected month</p>
            </div>
            <div class="flex flex-col sm:flex-row gap-2">
              <select
                v-model.number="selectedMonth"
                @change="loadTopCustomers"
                class="rounded-xl border-slate-200 border px-3 py-2 text-sm focus:ring-2 focus:ring-violet-500 outline-none bg-white"
              >
                <option v-for="option in monthOptions" :key="option.value" :value="option.value">{{ option.label }}</option>
              </select>
              <select
                v-model.number="selectedYearMonth"
                @change="loadTopCustomers"
                class="rounded-xl border-slate-200 border px-3 py-2 text-sm focus:ring-2 focus:ring-violet-500 outline-none bg-white"
              >
                <option v-for="year in yearOptions" :key="year" :value="year">{{ year }}</option>
              </select>
            </div>
          </div>
        </div>
        <div class="p-6">
          <div v-if="topCustomers.length === 0" class="flex flex-col items-center justify-center py-16 text-center">
            <div class="text-5xl mb-3">🏆</div>
            <p class="text-slate-500 font-medium">No data available</p>
            <p class="text-slate-400 text-sm mt-1">Select a month to see top customers</p>
          </div>
          <div v-else class="h-72">
            <canvas ref="barCanvas" class="w-full h-full"></canvas>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import Chart from 'chart.js/auto'
import { useMilkStore } from '../stores/milkStore'

const store = useMilkStore()
const lineCanvas = ref(null)
const barCanvas = ref(null)
let lineChart = null
let barChart = null

const selectedCustomer = ref('')
const selectedYear = ref(new Date().getFullYear())
const selectedMonth = ref(new Date().getMonth())
const selectedYearMonth = ref(new Date().getFullYear())

const monthOptions = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' }
]

const yearOptions = computed(() => {
  const currentYear = new Date().getFullYear()
  return [currentYear - 1, currentYear]
})

const customers = computed(() => store.customers)
const customerMonthlyData = computed(() => store.customerMonthlyData)
const topCustomers = computed(() => store.topCustomers)

const createLineChart = () => {
  if (!lineCanvas.value) return
  const ctx = lineCanvas.value.getContext('2d')
  if (lineChart) lineChart.destroy()
  const labels = Array.from({ length: 12 }, (_, i) => monthOptions[i].label)
  const data = Array(12).fill(0)
  customerMonthlyData.value.forEach((item) => {
    data[item.month - 1] = Number(item.total_milk)
  })
  lineChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Milk (L)',
        data,
        borderColor: '#7c3aed',
        backgroundColor: 'rgba(124,58,237,0.08)',
        fill: true,
        tension: 0.4,
        pointRadius: 5,
        pointHoverRadius: 7,
        pointBackgroundColor: '#7c3aed',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: { color: 'rgba(100,116,139,0.1)' },
          title: { display: true, text: 'Litres', color: '#94a3b8', font: { size: 11 } }
        },
        x: {
          grid: { display: false },
          ticks: { color: '#94a3b8', font: { size: 10 } }
        }
      }
    }
  })
}

const createBarChart = () => {
  if (!barCanvas.value) return
  const ctx = barCanvas.value.getContext('2d')
  if (barChart) barChart.destroy()
  const labels = topCustomers.value.map(item => item.customer_name)
  const data = topCustomers.value.map(item => Number(item.total_milk))
  const colors = ['rgba(124,58,237,0.8)', 'rgba(52,211,153,0.8)', 'rgba(245,158,11,0.8)']
  barChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Milk (L)',
        data,
        backgroundColor: colors,
        borderRadius: 8,
        borderSkipped: false,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: { color: 'rgba(100,116,139,0.1)' },
          title: { display: true, text: 'Litres', color: '#94a3b8', font: { size: 11 } }
        },
        x: {
          grid: { display: false },
          ticks: { color: '#94a3b8' }
        }
      }
    }
  })
}

const loadCustomerMonthly = async () => {
  if (!selectedCustomer.value) return
  await store.fetchCustomerMonthly(selectedCustomer.value, selectedYear.value)
}

const loadTopCustomers = async () => {
  await store.fetchTopCustomers(selectedMonth.value, selectedYearMonth.value)
}

watch(customerMonthlyData, () => {
  if (customerMonthlyData.value.length) createLineChart()
})

watch(topCustomers, () => {
  if (topCustomers.value.length) createBarChart()
})

onMounted(async () => {
  await store.fetchCustomers()
  const today = new Date()
  selectedMonth.value = today.getMonth() === 0 ? 12 : today.getMonth()
  selectedYearMonth.value = today.getMonth() === 0 ? today.getFullYear() - 1 : today.getFullYear()
  await loadTopCustomers()
})
</script>
