<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useStudentStore } from '@/stores/students';
import { useCourseStore } from '@/stores/courses';
import { useEnrollmentStore } from '@/stores/enrollments';
import { useNotificationStore } from '@/stores/notifications';

const studentStore = useStudentStore();
const courseStore = useCourseStore();
const enrollmentStore = useEnrollmentStore();
const notifications = useNotificationStore();

const selectedStudentId = ref('');
const selectedCourseId = ref('');
const rosterCourseId = ref('');
const enrolling = ref(false);
const loadingOptions = ref(false);

const hasOptions = computed(() => studentStore.students.length > 0 && courseStore.courses.length > 0);

const rosterCourse = computed(() => courseStore.courses.find((c) => c._id === rosterCourseId.value));

const rosterEmptyMessage = computed(() => {
  if (!rosterCourseId.value) return 'Select a course to see its students.';
  if (enrollmentStore.loading) return 'Loading roster…';
  return 'No students are enrolled in this course yet.';
});

async function loadOptions() {
  loadingOptions.value = true;
  try {
    await Promise.all([studentStore.fetchStudents(), courseStore.fetchCourses()]);
  } catch (error) {
    notifications.show(error.message, 'error');
  } finally {
    loadingOptions.value = false;
  }
}

async function onEnroll() {
  if (!selectedStudentId.value || !selectedCourseId.value) {
    notifications.show('Select both a student and a course before enrolling.', 'error');
    return;
  }
  enrolling.value = true;
  try {
    await enrollmentStore.enroll(selectedStudentId.value, selectedCourseId.value);
    const student = studentStore.students.find((s) => s._id === selectedStudentId.value);
    const course = courseStore.courses.find((c) => c._id === selectedCourseId.value);
    notifications.show(`${student?.name ?? 'Student'} was enrolled in ${course?.courseId ?? 'the course'}.`);
    // Keep the roster in sync if it is showing the course we just changed.
    if (rosterCourseId.value === selectedCourseId.value) {
      await enrollmentStore.fetchRoster(rosterCourseId.value);
    }
    selectedStudentId.value = '';
  } catch (error) {
    notifications.show(error.message, 'error');
  } finally {
    enrolling.value = false;
  }
}

async function loadRoster(courseId) {
  try {
    await enrollmentStore.fetchRoster(courseId);
  } catch (error) {
    notifications.show(error.message, 'error');
  }
}

watch(rosterCourseId, (courseId) => loadRoster(courseId));

onMounted(loadOptions);
</script>

<template>
  <section aria-labelledby="enrollments-heading">
    <h1 id="enrollments-heading">Enrollments</h1>

    <p v-if="loadingOptions" class="muted" role="status">Loading students and courses…</p>
    <p v-else-if="!hasOptions" class="muted">
      You need at least one student and one course before you can enroll anyone.
    </p>

    <div class="card">
      <form class="form-grid" novalidate @submit.prevent="onEnroll">
        <h2>Enroll a Student</h2>
        <div class="field">
          <label for="enroll-student">Student</label>
          <select id="enroll-student" v-model="selectedStudentId" :disabled="!hasOptions">
            <option value="" disabled>Choose a student…</option>
            <option v-for="student in studentStore.students" :key="student._id" :value="student._id">
              {{ student.name }} ({{ student.studentId }})
            </option>
          </select>
        </div>
        <div class="field">
          <label for="enroll-course">Course</label>
          <select id="enroll-course" v-model="selectedCourseId" :disabled="!hasOptions">
            <option value="" disabled>Choose a course…</option>
            <option v-for="course in courseStore.courses" :key="course._id" :value="course._id">
              {{ course.courseId }} – {{ course.name }}
            </option>
          </select>
        </div>
        <div class="form-actions">
          <button type="submit" class="btn btn-primary" :disabled="enrolling || !hasOptions">
            {{ enrolling ? 'Enrolling…' : 'Enroll' }}
          </button>
        </div>
      </form>
    </div>

    <h2 class="section-title">Course roster</h2>
    <div class="field roster-select">
      <label for="roster-course">Course</label>
      <select id="roster-course" v-model="rosterCourseId" :disabled="!courseStore.courses.length">
        <option value="">Choose a course…</option>
        <option v-for="course in courseStore.courses" :key="course._id" :value="course._id">
          {{ course.courseId }} – {{ course.name }}
        </option>
      </select>
    </div>

    <p v-if="rosterCourse" class="muted">
      Students enrolled in {{ rosterCourse.courseId }}: {{ enrollmentStore.roster.length }}
    </p>

    <div class="table-wrap">
      <table>
        <caption class="sr-only">Students enrolled in the selected course</caption>
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Student ID</th>
            <th scope="col">Phone</th>
            <th scope="col">ZIP</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="enrollment in enrollmentStore.roster" :key="enrollment._id">
            <td>{{ enrollment.student?.name }}</td>
            <td>{{ enrollment.student?.studentId }}</td>
            <td>{{ enrollment.student?.phone }}</td>
            <td>{{ enrollment.student?.zip }}</td>
          </tr>
          <tr v-if="enrollmentStore.roster.length === 0">
            <td colspan="4" class="empty-state">{{ rosterEmptyMessage }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
