const router = require("express").Router();
const { protect, authorize } = require("../middleware/auth");
const c = require("../controllers/dashboardController");
router.get("/teacher", protect, authorize("teacher"), c.teacherDashboard);
router.get("/student", protect, authorize("student"), c.studentDashboard);
module.exports = router;
