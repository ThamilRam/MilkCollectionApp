<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div>
      <h1 class="text-2xl font-bold text-slate-900">Customer Master</h1>
      <p class="text-sm text-slate-500 mt-0.5">Manage your milk collection customers</p>
    </div>

    <!-- Add / Edit Form -->
    <div class="bg-white rounded-2xl shadow-sm border border-slate-100">
      <div class="px-6 py-5 border-b border-slate-100 flex items-center gap-3">
        <div class="w-8 h-8 rounded-lg flex items-center justify-center"
          :class="editing ? 'bg-amber-100 text-amber-600' : 'bg-violet-100 text-violet-600'">
          <span class="text-sm">{{ editing ? '✏️' : '➕' }}</span>
        </div>
        <h3 class="text-base font-semibold text-slate-900">
          {{ editing ? 'Edit Customer' : 'Add New Customer' }}
        </h3>
      </div>
      <div class="p-6">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Customer ID *</label>
            <input
              v-model="form.customer_id"
              :disabled="editing"
              class="w-full rounded-xl border-slate-200 border px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition disabled:bg-slate-50 disabled:text-slate-400"
              placeholder="e.g. C003"
            />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Full Name *</label>
            <input
              v-model="form.name"
              class="w-full rounded-xl border-slate-200 border px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition"
              placeholder="Customer's full name"
            />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Milk No</label>
            <input
              v-model="form.milk_no"
              class="w-full rounded-xl border-slate-200 border px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition"
              placeholder="M001"
            />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Phone</label>
            <input
              v-model="form.phone"
              class="w-full rounded-xl border-slate-200 border px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition"
              placeholder="+91 9876543210"
            />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Village</label>
            <input
              v-model="form.village"
              class="w-full rounded-xl border-slate-200 border px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition"
              placeholder="Village name"
            />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Opening Balance (₹)</label>
            <input
              type="number"
              v-model.number="form.opening_balance"
              class="w-full rounded-xl border-slate-200 border px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition"
            />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Status</label>
            <select
              v-model="form.status"
              class="w-full rounded-xl border-slate-200 border px-3.5 py-2.5 text-sm text-slate-900 focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition bg-white"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Start Date</label>
            <input
              type="date"
              v-model="form.start_date"
              class="w-full rounded-xl border-slate-200 border px-3.5 py-2.5 text-sm text-slate-900 focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition"
            />
          </div>
          <div class="flex items-center">
            <label class="flex items-center gap-3 cursor-pointer group">
              <div class="relative">
                <input
                  v-model="form.isMilkcustomer"
                  type="checkbox"
                  class="sr-only peer"
                />
                <div class="w-10 h-6 bg-slate-200 peer-checked:bg-violet-600 rounded-full transition-colors"></div>
                <div class="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform peer-checked:translate-x-4"></div>
              </div>
              <span class="text-sm font-medium text-slate-700 group-hover:text-slate-900 transition-colors">Milk Customer</span>
            </label>
          </div>
        </div>

        <div class="mt-6 flex items-center justify-between gap-3 pt-5 border-t border-slate-100">
          <button
            @click="resetForm"
            class="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all"
          >
            {{ editing ? 'Cancel' : 'Clear' }}
          </button>
          <button
            @click="saveCustomer"
            :disabled="!form.customer_id || !form.name"
            class="px-6 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm shadow-violet-500/20"
          >
            {{ editing ? 'Update Customer' : 'Save Customer' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Customer List -->
    <div class="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div class="px-6 py-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 class="text-base font-semibold text-slate-900">Customer List</h3>
          <p class="text-sm text-slate-500 mt-0.5">{{ filteredCustomerCount }} customer{{ filteredCustomerCount === 1 ? '' : 's' }} found</p>
        </div>
        <div class="relative">
          <svg xmlns="http://www.w3.org/2000/svg" class="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            v-model.trim="customerSearch"
            type="search"
            placeholder="Search customers..."
            class="pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition w-full sm:w-64"
          />
        </div>
      </div>
      <div class="overflow-x-auto" :class="store.customers.length > 20 ? 'max-h-[520px] overflow-y-auto' : ''">
        <table class="min-w-full">
          <thead class="bg-slate-50/80 sticky top-0 z-10">
            <tr>
              <th class="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">ID</th>
              <th class="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Name</th>
              <th class="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Milk No</th>
              <th class="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Phone</th>
              <th class="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Village</th>
              <th class="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Balance</th>
              <th class="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
              <th class="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Type</th>
              <th class="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <template v-for="group in filteredCustomerGroups" :key="group.label">
              <tr class="bg-gradient-to-r from-violet-50 to-indigo-50">
                <th colspan="9" class="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider text-violet-700">
                  {{ group.label }} <span class="font-normal text-violet-500">({{ group.customers.length }})</span>
                </th>
              </tr>
              <tr v-for="c in group.customers" :key="c.id" class="hover:bg-slate-50/70 transition-colors group">
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="inline-flex items-center px-2.5 py-1 rounded-lg bg-violet-100 text-violet-700 text-xs font-bold">{{ c.customer_id }}</span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-semibold text-slate-900">{{ c.name }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{{ c.milk_no || '—' }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{{ c.phone || '—' }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{{ c.village || '—' }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-900 text-right font-semibold">₹{{ Number(c.opening_balance).toFixed(2) }}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span :class="['inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold', c.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700']">
                    <span class="w-1.5 h-1.5 rounded-full mr-1.5" :class="c.status === 'Active' ? 'bg-emerald-500' : 'bg-red-500'"></span>
                    {{ c.status }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm">
                  <span :class="c.isMilkcustomer !== false ? 'text-emerald-600 font-medium' : 'text-slate-400'">
                    {{ c.isMilkcustomer !== false ? '🥛 Milk' : 'Other' }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-right text-sm">
                  <div class="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      @click="editCustomer(c)"
                      class="px-3 py-1.5 rounded-lg bg-violet-50 text-violet-600 text-xs font-medium hover:bg-violet-100 transition-colors"
                    >
                      Edit
                    </button>
                    <router-link
                      :to="`/portal/${c.customer_id}`"
                      class="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-xs font-medium hover:bg-slate-200 transition-colors"
                    >
                      Portal
                    </router-link>
                  </div>
                </td>
              </tr>
            </template>
            <tr v-if="filteredCustomerCount === 0">
              <td colspan="9" class="px-6 py-16 text-center">
                <div class="text-4xl mb-3">🔍</div>
                <p class="text-slate-500 font-medium">No customers found</p>
                <p class="text-slate-400 text-sm mt-1">Try a different search term or add a new customer</p>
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

const store = useMilkStore()
const toast = useToast()
const editing = ref(false)
const customerSearch = ref('')

const defaultForm = {
  customer_id: '',
  name: '',
  milk_no: '',
  phone: '',
  village: '',
  opening_balance: 0,
  status: 'Active',
  start_date: new Date().toISOString().split('T')[0],
  isMilkcustomer: true
}

const form = ref({ ...defaultForm })
const customerGroups = computed(() => [
  {
    label: 'Milk Customers',
    customers: store.customers.filter(customer => customer.isMilkcustomer !== false)
  },
  {
    label: 'Other Customers',
    customers: store.customers.filter(customer => customer.isMilkcustomer === false)
  }
].filter(group => group.customers.length > 0))

const filteredCustomerGroups = computed(() => {
  const search = customerSearch.value.toLowerCase()
  if (!search) return customerGroups.value
  return customerGroups.value.map(group => ({
    ...group,
    customers: group.customers.filter(customer => [
      customer.customer_id,
      customer.name,
      customer.milk_no,
      customer.phone,
      customer.village
    ].filter(Boolean).some(value => value.toLowerCase().includes(search)))
  })).filter(group => group.customers.length > 0)
})

const filteredCustomerCount = computed(() => filteredCustomerGroups.value.reduce((count, group) => count + group.customers.length, 0))

const saveCustomer = async () => {
  try {
    if (editing.value) {
      await store.updateCustomer(form.value.customer_id, form.value)
      toast.success('Customer updated successfully')
    } else {
      await store.createCustomer(form.value)
      toast.success('Customer created successfully')
    }
    resetForm()
  } catch (err) {
    toast.error(err.response?.data?.detail || 'Operation failed')
  }
}

const editCustomer = (customer) => {
  form.value = {
    ...customer,
    start_date: customer.start_date || new Date().toISOString().split('T')[0]
  }
  editing.value = true
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const resetForm = () => {
  form.value = { ...defaultForm }
  editing.value = false
}

onMounted(() => {
  store.fetchCustomers()
})
</script>