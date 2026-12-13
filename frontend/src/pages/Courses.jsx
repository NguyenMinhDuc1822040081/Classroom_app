import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search, BookOpen, Trash2, ArrowUpRight, Pencil, X } from "lucide-react";
import api from "../api";
import { useAuth } from "../auth";
import Notice from "../components/Notice";

const emptyForm = () => ({
  title: "", description: "", thumbnail: "", category: "", status: "draft",
  lessons: [{ title: "", description: "", videoUrl: "", documentUrl: "", order: 1 }]
});

export default function Courses() {
  const { user } = useAuth();
  const canManage = ["teacher", "admin"].includes(user.role);
  const canCreate = user.role === "teacher";
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm());

  const load = async () => {
    try {
      const response = await api.get("/courses", { params: { search } });
      setCourses(response.data.courses || []);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Không tải được danh sách khóa học.");
    }
  };
  useEffect(() => { load(); api.get("/courses/categories").then(r => setCategories(r.data.categories || [])).catch(() => {}); }, [search]);

  const openCreate = () => { setEditingId(null); setForm(emptyForm()); setShowForm(true); };
  const openEdit = (course) => {
    setEditingId(course._id);
    setForm({
      title: course.title || "", description: course.description || "", thumbnail: course.thumbnail || "",
      status: course.status || "draft", category: course.category?._id || course.category || "",
      lessons: course.lessons?.length ? course.lessons.map((lesson, index) => ({ ...lesson, order: lesson.order || index + 1 })) : emptyForm().lessons
    });
    setShowForm(true);
  };
  const updateLesson = (index, key, value) => setForm((current) => ({
    ...current, lessons: current.lessons.map((lesson, i) => i === index ? { ...lesson, [key]: value } : lesson)
  }));
  const addLesson = () => setForm((current) => ({
    ...current, lessons: [...current.lessons, { title: "", description: "", videoUrl: "", documentUrl: "", order: current.lessons.length + 1 }]
  }));
  const removeLesson = (index) => setForm((current) => ({
    ...current, lessons: current.lessons.filter((_, i) => i !== index).map((lesson, i) => ({ ...lesson, order: i + 1 }))
  }));

  const saveCourse = async (event) => {
    event.preventDefault();
    const payload = { ...form, lessons: form.lessons.filter((lesson) => lesson.title.trim()) };
    try {
      if (editingId) {
        await api.put(`/courses/${editingId}`, payload);
        setMessage("Đã cập nhật khóa học.");
      } else {
        await api.post("/courses", payload);
        setMessage("Đã tạo khóa học. Sinh viên có thể tìm thấy khóa học nếu bạn xuất bản.");
      }
      setShowForm(false); setEditingId(null); setForm(emptyForm()); await load();
    } catch (err) {
      setError(err.response?.data?.message || "Không thể lưu khóa học.");
    }
  };
  const remove = async (id) => {
    if (!window.confirm("Xóa khóa học này? Các ghi danh và bài tập thuộc khóa học cũng sẽ bị xóa.")) return;
    try { await api.delete(`/courses/${id}`); setMessage("Đã xóa khóa học."); await load(); }
    catch (err) { setError(err.response?.data?.message || "Xóa khóa học thất bại."); }
  };

  return <>
    <div className="page-title"><div><span className="eyebrow">LEARNING LIBRARY</span><h1>{user.role === "teacher" ? "Khóa học của tôi" : user.role === "admin" ? "Tất cả khóa học" : "Khám phá khóa học"}</h1><p>{user.role === "student" ? "Chọn khóa học phù hợp và ghi danh để bắt đầu học." : "Tạo nội dung, quản lý bài học và xuất bản khóa học."}</p></div>
      {canCreate && <button className="btn primary" onClick={openCreate}><Plus size={18}/> Tạo khóa học</button>}
    </div>
    <Notice message={error}/><Notice type="success" message={message}/>
    {showForm && <form className="form-card" onSubmit={saveCourse}>
      <div className="section-heading"><h3>{editingId ? "Chỉnh sửa khóa học" : "Tạo khóa học mới"}</h3><button type="button" className="icon-btn" onClick={() => setShowForm(false)}><X size={17}/></button></div>
      <div className="form-grid">
        <label>Tên khóa học<input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}/></label>
        <label>Danh mục<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}><option value="">-- Chưa phân loại --</option>{categories.map(category => <option key={category._id} value={category._id}>{category.name}</option>)}</select></label>
        <label>Trạng thái<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="draft">Bản nháp</option><option value="published">Xuất bản</option></select></label>
        <label className="span-2">Mô tả<textarea required rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}/></label>
        <label className="span-2">Ảnh đại diện (URL)<input value={form.thumbnail} onChange={(e) => setForm({ ...form, thumbnail: e.target.value })} placeholder="https://..."/></label>
      </div>
      <div className="section-heading"><h3>Nội dung bài học</h3><button type="button" className="btn secondary" onClick={addLesson}><Plus size={16}/> Thêm bài học</button></div>
      {form.lessons.map((lesson, index) => <div className="lesson-editor" key={index}>
        <div className="section-heading"><b>Bài học {index + 1}</b>{form.lessons.length > 1 && <button type="button" className="icon-btn danger" onClick={() => removeLesson(index)}><Trash2 size={16}/></button>}</div>
        <div className="form-grid">
          <label className="span-2">Tiêu đề<input value={lesson.title} onChange={(e) => updateLesson(index, "title", e.target.value)} placeholder="Ví dụ: Giới thiệu ReactJS"/></label>
          <label className="span-2">Mô tả<input value={lesson.description} onChange={(e) => updateLesson(index, "description", e.target.value)}/></label>
          <label>Video URL<input value={lesson.videoUrl} onChange={(e) => updateLesson(index, "videoUrl", e.target.value)} placeholder="https://..."/></label>
          <label>Tài liệu URL<input value={lesson.documentUrl} onChange={(e) => updateLesson(index, "documentUrl", e.target.value)} placeholder="https://..."/></label>
        </div>
      </div>)}
      <div className="form-actions"><button type="button" className="btn ghost" onClick={() => setShowForm(false)}>Hủy</button><button className="btn primary">{editingId ? "Lưu thay đổi" : "Tạo khóa học"}</button></div>
    </form>}
    <div className="toolbar"><div className="search-box"><Search size={18}/><input placeholder="Tìm kiếm khóa học..." value={search} onChange={(e) => setSearch(e.target.value)}/></div><span>{courses.length} khóa học</span></div>
    <div className="course-grid">{courses.map((course) => <article className="course-card" key={course._id}>
      <div className="course-cover">{course.thumbnail ? <img src={course.thumbnail} alt={course.title}/> : <div className="cover-placeholder"><BookOpen size={42}/></div>}<span className={`status ${course.status}`}>{course.status === "published" ? "Đã xuất bản" : "Bản nháp"}</span></div>
      <div className="course-card-body"><small>{course.category?.name || "Khóa học"}</small><h3>{course.title}</h3><p>{course.description}</p><div className="course-card-foot"><span>{course.teacher?.name || "Giảng viên"}</span><div className="inline-actions"><Link to={`/courses/${course._id}`} className="icon-btn" title="Chi tiết"><ArrowUpRight size={17}/></Link>{canManage && <button className="icon-btn" onClick={() => openEdit(course)} title="Chỉnh sửa"><Pencil size={16}/></button>}{canManage && <button className="icon-btn danger" onClick={() => remove(course._id)} title="Xóa"><Trash2 size={16}/></button>}</div></div>
      {user.role === "student" && <small>{course.isEnrolled ? "Bạn đã ghi danh" : `${course.lessons?.length || 0} bài học`}</small>}
      </div></article>)}</div>
    {!courses.length && <div className="empty"><BookOpen/><b>Chưa có khóa học phù hợp</b><p>{user.role === "student" ? "Hiện chưa có khóa học được xuất bản. Hãy quay lại sau hoặc liên hệ giảng viên." : "Hãy tạo khóa học đầu tiên để bắt đầu."}</p></div>}
  </>;
}
