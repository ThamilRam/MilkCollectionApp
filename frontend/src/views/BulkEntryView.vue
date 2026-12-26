<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div>
      <h1 class="text-2xl font-bold text-slate-900">Bulk Daily Entry</h1>
      <p class="text-sm text-slate-500 mt-0.5">Record milk collections for all customers at once</p>
    </div>

    <!-- Control Panel -->
    <div class="bg-white rounded-2xl shadow-sm border border-slate-100">
      <div class="px-6 py-5 border-b border-slate-100 flex items-center gap-3">
        <div class="w-8 h-8 rounded-lg bg-violet-100 text-violet-600 flex items-center justify-center text-sm">⚙️</div>
        <h3 class="text-base font-semibold text-slate-900">Entry Settings</h3>
      </div>
      <div class="p-6">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Date</label>
            <input
              type="date"
              v-model="entryDate"
              :max="today"
              class="w-full rounded-xl border-slate-200 border px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition"
            />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Session</label>
            <div class="flex gap-2">
              <button
                type="button"
                @click="entrySession = 'AM'"
                :class="['flex-1 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all', entrySession === 'AM' ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm shadow-emerald-500/30' : 'border-slate-200 text-slate-600 hover:border-emerald-300 hover:text-emerald-600']"
              >
                🌅 AM
              </button>
              <button
                type="button"
                @click="entrySession = 'PM'"
                :class="['flex-1 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all', entrySession === 'PM' ? 'bg-amber-500 border-amber-500 text-white shadow-sm shadow-amber-500/30' : 'border-slate-200 text-slate-600 hover:border-amber-300 hover:text-amber-600']"
              >
                🌇 PM
              </button>
            </div>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Default Rate (₹/L)</label>
            <input
              type="number"
              v-model.number="defaultRate"
              @change="applyRateToAll"
              class="w-full rounded-xl border-slate-200 border px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition"
            />
          </div>
        </div>

        <!-- Summary bar -->
        <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-4 border-t border-slate-100">
          <div class="flex items-center gap-6">
            <div class="text-sm text-slate-500">
              <span class="text-xl font-bold text-slate-900">{{ validRows.length }}</span>
              <span class="ml-1">entries ready</span>
            </div>
            <div class="text-sm text-slate-500">
              Total: <span class="font-bold text-violet-700">{{ formatNumber(totalAmount) }} ₹</span>
            </div>
          </div>
          <div class="flex gap-2">
            <button
              type="button"
              @click="openSettingsModal"
              class="px-4 py-2.5 rounded-xl border border-rose-200 text-rose-600 text-sm font-medium hover:bg-rose-50 transition-all"
            >
              ⚙️ Update Rate
            </button>
            <button
              @click="loadCustomers"
              class="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 transition-all"
            >
              ↺ Reset
            </button>
            <button
              @click="saveAll"
              :disabled="saving || validRows.length === 0"
              class="px-5 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm shadow-violet-500/20"
            >
              {{ saving ? 'Saving...' : `Save ${validRows.length > 0 ? validRows.length + ' ' : ''}Entries` }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Entry Grid -->
    <div class="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
        <h3 class="text-base font-semibold text-slate-900">Customer Entry Grid</h3>
        <span class="text-xs text-slate-400">Use ↑↓ or Enter to navigate between rows</span>
      </div>
      <div class="overflow-x-auto" :class="rows.length > 20 ? 'max-h-[600px] overflow-y-auto' : ''">
        <table class="min-w-full">
          <thead class="bg-slate-50/80 sticky top-0 z-10">
            <tr>
              <th class="px-4 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider w-12">#</th>
              <th class="px-4 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">ID</th>
              <th class="px-4 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Customer Name</th>
              <th class="px-4 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Milk No</th>
              <th class="px-4 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Qty (L)</th>
              <th class="px-4 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Rate (₹)</th>
              <th class="px-4 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Amount (₹)</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr
              v-for="(row, idx) in rows"
              :key="row.customer_id"
              :class="[
                'transition-colors',
                row.quantity > 0 ? 'bg-violet-50/40' : 'hover:bg-slate-50/70'
              ]"
            >
              <td class="px-4 py-3 whitespace-nowrap text-sm text-slate-400 font-medium">{{ idx + 1 }}</td>
              <td class="px-4 py-3 whitespace-nowrap">
                <span class="inline-flex items-center px-2 py-0.5 rounded-lg bg-violet-100 text-violet-700 text-xs font-bold">{{ row.customer_id }}</span>
              </td>
              <td class="px-4 py-3 whitespace-nowrap text-sm font-medium text-slate-900">{{ row.name }}</td>
              <td class="px-4 py-3 whitespace-nowrap text-sm text-slate-400">{{ row.milk_no || '—' }}</td>
              <td class="px-4 py-3 whitespace-nowrap text-right">
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  v-model.number="row.quantity"
                  @input="updateRowAmount(idx)"
                  @keydown="onQtyKey($event, idx)"
                  :ref="el => qtyInputs[idx] = el"
                  class="w-24 rounded-xl border-slate-200 border px-2.5 py-1.5 text-sm text-right focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition"
                  placeholder="0.0"
                />
              </td>
              <td class="px-4 py-3 whitespace-nowrap text-right">
                <input
                  type="number"
                  v-model.number="row.rate"
                  @input="updateRowAmount(idx)"
                  class="w-20 rounded-xl border-slate-200 border px-2.5 py-1.5 text-sm text-right focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition"
                />
              </td>
              <td class="px-4 py-3 whitespace-nowrap text-sm text-right font-bold" :class="row.amount > 0 ? 'text-violet-700' : 'text-slate-400'">
                {{ (row.amount || 0).toFixed(2) }}
              </td>
            </tr>
            <tr v-if="rows.length === 0">
              <td :colspan="6" class="px-6 py-16 text-center">
                <div class="text-4xl mb-3">👥</div>
                <p class="text-slate-500 font-medium">No active milk customers found</p>
              </td>
            </tr>
          </tbody>
          <!-- Totals row -->
          <tfoot v-if="rows.length > 0" class="bg-gradient-to-r from-violet-900 to-indigo-900 sticky bottom-0">
            <tr>
              <td colspan="4" class="px-4 py-3.5 text-xs font-semibold text-violet-200 uppercase tracking-wider">Totals</td>
              <td class="px-4 py-3.5 text-right text-sm font-bold text-white">{{ formatNumber(totalQty) }} L</td>
              <td class="px-4 py-3.5"></td>
              <td class="px-4 py-3.5 text-right text-sm font-bold text-white">₹{{ formatNumber(totalAmount) }}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>

    <!-- Settings Modal -->
    <transition name="fade">
      <div
        v-if="showSettingsModal"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4"
        @click.self="closeSettingsModal"
      >
        <div class="w-full max-w-md rounded-2xl bg-white shadow-2xl ring-1 ring-black/10 overflow-hidden">
          <div class="flex items-center justify-between px-6 py-5 border-b border-slate-100">
            <div>
              <h2 class="text-base font-semibold text-slate-900">Update Default Rate</h2>
              <p class="text-sm text-slate-500 mt-0.5">Set the default milk rate per litre</p>
            </div>
            <button @click="closeSettingsModal" class="text-slate-400 hover:text-slate-600 transition-colors p-1.5 rounded-lg hover:bg-slate-100">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div class="px-6 py-6">
            <label class="block text-sm font-semibold text-slate-700 mb-1.5">Default Rate (₹/L)</label>
            <input
              type="number"
              v-model.number="settingsRate"
              class="w-full rounded-xl border-slate-200 border px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition"
            />
            <p class="text-xs text-slate-400 mt-2">Saved in settings and applied to all rows on reset.</p>
          </div>
          <div class="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50/50">
            <button type="button" @click="closeSettingsModal" class="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-100 transition-all">
              Cancel
            </button>
            <button type="button" @click="saveSettings" :disabled="settingsSaving" class="px-5 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 disabled:opacity-50 transition-all shadow-sm shadow-violet-500/20">
              {{ settingsSaving ? 'Saving...' : 'Save Settings' }}
            </button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import { useToast } from 'vue-toastification'

