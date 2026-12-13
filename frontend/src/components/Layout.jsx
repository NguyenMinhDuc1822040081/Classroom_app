import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { BookOpen, LayoutDashboard, GraduationCap, ClipboardList, Users, LogOut, Menu, UserRound, Tags } from "lucide-react";
import { useAuth } from "../auth";
import { useState } from "react";
const roleNames = { admin: "Quản trị viên", teacher: "Giảng viên", student: "Sinh viên" };
export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const allLinks = [
    { to: "/", label: "Tổng quan", icon: LayoutDashboard, roles: ["admin", "teacher", "student"] },
    { to: "/courses", label: "Khóa học", icon: BookOpen, roles: ["admin", "teacher", "student"] },
    { to: "/learning", label: "Khóa học của tôi", icon: GraduationCap, roles: ["student"] },
    { to: "/assignments", label: "Bài tập & chấm điểm", icon: ClipboardList, roles: ["teacher", "student"] },
    { to: "/students", label: "Sinh viên theo lớp", icon: UserRound, roles: ["teacher"] },
    { to: "/users", label: "Quản lý tài khoản", icon: Users, roles: ["admin"] },
    { to: "/categories", label: "Danh mục khóa học", icon: Tags, roles: ["admin"] }
  ];
  const links = allLinks.filter(item => item.roles.includes(user.role));
  const signOut = () => { logout(); navigate("/login"); };
  return <div className="app-shell">
    <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
      <div className="brand"><span className="brand-mark">C</span><span>ClassRoom</span></div>
      <div className="side-label">MENU CHÍNH</div>
      <nav>{links.map(item => <NavLink key={item.to} to={item.to} end={item.to === "/"} onClick={() => setOpen(false)} className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}><item.icon size={19}/>{item.label}</NavLink>)}</nav>
      <div className="sidebar-bottom"><div className="mini-profile"><div className="avatar">{user.name?.[0]?.toUpperCase()}</div><div><b>{user.name}</b><small>{roleNames[user.role] || user.role}</small></div></div><button className="logout" onClick={signOut}><LogOut size={17}/> Đăng xuất</button></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><button className="mobile-menu" onClick={() => setOpen(!open)}><Menu/></button><div className="crumb">Không gian học tập <span>/</span> ClassRoom</div><div className="top-user"><div className="avatar">{user.name?.[0]?.toUpperCase()}</div><div><b>{user.name}</b><small>{roleNames[user.role] || user.role}</small></div></div></header>
      <div className="page-content"><Outlet/></div>
    </main>
  </div>;
}
