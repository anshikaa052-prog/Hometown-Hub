
import express from "express";

import {
  createEvent,
  getCommunityEvents,
  joinEvent,
  leaveEvent,
  getEventById,
  uploadEventCover,
} from "../controllers/eventController.js";

import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Create an event
router.post("/", protect, createEvent);

// Get all events for a community
router.get(
  "/community/:communityId",
  protect,
  getCommunityEvents
);

// Join an event
router.post(
  "/:eventId/join",
  protect,
  joinEvent
);

// Leave an event
router.post(
  "/:eventId/leave",
  protect,
  leaveEvent
);

// Upload event cover image
router.post(
  "/:eventId/cover",
  protect,
  upload.single("coverImage"),
  uploadEventCover
);

// Get one event
router.get(
  "/:eventId",
  protect,
  getEventById
);

export default router;
