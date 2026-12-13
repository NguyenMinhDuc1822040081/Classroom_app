const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("../models/User");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const Assignment = require("../models/Assignment");
const Category = require("../models/Category");
const { normalizeRole } = require("../middleware/auth");

exports.dashboard = async (req, res) => {
  const [studentCount, teacherCount, adminCount, courseCount, enrollmentCount, assignmentCount, activeUsers, latestUsers, latestCourses] = await Promise.all([
    User.countDocuments({ role: /^student$/i }),
    User.countDocuments({ role: /^teacher$/i }),
    User.countDocuments({ role: /^admin$/i }),
    Course.countDocuments(), Enrollment.countDocuments(), Assignment.countDocuments(),
    User.countDocuments({ isActive: true }),
    User.find().select("name email role isActive createdAt").sort({ createdAt: -1 }).limit(6),
    Course.find().populate("teacher", "name").sort({ createdAt: -1 }).limit(5).select("title status createdAt teacher")
  ]);
  res.json({ stats: { studentCount, teacherCount, adminCount, courseCount, enrollmentCount, assignmentCount, activeUsers }, latestUsers: latestUsers.map(u => ({ ...u.toObject(), role: normalizeRole(u.role) })), latestCourses });
};

exports.listUsers = async (req, res) => {
  const filter = {};
  if (["student", "teacher", "admin"].includes(req.query.role)) filter.role = new RegExp(`^${req.query.role}$`, "i");
  if (req.query.search) {
    const safe = String(req.query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [{ name: { $regex: safe, $options: "i" } }, { email: { $regex: safe, $options: "i" } }];
  }
  const users = await User.find(filter).select("name email role isActive createdAt").sort({ createdAt: -1 }).lean();
  res.json({ users: users.map(user => ({ ...user, role: normalizeRole(user.role) })) });
};

exports.createUser = async (req, res) => {
  const { name, email, password, role } = req.body;
  const normalizedRole = normalizeRole(role);
  if (typeof name !== "string" || !name.trim() || typeof email !== "string" || !email.trim() || typeof password !== "string") {
    return res.status(400).json({ message: "Vui lòng nhập họ tên, email và mật khẩu." });
  }
  if (! ["student", "teacher"].includes(normalizedRole)) return res.status(400).json({ message: "Admin chỉ được tạo tài khoản Student hoặc Teacher." });
  if (password.length < 6) return res.status(400).json({ message: "Mật khẩu phải có ít nhất 6 ký tự." });
  const normalizedEmail = email.toLowerCase().trim();
  if (await User.findOne({ email: normalizedEmail })) return res.status(409).json({ message: "Email đã được sử dụng." });
  const user = await User.create({ name: name.trim(), email: normalizedEmail, password: await bcrypt.hash(password, 12), role: normalizedRole, isActive: true });
  res.status(201).json({ message: "Đã tạo tài khoản.", user: { _id: user._id, name: user.name, email: user.email, role: normalizedRole, isActive: user.isActive } });
};

exports.setUserStatus = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "ID tài khoản không hợp lệ." });
  if (String(req.user._id) === req.params.id) return res.status(400).json({ message: "Không thể tự khóa tài khoản đang sử dụng." });
  const isActive = req.body.isActive;
  if (typeof isActive !== "boolean") return res.status(400).json({ message: "isActive phải là true hoặc false." });
  const user = await User.findByIdAndUpdate(req.params.id, { isActive }, { new: true, runValidators: true }).select("name email role isActive");
  if (!user) return res.status(404).json({ message: "Không tìm thấy người dùng." });
  res.json({ message: isActive ? "Đã mở khóa tài khoản." : "Đã khóa tài khoản.", user: { ...user.toObject(), role: normalizeRole(user.role) } });
};

exports.deleteUser = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "ID tài khoản không hợp lệ." });
  if (String(req.user._id) === req.params.id) return res.status(400).json({ message: "Không thể tự xóa tài khoản đang sử dụng." });
  const target = await User.findById(req.params.id);
  if (!target) return res.status(404).json({ message: "Không tìm thấy người dùng." });
  if (normalizeRole(target.role) === "admin") return res.status(403).json({ message: "Không thể xóa tài khoản Admin bằng chức năng này." });
  const role = normalizeRole(target.role);
  if (role === "student") {
    await Enrollment.deleteMany({ student: target._id });
    await Assignment.updateMany({}, { $pull: { submissions: { student: target._id } } });
  } else if (role === "teacher") {
    const courseIds = await Course.find({ teacher: target._id }).distinct("_id");
    await Promise.all([
      Enrollment.deleteMany({ course: { $in: courseIds } }),
      Assignment.deleteMany({ teacher: target._id }),
      Course.deleteMany({ teacher: target._id })
    ]);
  }
  await target.deleteOne();
  res.json({ message: "Đã xóa tài khoản và dữ liệu phụ thuộc cần thiết để tránh dữ liệu tham chiếu bị mồ côi." });
};

exports.listCategories = async (req, res) => res.json({ categories: await Category.find().sort({ name: 1 }) });
exports.createCategory = async (req, res) => {
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
  if (!name) return res.status(400).json({ message: "Tên danh mục không được để trống." });
  try { const category = await Category.create({ name, description: req.body.description || "" }); return res.status(201).json({ message: "Đã tạo danh mục.", category }); }
  catch (error) { if (error.code === 11000) return res.status(409).json({ message: "Danh mục đã tồn tại." }); throw error; }
};
exports.updateCategory = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "ID danh mục không hợp lệ." });
  const category = await Category.findByIdAndUpdate(req.params.id, { name: String(req.body.name || "").trim(), description: req.body.description || "" }, { new: true, runValidators: true });
  if (!category) return res.status(404).json({ message: "Không tìm thấy danh mục." });
  res.json({ message: "Đã cập nhật danh mục.", category });
};
exports.deleteCategory = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "ID danh mục không hợp lệ." });
  const used = await Course.exists({ category: req.params.id });
  if (used) return res.status(409).json({ message: "Danh mục đang được khóa học sử dụng. Hãy chuyển khóa học sang danh mục khác trước." });
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) return res.status(404).json({ message: "Không tìm thấy danh mục." });
  res.json({ message: "Đã xóa danh mục." });
};
