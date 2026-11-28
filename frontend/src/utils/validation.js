// Client-side validation rules. The server repeats these checks as the source of truth.

export const ZIP_PATTERN = /^\d{5}(-\d{4})?$/;

export function validateStudent({ name, studentId, phone, zip }) {
  const errors = {};
  if (!name?.trim()) errors.name = 'Name is required.';
  if (!studentId?.trim()) errors.studentId = 'Student ID is required.';
  if (!phone?.trim()) errors.phone = 'Phone number is required.';
  if (!zip?.trim()) {
    errors.zip = 'ZIP code is required.';
  } else if (!ZIP_PATTERN.test(zip.trim())) {
    errors.zip = 'ZIP code must be 5 digits (or ZIP+4, e.g. 77001-1234).';
  }
  return errors;
}

export function validateCourse({ courseId, name }) {
  const errors = {};
  if (!courseId?.trim()) errors.courseId = 'Course ID is required.';
  if (!name?.trim()) errors.name = 'Course name is required.';
  return errors;
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}
