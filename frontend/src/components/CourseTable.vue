<script setup>
defineProps({
  courses: { type: Array, required: true },
  deletingId: { type: String, default: null },
});

const emit = defineEmits(['delete']);
</script>

<template>
  <div class="table-wrap">
    <table>
      <caption class="sr-only">Courses</caption>
      <thead>
        <tr>
          <th scope="col">Course ID</th>
          <th scope="col">Course name</th>
          <th scope="col"><span class="sr-only">Actions</span></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="course in courses" :key="course._id">
          <td>{{ course.courseId }}</td>
          <td>{{ course.name }}</td>
          <td class="actions">
            <button
              type="button"
              class="btn btn-danger"
              :disabled="deletingId === course._id"
              :aria-label="`Delete course ${course.courseId}`"
              @click="emit('delete', course)"
            >
              {{ deletingId === course._id ? 'Deleting…' : 'Delete' }}
            </button>
          </td>
        </tr>
        <tr v-if="courses.length === 0">
          <td colspan="3" class="empty-state">No courses yet. Add one to get started.</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
