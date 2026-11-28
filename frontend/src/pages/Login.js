import React, { useState } from "react";
import { loginUser } from "../services/authService";
import "./Auth.css";

function Login({ onRegisterClick }) {
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    try {
      const data = await loginUser(formData);

      if (data.success) {
        setMessage(
          `Welcome, ${data.user.name}! Login successful.`
        );

        localStorage.setItem(
          "dinemindUser",
          JSON.stringify(data.user)
        );

        setFormData({
          email: "",
          password: ""
        });

        window.location.reload();
      } else {
        setError(data.message);
      }
    } catch (error) {
      setError(
        "Unable to connect to the server."
      );
    }
  };

  return (
    <div className="auth-page">

      {/* LEFT BRANDING SECTION */}

      <div className="auth-showcase">

        <div className="showcase-content">

          <div className="brand-logo">
            🍽️
          </div>

          <h1>
            DineMind <span>AI</span>
          </h1>

          <p className="brand-tagline">
            Discover • Choose • Enjoy
          </p>

          <div className="showcase-divider"></div>

          <h2>
            Good Food.
            <br />
            Great Mood.
          </h2>

          <p className="showcase-description">
            Your intelligent food companion for
            discovering delicious dishes,
            personalized recommendations and
            memorable dining experiences.
          </p>

          <div className="food-highlights">

            <div>
              <span>🤖</span>
              <p>
                AI Recommendations
              </p>
            </div>

            <div>
              <span>🍴</span>
              <p>
                Delicious Choices
              </p>
            </div>

            <div>
              <span>✨</span>
              <p>
                Personalized Experience
              </p>
            </div>

          </div>

          <div className="food-slogan">
            “Taste More. Choose Smarter.”
          </div>

        </div>

      </div>

      {/* LOGIN SECTION */}

      <div className="auth-form-area">

        <div className="auth-card">

          <div className="mobile-brand">
            🍽️ DineMind AI
          </div>

          <div className="auth-heading">

            <span className="auth-label">
              WELCOME BACK
            </span>

            <h2>
              Welcome Back 👋
            </h2>

            <p>
              Sign in to continue your
              delicious journey.
            </p>

          </div>

          <form
            onSubmit={handleSubmit}
            className="auth-form"
          >

            {/* EMAIL */}

            <div className="form-group">

              <label>
                Email Address
              </label>

              <div className="input-wrapper">

                <span className="input-icon">
                  ✉️
                </span>

                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />

              </div>

            </div>

            {/* PASSWORD */}

            <div className="form-group">

              <label>
                Password
              </label>

              <div className="input-wrapper">

                <span className="input-icon">
                  🔒
                </span>

                <input
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowPassword(
                      !showPassword
                    )
                  }
                >
                  {showPassword
                    ? "🙈"
                    : "👁️"}
                </button>

              </div>

            </div>

            {/* LOGIN BUTTON */}

            <button
              type="submit"
              className="auth-submit"
            >
              <span>
                Login to DineMind
              </span>

              <span>
                →
              </span>
            </button>

          </form>

          {/* SUCCESS */}

          {message && (
            <div className="auth-success">
              ✅ {message}
            </div>
          )}

          {/* ERROR */}

          {error && (
            <div className="auth-error">
              ⚠️ {error}
            </div>
          )}

          <div className="auth-footer">

            <span>
              Don't have an account?
            </span>

            <button
  type="button"
  onClick={onRegisterClick}
>
  Create Account →
</button>

          </div>

          <div className="secure-note">
            🔐 Your DineMind experience starts here
          </div>

        </div>

      </div>

    </div>
  );
}

export default Login;