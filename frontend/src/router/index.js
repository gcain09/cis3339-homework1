import { createRouter, createWebHistory } from 'vue-router';
import StudentsView from '@/views/StudentsView.vue';
import CoursesView from '@/views/CoursesView.vue';
import EnrollmentsView from '@/views/EnrollmentsView.vue';

const routes = [
  { path: '/', redirect: { name: 'students' } },
  { path: '/students', name: 'students', component: StudentsView, meta: { title: 'Students' } },
  { path: '/courses', name: 'courses', component: CoursesView, meta: { title: 'Courses' } },
  { path: '/enrollments', name: 'enrollments', component: EnrollmentsView, meta: { title: 'Enrollments' } },
  { path: '/:pathMatch(.*)*', redirect: { name: 'students' } },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
});

router.afterEach((to) => {
  const section = to.meta.title ? ` | ${to.meta.title}` : '';
  document.title = `Student Management${section}`;
});

export default router;
