
import { useEffect, useState } from "react";
import API from "../services/api";
import "./Profile.css";

const allowedImageTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

const MAX_FILE_SIZE = 5 * 1024 * 1024;

function getInitials(name = "") {
  const words = name.trim().split(/\s+/).filter(Boolean);

  if (!words.length) return "U";

  return words
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}

function isValidImageUrl(url) {
  if (!url || typeof url !== "string") return false;

  return !/\.pdf(?:$|[?#])|\/raw\/upload\//i.test(url);
}

function Profile() {
  const [profile, setProfile] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    bio: "",
    city: "",
    state: "",
    country: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    const getProfile = async () => {
      try {
        const response = await API.get("/profile");
        const user = response.data.user;

        setProfile(user);

        setFormData({
          name: user.name || "",
          bio: user.bio || "",
          city: user.hometown?.city || "",
          state: user.hometown?.state || "",
          country: user.hometown?.country || "",
        });
      } catch (error) {
        setAlert({
          type: "error",
          message:
            error.response?.data?.message || "Failed to load profile.",
        });
      } finally {
        setLoading(false);
      }
    };

    getProfile();
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlert(null);

    try {
      setSaving(true);

      const response = await API.put("/profile", {
        name: formData.name,
        bio: formData.bio,
        hometown: {
          city: formData.city,
          state: formData.state,
          country: formData.country,
        },
      });

      setProfile(response.data.user);

      setAlert({
        type: "success",
        message: response.data.message || "Profile updated successfully.",
      });
    } catch (error) {
      setAlert({
        type: "error",
        message:
          error.response?.data?.message || "Failed to update profile.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleProfilePicture = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setAlert(null);

    if (!allowedImageTypes.includes(file.type)) {
      setAlert({
        type: "error",
        message: "Please select a valid JPG, PNG, WEBP, or GIF image.",
      });
      e.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setAlert({
        type: "error",
        message: "Image size must be less than 5 MB.",
      });
      e.target.value = "";
      return;
    }

    try {
      setUploading(true);

      const data = new FormData();
      data.append("profilePic", file);

      const response = await API.post("/profile/picture", data);

      setProfile((prev) => ({
        ...prev,
        profilePic: response.data.profilePic,
      }));

      setImageError(false);

      setAlert({
        type: "success",
        message:
          response.data.message || "Profile picture uploaded successfully.",
      });
    } catch (error) {
      setAlert({
        type: "error",
        message:
          error.response?.data?.message ||
          "Profile picture upload failed.",
      });
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  if (loading) {
    return (
      <main className="profile-page">
        <div className="profile-message">
          <div className="profile-loader" />
          <p>Loading your profile...</p>
        </div>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="profile-page">
        <div className="profile-message">
          <h2>Profile unavailable</h2>
          <p>Unable to load your profile. Please refresh the page.</p>
        </div>
      </main>
    );
  }

  const showProfileImage =
    isValidImageUrl(profile.profilePic) && !imageError;

  const initials = getInitials(profile.name || profile.email);

  const hometown = [
    profile.hometown?.city,
    profile.hometown?.state,
    profile.hometown?.country,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <main className="profile-page">
      <div className="profile-container">
        <section className="profile-hero">
          <div>
            <span className="profile-eyebrow">YOUR ACCOUNT</span>
            <h1>My Profile</h1>
            <p>
              Manage your personal information and let your community
              know more about you.
            </p>
          </div>

          <div className="profile-hero-icon">👤</div>
        </section>

        {alert && (
          <div
            className={`profile-alert profile-alert-${alert.type}`}
            role="status"
          >
            <span>{alert.type === "success" ? "✓" : "!"}</span>
            <p>{alert.message}</p>
          </div>
        )}

        <div className="profile-layout">
          <aside className="profile-sidebar">
            <section className="profile-identity-card">
              <div className="profile-avatar-wrap">
                {showProfileImage ? (
                  <img
                    className="profile-avatar"
                    src={profile.profilePic}
                    alt={`${profile.name || "User"} profile`}
                    onError={() => setImageError(true)}
                  />
                ) : (
                  <div className="profile-avatar profile-avatar-initials">
                    {initials}
                  </div>
                )}

                <span className="profile-avatar-status" />
              </div>

              <h2>{profile.name || "User"}</h2>

              <p className="profile-identity-email">
                {profile.email}
              </p>

              <div className="profile-member-badge">
                <span>✦</span>
                Community Member
              </div>

              <div className="profile-sidebar-divider" />

              <div className="profile-upload-section">
                <label
                  htmlFor="profile-picture-input"
                  className={`profile-upload-button ${
                    uploading ? "is-uploading" : ""
                  }`}
                >
                  {uploading ? "Uploading..." : "📷 Change Profile Picture"}
                </label>

                <input
                  id="profile-picture-input"
                  className="profile-file-input"
                  type="file"
                  accept="image/*"
                  onChange={handleProfilePicture}
                  disabled={uploading}
                />

                <p className="profile-upload-hint">
                  JPG, PNG, WEBP or GIF. Maximum size 5 MB.
                </p>
              </div>

              <div className="profile-sidebar-divider" />

              <div className="profile-hometown">
                <div className="profile-detail-icon">📍</div>

                <div>
                  <span className="profile-detail-label">
                    HOMETOWN
                  </span>
                  <p>{hometown || "Add your hometown"}</p>
                </div>
              </div>
            </section>

            <section className="profile-tip-card">
              <div className="profile-tip-icon">💡</div>
              <h3>Complete your profile</h3>
              <p>
                Add your hometown and a short bio so other community
                members can get to know you better.
              </p>
            </section>
          </aside>

          <section className="profile-editor-card">
            <div className="profile-editor-heading">
              <div>
                <h2>Personal Information</h2>
                <p>Update your details and profile information.</p>
              </div>

              <div className="profile-edit-icon">✎</div>
            </div>

            <form className="profile-form" onSubmit={handleSubmit}>
              <div className="profile-section-label">
                <span>01</span>
                BASIC INFORMATION
              </div>

              <div className="profile-field">
                <label htmlFor="profile-name">Full Name</label>
                <input
                  id="profile-name"
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="profile-field">
                <label htmlFor="profile-email">Email Address</label>
                <input
                  id="profile-email"
                  type="email"
                  value={profile.email || ""}
                  disabled
                  readOnly
                />
                <small>Your registered email address cannot be changed here.</small>
              </div>

              <div className="profile-field">
                <label htmlFor="profile-bio">About Me</label>
                <textarea
                  id="profile-bio"
                  name="bio"
                  placeholder="Tell your community about yourself..."
                  value={formData.bio}
                  onChange={handleChange}
                  rows={4}
                />
              </div>

              <div className="profile-form-divider" />

              <div className="profile-section-label">
                <span>02</span>
                HOMETOWN DETAILS
              </div>

              <div className="profile-location-grid">
                <div className="profile-field">
                  <label htmlFor="profile-city">City</label>
                  <input
                    id="profile-city"
                    type="text"
                    name="city"
                    placeholder="Enter city"
                    value={formData.city}
                    onChange={handleChange}
                  />
                </div>

                <div className="profile-field">
                  <label htmlFor="profile-state">State</label>
                  <input
                    id="profile-state"
                    type="text"
                    name="state"
                    placeholder="Enter state"
                    value={formData.state}
                    onChange={handleChange}
                  />
                </div>

                <div className="profile-field profile-country-field">
                  <label htmlFor="profile-country">Country</label>
                  <input
                    id="profile-country"
                    type="text"
                    name="country"
                    placeholder="Enter country"
                    value={formData.country}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="profile-form-footer">
                <p>
                  Keep your profile information up to date.
                </p>

                <button
                  className="profile-save-button"
                  type="submit"
                  disabled={saving || uploading}
                >
                  {saving ? (
                    <>
                      <span className="profile-button-spinner" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <span>✓</span>
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>
        </div>

        <footer className="profile-footer">
          <span>Hometown Hub</span>
          <span>Your community, your connection.</span>
        </footer>
      </div>
    </main>
  );
}

export default Profile;
