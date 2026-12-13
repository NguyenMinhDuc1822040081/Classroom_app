import { useEffect,useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen } from "lucide-react";
import api from "../api";
export default function MyLearning(){
 const [items,setItems]=useState([]);const [error,setError]=useState("");
 useEffect(()=>{api.get("/enrollments/my").then(r=>setItems(r.data.enrollments)).catch(e=>setError(e.response?.data?.message||"Không tải được dữ liệu."));},[]);
 return <><div className="page-title"><div><span className="eyebrow">MY LEARNING</span><h1>Khóa học của tôi</h1><p>Theo dõi hành trình học tập của bạn.</p></div></div>{error&&<div className="notice error">{error}</div>}<div className="course-grid">{items.map(en=><article className="course-card" key={en._id}><div className="course-cover">{en.course?.thumbnail?<img src={en.course.thumbnail} alt=""/>:<div className="cover-placeholder"><BookOpen size={42}/></div>}</div><div className="course-card-body"><h3>{en.course?.title||"Khóa học đã bị xóa"}</h3><p>{en.course?.description}</p><div className="progress-track"><span style={{width:`${en.progress}%`}}/></div><small>{en.progress}% hoàn thành</small><Link className="btn primary full" to={`/courses/${en.course?._id}`}>Tiếp tục học</Link></div></article>)}</div>{!items.length&&!error&&<div className="empty"><BookOpen/><b>Bạn chưa ghi danh khóa học nào</b><Link to="/courses" className="btn primary">Khám phá khóa học</Link></div>}</>;
}