const API_URL = import.meta.env.VITE_API_URL || 'https://milkcollectionapi.onrender.com/api/v1'
const toast = useToast()

const entryDate = ref(new Date().toISOString().split('T')[0])
const today = new Date().toISOString().split('T')[0]
const entrySession = ref('AM')
const defaultRate = ref(35)
const settingsRate = ref(35)
const showSettingsModal = ref(false)
const settingsSaving = ref(false)
const rows = ref([])
const saving = ref(false)

const validRows = computed(() => rows.value.filter(r => r.quantity > 0))
const totalQty = computed(() => validRows.value.reduce((s, r) => s + (r.quantity || 0), 0))
const totalAmount = computed(() => validRows.value.reduce((s, r) => s + (r.amount || 0), 0))

const formatNumber = (val) => Number(val || 0).toFixed(2)

const qtyInputs = ref([])

const onQtyKey = (e, idx) => {
  const key = e.key
  if (key === 'Enter' || key === 'ArrowDown') {
    e.preventDefault()
    const next = Math.min(rows.value.length - 1, idx + 1)
    const el = qtyInputs.value[next]
    if (el && typeof el.focus === 'function') {
      el.focus()
      if (typeof el.select === 'function') el.select()
    }
  } else if (key === 'ArrowUp') {
    e.preventDefault()
    const prev = Math.max(0, idx - 1)
    const el = qtyInputs.value[prev]
    if (el && typeof el.focus === 'function') {
      el.focus()
      if (typeof el.select === 'function') el.select()
    }
  }
}

