<template>
  <div class="space-y-6">
    <!-- Export Overlay -->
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
      <h1 class="text-2xl font-bold text-slate-900">Payment Records</h1>
      <p class="text-sm text-slate-500 mt-0.5">Record and track customer payments</p>
    </div>

    <!-- Record Payment Form -->
    <div class="bg-white rounded-2xl shadow-sm border border-slate-100">
      <div class="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center text-sm">💳</div>
          <div>
            <h3 class="text-base font-semibold text-slate-900">Record Payment</h3>
            <p class="text-xs text-slate-400 mt-0.5">Values from portal are pre-filled</p>
          </div>
        </div>
        <!-- Balance Due Badge -->
        <div class="bg-gradient-to-r from-violet-600 to-indigo-600 rounded-xl px-5 py-3 text-right text-white">
          <p class="text-xs font-medium text-violet-200 uppercase tracking-wide">Balance Due</p>
          <p class="text-xl font-bold mt-0.5">₹{{ balanceDue.toFixed(2) }}</p>
        </div>
      </div>
      <div class="p-6">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div class="sm:col-span-2 lg:col-span-1">
            <label class="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Customer</label>
            <select
              v-model="form.customer_id"
              class="w-full rounded-xl border-slate-200 border px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition bg-white"
            >
              <option value="">— Select Customer —</option>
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
              v-model="form.from_date"
              class="w-full rounded-xl border-slate-200 border px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition"
            />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">To Date</label>
            <input
              type="date"
              v-model="form.end_date"
              class="w-full rounded-xl border-slate-200 border px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition"
            />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Amount (₹)</label>
            <div class="relative">
              <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-medium text-sm">₹</span>
              <input
                type="number"
                v-model.number="form.recorded_amount"
                class="w-full pl-7 pr-3.5 py-2.5 rounded-xl border-slate-200 border text-sm focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition"
              />
            </div>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Status</label>
            <select
              v-model="form.status"
              class="w-full rounded-xl border-slate-200 border px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition bg-white"
            >
              <option value="Paid">✅ Paid</option>
              <option value="Part Paid">🟡 Part Paid</option>
              <option value="Pending">🔴 Pending</option>
              <option value="Under Review">🔵 Under Review</option>
            </select>
          </div>
          <div class="sm:col-span-2 lg:col-span-1">
            <label class="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Notes</label>
            <input
              v-model="form.notes"
              class="w-full rounded-xl border-slate-200 border px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition"
              placeholder="Optional notes..."
            />
          </div>
        </div>

        <div class="mt-5 flex items-center justify-between gap-3 pt-5 border-t border-slate-100">
          <button
            @click="resetForm"
            class="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all"
          >
            Clear
          </button>
          <button
            @click="savePayment"
            :disabled="!isValid"
            class="px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm shadow-emerald-500/20"
          >
            Save Payment
          </button>
        </div>
      </div>
    </div>

    <!-- Payment Records Table -->
    <div class="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div class="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h3 class="text-base font-semibold text-slate-900">All Payment Records</h3>
          <p class="text-sm text-slate-500 mt-0.5">{{ store.payments.length }} record{{ store.payments.length === 1 ? '' : 's' }}</p>
        </div>
        <button
          @click="exportPayments"
          :disabled="isExporting"
          class="inline-flex items-center gap-2 rounded-xl bg-emerald-600 text-white px-4 py-2 text-sm font-medium hover:bg-emerald-700 transition-colors disabled:opacity-50"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          {{ isExporting ? 'Exporting...' : 'Export' }}
        </button>
      </div>
      <div class="overflow-x-auto" :class="store.payments.length > 20 ? 'max-h-[520px] overflow-y-auto' : ''">
        <table class="min-w-full">
          <thead class="bg-slate-50/80 sticky top-0 z-10">
            <tr>
              <th class="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Customer</th>
              <th class="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">From</th>
              <th class="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">To</th>
              <th class="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Amount</th>
              <th class="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
              <th class="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Notes</th>
              <th class="px-6 py-3.5 text-right"></th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="p in store.payments" :key="p.id" class="hover:bg-slate-50/70 transition-colors group">
              <td class="px-6 py-4 whitespace-nowrap text-sm font-semibold text-slate-900">{{ p.customer?.name || p.customer_id }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{{ formatDate(p.from_date) }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{{ formatDate(p.end_date) }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-emerald-700 text-right font-bold">₹{{ Number(p.recorded_amount).toFixed(2) }}</td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span :class="['inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold', statusBadgeClass(p.status)]">
                  {{ p.status }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-500 max-w-xs truncate">{{ p.notes || '—' }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-right">
                <button
                  @click="removePayment(p.id)"
                  class="opacity-0 group-hover:opacity-100 px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-medium hover:bg-red-100 transition-all"
                >
                  Delete
                </button>
              </td>
            </tr>
            <tr v-if="store.payments.length === 0">
              <td colspan="7" class="px-6 py-16 text-center">
                <div class="text-4xl mb-3">💳</div>
                <p class="text-slate-500 font-medium">No payment records found</p>
                <p class="text-slate-400 text-sm mt-1">Record a payment using the form above</p>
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

const store = useMilkStore()
const toast = useToast()
const isExporting = ref(false)

const form = ref({
  customer_id: '',
  from_date: new Date().toISOString().split('T')[0],
  end_date: new Date().toISOString().split('T')[0],
  recorded_amount: 0,
  status: 'Paid',
  notes: ''
})
const balanceDue = ref(0)

const isValid = computed(() => {
  return form.value.customer_id && form.value.recorded_amount > 0
})

const statusBadgeClass = (status) => {
  const map = {
    'Paid': 'bg-emerald-100 text-emerald-700',
    'Part Paid': 'bg-amber-100 text-amber-700',
    'Pending': 'bg-red-100 text-red-700',
    'Under Review': 'bg-blue-100 text-blue-700'
  }
  return map[status] || 'bg-slate-100 text-slate-700'
}

const savePayment = async () => {
  try {
    await store.createPayment(form.value)
    toast.success('Payment recorded successfully')
    resetForm()
    store.fetchPayments()
  } catch (err) {
    toast.error(err.response?.data?.detail || 'Failed to save payment')
  }
}

const resetForm = () => {
  form.value = {
    customer_id: '',
    from_date: new Date().toISOString().split('T')[0],
    end_date: new Date().toISOString().split('T')[0],
    recorded_amount: 0,
    status: 'Paid',
    notes: ''
  }
}

const removePayment = async (id) => {
  if (!confirm('Delete this payment record?')) return
  try {
    await store.deletePayment(id)
    toast.success('Payment deleted')
    store.fetchPayments()
  } catch (err) {
    toast.error('Failed to delete payment')
  }
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

const loadPaymentContext = () => {
  const context = store.paymentContext || {}
  if (context.customer_id) form.value.customer_id = context.customer_id
  if (context.from_date) form.value.from_date = context.from_date
  if (context.end_date) form.value.end_date = context.end_date
  if (context.amount != null) {
    balanceDue.value = Number(context.amount)
    form.value.recorded_amount = Number(context.amount)
  }
}

const exportPayments = async () => {
  if (isExporting.value) return
  isExporting.value = true
  try {
    const payload = store.payments.map(p => ({
      customer_id: p.customer_id || p.customer?.customer_id || p.customer?.id,
      from_date: p.from_date,
      end_date: p.end_date,
      recorded_amount: p.recorded_amount,
      status: p.status,
      notes: p.notes
    }))
    await axios.post(`${API_URL}/export/payments`, payload)
    toast.success('Exported payments to Google Sheet')
  } catch (err) {
    toast.error(err.response?.data?.detail || 'Failed to export payments')
  } finally {
    isExporting.value = false
  }
}

onMounted(() => {
  store.fetchCustomers()
  store.fetchPayments()
  loadPaymentContext()
})
</script>