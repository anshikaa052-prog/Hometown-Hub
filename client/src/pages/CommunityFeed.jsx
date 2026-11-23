
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../services/api";
import Comments from "./Comments";
import "./CommunityFeed.css";

const POSTS_PER_PAGE = 5;

function CommunityFeed() {
  const { communityId } = useParams();

  const [community, setCommunity] = useState(null);
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [page, setPage] = useState(1);

  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const [category, setCategory] = useState("General");
  const [tagsInput, setTagsInput] = useState("");

  const [creating, setCreating] = useState(false);
  const [likingPost, setLikingPost] = useState(null);
  const [editingPost, setEditingPost] = useState(null);
  const [editContent, setEditContent] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [deletingPost, setDeletingPost] = useState(null);
  const [reportingPost, setReportingPost] = useState(null);
  const [pinningPost, setPinningPost] = useState(null);
  const [activeMenu, setActiveMenu] = useState(null);
  const [expandedComments, setExpandedComments] = useState([]);

  const currentUserId = localStorage.getItem("userId");

  const getUserId = (user) => {
    if (!user) return null;

    return String(
      typeof user === "object" ? user._id || user.id : user
    );
  };

  const communityCreatorId = getUserId(community?.createdBy);

  // Check whether the current user is a community member
  const isCommunityMember = Boolean(
    currentUserId &&
    (community?.members || []).some(
      (member) => getUserId(member) === String(currentUserId)
    )
  );

  const isCommunityCreator = Boolean(
    currentUserId &&
    communityCreatorId &&
    String(currentUserId) === communityCreatorId
  );

  const isCommunityModerator = Boolean(
    currentUserId &&
    (community?.moderators || []).some(
      (moderator) => getUserId(moderator) === String(currentUserId)
    )
  );

  const canManageCommunity = Boolean(
    isCommunityCreator || isCommunityModerator
  );

  const fetchCommunity = async () => {
    try {
      const response = await API.get(`/communities/${communityId}`);

      const data =
        response.data?.community ??
        response.data?.data?.community ??
        response.data?.data ??
        response.data;

      setCommunity(
        data ? { ...data, _id: data._id ?? data.id } : null
      );
    } catch (error) {
      console.error("Failed to load community:", error);
    }
  };

  const fetchPosts = async (pageNumber = 1, append = false) => {
    try {
      const response = await API.get(
        `/posts/community/${communityId}?page=${pageNumber}&limit=${POSTS_PER_PAGE}`
      );

      const newPosts = response.data.posts || [];

      setPosts((current) =>
        append ? [...current, ...newPosts] : newPosts
      );

      setPage(response.data.pagination?.page || pageNumber);
      setHasNextPage(
        response.data.pagination?.hasNextPage || false
      );
    } catch (error) {
      alert(error.response?.data?.message || "Failed to load posts.");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await API.get("/admin/categories");

      setCategories(
        (response.data.categories || []).filter(
          (item) => item.isActive
        )
      );
    } catch (error) {
      console.error("Failed to load categories:", error);
    }
  };

  useEffect(() => {
    setPosts([]);
    setPage(1);
    setHasNextPage(false);
    setLoading(true);

    fetchCommunity();
    fetchPosts(1, false);
    fetchCategories();
  }, [communityId]);

  const handleCreatePost = async (e) => {
    e.preventDefault();

    if (!isCommunityMember) {
      alert("You must be a community member to create a post.");
      return;
    }

    if (!content.trim() && !image) {
      alert("Post content or image is required.");
      return;
    }

    const tags = tagsInput
      .split(",")
      .map((tag) => tag.trim().replace(/^#/, ""))
      .filter(Boolean);

    try {
      setCreating(true);

      const formData = new FormData();
      formData.append("content", content.trim());
      formData.append("communityId", communityId);
      formData.append("category", category);
      formData.append("tags", JSON.stringify(tags));

      if (image) formData.append("image", image);

      const response = await API.post("/posts", formData);

      alert(response.data.message || "Post created successfully.");

      setContent("");
      setImage(null);
      setCategory("General");
      setTagsInput("");
      e.target.reset();

      setLoading(true);
      await fetchPosts(1, false);
    } catch (error) {
      alert(error.response?.data?.message || "Failed to create post.");
    } finally {
      setCreating(false);
    }
  };

  const handleLoadMore = async () => {
    if (loadingMore || !hasNextPage) return;

    setLoadingMore(true);
    await fetchPosts(page + 1, true);
  };

  const handleLike = async (postId) => {
    try {
      setLikingPost(postId);
      await API.post(`/posts/${postId}/like`);
      await fetchPosts(1, false);
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update like.");
    } finally {
      setLikingPost(null);
    }
  };

  const handleEdit = async (postId) => {
    if (!editContent.trim()) {
      alert("Post content is required.");
      return;
    }

    try {
      setSavingEdit(true);

      await API.put(`/posts/${postId}`, {
        content: editContent.trim(),
      });

      setEditingPost(null);
      setEditContent("");
      await fetchPosts(1, false);

      alert("Post updated successfully.");
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update post.");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (postId) => {
    if (!window.confirm("Are you sure you want to delete this post?")) {
      return;
    }

    try {
      setDeletingPost(postId);
      await API.delete(`/posts/${postId}`);

      setPosts((current) =>
        current.filter((post) => post._id !== postId)
      );

      setActiveMenu(null);
      alert("Post deleted successfully.");

      await fetchPosts(1, false);
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete post.");
    } finally {
      setDeletingPost(null);
    }
  };

  const handleTogglePin = async (postId) => {
    try {
      setPinningPost(postId);
      setActiveMenu(null);

      const response = await API.patch(`/posts/${postId}/pin`);

      alert(response.data.message || "Post pin status updated.");

      await fetchPosts(1, false);
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update pin status.");
    } finally {
      setPinningPost(null);
    }
  };

  const handleShare = async (postId) => {
    const link = `${window.location.origin}/communities/${communityId}/feed#post-${postId}`;

    try {
      await navigator.clipboard.writeText(link);
      alert("Post link copied successfully.");
    } catch {
      alert("Failed to copy post link.");
    }
  };

  const handleReport = async (postId) => {
    const reason = window.prompt(
      "Why are you reporting this post? Enter the reason:"
    );

    if (reason === null) return;

    if (!reason.trim()) {
      alert("Please enter a report reason.");
      return;
    }

    if (reason.trim().length > 500) {
      alert("Report reason cannot exceed 500 characters.");
      return;
    }

    try {
      setReportingPost(postId);

      const response = await API.post(
        `/posts/${postId}/report`,
        { reason: reason.trim() }
      );

      alert(response.data.message || "Post reported successfully.");
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Failed to report post. Please try again."
      );
    } finally {
      setReportingPost(null);
    }
  };

  const toggleComments = (postId) => {
    setExpandedComments((current) =>
      current.includes(postId)
        ? current.filter((id) => id !== postId)
        : [...current, postId]
    );
  };

  const formatDate = (date) => {
    if (!date) return "Recently";
    return new Date(date).toLocaleString();
  };

  if (loading) {
    return <div className="feed-loading">Loading community feed...</div>;
  }

  return (
    <main className="community-feed-page">
      <div className="feed-container">
        <div className="feed-page-heading">
          <span className="feed-eyebrow">HOMETOWN HUB</span>
          <h1>Community Feed</h1>
          <p>
            Connect with members, share updates, and stay involved in your community.
          </p>
        </div>

        {community && (
          <section className="feed-community-banner">
            {community.coverImage ? (
              <img
                className="feed-banner-image"
                src={community.coverImage}
                alt="Community cover"
              />
            ) : (
              <div className="feed-banner-placeholder">🏘️</div>
            )}

            <div className="feed-banner-content">
              <span className="feed-banner-label">YOUR COMMUNITY</span>
              <h2>{community.name || "Community"}</h2>

              <p className="feed-community-location">
                📍 {[community.city, community.state, community.country]
                  .filter(Boolean)
                  .join(", ") || "Location not available"}
              </p>

              <div className="feed-community-meta">
                <span>
                  👥 {community.memberCount ?? community.members?.length ?? 0} members
                </span>

                {community.createdBy?.name && (
                  <span>Created by {community.createdBy.name}</span>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Only approved community members can create posts */}
        {isCommunityMember && (
          <section className="create-post-card">
            <div className="section-heading-row">
              <div>
                <span className="feed-eyebrow">SHARE SOMETHING</span>
                <h2>Create a Post</h2>
              </div>
              <span className="create-post-icon">✍️</span>
            </div>

            <form onSubmit={handleCreatePost}>
              <textarea
                className="feed-textarea"
                placeholder="What's happening in your community?"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={4}
              />

              <div className="create-post-fields">
                <div className="feed-field">
                  <label htmlFor="postCategory">Category</label>
                  <select
                    id="postCategory"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="General">General</option>
                    {categories
                      .filter((item) => item.name !== "General")
                      .map((item) => (
                        <option key={item._id} value={item.name}>
                          {item.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div className="feed-field">
                  <label htmlFor="postTags">Tags</label>
                  <input
                    id="postTags"
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="food, events, hometown"
                  />
                </div>
              </div>

              <p className="feed-field-hint">
                Separate multiple tags with commas.
              </p>

              {tagsInput.trim() && (
                <div className="feed-tag-preview">
                  {tagsInput.split(",").map((tag, index) =>
                    tag.trim() ? (
                      <span key={index}>
                        #{tag.trim().replace(/^#/, "")}
                      </span>
                    ) : null
                  )}
                </div>
              )}

              <div className="create-post-footer">
                <label className="feed-upload-button">
                  <span>📷 Add Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      setImage(e.target.files?.[0] || null)
                    }
                  />
                </label>

                {image && (
                  <span className="selected-image-name">{image.name}</span>
                )}

                <button
                  className="feed-primary-button"
                  type="submit"
                  disabled={creating}
                >
                  {creating ? "Posting..." : "Post"}
                </button>
              </div>
            </form>
          </section>
        )}

        {!isCommunityMember && community && (
          <div className="feed-empty-state">
            <span>🔒</span>
            <h3>Members Only</h3>
            <p>
              Join this community and get membership approval to create posts.
            </p>
          </div>
        )}

        <div className="posts-section-heading">
          <div>
            <h2>Recent Posts</h2>
            <p>Latest updates from your community</p>
          </div>
          <span className="posts-count">{posts.length} loaded</span>
        </div>

        {posts.length === 0 ? (
          <div className="feed-empty-state">
            <span>📝</span>
            <h3>No posts available yet</h3>
            <p>Be the first to share an update with your community.</p>
          </div>
        ) : (
          posts.map((post) => {
            const creatorId = getUserId(post.createdBy);

            const isOwner = Boolean(
              currentUserId &&
              creatorId &&
              String(currentUserId) === creatorId
            );

            const authorName = post.createdBy?.name || "Community Member";

            const initials = authorName
              .split(" ")
              .map((part) => part[0])
              .join("")
              .slice(0, 2)
              .toUpperCase();

            const commentsOpen = expandedComments.includes(post._id);

            const isAnnouncement =
              String(post.category || "").trim().toLowerCase() ===
              "announcement";

            const isPinned = Boolean(post.isPinned);

            const canDeletePost = Boolean(isOwner || canManageCommunity);

            return (
              <article
                className={`feed-post-card ${
                  isAnnouncement ? "announcement-post-card" : ""
                } ${isPinned ? "pinned-post-card" : ""}`}
                key={post._id}
                id={`post-${post._id}`}
              >
                <div className="feed-post-header">
                  <div className="feed-author">
                    <div className="feed-avatar">{initials || "U"}</div>
                    <div>
                      <h3>{authorName}</h3>
                      <span>{formatDate(post.createdAt)}</span>
                    </div>
                  </div>

                  <div className="feed-post-header-actions">
                    <span className="feed-category-badge">
                      {post.category || "General"}
                    </span>

                    <div className="feed-menu-wrapper">
                      <button
                        type="button"
                        className="feed-menu-button"
                        aria-label="Post options"
                        onClick={() =>
                          setActiveMenu(
                            activeMenu === post._id ? null : post._id
                          )
                        }
                      >
                        ⋯
                      </button>

                      {activeMenu === post._id && (
                        <div className="feed-post-menu">
                          {isOwner && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingPost(post._id);
                                setEditContent(post.content || "");
                                setActiveMenu(null);
                              }}
                            >
                              ✏️ Edit Post
                            </button>
                          )}

                          {canManageCommunity && (
                            <button
                              type="button"
                              disabled={pinningPost === post._id}
                              onClick={() => handleTogglePin(post._id)}
                            >
                              📌 {pinningPost === post._id
                                ? "Updating..."
                                : isPinned
                                  ? "Unpin Post"
                                  : "Pin Post"}
                            </button>
                          )}

                          {canDeletePost && (
                            <button
                              type="button"
                              disabled={deletingPost === post._id}
                              onClick={() => handleDelete(post._id)}
                            >
                              🗑️ {deletingPost === post._id
                                ? "Deleting..."
                                : "Delete Post"}
                            </button>
                          )}

                          {!isOwner && !canManageCommunity && (
                            <button
                              type="button"
                              disabled={reportingPost === post._id}
                              onClick={() => {
                                setActiveMenu(null);
                                handleReport(post._id);
                              }}
                            >
                              🚩 {reportingPost === post._id
                                ? "Reporting..."
                                : "Report Post"}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {isPinned && (
                  <div className="feed-pinned-badge">
                    📌 PINNED POST
                  </div>
                )}

                {Array.isArray(post.tags) && post.tags.length > 0 && (
                  <div className="feed-post-tags">
                    {post.tags.map((tag, index) => (
                      <span key={`${tag}-${index}`}>#{tag}</span>
                    ))}
                  </div>
                )}

                {editingPost === post._id ? (
                  <div className="feed-edit-area">
                    <textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      rows={4}
                    />

                    <div className="feed-edit-actions">
                      <button
                        type="button"
                        className="feed-primary-button"
                        disabled={savingEdit}
                        onClick={() => handleEdit(post._id)}
                      >
                        {savingEdit ? "Saving..." : "Save Changes"}
                      </button>

                      <button
                        type="button"
                        className="feed-cancel-button"
                        onClick={() => {
                          setEditingPost(null);
                          setEditContent("");
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  post.content && (
                    <p className="feed-post-content">{post.content}</p>
                  )
                )}

                {post.image && (
                  <img
                    className="feed-post-image"
                    src={post.image}
                    alt="Post attachment"
                    loading="lazy"
                    decoding="async"
                  />
                )}

                <div className="feed-post-actions">
                  <button
                    type="button"
                    className="feed-action-button"
                    onClick={() => handleLike(post._id)}
                    disabled={likingPost === post._id}
                  >
                    ❤️ {likingPost === post._id ? "Updating..." : "Like"}
                    <span>{post.likes?.length || 0}</span>
                  </button>

                  <button
                    type="button"
                    className={`feed-action-button ${
                      commentsOpen ? "active" : ""
                    }`}
                    onClick={() => toggleComments(post._id)}
                  >
                    💬 Comment
                    <span>{post.comments?.length || 0}</span>
                  </button>

                  <button
                    type="button"
                    className="feed-action-button"
                    onClick={() => handleShare(post._id)}
                  >
                    ↗ Share
                  </button>
                </div>

                {commentsOpen && (
                  <div className="feed-comments-panel">
                    <Comments
                      postId={post._id}
                      canModerate={canManageCommunity}
                      canComment={isCommunityMember}
                    />
                  </div>
                )}
              </article>
            );
          })
        )}

        {hasNextPage && (
          <div className="feed-load-more">
            <button
              type="button"
              onClick={handleLoadMore}
              disabled={loadingMore}
            >
              {loadingMore ? "Loading..." : "Load More Posts"}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

export default CommunityFeed;
