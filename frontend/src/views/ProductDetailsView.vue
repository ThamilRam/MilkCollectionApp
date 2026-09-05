<template>
  <div>
    <div class="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <router-link :to="{ name: 'Products' }" class="text-sm font-medium text-violet-600 hover:text-violet-900">&larr; Back to Products</router-link>
        <h1 class="mt-2 text-2xl font-bold text-gray-900">{{ product?.product_name || 'Product Details' }}</h1>
        <p class="mt-1 text-sm text-gray-500">{{ product?.description || 'Purchase and customer summary' }}</p>
      </div>
      <div>
        <p class="text-md text-gray-500">Product Price: <span class="font-semibold text-gray-900">₹{{ formatNumber(product?.price) }}</span><span v-if="product?.size"> · Size: {{ product.size }}</span></p>
      </div>
      <div>
      <span v-if="product" :class="product.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'" class="inline-flex w-fit rounded-full px-2.5 py-1 text-xs font-medium">
        {{ product.active ? 'Active' : 'Inactive' }}
      </span>
      </div>
    </div>

    <div v-if="loading" class="rounded-xl bg-white p-12 text-center text-gray-500 shadow">Loading product details...</div>
    <div v-else-if="error" class="rounded-xl bg-white p-12 text-center text-red-600 shadow">{{ error }}</div>
    <template v-else-if="product">
      <section class="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-6">
        <article v-for="metric in metrics" :key="metric.label" class="rounded-xl border border-gray-100 bg-white p-5 shadow">
          <p class="text-xs font-medium uppercase tracking-wide text-gray-500">{{ metric.label }}</p>
          <p class="mt-2 text-2xl font-bold" :class="metric.color">{{ metric.currency ? `₹${formatNumber(metric.value)}` : metric.integer ? Math.round(numberValue(metric.value)) : formatNumber(metric.value) }}</p>
        </article>
      </section>

      <section class="overflow-hidden rounded-xl bg-white shadow">
        <div class="border-b border-gray-200 p-5">
          <div class="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 class="text-lg font-semibold text-gray-900">Customers who purchased</h2>
              <p class="mt-1 text-sm text-gray-500">{{ customerRows.length }} customer{{ customerRows.length === 1 ? '' : 's' }} with purchase records for this product.</p>
            </div>
            <p class="text-sm text-gray-500">Product Price: <span class="font-semibold text-gray-900">₹{{ formatNumber(product.price) }}</span><span v-if="product.size"> · Size: {{ product.size }}</span></p>
          </div>
        </div>
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="table-heading">Customer</th>
                <th class="table-heading">Quantity</th>
                <th class="table-heading">Total Amount</th>
                <th class="table-heading">Paid Amount</th>
                <th class="table-heading">Balance</th>
                <th class="table-heading">Paid</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200 bg-white">
              <template v-for="group in customerGroups" :key="group.key">
                <tr class="bg-gray-50">
                  <td colspan="6" class="border-y border-gray-200 p-0">
                    <button
                      type="button"
                      class="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold text-gray-700 hover:bg-gray-100"
                      :aria-expanded="!collapsedGroups[group.key]"
                      @click="toggleCustomerGroup(group.key)"
                    >
                      <span>{{ group.label }} ({{ group.customers.length }})</span>
                      <ChevronRightIcon v-if="collapsedGroups[group.key]" class="h-5 w-5" aria-hidden="true" />
                      <ChevronDownIcon v-else class="h-5 w-5" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
                <template v-if="!collapsedGroups[group.key]">
                  <tr
                    v-for="customer in group.customers"
                    :key="customer.customer_id"
                    :class="customer.paid ? '' : 'bg-amber-50/60'"
                  >
                    <td class="table-cell">
                      <p class="font-medium text-gray-900">{{ customer.name }}</p>
                      <p class="text-xs text-gray-500">{{ customer.customer_id }}</p>
                    </td>
                    <td class="table-cell">{{ formatNumber(customer.quantity) }}</td>
                    <td class="table-cell">₹{{ formatNumber(customer.totalAmount) }}</td>
                    <td class="table-cell">₹{{ formatNumber(customer.paidAmount) }}</td>
                    <td class="table-cell font-semibold" :class="customer.balance > 0 ? 'text-red-600' : 'text-green-700'">₹{{ formatNumber(customer.balance) }}</td>
                    <td class="table-cell">
                      <span :class="customer.paid ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'" class="inline-flex rounded-full px-2 py-1 text-xs font-medium">
                        {{ customer.paid ? 'Yes' : 'No' }}
                      </span>
                    </td>
                  </tr>
                </template>
              </template>
              <tr v-if="customerRows.length === 0">
                <td colspan="6" class="px-6 py-10 text-center text-gray-500">No customers have purchased this product yet.</td>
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
      paid: true
    }
    row.quantity += numberValue(purchase.quantity)
    row.totalAmount += purchaseAmount(purchase)
    row.paidAmount += paidAmount(purchase)
    row.paid = row.paid && Boolean(purchase.paid)
    grouped.set(purchase.customer_id, row)
  })
  return [...grouped.values()].map(row => ({ ...row, balance: Math.max(0, row.totalAmount - row.paidAmount) }))
})

const customerGroups = computed(() => [
  {
    key: 'unpaid',
    label: 'Not Paid',
    customers: customerRows.value.filter(customer => !customer.paid)
  },
  {
    key: 'paid',
    label: 'Paid',
    customers: customerRows.value.filter(customer => customer.paid)
  }
].filter(group => group.customers.length > 0))

const toggleCustomerGroup = (groupKey) => {
  collapsedGroups.value[groupKey] = !collapsedGroups.value[groupKey]
}

const metrics = computed(() => [
  { label: 'Total stock', value: numberValue(product.value?.quantity) + purchasedStock.value, color: 'text-violet-700' },
  { label: 'Stock Sold out', value: purchasedStock.value, color: 'text-gray-900' },
  { label: 'Stock balance', value: product.value?.quantity, color: 'text-green-700' },
  { label: 'Customers', value: customerRows.value.length, integer: true, color: 'text-gray-900' },
  { label: 'Total amount of sold stock', value: totalAmount.value, currency: true, color: 'text-gray-900' },
  { label: 'Total balance due', value: totalBalance.value, currency: true, color: 'text-red-600' }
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

<style scoped>
.table-heading {
  @apply px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500;
}

.table-cell {
  @apply px-4 py-3 text-sm;
}
</style>
