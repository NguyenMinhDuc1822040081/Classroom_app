const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { normalizeRole } = require("../middleware/auth");

function makeToken(user) {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET chưa được cấu hình.");
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d"
  });
}
function publicUser(user) {
  return { id: user._id, _id: user._id, name: user.name, email: user.email, role: normalizeRole(user.role), isActive: user.isActive };
}

exports.register = async (req, res) => {
  const { name, email, password } = req.body;
  if (typeof name !== "string" || typeof email !== "string" || typeof password !== "string" || !name.trim() || !email.trim() || !password) {
    return res.status(400).json({ message: "Vui lòng nhập họ tên, email và mật khẩu." });
  }
  if (password.length < 6) return res.status(400).json({ message: "Mật khẩu phải có ít nhất 6 ký tự." });
  const normalizedEmail = email.toLowerCase().trim();
  if (await User.findOne({ email: normalizedEmail })) return res.status(409).json({ message: "Email đã được sử dụng." });
  const hash = await bcrypt.hash(password, 12);
  const user = await User.create({ name: name.trim(), email: normalizedEmail, password: hash, role: "student" });
  res.status(201).json({ message: "Đăng ký thành công.", token: makeToken(user), user: publicUser(user) });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
    return res.status(400).json({ message: "Vui lòng nhập email và mật khẩu." });
  }
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: "Email hoặc mật khẩu không chính xác." });
  }
  if (!user.isActive) return res.status(403).json({ message: "Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên." });
  res.json({ message: "Đăng nhập thành công.", token: makeToken(user), user: publicUser(user) });
};

exports.me = async (req, res) => res.json({ user: publicUser(req.user) });
