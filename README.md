<<<<<<< HEAD
# ClassRoom – Online Classroom (MERN)

Ứng dụng học trực tuyến với 3 vai trò: Admin, Teacher và Student.

## 1. Công nghệ
- Frontend: React 18, Vite, React Router, Axios, Lucide React.
- Backend: Node.js, Express, JWT, bcryptjs.
- Database: MongoDB + Mongoose.

## 2. Cài đặt và chạy

### Backend
Mở Terminal tại thư mục `backend` (nếu bạn đổi tên thành `code` thì dùng `cd code`):

```powershell
npm install
```

Tạo file `.env` dựa trên `.env.example`, sau đó cấu hình `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`.

```powershell
npm run dev
```

Kiểm tra: http://localhost:5000/api/health

### Frontend
Mở Terminal thứ hai tại thư mục `frontend`:

```powershell
npm install
```

Tạo `.env` từ `.env.example`, rồi chạy:

```powershell
npm run dev
```

Mở URL Vite hiển thị trong Terminal, thường là http://localhost:5173.

## 3. Vai trò và đăng nhập
- Đăng ký công khai luôn tạo tài khoản `student`.
- Admin có thể tạo tài khoản Teacher/Student tại menu **Quản lý tài khoản**.
- Không gửi role từ form đăng ký công khai; Backend luôn tự đặt role student.
- Nếu role cũ trong MongoDB là `Teacher`, `Student`, `Admin`, middleware và frontend đã chuẩn hóa chữ hoa/thường. Có thể chuẩn hóa dữ liệu trong DB bằng lệnh `npm run migrate:roles`.
- Khi thay đổi role thủ công, đăng xuất rồi đăng nhập lại để nhận user state mới.

## 4. Chức năng theo vai trò

### Admin
- Dashboard thống kê sinh viên, giảng viên, khóa học và bài tập.
- Tạo tài khoản Teacher/Student.
- Tìm kiếm, khóa/mở khóa và xóa tài khoản.
- Xem, sửa, xóa toàn bộ khóa học.
- Tạo/sửa/xóa danh mục; không xóa danh mục đang được khóa học sử dụng.

Lưu ý khi xóa tài khoản: xóa Student sẽ xóa ghi danh và bài nộp của người đó. Xóa Teacher sẽ xóa các khóa học, bài tập và ghi danh thuộc các khóa học của Teacher đó. Tài khoản Admin không thể bị xóa qua giao diện này.

### Teacher
- Dashboard: khóa học, lượt ghi danh, bài tập đã giao, bài chưa chấm.
- Tạo/sửa/xóa khóa học; thêm bài học, video URL, tài liệu URL; lưu nháp hoặc xuất bản.
- Xem danh sách sinh viên ghi danh theo từng khóa học.
- Tạo bài tập cho khóa học của mình, xem bài nộp và chấm điểm 0–10 kèm nhận xét.

### Student
- Khám phá khóa học đã xuất bản, ghi danh.
- Xem bài học và tài liệu sau khi ghi danh.
- Xem bài tập của khóa học đã ghi danh, nộp nội dung hoặc đường dẫn tệp.
- Xem điểm và nhận xét.

## 5. Luồng sử dụng thử
1. Đăng nhập Admin.
2. Vào **Quản lý tài khoản** để tạo một tài khoản Teacher và một tài khoản Student.
3. Đăng xuất, đăng nhập Teacher, tạo khóa học và xuất bản.
4. Đăng xuất, đăng nhập Student, vào Khóa học và ghi danh.
5. Đăng nhập Teacher, vào Bài tập & chấm điểm để giao bài.
6. Đăng nhập Student, nộp bài.
7. Đăng nhập Teacher, chấm điểm.
8. Đăng nhập Student để xem điểm và nhận xét.

## 6. Dữ liệu mẫu
Tạo tài khoản Teacher trước. Thêm email chính xác của Teacher vào `backend/.env`:

```env
SEED_TEACHER_EMAIL=teacher@example.com
```

Sau đó chạy tại thư mục Backend:

```powershell
npm run seed:demo
```

Lệnh tạo ba khóa học mẫu đã xuất bản và bài tập tương ứng, không tạo tài khoản hoặc mật khẩu mặc định.

## 7. API chính
- Auth: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`.
- Courses: `GET /api/courses`, `GET /api/courses/categories`, `GET /api/courses/:id`, `POST/PUT/DELETE /api/courses`.
- Roster: `GET /api/courses/:id/students` (Teacher sở hữu khóa học hoặc Admin).
- Enrollment: `POST /api/enrollments/:courseId`, `GET /api/enrollments/my`, `PATCH /api/enrollments/:id/progress`.
- Assignments: `POST /api/assignments`, `GET /api/assignments/course/:courseId`, `POST /api/assignments/:id/submit`, `PATCH /api/assignments/:id/grade/:submissionId`.
- Dashboards: `GET /api/teacher`, `GET /api/student`, `GET /api/admin/dashboard`.
- Admin users: `GET/POST /api/admin/users`, `PATCH /api/admin/users/:id/status`, `DELETE /api/admin/users/:id`.
- Admin categories: `GET/POST /api/admin/categories`, `PUT/DELETE /api/admin/categories/:id`.

## 8. Ghi chú quan trọng
- Schema Course, Enrollment và Assignment được giữ theo cấu trúc hiện tại; bài nộp vẫn nằm trong `Assignment.submissions`, không cần model Submission riêng.
- `fileUrl` hiện là đường dẫn URL, chưa phải upload file nhị phân lên máy chủ. Muốn upload PDF trực tiếp cần tích hợp Cloudinary/S3 hoặc Multer và storage phù hợp.
- Không đưa file `.env`, `node_modules` hoặc thông tin bí mật lên GitHub.
- Trước khi triển khai Internet cần HTTPS, xác minh email, quên mật khẩu, upload an toàn, audit log và kiểm thử bảo mật.
=======
# Classroom_app
>>>>>>> 09e8b208a36e1904350456d28cb77c087f60fc22
