<template>
  <div class="space-y-6">
    <!-- Export Loading Overlay -->
    <div v-if="isExporting" class="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
      <div class="flex items-center gap-4 rounded-2xl bg-white p-6 shadow-xl">
        <svg class="h-6 w-6 animate-spin text-violet-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
        </svg>
        <span class="text-sm font-medium text-slate-700">Exporting to Google Sheets...</span>
      </div>
    </div>

    <!-- Page Header -->
    <div>
      <h1 class="text-2xl font-bold text-slate-900">Daily Milk Entry</h1>
      <p class="text-sm text-slate-500 mt-0.5">Record individual customer milk collections</p>
    </div>

    <!-- New Entry Form -->
    <div class="bg-white rounded-2xl shadow-sm border border-slate-100">
      <div class="px-6 py-5 border-b border-slate-100 flex items-center gap-3">
        <div class="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center text-sm">📝</div>
        <h3 class="text-base font-semibold text-slate-900">New Entry</h3>
      </div>
      <div class="p-6">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Date</label>
            <input
              type="date"
              v-model="newEntry.date"
              :max="today"
              class="w-full rounded-xl border-slate-200 border px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition"
            />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Session</label>
            <div class="flex gap-2">
              <button
                type="button"
                @click="newEntry.session = 'AM'"
                :class="['flex-1 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all', newEntry.session === 'AM' ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm shadow-emerald-500/30' : 'border-slate-200 text-slate-600 hover:border-emerald-300 hover:text-emerald-600']"
              >
                🌅 AM
              </button>
              <button
                type="button"
                @click="newEntry.session = 'PM'"
                :class="['flex-1 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all', newEntry.session === 'PM' ? 'bg-amber-500 border-amber-500 text-white shadow-sm shadow-amber-500/30' : 'border-slate-200 text-slate-600 hover:border-amber-300 hover:text-amber-600']"
              >
                🌇 PM
              </button>
            </div>
          </div>
          <div class="lg:col-span-2">
            <label class="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Customer</label>
            <select
              v-model="newEntry.customer_id"
              class="w-full rounded-xl border-slate-200 border px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition bg-white"
            >
              <option value="">— Select Customer —</option>
              <option v-for="c in store.milkCustomerOptions" :key="c.value" :value="c.value">{{ c.label }}</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Quantity (L)</label>
            <input
              type="number"
              step="0.1"
              v-model.number="newEntry.quantity"
              @input="calculateAmount"
              class="w-full rounded-xl border-slate-200 border px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition"
              placeholder="0.0"
            />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Rate (₹/L)</label>
            <input
              type="number"
              v-model.number="newEntry.rate"
              @input="calculateAmount"
              class="w-full rounded-xl border-slate-200 border px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition"
            />
          </div>
        </div>

        <!-- Amount preview + actions -->
        <div class="mt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-5 border-t border-slate-100">
          <div class="flex items-center gap-3">
            <div class="text-2xl font-bold text-slate-900">₹{{ newEntry.amount.toFixed(2) }}</div>
            <div class="text-sm text-slate-500">Total Amount</div>
          </div>
          <div class="flex gap-3">
            <button
              @click="resetForm"
              class="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all"
            >
              Clear
            </button>
            <button
              @click="saveEntry"
              :disabled="!isValid"
              class="px-6 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm shadow-violet-500/20"
            >
              Save Entry
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Recent Entries -->
    <div class="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div class="px-6 py-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 class="text-base font-semibold text-slate-900">Recent Entries</h3>
          <p class="text-sm text-slate-500 mt-0.5">{{ store.entries.length }} record{{ store.entries.length === 1 ? '' : 's' }}</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <select
            v-model="filterSession"
            @change="loadEntries"
            class="rounded-xl border-slate-200 border px-3 py-2 text-sm text-slate-700 focus:ring-2 focus:ring-violet-500 outline-none bg-white"
          >
            <option value="">All Sessions</option>
            <option value="AM">🌅 Morning (AM)</option>
            <option value="PM">🌇 Evening (PM)</option>
          </select>
          <input
            type="date"
            v-model="filterFromDate"
            :max="today"
            @change="loadEntries"
            class="rounded-xl border-slate-200 border px-3 py-2 text-sm focus:ring-2 focus:ring-violet-500 outline-none transition"
          />
          <button
            @click="exportEntries"
            :disabled="isExporting"
            class="inline-flex items-center gap-2 rounded-xl bg-emerald-600 text-white px-4 py-2 text-sm font-medium hover:bg-emerald-700 transition-colors disabled:opacity-50"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            {{ isExporting ? 'Exporting...' : 'Export' }}
          </button>
        </div>
      </div>
      <div class="overflow-x-auto" :class="store.entries.length > 20 ? 'max-h-[520px] overflow-y-auto' : ''">
        <table class="min-w-full">
          <thead class="bg-slate-50/80 sticky top-0 z-10">
            <tr>
              <th class="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
              <th class="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Session</th>
              <th class="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Customer</th>
              <th class="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Qty (L)</th>
              <th class="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Rate (₹)</th>
              <th class="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Amount (₹)</th>
              <th class="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider"></th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="entry in store.entries" :key="entry.id" class="hover:bg-slate-50/70 transition-colors group">
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{{ formatDate(entry.date) }}</td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span :class="['inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold', entry.session === 'AM' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700']">
                  {{ entry.session === 'AM' ? '🌅' : '🌇' }} {{ entry.session }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-900">{{ entry.customer?.name || entry.customer_id }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-700 text-right font-medium">{{ entry.quantity }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-500 text-right">₹{{ entry.rate }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-violet-700 text-right font-bold">₹{{ entry.amount }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-right">
                <button
                  @click="removeEntry(entry.id)"
                  class="opacity-0 group-hover:opacity-100 px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-medium hover:bg-red-100 transition-all"
                >
                  Delete
                </button>
              </td>
            </tr>
            <tr v-if="store.entries.length === 0">
              <td colspan="7" class="px-6 py-16 text-center">
                <div class="text-4xl mb-3">📝</div>
                <p class="text-slate-500 font-medium">No entries found</p>
                <p class="text-slate-400 text-sm mt-1">Add your first entry using the form above</p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useMilkStore } from '../stores/milkStore'
import { useToast } from 'vue-toastification'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'https://milkcollectionapi.onrender.com/api/v1'
const today = new Date().toISOString().split('T')[0]

const store = useMilkStore()
const toast = useToast()

const newEntry = ref({
  date: new Date().toISOString().split('T')[0],
  session: 'AM',
  customer_id: '',
  quantity: 0,
  rate: 35,
  amount: 0
})

const filterSession = ref('')
const filterFromDate = ref(today)
const filterToDate = ref(today)
const isExporting = ref(false)

const isValid = computed(() => {
  return (
    newEntry.value.date &&
    newEntry.value.session &&
    newEntry.value.customer_id &&
    newEntry.value.quantity > 0
  )
})

const calculateAmount = () => {
  newEntry.value.amount = Number((newEntry.value.quantity * newEntry.value.rate).toFixed(2))
}

const saveEntry = async () => {
  try {
    await store.createEntry(newEntry.value)
    toast.success('Entry saved successfully')
    resetForm()
    loadEntries()
  } catch (err) {
    toast.error(err.response?.data?.detail || 'Failed to save entry')
  }
}

const resetForm = () => {
  newEntry.value = {
    date: new Date().toISOString().split('T')[0],
    session: 'AM',
    customer_id: '',
    quantity: 0,
    rate: 35,
    amount: 0
  }
}

const loadEntries = () => {
  const params = {}
  if (filterSession.value) params.session = filterSession.value
  if (filterFromDate.value) {
    params.from_date = filterFromDate.value
    params.to_date = filterFromDate.value
  }
  store.fetchEntries(params)
}

const exportEntries = async () => {
  if (isExporting.value) return
  isExporting.value = true
  try {
    const payload = store.entries.map(e => ({
      date: e.date,
      session: e.session,
      customer_id: e.customer_id || e.customer?.customer_id || e.customer?.id,
      quantity: e.quantity,
      rate: e.rate,
      amount: e.amount
    }))
    await axios.post(`${API_URL}/export/daily-entries`, payload)
    toast.success('Exported entries to Google Sheet')
  } catch (err) {
    toast.error(err.response?.data?.detail || 'Failed to export entries')
  } finally {
    isExporting.value = false
  }
}

const removeEntry = async (id) => {
  if (!confirm('Delete this entry?')) return
  try {
    await store.deleteEntry(id)
    toast.success('Entry deleted')
    loadEntries()
  } catch (err) {
    toast.error('Failed to delete entry')
  }
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

onMounted(() => {
  store.fetchCustomers()
  loadEntries()
})
</script>