# InterviewIQ.AI — AI-Powered Smart Interview Preparation Platform

**InterviewIQ.AI** is a full-stack MERN (MongoDB, Express, React, Node.js) web application built to transform how job seekers prepare for real-world interviews. Instead of relying on static question banks or passive study notes, InterviewIQ.AI simulates a realistic, time-bound interview room with an AI interviewer that reads your resume, asks tailored questions aloud, listens to your spoken or typed responses, scores your performance across core communication and technical dimensions, and generates downloadable analytics reports.

---

## Why This Website Exists

Preparing for technical and HR interviews is one of the highest-stakes phases of a candidate's career, yet traditional preparation tools fall short in three critical ways:

1. **Lack of Personalization:** Generic lists of interview questions ignore a candidate's actual projects, skill stack, and years of experience. Interviewers rarely ask abstract trivia in isolation; they probe the work on your resume.
2. **No Simulation of Real Pressure:** Reading answers silently in a browser does not train candidates to organize their thoughts verbally under a ticking clock.
3. **Absence of Actionable Feedback:** Practicing alone makes it hard to judge whether an answer sounded confident, communicated clearly, or hit the right technical accuracy.

InterviewIQ.AI solves these problems in a single end-to-end workflow. By combining PDF resume parsing, large-language-model evaluation via OpenRouter, browser-native speech synthesis and recognition, and visual performance analytics, the platform gives candidates an accessible, repeatable mock-interview environment before they step into a real interview room.

---

## Key Features & End-to-End Workflow

### 1. Google Authentication & Credit Wallet
Candidates sign in via **Google OAuth** powered by **Firebase Authentication** on the frontend. Once authenticated, the React client sends the user's name and email to the Express backend (`/api/auth/google`), which creates or retrieves the user in MongoDB and issues an HTTP-only **JWT cookie** valid for seven days. Every new account receives **100 free credits**, allowing candidates to try mock interviews immediately.

### 2. AI Resume Analysis & Interview Setup
On the setup screen (`Step1SetUp`), candidates can enter their role and experience manually or upload a **PDF resume** (up to 5 MB via Multer). On the server, `pdfjs-dist` extracts text across all pages, cleans whitespace, and deletes the temporary uploaded file immediately after processing. The extracted text is sent to **OpenRouter (`openai/gpt-4o-mini`)**, which returns structured JSON identifying the candidate's suitable job role, experience level, key projects, and skills. Candidates can review these pre-filled fields and select between two modes:
- **Technical Mode:** Deep, role-specific questioning tailored to the candidate's stack and resume projects.
- **HR Mode:** Behavioral and communication-focused evaluation.

### 3. Progressive Question Generation
Starting an interview deducts **50 credits** from the user's balance and generates **five conversational questions** (15–25 words each) tailored to the candidate's profile, following a structured difficulty and time-limit progression:
- **Questions 1 & 2 (`easy`):** 60 seconds each
- **Questions 3 & 4 (`medium`):** 90 seconds each
- **Question 5 (`hard`):** 120 seconds

### 4. Interactive Voice & Video Interview Room
Inside `Step2Interview`, candidates interact with an AI interviewer backed by gender-matched looping avatar videos (`male-ai.mp4` or `female-ai.mp4`) and live subtitles:
- **AI Voice Delivery:** `window.speechSynthesis` reads introductions, transitions, questions, and feedback aloud while animating the interviewer video.
- **Hands-Free Voice Input:** The Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) transcribes spoken answers directly into the response box, with a microphone toggle and full support for manual typing.
- **Countdown Timer:** Enforces each question's time limit and automatically submits the answer when time reaches zero.

### 5. Multi-Dimensional AI Scoring & Feedback
Each submitted answer is evaluated by OpenRouter (`openai/gpt-4o-mini`) across three 0–10 dimensions—**Confidence**, **Communication**, and **Correctness**—computing a rounded `finalScore` and generating concise 10–15 word human-style feedback spoken back to the candidate. Empty submissions or responses exceeding the time limit are automatically scored zero to preserve real interview discipline.

### 6. Analytics Dashboard, History & PDF Reports
Once all five questions are completed, `/api/interview/finish` aggregates category averages, marks the session `completed`, and renders the **Interview Analytics Dashboard** (`Step3Report`). Candidates can view a circular performance gauge (`react-circular-progressbar`), skill breakdown bars, a **Recharts** `AreaChart` trend graph, and per-question feedback, plus download `AI_Interview_Report.pdf` generated client-side with **jsPDF** and **jsPDF-AutoTable**. All past interviews are saved in MongoDB and accessible from `/history` and `/report/:id`.

### 7. Razorpay Credit Top-Ups
The **Pricing** page (`/pricing`) offers three tiers: **Free** (₹0 / 100 default credits), **Starter Pack** (₹100 / 150 credits), and **Pro Pack** (₹500 / 650 credits). Payments use **Razorpay Checkout**, creating orders in INR (`/api/payment/order`) and performing server-side **HMAC-SHA256 signature verification** (`/api/payment/verify`) before crediting the user account.

---

## Architecture & Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend (`client/`)** | React 19, Vite, Tailwind CSS v4, Redux Toolkit, React Router DOM v7, Motion (`motion/react`), Axios, Firebase Auth, Recharts, `react-circular-progressbar`, `jsPDF` & `jspdf-autotable`, React Icons |
| **Backend (`server/`)** | Node.js (ES Modules), Express v5, MongoDB & Mongoose, JSON Web Tokens (`jsonwebtoken`), Cookie Parser, CORS, Multer, `pdfjs-dist`, Razorpay SDK |
| **AI Provider** | OpenRouter Chat Completions API (`openai/gpt-4o-mini`) |

---

## Project Structure

```text
3.interviewIQ/
├── client/                  # React + Vite frontend
│   └── src/
│       ├── assets/          # Illustrations and male/female AI interviewer videos
│       ├── components/      # Navbar, Footer, AuthModel, Timer, Step1SetUp, Step2Interview, Step3Report
│       ├── pages/           # Home, Auth, InterviewPage, InterviewHistory, InterviewReport, Pricing
│       ├── redux/           # Redux store and userSlice
│       └── utils/           # Firebase configuration
└── server/                  # Express + MongoDB backend
    ├── index.js             # App entry point, middleware, and route mounting
    └── src/
        ├── config/          # MongoDB connection (connectDB.js) and JWT generator (token.js)
        ├── controllers/     # Auth, User, Interview, and Payment business logic
        ├── middlewares/     # JWT cookie auth guard (isAuth.js) and Multer PDF upload config
        ├── models/          # Mongoose schemas: User, Interview, Payment
        ├── routes/          # API routers (/api/auth, /api/user, /api/interview, /api/payment)
        └── services/        # OpenRouter AI client and Razorpay SDK instance
```

---

## Local Setup & Environment Variables

1. **Install dependencies** in both folders:
   ```bash
   cd server && npm install
   cd ../client && npm install
   ```
2. **Configure `server/.env`**:
   - `PORT=8000` (matches `ServerUrl` in `client/src/App.jsx`)
   - `MONDODB_URI` (MongoDB connection string)
   - `JWT_SECRET` (secret key for signing auth cookies)
   - `OPENROUTER_API_KEY` (OpenRouter API key)
   - `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET` (Razorpay credentials)
3. **Configure `client/.env`**:
   - `VITE_FIREBASE_APIKEY` (Firebase Web API key)
   - `VITE_RAZORPAY_KEY_ID` (Razorpay public key ID)
4. **Run the servers**:
   - Backend: `cd server && npm run dev`
   - Frontend: `cd client && npm run dev` (runs on `http://localhost:5173`)
