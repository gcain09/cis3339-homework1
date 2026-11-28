<script setup>
import { computed, onMounted, ref } from 'vue';
import { useStudentStore } from '@/stores/students';
import { useNotificationStore } from '@/stores/notifications';
import StudentForm from '@/components/StudentForm.vue';
import StudentTable from '@/components/StudentTable.vue';

const studentStore = useStudentStore();
const notifications = useNotificationStore();

const searchTerm = ref('');
const lastSearch = ref('');
const saving = ref(false);
const deletingId = ref(null);
const formKey = ref(0); // changing the key resets the add form after a successful save

const emptyMessage = computed(() => {
  if (studentStore.loading) return 'Loading students…';
  if (lastSearch.value) return `No students match "${lastSearch.value}".`;
  return 'No students yet. Add one using the form.';
});

async function loadStudents(search = '') {
  try {
    await studentStore.fetchStudents(search);
    lastSearch.value = search;
  } catch (error) {
    notifications.show(error.message, 'error');
  }
}

function onSearch() {
  loadStudents(searchTerm.value.trim());
}

function onClearSearch() {
  searchTerm.value = '';
  loadStudents();
}

async function onAdd(student) {
  saving.value = true;
  try {
    await studentStore.addStudent(student);
    notifications.show(`Student ${student.name} was added.`);
    formKey.value += 1;
  } catch (error) {
    notifications.show(error.message, 'error');
  } finally {
    saving.value = false;
  }
}

async function onDelete(student) {
  if (!window.confirm(`Delete student ${student.name}? Their enrollments will also be removed.`)) {
    return;
  }
  deletingId.value = student._id;
  try {
    await studentStore.removeStudent(student._id);
    notifications.show(`Student ${student.name} was deleted.`);
  } catch (error) {
    notifications.show(error.message, 'error');
  } finally {
    deletingId.value = null;
  }
}

onMounted(() => loadStudents());
</script>

<template>
  <section aria-labelledby="students-heading">
    <h1 id="students-heading">Students</h1>

    <div class="card">
      <form class="search-form" role="search" @submit.prevent="onSearch">
        <div class="field">
          <label for="search-term">Search by name or student ID</label>
          <input id="search-term" v-model="searchTerm" type="search" autocomplete="off" />
        </div>
        <div class="form-actions">
          <button type="submit" class="btn btn-primary">Search</button>
          <button type="button" class="btn btn-secondary" @click="onClearSearch">Show all</button>
        </div>
      </form>
    </div>

    <h2 class="section-title">Results</h2>
    <p v-if="studentStore.loading" class="muted" role="status">Loading…</p>
    <StudentTable
      :students="studentStore.students"
      :deleting-id="deletingId"
      :empty-message="emptyMessage"
      @delete="onDelete"
    />

    <div class="layout-sidebar">
      <StudentForm :key="formKey" :saving="saving" @submit="onAdd" />
    </div>
  </section>
</template>
