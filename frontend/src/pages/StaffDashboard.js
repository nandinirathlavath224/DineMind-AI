
import React, { useEffect, useState } from "react";
import "./StaffDashboard.css";

function StaffDashboard() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [processingOrders, setProcessingOrders] = useState([]);

  // ==========================================
  // FETCH ALL ORDERS
  // ==========================================

  const fetchOrders = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        "https://dinemind-ai-backend.onrender.com/api/orders/all"
      );

      const data = await response.json();

      if (data.success) {
        setOrders(data.orders);
      } else {
        setMessage("Failed to fetch orders");
      }
    } catch (error) {
      console.error("Fetch orders error:", error);
      setMessage("Unable to connect to backend");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // ==========================================
  // UPDATE ORDER STATUS
  // ==========================================

  const updateStatus = async (
    orderId,
    status,
    showMessage = true
  ) => {
    try {
      const response = await fetch(
        `https://dinemind-ai-backend.onrender.com/api/orders/${orderId}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ status })
        }
      );

      const data = await response.json();

      if (data.success) {
        if (showMessage) {
          setMessage(
            `Order #${orderId} status updated to ${status}`
          );
        }

        await fetchOrders();
        return true;
      } else {
        if (showMessage) {
          setMessage(
            data.message || "Failed to update status"
          );
        }

        return false;
      }
    } catch (error) {
      console.error("Update status error:", error);

      if (showMessage) {
        setMessage("Unable to update order status");
      }

      return false;
    }
  };

  // ==========================================
  // GROUP ORDER ITEMS BY ORDER ID
  // ==========================================

  const groupedOrders = [];

  orders.forEach((order) => {
    const existingOrder = groupedOrders.find(
      (item) => item.order_id === order.order_id
    );

    if (existingOrder) {
      existingOrder.items.push({
        food_name: order.food_name,
        quantity: order.quantity,
        price: order.price
      });
    } else {
      groupedOrders.push({
        order_id: order.order_id,
        customer_name: order.customer_name,
        customer_email: order.customer_email,
        total_amount: order.total_amount,
        order_type: order.order_type,
        status: order.status,
        order_date: order.order_date,
        items: [
          {
            food_name: order.food_name,
            quantity: order.quantity,
            price: order.price
          }
        ]
      });
    }
  });

  // ==========================================
  // AUTO ORDER PROCESS
  // ==========================================

  const autoProcessOrder = async (order) => {
    const orderId = order.order_id;

    if (processingOrders.includes(orderId)) {
      return;
    }

    if (
      order.status === "completed" ||
      order.status === "cancelled"
    ) {
      setMessage(
        `Order #${orderId} is already ${order.status}.`
      );
      return;
    }

    setProcessingOrders((previous) => [
      ...previous,
      orderId
    ]);

    setMessage(`⚡ Auto processing Order #${orderId}...`);

    const statusFlow = [
      "pending",
      "confirmed",
      "preparing",
      "ready",
      "completed"
    ];

    let currentIndex = statusFlow.indexOf(order.status);

    if (currentIndex === -1) {
      currentIndex = 0;
    }

    try {
      for (
        let i = currentIndex + 1;
        i < statusFlow.length;
        i++
      ) {
        const nextStatus = statusFlow[i];

        await new Promise((resolve) =>
          setTimeout(resolve, 3000)
        );

        const success = await updateStatus(
          orderId,
          nextStatus,
          false
        );

        if (!success) {
          break;
        }

        const messages = {
          confirmed: `✅ Order #${orderId} confirmed`,
          preparing: `👨‍🍳 Order #${orderId} is being prepared`,
          ready: `🍽️ Order #${orderId} is ready`,
          completed: `🎉 Order #${orderId} completed!`
        };

        setMessage(messages[nextStatus]);
      }
    } finally {
      setProcessingOrders((previous) =>
        previous.filter((id) => id !== orderId)
      );

      await fetchOrders();
    }
  };

  // ==========================================
  // AUTO PROCESS ALL ORDERS
  // ==========================================

  const autoProcessAllOrders = async () => {
    const activeOrders = groupedOrders.filter(
      (order) =>
        order.status !== "completed" &&
        order.status !== "cancelled" &&
        !processingOrders.includes(order.order_id)
    );

    if (activeOrders.length === 0) {
      setMessage(
        "All available orders are already completed or cancelled."
      );
      return;
    }

    setMessage(
      `⚡ Starting automatic processing for ${activeOrders.length} order(s)...`
    );

    activeOrders.forEach((order) => {
      autoProcessOrder(order);
    });
  };

  // ==========================================
  // STATUS ICON
  // ==========================================

  const getStatusIcon = (status) => {
    const icons = {
      pending: "📝",
      confirmed: "✅",
      preparing: "👨‍🍳",
      ready: "🍽️",
      completed: "🎉",
      cancelled: "❌"
    };

    return icons[status] || "📦";
  };

  // ==========================================
  // STATUS LABEL
  // ==========================================

  const getStatusLabel = (status) => {
    const labels = {
      pending: "Pending",
      confirmed: "Confirmed",
      preparing: "Preparing",
      ready: "Ready",
      completed: "Completed",
      cancelled: "Cancelled"
    };

    return labels[status] || status;
  };

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = () => {
    localStorage.removeItem("dinemindUser");
    window.location.reload();
  };

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <div className="staff-dashboard">

      {/* HEADER */}

      <header className="staff-header">

        <div className="staff-brand">
          <div className="staff-brand-icon">🍽️</div>

          <div>
            <h1>
              DineMind <span>AI</span>
            </h1>

            <p>Staff Dashboard</p>
          </div>
        </div>

        <button
          className="staff-logout"
          onClick={handleLogout}
        >
          ↪ Logout
        </button>

      </header>

      {/* MAIN CONTENT */}

      <main className="staff-main">

        {/* PAGE HEADING */}

        <section className="staff-page-heading">

          <div>
            <span className="staff-eyebrow">
              RESTAURANT OPERATIONS
            </span>

            <h2>📦 All Orders</h2>

            <p>
              Manage customer orders and update their status.
            </p>
          </div>

          <div className="staff-actions">

            <button
              className="auto-all-button"
              onClick={autoProcessAllOrders}
            >
              ⚡ Auto Process All
            </button>

            <button
              className="refresh-button"
              onClick={fetchOrders}
            >
              🔄 Refresh
            </button>

          </div>

        </section>

        {/* MESSAGE */}

        {message && (
          <div className="staff-message">
            <span>✦</span>
            {message}
          </div>
        )}

        {/* WORKFLOW */}

        <section className="workflow-card">

          <div className="workflow-heading">
            <span className="workflow-icon">⚡</span>

            <div>
              <h3>Fast Demo Order Workflow</h3>
              <p>Automatic order progression</p>
            </div>
          </div>

          <div className="workflow-steps">
            <span>📝 Pending</span>
            <span className="workflow-arrow">→</span>
            <span>✅ Confirmed</span>
            <span className="workflow-arrow">→</span>
            <span>👨‍🍳 Preparing</span>
            <span className="workflow-arrow">→</span>
            <span>🍽️ Ready</span>
            <span className="workflow-arrow">→</span>
            <span>🎉 Completed</span>
          </div>

          <p className="workflow-note">
            Each stage changes automatically every 3 seconds.
          </p>

        </section>

        {/* LOADING */}

        {loading ? (

          <div className="staff-empty-state">
            <div className="staff-loader"></div>
            <h3>Loading orders...</h3>
            <p>Please wait while we fetch customer orders.</p>
          </div>

        ) : groupedOrders.length === 0 ? (

          <div className="staff-empty-state">
            <div className="empty-icon">📭</div>
            <h3>No orders found</h3>
            <p>Customer orders will appear here.</p>
          </div>

        ) : (

          <section className="staff-orders">

            {groupedOrders.map((order) => {

              const isProcessing = processingOrders.includes(
                order.order_id
              );

              return (

                <article
                  className="staff-order-card"
                  key={order.order_id}
                >

                  {/* ORDER HEADER */}

                  <div className="order-header">

                    <div>
                      <span className="order-label">
                        ORDER DETAILS
                      </span>

                      <h2>
                        Order #{order.order_id}
                      </h2>

                      <p className="order-date">
                        🕒 {new Date(
                          order.order_date
                        ).toLocaleString()}
                      </p>
                    </div>

                    <span
                      className={`status-badge status-${order.status}`}
                    >
                      {getStatusIcon(order.status)}{" "}
                      {getStatusLabel(order.status)}
                    </span>

                  </div>

                  <div className="staff-divider"></div>

                  {/* CUSTOMER DETAILS */}

                  <section className="order-section">

                    <h3>👤 Customer Information</h3>

                    <div className="customer-details">

                      <div>
                        <span>Customer Name</span>
                        <strong>{order.customer_name}</strong>
                      </div>

                      <div>
                        <span>Email Address</span>
                        <strong>{order.customer_email}</strong>
                      </div>

                      <div>
                        <span>Order Type</span>
                        <strong>
                          {order.order_type === "dine_in"
                            ? "🍽️ Dine In"
                            : "🛵 Takeaway"}
                        </strong>
                      </div>

                    </div>

                  </section>

                  <div className="staff-divider"></div>

                  {/* ORDERED ITEMS */}

                  <section className="order-section">

                    <h3>🍴 Ordered Items</h3>

                    <div className="ordered-items">

                      {order.items.map((item, index) => (

                        <div
                          className="ordered-item"
                          key={index}
                        >
                          <span>
                            {item.food_name} × {item.quantity}
                          </span>

                          <strong>
                            ₹{(
                              Number(item.price) *
                              Number(item.quantity)
                            ).toFixed(2)}
                          </strong>
                        </div>

                      ))}

                    </div>

                    <div className="order-total">
                      <strong>Total Amount</strong>

                      <strong>
                        ₹{Number(
                          order.total_amount
                        ).toFixed(2)}
                      </strong>
                    </div>

                  </section>

                  <div className="staff-divider"></div>

                  {/* AUTO PROCESS */}

                  <section className="order-section">

                    <h3>⚡ Order Processing</h3>

                    {isProcessing ? (

                      <div className="processing-box">
                        <span className="processing-pulse">
                          ⚡
                        </span>

                        <div>
                          <strong>
                            Automatically processing Order #
                            {order.order_id}...
                          </strong>

                          <p>
                            Status will move to Completed automatically.
                          </p>
                        </div>
                      </div>

                    ) : order.status === "completed" ? (

                      <div className="completed-box">
                        🎉 Order Completed Successfully
                      </div>

                    ) : order.status === "cancelled" ? (

                      <div className="cancelled-box">
                        ❌ Order Cancelled
                      </div>

                    ) : (

                      <button
                        className="auto-order-button"
                        onClick={() => autoProcessOrder(order)}
                      >
                        ⚡ Auto Process Order
                      </button>

                    )}

                  </section>

                  <div className="staff-divider"></div>

                  {/* MANUAL STATUS UPDATE */}

                  <section className="order-section">

                    <h3>🔄 Manual Status Update</h3>

                    <select
                      className="status-select"
                      value={order.status}
                      onChange={(e) =>
                        updateStatus(
                          order.order_id,
                          e.target.value
                        )
                      }
                      disabled={isProcessing}
                    >

                      <option value="pending">
                        📝 Pending
                      </option>

                      <option value="confirmed">
                        ✅ Confirmed
                      </option>

                      <option value="preparing">
                        👨‍🍳 Preparing
                      </option>

                      <option value="ready">
                        🍽️ Ready
                      </option>

                      <option value="completed">
                        🎉 Completed
                      </option>

                      <option value="cancelled">
                        ❌ Cancelled
                      </option>

                    </select>

                  </section>

                </article>

              );
            })}

          </section>

        )}

      </main>

    </div>
  );
}

export default StaffDashboard;
