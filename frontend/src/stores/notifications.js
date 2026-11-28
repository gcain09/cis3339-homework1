import { defineStore } from 'pinia';
import { ref } from 'vue';

// Shared feedback channel: any view can show a success or error message.
export const useNotificationStore = defineStore('notifications', () => {
  const message = ref('');
  const type = ref('success');
  let timer = null;

  function show(text, kind = 'success') {
    message.value = text;
    type.value = kind;
    clearTimeout(timer);
    timer = setTimeout(clear, kind === 'error' ? 8000 : 4000);
  }

  function clear() {
    message.value = '';
  }

  return { message, type, show, clear };
});
