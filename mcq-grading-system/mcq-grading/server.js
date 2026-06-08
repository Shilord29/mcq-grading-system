const express = require('express');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'quizzes.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Initialize data file
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify({ quizzes: [], submissions: [] }, null, 2));
}

function readData() {
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// ─── QUIZ ROUTES ────────────────────────────────────────────────

// Create a new quiz
app.post('/api/quizzes', (req, res) => {
  const { title, description, questions, passMark } = req.body;
  if (!title || !questions || questions.length === 0) {
    return res.status(400).json({ error: 'Title and questions are required.' });
  }
  const data = readData();
  const quiz = {
    id: uuidv4(),
    title,
    description: description || '',
    passMark: passMark || 50,
    questions,
    createdAt: new Date().toISOString()
  };
  data.quizzes.push(quiz);
  writeData(data);
  res.json({ success: true, quiz });
});

// Get all quizzes (without answers for students)
app.get('/api/quizzes', (req, res) => {
  const data = readData();
  const safe = data.quizzes.map(q => ({
    id: q.id,
    title: q.title,
    description: q.description,
    questionCount: q.questions.length,
    createdAt: q.createdAt
  }));
  res.json(safe);
});

// Get a single quiz for students (no correct answers)
app.get('/api/quizzes/:id/take', (req, res) => {
  const data = readData();
  const quiz = data.quizzes.find(q => q.id === req.params.id);
  if (!quiz) return res.status(404).json({ error: 'Quiz not found.' });

  const safeQuiz = {
    id: quiz.id,
    title: quiz.title,
    description: quiz.description,
    questions: quiz.questions.map(q => ({
      id: q.id,
      text: q.text,
      options: q.options
    }))
  };
  res.json(safeQuiz);
});

// Get a single quiz with answers (admin)
app.get('/api/quizzes/:id', (req, res) => {
  const data = readData();
  const quiz = data.quizzes.find(q => q.id === req.params.id);
  if (!quiz) return res.status(404).json({ error: 'Quiz not found.' });
  res.json(quiz);
});

// Delete a quiz
app.delete('/api/quizzes/:id', (req, res) => {
  const data = readData();
  data.quizzes = data.quizzes.filter(q => q.id !== req.params.id);
  writeData(data);
  res.json({ success: true });
});

// ─── SUBMISSION & GRADING ROUTES ────────────────────────────────

// Submit answers and get graded
app.post('/api/quizzes/:id/submit', (req, res) => {
  const { studentName, answers } = req.body;
  if (!studentName || !answers) {
    return res.status(400).json({ error: 'Student name and answers are required.' });
  }

  const data = readData();
  const quiz = data.quizzes.find(q => q.id === req.params.id);
  if (!quiz) return res.status(404).json({ error: 'Quiz not found.' });

  // Grade the submission
  let correct = 0;
  const breakdown = quiz.questions.map(q => {
    const studentAnswer = answers[q.id] || null;
    const isCorrect = studentAnswer === q.correctAnswer;
    if (isCorrect) correct++;
    return {
      questionId: q.id,
      questionText: q.text,
      options: q.options,
      studentAnswer,
      correctAnswer: q.correctAnswer,
      isCorrect
    };
  });

  const total = quiz.questions.length;
  const score = Math.round((correct / total) * 100);
  const passed = score >= quiz.passMark;

  const submission = {
    id: uuidv4(),
    quizId: quiz.id,
    quizTitle: quiz.title,
    studentName,
    score,
    correct,
    total,
    passed,
    passMark: quiz.passMark,
    breakdown,
    submittedAt: new Date().toISOString()
  };

  data.submissions.push(submission);
  writeData(data);

  res.json({ success: true, result: submission });
});

// Get all submissions for a quiz (admin)
app.get('/api/quizzes/:id/submissions', (req, res) => {
  const data = readData();
  const subs = data.submissions.filter(s => s.quizId === req.params.id);
  res.json(subs);
});

// Get a single submission result
app.get('/api/submissions/:id', (req, res) => {
  const data = readData();
  const sub = data.submissions.find(s => s.id === req.params.id);
  if (!sub) return res.status(404).json({ error: 'Submission not found.' });
  res.json(sub);
});

// ─── PAGE ROUTES ─────────────────────────────────────────────────

app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, 'public', 'admin.html')));
app.get('/take', (req, res) => res.sendFile(path.join(__dirname, 'public', 'take.html')));
app.get('/result', (req, res) => res.sendFile(path.join(__dirname, 'public', 'result.html')));

app.listen(PORT, () => console.log(`✅ MCQ Grading System running on http://localhost:${PORT}`));
