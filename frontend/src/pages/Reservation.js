import React, {
  useCallback,
  useEffect,
  useState
} from "react";

import "./Reservation.css";

function Reservation({ onBack }) {
  // Get logged-in user
  const user = JSON.parse(
    localStorage.getItem("dinemindUser")
  );

  const userId = user?.id;

  // States
  const [reservationDate, setReservationDate] =
    useState("");

  const [reservationTime, setReservationTime] =
    useState("");

  const [numberOfPeople, setNumberOfPeople] =
    useState(2);

  const [availableTables, setAvailableTables] =
    useState([]);

  const [selectedTable, setSelectedTable] =
    useState(null);

  const [reservations, setReservations] =
    useState([]);

  const [loading, setLoading] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const [error, setError] =
    useState("");

  // Fetch user's reservations
  const fetchReservations = useCallback(
    async () => {
      if (!userId) {
        return;
      }

      try {
        const response = await fetch(
          `https://dinemind-ai-backend.onrender.com/api/reservations/user/${userId}`
        );

        const data = await response.json();

        if (data.success) {
          setReservations(
            data.reservations || []
          );
        }
      } catch (error) {
        console.error(
          "Fetch reservations error:",
          error
        );
      }
    },
    [userId]
  );

  // Load reservations when page opens
  useEffect(() => {
    fetchReservations();
  }, [fetchReservations]);

  // Find available tables
  const findTables = async () => {
    setMessage("");
    setError("");
    setSelectedTable(null);
    setAvailableTables([]);

    if (!reservationDate) {
      setError(
        "Please select a reservation date."
      );
      return;
    }

    if (!reservationTime) {
      setError(
        "Please select a reservation time."
      );
      return;
    }

    if (!numberOfPeople) {
      setError(
        "Please select number of people."
      );
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `https://dinemind-ai-backend.onrender.com/api/reservations/available?reservation_date=${reservationDate}&reservation_time=${reservationTime}&number_of_people=${numberOfPeople}`
      );

      const data = await response.json();

      if (data.success) {
        setAvailableTables(
          data.tables || []
        );

        if (
          !data.tables ||
          data.tables.length === 0
        ) {
          setMessage(
            "No tables are available for the selected date and time."
          );
        }
      } else {
        setError(
          data.message ||
            "Unable to find available tables."
        );
      }
    } catch (error) {
      console.error(
        "Find tables error:",
        error
      );

      setError(
        "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  };

  // Reserve table
  const reserveTable = async () => {
    setMessage("");
    setError("");

    if (!userId) {
      setError(
        "Please login before making a reservation."
      );
      return;
    }

    if (!selectedTable) {
      setError(
        "Please select a table first."
      );
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "https://dinemind-ai-backend.onrender.com/api/reservations",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json"
          },
          body: JSON.stringify({
            user_id: userId,
            table_id: selectedTable.id,
            date: reservationDate,
            time: reservationTime,
            number_of_people:
              numberOfPeople
          })
        }
      );

      const data = await response.json();

      if (data.success) {
        setMessage(
          "🎉 Table reserved successfully!"
        );

        setSelectedTable(null);
        setAvailableTables([]);

        setReservationDate("");
        setReservationTime("");
        setNumberOfPeople(2);

        // Refresh reservations
        await fetchReservations();
      } else {
        setError(
          data.message ||
            "Unable to reserve table."
        );
      }
    } catch (error) {
      console.error(
        "Reserve table error:",
        error
      );

      setError(
        "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  };

  // Cancel reservation
  const cancelReservation = async (
    reservationId
  ) => {
    setMessage("");
    setError("");

    try {
      const response = await fetch(
        `https://dinemind-ai-backend.onrender.com/api/reservations/${reservationId}/cancel`,
        {
          method: "PUT",
          headers: {
            "Content-Type":
              "application/json"
          }
        }
      );

      const data = await response.json();

      if (data.success) {
        setMessage(
          "Reservation cancelled successfully."
        );

        await fetchReservations();
      } else {
        setError(
          data.message ||
            "Unable to cancel reservation."
        );
      }
    } catch (error) {
      console.error(
        "Cancel reservation error:",
        error
      );

      setError(
        "Unable to connect to the server."
      );
    }
  };

  // Today's date
  const today =
    new Date().toISOString().split("T")[0];

  return (
    <div className="reservation-page">

      {/* Header */}
      <header className="reservation-header">

        <div>
          <h1>🍽️ DineMind AI</h1>

          <p>
            Smart Table Reservation
          </p>
        </div>

        <button
          className="dashboard-button"
          onClick={onBack}
        >
          ← Dashboard
        </button>

      </header>

      <main className="reservation-container">

        {/* Hero */}
        <section className="reservation-hero">

          <div className="hero-icon">
            🪑
          </div>

          <div>
            <h2>
              Reserve a Table
            </h2>

            <p>
              Choose your preferred date,
              time and table for a
              comfortable dining experience.
            </p>
          </div>

        </section>

        {/* Success Message */}
        {message && (
          <div className="success-message">
            {message}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {/* Reservation Form */}
        <section className="reservation-card">

          <div className="card-heading">

            <span className="heading-icon">
              📅
            </span>

            <div>
              <h3>
                Find Your Table
              </h3>

              <p>
                Select your dining preferences
              </p>
            </div>

          </div>

          <div className="reservation-form">

            {/* Date */}
            <div className="form-group">

              <label>
                Reservation Date
              </label>

              <input
                type="date"
                min={today}
                value={reservationDate}
                onChange={(e) =>
                  setReservationDate(
                    e.target.value
                  )
                }
              />

            </div>

            {/* Time */}
            <div className="form-group">

              <label>
                Reservation Time
              </label>

              <input
                type="time"
                value={reservationTime}
                onChange={(e) =>
                  setReservationTime(
                    e.target.value
                  )
                }
              />

            </div>

            {/* People */}
            <div className="form-group">

              <label>
                Number of People
              </label>

              <select
                value={numberOfPeople}
                onChange={(e) =>
                  setNumberOfPeople(
                    Number(e.target.value)
                  )
                }
              >
                <option value={1}>
                  1 Person
                </option>

                <option value={2}>
                  2 People
                </option>

                <option value={3}>
                  3 People
                </option>

                <option value={4}>
                  4 People
                </option>

                <option value={5}>
                  5 People
                </option>

                <option value={6}>
                  6 People
                </option>

                <option value={7}>
                  7 People
                </option>

                <option value={8}>
                  8 People
                </option>

                <option value={9}>
                  9 People
                </option>

                <option value={10}>
                  10 People
                </option>
              </select>

            </div>

            {/* Find Button */}
            <button
              className="find-table-button"
              onClick={findTables}
              disabled={loading}
            >
              {loading
                ? "Searching..."
                : "🔎 Find Available Tables"}
            </button>

          </div>

        </section>

        {/* Available Tables */}
        {availableTables.length > 0 && (
          <section className="reservation-card">

            <div className="card-heading">

              <span className="heading-icon">
                🪑
              </span>

              <div>
                <h3>
                  Available Tables
                </h3>

                <p>
                  Select a table that suits
                  your group
                </p>
              </div>

            </div>

            <div className="table-grid">

              {availableTables.map(
                (table) => (
                  <div
                    key={table.id}
                    className={`table-card ${
                      selectedTable?.id ===
                      table.id
                        ? "selected"
                        : ""
                    }`}
                    onClick={() =>
                      setSelectedTable(table)
                    }
                  >

                    <div className="table-number">
                      Table{" "}
                      {table.table_number}
                    </div>

                    <div className="table-icon">
                      🪑
                    </div>

                    <div className="table-capacity">
                      👥 Capacity:{" "}
                      {table.capacity}
                    </div>

                    {selectedTable?.id ===
                      table.id && (
                      <div className="selected-label">
                        ✓ Selected
                      </div>
                    )}

                  </div>
                )
              )}

            </div>

            {/* Reserve Selected Table */}
            {selectedTable && (
              <div className="reserve-action">

                <p>
                  Selected Table{" "}
                  <strong>
                    {
                      selectedTable.table_number
                    }
                  </strong>
                </p>

                <button
                  className="reserve-button"
                  onClick={reserveTable}
                  disabled={loading}
                >
                  {loading
                    ? "Reserving..."
                    : "🪑 Reserve This Table"}
                </button>

              </div>
            )}

          </section>
        )}

        {/* My Reservations */}
        <section className="reservation-card my-reservations">

          <div className="card-heading">

            <span className="heading-icon">
              📋
            </span>

            <div>
              <h3>
                My Reservations
              </h3>

              <p>
                View and manage your
                reservations
              </p>
            </div>

          </div>

          {reservations.length === 0 ? (
            <div className="empty-reservations">

              <div className="empty-icon">
                📅
              </div>

              <h3>
                No Reservations Yet
              </h3>

              <p>
                Your table reservations
                will appear here.
              </p>

            </div>
          ) : (
            <div className="reservations-list">

              {reservations.map(
                (reservation) => (
                  <div
                    className="my-reservation-card"
                    key={reservation.id}
                  >

                    <div className="reservation-top">

                      <div>

                        <h4>
                          🪑 Table{" "}
                          {
                            reservation.table_number
                          }
                        </h4>

                        <span
                          className={`status ${
                            reservation.status
                              ?.toLowerCase()
                              .replace(
                                /\s+/g,
                                "-"
                              )
                          }`}
                        >
                          {reservation.status}
                        </span>

                      </div>

                      {reservation.status
                        ?.toLowerCase() !==
                        "cancelled" && (
                        <button
                          className="cancel-button"
                          onClick={() =>
                            cancelReservation(
                              reservation.id
                            )
                          }
                        >
                          Cancel
                        </button>
                      )}

                    </div>

                    <div className="reservation-details">

                      <div>
                        📅{" "}
                       📅 <strong>Date:</strong>{" "}
{new Date(reservation.reservation_date).toLocaleDateString("en-IN", {
  day: "numeric",
  month: "long",
  year: "numeric"
})}
                      </div>

                      <div>
                        ⏰{" "}
                        <strong>
                          Time:
                        </strong>{" "}
                        {
                          reservation.reservation_time
                        }
                      </div>

                      <div>
                        👥{" "}
                        <strong>
                          People:
                        </strong>{" "}
                        {
                          reservation.number_of_people
                        }
                      </div>

                    </div>

                  </div>
                )
              )}

            </div>
          )}

        </section>

      </main>

    </div>
  );
}

export default Reservation;