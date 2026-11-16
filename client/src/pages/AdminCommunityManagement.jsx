
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

function AdminCommunityManagement() {
  const navigate = useNavigate();

  const [communities, setCommunities] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [deletingId, setDeletingId] = useState("");

  const fetchCommunities = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/admin/communities/all");
      const data = response.data;

      setCommunities(
        Array.isArray(data)
          ? data
          : data.communities || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load communities."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCommunities();
  }, [fetchCommunities]);

  const filteredCommunities = useMemo(() => {
    const query = search.trim().toLowerCase();

    return communities.filter((community) => {
      const matchesSearch = [
        community.name,
        community.city,
        community.description,
      ].some((value) =>
        (value || "").toLowerCase().includes(query)
      );

      const matchesStatus =
        statusFilter === "all" ||
        community.approvalStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [communities, search, statusFilter]);

  const handleDelete = async (community) => {
    const name = community.name || "Unnamed Community";
    const city = community.city || "City not provided";

    const confirmed = window.confirm(
      `PERMANENT DELETION\n\nCommunity: ${name}\nCity: ${city}\n\nIts related posts, comments, reports, events and chat messages will also be deleted.\n\nAre you sure you want to continue?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(community._id);
      setError("");
      setSuccess("");

      await API.delete(
        `/admin/communities/${community._id}`
      );

      setCommunities((previous) =>
        previous.filter(
          (item) => item._id !== community._id
        )
      );

      setSuccess(
        `"${name}" was deleted successfully.`
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to delete community."
      );
    } finally {
      setDeletingId("");
    }
  };

  const counts = {
    all: communities.length,
    pending: communities.filter(
      (item) => item.approvalStatus === "pending"
    ).length,
    approved: communities.filter(
      (item) => item.approvalStatus === "approved"
    ).length,
    rejected: communities.filter(
      (item) => item.approvalStatus === "rejected"
    ).length,
  };

  const styles = {
    page: {
      minHeight: "100vh",
      padding: "28px 20px 48px",
      boxSizing: "border-box",
      background: "#f4f7fc",
      color: "#1f2937",
      fontFamily: "Arial, sans-serif",
    },
    container: {
      maxWidth: "1200px",
      margin: "0 auto",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      flexWrap: "wrap",
      gap: "16px",
      marginBottom: "25px",
    },
    eyebrow: {
      marginBottom: "9px",
      color: "#2862a8",
      fontSize: "12px",
      fontWeight: 700,
      letterSpacing: "1.5px",
    },
    title: {
      margin: "0 0 9px",
      color: "#173b72",
      fontSize: "clamp(27px, 4vw, 35px)",
    },
    subtitle: {
      margin: 0,
      color: "#687386",
      lineHeight: 1.7,
    },
    button: {
      padding: "11px 15px",
      border: "1px solid #d8e0ed",
      borderRadius: "8px",
      background: "#fff",
      color: "#24446f",
      fontSize: "14px",
      fontWeight: 700,
      cursor: "pointer",
    },
    hero: {
      marginBottom: "24px",
      padding: "27px",
      borderRadius: "16px",
      background: "linear-gradient(135deg, #173b72, #3478c9)",
      color: "#fff",
    },
    heroLabel: {
      marginBottom: "11px",
      color: "#dbeafe",
      fontSize: "12px",
      fontWeight: 700,
      letterSpacing: "1.4px",
    },
    heroTitle: {
      margin: "0 0 10px",
      fontSize: "24px",
    },
    heroText: {
      maxWidth: "720px",
      margin: 0,
      color: "#e4edff",
      fontSize: "14px",
      lineHeight: 1.8,
    },
    stats: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
      gap: "15px",
      marginBottom: "24px",
    },
    statCard: {
      padding: "19px",
      border: "1px solid #e3eaf4",
      borderRadius: "12px",
      background: "#fff",
    },
    statLabel: {
      marginBottom: "9px",
      color: "#687386",
      fontSize: "13px",
    },
    statValue: {
      color: "#173b72",
      fontSize: "28px",
      fontWeight: 700,
    },
    panel: {
      overflow: "hidden",
      border: "1px solid #e3eaf4",
      borderRadius: "14px",
      background: "#fff",
    },
    toolbar: {
      display: "flex",
      flexWrap: "wrap",
      gap: "12px",
      padding: "20px",
      borderBottom: "1px solid #e8edf5",
    },
    input: {
      flex: "1 1 240px",
      minWidth: 0,
      padding: "12px 14px",
      border: "1px solid #d8e0ed",
      borderRadius: "8px",
      fontSize: "14px",
      boxSizing: "border-box",
    },
    select: {
      flex: "0 1 180px",
      minWidth: "150px",
      padding: "12px",
      border: "1px solid #d8e0ed",
      borderRadius: "8px",
      background: "#fff",
      fontSize: "14px",
    },
    grid: {
      display: "grid",
      gridTemplateColumns:
        "repeat(auto-fit, minmax(min(100%, 290px), 1fr))",
      gap: "18px",
      padding: "20px",
    },
    card: {
      display: "flex",
      flexDirection: "column",
      minWidth: 0,
      padding: "21px",
      border: "1px solid #e3eaf4",
      borderRadius: "12px",
      background: "#fff",
    },
    badge: {
      alignSelf: "flex-start",
      marginBottom: "13px",
      padding: "6px 10px",
      borderRadius: "20px",
      fontSize: "12px",
      fontWeight: 700,
      textTransform: "capitalize",
    },
    communityName: {
      margin: "0 0 12px",
      color: "#173b72",
      fontSize: "20px",
      overflowWrap: "anywhere",
    },
    detail: {
      marginBottom: "10px",
      padding: "11px",
      borderRadius: "8px",
      background: "#f7f9fd",
      color: "#475569",
      fontSize: "13px",
      overflowWrap: "anywhere",
    },
    description: {
      flex: 1,
      margin: "5px 0 18px",
      color: "#687386",
      fontSize: "14px",
      lineHeight: 1.7,
      overflowWrap: "anywhere",
    },
    deleteButton: {
      width: "100%",
      padding: "11px",
      border: "none",
      borderRadius: "8px",
      background: "#b91c1c",
      color: "#fff",
      fontWeight: 700,
      cursor: "pointer",
    },
    message: {
      margin: "18px 20px",
      padding: "13px 15px",
      borderRadius: "8px",
      fontSize: "14px",
      lineHeight: 1.7,
      overflowWrap: "anywhere",
    },
    empty: {
      padding: "42px 20px",
      textAlign: "center",
      color: "#687386",
      lineHeight: 1.8,
    },
    footer: {
      padding: "16px 20px",
      borderTop: "1px solid #e8edf5",
      color: "#718096",
      fontSize: "13px",
    },
  };

  const statusStyle = (status) => {
    const colors = {
      pending: { background: "#fff3db", color: "#9a5b08" },
      approved: { background: "#dcfce7", color: "#166534" },
      rejected: { background: "#fee2e2", color: "#991b1b" },
    };

    return colors[status] || {
      background: "#e2e8f0",
      color: "#475569",
    };
  };

  return (
    <main style={styles.page}>
      <div style={styles.container}>
        <header style={styles.header}>
          <div>
            <div style={styles.eyebrow}>
              HOMETOWN HUB / ADMINISTRATION
            </div>
            <h1 style={styles.title}>
              Community Management
            </h1>
            <p style={styles.subtitle}>
              View and manage all platform communities.
            </p>
          </div>

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button
              type="button"
              style={styles.button}
              onClick={() => navigate("/admin")}
            >
              ← Admin Dashboard
            </button>

            <button
              type="button"
              style={styles.button}
              onClick={fetchCommunities}
              disabled={loading || Boolean(deletingId)}
            >
              {loading ? "Refreshing..." : "↻ Refresh"}
            </button>
          </div>
        </header>

        <section style={styles.hero}>
          <div style={styles.heroLabel}>
            PLATFORM COMMUNITY CONTROL
          </div>
          <h2 style={styles.heroTitle}>
            Manage your communities
          </h2>
          <p style={styles.heroText}>
            Review community details and remove unwanted test
            communities. Deletion also removes related community
            content and cannot be undone.
          </p>
        </section>

        <section style={styles.stats}>
          {[
            ["All Communities", counts.all],
            ["Pending", counts.pending],
            ["Approved", counts.approved],
            ["Rejected", counts.rejected],
          ].map(([label, value]) => (
            <div style={styles.statCard} key={label}>
              <div style={styles.statLabel}>{label}</div>
              <div style={styles.statValue}>{value}</div>
            </div>
          ))}
        </section>

        <section style={styles.panel}>
          <div style={styles.toolbar}>
            <input
              type="search"
              aria-label="Search communities"
              placeholder="Search by name, city, or description..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              style={styles.input}
            />

            <select
              aria-label="Filter by approval status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              style={styles.select}
            >
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          {error && (
            <div
              role="alert"
              style={{
                ...styles.message,
                color: "#991b1b",
                background: "#fef2f2",
                border: "1px solid #fecaca",
              }}
            >
              {error}
            </div>
          )}

          {success && (
            <div
              role="status"
              style={{
                ...styles.message,
                color: "#166534",
                background: "#f0fdf4",
                border: "1px solid #bbf7d0",
              }}
            >
              {success}
            </div>
          )}

          {loading ? (
            <div style={styles.empty}>
              Loading communities...
            </div>
          ) : communities.length === 0 ? (
            <div style={styles.empty}>
              No communities found.
            </div>
          ) : filteredCommunities.length === 0 ? (
            <div style={styles.empty}>
              No communities match your search or filter.
            </div>
          ) : (
            <div style={styles.grid}>
              {filteredCommunities.map((community) => (
                <article key={community._id} style={styles.card}>
                  <span
                    style={{
                      ...styles.badge,
                      ...statusStyle(community.approvalStatus),
                    }}
                  >
                    {community.approvalStatus || "Unknown"}
                  </span>

                  <h2 style={styles.communityName}>
                    {community.name || "Unnamed Community"}
                  </h2>

                  <div style={styles.detail}>
                    <strong>City:</strong>{" "}
                    {community.city || "Not provided"}
                  </div>

                  {community.createdBy?.name && (
                    <div style={styles.detail}>
                      <strong>Created by:</strong>{" "}
                      {community.createdBy.name}
                    </div>
                  )}

                  <div style={styles.detail}>
                    <strong>Members:</strong>{" "}
                    {community.members?.length || 0}
                  </div>

                  <p style={styles.description}>
                    {community.description ||
                      "No description provided."}
                  </p>

                  <button
                    type="button"
                    disabled={Boolean(deletingId)}
                    onClick={() => handleDelete(community)}
                    style={{
                      ...styles.deleteButton,
                      opacity: deletingId ? 0.6 : 1,
                    }}
                  >
                    {deletingId === community._id
                      ? "Deleting..."
                      : "Delete Community"}
                  </button>
                </article>
              ))}
            </div>
          )}

          {!loading && communities.length > 0 && (
            <div style={styles.footer}>
              Showing {filteredCommunities.length} of{" "}
              {communities.length} communities
            </div>
          )}
        </section>

        <footer
          style={{
            marginTop: "28px",
            color: "#8791a1",
            textAlign: "center",
            fontSize: "13px",
          }}
        >
          Hometown Hub · Community Administration
        </footer>
      </div>
    </main>
  );
}

export default AdminCommunityManagement;
