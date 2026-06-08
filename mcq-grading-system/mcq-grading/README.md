# 🎓 GradeIQ — Automated MCQ Grading System

A full-stack web application for creating and auto-grading MCQ assessments.

## 🚀 Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Start the server
npm start

# 3. Visit in browser
http://localhost:3000
```

## 📁 Project Structure

```
mcq-grading/
├── server.js           # Express backend + REST API
├── package.json
├── data/
│   └── quizzes.json    # File-based database (auto-created)
└── public/
    ├── index.html      # Home page
    ├── admin.html      # Admin: create quizzes + view results
    ├── take.html       # Student: take a quiz
    ├── result.html     # Student: view graded result
    └── css/
        └── style.css   # Shared styles
```

## 🌐 Deploying to Render (Free Hosting)

### Step 1 — Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
# Create a repo on github.com, then:
git remote add origin https://github.com/YOUR_USERNAME/mcq-grading.git
git push -u origin main
```

### Step 2 — Deploy on Render
1. Go to https://render.com and sign up (free)
2. Click **New → Web Service**
3. Connect your GitHub repo
4. Configure:
   - **Name:** mcq-grading-system
   - **Environment:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Click **Deploy**
6. Your public URL will be: `https://mcq-grading-system.onrender.com`

> ⚠️ On Render's free tier, the disk resets on redeploy. For persistent data, upgrade to a paid tier or use a database like MongoDB Atlas (free tier available).

## 🌐 Alternative: Deploy to Railway

1. Go to https://railway.app and sign up
2. Click **New Project → Deploy from GitHub**
3. Select your repo
4. Railway auto-detects Node.js — click **Deploy**
5. Go to Settings → Domains → Generate Domain

## 🔑 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/quizzes | Create a quiz |
| GET | /api/quizzes | List all quizzes |
| GET | /api/quizzes/:id | Get quiz with answers (admin) |
| GET | /api/quizzes/:id/take | Get quiz without answers (student) |
| DELETE | /api/quizzes/:id | Delete a quiz |
| POST | /api/quizzes/:id/submit | Submit answers + get graded |
| GET | /api/quizzes/:id/submissions | Get all submissions for a quiz |
| GET | /api/submissions/:id | Get a single submission result |

## ✨ Features

- ✅ Admin creates quizzes with custom questions & options
- ✅ Set pass mark per quiz
- ✅ Students take quizzes by name — no login required
- ✅ Automatic grading with score, correct/incorrect breakdown
- ✅ Admin dashboard with submission stats
- ✅ Printable result reports
- ✅ Responsive design
