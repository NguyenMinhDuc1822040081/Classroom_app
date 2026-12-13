const mongoose = require("mongoose");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const Assignment = require("../models/Assignment");
const Category = require("../models/Category");

const isOwnerOrAdmin = (course, user) =>
  user.role === "admin" || String(course.teacher) === String(user._id);

exports.listCategories = async (req, res) => {
  const categories = await Category.find().sort({ name: 1 }).select("name description");
  res.json({ categories });
};

exports.listCourses = async (req, res) => {
  const filter = {};
  if (req.user.role === "teacher") filter.teacher = req.user._id;
  if (req.user.role === "student") filter.status = "published";
  if (req.query.search) filter.title = { $regex: req.query.search.trim(), $options: "i" };
  if (req.query.category && mongoose.isValidObjectId(req.query.category)) filter.category = req.query.category;

  const courses = await Course.find(filter)
    .populate("teacher", "name email")
    .populate("category", "name")
    .sort({ createdAt: -1 });

  let enrolledIds = [];
  if (req.user.role === "student") {
    const rows = await Enrollment.find({ student: req.user._id }).select("course").lean();
    enrolledIds = rows.map((row) => String(row.course));
  }

  res.json({
    courses: courses.map((course) => ({
      ...course.toObject(),
      isEnrolled: enrolledIds.includes(String(course._id))
    }))
  });
};

exports.getCourse = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "ID khóa học không hợp lệ." });
  }

  const course = await Course.findById(req.params.id)
    .populate("teacher", "name email")
    .populate("category", "name");

  if (!course) return res.status(404).json({ message: "Không tìm thấy khóa học." });
  if (req.user.role === "student" && course.status !== "published") {
    return res.status(404).json({ message: "Không tìm thấy khóa học." });
  }
  if (req.user.role === "teacher" && String(course.teacher._id) !== String(req.user._id)) {
    return res.status(403).json({ message: "Bạn không có quyền xem khóa học này." });
  }

  const enrollment = req.user.role === "student"
    ? await Enrollment.findOne({ student: req.user._id, course: course._id })
    : null;
  const canViewLessons = req.user.role !== "student" || Boolean(enrollment);
  const result = course.toObject();
  if (!canViewLessons) result.lessons = [];

  res.json({
    course: result,
    isEnrolled: Boolean(enrollment),
    lessonCount: course.lessons.length,
    enrollment: enrollment || null
  });
};

exports.createCourse = async (req, res) => {
  const { title, description, thumbnail = "", category, lessons = [], status = "draft" } = req.body;
  if (!title?.trim() || !description?.trim()) {
    return res.status(400).json({ message: "Tên và mô tả khóa học là bắt buộc." });
  }
  if (!Array.isArray(lessons)) return res.status(400).json({ message: "Danh sách bài học không hợp lệ." });
  if (category && !mongoose.isValidObjectId(category)) return res.status(400).json({ message: "Danh mục không hợp lệ." });
  if (! ["draft", "published"].includes(status)) {
    return res.status(400).json({ message: "Trạng thái khóa học không hợp lệ." });
  }

  const normalizedLessons = lessons.map((lesson, index) => ({
    title: String(lesson.title || "").trim(),
    description: lesson.description || "",
    videoUrl: lesson.videoUrl || "",
    documentUrl: lesson.documentUrl || "",
    order: Number(lesson.order) || index + 1
  }));
  if (normalizedLessons.some((lesson) => !lesson.title)) {
    return res.status(400).json({ message: "Mỗi bài học phải có tiêu đề." });
  }

  const course = await Course.create({
    title: title.trim(), description: description.trim(), thumbnail,
    category: category || undefined, lessons: normalizedLessons,
    status, teacher: req.user._id
  });
  await course.populate("teacher", "name email");
  res.status(201).json({ message: "Đã tạo khóa học.", course });
};

exports.updateCourse = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "ID khóa học không hợp lệ." });
  const course = await Course.findById(req.params.id);
  if (!course || !isOwnerOrAdmin(course, req.user)) {
    return res.status(404).json({ message: "Không tìm thấy khóa học hoặc bạn không có quyền chỉnh sửa." });
  }

  const fields = ["title", "description", "thumbnail", "lessons", "status"];
  for (const key of fields) {
    if (req.body[key] !== undefined) course[key] = req.body[key];
  }
  if (req.body.category !== undefined) {
    if (req.body.category && !mongoose.isValidObjectId(req.body.category)) return res.status(400).json({ message: "Danh mục không hợp lệ." });
    course.category = req.body.category || undefined;
  }
  if (req.body.title !== undefined && !String(req.body.title).trim()) {
    return res.status(400).json({ message: "Tên khóa học không được để trống." });
  }
  if (req.body.status !== undefined && !["draft", "published"].includes(req.body.status)) {
    return res.status(400).json({ message: "Trạng thái khóa học không hợp lệ." });
  }
  await course.save();
  await course.populate("teacher", "name email");
  res.json({ message: "Đã cập nhật khóa học.", course });
};

exports.deleteCourse = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "ID khóa học không hợp lệ." });
  const course = await Course.findById(req.params.id);
  if (!course || !isOwnerOrAdmin(course, req.user)) {
    return res.status(404).json({ message: "Không tìm thấy khóa học hoặc bạn không có quyền xóa." });
  }
  await Promise.all([
    Enrollment.deleteMany({ course: course._id }),
    Assignment.deleteMany({ course: course._id }),
    course.deleteOne()
  ]);
  res.json({ message: "Đã xóa khóa học và dữ liệu ghi danh/bài tập liên quan." });
};


exports.courseStudents = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "ID khóa học không hợp lệ." });
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: "Không tìm thấy khóa học." });
  if (req.user.role !== "admin" && String(course.teacher) !== String(req.user._id)) {
    return res.status(403).json({ message: "Bạn không có quyền xem danh sách sinh viên của khóa học này." });
  }
  const enrollments = await Enrollment.find({ course: course._id })
    .populate("student", "name email isActive")
    .sort({ createdAt: -1 });
  res.json({ course: { _id: course._id, title: course.title }, enrollments });
};
