<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">Products</h1>
        <p class="text-sm text-slate-500 mt-0.5">Manage your product catalogue, stock levels, and pricing</p>
      </div>
      <div class="flex items-center gap-3">
        <router-link
          to="/purchase-products"
          class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-50 text-violet-700 text-sm font-semibold hover:bg-violet-100 transition-colors"
        >
          <span>🛒</span> Go to Purchases
        </router-link>
      </div>
    </div>

    <!-- Quick Stats Bar -->
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
      <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 flex items-center gap-3.5">
        <div class="w-10 h-10 rounded-xl bg-violet-100 text-violet-600 flex items-center justify-center text-lg font-bold">
          📦
        </div>
        <div>
          <p class="text-xs font-semibold text-slate-500 uppercase tracking-wide">Total Products</p>
          <p class="text-xl font-bold text-slate-900">{{ store.products.length }}</p>
        </div>
      </div>
      <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 flex items-center gap-3.5">
        <div class="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center text-lg font-bold">
          ✅
        </div>
        <div>
          <p class="text-xs font-semibold text-slate-500 uppercase tracking-wide">Active</p>
          <p class="text-xl font-bold text-emerald-600">{{ activeProductsCount }}</p>
        </div>
      </div>
      <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 flex items-center gap-3.5">
        <div class="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center text-lg font-bold">
          📊
        </div>
        <div>
          <p class="text-xs font-semibold text-slate-500 uppercase tracking-wide">In Stock</p>
          <p class="text-xl font-bold text-slate-900">{{ inStockCount }}</p>
        </div>
      </div>
      <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 flex items-center gap-3.5">
        <div class="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center text-lg font-bold">
          ⚠️
        </div>
        <div>
          <p class="text-xs font-semibold text-slate-500 uppercase tracking-wide">Out of Stock</p>
          <p class="text-xl font-bold text-rose-600">{{ outOfStockCount }}</p>
        </div>
      </div>
    </div>

    <!-- Add / Edit Form -->
    <div class="bg-white rounded-2xl shadow-sm border border-slate-100">
      <div class="px-6 py-5 border-b border-slate-100 flex items-center gap-3">
        <div
          class="w-8 h-8 rounded-lg flex items-center justify-center text-sm"
          :class="editing ? 'bg-amber-100 text-amber-600' : 'bg-violet-100 text-violet-600'"
        >
          <span>{{ editing ? '✏️' : '➕' }}</span>
        </div>
        <div>
          <h3 class="text-base font-semibold text-slate-900">
            {{ editing ? 'Edit Product' : 'Add New Product' }}
          </h3>
          <p class="text-xs text-slate-400 mt-0.5">Enter product specifications, inventory, and unit pricing</p>
        </div>
      </div>

      <form class="p-6" @submit.prevent="saveProduct">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide" for="product-name">
              Product Name *
            </label>
            <input
              id="product-name"
              v-model.trim="form.product_name"
              required
              maxlength="150"
              class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition"
              placeholder="e.g. Fresh Milk, Cattle Feed"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide" for="product-description">
              Description
            </label>
            <input
              id="product-description"
              v-model.trim="form.description"
              class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition"
              placeholder="Brief details or grade"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide" for="product-size">
              Size / Unit
            </label>
            <input
              id="product-size"
              v-model.trim="form.size"
              maxlength="50"
              class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition"
              placeholder="e.g. 500 ml, 1 L, 25 kg"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide" for="product-quantity">
              Quantity / Stock
            </label>
            <input
              id="product-quantity"
              v-model.number="form.quantity"
              type="number"
              min="0"
              step="0.01"
              class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition"
              placeholder="0.00"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide" for="product-price">
              Price (₹) *
            </label>
            <div class="relative">
              <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-medium text-sm">₹</span>
              <input
                id="product-price"
                v-model.number="form.price"
                type="number"
                min="0"
                step="0.01"
                required
                class="w-full pl-8 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition"
                placeholder="0.00"
              />
            </div>
          </div>

          <div class="flex items-center pt-2 sm:pt-6">
            <label class="flex items-center gap-3 cursor-pointer group select-none">
              <div class="relative">
                <input
                  v-model="form.active"
                  type="checkbox"
                  class="sr-only peer"
                />
                <div class="w-10 h-6 bg-slate-200 peer-checked:bg-violet-600 rounded-full transition-colors"></div>
                <div class="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform peer-checked:translate-x-4"></div>
              </div>
              <div>
                <span class="text-sm font-semibold text-slate-700 group-hover:text-slate-900 transition-colors">Active Product</span>
                <p class="text-xs text-slate-400">Available for purchase selection</p>
              </div>
            </label>
          </div>
        </div>

        <div class="mt-6 flex items-center justify-between gap-3 pt-5 border-t border-slate-100">
          <button
            type="button"
            @click="resetForm"
            class="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all"
          >
            {{ editing ? 'Cancel' : 'Clear' }}
          </button>
          <button
            type="submit"
            :disabled="!form.product_name || saving"
            class="px-6 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm shadow-violet-500/20"
          >
            {{ saving ? 'Saving...' : editing ? 'Update Product' : 'Add Product' }}
          </button>
        </div>
      </form>
    </div>

    <!-- Product Catalogue List Section -->
    <div class="space-y-4">
      <div class="bg-white rounded-2xl shadow-sm border border-slate-100 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 class="text-base font-semibold text-slate-900">Product Catalogue</h2>
          <p class="text-xs text-slate-500 mt-0.5">{{ filteredProducts.length }} product{{ filteredProducts.length === 1 ? '' : 's' }} available</p>
        </div>
        <div class="relative w-full sm:w-72">
          <svg xmlns="http://www.w3.org/2000/svg" class="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            v-model.trim="productSearch"
            type="search"
            placeholder="Search products..."
            class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition"
          />
        </div>
      </div>

      <!-- Products Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        <article
          v-for="product in filteredProducts"
          :key="product.id"
          class="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 flex flex-col justify-between hover:shadow-md transition-shadow group"
        >
          <div>
            <div class="flex items-start justify-between gap-3">
              <div>
                <h3 class="text-base font-bold text-slate-900 break-words group-hover:text-violet-700 transition-colors">
                  {{ product.product_name }}
                </h3>
                <span v-if="product.size" class="inline-block mt-0.5 text-xs font-medium text-slate-400">
                  Unit: {{ product.size }}
                </span>
              </div>
              <span
                :class="product.active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'"
                class="shrink-0 inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold"
              >
                <span
                  class="w-1.5 h-1.5 rounded-full mr-1.5"
                  :class="product.active ? 'bg-emerald-500' : 'bg-slate-400'"
                ></span>
                {{ product.active ? 'Active' : 'Inactive' }}
              </span>
            </div>

            <p class="mt-2.5 text-xs text-slate-500 min-h-8 line-clamp-2">
              {{ product.description || 'No description provided.' }}
            </p>

            <!-- Metrics Chips -->
            <div class="mt-4 grid grid-cols-3 gap-2 py-3 px-3.5 bg-slate-50 rounded-xl border border-slate-100">
              <div>
                <span class="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Stock</span>
                <span
                  class="mt-0.5 text-sm font-bold block"
                  :class="Number(product.quantity) > 0 ? 'text-slate-900' : 'text-rose-600'"
                >
                  {{ formatNumber(product.quantity) }}
                </span>
              </div>
              <div>
                <span class="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Size</span>
                <span class="mt-0.5 text-sm font-semibold text-slate-700 block truncate">
                  {{ product.size || '—' }}
                </span>
              </div>
              <div>
                <span class="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Price</span>
                <span class="mt-0.5 text-sm font-bold text-violet-700 block">
                  ₹{{ formatNumber(product.price) }}
                </span>
              </div>
            </div>
          </div>

          <!-- Actions Bar -->
          <div class="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
            <router-link
              :to="{ name: 'ProductDetails', params: { id: product.id } }"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 transition-colors"
            >
              <span>📊</span> Details
            </router-link>
            <div class="flex items-center gap-1.5">
              <button
                type="button"
                @click="editProduct(product)"
                class="px-3 py-1.5 rounded-lg bg-violet-50 text-violet-600 text-xs font-semibold hover:bg-violet-100 transition-colors"
              >
                Edit
              </button>
              <button
                type="button"
                @click="removeProduct(product)"
                class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-xs font-semibold hover:bg-rose-100 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </article>

        <!-- Empty State -->
        <div
          v-if="filteredProducts.length === 0"
          class="md:col-span-2 xl:col-span-3 bg-white rounded-2xl shadow-sm border border-slate-100 p-16 text-center"
        >
          <div class="text-4xl mb-3">🔍</div>
          <p class="text-slate-700 font-semibold">No products found</p>
          <p class="text-slate-400 text-sm mt-1">
            {{ productSearch ? 'Try a different search keyword.' : 'Add your first product using the form above.' }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useToast } from 'vue-toastification'
