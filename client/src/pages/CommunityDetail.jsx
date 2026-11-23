
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../services/api";

const COMMUNITY_RULES = [
  "Be respectful and polite to all community members.",
  "Do not post abusive, hateful, or offensive content.",
  "Share only relevant and useful information.",
  "Do not spam or post misleading information.",
  "Respect the privacy of other community members.",
];

function getId(value) {
  if (!value) return "";
  return String(value._id || value.id || value);
}

function CommunityDetail() {
  const { communityId } = useParams();
  const navigate = useNavigate();

  const [community, setCommunity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [joinRequests, setJoinRequests] = useState([]);
  const [requestsLoading, setRequestsLoading] = useState(false);
  const [processingUserId, setProcessingUserId] = useState("");

  // Community rules
  const [rules, setRules] = useState(COMMUNITY_RULES);
  const [newRule, setNewRule] = useState("");
  const [editingRules, setEditingRules] = useState(false);
  const [savingRules, setSavingRules] = useState(false);

  // Moderator management
  const [selectedModeratorId, setSelectedModeratorId] = useState("");
  const [assigningModerator, setAssigningModerator] = useState(false);
  const [removingModeratorId, setRemovingModeratorId] = useState("");

  const currentUserId = localStorage.getItem("userId");

  const isCreator =
    getId(community?.createdBy) === currentUserId;

  const isModerator = (community?.moderators || []).some(
    (moderator) => getId(moderator) === currentUserId
  );

  const canManageCommunity = isCreator || isModerator;

  const fetchJoinRequests = useCallback(async () => {
    if (!communityId) return;

    try {
      setRequestsLoading(true);

      const response = await API.get(
        `/communities/${communityId}/join-requests`
      );

      setJoinRequests(response.data?.joinRequests || []);
    } catch (err) {
      console.error("Fetch join requests error:", err);
      setJoinRequests([]);
      setError(
        err.response?.data?.message ||
          "Failed to load join requests."
      );
    } finally {
      setRequestsLoading(false);
    }
  }, [communityId]);

  const fetchCommunity = useCallback(async () => {
    if (!communityId) {
      setError("Community ID is missing.");
      setCommunity(null);
      setLoading(false);
      return;
    }

    try {
      setError("");

      const response = await API.get(`/communities/${communityId}`);

      const data =
        response.data?.community ??
        response.data?.data?.community ??
        response.data?.data ??
        response.data;

      const normalizedCommunity = data
        ? {
            ...data,
            _id: data._id ?? data.id,
          }
        : null;

      if (!normalizedCommunity?._id) {
        setCommunity(null);
        setError("Community ID is missing from the API response.");
        return;
      }

      setCommunity(normalizedCommunity);

      setRules(
        Array.isArray(normalizedCommunity.rules)
          ? normalizedCommunity.rules
          : COMMUNITY_RULES
      );
    } catch (err) {
      console.error("Fetch community error:", err);
      setCommunity(null);

      setError(
        err.response?.data?.message ||
          "Failed to load community. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [communityId]);

  useEffect(() => {
    setLoading(true);
    fetchCommunity();
  }, [fetchCommunity]);

  useEffect(() => {
    if (canManageCommunity) {
      fetchJoinRequests();
    } else {
      setJoinRequests([]);
    }
  }, [canManageCommunity, fetchJoinRequests]);

  const handleJoin = async () => {
    if (joining || !communityId) return;

    try {
      setJoining(true);
      setMessage("");
      setError("");

      const response = await API.post(
        `/communities/${communityId}/join`
      );

      setMessage(
        response.data?.message ||
          "Join request submitted successfully."
      );

      await fetchCommunity();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to join community. Please try again."
      );
    } finally {
      setJoining(false);
    }
  };

  const handleRequestAction = async (userId, action) => {
    if (processingUserId) return;

    try {
      setProcessingUserId(userId);
      setError("");
      setMessage("");

      if (action === "approve") {
        await API.put(
          `/communities/${communityId}/join-requests/${userId}/approve`
        );

        setMessage("Join request approved successfully.");
      } else {
        await API.delete(
          `/communities/${communityId}/join-requests/${userId}`
        );

        setMessage("Join request rejected successfully.");
      }

      await fetchJoinRequests();
      await fetchCommunity();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to process join request."
      );
    } finally {
      setProcessingUserId("");
    }
  };

  const handleCoverImage = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be 5 MB or less.");
      return;
    }

    try {
      setUploading(true);
      setError("");
      setMessage("");

      const formData = new FormData();
      formData.append("coverImage", file);

      const response = await API.post(
        `/communities/${communityId}/cover`,
        formData
      );

      setMessage(
        response.data?.message || "Cover image uploaded."
      );

      await fetchCommunity();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Community cover image upload failed."
      );
    } finally {
      setUploading(false);
    }
  };

  // Add a new community rule
  const handleAddRule = () => {
    const trimmedRule = newRule.trim();

    if (!trimmedRule) return;

    if (rules.includes(trimmedRule)) {
      setError("This rule already exists.");
      return;
    }

    setRules((previousRules) => [
      ...previousRules,
      trimmedRule,
    ]);

    setNewRule("");
    setError("");
  };

  // Delete a community rule
  const handleDeleteRule = (index) => {
    setRules((previousRules) =>
      previousRules.filter((_, ruleIndex) => ruleIndex !== index)
    );
  };

  // Save community rules
  const handleSaveRules = async () => {
    if (savingRules) return;

    try {
      setSavingRules(true);
      setError("");
      setMessage("");

      const response = await API.put(
        `/communities/${communityId}/rules`,
        { rules }
      );

      const updatedRules = response.data?.rules || rules;

      setRules(updatedRules);
      setCommunity((previous) => ({
        ...previous,
        rules: updatedRules,
      }));

      setEditingRules(false);
      setNewRule("");

      setMessage(
        response.data?.message ||
          "Community rules updated successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to update community rules."
      );
    } finally {
      setSavingRules(false);
    }
  };

  // Cancel editing rules
  const handleCancelRules = () => {
    setRules(
      Array.isArray(community?.rules)
        ? community.rules
        : COMMUNITY_RULES
    );

    setNewRule("");
    setEditingRules(false);
    setError("");
  };

  // Assign a moderator
  const handleAssignModerator = async () => {
    if (!selectedModeratorId || assigningModerator) return;

    try {
      setAssigningModerator(true);
      setError("");
      setMessage("");

      const response = await API.post(
        `/communities/${communityId}/moderators`,
        {
          userId: selectedModeratorId,
        }
      );

      setMessage(
        response.data?.message ||
          "Moderator assigned successfully."
      );

      setSelectedModeratorId("");
      await fetchCommunity();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to assign moderator."
      );
    } finally {
      setAssigningModerator(false);
    }
  };

  // Remove a moderator
  const handleRemoveModerator = async (userId) => {
    if (removingModeratorId) return;

    try {
      setRemovingModeratorId(userId);
      setError("");
      setMessage("");

      const response = await API.delete(
        `/communities/${communityId}/moderators/${userId}`
      );

      setMessage(
        response.data?.message ||
          "Moderator removed successfully."
      );

      await fetchCommunity();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to remove moderator."
      );
    } finally {
      setRemovingModeratorId("");
    }
  };

  if (loading) {
    return (
      <main style={styles.center}>
        <p>Loading community...</p>
      </main>
    );
  }

  if (!community) {
    return (
      <main style={styles.container}>
        <p role="alert" style={styles.error}>
          {error || "Community not found."}
        </p>

        <button
          type="button"
          style={styles.secondaryButton}
          onClick={() => navigate("/communities")}
        >
          Back to Communities
        </button>

        <button
          type="button"
          style={styles.primaryButton}
          onClick={() => {
            setLoading(true);
            fetchCommunity();
          }}
        >
          Try Again
        </button>
      </main>
    );
  }

  const members = community.members || [];
  const moderators = community.moderators || [];

  const availableMembers = members.filter((member) => {
    const memberId = getId(member);

    return (
      memberId &&
      memberId !== getId(community.createdBy) &&
      !moderators.some(
        (moderator) => getId(moderator) === memberId
      )
    );
  });

  return (
    <main style={styles.container}>
      <button
        type="button"
        style={styles.backButton}
        onClick={() => navigate("/communities")}
      >
        ← Back to Communities
      </button>

      <section style={styles.hero}>
        {community.coverImage ? (
          <img
            src={community.coverImage}
            alt={`${community.name || "Community"} cover`}
            style={styles.coverImage}
          />
        ) : (
          <div style={styles.coverPlaceholder}>
            <span style={styles.placeholderIcon}>🏘️</span>
            <p>Welcome to the {community.name || "Community"} Community</p>
          </div>
        )}

        <div style={styles.heroContent}>
          <span style={styles.eyebrow}>
            HOMETOWN HUB COMMUNITY
          </span>

          <h1 style={styles.heading}>
            {community.name || "Community"}
          </h1>

          <p style={styles.location}>
            📍{" "}
            {[
              community.city,
              community.state,
              community.country,
            ]
              .filter(Boolean)
              .join(", ") || "Location not available"}
          </p>

          <p style={styles.description}>
            {community.description ||
              "No description available yet."}
          </p>

          <div style={styles.stats}>
            <span>
              👥{" "}
              {community.memberCount ??
                community.members?.length ??
                0}{" "}
              members
            </span>

            {community.createdBy?.name && (
              <span>
                Created by {community.createdBy.name}
              </span>
            )}
          </div>

          {canManageCommunity && (
            <div style={styles.roleBadge}>
              {isCreator
                ? "👑 Community Creator"
                : "🛡️ Moderator"}
            </div>
          )}
        </div>
      </section>

      {(error || message) && (
        <div
          role={error ? "alert" : "status"}
          style={error ? styles.error : styles.success}
        >
          {error || message}
        </div>
      )}

      {/* Join Requests Panel */}
      {canManageCommunity && (
        <section style={styles.requestsCard}>
          <div style={styles.requestsHeader}>
            <div>
              <h2 style={styles.sectionHeading}>
                Join Requests
              </h2>

              <p style={styles.muted}>
                Review and respond to membership requests.
              </p>
            </div>

            <span style={styles.requestCount}>
              {joinRequests.length} Pending
            </span>
          </div>

          {requestsLoading ? (
            <p style={styles.muted}>
              Loading join requests...
            </p>
          ) : joinRequests.length === 0 ? (
            <p style={styles.emptyRequests}>
              There are no pending requests at the moment.
            </p>
          ) : (
            <div style={styles.requestList}>
              {joinRequests.map((user) => (
                <div
                  key={getId(user)}
                  style={styles.requestItem}
                >
                  <div style={styles.requestUser}>
                    <div style={styles.avatar}>
                      {(user.name || "U")
                        .charAt(0)
                        .toUpperCase()}
                    </div>

                    <div>
                      <strong>
                        {user.name || "Unknown User"}
                      </strong>

                      <p style={styles.requestEmail}>
                        {user.email || ""}
                      </p>
                    </div>
                  </div>

                  <div style={styles.requestActions}>
                    <button
                      type="button"
                      style={styles.approveButton}
                      disabled={
                        processingUserId === getId(user)
                      }
                      onClick={() =>
                        handleRequestAction(
                          getId(user),
                          "approve"
                        )
                      }
                    >
                      {processingUserId === getId(user)
                        ? "Please wait..."
                        : "Approve"}
                    </button>

                    <button
                      type="button"
                      style={styles.rejectButton}
                      disabled={
                        processingUserId === getId(user)
                      }
                      onClick={() =>
                        handleRequestAction(
                          getId(user),
                          "reject"
                        )
                      }
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            style={styles.refreshButton}
            onClick={fetchJoinRequests}
            disabled={requestsLoading}
          >
            ↻ Refresh Requests
          </button>
        </section>
      )}

      {/* Moderator Management - Creator Only */}
      {isCreator && (
        <section style={styles.requestsCard}>
          <h2 style={styles.sectionHeading}>
            Moderator Management
          </h2>

          <p style={styles.muted}>
            Assign community members as moderators or remove existing moderators.
          </p>

          <div style={styles.addRuleRow}>
            <select
              value={selectedModeratorId}
              onChange={(event) =>
                setSelectedModeratorId(event.target.value)
              }
              style={styles.ruleInput}
            >
              <option value="">
                Select a community member
              </option>

              {availableMembers.map((member) => (
                <option
                  key={getId(member)}
                  value={getId(member)}
                >
                  {member.name || member.email || "Member"}
                </option>
              ))}
            </select>

            <button
              type="button"
              style={styles.addRuleButton}
              onClick={handleAssignModerator}
              disabled={
                !selectedModeratorId || assigningModerator
              }
            >
              {assigningModerator
                ? "Assigning..."
                : "Assign Moderator"}
            </button>
          </div>

          {availableMembers.length === 0 && (
            <p style={styles.muted}>
              No eligible community members available for moderator assignment.
            </p>
          )}

          <h3 style={styles.editorHeading}>
            Current Moderators
          </h3>

          {moderators.length === 0 ? (
            <p style={styles.emptyRequests}>
              No moderators assigned yet.
            </p>
          ) : (
            <div style={styles.requestList}>
              {moderators.map((moderator) => (
                <div
                  key={getId(moderator)}
                  style={styles.requestItem}
                >
                  <div style={styles.requestUser}>
                    <div style={styles.avatar}>
                      {(moderator.name || "M")
                        .charAt(0)
                        .toUpperCase()}
                    </div>

                    <div>
                      <strong>
                        {moderator.name || "Moderator"}
                      </strong>

                      <p style={styles.requestEmail}>
                        {moderator.email || ""}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    style={styles.rejectButton}
                    disabled={
                      removingModeratorId === getId(moderator)
                    }
                    onClick={() =>
                      handleRemoveModerator(getId(moderator))
                    }
                  >
                    {removingModeratorId === getId(moderator)
                      ? "Removing..."
                      : "Remove"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Explore Community */}
      <section style={styles.actionCard}>
        <h2 style={styles.sectionHeading}>
          Get Involved in Your Community
        </h2>

        <p style={styles.muted}>
          Connect with members, share updates, and stay involved.
        </p>

        <div style={styles.buttonGroup}>
          <button
            type="button"
            style={styles.primaryButton}
            onClick={handleJoin}
            disabled={joining}
          >
            {joining ? "Please wait..." : "Join Community"}
          </button>

          <button
            type="button"
            style={styles.secondaryButton}
            onClick={() =>
              navigate(`/communities/${communityId}/feed`)
            }
          >
            📰 Open Community Feed
          </button>

          <button
            type="button"
            style={styles.secondaryButton}
            onClick={() =>
              navigate(`/communities/${communityId}/chat`)
            }
          >
            💬 Open Community Chat
          </button>
        </div>
      </section>

      {/* Community Cover Image */}
      <section style={styles.actionCard}>
        <h2 style={styles.sectionHeading}>
          Community Cover Image
        </h2>

        <p style={styles.muted}>
          Upload a cover image (maximum size: 5 MB).
        </p>

        {isCreator && (
          <label style={styles.uploadLabel}>
            {uploading
              ? "Uploading image..."
              : "Choose Cover Image"}

            <input
              type="file"
              accept="image/*"
              onChange={handleCoverImage}
              disabled={uploading}
              style={styles.fileInput}
            />
          </label>
        )}

        {!isCreator && (
          <p style={styles.muted}>
            Only the community creator can change the cover image.
          </p>
        )}
      </section>

      {/* Community Rules */}
      <section style={styles.rulesCard}>
        <div style={styles.rulesHeader}>
          <div>
            <h2 style={styles.sectionHeading}>
              Community Rules & Guidelines
            </h2>

            <p style={styles.muted}>
              Follow these rules to keep the community safe and respectful.
            </p>
          </div>

          {canManageCommunity && !editingRules && (
            <button
              type="button"
              style={styles.editRulesButton}
              onClick={() => {
                setRules(
                  Array.isArray(community.rules)
                    ? community.rules
                    : COMMUNITY_RULES
                );

                setEditingRules(true);
                setError("");
              }}
            >
              ✏️ Edit Rules
            </button>
          )}
        </div>

        {rules.length === 0 && !editingRules ? (
          <p style={styles.emptyRequests}>
            No community rules have been added yet. Check back later.
          </p>
        ) : (
          <ul style={styles.rulesList}>
            {rules.map((rule, index) => (
              <li
                key={`${index}-${rule}`}
                style={styles.rule}
              >
                <span style={styles.checkmark}>✓</span>

                <span style={styles.ruleText}>
                  {rule}
                </span>

                {editingRules && (
                  <button
                    type="button"
                    style={styles.deleteRuleButton}
                    onClick={() => handleDeleteRule(index)}
                  >
                    Delete
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}

        {editingRules && (
          <div style={styles.ruleEditor}>
            <h3 style={styles.editorHeading}>
              Add a New Rule
            </h3>

            <div style={styles.addRuleRow}>
              <input
                type="text"
                value={newRule}
                onChange={(event) =>
                  setNewRule(event.target.value)
                }
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    handleAddRule();
                  }
                }}
                placeholder="Enter community rule..."
                style={styles.ruleInput}
                maxLength={200}
              />

              <button
                type="button"
                style={styles.addRuleButton}
                onClick={handleAddRule}
                disabled={!newRule.trim()}
              >
                + Add
              </button>
            </div>

            <p style={styles.ruleHint}>
              You can add multiple rules. Each rule can contain up to 200 characters.
            </p>

            <div style={styles.ruleActions}>
              <button
                type="button"
                style={styles.saveRulesButton}
                onClick={handleSaveRules}
                disabled={savingRules}
              >
                {savingRules ? "Saving..." : "Save Rules"}
              </button>

              <button
                type="button"
                style={styles.cancelRulesButton}
                onClick={handleCancelRules}
                disabled={savingRules}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </section>

      <footer style={styles.footer}>
        © {new Date().getFullYear()} Hometown Hub · Connecting
        communities
      </footer>
    </main>
  );
}

const styles = {
  container: {
    width: "min(100% - 32px, 1000px)",
    margin: "32px auto",
    color: "#172033",
    fontFamily: "Arial, sans-serif",
  },

  center: {
    minHeight: "50vh",
    display: "grid",
    placeItems: "center",
    fontFamily: "Arial, sans-serif",
  },

  backButton: {
    border: "none",
    background: "transparent",
    color: "#3156a5",
    fontSize: "15px",
    fontWeight: 600,
    cursor: "pointer",
    padding: "10px 0",
    marginBottom: "16px",
  },

  hero: {
    overflow: "hidden",
    border: "1px solid #e2e8f0",
    borderRadius: "18px",
    background: "#fff",
    boxShadow: "0 8px 28px rgba(15, 23, 42, 0.06)",
  },

  coverImage: {
    width: "100%",
    height: "260px",
    objectFit: "cover",
    display: "block",
    background: "#eef2ff",
  },

  coverPlaceholder: {
    minHeight: "190px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #e0e7ff, #dbeafe)",
    color: "#253b70",
  },

  placeholderIcon: {
    fontSize: "42px",
  },

  heroContent: {
    padding: "26px",
  },

  eyebrow: {
    color: "#4f46e5",
    fontSize: "12px",
    fontWeight: 700,
    letterSpacing: "1.4px",
  },

  heading: {
    margin: "10px 0",
    fontSize: "clamp(26px, 4vw, 36px)",
    overflowWrap: "anywhere",
  },

  location: {
    color: "#475569",
    margin: "8px 0",
  },

  description: {
    color: "#475569",
    lineHeight: 1.7,
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere",
  },

  stats: {
    display: "flex",
    flexWrap: "wrap",
    gap: "12px 22px",
    marginTop: "20px",
    color: "#334155",
    fontSize: "14px",
  },

  roleBadge: {
    display: "inline-block",
    marginTop: "16px",
    padding: "8px 13px",
    borderRadius: "20px",
    background: "#ede9fe",
    color: "#5b21b6",
    fontSize: "13px",
    fontWeight: 700,
  },

  actionCard: {
    marginTop: "22px",
    padding: "24px",
    border: "1px solid #e2e8f0",
    borderRadius: "16px",
    background: "#fff",
  },

  sectionHeading: {
    margin: "0 0 10px",
    fontSize: "21px",
  },

  muted: {
    color: "#64748b",
    lineHeight: 1.6,
  },

  buttonGroup: {
    display: "flex",
    flexWrap: "wrap",
    gap: "12px",
    marginTop: "20px",
  },

  primaryButton: {
    border: "none",
    borderRadius: "9px",
    background: "#3156a5",
    color: "#fff",
    padding: "12px 18px",
    fontWeight: 600,
    cursor: "pointer",
    marginRight: "8px",
  },

  secondaryButton: {
    border: "1px solid #cbd5e1",
    borderRadius: "9px",
    background: "#fff",
    color: "#263653",
    padding: "12px 16px",
    fontWeight: 600,
    cursor: "pointer",
    marginRight: "8px",
  },

  uploadLabel: {
    display: "inline-flex",
    flexDirection: "column",
    gap: "10px",
    marginTop: "8px",
    color: "#3156a5",
    fontWeight: 600,
    cursor: "pointer",
  },

  fileInput: {
    maxWidth: "100%",
    color: "#475569",
    fontWeight: 400,
  },

  requestsCard: {
    marginTop: "22px",
    padding: "24px",
    border: "1px solid #c7d2fe",
    borderRadius: "16px",
    background: "#fff",
  },

  requestsHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px",
  },

  requestCount: {
    background: "#ede9fe",
    color: "#5b21b6",
    padding: "8px 13px",
    borderRadius: "20px",
    fontSize: "13px",
    fontWeight: 700,
  },

  emptyRequests: {
    padding: "18px",
    textAlign: "center",
    color: "#64748b",
    background: "#f8fafc",
    borderRadius: "10px",
  },

  requestList: {
    display: "grid",
    gap: "12px",
    marginTop: "18px",
  },

  requestItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "14px",
    padding: "15px",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    background: "#f8fafc",
  },

  requestUser: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },

  avatar: {
    width: "42px",
    height: "42px",
    borderRadius: "50%",
    background: "#e0e7ff",
    color: "#4338ca",
    display: "grid",
    placeItems: "center",
    fontWeight: 700,
    flexShrink: 0,
  },

  requestEmail: {
    margin: "5px 0 0",
    color: "#64748b",
    fontSize: "13px",
  },

  requestActions: {
    display: "flex",
    gap: "8px",
  },

  approveButton: {
    border: "none",
    borderRadius: "8px",
    background: "#15803d",
    color: "#fff",
    padding: "10px 14px",
    cursor: "pointer",
    fontWeight: 600,
  },

  rejectButton: {
    border: "none",
    borderRadius: "8px",
    background: "#dc2626",
    color: "#fff",
    padding: "10px 14px",
    cursor: "pointer",
    fontWeight: 600,
  },

  refreshButton: {
    marginTop: "16px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    background: "#fff",
    color: "#334155",
    padding: "9px 14px",
    cursor: "pointer",
  },

  rulesCard: {
    marginTop: "22px",
    padding: "24px",
    border: "1px solid #e2e8f0",
    borderRadius: "16px",
    background: "#f8fafc",
  },

  rulesHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "14px",
    marginBottom: "18px",
  },

  editRulesButton: {
    border: "1px solid #c7d2fe",
    borderRadius: "8px",
    background: "#eef2ff",
    color: "#4338ca",
    padding: "10px 15px",
    fontWeight: 600,
    cursor: "pointer",
  },

  rulesList: {
    display: "grid",
    gap: "14px",
    paddingLeft: 0,
    listStyle: "none",
  },

  rule: {
    display: "flex",
    gap: "10px",
    alignItems: "flex-start",
    color: "#475569",
    lineHeight: 1.6,
  },

  ruleText: {
    flex: 1,
    overflowWrap: "anywhere",
  },

  checkmark: {
    color: "#15803d",
    fontWeight: 700,
    flexShrink: 0,
  },

  deleteRuleButton: {
    border: "none",
    borderRadius: "6px",
    background: "#fee2e2",
    color: "#b91c1c",
    padding: "6px 10px",
    cursor: "pointer",
    fontWeight: 600,
    flexShrink: 0,
  },

  ruleEditor: {
    marginTop: "24px",
    padding: "18px",
    border: "1px solid #c7d2fe",
    borderRadius: "12px",
    background: "#fff",
  },

  editorHeading: {
    margin: "20px 0 14px",
    fontSize: "17px",
  },

  addRuleRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: "10px",
    marginTop: "16px",
  },

  ruleInput: {
    flex: "1 1 220px",
    minWidth: 0,
    padding: "12px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    fontSize: "14px",
    outlineColor: "#6366f1",
  },

  addRuleButton: {
    border: "none",
    borderRadius: "8px",
    background: "#475569",
    color: "#fff",
    padding: "11px 16px",
    fontWeight: 600,
    cursor: "pointer",
  },

  ruleHint: {
    color: "#94a3b8",
    fontSize: "12px",
    marginTop: "10px",
  },

  ruleActions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "10px",
    marginTop: "18px",
  },

  saveRulesButton: {
    border: "none",
    borderRadius: "8px",
    background: "#15803d",
    color: "#fff",
    padding: "11px 18px",
    fontWeight: 600,
    cursor: "pointer",
  },

  cancelRulesButton: {
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    background: "#fff",
    color: "#475569",
    padding: "11px 18px",
    cursor: "pointer",
  },

  error: {
    margin: "16px 0",
    padding: "12px 14px",
    borderRadius: "9px",
    background: "#fef2f2",
    color: "#b91c1c",
  },

  success: {
    margin: "16px 0",
    padding: "12px 14px",
    borderRadius: "9px",
    background: "#f0fdf4",
    color: "#166534",
  },

  footer: {
    padding: "28px 0 10px",
    textAlign: "center",
    color: "#94a3b8",
    fontSize: "13px",
  },
};

export default CommunityDetail;
