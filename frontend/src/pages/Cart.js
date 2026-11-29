import React, { useState } from "react";

function Cart({
  cartItems,
  onUpdateQuantity,
  onRemove,
  onBack
}) {
  const [orderType, setOrderType] = useState("dine_in");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState(null);

  // ==========================================
  // PRICE CALCULATIONS
  // ==========================================

  const subtotal = cartItems.reduce(
    (total, item) =>
      total + Number(item.price) * item.quantity,
    0
  );

  const gst = subtotal * 0.05;

  const totalAmount = subtotal + gst;

  // ==========================================
  // PLACE ORDER
  // ==========================================

  const handlePlaceOrder = async () => {
    setMessage("");
    setError("");

    if (cartItems.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    const loggedInUser = localStorage.getItem(
      "dinemindUser"
    );

    if (!loggedInUser) {
      setError(
        "Please login before placing an order."
      );
      return;
    }

    const user = JSON.parse(loggedInUser);

    setPlacingOrder(true);

    const orderData = {
      user_id: user.id,

      total_amount: Number(
        totalAmount.toFixed(2)
      ),

      order_type: orderType,

      items: cartItems.map((item) => ({
        food_id: item.id,
        quantity: item.quantity,
        price: Number(item.price)
      }))
    };

    try {
      const response = await fetch(
        "https://dinemind-ai-backend.onrender.com/api/orders",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify(orderData)
        }
      );

      const data = await response.json();

      if (data.success) {
        setOrderId(data.orderId);

        setMessage(
          `Order placed successfully! Order ID: ${data.orderId}`
        );

        setOrderPlaced(true);

        // Clear cart
        cartItems.forEach((item) => {
          onRemove(item.id);
        });
      } else {
        setError(
          data.message ||
            "Failed to place order."
        );
      }
    } catch (error) {
      console.error(
        "Order error:",
        error
      );

      setError(
        "Unable to connect to the server."
      );
    }

    setPlacingOrder(false);
  };

  // ==========================================
  // EMPTY CART / SUCCESS SCREEN
  // ==========================================

  if (
    cartItems.length === 0 &&
    orderPlaced
  ) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background:
            "linear-gradient(135deg, #f7f7f7, #eeeeee)",
          padding: "40px 20px",
          display: "flex",
          justifyContent: "center",
          alignItems: "center"
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: "550px",
            background: "white",
            borderRadius: "20px",
            padding: "45px 30px",
            textAlign: "center",
            boxShadow:
              "0 10px 30px rgba(0,0,0,0.10)"
          }}
        >
          <div
            style={{
              width: "80px",
              height: "80px",
              borderRadius: "50%",
              background: "#e8f8ed",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 20px",
              fontSize: "42px"
            }}
          >
            ✓
          </div>

          <h1
            style={{
              marginBottom: "10px",
              color: "#222"
            }}
          >
            Order Confirmed! 🎉
          </h1>

          <p
            style={{
              color: "#666",
              fontSize: "16px"
            }}
          >
            Your delicious food is on its way
            to being prepared.
          </p>

          <div
            style={{
              background: "#f7f7f7",
              borderRadius: "12px",
              padding: "18px",
              marginTop: "25px",
              marginBottom: "25px"
            }}
          >
            <p
              style={{
                margin: 0,
                color: "#777"
              }}
            >
              Order ID
            </p>

            <h2
              style={{
                margin: "5px 0 0",
                color: "#222"
              }}
            >
              #{orderId}
            </h2>
          </div>

          <button
            onClick={onBack}
            style={{
              width: "100%",
              padding: "14px",
              border: "none",
              borderRadius: "10px",
              background: "#222",
              color: "white",
              fontSize: "16px",
              fontWeight: "bold",
              cursor: "pointer"
            }}
          >
            🍽️ Continue Ordering
          </button>
        </div>
      </div>
    );
  }

  // ==========================================
  // EMPTY CART
  // ==========================================

  if (cartItems.length === 0) {
    return (
      <div
        style={{
          minHeight: "100vh",
          backgroundColor: "#f5f5f5",
          padding: "40px 20px"
        }}
      >
        <button
          onClick={onBack}
          style={{
            padding: "10px 20px",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            background: "#222",
            color: "white"
          }}
        >
          ← Back to Menu
        </button>

        <div
          style={{
            maxWidth: "650px",
            margin: "80px auto",
            background: "white",
            padding: "50px 30px",
            borderRadius: "20px",
            textAlign: "center",
            boxShadow:
              "0 5px 20px rgba(0,0,0,0.08)"
          }}
        >
          <div
            style={{
              fontSize: "70px",
              marginBottom: "15px"
            }}
          >
            🛒
          </div>

          <h1>Your Cart is Empty</h1>

          <p
            style={{
              color: "#777",
              fontSize: "16px"
            }}
          >
            Add some delicious food from our
            menu to get started.
          </p>

          <button
            onClick={onBack}
            style={{
              marginTop: "20px",
              padding: "13px 30px",
              border: "none",
              borderRadius: "8px",
              background: "#222",
              color: "white",
              fontSize: "16px",
              cursor: "pointer"
            }}
          >
            🍽️ Browse Menu
          </button>
        </div>
      </div>
    );
  }

  // ==========================================
  // CART PAGE
  // ==========================================

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#f5f5f5",
        padding: "25px"
      }}
    >
      {/* HEADER */}

      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto 25px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "15px"
        }}
      >
        <div>
          <button
            onClick={onBack}
            style={{
              padding: "9px 18px",
              border: "none",
              borderRadius: "8px",
              background: "#222",
              color: "white",
              cursor: "pointer",
              marginBottom: "15px"
            }}
          >
            ← Back to Menu
          </button>

          <h1
            style={{
              margin: 0,
              color: "#222"
            }}
          >
            🛒 Your Cart
          </h1>

          <p
            style={{
              marginTop: "6px",
              color: "#777"
            }}
          >
            Review your items before placing
            your order.
          </p>
        </div>

        <div
          style={{
            background: "white",
            padding: "12px 18px",
            borderRadius: "10px",
            boxShadow:
              "0 3px 10px rgba(0,0,0,0.06)"
          }}
        >
          <strong>
            {cartItems.reduce(
              (total, item) =>
                total + item.quantity,
              0
            )}
          </strong>{" "}
          items
        </div>
      </div>

      {/* MAIN CONTENT */}

      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns:
            "minmax(0, 2fr) minmax(320px, 1fr)",
          gap: "25px",
          alignItems: "start"
        }}
      >
        {/* CART ITEMS */}

        <div>
          {cartItems.map((item) => (
            <div
              key={item.id}
              style={{
                background: "white",
                borderRadius: "15px",
                padding: "18px",
                marginBottom: "15px",
                display: "flex",
                gap: "18px",
                alignItems: "center",
                boxShadow:
                  "0 3px 12px rgba(0,0,0,0.06)"
              }}
            >
              {/* FOOD IMAGE */}

              <div
                style={{
                  width: "100px",
                  height: "100px",
                  flexShrink: 0,
                  borderRadius: "12px",
                  overflow: "hidden",
                  background: "#f2f2f2"
                }}
              >
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover"
                    }}
                    onError={(e) => {
                      e.currentTarget.style.display =
                        "none";
                    }}
                  />
                ) : (
                  <div
                    style={{
                      height: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "35px"
                    }}
                  >
                    🍽️
                  </div>
                )}
              </div>

              {/* ITEM DETAILS */}

              <div
                style={{
                  flex: 1,
                  minWidth: 0
                }}
              >
                <h2
                  style={{
                    margin: "0 0 5px",
                    fontSize: "19px",
                    color: "#222"
                  }}
                >
                  {item.name}
                </h2>

                <p
                  style={{
                    margin: "0 0 8px",
                    color: "#777",
                    fontSize: "14px"
                  }}
                >
                  {item.category}
                </p>

                <strong>
                  ₹
                  {Number(item.price).toFixed(2)}
                </strong>

                {/* QUANTITY */}

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    marginTop: "12px",
                    gap: "10px"
                  }}
                >
                  <button
                    onClick={() =>
                      onUpdateQuantity(
                        item.id,
                        item.quantity - 1
                      )
                    }
                    style={{
                      width: "32px",
                      height: "32px",
                      border: "1px solid #ddd",
                      borderRadius: "7px",
                      background: "white",
                      cursor: "pointer",
                      fontSize: "18px"
                    }}
                  >
                    −
                  </button>

                  <span
                    style={{
                      minWidth: "25px",
                      textAlign: "center",
                      fontWeight: "bold"
                    }}
                  >
                    {item.quantity}
                  </span>

                  <button
                    onClick={() =>
                      onUpdateQuantity(
                        item.id,
                        item.quantity + 1
                      )
                    }
                    style={{
                      width: "32px",
                      height: "32px",
                      border: "1px solid #ddd",
                      borderRadius: "7px",
                      background: "white",
                      cursor: "pointer",
                      fontSize: "18px"
                    }}
                  >
                    +
                  </button>

                  <button
                    onClick={() =>
                      onRemove(item.id)
                    }
                    style={{
                      marginLeft: "8px",
                      border: "none",
                      background: "none",
                      color: "#d33",
                      cursor: "pointer",
                      fontWeight: "bold"
                    }}
                  >
                    🗑️ Remove
                  </button>
                </div>
              </div>

              {/* ITEM TOTAL */}

              <div
                style={{
                  textAlign: "right",
                  alignSelf: "flex-start"
                }}
              >
                <strong
                  style={{
                    fontSize: "18px"
                  }}
                >
                  ₹
                  {(
                    Number(item.price) *
                    item.quantity
                  ).toFixed(2)}
                </strong>
              </div>
            </div>
          ))}
        </div>

        {/* CHECKOUT SUMMARY */}

        <div
          style={{
            background: "white",
            borderRadius: "18px",
            padding: "25px",
            boxShadow:
              "0 5px 20px rgba(0,0,0,0.07)",
            position: "sticky",
            top: "20px"
          }}
        >
          <h2
            style={{
              marginTop: 0
            }}
          >
            Order Summary
          </h2>

          {/* ORDER TYPE */}

          <div
            style={{
              marginTop: "20px",
              paddingBottom: "20px",
              borderBottom:
                "1px solid #eee"
            }}
          >
            <h3
              style={{
                fontSize: "16px"
              }}
            >
              🍽️ Order Type
            </h3>

            <label
              style={{
                display: "block",
                padding: "12px",
                border: "1px solid #ddd",
                borderRadius: "9px",
                marginBottom: "10px",
                cursor: "pointer"
              }}
            >
              <input
                type="radio"
                value="dine_in"
                checked={
                  orderType === "dine_in"
                }
                onChange={(e) =>
                  setOrderType(e.target.value)
                }
              />{" "}
              🍽️ Dine In
            </label>

            <label
              style={{
                display: "block",
                padding: "12px",
                border: "1px solid #ddd",
                borderRadius: "9px",
                cursor: "pointer"
              }}
            >
              <input
                type="radio"
                value="takeaway"
                checked={
                  orderType === "takeaway"
                }
                onChange={(e) =>
                  setOrderType(e.target.value)
                }
              />{" "}
              🥡 Takeaway
            </label>
          </div>

          {/* PRICE BREAKDOWN */}

          <div
            style={{
              paddingTop: "20px"
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "12px"
              }}
            >
              <span>Subtotal</span>
              <strong>
                ₹{subtotal.toFixed(2)}
              </strong>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "12px",
                color: "#666"
              }}
            >
              <span>GST (5%)</span>
              <span>
                ₹{gst.toFixed(2)}
              </span>
            </div>

            <div
              style={{
                borderTop:
                  "1px solid #ddd",
                marginTop: "15px",
                paddingTop: "18px",
                display: "flex",
                justifyContent: "space-between",
                fontSize: "21px"
              }}
            >
              <strong>Total</strong>

              <strong>
                ₹{totalAmount.toFixed(2)}
              </strong>
            </div>
          </div>

          {/* MESSAGES */}

          {message && (
            <div
              style={{
                marginTop: "18px",
                padding: "12px",
                borderRadius: "8px",
                background: "#e9f8ed",
                color: "#187a35",
                fontWeight: "bold"
              }}
            >
              {message}
            </div>
          )}

          {error && (
            <div
              style={{
                marginTop: "18px",
                padding: "12px",
                borderRadius: "8px",
                background: "#fff0f0",
                color: "#c62828",
                fontWeight: "bold"
              }}
            >
              {error}
            </div>
          )}

          {/* PLACE ORDER */}

          <button
            onClick={handlePlaceOrder}
            disabled={placingOrder}
            style={{
              width: "100%",
              marginTop: "20px",
              padding: "15px",
              border: "none",
              borderRadius: "10px",
              background:
                placingOrder
                  ? "#999"
                  : "#222",
              color: "white",
              fontSize: "16px",
              fontWeight: "bold",
              cursor: placingOrder
                ? "not-allowed"
                : "pointer"
            }}
          >
            {placingOrder
              ? "⏳ Placing Order..."
              : "📦 Place Order"}
          </button>

          <p
            style={{
              textAlign: "center",
              fontSize: "12px",
              color: "#888",
              marginTop: "12px"
            }}
          >
            Your order will be sent to the
            restaurant immediately.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Cart;