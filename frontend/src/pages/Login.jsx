import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen, LockKeyhole } from "lucide-react";
import { useAuth } from "../auth";
import Notice from "../components/Notice";
export default function Login() {
  const { login } = useAuth(); const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" }); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  const submit = async e => { e.preventDefault(); setError(""); setBusy(true); try { await login(form.email, form.password); navigate("/"); } catch (err) { setError(err.response?.data?.message || "Không thể đăng nhập. Kiểm tra Backend."); } finally { setBusy(false); } };
  return <div className="auth-page"><div className="auth-visual"><div className="auth-brand"><BookOpen/> ClassRoom</div><div><span className="eyebrow">LEARN WITHOUT LIMITS</span><h1>Mỗi ngày một bài học.<br/>Mỗi bước một tương lai.</h1><p>Nền tảng kết nối giảng viên và sinh viên trong một không gian học tập hiện đại.</p></div><div className="visual-foot">© 2026 ClassRoom Learning Platform</div></div><div className="auth-panel"><form className="auth-card" onSubmit={submit}><div className="auth-icon"><LockKeyhole/></div><span className="eyebrow">CHÀO MỪNG TRỞ LẠI</span><h2>Đăng nhập</h2><p className="muted">Đăng nhập để tiếp tục hành trình học tập.</p><Notice message={error}/><label>Email</label><input type="email" required placeholder="name@example.com" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/><label>Mật khẩu</label><input type="password" required placeholder="Nhập mật khẩu" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/><button className="btn primary full" disabled={busy}>{busy ? "Đang đăng nhập..." : "Đăng nhập"}</button><p className="auth-switch">Chưa có tài khoản? <Link to="/register">Đăng ký ngay</Link></p></form></div></div>;
}
