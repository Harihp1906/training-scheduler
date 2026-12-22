# Training Scheduler API

The backend for Training Scheduler. It is a REST API built with **Spring Boot 4**, **Java 21**, **Spring Security (JWT)**, **Spring Data JPA** and **PostgreSQL**.

It stores users, the 8 courses and their week-by-week lessons, and each student's lesson progress, bookmarks and notes. It also runs the proctored final exam (graded on the server), certificate approval and practice quizzes (a 50-question quiz is seeded for each course from `seed/quizzes.json` when there are no quizzes yet).

## Run it locally

You need:

- **JDK 21 or newer**. Maven is not needed: the included `mvnw` wrapper downloads it.
- **PostgreSQL 14 or newer**.

1. Create the database (in `psql` or pgAdmin):
   ```sql
   CREATE DATABASE training_scheduler;
   ```
2. Copy `src/main/resources/application-local.properties.example` to `application-local.properties` in the same folder, then fill in your PostgreSQL password and a long random `JWT_SECRET`. Git ignores this file, so your password stays on your machine.
3. Start the API:
   ```bash
   ./mvnw spring-boot:run        # Windows: mvnw.cmd spring-boot:run
   ```
   It listens on http://localhost:8080. Check that it's up at http://localhost:8080/api/health.

On the first start, the app creates the tables and seeds the 8 courses (305 lessons) and 400 exam questions. The admin account comes from `ADMIN_EMAIL` and `ADMIN_PASSWORD`; there are no public demo logins.

## Tests

```bash
./mvnw test
```

The tests run on an in-memory H2 database, so PostgreSQL is not needed. They walk the whole journey through the API: register, read every lesson, pass the exam, have the certificate approved, then verify its code.

## Configuration

Every setting can be given as an environment variable. Hosts like Render or Railway set them for you.

| Variable              | Default                                               | Purpose |
|-----------------------|-------------------------------------------------------|---------|
| `DATABASE_URL`        | `jdbc:postgresql://localhost:5432/training_scheduler` | JDBC URL of the database |
| `DATABASE_USERNAME`   | `postgres`                                            | |
| `DATABASE_PASSWORD`   | (empty)                                               | |
| `JWT_SECRET`          | random on each start                                  | At least 32 characters. **Set it in production**: without it, everyone is signed out on every restart. |
| `JWT_EXPIRATION_HOURS`| `48`                                                  | Hours without using the site before a sign-in ends |
| `MAX_FAILED_LOGINS`   | `5`                                                   | Wrong passwords in 15 minutes before sign-in for that email pauses |
| `LOGIN_LOCK_MINUTES`  | `5`                                                   | How long that pause lasts |
| `FRONTEND_URL`        | `http://localhost:3000`                               | Website address used in password-reset email links |
| `SPRING_MAIL_HOST` (+ `_PORT`, `_USERNAME`, `_PASSWORD`) | (none) | SMTP server for reset emails; without it the link is logged instead |
| `CORS_ORIGINS`        | `http://localhost:3000`                               | Frontend URLs allowed to call the API, comma-separated |
| `ADMIN_EMAIL`         | (none)                                                | The admin's sign-in email |
| `ADMIN_PASSWORD`      | (none)                                                | The admin's password, at least 8 characters |
| `ADMIN_NAME`          | `Administrator`                                       | The admin's display name |
| `APP_TIME_ZONE`       | `Asia/Kolkata`                                        | Used for streaks and certificate years |
| `PORT`                | `8080`                                                | |

## API overview

All paths start with `/api`. Send the token from login as `Authorization: Bearer <token>`.

| Area | Endpoints | Who |
|------|-----------|-----|
| Auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` | public / signed in |
| Courses | `GET /courses`, `GET /courses/{id}` (with week-by-week outline) | public |
| | `GET /courses/all`, `POST /courses`, `PUT /courses/{id}`, `DELETE /courses/{id}` | admin |
| Enrollments | `POST /enrollments`, `GET /enrollments/me` | student |
| Learning | `GET /learning/summary` (streak, last 7 days, resume card, stats) and `GET /learning/bookmarks` | student |
| | `GET /learning/courses/{id}/progress` | student |
| | Each lesson at `/learning/courses/{id}/lessons/{slug}`: `GET` for its state, `PUT`/`DELETE` on `/read` and `/bookmark`, `PUT /note`, `POST /visit` | student |
| Final exam | `GET /exams/{courseId}/eligibility`, `POST /exams/{courseId}/attempts` | student |
| | `POST /exams/attempts/{id}/flags`, `POST /exams/attempts/{id}/submit` | student |
| Certificates | `GET /certificates/me`, `GET /certificates/{idOrCode}` | student |
| | `GET /certificates/verify/{code}` | public |
| Practice quizzes | `GET /courses/{id}/quiz`, `POST /quizzes/{id}/attempts` | student |
| Admin | `/admin/stats`, `/admin/students`, `/admin/students/recent`, `/admin/students/{id}/status`, `/admin/reports` | admin |
| | `/admin/course-students`, `/admin/certificates` (+ `/approve`, `/reject`, `/revoke`, `/restore`, `/reopen`), `/admin/quizzes` | admin |
| Other | `POST /contact`, `GET /health` | public |

Errors always come back as `{"status": 400, "message": "..."}`.

### How the final exam works

1. A student can start the exam after reading every lesson of the course. They get 3 attempts.
2. Starting an attempt makes the server pick 50 random questions and shuffle the options of each. The order is stored with the attempt, and the correct answers never reach the browser.
3. The browser's AI proctor reports events (tab switch, phone seen, talking, and so on) to `/flags` during the exam.
4. On submit, the server grades the answers. Answers sent more than 2 minutes after the 60-minute limit are ignored. A score of 70% or more creates a **pending** certificate request.
5. An admin reviews the request together with its proctoring flags, then approves it (which issues a code like `TS-2026-0001`) or rejects it.

## Project layout

```
src/main/java/com/trainingscheduler/
  config/       DataSeeder (first-run data)
  controller/   REST endpoints
  dto/          request and response records
  entity/       JPA entities
  exception/    ApiException and the global error handler
  repository/   Spring Data repositories
  security/     JWT, security rules, current user
  service/      business logic
src/main/resources/
  application.properties
  seed/         courses.json, exam-questions.json
```
