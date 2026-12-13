const mongoose = require("mongoose");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");

exports.enroll = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.courseId)) return res.status(400).json({ message: "ID khóa học không hợp lệ." });
  const course = await Course.findOne({ _id: req.params.courseId, status: "published" });
  if (!course) return res.status(404).json({ message: "Khóa học không tồn tại hoặc chưa được xuất bản." });
  try {
    const enrollment = await Enrollment.create({ student: req.user._id, course: course._id });
    return res.status(201).json({ message: "Ghi danh thành công.", enrollment });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "Bạn đã ghi danh khóa học này rồi." });
    throw error;
  }
};

exports.myEnrollments = async (req, res) => {
  const enrollments = await Enrollment.find({ student: req.user._id })
    .populate({ path: "course", populate: [{ path: "teacher", select: "name email" }, { path: "category", select: "name" }] })
    .sort({ createdAt: -1 });
  res.json({ enrollments });
};

exports.updateProgress = async (req, res) => {
  const progress = Number(req.body.progress);
  if (!Number.isFinite(progress) || progress < 0 || progress > 100) {
    return res.status(400).json({ message: "Tiến độ phải nằm trong khoảng 0 đến 100." });
  }
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "ID ghi danh không hợp lệ." });
  const enrollment = await Enrollment.findOne({ _id: req.params.id, student: req.user._id });
  if (!enrollment) return res.status(404).json({ message: "Không tìm thấy ghi danh của bạn." });
  enrollment.progress = progress;
  enrollment.status = progress === 100 ? "completed" : "active";
  await enrollment.save();
  res.json({ message: "Đã cập nhật tiến độ.", enrollment });
};
