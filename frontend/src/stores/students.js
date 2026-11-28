import { defineStore } from 'pinia';
import { ref } from 'vue';
import { api } from '@/utils/api';

export const useStudentStore = defineStore('students', () => {
  const students = ref([]);
  const loading = ref(false);

  async function fetchStudents(search = '') {
    loading.value = true;
    try {
      students.value = await api.getStudents(search);
    } finally {
      loading.value = false;
    }
    return students.value;
  }

  async function addStudent(student) {
    const created = await api.createStudent(student);
    students.value = [...students.value, created].sort((a, b) => a.name.localeCompare(b.name));
    return created;
  }

  async function removeStudent(id) {
    const result = await api.deleteStudent(id);
    students.value = students.value.filter((s) => s._id !== id);
    return result;
  }

  return { students, loading, fetchStudents, addStudent, removeStudent };
});