import { useMilkStore } from '../stores/milkStore'

const store = useMilkStore()
const toast = useToast()
const editing = ref(false)
const saving = ref(false)
const productSearch = ref('')

const defaultForm = () => ({
  product_name: '',
  description: '',
  quantity: 0,
  size: '',
  price: 0,
  active: true
})
const form = ref(defaultForm())

const filteredProducts = computed(() => {
  const search = productSearch.value.toLowerCase()
  if (!search) return store.products
  return store.products.filter(product => [product.product_name, product.description, product.size]
    .filter(Boolean)
    .some(value => value.toLowerCase().includes(search)))
})

const activeProductsCount = computed(() => store.products.filter(p => p.active).length)
const inStockCount = computed(() => store.products.filter(p => Number(p.quantity) > 0).length)
const outOfStockCount = computed(() => store.products.filter(p => Number(p.quantity) <= 0).length)

const formatNumber = value => Number(value || 0).toFixed(2)

const resetForm = () => {
  form.value = defaultForm()
  editing.value = false
}

const editProduct = product => {
  form.value = { ...product }
  editing.value = true
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const saveProduct = async () => {
  saving.value = true
  try {
    if (editing.value) {
      await store.updateProduct(form.value.id, form.value)
      toast.success('Product updated successfully')
    } else {
      await store.createProduct(form.value)
      toast.success('Product added successfully')
    }
    resetForm()
  } catch (err) {
    toast.error(err.response?.data?.detail || 'Unable to save product')
  } finally {
    saving.value = false
  }
}

const removeProduct = async product => {
  if (!window.confirm(`Delete ${product.product_name}?`)) return
  try {
    await store.deleteProduct(product.id)
    toast.success('Product deleted')
    if (form.value.id === product.id) resetForm()
  } catch (err) {
    toast.error(err.response?.data?.detail || 'Unable to delete product')
  }
}

onMounted(() => store.fetchProducts())
</script>
