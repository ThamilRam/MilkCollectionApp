<template>
  <div class="space-y-6">
    <!-- Loading Overlay -->
    <div
      v-if="loadingPortal"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm"
      role="status"
      aria-live="polite"
    >
      <div class="flex items-center gap-4 rounded-2xl bg-white p-6 shadow-xl border border-slate-100">
        <svg class="h-6 w-6 animate-spin text-violet-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
        </svg>
        <span class="text-sm font-semibold text-slate-700">Loading customer portal...</span>
      </div>
    </div>

    <!-- Page Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">Customer Portal</h1>
        <p class="text-sm text-slate-500 mt-0.5">Individual customer ledger, collection history, and purchase settlements</p>
      </div>
      <router-link
        to="/customers"
        class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-50 text-violet-700 text-sm font-semibold hover:bg-violet-100 transition-colors w-fit"
      >
        <span>👥</span> Customer Master
      </router-link>
    </div>

    <!-- Filter & Customer Select Card -->
    <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="sm:col-span-2">
          <label class="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Select Customer</label>
          <select
            v-model="selectedCustomer"
            class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition bg-white"
            @change="loadPortal"
            :disabled="loadingPortal"
          >
            <option value="">— Choose a Customer —</option>
            <optgroup v-if="store.customerGroups.milkCustomers.length" label="🥛 Milk Customers">
              <option v-for="customer in store.customerGroups.milkCustomers" :key="customer.value" :value="customer.value">
                {{ customer.label }}
              </option>
            </optgroup>
            <optgroup v-if="store.customerGroups.otherCustomers.length" label="👤 Other Customers">
              <option v-for="customer in store.customerGroups.otherCustomers" :key="customer.value" :value="customer.value">
                {{ customer.label }}
              </option>
            </optgroup>
          </select>
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">From Date</label>
          <input
            type="date"
            v-model="fromDate"
            class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition"
            @change="loadPortal"
          />
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">To Date</label>
          <input
            type="date"
            v-model="toDate"
            class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition"
            @change="loadPortal"
          />
        </div>
      </div>
    </div>

    <!-- When Portal is Loaded -->
    <div v-if="portal && selectedCustomer" class="space-y-6">
      <!-- Customer Info & Balance Card -->
      <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <div class="flex items-center gap-3">
              <h2 class="text-2xl font-bold text-slate-900">{{ portal.customer?.name || '-' }}</h2>
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-lg bg-violet-100 text-violet-700 text-xs font-bold">
                {{ portal.customer?.customer_id || '-' }}
              </span>
            </div>
            <p class="text-sm text-slate-500 mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>📍 {{ portal.customer?.village || 'No village specified' }}</span>
              <span>📞 {{ portal.customer?.phone || 'No phone' }}</span>
            </p>

            <!-- Unpaid Products Action Area -->
            <div class="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border border-violet-200 bg-violet-50/50 text-xs font-semibold text-violet-700 hover:bg-violet-100 transition-colors"
                @click="fetchUnpaidProducts"
                :disabled="loadingUnpaidProducts"
              >
                <span>🛍️</span>
                {{ loadingUnpaidProducts ? 'Fetching...' : 'Check Unpaid Products' }}
              </button>

              <button
                v-if="unpaidProductsFetched"
                type="button"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold hover:bg-rose-100 transition-colors"
                @click="showUnpaidProducts = true"
              >
                <span>⚠️ Unpaid Products:</span>
                <span class="underline">₹{{ formatNumber(unpaidProductsTotal) }}</span>
              </button>
            </div>
          </div>

          <!-- Balance Due Banner -->
          <div class="bg-gradient-to-r from-violet-600 to-indigo-600 rounded-2xl p-5 text-white text-right sm:min-w-64">
            <p class="text-xs font-medium text-violet-200 uppercase tracking-wider">Milk Balance Due</p>
            <p class="text-3xl font-extrabold mt-1">₹{{ formatNumber(portal?.balance_due) }}</p>
            <button
              @click="navigateToPayments"
              class="mt-3.5 inline-flex items-center justify-center gap-1.5 w-full rounded-xl bg-white text-violet-700 px-4 py-2 text-xs font-bold hover:bg-violet-50 transition-colors shadow-sm"
            >
              <span>💳</span> Proceed to Payment
            </button>
          </div>
        </div>
      </div>

      <!-- Stats Grid -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-4">
          <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Entries</p>
          <p class="mt-1.5 text-2xl font-bold text-slate-900">{{ portal?.total_entries || 0 }}</p>
        </div>
        <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-4">
          <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Milk</p>
          <p class="mt-1.5 text-2xl font-bold text-slate-900">{{ formatNumber(portal?.total_milk) }} <span class="text-sm font-normal text-slate-500">L</span></p>
        </div>
        <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-4">
          <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Amount</p>
          <p class="mt-1.5 text-2xl font-bold text-emerald-600">₹{{ formatNumber(portal?.total_amount) }}</p>
        </div>
        <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-4">
          <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Period Start</p>
          <p class="mt-1.5 text-base font-bold text-slate-700 truncate">
            {{ portal?.date_range?.from ? formatDate(portal.date_range.from) : '—' }}
          </p>
        </div>
      </div>

      <!-- Tables Section (Collection History & Payments) -->
      <div class="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <!-- Collection History -->
        <div class="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 class="text-base font-semibold text-slate-900">Collection History</h3>
            <span class="text-xs text-slate-400">{{ historyRows.length }} days</span>
          </div>

          <div class="overflow-x-auto max-h-[500px]">
            <table class="min-w-full">
              <thead class="bg-slate-50/80 sticky top-0 z-10">
                <tr>
                  <th class="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                  <th class="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Sessions</th>
                  <th class="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Total (L)</th>
                  <th class="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider"></th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr
                  v-for="(row, index) in historyRows"
                  :key="row.date"
                  :tabindex="0"
                  :class="[
                    'hover:bg-slate-50/70 transition-colors group cursor-pointer outline-none',
                    selectedHistoryIndex === index ? 'bg-violet-50/40' : ''
                  ]"
                  @click="selectHistoryRow(index)"
                  @keydown="onHistoryRowKeydown($event, index)"
                  :ref="el => setHistoryRowRef(el, index)"
                >
                  <td class="px-6 py-3.5 whitespace-nowrap text-sm font-semibold text-slate-900">
                    {{ formatDate(row.date) }}
                  </td>
                  <td class="px-6 py-3.5 whitespace-nowrap text-sm">
                    <template v-if="editingHistoryDate === row.date">
                      <div class="flex items-center gap-2" @click.stop @mousedown.stop @keydown.stop>
                        <div class="flex items-center gap-1">
                          <span class="text-xs font-bold text-emerald-700">AM</span>
                          <input
                            v-model.number="editQuantities.am"
                            type="number"
                            min="0"
                            step="0.01"
                            class="w-16 rounded-lg border border-slate-300 px-2 py-1 text-right text-xs font-semibold focus:ring-2 focus:ring-violet-500 outline-none"
                          />
                        </div>
                        <div class="flex items-center gap-1">
                          <span class="text-xs font-bold text-amber-700">PM</span>
                          <input
                            v-model.number="editQuantities.pm"
                            type="number"
                            min="0"
                            step="0.01"
                            class="w-16 rounded-lg border border-slate-300 px-2 py-1 text-right text-xs font-semibold focus:ring-2 focus:ring-violet-500 outline-none"
                          />
                        </div>
                      </div>
                    </template>
                    <template v-else>
                      <div class="flex items-center gap-1.5">
                        <span
                          :class="[
                            'inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold',
                            row.am > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-400'
                          ]"
                        >
                          AM: {{ formatNumber(row.am) }}
                        </span>
                        <span
                          :class="[
                            'inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold',
                            row.pm > 0 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-400'
                          ]"
                        >
                          PM: {{ formatNumber(row.pm) }}
                        </span>
                      </div>
                    </template>
                  </td>
                  <td class="px-6 py-3.5 whitespace-nowrap text-sm font-bold text-slate-900 text-right">
                    {{ formatNumber(row.total) }}
                  </td>
                  <td class="px-6 py-3.5 whitespace-nowrap text-right text-sm">
                    <div v-if="editingHistoryDate === row.date" class="flex justify-end gap-1.5">
                      <button
                        type="button"
                        class="p-1 rounded-lg text-emerald-600 hover:bg-emerald-50 hover:text-emerald-800"
                        title="Save collection"
                        @click.stop="saveHistoryRow(row)"
                      >
                        <CheckIcon class="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        class="p-1 rounded-lg text-rose-600 hover:bg-rose-50 hover:text-rose-800"
                        title="Cancel editing"
                        @click.stop="cancelHistoryEdit"
                      >
                        <XMarkIcon class="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                    <button
                      v-else
                      type="button"
                      class="opacity-0 group-hover:opacity-100 p-1 rounded-lg text-slate-400 hover:text-violet-600 hover:bg-violet-50 transition-all"
                      title="Edit collection"
                      @click.stop="startHistoryEdit(row)"
                    >
                      <PencilIcon class="h-4 w-4" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
                <tr v-if="historyRows.length === 0">
                  <td colspan="4" class="px-6 py-10 text-center text-slate-400 text-sm">
                    No collection records in this period
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Payment Records -->
        <div class="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 class="text-base font-semibold text-slate-900">Payment Records</h3>
            <span class="text-xs text-slate-400">{{ (portal?.payments || []).length }} records</span>
          </div>

          <div class="overflow-x-auto max-h-[500px]">
            <table class="min-w-full">
              <thead class="bg-slate-50/80 sticky top-0 z-10">
                <tr>
                  <th class="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">From</th>
                  <th class="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">To</th>
                  <th class="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Amount</th>
                  <th class="px-6 py-3.5 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                  <th class="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Notes</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr v-for="p in portal?.payments || []" :key="p.id" class="hover:bg-slate-50/70 transition-colors">
                  <td class="px-6 py-3.5 whitespace-nowrap text-sm text-slate-600">{{ formatDate(p.from_date) }}</td>
                  <td class="px-6 py-3.5 whitespace-nowrap text-sm text-slate-600">{{ formatDate(p.end_date) }}</td>
                  <td class="px-6 py-3.5 whitespace-nowrap text-sm font-bold text-emerald-700 text-right">
                    ₹{{ p.recorded_amount }}
                  </td>
                  <td class="px-6 py-3.5 whitespace-nowrap text-center">
                    <span :class="['inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold', getStatusClass(p.status)]">
                      {{ p.status }}
                    </span>
                  </td>
                  <td class="px-6 py-3.5 whitespace-nowrap text-xs text-slate-400 max-w-xs truncate">
                    {{ p.notes || '—' }}
                  </td>
                </tr>
                <tr v-if="!(portal?.payments?.length > 0)">
                  <td colspan="5" class="px-6 py-10 text-center text-slate-400 text-sm">
                    No payment records in this period
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div
      v-else-if="!selectedCustomer"
      class="bg-white rounded-2xl shadow-sm border border-slate-100 p-16 text-center"
    >
      <div class="text-5xl mb-3">👤</div>
      <h3 class="text-base font-bold text-slate-800">Select a Customer to View Portal</h3>
      <p class="text-slate-400 text-sm mt-1 max-w-sm mx-auto">
        Choose a customer from the dropdown above to view their collection history, dues, and payment statements.
      </p>
    </div>

    <!-- Unpaid Products Modal -->
    <transition name="fade">
      <div
        v-if="showUnpaidProducts"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
        @click.self="showUnpaidProducts = false"
      >
        <div class="w-full max-w-2xl rounded-2xl bg-white shadow-2xl border border-slate-100 overflow-hidden">
          <div class="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50/50">
            <div>
              <h3 class="text-base font-bold text-slate-900">Unpaid Purchased Products</h3>
              <p class="text-xs text-slate-500 mt-0.5">Total unpaid amount: <span class="font-bold text-rose-600">₹{{ formatNumber(unpaidProductsTotal) }}</span></p>
            </div>
            <button
              type="button"
              class="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              aria-label="Close"
              @click="showUnpaidProducts = false"
            >
              <XMarkIcon class="h-5 w-5" />
            </button>
          </div>
          <div class="max-h-[60vh] overflow-y-auto">
            <table class="min-w-full">
              <thead class="sticky top-0 bg-slate-50 border-b border-slate-100">
                <tr>
                  <th class="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Product</th>
                  <th class="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">Quantity</th>
                  <th class="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">Amount</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Date</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr v-for="purchase in unpaidProducts" :key="purchase.id" class="hover:bg-slate-50/60">
                  <td class="px-6 py-3.5 text-sm font-semibold text-slate-900">{{ purchase.product?.product_name || '-' }}</td>
                  <td class="px-6 py-3.5 text-right text-sm text-slate-700 font-medium">{{ formatNumber(purchase.quantity) }}</td>
                  <td class="px-6 py-3.5 text-right text-sm font-bold text-rose-600">₹{{ formatNumber(purchase.amount) }}</td>
                  <td class="px-6 py-3.5 text-xs text-slate-500">{{ formatDate(purchase.created_at) }}</td>
                </tr>
                <tr v-if="unpaidProducts.length === 0">
                  <td colspan="4" class="px-6 py-8 text-center text-slate-400 text-sm">No unpaid products found.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="px-6 py-3 border-t border-slate-100 bg-slate-50/50 flex justify-end">
            <button
              type="button"
              @click="showUnpaidProducts = false"
              class="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { CheckIcon, PencilIcon, XMarkIcon } from '@heroicons/vue/24/outline'
