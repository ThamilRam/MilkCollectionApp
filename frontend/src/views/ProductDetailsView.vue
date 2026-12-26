<template>
  <div class="space-y-6">
    <!-- Back & Header -->
    <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
      <div>
        <router-link
          :to="{ name: 'Products' }"
          class="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-600 hover:text-violet-800 transition-colors mb-2"
        >
          <span>←</span> Back to Product Catalogue
        </router-link>
        <div class="flex items-center gap-3">
          <h1 class="text-2xl font-bold text-slate-900">
            {{ product?.product_name || 'Product Details' }}
          </h1>
          <span
            v-if="product"
            :class="product.active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'"
            class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold"
          >
            <span
              class="w-1.5 h-1.5 rounded-full mr-1.5"
              :class="product.active ? 'bg-emerald-500' : 'bg-slate-400'"
            ></span>
            {{ product.active ? 'Active' : 'Inactive' }}
          </span>
        </div>
        <p class="text-sm text-slate-500 mt-1">
          {{ product?.description || 'Sales metrics and customer purchase summary' }}
        </p>
      </div>

      <div v-if="product" class="flex items-center gap-3 bg-white px-4 py-2.5 rounded-2xl shadow-sm border border-slate-100">
        <div>
          <span class="block text-[10px] uppercase font-bold text-slate-400">Unit Price</span>
          <span class="text-lg font-bold text-violet-700">₹{{ formatNumber(product.price) }}</span>
        </div>
        <div v-if="product.size" class="border-l border-slate-100 pl-3">
          <span class="block text-[10px] uppercase font-bold text-slate-400">Unit Size</span>
          <span class="text-sm font-semibold text-slate-700">{{ product.size }}</span>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
      <div v-for="i in 6" :key="i" class="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 animate-pulse">
        <div class="h-3 bg-slate-200 rounded w-1/2 mb-3"></div>
        <div class="h-7 bg-slate-200 rounded w-3/4"></div>
      </div>
    </div>

    <!-- Error State -->
    <div
      v-else-if="error"
      class="bg-white rounded-2xl shadow-sm border border-rose-100 p-12 text-center text-rose-600"
    >
      <div class="text-4xl mb-2">⚠️</div>
      <p class="font-bold">{{ error }}</p>
      <router-link
        :to="{ name: 'Products' }"
        class="inline-block mt-4 px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-semibold hover:bg-violet-700"
      >
        Return to Products
      </router-link>
    </div>

    <template v-else-if="product">
      <!-- Metrics Grid -->
      <section class="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
        <article
          v-for="metric in metrics"
          :key="metric.label"
          class="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 hover:shadow-md transition-shadow"
        >
          <div class="flex items-center justify-between mb-2">
            <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">{{ metric.label }}</span>
            <span class="text-sm">{{ metric.icon }}</span>
          </div>
          <p class="text-xl font-bold" :class="metric.color">
            {{ metric.currency ? `₹${formatNumber(metric.value)}` : metric.integer ? Math.round(numberValue(metric.value)) : formatNumber(metric.value) }}
          </p>
        </article>
      </section>

      <!-- Customer Purchases Section -->
      <section class="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div class="px-6 py-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div class="flex items-center gap-3">
            <div class="w-8 h-8 rounded-lg bg-violet-100 text-violet-600 flex items-center justify-center text-sm">
              👥
            </div>
            <div>
              <h2 class="text-base font-semibold text-slate-900">Purchasing Customers</h2>
              <p class="text-xs text-slate-500 mt-0.5">
                {{ customerRows.length }} customer{{ customerRows.length === 1 ? '' : 's' }} recorded purchases for this item
              </p>
            </div>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="min-w-full">
            <thead class="bg-slate-50/80 sticky top-0 z-10">
              <tr>
                <th class="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Customer</th>
                <th class="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Quantity</th>
                <th class="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Amount</th>
                <th class="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Paid Amount</th>
                <th class="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Balance Due</th>
                <th class="px-6 py-3.5 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <template v-for="group in customerGroups" :key="group.key">
                <tr class="bg-gradient-to-r from-slate-50 to-violet-50/40">
                  <td colspan="6" class="p-0">
                    <button
                      type="button"
                      class="flex w-full items-center justify-between px-6 py-2.5 text-left text-xs font-bold uppercase tracking-wider text-slate-700 hover:bg-slate-100/70 transition-colors"
                      :aria-expanded="!collapsedGroups[group.key]"
                      @click="toggleCustomerGroup(group.key)"
                    >
                      <span class="flex items-center gap-2">
                        <span>{{ group.key === 'unpaid' ? '🔴' : '🟢' }}</span>
                        <span>{{ group.label }}</span>
                        <span class="font-normal text-slate-400">({{ group.customers.length }})</span>
                      </span>
                      <ChevronRightIcon v-if="collapsedGroups[group.key]" class="h-4 w-4 text-slate-400" aria-hidden="true" />
                      <ChevronDownIcon v-else class="h-4 w-4 text-slate-400" aria-hidden="true" />
                    </button>
                  </td>
                </tr>

                <template v-if="!collapsedGroups[group.key]">
                  <tr
                    v-for="customer in group.customers"
                    :key="customer.customer_id"
                    :class="[
                      'hover:bg-slate-50/70 transition-colors',
                      !customer.paid ? 'bg-amber-50/20' : ''
                    ]"
                  >
                    <td class="px-6 py-4 whitespace-nowrap">
                      <p class="font-semibold text-slate-900 text-sm">{{ customer.name }}</p>
                      <span class="inline-flex items-center px-2 py-0.5 rounded-md bg-violet-50 text-violet-700 text-[11px] font-bold mt-0.5">
                        {{ customer.customer_id }}
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-700 font-semibold text-right">
                      {{ formatNumber(customer.quantity) }}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-900 font-bold text-right">
                      ₹{{ formatNumber(customer.totalAmount) }}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-emerald-700 font-bold text-right">
                      ₹{{ formatNumber(customer.paidAmount) }}
                    </td>
                    <td
                      class="px-6 py-4 whitespace-nowrap text-sm font-bold text-right"
                      :class="customer.balance > 0 ? 'text-rose-600' : 'text-slate-400'"
                    >
                      ₹{{ formatNumber(customer.balance) }}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <span
                        :class="customer.paid ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'"
                        class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold"
                      >
                        <span class="w-1.5 h-1.5 rounded-full mr-1.5" :class="customer.paid ? 'bg-emerald-500' : 'bg-amber-500'"></span>
                        {{ customer.paid ? 'Fully Paid' : 'Pending' }}
                      </span>
                    </td>
                  </tr>
                </template>
              </template>

              <tr v-if="customerRows.length === 0">
                <td colspan="6" class="px-6 py-12 text-center text-slate-400">
                  <div class="text-3xl mb-1.5">📦</div>
                  <p class="font-medium text-slate-600 text-sm">No purchase records yet</p>
                  <p class="text-xs text-slate-400 mt-0.5">This product hasn't been issued to any customer.</p>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ChevronDownIcon, ChevronRightIcon } from '@heroicons/vue/24/outline'
