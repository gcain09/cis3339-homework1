<script setup>
import { reactive, ref } from 'vue';
import { validateCourse, hasErrors } from '@/utils/validation';

const props = defineProps({
  saving: { type: Boolean, default: false },
});

const emit = defineEmits(['submit']);

const form = reactive({ courseId: '', name: '' });
const errors = ref({});

function onSubmit() {
  errors.value = validateCourse(form);
  if (hasErrors(errors.value)) return;
  emit('submit', { courseId: form.courseId.trim(), name: form.name.trim() });
}
</script>

<template>
  <form class="card form-grid" novalidate @submit.prevent="onSubmit">
    <h2>Add a Course</h2>

    <div class="field">
      <label for="course-id">Course ID</label>
      <input
        id="course-id"
        v-model="form.courseId"
        type="text"
        autocomplete="off"
        placeholder="CIS 3339"
        :aria-invalid="Boolean(errors.courseId)"
        aria-describedby="course-id-error"
      />
      <p v-if="errors.courseId" id="course-id-error" class="field-error">{{ errors.courseId }}</p>
    </div>

    <div class="field">
      <label for="course-name">Course name</label>
      <input
        id="course-name"
        v-model="form.name"
        type="text"
        autocomplete="off"
        placeholder="Enterprise Applications Development"
        :aria-invalid="Boolean(errors.name)"
        aria-describedby="course-name-error"
      />
      <p v-if="errors.name" id="course-name-error" class="field-error">{{ errors.name }}</p>
    </div>

    <div class="form-actions">
      <button type="submit" class="btn btn-primary" :disabled="props.saving">
        {{ props.saving ? 'Saving…' : 'Add Course' }}
      </button>
    </div>
  </form>
</template>
