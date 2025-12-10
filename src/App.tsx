import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Pages
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

// Auth Pages
import Login from "./features/auth/pages/Login";
import Register from "./features/auth/pages/Register";
import ForgotPassword from "./features/auth/pages/ForgotPassword";
import ResetPassword from "./features/auth/pages/ResetPassword";

// Course Pages
import CoursesList from "./features/courses/pages/CoursesList";
import CourseDetail from "./features/courses/pages/CourseDetail";
import LessonDetail from "./features/courses/pages/LessonDetail";

// Dashboard Pages
import StudentDashboard from "./features/dashboard/pages/StudentDashboard";
import TeacherDashboard from "./features/dashboard/pages/TeacherDashboard";
import AdminDashboard from "./features/dashboard/pages/AdminDashboard";

// Student Pages
import MyCourses from "./features/student/pages/MyCourses";
import StudentProgress from "./features/student/pages/StudentProgress";

// Teacher Pages
import TeacherCourses from "./features/teacher/pages/TeacherCourses";
import CourseForm from "./features/teacher/pages/CourseForm";
import TeacherStudents from "./features/teacher/pages/TeacherStudents";

// Admin Pages
import UserManagement from "./features/admin/pages/UserManagement";
import CourseManagement from "./features/admin/pages/CourseManagement";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Public Pages */}
          <Route path="/" element={<Index />} />
          <Route path="/courses" element={<CoursesList />} />
          <Route path="/course/:id" element={<CourseDetail />} />
          <Route path="/course/:courseId/lesson/:lessonId" element={<LessonDetail />} />

          {/* Auth Pages */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* Student Dashboard */}
          <Route path="/dashboard/student" element={<StudentDashboard />} />
          <Route path="/dashboard/courses" element={<MyCourses />} />
          <Route path="/dashboard/progress" element={<StudentProgress />} />

          {/* Teacher Dashboard */}
          <Route path="/dashboard/teacher" element={<TeacherDashboard />} />
          <Route path="/teacher/courses" element={<TeacherCourses />} />
          <Route path="/teacher/courses/new" element={<CourseForm />} />
          <Route path="/teacher/courses/:id/edit" element={<CourseForm />} />
          <Route path="/teacher/students" element={<TeacherStudents />} />

          {/* Admin Dashboard */}
          <Route path="/dashboard/admin" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<UserManagement />} />
          <Route path="/admin/courses" element={<CourseManagement />} />
          <Route path="/admin/courses/new" element={<CourseForm />} />
          <Route path="/admin/courses/:id/edit" element={<CourseForm />} />

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
