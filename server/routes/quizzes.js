import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const QUIZZES_FILE = path.join(__dirname, '../data/quizzes.json');

const router = express.Router();

let quizzes = [];
let quizAttempts = [];

try {
  if (fs.existsSync(QUIZZES_FILE)) {
    const data = JSON.parse(fs.readFileSync(QUIZZES_FILE, 'utf8'));
    quizzes = data.quizzes || [];
    quizAttempts = data.attempts || [];
  }
} catch (error) {
  console.error('Error loading quiz data:', error);
}

const saveQuizzes = () => {
  fs.writeFileSync(QUIZZES_FILE, JSON.stringify({ quizzes, attempts: quizAttempts }, null, 2));
};

// Get quizzes for a course
router.get('/course/:courseId', authenticateToken, (req, res) => {
  const courseQuizzes = quizzes.filter(q => q.courseId === req.params.courseId);
  res.json({ quizzes: courseQuizzes });
});

// Create quiz (teacher only)
router.post('/', authenticateToken, (req, res) => {
  if (req.user.role !== 'teacher' && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Only teachers can create quizzes' });
  }

  const { courseId, title, description, questions, passingScore, timeLimit } = req.body;

  const quiz = {
    id: Date.now().toString(),
    courseId,
    teacherId: req.user.userId,
    title,
    description,
    questions, // Array of { question, options: [], correctAnswer, points }
    passingScore: passingScore || 70,
    timeLimit: timeLimit || 30, // minutes
    createdAt: new Date().toISOString()
  };

  quizzes.push(quiz);
  saveQuizzes();

  res.status(201).json({ quiz });
});

// Get quiz by ID
router.get('/:id', authenticateToken, (req, res) => {
  const quiz = quizzes.find(q => q.id === req.params.id);
  if (!quiz) {
    return res.status(404).json({ error: 'Quiz not found' });
  }

  // Don't send correct answers to students
  if (req.user.role === 'student') {
    const quizCopy = { ...quiz };
    quizCopy.questions = quiz.questions.map(q => ({
      id: q.id,
      question: q.question,
      options: q.options,
      points: q.points
    }));
    return res.json({ quiz: quizCopy });
  }

  res.json({ quiz });
});

// Submit quiz attempt (student)
router.post('/:id/submit', authenticateToken, (req, res) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({ error: 'Only students can submit quizzes' });
  }

  const quiz = quizzes.find(q => q.id === req.params.id);
  if (!quiz) {
    return res.status(404).json({ error: 'Quiz not found' });
  }

  const { answers } = req.body; // { questionId: answer }

  let score = 0;
  let totalPoints = 0;
  const results = [];

  quiz.questions.forEach(question => {
    totalPoints += question.points;
    const studentAnswer = answers[question.id];
    const isCorrect = studentAnswer === question.correctAnswer;

    if (isCorrect) {
      score += question.points;
    }

    results.push({
      questionId: question.id,
      question: question.question,
      studentAnswer,
      correctAnswer: question.correctAnswer,
      isCorrect,
      points: isCorrect ? question.points : 0
    });
  });

  const percentage = (score / totalPoints) * 100;
  const passed = percentage >= quiz.passingScore;

  const attempt = {
    id: Date.now().toString(),
    quizId: req.params.id,
    studentId: req.user.userId,
    answers,
    score,
    totalPoints,
    percentage: Math.round(percentage),
    passed,
    results,
    submittedAt: new Date().toISOString()
  };

  quizAttempts.push(attempt);
  saveQuizzes();

  res.json({ attempt });
});

// Get student's quiz attempts
router.get('/:id/attempts', authenticateToken, (req, res) => {
  const attempts = quizAttempts.filter(
    a => a.quizId === req.params.id && a.studentId === req.user.userId
  );

  res.json({ attempts });
});

// Get all attempts for a quiz (teacher)
router.get('/:id/all-attempts', authenticateToken, (req, res) => {
  const quiz = quizzes.find(q => q.id === req.params.id);
  
  if (!quiz) {
    return res.status(404).json({ error: 'Quiz not found' });
  }

  if (quiz.teacherId !== req.user.userId && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Not authorized' });
  }

  const attempts = quizAttempts.filter(a => a.quizId === req.params.id);
  res.json({ attempts });
});

export default router;