import { useMilkStore } from '../stores/milkStore'

const route = useRoute()
const store = useMilkStore()
const product = ref(null)
const purchases = ref([])
const loading = ref(true)
const error = ref('')
const collapsedGroups = ref({ unpaid: false, paid: false })

const numberValue = value => Number(value || 0)
const formatNumber = value => numberValue(value || 0).toFixed(2)
const purchaseAmount = purchase => numberValue(purchase.unit_price || 0) * numberValue(purchase.quantity)
const paidAmount = purchase => numberValue(purchase.amount || 0)

const purchasedStock = computed(() => purchases.value.reduce((total, purchase) => total + numberValue(purchase.quantity), 0))
const totalAmount = computed(() => purchases.value.reduce((total, purchase) => total + purchaseAmount(purchase), 0))
const totalPaidAmount = computed(() => purchases.value.reduce((total, purchase) => total + paidAmount(purchase), 0))
const totalBalance = computed(() => Math.max(0, totalAmount.value - totalPaidAmount.value))

const customerRows = computed(() => {
  const grouped = new Map()
  purchases.value.forEach(purchase => {
    const customer = purchase.customer || {}
    const row = grouped.get(purchase.customer_id) || {
      customer_id: purchase.customer_id,
      name: customer.name || purchase.customer_id,
      quantity: 0,
      totalAmount: 0,
      paidAmount: 0,
    }
    row.quantity += numberValue(purchase.quantity)
    row.totalAmount += purchaseAmount(purchase)
    row.paidAmount += paidAmount(purchase)
    grouped.set(purchase.customer_id, row)
  })
  return [...grouped.values()].map(row => {
    const balance = Math.max(0, row.totalAmount - row.paidAmount)
    return { ...row, balance, paid: balance <= 0 }
  })
})

const customerGroups = computed(() => [
  {
    key: 'unpaid',
    label: 'Unpaid / Pending Balance',
    customers: customerRows.value.filter(customer => !customer.paid)
  },
  {
    key: 'paid',
    label: 'Paid / Settled',
    customers: customerRows.value.filter(customer => customer.paid)
  }
].filter(group => group.customers.length > 0))

const toggleCustomerGroup = (groupKey) => {
  collapsedGroups.value[groupKey] = !collapsedGroups.value[groupKey]
}

const metrics = computed(() => [
  { label: 'Total Stock', value: numberValue(product.value?.quantity) + purchasedStock.value, color: 'text-violet-700', icon: '📦' },
  { label: 'Stock Sold', value: purchasedStock.value, color: 'text-slate-900', icon: '📈' },
  { label: 'Remaining Stock', value: product.value?.quantity, color: 'text-emerald-600', icon: '✨' },
  { label: 'Customers', value: customerRows.value.length, integer: true, color: 'text-slate-900', icon: '👥' },
  { label: 'Revenue Sold', value: totalAmount.value, currency: true, color: 'text-slate-900', icon: '💰' },
  { label: 'Balance Due', value: totalBalance.value, currency: true, color: 'text-rose-600', icon: '⚠️' }
])

onMounted(async () => {
  try {
    if (!store.products.length) await store.fetchProducts()
    product.value = store.products.find(item => item.id === Number(route.params.id))
    if (!product.value) {
      error.value = 'Product not found'
      return
    }
    purchases.value = await store.fetchProductPurchases(product.value.id)
  } catch (err) {
    error.value = err.response?.data?.detail || 'Unable to load product details'
  } finally {
    loading.value = false
  }
})
</script>
