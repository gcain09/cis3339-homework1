import { defineStore } from 'pinia';
import { ref } from 'vue';
import { api } from '@/utils/api';

export const useEnrollmentStore = defineStore('enrollments', () => {
  // Enrollments for the course currently selected in the roster view.
  const roster = ref([]);
  const loading = ref(false);

  async function fetchRoster(courseId) {
    if (!courseId) {
      roster.value = [];
      return roster.value;
    }
    loading.value = true;
    try {
      roster.value = await api.getEnrollments(courseId);
    } finally {
      loading.value = false;
    }
    return roster.value;
  }

  async function enroll(studentId, courseId) {
    return api.createEnrollment(studentId, courseId);
  }

  return { roster, loading, fetchRoster, enroll };
});
