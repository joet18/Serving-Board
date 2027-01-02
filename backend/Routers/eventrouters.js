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

function sendEventError(res, err, fallbackMessage, key = "error", logLabel = "") {
  const status =
    typeof err?.status === "number" && err.status >= 400 && err.status < 600
      ? err.status
      : 500;
  if (status >= 500) {
    if (logLabel) {
      console.error(`${logLabel} error:`, err);
    } else {
      console.error(err);
    }
    return res.status(status).json({ [key]: fallbackMessage });
  }
  return res.status(status).json({ [key]: err.message || fallbackMessage });
}

router.get("/", optionalAuth, async (req, res) => {
  try {
    const { scope, category, q } = req.query;
    if (
      (scope !== undefined && typeof scope !== "string") ||
      (category !== undefined && typeof category !== "string") ||
      (q !== undefined && typeof q !== "string")
    ) {
      return res.status(400).json({ error: "Query parameters must be single values." });
    }

    const events = await listEvents({
      scope: scope || "board",
      category: category || "",
      q: q || "",
      userId: req.user?.id ?? null,
    });
    return res.json(events);
  } catch (err) {
    return sendEventError(res, err, "Failed to load events.", "error", "GET /api/events");
  }
});

router.get("/categories", async (_req, res) => {
  try {
    const categories = await listCategories();
    return res.json(categories);
  } catch (err) {
    return sendEventError(
      res,
      err,
      "Failed to load categories.",
      "error",
      "GET /api/events/categories",
    );
  }
});

router.get("/enrolled", requireAuth, async (req, res) => {
  try {
    const enrolledData = await getEnrolledEventsFromServer(req.user.id);
    return res.json(enrolledData);
  } catch (err) {
    return sendEventError(
      res,
      err,
      "Couldn't get enrolled events.",
      "error",
      "GET /api/events/enrolled",
    );
  }
});

router.post("/", requireAuth, async (req, res) => {
  try {
    const body =
      req.body && typeof req.body === "object" && !Array.isArray(req.body)
        ? req.body
        : {};
    const {
      title,
      date,
      event_date,
      category,
      spotsTotal,
      spots_total,
      capacity,
      description,
    } = body;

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
    return sendEventError(res, err, "Failed to create event.", "error", "POST /api/events");
  }
});

router.post("/:id/enrollments", requireAuth, async (req, res) => {
  try {
    const result = await enrollInEvent(req.user.id, req.user.username, req.params.id);
    return res.status(201).json(result);
  } catch (err) {
    return sendEventError(
      res,
      err,
      "Failed to enroll in event.",
      "error",
      "POST /api/events/:id/enrollments",
    );
  }
});

router.delete("/:id/enrollments/me", requireAuth, async (req, res) => {
  try {
    const result = await unenrollFromEvent(req.user.id, req.params.id);
    return res.status(200).json(result);
  } catch (err) {
    return sendEventError(
      res,
      err,
      "Failed to cancel enrollment.",
      "error",
      "DELETE /api/events/:id/enrollments/me",
    );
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
    return sendEventError(
      res,
      err,
      "Failed to update enrollment.",
      "mssg",
      "PATCH /api/events/:id",
    );
  }
});

router.delete("/:id", requireAuth, async (req, res) => {
  try {
    await deleteEventData(req.params.id, req.user.id);
    return res.status(200).json({ mssg: "Event deleted" });
  } catch (err) {
    return sendEventError(
      res,
      err,
      "Failed to delete event",
      "mssg",
      "DELETE /api/events/:id",
    );
  }
});

module.exports = router;
