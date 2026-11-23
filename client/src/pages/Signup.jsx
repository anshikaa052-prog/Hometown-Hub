
import { useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import "./Signup.css";

function Signup() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.password
    ) {
      alert("Please fill in all fields.");
      return;
    }

    if (formData.password.length < 6) {
      alert("Password must be at least 6 characters long.");
      return;
    }

    try {
      setLoading(true);

      const response = await API.post("/auth/register", {
        ...formData,
        name: formData.name.trim(),
        email: formData.email.trim(),
      });

      alert(response.data.message || "Account created successfully!");

      setFormData({
        name: "",
        email: "",
        password: "",
      });
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Sign-up failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-page">
      <div className="signup-container">
        <div className="signup-icon" aria-hidden="true">
          ⌂
        </div>

        <p className="signup-welcome-text">
          JOIN OUR COMMUNITY
        </p>

        <h1>Create your account</h1>

        <p className="signup-subtitle">
          Connect with your community and stay close to your roots.
        </p>

        <form onSubmit={handleSubmit} className="signup-form">
          <div className="signup-field">
            <label htmlFor="signup-name">Full name</label>
            <input
              id="signup-name"
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleChange}
              autoComplete="name"
              required
              disabled={loading}
            />
          </div>

          <div className="signup-field">
            <label htmlFor="signup-email">Email address</label>
            <input
              id="signup-email"
              type="email"
              name="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
              required
              disabled={loading}
            />
          </div>

          <div className="signup-field">
            <label htmlFor="signup-password">Password</label>

            <div className="signup-password-wrapper">
              <input
                id="signup-password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
                minLength={6}
                required
                disabled={loading}
              />

              <button
                type="button"
                className="signup-show-password"
                onClick={() => setShowPassword((previous) => !previous)}
                disabled={loading}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="signup-submit"
            disabled={loading}
          >
            {loading ? "Creating account..." : "Create account  →"}
          </button>
        </form>

        <p className="signup-login-link">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>

        <div className="signup-footer">
          A little closer to home, wherever you are.
        </div>
      </div>
    </div>
  );
}

export default Signup;
