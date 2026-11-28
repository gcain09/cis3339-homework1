const express = require('express');
const mongoose = require('mongoose');
const { Student, Course, Enrollment } = require('./models');

const router = express.Router();

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function notFound(res, what) {
  return res.status(404).json({ error: `${what} not found` });
}

function isObjectId(value) {
  return mongoose.isValidObjectId(value);
}

/* ---------------- Students ---------------- */

// GET /api/students?search=term  (matches name or student ID; no term returns all)
router.get('/students', async (req, res) => {
  const search = String(req.query.search || '').trim();
  const filter = {};
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: pattern }, { studentId: pattern }];
  }
  const students = await Student.find(filter).sort({ name: 1 }).lean();
  res.json(students);
});

// POST /api/students
router.post('/students', async (req, res) => {
  const { name, studentId, phone, zip } = req.body || {};
  const existing = await Student.findOne({ studentId: String(studentId ?? '').trim() }).lean();
  if (existing) {
    return res.status(409).json({ error: `A student with ID ${existing.studentId} already exists` });
  }
  const student = await Student.create({ name, studentId, phone, zip });
  res.status(201).json(student);
});

// DELETE /api/students/:id  (also removes that student's enrollments)
router.delete('/students/:id', async (req, res) => {
  if (!isObjectId(req.params.id)) return notFound(res, 'Student');
  const student = await Student.findByIdAndDelete(req.params.id).lean();
  if (!student) return notFound(res, 'Student');
  const { deletedCount } = await Enrollment.deleteMany({ student: student._id });
  res.json({ message: 'Student deleted successfully', student, removedEnrollments: deletedCount });
});

/* ---------------- Courses ---------------- */

router.get('/courses', async (req, res) => {
  const courses = await Course.find().sort({ courseId: 1 }).lean();
  res.json(courses);
});

router.post('/courses', async (req, res) => {
  const { courseId, name } = req.body || {};
  const existing = await Course.findOne({ courseId: String(courseId ?? '').trim() }).lean();
  if (existing) {
    return res.status(409).json({ error: `A course with ID ${existing.courseId} already exists` });
  }
  const course = await Course.create({ courseId, name });
  res.status(201).json(course);
});

// DELETE /api/courses/:id  (also removes that course's enrollments)
router.delete('/courses/:id', async (req, res) => {
  if (!isObjectId(req.params.id)) return notFound(res, 'Course');
  const course = await Course.findByIdAndDelete(req.params.id).lean();
  if (!course) return notFound(res, 'Course');
  const { deletedCount } = await Enrollment.deleteMany({ course: course._id });
  res.json({ message: 'Course deleted successfully', course, removedEnrollments: deletedCount });
});

/* ---------------- Enrollments ---------------- */

// GET /api/enrollments?course=<courseObjectId>  -> enrollments with populated student
router.get('/enrollments', async (req, res) => {
  const filter = {};
  if (req.query.course) {
    if (!isObjectId(req.query.course)) return res.status(400).json({ error: 'Invalid course ID' });
    filter.course = req.query.course;
  }
  const enrollments = await Enrollment.find(filter)
    .populate('student', 'name studentId phone zip')
    .populate('course', 'courseId name')
    .sort({ createdAt: 1 })
    .lean();
  res.json(enrollments);
});

// POST /api/enrollments  body: { student: <studentObjectId>, course: <courseObjectId> }
router.post('/enrollments', async (req, res) => {
  const { student, course } = req.body || {};
  if (!isObjectId(student) || !isObjectId(course)) {
    return res.status(400).json({ error: 'A valid student and course must be selected' });
  }
  const [studentDoc, courseDoc] = await Promise.all([
    Student.exists({ _id: student }),
    Course.exists({ _id: course }),
  ]);
  if (!studentDoc) return notFound(res, 'Student');
  if (!courseDoc) return notFound(res, 'Course');

  const duplicate = await Enrollment.exists({ student, course });
  if (duplicate) {
    return res.status(409).json({ error: 'This student is already enrolled in that course' });
  }
  const enrollment = await Enrollment.create({ student, course });
  res.status(201).json(enrollment);
});

module.exports = router;
