<template>
  <div>
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-gray-900">Purchase Products</h1>
      <p class="mt-1 text-sm text-gray-500">Choose a customer, add products, and track payment status.</p>
    </div>

    <section class="bg-white rounded-xl shadow p-6 mb-6">
      <label class="block text-sm font-medium text-gray-700 mb-1" for="purchase-customer">Customer</label>
      <select
        id="purchase-customer"
        v-model="selectedCustomerId"
        class="w-full max-w-xl rounded-lg border-gray-300 border px-3 py-2 text-sm focus:ring-violet-500 focus:border-violet-500"
      >
        <option value="">Select Customer</option>
        <optgroup v-if="store.customerGroups.milkCustomers.length" label="Milk Customers">
          <option v-for="customer in store.customerGroups.milkCustomers" :key="customer.value" :value="customer.value">
            {{ customer.label }}
          </option>
        </optgroup>
        <optgroup v-if="store.customerGroups.otherCustomers.length" label="Other Customers">
          <option v-for="customer in store.customerGroups.otherCustomers" :key="customer.value" :value="customer.value">
            {{ customer.label }}
          </option>
        </optgroup>
      </select>
    </section>

    <section v-if="selectedCustomerId" class="bg-white rounded-xl shadow overflow-hidden mb-6">
      <div class="p-4 border-b border-gray-200 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h2 class="text-lg font-semibold text-gray-900">Available Products</h2>
          <p class="mt-1 text-sm text-gray-500">Add a product, then adjust its quantity in the purchase grid.</p>
        </div>
        <div class="w-full sm:w-72">
          <label class="block text-xs font-medium uppercase tracking-wide text-gray-500 mb-1" for="product-search">Search Products</label>
          <input id="product-search" v-model.trim="productSearch" type="search" placeholder="Search by name or description" class="w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:ring-violet-500 focus:border-violet-500" />
        </div>
      </div>
      <div class="p-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4" style="max-height: 500px; overflow-y: auto;">
        <article v-for="(product, index) in filteredProducts" :key="product.id" :class="['rounded-lg border border-gray-200 p-4 flex flex-col min-h-40 hover:border-violet-300', index % 2 === 0 ? 'bg-gray-50' : 'bg-amber-50']">
          <div class="flex items-start justify-between gap-3">
            <h3 class="font-semibold text-gray-900 break-words">{{ product.product_name }}</h3>
            <span
              :class="Number(product.quantity) > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
              class="shrink-0 rounded-full px-2 py-1 text-xs font-medium"
            >
              {{ Number(product.quantity) > 0 ? 'Available' : 'Out of stock' }}
            </span>
          </div>
          <p class="mt-2 text-sm text-gray-500 min-h-10">{{ product.description || 'No description added.' }}</p>
          <dl class="my-4 grid grid-cols-3 gap-2 text-sm">
            <div><dt class="text-xs text-gray-500">Stock</dt><dd class="mt-1 font-semibold text-gray-900">{{ formatNumber(product.quantity) }}</dd></div>
            <div><dt class="text-xs text-gray-500">Size</dt><dd class="mt-1 font-semibold text-gray-900">{{ product.size || '-' }}</dd></div>
            <div><dt class="text-xs text-gray-500">Price</dt><dd class="mt-1 font-semibold text-gray-900">₹{{ formatNumber(product.price) }}</dd></div>
          </dl>
          <button type="button" @click="addProduct(product)" class="mt-auto w-full rounded-lg bg-violet-600 px-3 py-2 text-sm font-medium text-white hover:bg-violet-700">
            Add Product
          </button>
        </article>
        <p v-if="filteredProducts.length === 0" class="sm:col-span-2 xl:col-span-4 px-6 py-10 text-center text-gray-500">
          No matching active products with available quantity.
        </p>
      </div>
    </section>

    <section v-if="selectedCustomerId" class="bg-white rounded-xl shadow overflow-hidden mb-6">
      <div class="p-4 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 class="text-lg font-semibold text-gray-900">Purchase Grid</h2>
          <p class="mt-1 text-sm text-gray-500">Review quantities and payment status before saving.</p>
        </div>
        <div class="text-right">
          <p class="text-xs uppercase tracking-wide text-gray-500">Amount Payable</p>
          <p class="text-2xl font-bold text-violet-700">₹{{ formatNumber(draftTotal) }}</p>
        </div>
      </div>
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="table-heading">Product</th>
              <th class="table-heading">Description</th>
              <th style="display: none;" class="table-heading">Size</th>
              <th class="table-heading">Price</th>
              <th class="table-heading">Quantity</th>
              <th class="table-heading">Amount Payable</th>
              <th style="display: none;" class="table-heading">Paid</th>
              <th class="table-heading"></th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="item in draftPurchases" :key="item.product_id">
              <td class="table-cell font-medium text-gray-900">{{ item.product.product_name }}</td>
              <td class="table-cell text-gray-500">{{ item.product.description || '-' }}</td>
              <td  style="display: none;" class="table-cell text-gray-500">{{ item.product.size || '-' }}</td>
              <td class="table-cell">₹{{ formatNumber(item.product.price) }}</td>
              <td class="table-cell">
                <input v-model.number="item.quantity" type="number" min="0.01" :max="item.maxQuantity" step="0.01" class="w-24 rounded-lg border-gray-300 border px-2 py-1 text-sm text-right focus:ring-violet-500 focus:border-violet-500" />
              </td>
              <td class="table-cell font-semibold">₹{{ formatNumber(item.quantity * item.product.price) }}</td>
              <td style="display: none;" class="table-cell"><input v-model="item.paid" type="checkbox" class="h-4 w-4 rounded border-gray-300 text-violet-600 focus:ring-violet-500" /></td>
              <td class="table-cell"><button type="button" @click="removeDraft(item.product_id)" class="text-sm text-red-600 hover:text-red-900">Remove</button></td>
            </tr>
            <tr v-if="draftPurchases.length === 0">
              <td colspan="8" class="px-6 py-10 text-center text-gray-500">Add products above to build this purchase.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="p-4 border-t border-gray-200 flex justify-end">
        <button type="button" @click="savePurchases" :disabled="draftPurchases.length === 0 || saving" class="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-700 disabled:opacity-50">
          {{ saving ? 'Saving...' : 'Save Purchase' }}
        </button>
      </div>
    </section>

    <section v-if="selectedCustomerId" class="bg-white rounded-xl shadow overflow-hidden">
      <div class="p-4 border-b border-gray-200 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <h2 class="text-lg font-semibold text-gray-900">Purchased Products</h2>
        <dl class="grid grid-cols-2 gap-x-5 gap-y-2 text-sm sm:grid-cols-4">
          <div><dt class="text-xs text-gray-500">Total Quantity</dt><dd class="font-semibold text-gray-900">{{ formatNumber(purchasedTotals.quantity) }}</dd></div>
          <div><dt class="text-xs text-gray-500">Total Actual Amount</dt><dd class="font-semibold text-gray-900">₹{{ formatNumber(purchasedTotals.actualAmount) }}</dd></div>
          <div><dt class="text-xs text-gray-500">Total Paid Amount</dt><dd class="font-semibold text-green-700">₹{{ formatNumber(purchasedTotals.paidAmount) }}</dd></div>
          <div><dt class="text-xs text-gray-500">Total Balance Amount</dt><dd class="font-semibold text-red-600">₹{{ formatNumber(purchasedTotals.balanceAmount) }}</dd></div>
        </dl>
        <dl></dl>
      </div>
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="table-heading">Product</th>
              <th class="table-heading">Description</th>
              <th class="table-heading">Size</th>
              <th class="table-heading">Price</th>
              <th class="table-heading">Quantity</th>
              <th class="table-heading">Actual/Balance Amount</th>
              <th class="table-heading">Paid Amount</th>              
              <th class="table-heading">Created Date</th>              
              <th class="table-heading">Paid</th>
              <th class="table-heading"></th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <template v-for="group in purchasedProductGroups" :key="group.key">
              <tr class="bg-gray-50">
                <td colspan="10" class="border-y border-gray-200 p-0">
                  <button
                    type="button"
                    class="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold text-gray-700 hover:bg-gray-100"
                    :aria-expanded="!collapsedPurchaseGroups[group.key]"
                    @click="togglePurchaseGroup(group.key)"
                  >
                    <span>{{ group.label }} ({{ group.purchases.length }})</span>
                    <ChevronRightIcon v-if="collapsedPurchaseGroups[group.key]" class="h-5 w-5" aria-hidden="true" />
                    <ChevronDownIcon v-else class="h-5 w-5" aria-hidden="true" />
                  </button>
                </td>
              </tr>
              <template v-if="!collapsedPurchaseGroups[group.key]">
            <tr v-for="purchase in group.purchases" :key="purchase.id" :class="purchaseBalance(purchase) > 0 ? 'bg-amber-50/60' : 'bg-white'">
              <td class="table-cell font-medium text-gray-900">{{ purchase.product.product_name }}</td>
              <td class="table-cell text-gray-500">{{ purchase.product.description || '-' }}</td>
              <td class="table-cell text-gray-500">{{ purchase.product.size || '-' }}</td>
              <td class="table-cell">₹{{ formatNumber(purchase.unit_price) }}</td>
              <td class="table-cell">{{ formatNumber(purchase.quantity) }}</td>
              <td class="table-cell">₹{{ formatNumber(purchase.unit_price * purchase.quantity) }} /<span class="text-red-500">(₹{{ formatNumber(purchaseBalance(purchase)) }})</span> </td>
              <td class="table-cell font-semibold">
                <div v-if="!purchase.paid" class="flex items-center gap-2">
                  <input
                    v-model.number="amountDrafts[purchase.id]"
                    type="number"
                    min="0"
                    step="0.01"
                    class="w-28 rounded-lg border-gray-300 border px-2 py-1 text-sm text-right focus:ring-violet-500 focus:border-violet-500"
                    :aria-label="`Amount for ${purchase.product.product_name}`"
                  />
                  <button
                    type="button"
                    title="Update amount"
                    :aria-label="`Update amount for ${purchase.product.product_name}`"
                    class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-violet-600 hover:bg-violet-100 hover:text-violet-900"
                    @click="updateAmount(purchase)"
                  >
                    ↻
                  </button>
                </div>
                <span v-else>₹{{ formatNumber(purchase.amount) }}</span>
              </td>
              <td class="table-cell">
                {{ formatPurchaseDate(purchase.created_at) }}
              </td>
              <td class="table-cell">
                <input :checked="purchase.paid" type="checkbox" class="h-4 w-4 rounded border-gray-300 text-violet-600 focus:ring-violet-500" @change="togglePaid(purchase)" />
              </td>
              <td class="table-cell"><button type="button" @click="deletePurchase(purchase)" class="text-sm font-medium text-red-600 hover:text-red-900">Delete</button></td>
            </tr>
              </template>
            </template>
            <tr v-if="store.purchases.length === 0">
              <td colspan="10" class="px-6 py-10 text-center text-gray-500">No purchased products for this customer.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useToast } from 'vue-toastification'
