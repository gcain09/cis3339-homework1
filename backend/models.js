const mongoose = require('mongoose');

const { Schema, model } = mongoose;

const studentSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name must be 100 characters or fewer'],
    },
    studentId: {
      type: String,
      required: [true, 'Student ID is required'],
      trim: true,
      unique: true,
      maxlength: [20, 'Student ID must be 20 characters or fewer'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      maxlength: [20, 'Phone number must be 20 characters or fewer'],
    },
    zip: {
      type: String,
      required: [true, 'ZIP code is required'],
      trim: true,
      match: [/^\d{5}(-\d{4})?$/, 'ZIP code must be 5 digits (or ZIP+4)'],
    },
  },
  { timestamps: true }
);
studentSchema.index({ name: 1 });

const courseSchema = new Schema(
  {
    courseId: {
      type: String,
      required: [true, 'Course ID is required'],
      trim: true,
      unique: true,
      maxlength: [20, 'Course ID must be 20 characters or fewer'],
    },
    name: {
      type: String,
      required: [true, 'Course name is required'],
      trim: true,
      maxlength: [150, 'Course name must be 150 characters or fewer'],
    },
  },
  { timestamps: true }
);

const enrollmentSchema = new Schema(
  {
    student: { type: Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
  },
  { timestamps: true }
);
// A student can enroll in a given course only once.
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

const Student = model('Student', studentSchema);
const Course = model('Course', courseSchema);
const Enrollment = model('Enrollment', enrollmentSchema);

module.exports = { Student, Course, Enrollment };
