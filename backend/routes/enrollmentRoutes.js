const router = require("express").Router();
const { protect, authorize } = require("../middleware/auth");
const c = require("../controllers/enrollmentController");
router.use(protect, authorize("student"));
router.post("/:courseId", c.enroll);
router.get("/my", c.myEnrollments);
router.patch("/:id/progress", c.updateProgress);
module.exports = router;
