import React, { useEffect, useState } from "react";
import "./FoodMenu.css";

function FoodMenu({
  onAddToCart,
  onCartClick,
  cartCount
}) {
  const [foods, setFoods] = useState([]);
  const [filteredFoods, setFilteredFoods] = useState([]);

  const [selectedCategory, setSelectedCategory] =
    useState("All");

  const [searchTerm, setSearchTerm] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  /* =========================================
     CATEGORY ICONS
  ========================================= */

  const categoryIcons = {
    All: "🍽️",
    Biryani: "🍛",
    Milkshakes: "🥤",
    Snacks: "🍟",
    Tiffins: "🥞",
    Starters: "🍗",
    "Main Course": "🍲",
    Desserts: "🍰",
    Beverages: "🧃",
    "Rice & Noodles": "🍜"
  };


  /* =========================================
     FOOD EMOJIS
  ========================================= */

  const getFoodEmoji = (category) => {
    const emojis = {
      Biryani: "🍛",
      Milkshakes: "🥤",
      Snacks: "🍟",
      Tiffins: "🥞",
      Starters: "🍗",
      "Main Course": "🍲",
      Desserts: "🍰",
      Beverages: "🧃",
      "Rice & Noodles": "🍜"
    };

    return emojis[category] || "🍽️";
  };


  /* =========================================
     CHEF'S PICKS
  ========================================= */

 


  /* =========================================
     FETCH FOOD MENU
  ========================================= */

  useEffect(() => {
    fetch("https://dinemind-ai-backend.onrender.com/api/foods")
      .then((response) => {
        if (!response.ok) {
          throw new Error(
            "Failed to fetch food menu"
          );
        }

        return response.json();
      })
      .then((data) => {
        if (data.success) {
          setFoods(data.foods);
          setFilteredFoods(data.foods);
        } else {
          setError(
            data.message ||
              "Failed to load menu"
          );
        }
      })
      .catch((error) => {
        console.error(
          "Food menu error:",
          error
        );

        setError(
          "Unable to connect to the restaurant menu."
        );
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);


  /* =========================================
     SEARCH + CATEGORY FILTER
  ========================================= */

  useEffect(() => {
    let result = [...foods];

    if (selectedCategory !== "All") {
      result = result.filter(
        (food) =>
          food.category === selectedCategory
      );
    }

    if (searchTerm.trim() !== "") {
      result = result.filter((food) =>
        `${food.name} ${food.category} ${food.description}`
          .toLowerCase()
          .includes(
            searchTerm.toLowerCase()
          )
      );
    }

    setFilteredFoods(result);
  }, [
    selectedCategory,
    searchTerm,
    foods
  ]);


  /* =========================================
     CATEGORIES
  ========================================= */

  const categories = [
    "All",
    ...new Set(
      foods.map(
        (food) => food.category
      )
    )
  ];


  /* =========================================
     LOADING
  ========================================= */

  if (loading) {
    return (
      <div
        className="food-menu-page"
        style={{
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          fontSize: "22px",
          color: "white"
        }}
      >
        🍽️ Loading DineMind AI Menu...
      </div>
    );
  }


  /* =========================================
     ERROR
  ========================================= */

  if (error) {
    return (
      <div
        className="food-menu-page"
        style={{
          minHeight: "100vh",
          padding: "40px",
          textAlign: "center",
          color: "white"
        }}
      >
        <h2>
          ❌ Menu Error
        </h2>

        <p>{error}</p>

        <button
          onClick={() =>
            window.location.reload()
          }
          style={{
            padding: "12px 25px",
            border: "none",
            borderRadius: "8px",
            backgroundColor: "#222",
            color: "white",
            cursor: "pointer"
          }}
        >
          Refresh
        </button>
      </div>
    );
  }


  /* =========================================
     MAIN MENU
  ========================================= */

  return (
    <div
      className="food-menu-page"
      style={{
        minHeight: "100vh",
        background:
          "linear-gradient(135deg, #fff8f0, #f7f7f7)"
      }}
    >

      {/* =====================================
          HEADER
      ===================================== */}

      <header
        style={{
          color: "white",
          padding:
            "25px 40px",
          position: "sticky",
          top: 0,
          zIndex: 100
        }}
      >

        <div
          style={{
            maxWidth: "1250px",
            margin: "0 auto",
            display: "flex",
            justifyContent:
              "space-between",
            alignItems: "center"
          }}
        >

          <div>

            <h1
              style={{
                margin: 0,
                fontSize: "32px",
                fontWeight: "800"
              }}
            >
              🍽️ DineMind AI
            </h1>

            <p
  style={{
    margin: "5px 0 0",
    fontSize: "16px",
    color: "#ffd166",
    fontWeight: "600",
    letterSpacing: "0.5px"
  }}
>
  Discover • Choose • Enjoy
</p>

          </div>


          {/* CART */}

          <button
            onClick={onCartClick}
            style={{
              padding:
                "13px 24px",
              border: "none",
              borderRadius:
                "30px",
              background:
                "white",
              color:
                "#222",
              fontSize:
                "16px",
              fontWeight:
                "700",
              cursor:
                "pointer"
            }}
          >
            🛒 Cart ({cartCount || 0})
          </button>

        </div>

      </header>


      {/* =====================================
          MAIN CONTENT
      ===================================== */}

      <main
        style={{
          maxWidth:
            "1250px",
          margin:
            "0 auto",
          padding:
            "40px 25px"
        }}
      >

        {/* ===================================
            HERO
        =================================== */}

        <section
          style={{
            background:
              "linear-gradient(135deg, #292929, #3b3b3b)",
            color:
              "white",
            padding:
              "45px 30px",
            borderRadius:
              "0 0 20px 20px",
            textAlign:
              "center",
            marginBottom:
              "35px",
            boxShadow:
              "0 15px 40px rgba(0,0,0,0.25)"
          }}
        >

          <div
            style={{
              fontSize:
                "48px",
              marginBottom:
                "10px"
            }}
          >
            🍽️
          </div>

          <h2
            style={{
              fontSize:
                "38px",
              margin:
                "0 0 10px",
              fontWeight:
                "800"
            }}
          >
            Explore Our Menu
          </h2>

          <p
  className="menu-subtitle"
>
  50+ delicious choices curated for every craving.
</p>


          {/* SEARCH */}

          <div
            style={{
              maxWidth:
                "700px",
              margin:
                "0 auto"
            }}
          >

            <input
              type="text"
              placeholder="🔎 Search biryani, dosa, milkshake..."
              value={searchTerm}
              onChange={(e) =>
                setSearchTerm(
                  e.target.value
                )
              }
              style={{
                width:
                  "100%",
                boxSizing:
                  "border-box",
                padding:
                  "17px 22px",
                borderRadius:
                  "35px",
                border:
                  "none",
                fontSize:
                  "16px",
                outline:
                  "none"
              }}
            />

          </div>

        </section>


        {/* ===================================
            BROWSE CATEGORIES
        =================================== */}

        <section
          style={{
            marginBottom:
              "40px"
          }}
        >

          <h2
            className="category-section-title"
          >
            🍴 Browse Categories
          </h2>


          <div
            className="category-filters"
          >

            {categories.map(
              (category) => (

                <button
                  key={category}
                  onClick={() =>
                    setSelectedCategory(
                      category
                    )
                  }
                  style={{
                    border:
                      "none",
                    borderRadius:
                      "25px",
                    padding:
                      "11px 18px",
                    cursor:
                      "pointer",
                    fontWeight:
                      "700",
                    background:
                      selectedCategory ===
                      category
                        ? "#222"
                        : "white",
                    color:
                      selectedCategory ===
                      category
                        ? "white"
                        : "#222",
                    boxShadow:
                      "0 4px 12px rgba(0,0,0,0.12)"
                  }}
                >

                  {categoryIcons[
                    category
                  ] || "🍽️"}{" "}

                  {category}

                </button>

              )
            )}

          </div>

        </section>


        {/* ===================================
            FOOD SECTIONS
        =================================== */}

        {categories
          .filter(
            (category) =>
              category !== "All"
          )
          .map(
            (category) => {

              const categoryFoods =
                filteredFoods.filter(
                  (food) =>
                    food.category ===
                    category
                );

              if (
                selectedCategory !==
                  "All" &&
                selectedCategory !==
                  category
              ) {
                return null;
              }

              if (
                categoryFoods.length ===
                0
              ) {
                return null;
              }

              return (
                <section
                  key={category}
                  style={{
                    marginBottom:
                      "55px"
                  }}
                >

                  {/* CATEGORY TITLE */}

                  <div
                    style={{
                      marginBottom:
                        "25px"
                    }}
                  >

                    <h2
                      style={{
                        color:
                          "#fff4d6",
                        fontSize:
                          "28px",
                        margin:
                          "0 0 8px",
                        fontWeight:
                          "800"
                      }}
                    >

                      {categoryIcons[
                        category
                      ] || "🍽️"}{" "}

                      {category}

                    </h2>

                    <p
                      style={{
                        color:
                          "#c9b8ae",
                        margin:
                          0
                      }}
                    >
                      {categoryFoods.length}{" "}
                      items available
                    </p>

                  </div>


                  {/* FOOD GRID */}

                  <div
                    style={{
                      display:
                        "grid",
                      gridTemplateColumns:
                        "repeat(auto-fit, minmax(260px, 1fr))",
                      gap:
                        "25px"
                    }}
                  >

                    {categoryFoods.map(
                      (food) => (

                        <div
                          key={food.id}
                          style={{
                            backgroundColor:
                              "white",
                            borderRadius:
                              "16px",
                            overflow:
                              "hidden",
                            boxShadow:
                              "0 8px 25px rgba(0,0,0,0.12)",
                            display:
                              "flex",
                            flexDirection:
                              "column"
                          }}
                        >

                          {/* FOOD IMAGE */}

                          <div
                            style={{
                              height:
                                "210px",
                              background:
                                "#eeeeee",
                              overflow:
                                "hidden"
                            }}
                          >

                            {food.image ? (

                              <img
                                src={
                                  food.image
                                }
                                alt={
                                  food.name
                                }
                                style={{
                                  width:
                                    "100%",
                                  height:
                                    "100%",
                                  objectFit:
                                    "cover",
                                  display:
                                    "block"
                                }}
                              />

                            ) : (

                              <div
                                style={{
                                  width:
                                    "100%",
                                  height:
                                    "100%",
                                  display:
                                    "flex",
                                  justifyContent:
                                    "center",
                                  alignItems:
                                    "center",
                                  fontSize:
                                    "65px"
                                }}
                              >
                                {getFoodEmoji(
                                  food.category
                                )}
                              </div>

                            )}

                          </div>


                          {/* FOOD DETAILS */}

                          <div
                            style={{
                              padding:
                                "20px",
                              flex:
                                1,
                              display:
                                "flex",
                              flexDirection:
                                "column"
                            }}
                          >

                            {/* FOOD NAME */}

                            <h3
                              style={{
                                color:
                                  "#17110d",
                                fontSize:
                                  "21px",
                                fontWeight:
                                  "700",
                                margin:
                                  "0 0 10px",
                                lineHeight:
                                  "1.3"
                              }}
                            >
                              {food.name}
                            </h3>


                            {/* CATEGORY */}

                            <span
                              style={{
                                alignSelf:
                                  "flex-start",
                                background:
                                  "#f1f1f1",
                                color:
                                  "#555",
                                padding:
                                  "6px 10px",
                                borderRadius:
                                  "20px",
                                fontSize:
                                  "12px",
                                fontWeight:
                                  "600",
                                marginBottom:
                                  "15px"
                              }}
                            >
                              {categoryIcons[
                                food.category
                              ] || "🍽️"}{" "}
                              {food.category}
                            </span>


                            {/* DESCRIPTION */}

                            <p
                              style={{
                                color:
                                  "#514841",
                                fontSize:
                                  "15px",
                                lineHeight:
                                  "1.6",
                                margin:
                                  "0 0 20px"
                              }}
                            >
                              {food.description}
                            </p>


                            {/* AVAILABILITY */}

                            <div
                              style={{
                                color:
                                  "#08752f",
                                fontWeight:
                                  "700",
                                fontSize:
                                  "14px",
                                marginBottom:
                                  "18px"
                              }}
                            >
                              🟢 Available
                            </div>


                            {/* PRICE + CART */}

                            <div
                              style={{
                                marginTop:
                                  "auto",
                                display:
                                  "flex",
                                justifyContent:
                                  "space-between",
                                alignItems:
                                  "center",
                                gap:
                                  "10px"
                              }}
                            >

                              <div>

                                <span
                                  style={{
                                    display:
                                      "block",
                                    color:
                                      "#6b625c",
                                    fontSize:
                                      "13px",
                                    marginBottom:
                                      "3px"
                                  }}
                                >
                                  Price
                                </span>

                                <strong
                                  style={{
                                    color:
                                      "#b84416",
                                    fontSize:
                                      "21px",
                                    fontWeight:
                                      "800"
                                  }}
                                >
                                  ₹
                                  {food.price}
                                </strong>

                              </div>


                              {/* ADD TO CART */}

                              <button
                                onClick={() =>
                                  onAddToCart(
                                    food
                                  )
                                }
                                disabled={
                                  !food.is_available
                                }
                                style={{
                                  padding:
                                    "12px 18px",
                                  border:
                                    "none",
                                  borderRadius:
                                    "9px",
                                  background:
                                    food.is_available
                                      ? "#222"
                                      : "#aaa",
                                  color:
                                    "white",
                                  fontWeight:
                                    "700",
                                  cursor:
                                    food.is_available
                                      ? "pointer"
                                      : "not-allowed",
                                  whiteSpace:
                                    "nowrap"
                                }}
                              >
                                🛒 Add to Cart
                              </button>

                            </div>

                          </div>

                        </div>

                      )
                    )}

                  </div>

                </section>
              );
            }
          )}


        {/* ===================================
            NO RESULTS
        =================================== */}

        {filteredFoods.length ===
          0 && (
            <div
              style={{
                textAlign:
                  "center",
                padding:
                  "60px 20px",
                color:
                  "white"
              }}
            >

              <div
                style={{
                  fontSize:
                    "55px",
                  marginBottom:
                    "15px"
                }}
              >
                🔎
              </div>

              <h2>
                No food items found
              </h2>

              <p>
                Try another food name
                or category.
              </p>

            </div>
          )}

      </main>

    </div>
  );
}

export default FoodMenu;