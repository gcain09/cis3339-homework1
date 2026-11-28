<script setup>
import { useNotificationStore } from '@/stores/notifications';

const notifications = useNotificationStore();
</script>

<template>
  <div
    v-if="notifications.message"
    class="alert"
    :class="notifications.type === 'error' ? 'alert-error' : 'alert-success'"
    role="status"
    aria-live="polite"
  >
    <span>{{ notifications.message }}</span>
    <button type="button" class="alert-dismiss" aria-label="Dismiss message" @click="notifications.clear()">
      &times;
    </button>
  </div>
</template>
