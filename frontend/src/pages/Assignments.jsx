import { useEffect, useState } from "react";
import { ClipboardList, Send, Star, FileText, Pencil, Trash2 } from "lucide-react";
import api from "../api";
import { useAuth } from "../auth";
import Notice from "../components/Notice";

export default function Assignments() {
  const { user } = useAuth();
  const isTeacher = user.role === "teacher";
  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState("");
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({ title: "", description: "", deadline: "" });
  const [editingId, setEditingId] = useState(null);
  const [answers, setAnswers] = useState({});
  const [grades, setGrades] = useState({});
  const [loading, setLoading] = useState(false);

  const loadAssignments = async (id) => {
    if (!id) { setItems([]); return; }
    try {
      const response = await api.get(`/assignments/course/${id}`);
      setItems(response.data.assignments || []);
      setError("");
    } catch (err) { setItems([]); setError(err.response?.data?.message || "Không tải được bài tập."); }
  };

  useEffect(() => {
    const loadCourses = async () => {
      try {
        const response = await api.get(isTeacher ? "/courses" : "/enrollments/my");
        const list = isTeacher ? response.data.courses : response.data.enrollments.map((row) => row.course).filter(Boolean);
        setCourses(list);
        if (list.length) setCourseId(list[0]._id);
      } catch (err) { setError(err.response?.data?.message || "Không tải được danh sách khóa học."); }
    };
    loadCourses();
  }, [isTeacher]);
  useEffect(() => { loadAssignments(courseId); }, [courseId]);

  const createAssignment = async (event) => {
    event.preventDefault(); setLoading(true); setError("");
    try {
      if (editingId) await api.put(`/assignments/${editingId}`, form);
      else await api.post("/assignments", { ...form, course: courseId });
      setForm({ title: "", description: "", deadline: "" }); setEditingId(null);
      setMessage(editingId ? "Đã cập nhật bài tập." : "Đã giao bài tập cho sinh viên trong khóa học.");
      await loadAssignments(courseId);
    } catch (err) { setError(err.response?.data?.message || "Không thể lưu bài tập."); }
    finally { setLoading(false); }
  };

  const editAssignment = assignment => {
    setEditingId(assignment._id);
    setForm({ title: assignment.title, description: assignment.description, deadline: new Date(assignment.deadline).toISOString().slice(0, 16) });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteAssignment = async assignmentId => {
    if (!window.confirm("Xóa bài tập này và toàn bộ bài nộp liên quan?")) return;
    try { await api.delete(`/assignments/${assignmentId}`); setMessage("Đã xóa bài tập."); await loadAssignments(courseId); }
    catch (err) { setError(err.response?.data?.message || "Không xóa được bài tập."); }
  };

  const submitAssignment = async (assignmentId) => {
    const answer = answers[assignmentId] || { content: "", fileUrl: "" };
    setLoading(true); setError("");
    try {
      await api.post(`/assignments/${assignmentId}/submit`, answer);
      setMessage("Nộp bài thành công. Bạn có thể xem điểm và nhận xét tại đây sau khi giảng viên chấm.");
      await loadAssignments(courseId);
    } catch (err) { setError(err.response?.data?.message || "Nộp bài thất bại."); }
    finally { setLoading(false); }
  };

  const gradeSubmission = async (assignmentId, submissionId) => {
    const grade = grades[submissionId] || { score: "", feedback: "" };
    if (grade.score === "" || Number(grade.score) < 0 || Number(grade.score) > 10) {
      setError("Điểm phải nằm trong khoảng 0 đến 10."); return;
    }
    setLoading(true); setError("");
    try {
      await api.patch(`/assignments/${assignmentId}/grade/${submissionId}`, { score: Number(grade.score), feedback: grade.feedback });
      setMessage("Đã lưu điểm và nhận xét.");
      await loadAssignments(courseId);
    } catch (err) { setError(err.response?.data?.message || "Chấm điểm thất bại."); }
    finally { setLoading(false); }
  };

  return <>
    <div className="page-title"><div><span className="eyebrow">ASSIGNMENTS</span><h1>{isTeacher ? "Quản lý bài tập" : "Bài tập của tôi"}</h1><p>{isTeacher ? "Giao bài, xem bài nộp và chấm điểm cho sinh viên." : "Theo dõi hạn nộp, nộp bài và xem kết quả."}</p></div></div>
    <Notice message={error}/><Notice type="success" message={message}/>
    <section className="section-card"><label>Chọn khóa học<select value={courseId} onChange={(event) => setCourseId(event.target.value)}><option value="">-- Chọn khóa học --</option>{courses.map((course) => <option value={course._id} key={course._id}>{course.title}</option>)}</select></label>
      {!courses.length && <div className="empty"><ClipboardList/><b>{isTeacher ? "Bạn chưa tạo khóa học" : "Bạn chưa ghi danh khóa học nào"}</b><p>{isTeacher ? "Hãy tạo và xuất bản khóa học trước khi giao bài tập." : "Ghi danh một khóa học để xem bài tập của lớp."}</p></div>}
    </section>

    {isTeacher && courseId && <form className="form-card" onSubmit={createAssignment}><h3>{editingId ? "Chỉnh sửa bài tập" : "Tạo bài tập mới"}</h3><div className="form-grid">
      <label>Tiêu đề bài tập<input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Ví dụ: Bài tập thực hành React"/></label>
      <label>Hạn nộp<input required type="datetime-local" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })}/></label>
      <label className="span-2">Mô tả<textarea required rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Mô tả yêu cầu và tiêu chí bài tập..."/></label>
    </div><div className="form-actions">{editingId && <button type="button" className="btn ghost" onClick={() => { setEditingId(null); setForm({ title: "", description: "", deadline: "" }); }}>Hủy sửa</button>}<button className="btn primary" disabled={loading}>{editingId ? "Lưu thay đổi" : "Giao bài tập"}</button></div></form>}

    <div className="assignment-list">{items.map((assignment) => {
      const ownSubmission = assignment.submissions?.[0];
      const isOverdue = new Date(assignment.deadline).getTime() < Date.now();
      return <article className="section-card assignment-card" key={assignment._id}>
        <div className="section-heading"><div><span className="eyebrow">{assignment.course?.title || "BÀI TẬP"}</span><h3>{assignment.title}</h3><p>{assignment.description}</p><small>Hạn nộp: {new Date(assignment.deadline).toLocaleString("vi-VN")}</small></div><div className="inline-actions">{isTeacher && <><button className="icon-btn" title="Sửa bài tập" onClick={() => editAssignment(assignment)}><Pencil size={15}/></button><button className="icon-btn danger" title="Xóa bài tập" onClick={() => deleteAssignment(assignment._id)}><Trash2 size={15}/></button></>}<span className={`status ${isOverdue ? "draft" : "published"}`}>{isOverdue ? "Đã hết hạn" : "Đang nhận bài"}</span></div></div>
        {!isTeacher ? <div className="submit-area">
          {ownSubmission ? <div className="submission-result"><b><FileText size={16}/> Bài nộp của bạn</b><p>{ownSubmission.content || "Đã gửi liên kết tệp."}</p>{ownSubmission.fileUrl && <a href={ownSubmission.fileUrl} target="_blank" rel="noreferrer">Mở tệp đã nộp</a>}<p>Thời gian nộp: {new Date(ownSubmission.submittedAt).toLocaleString("vi-VN")}</p>{ownSubmission.score === null || ownSubmission.score === undefined ? <span className="muted">Đang chờ giảng viên chấm điểm.</span> : <div className="grade-result"><b><Star size={16}/> Điểm: {ownSubmission.score}/10</b><p>{ownSubmission.feedback || "Giảng viên chưa có nhận xét."}</p></div>}</div> : <><label>Nội dung bài làm<textarea rows="4" value={answers[assignment._id]?.content || ""} onChange={(e) => setAnswers({ ...answers, [assignment._id]: { ...answers[assignment._id], content: e.target.value } })} placeholder="Nhập câu trả lời hoặc nội dung bài làm..."/></label><label>Liên kết tệp (nếu có)<input value={answers[assignment._id]?.fileUrl || ""} onChange={(e) => setAnswers({ ...answers, [assignment._id]: { ...answers[assignment._id], fileUrl: e.target.value } })} placeholder="https://..."/></label><button className="btn primary" disabled={loading || isOverdue} onClick={() => submitAssignment(assignment._id)}><Send size={16}/> Nộp bài</button></>}
        </div> : <div className="submissions-list">{assignment.submissions?.length ? assignment.submissions.map((submission) => <div className="submission-row" key={submission._id}><div className="submission-main"><b>{submission.student?.name || "Sinh viên"}</b><small>{submission.student?.email || ""} · {new Date(submission.submittedAt).toLocaleString("vi-VN")}</small><p>{submission.content || "Không có nội dung văn bản."}</p>{submission.fileUrl && <a href={submission.fileUrl} target="_blank" rel="noreferrer">Mở tệp bài nộp</a>}</div><div className="grade-form"><label>Điểm /10<input type="number" min="0" max="10" step="0.25" value={grades[submission._id]?.score ?? submission.score ?? ""} onChange={(e) => setGrades({ ...grades, [submission._id]: { ...grades[submission._id], score: e.target.value, feedback: grades[submission._id]?.feedback ?? submission.feedback ?? "" } })}/></label><label>Nhận xét<textarea rows="2" value={grades[submission._id]?.feedback ?? submission.feedback ?? ""} onChange={(e) => setGrades({ ...grades, [submission._id]: { ...grades[submission._id], score: grades[submission._id]?.score ?? submission.score ?? "", feedback: e.target.value } })}/></label><button className="btn secondary" disabled={loading} onClick={() => gradeSubmission(assignment._id, submission._id)}>Lưu điểm</button></div></div>) : <p className="muted">Chưa có sinh viên nộp bài.</p>}</div>}
      </article>;
    })}{courseId && !items.length && <div className="empty"><ClipboardList/><b>Chưa có bài tập</b><p>{isTeacher ? "Tạo bài tập đầu tiên cho khóa học này." : "Giảng viên chưa giao bài tập cho khóa học này."}</p></div>}</div>
  </>;
}
