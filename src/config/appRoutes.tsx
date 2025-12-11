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

// Dashboard Pages
import StudentDashboard from "@/features/dashboard/pages/StudentDashboard";
import TeacherDashboard from "@/features/dashboard/pages/TeacherDashboard";
import AdminDashboard from "@/features/dashboard/pages/AdminDashboard";

// Student Pages
import MyCourses from "@/features/student/pages/MyCourses";
import StudentProgress from "@/features/student/pages/StudentProgress";

// Teacher Pages
import TeacherCourses from "@/features/teacher/pages/TeacherCourses";
import CourseForm from "@/features/teacher/pages/CourseForm";
import TeacherStudents from "@/features/teacher/pages/TeacherStudents";

// Admin Pages
import UserManagement from "@/features/admin/pages/UserManagement";
import CourseManagement from "@/features/admin/pages/CourseManagement";

export const AppRoutes = () => (
  <Routes>
    {/* Public Pages */}
    <Route path={ROUTES.HOME} element={<Home />} />
    <Route path={ROUTES.COURSES} element={<CoursesList />} />
    <Route path="/course/:id" element={<CourseDetail />} />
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

    {/* Teacher Dashboard */}
    <Route path={ROUTES.TEACHER_DASHBOARD} element={<TeacherDashboard />} />
    <Route path={ROUTES.TEACHER_COURSES} element={<TeacherCourses />} />
    <Route path={ROUTES.TEACHER_COURSE_NEW} element={<CourseForm />} />
    <Route path="/teacher/courses/:id/edit" element={<CourseForm />} />
    <Route path={ROUTES.TEACHER_STUDENTS} element={<TeacherStudents />} />

    {/* Admin Dashboard */}
    <Route path={ROUTES.ADMIN_DASHBOARD} element={<AdminDashboard />} />
    <Route path={ROUTES.ADMIN_USERS} element={<UserManagement />} />
    <Route path={ROUTES.ADMIN_COURSES} element={<CourseManagement />} />
    <Route path={ROUTES.ADMIN_COURSE_NEW} element={<CourseForm />} />
    <Route path="/admin/courses/:id/edit" element={<CourseForm />} />

    {/* 404 */}
    <Route path="*" element={<NotFound />} />
  </Routes>
);

