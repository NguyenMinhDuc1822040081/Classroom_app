import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Courses from "./pages/Courses";
import CourseDetail from "./pages/CourseDetail";
import MyLearning from "./pages/MyLearning";
import Assignments from "./pages/Assignments";
import Users from "./pages/Users";
import Students from "./pages/Students";
import Categories from "./pages/Categories";
function Protected({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading">Đang tải ClassRoom...</div>;
  if (!user) return <Navigate to="/login" replace/>;
  if (roles && !roles.includes(String(user.role).toLowerCase())) return <Navigate to="/" replace/>;
  return children;
}
export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading">Đang tải ClassRoom...</div>;
  return <Routes>
    <Route path="/login" element={user ? <Navigate to="/" replace/> : <Login/>}/>
    <Route path="/register" element={user ? <Navigate to="/" replace/> : <Register/>}/>
    <Route path="/" element={<Protected><Layout/></Protected>}>
      <Route index element={<Dashboard/>}/>
      <Route path="courses" element={<Courses/>}/>
      <Route path="courses/:id" element={<CourseDetail/>}/>
      <Route path="learning" element={<Protected roles={["student"]}><MyLearning/></Protected>}/>
      <Route path="assignments" element={<Protected roles={["teacher", "student"]}><Assignments/></Protected>}/>
      <Route path="students" element={<Protected roles={["teacher"]}><Students/></Protected>}/>
      <Route path="users" element={<Protected roles={["admin"]}><Users/></Protected>}/>
      <Route path="categories" element={<Protected roles={["admin"]}><Categories/></Protected>}/>
    </Route>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes>;
}
