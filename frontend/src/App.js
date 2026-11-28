import React, { useState } from "react";

import Login from "./pages/Login";
import Register from "./pages/Register";
import CustomerDashboard from "./pages/CustomerDashboard";
import StaffDashboard from "./pages/StaffDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import FoodMenu from "./pages/FoodMenu";
import Cart from "./pages/Cart";
import OrderHistory from "./pages/OrderHistory";
import Reservation from "./pages/Reservation";

function App() {
  const [page, setPage] = useState("login");
  const [cartItems, setCartItems] = useState([]);

  const loggedInUser = localStorage.getItem("dinemindUser");

  const user = loggedInUser
    ? JSON.parse(loggedInUser)
    : null;

  // ==========================================
  // CART FUNCTIONS
  // ==========================================

  const handleAddToCart = (food) => {
    setCartItems((previousItems) => {
      const existingItem = previousItems.find(
        (item) => item.id === food.id
      );

      if (existingItem) {
        return previousItems.map((item) =>
          item.id === food.id
            ? {
                ...item,
                quantity: item.quantity + 1
              }
            : item
        );
      }

      return [
        ...previousItems,
        {
          ...food,
          quantity: 1
        }
      ];
    });
  };

  const handleUpdateQuantity = (id, quantity) => {
    if (quantity <= 0) {
      setCartItems((previousItems) =>
        previousItems.filter(
          (item) => item.id !== id
        )
      );

      return;
    }

    setCartItems((previousItems) =>
      previousItems.map((item) =>
        item.id === id
          ? {
              ...item,
              quantity
            }
          : item
      )
    );
  };

  const handleRemove = (id) => {
    setCartItems((previousItems) =>
      previousItems.filter(
        (item) => item.id !== id
      )
    );
  };

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // ==========================================
  // STAFF DASHBOARD
  // ==========================================

  if (user && user.role === "staff") {
    return <StaffDashboard />;
  }

  // ==========================================
  // ADMIN DASHBOARD
  // ==========================================

  if (user && user.role === "admin") {
    return <AdminDashboard />;
  }

  // ==========================================
  // CUSTOMER SECTION
  // ==========================================

  if (user && user.role === "customer") {
    // MENU
    if (page === "menu") {
      return (
        <div>
          <button
            onClick={() => setPage("dashboard")}
            style={{
              margin: "20px",
              padding: "10px 20px",
              cursor: "pointer"
            }}
          >
            ← Back to Dashboard
          </button>

          <FoodMenu
            onAddToCart={handleAddToCart}
            onCartClick={() => setPage("cart")}
            cartCount={cartCount}
          />
        </div>
      );
    }

    // CART
    if (page === "cart") {
      return (
        <Cart
          cartItems={cartItems}
          onUpdateQuantity={handleUpdateQuantity}
          onRemove={handleRemove}
          onBack={() => setPage("menu")}
        />
      );
    }

    // ORDER HISTORY
    if (page === "orders") {
      return (
        <OrderHistory
          onBack={() => setPage("dashboard")}
        />
      );
    }

    // RESERVATION
    if (page === "reservation") {
      return (
        <Reservation
          onBack={() => setPage("dashboard")}
        />
      );
    }

    // CUSTOMER DASHBOARD
    return (
      <CustomerDashboard
        onMenuClick={() => setPage("menu")}
        onOrdersClick={() => setPage("orders")}
        onReservationClick={() =>
          setPage("reservation")
        }
      />
    );
  }

  // ==========================================
  // LOGIN / REGISTER
  // ==========================================

  if (page === "login") {
    return (
      <Login
        onRegisterClick={() =>
          setPage("register")
        }
      />
    );
  }

  return (
    <Register
      onLoginClick={() =>
        setPage("login")
      }
    />
  );
}

export default App;