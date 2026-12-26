<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">Purchase Products</h1>
        <p class="text-sm text-slate-500 mt-0.5">Select a customer, issue products, and manage payment settlements</p>
      </div>
      <router-link
        to="/products"
        class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-50 text-violet-700 text-sm font-semibold hover:bg-violet-100 transition-colors w-fit"
      >
        <span>📦</span> Product Catalogue
      </router-link>
    </div>

    <!-- Customer Selection Card -->
    <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
      <div class="max-w-xl">
        <label class="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide" for="purchase-customer">
          Select Customer *
        </label>
        <div class="relative">
          <select
            id="purchase-customer"
            v-model="selectedCustomerId"
            class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition bg-white"
          >
            <option value="">— Choose a Customer to start —</option>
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
      </div>
    </div>

    <!-- If No Customer Selected -->
    <div
      v-if="!selectedCustomerId"
      class="bg-white rounded-2xl shadow-sm border border-slate-100 p-16 text-center"
    >
      <div class="text-5xl mb-3">👤</div>
      <h3 class="text-base font-bold text-slate-800">Please Select a Customer</h3>
      <p class="text-slate-400 text-sm mt-1 max-w-sm mx-auto">
        Choose a customer from the dropdown above to view available products, issue new purchases, and review payment history.
      </p>
    </div>

    <template v-else>
      <!-- Section: Available Products -->
      <section class="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div class="px-6 py-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div class="flex items-center gap-3">
            <div class="w-8 h-8 rounded-lg bg-violet-100 text-violet-600 flex items-center justify-center text-sm">
              🛍️
            </div>
            <div>
              <h2 class="text-base font-semibold text-slate-900">Available Products</h2>
              <p class="text-xs text-slate-500 mt-0.5">Click "Add" to include a product in the purchase order</p>
            </div>
          </div>
          <div class="relative w-full sm:w-72">
            <svg xmlns="http://www.w3.org/2000/svg" class="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              id="product-search"
              v-model.trim="productSearch"
              type="search"
              placeholder="Search products..."
              class="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition"
            />
          </div>
        </div>

        <div class="p-6">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 max-h-[460px] overflow-y-auto pr-1">
            <article
              v-for="product in filteredProducts"
              :key="product.id"
              class="rounded-xl border border-slate-200/80 p-4 flex flex-col justify-between hover:border-violet-300 hover:shadow-sm transition-all bg-white"
            >
              <div>
                <div class="flex items-start justify-between gap-2">
                  <h3 class="font-bold text-slate-900 text-sm break-words">{{ product.product_name }}</h3>
                  <span
                    :class="Number(product.quantity) > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'"
                    class="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold"
                  >
                    {{ Number(product.quantity) > 0 ? 'In Stock' : 'Out of stock' }}
                  </span>
                </div>
                <p class="mt-1 text-xs text-slate-500 line-clamp-2 min-h-8">
                  {{ product.description || 'No description provided.' }}
                </p>

                <div class="my-3 grid grid-cols-3 gap-1.5 bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-xs">
                  <div>
                    <span class="text-[10px] text-slate-400 uppercase font-semibold block">Stock</span>
                    <span class="font-bold text-slate-800">{{ formatNumber(product.quantity) }}</span>
                  </div>
                  <div>
                    <span class="text-[10px] text-slate-400 uppercase font-semibold block">Size</span>
                    <span class="font-semibold text-slate-700 truncate block">{{ product.size || '—' }}</span>
                  </div>
                  <div>
                    <span class="text-[10px] text-slate-400 uppercase font-semibold block">Price</span>
                    <span class="font-bold text-violet-700">₹{{ formatNumber(product.price) }}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                @click="addProduct(product)"
                :disabled="Number(product.quantity) <= 0"
                class="mt-2 w-full rounded-xl bg-violet-600 px-3 py-2 text-xs font-semibold text-white hover:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm shadow-violet-500/20"
              >
                + Add to Purchase
              </button>
            </article>

            <div
              v-if="filteredProducts.length === 0"
              class="col-span-full py-12 text-center"
            >
              <div class="text-3xl mb-2">📦</div>
              <p class="text-sm font-semibold text-slate-700">No active products found</p>
              <p class="text-xs text-slate-400 mt-0.5">Try searching with another keyword or adjust inventory.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Section: Purchase Draft Grid -->
      <section class="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div class="px-6 py-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div class="flex items-center gap-3">
            <div class="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center text-sm">
              🛒
            </div>
            <div>
              <h2 class="text-base font-semibold text-slate-900">Current Purchase Order</h2>
              <p class="text-xs text-slate-500 mt-0.5">Review items, set quantities, and finalize order</p>
            </div>
          </div>
          <div class="bg-gradient-to-r from-violet-600 to-indigo-600 rounded-xl px-5 py-2.5 text-right text-white">
            <p class="text-[10px] font-medium text-violet-200 uppercase tracking-wider">Amount Payable</p>
            <p class="text-xl font-bold mt-0.5">₹{{ formatNumber(draftTotal) }}</p>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="min-w-full">
            <thead class="bg-slate-50/80 sticky top-0 z-10">
              <tr>
                <th class="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Product</th>
                <th class="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Description</th>
                <th class="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Unit Price</th>
                <th class="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Quantity</th>
                <th class="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Total</th>
                <th class="px-6 py-3.5 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider w-20"></th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="item in draftPurchases" :key="item.product_id" class="hover:bg-slate-50/60 transition-colors">
                <td class="px-6 py-3.5 whitespace-nowrap text-sm font-semibold text-slate-900">
                  {{ item.product.product_name }}
                </td>
                <td class="px-6 py-3.5 text-xs text-slate-500 max-w-xs truncate">
                  {{ item.product.description || '—' }}
                </td>
                <td class="px-6 py-3.5 whitespace-nowrap text-sm text-slate-700 text-right">
                  ₹{{ formatNumber(item.product.price) }}
                </td>
                <td class="px-6 py-3.5 whitespace-nowrap text-right">
                  <input
                    v-model.number="item.quantity"
                    type="number"
                    min="0.01"
                    :max="item.maxQuantity"
                    step="0.01"
                    class="w-24 rounded-xl border border-slate-200 px-3 py-1.5 text-sm text-right text-slate-900 focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition"
                  />
                </td>
                <td class="px-6 py-3.5 whitespace-nowrap text-sm font-bold text-violet-700 text-right">
                  ₹{{ formatNumber(item.quantity * item.product.price) }}
                </td>
                <td class="px-6 py-3.5 whitespace-nowrap text-center">
                  <button
                    type="button"
                    @click="removeDraft(item.product_id)"
                    class="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition-colors text-xs font-semibold"
                  >
                    Remove
                  </button>
                </td>
              </tr>
              <tr v-if="draftPurchases.length === 0">
                <td colspan="6" class="px-6 py-12 text-center text-slate-400">
                  <div class="text-3xl mb-1.5">🛒</div>
                  <p class="font-medium text-slate-600 text-sm">No items in purchase draft</p>
                  <p class="text-xs text-slate-400 mt-0.5">Click "Add to Purchase" from the available products above.</p>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="px-6 py-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
          <span class="text-xs text-slate-500">
            {{ draftPurchases.length }} product{{ draftPurchases.length === 1 ? '' : 's' }} selected
          </span>
          <button
            type="button"
            @click="savePurchases"
            :disabled="draftPurchases.length === 0 || saving"
            class="px-6 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm shadow-violet-500/20"
          >
            {{ saving ? 'Saving Order...' : 'Confirm & Save Purchase' }}
          </button>
        </div>
      </section>

      <!-- Section: Purchase History & Settlements -->
      <section class="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div class="px-6 py-5 border-b border-slate-100 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 class="text-base font-semibold text-slate-900">Customer Purchase Records</h2>
            <p class="text-xs text-slate-500 mt-0.5">History of products purchased by this customer and payment status</p>
          </div>

          <!-- Purchase Metrics Pills -->
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div class="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-100">
              <span class="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Total Quantity</span>
              <span class="font-bold text-slate-800 text-sm">{{ formatNumber(purchasedTotals.quantity) }}</span>
            </div>
            <div class="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-100">
              <span class="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Actual Total</span>
              <span class="font-bold text-slate-900 text-sm">₹{{ formatNumber(purchasedTotals.actualAmount) }}</span>
            </div>
            <div class="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-100">
              <span class="block text-[10px] font-semibold text-emerald-600 uppercase tracking-wider">Total Paid</span>
              <span class="font-bold text-emerald-700 text-sm">₹{{ formatNumber(purchasedTotals.paidAmount) }}</span>
            </div>
            <div class="px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-100">
              <span class="block text-[10px] font-semibold text-rose-600 uppercase tracking-wider">Balance Due</span>
              <span class="font-bold text-rose-600 text-sm">₹{{ formatNumber(purchasedTotals.balanceAmount) }}</span>
            </div>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="min-w-full">
            <thead class="bg-slate-50/80 sticky top-0 z-10">
              <tr>
                <th class="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Product</th>
                <th class="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Size</th>
                <th class="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Price</th>
                <th class="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Qty</th>
                <th class="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Actual / Balance</th>
                <th class="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Paid Amount</th>
                <th class="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                <th class="px-6 py-3.5 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                <th class="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider"></th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <template v-for="group in purchasedProductGroups" :key="group.key">
                <tr class="bg-gradient-to-r from-slate-50 to-violet-50/40">
                  <td colspan="9" class="p-0">
                    <button
                      type="button"
                      class="flex w-full items-center justify-between px-6 py-2.5 text-left text-xs font-bold uppercase tracking-wider text-slate-700 hover:bg-slate-100/70 transition-colors"
                      :aria-expanded="!collapsedPurchaseGroups[group.key]"
                      @click="togglePurchaseGroup(group.key)"
                    >
                      <span class="flex items-center gap-2">
                        <span>{{ group.key === 'balanceDue' ? '🔴' : '🟢' }}</span>
                        <span>{{ group.label }}</span>
                        <span class="font-normal text-slate-400">({{ group.purchases.length }})</span>
                      </span>
                      <ChevronRightIcon v-if="collapsedPurchaseGroups[group.key]" class="h-4 w-4 text-slate-400" aria-hidden="true" />
                      <ChevronDownIcon v-else class="h-4 w-4 text-slate-400" aria-hidden="true" />
                    </button>
                  </td>
                </tr>

                <template v-if="!collapsedPurchaseGroups[group.key]">
                  <tr
                    v-for="purchase in group.purchases"
                    :key="purchase.id"
                    :class="[
                      'hover:bg-slate-50/80 transition-colors group',
                      purchaseBalance(purchase) > 0 ? 'bg-amber-50/20' : ''
                    ]"
                  >
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="font-bold text-slate-900 text-sm">{{ purchase.product.product_name }}</div>
                      <div class="text-xs text-slate-400 line-clamp-1">{{ purchase.product.description || '—' }}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{{ purchase.product.size || '—' }}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-700 text-right">₹{{ formatNumber(purchase.unit_price) }}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-semibold text-slate-800 text-right">{{ formatNumber(purchase.quantity) }}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-right">
                      <div class="font-medium text-slate-900">₹{{ formatNumber(purchase.unit_price * purchase.quantity) }}</div>
                      <div v-if="purchaseBalance(purchase) > 0" class="text-xs font-semibold text-rose-600">
                        Due: ₹{{ formatNumber(purchaseBalance(purchase)) }}
                      </div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-right">
                      <div v-if="!purchase.paid" class="flex items-center justify-end gap-1.5">
                        <input
                          v-model.number="amountDrafts[purchase.id]"
                          type="number"
                          min="0"
                          step="0.01"
                          class="w-24 rounded-lg border border-slate-200 px-2 py-1 text-xs text-right text-slate-900 focus:ring-2 focus:ring-violet-500 outline-none"
                          :aria-label="`Amount for ${purchase.product.product_name}`"
                        />
                        <button
                          type="button"
                          title="Update amount"
                          class="h-7 w-7 rounded-lg bg-violet-50 text-violet-600 hover:bg-violet-100 flex items-center justify-center text-xs font-bold transition-colors"
                          @click="updateAmount(purchase)"
                        >
                          ✓
                        </button>
                      </div>
                      <span v-else class="text-sm font-bold text-emerald-700">₹{{ formatNumber(purchase.amount) }}</span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-xs text-slate-500">
                      {{ formatPurchaseDate(purchase.created_at) }}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-center">
                      <button
                        type="button"
                        @click="togglePaid(purchase)"
                        :class="[
                          'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer',
                          purchase.paid ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200' : 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                        ]"
                      >
                        <span class="w-1.5 h-1.5 rounded-full" :class="purchase.paid ? 'bg-emerald-500' : 'bg-amber-500'"></span>
                        {{ purchase.paid ? 'Paid' : 'Unpaid' }}
                      </button>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-right">
                      <button
                        type="button"
                        @click="deletePurchase(purchase)"
                        class="opacity-0 group-hover:opacity-100 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 text-xs font-semibold hover:bg-rose-100 transition-all"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                </template>
              </template>

              <tr v-if="store.purchases.length === 0">
                <td colspan="9" class="px-6 py-12 text-center text-slate-400">
                  <div class="text-3xl mb-1.5">🧾</div>
                  <p class="font-medium text-slate-600 text-sm">No purchased products found for this customer</p>
                  <p class="text-xs text-slate-400 mt-0.5">Purchases recorded above will appear here.</p>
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
    toast.success('Purchase saved successfully')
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
