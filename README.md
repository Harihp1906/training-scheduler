# Training Scheduler

A full-stack learning platform where students work through week-by-week text courses and then sit a 50-question final exam, proctored by AI in the browser. They earn a certificate once an admin has reviewed the attempt. Anyone can check that a certificate is genuine on a public verify page.

Built during a Java Full Stack internship at Excel Business Solution.

**Stack:** React 19 · Spring Boot 4 (Java 21) · Spring Security with JWT · Spring Data JPA · PostgreSQL · MediaPipe and ONNX Runtime Web for in-browser AI

## Screenshots

| Home | Course page |
|------|-------------|
| ![Home page](docs/screenshots/home.png) | ![Course page with the Enroll button and lessons](docs/screenshots/course.png) |

| Lesson | Proctored exam set-up |
|--------|-----------------------|
| ![A lesson with code examples](docs/screenshots/lesson.png) | ![Exam set-up with the camera check and rules](docs/screenshots/exam.png) |

| Admin dashboard | Certificate |
|-----------------|-------------|
| ![Admin dashboard](docs/screenshots/admin-dashboard.png) | ![A certificate](docs/screenshots/certificate.png) |

## Features

**For students**
- 8 courses, 305 lessons in total, planned at 1 hour a day and 5 days a week. Lessons are written like W3Schools tutorials, with code examples.
- Sign up and go straight in, stay signed in while active, and reset a forgotten password by email.
- Enrolment unlocks a course's lessons, then reading progress, lesson search, bookmarks and auto-saving notes per lesson.
- A dashboard with a daily streak, a chart of the last 7 days, a "continue where you left off" card and course progress.
- **A proctored final exam.** Each attempt draws 50 random questions from the course's bank of 50, with shuffled options. It has a 60-minute timer, a 70% pass mark and a limit of 3 attempts.
  - The questions and correct answers stay on the server, which grades every attempt. A score can't be changed from the browser.
  - The AI proctor runs entirely in the browser, and no video is uploaded. It flags:
    - turning away from the screen, a missing face or extra people;
    - a phone, book or laptop, and headphones or earphones;
    - the candidate speaking: voice combined with mouth movement, so background noise is ignored;
    - switching tabs, leaving full screen, or stopping the camera or screen share.
  - Each flag is saved with its exam time. Leaving full screen, headphones or a phone count as warnings: 3 warnings end the exam as a failed attempt.
- Certificates with a printable design and a public verification link.

**For admins**
- A dashboard, the student list with block and unblock, and reports on top courses and exam pass rates.
- Course management, a 50-question practice quiz per course (120 minutes, 70% to pass) and a Course Students view of who joined each course.
- A Messages inbox for the Contact form, with reply by email.
- **Certificate review:** each passed attempt arrives with its timeline of proctoring flags. Approving it issues a code such as `TS-2026-0001`; the admin can also reject the attempt or later revoke the certificate, and undo either.

**Elsewhere:** light and dark themes, layouts that work on phones, and the same loading, empty and error screens on every page.

## Project structure

```
training-scheduler/
├── backend/     Spring Boot REST API (see backend/README.md for endpoints and settings)
└── frontend/    React app (Create React App)
```

## Run it locally

You need **JDK 21+**, **Node.js 18+** and **PostgreSQL 14+**.

### 1. Database

Create an empty database, for example in pgAdmin or `psql`:

```sql
CREATE DATABASE training_scheduler;
```

### 2. Backend (port 8080)

```bash
cd backend
cp src/main/resources/application-local.properties.example src/main/resources/application-local.properties
# edit application-local.properties: your PostgreSQL password and a long random JWT_SECRET
./mvnw spring-boot:run          # Windows: mvnw.cmd spring-boot:run
```

On the first start, the backend creates the tables and loads the courses, lessons and exam questions, and sets up your admin account from `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

### 3. Frontend (port 3000)

```bash
cd frontend
npm install
npm start
```

Open http://localhost:3000. If the backend runs somewhere other than `http://localhost:8080`, copy `frontend/.env.example` to `frontend/.env` and set `REACT_APP_API_URL`.

### Everyday start on Windows (after the first setup)

Open two PowerShell terminals in the project folder (in VS Code: **Terminal → New Terminal**, twice) and leave both open while you use the app. Closing a terminal stops that part.

Terminal 1, the backend:

```powershell
cd backend
.\mvnw spring-boot:run
```

Wait for `Started TrainingSchedulerApplication`.

Terminal 2, the website:

```powershell
cd frontend
npm start
```

Open http://localhost:3000. To stop either one, click its terminal and press **Ctrl + C**.

If the backend says `Port 8080 was already in use`, or `npm start` asks to use another port, a copy is already running. Answer **No** to the port question, because the backend only accepts sign-ins from port 3000. Then close the other copy, or stop it with:

```powershell
Stop-Process -Id (Get-NetTCPConnection -LocalPort 8080 -State Listen).OwningProcess -Force   # use 3000 for the website
```

### Accounts

There are no public demo logins. Students create their own accounts on the Sign Up page.

The admin account comes from these lines in `backend/src/main/resources/application-local.properties` (git-ignored, never committed), or from environment variables on the host:

```properties
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD=at-least-8-characters
ADMIN_NAME=Your Name
```

The password there is the admin's password: to change it, edit the file and restart the backend.

### Password-reset emails

The Sign In page has **Forgot password?**: students get a one-time link by email (valid for 30 minutes). To send real emails, add an SMTP account to the same file, for example a Gmail address with an [App Password](https://support.google.com/accounts/answer/185833) (needs 2-Step Verification):

```properties
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=you@gmail.com
spring.mail.password=your-16-letter-app-password
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
```

Without these lines nothing is emailed: the reset link is written to the backend terminal instead, which is handy for trying it locally. When deployed, also set `FRONTEND_URL` to the website's address so the links point there.

## Tests

```bash
cd backend && ./mvnw test       # end-to-end API tests on an in-memory H2 database
cd frontend && npx eslint --ext .js,.jsx src
```

## How the pieces fit

- **Sign-in:** the backend issues a signed JWT (HS256), and the React app sends it with every request.
  - Spring Security checks it on every endpoint, and the student and admin roles are enforced on the server.
  - Blocked accounts are refused straight away.
- **Lesson text** is in `frontend/public/lessons/<course>/week-N.md`. The backend stores the course outline and each student's progress.
- **Final exam:**
  1. The server picks the questions and stores the shuffled order with the attempt.
  2. The browser reports proctoring flags while the exam runs.
  3. On submit, the server grades the answers against the stored order.
  4. A pass creates a *pending* certificate, which the admin reviews.

## Credits

The AI models and libraries are free and open-source, under Apache-2.0 or MIT licences. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
