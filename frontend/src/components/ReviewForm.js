import React, { useState } from "react";

function ReviewForm({ userId, foodId, foodName, onSubmitted }) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
const handleSubmit = async (event) => {
  event.preventDefault();

  if (rating === 0) {
    setMessage("Please select a star rating first.");
    setMessageType("error");
    return;
  }

  if (!userId || !foodId) {
    setMessage("User or food information is missing.");
    setMessageType("error");
    return;
  }

  setSubmitting(true);
  setMessage("");
  setMessageType("");

  try {
    const response = await fetch("https://dinemind-ai-backend.onrender.com/api/reviews", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        user_id: userId,
        food_id: foodId,
        rating,
        comment: comment.trim(),
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to submit review.");
    }

    setMessage("Thank you! Your review was submitted successfully.");
    setMessageType("success");
    setRating(0);
    setHoverRating(0);
    setComment("");

    if (typeof onSubmitted === "function") {
      onSubmitted();
    }
  } catch (error) {
    console.error("Review submission error:", error);
    setMessage(error.message || "Unable to submit your review.");
    setMessageType("error");
  } finally {
    setSubmitting(false);
  }
};

const styles = {
container: {
marginTop: "20px",
padding: "24px",
borderRadius: "18px",
background: "linear-gradient(145deg, #fffaf0, #ffffff)",
border: "1px solid #f0d9a2",
boxShadow: "0 8px 24px rgba(40, 24, 10, 0.10)",
fontFamily: "'Segoe UI', Arial, sans-serif",
},
title: {
margin: "0 0 8px",
color: "#352015",
fontFamily: "Georgia, serif",
fontSize: "23px",
},
description: {
margin: "0 0 16px",
color: "#68584d",
fontSize: "14px",
lineHeight: 1.6,
},
stars: {
display: "flex",
gap: "8px",
marginBottom: "12px",
},
textarea: {
width: "100%",
boxSizing: "border-box",
padding: "14px",
borderRadius: "12px",
border: "1px solid #e4d5c3",
background: "#ffffff",
color: "#352015",
fontSize: "14px",
fontFamily: "inherit",
resize: "vertical",
outline: "none",
},
submitButton: {
display: "inline-flex",
alignItems: "center",
justifyContent: "center",
gap: "9px",
marginTop: "16px",
padding: "13px 25px",
border: "1px solid rgba(255, 209, 102, 0.65)",
borderRadius: "12px",
background: submitting
? "#8b8176"
: "linear-gradient(135deg, #ffcf70, #f59b43)",
color: "#29160c",
fontSize: "15px",
fontWeight: "800",
letterSpacing: "0.3px",
cursor: submitting ? "not-allowed" : "pointer",
boxShadow: submitting
? "none"
: "0 7px 18px rgba(245, 155, 67, 0.30)",
transition: "all 0.25s ease",
},
message: {
marginTop: "15px",
marginBottom: 0,
padding: "12px 14px",
borderRadius: "10px",
fontSize: "14px",
lineHeight: 1.5,
background: messageType === "success" ? "#e8f8ed" : "#fff0ed",
color: messageType === "success" ? "#176b38" : "#a52a20",
border:
messageType === "success"
? "1px solid #b8e5c5"
: "1px solid #f1c2bb",
},
};

return ( <div style={styles.container}> <h3 style={styles.title}>⭐ Rate {foodName || "This Dish"}</h3>

```
  <p style={styles.description}>
    Share your experience and help DineMind AI personalize future
    recommendations.
  </p>

  <form onSubmit={handleSubmit}>
    <div
      style={styles.stars}
      aria-label="Choose a rating from one to five stars"
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          aria-label={`${star} star${star > 1 ? "s" : ""}`}
          aria-pressed={rating === star}
          onClick={() => setRating(star)}
          onMouseEnter={() => setHoverRating(star)}
          onMouseLeave={() => setHoverRating(0)}
          style={{
            border: "none",
            background: "transparent",
            padding: "0 2px",
            fontSize: "34px",
            lineHeight: 1,
            cursor: "pointer",
            color:
              star <= (hoverRating || rating) ? "#f2a900" : "#d8d0c6",
            transition: "transform 0.2s ease, color 0.2s ease",
            transform:
              star <= (hoverRating || rating) ? "scale(1.12)" : "scale(1)",
          }}
        >
          ★
        </button>
      ))}
    </div>

    {rating > 0 && (
      <p
        style={{
          margin: "8px 0 15px",
          color: "#6c421b",
          fontWeight: "700",
          fontSize: "14px",
        }}
      >
        {rating === 5 && "😍 Excellent! You loved it."}
        {rating === 4 && "😊 Great! You really liked it."}
        {rating === 3 && "🙂 Good! It was okay."}
        {rating === 2 && "😐 Could be better."}
        {rating === 1 && "😕 We'll try to improve."}
      </p>
    )}

    <label
      htmlFor={`review-comment-${foodId}`}
      style={{
        display: "block",
        marginBottom: "9px",
        color: "#352015",
        fontSize: "14px",
        fontWeight: "700",
      }}
    >
      Your Comments
    </label>

    <textarea
      id={`review-comment-${foodId}`}
      value={comment}
      onChange={(event) => setComment(event.target.value)}
      placeholder="Tell us what you liked about this dish..."
      rows={3}
      maxLength={500}
      style={styles.textarea}
    />

    <button
      type="submit"
      disabled={submitting}
      style={styles.submitButton}
      onMouseEnter={(event) => {
        if (!submitting) {
          event.currentTarget.style.transform = "translateY(-2px)";
          event.currentTarget.style.boxShadow =
            "0 10px 24px rgba(245, 155, 67, 0.45)";
        }
      }}
      onMouseLeave={(event) => {
        event.currentTarget.style.transform = "translateY(0)";
        event.currentTarget.style.boxShadow = submitting
          ? "none"
          : "0 7px 18px rgba(245, 155, 67, 0.30)";
      }}
    >
      {submitting ? "⏳ Submitting..." : "✨ Submit Review"}
    </button>
  </form>

  {message && (
    <p role="status" aria-live="polite" style={styles.message}>
      {messageType === "success" ? "✅ " : "⚠️ "}
      {message}
    </p>
  )}
</div>


);
}

export default ReviewForm;
