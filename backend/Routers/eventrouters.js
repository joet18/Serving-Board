const express = require("express");
const router = express.Router();
const requireAuth = require("../middleware/requireAuth");
const { optionalAuth } = requireAuth;
const {
  listCategories,
  listEvents,
  createEventData,
  enrollInEvent,
  unenrollFromEvent,
  toggleEnrollment,
  getEnrolledEventsFromServer,
  deleteEventData,
} = require("../data/event");

router.get("/", optionalAuth, async (req, res) => {
  try {
    const events = await listEvents({
      scope: req.query.scope || "board",
      category: req.query.category || "",
      q: req.query.q || "",
      userId: req.user?.id ?? null,
    });
    return res.json(events);
  } catch (err) {
    console.error("GET /api/events error:", err);
    return res.status(err.status || 500).json({
      error: err.message || "Failed to load events.",
    });
  }
});

router.get("/categories", async (_req, res) => {
  try {
    const categories = await listCategories();
    return res.json(categories);
  } catch (err) {
    console.error("GET /api/events/categories error:", err);
    return res.status(err.status || 500).json({
      error: err.message || "Failed to load categories.",
    });
  }
});

router.get("/enrolled", requireAuth, async (req, res) => {
  try {
    const enrolledData = await getEnrolledEventsFromServer(req.user.id);
    return res.json(enrolledData);
  } catch (err) {
    console.error("GET /api/events/enrolled error:", err);
    return res.status(err.status || 500).json({
      error: err.message || "Couldn't get enrolled events.",
    });
  }
});

router.post("/", requireAuth, async (req, res) => {
  try {
    const {
      title,
      date,
      event_date,
      category,
      spotsTotal,
      spots_total,
      capacity,
      description,
    } = req.body;

    const newEvent = await createEventData({
      title,
      date: date ?? event_date,
      category,
      spotsTotal: spotsTotal ?? spots_total ?? capacity,
      description,
      creatorId: req.user.id,
      createdBy: req.user.username,
    });

    return res.status(201).json(newEvent);
  } catch (err) {
    console.error("POST /api/events error:", err);
    return res.status(err.status || 500).json({
      error: err.message || "Failed to create event.",
    });
  }
});

router.post("/:id/enrollments", requireAuth, async (req, res) => {
  try {
    const result = await enrollInEvent(req.user.id, req.user.username, req.params.id);
    return res.status(201).json(result);
  } catch (err) {
    console.error("POST /api/events/:id/enrollments error:", err);
    return res.status(err.status || 500).json({
      error: err.message || "Failed to enroll in event.",
    });
  }
});

router.delete("/:id/enrollments/me", requireAuth, async (req, res) => {
  try {
    const result = await unenrollFromEvent(req.user.id, req.params.id);
    return res.status(200).json(result);
  } catch (err) {
    console.error("DELETE /api/events/:id/enrollments/me error:", err);
    return res.status(err.status || 500).json({
      error: err.message || "Failed to cancel enrollment.",
    });
  }
});

router.patch("/:id", requireAuth, async (req, res) => {
  try {
    const result = await toggleEnrollment(req.user.id, req.user.username, req.params.id);
    return res.status(200).json({
      mssg: "Status updated",
      result,
    });
  } catch (err) {
    return res.status(err.status || 500).json({
      mssg: err.message || "Failed to update enrollment.",
    });
  }
});

router.delete("/:id", requireAuth, async (req, res) => {
  try {
    await deleteEventData(req.params.id, req.user.id);
    return res.status(200).json({ mssg: "Event deleted" });
  } catch (err) {
    return res.status(err.status || 500).json({
      mssg: err.message || "Failed to delete event",
    });
  }
});

module.exports = router;
