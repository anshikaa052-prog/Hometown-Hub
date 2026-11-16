
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "./AdminDashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();

  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/admin/analytics");
      setAnalytics(response.data.analytics || null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load dashboard statistics."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const stats = [
    { title: "Total Users", key: "totalUsers", icon: "👥" },
    { title: "Communities", key: "totalCommunities", icon: "🏘️" },
    { title: "Pending Approvals", key: "pendingCommunities", icon: "⏳" },
    { title: "Open Reports", key: "pendingReports", icon: "🚩" },
  ];

  const adminSections = [
    {
      icon: "🏘️",
      title: "Community Approvals",
      description: "Review community requests and manage approval decisions.",
      button: "Manage Approvals",
      path: "/admin/communities",
      color: "blue",
    },
    {
      icon: "🗂️",
      title: "Community Management",
      description: "View all communities and manage or remove them.",
      button: "Manage Communities",
      path: "/admin/community-management",
      color: "green",
    },
    {
      icon: "👥",
      title: "User Management",
      description: "Manage registered users and maintain a safe community.",
      button: "Manage Users",
      path: "/admin/users",
      color: "purple",
    },
    {
      icon: "🚩",
      title: "Abuse Reports",
      description: "Review reported content and handle moderation issues.",
      button: "Manage Reports",
      path: "/admin/reports",
      color: "red",
    },
    {
      icon: "📊",
      title: "Analytics",
      description: "Explore platform statistics and community activity.",
      button: "View Analytics",
      path: "/admin/analytics",
      color: "green",
    },
    {
      icon: "🏷️",
      title: "Category Management",
      description: "Add, edit, activate, or deactivate content categories.",
      button: "Manage Categories",
      path: "/admin/categories",
      color: "orange",
    },
  ];

  return (
    <main className="admin-dashboard-page">
      <section className="admin-dashboard-hero">
        <div className="admin-hero-label">
          <span className="admin-status-dot" />
          ADMIN CONTROL PANEL
        </div>

        <h1>Admin Dashboard</h1>

        <p>
          Welcome to the Hometown Hub Admin Panel. Manage users,
          communities, reports, and platform settings from one place.
        </p>
      </section>

      <section className="admin-dashboard-content">
        <div className="admin-stats-heading">
          <div>
            <h2>Platform Overview</h2>
            <p>Important platform statistics at a glance.</p>
          </div>

          <button
            type="button"
            className="admin-refresh-button"
            onClick={fetchAnalytics}
            disabled={loading}
          >
            {loading ? "Refreshing..." : "↻ Refresh"}
          </button>
        </div>

        {loading && (
          <p role="status">Loading platform statistics...</p>
        )}

        {!loading && error && (
          <div className="admin-stats-error" role="alert">
            <p>{error}</p>
            <button type="button" onClick={fetchAnalytics}>
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && analytics && (
          <div className="admin-stats-grid">
            {stats.map((stat) => (
              <article className="admin-stat-card" key={stat.key}>
                <div className="admin-stat-top">
                  <span>{stat.title}</span>
                  <span className="admin-stat-icon">{stat.icon}</span>
                </div>

                <h2>
                  {analytics[stat.key] == null
                    ? "—"
                    : Number(analytics[stat.key]).toLocaleString()}
                </h2>
              </article>
            ))}
          </div>
        )}

        {!loading && !error && !analytics && (
          <p>No statistics available.</p>
        )}

        <div className="admin-section-heading">
          <div>
            <h2>Platform Management</h2>
            <p>Select a section to manage your platform.</p>
          </div>

          <span className="admin-section-count">
            {adminSections.length} Sections
          </span>
        </div>

        <div className="admin-dashboard-grid">
          {adminSections.map((section) => (
            <article
              className="admin-dashboard-card"
              key={section.path}
            >
              <div
                className={`admin-card-icon admin-icon-${section.color}`}
                aria-hidden="true"
              >
                {section.icon}
              </div>

              <h3>{section.title}</h3>
              <p>{section.description}</p>

              <button
                type="button"
                className="admin-card-button"
                onClick={() => navigate(section.path)}
              >
                {section.button}
                <span aria-hidden="true"> →</span>
              </button>
            </article>
          ))}
        </div>
      </section>

      <footer className="admin-dashboard-footer">
        Hometown Hub · Administration Panel
      </footer>
    </main>
  );
}

export default AdminDashboard;
