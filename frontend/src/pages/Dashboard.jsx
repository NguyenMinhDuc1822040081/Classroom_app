import { useEffect, useState } from "react";
import { BookOpen, Users, ClipboardList, Clock3, ArrowUpRight, Sparkles, GraduationCap, CheckCircle2, ShieldCheck, Tags, UserCheck } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../api";
import { useAuth } from "../auth";
import Notice from "../components/Notice";
const Stat = ({ label, value, Icon, bg }) => <div className="stat-card"><div className="stat-icon" style={{ background: bg }}><Icon/></div><span>{label}</span><strong>{value ?? "—"}</strong></div>;
export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null); const [error, setError] = useState("");
  useEffect(() => {
    const endpoint = user.role === "teacher" ? "/teacher" : user.role === "student" ? "/student" : "/admin/dashboard";
    api.get(endpoint).then(response => { setData(response.data); setError(""); }).catch(err => setError(err.response?.data?.message || "Không tải được thống kê."));
  }, [user.role]);
  const greeting = user.name?.split(" ").slice(-1)[0] || user.name;

  if (user.role === "teacher") return <>
    <div className="welcome"><div><span className="eyebrow">TEACHER WORKSPACE</span><h1>Xin chào, {greeting} 👋</h1><p>Đây là tổng quan hoạt động giảng dạy của bạn.</p></div><Link className="btn primary" to="/courses">Quản lý khóa học <ArrowUpRight size={17}/></Link></div>
    <Notice message={error}/>
    <div className="stats-grid"><Stat label="Khóa học đã tạo" value={data?.stats?.courseCount} Icon={BookOpen} bg="#eef0ff"/><Stat label="Lượt sinh viên ghi danh" value={data?.stats?.enrollmentCount} Icon={Users} bg="#e8f8f1"/><Stat label="Bài tập đã giao" value={data?.stats?.assignmentCount} Icon={ClipboardList} bg="#fff4e8"/><Stat label="Bài chưa chấm" value={data?.stats?.pendingCount} Icon={Clock3} bg="#fff0f1"/></div>
    <section className="section-card"><div className="section-heading"><div><h2>Khóa học mới nhất</h2><p>Các khóa học bạn vừa tạo</p></div><Link to="/courses">Xem tất cả <ArrowUpRight size={16}/></Link></div>{data?.latestCourses?.length ? <div className="course-list">{data.latestCourses.map(course => <div className="course-row" key={course._id}><div className="course-thumb"><BookOpen/></div><div className="course-info"><b>{course.title}</b><small>{new Date(course.createdAt).toLocaleDateString("vi-VN")}</small></div><span className={`status ${course.status}`}>{course.status === "published" ? "Đã xuất bản" : "Bản nháp"}</span></div>)}</div> : <div className="empty"><Sparkles/><b>Chưa có khóa học nào</b><p>Hãy tạo khóa học đầu tiên để bắt đầu giảng dạy.</p><Link className="btn primary" to="/courses">Tạo khóa học</Link></div>}</section>
  </>;

  if (user.role === "admin") return <>
    <div className="welcome"><div><span className="eyebrow">ADMIN WORKSPACE</span><h1>Xin chào, {greeting} 👋</h1><p>Tổng quan và quản trị nền tảng ClassRoom.</p></div><Link className="btn primary" to="/users">Quản lý tài khoản <ArrowUpRight size={17}/></Link></div>
    <Notice message={error}/>
    <div className="stats-grid"><Stat label="Sinh viên" value={data?.stats?.studentCount} Icon={GraduationCap} bg="#eef0ff"/><Stat label="Giảng viên" value={data?.stats?.teacherCount} Icon={Users} bg="#e8f8f1"/><Stat label="Khóa học" value={data?.stats?.courseCount} Icon={BookOpen} bg="#fff4e8"/><Stat label="Bài tập" value={data?.stats?.assignmentCount} Icon={ClipboardList} bg="#fff0f1"/></div>
    <div className="quick-grid"><Link className="section-card quick-card" to="/users"><Users/><b>Quản lý tài khoản</b><span>Tạo, khóa, mở khóa và xóa tài khoản.</span></Link><Link className="section-card quick-card" to="/courses"><BookOpen/><b>Quản lý khóa học</b><span>Xem và quản lý toàn bộ khóa học.</span></Link><Link className="section-card quick-card" to="/categories"><Tags/><b>Danh mục</b><span>Quản lý danh mục khóa học.</span></Link></div>
    <section className="section-card"><div className="section-heading"><div><h2>Tài khoản mới</h2><p>Những tài khoản vừa tham gia hệ thống</p></div><Link to="/users">Xem tất cả <ArrowUpRight size={16}/></Link></div><div className="table-wrap"><table><thead><tr><th>Họ tên</th><th>Email</th><th>Vai trò</th><th>Trạng thái</th></tr></thead><tbody>{(data?.latestUsers || []).map(item => <tr key={item._id}><td>{item.name}</td><td>{item.email}</td><td>{item.role}</td><td>{item.isActive ? "Hoạt động" : "Đã khóa"}</td></tr>)}</tbody></table></div></section>
  </>;

  return <>
    <div className="welcome"><div><span className="eyebrow">STUDENT WORKSPACE</span><h1>Chào mừng, {greeting} 👋</h1><p>Sẵn sàng khám phá kiến thức mới hôm nay?</p></div><Link className="btn primary" to="/courses">Khám phá khóa học <ArrowUpRight size={17}/></Link></div>
    <Notice message={error}/>
    <div className="stats-grid student-stats"><Stat label="Khóa học đã ghi danh" value={data?.stats?.enrollmentCount} Icon={GraduationCap} bg="#eef0ff"/><Stat label="Bài tập cần làm" value={Math.max(0, (data?.stats?.assignmentCount ?? 0) - (data?.stats?.submittedCount ?? 0))} Icon={ClipboardList} bg="#fff4e8"/><Stat label="Bài đã nộp" value={data?.stats?.submittedCount} Icon={UserCheck} bg="#e8f8f1"/><Stat label="Bài đã được chấm" value={data?.stats?.gradedCount} Icon={CheckCircle2} bg="#fff0f1"/></div>
    <div className="student-hero"><div><span className="eyebrow">YOUR LEARNING SPACE</span><h2>Học tập theo cách<br/>của chính bạn.</h2><p>Khám phá khóa học, theo dõi tiến độ và hoàn thành mục tiêu.</p><Link className="btn light" to="/learning">Tiếp tục học tập</Link></div><div className="hero-art"><div className="hero-circle">✦</div><BookOpen size={112}/></div></div>
    <section className="section-card"><div className="section-heading"><div><h2>Khóa học gần đây</h2><p>Tiếp tục hành trình học tập của bạn.</p></div><Link to="/learning">Xem tất cả <ArrowUpRight size={16}/></Link></div>{data?.recentEnrollments?.length ? <div className="course-list">{data.recentEnrollments.map(row => <div className="course-row" key={row._id}><div className="course-thumb"><BookOpen/></div><div className="course-info"><b>{row.course?.title || "Khóa học đã bị xóa"}</b><small>Giảng viên: {row.course?.teacher?.name || "Đang cập nhật"}</small><div className="progress-track"><span style={{ width: `${row.progress}%` }}/></div></div><span>{row.progress}%</span></div>)}</div> : <div className="empty"><BookOpen/><b>Bạn chưa ghi danh khóa học nào</b><p>Khám phá danh sách khóa học đang mở để bắt đầu.</p><Link className="btn primary" to="/courses">Khám phá khóa học</Link></div>}</section>
  </>;
}
