require("dotenv").config();
const connectDB = require("../config/db");
const User = require("../models/User");
const Course = require("../models/Course");
const Assignment = require("../models/Assignment");

async function seed() {
  await connectDB();
  const email = (process.env.SEED_TEACHER_EMAIL || "").toLowerCase().trim();
  if (!email) throw new Error("Hãy khai báo SEED_TEACHER_EMAIL trong file .env.");
  const teacher = await User.findOne({ email, isActive: true });
  if (teacher && String(teacher.role).toLowerCase() !== "teacher") {
    throw new Error(`Tài khoản ${email} chưa có role teacher. Hãy sửa role thành teacher trong MongoDB.`);
  }
  if (!teacher) throw new Error(`Không tìm thấy tài khoản Teacher đang hoạt động: ${email}. Hãy tạo tài khoản và đổi role thành teacher trước.`);

  const samples = [
    {
      title: "Lập trình ReactJS từ cơ bản",
      description: "Làm quen với React, component, props, state, hooks và xây dựng giao diện web hiện đại.",
      lessons: [
        { title: "React là gì?", description: "Tổng quan React và môi trường phát triển.", order: 1 },
        { title: "Component và JSX", description: "Tạo component và sử dụng JSX.", order: 2 },
        { title: "Props và State", description: "Truyền dữ liệu và quản lý trạng thái.", order: 3 },
        { title: "React Hooks", description: "Thực hành useState và useEffect.", order: 4 }
      ],
      assignment: { title: "Bài tập React: Quản lý công việc", description: "Xây dựng ứng dụng Todo List bằng React. Yêu cầu thêm, sửa, xóa và đánh dấu công việc hoàn thành." }
    },
    {
      title: "Node.js và Express cơ bản",
      description: "Xây dựng RESTful API với Node.js, Express, middleware và xử lý lỗi.",
      lessons: [
        { title: "Giới thiệu Node.js", description: "Môi trường chạy JavaScript phía máy chủ.", order: 1 },
        { title: "Express và Routing", description: "Tạo server và thiết kế route.", order: 2 },
        { title: "Middleware và REST API", description: "Xử lý request, response và middleware.", order: 3 }
      ],
      assignment: { title: "Bài tập Express: REST API", description: "Xây dựng REST API quản lý sản phẩm với các chức năng GET, POST, PUT và DELETE." }
    },
    {
      title: "MongoDB và Mongoose",
      description: "Thiết kế dữ liệu NoSQL, xây dựng Schema và thao tác MongoDB với Mongoose.",
      lessons: [
        { title: "Cơ sở dữ liệu NoSQL", description: "Khái niệm document và collection.", order: 1 },
        { title: "MongoDB CRUD", description: "Thêm, đọc, cập nhật và xóa dữ liệu.", order: 2 },
        { title: "Mongoose Schema", description: "Định nghĩa Schema, Model và quan hệ tham chiếu.", order: 3 }
      ],
      assignment: { title: "Bài tập MongoDB: Quản lý sinh viên", description: "Thiết kế collection students và thực hiện các thao tác thêm, tìm kiếm, cập nhật và xóa sinh viên." }
    }
  ];

  for (const sample of samples) {
    let course = await Course.findOne({ title: sample.title, teacher: teacher._id });
    if (!course) {
      course = await Course.create({
        title: sample.title, description: sample.description,
        teacher: teacher._id, status: "published", lessons: sample.lessons
      });
      console.log(`Đã tạo khóa học: ${course.title}`);
    } else {
      console.log(`Đã tồn tại khóa học: ${course.title}`);
    }

    const existingAssignment = await Assignment.findOne({ title: sample.assignment.title, course: course._id, teacher: teacher._id });
    if (!existingAssignment) {
      const deadline = new Date();
      deadline.setDate(deadline.getDate() + 14);
      await Assignment.create({
        title: sample.assignment.title, description: sample.assignment.description,
        course: course._id, teacher: teacher._id, deadline
      });
      console.log(`Đã tạo bài tập: ${sample.assignment.title}`);
    } else {
      console.log(`Đã tồn tại bài tập: ${sample.assignment.title}`);
    }
  }
  console.log("Seed dữ liệu mẫu hoàn tất.");
  await require("mongoose").disconnect();
}

seed().catch(async (error) => {
  console.error("Seed thất bại:", error.message);
  await require("mongoose").disconnect().catch(() => {});
  process.exit(1);
});
