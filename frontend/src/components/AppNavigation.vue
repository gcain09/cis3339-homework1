<script setup>
const links = [
  { to: '/students', label: 'Students' },
  { to: '/courses', label: 'Courses' },
  { to: '/enrollments', label: 'Enrollments' },
];
</script>

<template>
  <nav class="main-nav" aria-label="Main navigation">
    <ul>
      <li v-for="link in links" :key="link.to">
        <RouterLink :to="link.to" active-class="active">{{ link.label }}</RouterLink>
      </li>
    </ul>
  </nav>
</template>