import { useMilkStore } from '../stores/milkStore'

const store = useMilkStore()
const route = useRoute()
const router = useRouter()
const toast = useToast()

const selectedCustomer = ref(route.params.id || '')
const fromDate = ref('')
const toDate = ref('')
const selectedHistoryIndex = ref(0)
const historyRowRefs = ref([])
const editingHistoryDate = ref(null)
const editQuantities = ref({ am: 0, pm: 0 })
const unpaidProducts = ref([])
const unpaidProductsFetched = ref(false)
const loadingUnpaidProducts = ref(false)
const loadingPortal = ref(false)
const showUnpaidProducts = ref(false)

const portal = computed(() => store.customerPortal)
const unpaidProductsTotal = computed(() => unpaidProducts.value.reduce((total, purchase) => total + Number(purchase.amount || 0), 0))

const historyRows = computed(() => {
  const grouped = new Map()

  for (const entry of portal.value?.entries || []) {
    const key = entry.date
    if (!grouped.has(key)) {
      grouped.set(key, {
        date: key,
        am: 0,
        pm: 0,
        total: 0,
        amEntry: null,
        pmEntry: null
      })
    }

    const row = grouped.get(key)
    const quantity = Number(entry.quantity || 0)

    if (entry.session === 'AM') {
      row.am = quantity
      row.amEntry = entry
    }
    if (entry.session === 'PM') {
      row.pm = quantity
      row.pmEntry = entry
    }
    row.total = Number((row.am + row.pm).toFixed(2))
  }

  return [...grouped.values()].sort((a, b) => new Date(a.date) - new Date(b.date))
})

