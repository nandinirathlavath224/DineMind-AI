import React, { useState } from "react";
import { registerUser } from "../services/authService";
import "./Auth.css";

function Register({ onLoginClick }) {
  const [formData, setFormData] = useState({
    name: "",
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
      const data = await registerUser(formData);

      if (data.success) {
        setMessage(
          "Registration successful! You can now login."
        );

        setFormData({
          name: "",
          email: "",
          password: ""
        });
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

      {/* LEFT BRANDING */}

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
            Your Cravings.
            <br />
            Your Intelligence.
          </h2>

          <p className="showcase-description">
            Create your DineMind account and
            unlock a smarter way to discover
            food, place orders and receive
            personalized recommendations.
          </p>

          <div className="food-highlights">

            <div>
              <span>🤖</span>
              <p>
                Smart Recommendations
              </p>
            </div>

            <div>
              <span>🍴</span>
              <p>
                Explore Delicious Food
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
            “Discover Your Next Favorite.”
          </div>

        </div>

      </div>

      {/* REGISTER FORM */}

      <div className="auth-form-area">

        <div className="auth-card">

          <div className="mobile-brand">
            🍽️ DineMind AI
          </div>

          <div className="auth-heading">

            <span className="auth-label">
              JOIN DINEMIND
            </span>

            <h2>
              Create Account ✨
            </h2>

            <p>
              Start your personalized food
              journey today.
            </p>

          </div>

          <form
            onSubmit={handleSubmit}
            className="auth-form"
          >

            {/* NAME */}

            <div className="form-group">

              <label>
                Full Name
              </label>

              <div className="input-wrapper">

                <span className="input-icon">
                  👤
                </span>

                <input
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />

              </div>

            </div>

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
                  placeholder="Create a password"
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

            {/* REGISTER BUTTON */}

            <button
              type="submit"
              className="auth-submit"
            >
              <span>
                Create My Account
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

          {/* LOGIN LINK */}

          <div className="auth-footer">

            <span>
              Already have an account?
            </span>

            <button
  type="button"
  onClick={onLoginClick}
>
  Login →
</button>

          </div>

          <div className="secure-note">
            🔐 Join DineMind and discover food smarter
          </div>

        </div>

      </div>

    </div>
  );
}

export default Register;