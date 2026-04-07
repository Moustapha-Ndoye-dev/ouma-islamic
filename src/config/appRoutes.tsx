/**
 * Application Routes Configuration Component
 * Centralized route definitions for React Router
 */

import { Routes, Route } from "react-router-dom";
import { ROUTES } from "./routes";

// Pages
import Home from "@/features/landing/pages/Home";
import NotFound from "@/components/shared/NotFound";

// Auth Pages
import Login from "@/features/auth/pages/Login";
import Register from "@/features/auth/pages/Register";
import ForgotPassword from "@/features/auth/pages/ForgotPassword";
import ResetPassword from "@/features/auth/pages/ResetPassword";

// Course Pages
import CoursesList from "@/features/courses/pages/CoursesList";
import CourseDetail from "@/features/courses/pages/CourseDetail";
import LessonDetail from "@/features/courses/pages/LessonDetail";

// Quran Pages
import QuranCourses from "@/features/quran/pages/QuranCourses";
import QuranAssessment from "@/features/quran/pages/QuranAssessment";
import QuranSurahDetail from "@/features/quran/pages/QuranSurahDetail";

// Dashboard Pages
import StudentDashboard from "@/features/dashboard/pages/StudentDashboard";

// Student Pages
import MyCourses from "@/features/student/pages/MyCourses";
import StudentProgress from "@/features/student/pages/StudentProgress";
import StudentEnrollments from "@/features/student/pages/StudentEnrollments";

// Account Pages
import Settings from "@/features/account/pages/Settings";

export const AppRoutes = () => (
  <Routes>
    {/* Public Pages */}
    <Route path={ROUTES.HOME} element={<Home />} />
    <Route path={ROUTES.COURSES} element={<CoursesList />} />
    <Route path={ROUTES.QURAN_COURSES} element={<QuranCourses />} />
    <Route path={ROUTES.QURAN_ASSESSMENT} element={<QuranAssessment />} />
    <Route path="/course/:id" element={<CourseDetail />} />
    <Route path="/course/quran/:surahId" element={<QuranSurahDetail />} />
    <Route path="/course/:courseId/lesson/:lessonId" element={<LessonDetail />} />

    {/* Auth Pages */}
    <Route path={ROUTES.LOGIN} element={<Login />} />
    <Route path={ROUTES.REGISTER} element={<Register />} />
    <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPassword />} />
    <Route path={ROUTES.RESET_PASSWORD} element={<ResetPassword />} />

    {/* Student Dashboard */}
    <Route path={ROUTES.STUDENT_DASHBOARD} element={<StudentDashboard />} />
    <Route path={ROUTES.STUDENT_COURSES} element={<MyCourses />} />
    <Route path={ROUTES.STUDENT_PROGRESS} element={<StudentProgress />} />
    <Route path={ROUTES.STUDENT_ENROLLMENTS} element={<StudentEnrollments />} />
    <Route path={ROUTES.STUDENT_SETTINGS} element={<Settings />} />

    {/* 404 */}
    <Route path="*" element={<NotFound />} />
  </Routes>
);

