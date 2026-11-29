import React, { useCallback, useEffect, useState } from "react";
import ReviewForm from "../components/ReviewForm";
import "./OrderHistory.css";

function OrderHistory({ onBack }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  // ==========================================
  // GET CURRENT USER
  // ==========================================

  const getCurrentUser = () => {
    try {
      return JSON.parse(localStorage.getItem("dinemindUser"));
    } catch (error) {
      console.error("User data error:", error);
      return null;
    }
  };

  // ==========================================
  // FETCH ORDERS
  // ==========================================

  const fetchOrders = useCallback(async (showRefreshing = false) => {
    try {
      if (showRefreshing) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const user = getCurrentUser();

      if (!user?.id) {
        setError("Please login to view your orders.");
        return;
      }

      const response = await fetch(
        `https://dinemind-ai-backend.onrender.com/api/orders/user/${user.id}`
      );

      if (!response.ok) {
        throw new Error("Failed to load orders.");
      }

      const data = await response.json();

      if (data.success) {
        setOrders(data.orders || []);
        setLastUpdated(new Date());
      } else {
        setError(data.message || "Failed to load orders.");
      }
    } catch (error) {
      console.error("Order history error:", error);
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // ==========================================
  // INITIAL LOAD + AUTOMATIC REFRESH
  // ==========================================

  useEffect(() => {
    fetchOrders();

    const interval = setInterval(() => {
      fetchOrders(true);
    }, 5000);

    return () => clearInterval(interval);
  }, [fetchOrders]);

  // ==========================================
  // ORDER STATUS STEPS
  // ==========================================

  const statusSteps = [
    { key: "pending", label: "Order Placed", icon: "📝" },
    { key: "confirmed", label: "Confirmed", icon: "✅" },
    { key: "preparing", label: "Preparing", icon: "👨‍🍳" },
    { key: "ready", label: "Ready", icon: "🍽️" },
    { key: "completed", label: "Completed", icon: "🎉" }
  ];

  // ==========================================
  // STATUS HELPERS
  // ==========================================

  const getStatusIndex = (status) =>
    statusSteps.findIndex((step) => step.key === status);

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "#f39c12";
      case "confirmed":
        return "#3498db";
      case "preparing":
        return "#9b59b6";
      case "ready":
        return "#27ae60";
      case "completed":
        return "#2ecc71";
      case "cancelled":
        return "#e74c3c";
      default:
        return "#777";
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case "pending":
        return "Order Placed";
      case "confirmed":
        return "Confirmed";
      case "preparing":
        return "Preparing";
      case "ready":
        return "Ready";
      case "completed":
        return "Completed";
      case "cancelled":
        return "Cancelled";
      default:
        return status;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "pending":
        return "📝";
      case "confirmed":
        return "✅";
      case "preparing":
        return "👨‍🍳";
      case "ready":
        return "🍽️";
      case "completed":
        return "🎉";
      case "cancelled":
        return "❌";
      default:
        return "📦";
    }
  };

  // ==========================================
  // GROUP ORDER ITEMS BY ORDER ID
  // ==========================================

  const groupedOrders = orders.reduce((groups, item) => {
    if (!groups[item.order_id]) {
      groups[item.order_id] = {
        order_id: item.order_id,
        total_amount: item.total_amount,
        order_type: item.order_type,
        status: item.status,
        order_date: item.order_date,
        items: []
      };
    }

    groups[item.order_id].items.push(item);
    return groups;
  }, {});

  const orderList = Object.values(groupedOrders);

  const currentUser = getCurrentUser();

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="order-history-page order-history-loading">
        <div className="loading-icon">🍽️</div>
        <h2>Preparing Your Order History</h2>
        <p>Please wait while we retrieve your delicious moments.</p>
      </div>
    );
  }

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <div className="order-history-page">

      {/* TOP BAR */}
      <div className="order-history-topbar">
        <button
          className="oh-button oh-back-button"
          onClick={() => {
            if (typeof onBack === "function") {
              onBack();
            }
          }}
        >
          ← Back to Dashboard
        </button>

        <button
          className="oh-button oh-refresh-button"
          onClick={() => fetchOrders(true)}
          disabled={refreshing}
        >
          {refreshing ? "🔄 Refreshing..." : "🔄 Refresh Status"}
        </button>
      </div>

      {/* PAGE HEADING */}
      <section className="order-history-heading">
        <span className="order-heading-icon">📦</span>

        <div>
          <p className="order-eyebrow">YOUR DINING JOURNEY</p>
          <h1>My Orders</h1>
          <p className="order-heading-description">
            Every order, every craving, all in one place.
          </p>
        </div>
      </section>

      {/* AUTOMATIC REFRESH INFORMATION */}
      <div className="order-refresh-info">
        <span className="refresh-pulse">●</span>

        <div>
          <strong>Live Order Tracking</strong>
          <p>
            Order status updates automatically every 5 seconds.
            {lastUpdated && (
              <>
                {" "}Last checked:{" "}
                {lastUpdated.toLocaleTimeString("en-IN")}
              </>
            )}
          </p>
        </div>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="order-error-message">
          <span>⚠️</span>
          <p>{error}</p>
          <button onClick={() => fetchOrders()}>
            Try Again
          </button>
        </div>
      )}

      {/* EMPTY ORDER HISTORY */}
      {!error && orderList.length === 0 && (
        <div className="order-empty-state">
          <div className="empty-order-icon">🛍️</div>
          <h2>Your Table Is Waiting!</h2>
          <p>
            You haven't placed any orders yet. Discover something
            delicious from the DineMind AI menu.
          </p>

          <button
            className="oh-button oh-refresh-button"
            onClick={() => {
              if (typeof onBack === "function") {
                onBack();
              }
            }}
          >
            Explore DineMind AI
          </button>
        </div>
      )}

      {/* ORDER LIST */}
      <div className="order-history-list">
        {orderList.map((order) => {
          const currentStatusIndex = getStatusIndex(order.status);
          const isCancelled = order.status === "cancelled";
          const isCompleted = order.status === "completed";

          return (
            <article
              key={order.order_id}
              className="order-history-card"
            >

              {/* ORDER HEADER */}
              <div className="order-card-header">
                <div>
                  <p className="order-card-eyebrow">
                    DINEMIND AI · ORDER DETAILS
                  </p>

                  <h2>Order #{order.order_id}</h2>

                  <p className="order-date">
                    📅{" "}
                    {order.order_date
                      ? new Date(order.order_date).toLocaleString(
                          "en-IN",
                          {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                            hour: "numeric",
                            minute: "2-digit",
                            hour12: true
                          }
                        )
                      : "Date unavailable"}
                  </p>
                </div>

                <div
                  className={`order-status-badge status-${order.status}`}
                  style={{
                    "--status-color": getStatusColor(order.status)
                  }}
                >
                  <span>{getStatusIcon(order.status)}</span>
                  {getStatusLabel(order.status)}
                </div>
              </div>

              {/* ORDER TYPE */}
              <div className="order-type-row">
                <span className="order-detail-icon">🍽️</span>

                <span className="order-detail-label">
                  Order Type
                </span>

                <strong>
                  {order.order_type === "dine_in"
                    ? "Dine In"
                    : "Takeaway"}
                </strong>
              </div>

              {/* ORDER TRACKING */}
              <section className="order-tracking-section">
                <div className="order-section-heading">
                  <span>🚚</span>
                  <div>
                    <h3>Order Tracking</h3>
                    <p>Follow your order from kitchen to table.</p>
                  </div>
                </div>

                {isCancelled ? (
                  <div className="order-cancelled-message">
                    ❌ This order has been cancelled.
                  </div>
                ) : (
                  <div className="order-tracking-timeline">
                    {statusSteps.map((step, index) => {
                      const completed = index <= currentStatusIndex;
                      const isCurrent = index === currentStatusIndex;

                      return (
                        <div
                          key={step.key}
                          className={[
                            "order-tracking-step",
                            completed ? "step-completed" : "",
                            isCurrent ? "step-current" : ""
                          ].join(" ")}
                        >
                          {index < statusSteps.length - 1 && (
                            <div
                              className={[
                                "order-tracking-line",
                                index < currentStatusIndex
                                  ? "line-completed"
                                  : ""
                              ].join(" ")}
                            />
                          )}

                          <div className="order-step-icon">
                            {step.icon}
                          </div>

                          <p className="order-step-label">
                            {step.label}
                          </p>

                          {isCurrent && (
                            <span className="order-current-label">
                              CURRENT
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* ORDER ITEMS */}
              <section className="order-items-section">
                <div className="order-section-heading">
                  <span>🍴</span>
                  <div>
                    <h3>Your Items</h3>
                    <p>
                      {order.items.length}{" "}
                      {order.items.length === 1 ? "item" : "items"} in
                      this order
                    </p>
                  </div>
                </div>

                <div className="order-items-list">
                  {order.items.map((item, index) => (
                    <div
                      key={`${order.order_id}-${item.food_id}-${index}`}
                      className="order-item"
                    >
                      <div className="order-item-details">
                        <span className="order-item-icon">🥘</span>

                        <div>
                          <h4>{item.food_name}</h4>
                          <p>Quantity: {item.quantity}</p>
                        </div>
                      </div>

                      <strong className="order-item-price">
                        ₹
                        {(
                          Number(item.price) *
                          Number(item.quantity)
                        ).toFixed(2)}
                      </strong>

                      {/* REVIEWS ONLY AFTER COMPLETION */}
                      {isCompleted && currentUser && (
                        <div className="order-item-review">
                          <ReviewForm
                            userId={currentUser.id}
                            foodId={item.food_id}
                            foodName={item.food_name}
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>

              {/* ORDER TOTAL */}
              <div className="order-total-section">
                <div>
                  <p>YOUR TOTAL</p>
                  <span>Thank you for choosing DineMind AI.</span>
                </div>

                <strong>
                  ₹{Number(order.total_amount).toFixed(2)}
                </strong>
              </div>

              {/* COMPLETED MESSAGE */}
              {isCompleted && (
                <div className="order-completed-message">
                  <span className="completed-message-icon">🎉</span>
                  <div>
                    <h3>Your Order Is Complete!</h3>
                    <p>
                      We hope you enjoyed your meal. Rate your food
                      to help DineMind AI understand your preferences.
                    </p>
                  </div>
                </div>
              )}

            </article>
          );
        })}
      </div>

      {/* FOOTER */}
      <footer className="order-history-footer">
        <span>🍽️</span>
        <p>
          Crafted with care by <strong>DineMind AI</strong>
        </p>
        <span>✨</span>
      </footer>

    </div>
  );
}

export default OrderHistory;