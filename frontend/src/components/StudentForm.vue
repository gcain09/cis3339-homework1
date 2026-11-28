<script setup>
import { reactive, ref } from 'vue';
import { validateStudent, hasErrors } from '@/utils/validation';

const props = defineProps({
  saving: { type: Boolean, default: false },
});

const emit = defineEmits(['submit']);

const form = reactive({ name: '', studentId: '', phone: '', zip: '' });
const errors = ref({});

function onSubmit() {
  errors.value = validateStudent(form);
  if (hasErrors(errors.value)) return;
  emit('submit', {
    name: form.name.trim(),
    studentId: form.studentId.trim(),
    phone: form.phone.trim(),
    zip: form.zip.trim(),
  });
}
</script>

<template>
  <form class="card form-grid" novalidate @submit.prevent="onSubmit">
    <h2>Add a Student</h2>

    <div class="field">
      <label for="student-name">Name</label>
      <input
        id="student-name"
        v-model="form.name"
        type="text"
        autocomplete="off"
        :aria-invalid="Boolean(errors.name)"
        aria-describedby="student-name-error"
      />
      <p v-if="errors.name" id="student-name-error" class="field-error">{{ errors.name }}</p>
    </div>

    <div class="field">
      <label for="student-id">Student ID</label>
      <input
        id="student-id"
        v-model="form.studentId"
        type="text"
        inputmode="numeric"
        autocomplete="off"
        :aria-invalid="Boolean(errors.studentId)"
        aria-describedby="student-id-error"
      />
      <p v-if="errors.studentId" id="student-id-error" class="field-error">{{ errors.studentId }}</p>
    </div>

    <div class="field">
      <label for="student-phone">Phone</label>
      <input
        id="student-phone"
        v-model="form.phone"
        type="tel"
        autocomplete="off"
        placeholder="555-123-4567"
        :aria-invalid="Boolean(errors.phone)"
        aria-describedby="student-phone-error"
      />
      <p v-if="errors.phone" id="student-phone-error" class="field-error">{{ errors.phone }}</p>
    </div>

    <div class="field">
      <label for="student-zip">ZIP code</label>
      <input
        id="student-zip"
        v-model="form.zip"
        type="text"
        inputmode="numeric"
        autocomplete="off"
        placeholder="77001"
        :aria-invalid="Boolean(errors.zip)"
        aria-describedby="student-zip-error"
      />
      <p v-if="errors.zip" id="student-zip-error" class="field-error">{{ errors.zip }}</p>
    </div>

    <div class="form-actions">
      <button type="submit" class="btn btn-primary" :disabled="props.saving">
        {{ props.saving ? 'Saving…' : 'Add Student' }}
      </button>
    </div>
  </form>
</template>
