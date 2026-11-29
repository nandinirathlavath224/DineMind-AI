import React, { useEffect, useState } from "react";

import "./AdminDashboard.css";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
} from "chart.js";

import {
  Line,
  Bar,
  Doughnut
} from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
);

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalStaff: 0,
    totalOrders: 0,
    totalFoods: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    completedOrders: 0
  });

  const [users, setUsers] = useState([]);

  const [analytics, setAnalytics] = useState({
    salesLast7Days: [],
    topFoods: [],
    orderStatus: [],
    categoryPerformance: []
  });

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  // ==========================================
  // FETCH DASHBOARD STATS
  // ==========================================

  const fetchStats = async () => {
    try {
      const response = await fetch(
        "https://dinemind-ai-backend.onrender.com/api/admin/stats"
      );

      const data = await response.json();

      if (data.success) {
        setStats(data.stats);
      } else {
        setMessage(
          "Failed to load dashboard statistics"
        );
      }
    } catch (error) {
      console.error("Stats error:", error);

      setMessage(
        "Unable to connect to the backend"
      );
    }
  };

  // ==========================================
  // FETCH USERS
  // ==========================================

  const fetchUsers = async () => {
    try {
      const response = await fetch(
        "https://dinemind-ai-backend.onrender.com/api/admin/users"
      );

      const data = await response.json();

      if (data.success) {
        setUsers(data.users);
      }
    } catch (error) {
      console.error("Users error:", error);
    }
  };

  // ==========================================
  // FETCH BUSINESS ANALYTICS
  // ==========================================

  const fetchAnalytics = async () => {
    try {
      const response = await fetch(
        "https://dinemind-ai-backend.onrender.com/api/admin/analytics"
      );

      const data = await response.json();

      if (data.success) {
        setAnalytics(data.analytics);
      } else {
        setMessage(
          "Failed to load business analytics"
        );
      }
    } catch (error) {
      console.error(
        "Analytics error:",
        error
      );

      setMessage(
        "Unable to load business analytics"
      );
    }
  };

  // ==========================================
  // LOAD EVERYTHING
  // ==========================================

  const loadDashboard = async () => {
    setLoading(true);
    setMessage("");

    await Promise.all([
      fetchStats(),
      fetchUsers(),
      fetchAnalytics()
    ]);

    setLoading(false);
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = () => {
    localStorage.removeItem("dinemindUser");
    window.location.reload();
  };

  // ==========================================
  // ROLE STYLE
  // ==========================================

  const getRoleClass = (role) => {
    if (role === "admin") {
      return "role-badge role-admin";
    }

    if (role === "staff") {
      return "role-badge role-staff";
    }

    return "role-badge role-customer";
  };

  // ==========================================
  // SALES LABELS
  // ==========================================

  const salesLabels =
    analytics.salesLast7Days.map((item) =>
      new Date(
        item.sale_date
      ).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short"
      })
    );

  // ==========================================
  // REVENUE LINE CHART
  // ==========================================

  const salesData = {
    labels: salesLabels,

    datasets: [
      {
        label: "Revenue",

        data:
          analytics.salesLast7Days.map(
            (item) =>
              Number(item.revenue)
          ),

        borderColor: "#ff5a36",

        backgroundColor:
          "rgba(255, 90, 54, 0.15)",

        pointBackgroundColor:
          "#ff5a36",

        pointBorderColor:
          "#ffffff",

        pointBorderWidth: 3,

        pointRadius: 6,

        pointHoverRadius: 8,

        borderWidth: 3,

        tension: 0.4,

        fill: true
      }
    ]
  };

  // ==========================================
  // DAILY ORDERS LINE CHART
  // ==========================================

  const orderData = {
    labels: salesLabels,

    datasets: [
      {
        label: "Orders",

        data:
          analytics.salesLast7Days.map(
            (item) =>
              Number(item.total_orders)
          ),

        borderColor: "#6366f1",

        backgroundColor:
          "rgba(99, 102, 241, 0.14)",

        pointBackgroundColor:
          "#6366f1",

        pointBorderColor:
          "#ffffff",

        pointBorderWidth: 3,

        pointRadius: 6,

        pointHoverRadius: 8,

        borderWidth: 3,

        tension: 0.4,

        fill: true
      }
    ]
  };

  // ==========================================
  // TOP FOOD BAR CHART
  // ==========================================

  const topFoodData = {
    labels:
      analytics.topFoods.map(
        (food) => food.name
      ),

    datasets: [
      {
        label: "Quantity Sold",

        data:
          analytics.topFoods.map(
            (food) =>
              Number(
                food.total_quantity
              )
          ),

        backgroundColor: [
          "#ff5a36",
          "#6366f1",
          "#10b981",
          "#f59e0b",
          "#ec4899"
        ],

        borderColor: [
          "#ff5a36",
          "#6366f1",
          "#10b981",
          "#f59e0b",
          "#ec4899"
        ],

        borderWidth: 1,

        borderRadius: 8,

        barThickness: 24
      }
    ]
  };

  // ==========================================
  // ORDER STATUS DOUGHNUT
  // ==========================================

  const orderStatusData = {
    labels:
      analytics.orderStatus.map(
        (item) =>
          item.status
            .charAt(0)
            .toUpperCase() +
          item.status.slice(1)
      ),

    datasets: [
      {
        label: "Orders",

        data:
          analytics.orderStatus.map(
            (item) =>
              Number(item.total)
          ),

        backgroundColor: [
          "#f59e0b",
          "#3b82f6",
          "#8b5cf6",
          "#10b981",
          "#22c55e",
          "#ef4444"
        ],

        borderColor: "#ffffff",

        borderWidth: 3,

        hoverOffset: 8
      }
    ]
  };

  // ==========================================
  // CATEGORY BAR CHART
  // ==========================================

  const categoryData = {
    labels:
      analytics.categoryPerformance.map(
        (item) =>
          item.category
      ),

    datasets: [
      {
        label: "Revenue",

        data:
          analytics.categoryPerformance.map(
            (item) =>
              Number(item.revenue)
          ),

        backgroundColor: [
          "#ff5a36",
          "#6366f1",
          "#10b981",
          "#f59e0b",
          "#ec4899",
          "#06b6d4",
          "#8b5cf6",
          "#84cc16",
          "#ef4444"
        ],

        borderRadius: 8,

        borderWidth: 1
      }
    ]
  };

  // ==========================================
  // TOP FOOD
  // ==========================================

  const topFood =
    analytics.topFoods.length > 0
      ? analytics.topFoods[0]
      : null;

  // ==========================================
  // TOP CATEGORY
  // ==========================================

  const topCategory =
    analytics.categoryPerformance.length >
    0
      ? analytics.categoryPerformance[0]
      : null;

  // ==========================================
  // RECENT REVENUE
  // ==========================================

  const recentRevenue =
    analytics.salesLast7Days.reduce(
      (total, item) =>
        total + Number(item.revenue),
      0
    );

  // ==========================================
  // RECENT ORDERS
  // ==========================================

  const recentOrders =
    analytics.salesLast7Days.reduce(
      (total, item) =>
        total +
        Number(item.total_orders),
      0
    );

  // ==========================================
  // LINE CHART OPTIONS
  // ==========================================

  const lineOptions = {
    responsive: true,

    maintainAspectRatio: false,

    interaction: {
      mode: "index",
      intersect: false
    },

    plugins: {
      legend: {
        display: true,

        labels: {
          usePointStyle: true,

          padding: 20
        }
      },

      tooltip: {
        backgroundColor: "#171717",

        titleColor: "#ffffff",

        bodyColor: "#ffffff",

        padding: 12,

        cornerRadius: 10,

        displayColors: true
      }
    },

    scales: {
      x: {
        grid: {
          display: false
        },

        ticks: {
          color: "#777"
        }
      },

      y: {
        beginAtZero: true,

        grid: {
          color:
            "rgba(0,0,0,0.06)"
        },

        ticks: {
          color: "#777"
        }
      }
    }
  };

  // ==========================================
  // BAR CHART OPTIONS
  // ==========================================

  const barOptions = {
    responsive: true,

    maintainAspectRatio: false,

    plugins: {
      legend: {
        display: true,

        labels: {
          usePointStyle: true
        }
      },

      tooltip: {
        backgroundColor: "#171717",

        titleColor: "#ffffff",

        bodyColor: "#ffffff",

        padding: 12,

        cornerRadius: 10
      }
    },

    scales: {
      x: {
        grid: {
          display: false
        },

        ticks: {
          color: "#666"
        }
      },

      y: {
        beginAtZero: true,

        grid: {
          color:
            "rgba(0,0,0,0.06)"
        },

        ticks: {
          color: "#666"
        }
      }
    }
  };

  // ==========================================
  // HORIZONTAL BAR OPTIONS
  // ==========================================

  const horizontalBarOptions = {
    responsive: true,

    maintainAspectRatio: false,

    indexAxis: "y",

    plugins: {
      legend: {
        display: false
      },

      tooltip: {
        backgroundColor: "#171717",

        titleColor: "#ffffff",

        bodyColor: "#ffffff",

        padding: 12,

        cornerRadius: 10
      }
    },

    scales: {
      x: {
        beginAtZero: true,

        grid: {
          color:
            "rgba(0,0,0,0.06)"
        },

        ticks: {
          color: "#666"
        }
      },

      y: {
        grid: {
          display: false
        },

        ticks: {
          color: "#555",

          font: {
            weight: "600"
          }
        }
      }
    }
  };

  // ==========================================
  // DOUGHNUT OPTIONS
  // ==========================================

  const doughnutOptions = {
    responsive: true,

    maintainAspectRatio: false,

    cutout: "68%",

    plugins: {
      legend: {
        position: "bottom",

        labels: {
          usePointStyle: true,

          padding: 18,

          font: {
            size: 12
          }
        }
      },

      tooltip: {
        backgroundColor: "#171717",

        titleColor: "#ffffff",

        bodyColor: "#ffffff",

        padding: 12,

        cornerRadius: 10
      }
    }
  };

  // ==========================================
  // UI
  // ==========================================

  return (
    <div className="admin-page">

      {/* HEADER */}

      <header className="admin-header">

        <div className="admin-brand">

          <div className="admin-logo">
            🍽️
          </div>

          <div>
            <h1>
              DineMind AI
            </h1>

            <p>
              Intelligent Restaurant Management
            </p>
          </div>

        </div>

        <button
          className="logout-btn"
          onClick={handleLogout}
        >
          Logout
        </button>

      </header>

      <main className="admin-main">

        {/* DASHBOARD HEADING */}

        <section className="dashboard-heading">

          <div>

            <span className="dashboard-label">
              ADMIN CONTROL CENTER
            </span>

            <h2>
              Restaurant Overview
            </h2>

            <p>
              Monitor your restaurant,
              customers, orders and business
              performance from one place.
            </p>

          </div>

          <button
            className="refresh-btn"
            onClick={loadDashboard}
          >
            🔄 Refresh Data
          </button>

        </section>

        {message && (
          <div className="error-message">
            ⚠️ {message}
          </div>
        )}

        {loading ? (

          <div className="loading-box">

            <div className="loading-spinner"></div>

            <h3>
              Loading DineMind analytics...
            </h3>

            <p>
              Preparing your restaurant
              intelligence dashboard.
            </p>

          </div>

        ) : (

          <>

            {/* STAT CARDS */}

            <section className="stats-grid">

              <div className="stat-card customers">

                <div className="stat-icon">
                  👥
                </div>

                <div>
                  <span>
                    Customers
                  </span>

                  <strong>
                    {stats.totalCustomers}
                  </strong>

                  <small>
                    Registered customers
                  </small>
                </div>

              </div>

              <div className="stat-card staff">

                <div className="stat-icon">
                  👨‍🍳
                </div>

                <div>
                  <span>
                    Staff
                  </span>

                  <strong>
                    {stats.totalStaff}
                  </strong>

                  <small>
                    Restaurant staff
                  </small>
                </div>

              </div>

              <div className="stat-card orders">

                <div className="stat-icon">
                  📦
                </div>

                <div>
                  <span>
                    Orders
                  </span>

                  <strong>
                    {stats.totalOrders}
                  </strong>

                  <small>
                    Total orders
                  </small>
                </div>

              </div>

              <div className="stat-card food">

                <div className="stat-icon">
                  🍴
                </div>

                <div>
                  <span>
                    Food Items
                  </span>

                  <strong>
                    {stats.totalFoods}
                  </strong>

                  <small>
                    Items in menu
                  </small>
                </div>

              </div>

              <div className="stat-card revenue">

                <div className="stat-icon">
                  💰
                </div>

                <div>
                  <span>
                    Revenue
                  </span>

                  <strong>
                    ₹
                    {Number(
                      stats.totalRevenue
                    ).toFixed(2)}
                  </strong>

                  <small>
                    Non-cancelled orders
                  </small>
                </div>

              </div>

              <div className="stat-card pending">

                <div className="stat-icon">
                  ⏳
                </div>

                <div>
                  <span>
                    Pending
                  </span>

                  <strong>
                    {stats.pendingOrders}
                  </strong>

                  <small>
                    Awaiting action
                  </small>
                </div>

              </div>

              <div className="stat-card completed">

                <div className="stat-icon">
                  ✅
                </div>

                <div>
                  <span>
                    Completed
                  </span>

                  <strong>
                    {stats.completedOrders}
                  </strong>

                  <small>
                    Successfully completed
                  </small>
                </div>

              </div>

            </section>

            {/* BUSINESS INTELLIGENCE */}

            <section className="section-heading">

              <div className="section-icon">
                🧠
              </div>

              <div>

                <span>
                  DATA-DRIVEN INSIGHTS
                </span>

                <h2>
                  Business Intelligence
                </h2>

                <p>
                  Understand restaurant
                  performance using real
                  order data.
                </p>

              </div>

            </section>

            {/* INSIGHT CARDS */}

            <section className="insight-grid">

              <div className="insight-card">

                <div className="insight-top">

                  <span>
                    💰
                  </span>

                  <small>
                    LAST 7 DAYS
                  </small>

                </div>

                <h3>
                  ₹
                  {recentRevenue.toFixed(2)}
                </h3>

                <p>
                  Recent Revenue
                </p>

              </div>

              <div className="insight-card">

                <div className="insight-top">

                  <span>
                    📦
                  </span>

                  <small>
                    LAST 7 DAYS
                  </small>

                </div>

                <h3>
                  {recentOrders}
                </h3>

                <p>
                  Recent Orders
                </p>

              </div>

              <div className="insight-card highlight">

                <div className="insight-top">

                  <span>
                    🔥
                  </span>

                  <small>
                    TOP SELLER
                  </small>

                </div>

                <h3>
                  {topFood
                    ? topFood.name
                    : "No data"}
                </h3>

                <p>
                  {topFood
                    ? `${topFood.total_quantity} items sold`
                    : "No sales data"}
                </p>

              </div>

              <div className="insight-card">

                <div className="insight-top">

                  <span>
                    🏆
                  </span>

                  <small>
                    TOP CATEGORY
                  </small>

                </div>

                <h3>
                  {topCategory
                    ? topCategory.category
                    : "No data"}
                </h3>

                <p>
                  {topCategory
                    ? `₹${Number(
                        topCategory.revenue
                      ).toFixed(2)} revenue`
                    : "No category data"}
                </p>

              </div>

            </section>

            {/* REVENUE + ORDERS */}

            <section className="chart-grid">

              <div className="chart-card large-chart">

                <div className="chart-heading">

                  <div>

                    <span>
                      PERFORMANCE
                    </span>

                    <h3>
                      📈 Revenue Trend
                    </h3>

                  </div>

                  <div className="chart-badge">
                    7 DAYS
                  </div>

                </div>

                <div className="chart-container">

                  {analytics.salesLast7Days
                    .length === 0 ? (

                    <div className="empty-state">
                      No sales data available.
                    </div>

                  ) : (

                    <Line
                      data={salesData}
                      options={lineOptions}
                    />

                  )}

                </div>

              </div>

              <div className="chart-card large-chart">

                <div className="chart-heading">

                  <div>

                    <span>
                      ACTIVITY
                    </span>

                    <h3>
                      📦 Daily Orders
                    </h3>

                  </div>

                  <div className="chart-badge">
                    7 DAYS
                  </div>

                </div>

                <div className="chart-container">

                  {analytics.salesLast7Days
                    .length === 0 ? (

                    <div className="empty-state">
                      No order data available.
                    </div>

                  ) : (

                    <Line
                      data={orderData}
                      options={lineOptions}
                    />

                  )}

                </div>

              </div>

            </section>

            {/* TOP FOODS + ORDER STATUS */}

            <section className="chart-grid">

              <div className="chart-card">

                <div className="chart-heading">

                  <div>

                    <span>
                      MENU PERFORMANCE
                    </span>

                    <h3>
                      🔥 Top 5 Selling Foods
                    </h3>

                  </div>

                </div>

                <div className="chart-container">

                  {analytics.topFoods
                    .length === 0 ? (

                    <div className="empty-state">
                      No food sales data.
                    </div>

                  ) : (

                    <Bar
                      data={topFoodData}
                      options={
                        horizontalBarOptions
                      }
                    />

                  )}

                </div>

              </div>

              <div className="chart-card">

                <div className="chart-heading">

                  <div>

                    <span>
                      ORDER MONITORING
                    </span>

                    <h3>
                      📦 Order Status
                    </h3>

                  </div>

                </div>

                <div className="chart-container doughnut-container">

                  {analytics.orderStatus
                    .length === 0 ? (

                    <div className="empty-state">
                      No order status data.
                    </div>

                  ) : (

                    <Doughnut
                      data={orderStatusData}
                      options={
                        doughnutOptions
                      }
                    />

                  )}

                </div>

              </div>

            </section>

            {/* CATEGORY PERFORMANCE */}

            <section className="chart-card category-section">

              <div className="chart-heading">

                <div>

                  <span>
                    MENU ANALYTICS
                  </span>

                  <h3>
                    🍽️ Category Performance
                  </h3>

                </div>

              </div>

              <div className="category-chart">

                {analytics.categoryPerformance
                  .length === 0 ? (

                  <div className="empty-state">
                    No category data available.
                  </div>

                ) : (

                  <Bar
                    data={categoryData}
                    options={barOptions}
                  />

                )}

              </div>

            </section>

            {/* TOP FOOD TABLE */}

            <section className="data-card">

              <div className="data-card-heading">

                <div>

                  <span>
                    PRODUCT ANALYTICS
                  </span>

                  <h3>
                    🔥 Top Food Performance
                  </h3>

                </div>

                <div className="table-count">
                  TOP 5
                </div>

              </div>

              <div className="table-wrapper">

                <table>

                  <thead>

                    <tr>
                      <th>Food</th>
                      <th>Category</th>
                      <th>Quantity Sold</th>
                      <th>Orders</th>
                      <th>Revenue</th>
                    </tr>

                  </thead>

                  <tbody>

                    {analytics.topFoods.map(
                      (food, index) => (

                        <tr key={food.id}>

                          <td>

                            <div className="food-name">

                              <span className="rank">
                                #{index + 1}
                              </span>

                              <strong>
                                {food.name}
                              </strong>

                            </div>

                          </td>

                          <td>

                            <span className="category-pill">
                              {food.category}
                            </span>

                          </td>

                          <td>
                            {food.total_quantity}
                          </td>

                          <td>
                            {food.order_count}
                          </td>

                          <td className="revenue-text">
                            ₹
                            {Number(
                              food.revenue
                            ).toFixed(2)}
                          </td>

                        </tr>

                      )
                    )}

                  </tbody>

                </table>

              </div>

            </section>

            {/* CATEGORY TABLE */}

            <section className="data-card">

              <div className="data-card-heading">

                <div>

                  <span>
                    CATEGORY ANALYTICS
                  </span>

                  <h3>
                    📊 Category Revenue
                  </h3>

                </div>

              </div>

              <div className="table-wrapper">

                <table>

                  <thead>

                    <tr>
                      <th>Category</th>
                      <th>Quantity Sold</th>
                      <th>Revenue</th>
                    </tr>

                  </thead>

                  <tbody>

                    {analytics.categoryPerformance.map(
                      (category) => (

                        <tr
                          key={
                            category.category
                          }
                        >

                          <td>

                            <strong>
                              {category.category}
                            </strong>

                          </td>

                          <td>
                            {
                              category.total_quantity
                            }
                          </td>

                          <td className="revenue-text">
                            ₹
                            {Number(
                              category.revenue
                            ).toFixed(2)}
                          </td>

                        </tr>

                      )
                    )}

                  </tbody>

                </table>

              </div>

            </section>

            {/* USERS */}

            <section className="data-card users-card">

              <div className="data-card-heading">

                <div>

                  <span>
                    USER MANAGEMENT
                  </span>

                  <h3>
                    👤 Registered Users
                  </h3>

                </div>

                <div className="table-count">
                  {users.length} USERS
                </div>

              </div>

              {users.length === 0 ? (

                <div className="empty-state">
                  No users found.
                </div>

              ) : (

                <div className="table-wrapper">

                  <table>

                    <thead>

                      <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Created</th>
                      </tr>

                    </thead>

                    <tbody>

                      {users.map((user) => (

                        <tr key={user.id}>

                          <td>
                            #{user.id}
                          </td>

                          <td>

                            <strong>
                              {user.name}
                            </strong>

                          </td>

                          <td>
                            {user.email}
                          </td>

                          <td>

                            <span
                              className={getRoleClass(
                                user.role
                              )}
                            >
                              {user.role}
                            </span>

                          </td>

                          <td>

                            {new Date(
                              user.created_at
                            ).toLocaleDateString(
                              "en-IN"
                            )}

                          </td>

                        </tr>

                      ))}

                    </tbody>

                  </table>

                </div>

              )}

            </section>

          </>

        )}

      </main>

    </div>
  );
}

export default AdminDashboard;