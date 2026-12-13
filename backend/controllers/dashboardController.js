const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const Assignment = require("../models/Assignment");

exports.teacherDashboard = async (req, res) => {
  const courseIds = await Course.find({ teacher: req.user._id }).distinct("_id");
  const [courseCount, enrollmentCount, assignmentCount, assignments, latestCourses] = await Promise.all([
    Course.countDocuments({ teacher: req.user._id }),
    Enrollment.countDocuments({ course: { $in: courseIds } }),
    Assignment.countDocuments({ teacher: req.user._id }),
    Assignment.find({ teacher: req.user._id }).select("submissions"),
    Course.find({ teacher: req.user._id }).sort({ createdAt: -1 }).limit(5).select("title status createdAt thumbnail")
  ]);
  const pendingCount = assignments.reduce((sum, assignment) => sum + assignment.submissions.filter(submission => submission.score === null || submission.score === undefined).length, 0);
  res.json({ stats: { courseCount, enrollmentCount, assignmentCount, pendingCount }, latestCourses });
};

exports.studentDashboard = async (req, res) => {
  const [enrollments, allCourseIds] = await Promise.all([
    Enrollment.find({ student: req.user._id }).populate({ path: "course", populate: { path: "teacher", select: "name" } }).sort({ updatedAt: -1 }).limit(5),
    Enrollment.find({ student: req.user._id }).distinct("course")
  ]);
  const [enrollmentCount, assignmentCount, submissions] = await Promise.all([
    Enrollment.countDocuments({ student: req.user._id }),
    Assignment.countDocuments({ course: { $in: allCourseIds } }),
    Assignment.find({ course: { $in: allCourseIds }, "submissions.student": req.user._id }).select("submissions")
  ]);
  let submittedCount = 0; let gradedCount = 0;
  for (const assignment of submissions) for (const submission of assignment.submissions) {
    if (String(submission.student) === String(req.user._id)) { submittedCount++; if (submission.score !== null && submission.score !== undefined) gradedCount++; }
  }
  res.json({ stats: { enrollmentCount, assignmentCount, submittedCount, gradedCount }, recentEnrollments: enrollments });
};
