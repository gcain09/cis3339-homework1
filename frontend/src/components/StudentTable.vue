<script setup>
defineProps({
  students: { type: Array, required: true },
  deletingId: { type: String, default: null },
  emptyMessage: { type: String, default: 'No students to display.' },
});

const emit = defineEmits(['delete']);
</script>

<template>
  <div class="table-wrap">
    <table>
      <caption class="sr-only">Students</caption>
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">Student ID</th>
          <th scope="col">Phone</th>
          <th scope="col">ZIP</th>
          <th scope="col"><span class="sr-only">Actions</span></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="student in students" :key="student._id">
          <td>{{ student.name }}</td>
          <td>{{ student.studentId }}</td>
          <td>{{ student.phone }}</td>
          <td>{{ student.zip }}</td>
          <td class="actions">
            <button
              type="button"
              class="btn btn-danger"
              :disabled="deletingId === student._id"
              :aria-label="`Delete ${student.name}`"
              @click="emit('delete', student)"
            >
              {{ deletingId === student._id ? 'Deleting…' : 'Delete' }}
            </button>
          </td>
        </tr>
        <tr v-if="students.length === 0">
          <td colspan="5" class="empty-state">{{ emptyMessage }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
