import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen } from "lucide-react";
import { useAuth } from "../auth";
import Notice from "../components/Notice";
export default function Register() {
  const { register } = useAuth(); const navigate = useNavigate();
  const [form,setForm] = useState({name:"",email:"",password:""}); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
  const submit=async e=>{e.preventDefault();setError("");setBusy(true);try{await register(form);navigate("/");}catch(err){setError(err.response?.data?.message||"Đăng ký thất bại.");}finally{setBusy(false);}};
  return <div className="auth-page"><div className="auth-visual"><div className="auth-brand"><BookOpen/> ClassRoom</div><div><span className="eyebrow">START YOUR JOURNEY</span><h1>Không ngừng học hỏi.<br/>Không ngừng phát triển.</h1><p>Tạo tài khoản để khám phá các khóa học và kết nối với cộng đồng học tập.</p></div><div className="visual-foot">© 2026 ClassRoom Learning Platform</div></div><div className="auth-panel"><form className="auth-card" onSubmit={submit}><div className="auth-icon"><BookOpen/></div><span className="eyebrow">THAM GIA CLASSROOM</span><h2>Tạo tài khoản</h2><p className="muted">Tài khoản đăng ký mới mặc định là sinh viên.</p><Notice message={error}/><label>Họ và tên</label><input required placeholder="Nguyễn Văn A" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/><label>Email</label><input type="email" required placeholder="name@example.com" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/><label>Mật khẩu</label><input type="password" minLength="6" required placeholder="Tối thiểu 6 ký tự" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/><button className="btn primary full" disabled={busy}>{busy?"Đang tạo tài khoản...":"Đăng ký"}</button><p className="auth-switch">Đã có tài khoản? <Link to="/login">Đăng nhập</Link></p></form></div></div>;
}