const setHistoryRowRef = (el, index) => {
  if (el) {
    historyRowRefs.value[index] = el
  }
}

const selectHistoryRow = (index) => {
  selectedHistoryIndex.value = index
  nextTick(() => {
    historyRowRefs.value[index]?.focus()
  })
}

const onHistoryRowKeydown = (event, index) => {
  if (event.key === 'Tab' || event.key === 'ArrowDown') {
    event.preventDefault()
    const nextIndex = Math.min(index + 1, historyRows.value.length - 1)
    selectHistoryRow(nextIndex)
    return
  }

  if (event.key === 'ArrowUp') {
    event.preventDefault()
    const prevIndex = Math.max(index - 1, 0)
    selectHistoryRow(prevIndex)
  }
}

const startHistoryEdit = (row) => {
  editingHistoryDate.value = row.date
  editQuantities.value = { am: row.am, pm: row.pm }
}

const cancelHistoryEdit = () => {
  editingHistoryDate.value = null
}

const saveHistoryRow = async (row) => {
  const quantities = editQuantities.value
  if (!Number.isFinite(Number(quantities.am)) || Number(quantities.am) < 0 || !Number.isFinite(Number(quantities.pm)) || Number(quantities.pm) < 0) {
    toast.error('Quantities must be zero or greater')
    return
  }

  try {
    const updates = []
    if (row.amEntry) {
      updates.push(store.updateEntry(row.amEntry.id, {
        date: row.amEntry.date,
        session: row.amEntry.session,
        customer_id: row.amEntry.customer_id,
        quantity: Number(quantities.am),
        rate: Number(row.amEntry.rate),
        amount: Number(quantities.am) * Number(row.amEntry.rate)
      }))
    }
    if (row.pmEntry) {
      updates.push(store.updateEntry(row.pmEntry.id, {
        date: row.pmEntry.date,
        session: row.pmEntry.session,
        customer_id: row.pmEntry.customer_id,
        quantity: Number(quantities.pm),
        rate: Number(row.pmEntry.rate),
        amount: Number(quantities.pm) * Number(row.pmEntry.rate)
      }))
    }
    await Promise.all(updates)
    editingHistoryDate.value = null
    toast.success('Collection updated successfully')
    loadPortal()
  } catch (err) {
    toast.error(err.response?.data?.detail || 'Failed to update collection')
  }
}

