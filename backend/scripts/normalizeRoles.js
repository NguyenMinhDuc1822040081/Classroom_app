require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");
async function run() {
  await connectDB();
  for (const role of ["admin", "teacher", "student"]) {
    const result = await User.updateMany({ $and: [{ role: new RegExp(`^${role}$`, "i") }, { role: { $ne: role } }] }, { $set: { role } });
    console.log(`${role}: đã chuẩn hóa ${result.modifiedCount} tài khoản`);
  }
  await mongoose.disconnect();
}
run().catch(async error => { console.error("Chuẩn hóa role thất bại:", error.message); await mongoose.disconnect().catch(() => {}); process.exit(1); });