import { ChevronDownIcon, ChevronRightIcon } from '@heroicons/vue/24/outline'
import { useMilkStore } from '../stores/milkStore'

const store = useMilkStore()
const toast = useToast()
const selectedCustomerId = ref('')
const productSearch = ref('')
const draftPurchases = ref([])
const saving = ref(false)
const amountDrafts = reactive({})
const collapsedPurchaseGroups = reactive({ balanceDue: false, balanceCleared: false })

const availableProducts = computed(() => store.products.filter(product => product.active))
const filteredProducts = computed(() => {
  const search = productSearch.value.toLowerCase()
  if (!search) return availableProducts.value
  return availableProducts.value.filter(product => [product.product_name, product.description, product.size]
    .filter(Boolean)
    .some(value => value.toLowerCase().includes(search)))
})
const draftTotal = computed(() => draftPurchases.value.reduce((total, item) => total + Number(item.quantity || 0) * Number(item.product.price || 0), 0))
const formatNumber = value => Number(value || 0).toFixed(2)
const purchaseBalance = purchase => Math.max(0, Number(purchase.unit_price || 0) * Number(purchase.quantity || 0) - Number(purchase.amount || 0))
const purchasedProductGroups = computed(() => [
  {
    key: 'balanceDue',
    label: 'Balance Due',
    purchases: store.purchases.filter(purchase => purchaseBalance(purchase) > 0)
  },
  {
    key: 'balanceCleared',
    label: 'Balance Cleared',
    purchases: store.purchases.filter(purchase => purchaseBalance(purchase) === 0)
  }
].filter(group => group.purchases.length > 0))
const togglePurchaseGroup = groupKey => {
  collapsedPurchaseGroups[groupKey] = !collapsedPurchaseGroups[groupKey]
}
const purchasedTotals = computed(() => {
  const totals = store.purchases.reduce((result, purchase) => {
    const actualAmount = Number(purchase.unit_price || 0) * Number(purchase.quantity || 0)
    result.quantity += Number(purchase.quantity || 0)
    result.actualAmount += actualAmount
    result.paidAmount += Number(purchase.amount || 0)
    return result
  }, { quantity: 0, actualAmount: 0, paidAmount: 0 })

  return {
    ...totals,
    balanceAmount: Math.max(0, totals.actualAmount - totals.paidAmount)
  }
})
const formatPurchaseDate = (dateStr) => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