const formatNumber = (val) => {
  if (val === null || val === undefined || val === '') return '0.00'
  return Number(val).toFixed(2)
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

const getStatusClass = (status) => {
  const map = {
    'Paid': 'bg-emerald-100 text-emerald-700',
    'Part Paid': 'bg-amber-100 text-amber-700',
    'Pending': 'bg-rose-100 text-rose-700',
    'Under Review': 'bg-blue-100 text-blue-700'
  }
  return map[status] || 'bg-slate-100 text-slate-600'
}

const loadPortal = async () => {
  if (!selectedCustomer.value) {
    store.customerPortal = null
    return
  }
  loadingPortal.value = true
  unpaidProducts.value = []
  unpaidProductsFetched.value = false
  showUnpaidProducts.value = false
  const params = {}
  if (fromDate.value) params.from_date = fromDate.value
  if (toDate.value) params.to_date = toDate.value
  try {
    await store.fetchCustomerPortal(selectedCustomer.value, params)
  } finally {
    loadingPortal.value = false
  }
}

const fetchUnpaidProducts = async () => {
  if (!selectedCustomer.value) return
  loadingUnpaidProducts.value = true
  try {
    await store.fetchPurchases(selectedCustomer.value)
    unpaidProducts.value = store.purchases.filter(purchase => !purchase.paid)
    unpaidProductsFetched.value = true
  } finally {
    loadingUnpaidProducts.value = false
  }
}

const navigateToPayments = () => {
  if (!selectedCustomer.value) return
  const customerId = selectedCustomer.value || portal?.customer?.customer_id || ''
  const paymentDateFrom = fromDate.value || portal?.date_range?.from || ''
  const paymentDateTo = toDate.value || portal?.date_range?.to || ''
  const amount = portal?.value?.balance_due ? Number(portal?.value?.balance_due) : 0

  store.setPaymentContext({
    customer_id: customerId,
    from_date: paymentDateFrom,
    end_date: paymentDateTo,
    amount
  })

  router.push({ name: 'Payments' })
}

onMounted(() => {
  store.fetchCustomers()
  if (selectedCustomer.value) {
    loadPortal()
  }
})
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.15s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>