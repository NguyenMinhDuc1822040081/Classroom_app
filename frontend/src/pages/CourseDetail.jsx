import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, BookOpen, FileText, Video, LockKeyhole, CheckCircle2 } from "lucide-react";
import api from "../api";
import { useAuth } from "../auth";
import Notice from "../components/Notice";

export default function CourseDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [enrollment, setEnrollment] = useState(null);
  const [lessonCount, setLessonCount] = useState(0);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const response = await api.get(`/courses/${id}`);
      setCourse(response.data.course);
      setIsEnrolled(Boolean(response.data.isEnrolled));
      setEnrollment(response.data.enrollment || null);
      setLessonCount(response.data.lessonCount || 0);
      setError("");
    } catch (err) { setError(err.response?.data?.message || "Không tải được khóa học."); }
  };
  useEffect(() => { load(); }, [id]);

  const enroll = async () => {
    setBusy(true); setError("");
    try {
      await api.post(`/enrollments/${id}`);
      setMessage("Ghi danh thành công! Nội dung bài học đã được mở.");
      await load();
    } catch (err) { setError(err.response?.data?.message || "Ghi danh thất bại."); }
    finally { setBusy(false); }
  };

  const markCompleted = async () => {
    if (!enrollment?._id) return;
    try {
      await api.patch(`/enrollments/${enrollment._id}/progress`, { progress: 100 });
      setEnrollment({ ...enrollment, progress: 100, status: "completed" });
      setMessage("Chúc mừng! Bạn đã hoàn thành khóa học.");
    } catch (err) { setError(err.response?.data?.message || "Không cập nhật được tiến độ."); }
  };

  if (!course) return <><Link className="back-link" to="/courses"><ArrowLeft size={17}/> Quay lại</Link><Notice message={error}/></>;
  const canSeeLessons = user.role !== "student" || isEnrolled;

  return <>
    <Link className="back-link" to="/courses"><ArrowLeft size={17}/> Quay lại khóa học</Link>
    <Notice message={error}/><Notice type="success" message={message}/>
    <div className="detail-hero">{course.thumbnail && <img src={course.thumbnail} alt={course.title}/>}<div><span className="eyebrow">COURSE DETAIL</span><h1>{course.title}</h1><p>{course.description}</p><small>Giảng viên: {course.teacher?.name || "Đang cập nhật"}</small>
      {user.role === "student" && !isEnrolled && <button disabled={busy} className="btn primary" onClick={enroll}>{busy ? "Đang ghi danh..." : "Ghi danh khóa học"}</button>}
      {user.role === "student" && isEnrolled && <div className="enrolled-label"><CheckCircle2 size={17}/> Bạn đã ghi danh khóa học này</div>}
      {user.role === "student" && isEnrolled && <button className="btn secondary" onClick={() => navigate("/assignments")}>Xem bài tập</button>}
    </div></div>
    <section className="section-card"><div className="section-heading"><div><h2>Nội dung khóa học</h2><p>{lessonCount} bài học</p></div></div>
      {!canSeeLessons ? <div className="locked-course"><LockKeyhole size={28}/><b>Nội dung đang khóa</b><p>Ghi danh khóa học để xem video, tài liệu và bài học.</p></div> : course.lessons?.length ? course.lessons.map((lesson, index) => <div className="lesson-row" key={lesson._id || index}><div className="lesson-number">{index + 1}</div><div><b>{lesson.title}</b><p>{lesson.description}</p><div className="lesson-links">{lesson.videoUrl && <a href={lesson.videoUrl} target="_blank" rel="noreferrer"><Video size={15}/> Video</a>}{lesson.documentUrl && <a href={lesson.documentUrl} target="_blank" rel="noreferrer"><FileText size={15}/> Tài liệu</a>}</div></div></div>) : <div className="empty"><BookOpen/><p>Giảng viên chưa thêm bài học.</p></div>}
      {user.role === "student" && isEnrolled && enrollment?.progress !== 100 && lessonCount > 0 && <button className="btn primary" onClick={markCompleted}>Đánh dấu hoàn thành khóa học</button>}
      {user.role === "student" && enrollment?.progress === 100 && <p className="enrolled-label"><CheckCircle2 size={17}/> Đã hoàn thành 100%</p>}
    </section>
  </>;
}
