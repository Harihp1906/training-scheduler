import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { LoadingState } from './components/common/States.jsx';
import Navbar from './components/common/Navbar.jsx';
import Footer from './components/common/Footer.jsx';
import { ToastProvider } from './components/common/Toast.jsx';
import RequireAuth from './components/common/RequireAuth.jsx';

// Pages most visitors open first are in the main bundle.
import Home from './pages/public/Home.jsx';
import Courses from './pages/public/Courses.jsx';
import Login from './pages/public/Login.jsx';
import Register from './pages/public/Register.jsx';
import CourseDetail from './pages/student/CourseDetail.jsx';

// Every other page downloads only when it is opened, so the first visit loads less.
const About = lazy(() => import('./pages/public/About.jsx'));
const Contact = lazy(() => import('./pages/public/Contact.jsx'));
const ForgotPassword = lazy(() => import('./pages/public/ForgotPassword.jsx'));
const ResetPassword = lazy(() => import('./pages/public/ResetPassword.jsx'));
const VerifyCertificate = lazy(() => import('./pages/public/VerifyCertificate.jsx'));
const Dashboard = lazy(() => import('./pages/student/Dashboard.jsx'));
const MyCourses = lazy(() => import('./pages/student/MyCourses.jsx'));
const Lesson = lazy(() => import('./pages/student/Lesson.jsx'));
const Quiz = lazy(() => import('./pages/student/Quiz.jsx'));
const Exam = lazy(() => import('./pages/student/Exam.jsx'));
const ExamInstructions = lazy(() => import('./pages/student/ExamInstructions.jsx'));
const ExamTerminated = lazy(() => import('./pages/student/ExamTerminated.jsx'));
const Certificate = lazy(() => import('./pages/student/Certificate.jsx'));
const Profile = lazy(() => import('./pages/student/Profile.jsx'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard.jsx'));
const ManageCourses = lazy(() => import('./pages/admin/ManageCourses.jsx'));
const CreateCourse = lazy(() => import('./pages/admin/CreateCourse.jsx'));
const ManageStudents = lazy(() => import('./pages/admin/ManageStudents.jsx'));
const ManageQuizzes = lazy(() => import('./pages/admin/ManageQuizzes.jsx'));
const ManageCertificates = lazy(() => import('./pages/admin/ManageCertificates.jsx'));
const CourseStudents = lazy(() => import('./pages/admin/CourseStudents.jsx'));
const Messages = lazy(() => import('./pages/admin/Messages.jsx'));
const Reports = lazy(() => import('./pages/admin/Reports.jsx'));

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Navbar />
        <Suspense fallback={<div className="page-loading"><LoadingState label="Loading page…" /></div>}>
        <Routes>

          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify" element={<VerifyCertificate />} />
          <Route path="/verify/:code" element={<VerifyCertificate />} />
          <Route path="/course/:id" element={<CourseDetail />} />

          {/* Student Routes */}
          <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
          <Route path="/my-courses" element={<RequireAuth><MyCourses /></RequireAuth>} />
          <Route path="/course/:id/learn" element={<RequireAuth><Lesson /></RequireAuth>} />
          <Route path="/course/:id/learn/:slug" element={<RequireAuth><Lesson /></RequireAuth>} />
          <Route path="/quiz/:id" element={<RequireAuth><Quiz /></RequireAuth>} />
          <Route path="/exam/instructions/:id" element={<RequireAuth><ExamInstructions /></RequireAuth>} />
          <Route path="/exam/:id" element={<RequireAuth><Exam /></RequireAuth>} />
          <Route path="/exam/terminated" element={<RequireAuth><ExamTerminated /></RequireAuth>} />
          <Route path="/certificate/:id" element={<RequireAuth><Certificate /></RequireAuth>} />
          <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />

          {/* Admin Routes */}
          <Route path="/admin/dashboard" element={<RequireAuth role="admin"><AdminDashboard /></RequireAuth>} />
          <Route path="/admin/courses" element={<RequireAuth role="admin"><ManageCourses /></RequireAuth>} />
          <Route path="/admin/courses/create" element={<RequireAuth role="admin"><CreateCourse /></RequireAuth>} />
          <Route path="/admin/courses/edit/:id" element={<RequireAuth role="admin"><CreateCourse /></RequireAuth>} />
          <Route path="/admin/students" element={<RequireAuth role="admin"><ManageStudents /></RequireAuth>} />
          <Route path="/admin/quizzes" element={<RequireAuth role="admin"><ManageQuizzes /></RequireAuth>} />
          <Route path="/admin/certificates" element={<RequireAuth role="admin"><ManageCertificates /></RequireAuth>} />
          <Route path="/admin/course-students" element={<RequireAuth role="admin"><CourseStudents /></RequireAuth>} />
          <Route path="/admin/messages" element={<RequireAuth role="admin"><Messages /></RequireAuth>} />
          <Route path="/admin/reports" element={<RequireAuth role="admin"><Reports /></RequireAuth>} />

          {/* 404 */}
          <Route path="*" element={
            <div style={{ padding: '80px 20px', textAlign: 'center' }}>
              <h1 style={{ fontSize: '32px', color: 'var(--dark)', marginBottom: '12px' }}>404 — Page Not Found</h1>
              <p style={{ color: 'var(--grey)', marginBottom: '24px' }}>The page you're looking for doesn't exist.</p>
              <Link to="/" style={{ color: 'var(--primary)', fontWeight: 600 }}>Go back home</Link>
            </div>
          } />

        </Routes>
        </Suspense>
        <Footer />
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;