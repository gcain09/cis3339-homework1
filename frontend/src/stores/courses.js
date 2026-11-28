import { defineStore } from 'pinia';
import { ref } from 'vue';
import { api } from '@/utils/api';

export const useCourseStore = defineStore('courses', () => {
  const courses = ref([]);
  const loading = ref(false);

  async function fetchCourses() {
    loading.value = true;
    try {
      courses.value = await api.getCourses();
    } finally {
      loading.value = false;
    }
    return courses.value;
  }

  async function addCourse(course) {
    const created = await api.createCourse(course);
    courses.value = [...courses.value, created].sort((a, b) => a.courseId.localeCompare(b.courseId));
    return created;
  }

  async function removeCourse(id) {
    const result = await api.deleteCourse(id);
    courses.value = courses.value.filter((c) => c._id !== id);
    return result;
  }

  return { courses, loading, fetchCourses, addCourse, removeCourse };
});
