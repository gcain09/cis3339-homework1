// Thin HTTP client for the Express REST API. All requests go through /api,
// which Vite proxies in development and Express serves in production.

const BASE_URL = '/api';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request(method, path, body) {
  const options = { method, headers: { Accept: 'application/json' } };
  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, options);
  } catch {
    throw new ApiError('Cannot reach the server. Check that the backend is running.', 0);
  }

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const message = data?.error || `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status);
  }
  return data;
}

export const api = {
  // Students
  getStudents: (search = '') =>
    request('GET', `/students${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  createStudent: (student) => request('POST', '/students', student),
  deleteStudent: (id) => request('DELETE', `/students/${id}`),

  // Courses
  getCourses: () => request('GET', '/courses'),
  createCourse: (course) => request('POST', '/courses', course),
  deleteCourse: (id) => request('DELETE', `/courses/${id}`),

  // Enrollments
  getEnrollments: (courseId) =>
    request('GET', `/enrollments${courseId ? `?course=${encodeURIComponent(courseId)}` : ''}`),
  createEnrollment: (student, course) => request('POST', '/enrollments', { student, course }),
};
