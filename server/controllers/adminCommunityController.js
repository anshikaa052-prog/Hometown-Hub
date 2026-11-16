
import mongoose from "mongoose";

import Community from "../models/Community.js";
import Post from "../models/Post.js";
import Event from "../models/Event.js";
import Comment from "../models/Comment.js";
import Report from "../models/Report.js";
import ChatMessage from "../models/ChatMessage.js";
import Notification from "../models/Notification.js";
import User from "../models/User.js";

// Get all communities
export const getAllCommunities = async (req, res) => {
  try {
    const communities = await Community.find()
      .populate("createdBy", "name email")
      .populate("members", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      communities,
    });
  } catch (error) {
    console.error("Get all communities error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch communities",
    });
  }
};

// Get communities awaiting admin approval
export const getPendingCommunities = async (req, res) => {
  try {
    const communities = await Community.find({
      approvalStatus: "pending",
    })
      .populate("createdBy", "name email")
      .populate("members", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      communities,
    });
  } catch (error) {
    console.error("Get pending communities error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch pending communities",
    });
  }
};

// Approve a community
export const approveCommunity = async (req, res) => {
  try {
    const { communityId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(communityId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid community ID",
      });
    }

    const community = await Community.findById(communityId);

    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found",
      });
    }

    community.approvalStatus = "approved";
    await community.save();

    res.status(200).json({
      success: true,
      message: "Community approved successfully",
      community,
    });
  } catch (error) {
    console.error("Approve community error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to approve community",
    });
  }
};

// Reject a community
export const rejectCommunity = async (req, res) => {
  try {
    const { communityId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(communityId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid community ID",
      });
    }

    const community = await Community.findById(communityId);

    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found",
      });
    }

    community.approvalStatus = "rejected";
    await community.save();

    res.status(200).json({
      success: true,
      message: "Community rejected successfully",
      community,
    });
  } catch (error) {
    console.error("Reject community error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to reject community",
    });
  }
};

// Delete a community and its related data safely
export const deleteCommunity = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { communityId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(communityId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid community ID",
      });
    }

    let deletedCommunityName = "";

    await session.withTransaction(async () => {
      const community = await Community.findById(communityId)
        .session(session);

      if (!community) {
        const error = new Error("Community not found");
        error.statusCode = 404;
        throw error;
      }

      deletedCommunityName = community.name;

      const posts = await Post.find({
        community: communityId,
      })
        .select("_id")
        .session(session);

      const postIds = posts.map((post) => post._id);

      const events = await Event.find({
        community: communityId,
      })
        .select("_id")
        .session(session);

      const eventIds = events.map((event) => event._id);

      // Delete comments and reports related to community posts
      if (postIds.length > 0) {
        await Comment.deleteMany(
          { post: { $in: postIds } },
          { session }
        );

        await Report.deleteMany(
          { post: { $in: postIds } },
          { session }
        );
      }

      // Delete notifications related to community posts and events
      const notificationConditions = [];

      if (postIds.length > 0) {
        notificationConditions.push({
          relatedPost: { $in: postIds },
        });
      }

      if (eventIds.length > 0) {
        notificationConditions.push({
          relatedEvent: { $in: eventIds },
        });
      }

      if (notificationConditions.length > 0) {
        await Notification.deleteMany(
          { $or: notificationConditions },
          { session }
        );
      }

      // Delete community chat messages
      await ChatMessage.deleteMany(
        { community: communityId },
        { session }
      );

      // Delete community events
      await Event.deleteMany(
        { community: communityId },
        { session }
      );

      // Delete community posts
      await Post.deleteMany(
        { community: communityId },
        { session }
      );

      // Remove community references from users
      await User.updateMany(
        { joinedCommunities: communityId },
        { $pull: { joinedCommunities: communityId } },
        { session }
      );

      // Delete the community itself
      await Community.deleteOne(
        { _id: communityId },
        { session }
      );
    });

    res.status(200).json({
      success: true,
      message: "Community and related data deleted successfully",
      communityName: deletedCommunityName,
    });
  } catch (error) {
    console.error("Delete community error:", error);

    res.status(error.statusCode || 500).json({
      success: false,
      message:
        error.statusCode === 404
          ? error.message
          : "Failed to delete community. No changes were committed.",
    });
  } finally {
    await session.endSession();
  }
};
