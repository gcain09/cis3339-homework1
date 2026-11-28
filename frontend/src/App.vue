<script setup>
import AppNavigation from '@/components/AppNavigation.vue';
import AlertBanner from '@/components/AlertBanner.vue';
</script>

<template>
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="header-inner">
      <p class="brand">Student Management System</p>
      <AppNavigation />
    </div>
  </header>
  <main id="main" class="container" tabindex="-1">
    <AlertBanner />
    <RouterView />
  </main>
</template>