const updateRowAmount = (idx) => {
  const row = rows.value[idx]
  row.amount = Number((row.quantity * row.rate).toFixed(2))
}

const applyRateToAll = () => {
  rows.value.forEach(row => {
    row.rate = defaultRate.value
    if (row.quantity > 0) {
      row.amount = Number((row.quantity * row.rate).toFixed(2))
    }
  })
}

const openSettingsModal = async () => {
  showSettingsModal.value = true
  try {
    const { data: settings } = await axios.get(`${API_URL}/settings`)
    const loadedRate = settings.default_rate ?? settings.default_rate?.toString() ?? defaultRate.value
    settingsRate.value = Number(loadedRate) || defaultRate.value
  } catch (err) {
    toast.error('Failed to load default rate from settings')
  }
}

const closeSettingsModal = () => {
  showSettingsModal.value = false
}

const saveSettings = async () => {
  settingsSaving.value = true
  try {
    const value = String(settingsRate.value)
    await axios.put(`${API_URL}/settings/default_rate`, null, { params: { value } })
    defaultRate.value = Number(value)
    toast.success('Default rate updated successfully')
    closeSettingsModal()
  } catch (err) {
    toast.error(err.response?.data?.detail || 'Failed to save settings')
  } finally {
    settingsSaving.value = false
  }
}

const loadCustomers = async () => {
  try {
    const { data: customers } = await axios.get(`${API_URL}/customers`)
    const { data: settings } = await axios.get(`${API_URL}/settings`)
    if (settings.default_rate) {
      defaultRate.value = Number(settings.default_rate)
    }
    rows.value = customers
      .filter(c => c.status === 'Active' && c.isMilkcustomer !== false)
      .sort((a, b) => a.customer_id.localeCompare(b.customer_id, undefined, { numeric: true, sensitivity: 'base' }))
      .map(c => ({
        customer_id: c.customer_id,
        name: c.name,
        milk_no: c.milk_no,
        quantity: 0,
        rate: defaultRate.value,
        amount: 0
      }))
  } catch (err) {
    toast.error('Failed to load customers')
  }
}

const saveAll = async () => {
  if (validRows.value.length === 0) {
    toast.warning('No entries to save')
    return
  }
  saving.value = true
  try {
    const payload = validRows.value.map(r => ({
      date: entryDate.value,
      session: entrySession.value,
      customer_id: r.customer_id,
      quantity: r.quantity,
      rate: r.rate,
      amount: r.amount
    }))
    await axios.post(`${API_URL}/daily-entries/bulk`, payload)
    toast.success(`${payload.length} entries saved successfully`)
    rows.value.forEach(row => {
      row.quantity = 0
      row.amount = 0
    })
  } catch (err) {
    toast.error(err.response?.data?.detail || 'Failed to save entries')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  loadCustomers()
})
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.15s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>