const loadCustomerPurchases = async customerId => {
  draftPurchases.value = []
  if (!customerId) {
    store.purchases = []
    return
  }
  try {
    await store.fetchPurchases(customerId)
    store.purchases.forEach(purchase => {
      amountDrafts[purchase.id] = Number(purchase.amount)
    })
  } catch (err) {
    toast.error(err.response?.data?.detail || 'Unable to load purchased products')
  }
}

const addProduct = product => {
  const quantity = 1
  const existing = draftPurchases.value.find(item => item.product_id === product.id)
  if (existing) {
    existing.quantity = Math.min(existing.maxQuantity, Number(existing.quantity) + quantity)
  } else {
    draftPurchases.value.push({
      product_id: product.id,
      product,
      quantity,
      maxQuantity: Number(product.quantity),
      paid: false
    })
  }
}

const removeDraft = productId => {
  draftPurchases.value = draftPurchases.value.filter(item => item.product_id !== productId)
}

const savePurchases = async () => {
debugger;
  saving.value = true
  try {
    for (const item of draftPurchases.value) {
      await store.createPurchase({
        customer_id: selectedCustomerId.value,
        product_id: item.product_id,
        quantity: Number(item.quantity),
        paid: item.paid
      })
    }
    toast.success('Purchase saved')
    draftPurchases.value = []
    await store.fetchProducts()
  } catch (err) {
    toast.error(err.response?.data?.detail || 'Unable to save purchase')
    await store.fetchPurchases(selectedCustomerId.value)
  } finally {
    saving.value = false
  }
}

