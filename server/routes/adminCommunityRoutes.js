
import express from "express";

import {
  getAllCommunities,
  getPendingCommunities,
  approveCommunity,
  rejectCommunity,
  deleteCommunity,
} from "../controllers/adminCommunityController.js";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Get all communities
router.get(
  "/all",
  protect,
  adminOnly,
  getAllCommunities
);

// Get communities awaiting approval
router.get(
  "/pending",
  protect,
  adminOnly,
  getPendingCommunities
);

// Approve a community
router.put(
  "/:communityId/approve",
  protect,
  adminOnly,
  approveCommunity
);

// Reject a community
router.put(
  "/:communityId/reject",
  protect,
  adminOnly,
  rejectCommunity
);

// Delete a community and related data
router.delete(
  "/:communityId",
  protect,
  adminOnly,
  deleteCommunity
);

export default router;
