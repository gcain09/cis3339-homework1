<script setup>
import { onMounted, ref } from 'vue';
import { useCourseStore } from '@/stores/courses';
import { useNotificationStore } from '@/stores/notifications';
import CourseForm from '@/components/CourseForm.vue';
import CourseTable from '@/components/CourseTable.vue';

const courseStore = useCourseStore();
const notifications = useNotificationStore();

const saving = ref(false);
const deletingId = ref(null);
const formKey = ref(0);

async function loadCourses() {
  try {
    await courseStore.fetchCourses();
  } catch (error) {
    notifications.show(error.message, 'error');
  }
}

async function onAdd(course) {
  saving.value = true;
  try {
    await courseStore.addCourse(course);
    notifications.show(`Course ${course.courseId} was added.`);
    formKey.value += 1;
  } catch (error) {
    notifications.show(error.message, 'error');
  } finally {
    saving.value = false;
  }
}

async function onDelete(course) {
  if (!window.confirm(`Delete course ${course.courseId}? Its enrollments will also be removed.`)) {
    return;
  }
  deletingId.value = course._id;
  try {
    await courseStore.removeCourse(course._id);
    notifications.show(`Course ${course.courseId} was deleted.`);
  } catch (error) {
    notifications.show(error.message, 'error');
  } finally {
    deletingId.value = null;
  }
}

onMounted(loadCourses);
</script>

<template>
  <section aria-labelledby="courses-heading">
    <h1 id="courses-heading">Courses</h1>

    <p v-if="courseStore.loading" class="muted" role="status">Loading courses…</p>
    <CourseTable :courses="courseStore.courses" :deleting-id="deletingId" @delete="onDelete" />

    <div class="layout-sidebar">
      <CourseForm :key="formKey" :saving="saving" @submit="onAdd" />
    </div>
  </section>
</template>