const togglePaid = async purchase => {
  try {
    await store.updatePurchasePaid(purchase.id, !purchase.paid)
    toast.success('Payment status updated')
  } catch (err) {
    toast.error(err.response?.data?.detail || 'Unable to update payment status')
  }
}

const updateAmount = async purchase => {
  const amount = Number(amountDrafts[purchase.id])
  if (purchase.paid || !Number.isFinite(amount) || amount < 0) {
    toast.error('Enter a valid amount for an unpaid purchase')
    return
  }
  try {
    await store.updatePurchaseAmount(purchase.id, amount)
    amountDrafts[purchase.id] = amount
    toast.success('Purchase amount updated')
  } catch (err) {
    toast.error(err.response?.data?.detail || 'Unable to update purchase amount')
  }
}

const deletePurchase = async purchase => {
    debugger
  const productName = purchase.product?.product_name || 'this product'
  if (!window.confirm(`Delete ${productName} purchase? Stock will be restored.`)) return
  try {
    await store.deletePurchase(purchase.id)
    await store.fetchProducts()
    toast.success('Purchase deleted')
  } catch (err) {
    toast.error(err.response?.data?.detail || 'Unable to delete purchase')
  }
}

watch(selectedCustomerId, loadCustomerPurchases)

onMounted(async () => {
  try {
    await Promise.all([store.fetchCustomers(), store.fetchProducts()])
  } catch (err) {
    toast.error('Unable to load customers or products')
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
