<template>
  <router-view />
</template>

<script setup>
import { onMounted } from 'vue'
import { useAuthStore } from './stores/auth'

onMounted(async () => {
  await useAuthStore().init()
})
</script>