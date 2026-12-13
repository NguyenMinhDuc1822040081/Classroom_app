const jwt = require("jsonwebtoken");
const User = require("../models/User");

const normalizeRole = (role) => String(role || "student").trim().toLowerCase();

async function protect(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    if (!header.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Bạn cần đăng nhập." });
    }
    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ message: "Backend chưa cấu hình JWT_SECRET." });
    }
    const decoded = jwt.verify(header.slice(7), process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("_id name email role isActive");
    if (!user || !user.isActive) {
      return res.status(401).json({ message: "Tài khoản không tồn tại hoặc đã bị khóa." });
    }
    // Tương thích với dữ liệu cũ có role lưu dạng Teacher/Student/Admin.
    user.role = normalizeRole(user.role);
    req.user = user;
    return next();
  } catch (error) {
    return res.status(401).json({ message: "Token không hợp lệ hoặc đã hết hạn." });
  }
}

function authorize(...roles) {
  const allowed = roles.map(normalizeRole);
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: "Bạn cần đăng nhập." });
    if (!allowed.includes(normalizeRole(req.user.role))) {
      return res.status(403).json({ message: "Bạn không có quyền truy cập chức năng này." });
    }
    next();
  };
}

module.exports = { protect, authorize, normalizeRole };
