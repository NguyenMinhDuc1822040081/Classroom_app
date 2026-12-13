const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  thumbnail: { type: String, default: "" },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  category: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
  lessons: [{
    title: { type: String, required: true },
    description: String,
    videoUrl: String,
    documentUrl: String,
    order: Number
  }],
  status: { type: String, enum: ["draft", "published"], default: "draft" }
}, { timestamps: true });

module.exports = mongoose.model("Course", courseSchema);
