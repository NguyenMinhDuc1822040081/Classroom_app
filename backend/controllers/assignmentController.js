const mongoose = require("mongoose");
const Assignment = require("../models/Assignment");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");

exports.createAssignment = async (req, res) => {
  const { title, description, course: courseId, deadline } = req.body;
  if (!title?.trim() || !description?.trim() || !courseId || !deadline) {
    return res.status(400).json({ message: "Vui lòng nhập tiêu đề, mô tả, khóa học và hạn nộp." });
  }
  if (!mongoose.isValidObjectId(courseId) || Number.isNaN(new Date(deadline).getTime())) {
    return res.status(400).json({ message: "Khóa học hoặc hạn nộp không hợp lệ." });
  }
  const ownedCourse = await Course.findOne({ _id: courseId, teacher: req.user._id });
  if (!ownedCourse) return res.status(404).json({ message: "Bạn chỉ có thể giao bài trong khóa học do mình tạo." });
  const assignment = await Assignment.create({
    title: title.trim(), description: description.trim(), course: courseId,
    teacher: req.user._id, deadline: new Date(deadline), submissions: []
  });
  res.status(201).json({ message: "Đã giao bài tập.", assignment });
};

exports.courseAssignments = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.courseId)) return res.status(400).json({ message: "ID khóa học không hợp lệ." });
  const course = await Course.findById(req.params.courseId);
  if (!course) return res.status(404).json({ message: "Không tìm thấy khóa học." });

  const filter = { course: course._id };
  if (req.user.role === "teacher") {
    if (String(course.teacher) !== String(req.user._id)) return res.status(403).json({ message: "Bạn không quản lý khóa học này." });
    filter.teacher = req.user._id;
  } else if (req.user.role === "student") {
    const enrolled = await Enrollment.exists({ student: req.user._id, course: course._id });
    if (!enrolled) return res.status(403).json({ message: "Bạn cần ghi danh khóa học trước khi xem bài tập." });
  }

  let query = Assignment.find(filter).populate("course", "title").sort({ deadline: 1 });
  if (req.user.role === "teacher" || req.user.role === "admin") {
    query = query.populate("submissions.student", "name email");
  }
  const assignments = await query;

  if (req.user.role === "student") {
    const safeAssignments = assignments.map((assignment) => {
      const object = assignment.toObject();
      object.submissions = assignment.submissions.filter((submission) => String(submission.student) === String(req.user._id));
      return object;
    });
    return res.json({ assignments: safeAssignments });
  }
  res.json({ assignments });
};

exports.submitAssignment = async (req, res) => {
  const { content = "", fileUrl = "" } = req.body;
  if (typeof content !== "string" || typeof fileUrl !== "string") {
    return res.status(400).json({ message: "Nội dung bài nộp không hợp lệ." });
  }
  if (!content.trim() && !fileUrl.trim()) {
    return res.status(400).json({ message: "Hãy nhập nội dung bài làm hoặc đường dẫn tệp." });
  }
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "ID bài tập không hợp lệ." });
  const assignment = await Assignment.findById(req.params.id);
  if (!assignment) return res.status(404).json({ message: "Không tìm thấy bài tập." });
  const enrolled = await Enrollment.exists({ student: req.user._id, course: assignment.course });
  if (!enrolled) return res.status(403).json({ message: "Bạn chưa ghi danh khóa học này." });
  if (Date.now() > assignment.deadline.getTime()) return res.status(400).json({ message: "Đã quá hạn nộp bài." });

  const existing = assignment.submissions.find((submission) => String(submission.student) === String(req.user._id));
  if (existing) {
    existing.content = content.trim();
    existing.fileUrl = fileUrl.trim();
    existing.submittedAt = new Date();
    existing.score = null;
    existing.feedback = "";
  } else {
    assignment.submissions.push({ student: req.user._id, content: content.trim(), fileUrl: fileUrl.trim() });
  }
  await assignment.save();
  res.json({ message: "Nộp bài thành công." });
};

exports.gradeSubmission = async (req, res) => {
  const score = Number(req.body.score);
  const feedback = typeof req.body.feedback === "string" ? req.body.feedback : "";
  if (!Number.isFinite(score) || score < 0 || score > 10) {
    return res.status(400).json({ message: "Điểm phải là số từ 0 đến 10." });
  }
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "ID bài tập không hợp lệ." });
  const assignment = await Assignment.findOne({ _id: req.params.id, teacher: req.user._id });
  if (!assignment) return res.status(404).json({ message: "Không tìm thấy bài tập do bạn giao." });
  const submission = assignment.submissions.id(req.params.submissionId);
  if (!submission) return res.status(404).json({ message: "Không tìm thấy bài nộp." });
  submission.score = score;
  submission.feedback = feedback.trim();
  await assignment.save();
  res.json({ message: "Đã chấm điểm bài tập.", submission });
};

exports.updateAssignment = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "ID bài tập không hợp lệ." });
  const assignment = await Assignment.findOne({ _id: req.params.id, teacher: req.user._id });
  if (!assignment) return res.status(404).json({ message: "Không tìm thấy bài tập do bạn giao." });
  const { title, description, deadline } = req.body;
  if (title !== undefined) {
    if (typeof title !== "string" || !title.trim()) return res.status(400).json({ message: "Tiêu đề không được để trống." });
    assignment.title = title.trim();
  }
  if (description !== undefined) {
    if (typeof description !== "string" || !description.trim()) return res.status(400).json({ message: "Mô tả không được để trống." });
    assignment.description = description.trim();
  }
  if (deadline !== undefined) {
    const parsed = new Date(deadline);
    if (Number.isNaN(parsed.getTime())) return res.status(400).json({ message: "Hạn nộp không hợp lệ." });
    assignment.deadline = parsed;
  }
  await assignment.save();
  res.json({ message: "Đã cập nhật bài tập.", assignment });
};

exports.deleteAssignment = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "ID bài tập không hợp lệ." });
  const assignment = await Assignment.findOneAndDelete({ _id: req.params.id, teacher: req.user._id });
  if (!assignment) return res.status(404).json({ message: "Không tìm thấy bài tập do bạn giao." });
  res.json({ message: "Đã xóa bài tập và các bài nộp thuộc bài tập này." });
};
