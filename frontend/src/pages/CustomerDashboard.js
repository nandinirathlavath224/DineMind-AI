import React, { useEffect, useState } from "react";
import "./CustomerDashboard.css";

function CustomerDashboard({
  onMenuClick,
  onOrdersClick,
  onReservationClick
}) {
  const user = JSON.parse(
    localStorage.getItem("dinemindUser")
  );

  const [recommendations, setRecommendations] =
    useState([]);

  const [loadingRecommendations, setLoadingRecommendations] =
    useState(false);

  const [recommendationMessage, setRecommendationMessage] =
    useState("");

  const [showRecommendations, setShowRecommendations] =
    useState(false);

  /* ================================
     LOGOUT
  ================================= */

  const handleLogout = () => {
    localStorage.removeItem("dinemindUser");
    window.location.reload();
  };

  /* ================================
     GET AI RECOMMENDATIONS
  ================================= */

  const getAIRecommendations = async () => {
    if (!user || !user.id) {
      setRecommendationMessage(
        "Please login to receive personalized recommendations."
      );
      return;
    }

    setLoadingRecommendations(true);
    setRecommendationMessage("");

    try {
      const response = await fetch(
        `https://dinemind-ai-backend.onrender.com/api/recommendations/${user.id}`
      );

      const data = await response.json();

      if (data.success) {
        setRecommendations(
          data.recommendations || []
        );

        setRecommendationMessage(
          data.reason ||
            "DineMind analyzed your ordering pattern."
        );

        setShowRecommendations(true);
      } else {
        setRecommendationMessage(
          data.message ||
            "Unable to generate recommendations."
        );
      }
    } catch (error) {
      console.error(
        "Recommendation error:",
        error
      );

      setRecommendationMessage(
        "Unable to connect to DineMind AI."
      );
    } finally {
      setLoadingRecommendations(false);
    }
  };

  /* ================================
     LOAD RECOMMENDATIONS
  ================================= */

  useEffect(() => {
    if (user && user.id) {
      getAIRecommendations();
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ================================
     TOP RECOMMENDATION
  ================================= */

  const topRecommendation =
    recommendations.length > 0
      ? recommendations[0]
      : null;

  /* ================================
     AI CONFIDENCE
  ================================= */

  const getConfidence = (score) => {
    if (score >= 80) {
      return {
        label: "High",
        className: "confidence-high"
      };
    }

    if (score >= 65) {
      return {
        label: "Medium",
        className: "confidence-medium"
      };
    }

    return {
      label: "Good",
      className: "confidence-good"
    };
  };

  return (
    <div className="customer-page">

      {/* =========================================
          HEADER
      ========================================= */}

      <header className="customer-header">

        <div className="customer-brand">

          <div className="customer-brand-main">

            <span className="customer-logo">
              🍽️
            </span>

            <h1>
              DineMind <span>AI</span>
            </h1>

          </div>

          <div className="customer-owner">

            <span className="owner-line"></span>

            <span>
              Crafted &amp; Owned by Nandini Rathod
            </span>

            <span className="owner-line"></span>

          </div>

        </div>

        <div className="header-right">

          <div className="header-welcome">
            Welcome,{" "}
            <strong>
              {user?.name || "Customer"}
            </strong>
          </div>

          <button
            className="customer-logout"
            onClick={handleLogout}
          >
            <span>↪</span>
            Logout
          </button>

        </div>

      </header>

      {/* =========================================
          MAIN
      ========================================= */}

      <main className="customer-main">

        {/* =========================================
            HERO
        ========================================= */}

        <section className="customer-hero">

          <div className="hero-content">

            <div className="hero-label">
              ✨ YOUR PERSONAL FOOD COMPANION
            </div>

            <h2 className="hero-slogan">
              Good Food.
              <br />
              <span>Great Mood.</span>
            </h2>

            <p className="hero-description">
              Discover delicious food, explore
              personalized recommendations and
              let DineMind AI understand what
              you love to eat.
            </p>

            <div className="hero-tagline">
              Discover • Choose • Enjoy
            </div>

          </div>

          {/* PREMIUM HERO IMAGE */}

          <div className="hero-food-image">

            <img
              src="/dinemind-hero.png"
              alt="DineMind AI food experience"
            />

          </div>

        </section>

        {/* =========================================
            FEATURE SECTION
        ========================================= */}

        <section className="dashboard-section">

          <div className="section-heading">

            <span className="section-label">
              EXPLORE DINEMIND
            </span>

            <h2>
              Everything You Need,
              <span> In One Place</span>
            </h2>

          </div>

          <div className="customer-feature-grid">

            {/* MENU */}

            <div
              className="customer-feature-card menu-card"
              onClick={onMenuClick}
            >

              <div className="feature-card-top">

                <div className="feature-icon">
                  🍴
                </div>

                <span className="feature-arrow">
                  →
                </span>

              </div>

              <h3>
                Explore Menu
              </h3>

              <p>
                Discover delicious dishes,
                beverages, desserts and more.
              </p>

              <div className="feature-link">
                View Menu →
              </div>

            </div>

            {/* TASTE INTELLIGENCE */}

            <div
              className="customer-feature-card intelligence-card-link"
              onClick={() => {
                document
                  .getElementById(
                    "taste-intelligence"
                  )
                  ?.scrollIntoView({
                    behavior: "smooth"
                  });
              }}
            >

              <div className="feature-card-top">

                <div className="feature-icon">
                  🧠
                </div>

                <span className="feature-arrow">
                  →
                </span>

              </div>

              <h3>
                Taste Intelligence
              </h3>

              <p>
                Let AI understand your taste
                and discover your next favorite.
              </p>

              <div className="feature-link">
                Discover My Taste →
              </div>

            </div>

            {/* RESERVATIONS */}

            <div
              className="customer-feature-card reservation-card"
              onClick={onReservationClick}
            >

              <div className="feature-card-top">

                <div className="feature-icon">
                  🪑
                </div>

                <span className="feature-arrow">
                  →
                </span>

              </div>

              <h3>
                Reservations
              </h3>

              <p>
                Reserve your table and enjoy
                a comfortable dining experience.
              </p>

              <div className="feature-link">
                Reserve Table →
              </div>

            </div>

            {/* ORDERS */}

            <div
              className="customer-feature-card orders-card"
              onClick={onOrdersClick}
            >

              <div className="feature-card-top">

                <div className="feature-icon">
                  📦
                </div>

                <span className="feature-arrow">
                  →
                </span>

              </div>

              <h3>
                My Orders
              </h3>

              <p>
                Track your orders, view history
                and share your food experience.
              </p>

              <div className="feature-link">
                View Orders →
              </div>

            </div>

          </div>

        </section>

        {/* =========================================
            TASTE INTELLIGENCE
        ========================================= */}

        <section
          id="taste-intelligence"
          className="taste-intelligence"
        >

          <div className="taste-glow"></div>

          <div className="taste-content">

            {/* HEADER */}

            <div className="taste-header">

              <div className="taste-label">
                ✨ PERSONALIZED FOOD INTELLIGENCE
              </div>

              <div className="brain-badge">
                🧠
              </div>

              <h2>
                DineMind
                <span> Taste Intelligence</span>
              </h2>

              <p>
                Your personal AI food companion
                learns from your orders, choices
                and ratings to understand what
                makes your taste unique.
              </p>

            </div>

            {/* INTELLIGENCE CARDS */}

            <div className="intelligence-grid">

              <div className="intelligence-card">

                <div className="intelligence-icon">
                  🎯
                </div>

                <h3>
                  Taste Analysis
                </h3>

                <p>
                  Understands the food categories
                  and dishes you enjoy most.
                </p>

              </div>

              <div className="intelligence-card">

                <div className="intelligence-icon">
                  📊
                </div>

                <h3>
                  Order Intelligence
                </h3>

                <p>
                  Studies your previous orders
                  to discover meaningful patterns.
                </p>

              </div>

              <div className="intelligence-card">

                <div className="intelligence-icon">
                  ⭐
                </div>

                <h3>
                  Rating Intelligence
                </h3>

                <p>
                  Uses your ratings and customer
                  feedback to improve recommendations.
                </p>

              </div>

              <div className="intelligence-card">

                <div className="intelligence-icon">
                  ⚡
                </div>

                <h3>
                  Smart Matching
                </h3>

                <p>
                  Matches your preferences with
                  dishes you have not tried yet.
                </p>

              </div>

            </div>

            {/* HOW DINEMIND THINKS */}

            <div className="how-dinemind">

              <div className="how-icon">
                💡
              </div>

              <div>

                <h3>
                  How DineMind thinks
                </h3>

                <p>
                  DineMind analyzes your food
                  preferences, ordering frequency,
                  customer ratings and new-food
                  discovery patterns to calculate
                  a personalized AI match.
                </p>

              </div>

            </div>

            {/* ACTION */}

            <div className="taste-action">

              <button
                className="recommend-button"
                onClick={getAIRecommendations}
                disabled={loadingRecommendations}
              >

                {loadingRecommendations
                  ? "🧠 Analyzing Your Taste..."
                  : "✨ Discover My Perfect Picks"}

              </button>

              <div className="learning-note">
                🔐 Your recommendations become
                smarter as DineMind learns your taste.
              </div>

            </div>

            {/* MESSAGE */}

            {recommendationMessage && (
              <div className="recommendation-message">
                <span>✦</span>
                {recommendationMessage}
              </div>
            )}

            {/* =====================================
                TOP RECOMMENDATION
            ===================================== */}

            {showRecommendations &&
              topRecommendation && (

                <div className="top-recommendation">

                  <div className="top-pick-header">

                    <div>
                      <span className="top-pick-label">
                        🏆 TOP DINEMIND PICK
                      </span>

                      <h3>
                        {topRecommendation.name}
                      </h3>

                      <div className="top-category">
                        {topRecommendation.category}
                      </div>
                    </div>

                    <div className="match-score">

                      <strong>
                        {topRecommendation.ai_match}%
                      </strong>

                      <span>
                        AI MATCH
                      </span>

                    </div>

                  </div>

                  {/* MATCH BAR */}

                  <div className="match-bar-container">

                    <div
                      className="match-bar"
                      style={{
                        width: `${topRecommendation.ai_match}%`
                      }}
                    ></div>

                  </div>

                  {/* DETAILS */}

                  <div className="recommendation-details">

                    <div className="detail-box">

                      <span className="detail-icon">
                        💡
                      </span>

                      <div>

                        <span className="detail-title">
                          WHY THIS WAS CHOSEN
                        </span>

                        <p>
                          {
                            topRecommendation.recommendation_reason
                          }
                        </p>

                      </div>

                    </div>

                    <div className="detail-box">

                      <span className="detail-icon">
                        🍽️
                      </span>

                      <div>

                        <span className="detail-title">
                          ABOUT THIS DISH
                        </span>

                        <p>
                          {
                            topRecommendation.description ||
                            "A delicious choice selected by DineMind AI based on your food preferences."
                          }
                        </p>

                      </div>

                    </div>

                  </div>

                  {/* CONFIDENCE */}

                  <div className="confidence-row">

                    <div className="confidence-left">

                      <span className="confidence-icon">
                        🤖
                      </span>

                      <span>
                        AI Confidence
                      </span>

                    </div>

                    <div
                      className={`confidence-badge ${
                        getConfidence(
                          Number(
                            topRecommendation.ai_match
                          )
                        ).className
                      }`}
                    >
                      {
                        getConfidence(
                          Number(
                            topRecommendation.ai_match
                          )
                        ).label
                      }
                    </div>

                    <span className="confidence-text">
                      Recommendation generated from
                      your personalized food pattern.
                    </span>

                  </div>

                </div>
              )}

            {/* =====================================
                MORE PERSONALIZED PICKS
            ===================================== */}

            {showRecommendations &&
              recommendations.length > 1 && (

                <div className="more-picks">

                  <div className="more-picks-heading">

                    <div>
                      <span>
                        PERSONALIZED FOR YOU
                      </span>

                      <h3>
                        More Personalized Picks
                      </h3>
                    </div>

                    <span className="more-picks-count">
                      {recommendations.length} PICKS
                    </span>

                  </div>

                  <div className="more-picks-grid">

                    {recommendations
                      .slice(1)
                      .map((food) => (

                        <div
                          className="pick-card"
                          key={food.id}
                        >

                          <div className="pick-card-header">

                            <div className="pick-icon">
                              🍴
                            </div>

                            <div className="pick-score">
                              {food.ai_match}%
                            </div>

                          </div>

                          <h4>
                            {food.name}
                          </h4>

                          <span className="pick-category">
                            {food.category}
                          </span>

                          <div className="pick-progress">

                            <div
                              style={{
                                width: `${food.ai_match}%`
                              }}
                            ></div>

                          </div>

                          <p>
                            {food.recommendation_reason}
                          </p>

                        </div>

                      ))}

                  </div>

                </div>
              )}

          </div>

        </section>

        {/* =========================================
            FOOTER SLOGAN
        ========================================= */}

        <div className="customer-footer-slogan">

          <span>
            🍴
          </span>

          Good Food
          <strong>
            →
          </strong>
          Great Mood
          <strong>
            →
          </strong>
          Better Choices

          <span>
            ✨
          </span>

        </div>

      </main>

    </div>
  );
}

export default CustomerDashboard;