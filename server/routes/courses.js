import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const COURSES_FILE = path.join(__dirname, '../data/courses.json');
const ENROLLMENTS_FILE = path.join(__dirname, '../data/enrollments.json');

const router = express.Router();

// Load data
let courses = [];
let enrollments = [];

try {
  if (fs.existsSync(COURSES_FILE)) {
    courses = JSON.parse(fs.readFileSync(COURSES_FILE, 'utf8'));
  }
  if (fs.existsSync(ENROLLMENTS_FILE)) {
    enrollments = JSON.parse(fs.readFileSync(ENROLLMENTS_FILE, 'utf8'));
  }
} catch (error) {
  console.error('Error loading course data:', error);
}

const saveCourses = () => {
  fs.writeFileSync(COURSES_FILE, JSON.stringify(courses, null, 2));
};

const saveEnrollments = () => {
  fs.writeFileSync(ENROLLMENTS_FILE, JSON.stringify(enrollments, null, 2));
};

// Get all courses (public)
router.get('/', (req, res) => {
  res.json(courses);
});

// Get my enrollments (student) - must be before /:id
router.get('/my-enrollments', authenticateToken, (req, res) => {
  const myEnrollments = enrollments.filter(e => e.studentId === req.user.userId);
  res.json(myEnrollments);
});

// Get my courses (teacher) - must be before /:id
router.get('/my-courses', authenticateToken, (req, res) => {
  if (req.user.role !== 'teacher' && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Only teachers can access this' });
  }
  const myCourses = courses.filter(c => c.teacherId === req.user.userId);
  res.json(myCourses);
});

// Get enrolled courses (student) - must be before /:id
router.get('/student/enrolled', authenticateToken, (req, res) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({ error: 'Only students can access this' });
  }
  const myEnrollments = enrollments.filter(e => e.studentId === req.user.userId);
  const enrolledCourses = myEnrollments.map(e => {
    const course = courses.find(c => c.id === e.courseId);
    return { ...course, enrollment: e };
  });
  res.json({ courses: enrolledCourses });
});

// Get course by ID
router.get('/:id', (req, res) => {
  const course = courses.find(c => c.id === req.params.id);
  if (!course) {
    return res.status(404).json({ error: 'Course not found' });
  }
  res.json(course);
});

// Create course (teacher only)
router.post('/', authenticateToken, (req, res) => {
  if (req.user.role !== 'teacher' && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Only teachers can create courses' });
  }

  const { title, description, category, level, duration, thumbnail, videos } = req.body;

  const course = {
    id: Date.now().toString(),
    teacherId: req.user.userId,
    teacherName: req.user.name || req.user.email,
    title,
    description,
    category,
    level: level || 'Beginner',
    duration: duration || '4 weeks',
    thumbnail: thumbnail || 'https://via.placeholder.com/400x225?text=Course',
    videos: videos || [],
    enrolledStudents: [],
    createdAt: new Date().toISOString()
  };

  courses.push(course);
  saveCourses();

  res.status(201).json(course);
});

// Update course
router.put('/:id', authenticateToken, (req, res) => {
  const course = courses.find(c => c.id === req.params.id);

  if (!course) {
    return res.status(404).json({ error: 'Course not found' });
  }

  if (course.teacherId !== req.user.userId && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Not authorized' });
  }

  Object.assign(course, req.body);
  saveCourses();

  res.json(course);
});

// Delete course
router.delete('/:id', authenticateToken, (req, res) => {
  const index = courses.findIndex(c => c.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: 'Course not found' });
  }

  if (courses[index].teacherId !== req.user.userId && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Not authorized' });
  }

  courses.splice(index, 1);
  saveCourses();

  res.json({ message: 'Course deleted successfully' });
});

// Enroll in course (student)
router.post('/:id/enroll', authenticateToken, (req, res) => {
  const course = courses.find(c => c.id === req.params.id);
  if (!course) {
    return res.status(404).json({ error: 'Course not found' });
  }

  const existing = enrollments.find(
    e => e.courseId === req.params.id && e.studentId === req.user.userId
  );

  if (existing) {
    return res.status(400).json({ error: 'Already enrolled' });
  }

  const enrollment = {
    id: Date.now().toString(),
    courseId: req.params.id,
    studentId: req.user.userId,
    progress: 0,
    completedVideos: [],
    enrolledAt: new Date().toISOString()
  };

  enrollments.push(enrollment);
  if (!course.enrolledStudents) {
    course.enrolledStudents = [];
  }
  course.enrolledStudents.push(req.user.userId);
  saveCourses();
  saveEnrollments();

  res.json(enrollment);
});



// Update lesson progress
router.post('/:courseId/lessons/:lessonId/complete', authenticateToken, (req, res) => {
  const enrollment = enrollments.find(
    e => e.courseId === req.params.courseId && e.studentId === req.user.userId
  );

  if (!enrollment) {
    return res.status(404).json({ error: 'Not enrolled in this course' });
  }

  if (!enrollment.completedVideos) {
    enrollment.completedVideos = [];
  }
  if (!enrollment.completedVideos.includes(req.params.lessonId)) {
    enrollment.completedVideos.push(req.params.lessonId);
  }

  if (!enrollment.progress || typeof enrollment.progress !== 'object') {
    enrollment.progress = 0;
  }
  saveEnrollments();

  res.json({ enrollment });
});

export default router;
